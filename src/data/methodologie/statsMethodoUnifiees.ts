// مصدر الحقيقة الموحّد لإحصاءات «منهجية البوصلة» + بطاقة الإصلاح الواحدة (بلا تناقض).
// يضمن هذا الملف رياضيًّا أنّ مجموع المراحل الأربع يساوي المجموع الكلّي تمامًا:
//   sum(etape1..etape4) === total

import { calculerStatsLabo, chargerProgresLabo } from './laboReponseLogique';
import {
  chargerProgresKitfi,
  DEFIS_TACHES_METHODO,
  QUIZ_SCHEMAS_3,
} from './kitfiMethodo';
import {
  calculerStatsKitfiPro,
  chargerProgresKitfiPro,
  type EtapeParcoursMethodo,
} from './kitfiPro';
import {
  calculerStatsVague1,
  chargerProgresVague1,
  type ResultatDiagnosticMethodo,
} from './kitfiVague1';
import { CAS_ANALYSE_PROF, chargerAnalysesProfReussies } from './analyseProf';
import { CAS_RADAR_DOCUMENTS, chargerRadarReussis } from './radarDocument';
import { CAS_REDACTION_ZERO_PIEGE, chargerRedactionZeroPiegeReussis } from './redactionZeroPiege';
import { chargerScenariosTempsReussis, SCENARIOS_TEMPS_BAC } from './gestionTempsBac';
import { chargerBriquesV2Reussis, DEFIS_BRIQUES_REPONSE } from './briquesReponse';
import type { DiagnosticRadarFuites } from '../../utils/radarFuites';

export type IdOutilParcoursMethodo =
  | 'surligneur'
  | 'taches'
  | 'verbes'
  | 'radarDoc'
  | 'briques'
  | 'analyseProf'
  | 'squelettes'
  | 'conclusions'
  | 'validation'
  | 'documents'
  | 'studioTexte'
  | 'redactionZeroPiege'
  | 'schemas3'
  | 'rayonsX'
  | 'gestionTemps'
  | 'traducteur'
  | 'correcteur';

export const ETAPE_PAR_OUTIL_METHODO: Record<IdOutilParcoursMethodo, EtapeParcoursMethodo> = {
  surligneur: 'etape1',
  taches: 'etape1',
  verbes: 'etape1',
  radarDoc: 'etape2',
  briques: 'etape2',
  analyseProf: 'etape2',
  squelettes: 'etape2',
  conclusions: 'etape2',
  validation: 'etape2',
  documents: 'etape2',
  studioTexte: 'etape3',
  redactionZeroPiege: 'etape3',
  schemas3: 'etape3',
  rayonsX: 'etape4',
  gestionTemps: 'etape4',
  traducteur: 'etape4',
  correcteur: 'etape4',
};

export interface CompteurOutilMethodo {
  faits: number;
  total: number;
}

export interface SnapshotCompteursMethodo {
  parOutil: Record<IdOutilParcoursMethodo, CompteurOutilMethodo>;
  parEtape: Record<EtapeParcoursMethodo, CompteurOutilMethodo>;
  faits: number;
  total: number;
  pct: number;
}

export interface StatsMethodoUnifiees {
  faits: number;
  total: number;
  pct: number;
}

export interface EntreesCompteursMethodo {
  surligneurFaits: number;
  surligneurTotal: number;
  tachesReussies: number;
  tachesTotal: number;
  cameleonsFaits: number;
  cameleonsTotal: number;
  verbesFaits: number;
  verbesTotal: number;
  radarFaits: number;
  radarTotal: number;
  briquesFaits: number;
  briquesTotal: number;
  analyseProfFaits: number;
  analyseProfTotal: number;
  squelettesFaits: number;
  squelettesTotal: number;
  clausesFaites: number;
  clausesTotal: number;
  conclusionsFaites: number;
  conclusionsTotal: number;
  validationsFaites: number;
  validationsTotal: number;
  documentsFaits: number;
  documentsTotal: number;
  studioFaits: number;
  studioTotal: number;
  redactionZeroFaits: number;
  redactionZeroTotal: number;
  schemasQuizFaits: number;
  schemasQuizTotal: number;
  plansDoublesFaits: number;
  plansDoublesTotal: number;
  rayonsXFaits: number;
  rayonsXTotal: number;
  tempsFaits: number;
  tempsTotal: number;
  traducteurFaits: number;
  traducteurTotal: number;
  copiesFaites: number;
  copiesTotal: number;
}

