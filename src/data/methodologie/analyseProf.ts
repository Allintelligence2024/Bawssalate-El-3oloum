// المنطق النقي وبيانات «مختبر التحليل الحقيقي على المنحنى (اقرأ وحرّر كأستاذ)»
// + محرّكات التقييم التلقائي الحتمي لصياغة المشكل العلمي وإعادة التحرير الوزارية.

export interface PointCritiqueCourbe {
  id: string;
  /** إحداثي SVG الأفقي داخل viewBox 0..420 */
  svgX: number;
  /** إحداثي SVG العمودي داخل viewBox 0..230 */
  svgY: number;
  /** القيمة الحقيقية على محور الفواصل */
  valeurX: string;
  /** القيمة الحقيقية على محور التراتيب */
  valeurY: string;
  /** تسمية المرحلة (تظهر عند النقر في جدول الاستخراج) */
  etiquette: string;
  /** دلالة النقطة في التحليل */
  signification: string;
}

export interface CasAnalyseProf {
  id: string;
  uniteLabel: string;
  sourceBac: string;
  titre: string;
  consigne: string;
  axeXLabel: string;
  axeYLabel: string;
  graduationsX: { svgX: number; label: string }[];
  graduationsY: { svgY: number; label: string }[];
  /** مسار SVG للمنحنى البياني الحقيقي */
  cheminSvg: string;
  /** نقاط حرجة يجب على التلميذ النقر عليها مباشرة على المنحنى */
  pointsCritiques: PointCritiqueCourbe[];
  /** بدايات جاهزة (رقائق ذكية) لكل قسم من الأقسام الأربعة للتحليل */
  chipsDefinition: string[];
  chipsDeconstruction: string[];
  chipsRelation: string[];
  chipsConclusion: string[];
  /** كلمات مفتاحية علمية يتفحّصها المصحّح الآلي لكل معيار */
  criteres: {
    motsDefinition: string[];
    valeursAttendues: string[];
    unitesAttendues: string[];
    motsConclusion: string[];
  };
  /** النموذج الوزاري 2.00 / 2.00 للمقارنة الفورية */
  modele20: {
    definition: string;
    deconstruction: string;
    relation: string;
    conclusion: string;
  };
  astuceDarja: string;
  reglePapier: string;
}

export interface BrouillonAnalyseProf {
  definition: string;
  deconstruction: string;
  relation: string;
  conclusion: string;
}

export interface AlerteMotInterdit {
  motTrouve: string;
  raison: string;
  remplacement: string;
}

export interface EvaluationAnalyseProf {
  noteTotale: number;
  noteMax: number;
  scoreDefinition: number;
  scoreDeconstruction: number;
  scoreRelation: number;
  scoreConclusion: number;
  penaliteMotsInterdits: number;
  motsInterdits: AlerteMotInterdit[];
  details: {
    definitionOk: boolean;
    deconstructionOk: boolean;
    relationOk: boolean;
    conclusionOk: boolean;
  };
  reussi: boolean;
  verdict: string;
}

export interface EvaluationProblemeScientifique {
  ok: boolean;
  score: number; // 0..100
  aOuvertureValide: boolean;
  aQuestionFermeeHal: boolean;
  aPointInterrogation: boolean;
  motsClesTrouves: string[];
  motsClesManquants: string[];
  feedback: string;
}

export interface EvaluationReecritureMinisterielle {
  ok: boolean;
  score: number; // 0..100
  motsClesTrouves: string[];
  motsClesManquants: string[];
  motsInterditsDetectes: AlerteMotInterdit[];
  feedback: string;
}

export const CLE_STOCKAGE_ANALYSE_PROF = 'boussole_analyse_prof_v1';

