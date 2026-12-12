// المنهجية السريعة (90 ثانية) — صفر دروس طويلة، 100% منعكسات باك:
// 1) 5 قوالب إجابة جاهزة (تغطّي ~95% من نقاط شبكة ONEC، <= 40 كلمة لكل قالب)
// 2) تحدّي «صحّح ورقة زميلك (90 ثانية)» من 3 بطاقات باللمس فقط، يعيد استغلال COPIES_CORRECTEUR
// 3) ربط فوري (Just-in-Time) بين أيّ فعل أدائي في موضوع الباك والقالب الموافق له

import {
  COPIES_CORRECTEUR,
  type ClauseCopie,
  type CopieCorrecteur,
  type TypeFauteCopie,
} from './laboReponse';

export type MouleBacId =
  | 'analyse'
  | 'interpretation'
  | 'complexe'
  | 'texte_scientifique'
  | 'demarche';

export interface MouleBac {
  id: MouleBacId;
  titre: string;
  sousTitre: string;
  badge: string;
  /** خلاصة المطلوب في سطرين بحدّ أقصى (<= 20 كلمة) */
  requisCourt: string;
  /** 3 خطوات مختصرة جدًّا يبحث عنها المصحّح */
  etapes: [string, string, string];
  /** سطر الفخّ الأحمر (<= 12 كلمة) */
  piegeRouge: string;
  /** مثال حقيقي من الباك: قبل (0.25/1) مقابل بعد (1/1) */
  sourceBac: string;
  avant025: string;
  apres100: string;
  verbesCles: readonly string[];
}

