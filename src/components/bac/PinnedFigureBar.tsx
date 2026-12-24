// src/components/bac/PinnedFigureBar.tsx
// شريط الوثيقة المثبّتة أعلى التمرير (position: sticky) — يبقي الوثيقة ظاهرة أثناء قراءة الأسئلة والتصحيح.
// يحافظ على خلفية ورقية فاتحة دون أي invert() في الوضع الليلي.

import { useState } from 'react';
import type { Figure } from '../../data/figuresSujets';
import type { BacFigureEntry } from '../../utils/bacFigures';
import { nb } from '../../utils/dates';
import FigureBac from './FigureBac';
import FigureSujet from '../FigureSujet';

export type PinnedFigureItem =
  | { kind: 'webp'; id: string; labelAr: string; data: BacFigureEntry }
  | { kind: 'svg'; id: string; labelAr: string; data: Figure };

interface Props {
  items: readonly PinnedFigureItem[];
  onUnpin: () => void;
  onOpenZoom: () => void;
}

export default function PinnedFigureBar({ items, onUnpin, onOpenZoom }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  if (items.length === 0) return null;

  const safeIdx = activeIdx < items.length ? activeIdx : 0;
  const current = items[safeIdx];

  return (
    <div
      data-testid="pinned-figure-bar"
      dir="rtl"
      className="sticky top-0 z-30 -mx-1 rounded-2xl border border-emerald-500/45 bg-[#fbfaf3] px-2.5 py-2 shadow-md dark:border-emerald-400/35 dark:bg-[#f4f1e6] dark:brightness-[0.92]"
    >
      <div className="flex items-center justify-between gap-2 pb-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {items.length > 1 ? (
            items.map((item, idx) => {
              const actif = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`pinned-fig-tab-${idx}`}
                  aria-pressed={actif}
                  onClick={() => setActiveIdx(idx)}
                  className={`min-h-[32px] shrink-0 rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
                    actif
                      ? 'border-[#1f4d3a] bg-[#1f4d3a] text-white'
                      : 'border-slate-300 bg-white text-[#1f2a24]'
                  }`}
                >
                  وثيقة {nb(idx + 1)}
                </button>
              );
            })
          ) : (
            <span className="truncate text-[11px] font-extrabold text-[#1f4d3a]">
              {current.labelAr}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            data-testid="pinned-fig-zoom-btn"
            onClick={onOpenZoom}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-extrabold text-[#1f2a24] hover:border-[#1f4d3a]"
          >
            <span aria-hidden="true">🔍</span>
            <span>تكبير</span>
          </button>
          <button
            type="button"
            data-testid="pinned-fig-unpin-btn"
            onClick={onUnpin}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-700/40 bg-emerald-700 px-2.5 text-[11px] font-extrabold text-white"
          >
            <span aria-hidden="true">📌</span>
            <span>مثبّتة · إلغاء</span>
          </button>
        </div>
      </div>

      <div className="max-h-[26vh] overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 [&_img]:mx-auto [&_img]:max-h-[22vh] [&_img]:w-auto [&_svg]:mx-auto [&_svg]:max-h-[22vh] [&_svg]:w-auto">
        {current.kind === 'webp' ? (
          <FigureBac figure={current.data} />
        ) : (
          <FigureSujet figure={current.data} compact />
        )}
      </div>
    </div>
  );
}
