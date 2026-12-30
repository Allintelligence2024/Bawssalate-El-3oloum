export type ErrorSrsSource = 'station' | 'unit_bank' | 'doc_bac' | 'bac' | 'chaine';

export interface ErrorSrsItem {
  id: string; // ex: "chain:u5-synapse" ou "station:poches:1" ou "bac:2026-1:ex2"
  source: ErrorSrsSource;
  unitId?: string;
  titleAr: string; // titre court compréhensible
  mistakeSummaryAr: string; // ce qui a été raté (1 ligne)
  correctRuleAr: string; // la règle/idée Bac à retenir (1 ligne)
  questionPromptAr: string; // mini-duel de rappel (45s)
  options: [string, string] | [string, string, string]; // 2 ou 3 choix courts et crédibles (pièges + juste)
  correctIndex: 0 | 1 | 2;
  box: 1 | 2 | 3; // Box 1 = J+2, Box 2 = J+7, Box 3 = Maîtrisée (J+21)
  nextDueAt: number; // timestamp ms
  lastFailedAt: number;
}

export interface LastResumeState {
  kind: 'station' | 'bac' | 'chaine';
  label: string;
  unitId?: string;
  // optional payload for reopening
  bacSujetId?: string;
  bacExoNum?: number;
  chainId?: string;
  stationKey?: string;
  openedAt: number;
}

export const ERROR_SRS_KEY = 'boussole_error_srs_v1';
export const LAST_RESUME_KEY = 'boussole_last_resume_v1';
export const EVENT_SRS_UPDATED = 'boussole-srs-updated';
export const ERROR_SRS_MAX = 150;
export const LAST_RESUME_TTL_MS = 48 * 60 * 60 * 1000;

const BOX_DAYS: Record<1 | 2 | 3, number> = {
  1: 2,
  2: 7,
  3: 21,
};

function nowMs(now?: number): number {
  return typeof now === 'number' && Number.isFinite(now) ? now : Date.now();
}

function addDays(ts: number, days: number): number {
  return ts + days * 24 * 60 * 60 * 1000;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function isValidOptionList(v: unknown): v is [string, string] | [string, string, string] {
  if (!Array.isArray(v)) return false;
  if (v.length !== 2 && v.length !== 3) return false;
  return v.every((opt) => typeof opt === 'string' && opt.trim().length > 0);
}

function normalizeBox(v: unknown): 1 | 2 | 3 {
  return v === 2 ? 2 : v === 3 ? 3 : 1;
}

function normalizeItem(raw: unknown): ErrorSrsItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' ? r.id.trim() : '';
  const source = r.source;
  const titleAr = typeof r.titleAr === 'string' ? r.titleAr.trim() : '';
  const mistakeSummaryAr = typeof r.mistakeSummaryAr === 'string' ? r.mistakeSummaryAr.trim() : '';
  const correctRuleAr = typeof r.correctRuleAr === 'string' ? r.correctRuleAr.trim() : '';
  const questionPromptAr = typeof r.questionPromptAr === 'string' ? r.questionPromptAr.trim() : '';
  const options = r.options;
  if (!isValidOptionList(options)) return null;
  const correctIndex =
    r.correctIndex === 0 || r.correctIndex === 1 || (r.correctIndex === 2 && options.length === 3)
      ? r.correctIndex
      : null;
  if (!id || !titleAr || !mistakeSummaryAr || !correctRuleAr || !questionPromptAr) return null;
  if (source !== 'station' && source !== 'unit_bank' && source !== 'doc_bac' && source !== 'bac' && source !== 'chaine') return null;
  if (correctIndex === null) return null;
  const box = normalizeBox(r.box);
  const nextDueAt = typeof r.nextDueAt === 'number' && Number.isFinite(r.nextDueAt) ? r.nextDueAt : 0;
  const lastFailedAt = typeof r.lastFailedAt === 'number' && Number.isFinite(r.lastFailedAt) ? r.lastFailedAt : 0;
  const unitId = typeof r.unitId === 'string' && r.unitId.trim() ? r.unitId.trim() : undefined;
  return {
    id,
    source,
    unitId,
    titleAr,
    mistakeSummaryAr,
    correctRuleAr,
    questionPromptAr,
    options: options.length === 3 ? [options[0], options[1], options[2]] : [options[0], options[1]],
    correctIndex,
    box,
    nextDueAt,
    lastFailedAt,
  };
}

