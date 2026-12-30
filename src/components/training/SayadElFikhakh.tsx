// src/components/training/SayadElFikhakh.tsx
// صيّاد الفخاخ · 90 ثانية — سبرينت من 6 بطاقات فخّ مستخرجة من toutesLesCartesBanque()
// (مصفّاة على وحدات التلميذ المفعّلة افتراضيًا) مع تصحيح فوري وتسجيل الخطأ في errorSrs.

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Timer, X } from 'lucide-react';
import { toutesLesCartesBanque, type CarteBanque } from '../../utils/flashcardsBank';
import { recordMistake } from '../../utils/errorSrs';
import { unitLabel } from '../../utils/learnedUnits';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  learnedUnitIds: string[];
  uniteInitiale?: string; // undefined = learnedUnitIds, 'all' = كلّ الوحدات
  onFermer: () => void;
}

export interface SayadQuestion {
  card: CarteBanque;
  options: [string, string];
  correctIndex: 0 | 1;
}

const NB_QUESTIONS = 6;
const DUREE_SECONDES = 90;

export function buildSayadQuestions(
  learnedUnitIds: readonly string[],
  uniteFilter?: string,
  count: number = NB_QUESTIONS,
): SayadQuestion[] {
  const allPieges = toutesLesCartesBanque().filter((c) => c.type === 'piege' && c.verso[0]?.trim());
  const learnedSet = new Set(learnedUnitIds);

  let pool: CarteBanque[];
  if (uniteFilter === 'all') {
    pool = allPieges;
  } else if (uniteFilter) {
    pool = allPieges.filter((c) => c.uniteId === uniteFilter);
  } else {
    pool = allPieges.filter((c) => learnedSet.has(c.uniteId));
  }

  if (pool.length === 0) {
    pool = allPieges.slice(0, Math.max(count, 6));
  }

  const chosen = pool.slice(0, Math.min(count, pool.length));
  const fallbackPool = allPieges.length > 1 ? allPieges : pool;

  return chosen.map((card, i) => {
    const correctText = card.verso[0].trim();
    // اختيار مشتّت واقعي من بطاقة فخّ أخرى مختلفة عن الإجابة الصحيحة
    let distractor = '';
    for (let step = 1; step <= fallbackPool.length; step++) {
      const cand = fallbackPool[(i + step * 3) % fallbackPool.length];
      const txt = cand?.verso[0]?.trim() ?? '';
      if (cand && cand.id !== card.id && txt && txt !== correctText) {
        distractor = txt;
        break;
      }
    }
    if (!distractor) {
      distractor = 'لا يوجد فرق منهجي، نكتب نفس الجواب في كلّ الحالات.';
    }

    const correctFirst = i % 2 === 0;
    const options: [string, string] = correctFirst
      ? [correctText, distractor]
      : [distractor, correctText];
    const correctIndex: 0 | 1 = correctFirst ? 0 : 1;

    return { card, options, correctIndex };
  });
}

