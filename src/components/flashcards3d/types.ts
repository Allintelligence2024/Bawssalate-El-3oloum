import type { EtatCarteSrs } from '../../utils/srsBridge';
import type { DemandePassBac, PassBacEtat } from '../../utils/passBac';
import type { FiliereBac } from '../../utils/filiere';
import type { Etat } from '../../types';

export type Flashcards3DEntryMode = 'setup' | 'traps';

export type HapticMode = 'mechanical' | 'silent';

export type HapticEventType = 'degree_tick' | 'card_lock' | 'flip_land';

export interface HapticLogEntry {
  event: HapticEventType;
  ms: 10 | 14;
  mode: HapticMode;
  t: number;
}

export interface Flashcard3DItem {
  id: string;
  unitId: string;
  unitLabel: string;
  lessonId?: string;
  type: 'rappel' | 'preuve' | 'piege';
  keyTerm?: string;
  question: string;
  answer: string;
  bullets: string[];
  trap?: string;
  isErrorCard: boolean;
  errorSrsId?: string;
  missed: boolean;
}

export interface Flashcards3DProps {
  etat: Etat;
  initialMode?: Flashcards3DEntryMode;
  passActif?: boolean;
  passEtat?: PassBacEtat;
  filiere?: FiliereBac;
  theme?: 'light' | 'dark';
  onReponse: (carteId: string, etatCarte: EtatCarteSrs) => void;
  onOuvrirLecon?: (lessonId: string) => void;
  onOuvrirPassBac?: (demande?: DemandePassBac) => void;
  onFermer: () => void;
}
