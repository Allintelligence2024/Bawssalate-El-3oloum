// src/components/methodologie/SanadContextCard.tsx
// بطاقة موحّدة مدمجة وقابلة للطيّ لعرض «السند» (سياق التمرين) في المحطّات 1→4.
// متوافقة مع RTL على 390px ومع الوضع الداكن الموحّد (#122A23 / #1F4A3D).

import { useState } from 'react';
import { sonClic } from '../../utils/son';
import { ScientificText } from '../BdiLtr';

export interface SanadContextCardProps {
  texte: string;
  consigne?: string;
  defaultOpen?: boolean;
  label?: string;
  testId?: string;
}

export default function SanadContextCard({
  texte,
  consigne,
  defaultOpen = true,
  label = 'السند',
  testId = 'station-sanad-card',
}: SanadContextCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      dir="rtl"
      data-testid={testId}
      className="min-w-0 overflow-hidden rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
    >
      <button
        type="button"
        aria-expanded={open}
        data-testid={`${testId}-toggle`}
        onClick={() => {
          sonClic();
          setOpen((v) => !v);
        }}
        className="flex min-h-[38px] w-full items-center justify-between gap-2 px-3 py-1.5 text-right transition hover:bg-sky-500/5"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <span className="inline-flex shrink-0 rounded-md bg-sky-500/12 px-2 py-0.5 text-[10.5px] font-black text-sky-800 ring-1 ring-sky-500/30 dark:bg-sky-400/15 dark:text-sky-200 dark:ring-sky-400/30">
            {label}
          </span>
        </span>
        <span className="shrink-0 text-[10.5px] font-extrabold text-[var(--studio-ink-muted)]">
          {open ? 'إخفاء' : 'إظهار'}
        </span>
      </button>

      {open && (
        <div
          data-testid={`${testId}-body`}
          className="space-y-1.5 border-t border-[var(--studio-border)] px-3 py-2.5 text-xs leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D]"
        >
          <p className="font-naskh text-[12.5px] font-medium leading-[1.85] break-words">
            <ScientificText text={texte} />
          </p>
          {consigne && (
            <p className="border-t border-dashed border-[var(--studio-border-strong)] pt-1.5 text-[11.5px] font-black leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D]">
              <span className="me-1 text-sky-700 dark:text-sky-300">التعليمة:</span>
              <ScientificText text={consigne} />
            </p>
          )}
        </div>
      )}
    </section>
  );
}
