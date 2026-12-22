// إطار الورشات الموحّد — مبني فوق <FocusShell> لإزالة كل تشتيت أثناء حلّ الورشات والرسومات.

import type { ReactNode } from 'react';
import FocusShell from './FocusShell';
import { IcoCarnet } from './Icones';

interface CadreProps {
  surtitre: string;
  titre: string;
  onFermer: () => void;
  /** فتح الدرس المرتبط بالورشة داخل القارئ (بدون فقدان تقدّم الورشة). */
  onVoirLecon?: () => void;
  etapes?: { total: number; courante: number };
  /** classes de la carte principale */
  carte?: string;
  children: ReactNode;
}

export function CadreAtelier({
  titre,
  onFermer,
  onVoirLecon,
  etapes,
  carte = 'card p-4 sm:p-5',
  children,
}: CadreProps) {
  const boutonLecon = onVoirLecon ? (
    <button
      type="button"
      onClick={onVoirLecon}
      aria-label="افتح الدرس المرتبط"
      className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-forest/25 bg-paper px-2.5 text-[11px] font-extrabold text-forest transition-colors hover:bg-sage-soft"
    >
      <span className="block h-3.5 w-3.5">
        <IcoCarnet />
      </span>
      <span>الدرس</span>
    </button>
  ) : undefined;

  return (
    <FocusShell
      titre={titre}
      progression={etapes ? { actuel: etapes.courante, total: etapes.total } : undefined}
      onQuitter={onFermer}
      actionGauche={boutonLecon}
    >
      <main className={carte}>{children}</main>
    </FocusShell>
  );
}

/** نقاط التقدّم — مُبقًى للتوافق مع أي استيراد مباشر. */
export function PointsEtape({ total, courante }: { total: number; courante: number }) {
  return (
    <div className="mb-4 flex gap-1.5" aria-label="مراحل الورشة">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full ${i < courante ? 'bg-forest' : 'bg-line'}`}
        />
      ))}
    </div>
  );
}
