// مختبر الفضول التفاعلي — نسخة <FocusShell> الصافية:
// • المخطط التفاعلي SVG + أزرار الشرط والمنزلق تبدأ فورًا فوق الطيّ (y < 140px)
// • اختيار الوحدة والتجربة مطوي في زر «الوحدة X ▾» في شريط الأعلى (بلا جدار وحدات فوق التجربة)
// • صفر صناديق شرح تمهيدية زائدة

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Volume2, VolumeX, X } from 'lucide-react';
import {
  EXPERIENCES_LABO,
  UNITES_LABO,
  experiencesDeUnite,
  type ExperienceLabo,
} from '../data/laboratoireCuriosite';
import {
  BOUSSOLE_EVENT_TYPE,
  BOUSSOLE_SCHEMA_VERSION,
  BOUSSOLE_SOURCE,
  type BoussoleAttemptEvent,
} from '../types/boussoleBridge';
import { nb } from '../utils/dates';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import { BdiLtr } from './BdiLtr';
import FocusShell from './FocusShell';
import { IcoVerifie } from './Icones';
import SchemaLaboSvg from './SchemaLaboSvg';

interface Props {
  onFermer?: () => void;
  onAteliers: () => void;
  onUltimes?: () => void;
  onBoussoleEvent?: (evt: BoussoleAttemptEvent) => void;
}

const CLE_PROGRES_LABO = 'kunz_labo_curiosite_v1';