// ── رادار الكلمات الممنوعة في ورقة البكالوريا (من كتاب أ. كتفي) ──
const REGLES_MOTS_INTERDITS: {
  motif: RegExp;
  motAffiche: string;
  raison: string;
  remplacement: string;
}[] = [
  {
    motif: /المنحنى\s+(يصعد|ينزل|يرتفع|ينخفض|يثبت|يتزايد|يتناقص|يطلع|يهبط)/,
    motAffiche: 'المنحنى يصعد / ينزل',
    raison: 'لا نصف خطّ المنحنى الهندسي، بل نصف تغيّر الظاهرة البيولوجية على محور التراتيب!',
    remplacement: 'تتزايد / تتناقص نسبة (...) أو سرعة التفاعل...',
  },
  {
    motif: /(يدل\s*على|يدلّ\s*على|دلالة\s*على)/,
    motAffiche: 'يدلّ على (داخل التحليل)',
    raison: 'عبارة «يدلّ على» تُدخلك في التفسير وتُفقدك منهجية الفصل بين التحليل والاستنتاج.',
    remplacement: 'نلاحظ (...) ← ومنه نستنتج أن (...)',
  },
  {
    motif: /(يموت|مات|يختنق|يتعطل)/,
    motAffiche: 'يموت / يتعطّل (صياغة عامّية)',
    raison: 'الإنزيم أو البروتين جزيئة كيميائية لا «تموت» بل تتخرّب بنيتها الفراغية (تتمسّخ) أو يتثبّط نشاطها.',
    remplacement: 'يتخرّب (يتمسّخ) ويفقد بنيته الفراغية الوظيفية / يتثبّط نشاطه',
  },
  {
    motif: /(ربما|قد\s+يكون|أظن|محتمل)/,
    motAffiche: 'ربما / أظنّ (شكّ غير علمي)',
    raison: 'التحليل والاستنتاج العلمي يُصاغان بجزم ودقّة انطلاقًا من معطيات الوثيقة، بلا عبارات شكّ.',
    remplacement: 'نستنتج أنّ (...) / يثبّط (...) بشكل نوعي',
  },
];

