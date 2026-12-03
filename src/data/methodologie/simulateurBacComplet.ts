// المنطق النقي لـ «محاكي تمرين باك كامل (ورقة واحدة من ص1 إلى ص4)»
// يربط الخطوات الأربع للمنهجية داخل نفس تمرين البكالوريا ليرى التلميذ ورقة إجابته تُبنى سطرًا بسطر.

import type { EtapeParcoursMethodo } from './kitfiPro';

export type TypeExerciceBac578 = 'ex1_5pts' | 'ex2_7pts' | 'ex3_8pts';

export interface PreuveTableau {
  condition: string;
  resultat: string;
  miniConclusion: string;
}

export interface OptionPhaseSim {
  id: string;
  label: string;
  estCorrect: boolean;
  feedback: string;
}

export interface PhaseSimulateurBac {
  id: string;
  etape: EtapeParcoursMethodo;
  numero: number;
  titreEtape: string;
  consigneCourte: string;
  extraitDocument: string;
  questionAction: string;
  options: OptionPhaseSim[];
  points: number;
  titreSectionFeuille: string;
  lignesFeuilleDebloquees: string[];
  regleSalle: string;
  /** بطاقة الدليل التي تثبت تلقائيًا في «لوح الأدلة الحيّ» عند إتقان الخطوة */
  preuve?: PreuveTableau;
  /** تحديث حالة الفرضيات (خاص بالمسعى العلمي 8ن) */
  verdictHypotheses?: Record<string, 'confirmee' | 'refutee' | 'attente'>;
}

export interface ExerciceSimulateurBac {
  id: string;
  typeBac: TypeExerciceBac578;
  formatBacLabel: string;
  dureeChaouch: string;
  objectifFormat: string;
  sourceBac: string;
  uniteLabel: string;
  titre: string;
  resumeContexte: string;
  noteTotale: number;
  hypothesesInitiales?: { id: string; label: string }[];
  exigeEquilibreNormalAnormal?: boolean;
  ideeVault: {
    id: string;
    titre: string;
    regle: string;
    source: string;
  };
  phases: PhaseSimulateurBac[];
  astuceFinaleDarja: string;
}

