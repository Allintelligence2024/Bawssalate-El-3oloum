// src/data/methodologie/synthese/u11.ts
// تحدّيات الوحدة U11 «البنيات الجيولوجية الناتجة عن النشاط التكتوني» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (7/7).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U11_DEFIS: readonly DefiSynthese[] = [
  // ── U11 · البنيات الجيولوجية الناتجة عن النشاط التكتوني (compartments) ──────
  {
    id: 'syn-u11-collision-montagnes',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'الغوص والانغلاق ⇄ التصادم وبناء الجبال',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح تشكّل البنيات الجيولوجية للسلاسل الجبلية بالتصادم.',
      lienEntreCompartiments: 'تلاقي الصفيحتين القاريتين',
      branches: [
        {
          id: 'u11-fermeture',
          titreAr: 'مرحلة الغوص والانغلاق',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'انغلاق محيط قديم بالغوص' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-sc1', flecheAvant: 'غوص بارد سريع' },
            { kind: 'fixed', texteAr: 'معقّد أفيوليت على القمم' },
            { kind: 'fixed', texteAr: 'شاهد على قشرة محيطية' },
          ],
        },
        {
          id: 'u11-collision',
          titreAr: 'مرحلة التصادم القاري',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-sc2', flecheAvant: 'تقلّص القشرة' },
            { kind: 'fixed', texteAr: 'ارتفاع التضاريس الجبلية' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-sc3', flecheAvant: 'انصهار جزئي' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-sc4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-sc1', texteAr: 'تحوّل HP-BT (غلوكوفان)', estPiege: false },
        { id: 'u11-sc2', texteAr: 'طيات وفوالق عكسية', estPiege: false },
        { id: 'u11-sc3', texteAr: 'تشكّل المغماتيت بالعمق', estPiege: false },
        { id: 'u11-sc4', texteAr: 'جذر قشري عميق (Moho)', estPiege: false },
        {
          id: 'u11-st1',
          texteAr: 'طيات ناتجة عن تمدّد القشرة',
          estPiege: true,
          feedbackPiegeAr: 'الطيات والفوالق العكسية تنتج عن قوى الانضغاط والتقلّص لا التمدّد.',
        },
        {
          id: 'u11-st2',
          texteAr: 'صعود Moho نحو السطح',
          estPiege: true,
          feedbackPiegeAr: 'تحت السلاسل الجبلية يتعمّق Moho ليشكّل جذرًا قشريًا سميكًا.',
        },
        {
          id: 'u11-st3',
          texteAr: 'انصهار كامل لصخر المغماتيت',
          estPiege: true,
          feedbackPiegeAr: 'المغماتيت ناتج عن انصهار جزئي للصخور المتحولة لا انصهار كامل.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تربط فيه بين البنيات الجيولوجية للسلاسل الجبلية والنشاط التكتوني.',
      introDebut: 'تحفظ السلاسل الجبلية الحديثة شواهد صخرية وبنيوية تكشف عن مراحل انغلاق محيط قديم وتصادم قارّي عنيف.',
      problemes: [
        'كيف تُثبت البنيات الصخرية والزلزالية نشوء السلاسل الجبلية عن انغلاق وتصادم؟',
        'كيف تتشكّل الفوالق العادية في مناطق الخسف والتمدّد القارّي بالصفائح؟',
        'ما التركيب الصخري لمعقّد الأفيوليت الظاهر فوق قمم السلاسل الحديثة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي يربط الشواهد الصخرية والزلزالية بنشوء السلاسل الجبلية.',
        'سؤال عن بنيات التمدّد (فوالق عادية) وليس بنيات التصادم.',
        'سؤال جزئي يصف الأفيوليت فقط ويهمل الطيات وتعمّق Moho.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'مرحلة الغوص والانغلاق',
          templateAr: 'يدلّ صعود معقّدات {{t1}} المرفقة بمعادن التحوّل العالي الضغط والمنخفض الحرارة مثل {{t2}} على وجود قشرة محيطية قديمة انغلقت بالغوص.',
        },
        {
          etiquetteBrancheAr: 'مرحلة التصادم القاري',
          templateAr: 'ومع تصادم الصفيحتين القاريتين وتقلّص القشرة تظهر {{t3}} والفوالق العكسية، وتتكوّن صخور المغماتيت بالانصهار الجزئي ويتعمّق انقطاع {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وهكذا تشكّل البنيات السطحية والجذر القشري سجلًّا كاملًا لديناميكية التصادم التكتوني.',
      expectedBlanks: {
        t1: 'u11-tc1',
        t2: 'u11-tc2',
        t3: 'u11-tc3',
        t4: 'u11-tc4',
      },
      banqueMots: [
        { id: 'u11-tc1', texteAr: 'الأفيوليت', estPiege: false },
        { id: 'u11-tc2', texteAr: 'الغلوكوفان', estPiege: false },
        { id: 'u11-tc3', texteAr: 'الطيات', estPiege: false },
        { id: 'u11-tc4', texteAr: 'Moho', estPiege: false },
        {
          id: 'u11-tt1',
          texteAr: 'الفوالق العادية',
          estPiege: true,
          feedbackPiegeAr: 'الفوالق العادية تميّز مناطق التمدّد، أمّا التصادم فيولّد طيات وفوالق عكسية.',
        },
        {
          id: 'u11-tt2',
          texteAr: 'غوتنبرغ',
          estPiege: true,
          feedbackPiegeAr: 'الانقطاع الذي يتعمّق لتشكيل الجذر القشري هو Moho وليس غوتنبرغ.',
        },
        {
          id: 'u11-tt3',
          texteAr: 'انقطاع ليمان',
          estPiege: true,
          feedbackPiegeAr: 'انقطاع ليمان يقع على عمق 5100 km بين النواتين، أمّا الجذر القشري فيحدّده Moho.',
        },
      ],
    },
    regleOr: 'الأفيوليت والغلوكوفان دليل محيطي؛ الطيات والفوالق العكسية وتعمّق Moho دليل التصادم.',
  },

  // 1) syn-u11-complexe-ophiolitique (compartments · 8 boîtes)
  {
    id: 'syn-u11-complexe-ophiolitique',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'معقّد الأفيوليت كشاهد صخري على محيط قديم',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن البنية الصخرية لمعقّد الأفيوليت ودلالتها على محيط قديم منغلق.',
      lienEntreCompartiments: 'نفس التتابع الصخري لقاع المحيط',
      branches: [
        {
          id: 'u11-oph-seq',
          titreAr: 'التتابع الصخري للأفيوليت (من الأسفل للأعلى)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'بيريدوتيت في القاعدة (برنس)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-oph-s1' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-oph-s2', flecheAvant: 'تبرّد تحت الماء' },
            { kind: 'fixed', texteAr: 'رسوبيات بحرية عميقة (راديولاريت)' },
          ],
        },
        {
          id: 'u11-oph-geo',
          titreAr: 'التموضع الجبلي والدلالة التكتونية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تقارب وانغلاق المحيط القديم' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-oph-s3', flecheAvant: 'قوى انضغاط' },
            { kind: 'fixed', texteAr: 'ظهور الأفيوليت بقمم السلاسل (الألب)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-oph-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-oph-s1', texteAr: 'غابرو ذو بنية حبيبية خشنة', estPiege: false },
        { id: 'u11-oph-s2', texteAr: 'بازلت وسادي (Pillow-lavas)', estPiege: false },
        { id: 'u11-oph-s3', texteAr: 'طفو قطعة ليتوسفير محيطي', estPiege: false },
        { id: 'u11-oph-s4', texteAr: 'شاهد قاطع على محيط قديم', estPiege: false },
        { id: 'u11-oph-t1', texteAr: 'تشكّل الأفيوليت من قشرة قارية', estPiege: true, feedbackPiegeAr: 'تتابع البيريدوتيت والغابرو والبازلت الوسادي يطابق الليتوسفير المحيطي لا القاري.' },
        { id: 'u11-oph-t2', texteAr: 'توضّع الغرانيت فوق البازلت الوسادي', estPiege: true, feedbackPiegeAr: 'فوق البازلت الوسادي تتوضّع الرسوبيات البحرية العميقة (الراديولاريت) لا الغرانيت.' },
        { id: 'u11-oph-t3', texteAr: 'نشأة الأفيوليت بفعل فوالق عادية', estPiege: true, feedbackPiegeAr: 'صعود معقّدات الأفيوليت فوق القارة ناتج عن قوى الانضغاط والطفو أثناء انغلاق المحيط.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يُثبت وجود معقّدات الأفيوليت في قمم الجبال اختفاء محيط قديم.',
      introDebut: 'يلاحظ الجيولوجيون على ارتفاعات تفوق 3000 متر في سلاسل التصادم كالألب والهيمالايا كتلًا صخرية داكنة تُسمّى معقّدات الأفيوليت.',
      problemes: [
        'كيف يفسّر تعمّق انقطاع Moho إلى 70 km توازن السلاسل الجبلية العالية؟',
        'كيف يثبت التتابع الصخري لمعقّد الأفيوليت فوق الجبال وجود محيط قديم انغلق؟',
        'كيف يؤدّي الانصهار الجزئي في عمق السلاسل الجبلية إلى تشكّل صخور المغماتيت؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الجذر القشري وتعمّق Moho وليس البنية الصخرية للأفيوليت.',
        'مشكل علمي دقيق يربط التتابع الصخري للأفيوليت وتموضعه بدلالته المحيطية.',
        'السؤال يخصّ الأناتكسيا والمغماتيت خارج موضوع معقّد الأفيوليت.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التتابع الصخري للأفيوليت',
          templateAr: 'يضمّ معقّد الأفيوليت من الأسفل إلى الأعلى البيريدوتيت ثمّ {{t1}} يعلوه {{t2}} المغطّى برسوبيات بحرية عميقة كالراديولاريت، وهو تتابع يطابق تمامًا الليتوسفير المحيطي.',
        },
        {
          etiquetteBrancheAr: 'التموضع الجبلي والدلالة التكتونية',
          templateAr: 'أثناء تقارب الصفيحتين القارّيتين وانغلاق المحيط القديم، تخضع قطعة من القاع المحيطي لظاهرة {{t3}} فوق القشرة القارية لتبقى محفوظةً في القمم كـ {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الأفيوليت خيط صخري حاسم يرسم حدود الخياطة المحيطية داخل سلاسل التصادم.',
      expectedBlanks: { t1: 'u11-oph-w1', t2: 'u11-oph-w2', t3: 'u11-oph-w3', t4: 'u11-oph-w4' },
      banqueMots: [
        { id: 'u11-oph-w1', texteAr: 'الغابرو', estPiege: false },
        { id: 'u11-oph-w2', texteAr: 'البازلت الوسادي', estPiege: false },
        { id: 'u11-oph-w3', texteAr: 'الطفو (الأوبدكشن)', estPiege: false },
        { id: 'u11-oph-w4', texteAr: 'شاهد على محيط قديم', estPiege: false },
        { id: 'u11-oph-wt1', texteAr: 'المغماتيت', estPiege: true, feedbackPiegeAr: 'الصخر الواقع بين البيريدوتيت والبازلت الوسادي في الأفيوليت هو الغابرو.' },
        { id: 'u11-oph-wt2', texteAr: 'الغرانيت القاري', estPiege: true, feedbackPiegeAr: 'التبرّد السريع للّافا تحت ماء المحيط يُنتج البازلت الوسادي لا الغرانيت.' },
        { id: 'u11-oph-wt3', texteAr: 'التمدّد القاري', estPiege: true, feedbackPiegeAr: 'صعود شظية ليتوسفير محيطي فوق القارة يُدعى الطفو (الأوبدكشن).' },
      ],
    },
    regleOr: 'الأفيوليت (من الأسفل للأعلى): بيريدوتيت → غابرو → بازلت وسادي → راديولاريت = ليتوسفير محيطي طافٍ فوق الجبال.',
  },

  // 2) syn-u11-metamorphisme-hpbt (compartments · 8 boîtes)
  {
    id: 'syn-u11-metamorphisme-hpbt',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'التحوّل العالي الضغط والمنخفض الحرارة (غابرو ← غلوكوفان ← إكلوجيت)',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن التغيّرات المعدنية للغابرو أثناء الغوص (تحوّل HP-BT) وصعوده بالتصادم.',
      lienEntreCompartiments: 'ازدياد الضغط P مع حرارة منخفضة T',
      branches: [
        {
          id: 'u11-hp-sub',
          titreAr: 'الغوص السريع : سحنة الشست الأزرق',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'غابرو محيطي مميه يغوص بسرعة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-hp-s1', flecheAvant: 'تحوّل بالحالة الصلبة' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-hp-s2' },
            { kind: 'fixed', texteAr: 'تشكّل صخر الشست الأزرق' },
          ],
        },
        {
          id: 'u11-hp-ecl',
          titreAr: 'العمق الكبير : الإكلوجيت ثمّ الاستخراج',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تعمّق أكبر (P مرتفع جدًا، T منخفض)' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-hp-s3', flecheAvant: 'فقدان الماء' },
            { kind: 'fixed', texteAr: 'تشكّل صخر الإكلوجيت الكثيف' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-hp-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-hp-s1', texteAr: 'تغيّر المعادن دون انصهار الصخر', estPiege: false },
        { id: 'u11-hp-s2', texteAr: 'ظهور معادن الغلوكوفان واللوسونيت', estPiege: false },
        { id: 'u11-hp-s3', texteAr: 'ظهور البجادي (غرونا) والجاديت', estPiege: false },
        { id: 'u11-hp-s4', texteAr: 'دليل غوص سبق التصادم القاري', estPiege: false },
        { id: 'u11-hp-t1', texteAr: 'انصهار كلّي للغابرو أثناء التحوّل', estPiege: true, feedbackPiegeAr: 'التحوّل الصخري (الميتامورفيزم) تغيّر معدني وبنيوي يتمّ في الحالة الصلبة دون انصهار.' },
        { id: 'u11-hp-t2', texteAr: 'تحوّل حرارة عالية وضغط منخفض', estPiege: true, feedbackPiegeAr: 'الغلوكوفان والإكلوجيت معادن مؤشّرة لتحوّل ضغط عالٍ وحرارة منخفضة (HP-BT).' },
        { id: 'u11-hp-t3', texteAr: 'تشكّل الغلوكوفان في محور الظهرة', estPiege: true, feedbackPiegeAr: 'الضغوط العالية جدًا اللازمة للغلوكوفان والإكلوجيت لا تتحقّق إلّا أثناء الغوص.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف تثبت معادن الغلوكوفان والإكلوجيت حدوث غوص محيطي قبل التصادم.',
      introDebut: 'تكشف الدراسة المجهرية لبعض صخور الأفيوليت في سلاسل التصادم عن معادن نادرة لا تتشكّل إلّا تحت ضغط مرتفع جدًا وحرارة منخفضة نسبيًا.',
      problemes: [
        'كيف تؤدّي الفوالق العكسية والطيات إلى تقلّص وتسمّك القشرة القارية؟',
        'كيف يفسّر موشور التراكم والسدائم الزاحفة هندسة السلاسل الجبلية الحديثة؟',
        'كيف تثبت التحوّلات المعدنية من الغابرو إلى الشست الأزرق والإكلوجيت حدوث غوص سابق؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التشوهات التكتونية السطحية لا التحوّل المعدني HP-BT.',
        'السؤال يخصّ موشور التراكم والسدائم الزاحفة خارج سحنتي الشست الأزرق والإكلوجيت.',
        'مشكل علمي دقيق يربط تسلسل المعادن المؤشّرة للضغط العالي بحدوث غوص قبل التصادم.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الغوص السريع : الشست الأزرق',
          templateAr: 'عند غوص اللوح المحيطي البارد يخضع الغابرو لعملية {{t1}} في الحالة الصلبة تحت ضغط متزايد وحرارة منخفضة، فتظهر معادن مؤشّرة مثل {{t2}} مكوّنةً الشست الأزرق.',
        },
        {
          etiquetteBrancheAr: 'العمق الكبير : الإكلوجيت والاستخراج',
          templateAr: 'ومع تعمّق الغوص يفقد الصخر ماءه وتتشكل معادن {{t3}} المميّزة لصخر الإكلوجيت؛ ثمّ يعيد التصادم القاري بعض هذه الصخور للسطح كدليل قاطع على {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ المعادن المؤشّرة لتحوّل HP-BT تسجّل تاريخ انغراز اللوح المحيطي قبل تصادم القارتين.',
      expectedBlanks: { t1: 'u11-hp-w1', t2: 'u11-hp-w2', t3: 'u11-hp-w3', t4: 'u11-hp-w4' },
      banqueMots: [
        { id: 'u11-hp-w1', texteAr: 'التحوّل HP-BT', estPiege: false },
        { id: 'u11-hp-w2', texteAr: 'الغلوكوفان', estPiege: false },
        { id: 'u11-hp-w3', texteAr: 'البجادي والجاديت', estPiege: false },
        { id: 'u11-hp-w4', texteAr: 'غوص محيطي سابق', estPiege: false },
        { id: 'u11-hp-wt1', texteAr: 'الانصهار الأناتيكتي', estPiege: true, feedbackPiegeAr: 'تشكّل الشست الأزرق والإكلوجيت تحوّل في الحالة الصلبة (HP-BT) وليس انصهارًا.' },
        { id: 'u11-hp-wt2', texteAr: 'الكوارتز والميكا', estPiege: true, feedbackPiegeAr: 'المعدن المؤشّر لسحنة الشست الأزرق في تحوّل HP-BT هو الغلوكوفان.' },
        { id: 'u11-hp-wt3', texteAr: 'تمدّد قاري قديم', estPiege: true, feedbackPiegeAr: 'الضغط العالي والحرارة المنخفضة شاهدان على غوص محيطي سبق التصادم لا تمدّد.' },
      ],
    },
    regleOr: 'غابرو ← (تحوّل HP-BT بالحالة الصلبة) ← شست أزرق (غلوكوفان) ← إكلوجيت (بجادي+جاديت) = شاهد غوص.',
  },

  // 3) syn-u11-plis-failles-inverses (parallel · 9 boîtes)
  {
    id: 'syn-u11-plis-failles-inverses',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'التشوهات التكتونية: قوى التمدّد مقابل قوى الانضغاط',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن التشوهات التكتونية الناتجة عن التمدّد وتلك الناتجة عن الانضغاط.',
      noeudCommun: 'استجابة طبقات القشرة للقوى التكتونية',
      branches: [
        {
          id: 'u11-def-ext',
          titreAr: 'قوى التمدّد (الخسف والظهرات)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تباعد الكتل الصخرية وتمدّدها' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-def-s1' },
            { kind: 'fixed', texteAr: 'تباعد الطبقتين وهبوط الصندوق' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-def-s2' },
          ],
        },
        {
          id: 'u11-def-cmp',
          titreAr: 'قوى الانضغاط (سلاسل التصادم)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تقارب الصفيحتين القارّيتين' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-def-s3' },
            { kind: 'fixed', texteAr: 'تراكب الطبقات وارتفاعها للأعلى' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-def-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-def-s1', texteAr: 'فوالق عادية بكتل مائلة', estPiege: false },
        { id: 'u11-def-s2', texteAr: 'اتّساع أفقي وترقّق القشرة', estPiege: false },
        { id: 'u11-def-s3', texteAr: 'طيات مرنة وفوالق عكسية', estPiege: false },
        { id: 'u11-def-s4', texteAr: 'تقلّص أفقي وتسمّك القشرة', estPiege: false },
        { id: 'u11-def-t1', texteAr: 'فوالق عادية في سلاسل التصادم', estPiege: true, feedbackPiegeAr: 'سلاسل التصادم الناتجة عن الانضغاط تتميّز بالطيات والفوالق العكسية لا العادية.' },
        { id: 'u11-def-t2', texteAr: 'ترقّق القشرة تحت الجبال العالية', estPiege: true, feedbackPiegeAr: 'قوى الانضغاط تُحدث تقلّصًا أفقيًا وتسمّكًا عموديًا للقشرة تحت الجبال.' },
        { id: 'u11-def-t3', texteAr: 'طيات ناتجة عن تباعد الصفائح', estPiege: true, feedbackPiegeAr: 'الطيات تشوّهات مرنة ناتجة عن قوى الانضغاط التكتونية وليست عن التباعد.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين البنيات التكتونية الناتجة عن التمدّد وتلك المميّزة لسلاسل التصادم.',
      introDebut: 'تترك الحركات التكتونية بصمات هندسية واضحة في الطبقات الصخرية تسمح بإعادة بناء نوع القوى التي شكّلت السلاسل الجبلية.',
      problemes: [
        'كيف تعكس الفوالق العادية مقابل الطيات والفوالق العكسية طبيعة القوى التكتونية؟',
        'كيف تتشكّل صخور المغماتيت والغرانيت الأناتيكتي في عمق سلاسل التصادم؟',
        'لماذا يتكوّن معقّد الأفيوليت من نفس صخور القاع المحيطي فوق الجبال؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يقارن البنيات التكتونية للتمدّد والانضغاط وانعكاسها على سُمك القشرة.',
        'السؤال يخصّ الأناتكسيا والمغماتيت لا مقارنة الفوالق العادية والعكسية.',
        'السؤال يخصّ معقّد الأفيوليت خارج التشوهات التكتونية الهندسية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'قوى التمدّد (الخسف والظهرات)',
          templateAr: 'في مناطق التباعد تُخضع قوى التمدّد الصخور الهشّة لظهور {{t1}} تتباعد عبرها الكتل المائلة، مما يؤدّي إلى {{t2}} وهبوط أحواض الخسف.',
        },
        {
          etiquetteBrancheAr: 'قوى الانضغاط (سلاسل التصادم)',
          templateAr: 'أمّا في سلاسل التصادم فتُولّد قوى الانضغاط {{t3}} في الطبقات اللدنة و{{t4}} وزحوفًا في الصخور الصلبة، فيحدث تقلّص أفقي وتسمّك كبير للقشرة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ هندسة الفوالق والطيات مؤشّر يميّز بين التمدّد المرقّق والانضغاط المسمّك للقشرة.',
      expectedBlanks: { t1: 'u11-def-w1', t2: 'u11-def-w2', t3: 'u11-def-w3', t4: 'u11-def-w4' },
      banqueMots: [
        { id: 'u11-def-w1', texteAr: 'فوالق عادية', estPiege: false },
        { id: 'u11-def-w2', texteAr: 'ترقّق القشرة', estPiege: false },
        { id: 'u11-def-w3', texteAr: 'طيات مرنة', estPiege: false },
        { id: 'u11-def-w4', texteAr: 'فوالق عكسية', estPiege: false },
        { id: 'u11-def-wt1', texteAr: 'تسمّك القشرة', estPiege: true, feedbackPiegeAr: 'قوى التمدّد تؤدّي إلى ترقّق القشرة لا تسمّكها؛ التسمّك ناتج عن الانضغاط.' },
        { id: 'u11-def-wt2', texteAr: 'شرائط مغناطيسية', estPiege: true, feedbackPiegeAr: 'البنيات التكتونية المرنة المميّزة للانضغاط هي الطيات المرنة.' },
        { id: 'u11-def-wt3', texteAr: 'معادن الغلوكوفان', estPiege: true, feedbackPiegeAr: 'التشوّه الانكساري المصاحب للانضغاط والتراكب هو الفوالق العكسية.' },
      ],
    },
    regleOr: 'تمدّد ← فوالق عادية + ترقّق القشرة؛ انضغاط ← طيات + فوالق عكسية + تقلّص وتسمّك القشرة.',
  },

  // 4) syn-u11-anatexie-migmatite (compartments · 8 boîtes)
  {
    id: 'syn-u11-anatexie-migmatite',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'الانصهار الجزئي بالقشرة المتسمّكة: المغماتيت والغرانيت الأناتيكتي',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن نشأة صخر المغماتيت والغرانيت الأناتيكتي في عمق سلاسل التصادم.',
      lienEntreCompartiments: 'تجاوز منحنى بداية الانصهار (الأناتكسيا)',
      branches: [
        {
          id: 'u11-ana-th',
          titreAr: 'العمق القشري : التسمّك والتحوّل',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'تسمّك القشرة القارية بالتصادم' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-ana-s1' },
            { kind: 'fixed', texteAr: 'تحوّل الصخور إلى صخر الغنيس' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-ana-s2' },
          ],
        },
        {
          id: 'u11-ana-fus',
          titreAr: 'الأناتكسيا : المغماتيت والغرانيت',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-ana-s3', flecheAvant: 'جزء منصهر + صلب' },
            { kind: 'fixed', texteAr: 'أشرطة فاتحة غرانيتية وداكنة متحولة' },
            { kind: 'fixed', texteAr: 'تجمّع السائل الغرانيتي وصعوده' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-ana-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-ana-s1', texteAr: 'ارتفاع شديد للحرارة والضغط', estPiege: false },
        { id: 'u11-ana-s2', texteAr: 'بداية انصهار جزئي للغنيس', estPiege: false },
        { id: 'u11-ana-s3', texteAr: 'تشكّل صخر المغماتيت الهجين', estPiege: false },
        { id: 'u11-ana-s4', texteAr: 'تبلور غرانيت أناتيكتي بالعمق', estPiege: false },
        { id: 'u11-ana-t1', texteAr: 'تشكّل المغماتيت بانصهار كلّي', estPiege: true, feedbackPiegeAr: 'المغماتيت صخر هجين ناتج عن انصهار جزئي (أناتكسيا) يجمع جزءًا منصهرًا وآخر صلبًا.' },
        { id: 'u11-ana-t2', texteAr: 'تحوّل حرارة منخفضة بالعمق', estPiege: true, feedbackPiegeAr: 'تشكّل المغماتيت يتطلّب ارتفاعًا كبيرًا في درجة الحرارة (تحوّل حرارة مرتفعة).' },
        { id: 'u11-ana-t3', texteAr: 'نشأة المغماتيت من البازلت الوسادي', estPiege: true, feedbackPiegeAr: 'المغماتيت والغرانيت الأناتيكتي ينتجان عن انصهار جزئي لصخور القشرة القارية (كالغنيس).' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية تشكّل صخور المغماتيت والغرانيت الأناتيكتي في عمق سلاسل التصادم.',
      introDebut: 'تظهر في الأجزاء العميقة المتعرّية من سلاسل التصادم صخور المغماتيت ذات الأشرطة المتبادلة بين مظهر متحوّل ومظهر غرانيتي منصهر.',
      problemes: [
        'كيف يثبت وجود البازلت الوسادي في قمم الجبال انغلاق محيط قديم؟',
        'كيف يؤدّي تسمّك القشرة القارية بالتصادم إلى تشكّل المغماتيت والغرانيت الأناتيكتي؟',
        'كيف يفسّر مبدأ الإيزوستازيا وجود جذر قشري عميق تحت السلاسل الجبلية؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ معقّد الأفيوليت وليس الأناتكسيا والمغماتيت.',
        'مشكل علمي دقيق يربط التسمّك القشري بالانصهار الجزئي وتكوّن المغماتيت والغرانيت.',
        'السؤال يخصّ الجذر القشري والإيزوستازيا خارج موضوع الأناتكسيا.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التسمّك القشري والتحوّل العميق',
          templateAr: 'أثناء التصادم القاري تنغرز الصخور القارية عميقًا فتخضع لارتفاع كبير في {{t1}}، وتتحوّل تدريجيًا إلى صخور متحوّلة كـ {{t2}} حتى تبلغ حدود الانصهار.',
        },
        {
          etiquetteBrancheAr: 'الأناتكسيا : المغماتيت والغرانيت',
          templateAr: 'عند تجاوز منحنى الانصهار يحدث {{t3}} (الأناتكسيا) يُنتج صخر {{t4}} الذي يجمع أشرطة غرانيتية فاتحة وبقايا داكنة غير منصهرة، ثمّ يتجمّع السائل ليعطي غرانيتًا أناتيكتيًا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ المغماتيت صخر انتقالي يشهد على التسمّك الحراري والانصهار الجزئي في جذور السلاسل الجبلية.',
      expectedBlanks: { t1: 'u11-ana-w1', t2: 'u11-ana-w2', t3: 'u11-ana-w3', t4: 'u11-ana-w4' },
      banqueMots: [
        { id: 'u11-ana-w1', texteAr: 'الحرارة والضغط', estPiege: false },
        { id: 'u11-ana-w2', texteAr: 'صخر الغنيس', estPiege: false },
        { id: 'u11-ana-w3', texteAr: 'انصهار جزئي', estPiege: false },
        { id: 'u11-ana-w4', texteAr: 'المغماتيت', estPiege: false },
        { id: 'u11-ana-wt1', texteAr: 'انصهار كلّي', estPiege: true, feedbackPiegeAr: 'بقاء أشرطة داكنة غير منصهرة في المغماتيت يثبت أنّه ناتج عن انصهار جزئي.' },
        { id: 'u11-ana-wt2', texteAr: 'الشست الأزرق', estPiege: true, feedbackPiegeAr: 'الشست الأزرق يميّز الغوص البارد (HP-BT)، أمّا الأناتكسيا فتصيب الغنيس القاري الساخن.' },
        { id: 'u11-ana-wt3', texteAr: 'الأفيوليت', estPiege: true, feedbackPiegeAr: 'الصخر الهجين الانتقالي بين المتحوّل والغرانيت هو المغماتيت لا الأفيوليت.' },
      ],
    },
    regleOr: 'تسمّك القشرة ← غنيس ← انصهار جزئي (أناتكسيا) ← مغماتيت (أشرطة فاتحة وداكنة) ← غرانيت أناتيكتي.',
  },

  // 5) syn-u11-racine-crustale-moho (parallel · 9 boîtes)
  {
    id: 'syn-u11-racine-crustale-moho',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'الجذر القشري وتعمّق Moho والتوازن الإيزوستازي للجبال',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن سُمك القشرة وعمق Moho بين السهول القارية وسلاسل التصادم.',
      noeudCommun: 'التصوير الزلزالي لعمق انقطاع Moho',
      branches: [
        {
          id: 'u11-rac-pln',
          titreAr: 'السهول القارية المستقرّة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تضاريس منخفضة قريبة من 0 m' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-rac-s1' },
            { kind: 'fixed', texteAr: 'غياب تراكب وتقلّص تكتوني' },
            { kind: 'fixed', texteAr: 'توازن عادي فوق البرنس الكثيف' },
          ],
        },
        {
          id: 'u11-rac-mtn',
          titreAr: 'سلاسل التصادم الجبلية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تراكب الطبقات وارتفاع التضاريس' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-rac-s2' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-rac-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-rac-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-rac-s1', texteAr: 'عمق Moho عادي (~30 km)', estPiege: false },
        { id: 'u11-rac-s2', texteAr: 'تعمّق Moho إلى نحو 70 km', estPiege: false },
        { id: 'u11-rac-s3', texteAr: 'تكوّن جذر قشري عميق وخفيف', estPiege: false },
        { id: 'u11-rac-s4', texteAr: 'توازن إيزوستازي يعادل التضاريس', estPiege: false },
        { id: 'u11-rac-t1', texteAr: 'صعود Moho إلى 10 km تحت الجبال', estPiege: true, feedbackPiegeAr: '10 km تخصّ القشرة المحيطية الرقيقة؛ تحت السلاسل الجبلية يتعمّق Moho حتى 70 km.' },
        { id: 'u11-rac-t2', texteAr: 'بقاء عمق Moho ثابتًا عند 30 km', estPiege: true, feedbackPiegeAr: 'التصوير الزلزالي يثبت تعمّق Moho تحت الجبال لتعويض وزن التضاريس المرتفعة.' },
        { id: 'u11-rac-t3', texteAr: 'زيادة كثافة الجذر فوق البرنس', estPiege: true, feedbackPiegeAr: 'الجذر القشري غرانيتي أقلّ كثافة (2.7) من البرنس (3.3)، لذا يطفو ويعادل ارتفاع الجبل.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يكشف عمق انقطاع Moho عن الجذر القشري والتوازن الإيزوستازي للجبال.',
      introDebut: 'أثبتت المقاطع الزلزالية أنّ ارتفاع التضاريس الجبلية في السطح يقابله تضاعف كبير في سُمك القشرة القارية نحو العمق.',
      problemes: [
        'كيف يفسّر وجود الغلوكوفان والإكلوجيت تعرّض الغابرو لضغط عالٍ أثناء الغوص؟',
        'ما دور قوى التمدّد والفوالق العادية في ترقّق القشرة القارية بالخسف؟',
        'كيف يفسّر تعمّق انقطاع Moho وتكوّن الجذر القشري توازن السلاسل الجبلية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ تحوّل HP-BT ولا يعالج الجذر القشري وعمق Moho.',
        'السؤال يخصّ قوى التمدّد خارج موضوع توازن السلاسل الجبلية.',
        'مشكل علمي دقيق يربط تعمّق Moho بالجذر القشري والتوازن الإيزوستازي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'السهول القارية المستقرّة',
          templateAr: 'تحت السهول القارية ذات التضاريس المنخفضة تحافظ القشرة على سُمكها العادي، فيقع {{t1}} على عمق يقارب {{t2}} فوق البرنس البيريدوتيتي الأكثر كثافة.',
        },
        {
          etiquetteBrancheAr: 'سلاسل التصادم الجبلية',
          templateAr: 'أمّا تحت السلاسل الجبلية فيسبّب تراكب القشرة بالانضغاط تعمّق Moho حتى 70 km مشكّلًا {{t3}} خفيفًا يغوص في البرنس ليضمن {{t4}} الذي يعادل كتلة الجبال المرتفعة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ السلسلة الجبلية تطفو فوق البرنس كجبل جليدي بفضل جذرها القشري العميق.',
      expectedBlanks: { t1: 'u11-rac-w1', t2: 'u11-rac-w2', t3: 'u11-rac-w3', t4: 'u11-rac-w4' },
      banqueMots: [
        { id: 'u11-rac-w1', texteAr: 'انقطاع Moho', estPiege: false },
        { id: 'u11-rac-w2', texteAr: '30 km', estPiege: false },
        { id: 'u11-rac-w3', texteAr: 'جذرًا قشريًا', estPiege: false },
        { id: 'u11-rac-w4', texteAr: 'التوازن الإيزوستازي', estPiege: false },
        { id: 'u11-rac-wt1', texteAr: 'انقطاع غوتنبرغ', estPiege: true, feedbackPiegeAr: 'الانقطاع الذي يحدّد قاعدة القشرة ويتعمّق تحت الجبال هو Moho وليس غوتنبرغ.' },
        { id: 'u11-rac-wt2', texteAr: '7 km', estPiege: true, feedbackPiegeAr: '7 km سُمك القشرة المحيطية؛ أمّا السهول القارية فعمق Moho فيها نحو 30 km.' },
        { id: 'u11-rac-wt3', texteAr: 'معقّدًا أفيوليتيًا', estPiege: true, feedbackPiegeAr: 'الامتداد القشري العميق تحت الجبل الذي يحقّق التوازن هو الجذر القشري.' },
      ],
    },
    regleOr: 'سهول قارية: Moho ≈ 30 km؛ سلاسل تصادم: Moho ≈ 70 km = جذر قشري يحقّق التوازن الإيزوستازي.',
  },

  // 6) syn-u11-nappes-charriage-prisme (compartments · 8 boîtes)
  {
    id: 'syn-u11-nappes-charriage-prisme',
    unitId: 'u11',
    uniteLabel: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني',
    titreCourt: 'موشور التراكم والسدائم الزاحفة في بناء السلاسل الجبلية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن تكوّن موشور التراكم أثناء الغوص وتطوّره لسدائم زاحفة بالتصادم.',
      lienEntreCompartiments: 'انتقال من الغوص إلى التصادم القاري',
      branches: [
        {
          id: 'u11-nap-pri',
          titreAr: 'الغوص : تشكّل موشور التراكم',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'غوص لوح محيطي مغطّى برسوبيات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u11-nap-s1', flecheAvant: 'كشط الرسوبيات' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u11-nap-s2' },
            { kind: 'fixed', texteAr: 'تراكم شرائح رسوبية مائلة بالخندق' },
          ],
        },
        {
          id: 'u11-nap-chr',
          titreAr: 'التصادم : الزحف والسدائم الزاحفة',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'اشتداد الانضغاط وتصادم القارتين' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u11-nap-s3', flecheAvant: 'تراكب واسع' },
            { kind: 'fixed', texteAr: 'انتقال كتل صخرية لعشرات الكيلومترات' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u11-nap-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u11-nap-s1', texteAr: 'تكدّس رسوبيات أمام الصفيحة الطافية', estPiege: false },
        { id: 'u11-nap-s2', texteAr: 'تشكّل موشور التراكم بفوالق عكسية', estPiege: false },
        { id: 'u11-nap-s3', texteAr: 'تكوّن سدائم زاحفة فوق صخور أحدث', estPiege: false },
        { id: 'u11-nap-s4', texteAr: 'تضاعف سُمك وتضاريس السلسلة', estPiege: false },
        { id: 'u11-nap-t1', texteAr: 'انغراس كلّ الرسوبيات داخل النواة', estPiege: true, feedbackPiegeAr: 'جزء كبير من الرسوبيات البحرية يُكشَط ويتكدّس أمام الصفيحة الطافية مشكّلًا موشور التراكم.' },
        { id: 'u11-nap-t2', texteAr: 'توضّع السدائم بفعل قوى التمدّد', estPiege: true, feedbackPiegeAr: 'السدائم الزاحفة والزحوف الكبرى بنيات تراكب ناتجة عن قوى الانضغاط الشديدة.' },
        { id: 'u11-nap-t3', texteAr: 'ثبات الطبقات في موضعها الأصلي', estPiege: true, feedbackPiegeAr: 'السديمة الزاحفة كتلة صخرية مغتربة انتقلت أفقيًا لعشرات الكيلومترات فوق طبقات أخرى.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يساهم موشور التراكم والسدائم الزاحفة في تسمّك السلاسل الجبلية.',
      introDebut: 'تُظهر المقاطع الجيولوجية لسلاسل التصادم توضّعًا شاذًا لكتل صخرية قديمة ومنقولة فوق طبقات أحدث منها عمرًا.',
      problemes: [
        'كيف يساهم موشور التراكم والسدائم الزاحفة في بناء وتسمّك سلاسل التصادم الجبلية؟',
        'كيف يفسّر انصهار الغنيس الجزئي تشكّل أشرطة المغماتيت في جذور الجبال؟',
        'لماذا تحافظ السهول القارية المستقرّة على عمق Moho قريب من 30 km؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يجمع دور موشور التراكم في الغوص والسدائم الزاحفة في التصادم.',
        'السؤال يخصّ الأناتكسيا والمغماتيت وليس موشور التراكم والسدائم الزاحفة.',
        'السؤال يخصّ السهول القارية المستقرّة خارج موضوع التراكب والزحف.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الغوص : تشكّل موشور التراكم',
          templateAr: 'أثناء الغوص تُكشَط الرسوبيات المحيطية فوق اللوح الغائص وتتكدّس أمام الصفيحة الطافية مقطّعةً بـ {{t1}} لتُشكّل بنية متراكمة تُدعى {{t2}}.',
        },
        {
          etiquetteBrancheAr: 'التصادم : الزحف والسدائم الزاحفة',
          templateAr: 'وعند اشتداد الانضغاط في مرحلة التصادم تتطوّر الزحوف الكبرى فتنتقل كتل صخرية مغتربة لعشرات الكيلومترات مشكّلةً {{t3}} تتوضّع فوق طبقات أحدث، ممّا يحقّق {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تكدّس الرسوبيات وتراكب السدائم الزاحفة آليتان رئيسيتان لتقليص المساحة وتسمّك السلاسل الجبلية.',
      expectedBlanks: { t1: 'u11-nap-w1', t2: 'u11-nap-w2', t3: 'u11-nap-w3', t4: 'u11-nap-w4' },
      banqueMots: [
        { id: 'u11-nap-w1', texteAr: 'فوالق عكسية', estPiege: false },
        { id: 'u11-nap-w2', texteAr: 'موشور التراكم', estPiege: false },
        { id: 'u11-nap-w3', texteAr: 'السدائم الزاحفة', estPiege: false },
        { id: 'u11-nap-w4', texteAr: 'تسمّك القشرة', estPiege: false },
        { id: 'u11-nap-wt1', texteAr: 'فوالق عادية', estPiege: true, feedbackPiegeAr: 'موشور التراكم يتشكّل بتكدّس الرسوبيات عبر فوالق عكسية ناتجة عن الانضغاط.' },
        { id: 'u11-nap-wt2', texteAr: 'خسف قاري', estPiege: true, feedbackPiegeAr: 'تكدّس الرسوبيات المكشوطة أمام الصفيحة الطافية يُدعى موشور التراكم.' },
        { id: 'u11-nap-wt3', texteAr: 'ترقّق القشرة', estPiege: true, feedbackPiegeAr: 'تراكب السدائم الزاحفة يضاعف السُمك العمودي ويرفع التضاريس الجبلية.' },
      ],
    },
    regleOr: 'غوص ← كشط رسوبيات ← موشور التراكم؛ تصادم ← زحوف كبرى ← سدائم زاحفة قديمة فوق طبقات أحدث ← تسمّك السلسلة.',
  },
];
