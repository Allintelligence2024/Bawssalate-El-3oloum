import { useState } from 'react';
import { betaModeEnabled, flushBetaTelemetry, trackBetaEvent } from '../../utils/betaTelemetry';

const TAGS = ['صعب الفهم', 'زر لا يعمل', 'خطأ علمي', 'اقتراح'] as const;

export default function BetaFeedbackButton() {
  const [ouvert, setOuvert] = useState(false);
  const [tag, setTag] = useState<string>(TAGS[0]);
  const [texte, setTexte] = useState('');

  if (!betaModeEnabled()) return null;

  function envoyer() {
    trackBetaEvent('beta_feedback', { tag, text: texte.trim().slice(0, 300) });
    setOuvert(false);
    setTexte('');
    void flushBetaTelemetry();
  }

  return (
    <>
      <button
        type="button"
        data-testid="beta-feedback-btn"
        onClick={() => setOuvert(true)}
        className="studio-btn-quiet fixed bottom-24 left-3 z-[var(--z-challenge)] min-h-[40px] rounded-full px-3 text-[11px] font-extrabold shadow-sm"
      >
        بلّغ عن مشكل
      </button>
      {ouvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[125] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="بلّغ عن مشكل"
          dir="rtl"
          data-testid="beta-feedback-sheet"
          onClick={(e) => { if (e.target === e.currentTarget) setOuvert(false); }}
        >
          <div className="studio-card w-full max-w-sm space-y-3 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">بلّغ عن مشكل</p>
              <button type="button" onClick={() => setOuvert(false)} aria-label="إغلاق" className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black">×</button>
            </div>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="نوع البلاغ">
              {TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tag === t}
                  data-testid={`beta-feedback-tag-${t}`}
                  onClick={() => setTag(t)}
                  className={`min-h-[40px] rounded-xl border px-2 text-[11px] font-extrabold ${tag === t ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)]'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              data-testid="beta-feedback-text"
              value={texte}
              onChange={(e) => setTexte(e.target.value.slice(0, 300))}
              placeholder="أضف تفصيلًا قصيرًا (اختياري)"
              dir="auto"
              className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 text-sm font-bold"
            />
            <button type="button" data-testid="beta-feedback-send" onClick={envoyer} className="studio-cta-primary min-h-[48px] w-full px-4 text-sm">إرسال البلاغ ←</button>
          </div>
        </div>
      )}
    </>
  );
}