/**
 * دالّة نقية وحيدة لحساب إحصاءات كلّ ورشة وكلّ مرحلة والمجموع العام.
 * تضمن رياضيًّا: sum(parEtape) === { faits, total }.
 */
export function calculerSnapshotCompteursMethodo(
  e: EntreesCompteursMethodo,
): SnapshotCompteursMethodo {
  const parOutil: Record<IdOutilParcoursMethodo, CompteurOutilMethodo> = {
    surligneur: { faits: e.surligneurFaits, total: e.surligneurTotal },
    taches: {
      faits: e.tachesReussies + e.cameleonsFaits,
      total: e.tachesTotal + e.cameleonsTotal,
    },
    verbes: { faits: e.verbesFaits, total: e.verbesTotal },
    radarDoc: { faits: e.radarFaits, total: e.radarTotal },
    briques: { faits: e.briquesFaits, total: e.briquesTotal },
    analyseProf: { faits: e.analyseProfFaits, total: e.analyseProfTotal },
    squelettes: { faits: e.squelettesFaits, total: e.squelettesTotal },
    conclusions: {
      faits: e.clausesFaites + e.conclusionsFaites,
      total: e.clausesTotal + e.conclusionsTotal,
    },
    validation: { faits: e.validationsFaites, total: e.validationsTotal },
    documents: { faits: e.documentsFaits, total: e.documentsTotal },
    studioTexte: { faits: e.studioFaits, total: e.studioTotal },
    redactionZeroPiege: { faits: e.redactionZeroFaits, total: e.redactionZeroTotal },
    schemas3: {
      faits: e.schemasQuizFaits + e.plansDoublesFaits,
      total: e.schemasQuizTotal + e.plansDoublesTotal,
    },
    rayonsX: { faits: e.rayonsXFaits, total: e.rayonsXTotal },
    gestionTemps: { faits: e.tempsFaits, total: e.tempsTotal },
    traducteur: { faits: e.traducteurFaits, total: e.traducteurTotal },
    correcteur: { faits: e.copiesFaites, total: e.copiesTotal },
  };

  const parEtape: Record<EtapeParcoursMethodo, CompteurOutilMethodo> = {
    etape1: { faits: 0, total: 0 },
    etape2: { faits: 0, total: 0 },
    etape3: { faits: 0, total: 0 },
    etape4: { faits: 0, total: 0 },
  };

  for (const [id, etape] of Object.entries(ETAPE_PAR_OUTIL_METHODO) as [
    IdOutilParcoursMethodo,
    EtapeParcoursMethodo,
  ][]) {
    parEtape[etape].faits += parOutil[id].faits;
    parEtape[etape].total += parOutil[id].total;
  }

  const faits =
    parEtape.etape1.faits +
    parEtape.etape2.faits +
    parEtape.etape3.faits +
    parEtape.etape4.faits;
  const total =
    parEtape.etape1.total +
    parEtape.etape2.total +
    parEtape.etape3.total +
    parEtape.etape4.total;
  const pct = total > 0 ? Math.round((faits / total) * 100) : 0;

  return { parOutil, parEtape, faits, total, pct };
}