export const MOULES_BAC_5: readonly MouleBac[] = [
  {
    id: 'analyse',
    titre: 'التحليل',
    sousTitre: 'تعريف الوثيقة ← أرقام ← استنتاج',
    badge: 'الوثائق',
    requisCourt: 'عرّف الوثيقة، اذكر تغيّر الأرقام والوحدات، ثمّ اكتب الاستنتاج.',
    etapes: [
      'عرّف بالوثيقة والشرط التجريبي.',
      'اذكر تغيّر الأرقام والوحدات بدقّة.',
      'أنهِ بجملة استنتاج موجزة.',
    ],
    piegeRouge: 'لا تذكر السبب («لأنّ») داخل التحليل أبدًا.',
    sourceBac: 'باك 2026 · الألبومين',
    avant025: 'ينخفض الألبومين عند المريض لأنّ الكلية تالفة.',
    apres100: 'ينخفض الألبومين من 42 إلى 24 g/L عند المصاب. الاستنتاج: الإصابة ترتبط بنقصه.',
    verbesCles: ['حلّل', 'حلل', 'تحليل', 'قارن', 'صف', 'استخرج'],
  },
  {
    id: 'interpretation',
    titre: 'التفسير',
    sousTitre: 'الظاهرة ← السبب العلمي (يعود إلى...)',
    badge: 'الآلية',
    requisCourt: 'اذكر الظاهرة باختصار، ثمّ اربطها بالسبب العلمي بعبارة «يعود إلى».',
    etapes: [
      'اذكر الظاهرة الملاحَظة باختصار.',
      'اشرح السبب العلمي بعبارة «يعود إلى».',
      'وظّف المصطلحات الوزارية الدقيقة.',
    ],
    piegeRouge: 'لا تكرّر قراءة الأرقام؛ التفسير يجيب عن «لماذا».',
    sourceBac: 'باك 2025 · التثبيط',
    avant025: 'تنخفض السرعة من 100% إلى 18% مع المثبّط.',
    apres100: 'يعود انخفاض السرعة إلى تثبّت المثبّط بالموقع الفعّال، ما يمنع تشكّل المعقّد ES.',
    verbesCles: ['فسّر', 'فسر', 'تفسير', 'علّل', 'علل', 'برّر'],
  },
  {
    id: 'complexe',
    titre: 'الربط بين الوثائق (بيّن / اشرح)',
    sousTitre: 'استنتاج كلّ شكل ← ربط للإجابة',
    badge: 'الأكثر ورودًا',
    requisCourt: 'استغلّ كلّ شكل واستنتج منه، ثمّ اربط الاستنتاجات للإجابة.',
    etapes: [
      'حلّل كلّ شكل لوحده مع استنتاج جزئي.',
      'اربط الاستنتاجات للإجابة عن السؤال.',
      'تأكّد من عدم إهمال أيّ شكل.',
    ],
    piegeRouge: 'لا تقفز للجواب قبل استغلال كلّ شكل على حدة.',
    sourceBac: 'باك 2026 · ت2',
    avant025: 'الدواء فعّال لأنّه يوقف البروتين مباشرة.',
    apres100: 'الشكل أ: يرتبط الدواء بـ ARNm. الشكل ب: تتوقّف الترجمة 92%. الربط: يمنع تصنيع البروتين.',
    verbesCles: ['بيّن', 'بين', 'اشرح', 'ناقش', 'وضّح', 'وضح', 'أثبت', 'برهن', 'استدل'],
  },
  {
    id: 'texte_scientifique',
    titre: 'النصّ العلمي (ت1 · 5 ن)',
    sousTitre: 'مقدّمة بمشكل ← عرض ← خاتمة',
    badge: '5 ن',
    requisCourt: 'مقدّمة تنتهي بسؤال (؟)، عرض متسلسل بالكلمات المفتاحية، وخاتمة.',
    etapes: [
      'مقدّمة تمهّد وتنتهي بسؤال المشكل (؟).',
      'عرض متسلسل يضمّ الكلمات المفتاحية.',
      'خاتمة قصيرة تجيب عن المشكل.',
    ],
    piegeRouge: 'لا تكتب فقرة سردية بلا سؤال مشكل أو خاتمة.',
    sourceBac: 'باك 2026 · ت1',
    avant025: 'البروتين مهمّ ويتغيّر إذا تغيّرت المورّثة.',
    apres100: 'مقدّمة: كيف تحدّد البنية وظيفة البروتين؟ عرض: تتابع الأحماض ← روابط ← موقع فعّال. خاتمة: أيّ خلل يُفقد الوظيفة.',
    verbesCles: ['نص علمي', 'نصًا علميًا', 'نصا علميا', 'اكتب نص', 'لخّص'],
  },
  {
    id: 'demarche',
    titre: 'المسعى العلمي (ت3 · 8 ن)',
    sousTitre: 'فرضية ← مصادقة بالأدلّة ← تركيب',
    badge: '8 ن',
    requisCourt: 'اقترح فرضية من الجزء 1، صادق عليها بأدلّة الجزء 2، ثمّ ركّب.',
    etapes: [
      'اقترح فرضية وجيهة من الجزء 1.',
      'صادق عليها بأدلّة وثائق الجزء 2.',
      'أنجز التركيب أو المخطّط النهائي.',
    ],
    piegeRouge: 'لا تقترح فرضية تناقض إحدى وثائق الجزء الأوّل.',
    sourceBac: 'باك 2026 · ت3',
    avant025: 'أقترح أنّ السمّ يقتل الخلية العصبية.',
    apres100: 'الفرضية: يثبّط السمّ قنوات Na⁺ بعد المشبكية. المصادقة: تراجع Na⁺ بـ 85% يؤكّد الفرضية.',
    verbesCles: ['فرضية', 'اقترح', 'صادق', 'تحقّق', 'مسعى', 'ركّب', 'خطّط', 'مخطّط'],
  },
];

export function trouverMoulePourVerbe(verbe?: string, texte?: string): MouleBac {
  const source = `${verbe ?? ''} ${texte ?? ''}`;
  // أولوية قصوى للنص العلمي والمسعى العلمي حين يردان صراحة في التعليمة
  if (/نص[ًَّا]*\s*علمي|المشكل\s*العلمي/.test(source)) {
    return MOULES_BAC_5[3];
  }
  if (/فرضي|صادق|المسعى|مخطّط|مخطط\s*تحصيلي|تركيب/.test(source)) {
    return MOULES_BAC_5[4];
  }
  if (/بيّن|بين\b|اشرح|ناقش|وضّح|وضح|أثبت|برهن|باستغلال/.test(source)) {
    return MOULES_BAC_5[2];
  }
  if (/فسّر|فسر|علّل|علل|برّر/.test(source)) {
    return MOULES_BAC_5[1];
  }
  if (/حلّل|حلل|قارن|صف\b|استخرج|حدّد/.test(source)) {
    return MOULES_BAC_5[0];
  }
  // الافتراضي في الباك عند التعليمة المركّبة المفتوحة
  return MOULES_BAC_5[2];
}

