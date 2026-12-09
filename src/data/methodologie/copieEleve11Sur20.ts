// وضع «صحّح ورقة تلميذ (11/20 ← 18.5/20)» داخل طاولة الأستاذ المصحّح (AtelierRayonsX)
// فقرات حقيقية لتلاميذ بكالوريا تحتوي كلّ منها على 3 أخطاء وزارية خفيّة:
// ينقر التلميذ على الخطأ بقلمه الأحمر، يشطبه، ويختار التصويب الوزاري ليرى العلامة تقفز حيًّا من 11.00 إلى 18.50 / 20!

import type { BucketFuiteId } from '../../utils/radarFuites';

export interface OptionCorrectionEleve {
  id: string;
  texte: string;
  estCorrect: boolean;
  explication: string;
}

export interface FauteCopieEleve {
  id: string;
  texteFaux: string;
  etiquetteFaute: string;
  pourquoiPerte: string;
  pointsGagnes: number;
  bucketFuite: BucketFuiteId;
  options: OptionCorrectionEleve[];
}

export interface SegmentCopieEleve {
  id: string;
  texte: string;
  /** معرّف الخطأ المرتبط إذا كان هذا المقطع هو أحد الأخطاء الثلاثة في ورقة التلميذ */
  fauteId?: string;
}

export interface CopieEleve11Sur20 {
  id: string;
  uniteLabel: string;
  titre: string;
  consigne: string;
  noteDepart: number;
  segments: SegmentCopieEleve[];
  fautes: FauteCopieEleve[];
  leconProf: string;
}

export interface EtatNoteCopieEleve {
  noteDepart: number;
  noteActuelle: number;
  noteMax: number;
  nbCorriges: number;
  totalFautes: number;
  termine: boolean;
}

