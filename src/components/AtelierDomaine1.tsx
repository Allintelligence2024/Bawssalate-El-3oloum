import { ATELIERS_CARTES } from '../data/ateliersCartes';
import MoteurAtelierCarte from './MoteurAtelierCarte';

interface Props {
  fait?: boolean;
  onTerminer: () => void;
  onFermer: () => void;
  onVoirLecon?: () => void;
}

export default function AtelierDomaine1({ fait, onTerminer, onFermer, onVoirLecon }: Props) {
  return (
    <MoteurAtelierCarte
      spec={ATELIERS_CARTES.d1}
      fait={fait}
      onTerminer={onTerminer}
      onFermer={onFermer}
      onVoirLecon={onVoirLecon}
    />
  );
}