// ───────────────────────────────────────────────────────────────────────────
// تحدّي «صحّح ورقة زميلك (90 ثانية)» — 3 بطاقات سريعة باللمس فقط
// ───────────────────────────────────────────────────────────────────────────

export interface CarteCopie90s {
  id: string;
  uniteId: string;
  uniteLabel: string;
  consigne: string;
  /** إجابة تلميذ قصيرة (سطران–3 أسطر): جملة سليمة + جملة بها خلل ONEC */
  phraseSaine: string;
  phraseFautive: string;
  /** أين ضاعت 0.50 ن في هذه الإجابة؟ (3 خيارات قصيرة) */
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  /** تصحيح المصحّح الفوري في سطر واحد */
  correctionCourte: string;
  regleMemo: string;
}

const CHOIX_PAR_FAUTE: Record<TypeFauteCopie, string> = {
  paraphrase: 'حشو عامّ وإعادة سرد بلا أرقام ولا استغلال دقيق للوثيقة',
  parachutage: 'إسقاط معلومات محفوظة من الدرس خارج حدود السند والتعليمة',
  anthropomorphisme: 'تعبير غير علمي (مجاز أو صياغة عامّية) يرفضه المصحّح',
  echelle: 'استنتاج متسرّع أو تعميم خاطئ غير مثبت بنتائج التجربة',
};

const DISTRACTEURS_SUPP: readonly string[] = [
  'كتب الاستنتاج في سطر مستقلّ بعد استغلال الوثيقة',
  'استعمل القيم الرقمية والوحدات الظاهرة على المنحنى',
  'ذكر عنوان الوثيقة والشروط التجريبية قبل التحليل',
];

const TYPES_FAUTES: readonly TypeFauteCopie[] = [
  'paraphrase',
  'parachutage',
  'anthropomorphisme',
  'echelle',
];

function choisirFauteEtSaine(
  copie: CopieCorrecteur,
  decalage: number,
): { saine: ClauseCopie; fautive: ClauseCopie; typeFaute: TypeFauteCopie } {
  const saines = copie.clauses.filter((c) => !c.fautive);
  const fautives = copie.clauses.filter((c) => c.fautive && c.type);
  const saine = saines[decalage % Math.max(1, saines.length)] ?? copie.clauses[0];
  const fautive = fautives[decalage % Math.max(1, fautives.length)] ?? copie.clauses[0];
  const typeFaute: TypeFauteCopie = fautive.type ?? 'paraphrase';
  return { saine, fautive, typeFaute };
}

function construireOptions3(
  typeFaute: TypeFauteCopie,
  seed: number,
): { options: [string, string, string]; bonneIndex: 0 | 1 | 2 } {
  const bonne = CHOIX_PAR_FAUTE[typeFaute];
  const autresTypes = TYPES_FAUTES.filter((t) => t !== typeFaute);
  const dist1 = CHOIX_PAR_FAUTE[autresTypes[seed % autresTypes.length]];
  const dist2 = DISTRACTEURS_SUPP[seed % DISTRACTEURS_SUPP.length];

  const pos = (seed % 3) as 0 | 1 | 2;
  if (pos === 0) return { options: [bonne, dist1, dist2], bonneIndex: 0 };
  if (pos === 1) return { options: [dist1, bonne, dist2], bonneIndex: 1 };
  return { options: [dist1, dist2, bonne], bonneIndex: 2 };
}

/**
 * يبني جولة «صحّح ورقة زميلك (90 ثانية)» من 3 بطاقات باللمس فقط،
 * انطلاقًا من قاعدة COPIES_CORRECTEUR الحالية (صفر محتوى مكرّر).
 */