/** يحسب التقدّم الموحّد عبر كلّ ورشات «منهجية البوصلة» من نفس مصدر الحقيقة. */
export function calculerStatsMethodoUnifiees(): StatsMethodoUnifiees {
  const stats = calculerStatsLabo(chargerProgresLabo());
  const kitfi = chargerProgresKitfi();
  const statsPro = calculerStatsKitfiPro(chargerProgresKitfiPro());
  const statsVague1 = calculerStatsVague1(chargerProgresVague1());

  const snap = calculerSnapshotCompteursMethodo({
    surligneurFaits: statsPro.surligneurFaits,
    surligneurTotal: statsPro.surligneurTotal,
    tachesReussies: kitfi.tachesReussies.length,
    tachesTotal: DEFIS_TACHES_METHODO.length,
    cameleonsFaits: statsVague1.cameleonsFaits,
    cameleonsTotal: statsVague1.cameleonsTotal,
    verbesFaits: stats.verbesFaits,
    verbesTotal: stats.verbesTotal,
    radarFaits: chargerRadarReussis().length,
    radarTotal: CAS_RADAR_DOCUMENTS.length,
    briquesFaits: chargerBriquesV2Reussis().length,
    briquesTotal: DEFIS_BRIQUES_REPONSE.length,
    analyseProfFaits: chargerAnalysesProfReussies().length,
    analyseProfTotal: CAS_ANALYSE_PROF.length,
    squelettesFaits: statsPro.squelettesFaits,
    squelettesTotal: statsPro.squelettesTotal,
    clausesFaites: statsVague1.clausesFaites,
    clausesTotal: statsVague1.clausesTotal,
    conclusionsFaites: statsVague1.conclusionsFaites,
    conclusionsTotal: statsVague1.conclusionsTotal,
    validationsFaites: statsVague1.validationsFaites,
    validationsTotal: statsVague1.validationsTotal,
    documentsFaits: stats.documentsFaits,
    documentsTotal: stats.documentsTotal,
    studioFaits: statsPro.studioFaits,
    studioTotal: statsPro.studioTotal,
    redactionZeroFaits: chargerRedactionZeroPiegeReussis().length,
    redactionZeroTotal: CAS_REDACTION_ZERO_PIEGE.length,
    schemasQuizFaits: kitfi.schemasQuizReussis.length,
    schemasQuizTotal: QUIZ_SCHEMAS_3.length,
    plansDoublesFaits: statsVague1.plansDoublesFaits,
    plansDoublesTotal: statsVague1.plansDoublesTotal,
    rayonsXFaits: statsPro.rayonsXFaits,
    rayonsXTotal: statsPro.rayonsXTotal,
    tempsFaits: chargerScenariosTempsReussis().length,
    tempsTotal: SCENARIOS_TEMPS_BAC.length,
    traducteurFaits: statsPro.traducteurFaits,
    traducteurTotal: statsPro.traducteurTotal,
    copiesFaites: stats.copiesFaites,
    copiesTotal: stats.copiesTotal,
  });

  return { faits: snap.faits, total: snap.total, pct: snap.pct };
}

export interface CibleBacAtelier {
  sujetId: string;
  exoNum: number;
  labelBac: string;
  pointsProteges: string;
}

/** ربط كلّ ورشة منهجية بسؤال باك حقيقي مطابق لتطبيق القاعدة فورًا + قيمة النقاط المحمية. */
export const CIBLE_BAC_PAR_ATELIER: Record<string, CibleBacAtelier> = {
  surligneur: { sujetId: '2024-1', exoNum: 1, labelBac: 'باك 2024 م1 · التمرين 1', pointsProteges: '+0.75 ن' },
  taches: { sujetId: '2022-1', exoNum: 2, labelBac: 'باك 2022 م1 · التمرين 2', pointsProteges: '+1.00 ن' },
  verbes: { sujetId: '2023-1', exoNum: 2, labelBac: 'باك 2023 م1 · التمرين 2', pointsProteges: '+1.00 ن' },
  radarDoc: { sujetId: '2026-1', exoNum: 2, labelBac: 'باك 2026 م1 · التمرين 2', pointsProteges: '+1.25 ن' },
  briques: { sujetId: '2026-1', exoNum: 2, labelBac: 'باك 2026 م1 · التمرين 2', pointsProteges: '+1.50 ن' },
  analyseProf: { sujetId: '2026-1', exoNum: 2, labelBac: 'باك 2026 م1 · منحنى SIRT1', pointsProteges: '+2.00 ن' },
  squelettes: { sujetId: '2023-2', exoNum: 3, labelBac: 'باك 2023 م2 · التمرين 3', pointsProteges: '+1.50 ن' },
  conclusions: { sujetId: '2019-1', exoNum: 2, labelBac: 'باك 2019 م1 · الريفامبيسين', pointsProteges: '+1.50 ن' },
  validation: { sujetId: '2022-2', exoNum: 3, labelBac: 'باك 2022 م2 · التمرين 3', pointsProteges: '+1.75 ن' },
  documents: { sujetId: '2025-1', exoNum: 2, labelBac: 'باك 2025 م1 · التمرين 2', pointsProteges: '+1.50 ن' },
  studioTexte: { sujetId: '2024-2', exoNum: 1, labelBac: 'باك 2024 م2 · النص العلمي', pointsProteges: '+3.50 ن' },
  redactionZeroPiege: { sujetId: '2025-2', exoNum: 1, labelBac: 'باك 2025 م2 · التمرين 1', pointsProteges: '+1.25 ن' },
  schemas3: { sujetId: '2026-2', exoNum: 1, labelBac: 'باك 2026 م2 · مخطط التيلاكويد', pointsProteges: '+1.50 ن' },
  rayonsX: { sujetId: '2024-1', exoNum: 2, labelBac: 'باك 2024 م1 · التمرين 2', pointsProteges: '+1.25 ن' },
  gestionTemps: { sujetId: '2026-1', exoNum: 1, labelBac: 'باك 2026 م1 · ورقة 4سا30', pointsProteges: '+1.25 ن' },
  traducteur: { sujetId: '2023-1', exoNum: 1, labelBac: 'باك 2023 م1 · التمرين 1', pointsProteges: '+1.00 ن' },
  correcteur: { sujetId: '2025-1', exoNum: 3, labelBac: 'باك 2025 م1 · التمرين 3', pointsProteges: '+1.50 ن' },
  simulateur: { sujetId: '2026-1', exoNum: 3, labelBac: 'باك 2026 م1 · التمرين 3', pointsProteges: '+2.00 ن' },
  sprint: { sujetId: '2025-1', exoNum: 2, labelBac: 'باك 2025 م1 · التمرين 2', pointsProteges: '+1.25 ن' },
  dictionnaire: { sujetId: '2024-1', exoNum: 2, labelBac: 'باك 2024 م1 · التمرين 2', pointsProteges: '+1.00 ن' },
};

