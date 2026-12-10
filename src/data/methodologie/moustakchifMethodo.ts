// المنطق النقي لنظام «مرافق المستكشف الصامت» و«بنك أفكاري للباك» ورادار فخاخ الأساتذة الـ 5.
// يجمع قواعد: أ. شاوش (توقيت 5-7-8)، أ. كتفي شريف زينة (الطبيعي قبل الخلل)،
// أ. محمد البشير (الأعمدة ≠ المنحنى)، أ. أيوب (الشاهد + الشرط←النتيجة + كاشف «فقط»)، وأ. سارة (خيط الفرضيات).

import { normaliserArabe } from './analyseProf';

export type ModeMoustakchif = 'guided' | 'quiet';
export type EtatMoustakchif = 'focus' | 'trap' | 'check' | 'approved';
export type TypeDocumentScanner = 'courbe' | 'barres' | 'tableau' | 'gel' | 'structure' | 'sequence';
export type CategorieIdeeBac = 'documents' | 'pieges' | 'demarche578' | 'texteScientifique';

export interface AlertePiegeProf {
  id: string;
  sourceProf: string;
  titre: string;
  explication: string;
  correction: string;
}

export interface VerificationNormalAnormal {
  aNormal: boolean;
  aAnormal: boolean;
  equilibreOk: boolean;
  message: string;
}

export interface IdeeBacSauvee {
  id: string;
  categorie: CategorieIdeeBac;
  source: string;
  titre: string;
  regle: string;
  exemplePiege?: string;
  estStarter?: boolean;
  estPersonnelle?: boolean;
  revisee?: boolean;
  creeLe: string;
}

export const CLE_MODE_MOUSTAKCHIF = 'boussole_moustakchif_mode_v1';
export const CLE_IDEES_BAC = 'boussole_idees_bac_v1';

export const LIBELLES_ETAT_MOUSTAKCHIF: Record<EtatMoustakchif, string> = {
  focus: 'توجيه سريع',
  trap: 'إنذار فخّ بكالوريا',
  check: 'فحص الأستاذ قبل التسليم',
  approved: 'مصادقة 20/20',
};

export const LIBELLES_CATEGORIE_IDEE: Record<CategorieIdeeBac, string> = {
  documents: 'تحليل الوثائق',
  pieges: 'فخاخ المصحّح',
  demarche578: 'مسعى 5–7–8',
  texteScientifique: 'النص العلمي',
};

/** 4 قواعد ذهبية جاهزة من الأساتذة الـ 5 حتى لا يكون «بنك أفكاري» فارغًا في اليوم الأول */
export const IDEES_BAC_STARTER: IdeeBacSauvee[] = [
  {
    id: 'starter-bachir-barres',
    categorie: 'pieges',
    source: 'قاعدة أ. محمد البشير',
    titre: 'الأعمدة المنفصلة ≠ المنحنى المستمر',
    regle:
      'في الأعمدة البيانية (تغيّرات غير مستمرة) ممنوع قول «يتزايد / يتناقص / يثبت»؛ استعمل: «قيمة مرتفعة / منخفضة / ضعف / مقارنة بالشاهد».',
    exemplePiege: 'خطأ: تتزايد السرعة في العمود 2 ✕ ← صواب: السرعة في الوسط 2 أعلى بـ 3 أضعاف من الشاهد ✓',
    estStarter: true,
    creeLe: '2026-01-01',
  },
  {
    id: 'starter-ayoub-temoin-faqat',
    categorie: 'documents',
    source: 'قاعدة أ. أيوب SVT',
    titre: 'ثلاثية الوثيقة: الشاهد + الشرط←النتيجة + كاشف «فقط»',
    regle:
      'ابدأ دومًا بقيمة الشاهد المرجعية، واربط كل نتيجة بشرطها التجريبي، ثم تحقّق هل التأثير «كلي/فقط» أم «جزئي/مشروط» قبل كتابة الاستنتاج.',
    estStarter: true,
    creeLe: '2026-01-01',
  },
  {
    id: 'starter-ketfi-normal-anormal',
    categorie: 'texteScientifique',
    source: 'قاعدة أ. كتفي شريف زينة',
    titre: 'قاعدة الطبيعي قبل الخلل أو الدواء',
    regle:
      'في النص العلمي والجزء III، لا تشرح تأثير الطفرة أو الدواء مباشرة؛ قدّم الآلية في الحالة الطبيعية أولًا (نصف العلامة) ثم بيّن أين يقع الخلل.',
    estStarter: true,
    creeLe: '2026-01-01',
  },
  {
    id: 'starter-chaouch-sara-578',
    categorie: 'demarche578',
    source: 'قاعدة أ. شاوش وأ. سارة',
    titre: 'لكلّ تمرين (5–7–8) إيقاعه وبنيته',
    regle:
      'التمرين 1 (5ن · 45د): استرجاع ونص علمي مركّز. التمرين 2 (7ن · 1سا15): استغلال وثائق وربط. التمرين 3 (8ن · 1سا45): فرضيات ومصادقة تدريجية وتركيب.',
    estStarter: true,
    creeLe: '2026-01-01',
  },
];

