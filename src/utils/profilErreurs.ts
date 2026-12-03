// src/utils/profilErreurs.ts
// سجلّ الأخطاء المعلَنة محليًّا (boussole_profil_erreurs_v1) مع إغلاق صادق للأخطاء
// عندما ينجح التلميذ في تدريبات متتالية دون تكرار الخطأ نفسه.

import { ERROR_TAXONOMY, type ErrorCode } from '../data/moustakchifCoach';

export const CLE_PROFIL_ERREURS = 'boussole_profil_erreurs_v1';

export interface EntreeErreur {
  code: ErrorCode;
  compte: number;
  derniereFois: string; // YYYY-MM-DD
  /** عدد الجلسات الناجحة المتتالية دون تكرار هذا الخطأ منذ آخر تسجيل */
  seriesSansErreur: number;
  fermee: boolean;
  fermeeLe?: string;
}

export interface ProfilErreurs {
  version: 1;
  entrees: Partial<Record<ErrorCode, EntreeErreur>>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

export function profilErreursVide(): ProfilErreurs {
  return { version: 1, entrees: {} };
}

export function chargerProfilErreurs(storage?: StorageLike): ProfilErreurs {
  const s = getStorage(storage);
  if (!s) return profilErreursVide();
  try {
    const brut = s.getItem(CLE_PROFIL_ERREURS);
    if (!brut) return profilErreursVide();
    const parsed = JSON.parse(brut) as ProfilErreurs;
    if (!parsed || typeof parsed !== 'object' || !parsed.entrees) return profilErreursVide();
    return { version: 1, entrees: parsed.entrees };
  } catch {
    return profilErreursVide();
  }
}

export function sauverProfilErreurs(profil: ProfilErreurs, storage?: StorageLike): void {
  const s = getStorage(storage);
  if (!s) return;
  try {
    s.setItem(CLE_PROFIL_ERREURS, JSON.stringify(profil));
  } catch {
    // تجاهل امتلاء التخزين المحلي بأمان
  }
}

export function enregistrerErreur(
  code: ErrorCode,
  dateIso: string = new Date().toISOString().slice(0, 10),
  storage?: StorageLike,
): ProfilErreurs {
  const profil = chargerProfilErreurs(storage);
  const existante = profil.entrees[code];
  const miseAJour: EntreeErreur = {
    code,
    compte: (existante?.compte ?? 0) + 1,
    derniereFois: dateIso,
    seriesSansErreur: 0,
    fermee: false,
  };
  const suivant: ProfilErreurs = {
    version: 1,
    entrees: { ...profil.entrees, [code]: miseAJour },
  };
  sauverProfilErreurs(suivant, storage);
  return suivant;
}

/**
 * بعد جلسة تدريب أو إحماء ناجحة: نزيد عدّاد «الجلسات بلا هذا الخطأ» لكل خطأ مفتوح
 * لم يظهر في الجلسة. إذا بلغ عتبة الإغلاق (seuilFermeture) يُعلَن مغلقًا بصدق.
 */
export function cloreErreursAbsentes(
  codesPresentsDansSeance: ErrorCode[],
  dateIso: string = new Date().toISOString().slice(0, 10),
  storage?: StorageLike,
): { profil: ProfilErreurs; nouvellementFermees: ErrorCode[] } {
  const profil = chargerProfilErreurs(storage);
  const presents = new Set(codesPresentsDansSeance);
  const nouvellementFermees: ErrorCode[] = [];
  const nouvellesEntrees: Partial<Record<ErrorCode, EntreeErreur>> = { ...profil.entrees };

  for (const [key, entree] of Object.entries(profil.entrees)) {
    if (!entree || entree.fermee) continue;
    const code = key as ErrorCode;
    if (presents.has(code)) continue;
    const seuil = ERROR_TAXONOMY[code]?.seuilFermeture ?? 3;
    const prochaineSerie = entree.seriesSansErreur + 1;
    const fermee = prochaineSerie >= seuil;
    nouvellesEntrees[code] = {
      ...entree,
      seriesSansErreur: prochaineSerie,
      fermee,
      fermeeLe: fermee ? dateIso : undefined,
    };
    if (fermee) nouvellementFermees.push(code);
  }

  const suivant: ProfilErreurs = { version: 1, entrees: nouvellesEntrees };
  sauverProfilErreurs(suivant, storage);
  return { profil: suivant, nouvellementFermees };
}

/** الخطأ المفتوح الأكثر تكرارًا */
export function erreurDominante(profil: ProfilErreurs): EntreeErreur | null {
  let meilleur: EntreeErreur | null = null;
  for (const entree of Object.values(profil.entrees)) {
    if (!entree || entree.fermee || entree.compte <= 0) continue;
    if (!meilleur || entree.compte > meilleur.compte) {
      meilleur = entree;
    }
  }
  return meilleur;
}

/** مجموع الأخطاء المفتوحة حاليًّا */
export function totalErreursOuvertes(profil: ProfilErreurs): number {
  let total = 0;
  for (const entree of Object.values(profil.entrees)) {
    if (entree && !entree.fermee) total += entree.compte;
  }
  return total;
}

/** رصيد الأخطاء المرتّب تنازليًّا للعرض داخل «المستكشف» */
export function capitalErreurs(profil: ProfilErreurs): EntreeErreur[] {
  return Object.values(profil.entrees)
    .filter((e): e is EntreeErreur => Boolean(e && e.compte > 0))
    .sort((a, b) => {
      if (a.fermee !== b.fermee) return a.fermee ? 1 : -1;
      return b.compte - a.compte;
    });
}
