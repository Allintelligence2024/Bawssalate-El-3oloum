// نقطة دخول موحّدة لجدول توجيه كفاءات ONEC الأربع (تُعيد التصدير من المحرّك المركزي)
export {
  ROUTAGE_COMPETENCE_ONEC,
  RE_FORMULATION_INTERDITE,
  estErreurFormulationStylo,
  choisirLeconPrioritaireUnite,
  resoudreCibleCompetenceONEC,
  resoudreCibleErreur,
  type StationMethodoRoutage,
  type CibleBoussole,
  type EntreeRoutageONEC,
  type ResolutionRoutageONEC,
  type ParamsRoutageONEC,
} from '../engine/coach/routageCompetences';