/** توجيه المستكشف الهادئ لكلّ خطوة من الخطوات الأربع في خريطة المنهجية */
export const CONSEIL_MOUSTAKCHIF_ETAPE: Record<
  'etape1' | 'etape2' | 'etape3' | 'etape4',
  { resume: string; indice: string }
> = {
  etape1: {
    resume: 'لا تلمس القلم قبل تسطير 3 مفاتيح: الظاهرة، المشكل الخفي، والفعل الأدائي.',
    indice: 'اقرأ السياق والتعليمة معًا: كثيرًا ما يختبئ هدف التمرين في آخر جملة من السياق.',
  },
  etape2: {
    resume: 'في كلّ وثيقة: حدّد الشاهد أولًا، ثم اربط الشرط بالنتيجة الرقمية قبل الاستنتاج.',
    indice: 'قبل كتابة كلمة «يتزايد»، تأكّد: هل الوثيقة منحنى مستمر أم أعمدة منفصلة؟',
  },
  etape3: {
    resume: 'في النص العلمي والتركيب: ابدأ دائمًا بالحالة الطبيعية ثم انتقل للخلل أو الدواء.',
    indice: 'اشطب الأفكار خارج المشكل من مسوّدتك؛ المصحّح ينقّط الكلمات المفتاحية لا طول الفقرة.',
  },
  etape4: {
    resume: 'خصّص آخر 10 دقائق للبحث عن 0.25ن الضائعة: الوحدات، العناوين، والربط بالفرضيات.',
    indice: 'اسأل نفسك سؤالين: هل ذكرتُ الوحدة مع كلّ رقم؟ وهل أجبتُ فعلًا على الإشكالية؟',
  },
};

/** فحص فخاخ الكتابة حسب نوع الوثيقة (فخ الأعمدة عند أ. البشير + فخ التفسير داخل التحليل) */
export function scannerPiegesRedaction(
  texte: string,
  typeDocument: TypeDocumentScanner,
): AlertePiegeProf[] {
  const norm = normaliserArabe(texte);
  if (!norm) return [];
  const alertes: AlertePiegeProf[] = [];

  if (typeDocument === 'barres') {
    const verbesCourbeSurBarres =
      /(يتزايد|تتزايد|تزايد|يتناقص|تتناقص|تناقص|ثبات|يثبت|تثبت|يرتفع تدريجيا|ينخفض تدريجيا)/;
    if (verbesCourbeSurBarres.test(norm)) {
      alertes.push({
        id: 'trap-bachir-barres',
        sourceProf: 'أ. محمد البشير',
        titre: 'فخّ الأعمدة المنفصلة!',
        explication: 'استعملت فعلًا خاصًا بالمنحنيات المستمرة («يتزايد / يتناقص / ثبات») فوق أعمدة منفصلة.',
        correction: 'استبدلها بـ: «قيمة مرتفعة / منخفضة / أعظمية / أقلّ بـ… مقارنة بالشاهد».',
      });
    }
  }

  if (/(يدل علي|دلاله علي|يعني ان)/.test(norm)) {
    alertes.push({
      id: 'trap-ketfi-yadoul',
      sourceProf: 'أ. كتفي شريف زينة',
      titre: 'تجنّب «يدلّ على» داخل الملاحظة',
      explication: 'عبارة «يدلّ على» تخلط الوصف بالتفسير وتُضعف فصل الاستنتاج المستقل.',
      correction: 'اكتب الملاحظة بالأرقام فقط، ثم افصل سطرًا جديدًا: «ومنه نستنتج أنّ…».',
    });
  }

  if (/(المنحني يصعد|المنحني ينزل|المنحني يطلع|المنحني يهبط|العمود يصعد|العمود ينزل)/.test(norm)) {
    alertes.push({
      id: 'trap-courbe-geometrique',
      sourceProf: 'قاعدة التصحيح الوزاري',
      titre: 'لا تصف الخط الهندسي',
      explication: 'المصحّح يرفض وصف «صعود المنحنى» بدل وصف الظاهرة البيولوجية على محور التراتيب.',
      correction: 'صف الظاهرة مباشرة: «ترتفع/تنخفض نسبة…» أو «تتناقص سرعة التفاعل…».',
    });
  }

  return alertes;
}

