// src/components/training/SprintDrills5.tsx
// تحدّي 5 أو 10 أسئلة سريعة — يسحب من src/data/drills/* (مصفّاة على learnedUnitIds افتراضيًا)
// مع تصحيح فوري وتسجيل الأخطاء في errorSrs.

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, X } from 'lucide-react';
import { ITEMS as DRILLS_D1 } from '../../data/drills/domaine1';
import { ITEMS as DRILLS_D2 } from '../../data/drills/domaine2';
import { ITEMS as DRILLS_D3 } from '../../data/drills/domaine3';
import type { ItemDrill } from '../../data/drills/types';
import { recordMistake } from '../../utils/errorSrs';
import { UNIT_ORDER, unitLabel } from '../../utils/learnedUnits';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  learnedUnitIds: string[];
  tailleInitiale?: 5 | 10;
  uniteInitiale?: string; // undefined = learnedUnitIds, 'all' = كلّ الوحدات
  onFermer: () => void;
}

const ALL_DRILLS: readonly ItemDrill[] = [...DRILLS_D1, ...DRILLS_D2, ...DRILLS_D3];

function unitNumber(unitId: string): number {
  const idx = UNIT_ORDER.indexOf(unitId);
  return idx >= 0 ? idx + 1 : 0;
}

export function pickSprintDrills(
  learnedUnitIds: readonly string[],
  count: 5 | 10 = 5,
  uniteFilter?: string,
): ItemDrill[] {
  let pool: readonly ItemDrill[];
  if (uniteFilter === 'all') {
    pool = ALL_DRILLS;
  } else if (uniteFilter) {
    const n = unitNumber(uniteFilter);
    pool = ALL_DRILLS.filter((d) => d.u === n);
  } else {
    const nums = new Set(learnedUnitIds.map(unitNumber).filter((n) => n > 0));
    pool = ALL_DRILLS.filter((d) => nums.has(d.u));
  }

  if (pool.length === 0) return [];
  return pool.slice(0, Math.min(count, pool.length));
}

export default function SprintDrills5({
  learnedUnitIds,
  tailleInitiale = 5,
  uniteInitiale,
  onFermer,
}: Props) {
  const [taille, setTaille] = useState<5 | 10>(tailleInitiale);
  const [uniteScope, setUniteScope] = useState<string | undefined>(uniteInitiale);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  const questions = useMemo(
    () => pickSprintDrills(learnedUnitIds, taille, uniteScope),
    [learnedUnitIds, taille, uniteScope],
  );

  useEffect(() => {
    if (typeof overlayRef.current?.scrollTo === 'function') {
      overlayRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [index, done]);

  const q = questions[index];
  const total = questions.length;

  const shuffledOpts = useMemo(() => {
    if (!q) return [];
    const list = q.o.map((text, idx) => ({ text, isCorrect: idx === 0 }));
    for (let i = list.length - 1; i > 0; i--) {
      const j = (q.id.charCodeAt(q.id.length - 1) + i * 7) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [q]);

  function choose(idx: number) {
    if (!q || picked !== null) return;
    setPicked(idx);
    const isOk = shuffledOpts[idx]?.isCorrect === true;
    if (isOk) {
      setScore((s) => s + 1);
      tapSuccess();
    } else {
      tapWarning();
      try {
        const wrongText = shuffledOpts[idx]?.text ?? 'إجابة غير صحيحة';
        recordMistake({
          id: `drill:${q.id}`,
          source: 'unit_bank',
          unitId: `u${q.u}`,
          titleAr: `سؤال سريع · ${unitLabel(`u${q.u}`)}`,
          mistakeSummaryAr: `اخترتَ: ${wrongText.slice(0, 80)}`,
          correctRuleAr: q.e.slice(0, 140),
          questionPromptAr: q.q,
          options: [q.o[0], q.o[1] ?? wrongText],
          correctIndex: 0,
        });
      } catch {
        // best-effort
      }
    }
  }

  function next() {
    tapLight();
    if (index + 1 >= total) setDone(true);
    else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  function resetAll(nextTaille?: 5 | 10, nextScope?: string | undefined) {
    if (nextTaille) setTaille(nextTaille);
    if (nextScope !== undefined || nextScope === undefined) setUniteScope(nextScope);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  const progress = total === 0 ? 1 : Math.min(1, (index + (done ? 1 : 0)) / total);

  const overlay = (
    <div
      ref={overlayRef}
      data-testid="sprint-drills-overlay"
      dir="rtl"
      className="fixed inset-0 z-[var(--z-challenge)] overflow-y-auto bg-[var(--studio-canvas)]"
    >
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="tnum text-xs font-extrabold text-[var(--studio-ink-muted)]">
              أسئلة سريعة · {done ? 'الحصيلة' : `${index + 1} / ${total}`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]">
              <div
                className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="sprint-drills-close-btn"
            onClick={() => {
              tapLight();
              onFermer();
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {!done && index === 0 && picked === null && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {([5, 10] as const).map((n) => (
              <button
                key={n}
                type="button"
                data-testid={`sprint-size-${n}`}
                onClick={() => resetAll(n, uniteScope)}
                className={`min-h-[34px] rounded-full border px-3 text-[11px] font-extrabold ${
                  taille === n
                    ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                }`}
              >
                {n} أسئلة
              </button>
            ))}
            <button
              type="button"
              onClick={() => resetAll(taille, undefined)}
              className={`min-h-[34px] rounded-full border px-3 text-[11px] font-extrabold ${
                uniteScope === undefined
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
              }`}
            >
              وحداتي
            </button>
            <button
              type="button"
              onClick={() => resetAll(taille, 'all')}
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
          {!done && q && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-[var(--studio-emerald-soft)] px-3 py-1 text-[11px] font-black text-[var(--studio-emerald)]">
                  {unitLabel(`u${q.u}`)}
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
                <p className="font-naskh text-[15px] font-black leading-relaxed text-[var(--studio-ink)]">
                  {q.q}
                </p>
              </div>

              <div className="grid gap-2">
                {shuffledOpts.map((opt, idx) => {
                  const isPicked = picked === idx;
                  let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
                  if (picked !== null && opt.isCorrect) {
                    cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                  }
                  if (picked !== null && isPicked && !opt.isCorrect) {
                    cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => choose(idx)}
                      className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] font-bold leading-relaxed transition ${cls}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
                  <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">{q.e}</p>
                  <button
                    type="button"
                    data-testid="sprint-drills-next-btn"
                    onClick={next}
                    className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
                  >
                    <span>{index + 1 >= total ? 'عرض النتيجة' : 'السؤال التالي'}</span>
                    <span aria-hidden="true">←</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {done && (
            <div data-testid="sprint-drills-summary" className="space-y-4 py-2 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="tnum font-naskh text-3xl font-black text-[var(--studio-ink)]">
                  {score}/{total}
                </p>
                <p className="mt-1 text-sm font-bold text-[var(--studio-ink)]">
                  {score === total
                    ? 'إتقان سريع وواضح.'
                    : 'الأسئلة الخاطئة سُجّلت في المراجعة لتعود إليك في وقتها.'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => resetAll(taille, uniteScope)}
                  className="studio-btn-quiet min-h-[48px] text-sm font-extrabold"
                >
                  إعادة التحدّي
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

export function SprintDrills5Portal(props: Props) {
  const node = <SprintDrills5 {...props} />;
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}