export const COPIES_ELEVES_11_SUR_20: CopieEleve11Sur20[] = [
  {
    id: 'copie-11-enzymes-ph',
    uniteLabel: 'الوحدة 3 · النشاط الإنزيمي للبروتينات',
    titre: 'ورقة تلميذ في تحليل وتفسير تأثير pH الوسط على الإنزيم',
    consigne: 'حلّل ثمّ فسّر منحنى تغيّرات سرعة التفاعل الإنزيمي عند pH=7 و pH=2.',
    noteDepart: 11.0,
    segments: [
      { id: 's1', texte: 'يمثّل المنحنى تغيّرات سرعة التفاعل الإنزيمي بدلالة pH الوسط. نلاحظ أنّه عند pH=2 تنخفض السرعة كثيرًا ' },
      { id: 's2', texte: 'بلا ما نذكرو قيمة الشاهد ولا النسبة المئوية', fauteId: 'f1' },
      { id: 's3', texte: '. ويعود سبب توقّف التفاعل عند pH=2 إلى أنّ ' },
      { id: 's4', texte: 'الإنزيم يتخرّب ويموت وما يخدمش خلاص', fauteId: 'f2' },
      { id: 's5', texte: '. ' },
      { id: 's6', texte: '(انتهت إجابة التلميذ هنا دون كتابة استنتاج مستقلّ)', fauteId: 'f3' },
    ],
    fautes: [
      {
        id: 'f1',
        texteFaux: 'بلا ما نذكرو قيمة الشاهد ولا النسبة المئوية',
        etiquetteFaute: 'نسيان الشاهد والأرقام',
        pourquoiPerte: 'التحليل بدون مقارنة مع الشاهد (pH=7، سرعة 100%) وبدون قيم مرقّمة يفقد 0.75ن من سلم التمرين (أي 2.50ن على مقياس الورقة).',
        pointsGagnes: 2.5,
        bucketFuite: 'temoin_et_chiffres',
        options: [
          {
            id: 'a',
            texte: 'لتبلغ 5% فقط مقارنة بالشاهد عند pH=7 حيث كانت أعظمية (100%).',
            estCorrect: true,
            explication: 'ممتاز! ذكرتَ القيمة المرقّمة والوحدة وقارنتَ مباشرةً بالشاهد (pH=7).',
          },
          {
            id: 'b',
            texte: 'وتكون السرعة ضعيفة جدًا جدًا مقارنة بالطبيعي.',
            estCorrect: false,
            explication: 'لا تزال عبارة فضفاضة بلا أرقام ولا تحديد للـ pH الشاهد.',
          },
          {
            id: 'c',
            texte: 'وهذا يدلّ على أنّ الوسط حامضي قاتل للإنزيم.',
            estCorrect: false,
            explication: 'خلطتَ التحليل بالتفسير واستعملتَ «يدلّ على» في غير محلّها.',
          },
        ],
      },
      {
        id: 'f2',
        texteFaux: 'الإنزيم يتخرّب ويموت وما يخدمش خلاص',
        etiquetteFaute: 'صياغة غير علمية',
        pourquoiPerte: 'الإنزيم جزيئة بروتينية لا «يموت»! المصحّح يبحث عن: تغيّر حالة تأيّن الجذور ← تفكّك الروابط الشاردية ← تغيّر الموقع الفعّال.',
        pointsGagnes: 2.5,
        bucketFuite: 'formulation_non_scientifique',
        options: [
          {
            id: 'a',
            texte: 'الإنزيم ينكسر ويذوب في الحمض فيختفي من الوسط.',
            estCorrect: false,
            explication: 'الحموضة تغيّر الشحنة الكهربائية للجذور ولا «تذيب» الإنزيم.',
          },
          {
            id: 'b',
            texte: 'تغيّر حالة تأيّن جذور الأحماض الأمينية في الموقع الفعّال يفقد الروابط الشاردية فيتغيّر شكله ولا يتشكّل المعقّد (ES).',
            estCorrect: true,
            explication: 'صياغة وزارية 20/20! تضمّنت السلسلة الجزيئية الدقيقة كاملة.',
          },
          {
            id: 'c',
            texte: 'درجة الحموضة تمنع الإنزيم من التكاثر داخل الأنبوب.',
            estCorrect: false,
            explication: 'الإنزيم بروتين لا يتكاثر كالكائن الحيّ.',
          },
        ],
      },
      {
        id: 'f3',
        texteFaux: '(انتهت إجابة التلميذ هنا دون كتابة استنتاج مستقلّ)',
        etiquetteFaute: 'نسيان الاستنتاج المستقلّ',
        pourquoiPerte: 'كلّ تحليل أو استغلال وثيقة يُختم بسطر مستقلّ «الاستنتاج: ...» عليه 0.50ن مضمونة.',
        pointsGagnes: 2.5,
        bucketFuite: 'analyse_vs_interpretation',
        options: [
          {
            id: 'a',
            texte: 'الاستنتاج: يؤثّر pH الوسط على النشاط الإنزيمي، ولكلّ إنزيم درجة حموضة مثلى (pH=7) يكون عندها نشاطه أعظميًا.',
            estCorrect: true,
            explication: 'رائع! استنتاج مختصر، علمي، ومستقلّ في سطر واضح.',
          },
          {
            id: 'b',
            texte: 'الاستنتاج: نلاحظ أنّ المنحنى نزل من 100% إلى 5%.',
            estCorrect: false,
            explication: 'هذه إعادة وصف للنتيجة وليست استنتاجًا لقاعدة علمية!',
          },
          {
            id: 'c',
            texte: 'الاستنتاج: الإنزيم بروتين يتكوّن من أحماض أمينية.',
            estCorrect: false,
            explication: 'معلومة عامة من الحفظ لا تجيب عن أثر pH المدروس في الوثيقة.',
          },
        ],
      },
    ],
    leconProf: 'شاهد كيف قفزت نفس الورقة من 11.00 إلى 18.50 / 20 دون حفظ درس جديد — فقط بثلاثة ضوابط: الشاهد بالأرقام + الصياغة الجزيئية + الاستنتاج المستقلّ.',
  },
  {
    id: 'copie-11-rifampicine',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    titre: 'ورقة تلميذ في المصادقة على فرضية الريفامبيسين',
    consigne: 'باستغلالك لمعطيات الشكلين (أ) و(ب)، صادق على الفرضية المقترحة حول آلية تأثير الدواء.',
    noteDepart: 11.0,
    segments: [
      { id: 's1', texte: '' },
      { id: 's2', texte: 'الفرضية الأولى صحيحة مباشرةً لأنّ الدواء يمنع البكتيريا من العيش', fauteId: 'f1' },
      { id: 's3', texte: '. وفي الشكل (أ) نلاحظ انخفاضًا في دمج اليوريدين المشع ' },
      { id: 's4', texte: 'وهذا يدلّ على أنّ الريبوزوم توقّف عن الترجمة في الهيولى', fauteId: 'f2' },
      { id: 's5', texte: '. وفي الشكل (ب) يرتبط الدواء بالإنزيم، ' },
      { id: 's6', texte: 'إذًا النتيجة واضحة بلا ربط بين الشكلين', fauteId: 'f3' },
      { id: 's7', texte: '.' },
    ],
    fautes: [
      {
        id: 'f1',
        texteFaux: 'الفرضية الأولى صحيحة مباشرةً لأنّ الدواء يمنع البكتيريا من العيش',
        etiquetteFaute: 'القفز للحكم قبل الاستغلال',
        pourquoiPerte: 'في المهمّة المركّبة «صادق»، لا نبدأ بالحكم؛ نبدأ باستغلال الشكل (أ) ثمّ (ب) ثمّ التركيب ثمّ المصادقة.',
        pointsGagnes: 2.5,
        bucketFuite: 'verbes_action',
        options: [
          {
            id: 'a',
            texte: 'استغلال الشكل (أ): يمثّل تغيّرات نسبة دمج اليوريدين المشع بدلالة تركيز الريفامبيسين مقارنة بالشاهد (100%).',
            estCorrect: true,
            explication: 'انطلاقة 20/20! احترمتَ هيكلة المهمّة المركّبة وبدأتَ باستغلال الوثيقة.',
          },
          {
            id: 'b',
            texte: 'أؤكّد الفرضية 1 وأرفض الفرضية 2 من البداية اختصارًا للوقت.',
            estCorrect: false,
            explication: 'المصحّح يخصم نقاط المسعى الاستدلالي إذا قدّمتَ الحكم قبل الدليل.',
          },
          {
            id: 'c',
            texte: 'الدواء مضاد حيوي قوي يقتل كلّ البكتيريا بسرعة.',
            estCorrect: false,
            explication: 'جملة إنشائية عامة خارج المطلوب المنهجي.',
          },
        ],
      },
      {
        id: 'f2',
        texteFaux: 'وهذا يدلّ على أنّ الريبوزوم توقّف عن الترجمة في الهيولى',
        etiquetteFaute: 'خلط اليوريدين (استنساخ ≠ ترجمة)',
        pourquoiPerte: 'اليوريدين نيكليوزيدة خاصة بالـ ARN ← انخفاض دمجه يعني تثبيط «الاستنساخ» في النواة/المورّثة وليس الترجمة!',
        pointsGagnes: 2.5,
        bucketFuite: 'formulation_non_scientifique',
        options: [
          {
            id: 'a',
            texte: 'بنسبة 92% مقارنة بالشاهد ← استنتاج 1: يثبّط الريفامبيسين عملية الاستنساخ (تركيب ARNm).',
            estCorrect: true,
            explication: 'دقيق جدًا! اليوريدين المشع = مؤشّر الاستنساخ وتركيب ARNm.',
          },
          {
            id: 'b',
            texte: 'مما يعني أنّ الأحماض الأمينية لم تُدمج في النواة.',
            estCorrect: false,
            explication: 'الترجمة لا تحدث في النواة، واليوريدين ليس حمضًا أمينيًا!',
          },
          {
            id: 'c',
            texte: 'لأنّ البكتيريا ترفض امتصاص الإشعاع عند وجود الدواء.',
            estCorrect: false,
            explication: 'افتراض غير مبني على معطيات الوثيقة.',
          },
        ],
      },
      {
        id: 'f3',
        texteFaux: 'إذًا النتيجة واضحة بلا ربط بين الشكلين',
        etiquetteFaute: 'غياب التركيب والمصادقة',
        pourquoiPerte: 'التركيب الذي يجمع الشكل (أ) + الشكل (ب) ثمّ يصادق صراحةً على الفرضية عليه حصة الأسد من العلامة.',
        pointsGagnes: 2.5,
        bucketFuite: 'analyse_vs_interpretation',
        options: [
          {
            id: 'a',
            texte: 'التركيب والمصادقة: يرتبط الريفامبيسين بـ ARN بوليميراز فيوقف الاستنساخ (تركيب ARNm) وتتوقّف الترجمة، وهذا يؤكّد صحّة الفرضية المقترحة.',
            estCorrect: true,
            explication: 'تركيب ومصادقة مثالية تربط الدليلين بحكم صريح.',
          },
          {
            id: 'b',
            texte: 'إذًا الشكلان متشابهان والفرضية جيّدة.',
            estCorrect: false,
            explication: 'صياغة سطحية لا تبيّن العلاقة السببية بين الشكلين.',
          },
          {
            id: 'c',
            texte: 'نستنتج أنّ الدواء مهمّ جدًا في الطبّ الحديث.',
            estCorrect: false,
            explication: 'خروج تام عن المطلوب العلمي.',
          },
        ],
      },
    ],
    leconProf: 'الفرق بين ورقة 11 وورقة 18.5 في التمرين الثاني/الثالث هو ببساطة: لا تحكم قبل الاستغلال، اربط كلّ مشعّ بعمليته، واختم بتركيب صريح.',
  },
];

export function calculerNoteCopieEleve(
  copie: CopieEleve11Sur20,
  fautesCorrigeesIds: string[],
): EtatNoteCopieEleve {
  const setCorriges = new Set(fautesCorrigeesIds);
  let gain = 0;
  let gainMax = 0;
  let nbCorriges = 0;

  for (const f of copie.fautes) {
    gainMax += f.pointsGagnes;
    if (setCorriges.has(f.id)) {
      gain += f.pointsGagnes;
      nbCorriges += 1;
    }
  }

  return {
    noteDepart: copie.noteDepart,
    noteActuelle: Math.round((copie.noteDepart + gain) * 100) / 100,
    noteMax: Math.round((copie.noteDepart + gainMax) * 100) / 100,
    nbCorriges,
    totalFautes: copie.fautes.length,
    termine: nbCorriges === copie.fautes.length,
  };
}
