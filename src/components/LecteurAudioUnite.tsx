// مشغّل «مراجعة بالصوت في الطرونسبور» — يسلسل تلقائيًّا ملخّصات دروس الوحدة بصوت المستكشف
// مع قراءة صوتية احتياطية فورية (Web Speech API) ونصّ مكتوب كامل يعمل 100% دون إنترنت.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
import type { PisteAudioLecon } from '../data/audioLecons';
import { UNITE_PAR_ID } from '../data/programme';
import { chargerAudioLecons, lireAudioLeconsCache } from '../utils/audioLeconsChargeur';
import {
  VITESSES_AUDIO,
  activerLecteurAudio,
  formatDureeAudio,
  libererLecteurAudio,
  urlAudioLecon,
} from '../utils/audioUrl';
import { nb } from '../utils/dates';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import {
  construirePlaylistUnite,
  formatDureePlaylistAr,
  indexPistePrecedente,
  indexPisteSuivante,
} from '../utils/playlistAudioUnite';

interface Props {
  uniteId: string;
  onFermer: () => void;
}

export default function LecteurAudioUnite({ uniteId, onFermer }: Props) {
  const [pistesBrutes, setPistesBrutes] = useState<PisteAudioLecon[] | null>(() =>
    lireAudioLeconsCache(),
  );
  const [index, setIndex] = useState(0);
  const [enLecture, setEnLecture] = useState(false);
  const [modeVoixLocale, setModeVoixLocale] = useState(false);
  const [enchainerAuto, setEnchainerAuto] = useState(true);
  const [indexVitesse, setIndexVitesse] = useState(0);
  const [position, setPosition] = useState(0);
  const [duree, setDuree] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const enchainementActifRef = useRef(enchainerAuto);
  enchainementActifRef.current = enchainerAuto;
  const fermerBtnRef = useRef<HTMLButtonElement | null>(null);

  const arreterTout = useCallback(() => {
    const el = audioRef.current;
    if (el && typeof el.pause === 'function') {
      el.pause();
    }
    arreterVoixArabe();
    setEnLecture(false);
    setModeVoixLocale(false);
  }, []);

  const arreterRef = useRef(arreterTout);
  arreterRef.current = arreterTout;

  useEffect(() => {
    if (pistesBrutes) return;
    let actif = true;
    void chargerAudioLecons()
      .then((liste) => {
        if (actif) setPistesBrutes(liste);
      })
      .catch(() => {
        if (actif) setPistesBrutes([]);
      });
    return () => {
      actif = false;
    };
  }, [pistesBrutes]);

  useEffect(() => {
    fermerBtnRef.current?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        arreterRef.current();
        onFermer();
      }
    };
    document.addEventListener('keydown', surTouche);
    return () => {
      document.removeEventListener('keydown', surTouche);
      arreterRef.current();
      libererLecteurAudio(arreterRef.current);
    };
  }, [onFermer]);

  const playlist = useMemo(
    () => construirePlaylistUnite(uniteId, pistesBrutes ?? []),
    [uniteId, pistesBrutes],
  );
  const unite = UNITE_PAR_ID[uniteId];
  const pisteCourante = playlist.pistes[index] ?? null;
  const vitesse = VITESSES_AUDIO[indexVitesse];
  const url = pisteCourante ? urlAudioLecon(pisteCourante.fichier) : null;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = vitesse;
    }
  }, [vitesse]);

  useEffect(() => {
    setPosition(0);
    setDuree(pisteCourante?.dureeSecondes ?? 0);
  }, [pisteCourante?.lessonId, pisteCourante?.dureeSecondes]);

  const lancerPiste = useCallback(
    (cibleIndex: number) => {
      const cible = playlist.pistes[cibleIndex];
      if (!cible) {
        arreterTout();
        return;
      }
      arreterTout();
      setIndex(cibleIndex);

      const avancerSiAuto = () => {
        const suivant = indexPisteSuivante(
          cibleIndex,
          playlist.pistes.length,
          enchainementActifRef.current,
        );
        if (suivant !== null) {
          window.setTimeout(() => lancerPiste(suivant), 220);
        } else {
          setEnLecture(false);
          setModeVoixLocale(false);
        }
      };

      const lancerVoixFallback = () => {
        if (!paroleDisponible()) {
          setEnLecture(false);
          setModeVoixLocale(false);
          return;
        }
        setModeVoixLocale(true);
        const ok = lireVoixArabe(cible.texteAr, {
          vitesse,
          onDebut: () => setEnLecture(true),
          onFin: () => {
            setModeVoixLocale(false);
            avancerSiAuto();
          },
          onErreur: () => {
            setEnLecture(false);
            setModeVoixLocale(false);
          },
        });
        if (!ok) {
          setEnLecture(false);
          setModeVoixLocale(false);
        }
      };

      const cibleUrl = urlAudioLecon(cible.fichier);
      const el = audioRef.current;
      if (cibleUrl && el && typeof el.play === 'function') {
        activerLecteurAudio(arreterRef.current);
        el.src = cibleUrl;
        el.playbackRate = vitesse;
        el.currentTime = 0;
        const promesse = el.play();
        if (promesse && typeof promesse.then === 'function') {
          void promesse
            .then(() => {
              setEnLecture(true);
              setModeVoixLocale(false);
            })
            .catch(() => {
              libererLecteurAudio(arreterRef.current);
              lancerVoixFallback();
            });
        } else {
          setEnLecture(true);
        }
      } else {
        lancerVoixFallback();
      }
    },
    [playlist.pistes, vitesse, arreterTout],
  );

  function basculerLecture(): void {
    if (enLecture) {
      arreterTout();
      libererLecteurAudio(arreterRef.current);
      return;
    }
    lancerPiste(index);
  }

  function pistePrecedente(): void {
    const prev = indexPistePrecedente(index, playlist.pistes.length);
    if (enLecture) lancerPiste(prev);
    else setIndex(prev);
  }

  function pisteSuivante(): void {
    const next = indexPisteSuivante(index, playlist.pistes.length, true);
    if (next === null) return;
    if (enLecture) lancerPiste(next);
    else setIndex(next);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مراجعة بالصوت — ${unite?.titre ?? ''}`}
      data-testid="unit-audio-modal"
      dir="rtl"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          arreterTout();
          onFermer();
        }
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-4 shadow-2xl sm:p-5">
        <header className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-forest">
              <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>مراجعة بالصوت في الطرونسبور</span>
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-ink sm:text-lg">
              {unite ? `الوحدة ${nb(unite.numero)} · ${unite.titre}` : 'ملخّصات الوحدة'}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-mute">
              {playlist.pistes.length > 0
                ? `${nb(playlist.pistes.length)} ملخّصات متتابعة · المدّة الكلّية ${formatDureePlaylistAr(playlist.dureeTotaleSecondes)}`
                : 'جاري تحميل ملخّصات الوحدة…'}
            </p>
          </div>

          <button
            ref={fermerBtnRef}
            type="button"
            onClick={() => {
              arreterTout();
              onFermer();
            }}
            aria-label="إغلاق المراجعة الصوتية"
            className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft hover:border-forest hover:text-forest"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {pisteCourante ? (
          <div className="mt-4 space-y-4">
            {/* بطاقة الدرس الجاري تشغيله */}
            <div className="rounded-2xl border border-sage bg-sage-soft/50 p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-paper px-2.5 py-0.5 font-extrabold text-forest-deep tnum">
                  درس {nb(index + 1)} من {nb(playlist.pistes.length)}
                </span>
                <span className="font-bold text-mute tnum" dir="ltr">
                  {formatDureeAudio(duree || pisteCourante.dureeSecondes)}
                </span>
              </div>

              <h3 className="mt-2 text-sm font-black leading-snug text-ink">
                {pisteCourante.titreAr}
              </h3>

              {/* أزرار التحكّم الرئيسية */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={pistePrecedente}
                    disabled={index === 0}
                    aria-label="الدرس السابق"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-paper text-ink hover:border-forest disabled:opacity-40"
                  >
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="unit-audio-play-btn"
                    onClick={basculerLecture}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-black text-paper hover:bg-forest-deep"
                  >
                    {enLecture ? (
                      <>
                        <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>إيقاف مؤقّت</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>استمع الآن</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={pisteSuivante}
                    disabled={index >= playlist.pistes.length - 1}
                    aria-label="الدرس التالي"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-paper text-ink hover:border-forest disabled:opacity-40"
                  >
                    <SkipBack className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIndexVitesse((i) => (i + 1) % VITESSES_AUDIO.length)}
                    aria-label={`سرعة التشغيل ${vitesse}`}
                    dir="ltr"
                    className="min-h-10 rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-forest hover:border-forest"
                  >
                    {vitesse}×
                  </button>
                  <button
                    type="button"
                    aria-pressed={enchainerAuto}
                    onClick={() => setEnchainerAuto((v) => !v)}
                    className={`min-h-10 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
                      enchainerAuto
                        ? 'border-forest/40 bg-forest/10 text-forest-deep'
                        : 'border-line bg-paper text-mute'
                    }`}
                  >
                    {enchainerAuto ? 'تتابع تلقائي ✓' : 'درس واحد فقط'}
                  </button>
                </div>
              </div>

              {/* شريط تقدّم الصوت */}
              {!modeVoixLocale && (
                <div className="mt-3 flex items-center gap-2" dir="ltr">
                  <span className="w-9 text-[11px] font-bold tabular-nums text-mute">
                    {formatDureeAudio(position)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, Math.round(duree || pisteCourante.dureeSecondes))}
                    step={1}
                    value={Math.min(
                      Math.round(position),
                      Math.max(1, Math.round(duree || pisteCourante.dureeSecondes)),
                    )}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPosition(val);
                      if (audioRef.current) audioRef.current.currentTime = val;
                    }}
                    aria-label="شريط تقدّم الملخّص الصوتي للوحدة"
                    className="h-1.5 flex-1 cursor-pointer accent-forest"
                  />
                  <span className="w-9 text-end text-[11px] tabular-nums text-mute">
                    {formatDureeAudio(duree || pisteCourante.dureeSecondes)}
                  </span>
                </div>
              )}

              {modeVoixLocale && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-forest-deep">
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>قراءة صوتية مباشرة بلا إنترنت — ينتقل للدرس التالي تلقائيًّا</span>
                </p>
              )}

              {/* عنصر الصوت الخفي للتشغيل المتتابع */}
              <audio
                ref={audioRef}
                src={url ?? undefined}
                preload="none"
                onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => {
                  e.currentTarget.playbackRate = vitesse;
                  if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                    setDuree(e.currentTarget.duration);
                  }
                }}
                onEnded={() => {
                  libererLecteurAudio(arreterRef.current);
                  const suivant = indexPisteSuivante(
                    index,
                    playlist.pistes.length,
                    enchainementActifRef.current,
                  );
                  if (suivant !== null) {
                    lancerPiste(suivant);
                  } else {
                    setEnLecture(false);
                  }
                }}
                onError={() => {
                  libererLecteurAudio(arreterRef.current);
                  setEnLecture(false);
                }}
              />
            </div>

            {/* النصّ المكتوب للدرس الجاري — يعمل 100% بلا إنترنت */}
            <div className="rounded-2xl border border-line bg-bg p-3.5">
              <p className="text-[11px] font-extrabold text-forest">
                النصّ المكتوب للدرس (للقراءة السريعة بلا إنترنت)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink">{pisteCourante.texteAr}</p>
            </div>

            {/* قائمة دروس الوحدة للتنقّل بلمسة واحدة */}
            <div className="space-y-1.5" aria-label="قائمة ملخّصات الوحدة">
              <p className="text-xs font-extrabold text-mute">دروس الوحدة ({nb(playlist.pistes.length)})</p>
              {playlist.pistes.map((p, idx) => {
                const actif = idx === index;
                return (
                  <button
                    key={p.lessonId}
                    type="button"
                    data-testid={`unit-audio-track-${idx}`}
                    onClick={() => lancerPiste(idx)}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-right transition-colors ${
                      actif
                        ? 'border-forest bg-sage-soft/60 text-forest-deep'
                        : 'border-line bg-paper text-ink hover:border-forest/40'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black tnum ${
                          actif ? 'bg-forest text-paper' : 'bg-bg text-mute'
                        }`}
                      >
                        {nb(idx + 1)}
                      </span>
                      <span className="truncate text-xs font-extrabold">{p.titreAr}</span>
                    </span>
                    <span className="shrink-0 text-[11px] font-bold tabular-nums text-mute" dir="ltr">
                      {formatDureeAudio(p.dureeSecondes)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-xs font-bold text-mute">
            جاري تجهيز ملخّصات الوحدة…
          </p>
        )}
      </div>
    </div>
  );
}
