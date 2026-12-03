// src/components/RappelTroisQuestions.tsx
// إحماء اختياري سريع من 3 أسئلة (3 دقائق) داخل «تدريباتي»:
// يقرأ الأسئلة مباشرة من `QCM_LECONS` (أولوية للدروس المستحقّة في SM-2)،
// وعند الخطأ يسأل التلميذ طوعًا «من أين جاء خطؤك في هذا التمرين؟» (`CAUSES_QCM`) لتحديث `profilErreurs`،
// وفي الختام يُغلق الأخطاء الغائبة بصدق ويُعلِم حلقة التوجيه (`onTravailEffectue`).

import { useMemo, useState } from 'react';
import { CAUSES_QCM, type ErrorCode } from '../data/moustakchifCoach';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import { bilanDuRappelAr, tirerTroisQuestionsRappel } from '../utils/invitationMoustakchif';
import { cloreErreursAbsentes, enregistrerErreur } from '../utils/profilErreurs';
import { IcoChrono } from './Icones';

interface Props {
  etat: Etat;
  ouvertInitial?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
}

export default function RappelTroisQuestions({
  etat,
  ouvertInitial = false,
  onTravailEffectue,
  onOuvrirLecon,
}: Props) {
  const [ouvert, setOuvert] = useState(ouvertInitial);
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => tirerTroisQuestionsRappel(etat, undefined, seed), [etat, seed]);

  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [causeDeclaree, setCauseDeclaree] = useState<ErrorCode | null>(null);
  const [bonnes, setBonnes] = useState(0);
  const [erreursSeance, setErreursSeance] = useState<ErrorCode[]>([]);
  const [termine, setTermine] = useState(false);
  const [fermeesAr, setFermeesAr] = useState<number>(0);

  if (questions.length === 0) return null;

  const courante = questions[index];
  const estJuste = choix !== null && choix === courante?.indexCorrect;
  const estFaux = choix !== null && choix !== courante?.indexCorrect;

  function recommencer(nouvelleSerie: boolean) {
    if (nouvelleSerie) setSeed((s) => s + 1);
    setIndex(0);
    setChoix(null);
    setCauseDeclaree(null);
    setBonnes(0);
    setErreursSeance([]);
    setTermine(false);
    setFermeesAr(0);
    setOuvert(true);
  }

  function choisirOption(optIdx: number) {
    if (choix !== null || !courante) return;
    setChoix(optIdx);
    if (optIdx === courante.indexCorrect) {
      setBonnes((b) => b + 1);
    }
  }

  function declarerCause(code: ErrorCode) {
    if (causeDeclaree) return;
    setCauseDeclaree(code);
    enregistrerErreur(code);
    setErreursSeance((prev) => [...prev, code]);
  }

  function suivant() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setChoix(null);
      setCauseDeclaree(null);
    } else {
      const { nouvellementFermees } = cloreErreursAbsentes(erreursSeance);
      setFermeesAr(nouvellementFermees.length);
      setTermine(true);
      onTravailEffectue?.();
    }
  }

  if (!ouvert) {
    return (
      <section
        dir="rtl"
        aria-label="إحماء الأسئلة الثلاثة الاختياري"
        className="carte border-forest/30 bg-paper p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-sage-soft px-2 py-0.5 text-[11px] font-extrabold text-forest">
                <span className="block h-3.5 w-3.5">
                  <IcoChrono />
                </span>
                3 دقائق · اختياري
              </span>
              <span className="text-[11px] font-bold text-mute">استرجاع متباعد من دروسك</span>
            </div>
            <h2 className="font-naskh mt-1.5 text-base font-extrabold text-ink">
              إحماء الأسئلة الثلاثة مع المستكشف
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
              ثلاثة أسئلة سريعة لتنشيط الذاكرة وتحديد سبب أي خطأ بدقّة دون علامة أو ضغط وقت.
            </p>
          </div>
          <button
            type="button"
            data-testid="rappel-3q-start"
            onClick={() => recommencer(false)}
            className="btn btn-secondary min-h-[42px] shrink-0 whitespace-nowrap px-4 text-xs"
          >
            ابدأ الإحماء الآن
          </button>
        </div>
      </section>
    );
  }

  if (termine) {
    const bilan = bilanDuRappelAr(bonnes, questions.length);
    return (
      <section
        dir="rtl"
        aria-label="حصيلة إحماء الأسئلة الثلاثة"
        className="carte border-forest/35 bg-sage-soft/45 p-4 sm:p-5"
      >
        <p className="oeil">انتهى الإحماء الاختياري</p>
        <h2 className="font-naskh mt-1 text-lg font-black text-ink">{bilan.titreAr}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{bilan.messageAr}</p>
        {fermeesAr > 0 && (
          <p className="mt-2 rounded-xl border border-forest/25 bg-primary-soft px-3 py-2 text-xs font-extrabold text-forest">
            ✓ أحسنت! أُغلق {nb(fermeesAr)} من الأخطاء المتكرّرة السابقة بعد نجاحك المتتالي دون تكراره.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => recommencer(true)}
            className="btn btn-primary min-h-[40px] flex-1 text-xs"
          >
            جولة جديدة (3 أسئلة أخرى)
          </button>
          <button
            type="button"
            onClick={() => setOuvert(false)}
            className="btn btn-ghost min-h-[40px] px-4 text-xs"
          >
            إغلاق
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      dir="rtl"
      aria-label="سؤال من إحماء الأسئلة الثلاثة"
      className="carte border-forest/35 bg-paper p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mention mention--vert text-[11px]">
          السؤال {nb(index + 1)} من {nb(questions.length)}
        </span>
        <span className="truncate text-[11px] font-bold text-mute">{courante.titreLeconAr}</span>
      </div>

      <h3 className="font-naskh mt-3 text-base font-extrabold leading-relaxed text-ink">
        {courante.question}
      </h3>

      <div className="mt-3 space-y-2">
        {courante.options.map((opt, idx) => {
          const estBonneOpt = choix !== null && idx === courante.indexCorrect;
          const estChoisieFausse = choix === idx && idx !== courante.indexCorrect;
          return (
            <button
              key={idx}
              type="button"
              disabled={choix !== null}
              onClick={() => choisirOption(idx)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition-colors ${
                estBonneOpt
                  ? 'border-forest bg-primary-soft text-forest font-extrabold'
                  : estChoisieFausse
                    ? 'border-clay bg-clay-soft text-clay'
                    : 'border-line bg-bg text-ink hover:border-forest/50 hover:bg-sage-soft/50'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* التغذية الراجعة الفورية بالفصحى */}
      {choix !== null && (
        <div className="mt-3 space-y-3">
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed ${
              estJuste
                ? 'border-forest/30 bg-primary-soft/65 text-ink'
                : 'border-honey-line bg-honey-soft/75 text-ink'
            }`}
          >
            <p className={`font-extrabold ${estJuste ? 'text-forest' : 'text-honey-ink'}`}>
              {estJuste ? '✓ إجابة دقيقة!' : 'توضيح علمي سريع:'}
            </p>
            <p className="mt-1">{courante.explication}</p>
            {onOuvrirLecon && (
              <button
                type="button"
                onClick={() => onOuvrirLecon(courante.lessonId)}
                className="mt-1.5 text-[11px] font-extrabold text-forest underline"
              >
                راجع درس «{courante.titreLeconAr}» ←
              </button>
            )}
          </div>

          {/* التصريح الطوعي بسبب الخطأ لتغذية سجل الأخطاء (CAUSES_QCM) */}
          {estFaux && (
            <div className="rounded-xl border border-line bg-bg p-3">
              <p className="text-xs font-extrabold text-ink">
                من أين جاء خطؤك في هذا التمرين؟ (اختياري — يساعد المستكشف على توجيهك)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CAUSES_QCM.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={causeDeclaree !== null}
                    onClick={() => declarerCause(c.code)}
                    className={`chip px-2.5 py-1.5 text-[11px] ${
                      causeDeclaree === c.code
                        ? 'border-forest bg-primary-soft text-forest font-extrabold'
                        : ''
                    }`}
                  >
                    {c.labelAr}
                  </button>
                ))}
              </div>
              {causeDeclaree && (
                <p className="mt-1.5 text-[11px] font-bold text-forest">
                  ✓ سُجّل السبب محليًّا لتفاديه في التمارين القادمة.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={suivant}
            className="btn btn-primary min-h-[42px] w-full text-xs"
          >
            {index + 1 < questions.length ? 'السؤال التالي ←' : 'عرض الحصيلة النهائية'}
          </button>
        </div>
      )}
    </section>
  );
}
