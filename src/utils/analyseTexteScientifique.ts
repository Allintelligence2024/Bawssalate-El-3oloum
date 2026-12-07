// src/utils/analyseTexteScientifique.ts
// محلّل محلي 100% دون إنترنت للنصّ العلمي (التمرين 1 — 5 نقاط) والتركيب الحرّ.
// يفحص: الكلمات المفتاحية العلمية (مع المرادفات والرموز الفرنسية)، النفي القريب،
// حشو الكلمات، وبنية النص العلمي الرسمية (مقدّمة + طرح المشكل + عرض بالروابط + خاتمة).

import {
  detecterStuffing,
  normalizeAr,
  sansAl,
  tokenAffirme,
  tokenizeAr,
} from './arabeNormalisation';

export interface ConceptScientifique {
  id: string;
  labelAr: string;
  /** مصطلحات مقبولة (عربي + مرادفات + رموز علمية مثل ARNm / ATP / CMH) */
  termes: string[];
  /** إن كانت الجملة المستهدفة نفسها تحمل نفيًا علميًا (مثل: لا يُستهلك، لا يغادر) */
  accepteNegation?: boolean;
  poids?: number;
}

export interface ResultatConcept {
  id: string;
  labelAr: string;
  present: boolean;
  termeTrouve?: string;
}

export interface VerificationStructure {
  introduction: boolean;
  probleme: boolean;
  corps: boolean;
  conclusion: boolean;
  connecteursTrouves: string[];
}

export interface RapportAnalyseTexte {
  nbMots: number;
  concepts: ResultatConcept[];
  presents: number;
  totalConcepts: number;
  manquants: ResultatConcept[];
  structure: VerificationStructure;
  structureComplete: boolean;
  estHachou: boolean;
  noteEstimeeSur5: number;
  verdictAr: string;
  conseilsAr: string[];
}

const MARQUEURS_PROBLEME = [
  'كيف',
  'ما هو',
  'ما هي',
  'فكيف',
  'فما',
  'لماذا',
  'اين',
  'أين',
  'ما دور',
  'ما تاثير',
  'ما تأثير',
  'ما مصير',
  'ما العلاقة',
  'كيفاش',
];

const MARQUEURS_CONCLUSION = [
  'خلاصة',
  'خلاصه',
  'نستنتج',
  'ومنه',
  'ختاما',
  'ختامًا',
  'في الاخير',
  'في الأخير',
  'نخلص',
  'في الختام',
  'وهكذا',
  'اذن',
  'إذن',
  'بالتالي',
];

function arrondirQuart(n: number): number {
  return Math.round(n * 4) / 4;
}

function conceptEstPresent(texteBrut: string, texteNorm: string, concept: ConceptScientifique): string | undefined {
  for (const terme of concept.termes) {
    const tNorm = normalizeAr(terme);
    if (!tNorm) continue;

    // الرموز العلمية اللاتينية القصيرة (ATP, ADN, pH, O2, K+, LB, LT4, LTc, CMH...)
    const estSymboleLatin = /^[a-z0-9+\-²³₁₂]+$/i.test(terme.trim());
    if (estSymboleLatin) {
      const escaped = tNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(texteNorm)) return terme;
      continue;
    }

    // عبارات متعددة الكلمات: نفحص وجود معظم الكلمات الأساسية في النص
    const tokensTerme = tokenizeAr(terme, true).map(sansAl);
    if (tokensTerme.length >= 2) {
      const tousPresents = tokensTerme.every((tok) => {
        if (concept.accepteNegation) {
          return texteNorm.includes(tok);
        }
        return tokenAffirme(texteBrut, tok);
      });
      if (tousPresents) return terme;
      continue;
    }

    // كلمة واحدة: نفحصها مع مراعاة النفي القريب
    if (concept.accepteNegation) {
      if (texteNorm.includes(sansAl(tNorm))) return terme;
    } else if (tokenAffirme(texteBrut, tNorm)) {
      return terme;
    }
  }
  return undefined;
}

