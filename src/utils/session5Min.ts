import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../data/methodologie/chainesMecanismes';
import { UNITE_PAR_ID, UNITES } from '../data/programme';
import type { Etat } from '../types';
import { getDueMistakes, type ErrorSrsItem } from './errorSrs';
import { getEffectiveLearnedUnits } from './learnedUnits';
import { chargerRotation, pickRotatedChallenges } from './methodoRotation';

export type Session5Block =
  | { kind: 'recall'; mistake: ErrorSrsItem }
  | { kind: 'chaine'; chain: ChaineMecanismeDefi };

export interface Session5Plan {
  blocks: Session5Block[];
  subtitleAr: string;
  totalMinutesApprox: number;
}

function masteryScoreForUnit(etat: Etat, unitId: string): number {
  // lower = weaker. Use jalons + progression of lessons in that unit.
  const unite = UNITE_PAR_ID[unitId];
  if (!unite) return 0;
  let score = 0;
  const jalon = etat.jalons?.[unitId];
  if (jalon?.fait) score += 3;
  // count mastered lessons in this unit
  const lessonIds = unite.lessonIds ?? [];
  for (const id of lessonIds) {
    const p = (etat.progression as Record<string, { statut?: string; maitrise?: string } | undefined>)[id];
    if (!p) continue;
    if (p.statut === 'terminee' || p.maitrise === 'acquis') score += 2;
    else if (p.statut === 'en_cours' || p.maitrise === 'en_cours') score += 1;
  }
  // small bonus for bacExercices / drills related units is not trivial to map; keep simple.
  return score;
}

export function pickTargetUnitId(etat: Etat, onlyUnitIds?: readonly string[]): string {
  // choose least mastered unit among official 11 (or the learned subset), tie -> programme order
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

/** Chaîne jamais hors unités apprises : rotation 'chaines' (non-maîtrisées d'abord), fallback honnête si 1 seule unité. */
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

  // If no recall due, add a second chain from a different unit (optional 3rd micro-block, still short)
  if (due.length === 0) {
    const chain2 = pickChainForLearned(etat, usedChainIds);
    if (chain2) {
      blocks.push({ kind: 'chaine', chain: chain2 });
      usedChainIds.push(chain2.id);
    }
  }

  // Fallback: ensure at least 2 blocks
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
