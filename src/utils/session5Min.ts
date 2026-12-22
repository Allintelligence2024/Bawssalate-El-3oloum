import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../data/methodologie/chainesMecanismes';
import { BANQUE_UNITES, type BanqueDefi } from '../data/methodologie/banqueUnitesMethodo';
import { ITEMS as DRILLS_D1 } from '../data/drills/domaine1';
import { ITEMS as DRILLS_D2 } from '../data/drills/domaine2';
import { ITEMS as DRILLS_D3 } from '../data/drills/domaine3';
import type { ItemDrill } from '../data/drills/types';
import { UNITE_PAR_ID, UNITES } from '../data/programme';
import type { Etat } from '../types';
import { getDueMistakes, type ErrorSrsItem } from './errorSrs';
import { toutesLesCartesBanque, type CarteBanque } from './flashcardsBank';
import { getEffectiveLearnedUnits, sortUnitIds, UNIT_ORDER } from './learnedUnits';
import { chargerRotation, pickRotatedChallenges } from './methodoRotation';

export type SessionEnergy = 5 | 12 | 20;

export const ENERGY_OPTIONS: ReadonlyArray<{
  id: SessionEnergy;
  emoji: string;
  label: string;
  dureeLabel: string;
  previewAr: string;
}> = [
  {
    id: 5,
    emoji: '😴',
    label: 'تعبان',
    dureeLabel: '5 د',
    previewAr: '5 بطاقات سريعة + آلية واحدة · بلا ضغط',
  },
  {
    id: 12,
    emoji: '⚡',
    label: 'عادي',
    dureeLabel: '12 د',
    previewAr: 'إصلاح خطأ قديم + تحدّي منهجية + 5 أسئلة سريعة',
  },
  {
    id: 20,
    emoji: '🔥',
    label: 'جاهز',
    dureeLabel: '20 د',
    previewAr: 'تحدّيان منهجية + 8 بطاقات فخاخ + 5 أسئلة سريعة',
  },
];

export type Session5Block =
  | { kind: 'recall'; mistake: ErrorSrsItem }
  | { kind: 'chaine'; chain: ChaineMecanismeDefi };

export interface Session5Plan {
  blocks: Session5Block[];
  subtitleAr: string;
  totalMinutesApprox: number;
}

export type SessionEnergyBlock =
  | { kind: 'recall'; mistake: ErrorSrsItem }
  | { kind: 'chaine'; chain: ChaineMecanismeDefi }
  | { kind: 'flashcards'; cards: CarteBanque[]; focusPiege: boolean }
  | { kind: 'station'; defi: BanqueDefi }
  | { kind: 'drills'; questions: ItemDrill[] };

export interface SessionEnergyPlan {
  energy: SessionEnergy;
  blocks: SessionEnergyBlock[];
  previewAr: string;
  learnedUnitIds: string[];
  recentUnitIds: string[];
  olderUnitIds: string[];
  split70_30Applied: boolean;
  totalMinutesApprox: number;
}

const ALL_DRILLS: readonly ItemDrill[] = [...DRILLS_D1, ...DRILLS_D2, ...DRILLS_D3];

function unitNumber(unitId: string): number {
  const idx = UNIT_ORDER.indexOf(unitId);
  return idx >= 0 ? idx + 1 : 0;
}

function splitRecentAndOlder(learnedUnitIds: readonly string[]): {
  recent: string[];
  older: string[];
  splitApplied: boolean;
} {
  const sorted = sortUnitIds(learnedUnitIds);
  if (sorted.length < 3) {
    return { recent: sorted, older: [], splitApplied: false };
  }
  // Ex: u1..u5 => recent: u4, u5 (2 dernières) · older: u1, u2, u3
  // Ex: u1..u3 => recent: u3 · older: u1, u2
  const recentCount = sorted.length >= 4 ? 2 : 1;
  const recent = sorted.slice(-recentCount);
  const older = sorted.slice(0, sorted.length - recentCount);
  return { recent, older, splitApplied: older.length > 0 && recent.length > 0 };
}

/**
 * Sélectionne `count` éléments en respectant la règle 70 / 30 (recent / older)
 * strictement à l'intérieur de `learnedUnitIds`.
 */
