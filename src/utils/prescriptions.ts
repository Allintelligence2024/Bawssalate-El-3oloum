// src/utils/prescriptions.ts
// حلقة التوجيه القابلة للتتبّع (boussole_prescriptions_v1):
// en_attente -> acceptee -> suivie | ignoree | expiree (بعد 48 ساعة).
// إذا فشل السبب نفسه 3 مرّات متتالية، يُحال السبب إلى التقاعد الصامت (motifsRetires)
// ليتوقّف «المستكشف» عن الإلحاح وينتقل عند الاقتضاء إلى الجسر البشري في المحاولة الرابعة.

import type { StorageLike } from './profilErreurs';

export const CLE_PRESCRIPTIONS = 'boussole_prescriptions_v1';
export const CLE_INVITATION_IGNOREE = 'boussole_capitaine_invitation_ignoree';

export const EXPIRATION_PRESCRIPTION_MS = 48 * 60 * 60 * 1000; // 48h
export const SILENCE_APRES_IGNORE_MS = 6 * 60 * 60 * 1000; // 6h
export const MAX_ECHECS_AVANT_RETRAIT = 3;

export type MotifInvitation =
  | 'reprise_2_jours'
  | 'sprint_bac'
  | 'serie_soir'
  | 'erreur_dominante'
  | 'regle_2_min';

export type StatutPrescription = 'en_attente' | 'acceptee' | 'suivie' | 'ignoree' | 'expiree';

export interface Prescription {
  id: string;
  motif: MotifInvitation;
  etapeEscalade: 1 | 2 | 3;
  emiseLe: number; // timestamp ms
  statut: StatutPrescription;
  resolueLe?: number;
}

export interface RegistrePrescriptions {
  version: 1;
  liste: Prescription[];
}

function getStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

function vide(): RegistrePrescriptions {
  return { version: 1, liste: [] };
}

/** تحميل السجلّ مع تحديث التوصيات المنتهية صلاحيتها بعد 48 ساعة تلقائيًّا */
export function chargerPrescriptions(
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): RegistrePrescriptions {
  const s = getStorage(storage);
  if (!s) return vide();
  try {
    const brut = s.getItem(CLE_PRESCRIPTIONS);
    if (!brut) return vide();
    const parsed = JSON.parse(brut) as RegistrePrescriptions;
    if (!parsed || !Array.isArray(parsed.liste)) return vide();

    let modifie = false;
    const liste = parsed.liste.map((p): Prescription => {
      if (
        (p.statut === 'en_attente' || p.statut === 'acceptee') &&
        maintenantMs - p.emiseLe >= EXPIRATION_PRESCRIPTION_MS
      ) {
        modifie = true;
        return { ...p, statut: 'expiree', resolueLe: maintenantMs };
      }
      return p;
    });

    const reg: RegistrePrescriptions = { version: 1, liste: liste.slice(-30) };
    if (modifie) sauverPrescriptions(reg, storage);
    return reg;
  } catch {
    return vide();
  }
}

export function sauverPrescriptions(reg: RegistrePrescriptions, storage?: StorageLike): void {
  const s = getStorage(storage);
  if (!s) return;
  try {
    s.setItem(CLE_PRESCRIPTIONS, JSON.stringify({ version: 1, liste: reg.liste.slice(-30) }));
  } catch {
    // تجاهل بأمان
  }
}

export function emettrePrescription(
  motif: MotifInvitation,
  etapeEscalade: 1 | 2 | 3,
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): Prescription {
  const reg = chargerPrescriptions(maintenantMs, storage);
  // لا ننشئ تكرارًا إذا كانت هناك توصية مفتوحة للسبب نفسه
  const dejaOuverte = reg.liste.find(
    (p) => p.motif === motif && (p.statut === 'en_attente' || p.statut === 'acceptee'),
  );
  if (dejaOuverte) return dejaOuverte;

  const nouvelle: Prescription = {
    id: `rx_${maintenantMs}_${motif}`,
    motif,
    etapeEscalade,
    emiseLe: maintenantMs,
    statut: 'en_attente',
  };
  sauverPrescriptions({ version: 1, liste: [...reg.liste, nouvelle] }, storage);
  return nouvelle;
}

