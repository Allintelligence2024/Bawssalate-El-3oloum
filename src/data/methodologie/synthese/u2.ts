// src/data/methodologie/synthese/u2.ts
// تحدّيات الوحدة U2 «البنية والوظيفة» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (10/10).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U2_DEFIS: readonly DefiSynthese[] = [
  // ── U2 · البنية والوظيفة (parallel) ────────────────────────────────────────
  {
    id: 'syn-u2-hba-hbs',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'البنية الفراغية: HbA مقابل HbS',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن العلاقة بين البنية والوظيفة في HbA وHbS.',
      noeudCommun: 'مورّثة السلسلة β للهيموغلوبين',
      branches: [
        {
          id: 'u2-hba',
          titreAr: 'الحالة الطبيعية : HbA',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'الثلاثية GAG في الموضع 6' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-sc1', flecheAvant: 'ترجمة' },
            { kind: 'fixed', texteAr: 'بروتين كروي ذائب في الدم' },
            { kind: 'fixed', texteAr: 'كرية حمراء قرصية مرنة' },
          ],
        },
        {
          id: 'u2-hbs',
          titreAr: 'الحالة الطافرة : HbS',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'استبدال GAG بـ GTG', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-sc2', flecheAvant: 'ترجمة', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-sc3', flecheAvant: 'نقص O₂', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-sc4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-sc1', texteAr: 'حمض الغلوتاميك القطبي', estPiege: false },
        { id: 'u2-sc2', texteAr: 'حمض الفالين الكاره للماء', estPiege: false },
        { id: 'u2-sc3', texteAr: 'تجمّع ألياف HbS صلبة', estPiege: false },
        { id: 'u2-sc4', texteAr: 'كرية منجلية تسدّ الشعيرات', estPiege: false },
        {
          id: 'u2-st1',
          texteAr: 'تفكيك كامل للكروموزوم 11',
          estPiege: true,
          feedbackPiegeAr: 'فقر الدم المنجلي ناتج عن طفرة استبدال نقطية واحدة لا تفكيك صبغي.',
        },
        {
          id: 'u2-st2',
          texteAr: 'استقرار البنية بروابط ببتيدية',
          estPiege: true,
          feedbackPiegeAr: 'الروابط الببتيدية تثبّت البنية الأولية فقط؛ الفراغية تثبّتها روابط ضعيفة وجسور كبريتية.',
        },
        {
          id: 'u2-st3',
          texteAr: 'زيادة مرونة الكرية الحمراء',
          estPiege: true,
          feedbackPiegeAr: 'الألياف الصلبة تُفقد الكرية مرونتها وتحوّلها إلى شكل منجلي صلب.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يغيّر استبدال حمض أميني واحد بنية ووظيفة الهيموغلوبين.',
      introDebut: 'تتوقّف وظيفة البروتين على دقّة بنيته الفراغية، غير أنّ طفرة واحدة في مورّثة السلسلة β تغيّر مظهر الكريات الحمراء.',
      problemes: [
        'كيف يؤدّي استبدال حمض أميني واحد إلى تشوّه الكريات الحمراء وفقدان الوظيفة؟',
        'ما تأثير تغيّر درجة الـ pH على شحنة الحمض الأميني في الهجرة الكهربائية؟',
        'ما شكل الكريات الحمراء السليمة الحاملة لبروتين HbA الذائب في الدم؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي مفتوح يربط التغيّر الجزيئي بالوظيفة الخلوية.',
        'سؤال عن السلوك الشاردي للأحماض الأمينية وليس مقارنة HbA وHbS.',
        'سؤال جزئي يصف الحالة الطبيعية فقط ويهمل الطفرة وتشوّه HbS.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية : HbA',
          templateAr: 'في الحالة الطبيعية تسمح الثلاثية GAG بدمج حمض {{t1}} القطبي، فتستقرّ بنية HbA الكروية الذائبة بفضل الروابط الكيميائية المحدّدة، وتحافظ الكرية الحمراء على شكلها القرصي المرن.',
        },
        {
          etiquetteBrancheAr: 'الحالة الطافرة : HbS',
          templateAr: 'أمّا عند استبدال القاعدة فيُدمَج الحمض الأميني {{t2}} الكاره للماء، مما يسبّب عند نقص O₂ تجمّع الجزيئات كألياف صلبة وتشوّه الكرية إلى شكل {{t3}} صلب يسدّ الشعيرات.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ أيّ تغيّر في البنية الأولية يخلّ بالروابط ويُفقد {{t4}} الطبيعي للبروتين.',
      expectedBlanks: {
        t1: 'u2-tc1',
        t2: 'u2-tc2',
        t3: 'u2-tc3',
        t4: 'u2-tc4',
      },
      banqueMots: [
        { id: 'u2-tc1', texteAr: 'الغلوتاميك', estPiege: false },
        { id: 'u2-tc2', texteAr: 'الفالين', estPiege: false },
        { id: 'u2-tc3', texteAr: 'منجلي', estPiege: false },
        { id: 'u2-tc4', texteAr: 'التخصّص الوظيفي', estPiege: false },
        {
          id: 'u2-tt1',
          texteAr: 'الروابط الببتيدية',
          estPiege: true,
          feedbackPiegeAr: 'لا تكفي الروابط الببتيدية لتثبيت البنية الفراغية؛ بل الروابط الضعيفة والجسور ثنائية الكبريت.',
        },
        {
          id: 'u2-tt2',
          texteAr: 'الليزين',
          estPiege: true,
          feedbackPiegeAr: 'الليزين حمض أميني قاعدي قطبي وليس الفالين الكاره للماء المسبّب للألياف.',
        },
        {
          id: 'u2-tt3',
          texteAr: 'البنية الأولية',
          estPiege: true,
          feedbackPiegeAr: 'التخصّص الوظيفي يرتبط بالبنية الفراغية المستقرّة لا بالبنية الأولية وحدها.',
        },
      ],
    },
    regleOr: 'تغيّر الخاصّية الكيميائية لحمض أميني واحد يعيد تشكيل البنية الفراغية والوظيفة الخلوية.',
  },

  // 1) syn-u2-niveaux-structure (compartments · 8 boîtes)
  {
    id: 'syn-u2-niveaux-structure',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'مستويات البنية الفراغية للبروتين',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن تدرّج مستويات البنية الفراغية للبروتين من الأولية إلى الرابعية.',
      lienEntreCompartiments: 'انطواء السلسلة وتشكّل روابط ضعيفة',
      branches: [
        {
          id: 'u2-niv-12',
          titreAr: 'البنيتان الأولية والثانوية',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'تسلسل خطّي للأحماض الأمينية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-niv-s1', flecheAvant: 'تكثّف الوظائف' },
            { kind: 'fixed', texteAr: 'التفاف إلى حلزون α ووريقات β', flecheAvant: 'روابط هيدروجينية' },
            { kind: 'fixed', texteAr: 'تثبيت منتظم للبنية الثانوية' },
          ],
        },
        {
          id: 'u2-niv-34',
          titreAr: 'البنيتان الثالثية والرابعية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-niv-s2', flecheAvant: 'روابط الجذور R' },
            { kind: 'fixed', texteAr: 'جسور S-S وشاردية وكارهة للماء' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-niv-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-niv-s4', flecheAvant: 'لبعض البروتينات' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-niv-s1', texteAr: 'روابط ببتيدية تثبّت الأولية', estPiege: false },
        { id: 'u2-niv-s2', texteAr: 'انطواء عند مناطق الانعطاف', estPiege: false },
        { id: 'u2-niv-s3', texteAr: 'بنية ثالثية فراغية وظيفية', estPiege: false },
        { id: 'u2-niv-s4', texteAr: 'تجمّع تحت وحدات (رابعية)', estPiege: false },
        { id: 'u2-niv-t1', texteAr: 'روابط ببتيدية بين الجذور R', estPiege: true, feedbackPiegeAr: 'الرابطة الببتيدية تربط الوظائف الطرفية (-COOH و-NH₂) وليس الجذور R.' },
        { id: 'u2-niv-t2', texteAr: 'انطواء عشوائي دون روابط', estPiege: true, feedbackPiegeAr: 'الانطواء الفراغي محكوم بدقّة بتسلسل الأحماض الأمينية ونوع روابط جذورها.' },
        { id: 'u2-niv-t3', texteAr: 'بنية رابعية بسلسلة واحدة', estPiege: true, feedbackPiegeAr: 'البنية الرابعية تشترط تجمّع سلسلتين ببتيديتين (تحت وحدتين) على الأقل.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يكتسب البروتين بنيته الفراغية الوظيفية عبر مستوياته البنيوية.',
      introDebut: 'تبدأ السلسلة الببتيدية بعد الترجمة خطّيةً ثمّ تخضع لمستويات متدرّجة من الانطواء تمنح البروتين شكله الفراغي النوعي.',
      problemes: [
        'كيف يتدرّج البروتين من سلسلة خطّية أولية إلى بنية فراغية ثالثية أو رابعية؟',
        'كيف يتغيّر سلوك الحمض الأميني كهربائيًا عند وضعه في وسط حمضي أو قاعدي؟',
        'كيف يؤثّر استبدال الغلوتاميك بالفالين على ذوبان الهيموغلوبين HbS بالدم؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي تدرّج المستويات البنيوية الأربعة من السلسلة الخطّية إلى البنية الوظيفية.',
        'السؤال يخصّ الخاصّية الحمقلية للأحماض الأمينية لا مستويات البنية الفراغية.',
        'السؤال محصور في حالة فقر الدم المنجلي ولا يعالج تدرّج المستويات البنيوية عمومًا.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'البنيتان الأولية والثانوية',
          templateAr: 'تتحدّد {{t1}} بعدد ونوع وترتيب الأحماض الأمينية المرتبطة بروابط ببتيدية، ثمّ تلتفّ السلسلة موضعيًا إلى حلزونات α ووريقات β تُثبّتها الروابط {{t2}}.',
        },
        {
          etiquetteBrancheAr: 'البنيتان الثالثية والرابعية',
          templateAr: 'تنطوي السلسلة عند {{t3}} لتعطي بنية ثالثية تثبّتها جسور S-S وروابط شاردية وكارهة للماء، وقد تتجمّع عدّة تحت وحدات لتشكيل {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ البنية الفراغية الوظيفية ثمرة انطواء منظّم يتحكّم فيه التسلسل الأوّلي للأحماض الأمينية.',
      expectedBlanks: {
        t1: 'u2-niv-w1',
        t2: 'u2-niv-w2',
        t3: 'u2-niv-w3',
        t4: 'u2-niv-w4',
      },
      banqueMots: [
        { id: 'u2-niv-w1', texteAr: 'البنية الأولية', estPiege: false },
        { id: 'u2-niv-w2', texteAr: 'الهيدروجينية', estPiege: false },
        { id: 'u2-niv-w3', texteAr: 'مناطق الانعطاف', estPiege: false },
        { id: 'u2-niv-w4', texteAr: 'البنية الرابعية', estPiege: false },
        { id: 'u2-niv-wt1', texteAr: 'البنية الثانوية', estPiege: true, feedbackPiegeAr: 'التسلسل الخطّي للأحماض الأمينية بالروابط الببتيدية يحدّد البنية الأولية.' },
        { id: 'u2-niv-wt2', texteAr: 'الجسور الكبريتية', estPiege: true, feedbackPiegeAr: 'الحلزون α والوريقات β في البنية الثانوية تُثبَّت بروابط هيدروجينية.' },
        { id: 'u2-niv-wt3', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'انطواء السلسلة في الفضاء يتمّ عند مناطق الانعطاف لا عبر روابط ببتيدية جديدة.' },
      ],
    },
    regleOr: 'أولية (ببتيدية) ← ثانوية (هيدروجينية α/β) ← ثالثية (روابط الجذور R) ← رابعية (تجمّع تحت وحدات).',
  },

  // 2) syn-u2-liaisons-stabilite (compartments · 8 boîtes)
  {
    id: 'syn-u2-liaisons-stabilite',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'الروابط الكيميائية وثبات البنية الفراغية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح دور الرابطة الببتيدية وروابط الجذور R في استقرار البروتين.',
      lienEntreCompartiments: 'تفاعل الجذور الجانبية R في الفضاء',
      branches: [
        {
          id: 'u2-lia-pep',
          titreAr: 'الرابطة التكافؤية الببتيدية',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'وظيفة -COOH + وظيفة -NH₂' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-lia-s1', flecheAvant: 'تفاعل تكثّف' },
            { kind: 'fixed', texteAr: 'سلسلة خطّية محدّدة التسلسل' },
            { kind: 'fixed', texteAr: 'بقاء الجذور R حرّة للتفاعل' },
          ],
        },
        {
          id: 'u2-lia-3d',
          titreAr: 'روابط تثبيت البنية الفراغية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-lia-s2', flecheAvant: 'رابطة تكافؤية قوية' },
            { kind: 'fixed', texteAr: 'روابط شاردية بين جذور مشحونة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-lia-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-lia-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-lia-s1', texteAr: 'نزع H₂O وتشكّل -CO-NH-', estPiege: false },
        { id: 'u2-lia-s2', texteAr: 'جسور S-S بين جذري السيستين', estPiege: false },
        { id: 'u2-lia-s3', texteAr: 'تجاذب الجذور الكارهة للماء', estPiege: false },
        { id: 'u2-lia-s4', texteAr: 'ثبات بنية فراغية وموقع وظيفي', estPiege: false },
        { id: 'u2-lia-t1', texteAr: 'جسور S-S بين كلّ الأحماض', estPiege: true, feedbackPiegeAr: 'الجسور ثنائية الكبريت لا تنشأ إلا بين جذري حمضين أمينيين من نوع السيستين.' },
        { id: 'u2-lia-t2', texteAr: 'رابطة شاردية بين جذور كارهة', estPiege: true, feedbackPiegeAr: 'الروابط الشاردية تنشأ بين جذور متأينة متعاكسة الشحنة (-COO⁻ و-NH₃⁺).' },
        { id: 'u2-lia-t3', texteAr: 'هدم البنية الأولية بالانطواء', estPiege: true, feedbackPiegeAr: 'الانطواء يبني البنية الفراغية مع بقاء تسلسل البنية الأولية محفوظًا.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه دور مختلف الروابط الكيميائية في بناء وتثبيت البنية الفراغية للبروتين.',
      introDebut: 'لا تكفي الرابطة الببتيدية وحدها لإكساب البروتين شكله الفراغي الثابت، بل تتدخل روابط نوعية بين الجذور الجانبية للأحماض الأمينية.',
      problemes: [
        'كيف تتأثّر هجرة خليط من الأحماض الأمينية عند تغيير درجة pH جهاز الهجرة؟',
        'كيف تساهم الروابط الكيميائية المختلفة بين الجذور R في تثبيت البنية الفراغية للبروتين؟',
        'كيف تفقد قناة CFTR الغشائية قدرتها على نقل شوارد الكلور في التليّف الكيسي؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ تقنية الهجرة الكهربائية ولا يعالج أنواع الروابط المثبّتة للبروتين.',
        'مشكل علمي دقيق يربط تنوّع الروابط بين الجذور R بثبات البنية الفراغية.',
        'السؤال يخصّ مرض التليّف الكيسي ولا يشمل دور مختلف الروابط الكيميائية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الرابطة التكافؤية الببتيدية',
          templateAr: 'تتشكّل {{t1}} بين الوظيفة الحمضية لحمض أميني والوظيفة الأمينية للحمض الموالي مع نزع ماء، فتُبنى السلسلة الأولية وتبقى الجذور الجانبية R حرّة.',
        },
        {
          etiquetteBrancheAr: 'روابط تثبيت البنية الفراغية',
          templateAr: 'في مواضع محدّدة من السلسلة تنشأ {{t2}} القوية بين جذور السيستين، و{{t3}} بين الجذور المتأينة، إضافةً إلى الروابط الهيدروجينية وتجاذب {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يضمن تآزر الروابط التكافؤية والضعيفة استقرار البنية الفراغية الضرورية لوظيفة البروتين.',
      expectedBlanks: {
        t1: 'u2-lia-w1',
        t2: 'u2-lia-w2',
        t3: 'u2-lia-w3',
        t4: 'u2-lia-w4',
      },
      banqueMots: [
        { id: 'u2-lia-w1', texteAr: 'الرابطة الببتيدية', estPiege: false },
        { id: 'u2-lia-w2', texteAr: 'الجسور ثنائية الكبريت', estPiege: false },
        { id: 'u2-lia-w3', texteAr: 'الروابط الشاردية', estPiege: false },
        { id: 'u2-lia-w4', texteAr: 'الجذور الكارهة للماء', estPiege: false },
        { id: 'u2-lia-wt1', texteAr: 'الروابط الفوسفاتية', estPiege: true, feedbackPiegeAr: 'ترابط الأحماض الأمينية في السلسلة الأولية يتمّ بالرابطة الببتيدية لا الفوسفاتية.' },
        { id: 'u2-lia-wt2', texteAr: 'حمض الغلوتاميك', estPiege: true, feedbackPiegeAr: 'الروابط التكافؤية بين جذور السيستين تُسمّى الجسور ثنائية الكبريت.' },
        { id: 'u2-lia-wt3', texteAr: 'تحت الوحدات', estPiege: true, feedbackPiegeAr: 'الروابط بين الجذور المشحونة (-COO⁻ و-NH₃⁺) هي روابط شاردية.' },
      ],
    },
    regleOr: 'الببتيدية تبني السلسلة؛ الجسور S-S والشاردية والهيدروجينية والكارهة للماء تثبّت البنية الفراغية.',
  },

  // 3) syn-u2-amphotere-ph (parallel · 9 boîtes)
  {
    id: 'syn-u2-amphotere-ph',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'الخاصّية الحمقلية وسلوك الحمض الأميني حسب pH الوسط',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن سلوك الحمض الأميني في وسط حمضي وفي وسط قاعدي بالنسبة لـ pHi.',
      noeudCommun: 'حمض أميني متعادل (pH = pHi : شحنة 0)',
      branches: [
        {
          id: 'u2-amp-ac',
          titreAr: 'وسط حمضي (pH أقلّ من pHi)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'وفرة البروتونات H⁺ في الوسط' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-amp-s1', flecheAvant: 'سلوك قاعدي' },
            { kind: 'fixed', texteAr: 'ظهور شحنة موجبة (+)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-amp-s2' },
          ],
        },
        {
          id: 'u2-amp-ba',
          titreAr: 'وسط قاعدي (pH أكبر من pHi)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'نقص البروتونات H⁺ في الوسط' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-amp-s3', flecheAvant: 'سلوك حمضي' },
            { kind: 'fixed', texteAr: 'ظهور شحنة سالبة (−)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-amp-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-amp-s1', texteAr: 'اكتساب H⁺ على الوظيفة -NH₂', estPiege: false },
        { id: 'u2-amp-s2', texteAr: 'هجرة نحو القطب السالب (−)', estPiege: false },
        { id: 'u2-amp-s3', texteAr: 'فقدان H⁺ من الوظيفة -COOH', estPiege: false },
        { id: 'u2-amp-s4', texteAr: 'هجرة نحو القطب الموجب (+)', estPiege: false },
        { id: 'u2-amp-t1', texteAr: 'بقاء الحمض في منتصف الشريط', estPiege: true, feedbackPiegeAr: 'لا يبقى الحمض الأميني في المنتصف إلا عندما يتساوى pH الوسط مع pHi الخاصّ به.' },
        { id: 'u2-amp-t2', texteAr: 'سلوك حمضي في الوسط الحمضي', estPiege: true, feedbackPiegeAr: 'في الوسط الحمضي يكتسب الحمض الأميني H⁺ فيسلك سلوك قاعدة لا حمض.' },
        { id: 'u2-amp-t3', texteAr: 'فقدان H⁺ من -NH₂ بالوسط القاعدي', estPiege: true, feedbackPiegeAr: 'في الوسط القاعدي تتأيّن الوظيفة الحمضية (-COOH ← -COO⁻) فتظهر شحنة سالبة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يغيّر pH الوسط الشحنة الكهربائية للحمض الأميني واتّجاه هجرته.',
      introDebut: 'تمتلك الأحماض الأمينية وظيفة حمضية (-COOH) وأخرى أمينية (-NH₂) تجعل شحنتها الإجمالية حسّاسة لتغيّر درجة pH الوسط.',
      problemes: [
        'كيف تتشكّل الروابط الهيدروجينية المثبّتة للحلزون α داخل البنية الثانوية؟',
        'لماذا يستعيد إنزيم الريبونوكلياز نشاطه بعد إزالة اليوريا ومركابتوإيثانول؟',
        'كيف يتغيّر تأيّن الحمض الأميني واتّجاه هجرته الكهربائية بتغيّر pH الوسط؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ البنية الثانوية ولا يعالج تأيّن الأحماض الأمينية في الأوساط المختلفة.',
        'السؤال يتناول تجربة أنفينسن على البنية الفراغية لا الخاصّية الحمقلية.',
        'مشكل علمي دقيق يربط تغيّر pH الوسط بالتأيّن الكهربائي واتّجاه الهجرة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الوسط الحمضي (pH أقلّ من pHi)',
          templateAr: 'في الوسط الحمضي (pH أقلّ من pHi) يكتسب الحمض الأميني بروتونًا H⁺ على وظيفته الأمينية فيسلك سلوك {{t1}}، ويحمل شحنة موجبة تجعله يهاجر نحو {{t2}}.',
        },
        {
          etiquetteBrancheAr: 'الوسط القاعدي (pH أكبر من pHi)',
          templateAr: 'أمّا في الوسط القاعدي (pH أكبر من pHi) فيفقد بروتونًا H⁺ من وظيفته الكربوكسيلية فيسلك سلوك {{t3}}، فيحمل شحنة سالبة ويهاجر نحو القطب الموجب.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يفسّر وجود وظيفتين قابلتين للتأيّن {{t4}} للأحماض الأمينية عند تغيّر pH الوسط.',
      expectedBlanks: {
        t1: 'u2-amp-w1',
        t2: 'u2-amp-w2',
        t3: 'u2-amp-w3',
        t4: 'u2-amp-w4',
      },
      banqueMots: [
        { id: 'u2-amp-w1', texteAr: 'القاعدة', estPiege: false },
        { id: 'u2-amp-w2', texteAr: 'القطب السالب', estPiege: false },
        { id: 'u2-amp-w3', texteAr: 'الحمض', estPiege: false },
        { id: 'u2-amp-w4', texteAr: 'الخاصّية الحمقلية', estPiege: false },
        { id: 'u2-amp-wt1', texteAr: 'نقطة التعادل pHi', estPiege: true, feedbackPiegeAr: 'السلوك المزدوج (قاعدة في الحمضي وحمض في القاعدي) يُسمّى الخاصّية الحمقلية.' },
        { id: 'u2-amp-wt2', texteAr: 'القطب الموجب', estPiege: true, feedbackPiegeAr: 'الحمض الأميني الموجب الشحنة (pH أقلّ من pHi) يُجذب نحو القطب السالب (−).' },
        { id: 'u2-amp-wt3', texteAr: 'البنية الرابعية', estPiege: true, feedbackPiegeAr: 'هذه الخاصّية كهربائية متعلّقة بتأيّن الوظائف ولا تخصّ البنية الرابعية.' },
      ],
    },
    regleOr: 'pH أقلّ من pHi ← سلوك قاعدة (+) ← القطب السالب؛ pH أكبر من pHi ← سلوك حمض (−) ← القطب الموجب.',
  },

  // 4) syn-u2-electrophorese-aa (parallel · 9 boîtes)
  {
    id: 'syn-u2-electrophorese-aa',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'الهجرة الكهربائية وفصل الأحماض الحامضية والقاعدية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن مبدأ فصل حمض حامضي (Glu) وحمض قاعدي (Lys) بالهجرة عند pH = 6.',
      noeudCommun: 'خليط أحماض أمينية في الهجرة عند pH = 6',
      branches: [
        {
          id: 'u2-ele-glu',
          titreAr: 'حمض حامضي (Glu · pHi = 3.2)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'pH الوسط (6) أكبر من pHi (3.2)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-ele-s1', flecheAvant: 'فقدان H⁺' },
            { kind: 'fixed', texteAr: 'شحنة إجمالية سالبة (−)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-ele-s2' },
          ],
        },
        {
          id: 'u2-ele-lys',
          titreAr: 'حمض قاعدي (Lys · pHi = 9.7)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'pH الوسط (6) أصغر من pHi (9.7)' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-ele-s3', flecheAvant: 'اكتساب H⁺' },
            { kind: 'fixed', texteAr: 'شحنة إجمالية موجبة (+)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-ele-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-ele-s1', texteAr: 'تأيّن الجذر الحمضي (-COO⁻)', estPiege: false },
        { id: 'u2-ele-s2', texteAr: 'هجرة سريعة نحو القطب (+)', estPiege: false },
        { id: 'u2-ele-s3', texteAr: 'تأيّن الجذر القاعدي (-NH₃⁺)', estPiege: false },
        { id: 'u2-ele-s4', texteAr: 'هجرة سريعة نحو القطب (−)', estPiege: false },
        { id: 'u2-ele-t1', texteAr: 'بقاء Glu وLys في منتصف الشريط', estPiege: true, feedbackPiegeAr: 'لا يبقى في المنتصف عند pH = 6 إلا الحمض المتعادل الذي يقارب pHi له 6.' },
        { id: 'u2-ele-t2', texteAr: 'هجرة Glu نحو القطب السالب (−)', estPiege: true, feedbackPiegeAr: 'عند pH = 6 يحمل Glu شحنة سالبة فيُجذب نحو القطب الموجب (+) لا السالب.' },
        { id: 'u2-ele-t3', texteAr: 'تساوي الشحنة الإجمالية للحمضين', estPiege: true, feedbackPiegeAr: 'اختلاف طبيعة الجذر R بين Glu الحامضي وLys القاعدي يعطيهما شحنتين متعاكستين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف تسمح الهجرة الكهربائية عند pH = 6 بفصل Glu عن Lys.',
      introDebut: 'تُستعمل تقنية الهجرة الكهربائية لفصل خليط من الأحماض الأمينية اعتمادًا على اختلاف قيم pHi وطبيعة جذورها الجانبية.',
      problemes: [
        'كيف تسمح تقنية الهجرة الكهربائية عند pH = 6 بفصل الأحماض الحامضية عن القاعدية؟',
        'ما دور الجسور ثنائية الكبريت في الحفاظ على ثبات سلسلتي هرمون الأنسولين؟',
        'كيف تتحوّل بروتينات البريون الطبيعية إلى ألياف مطوية مقاومة للإنزيمات؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط قيمة pH = 6 بآلية فصل الأحماض الحامضية عن القاعدية.',
        'السؤال يخصّ بنية هرمون الأنسولين ولا يعالج الهجرة الكهربائية.',
        'السؤال يخصّ بروتينات البريون وليس فصل الأحماض الأمينية كهربائيًا.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحمض الحامضي Glu (pHi = 3.2)',
          templateAr: 'عند pH = 6 يكون الوسط قاعديًا مقارنةً بـ pHi الغلوتاميك (3.2)، فيتأيّن جذره الحمضي ويحمل شحنة إجمالية {{t1}} تجعله يهاجر نحو {{t2}}.',
        },
        {
          etiquetteBrancheAr: 'الحمض القاعدي Lys (pHi = 9.7)',
          templateAr: 'في المقابل يكون الوسط حمضيًا مقارنةً بـ pHi الليزين (9.7)، فيتأيّن جذره القاعدي ويحمل شحنة إجمالية {{t3}} تجعله يهاجر نحو القطب السالب.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ اختلاف {{t4}} يحدّد قيمة pHi ويسمح بفصل الأحماض الأمينية باتّجاهات متعاكسة.',
      expectedBlanks: {
        t1: 'u2-ele-w1',
        t2: 'u2-ele-w2',
        t3: 'u2-ele-w3',
        t4: 'u2-ele-w4',
      },
      banqueMots: [
        { id: 'u2-ele-w1', texteAr: 'سالبة (−)', estPiege: false },
        { id: 'u2-ele-w2', texteAr: 'القطب الموجب', estPiege: false },
        { id: 'u2-ele-w3', texteAr: 'موجبة (+)', estPiege: false },
        { id: 'u2-ele-w4', texteAr: 'طبيعة الجذر R', estPiege: false },
        { id: 'u2-ele-wt1', texteAr: 'معدومة (0)', estPiege: true, feedbackPiegeAr: 'الشحنة لا تنعدم إلا عند pH = pHi، بينما pH = 6 يبتعد كثيرًا عن 3.2 و9.7.' },
        { id: 'u2-ele-wt2', texteAr: 'الرابطة الببتيدية', estPiege: true, feedbackPiegeAr: 'العامل المميّز بين الأحماض الحامضية والقاعدية هو طبيعة الجذر الجانبي R.' },
        { id: 'u2-ele-wt3', texteAr: 'البنية الثانوية', estPiege: true, feedbackPiegeAr: 'الفصل الكهربائي هنا يجري على أحماض أمينية حرّة حسب جذورها R.' },
      ],
    },
    regleOr: 'عند pH = 6: الحامضي (Glu) سالب نحو (+)، القاعدي (Lys) موجب نحو (−)، والمتعادل يبقى قرب المنتصف.',
  },

  // 5) syn-u2-anfinsen (parallel · 9 boîtes)
  {
    id: 'syn-u2-anfinsen',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'تجربة أنفينسن على إنزيم الريبونوكلياز',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن التخريب العكسي لإنزيم الريبونوكلياز في تجربة أنفينسن.',
      noeudCommun: 'إنزيم الريبونوكلياز (4 جسور S-S · نشط)',
      branches: [
        {
          id: 'u2-anf-den',
          titreAr: 'مع اليوريا + β-مركابتوإيثانول',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'كسر الجسور S-S والروابط الضعيفة', blocage: true },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-anf-s1', blocage: true },
            { kind: 'fixed', texteAr: 'بنية أولية محفوظة دون فراغية' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-anf-s2', blocage: true },
          ],
        },
        {
          id: 'u2-anf-ren',
          titreAr: 'بعد إزالة اليوريا والمركابتوإيثانول',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'عودة الروابط الضعيفة والجسور S-S', flecheAvant: 'انطواء تلقائي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-anf-s3' },
            { kind: 'fixed', texteAr: 'تشكّل الموقع الفعّال مجدّدًا' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-anf-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-anf-s1', texteAr: 'انفتاح السلسلة وفقدان الانطواء', estPiege: false },
        { id: 'u2-anf-s2', texteAr: 'فقدان كامل للنشاط الإنزيمي', estPiege: false },
        { id: 'u2-anf-s3', texteAr: 'استعادة البنية الفراغية الأصلية', estPiege: false },
        { id: 'u2-anf-s4', texteAr: 'استعادة النشاط الإنزيمي 100%', estPiege: false },
        { id: 'u2-anf-t1', texteAr: 'كسر الروابط الببتيدية باليوريا', estPiege: true, feedbackPiegeAr: 'اليوريا وبيتا-مركابتوإيثانول يكسران الروابط الضعيفة وجسور S-S دون البنية الأولية.' },
        { id: 'u2-anf-t2', texteAr: 'فقدان النشاط بشكل غير عكسي', estPiege: true, feedbackPiegeAr: 'أثبتت تجربة أنفينسن أنّ التخريب عكسي ما دامت البنية الأولية سليمة.' },
        { id: 'u2-anf-t3', texteAr: 'إعادة تشكيل جسور S-S عشوائيًا', estPiege: true, feedbackPiegeAr: 'تُعاد الجسور S-S في مواضعها الدقيقة تلقائيًا بفضل تسلسل الأحماض الأمينية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف تثبت تجربة أنفينسن العلاقة بين البنية الأولية والفراغية والوظيفة.',
      introDebut: 'أجرى العالم أنفينسن تجربة شهيرة على إنزيم الريبونوكلياز باستعمال اليوريا وبيتا-مركابتوإيثانول لكشف محدّدات البنية الوظيفية.',
      problemes: [
        'كيف يحدّد pH الوسط اتّجاه هجرة الأحماض الأمينية في جهاز الهجرة الكهربائية؟',
        'كيف تثبت تجربة أنفينسن أنّ البنية الفراغية ووظيفة البروتين محكومتان بتسلسله الأولي؟',
        'ما الفرق البنيوي بين الميوغلوبين أحادي السلسلة والهيموغلوبين رباعي السلاسل؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الهجرة الكهربائية للأحماض الأمينية وليس تجربة أنفينسن.',
        'مشكل علمي دقيق يربط نتائج التخريب والاستعادة في تجربة أنفينسن بالتسلسل الأولي.',
        'السؤال يقارن الميوغلوبين والهيموغلوبين خارج موضوع الريبونوكلياز.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التخريب باليوريا وβ-مركابتوإيثانول',
          templateAr: 'تُسبّب إضافة المادّتين كسر {{t1}} والروابط الضعيفة فتنفتح السلسلة وتفقد {{t2}}، ممّا يؤدّي إلى فقدان النشاط الإنزيمي مع بقاء الروابط الببتيدية سليمة.',
        },
        {
          etiquetteBrancheAr: 'الاستعادة بعد إزالة المادّتين',
          templateAr: 'بعد إزالتهما، تخضع السلسلة لعملية {{t3}} يُعيد تشكيل الجسور في مواضعها الصحيحة ويسترجع الإنزيم 100% من نشاطه دون أيّ تدخّل خارجي.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ {{t4}} للأحماض الأمينية تحمل المعلومة اللازمة لتحديد البنية الفراغية والوظيفة.',
      expectedBlanks: {
        t1: 'u2-anf-w1',
        t2: 'u2-anf-w2',
        t3: 'u2-anf-w3',
        t4: 'u2-anf-w4',
      },
      banqueMots: [
        { id: 'u2-anf-w1', texteAr: 'الجسور ثنائية الكبريت', estPiege: false },
        { id: 'u2-anf-w2', texteAr: 'البنية الفراغية', estPiege: false },
        { id: 'u2-anf-w3', texteAr: 'انطواء تلقائي', estPiege: false },
        { id: 'u2-anf-w4', texteAr: 'البنية الأولية', estPiege: false },
        { id: 'u2-anf-wt1', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'اليوريا ومركابتوإيثانول لا يكسران الروابط الببتيدية، وإلا لما أمكن الانطواء مجدّدًا.' },
        { id: 'u2-anf-wt2', texteAr: 'تخريب حراري دائم', estPiege: true, feedbackPiegeAr: 'إزالة المادّتين تسمح بانطواء تلقائي عكسي لا بتخريب دائم.' },
        { id: 'u2-anf-wt3', texteAr: 'البنية الرابعية', estPiege: true, feedbackPiegeAr: 'الريبونوكلياز سلسلة واحدة، والمحدّد لبنيته الفراغية هو البنية الأولية.' },
      ],
    },
    regleOr: 'اليوريا تفكّك الروابط الضعيفة وβ-مركابتوإيثانول يكسر جسور S-S؛ عودة النشاط تثبت أنّ الأولية تتحكّم بالفراغية.',
  },

  // 6) syn-u2-cftr-mucoviscidose (parallel · 9 boîtes)
  {
    id: 'syn-u2-cftr-mucoviscidose',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'قناة CFTR وحذف الفينيل ألانين 508 (التليّف الكيسي)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن بنية ووظيفة قناة CFTR السليمة والطافرة في التليّف الكيسي.',
      noeudCommun: 'مورّثة قناة الكلور الغشائية CFTR',
      branches: [
        {
          id: 'u2-cftr-norm',
          titreAr: 'قناة CFTR طبيعية',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'وجود الفينيل ألانين بموضع 508' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-cftr-s1' },
            { kind: 'fixed', texteAr: 'خروج طبيعي لشوارد Cl⁻ والماء' },
            { kind: 'fixed', texteAr: 'مخاط رئوي سائل يسهل طرحه' },
          ],
        },
        {
          id: 'u2-cftr-mut',
          titreAr: 'طفرة حذف (مرض التليّف الكيسي)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'حذف ثلاثية الحمض Phe508', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-cftr-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-cftr-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-cftr-s4', flecheAvant: 'احتباس Cl⁻', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-cftr-s1', texteAr: 'انطواء سليم وقناة غشائية نشطة', estPiege: false },
        { id: 'u2-cftr-s2', texteAr: 'خلل انطواء وبنية فراغية شاذّة', estPiege: false },
        { id: 'u2-cftr-s3', texteAr: 'تفكيك القناة قبل بلوغ الغشاء', estPiege: false },
        { id: 'u2-cftr-s4', texteAr: 'انسداد المسالك بمخاط لزج', estPiege: false },
        { id: 'u2-cftr-t1', texteAr: 'زيادة إفراز Cl⁻ نحو الخارج', estPiege: true, feedbackPiegeAr: 'في التليّف الكيسي ينعدم خروج Cl⁻ عبر الغشاء فتزداد لزوجة المخاط.' },
        { id: 'u2-cftr-t2', texteAr: 'طفرة صامتة لا تغيّر القناة', estPiege: true, feedbackPiegeAr: 'حذف Phe508 يخلّ بالبنية الفراغية لقناة CFTR ويُفقدها وظيفتها.' },
        { id: 'u2-cftr-t3', texteAr: 'تحوّل القناة إلى إنزيم محلّل', estPiege: true, feedbackPiegeAr: 'البروتين الطافر يفقد انطواءه السليم ويُفكّك داخل الخلية ولا يتحوّل لإنزيم.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يسبّب حذف حمض أميني واحد في قناة CFTR مرض التليّف الكيسي.',
      introDebut: 'التليّف الكيسي مرض وراثي ينجم في أغلب حالاته عن غياب حمض أميني واحد من بروتين القناة الغشائية CFTR المكوّن من 1480 حمضًا.',
      problemes: [
        'كيف يغيّر إنزيم الريبونوكلياز بنيته عند إضافة اليوريا وبيتا-مركابتوإيثانول؟',
        'ما دور الروابط الهيدروجينية في استقرار الحلزون α داخل البنية الثانوية؟',
        'كيف يؤدّي حذف حمض أميني واحد في بروتين CFTR إلى فقدان وظيفته وظهور التليّف الكيسي؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ تجربة أنفينسن على الريبونوكلياز وليس قناة CFTR.',
        'السؤال محصور في البنية الثانوية ولا يعالج أثر طفرة CFTR.',
        'مشكل علمي دقيق يربط حذف حمض أميني واحد بتغيّر بنية CFTR وظهور المرض.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'قناة CFTR الطبيعية',
          templateAr: 'في الحالة الطبيعية يضمن وجود حمض {{t1}} انطواءً سليمًا لبروتين CFTR، فيتوضّع في الغشاء ويسمح بخروج شوارد Cl⁻ والماء ليبقى المخاط سائلًا.',
        },
        {
          etiquetteBrancheAr: 'طفرة التليّف الكيسي',
          templateAr: 'عند حذف هذا الحمض الأميني تختلّ {{t2}} للقناة فتتعرّف عليها الخلية كبروتين غير طبيعي وتفكّكها، ممّا يمنع خروج {{t3}} ويجعل المخاط لزجًا يسدّ المسالك.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ غياب حمض أميني واحد كافٍ لإخلال البنية الفراغية وإفقاد البروتين {{t4}}.',
      expectedBlanks: {
        t1: 'u2-cftr-w1',
        t2: 'u2-cftr-w2',
        t3: 'u2-cftr-w3',
        t4: 'u2-cftr-w4',
      },
      banqueMots: [
        { id: 'u2-cftr-w1', texteAr: 'الفينيل ألانين 508', estPiege: false },
        { id: 'u2-cftr-w2', texteAr: 'البنية الفراغية', estPiege: false },
        { id: 'u2-cftr-w3', texteAr: 'شوارد Cl⁻', estPiege: false },
        { id: 'u2-cftr-w4', texteAr: 'التخصّص الوظيفي', estPiege: false },
        { id: 'u2-cftr-wt1', texteAr: 'الغلوتاميك 6', estPiege: true, feedbackPiegeAr: 'الموضع السادس يخصّ HbA/HbS؛ أمّا التليّف الكيسي فيخصّ حذف الفينيل ألانين 508.' },
        { id: 'u2-cftr-wt2', texteAr: 'شوارد Na⁺', estPiege: true, feedbackPiegeAr: 'قناة CFTR قناة نوعية لخروج شوارد الكلور Cl⁻ عبر غشاء الخلايا الطلائية.' },
        { id: 'u2-cftr-wt3', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'الخلل المسبّب لتفكيك القناة قبل بلوغ الغشاء هو تغيّر بنيتها الفراغية.' },
      ],
    },
    regleOr: 'حذف Phe508 في CFTR ← خلل انطواء ← تفكيك القناة قبل الغشاء ← احتباس Cl⁻ ← مخاط لزج.',
  },

  // 7) syn-u2-prion (parallel · 9 boîtes)
  {
    id: 'syn-u2-prion',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'بروتين البريون PrPc وPrPsc (تغيّر الانطواء الفراغي)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن البنية الفراغية وخصائص البريون الطبيعي PrPc والممرض PrPsc.',
      noeudCommun: 'بروتين البريون (نفس التسلسل الأولي تمامًا)',
      branches: [
        {
          id: 'u2-pri-norm',
          titreAr: 'البريون الطبيعي (PrPc)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'غالبية البنية حلزونات α' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-pri-s1' },
            { kind: 'fixed', texteAr: 'أداء وظيفة خلوية طبيعية' },
            { kind: 'fixed', texteAr: 'سلامة النسيج العصبي الدماغي' },
          ],
        },
        {
          id: 'u2-pri-bad',
          titreAr: 'البريون الممرض (PrPsc)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحوّل الانطواء إلى وريقات β', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-pri-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-pri-s3', flecheAvant: 'عدوى بنيوية', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-pri-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-pri-s1', texteAr: 'بروتين ذائب حسّاس للإنزيمات', estPiege: false },
        { id: 'u2-pri-s2', texteAr: 'تجمّع ليفي غير ذائب ومقاوم', estPiege: false },
        { id: 'u2-pri-s3', texteAr: 'تحفيز تحوّل PrPc إلى PrPsc', estPiege: false },
        { id: 'u2-pri-s4', texteAr: 'تلف عصبي (اعتلال دماغي إسفنجي)', estPiege: false },
        { id: 'u2-pri-t1', texteAr: 'طفرة في مورّثة البريون PrP', estPiege: true, feedbackPiegeAr: 'يمتلك PrPc وPrPsc نفس التسلسل الأولي؛ الاختلاف يقع في الانطواء الفراغي (α ← β).' },
        { id: 'u2-pri-t2', texteAr: 'تفكّك سريع بإنزيمات البروتياز', estPiege: true, feedbackPiegeAr: 'عكس الطبيعي، يتميّز PrPsc الغني بالوريقات β بمقاومة شديدة للإنزيمات المحلّلة.' },
        { id: 'u2-pri-t3', texteAr: 'زيادة نسبة الحلزونات α في PrPsc', estPiege: true, feedbackPiegeAr: 'التحوّل المرضي يزيد نسبة الوريقات المطوية β على حساب الحلزونات α.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يصبح البريون ممرضًا رغم تطابق تسلسله الأولي مع البريون الطبيعي.',
      introDebut: 'يمتلك البريون الطبيعي PrPc والبريون الممرض PrPsc نفس عدد ونوع وترتيب الأحماض الأمينية، لكنّ خصائصهما الفيزيائية والحيوية متناقضة.',
      problemes: [
        'كيف يغيّر تحوّل البنية الفراغية لبروتين البريون خصائصه رغم تشابه تسلسله الأولي؟',
        'كيف تفصل الهجرة الكهربائية بين الأحماض الأمينية الحامضية والقاعدية عند pH محايد؟',
        'لماذا يحتاج الهيموغلوبين إلى أربع تحت وحدات لأداء وظيفة نقل غاز الأكسجين؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يطرح مفارقة تطابق التسلسل الأولي مع اختلاف البنية والخصائص.',
        'السؤال يخصّ الهجرة الكهربائية ولا يتناول بروتينات البريون.',
        'السؤال يخصّ البنية الرابعية للهيموغلوبين خارج موضوع البريون.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'البريون الطبيعي PrPc',
          templateAr: 'في الحالة السليمة تسود {{t1}} في بنية PrPc، فيكون البروتين ذائبًا وسهل التفكيك بالإنزيمات، محافظًا على سلامة الخلايا العصبية.',
        },
        {
          etiquetteBrancheAr: 'البريون الممرض PrPsc',
          templateAr: 'عند تحوّل انطوائه إلى {{t2}} يصبح PrPsc غير ذائب ومقاومًا لإنزيمات {{t3}}، فيتجمّع في ألياف سامّة ويحفّز تحوّل PrPc السليم متسبّبًا في تلف الدماغ.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تغيّر {{t4}} وحده، دون تغيّر البنية الأولية، يبدّل تمامًا خصائص البروتين ووظيفته.',
      expectedBlanks: {
        t1: 'u2-pri-w1',
        t2: 'u2-pri-w2',
        t3: 'u2-pri-w3',
        t4: 'u2-pri-w4',
      },
      banqueMots: [
        { id: 'u2-pri-w1', texteAr: 'الحلزونات α', estPiege: false },
        { id: 'u2-pri-w2', texteAr: 'الوريقات المطوية β', estPiege: false },
        { id: 'u2-pri-w3', texteAr: 'البروتياز', estPiege: false },
        { id: 'u2-pri-w4', texteAr: 'الانطواء الفراغي', estPiege: false },
        { id: 'u2-pri-wt1', texteAr: 'البنية الأولية', estPiege: true, feedbackPiegeAr: 'البنية الأولية متطابقة بين الشكلين؛ التغيّر الممرض يحدث في الانطواء الفراغي.' },
        { id: 'u2-pri-wt2', texteAr: 'الجسور الكبريتية', estPiege: true, feedbackPiegeAr: 'التحوّل المميّز لـ PrPsc هو ارتفاع نسبة الوريقات المطوية β على حساب حلزونات α.' },
        { id: 'u2-pri-wt3', texteAr: 'مناطق الانعطاف', estPiege: true, feedbackPiegeAr: 'الإنزيمات المحلّلة للبروتينات التي يقاومها PrPsc هي إنزيمات البروتياز.' },
      ],
    },
    regleOr: 'PrPc (حلزونات α، ذائب) ⇄ PrPsc (وريقات β، مقاوم للبروتياز): دليل قاطع على أنّ الشكل الفراغي يحدّد الوظيفة.',
  },

  // 8) syn-u2-insuline-ponts (compartments · 8 boîtes)
  {
    id: 'syn-u2-insuline-ponts',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'نضج الأنسولين ودور الجسور ثنائية الكبريت',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن نضج طليعة الأنسولين ودور الجسور S-S في بنيته الوظيفية.',
      lienEntreCompartiments: 'تشكّل 3 جسور S-S وإزالة الببتيد C',
      branches: [
        {
          id: 'u2-ins-pro',
          titreAr: 'طليعة الأنسولين (سلسلة واحدة غير نشطة)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'سلسلة ببتيدية أولية طويلة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-ins-s1' },
            { kind: 'fixed', texteAr: 'تشكّل جسر داخل A وجسرين A-B' },
            { kind: 'fixed', texteAr: 'تثبيت البنية قبل قصّ الببتيد C' },
          ],
        },
        {
          id: 'u2-ins-mat',
          titreAr: 'الأنسولين الناضج (سلسلتان A وB)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-ins-s2', flecheAvant: 'نضج وظيفي' },
            { kind: 'fixed', texteAr: 'ارتباط A وB بجسرين ثنائيي كبريت' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-ins-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-ins-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-ins-s1', texteAr: 'تقارب جذور السيستين بالانطواء', estPiege: false },
        { id: 'u2-ins-s2', texteAr: 'حذف الببتيد C إنزيميًا', estPiege: false },
        { id: 'u2-ins-s3', texteAr: 'بنية فراغية متكاملة مع المستقبل', estPiege: false },
        { id: 'u2-ins-s4', texteAr: 'تنظيم نسبة السكّر في الدم', estPiege: false },
        { id: 'u2-ins-t1', texteAr: 'ربط A وB بروابط ببتيدية', estPiege: true, feedbackPiegeAr: 'السلسلتان A وB في الأنسولين الناضج مرتبطتان بجسرين ثنائيي كبريت لا بروابط ببتيدية.' },
        { id: 'u2-ins-t2', texteAr: 'نشاط الأنسولين رغم كسر جسور S-S', estPiege: true, feedbackPiegeAr: 'كسر الجسور S-S يفصل السلسلتين A وB ويُفقد الأنسولين بنيته ووظيفته.' },
        { id: 'u2-ins-t3', texteAr: 'عدم احتواء الأنسولين على سيستين', estPiege: true, feedbackPiegeAr: 'وجود أحماض السيستين ضروري لتشكيل الجسور الثلاثة ثنائية الكبريت في الأنسولين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا توضّح فيه كيف تكتسب جزيئة الأنسولين بنيتها الفراغية الوظيفية انطلاقًا من طليعة الأنسولين.',
      introDebut: 'يُركَّب هرمون الأنسولين في البداية كسلسلة واحدة غير نشطة تُسمّى طليعة الأنسولين قبل أن يتحوّل إلى هرمون فعّال من سلسلتين.',
      problemes: [
        'ما أثر تغيّر pH الوسط على شحنة الأحماض الأمينية القاعدية مثل الليزين؟',
        'كيف تساهم الجسور ثنائية الكبريت ونضج طليعة الأنسولين في اكتسابه بنيته الوظيفية؟',
        'كيف يؤدّي حذف الفينيل ألانين 508 إلى تعطّل قناة Cl⁻ في خلايا الرئة؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ تأيّن الليزين حسب pH الوسط ولا يتناول نضج الأنسولين.',
        'مشكل علمي دقيق يربط دور الجسور ثنائية الكبريت وإزالة الببتيد C بوظيفة الأنسولين.',
        'السؤال يخصّ قناة CFTR في التليّف الكيسي لا هرمون الأنسولين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'طليعة الأنسولين وتشكّل الجسور',
          templateAr: 'تنطوي طليعة الأنسولين لتتقارب جذور أحماض {{t1}} فتنشأ ثلاثة {{t2}} (جسر داخل A وجسران بين A وB) تثبّت التوضّع الفراغي الدقيق للسلسلتين.',
        },
        {
          etiquetteBrancheAr: 'الأنسولين الناضج والوظيفة',
          templateAr: 'يُحذَف {{t3}} إنزيميًا فتبقى السلسلتان A وB متماسكتين بفضل الجسور الكبريتية، ممّا يمنح الهرمون {{t4}} تتكامل مع مستقبله الغشائي لتنظيم التحلّون.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الجسور ثنائية الكبريت شرط أساسي لثبات الأنسولين الناضج وأداء وظيفته الهرمونية.',
      expectedBlanks: {
        t1: 'u2-ins-w1',
        t2: 'u2-ins-w2',
        t3: 'u2-ins-w3',
        t4: 'u2-ins-w4',
      },
      banqueMots: [
        { id: 'u2-ins-w1', texteAr: 'السيستين', estPiege: false },
        { id: 'u2-ins-w2', texteAr: 'جسور ثنائية الكبريت', estPiege: false },
        { id: 'u2-ins-w3', texteAr: 'الببتيد C', estPiege: false },
        { id: 'u2-ins-w4', texteAr: 'بنية فراغية وظيفية', estPiege: false },
        { id: 'u2-ins-wt1', texteAr: 'الفالين', estPiege: true, feedbackPiegeAr: 'الحمض الأميني الحاوي على الكبريت والمشكّل لجسور S-S هو السيستين لا الفالين.' },
        { id: 'u2-ins-wt2', texteAr: 'روابط ببتيدية', estPiege: true, feedbackPiegeAr: 'بعد قصّ الببتيد C ترتبط A وB بجسور ثنائية الكبريت لا بروابط ببتيدية.' },
        { id: 'u2-ins-wt3', texteAr: 'وريقات β', estPiege: true, feedbackPiegeAr: 'القطعة المحذوفة لتحويل طليعة الأنسولين إلى أنسولين ناضج هي الببتيد C.' },
      ],
    },
    regleOr: 'الأنسولين الناضج: سلسلتان A وB مرتبطتان بجسرين S-S (+ جسر داخل A) بعد قصّ الببتيد C.',
  },

  // 9) syn-u2-myoglobine-hemoglobine (parallel · 9 boîtes)
  {
    id: 'syn-u2-myoglobine-hemoglobine',
    unitId: 'u2',
    uniteLabel: 'البنية والوظيفة',
    titreCourt: 'المقارنة بين الميوغلوبين (ثالثية) والهيموغلوبين (رابعية)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن البنية الثالثية للميوغلوبين بالبنية الرابعية للهيموغلوبين.',
      noeudCommun: 'بروتينات كروية حاملة للهيم لنقل وتخزين O₂',
      branches: [
        {
          id: 'u2-mh-myo',
          titreAr: 'الميوغلوبين (بنية ثالثية)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'سلسلة ببتيدية واحدة (153 AA)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u2-mh-s1' },
            { kind: 'fixed', texteAr: 'جيب كاره للماء يضمّ هيمًا واحدًا' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u2-mh-s2' },
          ],
        },
        {
          id: 'u2-mh-hb',
          titreAr: 'الهيموغلوبين (بنية رابعية)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'أربع تحت وحدات (2α و2β)' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u2-mh-s3' },
            { kind: 'fixed', texteAr: 'أربع مجموعات هيم لربط 4 O₂' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u2-mh-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u2-mh-s1', texteAr: '8 حلزونات α ومناطق انعطاف', estPiege: false },
        { id: 'u2-mh-s2', texteAr: 'تخزين O₂ داخل الألياف العضلية', estPiege: false },
        { id: 'u2-mh-s3', texteAr: 'تجمّعها بروابط ضعيفة غير تكافؤية', estPiege: false },
        { id: 'u2-mh-s4', texteAr: 'نقل تعاوني لـ O₂ في الدم', estPiege: false },
        { id: 'u2-mh-t1', texteAr: 'ربط تحت الوحدات بروابط ببتيدية', estPiege: true, feedbackPiegeAr: 'تحت الوحدات في البنية الرابعية تتجمّع بروابط ضعيفة لا بروابط ببتيدية.' },
        { id: 'u2-mh-t2', texteAr: 'امتلاك الميوغلوبين بنية رابعية', estPiege: true, feedbackPiegeAr: 'الميوغلوبين يتكوّن من سلسلة واحدة لذا يقف عند مستوى البنية الثالثية.' },
        { id: 'u2-mh-t3', texteAr: 'حمل الهيموغلوبين جزيئة O₂ واحدة', estPiege: true, feedbackPiegeAr: 'الهيموغلوبين يضمّ 4 تحت وحدات بـ 4 مجموعات هيم فيربط حتى 4 جزيئات O₂.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين البنية الثالثية للميوغلوبين والبنية الرابعية للهيموغلوبين وعلاقتها بوظيفتهما.',
      introDebut: 'يشترك الميوغلوبين والهيموغلوبين في الارتباط بغاز الأكسجين عبر مجموعة الهيم، لكنّهما يختلفان في مستوى البنية الفراغية ودورهما الفيزيولوجي.',
      problemes: [
        'لماذا يُفقد التسخين المرتفع أو اليوريا نشاط إنزيم الريبونوكلياز في المخبر؟',
        'كيف تساهم الخاصّية الحمقلية في تثبيت درجة pH السوائل الحيوية بالخلية؟',
        'ما الفرق البنيوي بين ثالثية الميوغلوبين ورابعية الهيموغلوبين وكيف ينعكس وظيفيًا؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ تخريب إنزيم الريبونوكلياز وليس المقارنة بين الميوغلوبين والهيموغلوبين.',
        'السؤال يخصّ الخاصّية الحمقلية ولا يعالج الفرق بين البنية الثالثية والرابعية.',
        'مشكل علمي دقيق يقارن المستوى البنيوي للبروتينين ويربطه بوظيفتهما مع O₂.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الميوغلوبين (بنية ثالثية)',
          templateAr: 'يتكوّن الميوغلوبين من سلسلة ببتيدية واحدة تقف عند مستوى {{t1}}، حيث تنطوي 8 حلزونات α عند {{t2}} لتشكّل جيبًا يحمل هيمًا واحدًا لتخزين O₂ بالعضلة.',
        },
        {
          etiquetteBrancheAr: 'الهيموغلوبين (بنية رابعية)',
          templateAr: 'أمّا الهيموغلوبين فيبلغ مستوى {{t3}} بتجمّع أربع تحت وحدات (2α و2β) عبر {{t4}}، ممّا يتيح ربط 4 جزيئات O₂ ونقلها تعاونيًا عبر الدم.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تجمّع تحت الوحدات في البنية الرابعية يمنح الهيموغلوبين كفاءة عالية في النقل مقارنةً بتخزين الميوغلوبين.',
      expectedBlanks: {
        t1: 'u2-mh-w1',
        t2: 'u2-mh-w2',
        t3: 'u2-mh-w3',
        t4: 'u2-mh-w4',
      },
      banqueMots: [
        { id: 'u2-mh-w1', texteAr: 'البنية الثالثية', estPiege: false },
        { id: 'u2-mh-w2', texteAr: 'مناطق الانعطاف', estPiege: false },
        { id: 'u2-mh-w3', texteAr: 'البنية الرابعية', estPiege: false },
        { id: 'u2-mh-w4', texteAr: 'روابط ضعيفة', estPiege: false },
        { id: 'u2-mh-wt1', texteAr: 'البنية الثانوية', estPiege: true, feedbackPiegeAr: 'الميوغلوبين سلسلة واحدة مطوية فراغيًا في مستوى البنية الثالثية لا الثانوية.' },
        { id: 'u2-mh-wt2', texteAr: 'روابط ببتيدية', estPiege: true, feedbackPiegeAr: 'تحت الوحدات الأربع في الهيموغلوبين ترتبط فيما بينها بروابط ضعيفة غير تكافؤية.' },
        { id: 'u2-mh-wt3', texteAr: 'الببتيد C', estPiege: true, feedbackPiegeAr: 'الطيّ بين الحلزونات α يحدث عند مناطق الانعطاف وليس بفضل الببتيد C.' },
      ],
    },
    regleOr: 'الميوغلوبين = سلسلة واحدة (ثالثية، تخزين O₂)؛ الهيموغلوبين = 4 تحت وحدات بروابط ضعيفة (رابعية، نقل O₂).',
  },
];
