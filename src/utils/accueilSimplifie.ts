// src/utils/accueilSimplifie.ts
// منطق الشاشة الرئيسية المبسّطة لتلميذ البكالوريا (علوم تجريبية):
//   - وحدة واحدة واضحة (دروس الوحدة الحالية، بلا إرباك «0 من 67 بنية»)
//   - قياس حقيقي واحد على 20 (آخر نقطة وتطوّرها «قبل ← بعد»)
//   - حصّة يومية واحدة تتكيّف مع طاقة التلميذ (عيان / لاباس / في الفورمة) دون تعارض

import { UNITE_PAR_ID, leconsDeUnite, uniteDeItem } from '../data/programme';
import type { Etat, Unite } from '../types';
import { prochainItem, uniteDeLaClasse } from './moteur';
import { libelleMission, type Mission } from './planDuJour';
import { calculerTendanceReadiness } from './readinessTendance';
import type { Energie } from '../components/GuideAccueil';

export interface ResumeUniteCourante {
  unite: Unite;
  leconsFaites: number;
  leconsTotal: number;
  pourcentage: number;
}

export interface ResumeNoteBac {
  mesuree: boolean;
  derniereNote: number | null;
  premiereNote: number | null;
  delta: number | null;
  essais: number;
}

export type CibleSessionJour = 'mission' | 'sprint' | 'fakh' | 'ultimes' | 'texte';

export interface SessionJourAdaptee {
  energie: Energie;
  badgeDuree: string;
  titre: string;
  sousTitre: string;
  libelleBouton: string;
  cible: CibleSessionJour;
}

/** يرجع الوحدة الحالية التي يعمل عليها التلميذ مع عدّاد دروسها فقط (دون تضخيم الأرقام). */
export function resumerUniteCourante(etat: Etat): ResumeUniteCourante {
  const itemSuivant = prochainItem(etat);
  const uniteSuivante = itemSuivant ? uniteDeItem(itemSuivant) : undefined;
  const uniteId = etat.onboarding?.uniteDepart ?? uniteSuivante?.id ?? uniteDeLaClasse() ?? 'u1';
  const unite = UNITE_PAR_ID[uniteId] ?? UNITE_PAR_ID['u1'];
  const idsUnite = leconsDeUnite(unite);
  const leconsFaites = idsUnite.filter(
    (lessonId) => etat.progression[lessonId]?.statut === 'terminee',
  ).length;
  const leconsTotal = idsUnite.length;
  const pourcentage = leconsTotal > 0 ? Math.round((leconsFaites / leconsTotal) * 100) : 0;

  return {
    unite,
    leconsFaites,
    leconsTotal,
    pourcentage,
  };
}

/** يلخّص نقطة التلميذ الحقيقية على /20 (اختبار جاهزية الباك بسلّم 5/7/8). */
export function resumerNoteBac(etat: Etat): ResumeNoteBac {
  const essais = etat.examensReadiness?.length ?? 0;
  if (essais === 0) {
    return {
      mesuree: false,
      derniereNote: null,
      premiereNote: null,
      delta: null,
      essais: 0,
    };
  }
  const tendance = calculerTendanceReadiness(etat.examensReadiness);
  return {
    mesuree: tendance.derniereNote !== null,
    derniereNote: tendance.derniereNote,
    premiereNote: tendance.premiereNote,
    delta: tendance.delta,
    essais,
  };
}

/**
 * يوحّد «حصّة اليوم» في إجراء واحد واضح يتكيّف مع طاقة التلميذ:
 *   - عيان      → سبرينت خفيف بلا كتابة (2 د) أو صيّاد الفخاخ
 *   - لاباس     → مهمّة اليوم من المحرّك
 *   - في الفورمة → تمرين بالوثائق والمنحنيات (رفع النقطة الحقيقية)
 */
export function sessionJourSelonEnergie(
  energie: Energie,
  mission: Mission,
  unite: Unite,
): SessionJourAdaptee {
  if (energie === 'fatigue') {
    return {
      energie,
      badgeDuree: 'دقيقتان · بلا كتابة',
      titre: 'جولة خفيفة لتحافظ على السلسلة',
      sousTitre: `فخّان سريعان ومراجعة خفيفة في «${unite.titre}» — بلا ضغط وقت.`,
      libelleBouton: 'ابدأ جولة خفيفة (2 د)',
      cible: 'sprint',
    };
  }

  if (energie === 'forme') {
    return {
      energie,
      badgeDuree: '8 دقائق · نمط الباك',
      titre: `تطبيق على الوثائق والمنحنيات · ${unite.titre}`,
      sousTitre: 'تحليل وثيقة تجريبية واستنتاج علمي كما في التمرين 2 و3 في البكالوريا.',
      libelleBouton: 'ابدأ تمرين الوثائق (8 د)',
      cible: 'ultimes',
    };
  }

  return {
    energie: 'moyen',
    badgeDuree: `${mission.minutes} دقائق · خطوة مركّزة`,
    titre: mission.titre,
    sousTitre: mission.savoirFaire,
    libelleBouton: libelleMission(mission),
    cible: 'mission',
  };
}
