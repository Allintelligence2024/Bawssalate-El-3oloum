// src/utils/relaisMoustakchif.ts
// الجسر البشري — المحاولة الرابعة (boussole_relais_v1):
// عندما تتعذّر المحاولات التلقائية الثلاث (تقاعد سبب)، يكتفي «المستكشف» ببطاقة هادئة
// تسأل التلميذ إن كان يستطيع التحدّث إلى إنسان قريب (أستاذ، زميل، أو أحد الوالدين).
// خصوصية صارمة: يُحفظ محليًّا فقط على الجهاز، لا يُرسل إلى أي خادم، لا يُصدَّر، بلا أي تنقيط،
// ويمكن محوه نهائيًّا بنقرة واحدة في أي لحظة.

import type { StorageLike } from './profilErreurs';

export const CLE_RELAIS_LOCAL = 'boussole_relais_v1';
export const DELAI_SUIVI_RELAIS_MS = 8 * 60 * 60 * 1000; // 8 ساعات على الأقل (اليوم التالي)
export const DELAI_REPROPOSITION_RELAIS_MS = 14 * 24 * 60 * 60 * 1000; // لا يُكرّر قبل 14 يومًا

export const NOTICE_CONFIDENTIALITE_RELAIS_AR =
  'يُحفظ هذا الاسم على جهازك فقط، ولا يُرسل إلى أي جهة خارجية ولا يدخل في أي تقييم، ويمكنك محوه نهائيًّا في أي وقت.';

export type StatutRelais = 'propose' | 'nom_enregistre' | 'suivi_repondu' | 'refuse';

export interface EtatRelais {
  version: 1;
  statut: StatutRelais;
  prenomProche?: string;
  enregistreLe: number; // timestamp ms
  aParle?: boolean;
  suiviFaitLe?: number;
}

function getStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

export function chargerRelais(storage?: StorageLike): EtatRelais | null {
  const s = getStorage(storage);
  if (!s) return null;
  try {
    const brut = s.getItem(CLE_RELAIS_LOCAL);
    if (!brut) return null;
    const parsed = JSON.parse(brut) as EtatRelais;
    if (!parsed || parsed.version !== 1 || !parsed.statut) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function sauverRelais(etat: EtatRelais, storage?: StorageLike): void {
  const s = getStorage(storage);
  if (!s) return;
  try {
    s.setItem(CLE_RELAIS_LOCAL, JSON.stringify(etat));
  } catch {
    // تجاهل بأمان
  }
}

export function enregistrerNomRelais(
  prenom: string,
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): EtatRelais {
  const nettoye = prenom.trim().slice(0, 40);
  const etat: EtatRelais = {
    version: 1,
    statut: 'nom_enregistre',
    prenomProche: nettoye,
    enregistreLe: maintenantMs,
  };
  sauverRelais(etat, storage);
  return etat;
}

export function refuserRelais(
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): EtatRelais {
  const etat: EtatRelais = {
    version: 1,
    statut: 'refuse',
    enregistreLe: maintenantMs,
  };
  sauverRelais(etat, storage);
  return etat;
}

export function repondreSuiviRelais(
  aParle: boolean,
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): EtatRelais | null {
  const courant = chargerRelais(storage);
  if (!courant) return null;
  const suivant: EtatRelais = {
    ...courant,
    statut: 'suivi_repondu',
    aParle,
    suiviFaitLe: maintenantMs,
  };
  sauverRelais(suivant, storage);
  return suivant;
}

export function effacerRelaisDefinitivement(storage?: StorageLike): void {
  const s = getStorage(storage);
  if (!s) return;
  try {
    s.removeItem(CLE_RELAIS_LOCAL);
  } catch {
    // تجاهل بأمان
  }
}

/** هل حان وقت سؤال المتابعة الهادئ في اليوم التالي (مرّت ≥ 8 ساعات على حفظ الاسم)؟ */
export function doitDemanderSuiviRelais(
  relais: EtatRelais | null,
  maintenantMs: number = Date.now(),
): boolean {
  if (!relais) return false;
  if (relais.statut !== 'nom_enregistre' || !relais.prenomProche) return false;
  return maintenantMs - relais.enregistreLe >= DELAI_SUIVI_RELAIS_MS;
}

/** هل يحق اقتراح بطاقة الجسر البشري الآن؟ (فقط إذا تقاعد سبب ولم يُرفض/يُجب مؤخرًا) */
export function peutProposerNouveauRelais(
  relais: EtatRelais | null,
  aUnMotifRetire: boolean,
  maintenantMs: number = Date.now(),
): boolean {
  if (!aUnMotifRetire) return false;
  if (!relais) return true;
  if (relais.statut === 'nom_enregistre') return false;
  return maintenantMs - relais.enregistreLe >= DELAI_REPROPOSITION_RELAIS_MS;
}
