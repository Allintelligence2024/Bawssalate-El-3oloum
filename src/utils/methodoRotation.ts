// Rotation auto des défis méthodo filtrée sur les unités apprises (440×844 safe, pur + persistance tolérante).

export interface RotationEntry {
  lastShownIds: string[];
  seenIds: string[];
  masteredIds: string[];
}

export type RotationMap = Record<string, RotationEntry>;

export const CLE_ROTATION = 'boussole_methodo_rotation_v1';
export const ROTATION_COUNT = 3;

export interface RotatableDefi {
  id: string;
  unitId?: string;
}

export type RotatedDefi<T extends RotatableDefi> = T & { isMethodOnlyFallback: boolean };

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function normalizeEntry(raw: unknown): RotationEntry {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const arr = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  return {
    lastShownIds: arr(r.lastShownIds),
    seenIds: arr(r.seenIds),
    masteredIds: arr(r.masteredIds),
  };
}

export function chargerRotation(): RotationMap {
  const st = storage();
  if (!st) return {};
  try {
    const raw = st.getItem(CLE_ROTATION);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: RotationMap = {};
    for (const [k, v] of Object.entries(parsed)) out[k] = normalizeEntry(v);
    return out;
  } catch {
    return {};
  }
}

export function sauvegarderRotation(map: RotationMap): void {
  try {
    storage()?.setItem(CLE_ROTATION, JSON.stringify(map));
  } catch {
    // best-effort
  }
}

function withFallback<T extends RotatableDefi>(items: T[]): RotatedDefi<T>[] {
  return items.map((d) => ({ ...d, isMethodOnlyFallback: false }));
}

/** Choisit, au sein d'une tranche, en privilégiant des unitId distincts. */
function pickDiverse<T extends RotatableDefi>(items: T[], alreadyPicked: readonly T[], need: number): T[] {
  const picked: T[] = [];
  const usedUnits = new Set(alreadyPicked.map((d) => d.unitId));
  const remaining = [...items];
  while (picked.length < need && remaining.length > 0) {
    let idx = remaining.findIndex((d) => !d.unitId || !usedUnits.has(d.unitId));
    if (idx === -1) idx = 0;
    const [choice] = remaining.splice(idx, 1);
    picked.push(choice);
    if (choice.unitId) usedUnits.add(choice.unitId);
  }
  return picked;
}

export function pickRotatedChallenges<T extends RotatableDefi>(args: {
  pool: readonly T[];
  learnedUnitIds: readonly string[];
  count?: number;
  history?: RotationEntry | null;
}): RotatedDefi<T>[] {
  const count = Math.max(0, Math.floor(args.count ?? ROTATION_COUNT));
  const learned = new Set(args.learnedUnitIds);
  const seen = new Set(args.history?.seenIds ?? []);
  const mastered = new Set(args.history?.masteredIds ?? []);
  const lastShown = new Set(args.history?.lastShownIds ?? []);

  const inScope = args.pool.filter((d) => d.unitId !== undefined && learned.has(d.unitId));

  const tranche1 = inScope.filter((d) => !seen.has(d.id));
  const tranche2 = inScope.filter((d) => seen.has(d.id) && !mastered.has(d.id) && !lastShown.has(d.id));
  const tranche3 = inScope.filter((d) => mastered.has(d.id) && !lastShown.has(d.id));
  const inTranches = new Set([...tranche1, ...tranche2, ...tranche3].map((d) => d.id));
  const tranche4 = inScope.filter((d) => !inTranches.has(d.id));

  const picked: T[] = [];
  for (const tranche of [tranche1, tranche2, tranche3, tranche4]) {
    if (picked.length >= count) break;
    picked.push(...pickDiverse(tranche, picked, count - picked.length));
  }

  const out: RotatedDefi<T>[] = withFallback(picked);
  if (out.length < count) {
    const pickedIds = new Set(out.map((d) => d.id));
    for (const d of args.pool) {
      if (out.length >= count) break;
      if (pickedIds.has(d.id)) continue;
      out.push({ ...d, isMethodOnlyFallback: true });
      pickedIds.add(d.id);
    }
  }
  return out;
}

export function appliquerRotationResult(
  map: RotationMap,
  stationId: string,
  pickedIds: readonly string[],
  masteredIdsNew: readonly string[] = [],
): RotationMap {
  const prev = map[stationId] ?? { lastShownIds: [], seenIds: [], masteredIds: [] };
  const seen = [...new Set([...prev.seenIds, ...pickedIds])];
  const mastered = [...new Set([...prev.masteredIds, ...masteredIdsNew])];
  const next: RotationMap = {
    ...map,
    [stationId]: { lastShownIds: [...pickedIds], seenIds: seen, masteredIds: mastered },
  };
  sauvegarderRotation(next);
  return next;
}
