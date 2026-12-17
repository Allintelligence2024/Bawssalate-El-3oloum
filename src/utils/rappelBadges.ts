// src/utils/rappelBadges.ts
// حساب شارة الاسترجاع المتباعد (SM-2) الحقيقية لكل درس — بلا نسب مئوية مصطنعة:
//   - rouge (مستحقّ اليوم)  : حان موعد المراجعة أو الدرس هشّ
//   - ambre (قريبًا)        : المراجعة خلال يوم إلى 3 أيام
//   - vert  (مثبّت)         : المراجعة مؤمّنة لأكثر من 3 أيام مع تكرار فعلي

import type { ProgressionLecon } from '../types';
import { aujourdhui, differenceJours, nb } from './dates';

export type EtatBadgeRappel = 'du' | 'bientot' | 'consolide';

export interface InfoBadgeRappel {
  etat: EtatBadgeRappel;
  labelAr: string;
  detailAr: string;
  repetitions: number;
}

export function calculerBadgeRappel(
  prog: ProgressionLecon | undefined,
  dateJour: string = aujourdhui(),
): InfoBadgeRappel | null {
  if (!prog || prog.statut !== 'terminee') return null;
  const reps = prog.repetitions ?? 0;

  if (!prog.prochaineRevision) {
    return prog.fragile
      ? {
          etat: 'du',
          labelAr: 'مراجعة مستحقّة',
          detailAr: 'درس يحتاج تثبيتًا قريبًا',
          repetitions: reps,
        }
      : {
          etat: 'bientot',
          labelAr: `تثبيت · ${nb(reps)} مراجعات`,
          detailAr: 'أُنهي الدرس وينتظر أول استرجاع',
          repetitions: reps,
        };
  }

  const joursRestants = differenceJours(dateJour, prog.prochaineRevision);

  if (joursRestants <= 0 || prog.fragile) {
    return {
      etat: 'du',
      labelAr: 'مستحقّ اليوم',
      detailAr:
        joursRestants < 0
          ? `فات موعد المراجعة بـ ${nb(Math.abs(joursRestants))} أيام`
          : 'حان وقت استرجاع هذا الدرس اليوم',
      repetitions: reps,
    };
  }

  if (joursRestants <= 3) {
    return {
      etat: 'bientot',
      labelAr: joursRestants === 1 ? 'مراجعة غدًا' : `خلال ${nb(joursRestants)} أيام`,
      detailAr: `الاسترجاع القادم بعد ${nb(joursRestants)} أيام`,
      repetitions: reps,
    };
  }

  return {
    etat: 'consolide',
    labelAr: reps >= 2 ? `مثبّت · ${nb(reps)}×` : `بعد ${nb(joursRestants)} أيام`,
    detailAr: `مثبّت في الذاكرة — المراجعة القادمة بعد ${nb(joursRestants)} أيام`,
    repetitions: reps,
  };
}
