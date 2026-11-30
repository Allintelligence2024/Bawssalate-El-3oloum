import { ATELIERS_CARTES } from '../data/ateliersCartes';
import MoteurAtelierCarte from './MoteurAtelierCarte';

interface Props {
  onFermer: () => void;
  onTerminer: () => void;
  onVoirLecon?: () => void;
}

export default function AtelierStructureTerre({ onFermer, onTerminer, onVoirLecon }: Props) {
  return (
    <MoteurAtelierCarte
      spec={ATELIERS_CARTES.structure}
      onFermer={onFermer}
      onTerminer={onTerminer}
      onVoirLecon={onVoirLecon}
    />
  );
}
