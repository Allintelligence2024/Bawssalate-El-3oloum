// شاشة الإعدادات المخصّصة («الإعدادات»):
// تضمّ حالة Pass Bac، المظهر (فاتح/داكن)، وكتلة «الدعم والخصوصية» بعد نقلها من «مستواي».
// بدون مفتاح تعطيل الإحصاءات (الموافقة تتمّ مرّة واحدة عند أوّل تشغيل).

import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  LifeBuoy,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { buildSupportReportUrl } from '../config/support';
import { getSupportCode } from '../utils/telemetry';
import { betaModeEnabled, chargerProfilBeta } from '../utils/betaTelemetry';
import {
  LIBELLE_EXPIRATION_PASS_BAC_AR,
  PRIX_PASS_BAC_DA,
  type PassBacEtat,
} from '../utils/passBac';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';
import PolitiqueConfidentialiteSheet from './PolitiqueConfidentialiteSheet';

interface Props {
  passBac: PassBacEtat;
  theme: 'light' | 'dark';
  onChangerTheme: (t: 'light' | 'dark') => void;
  onOuvrirPassBac: () => void;
  onFermer: () => void;
}

export default function EcranParametres({
  passBac,
  theme,
  onChangerTheme,
  onOuvrirPassBac,
  onFermer,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const [supportCode] = useState<string>(() => getSupportCode());
  const [codeCopie, setCodeCopie] = useState(false);
  const [politiqueOuverte, setPolitiqueOuverte] = useState(false);

  function copierCodeSupport() {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(supportCode).catch(() => {});
      }
    } catch {
      // تجاهل
    }
    setCodeCopie(true);
    window.setTimeout(() => setCodeCopie(false), 1800);
  }

  return (
    <div
      dir="rtl"
      data-testid="settings-screen"
      className="fixed inset-0 z-[75] overflow-y-auto bg-[var(--studio-canvas)]"
    >
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        {/* الترويسة */}
        <header className="flex items-center justify-between gap-3 border-b border-[var(--studio-border)] pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="settings-back-btn"
              onClick={onFermer}
              aria-label="رجوع"
              className="studio-btn-quiet inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-0"
            >
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            <div>
              <p className="text-[11px] font-bold text-[var(--studio-emerald)]">بوصلة العلوم</p>
              <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)]">الإعدادات</h1>
            </div>
          </div>
        </header>

        {/* حالة Pass Bac */}
        <section
          aria-label="حالة Pass Bac"
          data-testid="settings-passbac-card"
          className={`studio-card flex flex-wrap items-center justify-between gap-3 p-4 ${
            passBac.actif
              ? 'border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)]'
              : 'border-amber-400/40 bg-amber-400/8'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                passBac.actif
                  ? 'bg-[var(--studio-emerald)] text-white'
                  : 'bg-[#D4AF37] text-[#1b1406]'
              }`}
              aria-hidden="true"
            >
              {passBac.actif ? <ShieldCheck className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                {passBac.actif ? (
                  <>
                    <BdiLtr>Pass Bac</BdiLtr> مفعّل بالكامل ✓
                  </>
                ) : (
                  <>
                    <BdiLtr>Pass Bac</BdiLtr> · {nb(PRIX_PASS_BAC_DA)} دج دفعة واحدة
                  </>
                )}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                {passBac.actif ? (
                  <>
                    صالح حتى <BdiLtr className="tnum font-bold text-[var(--studio-ink)]">1</BdiLtr> جويلية{' '}
                    <BdiLtr className="tnum font-bold text-[var(--studio-ink)]">{passBac.expiryYear ?? 2027}</BdiLtr>
                  </>
                ) : (
                  <>
                    الوحدات <BdiLtr>3–11</BdiLtr>، مواضيع الباك والصوتيات حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="settings-btn-passbac"
            onClick={onOuvrirPassBac}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl px-4 text-xs font-black transition active:scale-[0.98] ${
              passBac.actif
                ? 'studio-btn-quiet'
                : 'border border-[#c89f3d] bg-[#D4AF37] text-[#1b1406] shadow-xs hover:brightness-95'
            }`}
          >
            {passBac.actif ? 'إدارة التفعيل' : `تفعيل (${nb(PRIX_PASS_BAC_DA)} دج)`}
          </button>
        </section>

        {/* المظهر (فاتح / داكن) */}
        <section aria-label="المظهر" className="studio-card space-y-3 p-4">
          <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)]">المظهر</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="settings-theme-light"
              aria-pressed={theme === 'light'}
              onClick={() => onChangerTheme('light')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition ${
                theme === 'light'
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>فاتح</span>
            </button>
            <button
              type="button"
              data-testid="settings-theme-dark"
              aria-pressed={theme === 'dark'}
              onClick={() => onChangerTheme('dark')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-extrabold transition ${
                theme === 'dark'
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>داكن</span>
            </button>
          </div>
        </section>

        {/* الدعم والخصوصية (مُنتقلة من مستواي — بدون مفتاح تعطيل الإحصاءات) */}
        <section
          aria-label="الدعم والخصوصية"
          data-testid="settings-support-privacy-card"
          className="studio-card space-y-3.5 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                الدعم والخصوصية
              </h2>
            </div>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              يعمل 100% دون إنترنت
            </span>
          </div>

          {betaModeEnabled() && (
            <p
              data-testid="beta-badge-settings"
              className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2.5 text-xs font-bold text-[var(--studio-ink-muted)]"
            >
              وضع النسخة التجريبية مفعّل · الحساب: {chargerProfilBeta()?.testerLabel ?? '—'}
            </p>
          )}

          {/* رمز الدعم */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2">
            <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
              رمز الدعم:{' '}
              <BdiLtr className="font-mono text-xs font-black tracking-wider text-[var(--studio-ink)]">
                {supportCode}
              </BdiLtr>
            </p>
            <button
              type="button"
              data-testid="settings-btn-copy-support-code"
              onClick={copierCodeSupport}
              className="studio-btn-quiet inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-[11px] font-extrabold"
            >
              {codeCopie ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--studio-emerald)]" aria-hidden="true" />
                  <span>تمّ النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>

          {/* سياسة الخصوصية + الإبلاغ عن خطأ / الدعم */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="settings-btn-privacy-policy"
              onClick={() => setPolitiqueOuverte(true)}
              className="studio-btn-quiet inline-flex min-h-[42px] items-center justify-center gap-1.5 px-3 text-xs font-extrabold"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <span>سياسة الخصوصية</span>
            </button>
            <a
              href={buildSupportReportUrl({ screen: 'settings', supportCode })}
              data-testid="settings-btn-support-report"
              className="studio-btn-quiet inline-flex min-h-[42px] items-center justify-center gap-1.5 px-3 text-xs font-extrabold"
            >
              <LifeBuoy className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <span>الإبلاغ عن خطأ / الدعم</span>
            </a>
          </div>

          <p className="border-t border-[var(--studio-border)] pt-2.5 text-center text-[11px] font-semibold leading-relaxed text-[var(--studio-ink-muted)]">
            بوصلة العلوم تطبيق مراجعة مستقلّ غير تابع لوزارة التربية الوطنية أو{' '}
            <span className="whitespace-nowrap">
              <BdiLtr>ONEC</BdiLtr>.
            </span>
          </p>
        </section>
      </div>

      <PolitiqueConfidentialiteSheet
        ouvert={politiqueOuverte}
        onFermer={() => setPolitiqueOuverte(false)}
      />
    </div>
  );
}