/** تطبيع عربي خفيف (توحيد الألف والهمزات وإزالة التشكيل) لتقييم عادل لا يعاقب على الشدّة أو الهمزة */
export function normaliserArabe(texte: string): string {
  return texte
    .replace(/[\u064B-\u065F\u0670]/g, '') // حذف التشكيل
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** مطابقة ذكية للمصطلح العربي تقبل اللواصق النحوية الشائعة (الـ / للـ / بالـ / والـ) مثل «للموقع الفعّال» ⇄ «الموقع الفعّال» */
export function contientMotCleArabe(texteNormalise: string, motCle: string): boolean {
  const mc = normaliserArabe(motCle);
  if (!mc) return false;
  if (texteNormalise.includes(mc)) return true;
  if (mc.startsWith('ال') && mc.length > 3) {
    const racine = mc.slice(2);
    if (texteNormalise.includes(racine)) return true;
  }
  return false;
}

export function detecterMotsInterdits(
  texte: string,
  verifierLiannaDansAnalyse = false,
): AlerteMotInterdit[] {
  const brut = texte.replace(/[\u064B-\u065F\u0670]/g, '');
  const alertes: AlerteMotInterdit[] = [];

  for (const regle of REGLES_MOTS_INTERDITS) {
    if (regle.motif.test(brut)) {
      alertes.push({
        motTrouve: regle.motAffiche,
        raison: regle.raison,
        remplacement: regle.remplacement,
      });
    }
  }

  if (verifierLiannaDansAnalyse && /(^|\s)(لان|لانه|لانها|بسبب\s+ان)(\s|$)/.test(normaliserArabe(texte))) {
    alertes.push({
      motTrouve: 'لأنّ / بسبب (تفسير داخل وصف التحليل)',
      raison: 'في فقرة تفكيك المنحنى (التحليل) نكتفي بوصف تغيّر الظاهرة بالأرقام دون تسلّل التفسير.',
      remplacement: 'اترك السبب لفقرة التفسير، واكتفِ هنا بالأرقام والمجالات + علاقة «كلّما...».',
    });
  }

  return alertes;
}

// ── 3 منحنيات بكالوريا حقيقية تفاعلية (SVG قابل للنقر + تصحيح فوري) ──
export const CAS_ANALYSE_PROF: CasAnalyseProf[] = [
  {
    id: 'ap-u1-rifampicine',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    sourceBac: 'بكالوريا 2019 · المضاد الحيوي الريفامبيسين',
    titre: 'تأثير تركيز الريفامبيسين على نسبة تركيب البروتين البكتيري',
    consigne: 'حلّل المنحنى الممثّل في الوثيقة (1) تحليلاً منهجيًا كاملًا (2.00 ن).',
    axeXLabel: 'تركيز الريفامبيسين (µg/mL)',
    axeYLabel: 'نسبة تركيب البروتين (%)',
    graduationsX: [
      { svgX: 60, label: '0' },
      { svgX: 140, label: '2' },
      { svgX: 220, label: '4' },
      { svgX: 300, label: '6' },
      { svgX: 380, label: '8' },
    ],
    graduationsY: [
      { svgY: 190, label: '0%' },
      { svgY: 115, label: '50%' },
      { svgY: 40, label: '100%' },
    ],
    cheminSvg: 'M 60 40 C 110 46, 165 78, 220 115 C 275 152, 330 184, 380 190',
    pointsCritiques: [
      {
        id: 'p1',
        svgX: 60,
        svgY: 40,
        valeurX: '0 µg/mL',
        valeurY: '100%',
        etiquette: 'الحالة الشاهدة (غياب الدواء)',
        signification: 'نسبة تركيب البروتين أعظمية (100%) في غياب الريفامبيسين.',
      },
      {
        id: 'p2',
        svgX: 220,
        svgY: 115,
        valeurX: '4 µg/mL',
        valeurY: '50%',
        etiquette: 'نقطة التناقص المنتصف',
        signification: 'تناقص تدريجي واضح في نسبة تركيب البروتين لتبلغ النصف (50%).',
      },
      {
        id: 'p3',
        svgX: 380,
        svgY: 190,
        valeurX: '8 µg/mL',
        valeurY: '0%',
        etiquette: 'نقطة الانعدام التام',
        signification: 'انعدام تام لتركيب البروتين (0%) عند التركيز المرتفع 8 µg/mL.',
      },
    ],
    chipsDefinition: [
      'يمثّل المنحنى تغيّرات نسبة تركيب البروتين (%) بدلالة تركيز المضاد الحيوي الريفامبيسين (µg/mL) عند البكتيريا، حيث نلاحظ:',
    ],
    chipsDeconstruction: [
      'عند التركيز 0 µg/mL (في غياب الدواء): تكون نسبة تركيب البروتين أعظمية وتقدّر بـ 100%.',
      'من 0 إلى 8 µg/mL: تتناقص نسبة تركيب البروتين تدريجيًا لتبلغ 50% عند 4 µg/mL ثم تنعدم تمامًا (0%) عند 8 µg/mL.',
    ],
    chipsRelation: [
      'إذن توجد علاقة عكسية: كلّما زاد تركيز الريفامبيسين، تناقصت نسبة تركيب البروتين حتى الانعدام.',
    ],
    chipsConclusion: [
      'ومنه نستنتج أنّ المضاد الحيوي الريفامبيسين يثبّط عملية تركيب البروتين عند البكتيريا.',
    ],
    criteres: {
      motsDefinition: ['يمثل', 'المنحني', 'تركيب', 'البروتين', 'الريفامبيسين'],
      valeursAttendues: ['100', '50', '0', '8'],
      unitesAttendues: ['%', 'µg', 'ميكروغرام', 'و.ا'],
      motsConclusion: ['نستنتج', 'يثبط', 'يوقف', 'تركيب', 'البروتين'],
    },
    modele20: {
      definition:
        'يمثّل المنحنى تغيّرات نسبة تركيب البروتين (%) بدلالة تركيز الريفامبيسين (µg/mL)، حيث نلاحظ:',
      deconstruction:
        'في غياب الدواء (0 µg/mL) تكون نسبة تركيب البروتين أعظمية (100%)، ومن 0 إلى 8 µg/mL تتناقص تدريجيًا (50% عند 4 µg/mL) إلى أن تنعدم (0%) عند 8 µg/mL.',
      relation:
        'فكلّما زاد تركيز الريفامبيسين في الوسط، تناقصت نسبة تركيب البروتين (علاقة عكسية).',
      conclusion:
        'ومنه نستنتج أنّ الريفامبيسين يثبّط عملية تركيب البروتين عند البكتيريا.',
    },
    astuceDarja:
      'أوعى تكتب «المنحنى ينزل»! قول «تتناقص نسبة تركيب البروتين من 100% إلى 0%»، وما تنساش جملة «كلّما زاد... تناقصت...» ثم «ومنه نستنتج أنّ الريفامبيسين يثبّط تركيب البروتين»!',
    reglePapier:
      'شبكة التنقيط الوزارية للتحليل (2.00ن): التعريف (0.25ن) + التفكيك بالأرقام والوحدات (0.75ن) + العلاقة (0.50ن) + الاستنتاج (0.50ن).',
  },
  {
    id: 'ap-u3-temperature',
    uniteLabel: 'الوحدة 3 · النشاط الإنزيمي',
    sourceBac: 'منهجية المنحنى الجرسي · درجة الحرارة والإنزيم',
    titre: 'تأثير درجة الحرارة (°C) على السرعة الابتدائية للتفاعل الإنزيمي Vi',
    consigne: 'حلّل المنحنى الممثّل لتغيّرات السرعة الابتدائية Vi بدلالة درجة الحرارة (2.00 ن).',
    axeXLabel: 'درجة الحرارة (°C)',
    axeYLabel: 'السرعة الابتدائية Vi (و.إ)',
    graduationsX: [
      { svgX: 60, label: '10' },
      { svgX: 150, label: '25' },
      { svgX: 230, label: '37' },
      { svgX: 310, label: '50' },
      { svgX: 380, label: '60' },
    ],
    graduationsY: [
      { svgY: 190, label: '0' },
      { svgY: 115, label: '40' },
      { svgY: 40, label: '80' },
    ],
    cheminSvg: 'M 60 178 C 125 162, 185 62, 230 40 C 275 62, 330 165, 380 190',
    pointsCritiques: [
      {
        id: 't1',
        svgX: 60,
        svgY: 178,
        valeurX: '10°C',
        valeurY: '8 و.إ',
        etiquette: 'حرارة منخفضة (بداية المجال 1)',
        signification: 'نشاط إنزيمي ضعيف جدًا (8 و.إ) عند 10°C.',
      },
      {
        id: 't2',
        svgX: 230,
        svgY: 40,
        valeurX: '37°C',
        valeurY: '80 و.إ',
        etiquette: 'الذروة (درجة الحرارة المثلى)',
        signification: 'تبلغ السرعة الابتدائية قيمتها الأعظمية (80 و.إ) عند 37°C.',
      },
      {
        id: 't3',
        svgX: 380,
        svgY: 190,
        valeurX: '60°C',
        valeurY: '0 و.إ',
        etiquette: 'حرارة مرتفعة (نهاية المجال 2)',
        signification: 'انعدام النشاط الإنزيمي تمامًا (0 و.إ) عند 60°C.',
      },
    ],
    chipsDefinition: [
      'يمثّل المنحنى تغيّرات السرعة الابتدائية للتفاعل الإنزيمي Vi (و.إ) بدلالة درجة الحرارة (°C)، حيث نلاحظ مجالين:',
    ],
    chipsDeconstruction: [
      'في المجال [10°C – 37°C]: تتزايد السرعة الابتدائية من 8 و.إ لتبلغ قيمة أعظمية تقدّر بـ 80 و.إ عند 37°C.',
      'في المجال [37°C – 60°C]: تتناقص السرعة الابتدائية بسرعة من 80 و.إ إلى أن تنعدم (0 و.إ) عند 60°C.',
    ],
    chipsRelation: [
      'كلّما اقتربت درجة الحرارة من 37°C ارتفعت سرعة التفاعل، وكلّما ابتعدت عنها (انخفاضًا أو ارتفاعًا) تناقصت السرعة.',
    ],
    chipsConclusion: [
      'ومنه نستنتج أنّ النشاط الإنزيمي يتأثّر بدرجة الحرارة وله درجة حرارة مثلى تساوي 37°C يبلغ عندها نشاطه الأعظمي.',
    ],
    criteres: {
      motsDefinition: ['يمثل', 'المنحني', 'السرعه', 'الحراره'],
      valeursAttendues: ['37', '80', '60', '0'],
      unitesAttendues: ['°c', 'درجه', 'و.ا', 'وحده'],
      motsConclusion: ['نستنتج', 'مثلي', '37', 'يتاثر', 'الحراره'],
    },
    modele20: {
      definition:
        'يمثّل المنحنى تغيّرات السرعة الابتدائية Vi (و.إ) بدلالة درجة الحرارة (°C)، حيث نلاحظ:',
      deconstruction:
        'في المجال [10°C – 37°C] تتزايد Vi من 8 و.إ لتبلغ قيمة أعظمية 80 و.إ عند 37°C، ثم في المجال [37°C – 60°C] تتناقص بسرعة لتنعدم (0 و.إ) عند 60°C.',
      relation:
        'فكلّما اقتربنا من 37°C زاد النشاط، وكلّما ابتعدنا عنها تناقص النشاط الإنزيمي.',
      conclusion:
        'ومنه نستنتج أنّ للإنزيم درجة حرارة مثلى (37°C) يكون عندها نشاطه أعظميًا.',
    },
    astuceDarja:
      'المنحنى الجرسي دايمًا يتقسّم لـ 2 مجالات: قبل الذروة [10←37] تزايد، وبعد الذروة [37←60] تناقص حتى الانعدام! وأوعى تكتب هنا «لأن الإنزيم تمسّخ» لأن السؤال «حلّل» برك ماشي «فسّر»!',
    reglePapier:
      'في تحليل منحنى ذي ذروة: قسّم التحليل إلى مجالَين حول الذروة، واذكر القيمة الأعظمية وإحداثياتها مع الوحدات (°C و و.إ).',
  },
  {
    id: 'ap-u3-substrat',
    uniteLabel: 'الوحدة 3 · النشاط الإنزيمي',
    sourceBac: 'منهجية التشبّع الإنزيمي · [S] و Vmax',
    titre: 'تغيّر السرعة الابتدائية Vi بدلالة تركيز الركيزة [S] (ظاهرة التشبّع)',
    consigne: 'حلّل المنحنى الممثّل لتغيّرات Vi بدلالة تركيز الركيزة [S] مبرزًا الاستنتاج (2.00 ن).',
    axeXLabel: 'تركيز الركيزة [S] (mmol/L)',
    axeYLabel: 'السرعة الابتدائية Vi (و.إ)',
    graduationsX: [
      { svgX: 60, label: '0' },
      { svgX: 140, label: '50' },
      { svgX: 220, label: '100' },
      { svgX: 300, label: '200' },
      { svgX: 380, label: '300' },
    ],
    graduationsY: [
      { svgY: 190, label: '0' },
      { svgY: 115, label: '30' },
      { svgY: 45, label: '60' },
    ],
    cheminSvg: 'M 60 190 C 100 120, 155 58, 220 45 L 380 45',
    pointsCritiques: [
      {
        id: 's1',
        svgX: 60,
        svgY: 190,
        valeurX: '0 mmol/L',
        valeurY: '0 و.إ',
        etiquette: 'غياب الركيزة',
        signification: 'تنعدم السرعة الابتدائية (0 و.إ) في غياب الركيزة.',
      },
      {
        id: 's2',
        svgX: 220,
        svgY: 45,
        valeurX: '100 mmol/L',
        valeurY: '60 و.إ',
        etiquette: 'بداية الثبات (بلوغ Vmax)',
        signification: 'تتزايد السرعة حتى تبلغ قيمتها الأعظمية Vmax = 60 و.إ عند 100 mmol/L.',
      },
      {
        id: 's3',
        svgX: 380,
        svgY: 45,
        valeurX: '300 mmol/L',
        valeurY: '60 و.إ',
        etiquette: 'طور الثبات (تشبّع المواقع)',
        signification: 'تبقى السرعة ثابتة عند Vmax = 60 و.إ رغم مواصلة رفع [S] إلى 300 mmol/L.',
      },
    ],
    chipsDefinition: [
      'يمثّل المنحنى تغيّرات السرعة الابتدائية للتفاعل الإنزيمي Vi (و.إ) بدلالة تركيز الركيزة [S] (mmol/L)، حيث نلاحظ:',
    ],
    chipsDeconstruction: [
      'في التراكيز المنخفضة [0 – 100 mmol/L]: تتزايد السرعة الابتدائية بسرعة من 0 إلى أن تبلغ قيمة أعظمية Vmax = 60 و.إ عند 100 mmol/L.',
      'في التراكيز المرتفعة [100 – 300 mmol/L]: تبقى السرعة الابتدائية ثابتة عند Vmax = 60 و.إ رغم زيادة تركيز الركيزة.',
    ],
    chipsRelation: [
      'كلّما زاد تركيز الركيزة زادت سرعة التفاعل في التراكيز المنخفضة، ثم تصبح السرعة مستقلة عن [S] ابتداءً من 100 mmol/L.',
    ],
    chipsConclusion: [
      'ومنه نستنتج أنّ سرعة التفاعل الإنزيمي محدودة بسرعة أعظمية Vmax لا يمكن تجاوزها عند التراكيز المرتفعة من الركيزة (تَشبّع المواقع الفعّالة).',
    ],
    criteres: {
      motsDefinition: ['يمثل', 'المنحني', 'السرعه', 'الركيزه'],
      valeursAttendues: ['0', '100', '60', '300'],
      unitesAttendues: ['mmol', 'و.ا', 'vmax', 'وحده'],
      motsConclusion: ['نستنتج', 'تشبع', 'اعظميه', 'vmax', 'محدوده'],
    },
    modele20: {
      definition:
        'يمثّل المنحنى تغيّرات السرعة الابتدائية Vi (و.إ) بدلالة تركيز الركيزة [S] (mmol/L)، حيث نلاحظ:',
      deconstruction:
        'من 0 إلى 100 mmol/L تتزايد Vi تدريجيًا من 0 إلى 60 و.إ (Vmax)، ثم من 100 إلى 300 mmol/L تثبت السرعة عند القيمة الأعظمية 60 و.إ رغم مواصلة زيادة [S].',
      relation:
        'فكلّما زاد [S] في التراكيز المنخفضة زادت Vi، لكن ابتداءً من 100 mmol/L لا يؤدّي رفع [S] إلى أي زيادة إضافية.',
      conclusion:
        'ومنه نستنتج أنّ نشاط الإنزيم يبلغ سرعة أعظمية Vmax نتيجة تشبّع جميع المواقع الفعّالة للإنزيم بالركيزة.',
    },
    astuceDarja:
      'غير تشوف منحنى يطلع وبعدين يولي خط أفقي ثابت، لازم تذكر عبارة «رغم مواصلة زيادة تركيز الركيزة» وتختم في الاستنتاج بـ «بلوغ Vmax / تشبّع المواقع الفعّالة»!',
    reglePapier:
      'في منحنيات التشبّع: قسّم المجال إلى (تزايد حتى نقطة الانعطاف) + (ثبات عند Vmax رغم زيادة المتغيّر) ثم الاستنتاج.',
  },
];

// ── محرّك التصحيح الآلي الحتمي لورقة التحليل (0.00 إلى 2.00 ن) ──
export function evaluerAnalyseProf(
  cas: CasAnalyseProf,
  brouillon: BrouillonAnalyseProf,
): EvaluationAnalyseProf {
  const defNorm = normaliserArabe(brouillon.definition);
  const decNorm = normaliserArabe(brouillon.deconstruction);
  const relNorm = normaliserArabe(brouillon.relation);
  const conNorm = normaliserArabe(brouillon.conclusion);

  // 1) التعريف (+0.25ن)
  const defHits = cas.criteres.motsDefinition.filter((m) => contientMotCleArabe(defNorm, m));
  const definitionOk =
    defNorm.length >= 18 &&
    (defNorm.includes('يمثل') || defNorm.includes('تغير') || defNorm.includes('بدلاله')) &&
    defHits.length >= 2;
  const scoreDefinition = definitionOk ? 0.25 : 0;

  // 2) التفكيك بالأرقام والوحدات (+0.75ن)
  const valHits = cas.criteres.valeursAttendues.filter((v) => decNorm.includes(v.toLowerCase()));
  const uniteHit = cas.criteres.unitesAttendues.some((u) => decNorm.includes(normaliserArabe(u)));
  let scoreDeconstruction = 0;
  if (valHits.length >= 2 && uniteHit && decNorm.length >= 25) {
    scoreDeconstruction = 0.75;
  } else if (valHits.length >= 1 && decNorm.length >= 18) {
    scoreDeconstruction = 0.5;
  } else if (decNorm.length >= 15) {
    scoreDeconstruction = 0.25;
  }
  const deconstructionOk = scoreDeconstruction === 0.75;

  // 3) العلاقة المنطقية «كلّما...» (+0.50ن)
  const aConnecteurRelation =
    relNorm.includes('كلما') ||
    relNorm.includes('علاقه') ||
    relNorm.includes('عكسيه') ||
    relNorm.includes('طرديه') ||
    relNorm.includes('رغم') ||
    relNorm.includes('ابتداء');
  const relationOk = relNorm.length >= 16 && aConnecteurRelation;
  const scoreRelation = relationOk ? 0.5 : relNorm.length >= 16 ? 0.25 : 0;

  // 4) الاستنتاج (+0.50ن)
  const conHits = cas.criteres.motsConclusion.filter((m) => contientMotCleArabe(conNorm, m));
  const aIntroConclusion =
    conNorm.includes('نستنتج') ||
    conNorm.includes('استنتاج') ||
    conNorm.includes('اذن') ||
    conNorm.includes('ومنه');
  const conclusionOk = conNorm.length >= 16 && aIntroConclusion && conHits.length >= 2;
  const scoreConclusion = conclusionOk ? 0.5 : conHits.length >= 1 && conNorm.length >= 14 ? 0.25 : 0;

  // رادار الكلمات الممنوعة (نفحص «لأنّ» داخل قسم التفكيك فقط لأنه تحليل لا تفسير!)
  const alertesDeconstruction = detecterMotsInterdits(brouillon.deconstruction, true);
  const alertesAutres = detecterMotsInterdits(
    `${brouillon.definition} ${brouillon.relation} ${brouillon.conclusion}`,
    false,
  );
  const vus = new Set<string>();
  const motsInterdits: AlerteMotInterdit[] = [];
  for (const al of [...alertesDeconstruction, ...alertesAutres]) {
    if (!vus.has(al.motTrouve)) {
      vus.add(al.motTrouve);
      motsInterdits.push(al);
    }
  }

  const penaliteMotsInterdits = Math.min(0.75, motsInterdits.length * 0.25);
  const brutTotal = scoreDefinition + scoreDeconstruction + scoreRelation + scoreConclusion;
  const noteTotale = Math.max(0, Math.round((brutTotal - penaliteMotsInterdits) * 100) / 100);
  const reussi = noteTotale >= 1.75 && motsInterdits.length === 0;

  let verdict = 'ورقة تحتاج استكمال المعايير المنهجية الأربعة.';
  if (motsInterdits.length > 0) {
    verdict = `تنبيه المصحّح: رصدنا ${motsInterdits.length} صياغة ممنوعة خفضت علامتك بـ -${penaliteMotsInterdits.toFixed(2)}ن — صحّحها فورًا!`;
  } else if (noteTotale === 2) {
    verdict = 'تحليل وزاري 2.00 / 2.00! دقّة في الأرقام، الوحدات، العلاقة والاستنتاج.';
  } else if (noteTotale >= 1.5) {
    verdict = 'تحليل جيّد جدًا! أتمم المعيار الناقص لتبلغ العلامة الكاملة 2.00 / 2.00.';
  }

  return {
    noteTotale,
    noteMax: 2,
    scoreDefinition,
    scoreDeconstruction,
    scoreRelation,
    scoreConclusion,
    penaliteMotsInterdits,
    motsInterdits,
    details: {
      definitionOk,
      deconstructionOk,
      relationOk,
      conclusionOk,
    },
    reussi,
    verdict,
  };
}

// ── محرّك تقييم صياغة المشكل العلمي (للخطوة 1: المسطّر الذكي) ──
export function evaluerProblemeScientifique(
  texte: string,
  motsClesAttendus: string[],
): EvaluationProblemeScientifique {
  const brut = texte.trim();
  const norm = normaliserArabe(brut);

  const aQuestionFermeeHal = /^(ف)?هل(\s|$)/.test(norm);
  const aOuvertureValide =
    !aQuestionFermeeHal &&
    /^(ف)?(كيف|ما\s+هو|ما\s+هي|ما\s+علاقه|ما\s+دور|اين|ما\s+مستوي|ما\s+اليه)/.test(norm);
  const aPointInterrogation = brut.includes('؟') || brut.includes('?');

  const motsClesTrouves: string[] = [];
  const motsClesManquants: string[] = [];
  for (const mc of motsClesAttendus) {
    if (contientMotCleArabe(norm, mc)) {
      motsClesTrouves.push(mc);
    } else {
      motsClesManquants.push(mc);
    }
  }

  const ratioMots =
    motsClesAttendus.length > 0 ? motsClesTrouves.length / motsClesAttendus.length : 1;

  let score = 0;
  if (aOuvertureValide) score += 35;
  if (aPointInterrogation) score += 15;
  score += Math.round(ratioMots * 50);
  if (aQuestionFermeeHal) score = Math.min(score, 30);

  const ok = aOuvertureValide && aPointInterrogation && ratioMots >= 0.5 && brut.length >= 15;

  let feedback = '';
  if (brut.length < 10) {
    feedback = 'اكتب المشكل العلمي أو ركّبه من الرقائق بالأسفل ليتحقّق منه المصحّح.';
  } else if (aQuestionFermeeHal) {
    feedback = '✕ تجنّب البدء بـ «هل»! المشكل العلمي سؤال مفتوح يبدأ بـ «كيف / ما هو / أين» وليس سؤالًا جوابه نعم أو لا.';
  } else if (!aOuvertureValide) {
    feedback = '✕ ابدأ المشكل العلمي بأداة استفهام علمية مفتوحة مثل: «كيف... / ما هو... / أين...».';
  } else if (!aPointInterrogation) {
    feedback = '✕ لا تنسَ علامة الاستفهام (؟) في نهاية المشكل العلمي (+0.25ن مضمونة).';
  } else if (ratioMots < 0.5) {
    feedback = `اقتربتَ! أضِف المصطلحات المفتاحية من السياق (${motsClesManquants.slice(0, 2).join('، ')}) ليصبح المشكل دقيقًا.`;
  } else {
    feedback = '✓ مشكل علمي وزاري دقيق (+0.25ن مضمونة في المقدّمة)!';
  }

  return {
    ok,
    score: Math.min(100, score),
    aOuvertureValide,
    aQuestionFermeeHal,
    aPointInterrogation,
    motsClesTrouves,
    motsClesManquants,
    feedback,
  };
}

// ── محرّك تقييم إعادة التحرير الوزارية الحرّة (للخطوة 4: مترجم المصطلح الوزاري) ──
export function evaluerReecritureMinisterielle(
  texte: string,
  motsClesRequis: string[],
): EvaluationReecritureMinisterielle {
  const brut = texte.trim();
  const norm = normaliserArabe(brut);
  const motsInterditsDetectes = detecterMotsInterdits(brut, false);

  const motsClesTrouves: string[] = [];
  const motsClesManquants: string[] = [];
  for (const mc of motsClesRequis) {
    if (contientMotCleArabe(norm, mc)) {
      motsClesTrouves.push(mc);
    } else {
      motsClesManquants.push(mc);
    }
  }

  const ratio = motsClesRequis.length > 0 ? motsClesTrouves.length / motsClesRequis.length : 1;
  const penalite = motsInterditsDetectes.length * 30;
  const score = Math.max(0, Math.min(100, Math.round(ratio * 100) - penalite));
  const ok = motsInterditsDetectes.length === 0 && ratio >= 0.66 && brut.length >= 18;

  let feedback = '';
  if (brut.length < 10) {
    feedback = 'اكتب الجملة المصحّحة أو اضغط على رقائق المصطلحات الوزارية لتركيبها.';
  } else if (motsInterditsDetectes.length > 0) {
    feedback = `✕ ما زالت تحتوي على عبارة مرفوضة (${motsInterditsDetectes[0].motTrouve}): ${motsInterditsDetectes[0].remplacement}`;
  } else if (!ok) {
    feedback = `تقدّم جيّد (${score}%)! أضف المصطلح العلمي الناقص: «${motsClesManquants[0] ?? ''}».`;
  } else {
    feedback = '✓ صياغة وزارية محكمة 20/20! استعملتَ المصطلحات المفتاحية دون أيّ تعبير عامّي.';
  }

  return {
    ok,
    score,
    motsClesTrouves,
    motsClesManquants,
    motsInterditsDetectes,
    feedback,
  };
}

// ── الحفظ المحلي ──
export function chargerAnalysesProfReussies(): string[] {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE_ANALYSE_PROF);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderAnalysesProfReussies(ids: string[]): void {
  try {
    localStorage.setItem(CLE_STOCKAGE_ANALYSE_PROF, JSON.stringify(ids));
  } catch {
    // تجاهل في وضع التصفح الخاص
  }
}
