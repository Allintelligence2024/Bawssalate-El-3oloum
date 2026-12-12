// تحدّي «صحّح ورقة زميلك (90 ثانية)» داخل <FocusShell>:
// صفر كتابة، صفر شاشة إعداد — 3 أوراق قصيرة باللمس فقط لتبنّي عين المصحّح ONEC (0.50 ن).

import { useMemo, useState } from 'react';
import {
  construireDefiCopie90s,
  type CarteCopie90s,
} from '../../data/methodologie/methodeExpress';
import { ICONES_STUDIO } from '../../data/studioAssets';
import { nb } from '../../utils/dates';
import { enregistrerErreurBoucle } from '../../utils/errorLog';
import { sonFaux, sonJuste } from '../../utils/son';
import { noterReponse } from '../../utils/stats';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';

interface Props {
  uniteId?: string;
  onTerminer?: (resultat: { score: number; total: number }) => void;
  onQuitter: () => void;
}

export default function DefiCorrigeCopie90s({
  uniteId,
  onTerminer,
  onQuitter,
}: Props) {
  const [tour, setTour] = useState(0);
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [termine, setTermine] = useState(false);

  const cartes: CarteCopie90s[] = useMemo(
    () => construireDefiCopie90s({ uniteId, tour }),
    [uniteId, tour],
  );

  const carte = cartes[index] ?? cartes[0];
  const estJuste = choix !== null && carte && choix === carte.bonneIndex;

  function repondre(idx: number): void {
    if (choix !== null || !carte) return;
    setChoix(idx);
    const juste = idx === carte.bonneIndex;
    noterReponse('atelier', juste);
    if (juste) {
      setScore((s) => s + 1);
      sonJuste();
    } else {
      sonFaux();
      enregistrerErreurBoucle({
        id: `methodo-90s:${carte.id}`,
        uniteId: carte.uniteId,
        competence: 'consigne',
        sourceType: 'methodo',
        sourceId: carte.id,
        titre: `صحّح ورقة زميلك · ${carte.uniteLabel}`,
        detail: carte.phraseFautive,
        piege: carte.correctionCourte,
      });
    }
  }

  function suivant(): void {
    if (index + 1 < cartes.length) {
      setIndex((i) => i + 1);
      setChoix(null);
    } else {
      setTermine(true);
      onTerminer?.({ score, total: cartes.length });
    }
  }

  function nouvelleSerie(): void {
    setTour((t) => t + 1);
    setIndex(0);
    setChoix(null);
    setScore(0);
    setTermine(false);
  }

  if (!carte) return null;

  return (
    <FocusShell
      testId="defi-corrige-copie-90s-shell"
      titre="صحّح ورقة زميلك · 90 ثا"
      progression={
        termine
          ? { actuel: cartes.length, total: cartes.length, pct: 100 }
          : { actuel: index + 1, total: cartes.length }
      }
      onQuitter={onQuitter}
      labelQuitter="العودة إلى المنهجية"
      maxWidthClass="max-w-2xl"
      footerAction={
        termine ? (
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="btn-90s-new-round"
              onClick={nouvelleSerie}
              className="studio-cta-primary flex-1 text-sm"
            >
              <span>جولة جديدة (3 أوراق)</span>
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              data-testid="btn-90s-exit"
              onClick={onQuitter}
              className="studio-btn-quiet px-4 text-xs font-extrabold"
            >
              رجوع
            </button>
          </div>
        ) : choix !== null ? (
          <button
            type="button"
            data-testid="btn-90s-next"
            onClick={suivant}
            className="studio-cta-primary w-full text-sm"
          >
            <span>
              {index + 1 < cartes.length ? 'الورقة التالية' : 'اعرض خلاصة الـ 90 ثانية'}
            </span>
            <span aria-hidden="true">←</span>
          </button>
        ) : undefined
      }
    >
      {!termine ? (
        <div className="space-y-4">
          {/* ورقة الزميل: سؤال الباك + إجابة من سطرين–3 أسطر */}
          <article
            data-testid="defi-90s-card"
            className="studio-card space-y-3.5 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
                {carte.uniteLabel}
              </span>
              <span className="studio-brass-tag tnum px-2.5 py-0.5 text-[11px]">
                ورقة <BdiLtr>{`${nb(index + 1)} / ${nb(cartes.length)}`}</BdiLtr>
              </span>
            </div>

            <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3.5 py-2.5">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                التعليمة:
              </p>
              <p className="mt-0.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)] sm:text-sm">
                <ScientificText text={carte.consigne} />
              </p>
            </div>

            <div
              className="rounded-2xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/35 p-3.5"
              aria-label="إجابة الزميل قيد التصحيح"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-[var(--studio-ink-muted)]">
                  إجابة زميلك على الورقة:
                </span>
                <span className="tnum text-[11px] font-extrabold text-rose-400">
                  <BdiLtr>-0.50</BdiLtr> ن
                </span>
              </div>
              <p className="space-y-1.5 text-xs leading-relaxed text-[var(--studio-ink)] sm:text-sm">
                <span className="block">
                  <ScientificText text={carte.phraseSaine} />
                </span>
                <span
                  className={`block rounded-lg px-2 py-1 transition ${
                    choix !== null
                      ? 'bg-rose-500/12 font-bold text-[var(--studio-ink)] ring-1 ring-rose-500/35'
                      : ''
                  }`}
                >
                  <ScientificText text={carte.phraseFautive} />
                </span>
              </p>
            </div>
          </article>

          {/* السؤال السريع بلمسة واحدة: أين ضاعت 0.50 ن؟ */}
          <section className="studio-card space-y-3 p-4 sm:p-5" aria-label="سؤال المصحّح">
            <h1 className="font-naskh text-base font-black text-[var(--studio-ink)] sm:text-lg">
              أين ضاعت <BdiLtr className="text-rose-400">0.50</BdiLtr> ن في هذه الإجابة؟
            </h1>

            <div className="space-y-2.5">
              {carte.options.map((opt, idx) => {
                const selectionne = choix === idx;
                const estBonne = idx === carte.bonneIndex;
                let style =
                  'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50';
                if (choix !== null) {
                  if (estBonne) {
                    style =
                      'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                  } else if (selectionne) {
                    style =
                      'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
                  } else {
                    style =
                      'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 text-[var(--studio-ink-muted)] opacity-65';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`btn-90s-opt-${idx}`}
                    disabled={choix !== null}
                    onClick={() => repondre(idx)}
                    className={`min-h-[52px] w-full rounded-2xl border px-4 py-3 text-right text-xs font-bold leading-relaxed transition active:scale-[0.99] sm:text-sm ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {choix !== null && (
              <div
                role="status"
                data-testid="defi-90s-feedback"
                className={`space-y-1.5 rounded-2xl border p-3.5 text-xs leading-snug ${
                  estJuste
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                    : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
                }`}
              >
                <p className="font-bold">
                  <span className="font-black text-[var(--studio-emerald)]">✓ المطلوب: </span>
                  <ScientificText text={carte.regleMemo} />
                </p>
                <p className="text-[11.5px] font-bold text-rose-500 dark:text-rose-300">
                  ⚠️ تجنّب: <ScientificText text={carte.correctionCourte} />
                </p>
              </div>
            )}
          </section>
        </div>
      ) : (
        <section
          data-testid="defi-90s-summary"
          className="studio-hero space-y-4 p-6 text-center"
        >
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-emerald-300/20 bg-white/[0.06] p-2.5">
            <img
              src={ICONES_STUDIO.methodCompass}
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="space-y-1.5">
            <span className="studio-brass-tag tnum inline-block px-3 py-0.5 text-xs">
              <BdiLtr>{`${nb(score)} / ${nb(cartes.length)}`}</BdiLtr> أوراق مصحّحة
            </span>
            <h2 className="font-naskh text-xl font-black text-[#F3F6F4]">
              انتهى تحدّي 90 ثانية — عينك الآن كعين المصحّح
            </h2>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#9BB3A8]">
              {score === cartes.length
                ? 'رصدت كلّ أخطاء 0.50 ن بدقّة. طبّق نفس المنعكس مباشرة على تمرين باك حقيقي.'
                : 'كلّ خطأ كشفته الآن في ورقة غيرك لن تقع فيه يوم الباك.'}
            </p>
          </div>
        </section>
      )}
    </FocusShell>
  );
}
