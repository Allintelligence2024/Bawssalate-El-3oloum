// src/components/methodologie/sanadEngine.ts
// محرّك نقي لقراءة السند العلمي بعين متفوّق («اقرأ السند» — Lot S1-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

export type CleSanadId = 'domaine' | 'facteur' | 'objectif';

export const CLE_SANAD_ORDER: readonly CleSanadId[] = ['domaine', 'facteur', 'objectif'] as const;

export interface CleSanadSpec {
  id: CleSanadId;
  /** سؤال قصير يُعرض تحت النصّ الخام، مثال: «أين تقع الظاهرة؟ (المجال / الوحدة)» */
  inviteAr: string;
  /** وسم قصير للعدسة: «① المجال»، «② المتدخّل»، «③ الهدف» */
  badgeAr: string;
  /** تلميح لطيف عند الضغط على «وجّهني» (دون كشف الكلمة حرفيًا) */
  indiceAr: string;
  /** مجال شامل [start, end] لمؤشّرات الكلمات (0-based داخل tokenizeSanad(texteBrut)) */
  span: readonly [number, number];
  /** مؤشّرات الكلمات النووية المقبولة داخل هذا المجال (صفر كلمات أداة فارغة) */
  acceptedWordIndexes: readonly number[];
  /** خلاصة قصيرة تُعرض في بطاقة التركيب بعد التثبيت */
  resumeAr: string;
}

export interface PiegeDecorSanad {
  /** مؤشّرات كلمات الديكور الجذابة (مثل: «أوراق الشاي»، «الباحثون») */
  wordIndexes: readonly number[];
  /** توضيح هادئ في سطر واحد إذا اختار التلميذ هذه الكلمة */
  feedbackAr: string;
}

export interface DeductionPostSanad {
  questionAr: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  /** تغذية راجعة قصيرة لكل خيار من الخيارات الثلاثة */
  feedbacks: readonly [string, string, string];
}

