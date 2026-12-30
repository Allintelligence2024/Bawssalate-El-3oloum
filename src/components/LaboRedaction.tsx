// مختبر التحرير الموحّد — يجمع قلم المصحّح الأحمر وباني النص العلمي والتركيب الحرّ
// دون أي اعتماد على الورشات القديمة المحذوفة.

import { useEffect, useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import type { Etat, TexteScientifiqueProgres } from '../types';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirSynthesesLibres,
} from '../utils/passBac';
import type { SituationSynthese } from '../data/syntheses';
import BaniTexteScientifique from './BaniTexteScientifique';
import ChoixSynthese from './ChoixSynthese';
import ModuleStyloRouge from './methodologie/ModuleStyloRouge';

export type PalierRedaction = 'phrase' | 'guide' | 'libre';

interface Props {
  etat: Etat;
  palierInitial?: PalierRedaction;
  uniteInitiale?: string;
  onEnregistrerTexteScientifique: (sujetId: string, progres: TexteScientifiqueProgres) => void;
  onChoisirSynthese: (s: SituationSynthese) => void;
  onOuvrirUltimes: () => void;
  onFermer: () => void;
}

export default function LaboRedaction({
  etat,
  palierInitial = 'guide',
  uniteInitiale,
  onEnregistrerTexteScientifique,
  onChoisirSynthese,
  onFermer,
}: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const [palier, setPalierBrut] = useState<PalierRedaction>(() => {
    if (palierInitial === 'libre' && !peutOuvrirSynthesesLibres(estPassBacActif())) {
      return 'guide';
    }
    return palierInitial;
  });

  const setPalier = (cible: PalierRedaction) => {
    if (cible === 'libre' && !peutOuvrirSynthesesLibres(passActif)) {
      demanderPassBac('syntheses_libres');
      return;
    }
    setPalierBrut(cible);
  };

  if (palier === 'phrase') {
    return (
      <ModuleStyloRouge
        onQuitter={onFermer}
        onOuvrirGps={() => setPalier('guide')}
      />
    );
  }

  if (palier === 'guide') {
    return (
      <BaniTexteScientifique
        etat={etat}
        uniteInitiale={uniteInitiale ?? etat.onboarding?.uniteDepart}
        onEnregistrerProgres={onEnregistrerTexteScientifique}
        onFermer={onFermer}
      />
    );
  }

  return (
    <div dir="rtl" data-focus-shell="true" className="fixed inset-0 z-[var(--z-overlay)] overflow-y-auto bg-bg">
      <div className="sticky top-0 z-30 border-b border-line bg-paper/95 px-3 py-2 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={onFermer}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-line bg-cream px-2.5 text-xs font-extrabold text-ink-soft hover:border-forest hover:text-forest"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>رجوع</span>
          </button>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-cream p-0.5 text-[11px] font-extrabold">
            <button
              type="button"
              onClick={() => setPalier('phrase')}
              className="min-h-[34px] rounded-lg px-2 text-ink-soft hover:text-forest"
            >
              1. قلم المصحّح
            </button>
            <button
              type="button"
              onClick={() => setPalier('guide')}
              className="min-h-[34px] rounded-lg px-2 text-ink-soft hover:text-forest"
            >
              2. الموجّه
            </button>
            <button
              type="button"
              aria-current="page"
              className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-forest px-2 text-paper"
            >
              {!peutOuvrirSynthesesLibres(passActif) && <Lock className="h-3 w-3" aria-hidden="true" />}
              <span>3. الحرّ</span>
            </button>
          </div>
        </div>
      </div>
      <ChoixSynthese
        etat={etat}
        onChoisir={onChoisirSynthese}
        onFermer={() => setPalier('guide')}
      />
    </div>
  );
}
