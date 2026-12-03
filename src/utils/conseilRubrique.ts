// src/utils/conseilRubrique.ts
// تدوير نصائح «المستكشف» حسب القسم وعدد الزيارات (boussole_conseils_rubrique_v1).

import {
  CONSEILS_RUBRIQUES,
  type ConseilRubriqueItem,
  type RubriqueApp,
} from '../data/moustakchifCoach';
import type { StorageLike } from './profilErreurs';

export const CLE_CONSEILS_RUBRIQUE = 'boussole_conseils_rubrique_v1';

interface EtatConseils {
  visites: Partial<Record<RubriqueApp, number>>;
  fermes: Partial<Record<RubriqueApp, string>>; // آخر معرّف نصيحة أغلقها التلميذ اليوم (id@YYYY-MM-DD)
}

function getStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

function charger(storage?: StorageLike): EtatConseils {
  const s = getStorage(storage);
  if (!s) return { visites: {}, fermes: {} };
  try {
    const brut = s.getItem(CLE_CONSEILS_RUBRIQUE);
    if (!brut) return { visites: {}, fermes: {} };
    const parsed = JSON.parse(brut) as EtatConseils;
    return {
      visites: parsed?.visites ?? {},
      fermes: parsed?.fermes ?? {},
    };
  } catch {
    return { visites: {}, fermes: {} };
  }
}

function sauver(etat: EtatConseils, storage?: StorageLike): void {
  const s = getStorage(storage);
  if (!s) return;
  try {
    s.setItem(CLE_CONSEILS_RUBRIQUE, JSON.stringify(etat));
  } catch {
    // تجاهل
  }
}

/** تسجيل دخول القسم والحصول على النصيحة المناسبة (أو null إذا أغلقها التلميذ اليوم) */
export function obtenirConseilRubrique(
  rubrique: RubriqueApp,
  dateIso: string = new Date().toISOString().slice(0, 10),
  storage?: StorageLike,
): ConseilRubriqueItem | null {
  const liste = CONSEILS_RUBRIQUES[rubrique];
  if (!liste || liste.length === 0) return null;

  const etat = charger(storage);
  if (etat.fermes[rubrique]?.endsWith(`@${dateIso}`)) return null;
  const visites = etat.visites[rubrique] ?? 0;
  return liste[visites % liste.length];
}

/** عند إغلاق النصيحة («فهمت»): تُسجّل كـمقروءة اليوم ويتقدّم مؤشّر التدوير للزيارة القادمة */
export function marquerConseilCompris(
  rubrique: RubriqueApp,
  conseilId: string,
  dateIso: string = new Date().toISOString().slice(0, 10),
  storage?: StorageLike,
): void {
  const etat = charger(storage);
  const visites = (etat.visites[rubrique] ?? 0) + 1;
  const suivant: EtatConseils = {
    visites: { ...etat.visites, [rubrique]: visites },
    fermes: { ...etat.fermes, [rubrique]: `${conseilId}@${dateIso}` },
  };
  sauver(suivant, storage);
}
