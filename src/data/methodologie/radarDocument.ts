// المنطق النقي وبيانات «رادار الوثيقة في 15 ثانية» (الفكرة A)
// مبني مباشرة على قواعد أ. أيوب (الشاهد + الشرط←النتيجة + 9 أنواع وثائق + كاشف «فقط»)
// وقواعد أ. محمد البشير (فخّ الأعمدة المنفصلة ≠ المنحنى المستمر).

import type { TypeDocumentScanner } from './moustakchifMethodo';

export interface ZoneCliquableDoc {
  id: string;
  label: string;
  valeur: string;
  estTemoin: boolean;
  /** إحداثيات مبسطة للرسم SVG أو العرض الجدولي */
  hauteurPct?: number;
  feedbackTap: string;
}

export interface OptionVocabulaireDoc {
  id: string;
  label: string;
  exemples: string;
  estCorrect: boolean;
  estPiegeBachir?: boolean;
  feedback: string;
}

export interface CasRadarDocument {
  id: string;
  uniteLabel: string;
  sourceBac: string;
  typeDoc: TypeDocumentScanner;
  typeDocLabel: string;
  titre: string;
  consigneCourte: string;
  axeYLabel: string;
  /** الخطوة 1: انقر الشاهد مباشرة فوق الوثيقة */
  zones: ZoneCliquableDoc[];
  /** الخطوة 2: اختيار القاموس الصحيح لنوع الوثيقة */
  optionsVocab: OptionVocabulaireDoc[];
  /** الخطوة 3: كاشف «فقط / كليًا» أم «جزئيًا / مشروط» (قاعدة أ. أيوب) */
  questionPortee: string;
  porteeAttendue: 'exclusif' | 'partiel';
  labelExclusif: string;
  labelPartiel: string;
  explicationPortee: string;
  /** الجملة الافتتاحية والاستنتاج الجاهزان للورقة بعد إتمام الـ 3 نقرات */
  ouverture20: string;
  conclusion20: string;
  /** الفكرة المكرّرة التي تُضاف تلقائيًا إلى «بنك أفكاري للباك» */
  ideeVault: {
    id: string;
    titre: string;
    regle: string;
    source: string;
  };
}

export const CLE_STOCKAGE_RADAR_DOC = 'boussole_radar_doc_v1';

