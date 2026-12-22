import { UNITE_PAR_ID, UNITES } from '../data/programme';

export interface ClassProgressState {
  mode: 'up_to' | 'custom';
  maxUnitNumber: number; // 1..11 (ex. 5 => u1..u5)
  customUnitIds?: string[];
  hasManualOverride: boolean;
  updatedAt: number;
}

export const CLE_CLASS_PROGRESS = 'boussole_class_progress_v1';
const CLE_ETAT = 'murajih_svt_v1';
export const UNIT_ORDER: readonly string[] = UNITES.map((u) => u.id);
export const DEFAULT_LEARNED_UNITS: readonly string[] = ['u1', 'u2', 'u3'];

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function clampUnitNumber(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.floor(n) : 3;
  return Math.max(1, Math.min(11, v));
}

function validUnitIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const valid = new Set<string>(UNIT_ORDER);
  const out = ids.filter((x): x is string => typeof x === 'string' && valid.has(x));
  return UNIT_ORDER.filter((u) => out.includes(u));
}

export function sortUnitIds(ids: readonly string[]): string[] {
  const set = new Set(ids);
  return UNIT_ORDER.filter((u) => set.has(u));
}

export function unitsUpTo(maxUnitNumber: number): string[] {
  const n = clampUnitNumber(maxUnitNumber);
  return UNIT_ORDER.slice(0, n);
}

export function chargerClassProgress(): ClassProgressState | null {
  const st = storage();
  if (!st) return null;
  try {
    const raw = st.getItem(CLE_CLASS_PROGRESS);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<ClassProgressState>;
    if (!p || typeof p !== 'object') return null;
    const mode = p.mode === 'custom' ? 'custom' : 'up_to';
    return {
      mode,
      maxUnitNumber: clampUnitNumber(p.maxUnitNumber),
      customUnitIds: p.customUnitIds ? validUnitIds(p.customUnitIds) : undefined,
      hasManualOverride: p.hasManualOverride === true,
      updatedAt: typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) ? p.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function sauvegarderClassProgress(
  state: Omit<ClassProgressState, 'updatedAt'> & { updatedAt?: number },
  now?: number,
): ClassProgressState {
  const payload: ClassProgressState = {
    mode: state.mode === 'custom' ? 'custom' : 'up_to',
    maxUnitNumber: clampUnitNumber(state.maxUnitNumber),
    customUnitIds: state.customUnitIds ? validUnitIds(state.customUnitIds) : undefined,
    hasManualOverride: state.hasManualOverride === true,
    updatedAt: state.updatedAt ?? now ?? Date.now(),
  };
  try {
    storage()?.setItem(CLE_CLASS_PROGRESS, JSON.stringify(payload));
  } catch {
    // best-effort
  }
  return payload;
}

interface EtatLike {
  jalons?: Record<string, { fait?: boolean } | undefined>;
  progression?: Record<string, { statut?: string } | undefined>;
}

function chargerEtatBrut(): EtatLike | null {
  const st = storage();
  if (!st) return null;
  try {
    const raw = st.getItem(CLE_ETAT);
    if (!raw) return null;
    const p = JSON.parse(raw) as EtatLike;
    return p && typeof p === 'object' ? p : null;
  } catch {
    return null;
  }
}

/** Unités « commencées/apprises » dérivées de مساري (murajih_svt_v1). */
export function unitesDepuisEtat(etat?: EtatLike | null): string[] {
  const e = etat ?? chargerEtatBrut();
  if (!e) return [];
  const out: string[] = [];
  for (const u of UNITES) {
    const jalon = e.jalons?.[u.id];
    let learned = jalon?.fait === true;
    if (!learned) {
      const prog = e.progression ?? {};
      const lessonIds = UNITE_PAR_ID[u.id]?.lessonIds ?? u.lessonIds ?? [];
      learned = lessonIds.some((lid) => prog[lid] !== undefined);
    }
    if (learned) out.push(u.id);
  }
  return out;
}

export function getEffectiveLearnedUnits(etat?: EtatLike | null): string[] {
  const masari = unitesDepuisEtat(etat);
  const manual = chargerClassProgress();
  if (manual?.hasManualOverride) {
    if (manual.mode === 'custom') {
      const custom = sortUnitIds(manual.customUnitIds ?? []);
      return custom.length > 0 ? custom : [...DEFAULT_LEARNED_UNITS];
    }
    return sortUnitIds([...unitsUpTo(manual.maxUnitNumber), ...masari]);
  }
  return masari.length > 0 ? masari : [...DEFAULT_LEARNED_UNITS];
}

export function unitLabel(unitId: string): string {
  const n = UNIT_ORDER.indexOf(unitId) + 1;
  return n > 0 ? `و${n}` : unitId;
}

export function formatLearnedLabel(ids: readonly string[]): string {
  const sorted = sortUnitIds(ids);
  if (sorted.length === 0) return 'و1 ← و3';
  const nums = sorted.map((u) => UNIT_ORDER.indexOf(u) + 1);
  const contiguousFrom1 = nums.every((n, i) => n === i + 1);
  if (contiguousFrom1 && sorted.length > 1) return `و1 ← و${nums[nums.length - 1]}`;
  return sorted.map(unitLabel).join('، ');
}
