import { ATELIERS_CARTES } from '../data/ateliersCartes';
import MoteurAtelierCarte from './MoteurAtelierCarte';

interface Props {
  onFermer: () => void;
  onTerminer: () => void;
  onVoirLecon?: () => void;
}

export default function AtelierImmunite({ onFermer, onTerminer, onVoirLecon }: Props) {
  return (
    <MoteurAtelierCarte
      spec={ATELIERS_CARTES.immunite}
      onFermer={onFermer}
      onTerminer={onTerminer}
      onVoirLecon={onVoirLecon}
    />
  );
}
