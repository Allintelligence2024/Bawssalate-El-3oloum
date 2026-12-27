// src/components/methodologie/raisonnementEngine.ts
// محرّك نقي للمحطّة 03 «اربط واستدلّ» (Lot S3-A — بعد المراجعة وإعادة المحاذاة).
// يضمّ 3 محرّكات مضادّة للحظّ بلا أي React أو تخزين:
//   M1: «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة لكلّ ادّعاء + صمت تام قبل «تحقّق» (/1.50)
//   M2: «معادلة الاستدلال» (EquationRaisonnement) — 3 أقفال مستقلة 3×3×3 مع خلط حتمي (/2.00)
//   M3: «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) — ورقة تلميذ + تقدير النقطة (/2.00)

import type {
  DefiEnquete,
  EtapeEnquete,
  TypeErreurEnquete,
} from '../../data/methodologie/academie8Min';
import { roundQuarter } from '../../utils/strictOnecScore';
import {
  MAX_HIGHLIGHT_WORDS,
  evaluerSelectionMots,
  normalizeSanadWord,
  normalizeWordSelection,
  tokenizeSanad,
  type SanadToken,
} from './sanadEngine';

export { MAX_HIGHLIGHT_WORDS };

// ═══════════════════════════════════════════════════════════════════════════
// أدوات مساعدة مشتركة (حتمية ونقية)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
  // FNV-1a 32-bit hash for strong avalanche across similar seeds
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h >>>= 0;
    h ^= h << 5;
    h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const PREUVE_STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

