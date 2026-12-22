// src/utils/prescriptions.ts
// حلقة التوصيات المغلقة والمضادّة للإزعاج لبوصلة التوجيه (`boussole_prescriptions_v1`).
// دورة الحياة الصادقة: en_attente (أُصدرت) → acceptee (نيّة فقط) → suivie (عمل فعلي مُقاس) | ignoree | expiree (48 ساعة).
// قاعدة التصعيد المضادّ للضجيج:
//   • 0 تجاهلات ← خطوة 1 (توصية كاملة)
//   • 1..2 تجاهل ← خطوة 2 (صيغة مخفّفة)
//   • 3 تجاهلات لنفس الدافع ← خطوة 3 (إجراء مصغّر 60 ثانية · بطاقة واحدة)
//   • إخفاق رابع بعد بطاقة الـ 60 ثانية ← تقاعد نهائي للدافع (`motifsRetires`).

import type { StorageLike } from './profilErreurs';

export const CLE_PRESCRIPTIONS = 'boussole_prescriptions_v1';
export const CLE_INVITATION_IGNOREE = 'boussole_invitation_ignoree_v1';
export const EVENT_PRESCRIPTIONS_MAJ = 'boussole:prescriptions-maj';

export const EXPIRATION_PRESCRIPTION_MS = 48 * 3600 * 1000;
export const SILENCE_APRES_IGNORE_MS = 6 * 3600 * 1000;
export const SEUIL_MICRO_ACTION_ECHECS = 3;
export const SEUIL_RETRAIT_DEFINITIF_ECHECS = 4;

export type MotifInvitation =
  | 'reprise_2_jours'
  | 'fuite_erreur'
  | 'station_methodo'
  | 'unite_prioritaire'
  | 'epreuve_bac';

export type StatutPrescription =
  | 'en_attente'
  | 'acceptee'
  | 'suivie'
  | 'ignoree'
  | 'expiree';

export interface Prescription {
  id: string;
  motif: MotifInvitation;
  etapeEscalade: 1 | 2 | 3;
  emiseLe: number;
  statut: StatutPrescription;
  accepteeLe?: number;
  resolueLe?: number;
  cibleCle?: string;
}

export interface RegistrePrescriptions {
  version: 2;
  liste: Prescription[];
}

export interface BilanBoucle {
  total: number;
  suivies: number;
  accepteesEnCours: number;
  ignorees: number;
  expirees: number;
  echecsParMotif: Partial<Record<MotifInvitation, number>>;
  motifsRetires: MotifInvitation[];
  aUnMotifRetire: boolean;
}

const MAX_HISTORIQUE = 80;

const MOTIFS_VALIDES: readonly MotifInvitation[] = [
  'reprise_2_jours',
  'fuite_erreur',
  'station_methodo',
  'unite_prioritaire',
  'epreuve_bac',
];

function storageDefaut(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // وضع التصفّح الخاص
  }
  return null;
}

function emettreMaj(): void {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_PRESCRIPTIONS_MAJ));
    }
  } catch {
    // بيئة اختبار بدون نافذة
  }
}

export function registrePrescriptionsVide(): RegistrePrescriptions {
  return { version: 2, liste: [] };
}

function migrerMotif(brut: string): MotifInvitation | null {
  if ((MOTIFS_VALIDES as readonly string[]).includes(brut)) {
    return brut as MotifInvitation;
  }
  if (brut === 'regle_2_min' || brut === 'deblocage_froid') return 'reprise_2_jours';
  if (brut === 'erreur_repetee' || brut === 'post_controle') return 'fuite_erreur';
  if (brut === 'verification_vocabulaire' || brut === 'rappel_du') return 'station_methodo';
  return null;
}

function normaliserEtExpirer(
  reg: RegistrePrescriptions,
  maintenantMs: number,
): { registre: RegistrePrescriptions; modifie: boolean } {
  let modifie = false;
  const liste = reg.liste.map((p) => {
    if (
      (p.statut === 'en_attente' || p.statut === 'acceptee') &&
      maintenantMs - p.emiseLe >= EXPIRATION_PRESCRIPTION_MS
    ) {
      modifie = true;
      return { ...p, statut: 'expiree' as const, resolueLe: maintenantMs };
    }
    return p;
  });
  return { registre: { version: 2, liste }, modifie };
}

