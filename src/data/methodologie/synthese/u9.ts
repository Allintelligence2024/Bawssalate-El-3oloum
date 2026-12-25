// src/data/methodologie/synthese/u9.ts
// تحدّيات الوحدة U9 «النشاط التكتوني للصفائح» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (8/8).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U9_DEFIS: readonly DefiSynthese[] = [
  // ── U9 · النشاط التكتوني للصفائح (parallel) ────────────────────────────────
  {
    id: 'syn-u9-divergence-convergence',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'الظهرة (تباعد) مقابل الغوص (تقارب)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن ديناميكية مناطق التباعد والتقارب بين الصفائح.',
      noeudCommun: 'تيارات الحمل الحراري في البرنس',
      branches: [
        {
          id: 'u9-div',
          titreAr: 'منطقة التباعد : الظهرة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'صعود مواد ساخنة أقلّ كثافة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-sc1', flecheAvant: 'انصهار جزئي' },
            { kind: 'fixed', texteAr: 'شرائط مغناطيسية متناظرة' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-sc2' },
          ],
        },
        {
          id: 'u9-conv',
          titreAr: 'منطقة التقارب : الغوص',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'غوص لوح محيطي بارد كثيف' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-sc3', flecheAvant: 'تحرير الماء' },
            { kind: 'fixed', texteAr: 'انصهار جزئي للبيريدوتيت' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-sc4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-sc1', texteAr: 'بناء قشرة محيطية بازلتية', estPiege: false },
        { id: 'u9-sc2', texteAr: 'اتّساع قاع المحيط', estPiege: false },
        { id: 'u9-sc3', texteAr: 'تميه برنس الصفيحة الطافية', estPiege: false },
        { id: 'u9-sc4', texteAr: 'هدم لوح وبركانية انفجارية', estPiege: false },
        {
          id: 'u9-st1',
          texteAr: 'هدم القشرة عند محور الظهرة',
          estPiege: true,
          feedbackPiegeAr: 'محور الظهرة منطقة بناء وتوسّع لقاع المحيط لا هدم.',
        },
        {
          id: 'u9-st2',
          texteAr: 'انصهار البازلت بفعل الماء',
          estPiege: true,
          feedbackPiegeAr: 'الماء المحرّر من الصفيحة الغائصة يخفّض انصهار البيريدوتيت البرنسي.',
        },
        {
          id: 'u9-st3',
          texteAr: 'توقّف الزلازل بمناطق الغوص',
          estPiege: true,
          feedbackPiegeAr: 'مناطق الغوص تتميّز ببؤر زلزالية مائلة تمتدّ على مستوى واداتي-بينوف.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه نشاط الظهرات المحيطية ومناطق الغوص في حركية الصفائح.',
      introDebut: 'تتجدّد القشرة الأرضية باستمرار نتيجة قوى تكتونية تحرّك الصفائح الصخرية بين مناطق تباعد ومناطق تقارب.',
      problemes: [
        'كيف يتوازن بناء اللوح المحيطي في الظهرات مع هدمه في مناطق الغوص؟',
        'ما مصدر الحرارة الداخلية الأرضية الناتجة عن تفكّك العناصر المشعّة؟',
        'كيف تتشكّل الشرائط المغناطيسية المتناظرة على جانبي محور الظهرة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي يربط بين البناء في الظهرة والهدم في الغوص.',
        'سؤال عن مصدر الحرارة الداخلية وليس عن توازن البناء والهدم.',
        'سؤال جزئي يغطّي الظهرة فقط ويهمل مناطق الغوص.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'منطقة التباعد : الظهرة',
          templateAr: 'عند الظهرة تصعد مواد برنسية ساخنة لتنتج {{t1}} تتباعد جانبيًا، مما يفسّر تناظر {{t2}} وازدياد عمر الصخور نحو القارتين.',
        },
        {
          etiquetteBrancheAr: 'منطقة التقارب : الغوص',
          templateAr: 'في المقابل يغوص اللوح المحيطي الكثيف تحت الطافي فيحرّر الماء نحو البرنس مسبّبًا انصهارًا جزئيًا لصخر {{t3}} وبركانية {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وبذلك يحفظ التوازن بين التباعد والغوص مساحة سطح الكرة الأرضية ثابتة تقريبًا.',
      expectedBlanks: {
        t1: 'u9-tc1',
        t2: 'u9-tc2',
        t3: 'u9-tc3',
        t4: 'u9-tc4',
      },
      banqueMots: [
        { id: 'u9-tc1', texteAr: 'قشرة بازلتية جديدة', estPiege: false },
        { id: 'u9-tc2', texteAr: 'الشرائط المغناطيسية', estPiege: false },
        { id: 'u9-tc3', texteAr: 'البيريدوتيت', estPiege: false },
        { id: 'u9-tc4', texteAr: 'انفجارية', estPiege: false },
        {
          id: 'u9-tt1',
          texteAr: 'قشرة قارية قديمة',
          estPiege: true,
          feedbackPiegeAr: 'محور الظهرة يبني قشرة محيطية بازلتية جديدة لا قشرة قارية قديمة.',
        },
        {
          id: 'u9-tt2',
          texteAr: 'الأوفيوليت',
          estPiege: true,
          feedbackPiegeAr: 'الأوفيوليت شاهد صخري محيطي على اليابسة وليس الشرائط المغناطيسية بقاع المحيط.',
        },
        {
          id: 'u9-tt3',
          texteAr: 'طفحية',
          estPiege: true,
          feedbackPiegeAr: 'البركانية المرافقة لمناطق الغوص انفجارية لغناها بالسيليس والغازات لا طفحية.',
        },
      ],
    },
    regleOr: 'الظهرة تبني وتوسّع قاع المحيط؛ الغوص يهدم اللوح ويولّد بركانية انفجارية.',
  },

  // 1) syn-u9-dorsale-magnetisme (compartments · 8 boîtes)
  {
    id: 'syn-u9-dorsale-magnetisme',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'اتّساع قاع المحيط وتناظر الشرائط المغناطيسية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يفسّر تسجيل الشرائط المغناطيسية المتناظرة وتمدّد قاع المحيط بالظهرة.',
      lienEntreCompartiments: 'تبرّد البازلت وتباعده عن المحور',
      branches: [
        {
          id: 'u9-mag-axis',
          titreAr: 'محور الظهرة : بناء وتبرّد البازلت',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'صعود ماغما بازلتية بمحور الظهرة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-mag-s1', flecheAvant: 'معادن مغنتيت' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-mag-s2' },
            { kind: 'fixed', texteAr: 'تصلّب بازلت حديث على الجانبين' },
          ],
        },
        {
          id: 'u9-mag-flank',
          titreAr: 'جانبا الظهرة : التباعد والتناظر',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'انقلاب دوري لقطبي الحقل الأرضي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-mag-s3', flecheAvant: 'دفع مستمرّ' },
            { kind: 'fixed', texteAr: 'شرائط موجبة وسالبة متناظرة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-mag-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-mag-s1', texteAr: 'تبرّد الماغما تحت نقطة كوري', estPiege: false },
        { id: 'u9-mag-s2', texteAr: 'اكتساب اتّجاه الحقل السائد', estPiege: false },
        { id: 'u9-mag-s3', texteAr: 'تباعد البازلت القديم نحو القارتين', estPiege: false },
        { id: 'u9-mag-s4', texteAr: 'تزايد عمر الصخور بالابتعاد', estPiege: false },
        { id: 'u9-mag-t1', texteAr: 'تجمّع أقدم البازلت عند المحور', estPiege: true, feedbackPiegeAr: 'العكس: أحدث الصخور توجد عند محور الظهرة ويزداد عمرها بالابتعاد نحو القارتين.' },
        { id: 'u9-mag-t2', texteAr: 'انمحاء البصمة عند كلّ انقلاب', estPiege: true, feedbackPiegeAr: 'تبقى البصمة المغناطيسية محفوظة في البازلت المتصلّب ولا تمحوها الانقلابات اللاحقة.' },
        { id: 'u9-mag-t3', texteAr: 'هدم القشرة المحيطية عند الظهرة', estPiege: true, feedbackPiegeAr: 'الظهرة المحيطية منطقة بناء وتمدّد لقاع المحيط، أمّا الهدم فيقع بمناطق الغوص.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه تشكّل الشرائط المغناطيسية المتناظرة وازدياد عمر البازلت على جانبي الظهرة.',
      introDebut: 'كشفت القياسات المغناطيسية والجيولوجية لقاع المحيطات عن وجود شرائط مغناطيسية متناظرة على جانبي محور الظهرة، مع تزايد عمر الصخور نحو القارتين.',
      problemes: [
        'كيف يفسّر تبرّد الماغما والانقلابات المغناطيسية تناظر الشرائط وتمدّد قاع المحيط؟',
        'كيف يسبّب تحرير الماء من الصفيحة الغائصة انصهارًا جزئيًا للبيريدوتيت البرنسي؟',
        'ما الفرق بين طبيعة الماغما والانفجار في البركانية الطفحية والبركانية الانفجارية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط آلية التبرّد والانقلاب القطبي بتناظر الشرائط وتمدّد المحيط.',
        'السؤال يخصّ مناطق الغوص والتميه ولا يفسّر الشرائط المغناطيسية للظهرة.',
        'السؤال يقارن نمطي البركانية خارج موضوع المغنطة المتبقّية بالظهرة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'محور الظهرة : البناء والتبرّد',
          templateAr: 'عند محور الظهرة تصعد ماغما بازلتية غنية بمعادن المغنتيت، وعند تبرّدها تحت {{t1}} تكتسب وتحتفظ باتّجاه {{t2}} السائد لحظة تصلّبها.',
        },
        {
          etiquetteBrancheAr: 'جانبا الظهرة : التباعد والتناظر',
          templateAr: 'ومع تعاقب {{t3}} وتواصل صعود ماغما جديدة تدفع الصخور السابقة نحو الجانبين، تتشكّل {{t4}} ويزداد عمر البازلت والرسوبيات بالابتعاد نحو القارتين.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التناظر المغناطيسي وتدرّج الأعمار برهان قاطع على بناء وتوسّع قاع المحيط بالظهرة.',
      expectedBlanks: {
        t1: 'u9-mag-w1',
        t2: 'u9-mag-w2',
        t3: 'u9-mag-w3',
        t4: 'u9-mag-w4',
      },
      banqueMots: [
        { id: 'u9-mag-w1', texteAr: 'نقطة كوري', estPiege: false },
        { id: 'u9-mag-w2', texteAr: 'الحقل المغناطيسي', estPiege: false },
        { id: 'u9-mag-w3', texteAr: 'الانقلابات القطبية', estPiege: false },
        { id: 'u9-mag-w4', texteAr: 'شرائط مغناطيسية متناظرة', estPiege: false },
        { id: 'u9-mag-wt1', texteAr: 'منحنى السوليدوس', estPiege: true, feedbackPiegeAr: 'درجة الحرارة التي تحتفظ تحتها المعادن باتّجاه الحقل المغناطيسي هي نقطة كوري.' },
        { id: 'u9-mag-wt2', texteAr: 'بؤر واداتي-بينوف', estPiege: true, feedbackPiegeAr: 'مستوى واداتي-بينوف يميّز مناطق الغوص وليس الشرائط المغناطيسية بالظهرة.' },
        { id: 'u9-mag-wt3', texteAr: 'تيارات الغوص', estPiege: true, feedbackPiegeAr: 'تناوب الشرائط الموجبة والسالبة ناتج عن الانقلابات القطبية الدورية للحقل الأرضي.' },
      ],
    },
    regleOr: 'تبرّد تحت نقطة كوري + انقلابات قطبية + تباعد من المحور ← شرائط متناظرة + عمر يزداد نحو القارتين.',
  },

  // 2) syn-u9-subduction-hydratation (compartments · 8 boîtes)
  {
    id: 'syn-u9-subduction-hydratation',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'آلية الغوص وتميه البيريدوتيت والماغماتية الأنديزيتية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح تحرير الماء أثناء الغوص وانصهار بيريدوتيت الصفيحة الطافية.',
      lienEntreCompartiments: 'صعود الماء نحو برنس الصفيحة الطافية',
      branches: [
        {
          id: 'u9-sub-slab',
          titreAr: 'الصفيحة المحيطية الغائصة',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'غوص لوح محيطي قديم وكثيف' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-sub-s1', flecheAvant: 'ارتفاع P وT' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-sub-s2' },
            { kind: 'fixed', texteAr: 'زيادة كثافة اللوح واستمرار غوصه' },
          ],
        },
        {
          id: 'u9-sub-wed',
          titreAr: 'برنس الصفيحة الطافية والبركانية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تميه بيريدوتيت البرنس الطافي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-sub-s3', flecheAvant: 'انخفاض السوليدوس' },
            { kind: 'fixed', texteAr: 'صعود ماغما غنية بالسيليس والغاز' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-sub-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-sub-s1', texteAr: 'تحوّل المعادن المميهة للبازلت', estPiege: false },
        { id: 'u9-sub-s2', texteAr: 'تحرير الماء نحو البرنس المجاور', estPiege: false },
        { id: 'u9-sub-s3', texteAr: 'انصهار جزئي للبيريدوتيت المميه', estPiege: false },
        { id: 'u9-sub-s4', texteAr: 'بركانية انفجارية (صخر الأنديزيت)', estPiege: false },
        { id: 'u9-sub-t1', texteAr: 'انصهار القشرة الغائصة نفسها', estPiege: true, feedbackPiegeAr: 'لا تنصهر القشرة الغائصة نفسها بل تحرّر ماءها الذي يصهر جزئيًا بيريدوتيت البرنس الطافي.' },
        { id: 'u9-sub-t2', texteAr: 'انصهار كلّي للبيريدوتيت الجاف', estPiege: true, feedbackPiegeAr: 'الانصهار في مناطق الغوص جزئي ويتطلّب تميه البيريدوتيت لخفض درجة انصهاره.' },
        { id: 'u9-sub-t3', texteAr: 'بركانية طفحية هادئة بالغوص', estPiege: true, feedbackPiegeAr: 'غنى ماغما الغوص بالسيليس والغازات يولّد بركانية انفجارية عنيفة لا طفحية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه منشأ الماغما الأنديزيتية والبركانية الانفجارية في مناطق الغوص.',
      introDebut: 'تتميّز مناطق الغوص بنشاط ماغماتي وبركاني انفجاري عنيف رغم أنّ الصفيحة المحيطية الغائصة تكون باردة نسبيًا.',
      problemes: [
        'كيف تؤدّي تيارات الحمل الحراري الناتجة عن النشاط الإشعاعي إلى حركة الصفائح؟',
        'كيف يؤدّي غوص اللوح المحيطي وتحرير الماء إلى توليد ماغما وبركانية انفجارية؟',
        'ما الشواهد التكتونية التي تدلّ على بداية خسف قارّي قبل تشكّل ظهرة محيطية؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ محرّك الصفائح بالبرنس ولا يفسّر نشأة الماغما بمناطق الغوص.',
        'مشكل علمي دقيق يربط غوص اللوح وتحرير الماء بالانصهار الجزئي والبركانية الانفجارية.',
        'السؤال يخصّ الخسف القارّي (الريفتنغ) خارج موضوع الغوص والتميه.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الصفيحة المحيطية الغائصة',
          templateAr: 'عندما يغوص اللوح المحيطي البارد والكثيف تحت الصفيحة الطافية، تخضع صخوره المميهة لارتفاع الضغط فتفقد {{t1}} الذي يصعد نحو برنس الصفيحة الطافية.',
        },
        {
          etiquetteBrancheAr: 'برنس الصفيحة الطافية والبركانية',
          templateAr: 'يؤدّي تميه {{t2}} البرنسي إلى خفض درجة انصهاره فيحدث {{t3}} يولّد ماغما لزجة غنية بالسيليس والغازات، تُنتج عند صعودها {{t4}} وصخور الأنديزيت.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الماء المحرّر من الصفيحة الغائصة هو العامل الحاسم في توليد الماغما الانفجارية بمناطق الغوص.',
      expectedBlanks: {
        t1: 'u9-sub-w1',
        t2: 'u9-sub-w2',
        t3: 'u9-sub-w3',
        t4: 'u9-sub-w4',
      },
      banqueMots: [
        { id: 'u9-sub-w1', texteAr: 'الماء (تجفيف المعادن)', estPiege: false },
        { id: 'u9-sub-w2', texteAr: 'البيريدوتيت', estPiege: false },
        { id: 'u9-sub-w3', texteAr: 'انصهار جزئي', estPiege: false },
        { id: 'u9-sub-w4', texteAr: 'بركانية انفجارية', estPiege: false },
        { id: 'u9-sub-wt1', texteAr: 'انصهار كلّي للبازلت', estPiege: true, feedbackPiegeAr: 'المنصهر هو البيريدوتيت البرنسي المميه وبشكل جزئي، لا البازلت بشكل كلّي.' },
        { id: 'u9-sub-wt2', texteAr: 'بركانية طفحية', estPiege: true, feedbackPiegeAr: 'البركانية المميّزة لمناطق الغوص انفجارية بسبب لزوجة الماغما وغناها بالغازات.' },
        { id: 'u9-sub-wt3', texteAr: 'البازلت الوسادي', estPiege: true, feedbackPiegeAr: 'الصخر البرنسي الذي يخضع للتميه والانصهار الجزئي هو البيريدوتيت.' },
      ],
    },
    regleOr: 'مفتاح الغوص: تجفيف اللوح الغائص ← ماء يصعد للبرنس الطافي ← خفض سوليدوس البيريدوتيت ← انصهار جزئي ← بركانية انفجارية.',
  },

  // 3) syn-u9-volcanisme-effusif-explosif (parallel · 9 boîtes)
  {
    id: 'syn-u9-volcanisme-effusif-explosif',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'البركانية الطفحية (الظهرة) مقابل البركانية الانفجارية (الغوص)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن خصائص الماغما والبركانية بين مناطق التباعد ومناطق الغوص.',
      noeudCommun: 'انصهار جزئي للبيريدوتيت البرنسي',
      branches: [
        {
          id: 'u9-vol-eff',
          titreAr: 'بركانية طفحية (الظهرات)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'ماغما فقيرة بالسيليس والغازات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-vol-s1' },
            { kind: 'fixed', texteAr: 'انسياب هادئ للّافا (بازلت وسادي)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-vol-s2' },
          ],
        },
        {
          id: 'u9-vol-exp',
          titreAr: 'بركانية انفجارية (الغوص)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ماغما غنية بالسيليس والغازات' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-vol-s3', blocage: true },
            { kind: 'fixed', texteAr: 'انحباس الغازات وارتفاع الضغط', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-vol-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-vol-s1', texteAr: 'ماغما مائعة سهلة الجريان', estPiege: false },
        { id: 'u9-vol-s2', texteAr: 'بناء قشرة محيطية بازلتية', estPiege: false },
        { id: 'u9-vol-s3', texteAr: 'ماغما لزجة بطيئة الصعود', estPiege: false },
        { id: 'u9-vol-s4', texteAr: 'انفجارات عنيفة ورماد وأنديزيت', estPiege: false },
        { id: 'u9-vol-t1', texteAr: 'ماغما لزجة جدًا عند الظهرة', estPiege: true, feedbackPiegeAr: 'ماغما الظهرة فقيرة بالسيليس فتكون مائعة وتعطي بركانية طفحية لا لزجة.' },
        { id: 'u9-vol-t2', texteAr: 'تحرّر سهل للغازات بالغوص', estPiege: true, feedbackPiegeAr: 'لزوجة ماغما الغوص تحبس الغازات حتى يشتدّ الضغط فتندلع انفجارات عنيفة.' },
        { id: 'u9-vol-t3', texteAr: 'تكوّن أنديزيت بمحور الظهرة', estPiege: true, feedbackPiegeAr: 'الأنديزيت يميّز مناطق الغوص، أمّا الظهرة فتنتج البازلت والغابرو.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين البركانية الطفحية للظهرات والبركانية الانفجارية لمناطق الغوص.',
      introDebut: 'يرتبط النشاط التكتوني للصفائح بنمطين متباينين من البراكين، يختلفان في شدّة الثوران ونوع الصخور الناتجة حسب خصائص الماغما.',
      problemes: [
        'كيف يكشف توزّع البؤر الزلزالية المائل عن غوص الصفيحة المحيطية في البرنس؟',
        'لماذا يتزايد عمر صخور البازلت بشكل متناظر بالابتعاد عن محور الظهرة المحيطية؟',
        'كيف تحدّد نسبة السيليس والغازات في الماغما الفرق بين البركانية الطفحية والانفجارية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ مستوى واداتي-بينوف ولا يقارن نمطي البركانية.',
        'السؤال يخصّ توسّع قاع المحيط بالظهرة خارج مقارنة البركانية الطفحية والانفجارية.',
        'مشكل علمي دقيق يربط خصائص الماغما بالفرق بين البركانية الطفحية والانفجارية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'البركانية الطفحية (الظهرات)',
          templateAr: 'في مناطق التباعد تكون الماغما فقيرة بالسيليس والغازات فتتّسم بكونها {{t1}}، ممّا يسمح بانسياب هادئ للّافا وتشكّل صخر {{t2}} الذي يبني قاع المحيط.',
        },
        {
          etiquetteBrancheAr: 'البركانية الانفجارية (الغوص)',
          templateAr: 'أمّا في مناطق الغوص فتكون الماغما غنية بـ {{t3}} والغازات فتصبح {{t4}} وتحبس الغازات تحت ضغط مرتفع، ممّا يسبّب انفجارات عنيفة وإنتاج صخور الأنديزيت.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تركيب الماغما (سيليس وغازات) ولزوجتها هما العامل المحدّد لنمط الثوران البركاني.',
      expectedBlanks: {
        t1: 'u9-vol-w1',
        t2: 'u9-vol-w2',
        t3: 'u9-vol-w3',
        t4: 'u9-vol-w4',
      },
      banqueMots: [
        { id: 'u9-vol-w1', texteAr: 'مائعة', estPiege: false },
        { id: 'u9-vol-w2', texteAr: 'البازلت', estPiege: false },
        { id: 'u9-vol-w3', texteAr: 'السيليس', estPiege: false },
        { id: 'u9-vol-w4', texteAr: 'لزجة', estPiege: false },
        { id: 'u9-vol-wt1', texteAr: 'الأنديزيت', estPiege: true, feedbackPiegeAr: 'الصخر الناتج عن البركانية الطفحية للظهرة هو البازلت، بينما الأنديزيت لمناطق الغوص.' },
        { id: 'u9-vol-wt2', texteAr: 'الأوليفين', estPiege: true, feedbackPiegeAr: 'العنصر الذي يرفع لزوجة الماغما في مناطق الغوص هو نسبة السيليس.' },
        { id: 'u9-vol-wt3', texteAr: 'صلبة', estPiege: true, feedbackPiegeAr: 'ماغما الغوص تكون لزجة تحبس الغازات وتولّد انفجارات عنيفة.' },
      ],
    },
    regleOr: 'ظهرة: ماغما مائعة (فقيرة سيليس/غاز) ← طفحية وبازلت؛ غوص: ماغما لزجة (غنية سيليس/غاز) ← انفجارية وأنديزيت.',
  },

  // 4) syn-u9-plan-wadati-benioff (compartments · 8 boîtes)
  {
    id: 'syn-u9-plan-wadati-benioff',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'مستوى واداتي-بينوف والشذوذ الحراري السالب بالغوص',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يربط توزّع البؤر الزلزالية والشذوذ الحراري السالب بغوص لوح بارد.',
      lienEntreCompartiments: 'دليل مزدوج على غوص اللوح المحيطي',
      branches: [
        {
          id: 'u9-wb-seis',
          titreAr: 'المعطى الزلزالي (واداتي-بينوف)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'خندق محيطي عميق واصطدام صفائح' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-wb-s1' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-wb-s2' },
            { kind: 'fixed', texteAr: 'تعمّق البؤر حتى 700 km بالبرنس' },
          ],
        },
        {
          id: 'u9-wb-therm',
          titreAr: 'المعطى الحراري (انغراز لوح بارد)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'ليتوسفير محيطي قديم وبارد' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-wb-s3', flecheAvant: 'انخفاض التدفق' },
            { kind: 'fixed', texteAr: 'بقاء اللوح صلبًا هشًّا في العمق' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-wb-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-wb-s1', texteAr: 'توزّع البؤر على مستوى مائل', estPiege: false },
        { id: 'u9-wb-s2', texteAr: 'مستوى واداتي-بينوف تحت الطافية', estPiege: false },
        { id: 'u9-wb-s3', texteAr: 'شذوذ حراري سالب بالخندق', estPiege: false },
        { id: 'u9-wb-s4', texteAr: 'إثبات غوص لوح بارد بالبرنس', estPiege: false },
        { id: 'u9-wb-t1', texteAr: 'بؤر سطحية بعمق أقلّ من 20 km', estPiege: true, feedbackPiegeAr: 'البؤر السطحية فقط تميّز الظهرات، أمّا مناطق الغوص فتمتدّ بؤرها المائلة حتى 700 km.' },
        { id: 'u9-wb-t2', texteAr: 'شذوذ حراري موجب في الخندق', estPiege: true, feedbackPiegeAr: 'الشذوذ الحراري الموجب يميّز الظهرة الساخنة، أمّا الخندق فيسجّل شذوذًا سالبًا.' },
        { id: 'u9-wb-t3', texteAr: 'انصهار سريع للّوح عند السطح', estPiege: true, feedbackPiegeAr: 'بقاء البؤر الزلزالية حتى 700 km يثبت أنّ اللوح الغائص يظلّ باردًا وصلبًا لمسافة عميقة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يثبت مستوى واداتي-بينوف والشذوذ الحراري غوص لوح محيطي بارد.',
      introDebut: 'تجمع مناطق التقارب عند الخنادق المحيطية بين توزّع مائل ومميّز للبؤر الزلزالية وانخفاض واضح في التدفّق الحراري السطحي.',
      problemes: [
        'كيف يثبت مستوى واداتي-بينوف والشذوذ الحراري السالب غوص لوح محيطي بارد في البرنس؟',
        'كيف تنخفض درجة انصهار البيريدوتيت عند صعوده السريع تحت محور الظهرة؟',
        'كيف يتطوّر الخسف القارّي تحت قوى التمدّد ليُشكّل حوضًا محيطيًا جديدًا؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يجمع الشاهد الزلزالي والشاهد الحراري لإثبات ظاهرة الغوص.',
        'السؤال يخصّ انخفاض الضغط تحت الظهرة وليس مستوى واداتي-بينوف.',
        'السؤال يخصّ الخسف القارّي خارج شواهد مناطق الغوص.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المعطى الزلزالي (واداتي-بينوف)',
          templateAr: 'تتوزّع البؤر الزلزالية قرب الخندق المحيطي وفق مستوى مائل يغوص تحت الصفيحة الطافية يُدعى {{t1}}، وتمتدّ فيه الزلازل من سطحية إلى {{t2}} حتى 700 km.',
        },
        {
          etiquetteBrancheAr: 'المعطى الحراري (لوح بارد)',
          templateAr: 'بالتوازي يُسجَّل عند الخندق {{t3}} وتقوّس خطوط تساوي الحرارة نحو العمق، ممّا يثبت انغراز {{t4}} يحافظ على سلوكه الصلب الهشّ أثناء هبوطه في الأستينوسفير.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تطابق البؤر المائلة والشذوذ الحراري السالب يرسم بدقّة مسار الصفيحة الغائصة في البرنس.',
      expectedBlanks: {
        t1: 'u9-wb-w1',
        t2: 'u9-wb-w2',
        t3: 'u9-wb-w3',
        t4: 'u9-wb-w4',
      },
      banqueMots: [
        { id: 'u9-wb-w1', texteAr: 'مستوى واداتي-بينوف', estPiege: false },
        { id: 'u9-wb-w2', texteAr: 'بؤر عميقة', estPiege: false },
        { id: 'u9-wb-w3', texteAr: 'شذوذ حراري سالب', estPiege: false },
        { id: 'u9-wb-w4', texteAr: 'لوح محيطي بارد', estPiege: false },
        { id: 'u9-wb-wt1', texteAr: 'شذوذ حراري موجب', estPiege: true, feedbackPiegeAr: 'الخندق المحيطي يسجّل شذوذًا حراريًا سالبًا بسبب غوص لوح بارد، بعكس الظهرة.' },
        { id: 'u9-wb-wt2', texteAr: 'بؤر سطحية متماثلة', estPiege: true, feedbackPiegeAr: 'المميّز لمستوى واداتي-بينوف هو امتداد البؤر المائلة إلى أعماق كبيرة (بؤر عميقة).' },
        { id: 'u9-wb-wt3', texteAr: 'محور الظهرة', estPiege: true, feedbackPiegeAr: 'المستوى المائل للبؤر الزلزالية في مناطق الغوص يُسمّى مستوى واداتي-بينوف.' },
      ],
    },
    regleOr: 'في الغوص: بؤر مائلة حتى 700 km (واداتي-بينوف) + شذوذ حراري سالب بالخندق = غوص لوح بارد وصلب.',
  },

  // 5) syn-u9-fusion-partielle-geotherme (parallel · 9 boîtes)
  {
    id: 'syn-u9-fusion-partielle-geotherme',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'شروط الانصهار الجزئي للبيريدوتيت: الظهرة مقابل الغوص',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن آلية بلوغ الانصهار الجزئي للبيريدوتيت في الظهرة وفي الغوص.',
      noeudCommun: 'بيريدوتيت برنسي صلب (أدنى من السوليدوس)',
      branches: [
        {
          id: 'u9-fus-dor',
          titreAr: 'تحت الظهرة (انخفاض الضغط)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'صعود سريع للبيريدوتيت الساخن' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-fus-s1' },
            { kind: 'fixed', texteAr: 'تقاطع الجيوحراري مع السوليدوس الجاف' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-fus-s2' },
          ],
        },
        {
          id: 'u9-fus-sub',
          titreAr: 'في الغوص (إضافة الماء)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحرير الماء من الصفيحة الغائصة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-fus-s3' },
            { kind: 'fixed', texteAr: 'انزياح منحنى السوليدوس نحو اليسار' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-fus-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-fus-s1', texteAr: 'انخفاض الضغط مع ثبات الحرارة', estPiege: false },
        { id: 'u9-fus-s2', texteAr: 'انصهار جزئي ← ماغما بازلتية', estPiege: false },
        { id: 'u9-fus-s3', texteAr: 'تميه البيريدوتيت وخفض سوليدوسه', estPiege: false },
        { id: 'u9-fus-s4', texteAr: 'انصهار جزئي ← ماغما أنديزيتية', estPiege: false },
        { id: 'u9-fus-t1', texteAr: 'ارتفاع الضغط يسبّب انصهار الظهرة', estPiege: true, feedbackPiegeAr: 'تحت الظهرة يحدث الانصهار بسبب انخفاض الضغط أثناء الصعود، لا ارتفاعه.' },
        { id: 'u9-fus-t2', texteAr: 'انصهار بيريدوتيت الغوص دون ماء', estPiege: true, feedbackPiegeAr: 'في مناطق الغوص لا يقطع الجيوحراري السوليدوس الجاف؛ بل يحتاج إلى التميه بالماء.' },
        { id: 'u9-fus-t3', texteAr: 'انصهار كلّي للبرنس في الحالتين', estPiege: true, feedbackPiegeAr: 'في كلتا المنطقتين يبقى الانصهار جزئيًا لأنّ الحرارة تبقى أدنى من منحنى الانصهار الكلّي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين شرطي الانصهار الجزئي للبيريدوتيت تحت الظهرة وفي مناطق الغوص.',
      introDebut: 'يكون البيريدوتيت البرنسي صلبًا في الظروف العادية لبقاء المنحنى الجيوحراري أدنى من منحنى بداية الانصهار، لكنّه ينصهر جزئيًا في منطقتين تكتونيتين محدّدتين.',
      problemes: [
        'كيف تثبت الشرائط المغناطيسية المتناظرة تمدّد قاع المحيط على جانبي الظهرة؟',
        'كيف يبلغ البيريدوتيت البرنسي شرط الانصهار الجزئي تحت الظهرة وفي مناطق الغوص؟',
        'ما مصدر الطاقة الحرارية الداخلية التي تحرّك تيارات الحمل داخل البرنس؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الشرائط المغناطيسية ولا يعالج منحنيي الجيوحراري والسوليدوس.',
        'مشكل علمي دقيق يقارن شرطي الانصهار الجزئي للبيريدوتيت في الظهرة والغوص.',
        'السؤال يخصّ النشاط الإشعاعي وتيارات الحمل خارج شروط الانصهار الجزئي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'تحت الظهرة (انخفاض الضغط)',
          templateAr: 'تحت محور الظهرة يصعد البيريدوتيت الساخن بسرعة فيخضع لظاهرة {{t1}} مع احتفاظه بحرارته، فيقطع المنحنى الجيوحراري {{t2}} ويحدث انصهار جزئي يولّد ماغما بازلتية.',
        },
        {
          etiquetteBrancheAr: 'في مناطق الغوص (إضافة الماء)',
          templateAr: 'أمّا في مناطق الغوص فيحرّر اللوح الغائص ماءً يؤدّي إلى {{t3}}، مما يخفض {{t4}} (ينزاح نحو درجات حرارة أقلّ) فيسمح بالانصهار الجزئي وتكوين ماغما أنديزيتية.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الانصهار الجزئي للبيريدوتيت يتحقّق إمّا بانخفاض الضغط بالظهرة أو بالتميه في مناطق الغوص.',
      expectedBlanks: {
        t1: 'u9-fus-w1',
        t2: 'u9-fus-w2',
        t3: 'u9-fus-w3',
        t4: 'u9-fus-w4',
      },
      banqueMots: [
        { id: 'u9-fus-w1', texteAr: 'انخفاض الضغط', estPiege: false },
        { id: 'u9-fus-w2', texteAr: 'السوليدوس الجاف', estPiege: false },
        { id: 'u9-fus-w3', texteAr: 'تميه البيريدوتيت', estPiege: false },
        { id: 'u9-fus-w4', texteAr: 'منحنى السوليدوس', estPiege: false },
        { id: 'u9-fus-wt1', texteAr: 'ارتفاع الضغط', estPiege: true, feedbackPiegeAr: 'صعود البرنس تحت الظهرة يرافقه انخفاض الضغط وليس ارتفاعه.' },
        { id: 'u9-fus-wt2', texteAr: 'الانصهار الكلّي', estPiege: true, feedbackPiegeAr: 'المنحنى الذي يقطعه الجيوحراري لبداية تكوين الماغما هو منحنى السوليدوس.' },
        { id: 'u9-fus-wt3', texteAr: 'نقطة كوري', estPiege: true, feedbackPiegeAr: 'نقطة كوري تخصّ المغنطة المتبقّية ولا علاقة لها بانصهار البيريدوتيت.' },
      ],
    },
    regleOr: 'انصهار البيريدوتيت: بالظهرة = انخفاض الضغط (تقاطع السوليدوس الجاف)؛ بالغوص = تميه بالماء (خفض السوليدوس).',
  },

  // 6) syn-u9-convection-radioactivite (compartments · 8 boîtes)
  {
    id: 'syn-u9-convection-radioactivite',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'النشاط الإشعاعي وتيارات الحمل الحراري كمحرّك للصفائح',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يربط مصدر الحرارة الداخلية بتيارات الحمل الحراري وحركة الصفائح.',
      lienEntreCompartiments: 'انتقال الحرارة بالحمل داخل البرنس',
      branches: [
        {
          id: 'u9-cnv-src',
          titreAr: 'مصدر الطاقة الداخلية للأرض',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'عناصر مشعّة في الصخور (U, Th, K)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-cnv-s1' },
            { kind: 'fixed', texteAr: 'تدرّج حراري كبير نحو العمق' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-cnv-s2' },
          ],
        },
        {
          id: 'u9-cnv-mot',
          titreAr: 'تيارات الحمل وحركة الصفائح',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-cnv-s3', flecheAvant: 'تيارات صاعدة' },
            { kind: 'fixed', texteAr: 'تبرّد اللوح وزيادة كثافته بالابتعاد' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-cnv-s4', flecheAvant: 'تيارات هابطة' },
            { kind: 'fixed', texteAr: 'حركة دائمة وتجدّد الصفائح' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-cnv-s1', texteAr: 'تفكّك إشعاعي يحرّر طاقة حرارية', estPiege: false },
        { id: 'u9-cnv-s2', texteAr: 'نقص كثافة المواد الساخنة وصعودها', estPiege: false },
        { id: 'u9-cnv-s3', texteAr: 'تباعد الصفائح عند الظهرات', estPiege: false },
        { id: 'u9-cnv-s4', texteAr: 'غوص اللوح البارد بمناطق التقارب', estPiege: false },
        { id: 'u9-cnv-t1', texteAr: 'طاقة الشمس محرّك تيارات البرنس', estPiege: true, feedbackPiegeAr: 'محرّك تكتونية الصفائح طاقة داخلية مصدرها أساسًا تفكّك العناصر المشعّة لا الشمس.' },
        { id: 'u9-cnv-t2', texteAr: 'انتقال الحمل عبر برنس سائل', estPiege: true, feedbackPiegeAr: 'تيارات الحمل الحراري البطيئة تجري في برنس صلب مطاطي وليس في برنس سائل.' },
        { id: 'u9-cnv-t3', texteAr: 'صعود المواد الباردة الأعلى كثافة', estPiege: true, feedbackPiegeAr: 'المواد الساخنة الأقلّ كثافة تصعد عند الظهرة، أمّا الباردة الأكثر كثافة فتهبط بالغوص.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه مصدر الطاقة الداخلية للأرض ودور تيارات الحمل في تحريك الصفائح.',
      introDebut: 'تتحرّك الصفائح التكتونية باستمرار ببضعة سنتيمترات سنويًا بفضل محرّك حراري عميق ينشط داخل البرنس الأرضي.',
      problemes: [
        'كيف يفسّر تفاوت لزوجة الماغما الفرق بين البازلت الوسادي وصخر الأنديزيت؟',
        'كيف يثبت مستوى واداتي-بينوف انغراز الصفيحة المحيطية حتى عمق 700 km؟',
        'ما مصدر الطاقة الداخلية للأرض وكيف تولّد تيارات الحمل الحراري حركة الصفائح؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يقارن نمطي البركانية ولا يعالج مصدر الطاقة المحرّكة للصفائح.',
        'السؤال يخصّ شواهد الغوص الزلزالية خارج موضوع النشاط الإشعاعي وتيارات الحمل.',
        'مشكل علمي دقيق يربط مصدر الحرارة الداخلية بديناميكية الحمل وحركة الصفائح.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'مصدر الطاقة الداخلية للأرض',
          templateAr: 'ينتج الجزء الأكبر من الحرارة الداخلية عن {{t1}} لعناصر مشعّة مثل اليورانيوم والثوريوم والبوتاسيوم، ممّا يخلق تدرّجًا حراريًا يُنقص {{t2}} للمواد العميقة الساخنة.',
        },
        {
          etiquetteBrancheAr: 'تيارات الحمل وحركة الصفائح',
          templateAr: 'تنشأ داخل البرنس الصلب المرن {{t3}} بطيئة؛ فتصعد المواد الساخنة عند {{t4}} لتبني قشرة جديدة، ثمّ تتبرّد وتزداد كثافتها فتهبط عند مناطق الغوص.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تبديد الطاقة الإشعاعية الداخلية بالحمل الحراري هو المحرّك الأساسي لتكتونية الصفائح.',
      expectedBlanks: {
        t1: 'u9-cnv-w1',
        t2: 'u9-cnv-w2',
        t3: 'u9-cnv-w3',
        t4: 'u9-cnv-w4',
      },
      banqueMots: [
        { id: 'u9-cnv-w1', texteAr: 'التفكّك الإشعاعي', estPiege: false },
        { id: 'u9-cnv-w2', texteAr: 'كثافة المواد', estPiege: false },
        { id: 'u9-cnv-w3', texteAr: 'تيارات الحمل الحراري', estPiege: false },
        { id: 'u9-cnv-w4', texteAr: 'الظهرات المحيطية', estPiege: false },
        { id: 'u9-cnv-wt1', texteAr: 'الطاقة الشمسية', estPiege: true, feedbackPiegeAr: 'المصدر الرئيسي للطاقة الداخلية للأرض هو التفكّك الإشعاعي للعناصر المشعّة.' },
        { id: 'u9-cnv-wt2', texteAr: 'الخنادق المحيطية', estPiege: true, feedbackPiegeAr: 'التيارات الصاعدة الساخنة تقع عند الظهرات المحيطية، بينما الهابطة عند الخنادق.' },
        { id: 'u9-cnv-wt3', texteAr: 'التوصيل السطحي', estPiege: true, feedbackPiegeAr: 'آلية نقل الحرارة المحرّكة للصفائح في البرنس هي تيارات الحمل الحراري.' },
      ],
    },
    regleOr: 'تفكّك إشعاعي (U, Th, K) ← حرارة ونقص كثافة ← تيارات حمل في برنس صلب مرن ← صعود بالظهرة وغوص بالخندق.',
  },

  // 7) syn-u9-rifting-oceanisation (compartments · 8 boîtes)
  {
    id: 'syn-u9-rifting-oceanisation',
    unitId: 'u9',
    uniteLabel: 'النشاط التكتوني للصفائح',
    titreCourt: 'الخسف القارّي (الريفتنغ) وولادة محيط جديد',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح مراحل الخسف القارّي وتطوّره إلى ظهرة ومحيط جديد.',
      lienEntreCompartiments: 'تمزّق القشرة القارية وصعود الماغما',
      branches: [
        {
          id: 'u9-rft-cont',
          titreAr: 'المرحلة 1 : الخسف القارّي (التمدّد)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'قوى تمدّد وصعود برنس ساخن' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u9-rft-s1' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u9-rft-s2' },
            { kind: 'fixed', texteAr: 'تشكّل خسف قارّي (مثل شرق إفريقيا)' },
          ],
        },
        {
          id: 'u9-rft-oce',
          titreAr: 'المرحلة 2 : التمحيط وولادة الظهرة',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'غمر مياه البحر للخسف المتّسع' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u9-rft-s3', flecheAvant: 'انصهار بالضغط' },
            { kind: 'fixed', texteAr: 'تشكّل حافّتين قارّيتين خامدتين' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u9-rft-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u9-rft-s1', texteAr: 'ترقّق الليتوسفير القاري وتكسّره', estPiege: false },
        { id: 'u9-rft-s2', texteAr: 'فوالق عادية وهبوط كتل مائلة', estPiege: false },
        { id: 'u9-rft-s3', texteAr: 'بناء أول قشرة محيطية بازلتية', estPiege: false },
        { id: 'u9-rft-s4', texteAr: 'اتّساع المحيط وتباعد القارّتين', estPiege: false },
        { id: 'u9-rft-t1', texteAr: 'طيات وفوالق عكسية بالتمدّد', estPiege: true, feedbackPiegeAr: 'التمدّد القارّي يولّد فوالق عادية وترقّقًا، أمّا الفوالق العكسية فللانضغاط.' },
        { id: 'u9-rft-t2', texteAr: 'تعمّق Moho إلى 70 km بالخسف', estPiege: true, feedbackPiegeAr: 'في الخسف القارّي تترقّق القشرة فيصعد Moho نحو السطح ولا يتعمّق.' },
        { id: 'u9-rft-t3', texteAr: 'غوص قشرة قارية تحت الخسف', estPiege: true, feedbackPiegeAr: 'الخسف منطقة تباعد وبداية فتح محيط جديد وليس منطقة تقارب وغوص.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يؤدّي الخسف القارّي تحت قوى التمدّد إلى نشأة محيط جديد.',
      introDebut: 'تبدأ دورة ولادة المحيطات داخل القارات نفسها عندما تتعرّض قشرة قارية لقوى تمدّد تكتونية متواصلة.',
      problemes: [
        'كيف يتطوّر الخسف القارّي تحت قوى التمدّد إلى ظهرة ومحيط جديد وحافّتين خامدتين؟',
        'لماذا تختلف خصائص البركانية الطفحية للظهرات عن البركانية الانفجارية بالغوص؟',
        'كيف يؤدّي تميه البيريدوتيت في مناطق الغوص إلى توليد الماغما الأنديزيتية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي مرحلتي الخسف القارّي والتمحيط نحو ولادة محيط جديد.',
        'السؤال يقارن نمطي البركانية ولا يعالج مراحل الخسف القارّي.',
        'السؤال يخصّ الغوص والتميه خارج موضوع التمدّد وفتح المحيطات.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : الخسف القارّي (التمدّد)',
          templateAr: 'تحت تأثير {{t1}} وصعود البرنس الساخن تترقّق القشرة القارية وتتشقّق بـ {{t2}} تؤدّي إلى هبوط كتل صخرية مائلة تشكّل خسفًا قارّيًا.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : التمحيط وولادة الظهرة',
          templateAr: 'ومع استمرار التباعد تتمزّق القشرة القارية وتصعد ماغما بازلتية تبني أوّل {{t3}} تغمرها المياه، فتنتصب ظهرة محيطية تفصل بين {{t4}} كما في البحر الأحمر.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الخسف القارّي يمثّل المرحلة الجنينية لتشكّل الظهرات وتباعد القارات.',
      expectedBlanks: {
        t1: 'u9-rft-w1',
        t2: 'u9-rft-w2',
        t3: 'u9-rft-w3',
        t4: 'u9-rft-w4',
      },
      banqueMots: [
        { id: 'u9-rft-w1', texteAr: 'قوى التمدّد', estPiege: false },
        { id: 'u9-rft-w2', texteAr: 'فوالق عادية', estPiege: false },
        { id: 'u9-rft-w3', texteAr: 'قشرة محيطية بازلتية', estPiege: false },
        { id: 'u9-rft-w4', texteAr: 'حافّتين قارّيتين خامدتين', estPiege: false },
        { id: 'u9-rft-wt1', texteAr: 'فوالق عكسية', estPiege: true, feedbackPiegeAr: 'التمدّد في الخسف القارّي ينتج فوالق عادية لا فوالق عكسية.' },
        { id: 'u9-rft-wt2', texteAr: 'قوى الانضغاط', estPiege: true, feedbackPiegeAr: 'الخسف القارّي وتمدّد القشرة ناتجان عن قوى التمدّد التكتونية.' },
        { id: 'u9-rft-wt3', texteAr: 'جذر قشري سميك', estPiege: true, feedbackPiegeAr: 'التباعد يشكّل حافّتين قارّيتين خامدتين بكتل مائلة لا جذرًا قشريًا تصادميًا.' },
      ],
    },
    regleOr: 'تمدّد ← ترقّق القشرة + فوالق عادية (خسف) ← صعود بازلت ← ظهرة وحافّتان قارّيتان خامدتان.',
  },
];