const LIBELLE_ETAPE: Record<EtapeParcoursMethodo, string> = {
  etape1: 'المرحلة 1 · اقرأ',
  etape2: 'المرحلة 2 · استغلّ',
  etape3: 'المرحلة 3 · حرّر',
  etape4: 'المرحلة 4 · صحّح',
};

export interface CarteGpsMethodo {
  badge: string;
  titre: string;
  description: string;
  ctaLabel: string;
  cibleVue: string;
  cibleEtape: EtapeParcoursMethodo;
  pointsVal: string;
  estDiagnostic: boolean;
  source: 'radar' | 'diagnostic' | 'starter';
}

/**
 * مصدر أولوية وحيد لبطاقة البطل في «منهجية البوصلة»:
 *   1) إذا سجّل رادار التسرب خطأً حيًّا من تمارين التلميذ ← نعرضه هو وحده (الأدق والأحدث).
 *   2) وإلّا إذا أجرى التلميذ تشخيص الـ 3 دقائق ← نعرض نتيجة التشخيص.
 *   3) وإلّا ← نقترح تشخيص الـ 3 دقائق المجاني لاكتشاف أول تسرب.
 * بذلك يستحيل ظهور بطاقتي بطل متناقضتين أبدًا.
 */
export function calculerHeroUniqueMethodo(
  radar: DiagnosticRadarFuites | null,
  diagnostic: ResultatDiagnosticMethodo | null,
): CarteGpsMethodo {
  if (radar && !radar.estDebutant && radar.topFuites.length > 0) {
    const top1 = radar.topFuites[0];
    return {
      badge: 'أولوية اليوم · رادار نقاطك',
      titre: top1.meta.titre,
      description: top1.meta.description,
      ctaLabel: 'أصلحها الآن — 3 د ←',
      cibleVue: top1.meta.vueCible,
      cibleEtape: top1.meta.pisteCible,
      pointsVal: `-${top1.perteEstimee.toFixed(2)} ن`,
      estDiagnostic: false,
      source: 'radar',
    };
  }

  if (diagnostic) {
    const cibleBac = CIBLE_BAC_PAR_ATELIER[diagnostic.outilPrioritaire];
    return {
      badge: `أولوية اليوم · ${LIBELLE_ETAPE[diagnostic.etapeFaible]}`,
      titre: diagnostic.titreConseil,
      description: diagnostic.conseilAction,
      ctaLabel: 'أصلحها الآن — 3 د ←',
      cibleVue: diagnostic.outilPrioritaire,
      cibleEtape: diagnostic.etapeFaible,
      pointsVal: cibleBac?.pointsProteges ?? '+1.50 ن',
      estDiagnostic: false,
      source: 'diagnostic',
    };
  }

  return {
    badge: 'ابدأ في 3 دقائق',
    titre: 'اكتشف أين تتسرّب نقاطك',
    description: '8 مواقف سريعة تحدّد لك الورشة الأهمّ بدل التشتّت.',
    ctaLabel: 'ابدأ التشخيص الآن — 3 د ←',
    cibleVue: 'diagnostic',
    cibleEtape: 'etape1',
    pointsVal: '+1.50 ن',
    estDiagnostic: true,
    source: 'starter',
  };
}

/** التوافق مع الاستدعاءات القديمة التي تمرّر التشخيص فقط. */
export function calculerCarteGpsMethodo(
  diagnostic: ResultatDiagnosticMethodo | null,
): CarteGpsMethodo {
  return calculerHeroUniqueMethodo(null, diagnostic);
}