export function chargerPrescriptions(
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
): RegistrePrescriptions {
  const st = storage ?? storageDefaut();
  if (!st) return registrePrescriptionsVide();
  try {
    const brut = st.getItem(CLE_PRESCRIPTIONS);
    if (!brut) return registrePrescriptionsVide();
    const parsed = JSON.parse(brut) as { liste?: Array<Partial<Prescription> & { motif?: string }> };
    if (!parsed || !Array.isArray(parsed.liste)) return registrePrescriptionsVide();
    const listePropre: Prescription[] = [];
    for (const x of parsed.liste) {
      if (!x || typeof x.id !== 'string' || typeof x.motif !== 'string' || typeof x.emiseLe !== 'number') {
        continue;
      }
      const motif = migrerMotif(x.motif);
      if (!motif) continue;
      const etape: 1 | 2 | 3 = x.etapeEscalade === 3 ? 3 : x.etapeEscalade === 2 ? 2 : 1;
      const statut: StatutPrescription =
        x.statut === 'acceptee' ||
        x.statut === 'suivie' ||
        x.statut === 'ignoree' ||
        x.statut === 'expiree'
          ? x.statut
          : 'en_attente';
      listePropre.push({
        id: x.id,
        motif,
        etapeEscalade: etape,
        emiseLe: x.emiseLe,
        statut,
        accepteeLe: typeof x.accepteeLe === 'number' ? x.accepteeLe : undefined,
        resolueLe: typeof x.resolueLe === 'number' ? x.resolueLe : undefined,
        cibleCle: typeof x.cibleCle === 'string' ? x.cibleCle : undefined,
      });
    }
    const { registre, modifie } = normaliserEtExpirer(
      { version: 2, liste: listePropre },
      maintenantMs,
    );
    if (modifie) sauverPrescriptions(registre, st, false);
    return registre;
  } catch {
    return registrePrescriptionsVide();
  }
}

export function sauverPrescriptions(
  reg: RegistrePrescriptions,
  storage?: StorageLike | null,
  notifier = true,
): void {
  const st = storage ?? storageDefaut();
  if (!st) return;
  try {
    const tronque: RegistrePrescriptions = {
      version: 2,
      liste: reg.liste.slice(-MAX_HISTORIQUE),
    };
    st.setItem(CLE_PRESCRIPTIONS, JSON.stringify(tronque));
    if (notifier) emettreMaj();
  } catch {
    // التخزين ممتلئ
  }
}

/**
 * يُصدر توصية جديدة بحالة `en_attente` (أو يُعيد التوصية المفتوحة لنفس الدافع والهدف لتفادي التكرار).
 */
export function emettrePrescription(
  motif: MotifInvitation,
  etapeEscalade: 1 | 2 | 3,
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
  cibleCle?: string,
): Prescription {
  const reg = chargerPrescriptions(maintenantMs, storage);
  const ouverte = [...reg.liste]
    .reverse()
    .find(
      (p) =>
        p.motif === motif &&
        (p.statut === 'en_attente' || p.statut === 'acceptee') &&
        (cibleCle === undefined || p.cibleCle === cibleCle),
    );
  if (ouverte) return ouverte;

  const nouvelle: Prescription = {
    id: `rx_${maintenantMs}_${Math.random().toString(36).slice(2, 7)}`,
    motif,
    etapeEscalade,
    emiseLe: maintenantMs,
    statut: 'en_attente',
    cibleCle,
  };
  sauverPrescriptions({ version: 2, liste: [...reg.liste, nouvelle] }, storage);
  return nouvelle;
}

/**
 * يسجّل قبول التلميذ (نيّة فقط — لا يحسب عملًا فعليًّا ولا يومًا في السلسلة أبدًا).
 */
export function marquerAcceptee(
  id: string,
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
): boolean {
  const reg = chargerPrescriptions(maintenantMs, storage);
  let change = false;
  const liste = reg.liste.map((p) => {
    if (p.id === id && p.statut === 'en_attente') {
      change = true;
      return { ...p, statut: 'acceptee' as const, accepteeLe: maintenantMs };
    }
    return p;
  });
  if (change) sauverPrescriptions({ version: 2, liste }, storage);
  return change;
}

/**
 * يُغلق التوصية المفتوحة كـ «متّبعة بصدق» فقط عند ثبوت عمل فعلي مُقاس
 * (إتمام محطّة منهجية، تقييم تمرين باك، أو إنهاء درس بنشاط حقيقي).
 */
export function marquerSuivie(
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
): boolean {
  const reg = chargerPrescriptions(maintenantMs, storage);
  const idx = [...reg.liste]
    .map((p, i) => ({ p, i }))
    .reverse()
    .find(({ p }) => p.statut === 'acceptee' || p.statut === 'en_attente')?.i;
  if (idx === undefined) return false;
  const liste = reg.liste.map((p, i) =>
    i === idx ? { ...p, statut: 'suivie' as const, resolueLe: maintenantMs } : p,
  );
  sauverPrescriptions({ version: 2, liste }, storage);
  return true;
}

/**
 * يسجّل الضغط على «لاحقًا» أو الإغلاق اليدوي:
 * يفعّل الصمت لمدة 6 ساعات ويُحسب ضمن تصعيد الـ 3 محاولات.
 */