function findUniqueSpanInDoc(
  tokens: readonly SanadToken[],
  spanText: string,
  label: string,
): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: spanText فارغ.`);
  }
  const matches: Array<[number, number]> = [];
  for (let i = 0; i <= tokens.length - needle.length; i += 1) {
    let ok = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (normalizeSanadWord(tokens[i + j].clean) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) matches.push([i, i + needle.length - 1]);
  }
  if (matches.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(
      `[buildDefiPreuveDoc] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`,
    );
  }
  return matches[0];
}

// ═══════════════════════════════════════════════════════════════════════════
// M1 — «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة + صمت تام قبل «تحقّق»
// ═══════════════════════════════════════════════════════════════════════════

export type SourcePreuveDoc = 'docA' | 'docB' | 'unproven';

export interface AffirmationPreuveDoc {
  id: string;
  /** Phrase courte d'élève (6–15 mots) à vérifier sur les deux documents bruts */
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : plage inclusive [start, end] dans docA ou docB pour l'effet Rayon X */
  span?: readonly [number, number];
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 indices de mots-noyaux acceptés dans ce span (zéro stopWord, zéro doublon) */
  acceptedWordIndexes?: readonly number[];
  /** Diagnostic ONEC en 1 ligne affiché après validation */
  feedbackAr: string;
}

export interface DefiPreuveDoc {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  sanad?: string;
  probleme: string;
  docA: string; // 18–35 mots naturels
  docB: string; // 18–35 mots naturels
  affirmations: readonly [AffirmationPreuveDoc, AffirmationPreuveDoc, AffirmationPreuveDoc];
  regleOr: string;
  conseilTransfertAr: string;
  /** Path B : تحدّي الاستدلال الموحّد على نفس docA وdocB ليعمل M2 وM3 مباشرةً بلا قراءة مزدوجة. */
  enquete: DefiEnquete;
}

export interface AffirmationPreuveDocDraft {
  id: string;
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : extrait unique littéralement présent dans docA ou docB */
  spanText?: string;
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 mots-noyaux (non stopWords) présents dans spanText */
  acceptedWords?: readonly string[];
  feedbackAr: string;
}

export interface DefiPreuveDocDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  sanad?: string;
  probleme: string;
  docA: string;
  docB: string;
  affirmations: readonly [
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
  ];
  regleOr: string;
  conseilTransfertAr: string;
  /** مراحل الاستدلال الثلاث المبنية على نفس docA وdocB (Path B). */
  enqueteEtapes: readonly [EtapeEnquete, EtapeEnquete, EtapeEnquete];
}

/** إيماءة واحدة قبل «تحقّق»: متوافقة مع EtapePreuveDoc الحالي وتدعم wordIndexes (1–6 كلمات). */
export type ReponsePreuveDoc =
  | { source: 'docA' | 'docB'; wordIndex: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

/** إدخال موسّع لمحرّك evaluerPreuveDoc يقبل wordIndex أو wordIndexes (1–6 كلمات). */
export type ReponsePreuveDocInput =
  | { source: 'docA' | 'docB'; wordIndex?: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

export interface SegmentXRayPreuve {
  start: number;
  end: number;
  kind: 'fluff' | 'proof';
  text: string;
  tokens: SanadToken[];
}

export interface DetailAffirmationPreuveDoc {
  id: string;
  ok: boolean;
  points: number;
  max: number;
  sourceAttendue: SourcePreuveDoc;
  diagnosticAr: string;
}

export interface ResultatPreuveDoc {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
  ];
  xrayDocA: SegmentXRayPreuve[];
  xrayDocB: SegmentXRayPreuve[];
}

/**
 * بناء DefiPreuveDoc تلقائيًا دون تخمين أي مؤشّر يدوي،
 * مع خلط حتمي للادّعاءات الثلاثة (seed = draft.id).
 */
export function buildDefiPreuveDoc(draft: DefiPreuveDocDraft): DefiPreuveDoc {
  const tokensA = tokenizeSanad(draft.docA);
  const tokensB = tokenizeSanad(draft.docB);

  if (tokensA.length < 18 || tokensA.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docA يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensA.length}).`,
    );
  }
  if (tokensB.length < 18 || tokensB.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docB يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensB.length}).`,
    );
  }

  const built: AffirmationPreuveDoc[] = draft.affirmations.map((a) => {
    const affTokens = tokenizeSanad(a.texteAr);
    if (affTokens.length < 6 || affTokens.length > 15) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: texteAr يجب أن يحتوي بين 6 و15 كلمة (الحالي: ${affTokens.length}).`,
      );
    }

    if (a.sourceAttendue === 'unproven') {
      if (a.spanText !== undefined || a.acceptedWords !== undefined) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: ادّعاء unproven لا يجب أن يحتوي spanText أو acceptedWords.`,
        );
      }
      return {
        id: a.id,
        texteAr: a.texteAr,
        sourceAttendue: 'unproven',
        feedbackAr: a.feedbackAr,
      };
    }

    if (!a.spanText) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: spanText إلزامي عندما يكون sourceAttendue = ${a.sourceAttendue}.`,
      );
    }
    if (!a.acceptedWords || a.acceptedWords.length < 2) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: يجب تحديد كلمتين محوريتين على الأقل في acceptedWords.`,
      );
    }

    const docTokens = a.sourceAttendue === 'docA' ? tokensA : tokensB;
    const span = findUniqueSpanInDoc(docTokens, a.spanText, `${draft.id}.${a.id}`);

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of a.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (PREUVE_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(docTokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: الكلمة "${rawWord}" غير موجودة (أو مكرّرة) داخل spanText "${a.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
    }

    return {
      id: a.id,
      texteAr: a.texteAr,
      sourceAttendue: a.sourceAttendue,
      span,
      acceptedWordIndexes,
      feedbackAr: a.feedbackAr,
    };
  });

  const shuffled = seededShuffle(built, draft.id);

  const enquete: DefiEnquete = {
    id: `${draft.id}-enq`,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    etapes: draft.enqueteEtapes,
  };

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    sanad: draft.sanad,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    affirmations: [shuffled[0], shuffled[1], shuffled[2]],
    regleOr: draft.regleOr,
    conseilTransfertAr: draft.conseilTransfertAr,
    enquete,
  };
}

function buildXRayForDoc(
  docText: string,
  affirmations: readonly AffirmationPreuveDoc[],
  docId: 'docA' | 'docB',
): SegmentXRayPreuve[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isProof = new Array<boolean>(tokens.length).fill(false);
  for (const aff of affirmations) {
    if (aff.sourceAttendue !== docId || !aff.span) continue;
    const lo = Math.max(0, aff.span[0]);
    const hi = Math.min(tokens.length - 1, aff.span[1]);
    for (let i = lo; i <= hi; i += 1) isProof[i] = true;
  }

  const segments: SegmentXRayPreuve[] = [];
  let curStart = 0;
  let curProof = isProof[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (isProof[i] !== curProof) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        kind: curProof ? 'proof' : 'fluff',
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curProof = isProof[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    kind: curProof ? 'proof' : 'fluff',
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}

export interface DocClauseSegment {
  index: number;
  start: number;
  end: number;
  wordIndexes: number[];
  text: string;
}

/**
 * تقسيم آمن لنصّ الوثيقة (أ) أو (ب) إلى جمل/مقاطع قابلة للنقر بنقرة واحدة:
 * - يحمي الأرقام العشرية (مثل 13.7, 8.1, 0.5) والاختصارات (و.إ.) من التقطيع الخاطئ.
 * - إن بقي النصّ في جملة واحدة طويلة (> 18 كلمة)، يُقسَم أيضًا عند «،» أو «بينما/أمّا/في حين/بعد»
 *   حتى يقدّم كل مقطع معطى تجريبيًا واضحًا (2 إلى 4 مقاطع).
 */
export function splitDocIntoClauses(docText: string): DocClauseSegment[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isDecimalOrAbbrev = (tok: SanadToken): boolean => {
    // يحمي مثل 13.7 أو و.إ.
    if (/\d\.\d/.test(tok.raw)) return true;
    if (/و\.إ\.?/.test(tok.raw)) return true;
    return false;
  };

  const endsStrongPunct = (tok: SanadToken): boolean => {
    if (isDecimalOrAbbrev(tok)) return false;
    return /[.؛:\n]$/.test(tok.raw);
  };

  const buildFromRanges = (ranges: Array<[number, number]>): DocClauseSegment[] =>
    ranges
      .filter(([a, b]) => b >= a)
      .map(([start, end], index) => {
        const wordIndexes: number[] = [];
        for (let k = start; k <= end; k += 1) wordIndexes.push(k);
        return {
          index,
          start,
          end,
          wordIndexes,
          text: tokens.slice(start, end + 1).map((t) => t.raw).join(' '),
        };
      });

  // المرحلة 1: التقطيع على علامات الجمل القوية
  const strongRanges: Array<[number, number]> = [];
  let segStart = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    if (endsStrongPunct(tokens[i]) && i < tokens.length - 1) {
      strongRanges.push([segStart, i]);
      segStart = i + 1;
    }
  }
  strongRanges.push([segStart, tokens.length - 1]);

  // المرحلة 2: إن كانت فقرة واحدة طويلة (> 18 كلمة) نُفصِل عند الفواصل/أدوات المقارنة
  const splitLongRange = ([lo, hi]: [number, number]): Array<[number, number]> => {
    if (hi - lo + 1 <= 18) return [[lo, hi]];
    const sub: Array<[number, number]> = [];
    let s = lo;
    for (let i = lo; i < hi; i += 1) {
      const tok = tokens[i];
      const nextTok = tokens[i + 1];
      const endsComma = /،$/.test(tok.raw);
      const nextIsContrast =
        nextTok &&
        /^(?:بينما|أما|أمّا|في|بعد)$/.test(nextTok.clean) &&
        !(nextTok.clean === 'في' && tokens[i + 2]?.clean !== 'حين');
      if ((endsComma || nextIsContrast) && i - s + 1 >= 4 && hi - i >= 4) {
        sub.push([s, i]);
        s = i + 1;
      }
    }
    sub.push([s, hi]);
    return sub;
  };

  let finalRanges: Array<[number, number]> = [];
  for (const r of strongRanges) {
    finalRanges.push(...splitLongRange(r));
  }
  // ضمان ألا ينقسم إلى شظايا صغيرة جدًا (كلمة أو كلمتين فقط) إلا عند الضرورة
  if (finalRanges.length > 1) {
    const merged: Array<[number, number]> = [];
    for (const r of finalRanges) {
      const len = r[1] - r[0] + 1;
      if (merged.length > 0 && len <= 2) {
        merged[merged.length - 1] = [merged[merged.length - 1][0], r[1]];
      } else {
        merged.push(r);
      }
    }
    if (merged.length > 1 && merged[0][1] - merged[0][0] + 1 <= 2) {
      merged.splice(0, 2, [merged[0][0], merged[1][1]]);
    }
    finalRanges = merged;
  }

  return buildFromRanges(finalRanges);
}

/**
 * تقييم دفعة واحدة بعد ضغط التلميذ على «تحقّق» (صمت تام قبل التحقّق).
 * السلّم الرسمي ONEC بالـ 0.25 ن: 0.50 ن لكلّ ادّعاء صحيح → الأقصى 1.50 ن (ok: score >= 1.5).
 */
export function evaluerPreuveDoc(
  defi: DefiPreuveDoc,
  reponses: readonly ReponsePreuveDocInput[],
): ResultatPreuveDoc {
  const details: DetailAffirmationPreuveDoc[] = [];
  const tokensA = tokenizeSanad(defi.docA);
  const tokensB = tokenizeSanad(defi.docB);

  for (let i = 0; i < 3; i += 1) {
    const aff = defi.affirmations[i];
    const rep = reponses[i] ?? null;
    const max = 0.5;

    if (aff.sourceAttendue === 'unproven') {
      const ok = rep !== null && rep.source === 'unproven';
      details.push({
        id: aff.id,
        ok,
        points: ok ? max : 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    // الادّعاء مثبَت في docA أو docB
    if (!rep || rep.source === 'unproven') {
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    if (rep.source !== aff.sourceAttendue) {
      const expectedAr = aff.sourceAttendue === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      const chosenAr = rep.source === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: `هذا المعطى صحيح لكنه يظهر في ${expectedAr} لا في ${chosenAr} — لا تستبق الوثيقة!`,
      });
      continue;
    }

    const docTokens = aff.sourceAttendue === 'docA' ? tokensA : tokensB;
    const selected = normalizeWordSelection(
      rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex,
    );
    const clausesCount = splitDocIntoClauses(
      aff.sourceAttendue === 'docA' ? defi.docA : defi.docB,
    ).length;
    const selRes = evaluerSelectionMots(
      docTokens,
      selected,
      aff.span ?? [0, 0],
      aff.acceptedWordIndexes ?? [],
      { unlimitedRange: true, maxRatio: clausesCount <= 1 ? 1 : 0.95 },
    );

    details.push({
      id: aff.id,
      ok: selRes.ok,
      points: selRes.ok ? max : 0,
      max,
      sourceAttendue: aff.sourceAttendue,
      diagnosticAr: selRes.ok
        ? aff.feedbackAr
        : (selRes.feedbackAr ?? 'اخترتَ الوثيقة الصحيحة لكنّ الدليل الدقيق مُضاء في العبارة المحدّدة.'),
    });
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 1.5;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
    xrayDocA: buildXRayForDoc(defi.docA, defi.affirmations, 'docA'),
    xrayDocB: buildXRayForDoc(defi.docB, defi.affirmations, 'docB'),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// M2 — «معادلة الاستدلال» (EquationRaisonnement) : 3 أقفال مستقلة 3 × 3 × 3
// ═══════════════════════════════════════════════════════════════════════════

export type SlotEquationId = 0 | 1 | 2;

export const EQUATION_STEP_TITLES: readonly [string, string, string] = [
  '① استغلال الشكل (أ)',
  '② استغلال الشكل (ب)',
  '③ الربط والجواب',
] as const;

export const EQUATION_STEP_POINTS: readonly [number, number, number] = [0.5, 0.75, 0.75] as const;

export const BADGE_PIEGE_BY_ERREUR: Record<Exclude<TypeErreurEnquete, 'correct'>, string> = {
  trop_tot: 'تسرّع من (ب)',
  raccourci: 'قفز فوق الآلية',
  contradiction: 'تناقض مع الوثيقة',
  validation_incomplete: 'مصادقة ناقصة',
  mauvaise_cible: 'هدف خاطئ',
  incomplet: 'تكرار بلا ربط',
};

export interface OptionEquationRaisonnement {
  texte: string;
  correct: boolean;
  typeErreur: TypeErreurEnquete;
  feedbackAr: string;
}

export interface EtapeEquationRaisonnement {
  index: SlotEquationId;
  titre: string;
  points: number;
  question: string;
  options: readonly [
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
  ];
  correctIndex: 0 | 1 | 2;
}

export interface EquationRaisonnement {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  etapes: readonly [
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
  ];
}

export interface DetailEtapeEquation {
  etape: SlotEquationId;
  titre: string;
  points: number;
  max: number;
  ok: boolean;
  /** عند الخطأ: وسم الفخّ فقط دون كشف الإجابة الصحيحة */
  badgePiegeAr?: string;
  /** عند الخطأ: تعليل الخطأ المختار فقط دون كشف نصّ الإجابة الصحيحة */
  diagnosticAr: string;
}

export interface ResultatEquationRaisonnement {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailEtapeEquation, DetailEtapeEquation, DetailEtapeEquation];
}

/**
 * بناء 3 أقفال مستقلة (3 × 3 × 3) من أي DefiEnquete (33/33)،
 * مع خلط حتمي للخيارات داخل كلّ قفل (seed = "${defi.id}:step:${i}") لكسر انحياز choix[0].
 */
export function buildEquationRaisonnement(defi: DefiEnquete): EquationRaisonnement {
  const etapes: EtapeEquationRaisonnement[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const rawEtape = defi.etapes[idx];
    const mapped: OptionEquationRaisonnement[] = rawEtape.choix.map((c) => ({
      texte: c.texte,
      correct: c.correct,
      typeErreur: c.correct ? 'correct' : (c.typeErreur ?? 'incomplet'),
      feedbackAr: c.correct
        ? 'صحيح ومستغلّ من وثيقته.'
        : (c.feedback ?? 'اختر الصياغة المستندة إلى وثيقتها دون قفز.'),
    }));

    const shuffled = seededShuffle(mapped, `${defi.id}#${i}#${rawEtape.question.length}`);
    const correctIndex = shuffled.findIndex((o) => o.correct) as 0 | 1 | 2;
    if (correctIndex < 0) {
      throw new Error(`[buildEquationRaisonnement] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
    }

    etapes.push({
      index: idx,
      titre: EQUATION_STEP_TITLES[idx],
      points: EQUATION_STEP_POINTS[idx],
      question: rawEtape.question,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      correctIndex,
    });
  }

  return {
    id: `eq-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    etapes: [etapes[0], etapes[1], etapes[2]],
  };
}

