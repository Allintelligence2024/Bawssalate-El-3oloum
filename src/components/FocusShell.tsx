// غلاف التركيز الموحّد (FocusShell) — يُخفي الشريط العلوي العام وشريط التنقّل السفلي
// وكل بطاقات المركز عند حلّ أي تمرين أو ورشة أو امتحان أو تجربة تفاعلية.
// صفر SVG في الواجهة؛ ترويسة هادئة بارتفاع 48px، ومساحة عمل صافية بروح ورقية.

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';

export interface FocusShellProps {
  /** عنوان قصير جدًّا يظهر في الوسط (أو يختفي لصالح شريط التقدّم) */
  titre?: string;
  /** رقم الخطوة الحالية (1-based) وإجمالي الخطوات لعرض 2 / 5 + شريط تقدّم رفيع */
  progression?: {
    actuel: number;
    total: number;
    /** نسبة مئوية مخصّصة إن لم تعتمد على actuel/total */
    pct?: number;
  };
  /** إجراء الخروج عند النقر على [←] */
  onQuitter: () => void;
  /** تسمية زرّ الخروج لقارئات الشاشة */
  labelQuitter?: string;
  /** زرّ مساعدة / كراس جيب اختياري (?) في الركن الأيسر */
  onAide?: () => void;
  labelAide?: string;
  aideLabel?: string;
  /** شريحة مدمجة اختيارية في الشريط العلوي (مثل: الوحدة 4 ▾ أو مؤقّت) */
  actionGauche?: ReactNode;
  /** زرّ إجراء سفلي مثبّت (Sticky Bottom CTA) */
  footerAction?: ReactNode;
  /** معرّف للاختبار الآلي */
  testId?: string;
  /** عرض أقصى لمساحة العمل */
  maxWidthClass?: string;
  children: ReactNode;
}

export default function FocusShell({
  titre,
  progression,
  onQuitter,
  labelQuitter = 'إغلاق والعودة',
  onAide,
  labelAide = 'مساعدة سريعة',
  aideLabel,
  actionGauche,
  footerAction,
  testId = 'focus-shell',
  maxWidthClass = 'max-w-3xl',
  children,
}: FocusShellProps) {
  const libelleAide = aideLabel ?? labelAide;

  useOverlayBackGuard(true, onQuitter);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const pct =
    progression?.pct !== undefined
      ? Math.max(0, Math.min(100, progression.pct))
      : progression && progression.total > 0
        ? Math.max(4, Math.min(100, Math.round((progression.actuel / progression.total) * 100)))
        : null;

  const shell = (
    <div
      dir="rtl"
      data-testid={testId}
      data-focus-shell="true"
      className="studio-page fixed inset-0 z-[var(--z-overlay)] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* 1. شريط علوي مدمج بارتفاع 48px فقط — صفر SVG */}
      <header
        data-testid="focus-shell-topbar"
        className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 backdrop-blur-md"
      >
        <div className={`mx-auto flex h-12 ${maxWidthClass} items-center justify-between gap-2 px-3`}>
          <button
            type="button"
            onClick={onQuitter}
            data-testid="focus-shell-exit"
            aria-label={labelQuitter}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-base font-black text-[var(--studio-ink-muted)] transition hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)] active:scale-[0.96]"
          >
            <span aria-hidden="true">→</span>
          </button>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
            {titre && (
              <p className="font-naskh min-w-0 truncate whitespace-nowrap [text-wrap:nowrap] text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                {titre}
              </p>
            )}
            {progression && progression.total > 0 && (
              <BdiLtr className="tnum shrink-0 text-xs font-extrabold text-[var(--studio-emerald)]">
                {nb(Math.min(progression.actuel, progression.total))}/{nb(progression.total)}
              </BdiLtr>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {actionGauche}
            {onAide && (
              <button
                type="button"
                onClick={onAide}
                data-testid="focus-shell-help"
                aria-label={libelleAide}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-emerald)] transition hover:border-[var(--studio-border-strong)] active:scale-[0.96]"
              >
                <span aria-hidden="true">؟</span>
              </button>
            )}
            {!actionGauche && !onAide && <span className="h-9 w-9 shrink-0" aria-hidden="true" />}
          </div>
        </div>

        {/* شريط التقدّم الرفيع أسفل الترويسة مباشرة */}
        {pct !== null && (
          <div
            className="h-[3px] w-full overflow-hidden bg-[var(--studio-border)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدّم الجلسة"
          >
            <div
              className="h-full bg-emerald-500 transition-transform duration-300 origin-right"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>

      {/* 2. مساحة العمل الصافية تبدأ فورًا تحت 48px */}
      <div
        data-testid="focus-shell-workspace"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 pt-3.5 sm:px-4"
      >
        <div className={`mx-auto ${maxWidthClass}`}>{children}</div>
      </div>

      {/* 3. زرّ الإجراء السفلي المثبّت (اختياري) */}
      {footerAction && (
        <div
          data-testid="focus-shell-footer"
          className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3 py-2.5 backdrop-blur-md"
        >
          <div className={`mx-auto ${maxWidthClass}`}>{footerAction}</div>
        </div>
      )}
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(shell, document.body);
  }
  return shell;
}
