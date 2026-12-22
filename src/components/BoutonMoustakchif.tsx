// src/components/BoutonMoustakchif.tsx
// زرّ سياقي خفيف داخل الدروس والتمارين يفتح نافذة السؤال بسؤال جاهز في حقل الإدخال (لا يُرسل تلقائيًّا).

import { demanderAuMoustakchif } from '../utils/moustakchifBridge';
import { IcoDiscussion } from './Icones';

interface Props {
  question: string;
  origine?: string;
  libelle?: string;
  compact?: boolean;
  className?: string;
}

export default function BoutonMoustakchif({
  question,
  origine,
  libelle = 'هل لديك سؤال حول هذا الدرس؟',
  compact = false,
  className = '',
}: Props) {
  return (
    <button
      type="button"
      onClick={() => demanderAuMoustakchif(question, origine, 'chat')}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-forest/30 bg-sage-soft font-extrabold text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper ${
        compact ? 'min-h-[36px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'
      } ${className}`}
    >
      <span className="block h-4 w-4 shrink-0">
        <IcoDiscussion />
      </span>
      <span>{libelle}</span>
    </button>
  );
}
