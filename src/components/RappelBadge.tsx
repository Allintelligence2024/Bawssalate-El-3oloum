// src/components/RappelBadge.tsx
// شارة الاسترجاع المتباعد الحقيقية (SM-2) لبطاقات الدروس — بلا نسب مئوية مصطنعة.

import type { ProgressionLecon } from '../types';
import { calculerBadgeRappel } from '../utils/rappelBadges';

interface Props {
  progression?: ProgressionLecon;
  compact?: boolean;
}

export default function RappelBadge({ progression, compact = false }: Props) {
  const info = calculerBadgeRappel(progression);
  if (!info) return null;

  const styles =
    info.etat === 'du'
      ? 'border-clay/30 bg-clay-soft text-clay'
      : info.etat === 'bientot'
        ? 'border-honey-line bg-honey-soft text-honey-ink'
        : 'border-forest/25 bg-primary-soft text-forest';

  const dot =
    info.etat === 'du'
      ? 'bg-clay'
      : info.etat === 'bientot'
        ? 'bg-honey'
        : 'bg-leaf';

  return (
    <span
      title={info.detailAr}
      className={`inline-flex items-center gap-1.5 rounded-full border font-extrabold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${styles}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
      <span>{info.labelAr}</span>
    </span>
  );
}