/** فحص أ. كتفي شريف زينة: هل يوازن النص بين الحالة الطبيعية وحالة الخلل/الدواء؟ */
export function verifierEquilibreNormalAnormal(texte: string): VerificationNormalAnormal {
  const norm = normaliserArabe(texte);
  const aNormal = /(طبيعي|طبيعيه|عادي|عاديه|سليم|سليمه|شاهد|في غياب الدواء|في الحالة العاديه|الوظيفي)/.test(
    norm,
  );
  const aAnormal = /(خلل|طفرة|طفره|دواء|مضاد|مثبط|تثبيط|مريض|مرض|غياب|تخرب|تلف|توقف|سم|تسمم)/.test(
    norm,
  );

  if (aNormal && aAnormal) {
    return {
      aNormal,
      aAnormal,
      equilibreOk: true,
      message: 'ممتاز: ذكرت الحالة الطبيعية المرجعية وحالة الخلل/الدواء بوضوح.',
    };
  }
  if (!aNormal && aAnormal) {
    return {
      aNormal,
      aAnormal,
      equilibreOk: false,
      message:
        'فحص أ. كتفي زينة: شرحت الخلل/الدواء لكن نسيت الحالة الطبيعية أولًا — قد يكلّفك هذا نصف العلامة!',
    };
  }
  if (aNormal && !aAnormal) {
    return {
      aNormal,
      aAnormal,
      equilibreOk: false,
      message: 'ذكرت الحالة الطبيعية جيدًا، أضف الآن كيف يغيّر الخلل أو الدواء هذه الآلية.',
    };
  }
  return {
    aNormal,
    aAnormal,
    equilibreOk: false,
    message: 'احرص على الفصل الواضح بين الآلية في الحالة الطبيعية ثم تأثير الخلل أو الدواء.',
  };
}

/** كاشف التعميم الزائد عند أ. أيوب: إذا كان التأثير جزئيًا فلا يجوز كتابة «كليًا / تمامًا / فقط» */
export function detecterGeneralisationAbusive(
  texte: string,
  porteeAttendue: 'exclusif' | 'partiel',
): AlertePiegeProf | null {
  const norm = normaliserArabe(texte);
  if (!norm) return null;

  const motsAbsolus = /(كليا|تاما|تماما|فقط|وحده|دائما|نهائيا|بشكل مطلق)/;
  const motsPartiels = /(جزئيا|نسبيا|يخفض دون انعدام|ليس وحده|يساهم|مشروط)/;

  if (porteeAttendue === 'partiel' && motsAbsolus.test(norm)) {
    return {
      id: 'trap-ayoub-generalisation',
      sourceProf: 'أ. أيوب SVT',
      titre: 'تعميم زائد! تحقّق من كلمة «فقط / كليًا»',
      explication: 'الوثيقة تُظهر تأثيرًا جزئيًا أو مشروطًا، فلا يجوز الحسم بعبارة مطلقة («كليًا / فقط»).',
      correction: 'استعمل صياغة دقيقة: «يثبّط جزئيًا…» أو «يخفض النشاط دون انعدامه التام».',
    };
  }

  if (porteeAttendue === 'exclusif' && motsPartiels.test(norm)) {
    return {
      id: 'trap-ayoub-sous-estimation',
      sourceProf: 'أ. أيوب SVT',
      titre: 'التأثير في الوثيقة حاسم/نوعي',
      explication: 'الوثيقة تُثبت انعدامًا تامًا أو اختصاصًا صريحًا («فقط»)، فصِغ استنتاجك بجزم علمي.',
      correction: 'أبرز الخصوصية بوضوح: «يثبّط بشكل نوعي / كليّ عند هذا الشرط فقط».',
    };
  }

  return null;
}

