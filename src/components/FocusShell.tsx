// غلاف التركيز الموحّد (FocusShell) — يُخفي الشريط العلوي العام وشريط التنقّل السفلي
// وكل بطاقات المركز عند حلّ أي تمرين أو ورشة أو امتحان أو تجربة تفاعلية.
//   1) شريط علوي مدمج 48px: زرّ الخروج [×] + شريط تقدّم رفيع (أو 2 / 5) + زرّ مساعدة اختياري (?)
//   2) مساحة العمل النظيفة تبدأ فورًا فوق خطّ الطيّ (y < 100px)
//   3) زرّ إجراء سفلي مثبت اختياري (تحقّق ← التالي)

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, X } from 'lucide-react';
import { BdiLtr } from './BdiLtr';
import { nb } from '../utils/dates';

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
  /** إجراء الخروج عند النقر على [×] */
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
      className="fixed inset-0 z-[90] flex h-dvh w-screen flex-col bg-bg text-ink"
    >
      {/* 1. شريط علوي مدمج بارتفاع 48px فقط */}
      <header
        data-testid="focus-shell-topbar"
        className="shrink-0 border-b border-line bg-paper/95 backdrop-blur-md"
      >
        <div className={`mx-auto flex h-12 ${maxWidthClass} items-center justify-between gap-2 px-3`}>
          <button
            type="button"
            onClick={onQuitter}
            data-testid="focus-shell-exit"
            aria-label={labelQuitter}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-bg hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
            {titre && (
              <p className="font-naskh min-w-0 truncate whitespace-nowrap [text-wrap:nowrap] text-xs font-black text-ink sm:text-sm">
                {titre}
              </p>
            )}
            {progression && progression.total > 0 && (
              <BdiLtr className="tnum shrink-0 text-xs font-extrabold text-forest">
                {nb(Math.min(progression.actuel, progression.total))} / {nb(progression.total)}
              </BdiLtr>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {actionGauche}
            {onAide && (
              <button
                type="button"
                onClick={onAide}
                data-testid="focus-shell-help"
                aria-label={libelleAide}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-forest transition-colors hover:bg-sage-soft/60"
              >
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            {!actionGauche && !onAide && <span className="h-10 w-10 shrink-0" aria-hidden="true" />}
          </div>
        </div>

        {/* شريط التقدّم الرفيع أسفل الشريط مباشرة */}
        {pct !== null && (
          <div
            className="h-[3px] w-full overflow-hidden bg-line/60"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدّم الجلسة"
          >
            <div
              className="h-full bg-forest transition-transform duration-300 origin-right"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>

      {/* 2. مساحة العمل النظيفة تبدأ فورًا تحت 48px */}
      <div
        data-testid="focus-shell-workspace"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 pt-3 sm:px-4"
      >
        <div className={`mx-auto ${maxWidthClass}`}>{children}</div>
      </div>

      {/* 3. زرّ الإجراء السفلي المثبّت (اختياري) */}
      {footerAction && (
        <div
          data-testid="focus-shell-footer"
          className="shrink-0 border-t border-line bg-paper/95 px-3 py-2.5 backdrop-blur-md"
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