export function construireDefiCopie90s(options?: {
  uniteId?: string;
  tour?: number;
}): CarteCopie90s[] {
  const tour = Math.max(0, options?.tour ?? 0);
  const pool = [...COPIES_CORRECTEUR];
  if (pool.length === 0) return [];

  const selection: CopieCorrecteur[] = [];
  if (options?.uniteId && tour === 0) {
    const cible = pool.find((c) => c.uniteId === options.uniteId);
    if (cible) selection.push(cible);
  }

  const depart = (tour * 3) % pool.length;
  for (let i = 0; i < pool.length && selection.length < 3; i++) {
    const candidat = pool[(depart + i) % pool.length];
    if (!selection.some((s) => s.id === candidat.id)) {
      selection.push(candidat);
    }
  }

  return selection.slice(0, 3).map((copie, idx) => {
    const seed = tour * 7 + idx * 5 + copie.id.length;
    const { saine, fautive, typeFaute } = choisirFauteEtSaine(copie, tour + idx);
    const { options: opts, bonneIndex } = construireOptions3(typeFaute, seed);

    return {
      id: `${copie.id}:${fautive.id}:t${tour}`,
      uniteId: copie.uniteId,
      uniteLabel: copie.uniteLabel,
      consigne: copie.consigne,
      phraseSaine: saine.texte,
      phraseFautive: fautive.texte,
      options: opts,
      bonneIndex,
      correctionCourte: fautive.diagnostic ?? copie.leconCle,
      regleMemo: copie.leconCle,
    };
  });
}

// ───────────────────────────────────────────────────────────────────────────
// تحدّي «تحليل أم تفسير؟ (60 ثانية)» — 4 بطاقات سريعة باللمس فقط (صفر كتابة)
// ───────────────────────────────────────────────────────────────────────────

export type CategorieEnonce60s = 'analyse' | 'interpretation' | 'conclusion';

export interface CarteAnalyse60s {
  id: string;
  uniteId: string;
  sourceDoc: string;
  donneesExtrait: string;
  phraseEleve: string;
  bonneCategorie: CategorieEnonce60s;
  explication: string;
  piege: string;
}