/** حساب النصيحة اليومية للمستكشف في مدخل «منهجية البوصلة» (هادئة ومباشرة عبر الأفكار الـ 5) */
export function calculerBriefMoustakchifHub(params: {
  pctGlobal: number;
  radarFaits: number;
  radarTotal: number;
  redactionFaits?: number;
  redactionTotal?: number;
  simFaits: number;
  simTotal: number;
  tempsFaits?: number;
  tempsTotal?: number;
  ideesCount: number;
  aDiagnostic: boolean;
}): {
  etat: EtatMoustakchif;
  message: string;
  indice: string;
  actionLabel: string;
  actionVue:
    | 'radarDoc'
    | 'redactionZeroPiege'
    | 'simulateur'
    | 'gestionTemps'
    | 'analyseProf'
    | 'sprint';
} {
  if (params.radarFaits === 0) {
    return {
      etat: 'focus',
      message: 'قبل كتابة أي تحليل: أتقن قفل «الشاهد + الأعمدة≠المنحنى + فقط» في 15 ثانية للوثيقة.',
      indice: 'ابدأ برادار الوثيقة (3 نقرات سريعة) لتتخلّص من أكثر فخّين يُضيعان النقاط في الباك.',
      actionLabel: 'جرّب رادار الوثيقة (15ث) ←',
      actionVue: 'radarDoc',
    };
  }
  if (
    typeof params.redactionFaits === 'number' &&
    typeof params.redactionTotal === 'number' &&
    params.redactionFaits === 0 &&
    params.redactionTotal > 0
  ) {
    return {
      etat: 'focus',
      message: 'أحسنت في قراءة الوثائق! أصلِح الآن مسوّدة فخّ بيدك في «محرّر الجملة بلا فخاخ».',
      indice: 'تخلّص من «يتناقص» على الأعمدة و«يدلّ على» و«فقط» أمام 4 مؤشّرات صامتة فورية.',
      actionLabel: 'افتح محرّر الجملة بلا فخاخ ←',
      actionVue: 'redactionZeroPiege',
    };
  }
  if (params.simFaits < params.simTotal) {
    return {
      etat: 'focus',
      message: 'ممتاز في قراءة الوثائق! طبّق الآن خريطة التمرين الكامل (5ن · 7ن · 8ن) مع لوح الأدلة الحيّ.',
      indice: 'لكلّ تمرين في الباك إيقاعه: 45د للتمرين 1، 1سا15 للتمرين 2، و1سا45 للتمرين 3.',
      actionLabel: 'افتح خريطة 5–7–8 ←',
      actionVue: 'simulateur',
    };
  }
  if (
    typeof params.tempsFaits === 'number' &&
    typeof params.tempsTotal === 'number' &&
    params.tempsFaits < params.tempsTotal
  ) {
    return {
      etat: 'check',
      message: 'تدرّبت على التمارين 5–7–8! اضبط الآن بوصلة الـ 4سا30 وخطة إنقاذ التأخّر داخل القاعة.',
      indice: 'قاعدة أ. شاوش: 10 دقائق الأخيرة للمراجعة خطّ أحمر — تدرّب على الـ 5 قرارات المصيرية.',
      actionLabel: 'افتح بوصلة وقت القاعة ←',
      actionVue: 'gestionTemps',
    };
  }
  if (params.pctGlobal >= 70) {
    return {
      etat: 'approved',
      message: `مستواك المنهجي متقدّم (${params.pctGlobal}%) — حافظ على سرعة ردّ فعلك بسبرينت دقيقتين ومراجعة بنك أفكارك.`,
      indice: `لديك ${params.ideesCount} فكرة مكرّرة جاهزة في بنك أفكارك لمراجعتها في 30 ثانية قبل الامتحان.`,
      actionLabel: 'سبرينت 2 د للحفاظ على الإيقاع ←',
      actionVue: 'sprint',
    };
  }
  return {
    etat: 'focus',
    message: 'واصل تثبيت مهارة التحرير على المنحنى الحقيقي وراقب رادار المصحّح الفوري.',
    indice: 'التكرار الذكي هو سرّ الأساتذة الـ 5: حلّ حتى تتكرّر الأفكار أمامك وتصبح تلقائية.',
    actionLabel: 'افتح مختبر التحليل الحقيقي ←',
    actionVue: 'analyseProf',
  };
}

