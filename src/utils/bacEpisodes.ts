// تخزين محلّي خفيف (يعمل دون إنترنت) لحلقات مواضيع البكالوريا (ت1 /5 · ت2 /7 · ت3 /8)
// ومؤشّرات التصحيح الرسمي 0.25 ن — مزامنة فورية بين ورقة الباك و«الباك والمنهجية» و«مستواي».

import { cleEpisodeBac, type ScoreEpisodeBac } from '../data/bac';

export const CLE_SCORES_BAC_EPISODES = 'boussole_bac_episodes_scores_v1';
const CLE_SCORES = CLE_SCORES_BAC_EPISODES;
const CLE_COCHES = 'boussole_bac_episodes_coches_v1';

export const EVENT_BAC_EPISODES_MAJ = 'boussole:bac-episodes-maj';

function lireJson<T>(
  cle: string,
  defaut: T,
  storage?: Pick<Storage, 'getItem'> | null,
): T {
  try {
    const st = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!st) return defaut;
    const brut = st.getItem(cle);
    if (!brut) return defaut;
    const parsed = JSON.parse(brut) as T;
    return parsed && typeof parsed === 'object' ? parsed : defaut;
  } catch {
    return defaut;
  }
}

function ecrireJson(cle: string, valeur: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(cle, JSON.stringify(valeur));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_BAC_EPISODES_MAJ));
    }
  } catch {
    // تجاهل في حال امتلاء التخزين
  }
}

export function chargerScoresEpisodesBac(
  storage?: Pick<Storage, 'getItem'> | null,
): Record<string, ScoreEpisodeBac> {
  return lireJson<Record<string, ScoreEpisodeBac>>(CLE_SCORES, {}, storage);
}

export function chargerCochesRubricBac(): Record<string, boolean> {
  return lireJson<Record<string, boolean>>(CLE_COCHES, {});
}

export function enregistrerCochesEtScoreEpisode(params: {
  sujetId: string;
  exercice: 1 | 2 | 3;
  note: number;
  bareme: number;
  coches: number;
  totalIndicateurs: number;
  toutesCoches: Record<string, boolean>;
}): Record<string, ScoreEpisodeBac> {
  ecrireJson(CLE_COCHES, params.toutesCoches);
  const scores = chargerScoresEpisodesBac();
  const cle = cleEpisodeBac(params.sujetId, params.exercice);
  if (params.coches <= 0) {
    delete scores[cle];
  } else {
    scores[cle] = {
      sujetId: params.sujetId,
      exercice: params.exercice,
      note: params.note,
      bareme: params.bareme,
      coches: params.coches,
      totalIndicateurs: params.totalIndicateurs,
      majLe: new Date().toISOString().slice(0, 10),
    };
  }
  ecrireJson(CLE_SCORES, scores);
  return scores;
}

export function enregistrerScoreAutoEpisode(params: {
  sujetId: string;
  exercice: 1 | 2 | 3;
  note: number;
  bareme: number;
  plein: number;
  totalIndicateurs: number;
}): Record<string, ScoreEpisodeBac> {
  const scores = chargerScoresEpisodesBac();
  const cle = cleEpisodeBac(params.sujetId, params.exercice);
  scores[cle] = {
    sujetId: params.sujetId,
    exercice: params.exercice,
    note: params.note,
    bareme: params.bareme,
    coches: params.plein,
    totalIndicateurs: params.totalIndicateurs,
    majLe: new Date().toISOString().slice(0, 10),
  };
  ecrireJson(CLE_SCORES, scores);
  return scores;
}