/**
 * تقييم الأقفال الثلاثة (/ 2.00، ok: score >= 2).
 * قاعدة مانعة للتسريب: عند الخطأ يُرجَع badgePiegeAr + feedback الخيار الخاطئ فقط،
 * ولا يُكشَف نصّ الإجابة الصحيحة أبدًا.
 */
export function evaluerEquationRaisonnement(
  eq: EquationRaisonnement,
  picks: readonly (number | null)[],
): ResultatEquationRaisonnement {
  const details: DetailEtapeEquation[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const etape = eq.etapes[idx];
    const pick = picks[i] ?? null;

    if (pick === null || pick < 0 || pick > 2) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR.incomplet,
        diagnosticAr: 'اختر إجابة لهذه المرحلة قبل التحقّق.',
      });
      continue;
    }

    const opt = etape.options[pick];
    if (opt.correct) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: etape.points,
        max: etape.points,
        ok: true,
        diagnosticAr: 'صحيح ومستغلّ من وثيقته.',
      });
    } else {
      const errKey: Exclude<TypeErreurEnquete, 'correct'> =
        opt.typeErreur === 'correct' ? 'incomplet' : opt.typeErreur;
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR[errKey],
        diagnosticAr: opt.feedbackAr,
      });
    }
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 2;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
  };
}

