import { useState } from 'react';
import { enregistrerProfilBeta } from '../../utils/betaTelemetry';

interface Props {
  onValider: (label: string) => void;
}

export default function BetaOnboardingGate({ onValider }: Props) {
  const [valeur, setValeur] = useState('');
  const propre = valeur.trim();
  const valide = propre.length >= 2 && propre.length <= 24;

  function soumettre() {
    if (!valide) return;
    enregistrerProfilBeta(propre);
    onValider(propre);
  }

  return (
    <div dir="rtl" data-testid="beta-gate" className="fixed inset-0 z-[130] grid place-items-center bg-[var(--studio-canvas)] px-4">
      <div className="studio-card w-full max-w-sm space-y-4 p-5">
        <h1 className="font-naskh text-lg font-black text-[var(--studio-ink)]">مرحبًا بك في النسخة التجريبية المجانية</h1>
        <p className="text-xs font-semibold leading-relaxed text-[var(--studio-ink-muted)]">
          بما أنّ هذه النسخة تجريبية ومجانية، يُرسل التطبيق تلقائيًا إحصائيات تقدّمك وأيّ أخطاء تقنية لمطوّر التطبيق فقط بهدف تحسينه للباكالوريا.
        </p>
        <div className="space-y-1.5">
          <label htmlFor="beta-label" className="text-xs font-bold text-[var(--studio-ink)]">
            اكتب اسمك أو رمزك للتجربة
          </label>
          <input
            id="beta-label"
            data-testid="beta-label-input"
            value={valeur}
            onChange={(e) => setValeur(e.target.value.slice(0, 24))}
            placeholder="مثال: سارة أو T01"
            dir="auto"
            className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 text-sm font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
          />
          <p data-testid="beta-label-hint" className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
            حرفان على الأقل (2–24 حرفًا)
          </p>
        </div>
        <button
          type="button"
          data-testid="beta-accept-btn"
          disabled={!valide}
          onClick={soumettre}
          className="studio-cta-primary min-h-[48px] w-full px-4 text-sm disabled:opacity-45"
        >
          <span>أوافق وأبدأ التجربة</span>
          <span aria-hidden="true">←</span>
        </button>
      </div>
    </div>
  );
}
