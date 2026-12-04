// src/components/BoutonPartagerCarte.tsx
// زرّ مشاركة بطاقة النتيجة محليًّا كصورة PNG (تيليغرام · إنستغرام · ستوري) دون أي خادم.

import { useState } from 'react';
import { Share2, Check, Download } from 'lucide-react';
import {
  partagerOuTelechargerCarte,
  type DonneesCartePartage,
} from '../utils/cartePartage';

interface Props {
  donnees: DonneesCartePartage;
  nomFichier?: string;
  label?: string;
  className?: string;
}

export default function BoutonPartagerCarte({
  donnees,
  nomFichier = 'bousala-result.png',
  label = 'شارك بطاقة نتيجتك (PNG)',
  className = '',
}: Props) {
  const [statut, setStatut] = useState<'idle' | 'busy' | 'shared' | 'downloaded' | 'error'>('idle');

  async function onCliquer() {
    if (statut === 'busy') return;
    setStatut('busy');
    const res = await partagerOuTelechargerCarte(donnees, nomFichier);
    setStatut(res);
    window.setTimeout(() => setStatut('idle'), 3500);
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={onCliquer}
        disabled={statut === 'busy'}
        className={`btn btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 text-xs font-extrabold ${className}`}
      >
        {statut === 'downloaded' || statut === 'shared' ? (
          <Check className="h-4 w-4 text-forest" aria-hidden="true" />
        ) : statut === 'busy' ? (
          <Download className="h-4 w-4 animate-pulse" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4 text-forest" aria-hidden="true" />
        )}
        <span>
          {statut === 'busy'
            ? 'جاري تجهيز البطاقة…'
            : statut === 'downloaded'
              ? 'تمّ تحميل البطاقة — شاركها في مجموعتك ✓'
              : statut === 'shared'
                ? 'بطاقة النتيجة جاهزة للمشاركة ✓'
                : statut === 'error'
                  ? 'تعذّر إنشاء البطاقة — أعد المحاولة'
                  : label}
        </span>
      </button>
    </div>
  );
}