/** 3 جمل نموذجية نظيفة جاهزة للنسخ في ورقة البكالوريا. */
export function formatCopieBacModele(defi: DefiEnquete): readonly [string, string, string] {
  const bon0 = defi.etapes[0].choix.find((c) => c.correct)?.texte ?? '';
  const bon1 = defi.etapes[1].choix.find((c) => c.correct)?.texte ?? '';
  const bon2 = defi.etapes[2].choix.find((c) => c.correct)?.texte ?? '';
  return [`من الشكل (أ): ${bon0}`, `ومن الشكل (ب): ${bon1}`, `وبالربط: ${bon2}`];
}

// ═══════════════════════════════════════════════════════════════════════════
// M3 — «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) على 33/33 DefiEnquete
// ═══════════════════════════════════════════════════════════════════════════

export interface SegmentCorrecteurRaisonnement {
  id: string;
  etape: SlotEquationId;
  etapeLabel: string;
  texte: string;
  /** الخصم الرسمي إن كان المقطع خاطئًا (0 إذا سليم) */
  cout: number;
  typeErreur: TypeErreurEnquete;
  explicationAr: string;
}

export interface CorrecteurRaisonnementDefi {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  segments: readonly [
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
  ];
  noteReelle: number;
  notesProposees: readonly number[];
}