/** التغطية الكاملة للمستكشف الصامت عبر جميع الورشات الـ 12 الأخرى في «منهجية البوصلة» */
export type VueAtelierGuide =
  | 'taches'
  | 'verbes'
  | 'squelettes'
  | 'conclusions'
  | 'validation'
  | 'documents'
  | 'schemas3'
  | 'traducteur'
  | 'correcteur'
  | 'sprint'
  | 'diagnostic'
  | 'dictionnaire';

export interface GuideAtelierMoustakchif {
  source: string;
  messageFocus: string;
  messageValide: string;
  indice: string;
  ideeVault: Omit<IdeeBacSauvee, 'creeLe'>;
}

export const GUIDE_MOUSTAKCHIF_ATELIER: Record<VueAtelierGuide, GuideAtelierMoustakchif> = {
  taches: {
    source: 'أ. كتفي شريف زينة',
    messageFocus: 'ميّز قبل الكتابة: التعليمة المفتوحة («وضّح / بيّن / أثبت») تُخفي 3 خطوات (استغلال ← ربط ← استنتاج).',
    messageValide: 'أتقنت تفكيك التعليمات المركّبة والأفعال التي تتغيّر حسب السياق — لن تفوتك خطوة في الباك.',
    indice: 'إذا طلب السؤال «بيّن» ومعه وثيقتان: استغلّ الوثيقة 1، ثم 2، ثم اربط بينهما قبل الإجابة النهائية.',
    ideeVault: {
      id: 'idee-atelier-taches-cameleon',
      categorie: 'demarche578',
      source: 'المستكشف · أ. كتفي زينة',
      titre: 'التعليمة المفتوحة («بيّن / وضّح») = مسار مركّب لا جملة واحدة',
      regle: 'فكّك كل تعليمة مفتوحة إلى: استغلال كلّ شكل باستنتاجه ← ربط منطقي ← إجابة مباشرة على المشكل.',
    },
  },
  verbes: {
    source: 'أ. أيوب SVT',
    messageFocus: 'كل فعل أدائي له خطوة محدّدة: «حلّل» يصف الظاهرة بالأرقام فقط، و«فسّر» يبحث عن السبب العلمي.',
    messageValide: 'صار تمييز الأفعال المتقاربة تلقائيًا لديك — صفر خلط بين الوصف والتفسير.',
    indice: 'اسأل نفسك قبل كلّ فقرة: هل الفعل يطلب «ماذا أرى؟» (تحليل) أم «لماذا حدث؟» (تفسير) أم «القاعدة العامة؟» (استنتاج).',
    ideeVault: {
      id: 'idee-atelier-verbes-adaia',
      categorie: 'documents',
      source: 'المستكشف · أ. أيوب SVT',
      titre: 'افصل بصرامة بين حلّل (ماذا) ≠ فسّر (لماذا) ≠ استنتج (المعلومة المستخرجة)',
      regle: 'إدخال «لأنّ» داخل التحليل يُفسد منهجية الإجابة؛ احصر السبب في التفسير فقط.',
    },
  },
  squelettes: {
    source: 'أ. شاوش',
    messageFocus: 'خطّط على المسوّدة في 30 ثانية قبل تحرير سطر واحد: الترتيب المنطقي للوثائق يمنحك نصف العلامة.',
    messageValide: 'خريطة المسوّدة صارت واضحة عندك — تعرف دائمًا من أيّ وثيقة تبدأ وأين تختم.',
    indice: 'ابدأ دائمًا بالشكل الشاهد أو المعطيات الأبسط ثم انتقل إلى التجربة المغيَّرة واختم بالربط.',
    ideeVault: {
      id: 'idee-atelier-squelettes-plan',
      categorie: 'demarche578',
      source: 'المستكشف · أ. شاوش',
      titre: 'خطة المسوّدة في 30 ثانية تمنع التكرار وتضييع الوقت',
      regle: 'اكتب رؤوس الأقلام فقط على المسوّدة (الشكل أ ← استنتاج ← الشكل ب ← ربط) قبل النقل النظيف.',
    },
  },
  conclusions: {
    source: 'أ. كتفي شريف زينة',
    messageFocus: 'الاستنتاج 20/20 لا يُعيد ذكر الأرقام — بل يستخرج المعلومة العلمية الجديدة بعبارة «ومنه نستنتج أنّ…».',
    messageValide: 'أصبحت تفرّق بوضوح بين الملاحظة والعلاقة والاستنتاج بلا عبارة «يدلّ على» الممنوعة.',
    indice: 'اختبر استنتاجك بسؤال واحد: لو حذفتُ الأرقام منه، هل تبقى فيه قاعدة علمية مفيدة لحلّ المشكل؟',
    ideeVault: {
      id: 'idee-atelier-conclusions-clean',
      categorie: 'pieges',
      source: 'المستكشف · أ. كتفي زينة',
      titre: 'الاستنتاج معلومة علمية مستخلصة لا إعادة وصف للأرقام',
      regle: 'احذف «يدلّ على» من وسط الملاحظة، وضع سطرًا مستقلًا للاستنتاج يبدأ بـ «ومنه نستنتج أنّ…».',
    },
  },
  validation: {
    source: 'أ. سارة',
    messageFocus: 'في الجزء II من التمرين 3: لا تتسرّع في نفي فرضية قبل فحص كلّ أشكال الوثيقة واحدًا تلو الآخر.',
    messageValide: 'إتقان ممتاز للمصادقة التدريجية على الفرضيات — كل دليل في مكانه حتى الحسم النهائي.',
    indice: 'ضع أمام كل فرضية بعد كلّ شكل إحدى الحالات الثلاث: (تُؤكَّد ✓) أو (قيد الانتظار ؟) أو (تُنفى بدليل ✕).',
    ideeVault: {
      id: 'idee-atelier-validation-hyp',
      categorie: 'demarche578',
      source: 'المستكشف · أ. سارة',
      titre: 'المصادقة التدريجية على الفرضيات تكون شكلًا بعد شكل لا بالقفز',
      regle: 'اربط كل دليل من الجزء II بالفرضيات المقترحة في الجزء I حتى تثبت الفرضية الصحيحة وتنفي غيرها بدليل.',
    },
  },
  documents: {
    source: 'أ. محمد البشير',
    messageFocus: 'اقرأ عنوان الوثيقة والمحاور والشاهد أولًا، ثم صف الظاهرة البيولوجية بالأرقام لا الخطّ الهندسي.',
    messageValide: 'أحسنت في استغلال وثائق الوحدات الـ 11 مع احترام سلم التنقيط الوزاري.',
    indice: 'حدّد أوّلًا: هل الوثيقة أعمدة منفصلة (مرتفع/منخفض) أم منحنى مستمرّ (تزايد/تناقص)؟ ثم قارن بالشاهد.',
    ideeVault: {
      id: 'idee-atelier-documents-11',
      categorie: 'documents',
      source: 'المستكشف · أ. محمد البشير',
      titre: 'قراءة العنوان + المحاور + الشاهد قبل كتابة أوّل كلمة',
      regle: 'سمِّ الظاهرة المقاسة على محور التراتيب مع قيمتها عند الشاهد ثم عند المتغيّر قبل الاستنتاج.',
    },
  },
  schemas3: {
    source: 'أ. كتفي شريف زينة',
    messageFocus: 'في المخطط التركيبي (الجزء III): افصل بوضوح بين مسار الحالة الطبيعية ومسار الخلل/الدواء مع مفتاح وعنوان.',
    messageValide: 'مخطّطاتك واضحة ومكتملة الشروط الوزارية (عنوان + أسهم منظّمة + حالتا الطبيعي والخلل).',
    indice: 'لا تنسَ العناصر الثلاثة التي تحفظ 0.75ن مجانًا في كل رسم/مخطط: العنوان، الأسهم المتسلسلة، وعلامة التثبيط/التنشيط.',
    ideeVault: {
      id: 'idee-atelier-schemas3-double',
      categorie: 'texteScientifique',
      source: 'المستكشف · أ. كتفي زينة',
      titre: 'مخطط الجزء III المضمون: عمود طبيعي مقابل عمود الخلل/الدواء + عنوان',
      regle: 'أضف دائمًا عنوانًا دقيقًا وأسهمًا دالة على التسلسل أو التثبيط لتأمين علامة المخطط كاملة.',
    },
  },
  traducteur: {
    source: 'أ. محمد البشير',
    messageFocus: 'استبدل الجمل العامية أو الغامضة بمصطلحات التصحيح النموذجي — كلمة علمية واحدة قد تساوي 0.25ن.',
    messageValide: 'قاموسك الوزاري صار حادًّا وخاليًا من العبارات الفضفاضة التي يُشطب عليها المصحّح.',
    indice: 'إذا وجدت نفسك تكتب «تخسر / تتوقف / يتغير»، استبدلها فورًا بالفعل البيولوجي الدقيق (تُثبَّط / تفقد بنيتها الفراغية / يتراجع النشاط).',
    ideeVault: {
      id: 'idee-atelier-traducteur-termes',
      categorie: 'pieges',
      source: 'المستكشف · أ. محمد البشير',
      titre: 'استبدل التعبير العامّي بالمصطلح الوزاري الدقيق (0.25ن لكل مفتاح)',
      regle: 'استعمل مصطلحات المنهاج الرسمي (تكامل بنيوي، تثبيط تنافسي، كمون عمل، استنساخ، ترجمة) بدل الأوصاف العامّة.',
    },
  },
  correcteur: {
    source: 'أ. كتفي شريف زينة',
    messageFocus: 'اصطد الأخطاء الأربعة القاتلة في ورقة غيرك الآن حتى تكشفها في ورقتك تلقائيًا خلال آخر 10 دقائق.',
    messageValide: 'صار لديك عين مصحّح حادّة — تستطيع التقاط الفخاخ المنهجية قبل تسليم الورقة.',
    indice: 'ابحث عن: وصف الخط الهندسي، غياب الشاهد، التعميم بـ «كليًا/فقط»، ونسيان الاستنتاج المفصول.',
    ideeVault: {
      id: 'idee-atelier-correcteur-oeil',
      categorie: 'pieges',
      source: 'المستكشف · أ. كتفي زينة',
      titre: 'فحص الورقة بعين المصحّح في آخر 10 دقائق ينقذ 1 إلى 2 نقطة',
      regle: 'راجع أربعة أشياء فقط قبل التسليم: هل ذكرتُ الشاهد؟ هل فصلتُ الاستنتاج؟ هل ذكرتُ الطبيعي قبل الخلل؟ هل نسيتُ فرعًا؟',
    },
  },
  sprint: {
    source: 'خلاصة الأساتذة الـ 5',
    messageFocus: 'سبرينت 2 د يختبر ردّ فعلك السريع أمام فخاخ الباك — اقرأ المعطى بهدوء ثم احسم فورًا.',
    messageValide: 'سرعة ردّ فعل ممتازة! كرّر السبرينت يوميًا للحفاظ على الجاهزية المنهجية.',
    indice: 'لا تتسرّع عند وجود «فقط / كليًا / يتناقص»؛ تحقّق من نوع الوثيقة وشرط السؤال أولًا.',
    ideeVault: {
      id: 'idee-atelier-sprint-reflexe',
      categorie: 'pieges',
      source: 'المستكشف · خلاصة الأساتذة الـ 5',
      titre: 'التدريب الخاطف اليومي يثبّت المنهجية دون إرهاق',
      regle: '5 فخاخ في دقيقتين يوميًا تجعل تجنّب «يدلّ على» وفخّ الأعمدة عادة تلقائية يوم البكالوريا.',
    },
  },
  diagnostic: {
    source: 'أ. شاوش',
    messageFocus: 'أجب بصراحة كما تكتب فعلًا في الفرض — التشخيص يكشف لك الورشة الأسرع لرفع علامتك.',
    messageValide: 'أنهيت التشخيص! ابدأ فورًا بالخطوة الأضعف التي حدّدتها البوصلة لتربح أكبر عدد من النقاط.',
    indice: 'الهدف ليس الحصول على 8/8 الآن بل معرفة أين تضيع منك النقاط السهلة (0.25ن × 4) لإصلاحها اليوم.',
    ideeVault: {
      id: 'idee-atelier-diagnostic-priorite',
      categorie: 'demarche578',
      source: 'المستكشف · أ. شاوش',
      titre: 'ابدأ بإصلاح نقطة ضعفك الأولى بدل مراجعة كلّ شيء عشوائيًا',
      regle: 'معالجة خطأ منهجي متكرّر واحد ترفع علامتك في كلّ تمارين البكالوريا دفعة واحدة.',
    },
  },
  dictionnaire: {
    source: 'أ. أيوب SVT',
    messageFocus: 'الصق أيّ تعليمة بكالوريا في محلّل X-Ray أو راجع الثنائيات القاتلة لتعرف المطلوب في 5 ثوانٍ.',
    messageValide: 'أتقنت الثنائيات القاتلة وفكّ شفرة الأفعال الأدائية الـ 26.',
    indice: 'تذكّر أنّ بعض الأفعال «حِربائية» (مثل: اشرح، بيّن، ناقش) يتحدّد عمقها بعدد الوثائق المرفقة.',
    ideeVault: {
      id: 'idee-atelier-dictionnaire-26',
      categorie: 'demarche578',
      source: 'المستكشف · أ. أيوب SVT',
      titre: 'فهم الفعل الأدائي هو مفتاح عدم الخروج عن الموضوع',
      regle: 'حدّد الفعل الأدائي + المعطى + الهدف قبل تحرير الجملة الأولى في كل سؤال.',
    },
  },
};

