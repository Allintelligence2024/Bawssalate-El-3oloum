// src/components/methodologie/syntheseEngine.ts
// محرّك نقي للمحطّة 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (Lot S4-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

// ═══════════════════════════════════════════════════════════════════════════
// أدوات تجزئة وخلط حتمية (FNV-1a 32-bit)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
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

// ═══════════════════════════════════════════════════════════════════════════
// الأنواع الرسمية
// ═══════════════════════════════════════════════════════════════════════════

export type LayoutSchemaBilan = 'parallel' | 'compartments';
export type SchemaSlotId = 's1' | 's2' | 's3' | 's4';
export type TexteBlankId = 't1' | 't2' | 't3' | 't4';

export const SCHEMA_SLOT_IDS: readonly SchemaSlotId[] = ['s1', 's2', 's3', 's4'] as const;
export const TEXTE_BLANK_IDS: readonly TexteBlankId[] = ['t1', 't2', 't3', 't4'] as const;

export interface NoeudSchemaFixe {
  kind: 'fixed';
  texteAr: string; // court pour mobile 390px : <= 42 caractères
  flecheAvant?: string; // étiquette courte sur la flèche entrante (optionnel, <= 24 car.)
  blocage?: boolean; // true = flèche/symbole rouge ⊥ (inhibition / rupture)
}

export interface NoeudSchemaSlot {
  kind: 'slot';
  slotId: SchemaSlotId;
  expectedChipId: string;
  flecheAvant?: string;
  blocage?: boolean;
}

export type NoeudSchema = NoeudSchemaFixe | NoeudSchemaSlot;

export interface BrancheSchema {
  id: string;
  titreAr: string;
  ton: 'normal' | 'alerte' | 'compartimentA' | 'compartimentB';
  noeuds: readonly NoeudSchema[]; // 4 à 5 nœuds par branche → 8 à 10 boîtes au total
}

export interface EtiquetteBanque {
  id: string;
  texteAr: string; // 2 à 5 mots, <= 34 caractères pour tenir dans une case mobile 170px
  estPiege: boolean;
  /** Obligatoire si estPiege === true : explication calme en 1 phrase ONEC */
  feedbackPiegeAr?: string;
}

export interface SchemaBilanSpec {
  layout: LayoutSchemaBilan;
  titreScientifique: string;
  /** Optionnel en mode `parallel` : boîte commune en haut reliant les 2 colonnes */
  noeudCommun?: string;
  /** Optionnel en mode `compartments` : flèche d'échange entre Compartiment 1 et Compartiment 2 */
  lienEntreCompartiments?: string;
  branches: readonly [BrancheSchema, BrancheSchema];
  /** Exactement 7 étiquettes : 4 attendues (s1..s4) + 3 pièges crédibles */
  banqueEtiquettes: readonly EtiquetteBanque[];
}

export interface ParagrapheCorpsSpec {
  /** Étiquette liant explicitement ce paragraphe à sa branche/compartiment du schéma */
  etiquetteBrancheAr: string;
  /** Texte court (2–3 phrases) contenant des marqueurs {{t1}}..{{t4}} */
  templateAr: string;
}

export interface TexteScientifiqueSpec {
  consigneCourte: string;
  introDebut: string;
  /** 3 formulations de « المشكل العلمي » de longueurs équilibrées (maxLen/minLen <= 1.65) */
  problemes: readonly [string, string, string];
  correctProblemeIndex: 0 | 1 | 2;
  problemeFeedbacks: readonly [string, string, string];
  /** Exactement 2 paragraphes dans العرض : 1 par branche/compartiment du schéma */
  paragraphes: readonly [ParagrapheCorpsSpec, ParagrapheCorpsSpec];
  /** Conclusion courte (1–2 phrases) répondant au problème (peut contenir {{t4}}) */
  conclusionTemplateAr: string;
  /** Map exacte des 4 trous t1..t4 vers l'id du terme attendu dans banqueMots */
  expectedBlanks: Record<TexteBlankId, string>;
  /** Exactement 7 termes courts ONEC : 4 attendus + 3 pièges crédibles */
  banqueMots: readonly EtiquetteBanque[];
}