export function select70_30<T>(
  pool: readonly T[],
  getUnitId: (item: T) => string,
  learnedUnitIds: readonly string[],
  count: number,
): T[] {
  const learnedSet = new Set(learnedUnitIds);
  const inScope = pool.filter((item) => learnedSet.has(getUnitId(item)));
  if (inScope.length === 0 || count <= 0) return [];

  const { recent, older, splitApplied } = splitRecentAndOlder(learnedUnitIds);
  if (!splitApplied) return inScope.slice(0, count);

  const recentSet = new Set(recent);
  const olderSet = new Set(older);
  const recentPool = inScope.filter((item) => recentSet.has(getUnitId(item)));
  const olderPool = inScope.filter((item) => olderSet.has(getUnitId(item)));

  const targetRecent = Math.max(1, Math.round(count * 0.7));
  const targetOlder = Math.max(0, count - targetRecent);

  const pickedRecent = recentPool.slice(0, targetRecent);
  const pickedOlder = olderPool.slice(0, targetOlder);
  const picked = [...pickedRecent, ...pickedOlder];

  if (picked.length < count) {
    const used = new Set(picked);
    for (const item of [...recentPool, ...olderPool]) {
      if (picked.length >= count) break;
      if (!used.has(item)) {
        picked.push(item);
        used.add(item);
      }
    }
  }

  return picked.slice(0, count);
}

function pickFlashcardsForPlan(
  learnedUnitIds: readonly string[],
  count: number,
  focusPiege: boolean,
): CarteBanque[] {
  const all = toutesLesCartesBanque();
  const learnedSet = new Set(learnedUnitIds);
  const inScope = all.filter((c) => learnedSet.has(c.uniteId));

  const pieges = inScope.filter((c) => c.type === 'piege');
  const others = inScope.filter((c) => c.type !== 'piege');

  if (focusPiege) {
    const primary = select70_30(pieges, (c) => c.uniteId, learnedUnitIds, count);
    if (primary.length >= count) return primary;
    const usedIds = new Set(primary.map((c) => c.id));
    const fill = select70_30(
      others.filter((c) => !usedIds.has(c.id)),
      (c) => c.uniteId,
      learnedUnitIds,
      count - primary.length,
    );
    return [...primary, ...fill].slice(0, count);
  }

  // Mélange équilibré: priorité aux cartes pièges + preuves/rappels dans les unités apprises
  const combined = [...pieges.slice(0, Math.ceil(count / 2)), ...others];
  const unique = new Map<string, CarteBanque>();
  for (const c of combined) {
    if (!unique.has(c.id)) unique.set(c.id, c);
  }
  return select70_30(Array.from(unique.values()), (c) => c.uniteId, learnedUnitIds, count);
}

function pickDrillsForPlan(learnedUnitIds: readonly string[], count: number): ItemDrill[] {
  const learnedNums = new Set(learnedUnitIds.map(unitNumber).filter((n) => n > 0));
  const inScope = ALL_DRILLS.filter((d) => learnedNums.has(d.u));
  if (inScope.length === 0) return [];
  return select70_30(inScope, (d) => `u${d.u}`, learnedUnitIds, count);
}

function pickStationDefiForLearned(learnedUnitIds: readonly string[]): BanqueDefi | null {
  const learnedSet = new Set(learnedUnitIds);
  const pool = BANQUE_UNITES.flatMap((u) => u.defis).filter((d) => learnedSet.has(d.unitId));
  if (pool.length === 0) return null;

  const { recent, splitApplied } = splitRecentAndOlder(learnedUnitIds);
  const preferredPool = splitApplied ? pool.filter((d) => recent.includes(d.unitId)) : pool;
  const activePool = preferredPool.length > 0 ? preferredPool : pool;

  const picked = pickRotatedChallenges({
    pool: activePool,
    learnedUnitIds,
    count: 1,
    history: chargerRotation()['session_station'] ?? null,
  });
  const id = picked[0]?.id;
  return activePool.find((d) => d.id === id) ?? activePool[0] ?? null;
}

function pickChainStrictlyInLearned(
  learnedUnitIds: readonly string[],
  avoidIds: string[] = [],
  preferOlder = false,
): ChaineMecanismeDefi | null {
  const learnedSet = new Set(learnedUnitIds);
  const pool = CHAINES_MECANISMES.filter(
    (c) => learnedSet.has(c.unitId) && !avoidIds.includes(c.id),
  );
  if (pool.length === 0) return null;

  const { recent, older, splitApplied } = splitRecentAndOlder(learnedUnitIds);
  let targetPool = pool;
  if (splitApplied) {
    const sub = pool.filter((c) => (preferOlder ? older : recent).includes(c.unitId));
    if (sub.length > 0) targetPool = sub;
  }

  const picked = pickRotatedChallenges({
    pool: targetPool,
    learnedUnitIds,
    count: 1,
    history: chargerRotation()['chaines'] ?? null,
  });
  const id = picked[0]?.id;
  return targetPool.find((c) => c.id === id) ?? targetPool[0] ?? null;
}