export interface DefiSanad {
  id: string;
  unitId: string; // 'u1' .. 'u11'
  uniteLabel: string;
  titreCourt: string;
  /** فقرة خام أصيلة من تمرين باك (35 إلى 60 كلمة، 3–4 جمل، بلا علامات بصرية) */
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadSpec>;
  piegesDecor: readonly PiegeDecorSanad[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

export interface SanadToken {
  index: number;
  raw: string;
  clean: string;
  leadingPunct: string;
  trailingPunct: string;
}

export type SanadTapStatus = 'correct' | 'decor' | 'other_key' | 'miss';

export interface SanadTapResult {
  status: SanadTapStatus;
  cleId: CleSanadId;
  wordIndex: number;
  otherCleId?: CleSanadId;
  feedbackAr: string;
}

export interface SanadDeductionResult {
  correct: boolean;
  chosenIndex: 0 | 1 | 2;
  correctIndex: 0 | 1 | 2;
  feedbackAr: string;
}

export interface SanadScoreResult {
  scoreCles: number;
  maxCles: number;
  scoreDeduction: number;
  maxDeduction: number;
  scoreTotal: number;
  maxTotal: number;
  isMastered: boolean;
  clesValidees: CleSanadId[];
  clesManquees: CleSanadId[];
}

export interface SanadXRaySegment {
  start: number;
  end: number;
  cleId: CleSanadId | null;
  text: string;
  tokens: SanadToken[];
}

const LEAD_PUNCT_RE = /^([«»"'()[\]{}،؛:.؟!,;]+)/;
const TRAIL_PUNCT_RE = /([«»"'()[\]{}،؛:.؟!,;]+)$/;

/**
 * تقطيع النصّ الخام إلى كلمات مفهرسة (0-based) مع عزل علامات الترقيم المحيطة
 * حتى يطابق كل مؤشّر wordIndex نفس ترتيب split(/\s+/) تمامًا.
 */
export function tokenizeSanad(texteBrut: string): SanadToken[] {
  const trimmed = texteBrut.trim();
  if (!trimmed) return [];
  const parts = trimmed.split(/\s+/);
  return parts.map((raw, index) => {
    const leadMatch = LEAD_PUNCT_RE.exec(raw);
    const leadingPunct = leadMatch ? leadMatch[1] : '';
    const withoutLead = raw.slice(leadingPunct.length);
    const trailMatch = TRAIL_PUNCT_RE.exec(withoutLead);
    const trailingPunct = trailMatch ? trailMatch[1] : '';
    const clean = withoutLead.slice(0, withoutLead.length - trailingPunct.length);
    return { index, raw, clean, leadingPunct, trailingPunct };
  });
}

/** تطبيع بسيط لمقارنة النصوص العربية عند الاختبارات/الفحوص. */
export function normalizeSanadWord(word: string): string {
  return word
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // حذف التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export interface CleSanadDraft {
  id: CleSanadId;
  inviteAr: string;
  badgeAr: string;
  indiceAr: string;
  /** سلسلة كلمات متجاورة موجودة حرفيًا مرة واحدة داخل texteBrut */
  spanText: string;
  /** على الأقل كلمتان محوريتان (غير كلمات أداة) داخل spanText */
  acceptedWords: readonly string[];
  resumeAr: string;
}

export interface PiegeDecorDraft {
  /** كلمات ديكور جذابة موجودة داخل texteBrut وخارج الكلمات المقبولة */
  words: readonly string[];
  feedbackAr: string;
}

export interface SanadDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  titreCourt: string;
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadDraft>;
  piegesDecor: readonly PiegeDecorDraft[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

const SANAD_STOP_WORDS = new Set(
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

function findUniqueSpan(tokens: readonly SanadToken[], spanText: string, label: string): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiSanad] ${label}: spanText فارغ.`);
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
    throw new Error(`[buildDefiSanad] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(`[buildDefiSanad] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`);
  }
  return matches[0];
}

/**
 * بناء DefiSanad تلقائيًا دون حساب مؤشّرات يدوي:
 * يستخرج span وacceptedWordIndexes من النصّ العربي مباشرةً، ويرمي خطأ صريحًا عند أي خلل أو التباس.
 */
export function buildDefiSanad(draft: SanadDraft): DefiSanad {
  const tokens = tokenizeSanad(draft.texteBrut);
  if (tokens.length === 0) {
    throw new Error(`[buildDefiSanad] ${draft.id}: texteBrut فارغ.`);
  }

  const cles = {} as Record<CleSanadId, CleSanadSpec>;
  const spans: Array<{ id: CleSanadId; span: [number, number] }> = [];
  const acceptedAll = new Set<number>();

  for (const cleId of CLE_SANAD_ORDER) {
    const c = draft.cles[cleId];
    const span = findUniqueSpan(tokens, c.spanText, `${draft.id}.${cleId}`);
    spans.push({ id: cleId, span });

    if (c.acceptedWords.length < 2) {
      throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: يجب قبول كلمتين محوريتين على الأقل.`);
    }

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of c.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (SANAD_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.${cleId}: الكلمة "${rawWord}" غير موجودة داخل spanText "${c.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
      acceptedAll.add(foundIdx);
    }

    cles[cleId] = {
      id: cleId,
      inviteAr: c.inviteAr,
      badgeAr: c.badgeAr,
      indiceAr: c.indiceAr,
      span,
      acceptedWordIndexes,
      resumeAr: c.resumeAr,
    };
  }

  // منع تداخل أي نطاقين
  for (let i = 0; i < spans.length; i += 1) {
    for (let j = i + 1; j < spans.length; j += 1) {
      const [a0, a1] = spans[i].span;
      const [b0, b1] = spans[j].span;
      if (a0 <= b1 && b0 <= a1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}: تداخل بين ${spans[i].id} [${a0},${a1}] و${spans[j].id} [${b0},${b1}].`,
        );
      }
    }
  }

  // ① المجال يجب أن يسبق ③ الهدف دائمًا
  if (cles.domaine.span[1] >= cles.objectif.span[0]) {
    throw new Error(
      `[buildDefiSanad] ${draft.id}: domaine [${cles.domaine.span}] يجب أن يقع قبل objectif [${cles.objectif.span}].`,
    );
  }

  // تحويل فخاخ الديكور إلى مؤشّرات
  const piegesDecor: PiegeDecorSanad[] = draft.piegesDecor.map((p, pi) => {
    const wordIndexes: number[] = [];
    for (const rawWord of p.words) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      let foundIdx = -1;
      for (let i = 0; i < tokens.length; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !wordIndexes.includes(i) && !acceptedAll.has(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.piegesDecor[${pi}]: الكلمة "${rawWord}" غير موجودة أو تتداخل مع مفتاح صحيح.`,
        );
      }
      wordIndexes.push(foundIdx);
    }
    return { wordIndexes, feedbackAr: p.feedbackAr };
  });

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    titreCourt: draft.titreCourt,
    texteBrut: draft.texteBrut,
    cles,
    piegesDecor,
    deduction: draft.deduction,
    regleOr: draft.regleOr,
  };
}

export const MAX_HIGHLIGHT_WORDS = 6;
export const SANAD_MAX_RATIO = 0.45;
export type WordSelectionInput = number | readonly number[] | null | undefined;
export type SelectionMotsReason = 'empty' | 'too_long' | 'scattered' | 'too_broad' | 'miss' | 'ok';

export interface SelectionMotsOptions {
  /** وضع النطاق غير المحدود (Station 1): بلا سقف 6 كلمات، فقط مانع غش > maxRatio من النصّ. */
  unlimitedRange?: boolean;
  maxRatio?: number;
}

export interface SelectionMotsResult {
  ok: boolean;
  reason: SelectionMotsReason;
  selectedIndexes: number[];
  feedbackAr?: string;
}

export interface LectureSanadResult {
  tapResults: Record<CleSanadId, SanadTapResult>;
  deductionOk: boolean;
  deductionFeedbackAr: string;
  score: SanadScoreResult;
  errorsAr: string[];
}

/** تطبيع أي إدخال تحديد (كلمة واحدة أو مصفوفة كلمات أو null) إلى مصفوفة مرتّبة بلا تكرار. */
export function normalizeWordSelection(input: WordSelectionInput): number[] {
  if (input === null || input === undefined) return [];
  const rawList = typeof input === 'number' ? [input] : input;
  const seen = new Set<number>();
  for (const idx of rawList) {
    if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0) {
      seen.add(idx);
    }
  }
  return [...seen].sort((a, b) => a - b);
}

/** هل الكلمة أداة ربط/حرف جر غير دلالي؟ */
export function isSanadStopWord(word: string): boolean {
  return SANAD_STOP_WORDS.has(normalizeSanadWord(word));
}

/**
 * تقييم تحديد عبارة من 1 إلى 6 كلمات ضدّ مجال الدليل والكلمات النووية المقبولة.
 * قواعد مضادّة للغش: لا تشتّت، لا تحديد واسع خارج المجال (> 1 كلمة غير أداة)، و>= 1 كلمة نووية.
 */
export function evaluerSelectionMots(
  tokens: readonly SanadToken[],
  selectedInput: WordSelectionInput,
  span: readonly [number, number],
  acceptedWordIndexes: readonly number[],
  options?: SelectionMotsOptions,
): SelectionMotsResult {
  const selectedIndexes = normalizeWordSelection(selectedInput);

  if (selectedIndexes.length === 0) {
    return {
      ok: false,
      reason: 'empty',
      selectedIndexes,
      feedbackAr: 'حدّد كلمة أو عبارة من النصّ أولًا.',
    };
  }

  if (options?.unlimitedRange) {
    const ratio = selectedIndexes.length / Math.max(1, tokens.length);
    const maxRatio = options.maxRatio ?? SANAD_MAX_RATIO;
    if (ratio > maxRatio) {
      return {
        ok: false,
        reason: 'too_broad',
        selectedIndexes,
        feedbackAr: 'حدّدتَ معظم الفقرة — اختر الجملة أو العبارة المفتاحية فقط.',
      };
    }

    const acceptedSet = new Set(acceptedWordIndexes);
    const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
    if (!hitsCore) {
      return {
        ok: false,
        reason: 'miss',
        selectedIndexes,
      };
    }

    return {
      ok: true,
      reason: 'ok',
      selectedIndexes,
    };
  }

  if (selectedIndexes.length > MAX_HIGHLIGHT_WORDS) {
    return {
      ok: false,
      reason: 'too_long',
      selectedIndexes,
      feedbackAr: 'حدّدتَ أكثر من 6 كلمات — اختر عبارة دقيقة ومختصرة فقط.',
    };
  }

  if (selectedIndexes.length >= 2) {
    const minIdx = selectedIndexes[0];
    const maxIdx = selectedIndexes[selectedIndexes.length - 1];
    let hasBigGap = false;
    for (let k = 0; k < selectedIndexes.length - 1; k += 1) {
      if (selectedIndexes[k + 1] - selectedIndexes[k] > 3) {
        hasBigGap = true;
        break;
      }
    }
    if (maxIdx - minIdx + 1 > 8 || hasBigGap) {
      return {
        ok: false,
        reason: 'scattered',
        selectedIndexes,
        feedbackAr: 'اختر عبارة متّصلة (كلمات متجاورة) بدل كلمات متفرّقة في النص.',
      };
    }
  }

  const acceptedSet = new Set(acceptedWordIndexes);
  const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
  if (!hitsCore) {
    return {
      ok: false,
      reason: 'miss',
      selectedIndexes,
    };
  }

  let strayNonStopWords = 0;
  for (const idx of selectedIndexes) {
    const inSpan = idx >= span[0] && idx <= span[1];
    if (inSpan) continue;
    const tok = tokens[idx];
    if (!tok || !isSanadStopWord(tok.clean)) {
      strayNonStopWords += 1;
    }
  }

  if (strayNonStopWords > 1) {
    return {
      ok: false,
      reason: 'too_broad',
      selectedIndexes,
      feedbackAr: 'تظليلك يشمل كلمات خارج الدليل المطلوب — اجعله أدقّ حول العبارة المفتاحية.',
    };
  }

  return {
    ok: true,
    reason: 'ok',
    selectedIndexes,
  };
}

/** تقييم لمسة أو عبارة (1–6 كلمات) على السند بالنسبة للمفتاح النشط (متوافق مع الاستخدام القديم). */
export function evaluateSanadTap(
  defi: DefiSanad,
  cleId: CleSanadId,
  wordInput: WordSelectionInput,
): SanadTapResult {
  const cle = defi.cles[cleId];
  const tokens = tokenizeSanad(defi.texteBrut);
  const selected = normalizeWordSelection(wordInput);
  const wordIndex = selected[0] ?? -1;

  const selEval = evaluerSelectionMots(tokens, selected, cle.span, cle.acceptedWordIndexes, {
    unlimitedRange: true,
  });
  const spanLen = cle.span[1] - cle.span[0] + 1;
  if (selEval.ok && selected.length > spanLen + 5) {
    for (const otherId of CLE_SANAD_ORDER) {
      if (otherId === cleId) continue;
      const other = defi.cles[otherId];
      if (selected.some((idx) => other.acceptedWordIndexes.includes(idx))) {
        return {
          status: 'miss',
          cleId,
          wordIndex,
          otherCleId: otherId,
          feedbackAr: 'حدّدتَ جزءًا واسعًا يتداخل مع مفتاح آخر — اجعل العبارة أدقّ.',
        };
      }
    }
  }
  if (selEval.ok) {
    return {
      status: 'correct',
      cleId,
      wordIndex,
      feedbackAr: cle.resumeAr,
    };
  }

  if (selEval.reason === 'too_long' || selEval.reason === 'scattered' || selEval.reason === 'too_broad') {
    return {
      status: 'miss',
      cleId,
      wordIndex,
      feedbackAr: selEval.feedbackAr ?? cle.indiceAr,
    };
  }

  for (const piege of defi.piegesDecor) {
    if (selected.some((idx) => piege.wordIndexes.includes(idx))) {
      return {
        status: 'decor',
        cleId,
        wordIndex,
        feedbackAr: piege.feedbackAr,
      };
    }
  }

  for (const otherId of CLE_SANAD_ORDER) {
    if (otherId === cleId) continue;
    const other = defi.cles[otherId];
    if (selected.some((idx) => other.acceptedWordIndexes.includes(idx))) {
      return {
        status: 'other_key',
        cleId,
        wordIndex,
        otherCleId: otherId,
        feedbackAr: `هذه الكلمة تخصّ «${other.badgeAr}» وليس «${cle.badgeAr}».`,
      };
    }
  }

  return {
    status: 'miss',
    cleId,
    wordIndex,
    feedbackAr: cle.indiceAr,
  };
}

/** تقييم كامل لقراءة السند يدعم الكلمة الواحدة والعبارات من 1 إلى 6 كلمات لكلّ عدسة. */
export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: Record<CleSanadId, WordSelectionInput>,
  deductionIdx: 0 | 1 | 2,
): LectureSanadResult {
  const tapResults = {} as Record<CleSanadId, SanadTapResult>;
  const foundCles: CleSanadId[] = [];
  const errorsAr: string[] = [];

  for (const cleId of CLE_SANAD_ORDER) {
    const r = evaluateSanadTap(defi, cleId, picks[cleId]);
    tapResults[cleId] = r;
    if (r.status === 'correct') {
      foundCles.push(cleId);
    } else {
      errorsAr.push(`${defi.cles[cleId].badgeAr}: ${r.feedbackAr}`);
    }
  }

  const ded = evaluateSanadDeduction(defi, deductionIdx);
  if (!ded.correct) {
    errorsAr.push(`الاستنتاج: ${ded.feedbackAr}`);
  }

  const score = computeSanadScore({
    foundCles,
    wrongTaps: 0,
    deductionCorrect: ded.correct,
  });

  return {
    tapResults,
    deductionOk: ded.correct,
    deductionFeedbackAr: ded.feedbackAr,
    score,
    errorsAr,
  };
}

/** تقييم اختيار الاستنتاج القصير بعد استخراج المفاتيح الثلاثة. */
export function evaluateSanadDeduction(
  defi: DefiSanad,
  chosenIndex: 0 | 1 | 2,
): SanadDeductionResult {
  const correctIndex = defi.deduction.correctIndex;
  const correct = chosenIndex === correctIndex;
  return {
    correct,
    chosenIndex,
    correctIndex,
    feedbackAr: defi.deduction.feedbacks[chosenIndex],
  };
}

/**
 * حساب النقطة الرسمية بالـ 0.25 ن (أقصاها 1.00 ن = 0.75 للمفاتيح + 0.25 للاستنتاج).
 * صارم ضد النقر العشوائي: كل لمسة خاطئة تخصم 0.25 ن من رصيد المفاتيح (دون النزول تحت 0).
 */
export function computeSanadScore(params: {
  foundCles: readonly CleSanadId[];
  wrongTaps: number;
  deductionCorrect: boolean;
}): SanadScoreResult {
  const uniqueFound = new Set(params.foundCles);
  const clesValidees = CLE_SANAD_ORDER.filter((id) => uniqueFound.has(id));
  const clesManquees = CLE_SANAD_ORDER.filter((id) => !uniqueFound.has(id));
  const penaltyCount = Math.max(0, Math.floor(params.wrongTaps));

  const maxCles = 0.75;
  const scoreCles = roundQuarter(Math.max(0, clesValidees.length * 0.25 - penaltyCount * 0.25));
  const maxDeduction = 0.25;
  const scoreDeduction = params.deductionCorrect ? 0.25 : 0;
  const maxTotal = roundQuarter(maxCles + maxDeduction);
  const scoreTotal = roundQuarter(scoreCles + scoreDeduction);

  return {
    scoreCles,
    maxCles,
    scoreDeduction,
    maxDeduction,
    scoreTotal,
    maxTotal,
    isMastered: scoreTotal === maxTotal,
    clesValidees,
    clesManquees,
  };
}

/**
 * تقسيم السند إلى مقاطع متجاورة لتلوين نطاقات الأشعة السينية (Rayon X)
 * للمفاتيح المفعّلة فقط دون أي حقن HTML.
 */
export function buildSanadXRaySegments(
  defi: DefiSanad,
  activeCles: readonly CleSanadId[],
): SanadXRaySegment[] {
  const tokens = tokenizeSanad(defi.texteBrut);
  if (tokens.length === 0) return [];

  const activeSet = new Set(activeCles);
  const ownerByToken: Array<CleSanadId | null> = new Array(tokens.length).fill(null);

  for (const cleId of CLE_SANAD_ORDER) {
    if (!activeSet.has(cleId)) continue;
    const [start, end] = defi.cles[cleId].span;
    const lo = Math.max(0, start);
    const hi = Math.min(tokens.length - 1, end);
    for (let i = lo; i <= hi; i += 1) {
      if (ownerByToken[i] === null) ownerByToken[i] = cleId;
    }
  }

  const segments: SanadXRaySegment[] = [];
  let curStart = 0;
  let curOwner = ownerByToken[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (ownerByToken[i] !== curOwner) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        cleId: curOwner,
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curOwner = ownerByToken[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    cleId: curOwner,
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}
