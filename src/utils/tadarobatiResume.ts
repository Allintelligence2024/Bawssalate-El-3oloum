// حسابات نقية لملخّص «تدريباتي» وبطاقة «راجع أخطاءك» الذكية.
import { LISTE_ATELIERS_CARTES } from '../data/ateliersCartes';
import { TOTAL_DEFS, TOTAL_QCM } from '../data/drills/axes';
import { EXERCICES_ULTIMES } from '../data/exercicesUltimes';
import { EXPERIENCES_LABO } from '../data/laboratoireCuriosite';
import { SCHEMAS } from '../data/schemas';
import type { Etat } from '../types';
import { nb } from './dates';
import { competenceDue } from './moteur';

export interface CompteursTadarobati {
  ultimesFaits: number;
  ultimesTotal: number;
  drillsFaits: number;
  drillsTotal: number;
  schemasFaits: number;
  schemasTotal: number;
  fakhFaits: number;
  flashcardsVues: number;
  ateliersFaits: number;
  ateliersTotal: number;
  laboTotal: number;
}

export interface ResumeRevisionErreurs {
  visible: boolean;
  nbErreurs: number;
  titre: string;
  detail: string;
  action: string;
  cible: 'fakh' | 'methodo';
}

export function compteursTadarobati(etat: Etat): CompteursTadarobati {
  const faitsDrills = etat.drills ?? {};
  const ultimesIds = new Set(EXERCICES_ULTIMES.map((e) => e.id));
  const ultimesFaits = EXERCICES_ULTIMES.filter((e) => Boolean(faitsDrills[e.id])).length;
  const drillsFaits = Object.keys(faitsDrills).filter((id) => !ultimesIds.has(id)).length;
  const schemasFaits = Object.keys(etat.schemas ?? {}).length;
  const fakhFaits = Object.keys(etat.fakh ?? {}).length;
  const flashcardsVues = Object.keys(etat.flashcards ?? {}).length;
  const ateliersObj = etat.ateliers ?? {};
  const ateliersFaits = LISTE_ATELIERS_CARTES.filter((a) => Boolean(ateliersObj[a.id])).length;

  return {
    ultimesFaits,
    ultimesTotal: EXERCICES_ULTIMES.length,
    drillsFaits,
    drillsTotal: TOTAL_QCM + TOTAL_DEFS,
    schemasFaits,
    schemasTotal: SCHEMAS.length,
    fakhFaits,
    flashcardsVues,
    ateliersFaits,
    ateliersTotal: LISTE_ATELIERS_CARTES.length,
    laboTotal: EXPERIENCES_LABO.length,
  };
}

/**
 * بطاقة ذكية «راجع أخطاءك»: تظهر فقط حين توجد أخطاء مسجّلة في دفتر الأخطاء أو
 * كفاءات منهجية تحتاج تثبيتًا، كي لا تزحم الشاشة لتلميذ جديد.
 */
export function resumeRevisionErreurs(etat: Etat): ResumeRevisionErreurs {
  const carnet = etat.carnet ?? [];
  const kafaaDue = competenceDue(etat);
  const nbErreurs = carnet.length + (kafaaDue ? 1 : 0);

  if (nbErreurs === 0) {
    return {
      visible: false,
      nbErreurs: 0,
      titre: '',
      detail: '',
      action: '',
      cible: 'fakh',
    };
  }

  if (carnet.length > 0) {
    const derniere = carnet[carnet.length - 1];
    return {
      visible: true,
      nbErreurs,
      titre: `لديك ${nb(carnet.length)} ${carnet.length === 1 ? 'نقطة خطأ' : 'نقاط خطأ'} مسجّلة للمراجعة`,
      detail: `آخر فخّ: ${derniere.diagnostic} — أعد التدرّب الآن لتثبيت الإجابة الصحيحة قبل أن تتكرّر.`,
      action: 'تدرّب على الفخاخ الآن',
      cible: 'fakh',
    };
  }

  return {
    visible: true,
    nbErreurs,
    titre: `كفاءة منهجية جاهزة للتثبيت: «${kafaaDue!.carte.verbe}»`,
    detail: `فخّ يجب تجنّبه في «${kafaaDue!.carte.exercice}»: ${kafaaDue!.carte.erreur}`,
    action: 'افتح ورشة المنهجية',
    cible: 'methodo',
  };
}
