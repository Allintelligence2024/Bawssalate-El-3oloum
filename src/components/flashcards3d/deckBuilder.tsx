import type { ReactNode } from 'react';
import { UNITE_PAR_ID, UNITES } from '../../data/programme';
import type { Etat } from '../../types';
import { aujourdhui, differenceJours } from '../../utils/dates';
import { chargerErrorLog } from '../../utils/errorLog';
import { loadErrorSrs, type ErrorSrsItem } from '../../utils/errorSrs';
import { cartesErreursOuvertes, estCarteErreur } from '../../utils/errorToSrs';
import { toutesLesCartesBanque, type CarteBanque } from '../../utils/flashcardsBank';
import { estUniteDansFiliere, type FiliereBac } from '../../utils/filiere';
import { estUniteDebloquee, estUniteGratuite, type PassBacEtat } from '../../utils/passBac';
import type { EtatCarteSrs } from '../../utils/srsBridge';
import type { Flashcard3DItem } from './types';

// Regex capturing scientific Latin / formula tokens so they stay LTR-isolated in RTL prose
const SCIENTIFIC_TOKEN_RE =
  /(5'→3'|3'→5'|NADPH,H\+|ARNm|ARNt|ARN|ADN|ATP|ADP|Pi|CO₂|CO2|H₂O|H2O|O₂|O2|Ca2\+|Ca²⁺|Cl-|Cl⁻|K\+|Na\+|pH|S-S|PPSI|PPSE|CMH|TCR|BCR|IL-?\d+|IgG|IgM|VIH|SIDA|[A-Za-z]+(?:[-'][A-Za-z0-9]+)*|\d+(?:[.,–-]\d+)?\s?(?:ATP|nm|mm|°C|%|h|min|s))/g;

export function renderScientificText(text: string): ReactNode[] {
  if (!text) return [];
  const normalized = text
    .replace(/\bCO2\b/g, 'CO₂')
    .replace(/\bH2O\b/g, 'H₂O')
    .replace(/\bO2\b/g, 'O₂');
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  SCIENTIFIC_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = SCIENTIFIC_TOKEN_RE.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      parts.push(normalized.slice(lastIndex, match.index));
    }
    const token = match[0];
    parts.push(
      <bdi key={`b-${key++}`} dir="ltr" className="fc3d-bidi">
        {token}
      </bdi>,
    );
    lastIndex = match.index + token.length;
  }
  if (lastIndex < normalized.length) {
    parts.push(normalized.slice(lastIndex));
  }
  return parts;
}

export function getUnitBgSrc(unitId: string): string {
  const safeId = /^u([1-9]|1[0-1])$/.test(unitId) ? unitId : 'u1';
  return `/assets/flashcards/${safeId}.webp`;
}

export function getUnitLabel(unitId: string): string {
  const unite = UNITE_PAR_ID[unitId];
  if (!unite) return `الوحدة ${unitId.replace('u', '')}`;
  return `الوحدة ${unite.numero} · ${unite.titre}`;
}

export function normalizeForCompare(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // Arabic diacritics & tatweel
    .replace(/[«»"'؟?!.,،:؛()[\]•·\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isDuplicateText(a: string, b: string): boolean {
  const na = normalizeForCompare(a);
  const nb = normalizeForCompare(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const minLen = Math.min(na.length, nb.length);
  if (minLen >= 16 && (na.includes(nb) || nb.includes(na))) return true;
  return false;
}

export function deduplicateBullets(
  rawBullets: string[],
  answer: string,
  trap?: string,
): string[] {
  const out: string[] = [];
  for (const raw of rawBullets) {
    const clean = raw.trim();
    if (!clean) continue;
    if (trap && isDuplicateText(clean, trap)) continue;
    if (answer && isDuplicateText(clean, answer)) continue;
    if (out.some((existing) => isDuplicateText(existing, clean))) continue;
    out.push(clean);
  }
  return out.slice(0, 3);
}

/**
 * Resolve starting deck index (0-based):
 * - If ?seedDegree=N is explicitly provided in URL/param, use deterministic (N-1) % M.
 * - Otherwise pick a random degree index in 0..M-1.
 */
export function pickInitialRingIndex(
  deckLength: number,
  seedDegreeParam?: string | null,
  rng: () => number = Math.random,
): number {
  if (deckLength <= 0) return 0;
  if (seedDegreeParam != null && seedDegreeParam !== '') {
    const parsed = parseInt(seedDegreeParam, 10);
    if (Number.isFinite(parsed)) {
      return (((parsed - 1) % deckLength) + deckLength) % deckLength;
    }
  }
  return Math.floor(rng() * deckLength) % deckLength;
}

function isErrorSrsActive(item: ErrorSrsItem, now = Date.now()): boolean {
  if (item.box >= 3 && item.nextDueAt > now) return false;
  return item.nextDueAt <= now || item.box === 1;
}

function parseVerso(versoLines: string[]): {
  answer: string;
  bullets: string[];
  trap?: string;
  keyTerm?: string;
} {
  let answer = '';
  const rawBullets: string[] = [];
  let trap: string | undefined;
  let keyTerm: string | undefined;

  for (const raw of versoLines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^(?:الفخّ?|فخّ?\s+الامتحان|انتبه|تحذير)\s*[:：]/.test(line)) {
      const cleaned = line.replace(/^(?:الفخّ?|فخّ?\s+الامتحان|انتبه|تحذير)\s*[:：]\s*/, '').trim();
      if (cleaned) trap = trap ? `${trap} ${cleaned}` : cleaned;
      continue;
    }
    if (/^المصطلح\s*[:：]/.test(line)) {
      keyTerm = line.replace(/^المصطلح\s*[:：]\s*/, '').trim();
      continue;
    }
    if (/^المصدر\s*[:：]/.test(line)) {
      continue;
    }
    const cleanLine = line.replace(/^التصحيح\s*[:：]\s*/, '').trim();
    if (!answer) {
      answer = cleanLine;
    } else if (cleanLine) {
      rawBullets.push(cleanLine);
    }
  }

  const finalAnswer = answer || versoLines[0]?.trim() || 'راجع هذا المفهوم جيدًا.';
  return {
    answer: finalAnswer,
    bullets: deduplicateBullets(rawBullets, finalAnswer, trap),
    trap,
    keyTerm,
  };
}

export function carteBanqueTo3D(carte: CarteBanque): Flashcard3DItem {
  const parsed = parseVerso(carte.verso);
  // Never inject generic filler "مفهوم مفتاحي" — leave undefined unless a real keyTerm exists
  return {
    id: carte.id,
    unitId: carte.uniteId,
    unitLabel: getUnitLabel(carte.uniteId),
    lessonId: carte.lessonId,
    type: carte.type,
    keyTerm: parsed.keyTerm,
    question: carte.recto.trim(),
    answer: parsed.answer,
    bullets: parsed.bullets,
    trap: parsed.trap,
    isErrorCard: estCarteErreur(carte.id),
    missed: false,
  };
}

export function errorSrsItemTo3D(item: ErrorSrsItem): Flashcard3DItem {
  const unitId = item.unitId && /^u([1-9]|1[0-1])$/.test(item.unitId) ? item.unitId : 'u1';
  const correctOpt = item.options[item.correctIndex] ?? item.correctRuleAr;
  const answer = item.correctRuleAr || correctOpt;
  const trap = item.mistakeSummaryAr?.trim() || undefined;
  // Deduplicate bullets against both answer and trap (ZERO repeated mistake summary)
  const rawBullets =
    item.mistakeSummaryAr && !isDuplicateText(item.mistakeSummaryAr, trap ?? '')
      ? [item.mistakeSummaryAr]
      : [];
  return {
    id: `srs-err:${item.id}`,
    unitId,
    unitLabel: getUnitLabel(unitId),
    type: 'piege',
    keyTerm: item.titleAr?.trim() || undefined,
    question: item.questionPromptAr || item.mistakeSummaryAr || item.titleAr,
    answer,
    bullets: deduplicateBullets(rawBullets, answer, trap),
    trap,
    isErrorCard: true,
    errorSrsId: item.id,
    missed: true,
  };
}

export function countTrapsQueue(now = Date.now(), filiere: FiliereBac = 'sciences'): number {
  try {
    const errLog = cartesErreursOuvertes(chargerErrorLog()).filter((c) =>
      estUniteDansFiliere(c.uniteId, filiere),
    );
    const errSrs = loadErrorSrs().filter(
      (e) => isErrorSrsActive(e, now) && estUniteDansFiliere(e.unitId ?? 'u1', filiere),
    );
    const seen = new Set<string>();
    for (const c of errLog) seen.add(c.id);
    for (const e of errSrs) seen.add(`srs-err:${e.id}`);
    return seen.size;
  } catch {
    return 0;
  }
}

export function buildTrapsDeck(now = Date.now(), filiere: FiliereBac = 'sciences'): Flashcard3DItem[] {
  const seen = new Set<string>();
  const out: Flashcard3DItem[] = [];

  try {
    const errSrs = loadErrorSrs().filter(
      (e) => isErrorSrsActive(e, now) && estUniteDansFiliere(e.unitId ?? 'u1', filiere),
    );
    for (const item of errSrs) {
      const c = errorSrsItemTo3D(item);
      if (!seen.has(c.id)) {
        seen.add(c.id);
        out.push(c);
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const errCards = cartesErreursOuvertes(chargerErrorLog()).filter((c) =>
      estUniteDansFiliere(c.uniteId, filiere),
    );
    for (const carte of errCards) {
      const c = carteBanqueTo3D(carte);
      c.missed = true;
      if (!seen.has(c.id)) {
        seen.add(c.id);
        out.push(c);
      }
    }
  } catch {
    // ignore storage errors
  }

  return out;
}

export function buildNormalDeck(params: {
  selectedUnits: Set<number>;
  packSize: number;
  etat: Etat;
  passActif: boolean;
  passEtat?: Pick<PassBacEtat, 'actif' | 'tier'> | null;
  filiere?: FiliereBac;
}): Flashcard3DItem[] {
  const { selectedUnits, packSize, etat, passActif, passEtat, filiere = 'sciences' } = params;
  const jour = aujourdhui();

  const allowedUnitIds = new Set<string>();
  for (const num of selectedUnits) {
    const u = UNITES.find((unit) => unit.numero === num);
    if (!u) continue;
    if (!estUniteDansFiliere(u.id, filiere)) continue;
    const ok = passEtat ? estUniteDebloquee(u.id, passEtat) : passActif || estUniteGratuite(u.id);
    if (!ok) continue;
    allowedUnitIds.add(u.id);
  }
  if (allowedUnitIds.size === 0) {
    allowedUnitIds.add('u1');
  }

  const errCards = cartesErreursOuvertes(chargerErrorLog()).filter((c) => allowedUnitIds.has(c.uniteId));
  const bank = toutesLesCartesBanque().filter((c) => allowedUnitIds.has(c.uniteId));

  const merged = new Map<string, CarteBanque>();
  for (const c of errCards) merged.set(c.id, c);
  for (const c of bank) if (!merged.has(c.id)) merged.set(c.id, c);

  const isDue = (id: string) => {
    const st = etat.flashcards?.[id] as EtatCarteSrs | undefined;
    if (!st?.prochaine) return true;
    return differenceJours(jour, st.prochaine) <= 0;
  };

  const sorted = [...merged.values()].sort((a, b) => {
    const ea = estCarteErreur(a.id) ? 2 : 0;
    const eb = estCarteErreur(b.id) ? 2 : 0;
    const da = isDue(a.id) ? 1 : 0;
    const db = isDue(b.id) ? 1 : 0;
    if (eb + db !== ea + da) return (eb + db) - (ea + da);
    return a.id.localeCompare(b.id);
  });

  const cap = Math.max(1, Math.min(packSize, sorted.length));
  return sorted.slice(0, cap).map(carteBanqueTo3D);
}

/**
 * Exact V8/production virtualized slot allocation:
 * M <= 3: only M front cards (0 back cards — ZERO duplication)
 * M === 4: 3 front + 1 opaque back
 * M === 5: 3 front + 2 opaque back
 * 6 <= M <= 9: 3 front + min(5, M - 3) opaque back
 * M >= 10: 3 front + 5 opaque back
 */
export function getRingSlotOffsets(M: number): { front: number[]; back: number[] } {
  if (M <= 0) return { front: [], back: [] };
  if (M === 1) return { front: [0], back: [] };
  if (M === 2) return { front: [0, 1], back: [] };
  if (M === 3) return { front: [-1, 0, 1], back: [] };

  const backCount = Math.min(5, M - 3);
  const backOffsets =
    backCount === 1
      ? [0]
      : backCount === 2
        ? [-1, 1]
        : backCount === 3
          ? [-1, 0, 1]
          : backCount === 4
            ? [-1.5, -0.5, 0.5, 1.5]
            : [-2, -1, 0, 1, 2];

  return { front: [-1, 0, 1], back: backOffsets };
}
