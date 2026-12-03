// src/utils/etatEleve.ts
// الصورة الموحّدة لحالة التلميذ (7 عائلات إشارات + استنتاج المرحلة التعلّمية)
// تُشتقّ مباشرة من `Etat` الحقيقي للتطبيق دون أي تكرار لقواعد بيانات التقدّم.

import { CHEMIN } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui, differenceJours } from './dates';
import {
  bilanBoucle,
  chargerPrescriptions,
  echecsConsecutifsParMotif,
  type BilanBoucle,
  type MotifInvitation,
} from './prescriptions';
import {
  chargerProfilErreurs,
  erreurDominante,
  totalErreursOuvertes,
  type EntreeErreur,
  type StorageLike,
} from './profilErreurs';
import { chargerRelais, type EtatRelais } from './relaisMoustakchif';

export type PhaseEleve =
  | 'decouverte'
  | 'lancement'
  | 'croisiere'
  | 'consolidation'
  | 'sprint_bac'
  | 'creux';

export interface EtatEleve {
  // 1) الإيقاع والانتظام
  aTravailleAujourdhui: boolean;
  joursSansTravail: number; // 0 = عمل اليوم، 1 = أمس، ≥ 2 = انقطاع، Infinity = لم يبدأ بعد
  serieJours: number;
  heureLocale: number; // 0..23

  // 2) التقدّم في المنهاج
  leconsTerminees: number;
  leconsTotal: number;
  leconsEnCours: number;

  // 3) الذاكرة المتباعدة (SM-2)
  rappelsDus: string[];
  rappelsFragiles: string[];

  // 4) الأخطاء المعلَنة
  erreurDominante: EntreeErreur | null;
  totalErreursOuvertes: number;

  // 5) أفق البكالوريا
  joursAvantBac: number | null;

  // 6) حلقة التوجيه
  boucle: BilanBoucle;
  echecsParMotif: Record<MotifInvitation, number>;

  // 7) الجسر البشري + المرحلة التعلّمية المستنتَجة
  relais: EtatRelais | null;
  phase: PhaseEleve;
}

const TOTAL_LECONS_PROGRAMME = CHEMIN.filter((i) => i.type === 'lecon').length;

function calculerSerieEtAbsence(journal: string[] | undefined, dateJour: string): {
  aTravailleAujourdhui: boolean;
  joursSansTravail: number;
  serieJours: number;
} {
  const joursActifs = Array.from(new Set((journal ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort();

  if (joursActifs.length === 0) {
    return { aTravailleAujourdhui: false, joursSansTravail: Number.POSITIVE_INFINITY, serieJours: 0 };
  }

  const dernier = joursActifs[joursActifs.length - 1];
  const ecart = Math.max(0, differenceJours(dernier, dateJour));
  const aTravailleAujourdhui = joursActifs.includes(dateJour);

  // حساب السلسلة المتصلة رجوعًا من اليوم أو من أمس
  const ensemble = new Set(joursActifs);
  let serie = 0;
  let curseur = new Date(`${dateJour}T12:00:00`);
  if (!aTravailleAujourdhui) {
    curseur.setDate(curseur.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const iso = `${curseur.getFullYear()}-${String(curseur.getMonth() + 1).padStart(2, '0')}-${String(
      curseur.getDate(),
    ).padStart(2, '0')}`;
    if (!ensemble.has(iso)) break;
    serie += 1;
    curseur.setDate(curseur.getDate() - 1);
  }

  return { aTravailleAujourdhui, joursSansTravail: ecart, serieJours: serie };
}

/** استنتاج المرحلة التعلّمية الحقيقية للتلميذ (5 مراحل + حالة الفراغ العابرة `creux`) */
export function deduirePhase(params: {
  leconsTerminees: number;
  leconsTotal: number;
  joursSansTravail: number;
  joursAvantBac: number | null;
}): PhaseEleve {
  const { leconsTerminees, leconsTotal, joursSansTravail, joursAvantBac } = params;
  // الانقطاع الطويل (>= 4 أيام بعد بداية فعلية) يتقدّم بوصفه حالة فراغ تحتاج رفقًا
  if (leconsTerminees > 0 && Number.isFinite(joursSansTravail) && joursSansTravail >= 4) {
    return 'creux';
  }
  if (joursAvantBac !== null && joursAvantBac >= 0 && joursAvantBac <= 30) {
    return 'sprint_bac';
  }
  if (leconsTerminees === 0) return 'decouverte';
  const ratio = leconsTerminees / Math.max(leconsTotal, 1);
  if (leconsTerminees <= 3) return 'lancement';
  if (ratio >= 0.7) return 'consolidation';
  return 'croisiere';
}

export function libellePhaseAr(phase: PhaseEleve): string {
  switch (phase) {
    case 'decouverte':
      return 'بداية الاستكشاف';
    case 'lancement':
      return 'مرحلة الانطلاق';
    case 'croisiere':
      return 'إيقاع منتظم';
    case 'consolidation':
      return 'مرحلة التثبيت والإتقان';
    case 'sprint_bac':
      return 'المرحلة النهائية قبل البكالوريا';
    case 'creux':
      return 'استئناف هادئ بعد توقّف';
  }
}

export function assemblerEtatEleve(
  etat: Etat,
  options?: {
    maintenant?: Date;
    storage?: StorageLike;
  },
): EtatEleve {
  const maintenant = options?.maintenant ?? new Date();
  const maintenantMs = maintenant.getTime();
  const dateJour = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}-${String(
    maintenant.getDate(),
  ).padStart(2, '0')}`;
  const storage = options?.storage;

  const { aTravailleAujourdhui, joursSansTravail, serieJours } = calculerSerieEtAbsence(
    etat.journal,
    dateJour,
  );

  let leconsTerminees = 0;
  let leconsEnCours = 0;
  const rappelsDus: string[] = [];
  const rappelsFragiles: string[] = [];

  for (const [id, prog] of Object.entries(etat.progression ?? {})) {
    if (!prog) continue;
    if (prog.statut === 'terminee') {
      leconsTerminees += 1;
      if (prog.prochaineRevision && prog.prochaineRevision <= dateJour) {
        rappelsDus.push(id);
      }
      if (prog.fragile) {
        rappelsFragiles.push(id);
      }
    } else if (prog.statut === 'en_cours') {
      leconsEnCours += 1;
    }
  }

  const joursAvantBac = etat.dateBac ? differenceJours(dateJour || aujourdhui(), etat.dateBac) : null;

  const profil = chargerProfilErreurs(storage);
  const reg = chargerPrescriptions(maintenantMs, storage);
  const boucle = bilanBoucle(reg);
  const echecsParMotif = echecsConsecutifsParMotif(reg);
  const relais = chargerRelais(storage);

  const phase = deduirePhase({
    leconsTerminees,
    leconsTotal: TOTAL_LECONS_PROGRAMME,
    joursSansTravail,
    joursAvantBac,
  });

  return {
    aTravailleAujourdhui,
    joursSansTravail,
    serieJours,
    heureLocale: maintenant.getHours(),
    leconsTerminees,
    leconsTotal: TOTAL_LECONS_PROGRAMME,
    leconsEnCours,
    rappelsDus,
    rappelsFragiles,
    erreurDominante: erreurDominante(profil),
    totalErreursOuvertes: totalErreursOuvertes(profil),
    joursAvantBac,
    boucle,
    echecsParMotif,
    relais,
    phase,
  };
}