export function marquerIgnoree(
  id: string | null,
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
): void {
  const st = storage ?? storageDefaut();
  if (st) {
    try {
      st.setItem(CLE_INVITATION_IGNOREE, String(maintenantMs));
    } catch {
      // تجاهل
    }
  }
  const reg = chargerPrescriptions(maintenantMs, st);
  let cibleIdx = id ? reg.liste.findIndex((p) => p.id === id) : -1;
  if (cibleIdx === -1) {
    for (let i = reg.liste.length - 1; i >= 0; i--) {
      if (reg.liste[i].statut === 'en_attente' || reg.liste[i].statut === 'acceptee') {
        cibleIdx = i;
        break;
      }
    }
  }
  if (cibleIdx !== -1) {
    const liste = reg.liste.map((p, i) =>
      i === cibleIdx ? { ...p, statut: 'ignoree' as const, resolueLe: maintenantMs } : p,
    );
    sauverPrescriptions({ version: 2, liste }, st);
  } else {
    emettreMaj();
  }
}

/** هل نحن داخل نافذة الصمت الإجباري (6 ساعات) بعد إغلاق يدوي؟ */
export function estSousSilenceIgnore(
  maintenantMs = Date.now(),
  storage?: StorageLike | null,
): boolean {
  const st = storage ?? storageDefaut();
  if (!st) return false;
  try {
    const brut = st.getItem(CLE_INVITATION_IGNOREE);
    if (!brut) return false;
    const ts = Number(brut);
    if (!Number.isFinite(ts) || ts <= 0) return false;
    return maintenantMs - ts < SILENCE_APRES_IGNORE_MS;
  } catch {
    return false;
  }
}

/**
 * يحسب عدد الإخفاقات المتتالية (ignoree / expiree) لكل دافع منذ آخر توصية «suivie».
 */
export function echecsConsecutifsParMotif(
  reg: RegistrePrescriptions,
): Partial<Record<MotifInvitation, number>> {
  const compteurs: Partial<Record<MotifInvitation, number>> = {};
  for (const p of reg.liste) {
    if (p.statut === 'suivie') {
      compteurs[p.motif] = 0;
    } else if (p.statut === 'ignoree' || p.statut === 'expiree') {
      compteurs[p.motif] = (compteurs[p.motif] ?? 0) + 1;
    }
  }
  return compteurs;
}

/**
 * الدوافع المتقاعدة نهائيًّا: بعد 3 تجاهلات (بطاقة 60 ثانية) ثم إخفاق رابع جديد.
 */
export function motifsRetires(reg: RegistrePrescriptions): MotifInvitation[] {
  const echecs = echecsConsecutifsParMotif(reg);
  return (Object.entries(echecs) as [MotifInvitation, number][])
    .filter(([, n]) => n >= SEUIL_RETRAIT_DEFINITIF_ECHECS)
    .map(([m]) => m);
}

/**
 * يحسب خطوة التصعيد (1 | 2 | 3) وهل الدافع متقاعد نهائيًّا.
 * - 0 إخفاقات ← خطوة 1
 * - 1..2 إخفاق ← خطوة 2
 * - 3 إخفاقات ← خطوة 3 (إجراء مصغّر 60 ثانية · بطاقة واحدة)
 * - ≥ 4 إخفاقات ← متقاعد نهائيًّا (`retire: true`)
 */
export function etatEscaladeMotif(
  reg: RegistrePrescriptions,
  motif: MotifInvitation,
): {
  echecs: number;
  etapeEscalade: 1 | 2 | 3;
  microAction60s: boolean;
  retire: boolean;
} {
  const echecs = echecsConsecutifsParMotif(reg)[motif] ?? 0;
  if (echecs >= SEUIL_RETRAIT_DEFINITIF_ECHECS) {
    return { echecs, etapeEscalade: 3, microAction60s: true, retire: true };
  }
  if (echecs >= SEUIL_MICRO_ACTION_ECHECS) {
    return { echecs, etapeEscalade: 3, microAction60s: true, retire: false };
  }
  if (echecs >= 1) {
    return { echecs, etapeEscalade: 2, microAction60s: false, retire: false };
  }
  return { echecs: 0, etapeEscalade: 1, microAction60s: false, retire: false };
}

export function bilanBoucle(reg: RegistrePrescriptions): BilanBoucle {
  let suivies = 0;
  let accepteesEnCours = 0;
  let ignorees = 0;
  let expirees = 0;
  for (const p of reg.liste) {
    if (p.statut === 'suivie') suivies++;
    else if (p.statut === 'acceptee') accepteesEnCours++;
    else if (p.statut === 'ignoree') ignorees++;
    else if (p.statut === 'expiree') expirees++;
  }
  const echecsParMotif = echecsConsecutifsParMotif(reg);
  const retires = motifsRetires(reg);
  return {
    total: reg.liste.length,
    suivies,
    accepteesEnCours,
    ignorees,
    expirees,
    echecsParMotif,
    motifsRetires: retires,
    aUnMotifRetire: retires.length > 0,
  };
}

export function effacerPrescriptions(storage?: StorageLike | null): void {
  const st = storage ?? storageDefaut();
  if (!st) return;
  try {
    st.removeItem(CLE_PRESCRIPTIONS);
    st.removeItem(CLE_INVITATION_IGNOREE);
    emettreMaj();
  } catch {
    // تجاهل
  }
}