export const CAS_RADAR_DOCUMENTS: CasRadarDocument[] = [
  {
    id: 'rad-barres-enzyme',
    uniteLabel: 'الوحدة 3 · النشاط الإنزيمي',
    sourceBac: 'بكالوريا 2021 · أعمدة منفصلة (مثبّط إنزيمي)',
    typeDoc: 'barres',
    typeDocLabel: 'أعمدة بيانية منفصلة',
    titre: 'النشاط الإنزيمي الأعظمي في 3 أوساط تجريبية منفصلة',
    consigneCourte: 'استغلّ الوثيقة لتحديد تأثير المادتين A و B على النشاط الإنزيمي.',
    axeYLabel: 'النشاط الإنزيمي (%)',
    zones: [
      {
        id: 'z-temoin',
        label: 'الوسط 1 (دون مثبّط)',
        valeur: '100%',
        estTemoin: true,
        hauteurPct: 95,
        feedbackTap: '✓ أحسنت! الوسط 1 (غياب المثبّط = 100%) هو الشاهد المرجعي للمقارنة.',
      },
      {
        id: 'z-a',
        label: 'الوسط 2 (+ المادة A)',
        valeur: '42%',
        estTemoin: false,
        hauteurPct: 42,
        feedbackTap: '✕ هذا وسط تجريبي (+ المادة A). ابحث عن الوسط الخالي من أيّ مادة مضافة (الشاهد).',
      },
      {
        id: 'z-b',
        label: 'الوسط 3 (+ المادة B)',
        valeur: '0%',
        estTemoin: false,
        hauteurPct: 6,
        feedbackTap: '✕ هذا وسط اختبار (+ المادة B). الشاهد يكون دائمًا الحالة العادية دون إضافة.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-courbe',
        label: 'يتناقص النشاط تدريجيًا ثم ينعدم',
        exemples: 'تزايد · تناقص · ثبات',
        estCorrect: false,
        estPiegeBachir: true,
        feedback:
          'فخّ أ. محمد البشير! هذه أعمدة منفصلة وليست منحنى زمنيًا؛ لا تقل «يتناقص تدريجيًا» بل قارن كلّ عمود بالشاهد.',
      },
      {
        id: 'v-barres',
        label: 'نشاط مرتفع (أعظمي) · منخفض (أقل من النصف) · منعدم مقارنة بالشاهد',
        exemples: 'مرتفع · منخفض · ضعف · مقارنة بالشاهد',
        estCorrect: true,
        feedback:
          '✓ قاموس دقيق للأعمدة المنفصلة: صف قيمة كلّ عمود مع المقارنة الصريحة بالشاهد.',
      },
      {
        id: 'v-explain',
        label: 'تثبّط المادة B الإنزيم لأنّها ترتبط بالموقع الفعّال',
        exemples: 'لأنّ · يرتبط بـ',
        estCorrect: false,
        feedback:
          '✕ هذا تفسير من المكتسبات قبل قراءة الأرقام! في التحليل نبدأ بالقيم والمقارنة بالشاهد.',
      },
    ],
    questionPortee: 'قارن بين المادة A (42%) والمادة B (0%) — هل تثبيط المادة A «كلي/فقط» أم «جزئي»؟',
    porteeAttendue: 'partiel',
    labelExclusif: 'تثبيط كليّ تام (100%) لكلا المادتين',
    labelPartiel: 'تثبيط جزئي للمادة A (بقي 42%) وتثبيط كليّ للمادة B (0%)',
    explicationPortee:
      'قاعدة أ. أيوب: بقاء 42% مع المادة A يعني تثبيطًا جزئيًا فقط، بينما 0% مع المادة B يعني تثبيطًا كليًا — التمييز بينهما يساوي 0.50ن.',
    ouverture20:
      'تمثّل الأعمدة البيانية نسبة النشاط الإنزيمي (%) في 3 أوساط تجريبية مختلفة، حيث نلاحظ في الوسط الشاهد (دون مثبّط) نشاطًا أعظميًا يقدّر بـ 100%، بينما يكون منخفضًا إلى 42% في وجود المادة A ومنعدمًا (0%) في وجود المادة B.',
    conclusion20:
      'ومنه نستنتج أنّ المادة A تثبّط النشاط الإنزيمي جزئيًا، بينما تثبّطه المادة B تثبيطًا كليًا.',
    ideeVault: {
      id: 'idea-rad-barres-enzyme',
      titre: 'الأعمدة المنفصلة: مقارنة بالشاهد + التمييز بين التثبيط الجزئي والكلي',
      regle:
        'في الأعمدة: ممنوع «يتزايد/يتناقص». قارن كلّ عمود بالشاهد، وميّز بدقة بين خفض جزئي (>0%) وانعدام كلي (0%).',
      source: 'رادار الوثيقة · أ. البشير وأ. أيوب',
    },
  },
  {
    id: 'rad-courbe-antibio',
    uniteLabel: 'الوحدة 1 · تركيب البروتين',
    sourceBac: 'بكالوريا 2019 · منحنى مستمر (الريفامبيسين)',
    typeDoc: 'courbe',
    typeDocLabel: 'منحنى بياني مستمر',
    titre: 'تغيّر نسبة دمج اليوريدين المشعّ بدلالة تركيز المضاد الحيوي',
    consigneCourte: 'حلّل المنحنى واستخلص تأثير المضاد الحيوي على مرحلة الاستنساخ.',
    axeYLabel: 'دمج اليوريدين (%)',
    zones: [
      {
        id: 'z-0',
        label: 'عند التركيز 0 µg/mL',
        valeur: '100%',
        estTemoin: true,
        hauteurPct: 95,
        feedbackTap: '✓ صحيح! التركيز 0 µg/mL هو الحالة الشاهدة المرجعية قبل إضافة المضاد الحيوي.',
      },
      {
        id: 'z-4',
        label: 'المجال 0 ← 4 µg/mL',
        valeur: '100% ← 35%',
        estTemoin: false,
        hauteurPct: 38,
        feedbackTap: '✕ هذا مجال التناقص السريع، لكن نقطة البداية المرجعية (الشاهد) هي التركيز 0.',
      },
      {
        id: 'z-8',
        label: 'عند التركيز 8 µg/mL',
        valeur: '0%',
        estTemoin: false,
        hauteurPct: 5,
        feedbackTap: '✕ هذه نقطة الانعدام التام عند التركيز المرتفع، وليست الحالة الشاهدة.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-courbe-ok',
        label: 'يتناقص تدريجيًا كلّما زاد التركيز حتى ينعدم عند 8 µg/mL',
        exemples: 'يتناقص · مجالات · كلّما زاد…',
        estCorrect: true,
        feedback:
          '✓ هذا هو القاموس الدقيق للمنحنى المستمر: مجالات + تغيّر تدريجي + علاقة «كلّما…».',
      },
      {
        id: 'v-geom',
        label: 'المنحنى ينزل إلى الأسفل حتى يصل إلى الصفر',
        exemples: 'يصعد · ينزل · يهبط',
        estCorrect: false,
        feedback:
          '✕ لا تصف «نزول المنحنى»! صف الظاهرة على محور التراتيب: «تتناقص نسبة دمج اليوريدين».',
      },
      {
        id: 'v-barres-wrong',
        label: 'قيم منفصلة لا علاقة بينها',
        exemples: 'قيم معزولة',
        estCorrect: false,
        feedback:
          '✕ المنحنى المستمر يعرض متغيّرًا متدرّجًا (التركيز)؛ يجب تقسيمه إلى مجالات وإبراز العلاقة.',
      },
    ],
    questionPortee:
      'بما أنّ دمج اليوريدين (الخاص بـ ARNm) بلغ 0% عند 8 µg/mL، هل التثبيط يستهدف الاستنساخ «نوعيًا وكليًا» أم «جزئيًا»؟',
    porteeAttendue: 'exclusif',
    labelExclusif: 'تثبيط كليّ ونوعي للاستنساخ عند التراكيز المرتفعة (≥ 8 µg/mL)',
    labelPartiel: 'تثبيط طفيف وجزئي لا يوقف الاستنساخ',
    explicationPortee:
      'بلوغ القيمة 0% عند 8 µg/mL يثبت توقّفًا كليًا لدمج اليوريدين (الاستنساخ) عند هذا التركيز.',
    ouverture20:
      'يمثّل المنحنى تغيّرات نسبة دمج اليوريدين المشعّ (%) بدلالة تركيز المضاد الحيوي (µg/mL)، حيث نلاحظ عند التركيز 0 (الشاهد) نسبة أعظمية (100%)، ثم تتناقص تدريجيًا كلّما زاد التركيز لتنعدم (0%) عند 8 µg/mL.',
    conclusion20:
      'ومنه نستنتج أنّ المضاد الحيوي يثبّط عملية الاستنساخ، ويكون التثبيط كليًا عند التراكيز المرتفعة.',
    ideeVault: {
      id: 'idea-rad-courbe-uridine',
      titre: 'اليوريدين المشعّ = مؤشّر الاستنساخ · والمنحنى يُقسَّم لمجالات',
      regle:
        'في المنحنى المستمر: انطلق من قيمة الشاهد (x=0)، قسّم إلى مجالات بالأرقام والوحدات، واستنتج العلاقة «كلّما زاد…».',
      source: 'رادار الوثيقة · أ. أيوب وأ. كتفي',
    },
  },
  {
    id: 'rad-tableau-immunite',
    uniteLabel: 'الوحدة 4 · المناعة',
    sourceBac: 'بكالوريا 2022 · جدول تجريبي (تعاون مناعي LT4 / LT8)',
    typeDoc: 'tableau',
    typeDocLabel: 'جدول نتائج تجريبية',
    titre: 'تكاثر اللمفاويات LT8 وتمايزها إلى LTc في 3 أوساط زرع',
    consigneCourte: 'حدّد شروط تمايز LT8 إلى خلايا سميّة LTc انطلاقًا من الجدول.',
    axeYLabel: 'استجابة LT8',
    zones: [
      {
        id: 'z-t1',
        label: 'الوسط 1: LT8 + مستضد فقط',
        valeur: 'تكاثر ضعيف جدًا (10%)',
        estTemoin: true,
        feedbackTap: '✓ ممتاز! الوسط 1 (LT8 + مستضد فقط دون مساعدة) هو الشاهد المرجعي لقياس أثر الإضافات.',
      },
      {
        id: 'z-t2',
        label: 'الوسط 2: LT8 + مستضد + IL2',
        valeur: 'تكاثر كبير وتمايز LTc (95%)',
        estTemoin: false,
        feedbackTap: '✕ هذا وسط اختبار يحتوي على الأنترلوكين IL2. ابحث عن الوسط المرجعي الأدنى (الشاهد).',
      },
      {
        id: 'z-t3',
        label: 'الوسط 3: LT8 + IL2 دون مستضد',
        valeur: 'انعدام التمايز (0%)',
        estTemoin: false,
        feedbackTap: '✕ هذا وسط يختبر غياب المستضد، بينما الشاهد هو LT8 + المستضد فقط.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-tab-ok',
        label: 'في وجود (الشرط) نلاحظ (النتيجة)، بينما في غياب… نلاحظ…',
        exemples: 'في وجود… بينما في غياب… مقارنة بالوسط الشاهد',
        estCorrect: true,
        feedback:
          '✓ الصياغة الذهبية للجدول التجريبي (أ. أيوب): كلّ سطر = «الشرط التجريبي ← النتيجة» مع مقارنة بالشاهد.',
      },
      {
        id: 'v-tab-list',
        label: 'نسخ أرقام الجدول سطرًا بسطر دون مقارنة',
        exemples: 'الوسط 1 فيه 10% والوسط 2 فيه 95%',
        estCorrect: false,
        feedback:
          '✕ سرد الأرقام دون ربط الشروط المتغيّرة بالمقارنة يضيّع نصف علامة الاستغلال.',
      },
    ],
    questionPortee: 'الوسط 2 (مستضد + IL2) يعطي 95% والوسط 3 (IL2 فقط) يعطي 0% — ما الشرط الحقيقي؟',
    porteeAttendue: 'partiel',
    labelExclusif: 'الأنترلوكين IL2 وحده فقط يكفي لتحفيز تمايز LT8',
    labelPartiel: 'لا يكفي IL2 وحده؛ بل يُشترط وجود المستضد (التحسيس) + IL2 معًا',
    explicationPortee:
      'كاشف «فقط» عند أ. أيوب: لو كان IL2 وحده كافيًا لنجح الوسط 3! النتيجة 0% في غياب المستضد تثبت أن الشرط مزدوج ومشروط.',
    ouverture20:
      'يمثّل الجدول نتائج زرع اللمفاويات LT8 في شروط تجريبية مختلفة، حيث نلاحظ في الوسط الشاهد (LT8 + مستضد فقط) تكاثرًا ضعيفًا (10%)، بينما يؤدي إضافة IL2 في وجود المستضد إلى تكاثر كبير وتمايز إلى LTc (95%)، في حين ينعدم التمايز (0%) عند غياب المستضد رغم وجود IL2.',
    conclusion20:
      'ومنه نستنتج أنّ تمايز LT8 إلى LTc يتطلّب شرطين متكاملين: التحسيس بالمستضد ثم التحفيز بالأنترلوكين IL2.',
    ideeVault: {
      id: 'idea-rad-tableau-il2',
      titre: 'الجدول التجريبي: الشرط ← النتيجة + فخّ الشرط المزدوج',
      regle:
        'لا تحكم بـ «يكفي وحده» قبل فحص السطر الذي يغيب فيه العامل الآخر؛ قارن سطرين يختلفان في عامل واحد فقط.',
      source: 'رادار الوثيقة · أ. أيوب SVT',
    },
  },
  {
    id: 'rad-gel-electrophorese',
    uniteLabel: 'الوحدة 2 · العلاقة بين بنية ووظيفة البروتين',
    sourceBac: 'بكالوريا تجريبي · هجرة كهربائية (HbA مقابل HbS)',
    typeDoc: 'gel',
    typeDocLabel: 'نتائج هجرة كهربائية (رحلان)',
    titre: 'مقارنة الهجرة الكهربائية لهيموغلوبين شخص سليم وآخر مصاب عند pH = 8.6',
    consigneCourte: 'قارن نتائج الهجرة الكهربائية واستنتج سبب الاختلاف الشحني.',
    axeYLabel: 'مسافة الهجرة نحو القطب (+)',
    zones: [
      {
        id: 'z-hba',
        label: 'مسار الشخص السليم (HbA)',
        valeur: 'شريط واحد بعيد نحو (+)',
        estTemoin: true,
        hauteurPct: 86,
        feedbackTap: '✓ ممتاز! مسار الشخص السليم (HbA) هو الشاهد المرجعي لقياس تغيّر مسافة الهجرة.',
      },
      {
        id: 'z-hbs',
        label: 'مسار الشخص المصاب (HbS)',
        valeur: 'شريط واحد أقرب إلى (–)',
        estTemoin: false,
        hauteurPct: 48,
        feedbackTap: '✕ هذا مسار الشخص المصاب؛ نبدأ دائمًا بالشخص السليم كمرجع (شاهد).',
      },
      {
        id: 'z-het',
        label: 'مسار الحامل للمرض (HbA/HbS)',
        valeur: 'شريطان (في الموضعين معًا)',
        estTemoin: false,
        hauteurPct: 68,
        feedbackTap: '✕ هذا مسار هجين يُظهر الشريطين معًا، وليس الشاهد السليم النقي.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-gel-ok',
        label: 'هجرة أبطأ / مسافة هجرة أقلّ نحو القطب (+) مقارنة بالشاهد السليم',
        exemples: 'شريط واحد · مسافة هجرة أكبر/أقل · نحو القطب (+)',
        estCorrect: true,
        feedback:
          '✓ لغة دقيقة للهجرة الكهربائية: تذكر عدد الأشرطة، اتجاه القطب، ومسافة الهجرة مقارنة بالشاهد.',
      },
      {
        id: 'v-gel-wrong',
        label: 'يرتفع الشريط ويتزايد مع الزمن',
        exemples: 'يتزايد · يرتفع',
        estCorrect: false,
        estPiegeBachir: true,
        feedback:
          '✕ الهجرة الكهربائية صورة نهائية لمواضع الأشرطة وليست منحنى زمنيًا؛ قارن المسافة وعدد الأشرطة.',
      },
    ],
    questionPortee: 'وجود شريط HbS في موضع مختلف (أقلّ سالبية) يثبت اختلافًا في الشحنة الإجمالية للبروتين:',
    porteeAttendue: 'exclusif',
    labelExclusif: 'نعم، اختلاف مسافة الهجرة عند نفس pH يثبت تغيّر الشحنة الكهربائية الإجمالية للبروتين الطافر',
    labelPartiel: 'لا يثبت أيّ تغيّر في البروتين أو أحماضه الأمينية',
    explicationPortee:
      'عند ثبات pH الوسط، مسافة الهجرة ترتبط مباشرة بالشحنة الصافية للبروتين ← اختلاف الموضع يثبت تغيّرًا في الأحماض الأمينية المشحونة.',
    ouverture20:
      'تمثّل الوثيقة نتائج الهجرة الكهربائية للهيموغلوبين عند pH = 8.6، حيث نلاحظ عند الشخص السليم (الشاهد) شريطًا واحدًا هاجر مسافة كبيرة نحو القطب (+)، بينما يُظهر الشخص المصاب شريطًا واحدًا هاجر مسافة أقلّ نحو (+).',
    conclusion20:
      'ومنه نستنتج أنّ الهيموغلوبين الطافر HbS يختلف عن الطبيعي HbA في شحنته الكهربائية الإجمالية (نتيجة استبدال حمض أميني مشحون).',
    ideeVault: {
      id: 'idea-rad-gel-charge',
      titre: 'الهجرة الكهربائية: عدد الأشرطة + المسافة نحو القطب + دلالة الشحنة',
      regle:
        'في الرحلان الكهربائي: قارن دائمًا بالسليم (الشاهد) بذكر «شريط واحد/شريطان» و«مسافة هجرة أكبر/أقلّ نحو (+) أو (–)».',
      source: 'رادار الوثيقة · أ. أيوب وأ. البشير',
    },
  },
  {
    id: 'rad-structure-site',
    uniteLabel: 'الوحدة 3 · الموقع الفعّال',
    sourceBac: 'بكالوريا 2023 · نموذج جزيئي ثلاثي الأبعاد',
    typeDoc: 'structure',
    typeDocLabel: 'نموذج بنية فراغية (3D)',
    titre: 'مقارنة الموقع الفعّال للإنزيم في وجود الركيزة الطبيعية مقابل الدواء D',
    consigneCourte: 'فسّر آلية تأثير الدواء D انطلاقًا من مقارنة النموذجين الجزيئيين.',
    axeYLabel: 'البنية الفراغية',
    zones: [
      {
        id: 'z-nat',
        label: 'النموذج أ: الإنزيم + الركيزة الطبيعية (S)',
        valeur: '4 روابط هيدروجينية داخل الجيب',
        estTemoin: true,
        feedbackTap: '✓ دقيق! النموذج أ (الإنزيم + الركيزة الطبيعية) هو المرجع الشاهد لبنية الموقع الفعّال الوظيفي.',
      },
      {
        id: 'z-drug',
        label: 'النموذج ب: الإنزيم + الدواء D',
        valeur: 'ارتباط الدواء في نفس الجيب ومنع دخول S',
        estTemoin: false,
        feedbackTap: '✕ هذا نموذج المعاملة بالدواء؛ يجب تثبيت النموذج الطبيعي (أ) أولًا كمرجع.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-3d-ok',
        label: 'تشابه بنيوي وتكامل مع نفس الأحماض الأمينية للموقع الفعّال مما يمنع تشكّل المعقّد ES',
        exemples: 'تكامل بنيوي · روابط انتقالية · نفس الموقع الفعّال',
        estCorrect: true,
        feedback:
          '✓ مصطلحات وزارية 100%: التكامل البنيوي + الأحماض الأمينية للموقع الفعّال + منع تشكّل المعقّد ES.',
      },
      {
        id: 'v-3d-slang',
        label: 'الدواء يغلق الإنزيم ويموّته',
        exemples: 'يموت · يفسد · يعطّل',
        estCorrect: false,
        feedback:
          '✕ عبارات عامّية مرفوضة! استعمل: «يثبّط تنافسيًا بارتباطه في الموقع الفعّال ومنع تشكّل المعقّد ES».',
      },
    ],
    questionPortee: 'بما أنّ الدواء D يرتبط في نفس الموقع الفعّال دون تخريب بقية السلسلة، فما نوع التثبيط؟',
    porteeAttendue: 'exclusif',
    labelExclusif: 'تثبيط تنافسي نوعي على مستوى الموقع الفعّال فقط (دون تخريب بنية الإنزيم)',
    labelPartiel: 'تخريب كامل لبنية الإنزيم وتمسّخ السلسلة الببتيدية',
    explicationPortee:
      'المحافظة على الشكل العام للإنزيم مع احتلال جيب الموقع الفعّال تثبت تثبيطًا تنافسيًا نوعيًا (وليس تخريبًا للبنية).',
    ouverture20:
      'بمقارنة النموذجين الجزيئيين، نلاحظ في الحالة الطبيعية (الشاهد) تكاملًا بنيويًا بين الركيزة S وأحماض الموقع الفعّال مع نشأة 4 روابط انتقالية، بينما يرتبط الدواء D في نفس جيب الموقع الفعّال مانعًا توضّع الركيزة S.',
    conclusion20:
      'ومنه نستنتج أنّ الدواء D مثبّط تنافسي للإنزيم يمنع تشكّل المعقّد (إنزيم–ركيزة) دون تخريب بنية الإنزيم.',
    ideeVault: {
      id: 'idea-rad-3d-competitif',
      titre: 'النموذج الجزيئي 3D: الموقع الفعّال السليم (شاهد) ← نوع التثبيط',
      regle:
        'في وثائق 3D: صف أولًا توضّع الركيزة في الحالة الطبيعية (الشاهد)، ثم حدّد إن كان الدواء يحتلّ الموقع الفعّال (تنافسي) أم يغيّر شكله من موقع آخر.',
      source: 'رادار الوثيقة · أ. كتفي وأ. أيوب',
    },
  },
  {
    id: 'rad-sequence-mutation',
    uniteLabel: 'الوحدة 1 و 2 · الطفرات الوراثية',
    sourceBac: 'بكالوريا 2020 · مقارنة تتابعات نيوكليوتيدية',
    typeDoc: 'sequence',
    typeDocLabel: 'مقارنة تتابع نيوكليوتيدي (ADN)',
    titre: 'مقارنة جزء من السلسلة المستنسخة للمورّثة العادية والطافرة',
    consigneCourte: 'حدّد نوع الطفرة ونتيجتها على السلسلة الببتيدية الناتجة.',
    axeYLabel: 'تتابع الرامزات',
    zones: [
      {
        id: 'z-norm-seq',
        label: 'الأليل العادي (الشاهد): 3′ TAC-GGA-TTC-ACG 5′',
        valeur: 'رامزة 3: TTC → AAG (Lys)',
        estTemoin: true,
        feedbackTap: '✓ ممتاز! الأليل العادي هو الشاهد المرجعي الذي نكتشف انطلاقًا منه موضع الطفرة ونوعها.',
      },
      {
        id: 'z-mut-seq',
        label: 'الأليل الطافر: 3′ TAC-GGA-ATC-ACG 5′',
        valeur: 'رامزة 3: ATC → UAG (توقّف)',
        estTemoin: false,
        feedbackTap: '✕ هذا هو الأليل الطافر؛ عليك تثبيت الأليل العادي (الشاهد) أولًا كمرجع للمقارنة.',
      },
    ],
    optionsVocab: [
      {
        id: 'v-seq-ok',
        label: 'طفرة استبدال (T بـ A في الثلاثية 3) أدّت لظهور رامزة توقّف UAG ← سلسلة قصيرة غير وظيفية',
        exemples: 'استبدال · موضع النيوكليوتيدة · رامزة توقّف · سلسلة قصيرة',
        estCorrect: true,
        feedback:
          '✓ استغلال كامل 20/20: يذكر نوع الطفرة، موضعها الدقيق، تغيير الرامزة، وأثرها على طول ووظيفة البروتين.',
      },
      {
        id: 'v-seq-vague',
        label: 'تغيّرت المورّثة فتوقّف البروتين',
        exemples: 'تغيّرت · توقّف',
        estCorrect: false,
        feedback:
          '✕ إجابة عامة تفقدك 0.75ن! يجب تحديد نوع الطفرة (استبدال/حذف/إضافة) ورقم الثلاثية ورامزة التوقّف.',
      },
    ],
    questionPortee: 'توقّف الترجمة عند الرامزة 3 (UAG) يُنتج بروتينًا:',
    porteeAttendue: 'exclusif',
    labelExclusif: 'سلسلة ببتيدية قصيرة فاقدة للبنية الفراغية الوظيفية (توقّف مبكّر للترجمة)',
    labelPartiel: 'سلسلة طبيعية الطول بنشاط عادي',
    explicationPortee:
      'ظهور رامزة توقّف مبكّرة (UAG) يُنهي الترجمة مبكّرًا ← بروتين قصير ناقص الأحماض الأمينية الضرورية للبنية الوظيفية.',
    ouverture20:
      'بمقارنة السلسلتين المستنسختين، نلاحظ تماثلهما ما عدا على مستوى الثلاثية رقم 3 حيث تمّ استبدال القاعدة T في الأليل العادي (الشاهد) بالقاعدة A في الأليل الطافر، مما أدّى إلى ظهور رامزة توقّف UAG في ARNm.',
    conclusion20:
      'ومنه نستنتج أنّ الطفرة من نوع استبدال أدّت إلى توقّف مبكّر للترجمة وتركيب بروتين قصير غير وظيفي.',
    ideeVault: {
      id: 'idea-rad-seq-stop',
      titre: 'تتابع ADN: حدّد الشاهد + نوع الطفرة + رقم الثلاثية + رامزة التوقّف',
      regle:
        'في مقارنة التتابعات: لا تكتب «تغيّر فقط»، بل اذكر: (1) التشابه، (2) نوع الطفرة وموضعها، (3) تغيّر الرامزة، (4) أثرها على البنية والوظيفة.',
      source: 'رادار الوثيقة · أ. كتفي وأ. أيوب',
    },
  },
];

