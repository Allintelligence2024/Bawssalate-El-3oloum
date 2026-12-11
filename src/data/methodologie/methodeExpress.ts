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
  /** 3 خطوات مختصرة جدًّا يبحث عنها المصحّح */
  etapes: [string, string, string];
  /** سطر الفخّ الأحمر (0.50 ن) */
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
    sousTitre: 'تعريف الوثيقة ← تفكيك القيم ← استنتاج',
    badge: 'الوثائق',
    etapes: [
      'عرّف بالوثيقة (تغيّر المتغيّر بدلالة الشرط التجريبي).',
      'فكّك القيم والمجالات بدقّة مع ذكر الأرقام والوحدات.',
      'أنهِ بجملة استنتاج موجزة تبرز الدلالة المباشرة.',
    ],
    piegeRouge: 'لا تفسّر أبدًا داخل التحليل ولا تُسقط معلومات من الدرس.',
    sourceBac: 'باك 2026 · م1 (الألبومين)',
    avant025: 'نلاحظ أنّ الألبومين يتناقص عند المريض لأنّ الكلية تالفة ولا تصفي الدم.',
    apres100: 'يمثّل المنحنى تركيز الألبومين الدموي؛ يبلغ 42 g/L عند السليم وينخفض إلى 24 g/L عند المصاب. الاستنتاج: الإصابة ترتبط بنقص الألبومين الدموي.',
    verbesCles: ['حلّل', 'حلل', 'تحليل', 'قارن', 'صف', 'استخرج'],
  },
  {
    id: 'interpretation',
    titre: 'التفسير',
    sousTitre: 'الظاهرة ← السبب العلمي (يعود ذلك إلى...)',
    badge: 'الآلية',
    etapes: [
      'اذكر الظاهرة الملاحَظة باختصار شديد.',
      'اربطها بالسبب العلمي: «يعود ذلك إلى / لأنّ...».',
      'وظّف المصطلحات الوزارية الدقيقة (إنزيم، قناة، روابط...).',
    ],
    piegeRouge: 'لا تُعد قراءة المنحنى؛ التفسير يجيب عن «لماذا» لا «ماذا».',
    sourceBac: 'باك 2025 · م2 (التثبيط الإنزيمي)',
    avant025: 'تنخفض سرعة التفاعل من 100% إلى 18% عند إضافة المثبّط.',
    apres100: 'يعود انخفاض السرعة الابتدائية إلى ارتباط المثبّط بالموقع الفعّال، ما يمنع تشكّل المعقّد إنزيم–ركيزة (ES).',
    verbesCles: ['فسّر', 'فسر', 'تفسير', 'علّل', 'علل', 'برّر'],
  },
  {
    id: 'complexe',
    titre: 'المهمّة المركّبة (بيّن / اشرح / ناقش)',
    sousTitre: 'استغلال كلّ شكل + استنتاج جزئي ← ربط للإجابة',
    badge: 'الأكثر ورودًا',
    etapes: [
      'استغلّ كلّ شكل لوحده (تحليل/مقارنة + استنتاج جزئي).',
      'اربط الاستنتاجات الجزئية للإجابة المباشرة على التعليمة.',
      'تأكّد من عدم إهمال أيّ شكل أو جدول في السند.',
    ],
    piegeRouge: 'لا تقفز للجواب النهائي قبل استغلال كلّ شكل على حدة.',
    sourceBac: 'باك 2026 · م1 · ت2 (تثبيط التعبير المورثي)',
    avant025: 'الدواء فعّال لأنّه يوقف البروتين الطافر مباشرة.',
    apres100: 'من الشكل (أ): يرتبط الدواء بـ ARNm الطافر (استنتاج 1). من الشكل (ب): تتوقّف الترجمة بنسبة 92% (استنتاج 2). الربط: يُوقف الدواء تصنيع البروتين الضارّ بمنع ترجمة ARNm.',
    verbesCles: ['بيّن', 'بين', 'اشرح', 'ناقش', 'وضّح', 'وضح', 'أثبت', 'برهن', 'استدل'],
  },
  {
    id: 'texte_scientifique',
    titre: 'النصّ العلمي (ت1 · 5 ن)',
    sousTitre: 'مقدّمة + مشكل ← عرض بكلمات مفتاحية ← خاتمة',
    badge: '5 ن',
    etapes: [
      'مقدّمة تمهّد للموضوع وتنتهي بطرح المشكل العلمي (؟).',
      'عرض منظّم ومنطقي يضمّ الكلمات المفتاحية المسطّرة.',
      'خاتمة موجزة تجيب مباشرة على المشكل المطروح.',
    ],
    piegeRouge: 'لا تكتب فقرة سردية بلا مشكل علمي ولا تترك العرض بلا ترابط.',
    sourceBac: 'باك 2026 · م2 · ت1 (العلاقة بنية–وظيفة)',
    avant025: 'البروتين مهمّ جدًّا ويتكوّن من أحماض أمينية تتغيّر إذا تغيّرت المورّثة.',
    apres100: 'مقدّمة: يتخصّص كلّ بروتين وظيفيًا؛ فكيف تحدّد البنية الفراغية وظيفته؟ العرض: تتابع الأحماض ← روابط كيميائية محدّدة (جسور ثنائية الكبريت، شاردية، هيدروجينية) ← موقع فعّال متكامل. الخاتمة: أيّ خلل بنيوي يُفقد البروتين وظيفته.',
    verbesCles: ['نص علمي', 'نصًا علميًا', 'نصا علميا', 'اكتب نص', 'لخّص'],
  },
  {
    id: 'demarche',
    titre: 'المسعى العلمي (ت3 · 8 ن)',
    sousTitre: 'فرضية وجيهة ← مصادقة بالوثائق ← تركيب',
    badge: '8 ن',
    etapes: [
      'اقترح فرضية تفسيرية وجيهة منسجمة مع معطيات الجزء 1.',
      'صادق عليها في الجزء 2 بتأكيدها أو نفيها بأدلّة الوثائق.',
      'أنجز التركيب النهائي (نصّ أو مخطّط وظيفي شامل).',
    ],
    piegeRouge: 'لا تقترح فرضية تناقض إحدى وثائق الجزء الأوّل.',
    sourceBac: 'باك 2026 · م1 · ت3 (السموم العصبية والمشبك)',
    avant025: 'أقترح أنّ السمّ يقتل الخلية العصبية ثمّ نرى في الوثيقة أنّه يؤثّر على القنوات.',
    apres100: 'الفرضية: يثبّط السمّ انفتاح القنوات الكيميائية لـ Na⁺ بعد المشبكية. المصادقة (الوثيقة 2): تراجع تيار Na⁺ بنسبة 85% مع ثبات تحرير الأستيل كولين يُؤكّد الفرضية وينفي التأثير قبل المشبكي.',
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
    explication: 'هذه الجملة تصف تغيّر القيم العددية الظاهرة في الوثيقة دون ذكر السبب الجزيئي ← فهي تحليل سليم.',
    piege: 'التحليل يكتفي بقراءة المتغيّر والأرقام والوحدات دون «لأنّ» أو «يعود ذلك إلى».',
  },
  {
    id: 'ai-2',
    uniteId: 'u3',
    sourceDoc: 'منحنى السرعة الابتدائية Vi بدلالة درجة الحرارة (وحدة 3)',
    donneesExtrait: 'عند 37°C: Vi = 100% · عند 65°C: Vi = 0%',
    phraseEleve: 'انعدام النشاط الإنزيمي عند 65°C يعود إلى تكسّر الروابط الضعيفة وفقدان البنية الفراغية للموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'استعملت الجملة عبارة سببية («يعود إلى») وشرحت الآلية الجزيئية غير الظاهرة مباشرة على المنحنى ← فهي تفسير.',
    piege: 'لا تكتب جملة التفسير داخل فقرة التحليل، وإلا تخسر نقطة منهجية التحليل.',
  },
  {
    id: 'ai-3',
    uniteId: 'u4',
    sourceDoc: 'جدول بقاء الفئران بعد حقن المصل أو اللمفاويات LTc (وحدة 4)',
    donneesExtrait: 'حقن المصل فقط: موت الفأر · حقن LTc: بقاء الفأر حيًّا',
    phraseEleve: 'الاستجابة المناعية ضدّ هذا المستضدّ ذات وساطة خلوية تتدخّل فيها اللمفاويات LTc.',
    bonneCategorie: 'conclusion',
    explication: 'هذه الجملة تقدّم المعلومة البيولوجية المستخلصة من مقارنة التجربتين دون سرد أرقام ولا آلية تفصيلية ← فهي استنتاج.',
    piege: 'الاستنتاج جملة مختصرة تجيب مباشرة عمّا أضافته الوثيقة لحلّ المشكل.',
  },
  {
    id: 'ai-4',
    uniteId: 'u5',
    sourceDoc: 'تسجيل كمون بعد مشبكي (PPSE) مع سمّ عصبي (وحدة 5)',
    donneesExtrait: 'قبل السمّ: سعة PPSE = 15 mV · بعد السمّ: 2 mV',
    phraseEleve: 'تناقص سعة PPSE من 15 mV إلى 2 mV ناتج عن تثبّت السمّ على مستقبلات الأستيل كولين ومنع تدفّق Na⁺.',
    bonneCategorie: 'interpretation',
    explication: 'ربطت الجملة النتيجة (انخفاض mV) بالسبب الجزيئي (منع تدفّق Na⁺ عبر المستقبلات القنوية) ← فهي تفسير.',
    piege: 'أي جملة تحتوي على «ناتج عن / بسبب / يعود إلى» هي تفسير وليست تحليلًا.',
  },
  {
    id: 'ai-5',
    uniteId: 'u6',
    sourceDoc: 'تركيز O₂ في معلّق صانعات خضراء (ظلام ثمّ ضوء)',
    donneesExtrait: '0–2 د (ظلام): O₂ ثابت 210 µmol/L · 2–5 د (ضوء): يرتفع إلى 340 µmol/L',
    phraseEleve: 'في الظلام (0 إلى 2 د) يبقى تركيز O₂ ثابتًا عند 210 µmol/L، وعند الإضاءة يرتفع تدريجيًا ليبلغ 340 µmol/L.',
    bonneCategorie: 'analyse',
    explication: 'تقسيم زمني دقيق مع القيم والوحدات دون ذكر التحلّل الضوئي للماء ← تحليل نموذجي ONEC.',
    piege: 'التقسيم إلى مجالات زمنية مع ذكر القيم والوحدات هو قلب التحليل الصحيح.',
  },
  {
    id: 'ai-6',
    uniteId: 'u2',
    sourceDoc: 'تغيّر البنية الفراغية لبروتين بعد طفرة استبدال (وحدة 2)',
    donneesExtrait: 'بروتين سليم: جسر ثنائي الكبريت بين Cys40–Cys95 · طافر: غياب الجسر وفقدان الوظيفة',
    phraseEleve: 'تحافظ الروابط الكيميائية بين جذور الأحماض الأمينية على استقرار البنية الفراغية الوظيفية للبروتين.',
    bonneCategorie: 'conclusion',
    explication: 'قاعدة علمية مستخلصة من مقارنة الحالتين السليمة والطافرة ← استنتاج دقيق.',
    piege: 'الاستنتاج يعمّم الدلالة العلمية للوثيقة في سطر واحد محكم.',
  },
  {
    id: 'ai-7',
    uniteId: 'u3',
    sourceDoc: 'حركية إنزيم مع ركيزة طبيعية ومثبّط تنافسي (وحدة 3)',
    donneesExtrait: 'تركيز الركيزة ضعيف: انخفاض Vi بـ 60% · تركيز ركيزة مرتفع جدًّا: عودة Vi إلى Vmax',
    phraseEleve: 'يعود استرجاع السرعة القصوى عند التراكيز العالية للركيزة إلى إزاحة المثبّط التنافسي من الموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'شرحت الجملة آلية التنافس على الموقع الفعّال ← فهي تفسير علمي.',
    piege: 'التحليل يصف عودة Vi إلى Vmax، أمّا التفسير فيذكر الإزاحة من الموقع الفعّال.',
  },
  {
    id: 'ai-8',
    uniteId: 'u1',
    sourceDoc: 'تتبّع الإشعاع في النواة والهيولى بعد نبضة أحماض أمينية مشعّة',
    donneesExtrait: 'دقيقة 3: إشعاع 90% في الشبكة الهيولية المحبّبة · دقيقة 15: 75% في جهاز غولجي',
    phraseEleve: 'يتحوّل مقرّ الإشعاع من الشبكة الهيولية المحبّبة (90% عند د3) نحو جهاز غولجي (75% عند د15).',
    bonneCategorie: 'analyse',
    explication: 'قراءة موضوعية لتطوّر النسب المئوية حسب الزمن دون افتراض آلية النقل الحويصلي ← تحليل.',
    piege: 'لا تقفز إلى «ينتقل البروتين عبر حويصلات» قبل أن تنهي التحليل العددي أولًا.',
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