export const EXERCICES_SIMULATEUR_BAC: ExerciceSimulateurBac[] = [
  {
    id: 'sim-bac-ex1-5pts-proteine',
    typeBac: 'ex1_5pts',
    formatBacLabel: 'التمرين 1 · استرجاع (5ن)',
    dureeChaouch: '40–50 د (توقيت أ. شاوش)',
    objectifFormat: 'تسمية دقيقة للبيانات + نص علمي مهيكل (مقدمة وإشكالية + طبيعي ثم خلل + خاتمة).',
    sourceBac: 'نموذج التمرين 1 · استرجاع منظم للمعارف (5ن)',
    uniteLabel: 'الوحدة 2 · بنية ووظيفة البروتين',
    titre: 'تمرين استرجاع (5ن): كيف تتحكّم البنية الفراغية في وظيفة البروتين؟',
    resumeContexte:
      'تتوقّف وظيفة البروتينات (إنزيمات، قنوات، مستقبلات) على بنيتها الفراغية المستقرّة. يُطلب في التمرين الأول (5ن) تسمية عناصر وثيقة مرجعية ثم تحرير نص علمي منظّم.',
    noteTotale: 2.5,
    exigeEquilibreNormalAnormal: true,
    ideeVault: {
      id: 'idea-sim-ex1-5pts',
      titre: 'بنية التمرين 1 (5ن · 45د): بيانات دقيقة + نص علمي يبدأ بالطبيعي قبل الخلل',
      regle:
        'في التمرين الأول لا توجد فرضيات ولا استغلال وثائق معقّدة: أجب بدقة على البيانات ثم ابنِ نصًا علميًا (مقدمة+إشكالية / حالة طبيعية ← حالة خلل / خاتمة).',
      source: 'محاكي 5–7–8 · أ. شاوش وأ. كتفي',
    },
    phases: [
      {
        id: 'ex1-p1',
        etape: 'etape1',
        numero: 1,
        titreEtape: 'الخطوة 1 · قراءة التعليمة وتحديد نوع التمرين (5ن)',
        consigneCourte: 'في التمرين الأول (استرجاع منظم) نركّز على المكتسبات المنظّمة لا على اقتراح الفرضيات.',
        extraitDocument:
          'التعليمة: «1. تعرّف على المستويات البنائية (1 ← 4) والروابط المرقّمة. 2. اكتب نصًا علميًا تبيّن فيه العلاقة بين المورّثة، البنية الفراغية ووظيفة البروتين.»',
        questionAction: 'ما التخطيط الزمني والمنهجي الأصحّ لهذا التمرين يوم الباك؟',
        options: [
          {
            id: 'a',
            label: 'تخصيص 45 دقيقة: تسمية البيانات بدقة ← بناء نص علمي مهيكل (مقدمة وإشكالية، عرض متسلسل، خاتمة) دون اختراع فرضيات.',
            estCorrect: true,
            feedback: 'دقيق 100%! التمرين 1 (5ن) تمرين استرجاع منظم؛ لا تضيع وقتك في فرضيات لم تُطلب.',
          },
          {
            id: 'b',
            label: 'اقتراح 3 فرضيات ثم تحليل منحنيات غير موجودة لملء صفحتين.',
            estCorrect: false,
            feedback: 'خطأ منهجي! الفرضيات خاصّة بالتمرين الثالث (المسعى العلمي 8ن) لا بالتمرين الأول.',
          },
        ],
        points: 0.5,
        titreSectionFeuille: '1. ضبط بنية التمرين الأول (5ن · 45د)',
        lignesFeuilleDebloquees: [
          '• خطّة التمرين 1: بيانات مرقّمة بدقّة (1.5ن) + نص علمي مهيكل يجيب مباشرة على الإشكالية (3.5ن).',
        ],
        regleSalle: 'لا تخلط بين التمرين 1 (استرجاع 5ن) والتمرين 3 (مسعى علمي 8ن): في الأول ننظّم المكتسبات مباشرة.',
        preuve: {
          condition: 'تعليمة التمرين 1 (5ن)',
          resultat: 'بيانات + نص علمي (بلا فرضيات)',
          miniConclusion: 'التزام بإيقاع 45د وهيكل مقدمة–عرض–خاتمة',
        },
      },
      {
        id: 'ex1-p2',
        etape: 'etape2',
        numero: 2,
        titreEtape: 'الخطوة 2 · اختيار الروابط المثبّتة للبنية الثالثية',
        consigneCourte: 'حدّد الروابط التي تحفظ استقرار البنية الفراغية الوظيفية للبروتين.',
        extraitDocument:
          'الشكل المرجعي يبيّن انطواء سلسلة ببتيدية واحدة بفضل جذور الأحماض الأمينية المتقابلة في مناطق الانعطاف.',
        questionAction: 'ما الصياغة العلمية الدقيقة للروابط المسؤولة عن استقرار البنية الثالثية؟',
        options: [
          {
            id: 'a',
            label: 'روابط تكافؤية (جسور ثنائية الكبريت S–S) وروابط غير تكافؤية (هيدروجينية، شاردية، وكارهة للماء) بين جذور أحماض أمينية محدّدة.',
            estCorrect: true,
            feedback: 'كامل 20/20! ذكرتَ الروابط الأربع بدقّة وربطتَها بجذور الأحماض الأمينية.',
          },
          {
            id: 'b',
            label: 'روابط ببتيدية فقط بين الجزيئات تجعل البروتين صلبًا.',
            estCorrect: false,
            feedback: 'الروابط الببتيدية تربط البنية الأولية فقط، أما استقرار البنية الثالثية فتضمنه الروابط الأربع بين الجذور.',
          },
        ],
        points: 0.75,
        titreSectionFeuille: '2. تسمية البيانات والروابط المثبّتة',
        lignesFeuilleDebloquees: [
          '• استقرار البنية الثالثية: يضمنه نشوء روابط هيدروجينية، شاردية، كارهة للماء وجسور ثنائية الكبريت بين جذور أحماض أمينية متوضّعة بدقة.',
        ],
        regleSalle: 'اذكر الروابط الأربع بالاسم (هيدروجينية، شاردية، كارهة للماء، جسور S–S) لأن كل رابطة تُنقّط.',
        preuve: {
          condition: 'تتابع أحماض أمينية محدّد وراثيًا',
          resultat: 'نشوء 4 أنواع روابط بين الجذور',
          miniConclusion: 'تشكّل بنية فراغية مستقرة ووظيفية',
        },
      },
      {
        id: 'ex1-p3',
        etape: 'etape3',
        numero: 3,
        titreEtape: 'الخطوة 3 · هيكلة العرض (الطبيعي قبل الخلل)',
        consigneCourte: 'طبّق قاعدة أ. كتفي زينة: لا تبدأ بالطفرة مباشرة قبل تأسيس الحالة الطبيعية.',
        extraitDocument:
          'فقرة العرض في النص العلمي: تريد ربط المورّثة بالبنية والوظيفة وإظهار أثر الطفرة أو تغيّر pH.',
        questionAction: 'ما الترتيب الأضمن لنيل العلامة الكاملة في عرض النص العلمي؟',
        options: [
          {
            id: 'a',
            label: 'الحالة الطبيعية أولًا (المورّثة ← تتابع أحماض أمينية ← روابط ← بنية فراغية وظيفية) ثم حالة الخلل (طفرة أو تغيّر pH ← تغيّر الروابط ← فقدان البنية والوظيفة).',
            estCorrect: true,
            feedback: 'ممتاز! الفصل المنطقي بين الطبيعي ثم الخلل يضمن لك نقاط المعيارين معًا.',
          },
          {
            id: 'b',
            label: 'البدء مباشرة بشرح الطفرة وموت البروتين دون ذكر كيفية تشكّل البنية الطبيعية.',
            estCorrect: false,
            feedback: 'تخسر نصف العلامة! المصحّح يبحث أولًا عن آلية اكتساب البنية الطبيعية قبل أثر الخلل.',
          },
        ],
        points: 0.75,
        titreSectionFeuille: '3. عرض النص العلمي (الطبيعي ← الخلل)',
        lignesFeuilleDebloquees: [
          '• في الحالة الطبيعية: يحدّد تتابع النيوكليوتيدات في المورّثة عدد ونوع وترتيب الأحماض الأمينية، فتتشكل الروابط بين جذورها وتكتسب السلسلة بنية فراغية وظيفية.',
          '• في حالة الخلل: أيّ طفرة تغيّر الأحماض الأمينية المساهمة في الروابط (أو تغيّر pH/حرارة) تمنع تشكّل الروابط ← تغيّر البنية الفراغية وفقدان الوظيفة.',
        ],
        regleSalle: 'قاعدة أ. كتفي زينة: في كل نص علمي، خصّص الفقرة الأولى للحالة الطبيعية ثم الفقرة الثانية للخلل.',
        preuve: {
          condition: 'ثنائية طبيعي / خلل',
          resultat: 'ترابط المورّثة ← البنية ← الوظيفة',
          miniConclusion: 'تغطية كامل شبكة تنقيط النص العلمي',
        },
      },
      {
        id: 'ex1-p4',
        etape: 'etape4',
        numero: 4,
        titreEtape: 'الخطوة 4 · الخاتمة المختصرة ومراجعة 0.25ن',
        consigneCourte: 'اختر خاتمة مركّزة تجيب مباشرة عن الإشكالية في سطرين.',
        extraitDocument:
          'الإشكالية في المقدمة: «كيف تحدّد المعلومة الوراثية البنية الفراغية وبالتالي وظيفة البروتين؟»',
        questionAction: 'أيّ خاتمة تمنحك 0.50ن كاملة دون حشو؟',
        options: [
          {
            id: 'a',
            label: '«تتوقّف وظيفة البروتين على بنيته الفراغية المستقرّة التي يحدّدها التتابع الوراثي للأحماض الأمينية، وأيّ خلل يمسّها يُفقد البروتين تخصصه الوظيفي.»',
            estCorrect: true,
            feedback: '20/20! خاتمة مركّزة، دقيقة، وتغلق الإشكالية المطروحة في المقدّمة.',
          },
          {
            id: 'b',
            label: '«وفي الأخير نرى أنّ البروتينات مهمة جدًا لجسم الإنسان والحيوان.»',
            estCorrect: false,
            feedback: 'خاتمة إنشائية فارغة! يجب أن تلخّص العلاقة العلمية (المورّثة ← البنية ← الوظيفة).',
          },
        ],
        points: 0.5,
        titreSectionFeuille: '4. الخاتمة المركّزة والمراجعة',
        lignesFeuilleDebloquees: [
          '✓ الخاتمة: تتوقّف وظيفة البروتين على بنيته الفراغية المستقرّة المحدّدة وراثيًا، وكلّ تغيّر يمسّ الروابط المثبّتة لها يُفقده وظيفته.',
        ],
        regleSalle: 'الخاتمة = سطران يُجيبان مباشرة عن سؤال المقدّمة (الإشكالية) بنفس المصطلحات العلمية.',
        preuve: {
          condition: 'مطابقة الخاتمة للإشكالية',
          resultat: 'إجابة مركّزة في سطرين',
          miniConclusion: 'ورقة التمرين 1 (5ن) متكاملة 100%',
        },
      },
    ],
    astuceFinaleDarja:
      'في التمرين 1 (5ن): لا تبالغ في الكتابة؛ 45 دقيقة منظّمة (بيانات + مقدمة بإشكالية + طبيعي ثم خلل + خاتمة) تضمن لك 5/5 بكل هدوء!',
  },
  {
    id: 'sim-bac-2019-rifa',
    typeBac: 'ex2_7pts',
    formatBacLabel: 'التمرين 2 · استدلال علمي (7ن)',
    dureeChaouch: '1سا 10د – 1سا 20د (توقيت أ. شاوش)',
    objectifFormat: 'قراءة السياق ← استغلال الوثائق بالأرقام والعلاقات ← تركيب يربط النتائج بمخطّط مزدوج.',
    sourceBac: 'بكالوريا 2019 · شعبة علوم تجريبية',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    titre: 'تمرين استدلال (7ن): المضاد الحيوي الريفامبيسين',
    resumeContexte:
      'تتكاثر البكتيريا الممرضة بسرعة بفضل تركيبها المستمرّ للبروتينات؛ ولغرض معرفة مستوى تأثير المضاد الحيوي Rifamycine على تركيب البروتين وكبح التكاثر، ننجز الدراسة التالية.',
    noteTotale: 2.5,
    exigeEquilibreNormalAnormal: true,
    ideeVault: {
      id: 'idea-sim-ex2-rifa',
      titre: 'الريفامبيسين يثبّط ARN بوليميراز (الاستنساخ) ولا يوقف الترجمة بـ ARNm جاهز',
      regle:
        'في تمارين المضادات الحيوية (7ن): إذا استمرت الترجمة بوجود ARNm جاهز وتناقص نشاط ARNp ← التثبيط يستهدف الاستنساخ فقط.',
      source: 'محاكي 5–7–8 · بكالوريا 2019',
    },
    phases: [
      {
        id: 'rifa-p1',
        etape: 'etape1',
        numero: 1,
        titreEtape: 'الخطوة 1 · فكّ السياق والمشكل العلمي',
        consigneCourte: 'سطّر الهدف الصريح في السياق وحوّله إلى مشكل علمي دقيق قبل قراءة الأشكال.',
        extraitDocument:
          'السياق: «تتكاثر البكتيريا بفضل تركيبها المستمرّ للبروتينات؛ ولغرض معرفة مستوى تأثير Rifamycine على تركيب البروتين وكبح تكاثرها...»',
        questionAction: 'ما هو المشكل العلمي الأدقّ المستخرج مباشرة من هذا السياق؟',
        options: [
          {
            id: 'a',
            label: 'ما هو مستوى تأثير المضاد الحيوي Rifamycine على عملية تركيب البروتين عند البكتيريا؟',
            estCorrect: true,
            feedback: 'دقيق 100%! حوّلتَ عبارة «لغرض معرفة...» مباشرة إلى مشكل علمي يوجّه كلّ استنتاجاتك.',
          },
          {
            id: 'b',
            label: 'هل المضادات الحيوية مفيدة لعلاج كلّ الأمراض الفيروسية؟',
            estCorrect: false,
            feedback: 'خارج الموضوع! السياق يتحدّث عن البكتيريا ومستوى تأثير الريفامبيسين، وسؤال «هل» مغلق وسطحي.',
          },
          {
            id: 'c',
            label: 'ما هي مراحل الانقسام الخيطي المتساوي عند البكتيريا؟',
            estCorrect: false,
            feedback: 'انتبه للكلمة المفتاحية في السياق: «تركيب البروتين» وليس الانقسام الخيطي!',
          },
        ],
        points: 0.5,
        titreSectionFeuille: '1. تحديد المشكل العلمي (من السياق)',
        lignesFeuilleDebloquees: [
          '• المشكل العلمي: على أيّ مستوى من مراحل تركيب البروتين يؤثّر المضاد الحيوي Rifamycine ليمنع تكاثر البكتيريا؟',
        ],
        regleSalle: 'كلّما رأيتَ «لغرض معرفة / لتوضيح» في السياق، ضع تحتها خطًا — فهي بوصلة التمرين كاملًا.',
        preuve: {
          condition: 'السياق (تركيب البروتين + Rifamycine)',
          resultat: 'هدف الدراسة = مستوى التأثير',
          miniConclusion: 'حصر البحث في الاستنساخ أو الترجمة',
        },
      },
      {
        id: 'rifa-p2',
        etape: 'etape2',
        numero: 2,
        titreEtape: 'الخطوة 2 · استغلال الوثيقة (الشرط ← النتيجة ← الاستنتاج)',
        consigneCourte: 'اختر صياغة التحليل النقية (دون «يدلّ على») مع ربط الشكلين أ و ب.',
        extraitDocument:
          'الوثيقة 2 (الشكل أ + ب): في وسط به ARNm جاهز + ريفامبيسين يُركَّب البروتين عاديًا (+++++++++)، بينما تنخفض سرعة إنزيم ARN بوليميراز من 10 و.ت إلى 0 عند 8 µg/mL.',
        questionAction: 'أيّ فقرة تضمن لك العلامة الكاملة (+1.00ن) عند المصحّح؟',
        options: [
          {
            id: 'a',
            label: 'ينزل المنحنى وهذا يدلّ على أنّ الريفامبيسين يقتل الإنزيم، إذن الفرضية 1 صحيحة.',
            estCorrect: false,
            feedback: '3 أخطاء معًا: «المنحنى ينزل»، «يدلّ على» داخل التحليل، ونسيان ربط الشكلين معًا!',
          },
          {
            id: 'b',
            label: 'بزيادة تركيز الريفامبيسين من 0 إلى 8 µg/mL تتناقص سرعة إنزيم ARNp من 10 و.ت حتى تنعدم (علاقة عكسية)، بينما بقيت الترجمة عادية بوجود ARNm جاهز ← نستنتج أنّه يثبّط ARNp (الاستنساخ) ولا يؤثّر على الترجمة.',
            estCorrect: true,
            feedback: 'نموذجي 20/20! أرقام + وحدات + علاقة عكسية + ربط الشكلين + استنتاج دقيق.',
          },
          {
            id: 'c',
            label: 'السرعة الابتدائية عند 0 هي 10 و.ت وعند 8 µg/mL هي 0 و.ت، ومنه نستنتج أنّ السرعة تنعدم عند 8 µg/mL.',
            estCorrect: false,
            feedback: 'فخّ إعادة الوصف! الاستنتاج كرّر الأرقام ولم يذكر تثبيط ARNp.',
          },
        ],
        points: 1.0,
        titreSectionFeuille: '2. استغلال الوثيقة 2 والربط المنطقي',
        lignesFeuilleDebloquees: [
          '• التحليل والعلاقة: بتزايد تركيز الريفامبيسين من 0 إلى 8 µg/mL تتناقص سرعة إنزيم ARNp من 10 و.ت حتى تنعدم (علاقة عكسية)، مع استمرار الترجمة عاديًا في الوسط الحاوي على ARNm جاهز.',
          '• الاستنتاج: يثبّط Rifamycine إنزيم ARN بوليميراز (الاستنساخ) بشكل نوعي ولا يؤثّر على مرحلة الترجمة.',
        ],
        regleSalle: 'الرباعي الذهبي في ورقتك: تعريف + أرقام بالوحدات + علاقة «كلّما…» + استنتاج مستقل.',
        preuve: {
          condition: 'وجود ARNm جاهز + زيادة Rifamycine (0←8)',
          resultat: 'الترجمة عادية · وسرعة ARNp تنعدم (10←0)',
          miniConclusion: 'الريفامبيسين يثبّط الاستنساخ (ARNp) فقط',
        },
      },
      {
        id: 'rifa-p3',
        etape: 'etape3',
        numero: 3,
        titreEtape: 'الخطوة 3 · مخطّط التركيب المزدوج (طبيعي مقابل دواء)',
        consigneCourte: 'طبّق قاعدة أ. كتفي زينة: أظهر الحالة الطبيعية بجانب حالة الدواء داخل إطار واحد.',
        extraitDocument:
          'التعليمة: «انطلاقًا مما توصّلت إليه ومكتسباتك، أنجز مخططًا تحصيليًا تبرز فيه آلية كبح الريفامبيسين لتكاثر البكتيريا.»',
        questionAction: 'كيف تبني هذا المخطط على ورقة الإجابة لتضمن 0.75ن كاملة؟',
        options: [
          {
            id: 'a',
            label: 'رسم خلية بكتيرية مفصّلة بالنواة والريبوزومات في حالة وجود الدواء فقط.',
            estCorrect: false,
            feedback: 'خلطان فادحان: المخطط التحصيلي إطارات نصية وأسهم (وليس رسمًا تشريحيًا)، والبكتيريا أصلًا بلا نواة!',
          },
          {
            id: 'b',
            label: 'إطار عام بعمودين متوازيين: [غياب الدواء: ARNp نشط ← استنساخ ← ترجمة ← تكاثر] مقابل [وجود الريفامبيسين: تثبيط ARNp (⊥) ← غياب ARNm ← توقّف الترجمة ← كبح التكاثر] + عنوان مؤطّر.',
            estCorrect: true,
            feedback: '20/20! العمود الطبيعي كمرجع + علامة التثبيط (⊥) + الإطارات النصية + العنوان المؤطّر.',
          },
          {
            id: 'c',
            label: 'كتابة فقرة إنشائية من مقدّمة وعرض وخاتمة دون إطارات.',
            estCorrect: false,
            feedback: 'التعليمة طلبت «مخطّطًا تحصيليًا» لا نصًا علميًا!',
          },
        ],
        points: 0.75,
        titreSectionFeuille: '3. المخطّط التحصيلي المزدوج',
        lignesFeuilleDebloquees: [
          '• المسار الطبيعي (غياب الدواء): [ARN بوليميراز نشط] ← [استنساخ ARNm] ← [ترجمة وبروتينات] ← [نمو وتكاثر البكتيريا].',
          '• مسار العلاج (وجود Rifamycine): [Rifamycine ⊥ ARN بوليميراز] ← [توقّف الاستنساخ وغياب ARNm] ← [توقّف الترجمة] ← [كبح تكاثر البكتيريا].',
          '• العنوان المؤطّر: مخطّط تحصيلي يوضّح آلية كبح الريفامبيسين لتكاثر البكتيريا.',
        ],
        regleSalle: 'ارسم دائمًا «الحالة الطبيعية» بجانب «حالة الدواء» داخل إطار عام مع عنوان مؤطّر في الأسفل.',
        preuve: {
          condition: 'مقارنة غياب الدواء / وجود الدواء',
          resultat: 'إبراز نقطة التثبيط (Rifamycine ⊥ ARNp)',
          miniConclusion: 'ربط الاستنساخ بكبح التكاثر البكتيري',
        },
      },
      {
        id: 'rifa-p4',
        etape: 'etape4',
        numero: 4,
        titreEtape: 'الخطوة 4 · مسح عين المصحّح الأخير (+0.25ن)',
        consigneCourte: 'قبل تسليم ورقتك، اصطد آخر عبارة فضفاضة قد تنقصك ربع نقطة مجانية.',
        extraitDocument:
          'جملة في نهاية مسوّدتك: «وهكذا يحبس الريفامبيسين البروتين في النواة فتموت البكتيريا فورًا.»',
        questionAction: 'ما هو التصحيح الوزاري الدقيق لهذه الجملة قبل نقلها على ورقة الامتحان؟',
        options: [
          {
            id: 'a',
            label: '«وهكذا يثبّط الريفامبيسين نشاط إنزيم ARN بوليميراز فيوقف الاستنساخ ثم الترجمة وتركيب البروتينات الضرورية لنمو وتكاثر البكتيريا.»',
            estCorrect: true,
            feedback: 'أنقذتَ +0.25ن الأخيرة! حذفتَ «يحبس» و«النواة» (لأن البكتيريا بدائية النواة) وكتبتَ السلسلة الدقيقة.',
          },
          {
            id: 'b',
            label: '«وهكذا يقتل الريفامبيسين إنزيم ARN بوليميراز في النواة.»',
            estCorrect: false,
            feedback: 'الإنزيم جزيئة لا «يُقتل»، والبكتيريا بدائية النواة (لا تملك غلافًا نوويًا)!',
          },
        ],
        points: 0.25,
        titreSectionFeuille: '4. المراجعة النهائية (التركيب الوزاري الدقيق)',
        lignesFeuilleDebloquees: [
          '✓ خلاصة التركيب: يثبّط الريفامبيسين إنزيم ARN بوليميراز ← توقّف الاستنساخ والترجمة ← كبح نمو وتكاثر البكتيريا.',
        ],
        regleSalle: 'آخر دقيقتين قبل التسليم: امسح بعينك عن أي كلمة عامية (يحبس/يموت/المنحنى يصعد) واستبدلها بمصطلح وزاري.',
        preuve: {
          condition: 'مراجعة المصطلحات الوزارية',
          resultat: 'إزالة «النواة» و«يقتل»',
          miniConclusion: 'حماية +0.25ن الأخيرة',
        },
      },
    ],
    astuceFinaleDarja:
      'هكذا تمامًا تخرج ورقة التمرين الثاني (7ن): استغلال دقيق للأرقام + ربط + مخطّط مزدوج في 1سا 15د!',
  },
  {
    id: 'sim-bac-sarin-gb',
    typeBac: 'ex3_8pts',
    formatBacLabel: 'التمرين 3 · مسعى علمي (8ن)',
    dureeChaouch: '1سا 40د – 1سا 50د (توقيت أ. شاوش)',
    objectifFormat: 'سياق ومشكل ← فرضيتان ← مصادقة تدريجية (تأكيد ✓ / نفي ✕) ← تركيب مزدوج للجزء III.',
    sourceBac: 'مسعى علمي كامل (8ن) · غاز السارين GB',
    uniteLabel: 'الوحدة 5 · الاتصال العصبي',
    titre: 'تمرين مسعى علمي (8ن): غاز السارين GB في اللوحة المحركة',
    resumeContexte:
      'يُسبّب التعرّض لغاز السارين (GB) تشنّجات عضلية مستمرّة قد تؤدّي إلى الاختناق. وللتعرّف على كيفية تأثير هذه المادة السامة على عمل المشبك العصبي-العضلي (اللوحة المحركة)، نقترح الدراسة التالية.',
    noteTotale: 2.5,
    exigeEquilibreNormalAnormal: true,
    hypothesesInitiales: [
      { id: 'h1', label: 'ف1: GB يثبّط إنزيم AChE فيبقى ACh مثبّتًا على مستقبلاته' },
      { id: 'h2', label: 'ف2: GB يزيد إفراز ACh من الحويصلات المشبكية بشكل مفرط' },
    ],
    ideeVault: {
      id: 'idea-sim-ex3-sarin',
      titre: 'المسعى العلمي (8ن): صرّح بتأكيد الفرضية الصحيحة ونفي الخاطئة بعد استغلال الوثيقة',
      regle:
        'في التمرين الثالث (الجزء II): كلّما تحسم فرضية من جدول أو منحنى، اكتب صراحة: «وهذا يؤكّد ف1 وينفي ف2» ولا تترك فرضية معلّقة.',
      source: 'محاكي 5–7–8 · أ. سارة وأ. كتفي',
    },
    phases: [
      {
        id: 'sarin-p1',
        etape: 'etape1',
        numero: 1,
        titreEtape: 'الخطوة 1 · فكّ شفرة السياق واقتراح الفرضيات',
        consigneCourte: 'فكّ شيفرة الكلمات المفتاحية في السياق لتبني فرضيتين قابلتين للاختبار.',
        extraitDocument:
          'السياق: «تشنّجات عضلية مستمرّة» + «اللوحة المحركة (مشبك عصبي-عضلي منبّه)».',
        questionAction: 'ما الفكّ العلمي الصحيح لهاتين الكلمتين المفتاحيتين؟',
        options: [
          {
            id: 'a',
            label: 'اللوحة المحركة مشبك منبّه مبلّغه ACh، والتشنّج المستمرّ يعني استمرار زوال الاستقطاب وتواتر كمونات العمل بعد المشبكية.',
            estCorrect: true,
            feedback: 'ممتاز! فككتَ الشيفرة بدقّة: تشنّج = بقاء التنبيه بـ ACh (عكس الكورار الذي يسبّب ارتخاءً وشللًا).',
          },
          {
            id: 'b',
            label: 'اللوحة المحركة مشبك مثبّط مبلّغه GABA، والتشنّج يعني فرط استقطاب PPSI.',
            estCorrect: false,
            feedback: 'انتبه! اللوحة المحركة دائمًا مشبك منبّه بـ ACh، وفرط الاستقطاب يسبّب استرخاءً لا تشنّجًا!',
          },
        ],
        points: 0.5,
        titreSectionFeuille: '1. تفكيك السياق واقتراح الفرضيتين (الجزء I)',
        lignesFeuilleDebloquees: [
          '• ف1: تثبّط مادة GB إنزيم الأستيل كولين إستيراز (AChE) فيبقى ACh مثبّتًا على مستقبلاته.',
          '• ف2: تزيد مادة GB إفراز الأستيل كولين من الحويصلات المشبكية بكمية مفرطة.',
        ],
        regleSalle: 'في الاتصال العصبي: تشنّج عضلي = استمرار تأثير ACh · شلل/ارتخاء = غياب تأثير ACh أو تثبيط.',
        preuve: {
          condition: 'مشبك منبّه (ACh) + تشنّج عضلي مستمرّ',
          resultat: 'استمرار زوال الاستقطاب وتواتر كمونات العمل',
          miniConclusion: 'صياغة ف1 (تثبيط AChE) وف2 (فرط إفراز)',
        },
        verdictHypotheses: { h1: 'attente', h2: 'attente' },
      },
      {
        id: 'sarin-p2',
        etape: 'etape2',
        numero: 2,
        titreEtape: 'الخطوة 2 · التحليل المقارن والمصادقة (تأكيد ✓ / نفي ✕)',
        consigneCourte: 'استغلّ جدول الشكل (ج) بذكاء لحسم الفرضيتين دون استباق.',
        extraitDocument:
          'الشكل (ج) بعد زوال التنبيه: [غياب GB]: ACh (−)، إنزيم AChE (+)، أسيتات وكولين (+). [وجود GB]: ACh (+), إنزيم AChE (+), أسيتات وكولين (−).',
        questionAction: 'أيّ استغلال ومصادقة يضمنان العلامة الكاملة (+1.00ن)؟',
        options: [
          {
            id: 'a',
            label: 'في غياب GB يختفي ACh وتظهر نواتج تفكّكه (أسيتات وكولين)، بينما في وجود GB يبقى ACh وإنزيم AChE موجودَين مع غياب الأسيتات والكولين ← نستنتج أنّ GB يثبّط نشاط AChE، مما يؤكّد ف1 وينفي ف2.',
            estCorrect: true,
            feedback: 'دقّة جراحية 20/20! استعملتَ أداة المقارنة «بينما»، واستنتجتَ تثبيط AChE، وأكّدتَ ف1 ونفيتَ ف2.',
          },
          {
            id: 'b',
            label: 'نلاحظ إشارات (+) و(−) في الجدول، إذن غاز السارين سامّ جدًا وخطير على الإنسان.',
            estCorrect: false,
            feedback: 'جملة إنشائية فارغة! يجب مقارنة كلّ جزيئة بين الوسطين بـ «بينما» والتصريح بتأكيد ف1 ونفي ف2.',
          },
        ],
        points: 1.0,
        titreSectionFeuille: '2. استغلال الشكل (ج) والمصادقة على الفرضيات (الجزء II)',
        lignesFeuilleDebloquees: [
          '• التحليل المقارن: بعد زوال التنبيه في غياب GB يختفي ACh وتظهر الأسيتات والكولين (+)، بينما في وجود GB يبقى ACh وAChE موجودَين (+) وتغيب الأسيتات والكولين (−).',
          '• الاستنتاج والمصادقة: تثبّط مادة GB نشاط إنزيم AChE فتمنع تفكيك ACh ← وهذا يؤكّد صحة الفرضية (1) وينفي الفرضية (2).',
        ],
        regleSalle: 'لا تنسَ أبدًا: في وجود جدول حالتين (غياب/وجود)، استعمل «بينما / بالمقابل» ثم «تأكيد ف1 ونفي ف2».',
        preuve: {
          condition: 'مقارنة غياب GB / وجود GB بعد زوال التنبيه',
          resultat: 'بقاء ACh وغياب نواتج التفكك (أسيتات وكولين)',
          miniConclusion: 'تثبيط AChE ← تأكيد ف1 ✓ ونفي ف2 ✕',
        },
        verdictHypotheses: { h1: 'confirmee', h2: 'refutee' },
      },
      {
        id: 'sarin-p3',
        etape: 'etape3',
        numero: 3,
        titreEtape: 'الخطوة 3 · المخطّط التحصيلي المزدوج للجزء III',
        consigneCourte: 'أتمم مخطّط اللوحة المحركة بعمودين متوازيين (طبيعي مقابل التسمّم بـ GB).',
        extraitDocument:
          'العمود الأيمن (طبيعي): تحرير ACh ← تقلّص مؤقّت ← تفكيك بـ AChE ← استرخاء. ما الحلقة الحاسمة في العمود الأيسر (وجود GB)؟',
        questionAction: 'اختر السلسلة الصحيحة للعمود الثاني (وجود GB) داخل الإطار العام:',
        options: [
          {
            id: 'a',
            label: '[GB ⊥ إنزيم AChE] ← [عدم تفكيك ACh وبقاؤه مثبّتًا على مستقبلاته] ← [تواتر مستمرّ لكمونات العمل] ← [تشنّجات عضلية واختناق].',
            estCorrect: true,
            feedback: 'سلسلة منطقية كاملة بدون أي حلقة مفقودة — 0.75/0.75 مضمونة!',
          },
          {
            id: 'b',
            label: '[GB يمنع تحرير ACh] ← [عدم دخول Na⁺] ← [ارتخاء وشلل العضلة].',
            estCorrect: false,
            feedback: 'هذا تأثير البوتوكس (شلل/ارتخاء)، عكس غاز السارين الذي يسبّب تشنّجًا مستمرًا!',
          },
        ],
        points: 0.75,
        titreSectionFeuille: '3. المخطّط التحصيلي المزدوج (الجزء III)',
        lignesFeuilleDebloquees: [
          '• الحالة الطبيعية (غياب GB): [تحرير ACh وتثبّته] ← [تقلّص مؤقّت] ← [تفكيك ACh بـ AChE] ← [استرخاء العضلة].',
          '• حالة التسمّم (وجود GB): [GB ⊥ إنزيم AChE] ← [بقاء ACh مثبّتًا على مستقبلاته] ← [استمرار كمونات العمل] ← [تشنّجات عضلية واختناق].',
          '• العنوان المؤطّر: مخطّط تحصيلي لآلية النقل المشبكي في الحالة الطبيعية وفي حالة التسمّم بغاز السارين GB.',
        ],
        regleSalle: 'ضع علامة التثبيط (⊥ أو ✕) بوضوح على سهم «GB ⊥ AChE» حتى يلتقطها المصحّح من النظرة الأولى.',
        preuve: {
          condition: 'الجزء III: طبيعي مقابل تسمّم بـ GB',
          resultat: 'سلسلة سببية مكتملة حتى التشنّج والاختناق',
          miniConclusion: 'مخطط تحصيلي مزدوج يجمع كلّ الأدلة',
        },
        verdictHypotheses: { h1: 'confirmee', h2: 'refutee' },
      },
      {
        id: 'sarin-p4',
        etape: 'etape4',
        numero: 4,
        titreEtape: 'الخطوة 4 · مسح عين المصحّح الأخير (+0.25ن)',
        consigneCourte: 'صحّح آخر تعبير فضفاض قبل وضع القلم وتسليم الورقة.',
        extraitDocument:
          'جملة المسوّدة: «السيالة الكهربائية تقفز مباشرة عبر الشقّ المشبكي فتبقى العضلة متشنّجة.»',
        questionAction: 'اختر التصحيح العلمي الوزاري لحماية ربع النقطة الأخيرة:',
        options: [
          {
            id: 'a',
            label: '«تنتقل الرسالة العصبية عبر الشقّ المشبكي بتشفير كيميائي (الأستيل كولين ACh)، وبقاؤه دون تفكيك يُبقي قنوات Na⁺ الكيميائية مفتوحة فتتوالى كمونات العمل.»',
            estCorrect: true,
            feedback: 'ممتاز! صحّحتَ مفهوم «التشفير الكيميائي» وذكرتَ «قنوات Na⁺ الكيميائية» — ورقتك الآن 20/20!',
          },
          {
            id: 'b',
            label: '«تعبر الكهرباء الشقّ المشبكي بسرعة أكبر بسبب غاز السارين.»',
            estCorrect: false,
            feedback: 'خطأ علمي: الشقّ المشبكي فراغ لا تعبره الكهرباء مباشرة بل يعبره مبلّغ كيميائي (ACh).',
          },
        ],
        points: 0.25,
        titreSectionFeuille: '4. المراجعة النهائية (التركيب الوزاري الدقيق)',
        lignesFeuilleDebloquees: [
          '✓ خلاصة التركيب: تثبيط AChE بغاز السارين يُبقي المبلّغ الكيميائي ACh مثبّتًا على مستقبلاته القنوية (Na⁺) ← استمرار زوال الاستقطاب وتشنّج عضلي مستمرّ.',
        ],
        regleSalle: 'اذكر دائمًا نوع القناة بدقّة: «قنوات Na⁺ المبوبة كيميائيًا» في الغشاء بعد المشبكي.',
        preuve: {
          condition: 'مراجعة المصطلح العصبي',
          resultat: 'تشفير كيميائي + قنوات Na⁺ الكيميائية',
          miniConclusion: 'حماية ربع النقطة النهائية (+0.25ن)',
        },
        verdictHypotheses: { h1: 'confirmee', h2: 'refutee' },
      },
    ],
    astuceFinaleDarja:
      'شفت كيفاش المسعى العلمي (8ن) يمشي كخيط واحد: سياق ← فرضيتان ← لوح أدلة ومصادقة ← مخطّط مزدوج؟ هذا بالضبط سرّ الـ 8/8!',
  },
];

