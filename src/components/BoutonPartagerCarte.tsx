// src/components/BoutonPartagerCarte.tsx
// زرّ مشاركة بطاقة الإنجاز أو تحدّي فخّ الباك محليًّا كصورة PNG (1:1 تيليغرام · 9:16 ستوري) دون أي خادم.

import { useState } from 'react';
import { Share2, Check, Download } from 'lucide-react';
import {
  partagerOuTelechargerCarte,
  type DonneesCartePartage,
  type FormatCartePartage,
} from '../utils/cartePartage';
import { BdiLtr } from './BdiLtr';

interface Props {
  donnees: DonneesCartePartage;
  nomFichier?: string;
  label?: string;
  className?: string;
  /** عرض مدمج بزرّ واحد مع مبدّل سريع لبطاقات الفخاخ */
  compact?: boolean;
  /** الصيغة الافتراضية */
  formatInitial?: FormatCartePartage;
}

export default function BoutonPartagerCarte({
  donnees,
  nomFichier = 'bousala-result.png',
  label = 'شارك بطاقة إنجازك (PNG)',
  className = '',
  compact = false,
  formatInitial = 'carre',
}: Props) {
  const [format, setFormat] = useState<FormatCartePartage>(donnees.format ?? formatInitial);
  const [statut, setStatut] = useState<'idle' | 'busy' | 'shared' | 'downloaded' | 'error'>('idle');

  async function onCliquer() {
    if (statut === 'busy') return;
    setStatut('busy');
    const res = await partagerOuTelechargerCarte(donnees, nomFichier, format);
    setStatut(res);
    window.setTimeout(() => setStatut('idle'), 3500);
  }

  return (
    <div className={compact ? 'flex flex-wrap items-center gap-1.5' : 'space-y-2'}>
      <div
        className={`inline-flex rounded-xl border border-line bg-bg p-0.5 ${compact ? '' : 'w-full grid grid-cols-2'}`}
        role="group"
        aria-label="صيغة بطاقة المشاركة"
      >
        <button
          type="button"
          data-testid="partage-format-carre"
          aria-pressed={format === 'carre'}
          onClick={() => setFormat('carre')}
          className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${
            format === 'carre'
              ? 'bg-forest text-paper shadow-xs'
              : 'text-ink-soft hover:text-forest'
          }`}
        >
          <BdiLtr>1:1</BdiLtr> تيليغرام
        </button>
        <button
          type="button"
          data-testid="partage-format-story"
          aria-pressed={format === 'story'}
          onClick={() => setFormat('story')}
          className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${
            format === 'story'
              ? 'bg-forest text-paper shadow-xs'
              : 'text-ink-soft hover:text-forest'
          }`}
        >
          <BdiLtr>9:16</BdiLtr> ستوري
        </button>
      </div>

      <button
        type="button"
        data-testid="btn-partager-carte"
        onClick={onCliquer}
        disabled={statut === 'busy'}
        className={`btn btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-xs font-extrabold ${
          compact ? 'min-w-[160px] flex-1 whitespace-nowrap' : 'w-full'
        } ${className}`}
      >
        {statut === 'downloaded' || statut === 'shared' ? (
          <Check className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
        ) : statut === 'busy' ? (
          <Download className="h-4 w-4 shrink-0 animate-pulse" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
        )}
        <span>
          {statut === 'busy'
            ? compact
              ? 'جاري التجهيز…'
              : 'جاري تجهيز البطاقة…'
            : statut === 'downloaded'
              ? compact
                ? 'تمّ الحفظ — شاركها الآن ✓'
                : 'تمّ تحميل البطاقة — شاركها في مجموعتك ✓'
              : statut === 'shared'
                ? compact
                  ? 'جاهزة للمشاركة ✓'
                  : 'بطاقة الإنجاز جاهزة للمشاركة ✓'
                : statut === 'error'
                  ? 'تعذّر الإنشاء — أعد المحاولة'
                  : label}
        </span>
      </button>
    </div>
  );
}
