// مختبر الفضول التفاعلي — نسخة نظيفة داخل <FocusShell>:
// • يبدأ فورًا بالوحدة الحالية مع مبدّل مضغوط في الشريط العلوي (الوحدة X · تجربة Y ▾)
// • المخطط التفاعلي SVG والمنزلق والشرط فوق خطّ الطيّ مباشرة (بلا صندوق تعليمات من 3 خطوات)
// • سؤال تحقّق بلمسة واحدة وقراءة صوتية عند الطلب.

import { useEffect, useMemo, useRef, useState } from 'react';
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
  uniteInitiale?: string;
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
    // وضع خاص أو تخزين ممتلئ — نتجاهل بهدوء
  }
}

function resoudreUniteDepart(uniteInitiale?: string): string {
  if (uniteInitiale && UNITES_LABO.some((u) => u.id === uniteInitiale)) {
    return uniteInitiale;
  }
  return UNITES_LABO[0]?.id ?? 'u1';
}

export default function LaboratoireCuriosite({
  uniteInitiale,
  onFermer,
  onAteliers,
  onBoussoleEvent,
}: Props) {
  const departUnite = resoudreUniteDepart(uniteInitiale);
  const [uniteActive, setUniteActive] = useState<string>(departUnite);
  const [expId, setExpId] = useState<string>(
    () => experiencesDeUnite(departUnite)[0]?.id ?? EXPERIENCES_LABO[0]?.id ?? 'u1-transcription',
  );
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

  const idxExpDansUnite = Math.max(
    1,
    experiencesUnite.findIndex((e) => e.id === experience.id) + 1,
  );

  const [conditionId, setConditionId] = useState<string>(experience.conditions[0]?.id ?? '');
  const [valeurSlider, setValeurSlider] = useState<number>(experience.sliderDefaut);
  const [choixQuiz, setChoixQuiz] = useState<number | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);
  const [scriptVoixOuvert, setScriptVoixOuvert] = useState(false);
  const expCardRef = useRef<HTMLElement | null>(null);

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

  function choisirUnite(uid: string): void {
    sonClic();
    setUniteActive(uid);
    const liste = experiencesDeUnite(uid);
    if (liste[0]) setExpId(liste[0].id);
  }

  function choisirExperience(id: string): void {
    sonClic();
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
    const idx = EXPERIENCES_LABO.findIndex((e) => e.id === experience.id);
    const next = EXPERIENCES_LABO[(idx + 1) % EXPERIENCES_LABO.length];
    if (next) {
      setUniteActive(next.uniteId);
      setExpId(next.id);
    }
  }

  const quizReussi = choixQuiz === experience.quizBonneIndex;
  const indexGlobal = Math.max(
    1,
    EXPERIENCES_LABO.findIndex((e) => e.id === experience.id) + 1,
  );

  return (
    <>
      <FocusShell
        testId="labo-curiosite-shell"
        titre="التجارب التفاعلية"
        progression={{ actuel: indexGlobal, total: EXPERIENCES_LABO.length }}
        onQuitter={onFermer ?? onAteliers}
        maxWidthClass="max-w-3xl"
        actionGauche={
          <button
            type="button"
            data-testid="labo-picker-btn"
            onClick={() => {
              sonClic();
              setSelecteurOuvert(true);
            }}
            aria-expanded={selecteurOuvert}
            aria-label="تغيير الوحدة والتجربة"
            className="inline-flex h-9 max-w-[140px] items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink transition hover:border-forest"
          >
            <span className="truncate tnum">
              و{nb(experience.uniteNum)} · ت{nb(idxExpDansUnite)}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
          </button>
        }
      >
        <article
          ref={expCardRef}
          data-module="boussole"
          data-testid="labo-experience-card"
          className="space-y-3 pb-6"
        >
          {/* عنوان التجربة + زر الصوت المدمج */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="font-naskh text-base font-black text-ink sm:text-lg">
                {experience.titre}
              </h1>
              <p className="mt-0.5 text-xs font-bold leading-snug text-forest-deep">
                {experience.questionCuriosite}
              </p>
            </div>
            <button
              type="button"
              onClick={basculerLectureVoix}
              data-testid="labo-voix-btn"
              aria-label={enLectureVoix ? 'إيقاف الصوت' : 'اسمع شرح التجربة'}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                enLectureVoix || scriptVoixOuvert
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-paper text-forest hover:border-forest'
              }`}
            >
              {enLectureVoix ? (
                <VolumeX className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {scriptVoixOuvert && (
            <div
              data-testid="labo-voix-script"
              role="status"
              className="rounded-xl border border-forest/30 bg-sage-soft/45 p-3 text-xs leading-relaxed text-ink"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-forest">
                  {enLectureVoix ? 'قراءة صوتية…' : 'ملخّص صوتي سريع:'}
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
                {resultat.observation} — <strong>{resultat.conclusion}</strong>
              </p>
            </div>
          )}

          {/* 1. المخطط التفاعلي SVG فوق خطّ الطيّ مباشرة */}
          <SchemaLaboSvg
            experience={experience}
            conditionId={conditionId}
            valeurSlider={valeurSlider}
            resultat={resultat}
          />

          {/* 2. التحكّم الفوري: الشرط + المنزلق */}
          <div className="carte space-y-3 p-3.5">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="الشرط التجريبي">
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
                        ? 'border-forest bg-forest text-paper shadow-sm'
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
                <BdiLtr className="rounded-lg bg-forest px-2.5 py-0.5 text-xs font-black text-paper">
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
              <div className="mt-1 flex justify-between text-[11px] font-bold text-mute">
                <BdiLtr>{`${experience.sliderMin} ${experience.sliderUnite}`}</BdiLtr>
                <BdiLtr>{`${experience.sliderMax} ${experience.sliderUnite}`}</BdiLtr>
              </div>
            </div>
          </div>

          {/* الملاحظة والاستنتاج اللحظيّان */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-paper p-3.5">
              <p className="text-xs font-black text-forest">الملاحظة</p>
              <p className="mt-1 text-xs leading-relaxed text-ink sm:text-sm">
                {resultat.observation}
              </p>
            </div>
            <div className="rounded-2xl border border-forest/30 bg-sage-soft/40 p-3.5">
              <p className="text-xs font-black text-forest-deep">الاستنتاج</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-forest-deep sm:text-sm">
                {resultat.conclusion}
              </p>
            </div>
          </div>

          {/* 3. سؤال التحقّق السريع بلمسة واحدة */}
          <div className="carte space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-forest">تحقّق سريع</p>
              {quizReussi && (
                <span className="rounded-lg bg-forest px-2 py-0.5 text-[11px] font-extrabold text-paper">
                  ✓ مثبّتة
                </span>
              )}
            </div>
            <p className="text-sm font-extrabold text-ink">{experience.quizQuestion}</p>

            <div className="grid gap-2">
              {experience.quizOptions.map((opt, idx) => {
                const estChoisi = choixQuiz === idx;
                const estBon = idx === experience.quizBonneIndex;
                let cls = 'border-line bg-paper text-ink hover:border-forest';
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
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold transition-colors sm:text-sm ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {choixQuiz !== null && (
              <div
                role="status"
                className={`rounded-xl border p-3 text-xs font-bold leading-relaxed ${
                  quizReussi
                    ? 'border-forest/35 bg-sage-soft/60 text-forest-deep'
                    : 'border-clay/35 bg-clay-soft/60 text-clay'
                }`}
              >
                {quizReussi
                  ? experience.quizExplication
                  : 'جرّب تعديل الشرط أو المنزلق فوق ولاحظ التغيّر ثم أعد المحاولة.'}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  setConditionId(experience.conditions[0]?.id ?? '');
                  setValeurSlider(experience.sliderDefaut);
                }}
                className="btn-mini min-h-[40px]"
              >
                إعادة ضبط
              </button>
              <button
                type="button"
                onClick={allerSuivante}
                className="btn btn-primary min-h-[42px] px-4 text-xs"
              >
                التجربة التالية ←
              </button>
            </div>
          </div>
        </article>
      </FocusShell>

      {/* نافذة اختيار الوحدة والتجربة (مطوية افتراضيًا) */}
      {selecteurOuvert && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="اختر الوحدة والتجربة"
          data-testid="labo-picker-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
          className="fixed inset-0 z-[96] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
        >
          <div className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="font-naskh text-base font-black text-ink">اختر الوحدة والتجربة</h2>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-bg text-ink-soft hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {UNITES_LABO.map((u) => {
                  const active = u.id === uniteActive;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => choisirUnite(u.id)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-xl border px-2.5 text-xs font-extrabold transition-colors ${
                        active
                          ? 'border-forest bg-forest text-paper'
                          : 'border-line bg-bg text-ink-soft hover:border-forest'
                      }`}
                    >
                      و{nb(u.num)} · {u.titre}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-line pt-3">
                {experiencesUnite.map((exp, idx) => {
                  const active = exp.id === experience.id;
                  const fait = Boolean(faits[exp.id]);
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => choisirExperience(exp.id)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition ${
                        active
                          ? 'border-forest bg-sage-soft/55 text-forest-deep'
                          : 'border-line bg-paper text-ink hover:border-forest'
                      }`}
                    >
                      <span className="truncate">
                        {nb(idx + 1)}. {exp.titre}
                      </span>
                      {fait && (
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-forest text-paper"
                          aria-label="منجزة"
                        >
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
          </div>
        </div>
      )}
    </>
  );
}
