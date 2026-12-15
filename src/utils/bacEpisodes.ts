// تخزين محلّي خفيف (يعمل دون إنترنت) لحلقات مواضيع البكالوريا (ت1 /5 · ت2 /7 · ت3 /8)
// ومؤشّرات التصحيح الرسمي 0.25 ن — مزامنة فورية بين ورقة الباك و«الباك والمنهجية» و«مستواي».

import { cleEpisodeBac, type ScoreEpisodeBac } from '../data/bac';

export const CLE_SCORES_BAC_EPISODES = 'boussole_bac_episodes_scores_v1';
export const CLE_COCHES_BAC_EPISODES = 'boussole_bac_episodes_coches_v1';
const CLE_SCORES = CLE_SCORES_BAC_EPISODES;
const CLE_COCHES = CLE_COCHES_BAC_EPISODES;

export const EVENT_BAC_EPISODES_MAJ = 'boussole:bac-episodes-maj';

export interface IndexEpisodeBac {
  sujetId: string;
  annee: number;
  numero: 1 | 2;
  exoNum: 1 | 2 | 3;
  unites: readonly string[];
  label: string;
}

/** فهرس خفيف (~1 ك.ب) يربط المواضيع الـ 8 الرسمية بوحداتها دون استيراد نصوص المواضيع في حزمة القالب. */
export const INDEX_EPISODES_BAC: readonly IndexEpisodeBac[] = [
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 1, unites: ['u2', 'u1'], label: 'باك 2026 · م1 · التمرين 1' },
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 2, unites: ['u3', 'u2'], label: 'باك 2026 · م1 · التمرين 2' },
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 3, unites: ['u6'], label: 'باك 2026 · م1 · التمرين 3' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 1, unites: ['u6'], label: 'باك 2026 · م2 · التمرين 1' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 2, unites: ['u5', 'u2'], label: 'باك 2026 · م2 · التمرين 2' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2026 · م2 · التمرين 3' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 1, unites: ['u1'], label: 'باك 2025 · م1 · التمرين 1' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 2, unites: ['u6'], label: 'باك 2025 · م1 · التمرين 2' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 3, unites: ['u5'], label: 'باك 2025 · م1 · التمرين 3' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 1, unites: ['u7'], label: 'باك 2025 · م2 · التمرين 1' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 2, unites: ['u3', 'u2'], label: 'باك 2025 · م2 · التمرين 2' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2025 · م2 · التمرين 3' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 1, unites: ['u4', 'u1'], label: 'باك 2024 · م1 · التمرين 1' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 2, unites: ['u5'], label: 'باك 2024 · م1 · التمرين 2' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 3, unites: ['u2', 'u1'], label: 'باك 2024 · م1 · التمرين 3' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 1, unites: ['u1'], label: 'باك 2024 · م2 · التمرين 1' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 2, unites: ['u6', 'u3'], label: 'باك 2024 · م2 · التمرين 2' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2024 · م2 · التمرين 3' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 1, unites: ['u5'], label: 'باك 2023 · م1 · التمرين 1' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 2, unites: ['u1', 'u3'], label: 'باك 2023 · م1 · التمرين 2' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 3, unites: ['u3', 'u2'], label: 'باك 2023 · م1 · التمرين 3' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 1, unites: ['u4'], label: 'باك 2023 · م2 · التمرين 1' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 2, unites: ['u6'], label: 'باك 2023 · م2 · التمرين 2' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 3, unites: ['u2', 'u3'], label: 'باك 2023 · م2 · التمرين 3' },
];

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