const REGEX_CONNECTEURS: Array<{ label: string; regex: RegExp }> = [
  { label: 'لأنّ', regex: /(?:^|\s)[وف]?لان(?:ه|ها|هم|هن|نا|ك|كم)?(?=\s|$)/ },
  { label: 'بسبب', regex: /(?:^|\s)[وف]?بسبب(?=\s|$)/ },
  { label: 'ممّا يؤدّي', regex: /(?:^|\s)[وف]?مما\s+يودي(?=\s|$)/ },
  { label: 'وبالتالي', regex: /(?:^|\s)[وف]?بالتالي(?=\s|$)/ },
  { label: 'إذن', regex: /(?:^|\s)[وف]?اذن(?=\s|$)/ },
  { label: 'بفضل', regex: /(?:^|\s)[وف]?بفضل(?=\s|$)/ },
  { label: 'عبر', regex: /(?:^|\s)[وف]?عبر(?=\s|$)/ },
  { label: 'بواسطة', regex: /(?:^|\s)[وف]?بواسطه(?=\s|$)/ },
  { label: 'حيث', regex: /(?:^|\s)[وف]?حيث(?=\s|$)/ },
  { label: 'فينتج', regex: /(?:^|\s)[وف]?ينتج(?=\s|$)/ },
  { label: 'فيؤدّي', regex: /(?:^|\s)[وف]?يودي(?=\s|$)/ },
  { label: 'وعليه', regex: /(?:^|\s)[وف]?عليه(?=\s|$)/ },
  { label: 'من أجل', regex: /(?:^|\s)[وف]?من\s+اجل(?=\s|$)/ },
  { label: 'بينما', regex: /(?:^|\s)[وف]?بينما(?=\s|$)/ },
  { label: 'عكس', regex: /(?:^|\s)[وف]?ب?عكس(?=\s|$)/ },
  { label: 'نتيجة', regex: /(?:^|\s)[وف]?نتيجه(?=\s|$)/ },
];

function marqueurMotPresent(norm: string, marqueur: string): boolean {
  const mNorm = normalizeAr(marqueur);
  if (!mNorm) return false;
  const escaped = mNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`(?:^|\\s)[وف]?${escaped}(?=\\s|$)`).test(norm);
}

export function verifierStructureTexte(
  texteBrut: string,
  presents: number,
  totalConcepts: number,
): VerificationStructure {
  const propre = (texteBrut || '').trim();
  const norm = normalizeAr(propre);
  const mots = tokenizeAr(propre, false);

  // 1. طرح المشكل العلمي: علامة استفهام أو أداة استفهام علمية
  const aPointInterrogation = /[؟?]/.test(propre);
  const aMarqueurInterro = MARQUEURS_PROBLEME.some((m) => marqueurMotPresent(norm, m));
  const probleme = aPointInterrogation || (aMarqueurInterro && mots.length >= 14);

  // 2. المقدمة: وجود تمهيد قبل طرح المشكل أو فقرة أولى لا تقل عن 8 كلمات
  const idxQ = propre.search(/[؟?]/);
  let introduction = false;
  if (idxQ > 0) {
    const avantQ = tokenizeAr(propre.slice(0, idxQ), false);
    introduction = avantQ.length >= 6;
  } else {
    const paragraphes = propre.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    introduction = paragraphes.length >= 2 ? tokenizeAr(paragraphes[0], false).length >= 6 : mots.length >= 18;
  }

  // 3. الروابط السببية والمنطقية — مطابقة بحدود الكلمات لمنع الأخطاء مثل «لان» داخل «الانزيم»
  const connecteursTrouves: string[] = [];
  for (const { label, regex } of REGEX_CONNECTEURS) {
    if (regex.test(norm) && !connecteursTrouves.includes(label)) {
      connecteursTrouves.push(label);
    }
  }

  // 4. العرض: يحتوي على مفاهيم علمية حقيقية وطول كافٍ
  const seuilConcepts = Math.max(1, Math.min(2, totalConcepts));
  const corps = mots.length >= 18 && presents >= seuilConcepts;

  // 5. الخاتمة: مؤشر ختامي بحدود الكلمات في النصف الأخير من النص
  const dernierTiers = propre.slice(Math.floor(propre.length * 0.55));
  const dernierTiersNorm = normalizeAr(dernierTiers);
  const conclusion =
    mots.length >= 20 &&
    MARQUEURS_CONCLUSION.some((m) => marqueurMotPresent(dernierTiersNorm, m));

  return {
    introduction,
    probleme,
    corps,
    conclusion,
    connecteursTrouves,
  };
}

