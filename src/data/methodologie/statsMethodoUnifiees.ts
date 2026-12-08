// مصدر الحقيقة الموحّد لإحصاءات «منهجية البوصلة» + توصية GPS + جسر التطبيق على مواضيع الباك الرسمية.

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

export interface StatsMethodoUnifiees {
  faits: number;
  total: number;
  pct: number;
}

/** يحسب التقدّم الموحّد عبر كلّ ورشات «منهجية البوصلة» (نفس الرقم في الواجهة الرئيسية وداخل المنهجية). */
export function calculerStatsMethodoUnifiees(): StatsMethodoUnifiees {
  const stats = calculerStatsLabo(chargerProgresLabo());
  const kitfi = chargerProgresKitfi();
  const statsPro = calculerStatsKitfiPro(chargerProgresKitfiPro());
  const statsVague1 = calculerStatsVague1(chargerProgresVague1());

  const faitsKitfi = kitfi.tachesReussies.length + kitfi.schemasQuizReussis.length;
  const totalKitfi = DEFIS_TACHES_METHODO.length + QUIZ_SCHEMAS_3.length;

  const faits =
    stats.totalFaits +
    faitsKitfi +
    statsPro.totalFaits +
    statsVague1.totalFaits +
    chargerAnalysesProfReussies().length +
    chargerRadarReussis().length +
    chargerRedactionZeroPiegeReussis().length +
    chargerScenariosTempsReussis().length;

  const total =
    stats.totalGlobal +
    totalKitfi +
    statsPro.totalGlobal +
    statsVague1.totalGlobal +
    CAS_ANALYSE_PROF.length +
    CAS_RADAR_DOCUMENTS.length +
    CAS_REDACTION_ZERO_PIEGE.length +
    SCENARIOS_TEMPS_BAC.length;

  const pct = total > 0 ? Math.round((faits / total) * 100) : 0;
  return { faits, total, pct };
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
  etape1: 'الخطوة 1 · قراءة وتفكيك التعليمة',
  etape2: 'الخطوة 2 · التحليل والعلاقة ≠ التفسير',
  etape3: 'الخطوة 3 · النص العلمي والمخطّط',
  etape4: 'الخطوة 4 · التصحيح وضبط الوقت',
};

export interface CarteGpsMethodo {
  badge: string;
  titre: string;
  description: string;
  ctaLabel: string;
  cibleVue: string;
  pointsBadge: string;
  estDiagnostic: boolean;
}

/** يحسب بطاقة «بوصلتك الآن» الواضحة بإجراء أساسي واحد دون تشتّت. */
export function calculerCarteGpsMethodo(
  diagnostic: ResultatDiagnosticMethodo | null,
): CarteGpsMethodo {
  if (!diagnostic) {
    return {
      badge: 'بوصلتك الآن · 3 دقائق فقط',
      titre: 'اكتشف أين تضيع نقاطك في الباك',
      description: '8 مواقف سريعة تكشف لك أخطر تسرب لنقاطك وترسم لك الورشة الأهمّ لتبدأ بها فورًا.',
      ctaLabel: 'ابدأ التشخيص السريع (8 فخاخ) ←',
      cibleVue: 'diagnostic',
      pointsBadge: 'تشخيص شخصي فوري',
      estDiagnostic: true,
    };
  }

  const cibleBac = CIBLE_BAC_PAR_ATELIER[diagnostic.outilPrioritaire];
  return {
    badge: `أكبر تسرب لنقاطك · ${LIBELLE_ETAPE[diagnostic.etapeFaible]}`,
    titre: diagnostic.titreConseil,
    description: diagnostic.conseilAction,
    ctaLabel: 'أصلِح نقطة ضعفك الآن (4 د) ←',
    cibleVue: diagnostic.outilPrioritaire,
    pointsBadge: `${cibleBac?.pointsProteges ?? '+1.50 ن'} محمية`,
    estDiagnostic: false,
  };
}