export function calculerGuideAtelierMoustakchif(
  vue: VueAtelierGuide,
  faits: number,
  total: number,
): {
  etat: EtatMoustakchif;
  message: string;
  indice: string;
  source: string;
} {
  const g = GUIDE_MOUSTAKCHIF_ATELIER[vue];
  const complet = total > 0 && faits >= total;
  return {
    etat: complet ? 'approved' : 'focus',
    message: complet ? g.messageValide : g.messageFocus,
    indice: g.indice,
    source: g.source,
  };
}

// ── التخزين المحلّي الآمن لوضع المستكشف وبنك الأفكار ──

export function chargerModeMoustakchif(): ModeMoustakchif {
  try {
    const brut = localStorage.getItem(CLE_MODE_MOUSTAKCHIF);
    return brut === 'quiet' ? 'quiet' : 'guided';
  } catch {
    return 'guided';
  }
}

export function sauvegarderModeMoustakchif(mode: ModeMoustakchif): void {
  try {
    localStorage.setItem(CLE_MODE_MOUSTAKCHIF, mode);
  } catch {
    // تجاهل أخطاء التخزين الخاص
  }
}

export function chargerIdeesBac(): IdeeBacSauvee[] {
  try {
    const brut = localStorage.getItem(CLE_IDEES_BAC);
    if (!brut) return [...IDEES_BAC_STARTER];
    const parsed = JSON.parse(brut);
    if (!Array.isArray(parsed) || parsed.length === 0) return [...IDEES_BAC_STARTER];
    return parsed as IdeeBacSauvee[];
  } catch {
    return [...IDEES_BAC_STARTER];
  }
}