/**
 * تحليل نصّ علمي أو تركيب حرّ 100% محليًا، وإرجاع:
 * - الكلمات المفتاحية الموجودة والناقصة
 * - فحص بنية النص العلمي (مقدّمة · مشكل · عرض · خاتمة)
 * - كشف الحشو
 * - تقدير صادق على 5 نقاط (بسلّم 0.25)
 */
export function analyserTexteScientifique(
  texte: string,
  concepts: ConceptScientifique[],
  options?: { exigerStructureComplete?: boolean },
): RapportAnalyseTexte {
  const propre = (texte || '').trim();
  const norm = normalizeAr(propre);
  const mots = tokenizeAr(propre, false);
  const estHachou = detecterStuffing(propre);

  const resultats: ResultatConcept[] = concepts.map((c) => {
    const trouve = conceptEstPresent(propre, norm, c);
    return {
      id: c.id,
      labelAr: c.labelAr,
      present: Boolean(trouve),
      termeTrouve: trouve,
    };
  });

  const presents = resultats.filter((r) => r.present).length;
  const manquants = resultats.filter((r) => !r.present);
  const structure = verifierStructureTexte(propre, presents, concepts.length);
  const structureComplete =
    structure.introduction && structure.probleme && structure.corps && structure.conclusion;

  // حساب التقدير على 5 نقاط بسلّم 0.25 (محاكاة سلم البكالوريا للتمرين 1)
  const exigerStructure = options?.exigerStructureComplete ?? true;
  let score = 0;

  if (mots.length >= 5) {
    const poidsTotal = concepts.reduce((acc, c) => acc + (c.poids ?? 1), 0) || 1;
    const poidsAtteint = concepts.reduce(
      (acc, c, idx) => acc + (resultats[idx]?.present ? (c.poids ?? 1) : 0),
      0,
    );
    const ratioConcepts = poidsAtteint / poidsTotal;

    if (exigerStructure) {
      // 3.50 للمعارف والكلمات المفتاحية + 1.00 لهيكلة النص العلمي + 0.50 للروابط المنطقية
      score += ratioConcepts * 3.5;
      let bonusForme = 0;
      if (structure.introduction) bonusForme += 0.25;
      if (structure.probleme) bonusForme += 0.25;
      if (structure.corps) bonusForme += 0.25;
      if (structure.conclusion) bonusForme += 0.25;
      if (structure.connecteursTrouves.length >= 2) bonusForme += 0.5;
      else if (structure.connecteursTrouves.length === 1) bonusForme += 0.25;
      // لا يُمنح كامل تنقيط الشكل إذا كان المضمون العلمي ناقصًا جدًّا
      const facteurContenu = Math.min(1, ratioConcepts + 0.35);
      score += bonusForme * facteurContenu;

      // سقف واقعي للنصوص القصيرة جدًّا مقارنةً بمتطلّبات التمرين الأوّل (5 نقاط)
      if (mots.length < 35) score = Math.min(score, 2.0);
      else if (mots.length < 55) score = Math.min(score, 2.75);
      else if (mots.length < 70) score = Math.min(score, 3.5);
    } else {
      // للتركيب الحرّ القصير (لا يشترط مقدمة ومشكل علمي بالضرورة)
      score += ratioConcepts * 4.0;
      if (structure.connecteursTrouves.length >= 1) score += 0.5;
      if (structure.conclusion || mots.length >= 25) score += 0.5;
    }

    if (estHachou) {
      score = Math.min(score, 1.5);
    }
  }

  const noteEstimeeSur5 = Math.max(0, Math.min(5, arrondirQuart(score)));

  const conseilsAr: string[] = [];
  if (estHachou) {
    conseilsAr.push('تنبيه حشو: تجنّب سرد المصطلحات بفواصل متتالية — اربطها في جمل سببية متماسكة.');
  }
  if (exigerStructure && !structure.probleme) {
    conseilsAr.push('أضف «طرح المشكل العلمي» في نهاية المقدّمة بصيغة تساؤل واضح (؟) — عليه 0.5 ن مضمونة.');
  }
  if (exigerStructure && !structure.conclusion) {
    conseilsAr.push('اختم النص بجملة مركّزة تبدأ بـ «خلاصة / ومنه نستنتج…» تجيب مباشرة عن المشكل.');
  }
  if (structure.connecteursTrouves.length === 0 && mots.length >= 8) {
    conseilsAr.push('استعمل روابط سببية دقيقة (لأنّ، ممّا يؤدّي إلى، وبالتالي، بفضل) لربط الآليات.');
  }
  if (exigerStructure && mots.length >= 15 && mots.length < 70) {
    conseilsAr.push('النصّ قصير نسبيًّا لتمرين 5 نقاط — فصّل الآليات الجزيئية والأسباب والنتائج (نحو 90–140 كلمة).');
  }
  if (manquants.length > 0) {
    const apercu = manquants
      .slice(0, 3)
      .map((m) => m.labelAr)
      .join(' · ');
    conseilsAr.push(`كلمات مفتاحية غائبة قد تنقص من تنقيطك: ${apercu}.`);
  }

  let verdictAr = 'ابدأ بكتابة فقرتك العلمية لتظهر لك الكلمات المفتاحية والهيكلة فورًا.';
  if (mots.length >= 5) {
    if (estHachou) {
      verdictAr = 'حشو مصطلحات — أعد صياغة الأفكار في جمل علمية مترابطة.';
    } else if (noteEstimeeSur5 >= 4.25) {
      verdictAr = 'صياغة علمية متينة — قريبة جدًا من العلامة الكاملة في البكالوريا.';
    } else if (noteEstimeeSur5 >= 3.0) {
      verdictAr = 'أساس جيّد — أضف المصطلحات الناقصة واضبط الهيكلة لترفع النقطة.';
    } else if (noteEstimeeSur5 >= 1.75) {
      verdictAr = 'إجابة جزئية — مازال ينقصك ربط الآليات والكلمات المفتاحية الأساسية.';
    } else {
      verdictAr = 'إجابة هشّة — هذا بالضبط سبب ضياع النقاط في التمرين الأول؛ راجع العناصر الناقصة بالأسفل.';
    }
  }

  return {
    nbMots: mots.length,
    concepts: resultats,
    presents,
    totalConcepts: concepts.length,
    manquants,
    structure,
    structureComplete,
    estHachou,
    noteEstimeeSur5,
    verdictAr,
    conseilsAr,
  };
}

