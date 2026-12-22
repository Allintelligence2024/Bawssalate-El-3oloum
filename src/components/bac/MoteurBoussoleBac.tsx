// موجّه محرّك الباك الموحّد: يوجّه جميع المواضيع الـ 8 المنشورة (2023–2026) إلى MoteurBacUniversel عبر BAC_UNIVERSEL_8،
// مع عودة آمنة إلى شبكة التصحيح الرسمية 0.25 ن لأيّ تمرين غير مضاف بعد (دون مولّد عام مقتطع).

import type { Grille025Exercice, QuestionGrille025 } from '../../data/bac/microTachesBac';
import type { ExerciceOfficiel, SujetOfficiel } from '../../data/sujetsOfficiels';
import { BAC_UNIVERSEL_8 } from '../../data/bac/universel';
import type { Etat } from '../../types';
import type { CibleBoussole } from '../../utils/invitationMoustakchif';
import GrilleCorrection025 from './GrilleCorrection025';
import MoteurBacUniversel from './MoteurBacUniversel';

interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  grille025: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  onBasculerCritere: (critereId: string) => void;
  onCocherQuestionComplete?: (question: QuestionGrille025, toutCocher: boolean) => void;
  onEnregistrerManques?: (question: QuestionGrille025) => void;
  brouillon?: string;
  onBrouillon?: (texte: string) => void;
  /** يزداد عند اختيار «تخطّ إلى التصحيح» لفتح الخطوة 3 فورًا */
  declencheurCorrection?: number;
  /** يزداد عند اختيار «تذكير بالدرس» من قائمة الخيارات */
  declencheurRappelCours?: number;
  onPasserPapier: () => void;
  onEtapeChange?: (etapeIdx: number) => void;
  onScoreAutoChange?: (payload: {
    noteObtenue: number;
    bareme: number;
    plein: number;
    totalCriteres: number;
    parQuestion: Record<string, { obtenu: number; max: number }>;
  }) => void;
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
  onReparerCibleBoussole?: (cible: CibleBoussole) => void;
  etat?: Etat;
}

export default function MoteurBoussoleBac(props: Props) {
  const specSujet = BAC_UNIVERSEL_8[props.sujet.id];
  const specExo = specSujet?.[props.exercice.numero];
  if (specExo) {
    return (
      <MoteurBacUniversel
        sujet={props.sujet}
        exercice={props.exercice}
        spec={specExo}
        grille025={props.grille025}
        onScoreAutoChange={props.onScoreAutoChange}
        declencheurCorrection={props.declencheurCorrection}
        declencheurRappelCours={props.declencheurRappelCours}
        onEtapeChange={props.onEtapeChange}
        nomEpisode={props.nomEpisode}
        onExerciceSuivant={props.onExerciceSuivant}
        onTerminerAujourdhui={props.onTerminerAujourdhui}
        onReparerCibleBoussole={props.onReparerCibleBoussole}
        etat={props.etat}
      />
    );
  }

  return (
    <GrilleCorrection025
      grille={props.grille025}
      pointsCoches={props.pointsCoches}
      onBasculerCritere={props.onBasculerCritere}
      onCocherQuestionComplete={props.onCocherQuestionComplete}
      onEnregistrerManques={props.onEnregistrerManques}
      variante="microTache"
      nomEpisode={props.nomEpisode}
      onExerciceSuivant={props.onExerciceSuivant}
      onTerminerAujourdhui={props.onTerminerAujourdhui}
    />
  );
}
