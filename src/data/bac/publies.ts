// سجلّ مواضيع البكالوريا المنشورة (2023–2026) وحساب الحلقات (/5، /7، /8 ← /20).
import { SUJETS_2023 } from '../sujets/s2023';
import { SUJETS_2024_2026 } from '../sujets/s2024_2026';
import type { SujetOfficiel } from '../sujetsOfficiels';
import type { BilanEpisodesSujet, ScoreEpisodeBac } from './types';

export const SUJETS_PUBLIES: readonly SujetOfficiel[] = [
  ...SUJETS_2024_2026,
  ...SUJETS_2023,
].sort((a, b) => b.annee - a.annee || a.numero - b.numero);

export const NOMBRE_SUJETS_PUBLIES = SUJETS_PUBLIES.length;

export const ANNEES_PUBLIEES: readonly number[] = [
  ...new Set(SUJETS_PUBLIES.map((s) => s.annee)),
].sort((a, b) => b - a);

export function arrondirQuartPoint(n: number): number {
  return Math.round(n * 4) / 4;
}

export function cleEpisodeBac(sujetId: string, exercice: 1 | 2 | 3): string {
  return `${sujetId}:e${exercice}`;
}

export function calculerNoteEpisode(
  coches: number,
  totalIndicateurs: number,
  bareme: number,
): number {
  if (totalIndicateurs <= 0 || coches <= 0) return 0;
  const ratio = Math.min(1, coches / totalIndicateurs);
  return Math.min(bareme, arrondirQuartPoint(ratio * bareme));
}

export function calculerBilanEpisodesSujet(
  sujet: SujetOfficiel,
  scores: Record<string, ScoreEpisodeBac>,
): BilanEpisodesSujet {
  const ex1 = scores[cleEpisodeBac(sujet.id, 1)] ?? null;
  const ex2 = scores[cleEpisodeBac(sujet.id, 2)] ?? null;
  const ex3 = scores[cleEpisodeBac(sujet.id, 3)] ?? null;
  const faits = [ex1, ex2, ex3].filter((x): x is ScoreEpisodeBac => x !== null);
  const totalBareme = sujet.exercices.reduce((acc, ex) => acc + ex.bareme, 0);
  const totalNote = arrondirQuartPoint(faits.reduce((acc, x) => acc + x.note, 0));

  return {
    sujetId: sujet.id,
    ex1,
    ex2,
    ex3,
    episodesFaits: faits.length,
    totalNote,
    totalBareme,
  };
}

export interface ResumeEpisodesGlobal {
  episodesFaits: number;
  sujetsEntames: number;
  sujetsComplets: number;
  meilleureNote20: number | null;
}

export function calculerResumeEpisodesGlobal(
  scores: Record<string, ScoreEpisodeBac>,
  listeSujets: readonly SujetOfficiel[] = SUJETS_PUBLIES,
): ResumeEpisodesGlobal {
  let episodesFaits = 0;
  let sujetsEntames = 0;
  let sujetsComplets = 0;
  let meilleureNote20: number | null = null;

  for (const sujet of listeSujets) {
    const bilan = calculerBilanEpisodesSujet(sujet, scores);
    if (bilan.episodesFaits > 0) {
      episodesFaits += bilan.episodesFaits;
      sujetsEntames += 1;
      if (bilan.episodesFaits === 3) {
        sujetsComplets += 1;
        meilleureNote20 =
          meilleureNote20 === null ? bilan.totalNote : Math.max(meilleureNote20, bilan.totalNote);
      }
    }
  }

  return {
    episodesFaits,
    sujetsEntames,
    sujetsComplets,
    meilleureNote20,
  };
}