function chargerFaits(): Record<string, boolean> {
  try {
    const brut = localStorage.getItem(CLE_PROGRES_LABO);
    if (!brut) return {};
    const parsed = JSON.parse(brut) as Record<string, boolean>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sauvegarderFaits(faits: Record<string, boolean>): void {
  try {
    localStorage.setItem(CLE_PROGRES_LABO, JSON.stringify(faits));
  } catch {
    // وضع خاص أو تخزين ممتلئ
  }
}

export default function LaboratoireCuriosite({
  onFermer,
  onAteliers,
  onBoussoleEvent,
}: Props) {
  const [uniteActive, setUniteActive] = useState<string>(UNITES_LABO[0]?.id ?? 'u1');
  const [expId, setExpId] = useState<string>(EXPERIENCES_LABO[0]?.id ?? 'u1-transcription');
  const [faits, setFaits] = useState<Record<string, boolean>>(() => chargerFaits());
  const [selecteurOuvert, setSelecteurOuvert] = useState(false);

  const experiencesUnite = useMemo(() => experiencesDeUnite(uniteActive), [uniteActive]);
  const experience: ExperienceLabo = useMemo(() => {
    return (
      experiencesUnite.find((e) => e.id === expId) ??
      experiencesUnite[0] ??
      EXPERIENCES_LABO[0]
    );
  }, [experiencesUnite, expId]);

  const [conditionId, setConditionId] = useState<string>(experience.conditions[0]?.id ?? '');
  const [valeurSlider, setValeurSlider] = useState<number>(experience.sliderDefaut);
  const [choixQuiz, setChoixQuiz] = useState<number | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);
  const [scriptVoixOuvert, setScriptVoixOuvert] = useState(false);

  useEffect(() => {
    setConditionId(experience.conditions[0]?.id ?? '');
    setValeurSlider(experience.sliderDefaut);
    setChoixQuiz(null);
    arreterVoixArabe();
    setEnLectureVoix(false);
    setScriptVoixOuvert(false);
  }, [experience]);

  useEffect(() => {
    return () => {
      arreterVoixArabe();
    };
  }, []);

  const resultat = useMemo(
    () => experience.simuler(conditionId, valeurSlider),
    [experience, conditionId, valeurSlider],
  );

  const idxGlobal = EXPERIENCES_LABO.findIndex((e) => e.id === experience.id);

  function choisirExperience(uid: string, id: string): void {
    sonClic();
    setUniteActive(uid);
    setExpId(id);
    setSelecteurOuvert(false);
  }

  function choisirCondition(cid: string): void {
    sonClic();
    setConditionId(cid);
  }

  function repondreQuiz(idx: number): void {
    setChoixQuiz(idx);
    const juste = idx === experience.quizBonneIndex;
    if (juste) {
      if (!faits[experience.id]) {
        const next = { ...faits, [experience.id]: true };
        setFaits(next);
        sauvegarderFaits(next);
        sonApplaudissement();
      } else {
        sonJuste();
      }
    } else {
      sonFaux();
    }

    onBoussoleEvent?.({
      type: BOUSSOLE_EVENT_TYPE,
      schemaVersion: BOUSSOLE_SCHEMA_VERSION,
      source: BOUSSOLE_SOURCE,
      attemptId: `labo-${experience.id}-${Date.now()}`,
      exerciseId: experience.id,
      unitId: experience.uniteId as BoussoleAttemptEvent['unitId'],
      verbe: 'استنتج',
      titre: experience.titre,
      reussi: juste,
      timestamp: new Date().toISOString(),
      origine: 'boussole',
      mode: 'atelier',
    });
  }

  function basculerLectureVoix(): void {
    if (enLectureVoix) {
      arreterVoixArabe();
      setEnLectureVoix(false);
      return;
    }
    const texteComplet = `${experience.titre}. ${experience.questionCuriosite} الملاحظة: ${resultat.observation} الاستنتاج: ${resultat.conclusion}`;
    if (paroleDisponible()) {
      const ok = lireVoixArabe(texteComplet, {
        onDebut: () => setEnLectureVoix(true),
        onFin: () => setEnLectureVoix(false),
      });
      if (ok) {
        setScriptVoixOuvert(true);
        return;
      }
    }
    setEnLectureVoix(false);
    setScriptVoixOuvert((v) => !v);
  }

  function allerSuivante(): void {
    sonClic();
    const next = EXPERIENCES_LABO[(idxGlobal + 1) % EXPERIENCES_LABO.length];
    if (next) {
      setUniteActive(next.uniteId);
      setExpId(next.id);
    }
  }

  const quizReussi = choixQuiz === experience.quizBonneIndex;

  const actionSelecteur = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={basculerLectureVoix}
        data-testid="labo-voix-btn"
        aria-label={enLectureVoix ? 'إيقاف الصوت' : 'اسمع شرح التجربة'}
        className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors ${
          enLectureVoix || scriptVoixOuvert
            ? 'border-forest bg-forest text-paper'
            : 'border-line bg-bg text-forest hover:border-forest'
        }`}
      >
        {enLectureVoix ? (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        data-testid="labo-selecteur-btn"
        onClick={() => setSelecteurOuvert(true)}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-bg px-2.5 text-[11px] font-extrabold text-ink transition hover:border-forest"
      >
        <span>و{nb(experience.uniteNum)}</span>
        <ChevronDown className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div data-module="boussole">
      <FocusShell
        titre="مختبر الفضول"
        progression={{ actuel: idxGlobal + 1, total: EXPERIENCES_LABO.length }}
        onQuitter={onFermer ?? onAteliers}
        actionGauche={actionSelecteur}
        testId="labo-curiosite-shell"
      >
        <article
          data-testid="labo-experience-card"
          className="space-y-3.5"
        >
          {/* العنوان الموجز + المخطط التفاعلي SVG فورًا فوق الطيّ */}
          <div>
            <h2 className="font-naskh text-base font-black leading-snug text-ink sm:text-lg">
              {experience.titre}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-ink-soft">
              {experience.questionCuriosite}
            </p>
          </div>

          {scriptVoixOuvert && (
            <div
              data-testid="labo-voix-script"
              role="status"
              className="rounded-xl border border-forest/30 bg-sage-soft/45 p-3 text-xs leading-relaxed text-ink"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-forest">
                  {enLectureVoix ? 'قراءة صوتية…' : 'شرح سريع:'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    arreterVoixArabe();
                    setEnLectureVoix(false);
                    setScriptVoixOuvert(false);
                  }}
                  className="text-[11px] font-bold text-mute hover:text-ink"
                >
                  إغلاق
                </button>
              </div>
              <p className="mt-1 font-semibold">
                {resultat.observation} — {resultat.conclusion}
              </p>
            </div>
          )}

          {/* المخطط التفاعلي SVG في قلب الشاشة الأولى */}
          <SchemaLaboSvg
            experience={experience}
            conditionId={conditionId}
            valeurSlider={valeurSlider}
            resultat={resultat}
          />

          {/* أدوات التحكّم المباشرة بيد التلميذ */}
          <div className="space-y-3 rounded-2xl border border-line bg-paper p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {experience.conditions.map((c) => {
                const actif = c.id === conditionId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => choisirCondition(c.id)}
                    aria-pressed={actif}
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      actif
                        ? 'border-forest bg-forest text-paper'
                        : 'border-line bg-bg text-ink-soft hover:border-forest hover:text-forest'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label htmlFor="labo-slider" className="text-xs font-extrabold text-ink">
                  {experience.sliderLabel}
                </label>
                <BdiLtr className="rounded-lg bg-forest px-2 py-0.5 text-xs font-black text-paper">
                  {`${valeurSlider} ${experience.sliderUnite}`}
                </BdiLtr>
              </div>
              <input
                id="labo-slider"
                type="range"
                min={experience.sliderMin}
                max={experience.sliderMax}
                step={experience.sliderStep}
                value={valeurSlider}
                onChange={(e) => setValeurSlider(Number(e.target.value))}
                className="h-2.5 w-full cursor-pointer accent-[#1f6f54]"
              />
            </div>
          </div>

          {/* الملاحظة والاستنتاج اللحظيّان */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-paper p-3.5">
              <p className="text-[11px] font-black text-forest">الملاحظة</p>
              <p className="mt-1 text-xs leading-relaxed text-ink">{resultat.observation}</p>
            </div>
            <div className="rounded-2xl border border-forest/30 bg-sage-soft/35 p-3.5">
              <p className="text-[11px] font-black text-forest-deep">الاستنتاج</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-forest-deep">
                {resultat.conclusion}
              </p>
            </div>
          </div>

          {/* تحقّق سريع بلمسة واحدة */}
          <div className="rounded-2xl border border-line bg-paper p-4">
            <p className="text-xs font-black text-forest">تحقّق سريع</p>
            <p className="mt-1 text-sm font-extrabold text-ink">{experience.quizQuestion}</p>

            <div className="mt-2.5 grid gap-2">
              {experience.quizOptions.map((opt, idx) => {
                const estChoisi = choixQuiz === idx;
                const estBon = idx === experience.quizBonneIndex;
                let cls = 'border-line bg-bg/60 text-ink hover:border-forest';
                if (estChoisi && estBon) {
                  cls = 'border-forest bg-sage-soft text-forest-deep';
                } else if (estChoisi && !estBon) {
                  cls = 'border-clay bg-clay-soft text-clay';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => repondreQuiz(idx)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-right text-xs font-bold transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {choixQuiz !== null && (
              <p
                role="status"
                className={`mt-2.5 rounded-xl border p-3 text-xs font-bold leading-relaxed ${
                  quizReussi
                    ? 'border-forest/35 bg-sage-soft/55 text-forest-deep'
                    : 'border-clay/35 bg-clay-soft/55 text-clay'
                }`}
              >
                {quizReussi
                  ? experience.quizExplication
                  : 'عدّل الشرط أو المنزلق فوق ولاحظ التغيّر ثم جرّب خيارًا آخر.'}
              </p>
            )}

            <button
              type="button"
              onClick={allerSuivante}
              className="btn btn-primary mt-3.5 min-h-[44px] w-full text-xs font-extrabold"
            >
              التجربة التالية ←
            </button>
          </div>
        </article>
      </FocusShell>

      {/* نافذة اختيار الوحدة والتجربة */}
      {selecteurOuvert && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="اختيار تجربة المختبر"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
        >
          <div
            dir="rtl"
            className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-naskh text-base font-black text-ink">اختر الوحدة والتجربة</h2>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="إغلاق"
                className="grid h-9 w-9 place-items-center rounded-xl bg-bg text-ink-soft"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {UNITES_LABO.map((u) => {
                const exps = experiencesDeUnite(u.id);
                return (
                  <div key={u.id} className="space-y-1">
                    <p className="text-xs font-extrabold text-forest">
                      الوحدة {nb(u.num)} · {u.titre}
                    </p>
                    <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                      {exps.map((e) => {
                        const active = e.id === experience.id;
                        const fait = Boolean(faits[e.id]);
                        return (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => choisirExperience(u.id, e.id)}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-right text-xs font-bold transition hover:bg-bg/70 ${
                              active ? 'bg-sage-soft/40 text-forest' : 'bg-paper text-ink'
                            }`}
                          >
                            <span className="truncate">{e.titre}</span>
                            {fait && (
                              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-forest text-paper">
                                <span className="block h-3 w-3">
                                  <IcoVerifie />
                                </span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
