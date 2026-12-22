// Notation stricte ONEC au quart de point (0.25) — Station 01 « stabilo libre ».
// Fonctions pures : aucun arrondi généreux, jamais de score négatif, anti-spam total.

export interface RequiredGroupStrict {
  id: string;
  labelAr: string;
  planStepAr: string;
  tokenIds: readonly string[];
  matchMode?: 'all' | 'any';
}

export interface StrictSpec {
  requiredGroups: readonly RequiredGroupStrict[];
  toleratedTokenIds: readonly string[];
}

export interface StrictScoreResult {
  scoreEtape1: number;
  maxEtape1: number;
  scoreEtape2: number;
  maxEtape2: number;
  scoreTotal: number;
  maxTotal: number;
  isMastered: boolean;
  groupesValides: string[];
  groupesManques: string[];
  noiseTokenIds: string[];
  toleratedSelectionnes: string[];
}

export function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4;
}

function groupMatched(group: RequiredGroupStrict, sel: Set<string>): boolean {
  if (group.matchMode === 'any') return group.tokenIds.some((t) => sel.has(t));
  return group.tokenIds.length > 0 && group.tokenIds.every((t) => sel.has(t));
}

export function noterStrict(
  spec: StrictSpec,
  selectedTokenIds: readonly string[],
  etape2Correct: boolean,
): StrictScoreResult {
  const sel = new Set(selectedTokenIds);
  const requiredTokens = new Set(spec.requiredGroups.flatMap((g) => [...g.tokenIds]));
  const tolerated = new Set(spec.toleratedTokenIds);

  const groupesValides: string[] = [];
  const groupesManques: string[] = [];
  for (const g of spec.requiredGroups) {
    if (groupMatched(g, sel)) groupesValides.push(g.id);
    else groupesManques.push(g.id);
  }

  const noiseTokenIds = [...sel].filter((t) => !requiredTokens.has(t) && !tolerated.has(t));
  const toleratedSelectionnes = [...sel].filter((t) => tolerated.has(t));

  const maxEtape1 = roundQuarter(spec.requiredGroups.length * 0.25);
  const rawEtape1 = groupesValides.length * 0.25 - noiseTokenIds.length * 0.25;
  const scoreEtape1 = roundQuarter(Math.max(0, rawEtape1));
  const scoreEtape2 = etape2Correct ? 0.25 : 0;
  const maxEtape2 = 0.25;
  const scoreTotal = roundQuarter(scoreEtape1 + scoreEtape2);
  const maxTotal = roundQuarter(maxEtape1 + maxEtape2);

  return {
    scoreEtape1,
    maxEtape1,
    scoreEtape2,
    maxEtape2,
    scoreTotal,
    maxTotal,
    isMastered: scoreTotal === maxTotal,
    groupesValides,
    groupesManques,
    noiseTokenIds,
    toleratedSelectionnes,
  };
}