/**
 * استخراج تلقائي لمفاهيم مفتاحية من أسطر نموذج الإجابة (لترقية «التركيب الحرّ» لجميع الوحدات الـ 11)
 * دون تكرار يدوي.
 */
export function extraireConceptsDepuisModele(modele: string[]): ConceptScientifique[] {
  return modele.map((ligne, idx) => {
    const propres = ligne.replace(/^(خلاصة\s*:|مقدمة\s*:)/, '').trim();
    const tokens = tokenizeAr(propres, true).filter((t) => t.length >= 3);
    // ننتقي أبرز 3–4 مصطلحات علمية طويلة أو رموز لاتينية من كل عنصر نموذج
    const symboles = (propres.match(/\b[A-Za-z][A-Za-z0-9²³⁺⁻₂+/_-]{1,10}\b/g) ?? []).slice(0, 2);
    const motsCles = tokens
      .filter((t) => !symboles.some((s) => normalizeAr(s) === t))
      .sort((a, b) => b.length - a.length)
      .slice(0, 3);
    const termes = Array.from(new Set([...symboles, ...motsCles]));
    const labelCourt =
      propres.length > 56 ? `${propres.slice(0, 56).trim()}…` : propres;
    return {
      id: `m_${idx + 1}`,
      labelAr: labelCourt,
      termes: termes.length > 0 ? termes : [propres.slice(0, 24)],
      accepteNegation: /(لا\s|دون\s|ليس)/.test(propres),
      poids: 1,
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// مختبر تحرير «تحليل الوثيقة» و«اقتراح الفرضية» (التمرينان 2 و3 — 100% محلي)
// ═══════════════════════════════════════════════════════════════════════════

export interface CasAnalyseDocument {
  id: string;
  uniteId: string;
  uniteNumero: number;
  typeExercice: 'analyse' | 'hypothese';
  titre: string;
  schemaId: 'enzyme-vmax' | 'enzyme-cinetique' | 'synapse-traces' | 'immunite-lyse' | 'photo-courbes';
  consigne: string;
  amorceAr: string;
  concepts: ConceptScientifique[];
  modeleAr: string;
}

export interface RapportAnalyseDocument {
  noteSur3: number;
  criteres: {
    id: string;
    labelAr: string;
    ok: boolean;
  }[];
  motsPresents: number;
  motsTotal: number;
  manquants: string[];
  conseilPrincipal: string;
}

export const CAS_ANALYSE_DOCUMENT: CasAnalyseDocument[] = [
  {
    id: 'doc-u3-cinetique',
    uniteId: 'u3',
    uniteNumero: 3,
    typeExercice: 'analyse',
    titre: 'تحليل مقارن لمنحنى سرعة التفاعل الإنزيمي مع المادّة X ودونها',
    schemaId: 'enzyme-vmax',
    consigne:
      'حلِّل نتائج الوثيقة المقابلة مبرزًا تأثير المادّة X على سرعة التفاعل الإنزيمي، ثمّ استنتج نوع التثبيط.',
    amorceAr: 'تمثّل الوثيقة تغيّرات سرعة التفاعل الإنزيمي بدلالة تركيز الركيزة… حيث نلاحظ في غياب المادّة X (الشاهد)… بينما في وجود المادّة X… ومنه نستنتج أنّ…',
    concepts: [
      { id: 'vitesse', labelAr: 'سرعة التفاعل وتركيز الركيزة', termes: ['سرعة التفاعل', 'تركيز الركيزة', 'السرعة'] },
      { id: 'vmax', labelAr: 'بلوغ نفس السرعة الأعظمية Vmax', termes: ['Vmax', 'سرعة اعظمية', 'سرعة أعظمية', 'تثبت', 'ثبات'] },
      { id: 'competitif', labelAr: 'تثبيط تنافسي عكوس على الموقع الفعّال', termes: ['تنافسي', 'مثبط', 'مثبّط', 'الموقع الفعال', 'الموقع الفعّال'] },
    ],
    modeleAr:
      'تمثّل الوثيقة تغيّرات سرعة التفاعل الإنزيمي بدلالة تركيز الركيزة في غياب المادّة X (الشاهد) وفي وجودها:\n- عند التراكيز الضعيفة والمتوسّطة للركيزة، تكون سرعة التفاعل في وجود المادّة X أقلّ منها في الوسط الشاهد.\n- عند التراكيز المرتفعة للركيزة، تتزايد السرعة في وجود المادّة X حتّى تبلغ نفس السرعة الأعظمية Vmax المسجّلة في الشاهد.\nالاستنتاج: المادّة X مثبّط تنافسي عكوس ينافس الركيزة على الموقع الفعّال للإنزيم.',
  },
  {
    id: 'doc-u5-synapse',
    uniteId: 'u5',
    uniteNumero: 5,
    typeExercice: 'hypothese',
    titre: 'استغلال تسجيلات المشبك + اقتراح فرضية لتأثير السمّ العصبي',
    schemaId: 'synapse-traces',
    consigne:
      'حلِّل التسجيلات الكهربائية في ج1 وج2 بدون سمّ وفي وجود السمّ، ثمّ اقترح فرضية تفسّر موقع تأثير السمّ.',
    amorceAr: 'تبيّن الوثيقة تسجيلات راسم الذبذبات في ج1 وج2… في غياب السمّ (الشاهد)… أمّا في وجود السمّ… ومنه نقترح الفرضية التالية: ربّما…',
    concepts: [
      { id: 'g1', labelAr: 'سلامة كمون العمل قبل المشبكي في ج1 (+30 mV)', termes: ['ج1', 'قبل مشبكي', 'كمون عمل', '+30'] },
      { id: 'g2', labelAr: 'بقاء ج2 في كمون الراحة (−70 mV) وغياب PPSE', termes: ['ج2', 'بعد مشبكي', '-70', 'كمون راحة', 'PPSE'] },
      { id: 'cible', labelAr: 'فرضية حول المستقبلات بعد المشبكية أو تحرير المبلّغ', termes: ['مستقبلات', 'أستيل كولين', 'استيل كولين', 'مبلغ', 'مبلّغ', 'قنوات'] },
    ],
    modeleAr:
      'تبيّن الوثيقة تسجيلات كمون الغشاء في العصبون قبل المشبكي (ج1) وبعد المشبكي (ج2) بدون سمّ (شاهد) وفي وجود السمّ:\n- بدون سمّ (شاهد): يُسجّل كمون عمل (+30 mV) في ج1 يليه PPSE وكمون عمل في ج2.\n- في وجود السمّ: يبقى كمون العمل عاديًّا في ج1، بينما يُسجّل في ج2 كمون راحة ثابت (−70 mV).\nالفرضية: ربّما يثبّط السمّ النقل المشبكي عبر تثبّته على المستقبلات القنوية للأستيل كولين في الغشاء بعد المشبكي (أو منع تحرير المبلّغ).',
  },
  {
    id: 'doc-u4-lyse',
    uniteId: 'u4',
    uniteNumero: 4,
    typeExercice: 'analyse',
    titre: 'تحليل أعمدة نسبة تحلّل الخلايا بوجود اللمفاويات LTc',
    schemaId: 'immunite-lyse',
    consigne:
      'حلِّل الأعمدة البيانية لنسبة تحلّل الخلايا في الحالات الأربع، واستنتج شرط تخريب الخلايا المصابة من طرف LTc.',
    amorceAr: 'تمثّل الأعمدة البيانية نسبة تحلّل الخلايا في وجود LTc… نلاحظ أنّ نسبة التحلّل تبلغ… بينما تنعدم (0%) عند… ومنه نستنتج أنّ…',
    concepts: [
      { id: 'lyse_max', labelAr: 'تحلّل مرتفع للخلية المصابة من نفس السلالة', termes: ['نفس السلالة', 'مصابة', 'تحلل', 'تحلّل', 'مرتفعة'] },
      { id: 'nulle', labelAr: 'انعدام التحلّل عند اختلاف السلالة أو غياب الفيروس', termes: ['سلالة مختلفة', 'سليمة', 'منعدمة', '0%', 'صفر'] },
      { id: 'double', labelAr: 'استنتاج شرط التعرّف المزدوج (CMH I + ببتيد)', termes: ['تعرف مزدوج', 'تعرّف مزدوج', 'CMH', 'توافق نسيجي'] },
    ],
    modeleAr:
      'تمثّل الأعمدة البيانية نسبة تحلّل الخلايا المستهدفة في وجود LTc مأخوذة من فأر مصاب:\n- تكون نسبة التحلّل مرتفعة جدًّا (أكثر من 85%) فقط عندما تكون الخلية مصابة بنفس الفيروس ومن نفس السلالة (نفس CMH I).\n- وتنعدم نسبة التحلّل (0%) عندما تكون الخلية سليمة (الشاهد) أو مصابة بفيروس مختلف أو من سلالة مختلفة.\nالاستنتاج: تخريب الخلايا المصابة بـ LTc نوعي ومشروط بالتعرّف المزدوج على نفس الببتيد المستضدي ونفس CMH I للذات.',
  },
  {
    id: 'doc-u6-apg',
    uniteId: 'u6',
    uniteNumero: 6,
    typeExercice: 'analyse',
    titre: 'تحليل منحنى تغيّر APG وRuDP عند الانتقال من الضوء إلى الظلام',
    schemaId: 'photo-courbes',
    consigne:
      'حلِّل تغيّرات تركيز كلّ من APG وRuDP في الضوء ثمّ في الظلام، واستنتج العلاقة بين المرحلتين الكيموضوئية والكيموحيوية.',
    amorceAr: 'يمثّل المنحنى تغيّرات تركيز APG وRuDP بدلالة الزمن في الضوء والظلام… في الضوء (الشاهد)… وعند الانتقال إلى الظلام… ومنه نستنتج أنّ…',
    concepts: [
      { id: 'lumiere', labelAr: 'ثبات التركيزين في الضوء', termes: ['الضوء', 'ضوء', 'ثابت', 'ثبات', 'توازن'] },
      { id: 'obscurite', labelAr: 'ارتفاع APG وانخفاض RuDP في الظلام', termes: ['الظلام', 'ظلام', 'يرتفع', 'يتراكم', 'APG', 'RuDP', 'RuBP'] },
      { id: 'lien', labelAr: 'تلازم الكيموحيوية مع نواتج الكيموضوئية (ATP/NADPH)', termes: ['كيموضوئية', 'كيموحيوية', 'ATP', 'NADPH', 'توقف', 'تلازم'] },
    ],
    modeleAr:
      'يمثّل المنحنى تطوّر تركيز كلّ من APG وRuDP بدلالة الزمن في وجود CO₂:\n- في وجود الضوء (الشاهد): يبقى تركيز كلّ من APG وRuDP ثابتًا ومستقرًّا لتوازن تفاعلات التثبيت والإرجاع والتجديد.\n- عند قطع الضوء (الظلام): يرتفع تركيز APG ويتراكم بينما يتناقص تركيز RuDP تدريجيًّا نحو الانعدام.\nالاستنتاج: استمرار المرحلة الكيموحيوية (إرجاع APG وتجديد RuDP) مشروط بتوفّر نواتج المرحلة الكيموضوئية (ATP وNADPH,H⁺).',
  },
];

export function evaluerAnalyseDocument(
  texteBrut: string,
  cas: CasAnalyseDocument,
): RapportAnalyseDocument {
  const norm = normalizeAr(texteBrut);
  const aIntroDoc = /(تمثل|يمثل|تبين|يبين|توضح|يوضح|تظهر|يظهر|الوثيقة|المنحنى|الاعمدة|التسجيل)/.test(norm);
  const aChiffresOuUnites = /(\d|%|mv|vmax|صفر|مرتفع|ينعدم|ثابت|عظمى|اعظمي)/.test(norm);
  const aTemoin = /(شاهد|الشاهد|غياب|بدون|دون|مقابل|بينما|مقارنة|اما في|أمّا في|عكس)/.test(norm);
  const aConclusionOuHyp =
    cas.typeExercice === 'hypothese'
      ? /(ربما|قد |فرضية|نقترح|يفسر|تفسر|احتمال|لعل)/.test(norm)
      : /(نستنتج|استنتاج|ومنه|اذن|إذن|يدل|يثبت|خلاصة)/.test(norm);

  const manquants: string[] = [];
  let motsPresents = 0;
  for (const c of cas.concepts) {
    if (conceptEstPresent(texteBrut, norm, c)) {
      motsPresents += 1;
    } else {
      manquants.push(c.labelAr);
    }
  }

  const criteres = [
    { id: 'intro', labelAr: 'التعريف بالوثيقة والمتغيّرين', ok: aIntroDoc },
    { id: 'valeurs', labelAr: 'ذكر القيم / الاتجاهات والوحدات', ok: aChiffresOuUnites },
    { id: 'temoin', labelAr: 'المقارنة بالوسط الشاهد', ok: aTemoin },
    {
      id: 'fin',
      labelAr: cas.typeExercice === 'hypothese' ? 'صياغة فرضية احتمالية قابلة للاختبار' : 'الختم باستنتاج علمي واضح',
      ok: aConclusionOuHyp,
    },
  ];

  const nbCriteres = criteres.filter((x) => x.ok).length;
  const ptsCriteres = (nbCriteres / 4) * 1.5;
  const ptsConcepts = cas.concepts.length > 0 ? (motsPresents / cas.concepts.length) * 1.5 : 0;
  const noteSur3 = Math.min(3, arrondirQuart(ptsCriteres + ptsConcepts));

  let conseilPrincipal = 'صياغة منهجية متماسكة جدًّا — جاهزة للورقة المزدوجة!';
  if (!aIntroDoc) {
    conseilPrincipal = 'ابدأ دائمًا بجملة التعريف بالوثيقة: «تمثّل الوثيقة تغيّرات … بدلالة …».';
  } else if (!aTemoin) {
    conseilPrincipal = 'قارن النتائج بالوسط الشاهد («في غياب… / مقابل…») لتثبت أثر العامل التجريبي.';
  } else if (!aConclusionOuHyp) {
    conseilPrincipal =
      cas.typeExercice === 'hypothese'
        ? 'اختم بفرضية احتمالية واضحة («الفرضية: ربّما…»).'
        : 'لا تنسَ جملة الاستنتاج في النهاية («ومنه نستنتج أنّ…»).';
  } else if (manquants.length > 0) {
    conseilPrincipal = `أضف المفهوم العلمي الناقص: ${manquants[0]}.`;
  }

  return {
    noteSur3,
    criteres,
    motsPresents,
    motsTotal: cas.concepts.length,
    manquants,
    conseilPrincipal,
  };
}
