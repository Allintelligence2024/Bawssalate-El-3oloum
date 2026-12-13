// عقود محرّك الباك الشامل المضادّ للغشّ — 6 ورشات تفاعلية (المواضيع الـ 8: 2023–2026).
import type { CompetenceONEC } from '../../../utils/errorLog';
import type {
  ErreurGestePayload,
  GesteOrdonnerConfig,
  GesteTrierConfig,
} from '../gestes/types';

export type { ErreurGestePayload, GesteOrdonnerConfig, GesteTrierConfig };

export interface ResultatAtelier {
  /** عدد المحاولات لكلّ عنصر/فراغ/خلية مُنجَزة في الورشة (1 = من أول محاولة، 2 = ثانية، 3+ = أخفق) */
  essaisParElement: number[];
}

// ── A. PlanSchemaBuilder (مخطّط وظيفي / تحصيلي مقارن متعدّد الفروع) ───────────
export type TypeFlechePlan = '→' | '+' | '✕';

export interface PlanSchemaNoeud {
  id: string;
  /** نصّ ثابت معروض في الخانة (إن لم تكن فارغة) */
  fixe?: string;
  /** الإجابة الصحيحة (1–3 كلمات قصيرة) إذا كانت الخانة فارغة للملء */
  bonne?: string;
  /** مفتاح السهم الاختياري القابل للنقر قبل هذه العقدة (→ / + / ✕) */
  flecheAttendue?: TypeFlechePlan;
  flecheLabel?: string;
  /** تفعيل المسار المتقطّع الأحمر أسفل هذه العقدة عند تثبيت سهم التثبيط (✕) */
  coupeAval?: boolean;
}

export interface PlanSchemaBranche {
  id: string;
  titre: string;
  ton: 'emerald' | 'rose' | 'amber' | 'sky';
  noeuds: PlanSchemaNoeud[];
}

export interface PlanSchemaConfig {
  kind: 'planSchema';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  entete?: string;
  branches: PlanSchemaBranche[];
  /** 2 إلى 3 شظايا فخّ قصيرة (1–3 كلمات) مع تبرير علمي فوري */
  distracteurs: string[];
  whyAr: Record<string, string>;
  competence: CompetenceONEC;
}

// ── B. HypothesisBuilder (باني فرضية بالكلمات + تحدّي 5 فرضيات) ───────────────
export interface HypotheseDefiItem {
  id: string;
  texte: string;
  valide: boolean;
  whyAr: string;
}

export interface HypothesisConfig {
  kind: 'hypothesis';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  /** الكلمات القصيرة الصحيحة بالترتيب لبناء جملة الفرضية القابلة للاختبار */
  motsJustes: string[];
  /** 6 إلى 8 كلمات فخّ واقعية (مبهمة، خارج الموضوع أو عكسية) بحيث المجموع 16–20 كلمة */
  motsPieges: string[];
  whyPieges: Record<string, string>;
  /** وضع «تحدّي 5 فرضيات» الاختياري: 5 فرضيات متقاربة (1 صحيحة + 4 فخاخ ONEC) */
  defi5: HypotheseDefiItem[];
  competence: CompetenceONEC;
}

// ── C. CauseEffectMatrix (مصفوفة سبب × نتيجة 4×4 = 16 تركيبة) ────────────────
export interface MatrixOption {
  id: string;
  texte: string;
  whyAr?: string;
}

export interface CauseEffectConfig {
  kind: 'causeEffect';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  causes: [MatrixOption, MatrixOption, MatrixOption, MatrixOption];
  effets: [MatrixOption, MatrixOption, MatrixOption, MatrixOption];
  bonneCauseId: string;
  bonEffetId: string;
  whyComboAr?: string;
  competence: CompetenceONEC;
}

// ── D & F. ClozeBankGlobal (بنك مشترك 12–15 كلمة للنصّ العلمي أو تسمية المعالم 1←N) ─
export interface ClozeGlobalConfig {
  kind: 'clozeGlobal';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode: 'texte' | 'legende';
  /** لنصّ علمي: مقاطع النصّ حول الفراغات (length = bonnes.length + 1) */
  segments?: string[];
  /** لتسمية المعالم: قائمة المعالم المرقّمة (1 ← N) */
  reperes?: Array<{ numero: string; description: string }>;
  bonnes: string[];
  distracteurs: string[];
  whyAr: Record<string, string>;
  competence: CompetenceONEC;
}

export type AtelierConfig =
  | PlanSchemaConfig
  | HypothesisConfig
  | CauseEffectConfig
  | ClozeGlobalConfig
  | GesteTrierConfig
  | GesteOrdonnerConfig;

export type TypeQuestionMatrice =
  | 'schema'
  | 'hypothese'
  | 'justification'
  | 'texteScientifique'
  | 'demonstration'
  | 'restitution';

export interface QuestionBacUniversel {
  id: string;
  cle: string;
  partieIndex: number;
  consigneIndex: number;
  label: string;
  points: number;
  typeMatrice: TypeQuestionMatrice;
  pauseMentale: boolean;
  ateliers: AtelierConfig[];
  criteres: Array<{ texte: string; points: 0.25 | 0.5 | 0.75 }>;
  piege: string;
}

export interface ExerciceBacUniversel {
  numero: 1 | 2 | 3;
  uniteId: string;
  questions: QuestionBacUniversel[];
}

export type SujetBacUniversel = Record<1 | 2 | 3, ExerciceBacUniversel>;