export interface DefiSynthese {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  titreCourt: string;
  schema: SchemaBilanSpec;
  texte: TexteScientifiqueSpec;
  regleOr: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// نتائج التقييم والخلط
// ═══════════════════════════════════════════════════════════════════════════

export interface ShuffledProblemes {
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  feedbacks: readonly [string, string, string];
}

export interface DetailSchemaSlot {
  slotId: SchemaSlotId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface ResultatSchemaBilan {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot];
}

export type TemplateSegment =
  | { kind: 'text'; text: string }
  | { kind: 'blank'; blankId: TexteBlankId };

export interface DetailTexteBlank {
  blankId: TexteBlankId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface TexteCompletModele {
  introduction: string;
  paragraphe1: string;
  paragraphe2: string;
  conclusion: string;
}

export interface ResultatTexteScientifique {
  scoreProbleme: number;
  maxProbleme: number;
  problemeOk: boolean;
  problemeFeedbackAr: string;
  scoreBlanks: number;
  maxBlanks: number;
  score: number;
  maxScore: number;
  ok: boolean;
  detailsBlanks: readonly [
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
  ];
  texteCompletModele: TexteCompletModele;
}

// ═══════════════════════════════════════════════════════════════════════════
// الدوال النقية المصدّرة
// ═══════════════════════════════════════════════════════════════════════════

export function getShuffledSchemaChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.schema.banqueEtiquettes, `${defi.id}:schema`);
}

export function getShuffledTexteChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.texte.banqueMots, `${defi.id}:texte`);
}

export function getShuffledProblemes(defi: DefiSynthese): ShuffledProblemes {
  const packed = [0, 1, 2].map((i) => ({
    option: defi.texte.problemes[i],
    feedback: defi.texte.problemeFeedbacks[i],
    correct: i === defi.texte.correctProblemeIndex,
  }));
  const shuffled = seededShuffle(packed, `${defi.id}:problemes`);
  const correctIndex = shuffled.findIndex((x) => x.correct) as 0 | 1 | 2;
  return {
    options: [shuffled[0].option, shuffled[1].option, shuffled[2].option],
    correctIndex,
    feedbacks: [shuffled[0].feedback, shuffled[1].feedback, shuffled[2].feedback],
  };
}

function collectSchemaSlots(defi: DefiSynthese): Record<SchemaSlotId, string> {
  const map = {} as Partial<Record<SchemaSlotId, string>>;
  for (const br of defi.schema.branches) {
    for (const n of br.noeuds) {
      if (n.kind === 'slot') {
        map[n.slotId] = n.expectedChipId;
      }
    }
  }
  return map as Record<SchemaSlotId, string>;
}

/**
 * تقييم المخطّط التحصيلي (الخطوة 1): +0.50 ن لكلّ خانة صحيحة (s1..s4) → الأقصى 2.00 ن.
 */