/**
 * Moteur de session multi-énergie (5 / 12 / 20 min) avec règle 70/30 anti-oubli
 * et filtrage strict sur `learnedUnitIds`.
 */
export function buildSessionPlan(args: {
  energy: SessionEnergy;
  learnedUnitIds: readonly string[];
  dueMistakes?: readonly ErrorSrsItem[];
}): SessionEnergyPlan {
  const normalizedLearned = sortUnitIds(args.learnedUnitIds);
  const learnedUnitIds = normalizedLearned.length > 0 ? normalizedLearned : ['u1'];
  const learnedSet = new Set(learnedUnitIds);
  const { recent, older, splitApplied } = splitRecentAndOlder(learnedUnitIds);

  // Filtrer strictement les erreurs dues sur les unités apprises (priorité aux plus anciennes pour les 30%)
  const dueInScope = (args.dueMistakes ?? []).filter(
    (m) => !m.unitId || learnedSet.has(m.unitId),
  );
  const olderDue = splitApplied ? dueInScope.filter((m) => m.unitId && older.includes(m.unitId)) : [];
  const primaryMistake = olderDue[0] ?? dueInScope[0] ?? null;

  const blocks: SessionEnergyBlock[] = [];
  const meta = ENERGY_OPTIONS.find((e) => e.id === args.energy) ?? ENERGY_OPTIONS[1];

  if (args.energy === 5) {
    // 5 min (2 blocs) : 5 flashcards + 1 chaîne
    const cards = pickFlashcardsForPlan(learnedUnitIds, 5, false);
    if (cards.length > 0) {
      blocks.push({ kind: 'flashcards', cards, focusPiege: false });
    }
    const chain = pickChainStrictlyInLearned(learnedUnitIds);
    if (chain) {
      blocks.push({ kind: 'chaine', chain });
    }
  } else if (args.energy === 12) {
    // 12 min (3 blocs) : rappel errorSrs (sinon 5 flashcards pièges) + 1 défi méthodo + 5 drills
    if (primaryMistake) {
      blocks.push({ kind: 'recall', mistake: primaryMistake });
    } else {
      const piegeCards = pickFlashcardsForPlan(learnedUnitIds, 5, true);
      if (piegeCards.length > 0) {
        blocks.push({ kind: 'flashcards', cards: piegeCards, focusPiege: true });
      }
    }

    const station = pickStationDefiForLearned(learnedUnitIds);
    if (station) {
      blocks.push({ kind: 'station', defi: station });
    } else {
      const chain = pickChainStrictlyInLearned(learnedUnitIds);
      if (chain) blocks.push({ kind: 'chaine', chain });
    }

    const drills = pickDrillsForPlan(learnedUnitIds, 5);
    if (drills.length > 0) {
      blocks.push({ kind: 'drills', questions: drills });
    }
  } else {
    // 20 min : rappel errorSrs (si due) + 2 défis actifs (station + chaîne) + 8 flashcards pièges + 5 drills
    if (primaryMistake) {
      blocks.push({ kind: 'recall', mistake: primaryMistake });
    }

    const station = pickStationDefiForLearned(learnedUnitIds);
    if (station) {
      blocks.push({ kind: 'station', defi: station });
    }
    const chain = pickChainStrictlyInLearned(learnedUnitIds, [], splitApplied);
    if (chain) {
      blocks.push({ kind: 'chaine', chain });
    }

    const piegeCards = pickFlashcardsForPlan(learnedUnitIds, 8, true);
    if (piegeCards.length > 0) {
      blocks.push({ kind: 'flashcards', cards: piegeCards, focusPiege: true });
    }

    const drills = pickDrillsForPlan(learnedUnitIds, 5);
    if (drills.length > 0) {
      blocks.push({ kind: 'drills', questions: drills });
    }
  }

  return {
    energy: args.energy,
    blocks,
    previewAr: meta.previewAr,
    learnedUnitIds,
    recentUnitIds: recent,
    olderUnitIds: older,
    split70_30Applied: splitApplied,
    totalMinutesApprox: args.energy,
  };
}

// ── Exports historiques conservés pour 0 régression ──