export function loadErrorSrs(): ErrorSrsItem[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const parsed = safeParse<unknown>(localStorage.getItem(ERROR_SRS_KEY));
    if (!Array.isArray(parsed)) return [];
    const out: ErrorSrsItem[] = [];
    for (const item of parsed) {
      const normalized = normalizeItem(item);
      if (normalized) out.push(normalized);
    }
    return out.slice(-ERROR_SRS_MAX);
  } catch {
    return [];
  }
}

export function saveErrorSrs(items: ErrorSrsItem[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(ERROR_SRS_KEY, JSON.stringify(items.slice(-ERROR_SRS_MAX)));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(EVENT_SRS_UPDATED));
    }
  } catch {
    // no-op
  }
}

function upsert(items: ErrorSrsItem[], next: ErrorSrsItem): ErrorSrsItem[] {
  const idx = items.findIndex((x) => x.id === next.id);
  if (idx === -1) return [...items, next].slice(-ERROR_SRS_MAX);
  const copy = items.slice();
  copy[idx] = next;
  return copy.slice(-ERROR_SRS_MAX);
}

export function recordMistake(item: Omit<ErrorSrsItem, 'box' | 'nextDueAt' | 'lastFailedAt'> & Partial<Pick<ErrorSrsItem, 'box' | 'nextDueAt' | 'lastFailedAt'>>, now?: number): ErrorSrsItem {
  const ts = nowMs(now);
  const normalized = normalizeItem({
    ...item,
    box: 1,
    nextDueAt: addDays(ts, BOX_DAYS[1]),
    lastFailedAt: ts,
  });
  const fallback: ErrorSrsItem = {
    id: item.id,
    source: item.source,
    unitId: item.unitId,
    titleAr: item.titleAr,
    mistakeSummaryAr: item.mistakeSummaryAr,
    correctRuleAr: item.correctRuleAr,
    questionPromptAr: item.questionPromptAr,
    options: item.options,
    correctIndex: item.correctIndex,
    box: 1,
    nextDueAt: addDays(ts, BOX_DAYS[1]),
    lastFailedAt: ts,
  };
  const toSave = normalized ?? fallback;
  const items = loadErrorSrs();
  saveErrorSrs(upsert(items, toSave));
  return toSave;
}

export function getDueMistakes(now?: number, limit = 10): ErrorSrsItem[] {
  const ts = nowMs(now);
  return loadErrorSrs()
    .filter((it) => it.box <= 3 && it.nextDueAt <= ts)
    .sort((a, b) => a.nextDueAt - b.nextDueAt || a.lastFailedAt - b.lastFailedAt)
    .slice(0, Math.max(0, limit));
}

export function gradeMistakeRecall(id: string, succeeded: boolean, now?: number): ErrorSrsItem | null {
  const ts = nowMs(now);
  const items = loadErrorSrs();
  const idx = items.findIndex((x) => x.id === id);
  if (idx === -1) return null;
  const cur = items[idx];
  let next: ErrorSrsItem;
  if (succeeded) {
    const nextBox: 1 | 2 | 3 = cur.box === 1 ? 2 : cur.box === 2 ? 3 : 3;
    next = {
      ...cur,
      box: nextBox,
      nextDueAt: addDays(ts, BOX_DAYS[nextBox]),
    };
  } else {
    next = {
      ...cur,
      box: 1,
      nextDueAt: addDays(ts, BOX_DAYS[1]),
      lastFailedAt: ts,
    };
  }
  const copy = items.slice();
  copy[idx] = next;
  saveErrorSrs(copy);
  return next;
}

export function saveLastResumeState(state: Omit<LastResumeState, 'openedAt'> & { openedAt?: number }, now?: number): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const ts = nowMs(now);
    const payload: LastResumeState = { ...state, openedAt: state.openedAt ?? ts };
    localStorage.setItem(LAST_RESUME_KEY, JSON.stringify(payload));
  } catch {
    // no-op
  }
}

export function getLastResumeState(now?: number): LastResumeState | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const parsed = safeParse<LastResumeState>(localStorage.getItem(LAST_RESUME_KEY));
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.kind !== 'station' && parsed.kind !== 'bac' && parsed.kind !== 'chaine') return null;
    if (typeof parsed.label !== 'string' || !parsed.label.trim()) return null;
    if (typeof parsed.openedAt !== 'number' || !Number.isFinite(parsed.openedAt)) return null;
    const ts = nowMs(now);
    if (ts - parsed.openedAt > LAST_RESUME_TTL_MS) return null;
    return { ...parsed, label: parsed.label.trim() };
  } catch {
    return null;
  }
}

export function clearLastResumeState(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(LAST_RESUME_KEY);
  } catch {
    // no-op
  }
}
