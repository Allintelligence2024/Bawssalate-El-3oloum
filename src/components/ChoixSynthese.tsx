// التركيب الحرّ — اختيار الوحدة (11 وضعية، واحدة لكلّ وحدة).

import { ArrowLeft } from 'lucide-react';
import { SITUATIONS_SYNTHESE, type SituationSynthese } from '../data/syntheses';
import { UNITES } from '../data/programme';
import { nb } from '../utils/dates';
import type { Etat } from '../types';

interface Props {
  etat: Etat;
  onChoisir: (s: SituationSynthese) => void;
  onFermer: () => void;
}

export default function ChoixSynthese({ etat, onChoisir }: Props) {
  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-3.5 pb-12 pt-3 sm:px-4">
      <ul className="grid gap-2">
        {SITUATIONS_SYNTHESE.map((s) => {
          const u = UNITES.find((x) => x.id === s.uniteId);
          const carte = etat.kafaa?.[`synthese${s.id.toUpperCase()}`];
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onChoisir(s)}
                className="card flex w-full items-center justify-between gap-3 p-3.5 text-start transition-colors hover:border-forest"
              >
                <span className="min-w-0">
                  <p className="text-[11px] font-extrabold text-forest">
                    الوحدة {nb(u?.numero ?? 0)}
                    {carte ? ' · منجزة ✓' : ''}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-ink">
                    {u?.titre}
                    {s.titre ? ` · ${s.titre}` : ''}
                  </p>
                </span>
                <ArrowLeft className="h-4 w-4 shrink-0 text-mute" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
