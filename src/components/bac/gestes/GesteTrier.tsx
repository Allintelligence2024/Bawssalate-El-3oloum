// حركة 1: فرز ثنائي باللمس (خياران / عمودان) — دون سحب وإفلات، <= 150 سطرًا.
import { useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import type { ResultatAtelier } from '../ateliers/types';
import type { ErreurGestePayload, GesteTrierConfig } from './types';

interface Props {
  config: GesteTrierConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res?: ResultatAtelier) => void;
}

export default function GesteTrier({ config, onErreur, onTermine }: Props) {
  const [idx, setIdx] = useState(0);
  const [essaisParItem, setEssaisParItem] = useState<Record<string, number>>({});
  const [erreurAr, setErreurAr] = useState<string | null>(null);
  const [fauxCol, setFauxCol] = useState<'a' | 'b' | null>(null);
  const [valide, setValide] = useState(false);

  const item = config.items[idx];
  const fini = idx >= config.items.length;

  function choisir(col: 'a' | 'b') {
    if (!item || valide) return;
    const essais = (essaisParItem[item.id] ?? 0) + 1;
    setEssaisParItem((prev) => ({ ...prev, [item.id]: essais }));

    if (col === item.colonne) {
      sonJuste();
      setErreurAr(null);
      setFauxCol(null);
      if (idx + 1 < config.items.length) {
        setIdx((v) => v + 1);
      } else {
        setValide(true);
      }
      return;
    }

    sonFaux();
    setFauxCol(col);
    setErreurAr(item.whyAr);
    onErreur({
      cleSuffixe: `${config.id}:${item.id}`,
      competence: config.competence,
      titre: config.titre,
      detail: item.whyAr,
      piege: item.texte,
    });
  }

  if (fini || valide) {
    return (
      <div data-testid={`geste-trier-done-${config.id}`} className="space-y-3">
        <p
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs font-extrabold text-[var(--studio-ink)]"
        >
          ✓ أحسنت! فرزت كلّ العناصر بدقّة (<BdiLtr>{`${nb(config.items.length)}/${nb(config.items.length)}`}</BdiLtr>).
        </p>
        <button
          type="button"
          data-testid="btn-geste-next"
          onClick={() =>
            onTermine({
              essaisParElement: config.items.map((it) => essaisParItem[it.id] ?? 1),
            })
          }
          className="studio-cta-primary w-full text-sm"
        >
          <span>التالي</span>
          <span aria-hidden="true">←</span>
        </button>
      </div>
    );
  }

  return (
    <div data-testid={`geste-trier-${config.id}`} data-geste="trier" className="space-y-3">
      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span>{config.consigne}</span>
        <span className="tnum shrink-0 font-black text-[var(--studio-emerald)]">
          <BdiLtr>{`${nb(idx + 1)}/${nb(config.items.length)}`}</BdiLtr>
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/55 p-3.5 text-center">
        <p className="text-sm font-extrabold leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={item.texte} />
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {(['a', 'b'] as const).map((col) => {
          const label = col === 'a' ? config.colA : config.colB;
          const estFaux = fauxCol === col;
          return (
            <button
              key={col}
              type="button"
              data-testid={`trier-col-${col}`}
              data-correct={item.colonne === col ? 'true' : 'false'}
              onClick={() => choisir(col)}
              className={`min-h-[52px] rounded-xl border px-3 py-2.5 text-center text-xs font-black transition active:scale-[0.98] ${
                estFaux
                  ? 'border-rose-500/75 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55 hover:bg-[var(--studio-emerald-soft)]/50'
              }`}
            >
              <ScientificText text={label} />
            </button>
          );
        })}
      </div>

      {erreurAr && (
        <p
          role="alert"
          data-testid="geste-why-ar"
          className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700 dark:text-rose-200"
        >
          ✕ <ScientificText text={erreurAr} />
        </p>
      )}
    </div>
  );
}