/** استخراج بطاقات «لوح الأدلة الحيّ» من المراحل المنجزة */
export function calculerTableauPreuves(
  exercice: ExerciceSimulateurBac,
  phasesValideesIds: string[],
): { numero: number; preuve: PreuveTableau }[] {
  return exercice.phases
    .filter((p) => phasesValideesIds.includes(p.id) && p.preuve)
    .map((p) => ({ numero: p.numero, preuve: p.preuve! }));
}

/** حساب الحالة الحيّة لكل فرضية (قيد الانتظار / مؤكّدة / منفية) بناءً على آخر مرحلة منجزة */
export function calculerStatutHypotheses(
  exercice: ExerciceSimulateurBac,
  phasesValideesIds: string[],
): Record<string, 'confirmee' | 'refutee' | 'attente'> {
  const statuts: Record<string, 'confirmee' | 'refutee' | 'attente'> = {};
  for (const h of exercice.hypothesesInitiales ?? []) {
    statuts[h.id] = 'attente';
  }
  for (const p of exercice.phases) {
    if (phasesValideesIds.includes(p.id) && p.verdictHypotheses) {
      for (const [hid, st] of Object.entries(p.verdictHypotheses)) {
        statuts[hid] = st;
      }
    }
  }
  return statuts;
}

export function evaluerPhaseSimulateur(
  phase: PhaseSimulateurBac,
  optionId: string,
): { ok: boolean; feedback: string } {
  const opt = phase.options.find((o) => o.id === optionId);
  if (!opt) {
    return { ok: false, feedback: 'اختر إجابة واحدة للتحقّق.' };
  }
  return { ok: opt.estCorrect, feedback: opt.feedback };
}

export function calculerPointsFeuille(
  exercice: ExerciceSimulateurBac,
  phasesValideesIds: string[],
): number {
  const total = exercice.phases.reduce(
    (acc, p) => (phasesValideesIds.includes(p.id) ? acc + p.points : acc),
    0,
  );
  return Math.round(total * 100) / 100;
}

export const CLE_STOCKAGE_SIM_COMPLET = 'boussole_sim_complet_v1';

export function chargerSimulateursReussis(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(CLE_STOCKAGE_SIM_COMPLET);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderSimulateursReussis(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CLE_STOCKAGE_SIM_COMPLET, JSON.stringify(ids));
  } catch {
    // تجاهل
  }
}