export const CARTES_ANALYSE_INTERPRETATION_60S: readonly CarteAnalyse60s[] = [
  {
    id: 'ai-1',
    uniteId: 'u1',
    sourceDoc: 'منحنى نسبة إدماج اليوريدين المشعّ (وحدة 1)',
    donneesExtrait: 'شاهد: 100% · مع ألفا أمانيتين (1 µg/mL): 12%',
    phraseEleve: 'عند إضافة ألفا أمانيتين بتركيز 1 µg/mL تنخفض نسبة إدماج اليوريدين المشعّ من 100% إلى 12%.',
    bonneCategorie: 'analyse',
    explication: 'تصف تغيّر الأرقام الظاهرة في الوثيقة دون سبب ← تحليل.',
    piege: 'التحليل يقرأ الأرقام والوحدات دون «لأنّ» أو «يعود إلى».',
  },
  {
    id: 'ai-2',
    uniteId: 'u3',
    sourceDoc: 'منحنى السرعة الابتدائية Vi بدلالة درجة الحرارة (وحدة 3)',
    donneesExtrait: 'عند 37°C: Vi = 100% · عند 65°C: Vi = 0%',
    phraseEleve: 'انعدام النشاط الإنزيمي عند 65°C يعود إلى تكسّر الروابط الضعيفة وفقدان البنية الفراغية للموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'تذكر السبب الجزيئي بعبارة «يعود إلى» ← تفسير.',
    piege: 'لا تضع جملة التفسير داخل فقرة التحليل.',
  },
  {
    id: 'ai-3',
    uniteId: 'u4',
    sourceDoc: 'جدول بقاء الفئران بعد حقن المصل أو اللمفاويات LTc (وحدة 4)',
    donneesExtrait: 'حقن المصل فقط: موت الفأر · حقن LTc: بقاء الفأر حيًّا',
    phraseEleve: 'الاستجابة المناعية ضدّ هذا المستضدّ ذات وساطة خلوية تتدخّل فيها اللمفاويات LTc.',
    bonneCategorie: 'conclusion',
    explication: 'تلخّص الخلاصة البيولوجية المستخلصة بلا أرقام ← استنتاج.',
    piege: 'الاستنتاج جملة واحدة تجيب عمّا أثبتته الوثيقة.',
  },
  {
    id: 'ai-4',
    uniteId: 'u5',
    sourceDoc: 'تسجيل كمون بعد مشبكي (PPSE) مع سمّ عصبي (وحدة 5)',
    donneesExtrait: 'قبل السمّ: سعة PPSE = 15 mV · بعد السمّ: 2 mV',
    phraseEleve: 'تناقص سعة PPSE من 15 mV إلى 2 mV ناتج عن تثبّت السمّ على مستقبلات الأستيل كولين ومنع تدفّق Na⁺.',
    bonneCategorie: 'interpretation',
    explication: 'تربط النتيجة بالسبب الجزيئي («ناتج عن») ← تفسير.',
    piege: 'أيّ جملة تحتوي على «ناتج عن / بسبب» هي تفسير.',
  },
  {
    id: 'ai-5',
    uniteId: 'u6',
    sourceDoc: 'تركيز O₂ في معلّق صانعات خضراء (ظلام ثمّ ضوء)',
    donneesExtrait: '0–2 د (ظلام): O₂ ثابت 210 µmol/L · 2–5 د (ضوء): يرتفع إلى 340 µmol/L',
    phraseEleve: 'في الظلام (0 إلى 2 د) يبقى تركيز O₂ ثابتًا عند 210 µmol/L، وعند الإضاءة يرتفع تدريجيًا ليبلغ 340 µmol/L.',
    bonneCategorie: 'analyse',
    explication: 'تقسيم زمني دقيق مع القيم والوحدات دون سبب ← تحليل.',
    piege: 'قسّم المنحنى لمجالات زمنية واذكر الأرقام والوحدات.',
  },
  {
    id: 'ai-6',
    uniteId: 'u2',
    sourceDoc: 'تغيّر البنية الفراغية لبروتين بعد طفرة استبدال (وحدة 2)',
    donneesExtrait: 'بروتين سليم: جسر ثنائي الكبريت بين Cys40–Cys95 · طافر: غياب الجسر وفقدان الوظيفة',
    phraseEleve: 'تحافظ الروابط الكيميائية بين جذور الأحماض الأمينية على استقرار البنية الفراغية الوظيفية للبروتين.',
    bonneCategorie: 'conclusion',
    explication: 'قاعدة علمية مستخلصة من مقارنة الحالتين ← استنتاج.',
    piege: 'الاستنتاج يعمّم الدلالة العلمية في سطر واحد.',
  },
  {
    id: 'ai-7',
    uniteId: 'u3',
    sourceDoc: 'حركية إنزيم مع ركيزة طبيعية ومثبّط تنافسي (وحدة 3)',
    donneesExtrait: 'تركيز الركيزة ضعيف: انخفاض Vi بـ 60% · تركيز ركيزة مرتفع جدًّا: عودة Vi إلى Vmax',
    phraseEleve: 'يعود استرجاع السرعة القصوى عند التراكيز العالية للركيزة إلى إزاحة المثبّط التنافسي من الموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'تشرح آلية التنافس على الموقع الفعّال ← تفسير.',
    piege: 'التحليل يصف عودة Vi، والتفسير يشرح إزاحة المثبّط.',
  },
  {
    id: 'ai-8',
    uniteId: 'u1',
    sourceDoc: 'تتبّع الإشعاع في النواة والهيولى بعد نبضة أحماض أمينية مشعّة',
    donneesExtrait: 'دقيقة 3: إشعاع 90% في الشبكة الهيولية المحبّبة · دقيقة 15: 75% في جهاز غولجي',
    phraseEleve: 'يتحوّل مقرّ الإشعاع من الشبكة الهيولية المحبّبة (90% عند د3) نحو جهاز غولجي (75% عند د15).',
    bonneCategorie: 'analyse',
    explication: 'قراءة موضوعية لتغيّر النسب حسب الزمن ← تحليل.',
    piege: 'لا تقفز لتفسير النقل الحويصلي قبل إنهاء التحليل العددي.',
  },
];

export function construireDefiAnalyse60s(options?: {
  uniteId?: string;
  tour?: number;
}): CarteAnalyse60s[] {
  const tour = Math.max(0, options?.tour ?? 0);
  const pool = [...CARTES_ANALYSE_INTERPRETATION_60S];
  const selection: CarteAnalyse60s[] = [];

  if (options?.uniteId && tour === 0) {
    const cible = pool.find((c) => c.uniteId === options.uniteId);
    if (cible) selection.push(cible);
  }

  const depart = (tour * 4) % pool.length;
  for (let i = 0; i < pool.length && selection.length < 4; i++) {
    const cand = pool[(depart + i) % pool.length];
    if (!selection.some((s) => s.id === cand.id)) {
      selection.push(cand);
    }
  }
  return selection.slice(0, 4);
}

export function compterMotsMoule(moule: MouleBac): number {
  const texte = [...moule.etapes, moule.piegeRouge].join(' ').trim();
  return texte.split(/\s+/).filter(Boolean).length;
}