export interface EtatRadarCas {
  temoinOk: boolean;
  vocabOk: boolean;
  porteeOk: boolean;
}

export function estCasRadarComplet(etat: EtatRadarCas): boolean {
  return etat.temoinOk && etat.vocabOk && etat.porteeOk;
}

export function verifierTapTemoin(cas: CasRadarDocument, zoneId: string): { ok: boolean; feedback: string } {
  const zone = cas.zones.find((z) => z.id === zoneId);
  if (!zone) return { ok: false, feedback: 'اختر منطقة من الوثيقة.' };
  return { ok: zone.estTemoin, feedback: zone.feedbackTap };
}

export function verifierChoixVocab(
  cas: CasRadarDocument,
  optionId: string,
): { ok: boolean; estPiegeBachir: boolean; feedback: string } {
  const opt = cas.optionsVocab.find((o) => o.id === optionId);
  if (!opt) return { ok: false, estPiegeBachir: false, feedback: 'اختر الصياغة المناسبة.' };
  return {
    ok: opt.estCorrect,
    estPiegeBachir: Boolean(opt.estPiegeBachir),
    feedback: opt.feedback,
  };
}

export function verifierChoixPortee(
  cas: CasRadarDocument,
  choix: 'exclusif' | 'partiel',
): { ok: boolean; feedback: string } {
  const ok = choix === cas.porteeAttendue;
  return {
    ok,
    feedback: ok
      ? `✓ دقيق جدًا! ${cas.explicationPortee}`
      : `✕ راجع الأرقام بدقة: ${cas.explicationPortee}`,
  };
}

export function chargerRadarReussis(): string[] {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE_RADAR_DOC);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function sauvegarderRadarReussis(ids: string[]): void {
  try {
    localStorage.setItem(CLE_STOCKAGE_RADAR_DOC, JSON.stringify(ids));
  } catch {
    // تجاهل أخطاء التخزين
  }
}
