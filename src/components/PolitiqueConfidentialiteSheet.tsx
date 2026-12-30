// ورقة عرض سياسة الخصوصية الكاملة داخل التطبيق (تعمل 100% دون إنترنت ومحمية بحارس زرّ الرجوع).

import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import {
  APP_VERSION,
  INDEPENDENCE_NOTICE_AR,
  PRIVACY_POLICY_VERSION,
  SUPPORT_EMAIL,
} from '../config/support';
import { SECTIONS_POLITIQUE_CONFIDENTIALITE } from '../data/privacyPolicy';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { BdiLtr } from './BdiLtr';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
}

export default function PolitiqueConfidentialiteSheet({ ouvert, onFermer }: Props) {
  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-sheet-title"
      data-testid="privacy-policy-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="studio-modal-backdrop fixed inset-0 z-[var(--z-toast)] flex items-end justify-center p-0 sm:items-center sm:p-4"
    >
      <div className="studio-card flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-b-none rounded-t-3xl sm:rounded-3xl">
        <header className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] px-5 pb-3.5 pt-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-black text-[var(--studio-emerald)]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                سياسة الخصوصية · <BdiLtr>{PRIVACY_POLICY_VERSION}</BdiLtr>
              </span>
            </p>
            <h2 id="privacy-sheet-title" className="font-naskh mt-1 text-lg font-black text-[var(--studio-ink)]">
              سياسة الخصوصية — بوصلة العلوم
            </h2>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-privacy-sheet"
            onClick={onFermer}
            aria-label="إغلاق سياسة الخصوصية"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)] transition hover:border-[var(--studio-emerald)]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 text-xs leading-relaxed text-[var(--studio-ink)]">
          {SECTIONS_POLITIQUE_CONFIDENTIALITE.map((sec) => (
            <section
              key={sec.id}
              className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3.5"
            >
              <h3 className="text-xs font-black text-[var(--studio-emerald)]">{sec.titre}</h3>
              <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-[var(--studio-ink)]">
                {sec.paragraphes.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}

          <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-[11.5px] text-[var(--studio-ink-muted)]">
            <p className="font-bold text-[var(--studio-ink)]">
              البريد الإلكتروني للدعم:{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-extrabold text-[var(--studio-emerald)] underline-offset-2 hover:underline"
              >
                <BdiLtr>{SUPPORT_EMAIL}</BdiLtr>
              </a>
            </p>
            <p className="mt-1.5">
              إصدار التطبيق: <BdiLtr className="font-mono font-bold text-[var(--studio-ink)]">v{APP_VERSION}</BdiLtr>
            </p>
            <p className="mt-1.5">{INDEPENDENCE_NOTICE_AR}</p>
          </div>
        </div>

        <div className="border-t border-[var(--studio-border)] px-5 py-3.5">
          <button
            type="button"
            onClick={onFermer}
            className="studio-cta-primary min-h-[44px] w-full text-sm"
          >
            فهمت — إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
