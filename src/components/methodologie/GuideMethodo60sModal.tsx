// دليل المبتدئ السريع (60 ثانية — 3 شرائح بدون اختبار):
// الشريحة 1: سؤال باك حقيقي + الخطأ الشائع بالأحمر (-0.50 ن)
// الشريحة 2: الإجابة الكاملة في سطرين بالأخضر (✓ المطلوب + ⚠️ تجنّب)
// الشريحة 3: خلاصة سريعة + زرّ «الآن دورك ←» يفتح مباشرة «تحليل أم تفسير؟ · 60 ثا».

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onLancerPratique: () => void;
}

export default function GuideMethodo60sModal({
  ouvert,
  onFermer,
  onLancerPratique,
}: Props) {
  const [slide, setSlide] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (!ouvert) return;
    setSlide(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const pct = slide === 1 ? 33 : slide === 2 ? 67 : 100;

  const contenu = (
    <div
      dir="rtl"
      data-focus-shell="true"
      data-testid="guide-methodo-60s-modal"
      role="dialog"
      aria-modal="true"
      aria-label="افهم المنهجية في 60 ثانية"
      className="studio-page fixed inset-0 z-[110] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* شريط علوي هادئ + شريط تقدّم رقيق */}
      <header className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-lg items-center justify-between gap-2 px-3.5">
          <button
            type="button"
            data-testid="btn-guide60-close"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق المثال المحلول"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          >
            ×
          </button>

          <p className="font-naskh truncate text-sm font-black text-[var(--studio-ink)]">
            مثال محلول · <BdiLtr>60</BdiLtr> ثا
          </p>

          <span className="studio-brass-tag tnum shrink-0 px-2.5 py-0.5 text-[11px]">
            <BdiLtr>{`${nb(slide)}/3`}</BdiLtr>
          </span>
        </div>

        <div className="h-1 w-full bg-[var(--studio-surface-muted)]">
          <div
            className="h-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </header>

      {/* محتوى الشريحة النشطة (بطاقة واحدة هادئة فقط) */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-6">
        <div className="w-full max-w-lg space-y-4">
          {slide === 1 && (
            <section
              data-testid="guide60-slide-1"
              className="studio-card space-y-4 p-5"
            >
              <span className="inline-block rounded-lg bg-rose-500/12 px-2.5 py-1 text-[11px] font-black text-rose-500 dark:text-rose-300">
                الخطأ الذي يُضيع <BdiLtr>0.50</BdiLtr> ن
              </span>

              <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3.5">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  سؤال باك حقيقي:
                </p>
                <h2 className="font-naskh mt-1 text-base font-black text-[var(--studio-ink)]">
                  حلّل منحنى تركيز الألبومين الدموي.
                </h2>
              </div>

              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5">
                <p className="text-[11px] font-black text-rose-600 dark:text-rose-300">
                  ✕ إجابة تلميذ (<BdiLtr>0.50/1</BdiLtr> ن):
                </p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
                  «ينخفض الألبومين عند المريض لأنّ الكلية تالفة.»
                </p>
              </div>

              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                ⚠️ تجنّب: ذكر السبب («لأنّ») داخل التحليل يُخصم عليه نصف العلامة.
              </p>
            </section>
          )}

          {slide === 2 && (
            <section
              data-testid="guide60-slide-2"
              className="studio-card space-y-4 border-emerald-500/40 p-5"
            >
              <span className="inline-block rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-black text-[var(--studio-emerald)]">
                إجابة العلامة الكاملة (<BdiLtr>1/1</BdiLtr> ن)
              </span>

              <div className="rounded-xl border border-emerald-500/45 bg-emerald-500/10 p-4">
                <p className="text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
                  يمثّل المنحنى تركيز الألبومين: ينخفض من <BdiLtr>42</BdiLtr> إلى{' '}
                  <BdiLtr>24 g/L</BdiLtr> عند المصاب. الاستنتاج: الإصابة ترتبط بنقص الألبومين.
                </p>
              </div>

              <div className="space-y-2 text-xs font-bold leading-relaxed">
                <p className="rounded-xl border border-emerald-500/30 bg-[var(--studio-surface-muted)]/60 px-3 py-2 text-[var(--studio-ink)]">
                  <span className="text-[var(--studio-emerald)]">✓ المطلوب:</span> قراءة الأرقام والوحدات ثمّ جملة استنتاج قصيرة.
                </p>
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/8 px-3 py-2 text-rose-600 dark:text-rose-300">
                  ⚠️ تجنّب: لا تستعمل «لأنّ» أو «بسبب» داخل التحليل.
                </p>
              </div>
            </section>
          )}

          {slide === 3 && (
            <section
              data-testid="guide60-slide-3"
              className="studio-hero space-y-4 p-6 text-center"
            >
              <span className="studio-brass-tag inline-block px-3 py-0.5 text-[11px]">
                فهمت القاعدة الذهبية ✓
              </span>

              <h2 className="font-naskh text-xl font-black text-[#F3F6F4]">
                ثلاث كلمات فقط تضبط المنهجية
              </h2>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl border border-emerald-300/20 bg-white/[0.06] p-2.5">
                  <p className="font-black text-emerald-300">تحليل</p>
                  <p className="mt-0.5 text-[11px] text-[#B7C9C0]">ماذا أرى + أرقام</p>
                </div>
                <div className="rounded-xl border border-emerald-300/20 bg-white/[0.06] p-2.5">
                  <p className="font-black text-amber-200">تفسير</p>
                  <p className="mt-0.5 text-[11px] text-[#B7C9C0]">لماذا (السبب)</p>
                </div>
                <div className="rounded-xl border border-emerald-300/20 bg-white/[0.06] p-2.5">
                  <p className="font-black text-emerald-200">استنتاج</p>
                  <p className="mt-0.5 text-[11px] text-[#B7C9C0]">الخلاصة فقط</p>
                </div>
              </div>

              <p className="text-xs font-medium text-[#9BB3A8]">
                جرّب التمييز بينها باللمس خلال <BdiLtr>60</BdiLtr> ثانية.
              </p>
            </section>
          )}
        </div>
      </main>

      {/* زرّ سفلي وحيد واضح */}
      <footer className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-lg">
          {slide < 3 ? (
            <button
              type="button"
              data-testid="btn-guide60-next"
              onClick={() => {
                sonClic();
                setSlide((s) => (s === 1 ? 2 : 3));
              }}
              className="studio-cta-primary w-full text-sm"
            >
              <span>{slide === 1 ? 'شاهد الإجابة الكاملة' : 'الخطوة الأخيرة'}</span>
              <span aria-hidden="true">←</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="btn-guide60-start-practice"
              onClick={() => {
                sonClic();
                onFermer();
                onLancerPratique();
              }}
              className="studio-cta-primary w-full text-sm"
            >
              <span>الآن دورك</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(contenu, document.body) : contenu;
}
