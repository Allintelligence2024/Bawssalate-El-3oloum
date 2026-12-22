// نافذة الموافقة والخصوصية في التشغيل الأوّل فقط (`kunz_consent_v1`).
// قصيرة وصادقة (<= 65 كلمة مرئية)، بلا تميمة ولا حقل نصّ حرّ، ومحمية بتباين WCAG AA.

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { BdiLtr } from './BdiLtr';
import PolitiqueConfidentialiteSheet from './PolitiqueConfidentialiteSheet';
import { enregistrerConsentement, type EtatConsentement } from '../utils/telemetry';
import { betaModeEnabled, chargerProfilBeta } from '../utils/betaTelemetry';

interface Props {
  ouvert: boolean;
  onValider: (etat: EtatConsentement) => void;
}

export default function ConsentementModal({ ouvert, onValider }: Props) {
  const [politiqueOuverte, setPolitiqueOuverte] = useState(false);

  if (!ouvert) return null;

  function choisir(telemetryEnabled: boolean) {
    const etat = enregistrerConsentement(telemetryEnabled);
    onValider(etat);
  }

  return (
    <>
      <div
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consentement-modal-titre"
        data-testid="consentement-modal"
        className="studio-modal-backdrop fixed inset-0 z-[115] flex items-end justify-center p-0 sm:items-center sm:p-4"
      >
        <div className="studio-card max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-b-none rounded-t-3xl p-5 pb-6 sm:rounded-3xl sm:p-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-emerald)]/30 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
            >
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h1
              id="consentement-modal-titre"
              className="font-naskh text-lg font-black leading-snug text-[var(--studio-ink)]"
            >
              مرحبًا بك في بوصلة العلوم
            </h1>
          </div>

          <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[var(--studio-ink)]">
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--studio-emerald)]" aria-hidden="true" />
              <span>
                تطبيق مراجعة مستقلّ (غير تابع لوزارة التربية أو <BdiLtr>ONEC</BdiLtr>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--studio-emerald)]" aria-hidden="true" />
              <span>يعمل دون إنترنت ويحفظ تقدّمك على هاتفك.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--studio-emerald)]" aria-hidden="true" />
              <span>
                يُرسل إجاباتك وإحصاءات الاستخدام <strong>بشكل مجهول الهوية</strong> عند توفّر الإنترنت لتحسين التمارين والأخطاء الشائعة (دون اسم أو موقع).
              </span>
            </li>
          </ul>

          <p className="mt-3.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 px-3 py-2 text-[11.5px] font-semibold leading-relaxed text-[var(--studio-ink-muted)]">
            إن كنتَ دون <BdiLtr>18</BdiLtr> سنة، يُفضّل إطلاع وليّ أمرك على السياسة.
          </p>

          <div className="mt-3 text-center">
            <button
              type="button"
              data-testid="btn-lire-politique-complete"
              onClick={() => setPolitiqueOuverte(true)}
              className="min-h-[36px] text-xs font-extrabold text-[var(--studio-emerald)] underline underline-offset-4 transition hover:opacity-80"
            >
              قراءة سياسة الخصوصية كاملة
            </button>
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              data-testid="btn-consent-accept"
              onClick={() => choisir(true)}
              className="studio-cta-primary min-h-[46px] w-full text-sm font-black"
            >
              موافق وابدأ
            </button>

            {!betaModeEnabled() && (
            <button
              type="button"
              data-testid="btn-consent-decline-telemetry"
              onClick={() => choisir(false)}
              className="flex min-h-[40px] w-full items-center justify-center rounded-xl px-3 text-xs font-bold text-[var(--studio-ink-muted)] transition hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]"
            >
              متابعة دون إرسال الإحصاءات
            </button>
            )}
            {betaModeEnabled() && chargerProfilBeta() && (
              <p data-testid="beta-badge-consent" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                وضع النسخة التجريبية مفعّل · الحساب: {chargerProfilBeta()?.testerLabel}
              </p>
            )}
          </div>
        </div>
      </div>

      <PolitiqueConfidentialiteSheet
        ouvert={politiqueOuverte}
        onFermer={() => setPolitiqueOuverte(false)}
      />
    </>
  );
}