export default function SayadElFikhakh({
  learnedUnitIds,
  uniteInitiale,
  onFermer,
}: Props) {
  const [uniteScope, setUniteScope] = useState<string | undefined>(uniteInitiale);
  const [runSeed, setRunSeed] = useState(0);
  const questions = useMemo(
    () => buildSayadQuestions(learnedUnitIds, uniteScope, NB_QUESTIONS),
    [learnedUnitIds, uniteScope, runSeed], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DUREE_SECONDES);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof overlayRef.current?.scrollTo === 'function') {
      overlayRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [index, done]);

  useEffect(() => {
    if (done || questions.length === 0) return;
    if (timeLeft <= 0) {
      setDone(true);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timeLeft, done, questions.length]);

  const current = questions[index];
  const total = questions.length;

  function choose(idx: number) {
    if (!current || picked !== null) return;
    setPicked(idx);
    const ok = idx === current.correctIndex;
    setResults((prev) => [...prev, ok]);
    if (ok) {
      setScore((s) => s + 1);
      tapSuccess();
    } else {
      tapWarning();
      try {
        recordMistake({
          id: `fikhakh:${current.card.id}`,
          source: 'unit_bank',
          unitId: current.card.uniteId,
          titleAr: `فخّ الباك · ${unitLabel(current.card.uniteId)}`,
          mistakeSummaryAr: `انخدعتَ في فخّ حول: ${current.card.recto.slice(0, 72)}`,
          correctRuleAr: current.card.verso[0].slice(0, 140),
          questionPromptAr: current.card.recto,
          options: current.options,
          correctIndex: current.correctIndex,
        });
      } catch {
        // best-effort
      }
    }
  }

  function next() {
    tapLight();
    if (index + 1 >= total) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  function replay() {
    tapLight();
    setIndex(0);
    setPicked(null);
    setScore(0);
    setResults([]);
    setTimeLeft(DUREE_SECONDES);
    setDone(false);
    setRunSeed((n) => n + 1);
  }

  const ok = current && picked === current.correctIndex;
  const progress = total === 0 ? 1 : Math.min(1, (index + (done ? 1 : 0)) / total);

  const overlay = (
    <div
      ref={overlayRef}
      data-testid="sayad-elfikhakh-overlay"
      dir="rtl"
      className="fixed inset-0 z-[var(--z-challenge)] overflow-y-auto bg-[var(--studio-canvas)]"
    >
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
                صيّاد الفخاخ · {done ? 'الحصيلة' : `${index + 1} / ${total}`}
              </p>
              {!done && (
                <span
                  data-testid="sayad-timer"
                  className={`tnum inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                    timeLeft <= 20
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{timeLeft} ث</span>
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]">
              <div
                className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="sayad-close-btn"
            onClick={() => {
              tapLight();
              onFermer();
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
            aria-label="إغلاق صيّاد الفخاخ"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* شريط اختيار نطاق الوحدات عند البداية فقط */}
        {!done && index === 0 && picked === null && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUniteScope(undefined)}
              className={`min-h-[34px] rounded-full border px-3 text-[11px] font-extrabold ${
                uniteScope === undefined
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
              }`}
            >
              وحداتي المفعّلة
            </button>
            <button
              type="button"
              onClick={() => setUniteScope('all')}
              className={`min-h-[34px] rounded-full border px-3 text-[11px] font-extrabold ${
                uniteScope === 'all'
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
              }`}
            >
              كلّ الوحدات
            </button>
          </div>
        )}

        <section className="studio-card p-4 sm:p-5">
          {!done && current && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-800 dark:text-amber-300">
                  فخّ الباك · {unitLabel(current.card.uniteId)}
                </span>
                <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  اختر الجواب الصحيح
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
                <p className="font-naskh text-[15px] font-black leading-relaxed text-[var(--studio-ink)] sm:text-base">
                  {current.card.recto}
                </p>
              </div>

              <div className="grid gap-2.5">
                {current.options.map((opt, idx) => {
                  const isPicked = picked === idx;
                  const isRight = idx === current.correctIndex;
                  let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
                  if (picked !== null && isRight) {
                    cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                  }
                  if (picked !== null && isPicked && !isRight) {
                    cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-testid={`sayad-option-${idx}`}
                      disabled={picked !== null}
                      onClick={() => choose(idx)}
                      className={`min-h-[52px] w-full rounded-xl border px-4 py-3 text-right text-[13px] font-bold leading-relaxed transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div
                  data-testid="sayad-feedback"
                  className={`rounded-2xl border p-4 ${
                    ok
                      ? 'border-emerald-500/35 bg-emerald-500/10'
                      : 'border-amber-500/35 bg-amber-500/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {ok ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    )}
                    <p className="text-sm font-black text-[var(--studio-ink)]">
                      {ok ? 'تجنّبتَ الفخّ ✓' : 'هذا فخّ يتكرّر — سُجّل في مراجعتك'}
                    </p>
                  </div>
                  <p className="mt-1.5 text-[12.5px] font-bold leading-relaxed text-[var(--studio-ink)]">
                    القاعدة: {current.card.verso[0]}
                  </p>
                  {current.card.verso[1] && (
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--studio-ink-muted)]">
                      {current.card.verso[1]}
                    </p>
                  )}
                  <button
                    type="button"
                    data-testid="sayad-next-btn"
                    onClick={next}
                    className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
                  >
                    <span>{index + 1 >= total ? 'عرض النتيجة' : 'الفخّ التالي'}</span>
                    <span aria-hidden="true">←</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {done && (
            <div data-testid="sayad-summary" className="space-y-4 py-2 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="tnum font-naskh text-3xl font-black text-[var(--studio-ink)]">
                  {score}/{total}
                </p>
                <p className="mt-1 text-sm font-bold text-[var(--studio-ink)]">
                  {score === total
                    ? 'دقّة عالية — لم تنخدع بأيّ فخّ.'
                    : 'كلّ فخّ كشفته اليوم هو نقطة مضمونة في الباك.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {results.map((r, i) => (
                  <span
                    key={i}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black ${
                      r
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {r ? '✓' : '↺'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={replay}
                  className="studio-btn-quiet min-h-[48px] text-sm font-extrabold"
                >
                  جولة أخرى
                </button>
                <button
                  type="button"
                  onClick={() => {
                    tapLight();
                    onFermer();
                  }}
                  className="studio-cta-primary min-h-[48px] text-sm"
                >
                  رجوع
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );

  return overlay;
}

export function SayadElFikhakhPortal(props: Props) {
  const node = <SayadElFikhakh {...props} />;
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}
