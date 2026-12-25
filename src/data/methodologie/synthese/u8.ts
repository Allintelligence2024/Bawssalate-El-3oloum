// src/data/methodologie/synthese/u8.ts
// تحدّيات الوحدة U8 «وحدة إثرائية: توظيف المكتسبات الطاقوية» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (6/6).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U8_DEFIS: readonly DefiSynthese[] = [
  // ── U8 · توظيف المكتسبات الطاقوية (parallel) ───────────────────────────────
  {
    id: 'syn-u8-respiration-fermentation',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'التنفّس (38 ATP) مقابل التخمّر (2 ATP)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الهدم الكلّي في التنفّس والهدم الجزئي في التخمّر.',
      noeudCommun: 'الغلوكوز في الهيولى ← التحلّل السكري',
      branches: [
        {
          id: 'u8-aero',
          titreAr: 'وسط هوائي : تنفّس خلوي',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول البيروفيك للميتوكوندري' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-sc1', flecheAvant: 'بوجود O₂' },
            { kind: 'fixed', texteAr: 'نواتج معدنية: CO₂ + H₂O' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-sc2' },
          ],
        },
        {
          id: 'u8-anaero',
          titreAr: 'وسط لاهوائي : تخمّر',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'بقاء التفاعل في الهيولى', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-sc3', flecheAvant: 'غياب O₂', blocage: true },
            { kind: 'fixed', texteAr: 'حمض اللبن أو إيثانول + CO₂' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-sc4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-sc1', texteAr: 'هدم كلّي للغلوكوز', estPiege: false },
        { id: 'u8-sc2', texteAr: 'مردود عالٍ: 38 ATP', estPiege: false },
        { id: 'u8-sc3', texteAr: 'هدم جزئي للغلوكوز', estPiege: false },
        { id: 'u8-sc4', texteAr: 'مردود ضعيف: 2 ATP', estPiege: false },
        {
          id: 'u8-st1',
          texteAr: 'إنتاج 38 ATP في التخمّر',
          estPiege: true,
          feedbackPiegeAr: 'التخمّر ينتج 2 ATP فقط لأنّه هدم جزئي للمادة العضوية.',
        },
        {
          id: 'u8-st2',
          texteAr: 'هدم كلّي دون استهلاك O₂',
          estPiege: true,
          feedbackPiegeAr: 'الهدم الكلّي يتطلّب وجود O₂ داخل الميتوكوندري.',
        },
        {
          id: 'u8-st3',
          texteAr: 'حدوث التخمّر داخل الميتوكوندري',
          estPiege: true,
          feedbackPiegeAr: 'التخمّر يقع في الهيولى فقط دون تدخّل الميتوكوندري.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه الحصيلة الطاقوية للتنفّس والتخمّر حسب توفّر O₂.',
      introDebut: 'تشترك كلّ الخلايا الحيّة في مرحلة التحلّل السكري بالهيولى، غير أنّ مصير البيروفيك يختلف باختلاف توفّر O₂ في الوسط.',
      problemes: [
        'لماذا يفوق المردود الطاقوي للتنفّس الخلوي نظيره في التخمّر عند هدم الغلوكوز؟',
        'كيف يرتبط مسار التركيب الضوئي في الصانعة بتوفّر الغلوكوز داخل الخلية؟',
        'ما نواتج الهدم الجزئي للغلوكوز عند غياب الأكسجين داخل الهيولى؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي مقارن يربط وجود/غياب O₂ بالمردود الطاقوي.',
        'سؤال عن التركيب الضوئي وليس مقارنة الحصيلة الطاقوية للتنفّس والتخمّر.',
        'سؤال جزئي يتناول التخمّر فقط دون المقارنة بمردود التنفّس.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الوسط الهوائي : التنفّس',
          templateAr: 'في وجود O₂ يخضع البيروفيك لعملية {{t1}} داخل الميتوكوندري فيُطرح CO₂ والماء، وتصل الحصيلة الطاقوية المرتفعة إلى {{t2}} لكلّ مول غلوكوز.',
        },
        {
          etiquetteBrancheAr: 'الوسط اللاهوائي : التخمّر',
          templateAr: 'أمّا في غياب O₂ فيقتصر التفاعل على {{t3}} في الهيولى ينتج عنه {{t4}} أو الإيثانول مع طاقة محدودة تبلغ 2 ATP فقط.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ بقاء جزء من الطاقة داخل الناتج العضوي في التخمّر يفسّر ضعف مردوده مقارنةً بالتنفّس.',
      expectedBlanks: {
        t1: 'u8-tc1',
        t2: 'u8-tc2',
        t3: 'u8-tc3',
        t4: 'u8-tc4',
      },
      banqueMots: [
        { id: 'u8-tc1', texteAr: 'هدم كلّي', estPiege: false },
        { id: 'u8-tc2', texteAr: '38 ATP', estPiege: false },
        { id: 'u8-tc3', texteAr: 'هدم جزئي', estPiege: false },
        { id: 'u8-tc4', texteAr: 'حمض اللبن', estPiege: false },
        {
          id: 'u8-tt1',
          texteAr: 'تنفّس لا هوائي',
          estPiege: true,
          feedbackPiegeAr: 'في وجود O₂ يحدث تنفّس هوائي بهدم كلّي للغلوكوز لا تنفّس لا هوائي.',
        },
        {
          id: 'u8-tt2',
          texteAr: '2 ATP',
          estPiege: true,
          feedbackPiegeAr: 'قيمة 2 ATP تخصّ التخمّر لا الحصيلة الكاملة للتنفّس الهوائي.',
        },
        {
          id: 'u8-tt3',
          texteAr: 'حمض البيروفيك',
          estPiege: true,
          feedbackPiegeAr: 'حمض البيروفيك ناتج وسطي للتحلّل السكري، أمّا التخمّر اللبني فينتج حمض اللبن.',
        },
      ],
    },
    regleOr: 'الهدم الكلّي في التنفّس يعطي 38 ATP؛ الهدم الجزئي في التخمّر يعطي 2 ATP وحمض اللبن.',
  },

  // 1) syn-u8-fermentation-alcoolique (parallel · 9 boîtes)
  {
    id: 'syn-u8-fermentation-alcoolique',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'الخميرة في الوسط الهوائي مقابل التخمّر الكحولي',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن نمط حياة خميرة الخبز ونموّها في الوسط الهوائي والوسط اللاهوائي.',
      noeudCommun: 'خلايا خميرة الخبز + غلوكوز',
      branches: [
        {
          id: 'u8-alc-aer',
          titreAr: 'وسط هوائي (تنفّس خلوي)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'ميتوكوندريات نامية وكثيرة الأعراف' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-alc-s1' },
            { kind: 'fixed', texteAr: 'تكاثر سريع وكتلة حيوية كبيرة' },
            { kind: 'fixed', texteAr: 'نواتج معدنية: CO₂ + H₂O' },
          ],
        },
        {
          id: 'u8-alc-ana',
          titreAr: 'وسط لاهوائي (تخمّر كحولي)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ميتوكوندريات قليلة وضامرة', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-alc-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-alc-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-alc-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-alc-s1', texteAr: 'هدم كلّي للغلوكوز ← 38 ATP', estPiege: false },
        { id: 'u8-alc-s2', texteAr: 'هدم جزئي للغلوكوز ← 2 ATP', estPiege: false },
        { id: 'u8-alc-s3', texteAr: 'إنتاج إيثانول + CO₂ في الوسط', estPiege: false },
        { id: 'u8-alc-s4', texteAr: 'تكاثر بطيء وكتلة حيوية ضعيفة', estPiege: false },
        { id: 'u8-alc-t1', texteAr: 'إنتاج الإيثانول بوجود O₂', estPiege: true, feedbackPiegeAr: 'في وجود O₂ تهدم الخميرة الغلوكوز كلّيًا إلى CO₂ وماء دون إنتاج الإيثانول.' },
        { id: 'u8-alc-t2', texteAr: 'تكاثر أسرع في الوسط اللاهوائي', estPiege: true, feedbackPiegeAr: 'المردود الضعيف للتخمّر (2 ATP) يعطي تكاثرًا أبطأ وكتلة حيوية أقلّ بكثير.' },
        { id: 'u8-alc-t3', texteAr: 'تطوّر الميتوكوندري في التخمّر', estPiege: true, feedbackPiegeAr: 'في غياب O₂ تكون الميتوكوندريات قليلة وضامرة الأعراف لأنّ التخمّر هيولي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه اختلاف سرعة تكاثر الخميرة وبنيتها الخلوية بين الوسط الهوائي واللاهوائي.',
      introDebut: 'تستطيع خميرة الخبز التكاثر في وجود الأكسجين وفي غيابه، غير أنّ الكتلة الحيوية المتشكّلة ونموّ الميتوكوندريات يختلفان بوضوح بين الوسطين.',
      problemes: [
        'كيف يفسّر اختلاف المسار الأيضي تفاوت تكاثر الخميرة ونموّ عضياتها بين الهوائي واللاهوائي؟',
        'كيف تتكامل الصانعة الخضراء والميتوكوندري في تبادل الغازات والمادة داخل الخلية النباتية؟',
        'لماذا يؤدّي تراكم حمض اللبن أثناء المجهود العضلي المكثّف إلى ظهور التعب العضلي السريع؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط نوع المسار الأيضي ببنية العضيات ومردود التكاثر في الوسطين.',
        'السؤال يخصّ التكامل بين الصانعة والميتوكوندري لا نمط حياة الخميرة.',
        'السؤال يخصّ التخمّر اللبني العضلي وليس التخمّر الكحولي عند الخميرة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الوسط الهوائي (التنفّس الخلوي)',
          templateAr: 'في وجود O₂ تمتلك الخميرة {{t1}} غنية بالأعراف وتُجري هدمًا كلّيًا للغلوكوز إلى نواتج معدنية بمردود عالٍ ({{t2}}) يسمح بتكاثر سريع وكتلة حيوية كبيرة.',
        },
        {
          etiquetteBrancheAr: 'الوسط اللاهوائي (التخمّر الكحولي)',
          templateAr: 'أمّا في غياب O₂ فتضمر الميتوكوندريات وتكتفي الخلية بـ {{t3}} في الهيولى يطرح {{t4}} وCO₂ بمردود ضعيف (2 ATP)، ممّا يفسّر بطء تكاثرها.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ اختلاف البنية الميتوكوندرية والمردود الطاقوي يفسّر الفارق الكبير في نموّ الخميرة بين الوسطين.',
      expectedBlanks: {
        t1: 'u8-alc-w1',
        t2: 'u8-alc-w2',
        t3: 'u8-alc-w3',
        t4: 'u8-alc-w4',
      },
      banqueMots: [
        { id: 'u8-alc-w1', texteAr: 'ميتوكوندريات نامية', estPiege: false },
        { id: 'u8-alc-w2', texteAr: '38 ATP', estPiege: false },
        { id: 'u8-alc-w3', texteAr: 'التخمّر الكحولي', estPiege: false },
        { id: 'u8-alc-w4', texteAr: 'الإيثانول', estPiege: false },
        { id: 'u8-alc-wt1', texteAr: 'حمض اللبن', estPiege: true, feedbackPiegeAr: 'خميرة الخبز في غياب O₂ تقوم بالتخمّر الكحولي وتنتج الإيثانول لا حمض اللبن.' },
        { id: 'u8-alc-wt2', texteAr: 'صانعات خضراء', estPiege: true, feedbackPiegeAr: 'الخميرة كائن غير ذاتي التغذية لا يملك صانعات خضراء، بل ميتوكوندريات نامية في الهوائي.' },
        { id: 'u8-alc-wt3', texteAr: 'هدم كلّي', estPiege: true, feedbackPiegeAr: 'في الوسط اللاهوائي تقوم الخميرة بالتخمّر الكحولي وهو هدم جزئي للغلوكوز.' },
      ],
    },
    regleOr: 'خميرة هوائية: ميتوكوندري نامية + 38 ATP + تكاثر كبير؛ لاهوائية: ميتوكوندري ضامرة + 2 ATP + إيثانول + CO₂.',
  },

  // 2) syn-u8-fermentation-lactique-muscle (compartments · 8 boîtes)
  {
    id: 'syn-u8-fermentation-lactique-muscle',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'التخمّر اللبني بالعضلة وتجديد NAD⁺ أثناء المجهود',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية التخمّر اللبني بالخلية العضلية ودوره في تجديد NAD⁺.',
      lienEntreCompartiments: 'عجز مؤقّت في O₂ وتجديد NAD⁺',
      branches: [
        {
          id: 'u8-lac-gly',
          titreAr: 'الهيولى : التحلّل السكري السريع',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'غلوكوز عضلي (أو غليكوجين)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-lac-s1' },
            { kind: 'fixed', texteAr: 'تركيب سريع لـ 2 ATP للعضلة' },
            { kind: 'fixed', texteAr: 'نقص O₂ يعيق أكسدة NADH,H⁺' },
          ],
        },
        {
          id: 'u8-lac-fer',
          titreAr: 'التخمّر اللبني بالخلية العضلية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-lac-s2', flecheAvant: 'أكسدة NADH,H⁺' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-lac-s3' },
            { kind: 'fixed', texteAr: 'استمرار تقلّص العضلة مؤقّتًا' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-lac-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-lac-s1', texteAr: 'إنتاج 2 بيروفيك + 2 NADH,H⁺', estPiege: false },
        { id: 'u8-lac-s2', texteAr: 'إرجاع البيروفيك إلى حمض اللبن', estPiege: false },
        { id: 'u8-lac-s3', texteAr: 'تجديد NAD⁺ لاستمرار التحلّل', estPiege: false },
        { id: 'u8-lac-s4', texteAr: 'تراكم حمض اللبن ← إعياء عضلي', estPiege: false },
        { id: 'u8-lac-t1', texteAr: 'طرح غاز CO₂ بالتخمّر اللبني', estPiege: true, feedbackPiegeAr: 'التخمّر اللبني يحوّل البيروفيك (C₃) إلى حمض اللبن (C₃) دون طرح أيّ جزيئة CO₂.' },
        { id: 'u8-lac-t2', texteAr: 'حدوث التخمّر داخل الميتوكوندري', estPiege: true, feedbackPiegeAr: 'كلّ تفاعلات التحلّل السكري والتخمّر اللبني تقع داخل الهيولى لا في الميتوكوندري.' },
        { id: 'u8-lac-t3', texteAr: 'إنتاج 38 ATP من التخمّر اللبني', estPiege: true, feedbackPiegeAr: 'التخمّر اللبني يوفّر 2 ATP سريعة من التحلّل السكري وليس 38 ATP.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يتيح التخمّر اللبني مواصلة الجهد العضلي رغم نقص O₂.',
      introDebut: 'أثناء الجهد العضلي المكثّف يصبح إمداد O₂ غير كافٍ، فتلجأ الألياف العضلية إلى التخمّر اللبني لتأمين طاقة سريعة ومواصلة التقلّص.',
      problemes: [
        'لماذا تختلف الكتلة الحيوية لخميرة الخبز بين الوسط الهوائي والوسط اللاهوائي؟',
        'كيف يضمن التخمّر اللبني استمرار إنتاج ATP للعضلة أثناء نقص O₂ وما حدوده؟',
        'كيف تؤثّر طفرة السلسلة التنفّسية على أداء الخلايا العضلية في الاعتلال الميتوكوندري؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ خميرة الخبز والتخمّر الكحولي وليس الخلية العضلية.',
        'مشكل علمي دقيق يجمع آلية التخمّر اللبني (تجديد NAD⁺) وحدوده (تراكم حمض اللبن).',
        'السؤال يخصّ الاعتلال الميتوكوندري الوراثي وليس المجهود العضلي الطبيعي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التحلّل السكري السريع بالهيولى',
          templateAr: 'في الهيولى يُهدَم الغلوكوز سريعًا إلى جزيئتي {{t1}} مع إنتاج 2 ATP ومرافقي NADH,H⁺، غير أنّ نقص O₂ يمنع إعادة أكسدتهما في الميتوكوندري.',
        },
        {
          etiquetteBrancheAr: 'التخمّر اللبني وتجديد NAD⁺',
          templateAr: 'ولمنع توقّف التحلّل السكري يُرجَع البيروفيك مباشرةً إلى {{t2}} دون طرح CO₂، مما يحقّق {{t3}} لاستمرار إنتاج 2 ATP، لكنّ تراكم الحمض يسبّب {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التخمّر اللبني حلّ إسعافي سريع لتجديد NAD⁺ ومواصلة التقلّص قبل استعادة الأكسجين.',
      expectedBlanks: {
        t1: 'u8-lac-w1',
        t2: 'u8-lac-w2',
        t3: 'u8-lac-w3',
        t4: 'u8-lac-w4',
      },
      banqueMots: [
        { id: 'u8-lac-w1', texteAr: 'حمض البيروفيك', estPiege: false },
        { id: 'u8-lac-w2', texteAr: 'حمض اللبن', estPiege: false },
        { id: 'u8-lac-w3', texteAr: 'تجديد المرافق NAD⁺', estPiege: false },
        { id: 'u8-lac-w4', texteAr: 'الإعياء العضلي', estPiege: false },
        { id: 'u8-lac-wt1', texteAr: 'الإيثانول وCO₂', estPiege: true, feedbackPiegeAr: 'في العضلة يُرجَع البيروفيك إلى حمض اللبن دون إنتاج إيثانول ولا طرح CO₂.' },
        { id: 'u8-lac-wt2', texteAr: 'تشكّل أستيل CoA', estPiege: true, feedbackPiegeAr: 'الهدف الحيوي من تحويل البيروفيك إلى حمض اللبن هو تجديد NAD⁺ لاستمرار التحلّل.' },
        { id: 'u8-lac-wt3', texteAr: 'الفسفرة التأكسدية', estPiege: true, feedbackPiegeAr: 'التخمّر اللبني مسار هيولي سريع لا يعتمد على الفسفرة التأكسدية.' },
      ],
    },
    regleOr: 'سرّ التخمّر اللبني (في الباك): إرجاع البيروفيك ← حمض اللبن (بلا CO₂) يجدّد NAD⁺ فيواصل التحلّل إنتاج 2 ATP.',
  },

  // 3) syn-u8-couplage-chloroplaste-mito (compartments · 8 boîtes)
  {
    id: 'syn-u8-couplage-chloroplaste-mito',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'التكامل الطاقوي والمادّي بين الصانعة الخضراء والميتوكوندري',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن التكامل المادّي والطاقوي بين الصانعة الخضراء والميتوكوندري.',
      lienEntreCompartiments: 'غلوكوز + O₂ ⇄ CO₂ + H₂O',
      branches: [
        {
          id: 'u8-cm-chl',
          titreAr: 'الصانعة الخضراء (تركيب ضوئي)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'امتصاص الطاقة الضوئية وCO₂ + H₂O' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-cm-s1', flecheAvant: 'مرحلتان متكاملتان' },
            { kind: 'fixed', texteAr: 'تركيب مادة عضوية (غلوكوز)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-cm-s2' },
          ],
        },
        {
          id: 'u8-cm-mit',
          titreAr: 'الميتوكوندري (تنفّس خلوي)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'هدم الغلوكوز باستهلاك O₂' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-cm-s3', flecheAvant: 'فسفرة تأكسدية' },
            { kind: 'fixed', texteAr: 'طرح CO₂ والماء نحو الوسط' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-cm-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-cm-s1', texteAr: 'تحويل ضوئي ← طاقة كيميائية', estPiege: false },
        { id: 'u8-cm-s2', texteAr: 'طرح O₂ وتخزين طاقة بالغلوكوز', estPiege: false },
        { id: 'u8-cm-s3', texteAr: 'تحرير ATP قابل للاستعمال', estPiege: false },
        { id: 'u8-cm-s4', texteAr: 'تغطية الأنشطة الحيوية للخلية', estPiege: false },
        { id: 'u8-cm-t1', texteAr: 'نقل ATP الصانعة إلى الهيولى', estPiege: true, feedbackPiegeAr: 'ATP الصانعة يُستهلك داخل الحشوة لتركيب السكر؛ أمّا طاقة الخلية فتوفّرها الميتوكوندري.' },
        { id: 'u8-cm-t2', texteAr: 'استهلاك CO₂ داخل الميتوكوندري', estPiege: true, feedbackPiegeAr: 'الميتوكوندري تستهلك O₂ وتطرح CO₂، أمّا الصانعة فتثبّت CO₂ وتطرح O₂.' },
        { id: 'u8-cm-t3', texteAr: 'طرح O₂ أثناء التنفّس الخلوي', estPiege: true, feedbackPiegeAr: 'طرح الأكسجين ناتج عن التركيب الضوئي في الصانعة الخضراء لا عن التنفّس.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف تتكامل الصانعة الخضراء والميتوكوندري في تحويل الطاقة والمادة.',
      introDebut: 'تضمّ الخلية النباتية اليخضورية عضيّتين طاقويتين أساسيتين تعملان بتكامل وثيق لتحويل الطاقة الضوئية إلى طاقة قابلة للاستعمال الخلوي.',
      problemes: [
        'كيف يفسّر بقاء الطاقة داخل الإيثانول ضعف مردود التخمّر مقارنةً بالتنفّس؟',
        'كيف يجدّد التخمّر اللبني مرافقات NAD⁺ أثناء المجهود العضلي المكثّف؟',
        'كيف تتكامل الصانعة الخضراء والميتوكوندري في تحويل الطاقة وتبادل المادة داخل الخلية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يقارن نواتج التنفّس والتخمّر ولا يعالج التكامل بين الصانعة والميتوكوندري.',
        'السؤال يخصّ التخمّر اللبني بالعضلة خارج موضوع الصانعة الخضراء والميتوكوندري.',
        'مشكل علمي دقيق يجمع التحويل الطاقوي وتبادل المادة بين العضيّتين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الصانعة الخضراء (التركيب الضوئي)',
          templateAr: 'تحوّل الصانعة الخضراء {{t1}} إلى {{t2}} مخزّنة في جزيئات الغلوكوز باستعمال CO₂ والماء، مع طرح غاز O₂ نحو الوسط والعضيات المجاورة.',
        },
        {
          etiquetteBrancheAr: 'الميتوكوندري (التنفّس الخلوي)',
          templateAr: 'في المقابل تستقبل الميتوكوندري نواتج التركيب الضوئي (الغلوكوز وO₂) فتُجري هدمًا كلّيًا يحوّل الطاقة الكامنة إلى {{t3}} لتمويل {{t4}}، ويعيد طرح CO₂ وH₂O.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الصانعة الخضراء والميتوكوندري تشكّلان دورة متكاملة للمادة ومسارًا متواصلًا لتحويل الطاقة.',
      expectedBlanks: {
        t1: 'u8-cm-w1',
        t2: 'u8-cm-w2',
        t3: 'u8-cm-w3',
        t4: 'u8-cm-w4',
      },
      banqueMots: [
        { id: 'u8-cm-w1', texteAr: 'الطاقة الضوئية', estPiege: false },
        { id: 'u8-cm-w2', texteAr: 'طاقة كيميائية كامنة', estPiege: false },
        { id: 'u8-cm-w3', texteAr: 'طاقة قابلة للاستعمال (ATP)', estPiege: false },
        { id: 'u8-cm-w4', texteAr: 'الأنشطة الحيوية للخلية', estPiege: false },
        { id: 'u8-cm-wt1', texteAr: 'طاقة حرارية ضائعة', estPiege: true, feedbackPiegeAr: 'تخزّن الصانعة الطاقة الضوئية على شكل طاقة كيميائية كامنة داخل الغلوكوز.' },
        { id: 'u8-cm-wt2', texteAr: 'التخمّر الكحولي', estPiege: true, feedbackPiegeAr: 'الميتوكوندري تحوّل الطاقة الكامنة إلى ATP قابل للاستعمال عبر التنفّس الهوائي.' },
        { id: 'u8-cm-wt3', texteAr: 'حمض اللبن', estPiege: true, feedbackPiegeAr: 'الهدف من إنتاج ATP الميتوكوندري هو تمويل مختلف الأنشطة الحيوية للخلية.' },
      ],
    },
    regleOr: 'طاقة ضوئية → (صانعة خضراء) → طاقة كيميائية كامنة (غلوكوز + O₂) → (ميتوكوندري) → ATP للنشاط الخلوي + CO₂ + H₂O.',
  },

  // 4) syn-u8-deficience-mitochondriale (parallel · 9 boîtes)
  {
    id: 'syn-u8-deficience-mitochondriale',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'الاعتلال الميتوكوندري وتراكم حمض اللبن بالعضلات',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الأيض الطاقوي في عضلة سليمة وعضلة مصابة باعتلال ميتوكوندري.',
      noeudCommun: 'ألياف عضلية أثناء مجهود بدني',
      branches: [
        {
          id: 'u8-def-norm',
          titreAr: 'عضلة سليمة (ميتوكوندري نشطة)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'سلسلة تنفّسية فعّالة بوجود O₂' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-def-s1' },
            { kind: 'fixed', texteAr: 'توازن إنتاج واستهلاك الطاقة' },
            { kind: 'fixed', texteAr: 'مقاومة جيدة للتعب العضلي' },
          ],
        },
        {
          id: 'u8-def-dis',
          titreAr: 'اعتلال ميتوكوندري (عجز السلسلة)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'خلل إنزيمي في الغشاء الداخلي', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-def-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-def-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-def-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-def-s1', texteAr: 'مردود طاقوي عالٍ (38 ATP)', estPiege: false },
        { id: 'u8-def-s2', texteAr: 'هبوط الفسفرة التأكسدية وATP', estPiege: false },
        { id: 'u8-def-s3', texteAr: 'لجوء مفرط للتخمّر اللبني', estPiege: false },
        { id: 'u8-def-s4', texteAr: 'ارتفاع حمض اللبن وإرهاق سريع', estPiege: false },
        { id: 'u8-def-t1', texteAr: 'توقّف التحلّل السكري بالهيولى', estPiege: true, feedbackPiegeAr: 'التحلّل السكري هيولي ويبقى نشطًا، بل يتسارع لتعويض عجز الميتوكوندري.' },
        { id: 'u8-def-t2', texteAr: 'ارتفاع استهلاك O₂ بالاعتلال', estPiege: true, feedbackPiegeAr: 'خلل معقّدات السلسلة التنفّسية يُخفض استهلاك O₂ وإنتاج ATP الميتوكوندري.' },
        { id: 'u8-def-t3', texteAr: 'تعويض 38 ATP بالتخمّر اللبني', estPiege: true, feedbackPiegeAr: 'التخمّر اللبني لا ينتج سوى 2 ATP لكلّ غلوكوز، لذا لا يعوّض كامل حاجة العضلة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه سبب التعب السريع وارتفاع حمض اللبن بالدم لدى المصاب باعتلال ميتوكوندري.',
      introDebut: 'يعاني المصابون ببعض الاعتلالات الميتوكوندرية من إرهاق عضلي مبكّر وارتفاع غير طبيعي لحمض اللبن في الدم حتى عند بذل مجهود بسيط.',
      problemes: [
        'كيف يؤدّي خلل السلسلة التنفّسية بالميتوكوندري إلى ضعف الطاقة وتراكم حمض اللبن؟',
        'كيف تختلف حصيلة التخمّر الكحولي عند الخميرة عن حصيلة التنفّس الهوائي؟',
        'كيف توفّر الصانعة الخضراء الغلوكوز والأكسجين لنشاط الميتوكوندري في النبات؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط عجز الميتوكوندري بنقص ATP وتراكم حمض اللبن والإرهاق.',
        'السؤال يخصّ خميرة الخبز والتخمّر الكحولي لا الاعتلال العضلي الميتوكوندري.',
        'السؤال يخصّ الخلية النباتية والصانعة الخضراء خارج موضوع الاعتلال العضلي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'العضلة السليمة',
          templateAr: 'في العضلة السليمة تؤمّن {{t1}} بالميتوكوندري هدمًا كلّيًا للغلوكوز بمردود مرتفع (38 ATP) يغطّي حاجة التقلّص العضلي دون تراكم سريع لحمض اللبن.',
        },
        {
          etiquetteBrancheAr: 'الاعتلال الميتوكوندري',
          templateAr: 'أمّا عند إصابة معقّدات الغشاء الداخلي فتضعف {{t2}} ويهبط إنتاج ATP، فتضطرّ العضلة للجوء المفرط إلى {{t3}} ذي المردود الضعيف، ممّا يرفع {{t4}} بالدم ويُحدث إرهاقًا سريعًا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ سلامة الميتوكوندري شرط أساسي للأداء العضلي، وأنّ تراكم حمض اللبن مؤشّر لعجز الأكسدة التنفّسية.',
      expectedBlanks: {
        t1: 'u8-def-w1',
        t2: 'u8-def-w2',
        t3: 'u8-def-w3',
        t4: 'u8-def-w4',
      },
      banqueMots: [
        { id: 'u8-def-w1', texteAr: 'السلسلة التنفّسية', estPiege: false },
        { id: 'u8-def-w2', texteAr: 'الفسفرة التأكسدية', estPiege: false },
        { id: 'u8-def-w3', texteAr: 'التخمّر اللبني', estPiege: false },
        { id: 'u8-def-w4', texteAr: 'تركيز حمض اللبن', estPiege: false },
        { id: 'u8-def-wt1', texteAr: 'التخمّر الكحولي', estPiege: true, feedbackPiegeAr: 'المسار اللاهوائي الذي تلجأ إليه الخلايا العضلية عند عجز الميتوكوندري هو التخمّر اللبني.' },
        { id: 'u8-def-wt2', texteAr: 'تركيب الغليكوجين', estPiege: true, feedbackPiegeAr: 'المسار المعطَّل في الغشاء الداخلي للميتوكوندري هو الفسفرة التأكسدية.' },
        { id: 'u8-def-wt3', texteAr: 'انطلاق الأكسجين', estPiege: true, feedbackPiegeAr: 'اللجوء المفرط للتخمّر اللبني يرفع تركيز حمض اللبن في العضلة والدم.' },
      ],
    },
    regleOr: 'اعتلال ميتوكوندري ← عجز السلسلة والفسفرة التأكسدية ← نقص ATP ← إفراط في التخمّر اللبني ← ارتفاع حمض اللبن وتعب.',
  },

  // 5) syn-u8-bilan-organique-mineral (parallel · 9 boîtes)
  {
    id: 'syn-u8-bilan-organique-mineral',
    unitId: 'u8',
    uniteLabel: 'وحدة إثرائية: توظيف المكتسبات الطاقوية',
    titreCourt: 'المردود الطاقوي ومصير الطاقة بين النواتج المعدنية والعضوية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن المردود الطاقوي ومصير الطاقة الكامنة في التنفّس والتخمّر.',
      noeudCommun: 'استهلاك 1 مول غلوكوز (2860 kJ)',
      branches: [
        {
          id: 'u8-bil-res',
          titreAr: 'هدم كلّي (تنفّس خلوي)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحرير شبه كامل لطاقة الغلوكوز' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u8-bil-s1' },
            { kind: 'fixed', texteAr: 'مردود طاقوي يقارب 40% (38 ATP)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u8-bil-s2' },
          ],
        },
        {
          id: 'u8-bil-fer',
          titreAr: 'هدم جزئي (تخمّر كحولي/لبني)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحرير جزء ضئيل جدًا من الطاقة', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u8-bil-s3', blocage: true },
            { kind: 'fixed', texteAr: 'مردود طاقوي ضعيف ≈ 2% (2 ATP)', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u8-bil-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u8-bil-s1', texteAr: 'نواتج معدنية: 6 CO₂ + 6 H₂O', estPiege: false },
        { id: 'u8-bil-s2', texteAr: 'استهلاك قليل للغلوكوز لنفس ATP', estPiege: false },
        { id: 'u8-bil-s3', texteAr: 'نواتج عضوية تحتجز معظم الطاقة', estPiege: false },
        { id: 'u8-bil-s4', texteAr: 'استهلاك ضخم للغلوكوز لنفس ATP', estPiege: false },
        { id: 'u8-bil-t1', texteAr: 'تحوّل كلّ طاقة الغلوكوز إلى ATP', estPiege: true, feedbackPiegeAr: 'حتى في التنفّس يبلغ المردود نحو 40% فقط، بينما يضيع الباقي على شكل حرارة.' },
        { id: 'u8-bil-t2', texteAr: 'خلوّ الإيثانول من الطاقة الكامنة', estPiege: true, feedbackPiegeAr: 'الإيثانول وحمض اللبن مركّبان عضويان ما يزالان يحتجزان أغلب طاقة الغلوكوز.' },
        { id: 'u8-bil-t3', texteAr: 'تساوي استهلاك الغلوكوز بالمسارين', estPiege: true, feedbackPiegeAr: 'لإنتاج نفس كمّية ATP، يستهلك التخمّر كمّية غلوكوز أكبر بنحو 19 مرّة من التنفّس.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه الفرق الكبير في المردود الطاقوي واستهلاك الغلوكوز بين التنفّس والتخمّر.',
      introDebut: 'يسمح مول واحد من الغلوكوز بإنتاج 38 ATP في التنفّس مقابل 2 ATP في التخمّر، ممّا ينعكس مباشرةً على حجم استهلاك الغلوكوز بالخلايا.',
      problemes: [
        'كيف تتكامل الصانعة الخضراء والميتوكوندري في الخلية النباتية اليخضورية؟',
        'لماذا يفوق المردود الطاقوي للتنفّس مردود التخمّر بنحو 19 مرّة عند هدم الغلوكوز؟',
        'كيف يسبّب الخلل الإنزيمي في الغشاء الداخلي للميتوكوندري إرهاقًا عضليًا سريعًا؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ التكامل بين الصانعة والميتوكوندري لا مقارنة المردود والنواتج.',
        'مشكل علمي دقيق يطرح فارق المردود (38 مقابل 2 ATP) ويبحث عن تفسيره الطاقوي.',
        'السؤال يخصّ الاعتلال الميتوكوندري الوراثي وليس المقارنة الطاقوية العامة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الهدم الكلّي (التنفّس الخلوي)',
          templateAr: 'في التنفّس يُهدَم الغلوكوز كلّيًا إلى {{t1}} خالية من الطاقة الكامنة، فيُستخلص نحو 40% من طاقته كـ 38 ATP وتضيع البقية على شكل {{t2}}، مع استهلاك اقتصادي للغلوكوز.',
        },
        {
          etiquetteBrancheAr: 'الهدم الجزئي (التخمّر)',
          templateAr: 'أمّا في التخمّر فيبقى الجزء الأكبر من الطاقة الكامنة محتجزًا داخل {{t3}} (كالإيثانول أو حمض اللبن)، فلا يتجاوز المردود {{t4}} وتضطرّ الخلية لاستهلاك كمّيات ضخمة من الغلوكوز.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ نوع النواتج (معدنية مقابل عضوية) هو التفسير المباشر لتفوّق المردود الطاقوي للتنفّس.',
      expectedBlanks: {
        t1: 'u8-bil-w1',
        t2: 'u8-bil-w2',
        t3: 'u8-bil-w3',
        t4: 'u8-bil-w4',
      },
      banqueMots: [
        { id: 'u8-bil-w1', texteAr: 'نواتج معدنية (CO₂ وH₂O)', estPiege: false },
        { id: 'u8-bil-w2', texteAr: 'طاقة حرارية', estPiege: false },
        { id: 'u8-bil-w3', texteAr: 'النواتج العضوية', estPiege: false },
        { id: 'u8-bil-w4', texteAr: 'نحو 2% (2 ATP)', estPiege: false },
        { id: 'u8-bil-wt1', texteAr: 'نحو 100% (كلّها)', estPiege: true, feedbackPiegeAr: 'مردود التخمّر ضعيف جدًا (≈ 2%، أي 2 ATP)، ولا يبلغ أيّ مسار حيوي 100%.' },
        { id: 'u8-bil-wt2', texteAr: 'طاقة ضوئية كليًا', estPiege: true, feedbackPiegeAr: 'الطاقة غير المخزّنة في ATP أثناء التنفّس تتبدّد على شكل طاقة حرارية.' },
        { id: 'u8-bil-wt3', texteAr: 'شوارد معدنية حرّة', estPiege: true, feedbackPiegeAr: 'تبقى الطاقة الكامنة في التخمّر محتجزة داخل النواتج العضوية (إيثانول أو حمض اللبن).' },
      ],
    },
    regleOr: 'تنفّس: نواتج معدنية ← مردود ~40% (والباقي حرارة)؛ تخمّر: نواتج عضوية تحتجز الطاقة ← مردود ~2% واستهلاك غلوكوز 19×.',
  },
];
