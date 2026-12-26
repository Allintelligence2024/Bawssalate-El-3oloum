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
export type TitreSlotId = 't1' | 't2' | 't3';
export type TexteBlankId = 't1' | 't2' | 't3' | 't4';

export const SCHEMA_SLOT_IDS: readonly SchemaSlotId[] = ['s1', 's2', 's3', 's4'] as const;
export const TITRE_SLOT_IDS: readonly TitreSlotId[] = ['t1', 't2', 't3'] as const;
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

export interface DetailTitreSlot {
  slotId: TitreSlotId;
  ok: boolean;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface ResultatTitreSchema {
  ok: boolean;
  points: number;
  maxPoints: number;
  titreOfficiel: string;
  diagnosticAr: string;
  details: readonly [DetailTitreSlot, DetailTitreSlot, DetailTitreSlot];
}

export interface DefiTitreSchema {
  titreOfficiel: string;
  blocsAttendus: Record<TitreSlotId, string>;
  expectedChipIds: Record<TitreSlotId, string>;
  /** 6 puces mélangées de façon déterministe : 3 justes + 3 pièges ONEC. */
  banqueChips: readonly EtiquetteBanque[];
}

export interface ResultatSchemaBilan {
  score: number;
  scoreBoxes: number;
  maxScoreBoxes: number;
  scoreTitre: number;
  maxScoreTitre: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot];
  titreResultat?: ResultatTitreSchema;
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

const TITRE_NATURE_PREFIX = 'مخطّط تحصيلي';

const TITRE_NATURE_TRAPS: readonly string[] = [
  'رسم تخطيطي تفسيري',
  'منحنى بياني تجريبي',
  'نصّ علمي ملخّص',
];

const TITRE_VAGUE_TRAPS: readonly string[] = [
  'يوضّح التجربة ونتائجها',
  'يشرح الدرس بصفة عامة',
  'يعرض معطيات الوثيقة فقط',
];

const TITRE_FALLBACK_HORS_SUJET: ReadonlyArray<{ unitId: string; texteAr: string }> = [
  { unitId: 'u1', texteAr: 'آلية التعبير المورّثي بين النواة والهيولى' },
  { unitId: 'u2', texteAr: 'البنية الفراغية وروابط الجذور R للبروتين' },
  { unitId: 'u3', texteAr: 'التخصّص النوعي للموقع الفعّال الإنزيمي' },
  { unitId: 'u4', texteAr: 'تكاثر وتمايز الخلايا اللمفاوية LTc وLB' },
  { unitId: 'u5', texteAr: 'إدماج الرسائل المشبكية على مستوى العصبون' },
  { unitId: 'u6', texteAr: 'التفاعلات الكيميوضوئية وإنتاج NADPH,H⁺' },
  { unitId: 'u7', texteAr: 'الفسفرة التأكسدية وتدرّج البروتونات H⁺' },
  { unitId: 'u9', texteAr: 'تناظر الشرائط المغناطيسية حول الظهرة' },
  { unitId: 'u10', texteAr: 'انتشار الموجتين الزلزاليتين P وS في العمق' },
  { unitId: 'u11', texteAr: 'تشكّل الجذر القشري تحت السلسلة الجبلية' },
];

function hasBalancedParens(s: string): boolean {
  let depth = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '(') depth += 1;
    else if (s[i] === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

/**
 * découpe le reste du titre (après « مخطّط تحصيلي ») en 2 blocs propres sans casser
 * les mots, les parenthèses ni les expressions chimiques/numériques.
 */
function splitRestIntoTwoBalancedBlocks(rest: string): [string, string] {
  const cleaned = rest.trim().replace(/[.\u06D4]+$/g, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    const mid = Math.ceil(cleaned.length / 2);
    return [cleaned.slice(0, mid).trim(), cleaned.slice(mid).trim()];
  }

  // Calcul des indices de coupure valides (parenthèses équilibrées et pas juste après un opérateur/préfixe court)
  const totalLen = cleaned.length;
  const target = totalLen / 2;
  let bestSplit = -1;
  let bestDist = Number.POSITIVE_INFINITY;

  const isUnsafeJoiner = (w: string) =>
    w === '=' || w === '+' || w === '-' || w === '–' || w === 'لـ' || w === 'الـ' || w === 'و' || w === 'أو' || w === 'في' || w === 'من' || w === 'على' || w === 'إلى' || w === 'عند';

  let cursor = 0;
  for (let i = 0; i < words.length - 1; i += 1) {
    cursor += words[i].length + (i > 0 ? 1 : 0);
    const left = words.slice(0, i + 1).join(' ');
    const right = words.slice(i + 1).join(' ');
    if (left.length < 6 || right.length < 6) continue;
    if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
    const prevWord = words[i];
    const nextWord = words[i + 1];
    if (isUnsafeJoiner(prevWord) || nextWord === '=' || nextWord === '+' || /^[0-9]+$/.test(nextWord)) continue;
    const dist = Math.abs(cursor - target);
    if (dist < bestDist) {
      bestDist = dist;
      bestSplit = i + 1;
    }
  }

  if (bestSplit === -1) {
    // Secours: ignorer la préférence prépositionnelle mais garder les parenthèses équilibrées
    for (let i = 0; i < words.length - 1; i += 1) {
      const left = words.slice(0, i + 1).join(' ');
      const right = words.slice(i + 1).join(' ');
      if (left.length < 6 || right.length < 6) continue;
      if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
      const dist = Math.abs(left.length - target);
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = i + 1;
      }
    }
  }

  if (bestSplit === -1) {
    bestSplit = Math.max(1, Math.floor(words.length / 2));
  }

  return [
    words.slice(0, bestSplit).join(' ').trim(),
    words.slice(bestSplit).join(' ').trim(),
  ];
}

/**
 * بنّاء عنوان المخطّط التحصيلي الحتمي (FNV-1a) على 100% من تحدّيات المحطّة 04 دون تعديل ملفات البيانات.
 * ينتج 3 كتل صحيحة (t1..t3) + 3 فخاخ منهجية ONEC (6 بطاقات مخلوطة).
 */
export function construireDefiTitreSchema(
  defi: DefiSynthese,
  corpus?: readonly DefiSynthese[],
): DefiTitreSchema {
  const raw = defi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
  const hasPrefix = raw.startsWith(TITRE_NATURE_PREFIX);
  const t1 = hasPrefix ? TITRE_NATURE_PREFIX : (raw.split(/\s+/).slice(0, 2).join(' ') || TITRE_NATURE_PREFIX);
  const rest = hasPrefix ? raw.slice(TITRE_NATURE_PREFIX.length).trim() : raw.slice(t1.length).trim();
  const [t2, t3] = splitRestIntoTwoBalancedBlocks(rest);

  const seed = hashSeed(`${defi.id}:titre`);
  const natureTrap = TITRE_NATURE_TRAPS[seed % TITRE_NATURE_TRAPS.length];
  const vagueTrap = TITRE_VAGUE_TRAPS[(seed >>> 3) % TITRE_VAGUE_TRAPS.length];

  const existingTexts = new Set([t1, t2, t3, natureTrap, vagueTrap]);

  let horsSujetText = '';
  if (corpus && corpus.length > 0) {
    const others = corpus.filter((d) => d.unitId !== defi.unitId);
    if (others.length > 0) {
      for (let attempt = 0; attempt < others.length; attempt += 1) {
        const candDefi = others[(seed + attempt * 7) % others.length];
        const candRaw = candDefi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
        const candRest = candRaw.startsWith(TITRE_NATURE_PREFIX)
          ? candRaw.slice(TITRE_NATURE_PREFIX.length).trim()
          : candRaw;
        const [c2, c3] = splitRestIntoTwoBalancedBlocks(candRest);
        const pick = (attempt + (seed % 2)) % 2 === 0 ? c2 : c3;
        if (pick.length >= 6 && hasBalancedParens(pick) && !existingTexts.has(pick)) {
          horsSujetText = pick;
          break;
        }
      }
    }
  }
  if (!horsSujetText) {
    const fallbacks = TITRE_FALLBACK_HORS_SUJET.filter(
      (f) => f.unitId !== defi.unitId && !existingTexts.has(f.texteAr),
    );
    horsSujetText = (fallbacks[seed % Math.max(1, fallbacks.length)] ?? TITRE_FALLBACK_HORS_SUJET[0]).texteAr;
  }

  const chips: EtiquetteBanque[] = [
    { id: `${defi.id}:t1`, texteAr: t1, estPiege: false },
    { id: `${defi.id}:t2`, texteAr: t2, estPiege: false },
    { id: `${defi.id}:t3`, texteAr: t3, estPiege: false },
    {
      id: `${defi.id}:trap-nature`,
      texteAr: natureTrap,
      estPiege: true,
      feedbackPiegeAr:
        'في منهجية الباكالوريا ONEC، يُعنَوَن المخطّط الشامل بعبارة «مخطّط تحصيلي» وليس رسمًا أو منحنى أو نصًّا.',
    },
    {
      id: `${defi.id}:trap-vague`,
      texteAr: vagueTrap,
      estPiege: true,
      feedbackPiegeAr:
        'صياغة عامة غير علمية؛ يجب أن يسمّي عنوان المخطّط الظاهرة البيولوجية أو الجيولوجية بدقّة.',
    },
    {
      id: `${defi.id}:trap-hors`,
      texteAr: horsSujetText,
      estPiege: true,
      feedbackPiegeAr:
        'هذه العبارة تخصّ وحدةً أو ظاهرةً أخرى ولا تطابق معطيات المخطّط التحصيلي الحالي.',
    },
  ];

  return {
    titreOfficiel: `${t1} ${t2} ${t3}`,
    blocsAttendus: { t1, t2, t3 },
    expectedChipIds: {
      t1: `${defi.id}:t1`,
      t2: `${defi.id}:t2`,
      t3: `${defi.id}:t3`,
    },
    banqueChips: seededShuffle(chips, `${defi.id}:titre-chips`),
  };
}

/**
 * تقييم المخطّط التحصيلي (الخطوة 1):
 * +0.50 ن لكلّ خانة صحيحة (s1..s4) + 0.50 ن لعنوان المخطّط (t1..t3) → الأقصى 2.50 ن.
 */
export function evaluerSchemaBilan(
  defi: DefiSynthese,
  placements: Record<SchemaSlotId, string | null>,
  titrePlacements?: Record<TitreSlotId, string | null>,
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

  const scoreBoxes = roundQuarter(details.reduce((s, d) => s + d.points, 0));

  let titreResultat: ResultatTitreSchema | undefined;
  if (titrePlacements !== undefined) {
    const titreDefi = construireDefiTitreSchema(defi);
    const titreChipById = new Map(titreDefi.banqueChips.map((c) => [c.id, c]));
    const titreDetails: DetailTitreSlot[] = [];
    let firstTrapFeedback = '';

    for (const slotId of TITRE_SLOT_IDS) {
      const expectedChipId = titreDefi.expectedChipIds[slotId];
      const expectedTexteAr = titreDefi.blocsAttendus[slotId];
      const placedChipId = titrePlacements[slotId] ?? null;

      if (!placedChipId) {
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId: null,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'مقطع فارغ من العنوان.',
        });
      } else if (placedChipId === expectedChipId) {
        titreDetails.push({
          slotId,
          ok: true,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'صحيح وفي ترتيبه.',
        });
      } else {
        const chip = titreChipById.get(placedChipId);
        const fb = chip?.estPiege
          ? (chip.feedbackPiegeAr ?? 'هذا المقطع فخّ منهجي غير مناسب لعنوان المخطّط.')
          : 'مقطع صحيح لكنه في موضع آخر من ترتيب العنوان.';
        if (!firstTrapFeedback && chip?.estPiege) firstTrapFeedback = fb;
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: fb,
        });
      }
    }

    const titreOk = titreDetails.every((d) => d.ok);
    const diagnosticAr = titreOk
      ? 'عنوان علمي كامل ومطابق لمنهجية الباكالوريا.'
      : firstTrapFeedback || titreDetails.find((d) => !d.ok)?.diagnosticAr || 'أعد ترتيب مقاطع العنوان العلمي بدقّة.';

    titreResultat = {
      ok: titreOk,
      points: titreOk ? 0.5 : 0,
      maxPoints: 0.5,
      titreOfficiel: titreDefi.titreOfficiel,
      diagnosticAr,
      details: [titreDetails[0], titreDetails[1], titreDetails[2]],
    };
  }

  const scoreTitre = titreResultat?.points ?? 0;
  const maxScoreTitre = titreResultat ? 0.5 : 0;
  const maxScoreBoxes = 2;
  const maxScore = roundQuarter(maxScoreBoxes + maxScoreTitre);
  const score = roundQuarter(scoreBoxes + scoreTitre);

  return {
    score,
    scoreBoxes,
    maxScoreBoxes,
    scoreTitre,
    maxScoreTitre,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2], details[3]],
    titreResultat,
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
 * +0.50 ن للمشكل العلمي الصحيح (مقارنة بـ getShuffledProblemes(defi).correctIndex)
 * +0.50 ن لكلّ مصطلح علمي صحيح (t1..t4) → الأقصى 2.50 ن.
 */
export function evaluerTexteScientifique(
  defi: DefiSynthese,
  problemeIdx: number | null,
  placements: Record<TexteBlankId, string | null>,
): ResultatTexteScientifique {
  const shuffledProb = getShuffledProblemes(defi);
  const problemeOk = problemeIdx !== null && problemeIdx === shuffledProb.correctIndex;
  const scoreProbleme = problemeOk ? 0.5 : 0;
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
    maxProbleme: 0.5,
    problemeOk,
    problemeFeedbackAr,
    scoreBlanks,
    maxBlanks: 2,
    score,
    maxScore: 2.5,
    ok: score >= 2.5,
    detailsBlanks: [detailsBlanks[0], detailsBlanks[1], detailsBlanks[2], detailsBlanks[3]],
    texteCompletModele,
  };
}