export function sauvegarderIdeesBac(idees: IdeeBacSauvee[]): void {
  try {
    localStorage.setItem(CLE_IDEES_BAC, JSON.stringify(idees.slice(0, 80)));
  } catch {
    // تجاهل أخطاء التخزين
  }
}

/** إضافة فكرة جديدة بدون تكرار (تُوضع في الأعلى لتظهر فورًا في بنك الأفكار) */
export function enregistrerIdeeBacDansListe(
  existantes: IdeeBacSauvee[],
  nouvelle: Omit<IdeeBacSauvee, 'creeLe'> & { creeLe?: string },
): { liste: IdeeBacSauvee[]; ajoutee: boolean } {
  if (existantes.some((i) => i.id === nouvelle.id)) {
    return { liste: existantes, ajoutee: false };
  }
  const entree: IdeeBacSauvee = {
    ...nouvelle,
    creeLe: nouvelle.creeLe ?? new Date().toISOString().slice(0, 10),
  };
  return { liste: [entree, ...existantes], ajoutee: true };
}

export function basculerReviseeIdee(existantes: IdeeBacSauvee[], id: string): IdeeBacSauvee[] {
  return existantes.map((i) => (i.id === id ? { ...i, revisee: !i.revisee } : i));
}

export function supprimerIdeePersonnelle(existantes: IdeeBacSauvee[], id: string): IdeeBacSauvee[] {
  return existantes.filter((i) => !(i.id === id && i.estPersonnelle));
}

export function filtrerIdeesBac(
  idees: IdeeBacSauvee[],
  categorie: CategorieIdeeBac | 'toutes',
): IdeeBacSauvee[] {
  if (categorie === 'toutes') return idees;
  return idees.filter((i) => i.categorie === categorie);
}

/** صيغة الجمع العربية الصحيحة لعدد الأفكار (3–10 أفكار · غير ذلك فكرة) */
export function formaterCompteurIdees(n: number): string {
  if (n === 1) return 'فكرة واحدة';
  if (n === 2) return 'فكرتان';
  if (n >= 3 && n <= 10) return `${n} أفكار`;
  return `${n} فكرة`;
}
