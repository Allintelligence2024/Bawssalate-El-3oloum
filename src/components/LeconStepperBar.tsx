// شريط التنقّل بالخطوات الصغيرة داخل قارئ الدرس (الفهم والمحاكي / الخلاصة والصوت).
// يدعم الوضعين الداكن والفاتح بنظافة، مع زرّ اختياري «عرض الكل» وتمرير ناعم لأعلى عند تغيير الخطوة.

import type { ReactNode } from 'react';

export interface LeconStepMeta {
  id: string;
  titleAr: string;
}

interface HeaderProps {
  steps: LeconStepMeta[];
  currentStep: number;
  showAll: boolean;
  onSelectStep: (idx: number) => void;
  onToggleShowAll: () => void;
  microGuideAr?: string;
}

export function LeconStepperHeader({
  steps,
  currentStep,
  showAll,
  onSelectStep,
  onToggleShowAll,
  microGuideAr = 'خطوة بخطوة بلا تعب',
}: HeaderProps) {
  if (steps.length <= 1) return null;
  const safeIdx = Math.min(Math.max(0, currentStep), steps.length - 1);
  const progress = Math.round(((safeIdx + 1) / steps.length) * 100);

  return (
    <div
      dir="rtl"
      className="rounded-2xl border border-line bg-paper p-3 shadow-xs dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            data-testid="lecon-step-indicator"
            className="text-xs font-extrabold text-forest dark:text-emerald-300"
          >
            {showAll
              ? `عرض كلّ الخطوات (${steps.length})`
              : `الخطوة ${safeIdx + 1} من ${steps.length} · ${steps[safeIdx].titleAr}`}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-mute">
            {showAll ? 'يمكنك العودة للعرض المريح خطوة بخطوة.' : microGuideAr}
          </p>
        </div>

        <button
          type="button"
          data-testid="lecon-toggle-full"
          aria-pressed={showAll}
          onClick={onToggleShowAll}
          className="shrink-0 rounded-xl border border-line bg-bg px-3 py-1.5 text-[11px] font-extrabold text-ink-soft transition-colors hover:border-emerald-500/50 hover:text-ink dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-emerald-200"
        >
          {showAll ? 'خطوة بخطوة' : 'عرض الكل'}
        </button>
      </div>

      {!showAll && (
        <>
          <div
            aria-hidden="true"
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-bg dark:bg-[var(--studio-surface-muted)]"
          >
            <div
              className="h-full rounded-full bg-forest transition-[width] duration-200 dark:bg-emerald-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div
            className="mt-2.5 flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="الانتقال بين خطوات الدرس"
          >
            {steps.map((s, idx) => {
              const active = idx === safeIdx;
              const done = idx < safeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`lecon-step-dot-${idx}`}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`${idx + 1}: ${s.titleAr}`}
                  onClick={() => onSelectStep(idx)}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-2.5 text-[11px] font-extrabold transition-colors ${
                    active
                      ? 'bg-[var(--studio-cta-bg)] text-white ring-2 ring-emerald-500/35 dark:bg-emerald-600'
                      : done
                        ? 'border border-emerald-500/40 bg-emerald-700/10 text-forest-deep dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border border-line bg-bg text-ink-soft hover:border-emerald-500/40 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-[#9BB5AA]'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/10 text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="max-w-[140px] truncate">{s.titleAr}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

interface NavProps {
  stepsCount: number;
  currentStep: number;
  showAll: boolean;
  onPrev: () => void;
  onNext: () => void;
  onFinish?: () => void;
  finishLabel?: string;
}

export function LeconStepperNav({
  stepsCount,
  currentStep,
  showAll,
  onPrev,
  onNext,
  onFinish,
  finishLabel,
}: NavProps) {
  if (showAll || stepsCount <= 1) {
    if (onFinish && finishLabel) {
      return (
        <button
          type="button"
          data-testid="lecon-step-finish"
          onClick={onFinish}
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-line bg-paper px-4 py-3 text-xs font-extrabold text-forest transition-colors hover:border-forest hover:bg-sage-soft dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)] dark:text-emerald-300"
        >
          {finishLabel}
        </button>
      );
    }
    return null;
  }

  const isFirst = currentStep <= 0;
  const isLast = currentStep >= stepsCount - 1;

  return (
    <div
      dir="rtl"
      data-testid="lecon-step-nav"
      className="flex items-center gap-2 pt-1"
    >
      <button
        type="button"
        data-testid="lecon-step-prev"
        disabled={isFirst}
        onClick={onPrev}
        className="min-h-[48px] rounded-xl border border-line bg-paper px-4 text-xs font-extrabold text-ink-soft transition-colors hover:border-emerald-500/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)] dark:text-[#D1E3DB]"
      >
        → السابق
      </button>

      {!isLast ? (
        <button
          type="button"
          data-testid="lecon-step-next"
          onClick={onNext}
          className="min-h-[48px] flex-1 rounded-xl bg-[var(--studio-cta-bg)] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[var(--studio-cta-hover)] dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          التالي ←
        </button>
      ) : onFinish && finishLabel ? (
        <button
          type="button"
          data-testid="lecon-step-finish"
          onClick={onFinish}
          className="min-h-[48px] flex-1 rounded-xl bg-[var(--studio-cta-bg)] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[var(--studio-cta-hover)] dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {finishLabel}
        </button>
      ) : null}
    </div>
  );
}

interface BarProps {
  steps: LeconStepMeta[];
  currentStep: number;
  showAll: boolean;
  onSelectStep: (idx: number) => void;
  onToggleShowAll: () => void;
  onFinish?: () => void;
  finishLabel?: string;
  microGuideAr?: string;
  children: ReactNode;
}

export default function LeconStepperBar({
  steps,
  currentStep,
  showAll,
  onSelectStep,
  onToggleShowAll,
  onFinish,
  finishLabel,
  microGuideAr,
  children,
}: BarProps) {
  return (
    <div className="space-y-3">
      <LeconStepperHeader
        steps={steps}
        currentStep={currentStep}
        showAll={showAll}
        onSelectStep={onSelectStep}
        onToggleShowAll={onToggleShowAll}
        microGuideAr={microGuideAr}
      />
      {children}
      <LeconStepperNav
        stepsCount={steps.length}
        currentStep={currentStep}
        showAll={showAll}
        onPrev={() => onSelectStep(Math.max(0, currentStep - 1))}
        onNext={() => onSelectStep(Math.min(steps.length - 1, currentStep + 1))}
        onFinish={onFinish}
        finishLabel={finishLabel}
      />
    </div>
  );
}