export interface ResultatCorrecteurRaisonnement {
  ok: boolean;
  score: number;
  maxScore: number;
  noteReelle: number;
  noteChoisie: number | null;
  segmentsExact: boolean;
  noteExacte: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

const NOTE_PROPOSITIONS_ALL: readonly number[] = [0.5, 0.75, 1.25, 1.5, 2] as const;

/**
 * محوّل نقي يحوّل أي DefiEnquete (33/33) إلى ورقة تلميذ جاهزة للتصحيح بالقلم الأحمر.
 * ينوّع حتميًا بين: ورقة سليمة (2.00/2)، خطأ واحد، وخطأين (أو وفق faultyMask إن مُرّر).
 */
export function buildCorrecteurFromEnquete(
  defi: DefiEnquete,
  faultyMask?: readonly [boolean, boolean, boolean],
): CorrecteurRaisonnementDefi {
  const seed = hashSeed(`cor-${defi.id}`);
  const isPerfect = hashSeed(`cor-ok:${defi.id}`) % 10 < 3;
  const subMode = hashSeed(`cor-sub:${defi.id}`) % 4;
  const mask: [boolean, boolean, boolean] = faultyMask
    ? [faultyMask[0], faultyMask[1], faultyMask[2]]
    : isPerfect
      ? [false, false, false]
      : subMode === 0
        ? [true, false, false]
        : subMode === 1
          ? [false, true, false]
          : subMode === 2
            ? [false, false, true]
            : [seed % 2 === 0, true, seed % 2 === 1];

  const segments: SegmentCorrecteurRaisonnement[] = [];
  for (let i = 0; i < 3; i += 1) {
    const etape = i as SlotEquationId;
    const e = defi.etapes[etape];
    if (!mask[etape]) {
      const bon = e.choix.find((c) => c.correct);
      if (!bon) throw new Error(`[buildCorrecteurFromEnquete] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: bon.texte,
        cout: 0,
        typeErreur: 'correct',
        explicationAr: 'مقطع سليم ومستغلّ من وثيقته.',
      });
    } else {
      const wrongs = e.choix.filter((c) => !c.correct);
      const picked = wrongs[(seed + i) % wrongs.length];
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: picked.texte,
        cout: EQUATION_STEP_POINTS[etape],
        typeErreur: picked.typeErreur ?? 'incomplet',
        explicationAr: picked.feedback ?? 'مقطع خاطئ يُفقد نقاط هذه المرحلة.',
      });
    }
  }

  const noteReelle = roundQuarter(
    Math.max(0, 2 - segments.reduce((s, seg) => s + seg.cout, 0)),
  );

  // دائمًا تتضمّن notesProposees القيمتين 2.00 وnoteReelle (ولا تتضمّن أبدًا 1.00 المستحيلة)
  const mandatory = new Set<number>([2, noteReelle]);
  const pool = NOTE_PROPOSITIONS_ALL.filter((n) => !mandatory.has(n));
  const needed = 4 - mandatory.size;
  const distractors = seededShuffle(pool, `notes-${defi.id}`).slice(0, needed);
  const notesProposees = [...mandatory, ...distractors].sort((a, b) => a - b);

  return {
    id: `cor-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    segments: [segments[0], segments[1], segments[2]],
    noteReelle,
    notesProposees,
  };
}

export const buildCorrecteurRaisonnement = buildCorrecteurFromEnquete;

/**
 * تقييم تصحيح التلميذ لورقة المحطّة 03 على سلّم /2.00:
 * - 2.00 ن (ok: true) إذا كانت المقاطع مطابقةً والنقطة المقدَّرة دقيقة.
 * - 1.00 ن (ok: false) إذا كانت المقاطع صحيحة لكن النقطة المقدَّرة غير مطابقة (تُفعّل الانتقام/المراجعة).
 * - 0.00 ن (ok: false) عند وجود خطأ مُهمَل أو إشارة كاذبة لمقطع سليم.
 */
export function evaluateCorrecteurRaisonnement(
  cor: CorrecteurRaisonnementDefi,
  selectedSegmentIds: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteurRaisonnement {
  const fautifs = cor.segments.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = declareParfaite ? [] : Array.from(new Set(selectedSegmentIds));
  const fauxPositifs = choisis.filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.includes(id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0;
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - cor.noteReelle) < 1e-9;

  const explications: string[] = [
    `نقطة المصحّح الرسمي: ${cor.noteReelle.toFixed(2)} / 2`,
    `تقديرك أنت: ${noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}`,
  ];

  for (const s of cor.segments) {
    if (s.cout > 0) explications.push(`−${s.cout.toFixed(2)} ن (${s.etapeLabel}): ${s.explicationAr}`);
  }
  if (cor.segments.every((s) => s.cout === 0) && segmentsExact && noteExacte) {
    explications.push('أحسنت: ورقة سليمة بالكامل (2.00 / 2) ولم تخترع خطأً غير موجود.');
  }
  if (fauxPositifs.length > 0) {
    explications.push('حدّدتَ مقطعًا سليمًا على أنّه خاطئ — تحقّق من كلّ وثيقة قبل الخصم.');
  }
  if (fautesManquees.length > 0) {
    explications.push('فاتك مقطع خاطئ يُنقِص العلامة الرسمية.');
  }

  const score = segmentsExact ? (noteExacte ? 2 : 1) : 0;
  return {
    ok: segmentsExact && noteExacte,
    score,
    maxScore: 2,
    noteReelle: cor.noteReelle,
    noteChoisie,
    segmentsExact,
    noteExacte,
    fauxPositifs,
    fautesManquees,
    explications,
  };
}
