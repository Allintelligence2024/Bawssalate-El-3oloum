import type { Etat } from '../types';
import type { DemandePassBac } from '../utils/passBac';
import type { EtatCarteSrs } from '../utils/srsBridge';
import Flashcards3D from './flashcards3d/Flashcards3D';
import type { Flashcards3DEntryMode } from './flashcards3d/types';

interface Props {
  etat: Etat;
  initialMode?: Flashcards3DEntryMode;
  passActif?: boolean;
  theme?: 'light' | 'dark';
  onReponse: (carteId: string, etatCarte: EtatCarteSrs) => void;
  onOuvrirLecon: (lessonId: string) => void;
  onOuvrirPassBac?: (demande?: DemandePassBac) => void;
  onFermer: () => void;
}

export default function Flashcards({
  etat,
  initialMode = 'setup',
  passActif = false,
  theme,
  onReponse,
  onOuvrirLecon,
  onOuvrirPassBac,
  onFermer,
}: Props) {
  return (
    <Flashcards3D
      etat={etat}
      initialMode={initialMode}
      passActif={passActif}
      theme={theme}
      onReponse={onReponse}
      onOuvrirLecon={onOuvrirLecon}
      onOuvrirPassBac={onOuvrirPassBac}
      onFermer={onFermer}
    />
  );
}
