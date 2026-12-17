import type { ProgressionLecon } from '../types';
import { ajouterJours, aujourdhui, differenceJours } from './dates';

export type Qualite = 0 | 1 | 2 | 3 | 4 | 5;

export const PLAFOND_INTENSIF_JOURS = 3;
export const FACILITE_MAX = 2.8;
export const PLAFOND_INTERVALLE_MAX_JOURS = 180;
export const SRS_FLASHCARD_MAX_INTERVAL_JOURS = 45;
export const SRS_FLASHCARD_EF_INIT = 2.5;
export const SRS_FLASHCARD_EF_MIN = 1.3;

export interface Srs {
  repetitions: number;
  intervalle: number;
  facilite: number;
  prochaineRevision?: string;
  fragile?: boolean;
}

export function mettreAJourSrs<T extends Srs>(p: T, qualite: Qualite, plafondIntervalle?: number): T {
  let { repetitions, intervalle, facilite } = p;
  if (qualite < 3) {
    repetitions = 0;
    intervalle = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalle = 1;
    else if (repetitions === 2) intervalle = 3;
    else intervalle = Math.max(1, Math.round(intervalle * facilite));
    facilite = Math.min(
      FACILITE_MAX,
      Math.max(1.3, facilite + (0.1 - (5 - qualite) * (0.08 + (5 - qualite) * 0.02))),
    );
  }
  const plafondEffectif = plafondIntervalle !== undefined
    ? Math.min(plafondIntervalle, PLAFOND_INTERVALLE_MAX_JOURS)
    : PLAFOND_INTERVALLE_MAX_JOURS;
  intervalle = Math.min(intervalle, plafondEffectif);
  return {
    ...p,
    repetitions,
    intervalle,
    facilite,
    fragile: qualite < 3,
    prochaineRevision: ajouterJours(aujourdhui(), intervalle),
  };
}

/** SM-2 durci pour flashcards (v1.1): EF initial 2.5, plancher 1.3, 1->6->round(prev*EF), echec => intervalle 1, plafond 45j. */
export function mettreAJourSrsFlashcard<T extends Srs>(p: T, qualite: Qualite, jour = aujourdhui()): T {
  let repetitions = Number.isFinite(p.repetitions) ? p.repetitions : 0;
  let intervalle = Number.isFinite(p.intervalle) ? p.intervalle : 0;
  let facilite = Number.isFinite(p.facilite) ? p.facilite : SRS_FLASHCARD_EF_INIT;
  facilite = Math.max(SRS_FLASHCARD_EF_MIN, facilite);
  if (qualite < 3) {
    repetitions = 0;
    intervalle = 1; // jamais 0
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalle = 1;
    else if (repetitions === 2) intervalle = 6;
    else intervalle = Math.max(1, Math.round(intervalle * facilite));
    facilite = Math.min(
      FACILITE_MAX,
      Math.max(SRS_FLASHCARD_EF_MIN, facilite + (0.1 - (5 - qualite) * (0.08 + (5 - qualite) * 0.02))),
    );
  }
  intervalle = Math.max(1, Math.min(intervalle, SRS_FLASHCARD_MAX_INTERVAL_JOURS));
  return {
    ...p,
    repetitions,
    intervalle,
    facilite,
    fragile: qualite < 3,
    prochaineRevision: ajouterJours(jour, intervalle),
  };
}

export const SORTIE_INTENSIF_REUSSITES = 2;

export function mettreAJourSrsIntensif(p: ProgressionLecon, qualite: Qualite): ProgressionLecon {
  const base = mettreAJourSrs(p, qualite, PLAFOND_INTENSIF_JOURS);
  if (qualite < 3) return { ...base, reussitesIntensif: 0, acquisIntensifLe: undefined };
  const reussites = (p.reussitesIntensif ?? 0) + 1;
  if (reussites >= SORTIE_INTENSIF_REUSSITES) {
    return { ...base, reussitesIntensif: reussites, prochaineRevision: undefined, fragile: false, acquisIntensifLe: aujourdhui() };
  }
  return { ...base, reussitesIntensif: reussites };
}

export function premiereRevision(p: ProgressionLecon, fragile: boolean): ProgressionLecon {
  return {
    ...p,
    repetitions: 0,
    intervalle: fragile ? 1 : 3,
    fragile,
    prochaineRevision: ajouterJours(aujourdhui(), fragile ? 1 : 3),
  };
}

export function aReviserAujourdhui(p?: { prochaineRevision?: string } | Srs): boolean {
  if (!p || !p.prochaineRevision) return false;
  return differenceJours(aujourdhui(), p.prochaineRevision) <= 0;
}

export const GRILLE_EBBINGHAUS = [1, 3, 7, 14, 28];