export function evaluerSchemaBilan(
  defi: DefiSynthese,
  placements: Record<SchemaSlotId, string | null>,
): ResultatSchemaBilan {
  const chipById = new Map(defi.schema.banqueEtiquettes.map((c) => [c.id, c]));
  const expectedBySlot = collectSchemaSlots(defi);
  const details: DetailSchemaSlot[] = [];

  for (const slotId of SCHEMA_SLOT_IDS) {
    const expectedChipId = expectedBySlot[slotId];
    const expectedTexteAr = chipById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[slotId] ?? null;

    if (!placedChipId) {
      details.push({
        slotId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'خانة فارغة — اختر العبارة المناسبة من البنك.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      details.push({
        slotId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'صحيح ومطابق لموضعه في المخطّط.',
      });
      continue;
    }

    const chip = chipById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذه العبارة فخّ غير صحيح علميًا في هذا المخطّط.')
      : 'هذه العبارة صحيحة لكنها تنتمي إلى موضع آخر في المخطّط.';

    details.push({
      slotId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  return {
    score,
    maxScore: 2,
    ok: score >= 2,
    details: [details[0], details[1], details[2], details[3]],
  };
}

const BLANK_MARKER_RE = /(\{\{t[1-4]\}\})/g;

/** تقطيع القالب النصّي إلى مقاطع نصّ وفراغات {{t1}}..{{t4}} بلا أي حقن HTML. */
export function parseTemplateSegments(templateAr: string): TemplateSegment[] {
  const parts = templateAr.split(BLANK_MARKER_RE);
  const segments: TemplateSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    const match = /^\{\{(t[1-4])\}\}$/.exec(part);
    if (match) {
      segments.push({ kind: 'blank', blankId: match[1] as TexteBlankId });
    } else {
      segments.push({ kind: 'text', text: part });
    }
  }
  return segments;
}

function fillTemplate(
  templateAr: string,
  expectedBlanks: Record<TexteBlankId, string>,
  wordById: Map<string, EtiquetteBanque>,
): string {
  return parseTemplateSegments(templateAr)
    .map((seg) =>
      seg.kind === 'text' ? seg.text : (wordById.get(expectedBlanks[seg.blankId])?.texteAr ?? ''),
    )
    .join('');
}

/**
 * تقييم النصّ العلمي (الخطوة 2):
 * +1.00 ن للمشكل العلمي الصحيح (مقارنة بـ getShuffledProblemes(defi).correctIndex)
 * +0.50 ن لكلّ مصطلح علمي صحيح (t1..t4) → الأقصى 3.00 ن.
 */
export function evaluerTexteScientifique(
  defi: DefiSynthese,
  problemeIdx: number | null,
  placements: Record<TexteBlankId, string | null>,
): ResultatTexteScientifique {
  const shuffledProb = getShuffledProblemes(defi);
  const problemeOk = problemeIdx !== null && problemeIdx === shuffledProb.correctIndex;
  const scoreProbleme = problemeOk ? 1 : 0;
  const problemeFeedbackAr =
    problemeIdx !== null && problemeIdx >= 0 && problemeIdx <= 2
      ? shuffledProb.feedbacks[problemeIdx]
      : 'اختر صياغة المشكل العلمي المناسبة قبل التحقّق.';

  const wordById = new Map(defi.texte.banqueMots.map((w) => [w.id, w]));
  const detailsBlanks: DetailTexteBlank[] = [];

  for (const blankId of TEXTE_BLANK_IDS) {
    const expectedChipId = defi.texte.expectedBlanks[blankId];
    const expectedTexteAr = wordById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[blankId] ?? null;

    if (!placedChipId) {
      detailsBlanks.push({
        blankId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'فراغ غير مملوء — اختر المصطلح العلمي المناسب.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      detailsBlanks.push({
        blankId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'مصطلح دقيق في موضعه العلمي.',
      });
      continue;
    }

    const chip = wordById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذا المصطلح فخّ غير مناسب علميًا في هذا الموضع.')
      : 'هذا المصطلح صحيح لكنه يخصّ فراغًا آخر في النصّ العلمي.';

    detailsBlanks.push({
      blankId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const scoreBlanks = roundQuarter(detailsBlanks.reduce((s, d) => s + d.points, 0));
  const score = roundQuarter(scoreProbleme + scoreBlanks);

  const texteCompletModele: TexteCompletModele = {
    introduction: `${defi.texte.introDebut} ${shuffledProb.options[shuffledProb.correctIndex]}`,
    paragraphe1: fillTemplate(defi.texte.paragraphes[0].templateAr, defi.texte.expectedBlanks, wordById),
    paragraphe2: fillTemplate(defi.texte.paragraphes[1].templateAr, defi.texte.expectedBlanks, wordById),
    conclusion: fillTemplate(defi.texte.conclusionTemplateAr, defi.texte.expectedBlanks, wordById),
  };

  return {
    scoreProbleme,
    maxProbleme: 1,
    problemeOk,
    problemeFeedbackAr,
    scoreBlanks,
    maxBlanks: 2,
    score,
    maxScore: 3,
    ok: score >= 3,
    detailsBlanks: [detailsBlanks[0], detailsBlanks[1], detailsBlanks[2], detailsBlanks[3]],
    texteCompletModele,
  };
}
