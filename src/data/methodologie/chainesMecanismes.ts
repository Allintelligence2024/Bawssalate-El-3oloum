export interface ChaineMecanismeStep {
  id: string;
  text: string;
}

export interface ChaineMecanismeDefi {
  id: string;
  unitId: string; // u1..u11
  unitLabel: string; // و1..و11
  question: string; // problème d'1 ligne
  steps: [ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep]; // ordre chronologique correct
  intrus: ChaineMecanismeStep;
  explicationIntrus: string; // pourquoi c'est l'intrus
  bacIdea: string; // فكرة الباك (1 ligne)
}

export const CHAINES_MECANISMES: ChaineMecanismeDefi[] = [
  {
    id: 'chain-u1-proteine',
    unitId: 'u1',
    unitLabel: 'و1',
    question: 'كيف تنتقل المعلومة الوراثية من ADN إلى بروتين وظيفي؟',
    steps: [
      { id: 'u1-s1', text: 'انفتاح الـ ADN واستنساخ <bdi dir="ltr">ARNm</bdi> بواسطة ARN بوليميراز في النواة' },
      { id: 'u1-s2', text: 'نضج الـ <bdi dir="ltr">ARNm</bdi> (حذف الأنترونات) وخروجه عبر الثقوب النووية إلى الهيولى' },
      { id: 'u1-s3', text: 'تثبّت الـ <bdi dir="ltr">ARNm</bdi> على الريبوزوم وقراءة الرامزات بفضل <bdi dir="ltr">ARNt</bdi> الحاملة للأحماض الأمينية' },
      { id: 'u1-s4', text: 'تشكّل روابط ببتيدية واستطالة السلسلة حتى رامزة التوقّف وتحرّر البروتين' },
    ],
    intrus: { id: 'u1-i', text: 'تضاعف جزيئة الـ ADN في الهيولى قبل بدء الترجمة' },
    explicationIntrus: 'الـ ADN يبقى في النواة ولا يتضاعف لتركيب البروتين.',
    bacIdea: 'ترتيب تعبير المورثة ثابت: استنساخ ← نضج ← ترجمة ← بروتين.',
  },
  {
    id: 'chain-u2-repliement',
    unitId: 'u2',
    unitLabel: 'و2',
    question: 'كيف يكتسب البروتين بنيته الفراغية الوظيفية؟',
    steps: [
      { id: 'u2-s1', text: 'تحديد عدد ونوع وترتيب الأحماض الأمينية وراثيًا في السلسلة الببتيدية الأولية' },
      { id: 'u2-s2', text: 'انطواء السلسلة بتشكّل روابط هيدروجينية في البنية الثانوية (α وβ)' },
      { id: 'u2-s3', text: 'استقرار البنية الثالثية بفضل 4 روابط (هيدروجينية، شاردية، كارهة للماء، جسور S–S)' },
      { id: 'u2-s4', text: 'بروز الموقع الفعّال ذي الشكل المحدّد واكتساب البروتين تخصصه الوظيفي' },
    ],
    intrus: { id: 'u2-i', text: 'تفكّك الروابط الببتيدية عند تشكل البنية الثالثية' },
    explicationIntrus: 'الروابط الببتيدية تكافؤية قوية تبقى سليمة.',
    bacIdea: 'البنية الأولية تملي الانطواء، والموقع الفعّال يحدد الوظيفة.',
  },
  {
    id: 'chain-u3-enzyme',
    unitId: 'u3',
    unitLabel: 'و3',
    question: 'كيف يحفّز الإنزيم التفاعل وفق التكامل المحفّز؟',
    steps: [
      { id: 'u3-s1', text: 'اقتراب الركيزة S وتثبّتها في موقع التثبيت للموقع الفعّال بتكامل بنيوي' },
      { id: 'u3-s2', text: 'تغيّر طفيف في شكل الموقع الفعّال ليصبح مكمّلًا للركيزة (التكامل المحفّز)' },
      { id: 'u3-s3', text: 'تشكّل روابط انتقالية ضعيفة ومعقّد ES ثمّ تحفيز التفاعل في موقع التحفيز' },
      { id: 'u3-s4', text: 'تحرّر الناتج P واستعادة الإنزيم لبنيته الأصلية دون أن يُستهلك' },
    ],
    intrus: { id: 'u3-i', text: 'استهلاك الإنزيم وتفكّكه بعد انتهاء كلّ تفاعل' },
    explicationIntrus: 'الإنزيم وسيط حيوي لا يُستهلك أثناء التفاعل.',
    bacIdea: 'التكامل المحفّز يفسّر التخصص المزدوج والسرعة العالية.',
  },
  {
    id: 'chain-u4-immunite',
    unitId: 'u4',
    unitLabel: 'و4',
    question: 'كيف تتعاون الخلايا المناعية للقضاء على خلية مصابة؟',
    steps: [
      { id: 'u4-s1', text: 'بلعمة المستضد من طرف CPA وعرض محدّداته مرفقة بـ <bdi dir="ltr">CMH I</bdi> و<bdi dir="ltr">CMH II</bdi>' },
      { id: 'u4-s2', text: 'تعرّف مزدوج للـ <bdi dir="ltr">LT4</bdi> والـ <bdi dir="ltr">LT8</bdi> على المعقّد المعروض وإبراز مستقبلات <bdi dir="ltr">IL-2</bdi>' },
      { id: 'u4-s3', text: 'إفراز <bdi dir="ltr">LT4</bdi> (المتمايزة إلى LTh) للـ <bdi dir="ltr">IL-2</bdi> فتحفّز تكاثر وتمايز <bdi dir="ltr">LT8</bdi> إلى <bdi dir="ltr">LTc</bdi>' },
      { id: 'u4-s4', text: 'تعرّف <bdi dir="ltr">LTc</bdi> على الخلية المصابة وإفراز البرفورين لإحداث قنوات وصدمة حلولية' },
    ],
    intrus: { id: 'u4-i', text: 'إفراز الخلايا <bdi dir="ltr">LTc</bdi> لأجسام مضادة نوعية في مصل الدم' },
    explicationIntrus: 'الأجسام المضادة تفرزها الخلايا البلازمية الناتجة عن LB.',
    bacIdea: 'التعاون الخلوي شرط ضروري: <bdi dir="ltr">IL-2</bdi> يربط التنشيط بالتكاثر.',
  },
  {
    id: 'chain-u5-synapse',
    unitId: 'u5',
    unitLabel: 'و5',
    question: 'كيف ينتقل التنبيه عبر مشبك الأستيل كولين؟',
    steps: [
      { id: 'u5-s1', text: 'وصول كمون العمل إلى النهاية قبل المشبكية وانفتاح قنوات <bdi dir="ltr">Ca²⁺</bdi> الفولطية' },
      { id: 'u5-s2', text: 'دخول <bdi dir="ltr">Ca²⁺</bdi> وهجرة الحويصلات المشبكية واندماجها لتحرير ACh في الشقّ' },
      { id: 'u5-s3', text: 'تثبّت ACh على مستقبلاته القنوية بعد المشبكية وانفتاح قنوات <bdi dir="ltr">Na⁺</bdi> الكيميائية' },
      { id: 'u5-s4', text: 'تدفّق داخلي للـ <bdi dir="ltr">Na⁺</bdi> وتوليد PPSE ثمّ تفكيك ACh بإنزيم AChE' },
    ],
    intrus: { id: 'u5-i', text: 'انفتاح قنوات <bdi dir="ltr">Cl⁻</bdi> بعد المشبكية وتوليد فرط استقطاب PPSI' },
    explicationIntrus: 'هذا خاصّ بالمشبك المثبّط بـ GABA لا بـ ACh.',
    bacIdea: 'المشبك الكيميائي أحادي الاتجاه: <bdi dir="ltr">Ca²⁺</bdi> ← أوسيط ← <bdi dir="ltr">Na⁺</bdi>.',
  },
  {
    id: 'chain-u6-photo',
    unitId: 'u6',
    unitLabel: 'و6',
    question: 'كيف تُحوّل الطاقة الضوئية إلى طاقة كيميائية في المرحلة الكيموضوئية؟',
    steps: [
      { id: 'u6-s1', text: 'امتصاص الضوء وتأكسد PSII مع التحلّل الضوئي للماء وانطلاق <bdi dir="ltr">O₂</bdi> وتراكم <bdi dir="ltr">H⁺</bdi>' },
      { id: 'u6-s2', text: 'انتقال الإلكترونات عبر السلسلة التركيبية وإرجاع المستقبل النهائي <bdi dir="ltr">NADP⁺</bdi> إلى <bdi dir="ltr">NADPH, H⁺</bdi>' },
      { id: 'u6-s3', text: 'تشكّل تدرّج بروتوني مرتفع (تجويف التيلاكويد حامضي والحشوة قاعدية)' },
      { id: 'u6-s4', text: 'خروج <bdi dir="ltr">H⁺</bdi> عبر الكرية المذنّبة (ATP سنتاز) وفسفرة <bdi dir="ltr">ADP + Pi</bdi> إلى <bdi dir="ltr">ATP</bdi>' },
    ],
    intrus: { id: 'u6-i', text: 'إرجاع المرافق الإنزيمي <bdi dir="ltr">NAD⁺</bdi> إلى <bdi dir="ltr">NADH, H⁺</bdi> على مستوى التيلاكويد' },
    explicationIntrus: 'في التركيب الضوئي المرافق هو <bdi dir="ltr">NADPH, H⁺</bdi> وليس <bdi dir="ltr">NADH, H⁺</bdi>.',
    bacIdea: 'التدرّج البروتوني هو المحرّك المباشر لتركيب <bdi dir="ltr">ATP</bdi>.',
  },
  {
    id: 'chain-u7-resp',
    unitId: 'u7',
    unitLabel: 'و7',
    question: 'كيف تُنتَج جزيئات ATP في الميتوكوندري أثناء الفسفرة التأكسدية؟',
    steps: [
      { id: 'u7-s1', text: 'أكسدة النواقل المرجعة (<bdi dir="ltr">NADH, H⁺</bdi> و<bdi dir="ltr">FADH₂</bdi>) على الغشاء الداخلي وتحرير <bdi dir="ltr">e⁻</bdi> و<bdi dir="ltr">H⁺</bdi>' },
      { id: 'u7-s2', text: 'انتقال الإلكترونات عبر السلسلة التنفسية مع ضخّ <bdi dir="ltr">H⁺</bdi> نحو الفراغ بين الغشائين' },
      { id: 'u7-s3', text: 'إرجاع المستقبل النهائي <bdi dir="ltr">O₂</bdi> واتحاده مع <bdi dir="ltr">H⁺</bdi> لتشكيل جزيئات <bdi dir="ltr">H₂O</bdi>' },
      { id: 'u7-s4', text: 'عودة <bdi dir="ltr">H⁺</bdi> عبر الكرية المذنّبة نحو الحشوة وفسفرة <bdi dir="ltr">ADP + Pi</bdi> إلى <bdi dir="ltr">ATP</bdi>' },
    ],
    intrus: { id: 'u7-i', text: 'تحلّل الماء ضوئيًا وانطلاق غاز <bdi dir="ltr">O₂</bdi> داخل المادة الأساسية للميتوكوندري' },
    explicationIntrus: 'الميتوكوندري تستهلك <bdi dir="ltr">O₂</bdi> وتنتج <bdi dir="ltr">H₂O</bdi>.',
    bacIdea: '<bdi dir="ltr">O₂</bdi> مستقبل نهائي للإلكترونات، والطاقة محفوظة في تدرّج <bdi dir="ltr">H⁺</bdi>.',
  },
  {
    id: 'chain-u8-bilan',
    unitId: 'u8',
    unitLabel: 'و8',
    question: 'ما مسار تحوّل الطاقة من الضوء إلى نشاط خلوي في خلية يخضورية؟',
    steps: [
      { id: 'u8-s1', text: 'التقاط الطاقة الضوئية في الصانعة الخضراء وتحويلها إلى طاقة كيميائية في المادة العضوية' },
      { id: 'u8-s2', text: 'هدم الغلوكوز في الهيولى (التحلّل السكري) ثمّ الميتوكوندري لإنتاج <bdi dir="ltr">ATP</bdi>' },
      { id: 'u8-s3', text: 'إماهة الـ <bdi dir="ltr">ATP</bdi> إلى <bdi dir="ltr">ADP + Pi</bdi> لتحرير طاقة قابلة للاستعمال مباشرةً' },
      { id: 'u8-s4', text: 'استغلال هذه الطاقة في النشاطات الخلوية (البناء الحيوي، النقل الفعّال، الحركة)' },
    ],
    intrus: { id: 'u8-i', text: 'استغلال الطاقة الضوئية مباشرةً في تشغيل مضخة <bdi dir="ltr">Na⁺/K⁺</bdi> دون وسيط' },
    explicationIntrus: 'الـ <bdi dir="ltr">ATP</bdi> هو الوسيط الطاقوي المباشر.',
    bacIdea: 'الحوصلة الطاقوية تربط التركيب الضوئي بالتنفّس باستهلاك <bdi dir="ltr">ATP</bdi>.',
  },
  {
    id: 'chain-u9-divergence',
    unitId: 'u9',
    unitLabel: 'و9',
    question: 'كيف يؤدي النشاط البركاني في الظهرة إلى تباعد الصفائح؟',
    steps: [
      { id: 'u9-s1', text: 'صعود ماغما بازلتية ساخنة على مستوى محور الظهرة الوسط محيطية (الريفت)' },
      { id: 'u9-s2', text: 'تبرّد البازلت واكتساب معدن المغنيتيت اتجاه الحقل المغناطيسي السائد' },
      { id: 'u9-s3', text: 'تدفّق بازلت جديد يدفع الصخور الأقدم بانتظام وتناظر نحو جانبي الظهرة' },
      { id: 'u9-s4', text: 'اتساع تدريجي لقاع المحيط وتباعد القارات على جانبي الظهرة' },
    ],
    intrus: { id: 'u9-i', text: 'غوص القشرة المحيطية الأقدم تحت محور الظهرة الوسط محيطية' },
    explicationIntrus: 'الغوص يحدث في الخنادق ومناطق التقارب لا في الظهرة.',
    bacIdea: 'الشذوذات المغناطيسية المتناظرة دليل حاسم على التوسّع المحيطي.',
  },
  {
    id: 'chain-u10-convergence',
    unitId: 'u10',
    unitLabel: 'و10',
    question: 'كيف تتشكّل الماغما الأنديزيتية في مناطق غوص الصفائح؟',
    steps: [
      { id: 'u10-s1', text: 'غوص الصفيحة المحيطية الأكثر كثافة أسفل الصفيحة القارية الأقلّ كثافة' },
      { id: 'u10-s2', text: 'خضوع القشرة المحيطية الغائصة لتحوّل يطرد الماء (<bdi dir="ltr">H₂O</bdi>) عند عمق 100–150 km' },
      { id: 'u10-s3', text: 'إماهة بيريدوتيت برنس الصفيحة الطافية مما يخفض درجة انصهاره' },
      { id: 'u10-s4', text: 'انصهار جزئي للبرنس وتشكّل ماغما أنديزيتية تصعد مسبّبة بركانية انفجارية' },
    ],
    intrus: { id: 'u10-i', text: 'انصهار جافّ وكامل للقشرة القارية بفعل الحرارة السطحية' },
    explicationIntrus: 'الانصهار جزئي في البرنس المميه بسبب طرد <bdi dir="ltr">H₂O</bdi>.',
    bacIdea: 'الماء المطرود من الصفيحة الغائصة هو السبب المباشر لانصهار البرنس.',
  },
  {
    id: 'chain-u11-moteur',
    unitId: 'u11',
    unitLabel: 'و11',
    question: 'كيف تؤدي الطاقة الداخلية للأرض إلى حركة الصفائح؟',
    steps: [
      { id: 'u11-s1', text: 'تفكّك العناصر المشعّة (<bdi dir="ltr">U, Th, K</bdi>) في باطن الأرض وتحرير طاقة حرارية مستمرّة' },
      { id: 'u11-s2', text: 'نشوء تدرّج حراري وفارق كثافة بين مستويات البرنس الساخنة والباردة' },
      { id: 'u11-s3', text: 'تولّد تيارات حمل حراري بطيئة (صاعدة عند الظهرات ونازلة عند الخنادق)' },
      { id: 'u11-s4', text: 'انتقال الطاقة الحركية إلى الليتوسفير فتتباعد الصفائح في الظهرات وتتقارب في الغوص' },
    ],
    intrus: { id: 'u11-i', text: 'توقّف حركة الصفائح بسبب الاعتماد الحصري على الطاقة الشمسية' },
    explicationIntrus: 'محرّك الصفائح هو الطاقة الحرارية الداخلية وتيارات الحمل.',
    bacIdea: 'الطاقة الداخلية (تفكك إشعاعي) ← حمل حراري ← حركة صفائح.',
  },
];

export function getChaineById(id: string): ChaineMecanismeDefi | undefined {
  return CHAINES_MECANISMES.find((c) => c.id === id);
}

export function getChainesByUnit(unitId: string): ChaineMecanismeDefi[] {
  return CHAINES_MECANISMES.filter((c) => c.unitId === unitId);
}