export function marquerAcceptee(
  id: string,
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): void {
  const reg = chargerPrescriptions(maintenantMs, storage);
  const liste = reg.liste.map((p) =>
    p.id === id && p.statut === 'en_attente' ? { ...p, statut: 'acceptee' as const } : p,
  );
  sauverPrescriptions({ version: 1, liste }, storage);
}

/** يُستدعى فقط عند إتمام عمل حقيقي (درس، تمرين، إحماء، مراجعة) */
export function marquerSuivie(
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): boolean {
  const reg = chargerPrescriptions(maintenantMs, storage);
  let trouvee = false;
  const liste = reg.liste.map((p) => {
    if (p.statut === 'acceptee' || p.statut === 'en_attente') {
      trouvee = true;
      return { ...p, statut: 'suivie' as const, resolueLe: maintenantMs };
    }
    return p;
  });
  if (trouvee) sauverPrescriptions({ version: 1, liste }, storage);
  return trouvee;
}

export function marquerIgnoree(
  id: string,
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): void {
  const reg = chargerPrescriptions(maintenantMs, storage);
  const liste = reg.liste.map((p) =>
    p.id === id && (p.statut === 'en_attente' || p.statut === 'acceptee')
      ? { ...p, statut: 'ignoree' as const, resolueLe: maintenantMs }
      : p,
  );
  sauverPrescriptions({ version: 1, liste }, storage);
  const s = getStorage(storage);
  if (s) {
    try {
      s.setItem(CLE_INVITATION_IGNOREE, String(maintenantMs));
    } catch {
      // تجاهل
    }
  }
}

export function estSousSilenceIgnore(
  maintenantMs: number = Date.now(),
  storage?: StorageLike,
): boolean {
  const s = getStorage(storage);
  if (!s) return false;
  try {
    const brut = s.getItem(CLE_INVITATION_IGNOREE);
    if (!brut) return false;
    const ts = Number(brut);
    if (!Number.isFinite(ts)) return false;
    return maintenantMs - ts < SILENCE_APRES_IGNORE_MS;
  } catch {
    return false;
  }
}

/** عدد الإخفاقات المتتالية (ignoree/expiree) منذ آخر توصية suivie لكل سبب */
export function echecsConsecutifsParMotif(
  reg: RegistrePrescriptions,
): Record<MotifInvitation, number> {
  const res: Record<MotifInvitation, number> = {
    reprise_2_jours: 0,
    sprint_bac: 0,
    serie_soir: 0,
    erreur_dominante: 0,
    regle_2_min: 0,
  };
  for (const motif of Object.keys(res) as MotifInvitation[]) {
    const pourMotif = reg.liste.filter((p) => p.motif === motif);
    let echecs = 0;
    for (let i = pourMotif.length - 1; i >= 0; i--) {
      const st = pourMotif[i].statut;
      if (st === 'suivie') break;
      if (st === 'ignoree' || st === 'expiree') echecs += 1;
    }
    res[motif] = echecs;
  }
  return res;
}

/** الأسباب التي فشلت 3 مرّات متتالية تُحال إلى التقاعد الصامت */
export function motifsRetires(reg: RegistrePrescriptions): MotifInvitation[] {
  const echecs = echecsConsecutifsParMotif(reg);
  return (Object.keys(echecs) as MotifInvitation[]).filter(
    (m) => echecs[m] >= MAX_ECHECS_AVANT_RETRAIT,
  );
}

export interface BilanBoucle {
  total: number;
  suivies: number;
  ignorees: number;
  expirees: number;
  motifsRetires: MotifInvitation[];
  aUnMotifRetire: boolean;
}

export function bilanBoucle(reg: RegistrePrescriptions): BilanBoucle {
  const retires = motifsRetires(reg);
  return {
    total: reg.liste.length,
    suivies: reg.liste.filter((p) => p.statut === 'suivie').length,
    ignorees: reg.liste.filter((p) => p.statut === 'ignoree').length,
    expirees: reg.liste.filter((p) => p.statut === 'expiree').length,
    motifsRetires: retires,
    aUnMotifRetire: retires.length > 0,
  };
}