function masteryScoreForUnit(etat: Etat, unitId: string): number {
  const unite = UNITE_PAR_ID[unitId];
  if (!unite) return 0;
  let score = 0;
  const jalon = etat.jalons?.[unitId];
  if (jalon?.fait) score += 3;
  const lessonIds = unite.lessonIds ?? [];
  for (const id of lessonIds) {
    const p = (etat.progression as Record<string, { statut?: string; maitrise?: string } | undefined>)[id];
    if (!p) continue;
    if (p.statut === 'terminee' || p.maitrise === 'acquis') score += 2;
    else if (p.statut === 'en_cours' || p.maitrise === 'en_cours') score += 1;
  }
  return score;
}

export function pickTargetUnitId(etat: Etat, onlyUnitIds?: readonly string[]): string {
  const candidates = onlyUnitIds && onlyUnitIds.length > 0 ? UNITES.filter((u) => onlyUnitIds.includes(u.id)) : UNITES;
  let bestId = candidates[0]?.id ?? UNITES[0]?.id ?? 'u1';
  let bestScore = Number.POSITIVE_INFINITY;
  for (const u of candidates) {
    const s = masteryScoreForUnit(etat, u.id);
    if (s < bestScore) {
      bestScore = s;
      bestId = u.id;
    }
  }
  return bestId;
}

export function pickChainForUnit(unitId: string, avoidIds: string[] = []): ChaineMecanismeDefi | null {
  const candidates = CHAINES_MECANISMES.filter((c) => c.unitId === unitId && !avoidIds.includes(c.id));
  if (candidates.length > 0) return candidates[0];
  const fallback = CHAINES_MECANISMES.find((c) => !avoidIds.includes(c.id));
  return fallback ?? CHAINES_MECANISMES[0] ?? null;
}

export function pickChainForLearned(etat: Etat, avoidIds: string[] = []): ChaineMecanismeDefi | null {
  const learned = getEffectiveLearnedUnits(etat);
  const pool = CHAINES_MECANISMES.filter((c) => !avoidIds.includes(c.id));
  const inScope = pool.filter((c) => learned.includes(c.unitId));
  const effectivePool = inScope.length > 0 ? inScope : pool;
  const picked = pickRotatedChallenges({
    pool: effectivePool,
    learnedUnitIds: learned,
    count: 1,
    history: chargerRotation()['chaines'] ?? null,
  });
  const id = picked[0]?.id;
  return CHAINES_MECANISMES.find((c) => c.id === id) ?? effectivePool[0] ?? null;
}

export function pickNextUnitDifferent(fromUnitId: string): string {
  const idx = UNITES.findIndex((u) => u.id === fromUnitId);
  if (idx === -1) return UNITES[0]?.id ?? 'u1';
  const next = UNITES[(idx + 1) % UNITES.length];
  return next?.id ?? fromUnitId;
}

export function buildSession5Plan(etat: Etat, now: number = Date.now()): Session5Plan {
  const due = getDueMistakes(now, 1);
  const blocks: Session5Block[] = [];
  const usedChainIds: string[] = [];

  if (due.length > 0) {
    blocks.push({ kind: 'recall', mistake: due[0] });
  }

  const chain1 = pickChainForLearned(etat, usedChainIds);
  if (chain1) {
    blocks.push({ kind: 'chaine', chain: chain1 });
    usedChainIds.push(chain1.id);
  }

  if (due.length === 0) {
    const chain2 = pickChainForLearned(etat, usedChainIds);
    if (chain2) {
      blocks.push({ kind: 'chaine', chain: chain2 });
      usedChainIds.push(chain2.id);
    }
  }

  if (blocks.length === 0 && CHAINES_MECANISMES[0]) {
    blocks.push({ kind: 'chaine', chain: CHAINES_MECANISMES[0] });
  }
  if (blocks.length === 1 && blocks[0].kind === 'recall') {
    const fallbackChain = pickChainForLearned(etat, usedChainIds);
    if (fallbackChain) blocks.push({ kind: 'chaine', chain: fallbackChain });
  }

  const recallCount = blocks.filter((b) => b.kind === 'recall').length;
  const chainCount = blocks.filter((b) => b.kind === 'chaine').length;
  let subtitleAr = 'تمرينان سريعان لترسيخ آليات الباك';
  if (recallCount > 0 && chainCount > 0) subtitleAr = 'خطأ واحد للمراجعة + آلية بيولوجية جديدة';
  else if (chainCount >= 2) subtitleAr = 'آليتان سريعان لترسيخ نقاط الباك';
  else if (chainCount === 1) subtitleAr = 'آلية واحدة مركّزة + تصحيح فوري';

  return {
    blocks,
    subtitleAr,
    totalMinutesApprox: Math.max(3, Math.min(5, blocks.length * 2)),
  };
}
