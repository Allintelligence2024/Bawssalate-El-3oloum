// بوّابة الموافقة الإلزامية عند التشغيل الأوّل فقط (`boussole_consent_v1`).
// تمنع الدخول إلى التطبيق حتى يقرأ التلميذ الملخّص المختصر ويؤشّر خانة الموافقة.

import { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { BdiLtr } from './BdiLtr';
import BoussoleMark from './BoussoleMark';
import PolitiqueConfidentialiteSheet from './PolitiqueConfidentialiteSheet';
import { enregistrerConsentement } from '../utils/telemetry';

export const CLE_CONSENT_INITIAL_V1 = 'boussole_consent_v1';
export const VERSION_CONSENT_INITIAL = '1.0';

export interface ConsentementInitialEtat {
  accepted: true;
  version: string;
  acceptedAt: number;
}

export function estConsentementInitialAccepte(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const raw = localStorage.getItem(CLE_CONSENT_INITIAL_V1);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<ConsentementInitialEtat>;
    return Boolean(
      parsed &&
        parsed.accepted === true &&
        parsed.version === VERSION_CONSENT_INITIAL &&
        typeof parsed.acceptedAt === 'number',
    );
  } catch {
    return false;
  }
}

export function enregistrerConsentementInitial(): ConsentementInitialEtat {
  const etat: ConsentementInitialEtat = {
    accepted: true,
    version: VERSION_CONSENT_INITIAL,
    acceptedAt: Date.now(),
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLE_CONSENT_INITIAL_V1, JSON.stringify(etat));
    }
  } catch {
    // تجاهل امتلاء التخزين
  }
  // مزامنة الموافقة مع نظام التليمترية المجهولة دون حجب العمل دون إنترنت
  enregistrerConsentement(true);
  return etat;
}

interface Props {
  onAccept: (etat: ConsentementInitialEtat) => void;
}

export default function ConsentementInitial({ onAccept }: Props) {
  const [checked, setChecked] = useState(false);
  const [politiqueOuverte, setPolitiqueOuverte] = useState(false);

  function valider() {
    if (!checked) return;
    const etat = enregistrerConsentementInitial();
    onAccept(etat);
  }

  return (
    <div
      dir="rtl"
      data-testid="consent-initial-gate"
      className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-[var(--studio-canvas)] px-4 py-8"
    >
      <div className="studio-card w-full max-w-md space-y-5 p-6 shadow-2xl">
        {/* الشعار والترحيب */}
        <div className="flex flex-col items-center text-center">
          <BoussoleMark size={56} withRingBg ariaLabel="شعار بوصلة العلوم" />
          <h1 className="font-naskh mt-3 text-2xl font-black text-[var(--studio-ink)]">
            بوصلة العلوم
          </h1>
          <p className="mt-1 text-xs font-bold text-[var(--studio-emerald)]">
            خطوة واحدة قبل بدء المراجعة
          </p>
        </div>

        {/* 3 نقاط واضحة ومختصرة */}
        <ul className="space-y-3 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4 text-[13px] leading-relaxed text-[var(--studio-ink)]">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
            <span>يعمل التطبيق دون إنترنت ويحفظ تقدّمك محليًّا على جهازك.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
            <span>
              يجمع إحصاءات مجهولة لتحسين التطبيق عند توفّر الإنترنت فقط (دون اسم أو بريد أو موقع).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
            <span>
              بوصلة العلوم تطبيق مراجعة مستقلّ غير تابع لوزارة التربية الوطنية أو{' '}
              <BdiLtr>ONEC</BdiLtr>.
            </span>
          </li>
        </ul>

        {/* رابط سياسة الخصوصية وشروط الاستخدام */}
        <div className="text-center">
          <button
            type="button"
            data-testid="consent-open-policy-btn"
            onClick={() => setPolitiqueOuverte(true)}
            className="text-xs font-extrabold text-[var(--studio-emerald)] underline underline-offset-4 transition hover:opacity-80"
          >
            اقرأ سياسة الخصوصية وشروط الاستخدام
          </button>
        </div>

        {/* خانة الموافقة الإلزامية */}
        <label
          htmlFor="consent-initial-checkbox"
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <input
            id="consent-initial-checkbox"
            type="checkbox"
            data-testid="consent-checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#047857]"
          />
          <span>أوافق على شروط الاستخدام وسياسة الخصوصية لتحسين التطبيق.</span>
        </label>

        {/* زرّ الدخول الرئيسي */}
        <button
          type="button"
          data-testid="consent-accept-btn"
          disabled={!checked}
          onClick={valider}
          className="studio-cta-primary min-h-[48px] w-full text-sm font-black disabled:cursor-not-allowed disabled:opacity-45"
        >
          الدخول إلى بوصلة العلوم ←
        </button>
      </div>

      <PolitiqueConfidentialiteSheet
        ouvert={politiqueOuverte}
        onFermer={() => setPolitiqueOuverte(false)}
      />
    </div>
  );
}
