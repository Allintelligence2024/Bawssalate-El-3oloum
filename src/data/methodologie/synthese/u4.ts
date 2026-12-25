// src/data/methodologie/synthese/u4.ts
// تحدّيات الوحدة U4 «الدفاع عن الذات» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (12/12).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U4_DEFIS: readonly DefiSynthese[] = [
  // ── U4 · الدفاع عن الذات (parallel) ────────────────────────────────────────
  {
    id: 'syn-u4-cooperation-immunitaire',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'التعاون المناعي: خلطية (LB) مقابل خلوية (LT8)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن التكامل بين الاستجابتين الخلطية والخلوية عبر LT4.',
      noeudCommun: 'تعرّف CPA وتنشيط LT4 ← إفراز IL-2',
      branches: [
        {
          id: 'u4-humorale',
          titreAr: 'استجابة خلطية (LB)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'انتقاء لُمّة LB نوعية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-sc1', flecheAvant: 'تحفيز بـ IL-2' },
            { kind: 'fixed', texteAr: 'تمايز إلى خلايا بلازمية' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-sc2' },
          ],
        },
        {
          id: 'u4-cellulaire',
          titreAr: 'استجابة خلوية (LT8)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تعرّف مزدوج بـ TCR/CMH-I' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-sc3', flecheAvant: 'تحفيز بـ IL-2' },
            { kind: 'fixed', texteAr: 'تمايز إلى خلايا LTc سامّة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-sc4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-sc1', texteAr: 'تكاثر LB المنشّطة', estPiege: false },
        { id: 'u4-sc2', texteAr: 'معقّدات مناعية ← بلعمة', estPiege: false },
        { id: 'u4-sc3', texteAr: 'تكاثر LT8 المنشّطة', estPiege: false },
        { id: 'u4-sc4', texteAr: 'إفراز البرفورين ← انحلال', estPiege: false },
        {
          id: 'u4-st1',
          texteAr: 'إفراز الأجسام المضادة من LTc',
          estPiege: true,
          feedbackPiegeAr: 'الأجسام المضادة تفرزها الخلايا البلازمية الناتجة عن LB لا LTc.',
        },
        {
          id: 'u4-st2',
          texteAr: 'تحطيم المستضدّ بالأجسام المضادة',
          estPiege: true,
          feedbackPiegeAr: 'الجسم المضاد يُبطل مفعول المستضدّ ويشكّل معقّدًا مناعيًا يُسهّل بلعمته.',
        },
        {
          id: 'u4-st3',
          texteAr: 'تعرّف LB عبر مستقبل TCR',
          estPiege: true,
          feedbackPiegeAr: 'الخلايا LB تتعرّف بمستقبل BCR، بينما تحمل LT8 مستقبل TCR.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية التعاون المناعي لإقصاء المستضدّ خلطيًا وخلويًا.',
      introDebut: 'تتطلّب الاستجابة المناعية النوعية تعاونًا دقيقًا بين الخلايا العارضة للمستضدّ واللمفاويات التائية والبائية.',
      problemes: [
        'كيف يتكامل المساران الخلطي والخلوي بقيادة LT4 لإقصاء المستضدّات النوعية؟',
        'كيف يدمّر فيروس VIH الخلايا اللمفاوية LT4 ويُضعف الجهاز المناعي؟',
        'ما دور الأجسام المضادة في إبطال المستضدّ وتشكيل المعقّد المناعي؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يشمل التعاون الخلطي والخلوي ودور LT4.',
        'سؤال عن آلية إصابة VIH وليس عن التعاون الطبيعي بين LB وLT8.',
        'سؤال جزئي يقتصر على الاستجابة الخلطية ويهمل الاستجابة الخلوية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الاستجابة الخلطية',
          templateAr: 'بعد إفراز {{t1}} من الخلايا LT4 المنشّطة، تتكاثر LB المنتقاة وتتمايز إلى خلايا {{t2}} تفرز أجسامًا مضادة نوعية تُشكّل معقّدات مناعية تُسهّل البلعمة.',
        },
        {
          etiquetteBrancheAr: 'الاستجابة الخلوية',
          templateAr: 'وبالتوازي تتعرّف LT8 تعرّفًا مزدوجًا فتتكاثر بتحفيز IL-2 وتتمايز إلى خلايا {{t3}} تفرز {{t4}} لتُحدث صدمة حلولية في الخلايا المصابة.',
        },
      ],
      conclusionTemplateAr: 'وهكذا تشكّل LT4 محورًا أساسيًا يوحّد الاستجابتين الخلطية والخلوية لإقصاء اللاذات.',
      expectedBlanks: {
        t1: 'u4-tc1',
        t2: 'u4-tc2',
        t3: 'u4-tc3',
        t4: 'u4-tc4',
      },
      banqueMots: [
        { id: 'u4-tc1', texteAr: 'الأنترلوكين IL-2', estPiege: false },
        { id: 'u4-tc2', texteAr: 'خلايا بلازمية', estPiege: false },
        { id: 'u4-tc3', texteAr: 'خلايا LTc', estPiege: false },
        { id: 'u4-tc4', texteAr: 'البرفورين', estPiege: false },
        {
          id: 'u4-tt1',
          texteAr: 'المستقبل BCR',
          estPiege: true,
          feedbackPiegeAr: 'المستقبل BCR خاصّ بالتعرّف على المستضدّ عند LB وليس المبلّغ المفرز من LT4.',
        },
        {
          id: 'u4-tt2',
          texteAr: 'البلعميات الكبيرة',
          estPiege: true,
          feedbackPiegeAr: 'البلعميات الكبيرة تقدّم المستضدّ وتبلعم المعقّدات، ولا تفرز الأجسام المضادة.',
        },
        {
          id: 'u4-tt3',
          texteAr: 'الأجسام المضادة',
          estPiege: true,
          feedbackPiegeAr: 'الأجسام المضادة تفرزها الخلايا البلازمية، أمّا LTc فتفرز البرفورين.',
        },
      ],
    },
    regleOr: 'تُنشِّط LT4 كلتا الاستجابتين عبر IL-2: بلازمية بأجسام مضادة وLTc بالبرفورين.',
  },

  // 1) syn-u4-cmh-greffe (parallel · 9 boîtes)
  {
    id: 'syn-u4-cmh-greffe',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'نظام CMH وقبول أو رفض الطعوم',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن مصير الطعم الذاتي والطعم الغيري حسب توافق نظام CMH.',
      noeudCommun: 'زرع طعم جلدي من المعطي إلى المستقبل',
      branches: [
        {
          id: 'u4-cmh-auto',
          titreAr: 'طعم ذاتي (توافق CMH)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تطابق مؤشّرات CMH للذات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-cmh-s1' },
            { kind: 'fixed', texteAr: 'تكوّن أوعية دموية في الطعم' },
            { kind: 'fixed', texteAr: 'قبول الطعم والتحامه طبيعيًا' },
          ],
        },
        {
          id: 'u4-cmh-allo',
          titreAr: 'طعم غيري (اختلاف CMH)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'اختلاف مؤشّرات CMH (لاذات)', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-cmh-s2', flecheAvant: 'تعرّف مزدوج', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-cmh-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-cmh-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-cmh-s1', texteAr: 'عدم تحفيز الخلايا المناعية', estPiege: false },
        { id: 'u4-cmh-s2', texteAr: 'تنشيط وتمايز LT8 إلى LTc', estPiege: false },
        { id: 'u4-cmh-s3', texteAr: 'إفراز البرفورين وتخريب الطعم', estPiege: false },
        { id: 'u4-cmh-s4', texteAr: 'رفض الطعم وتنخّره السريع', estPiege: false },
        { id: 'u4-cmh-t1', texteAr: 'رفض الطعم الذاتي بالأجسام', estPiege: true, feedbackPiegeAr: 'الطعم الذاتي يحمل نفس مؤشّرات CMH للذات لذا يُقبل دون رفض مناعي.' },
        { id: 'u4-cmh-t2', texteAr: 'تطابق CMH بين كلّ الأفراد', estPiege: true, feedbackPiegeAr: 'جزيئات CMH شديدة التعدّد الأليلي ولا تتطابق إلا بين التوائم الحقيقية.' },
        { id: 'u4-cmh-t3', texteAr: 'إقصاء الطعم بالبلعميات وحدها', estPiege: true, feedbackPiegeAr: 'رفض الطعم الغيري استجابة نوعية خلوية تقودها أساسًا الخلايا LTc.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه دور جزيئات CMH في قبول الطعم الذاتي ورفض الطعم الغيري.',
      introDebut: 'تعتمد عمليّات زرع الأعضاء والطعوم الجلدية على التوافق النسيجي المحدَّد بجزيئات غليكوبروتينية غشائية تُميّز الذات عن اللاذات.',
      problemes: [
        'كيف تحدّد جزيئات نظام CMH قبول الطعم الذاتي ورفض الطعم الغيري مناعيًا؟',
        'كيف تُنتج الخلايا البلازمية أجسامًا مضادة نوعية بعد تحفيزها بـ IL-2؟',
        'ما آلية تشكّل الخلايا الذاكرة بعد التماس الأوّل مع مستضدّ بكتيري؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط جزيئات CMH بمصير الطعمين الذاتي والغيري.',
        'السؤال يخصّ الاستجابة الخلطية وإفراز الأجسام المضادة لا زرع الطعوم.',
        'السؤال يخصّ الذاكرة المناعية خارج موضوع التوافق النسيجي CMH.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الطعم الذاتي (توافق CMH)',
          templateAr: 'عند زرع طعم ذاتي تحمل خلاياه نفس مؤشّرات {{t1}} للمستقبل، فلا تُثير استجابة مناعية وتنمو الأوعية الدموية داخله ممّا يضمن {{t2}} والتحامه.',
        },
        {
          etiquetteBrancheAr: 'الطعم الغيري (اختلاف CMH)',
          templateAr: 'أمّا عند زرع طعم غيري فتُعتبَر جزيئات CMH المختلفة لاذاتًا، فتتنشّط وتتمايز LT8 إلى {{t3}} تفرز البرفورين لتخريب خلايا الطعم، فيحدث {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التوافق في جزيئات CMH شرط أساسي لنجاح زرع الطعوم وتفادي الرفض الخلوي.',
      expectedBlanks: {
        t1: 'u4-cmh-w1',
        t2: 'u4-cmh-w2',
        t3: 'u4-cmh-w3',
        t4: 'u4-cmh-w4',
      },
      banqueMots: [
        { id: 'u4-cmh-w1', texteAr: 'نظام CMH', estPiege: false },
        { id: 'u4-cmh-w2', texteAr: 'قبول الطعم', estPiege: false },
        { id: 'u4-cmh-w3', texteAr: 'خلايا LTc', estPiege: false },
        { id: 'u4-cmh-w4', texteAr: 'رفض الطعم', estPiege: false },
        { id: 'u4-cmh-wt1', texteAr: 'الزمرة ABO', estPiege: true, feedbackPiegeAr: 'التوافق النسيجي في زرع الطعوم الجلدية تحدّده أساسًا جزيئات CMH (HLA).' },
        { id: 'u4-cmh-wt2', texteAr: 'خلايا بلازمية', estPiege: true, feedbackPiegeAr: 'رفض الطعوم استجابة خلوية تنفّذها الخلايا LTc وليس الخلايا البلازمية.' },
        { id: 'u4-cmh-wt3', texteAr: 'البلعمة المباشرة', estPiege: true, feedbackPiegeAr: 'تطابق جزيئات CMH في الطعم الذاتي يؤدّي إلى قبول الطعم لا بلعمته.' },
      ],
    },
    regleOr: 'توافق CMH ← قبول الطعم؛ اختلاف CMH ← استجابة خلوية بـ LTc والبرفورين ← رفض الطعم.',
  },

  // 2) syn-u4-selection-clonale-lb (compartments · 8 boîtes)
  {
    id: 'syn-u4-selection-clonale-lb',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'الانتقاء اللمّي للخلايا LB وتمايزها إلى بلازمية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح مراحل الانتقاء اللمّي والتكاثر والتمايز للخلايا LB.',
      lienEntreCompartiments: 'إفراز IL-2 من LTh لتحفيز LB',
      branches: [
        {
          id: 'u4-sel-phase1',
          titreAr: 'المرحلة 1 : الانتقاء اللمّي لـ LB',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول مستضدّ منحلّ أو بكتيري' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-sel-s1', flecheAvant: 'تكامل بنيوي' },
            { kind: 'fixed', texteAr: 'تعبير LB عن مستقبلات IL-2' },
            { kind: 'fixed', texteAr: 'انتقاء لُمّة LB واحدة نوعية' },
          ],
        },
        {
          id: 'u4-sel-phase2',
          titreAr: 'المرحلة 2 : التكاثر والتمايز',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-sel-s2', flecheAvant: 'تثبّت IL-2' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-sel-s3' },
            { kind: 'fixed', texteAr: 'إفراز أجسام مضادة نوعية في المصل' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-sel-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-sel-s1', texteAr: 'تعرّف LB نوعية عبر BCR', estPiege: false },
        { id: 'u4-sel-s2', texteAr: 'تكاثر لُمّة LB بالانقسام', estPiege: false },
        { id: 'u4-sel-s3', texteAr: 'تمايز إلى بلازمية وLBm', estPiege: false },
        { id: 'u4-sel-s4', texteAr: 'إبطال مفعول المستضدّ النوعي', estPiege: false },
        { id: 'u4-sel-t1', texteAr: 'تعرّف LB عبر مستقبل TCR', estPiege: true, feedbackPiegeAr: 'الخلايا LB تتعرّف مباشرةً على المستضدّ بمستقبلها الغشائي BCR لا TCR.' },
        { id: 'u4-sel-t2', texteAr: 'تكاثر LB دون الحاجة لـ IL-2', estPiege: true, feedbackPiegeAr: 'تكاثر وتمايز LB المنتقاة يتطلّب تحفيزًا بالأنترلوكين IL-2 المفرز من LTh.' },
        { id: 'u4-sel-t3', texteAr: 'إفراز البرفورين من البلازمية', estPiege: true, feedbackPiegeAr: 'الخلايا البلازمية تفرز أجسامًا مضادة نوعية، أمّا البرفورين فتفرزه LTc.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يُنتقى نسيل LB النوعي ويتمايز لإنتاج الأجسام المضادة.',
      introDebut: 'تمتلك العضوية ملايين اللمّات المختلفة من الخلايا LB، ومع ذلك لا يستجيب عند دخول مستضدّ معيّن إلّا نسيل واحد نوعي له.',
      problemes: [
        'كيف يؤدّي فيروس VIH إلى انهيار عدد الخلايا LT4 وإضعاف المناعة؟',
        'كيف يسمح الانتقاء اللمّي للخلايا LB وتكاثرها بإنتاج أجسام مضادة نوعية؟',
        'ما الفرق بين الحماية الفورية بالاستمصال والحماية الطويلة بالتلقيح؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ فيروس VIH وليس آلية الانتقاء اللمّي للخلايا LB.',
        'مشكل علمي دقيق يربط الانتقاء اللمّي والتمايز بإنتاج الأجسام المضادة النوعية.',
        'السؤال يقارن التلقيح والاستمصال خارج موضوع الانتقاء اللمّي لـ LB.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : الانتقاء اللمّي لـ LB',
          templateAr: 'عند دخول المستضدّ يرتبط مباشرةً باللمّة الوحيدة من LB التي تملك {{t1}} متكاملًا بنيويًا مع محدّداته، فتُنتقى وتعبّر عن مستقبلات {{t2}}.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : التكاثر والتمايز',
          templateAr: 'بتحفيز IL-2 المفرز من LTh تتكاثر اللمّة المنتقاة وتتمايز إلى خلايا ذاكرة LBm وإلى {{t3}} غنية بالشبكة الهيولية وجهاز غولجي تفرز {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ المستضدّ هو الذي ينتقي اللمّة المؤهّلة مسبقًا لإنتاج أجسام مضادة نوعية له.',
      expectedBlanks: {
        t1: 'u4-sel-w1',
        t2: 'u4-sel-w2',
        t3: 'u4-sel-w3',
        t4: 'u4-sel-w4',
      },
      banqueMots: [
        { id: 'u4-sel-w1', texteAr: 'المستقبل BCR', estPiege: false },
        { id: 'u4-sel-w2', texteAr: 'الأنترلوكين IL-2', estPiege: false },
        { id: 'u4-sel-w3', texteAr: 'الخلايا البلازمية', estPiege: false },
        { id: 'u4-sel-w4', texteAr: 'أجسامًا مضادة نوعية', estPiege: false },
        { id: 'u4-sel-wt1', texteAr: 'المستقبل الغشائي TCR', estPiege: true, feedbackPiegeAr: 'المستقبل الغشائي للخلايا LB هو BCR (جسم مضاد غشائي) وليس TCR.' },
        { id: 'u4-sel-wt2', texteAr: 'جزيئات البرفورين', estPiege: true, feedbackPiegeAr: 'التحفيز الكيميائي لتكاثر وتمايز LB يتمّ بالأنترلوكين IL-2 لا البرفورين.' },
        { id: 'u4-sel-wt3', texteAr: 'الخلايا اللمفاوية LTc', estPiege: true, feedbackPiegeAr: 'تتمايز LB إلى خلايا بلازمية مفرزة للأجسام المضادة وليس إلى خلايا LTc.' },
      ],
    },
    regleOr: 'المستضدّ ينتقي لُمّة LB عبر BCR ← IL-2 يحفّز التكاثر والتمايز ← خلايا بلازمية تفرز أجسامًا مضادة.',
  },

  // 3) syn-u4-complexe-immun-phagocytose (compartments · 8 boîtes)
  {
    id: 'syn-u4-complexe-immun-phagocytose',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'المعقّد المناعي وإقصاؤه بالبلعمة عبر مستقبلات Fc',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن تشكيل المعقّد المناعي وتسهيل إقصائه بواسطة البلعمة.',
      lienEntreCompartiments: 'تشكّل معقّدات مناعية غير ذائبة',
      branches: [
        {
          id: 'u4-cim-form',
          titreAr: 'المرحلة 1 : تشكيل المعقّد المناعي',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'أجسام مضادة نوعية + مستضدّ' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-cim-s1', flecheAvant: 'موقع التثبيت' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-cim-s2' },
            { kind: 'fixed', texteAr: 'تشكّل معقّد مناعي (تراصّ/ترسيب)' },
          ],
        },
        {
          id: 'u4-cim-phag',
          titreAr: 'المرحلة 2 : البلعمة وإقصاء المعقّد',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-cim-s3', flecheAvant: 'مستقبل غشائي' },
            { kind: 'fixed', texteAr: 'اقتناص المعقّد بأرجل كاذبة' },
            { kind: 'fixed', texteAr: 'هضم إنزيمي بواسطة الليزوزومات' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-cim-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-cim-s1', texteAr: 'ارتباط نوعي بمحدّدات المستضدّ', estPiege: false },
        { id: 'u4-cim-s2', texteAr: 'إبطال مفعول المستضدّ ومنعه', estPiege: false },
        { id: 'u4-cim-s3', texteAr: 'تثبّت الجزء Fc على البلعمية', estPiege: false },
        { id: 'u4-cim-s4', texteAr: 'طرح الفضلات وإقصاء المستضدّ', estPiege: false },
        { id: 'u4-cim-t1', texteAr: 'تفكيك المستضدّ بالجسم المضاد', estPiege: true, feedbackPiegeAr: 'الجسم المضاد لا يفكّك المستضدّ؛ بل يبطل مفعوله ويسهّل بلعمته بالبلعميات.' },
        { id: 'u4-cim-t2', texteAr: 'تثبّت المنطقة المتغيّرة بـ CPA', estPiege: true, feedbackPiegeAr: 'الجزء الذي يرتبط بمستقبلات البلعمية هو الجزء الثابت Fc لا المنطقة المتغيّرة.' },
        { id: 'u4-cim-t3', texteAr: 'انحلال المعقّد بالبرفورين', estPiege: true, feedbackPiegeAr: 'المعقّدات المناعية تُقصى بالبلعمة والهضم الليزوزومي لا بالبرفورين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف تتعاون الأجسام المضادة والبلعميات الكبيرة لإقصاء المستضدّ.',
      introDebut: 'لا تستطيع الأجسام المضادة وحدها تخريب المستضدّات كيميائيًا، بل تتدخّل في خطوة تمهيدية حاسمة تتكامل مع نشاط البلعميات الكبيرة.',
      problemes: [
        'كيف تتعرّف الخلايا LTc تعرّفًا مزدوجًا على الخلايا المصابة بالفيروس؟',
        'كيف يؤدّي تشكيل المعقّد المناعي إلى إبطال مفعول المستضدّ وتسهيل بلعمته؟',
        'لماذا يفشل الجهاز المناعي في الحفاظ على التسامح الذاتي بالسكّري النمط 1؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الاستجابة الخلوية بـ LTc وليس التعاون بين الأجسام المضادة والبلعميات.',
        'مشكل علمي دقيق يربط تشكيل المعقّد المناعي بتسريع البلعمة وإقصاء المستضدّ.',
        'السؤال يخصّ أمراض المناعة الذاتية خارج موضوع المعقّد المناعي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : تشكيل المعقّد المناعي',
          templateAr: 'يرتبط الجسم المضاد بموقعه المتغيّر مع محدّدات المستضدّ مشكّلًا {{t1}}، ممّا يؤدّي إلى {{t2}} ومنع انتشاره أو تكاثره في العضوية.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : البلعمة وإقصاء المعقّد',
          templateAr: 'يتثبّت بعد ذلك {{t3}} للجسم المضاد على مستقبلات غشائية نوعية للبلعمية الكبيرة، فتقتنصه وتهضمه بإنزيمات {{t4}} ثمّ تطرح بقاياه خارجًا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الأجسام المضادة تُبطل مفعول المستضدّ وتسرّع إقصاءه النهائي عبر البلعمة.',
      expectedBlanks: {
        t1: 'u4-cim-w1',
        t2: 'u4-cim-w2',
        t3: 'u4-cim-w3',
        t4: 'u4-cim-w4',
      },
      banqueMots: [
        { id: 'u4-cim-w1', texteAr: 'المعقّد المناعي', estPiege: false },
        { id: 'u4-cim-w2', texteAr: 'إبطال مفعول المستضدّ', estPiege: false },
        { id: 'u4-cim-w3', texteAr: 'الجزء الثابت Fc', estPiege: false },
        { id: 'u4-cim-w4', texteAr: 'الليزوزومات', estPiege: false },
        { id: 'u4-cim-wt1', texteAr: 'تخريب المستضدّ وإتلافه', estPiege: true, feedbackPiegeAr: 'الأجسام المضادة تبطل مفعول المستضدّ ولا تخرّبه مباشرةً.' },
        { id: 'u4-cim-wt2', texteAr: 'المستقبل TCR', estPiege: true, feedbackPiegeAr: 'الربط بالبلعمية يتمّ عبر الجزء الثابت Fc للجسم المضاد ومستقبله الغشائي.' },
        { id: 'u4-cim-wt3', texteAr: 'قنوات البرفورين', estPiege: true, feedbackPiegeAr: 'هضم المعقّد المناعي داخل البلعمية تنفّذه إنزيمات الليزوزومات.' },
      ],
    },
    regleOr: 'الجسم المضاد لا يخرّب المستضدّ بنفسه: يبطل مفعوله (معقّد مناعي) ثمّ يثبّت Fc على البلعمية لهضمه.',
  },

  // 4) syn-u4-ltc-perforine (compartments · 8 boîtes)
  {
    id: 'syn-u4-ltc-perforine',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'التعرّف المزدوج للخلايا LTc والانحلال بالبرفورين',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية التعرّف المزدوج وتخريب الخلية المصابة بالبرفورين.',
      lienEntreCompartiments: 'إفراز البرفورين والغرانزيم نحو الهدف',
      branches: [
        {
          id: 'u4-ltc-rec',
          titreAr: 'المرحلة 1 : التعرّف المزدوج لـ LTc',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'خلية مصابة تعرض ببتيد مستضدّي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-ltc-s1', flecheAvant: 'تقديم على CMH-I' },
            { kind: 'fixed', texteAr: 'تثبيت إضافي بواسطة مؤشّر CD8' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-ltc-s2' },
          ],
        },
        {
          id: 'u4-ltc-lys',
          titreAr: 'المرحلة 2 : الانحلال الخلوي للهدف',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-ltc-s3', flecheAvant: 'إطراح خلوي' },
            { kind: 'fixed', texteAr: 'دخول الماء والشوارد والغرانزيم' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-ltc-s4' },
            { kind: 'fixed', texteAr: 'بلعمة بقايا الخلية المنحلّة' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-ltc-s1', texteAr: 'تكامل TCR مع المعقّد CMH-I/ببتيد', estPiege: false },
        { id: 'u4-ltc-s2', texteAr: 'تماس وثيق بين LTc والخلية الهدف', estPiege: false },
        { id: 'u4-ltc-s3', texteAr: 'بلمرة البرفورين وتشكّل ثقوب', estPiege: false },
        { id: 'u4-ltc-s4', texteAr: 'صدمة حلولية وانحلال الخلية', estPiege: false },
        { id: 'u4-ltc-t1', texteAr: 'تعرّف LTc عبر مؤشّر CMH-II', estPiege: true, feedbackPiegeAr: 'الخلايا المصابة تعرض الببتيد على CMH-I وتتعرف عليه LTc بـ TCR وCD8.' },
        { id: 'u4-ltc-t2', texteAr: 'إفراز أجسام مضادة من LTc', estPiege: true, feedbackPiegeAr: 'تخرّب LTc الخلايا المصابة بالبرفورين والغرانزيم لا بالأجسام المضادة.' },
        { id: 'u4-ltc-t3', texteAr: 'انحلال الخلايا السليمة المجاورة', estPiege: true, feedbackPiegeAr: 'بفضل التعرّف المزدوج والتماس الوثيق يقتصر التخريب على الخلية المصابة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف تتعرّف الخلايا LTc على الخلية المصابة وتُحدث انحلالها دون مسّ السليمة.',
      introDebut: 'تتخصّص الخلايا اللمفاوية التائية السامّة LTc في إقصاء الخلايا المصابة بالفيروسات والخلايا السرطانية بدقّة عالية.',
      problemes: [
        'كيف يفسّر اختلاف مؤشّرات CMH قبول الطعم الذاتي ورفض الطعم الغيري؟',
        'كيف تدمّر الخلايا LTc الخلية المصابة بدقّة دون المساس بالخلايا السليمة؟',
        'ما دور الأنترلوكين IL-1 في تحفيز الخلايا LT4 داخل العقد اللمفاوية؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ زرع الطعوم ولا يركّز على آلية البرفورين والصدمة الحلولية.',
        'مشكل علمي دقيق يجمع التعرّف المزدوج وآلية الانحلال بالبرفورين.',
        'السؤال يخصّ تنشيط LT4 بالبلعميات العارضة CPA لا دور LTc المنفّذة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : التعرّف المزدوج لـ LTc',
          templateAr: 'تتعرّف LTc على الخلية المصابة عبر {{t1}} بين مستقبلها TCR ومعقّد CMH-I/ببتيد مستضدّي بمساعدة {{t2}}، مما يضمن تماسًا نوعيًا يحمي الخلايا السليمة.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : الانحلال الخلوي للهدف',
          templateAr: 'تُفرز LTc حويصلات {{t3}} التي تتبلمر في غشاء الهدف مشكّلةً ثقوبًا تسمح بدخول الماء والشوارد، فتحدث {{t4}} تؤدّي إلى انحلال الخلية المصابة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ دقّة التعرّف المزدوج وفعالية البرفورين تضمنان إقصاء الخلايا المصابة بأمان.',
      expectedBlanks: {
        t1: 'u4-ltc-w1',
        t2: 'u4-ltc-w2',
        t3: 'u4-ltc-w3',
        t4: 'u4-ltc-w4',
      },
      banqueMots: [
        { id: 'u4-ltc-w1', texteAr: 'التعرّف المزدوج', estPiege: false },
        { id: 'u4-ltc-w2', texteAr: 'المؤشّر CD8', estPiege: false },
        { id: 'u4-ltc-w3', texteAr: 'البرفورين', estPiege: false },
        { id: 'u4-ltc-w4', texteAr: 'صدمة حلولية', estPiege: false },
        { id: 'u4-ltc-wt1', texteAr: 'المؤشّر CD4', estPiege: true, feedbackPiegeAr: 'المؤشّر الغشائي المميّز لـ LT8 وLTc هو CD8، بينما CD4 يخصّ LT4.' },
        { id: 'u4-ltc-wt2', texteAr: 'الأجسام المضادة', estPiege: true, feedbackPiegeAr: 'تُحدث LTc الثقوب الغشائية ببروتين البرفورين وليس بالأجسام المضادة.' },
        { id: 'u4-ltc-wt3', texteAr: 'المعقّد CMH-II', estPiege: true, feedbackPiegeAr: 'تعرّف LTc على الخلايا المصابة يتمّ عبر CMH-I لا CMH-II.' },
      ],
    },
    regleOr: 'تعرّف مزدوج (TCR+CD8 مع CMH-I+ببتيد) ← إطراح البرفورين ← ثقوب ← دخول الماء ← صدمة حلولية.',
  },

  // 5) syn-u4-vih-lt4 (parallel · 9 boîtes)
  {
    id: 'syn-u4-vih-lt4',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'استهداف فيروس VIH للخلايا LT4 وانهيار المناعة',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن كفاءة الجهاز المناعي السليم وانهياره عند الإصابة بفيروس VIH.',
      noeudCommun: 'الخلايا LT4 المحورية في المناعة النوعية',
      branches: [
        {
          id: 'u4-vih-norm',
          titreAr: 'جهاز مناعي سليم (بلا VIH)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'عدد LT4 طبيعي (فوق 500/mm³)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-vih-s1' },
            { kind: 'fixed', texteAr: 'تنشيط فعّال للخلايا LB وLT8' },
            { kind: 'fixed', texteAr: 'إقصاء فعّال للأمراض الانتهازية' },
          ],
        },
        {
          id: 'u4-vih-sida',
          titreAr: 'عدوى فيروس VIH (مرحلة السيدا)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت gp120 على مستقبل CD4', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-vih-s2', flecheAvant: 'نسخ عكسي وتكاثر', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-vih-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-vih-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-vih-s1', texteAr: 'إفراز كافٍ للأنترلوكين IL-2', estPiege: false },
        { id: 'u4-vih-s2', texteAr: 'تخريب تدريجي للخلايا LT4', estPiege: false },
        { id: 'u4-vih-s3', texteAr: 'انعدام IL-2 وتعطّل LB وLT8', estPiege: false },
        { id: 'u4-vih-s4', texteAr: 'عجز مناعي وظهور أمراض انتهازية', estPiege: false },
        { id: 'u4-vih-t1', texteAr: 'استهداف VIH للخلايا اللمفاوية LB', estPiege: true, feedbackPiegeAr: 'فيروس VIH يستهدف أساسًا الخلايا الحاملة لـ CD4 (LT4 والبلعميات) لا LB.' },
        { id: 'u4-vih-t2', texteAr: 'استمرار إنتاج IL-2 دون LT4', estPiege: true, feedbackPiegeAr: 'تراجع LT4 يوقف إفراز IL-2 فتنطفئ كلتا الاستجابتين الخلطية والخلوية.' },
        { id: 'u4-vih-t3', texteAr: 'ارتفاع عدد LT4 في مرحلة السيدا', estPiege: true, feedbackPiegeAr: 'مرحلة السيدا تتميّز بانخفاض حادّ لعدد LT4 إلى ما دون 200 خلية/mm³.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يؤدّي استهداف فيروس VIH للخلايا LT4 إلى عجز مناعي شامل.',
      introDebut: 'يسبّب فيروس VIH فقدان المناعة المكتسبة (السيدا)، فتصبح العضوية عاجزة عن مقاومة أبسط الأمراض الانتهازية في المراحل المتقدّمة.',
      problemes: [
        'كيف يعيد الجسم المضاد Anti-PD1 فعالية الخلايا LTc ضدّ الأورام؟',
        'كيف تُنتقى لُمّة LB النوعية عند دخول مستضدّ بكتيري إلى الدم؟',
        'لماذا يؤدّي استهداف فيروس VIH للخلايا LT4 إلى انهيار الاستجابتين الخلطية والخلوية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ العلاج المناعي ضدّ السرطان لا فيروس VIH.',
        'السؤال يخصّ الانتقاء اللمّي لـ LB ولا يفسّر آلية فقدان المناعة المكتسبة.',
        'مشكل علمي دقيق يربط استهداف LT4 بانهيار كلتا الاستجابتين وظهور العجز المناعي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الجهاز المناعي السليم',
          templateAr: 'في الحالة السليمة تشكّل {{t1}} محور المناعة النوعية، إذ تتمايز إلى LTh وتفرز {{t2}} الضروري لتكاثر وتمايز كلٍّ من LB وLT8 لإقصاء المستضدّات.',
        },
        {
          etiquetteBrancheAr: 'عدوى فيروس VIH',
          templateAr: 'يرتبط فيروس VIH عبر غليكوبروتين {{t3}} بمستقبل CD4 على سطح LT4 فيتكاثر داخلها ويخرّبها، فينعدم IL-2 وتتعطّل المناعة النوعية فتظهر {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تخريب LT4 يضرب الحلقة المركزية للتحفيز المناعي فيؤدّي إلى عجز مناعي مكتسب.',
      expectedBlanks: {
        t1: 'u4-vih-w1',
        t2: 'u4-vih-w2',
        t3: 'u4-vih-w3',
        t4: 'u4-vih-w4',
      },
      banqueMots: [
        { id: 'u4-vih-w1', texteAr: 'الخلايا LT4', estPiege: false },
        { id: 'u4-vih-w2', texteAr: 'الأنترلوكين IL-2', estPiege: false },
        { id: 'u4-vih-w3', texteAr: 'البروتين gp120', estPiege: false },
        { id: 'u4-vih-w4', texteAr: 'الأمراض الانتهازية', estPiege: false },
        { id: 'u4-vih-wt1', texteAr: 'المستقبل CD8', estPiege: true, feedbackPiegeAr: 'التكامل البنيوي لفيروس VIH يتمّ بين gp120 الفيروسي والمستقبل الغشائي CD4.' },
        { id: 'u4-vih-wt2', texteAr: 'الخلايا البلازمية', estPiege: true, feedbackPiegeAr: 'الخلية المحورية المفرزة لـ IL-2 والمستهدفة من VIH هي LT4 لا البلازمية.' },
        { id: 'u4-vih-wt3', texteAr: 'البرفورين', estPiege: true, feedbackPiegeAr: 'المبلّغ الكيميائي المحفّز لتكاثر LB وLT8 هو الأنترلوكين IL-2 لا البرفورين.' },
      ],
    },
    regleOr: 'gp120 ↔ CD4 ← تخريب LT4 ← نقص IL-2 ← شلل LB وLT8 ← عجز مناعي وأمراض انتهازية.',
  },

  // 6) syn-u4-memoire-immunitaire (parallel · 9 boîtes)
  {
    id: 'syn-u4-memoire-immunitaire',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'الاستجابة الأولية مقابل الاستجابة الثانوية (الذاكرة المناعية)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن خصائص الاستجابة المناعية الأولية والثانوية تجاه نفس المستضدّ.',
      noeudCommun: 'تعرّض العضوية لنفس المستضدّ (أوّل وثانٍ)',
      branches: [
        {
          id: 'u4-mem-prim',
          titreAr: 'استجابة أولية (تماس أوّل)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'لُمّة محدودة من LB وLT ساذجة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-mem-s1' },
            { kind: 'fixed', texteAr: 'إنتاج متوسّط ومؤقّت للأجسام' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-mem-s2' },
          ],
        },
        {
          id: 'u4-mem-sec',
          titreAr: 'استجابة ثانوية (تماس ثانٍ)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تدخّل فوري لخلايا الذاكرة الكثيرة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-mem-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-mem-s4' },
            { kind: 'fixed', texteAr: 'إقصاء سريع للمستضدّ قبل المرض' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-mem-s1', texteAr: 'زمن استجابة طويل (عدّة أيام)', estPiege: false },
        { id: 'u4-mem-s2', texteAr: 'تشكّل خلايا ذاكرة LBm وLTm', estPiege: false },
        { id: 'u4-mem-s3', texteAr: 'استجابة سريعة جدًا (زمن قصير)', estPiege: false },
        { id: 'u4-mem-s4', texteAr: 'كمّية ضخمة ودائمة للأجسام', estPiege: false },
        { id: 'u4-mem-t1', texteAr: 'بطء الاستجابة الثانوية أكثر', estPiege: true, feedbackPiegeAr: 'العكس: الاستجابة الثانوية أسرع بكثير بفضل جاهزية خلايا الذاكرة.' },
        { id: 'u4-mem-t2', texteAr: 'غياب الذاكرة بعد التماس الأوّل', estPiege: true, feedbackPiegeAr: 'الاستجابة الأولية تُنتج خلايا ذاكرة طويلة العمر (LBm وLTm) تبقى جاهزة.' },
        { id: 'u4-mem-t3', texteAr: 'حماية ضدّ كلّ أنواع المستضدّات', estPiege: true, feedbackPiegeAr: 'الذاكرة المناعية نوعية ولا تحمي إلا ضدّ نفس المستضدّ الذي حُفّزت به.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين الاستجابة المناعية الأولية والثانوية مبرِزًا دور الخلايا الذاكرة.',
      introDebut: 'عند دخول نفس المستضدّ إلى العضوية مرّة ثانية، يختلف تطوّر كمّية الأجسام المضادة وسرعة الردّ المناعي بوضوح مقارنةً بالتماس الأوّل.',
      problemes: [
        'كيف تكون الاستجابة الثانوية أسرع وأقوى من الأولية بفضل الذاكرة المناعية؟',
        'كيف تعالج البلعمية الكبيرة المستضدّ وتعرضه على سطحها عبر CMH-II؟',
        'ما دور الجزء الثابت Fc للأجسام المضادة في تسريع عملية البلعمة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يقارن سرعة وقوّة الاستجابتين الأولية والثانوية بدور الذاكرة.',
        'السؤال يخصّ عرض المستضدّ بالبلعمية العارضة لا مقارنة الاستجابة الأولية والثانوية.',
        'السؤال يخصّ المعقّد المناعي والبلعمة خارج موضوع الذاكرة المناعية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الاستجابة الأولية (التماس الأوّل)',
          templateAr: 'في التماس الأوّل يكون عدد اللمفاويات الساذجة النوعية قليلًا، فتتطلّب الاستجابة {{t1}} لإنتاج كمّية متوسّطة من الأجسام المضادة وتشكيل {{t2}} طويلة العمر.',
        },
        {
          etiquetteBrancheAr: 'الاستجابة الثانوية (التماس الثاني)',
          templateAr: 'عند التماس الثاني بنفس المستضدّ تتدخّل خلايا الذاكرة الكثيرة فورًا، فتكون الاستجابة {{t3}} مع إنتاج ضخم ومستدام للأجسام المضادة يقصي المستضدّ سريعًا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ {{t4}} هي الأساس العلمي لفعالية التلقيح وتكرار الجرعات الداعمة.',
      expectedBlanks: {
        t1: 'u4-mem-w1',
        t2: 'u4-mem-w2',
        t3: 'u4-mem-w3',
        t4: 'u4-mem-w4',
      },
      banqueMots: [
        { id: 'u4-mem-w1', texteAr: 'زمن استجابة طويل', estPiege: false },
        { id: 'u4-mem-w2', texteAr: 'خلايا الذاكرة', estPiege: false },
        { id: 'u4-mem-w3', texteAr: 'سريعة وقوية', estPiege: false },
        { id: 'u4-mem-w4', texteAr: 'الذاكرة المناعية النوعية', estPiege: false },
        { id: 'u4-mem-wt1', texteAr: 'استجابة لا نوعية', estPiege: true, feedbackPiegeAr: 'الذاكرة المناعية استجابة نوعية دقيقة موجّهة لنفس المستضدّ المحفّز.' },
        { id: 'u4-mem-wt2', texteAr: 'انعدام الأجسام المضادة', estPiege: true, feedbackPiegeAr: 'الاستجابة الأولية تُنتج أجسامًا مضادة وتُكوّن خلايا ذاكرة LBm وLTm.' },
        { id: 'u4-mem-wt3', texteAr: 'نقص عدد الخلايا', estPiege: true, feedbackPiegeAr: 'قوّة الاستجابة الثانوية تعود لوفرة وسرعة استجابة خلايا الذاكرة.' },
      ],
    },
    regleOr: 'الأولية: بطيئة ومتوسّطة وتبني الذاكرة (LBm/LTm)؛ الثانوية: فورية وقوية وطويلة المدى لنفس المستضدّ.',
  },

  // 7) syn-u4-vaccination-serotherapie (parallel · 9 boîtes)
  {
    id: 'syn-u4-vaccination-serotherapie',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'التلقيح (مناعة نشطة) مقابل الاستمصال (مناعة سلبية)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن مبدأ وخصائص كلّ من التلقيح والاستمصال في حماية العضوية.',
      noeudCommun: 'حماية العضوية من مستضدّ خطير (كالكزاز)',
      branches: [
        {
          id: 'u4-vac-vacc',
          titreAr: 'التلقيح (مناعة مكتسبة نشطة)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'حقن مستضدّ مضعّف (أناتوكسين)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-vac-s1' },
            { kind: 'fixed', texteAr: 'حماية بطيئة البداية لكن طويلة' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-vac-s2' },
          ],
        },
        {
          id: 'u4-vac-sero',
          titreAr: 'الاستمصال (مناعة منقولة سلبية)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'حقن مصل غنيّ بأجسام مضادة جاهزة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-vac-s3' },
            { kind: 'fixed', texteAr: 'تلاشي الأجسام بعد أسابيع قليلة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-vac-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-vac-s1', texteAr: 'تحفيز الجهاز وتشكيل خلايا ذاكرة', estPiege: false },
        { id: 'u4-vac-s2', texteAr: 'استعمال وقائي قبل الإصابة', estPiege: false },
        { id: 'u4-vac-s3', texteAr: 'حماية فورية دون تشكيل ذاكرة', estPiege: false },
        { id: 'u4-vac-s4', texteAr: 'استعمال علاجي استعجالي فوري', estPiege: false },
        { id: 'u4-vac-t1', texteAr: 'تكوين ذاكرة مناعية بالاستمصال', estPiege: true, feedbackPiegeAr: 'الاستمصال ينقل أجسامًا مضادة جاهزة لا تُنشّط لمفاويات المريض ولا تشكّل ذاكرة.' },
        { id: 'u4-vac-t2', texteAr: 'حماية فورية لحظية بالتلقيح', estPiege: true, feedbackPiegeAr: 'التلقيح يحتاج بضعة أيام لتفعيل الاستجابة الأولية وتكوين الذاكرة.' },
        { id: 'u4-vac-t3', texteAr: 'حقن توكسين فعّال في التلقيح', estPiege: true, feedbackPiegeAr: 'اللقاح يستعمل مستضدًّا مضعّفًا أو أناتوكسين غير ممرض يحافظ على قدرته المستضدّية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين التلقيح والاستمصال مبيّنًا مبدأ كلّ منهما ومجال استعماله.',
      introDebut: 'يعتمد الطبّ الحديث على التلقيح والاستمصال لتعزيز الدفاع المناعي ضدّ الأمراض المعدية الخطيرة، لكن لكلّ طريقة هدفها وآليتها.',
      problemes: [
        'ما آلية تشكّل ثقوب البرفورين في غشاء الخلية المصابة بالفيروس؟',
        'كيف يختلف مبدأ التلقيح عن الاستمصال من حيث الحماية والذاكرة والاستعمال؟',
        'لماذا تنهار الاستجابة المناعية عند انخفاض عدد الخلايا LT4 دون 200/mm³؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ عمل LTc بالبرفورين وليس المقارنة بين التلقيح والاستمصال.',
        'مشكل علمي دقيق يوازن بين التلقيح والاستمصال في الآلية والذاكرة ومجال الاستعمال.',
        'السؤال يخصّ مرحلة السيدا بفيروس VIH خارج موضوع التلقيح والاستمصال.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التلقيح (مناعة نشطة)',
          templateAr: 'يقوم التلقيح على حقن مستضدّ مضعّف غير ممرض مثل {{t1}}، فيُكسب العضوية مناعة نشطة بطيئة البداية لكنها طويلة الأمد بفضل تكوين {{t2}}، لذا يُستعمل للوقاية.',
        },
        {
          etiquetteBrancheAr: 'الاستمصال (مناعة سلبية)',
          templateAr: 'أمّا الاستمصال فيحقن {{t3}} تبطل مفعول المستضدّ مباشرةً؛ فيوفّر حماية {{t4}} دون تشكيل ذاكرة مناعية، ويُستعمل للعلاج الاستعجالي عند الإصابة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التلقيح وقائي طويل المدى بينما الاستمصال علاجي فوري ومؤقّت، ويمكن الجمع بينهما في حالات الخطر.',
      expectedBlanks: {
        t1: 'u4-vac-w1',
        t2: 'u4-vac-w2',
        t3: 'u4-vac-w3',
        t4: 'u4-vac-w4',
      },
      banqueMots: [
        { id: 'u4-vac-w1', texteAr: 'الأناتوكسين', estPiege: false },
        { id: 'u4-vac-w2', texteAr: 'خلايا ذاكرة', estPiege: false },
        { id: 'u4-vac-w3', texteAr: 'أجسامًا مضادة جاهزة', estPiege: false },
        { id: 'u4-vac-w4', texteAr: 'فورية ومؤقّتة', estPiege: false },
        { id: 'u4-vac-wt1', texteAr: 'مناعة دائمة', estPiege: true, feedbackPiegeAr: 'الأجسام المضادة المنقولة بالاستمصال تتلاشى تدريجيًا فتوفر حماية مؤقّتة.' },
        { id: 'u4-vac-wt2', texteAr: 'البرفورين', estPiege: true, feedbackPiegeAr: 'المصل العلاجي يحتوي أجسامًا مضادة جاهزة ونوعية وليس البرفورين.' },
        { id: 'u4-vac-wt3', texteAr: 'المعقّد CMH-I', estPiege: true, feedbackPiegeAr: 'اللقاح ضدّ الكزاز يعتمد على حقن الأناتوكسين المضعّف لتحفيز المناعة النشطة.' },
      ],
    },
    regleOr: 'تلقيح = مستضدّ مضعّف ← مناعة نشطة بطيئة ودائمة (وقائي)؛ استمصال = أجسام جاهزة ← مناعة سلبية فورية ومؤقّتة (علاجي).',
  },

  // 8) syn-u4-anti-pd1-tumeur (parallel · 9 boîtes)
  {
    id: 'syn-u4-anti-pd1-tumeur',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'الإفلات الورمي (PD-L1/PD-1) والعلاج بـ Anti-PD1',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الإفلات الورمي عبر PD-L1/PD-1 ورفع التثبيط بالجسم المضاد Anti-PD1.',
      noeudCommun: 'تعرّف الخلية LTc على خلية سرطانية',
      branches: [
        {
          id: 'u4-pd1-esc',
          titreAr: 'غياب العلاج (إفلات ورمي)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'عرض الورم لبروتين PD-L1', blocage: true },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-pd1-s1', flecheAvant: 'إشارة كابحة', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-pd1-s2', blocage: true },
            { kind: 'fixed', texteAr: 'استمرار تكاثر الخلايا السرطانية', blocage: true },
          ],
        },
        {
          id: 'u4-pd1-tx',
          titreAr: 'بوجود الجسم المضاد Anti-PD1',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'حجب مستقبل PD-1 على غشاء LTc' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-pd1-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-pd1-s4' },
            { kind: 'fixed', texteAr: 'تراجع الورم بفعالية LTc' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-pd1-s1', texteAr: 'ارتباط PD-L1 بمستقبل PD-1', estPiege: false },
        { id: 'u4-pd1-s2', texteAr: 'تثبيط إفراز البرفورين من LTc', estPiege: false },
        { id: 'u4-pd1-s3', texteAr: 'منع ارتباط PD-L1 ورفع التثبيط', estPiege: false },
        { id: 'u4-pd1-s4', texteAr: 'عودة البرفورين وتخريب الورم', estPiege: false },
        { id: 'u4-pd1-t1', texteAr: 'إفراز Anti-PD1 للبرفورين نفسه', estPiege: true, feedbackPiegeAr: 'Anti-PD1 يحجب المستقبل PD-1 فحسب؛ الخلايا LTc هي التي تفرز البرفورين.' },
        { id: 'u4-pd1-t2', texteAr: 'تنشيط LTc عبر ارتباط PD-L1', estPiege: true, feedbackPiegeAr: 'ارتباط PD-L1 بمستقبل PD-1 يرسل إشارة مثبّطة تكبح نشاط LTc.' },
        { id: 'u4-pd1-t3', texteAr: 'تثبيط LTc بواسطة Anti-PD1', estPiege: true, feedbackPiegeAr: 'الجسم المضاد Anti-PD1 يرفع الكبح عن LTc فيعيد لها قدرتها على تخريب الورم.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف تفلت الخلايا السرطانية من LTc وكيف يعيد Anti-PD1 تدمير الورم.',
      introDebut: 'رغم وجود خلايا LTc قادرة على التعرّف على الخلايا السرطانية، تتمكّن بعض الأورام من تعطيلها والاستمرار في النموّ.',
      problemes: [
        'كيف تنتج الخلايا البلازمية أجسامًا مضادة نوعية ضدّ المستضدّات البكتيرية؟',
        'ما دور نظام CMH في التمييز بين الطعم الذاتي والطعم الغيري؟',
        'كيف تُثبّط الخلايا السرطانية نشاط LTc وكيف يعيد Anti-PD1 فعاليتها ضدّ الورم؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ الاستجابة الخلطية ولا يعالج الإفلات الورمي والعلاج بـ Anti-PD1.',
        'السؤال يخصّ زرع الطعوم خارج موضوع العلاج المناعي للسرطان.',
        'مشكل علمي دقيق يجمع آلية الإفلات الورمي وآلية تدخّل Anti-PD1.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الإفلات الورمي (غياب العلاج)',
          templateAr: 'تعرض بعض الخلايا السرطانية بروتين PD-L1 الذي يرتبط بـ {{t1}} على غشاء LTc، فيرسل إشارة مثبّطة توقف {{t2}} وتسمح باستمرار نموّ الورم.',
        },
        {
          etiquetteBrancheAr: 'العلاج بـ Anti-PD1',
          templateAr: 'عند حقن الجسم المضاد العلاجي {{t3}}، يتثبّت على المستقبل PD-1 ويحجبه عن PD-L1، ممّا يرفع الكبح عن LTc ويعيد لها قدرتها على {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ العلاج المناعي بـ Anti-PD1 لا يهاجم الورم مباشرةً بل يحرّر الخلايا LTc لتخريبه.',
      expectedBlanks: {
        t1: 'u4-pd1-w1',
        t2: 'u4-pd1-w2',
        t3: 'u4-pd1-w3',
        t4: 'u4-pd1-w4',
      },
      banqueMots: [
        { id: 'u4-pd1-w1', texteAr: 'المستقبل PD-1', estPiege: false },
        { id: 'u4-pd1-w2', texteAr: 'إفراز البرفورين', estPiege: false },
        { id: 'u4-pd1-w3', texteAr: 'Anti-PD1', estPiege: false },
        { id: 'u4-pd1-w4', texteAr: 'تخريب الخلايا السرطانية', estPiege: false },
        { id: 'u4-pd1-wt1', texteAr: 'المعقّد CMH-II', estPiege: true, feedbackPiegeAr: 'المستقبل المثبّط الذي يستغلّه بروتين الورم PD-L1 على LTc هو PD-1.' },
        { id: 'u4-pd1-wt2', texteAr: 'تشكيل خلايا بلازمية', estPiege: true, feedbackPiegeAr: 'الوظيفة المكبوحة في الخلية LTc هي إفراز البرفورين لتخريب الورم.' },
        { id: 'u4-pd1-wt3', texteAr: 'الأناتوكسين', estPiege: true, feedbackPiegeAr: 'الجسم المضاد العلاجي الذي يحجب PD-1 هو Anti-PD1 وليس الأناتوكسين.' },
      ],
    },
    regleOr: 'PD-L1 + PD-1 = فرملة LTc؛ Anti-PD1 يحجب PD-1 ← يرفع الفرملة ← LTc تفرز البرفورين وتخرّب الورم.',
  },

  // 9) syn-u4-maladie-auto-immune (parallel · 9 boîtes)
  {
    id: 'syn-u4-maladie-auto-immune',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'التسامح المناعي مقابل مرض المناعة الذاتية (السكّري نمط 1)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن التسامح المناعي الطبيعي بآلية المناعة الذاتية في السكّري نمط 1.',
      noeudCommun: 'نضج الخلايا T وتعرّف ببتيدات الذات',
      branches: [
        {
          id: 'u4-aut-tol',
          titreAr: 'الحالة الطبيعية (التسامح المناعي)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تعرّف قوي للـ LT على ببتيدات الذات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-aut-s1' },
            { kind: 'fixed', texteAr: 'عدم مهاجمة خلايا β البنكرياسية' },
            { kind: 'fixed', texteAr: 'إفراز طبيعي للأنسولين وتوازن' },
          ],
        },
        {
          id: 'u4-aut-dis',
          titreAr: 'مرض مناعة ذاتية (سكّري نمط 1)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'فشل إقصاء لُمّة LT ذاتية التفاعل', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-aut-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-aut-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-aut-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-aut-s1', texteAr: 'إقصاء اللمّات ذاتية التفاعل', estPiege: false },
        { id: 'u4-aut-s2', texteAr: 'تنشيط LTc ضدّ خلايا β للذات', estPiege: false },
        { id: 'u4-aut-s3', texteAr: 'تخريب خلايا β المنتجة للأنسولين', estPiege: false },
        { id: 'u4-aut-s4', texteAr: 'نقص الأنسولين وارتفاع التحلّون', estPiege: false },
        { id: 'u4-aut-t1', texteAr: 'مهاجمة مستضدّ فيروسي خارجي', estPiege: true, feedbackPiegeAr: 'في مرض المناعة الذاتية يُهاجم الجهاز المناعي خلايا الذات السليمة نفسها.' },
        { id: 'u4-aut-t2', texteAr: 'تخريب الخلايا LT4 بفيروس VIH', estPiege: true, feedbackPiegeAr: 'تخريب LT4 يخصّ العجز المناعي (السيدا)، أمّا السكّري نمط 1 فمرض مناعة ذاتية.' },
        { id: 'u4-aut-t3', texteAr: 'زيادة إفراز الأنسولين بالمرض', estPiege: true, feedbackPiegeAr: 'تخريب خلايا β يؤدّي إلى نقص حادّ في إفراز الأنسولين وارتفاع السكّر في الدم.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يؤدّي اختلال التسامح المناعي إلى ظهور مرض السكّري من النمط 1.',
      introDebut: 'يحافظ الجهاز المناعي السليم على خلايا الجسم بفضل التسامح تجاه الذات، غير أنّ اختلال هذه الآلية يولّد أمراض المناعة الذاتية.',
      problemes: [
        'كيف يؤدّي اختلال التسامح المناعي إلى تخريب خلايا β وظهور السكّري نمط 1؟',
        'كيف تتكامل الأجسام المضادة والبلعميات الكبيرة في إقصاء البكتيريا خارج الخلوية؟',
        'ما الفرق بين سرعة الاستجابة الأولية والاستجابة الثانوية لنفس المستضدّ؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط فشل التسامح المناعي بتخريب خلايا β وظهور السكّري نمط 1.',
        'السؤال يخصّ المعقّد المناعي والبلعمة خارج موضوع المناعة الذاتية.',
        'السؤال يخصّ الذاكرة المناعية وليس اختلال التسامح تجاه الذات.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية (التسامح المناعي)',
          templateAr: 'أثناء النضج في الغدّة التيموسية تُقصى اللمفاويات التي تتفاعل بقوّة مع ببتيدات الذات، ممّا يحقّق {{t1}} ويحمي خلايا العضوية من أيّ هجوم.',
        },
        {
          etiquetteBrancheAr: 'مرض المناعة الذاتية (السكّري نمط 1)',
          templateAr: 'عند إفلات لُمّات LT {{t2}} وتنشيطها، تهاجم الخلايا LTc السامّة {{t3}} في جزر لانغرهانس وتخرّبها بالبرفورين، فيحدث {{t4}} وارتفاع مزمن للتحلّون.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ أمراض المناعة الذاتية تنجم عن فشل التسامح المناعي وتوجّه الردّ النوعي ضدّ الذات.',
      expectedBlanks: {
        t1: 'u4-aut-w1',
        t2: 'u4-aut-w2',
        t3: 'u4-aut-w3',
        t4: 'u4-aut-w4',
      },
      banqueMots: [
        { id: 'u4-aut-w1', texteAr: 'التسامح المناعي', estPiege: false },
        { id: 'u4-aut-w2', texteAr: 'ذاتية التفاعل', estPiege: false },
        { id: 'u4-aut-w3', texteAr: 'خلايا β البنكرياسية', estPiege: false },
        { id: 'u4-aut-w4', texteAr: 'نقص الأنسولين', estPiege: false },
        { id: 'u4-aut-wt1', texteAr: 'الرفض الطعمي', estPiege: true, feedbackPiegeAr: 'حماية العضوية من مهاجمة خلاياها تُسمّى التسامح المناعي لا الرفض الطعمي.' },
        { id: 'u4-aut-wt2', texteAr: 'المعقّدات المناعية', estPiege: true, feedbackPiegeAr: 'الخلايا المستهدفة بالتخريب في السكّري نمط 1 هي خلايا β البنكرياسية.' },
        { id: 'u4-aut-wt3', texteAr: 'العجز المناعي', estPiege: true, feedbackPiegeAr: 'تخريب خلايا β يسبّب نقص الأنسولين وليس عجزًا مناعيًا شاملًا.' },
      ],
    },
    regleOr: 'النضج التيموسي يقصي اللمّات ذاتية التفاعل؛ إفلاتها يوجّه LTc ضدّ خلايا الذات (مثل خلايا β في السكّري 1).',
  },

  // 10) syn-u4-cpa-activation-lt4 (compartments · 8 boîtes)
  {
    id: 'syn-u4-cpa-activation-lt4',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'عرض المستضدّ عبر CPA وتنشيط الخلايا LT4 إلى LTh',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح دور البلعمية العارضة CPA في تنشيط الخلايا LT4 نحو LTh.',
      lienEntreCompartiments: 'انتقاء وتنشيط LT4 عبر CMH-II/CD4',
      branches: [
        {
          id: 'u4-cpa-pres',
          titreAr: 'المرحلة 1 : عرض المستضدّ بالبلعمية CPA',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'بلعمة المستضدّ وهضمه جزئيًا' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-cpa-s1', flecheAvant: 'عرض غشائي' },
            { kind: 'fixed', texteAr: 'هجرة CPA نحو العقد اللمفاوية' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-cpa-s2' },
          ],
        },
        {
          id: 'u4-cpa-lt4',
          titreAr: 'المرحلة 2 : تنشيط LT4 إلى LTh',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-cpa-s3', flecheAvant: 'تعرّف مزدوج' },
            { kind: 'fixed', texteAr: 'تحفيز ذاتي لـ LT4 بالأنترلوكين' },
            { kind: 'fixed', texteAr: 'تكاثر وتمايز LT4 إلى LTh مفرزة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-cpa-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-cpa-s1', texteAr: 'تثبيت الببتيد على جزيئة CMH-II', estPiege: false },
        { id: 'u4-cpa-s2', texteAr: 'إفراز الأنترلوكين IL-1 المنبّه', estPiege: false },
        { id: 'u4-cpa-s3', texteAr: 'ارتباط TCR وCD4 بـ CMH-II/ببتيد', estPiege: false },
        { id: 'u4-cpa-s4', texteAr: 'إفراز IL-2 المحفّز لـ LB وLT8', estPiege: false },
        { id: 'u4-cpa-t1', texteAr: 'تعرّف LT4 على المعقّد CMH-I', estPiege: true, feedbackPiegeAr: 'تتعرّف الخلايا LT4 على الببتيد المستضدّي المعروض على CMH-II لا CMH-I.' },
        { id: 'u4-cpa-t2', texteAr: 'تحوّل البلعمية إلى خلية بلازمية', estPiege: true, feedbackPiegeAr: 'البلعمية العارضة CPA تنشّط LT4 ولا تتحوّل أبدًا إلى خلية بلازمية.' },
        { id: 'u4-cpa-t3', texteAr: 'إفراز البرفورين من الخلايا LTh', estPiege: true, feedbackPiegeAr: 'الخلايا المساعدة LTh تفرز الأنترلوكين IL-2 للتحفيز لا البرفورين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف تنشّط البلعمية العارضة CPA الخلايا LT4 لتقود الاستجابة النوعية.',
      introDebut: 'تبدأ الاستجابة المناعية النوعية بتعاون وثيق بين المناعة الفطرية والمكتسبة عبر الخلايا العارضة للمستضدّ (CPA) واللمفاويات LT4.',
      problemes: [
        'كيف تحمي الأجسام المضادة المقترنة الخلايا السليمة عند استهداف الأورام؟',
        'كيف تعرض البلعمية الكبيرة المستضدّ وتنشّط الخلايا LT4 لإفراز IL-2؟',
        'ما العلاقة بين انخفاض عدد LT4 وظهور الأمراض الانتهازية في السيدا؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الأجسام المضادة العلاجية المقترنة وليس عرض المستضدّ بـ CPA.',
        'مشكل علمي دقيق يربط دور CPA في العرض عبر CMH-II بتنشيط LT4 وإفراز IL-2.',
        'السؤال يخصّ فيروس VIH خارج موضوع التنشيط الطبيعي لـ LT4 عبر CPA.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : عرض المستضدّ بالبلعمية CPA',
          templateAr: 'تبتلع البلعمية الكبيرة المستضدّ وتهضمه جزئيًا لتعرض ببتيداته على سطحها مرتبطةً بـ {{t1}}، وتفرز IL-1 لتنبيه اللمفاويات LT4.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : تنشيط LT4 إلى LTh',
          templateAr: 'تتعرّف لُمّة LT4 النوعية على المعقّد عبر مستقبلها TCR وبمساعدة {{t2}}، فتتكاثر بالتحفيز الذاتي وتتمايز إلى {{t3}} التي تفرز {{t4}} لتحفيز LB وLT8.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ عرض المستضدّ بـ CPA عبر CMH-II هو الشرارة الأولى لتنشيط محور LT4 في المناعة النوعية.',
      expectedBlanks: {
        t1: 'u4-cpa-w1',
        t2: 'u4-cpa-w2',
        t3: 'u4-cpa-w3',
        t4: 'u4-cpa-w4',
      },
      banqueMots: [
        { id: 'u4-cpa-w1', texteAr: 'المعقّد CMH-II', estPiege: false },
        { id: 'u4-cpa-w2', texteAr: 'المؤشّر CD4', estPiege: false },
        { id: 'u4-cpa-w3', texteAr: 'الخلايا LTh', estPiege: false },
        { id: 'u4-cpa-w4', texteAr: 'الأنترلوكين IL-2', estPiege: false },
        { id: 'u4-cpa-wt1', texteAr: 'المعقّد CMH-I', estPiege: true, feedbackPiegeAr: 'البلعمية العارضة CPA تقدّم الببتيد للخلايا LT4 عبر CMH-II وليس CMH-I.' },
        { id: 'u4-cpa-wt2', texteAr: 'المؤشّر CD8', estPiege: true, feedbackPiegeAr: 'تعرّف LT4 على CMH-II يستعين بالمؤشّر الغشائي CD4 لا CD8.' },
        { id: 'u4-cpa-wt3', texteAr: 'البرفورين', estPiege: true, feedbackPiegeAr: 'تُفرز الخلايا LTh المساعدة الأنترلوكين IL-2 لتنشيط LB وLT8 لا البرفورين.' },
      ],
    },
    regleOr: 'CPA تهضم المستضدّ ← تعرضه على CMH-II + تفرز IL-1 ← LT4 (TCR+CD4) ← LTh تفرز IL-2.',
  },

  // 11) syn-u4-anticorps-monoclonaux (parallel · 9 boîtes)
  {
    id: 'syn-u4-anticorps-monoclonaux',
    unitId: 'u4',
    uniteLabel: 'الدفاع عن الذات',
    titreCourt: 'الأجسام المضادة وحيدة النسيلة المقترنة (العلاج الموجَّه)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن العلاج الكيميائي العام بالعلاج الموجَّه بالأجسام المضادة المقترنة.',
      noeudCommun: 'خلايا ورمية تحمل مستضدًّا سطحيًا نوعيًا',
      branches: [
        {
          id: 'u4-mab-chem',
          titreAr: 'العلاج الكيميائي غير الموجَّه',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'انتشار الدواء نحو كلّ الخلايا', blocage: true },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u4-mab-s1', blocage: true },
            { kind: 'fixed', texteAr: 'أعراض جانبية شديدة على المريض', blocage: true },
            { kind: 'fixed', texteAr: 'ضعف الانتقائية ضدّ الورم', blocage: true },
          ],
        },
        {
          id: 'u4-mab-adc',
          titreAr: 'العلاج بالأجسام المضادة المقترنة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'جسم مضاد نوعي مقترن بسمّ خلوي' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u4-mab-s2', flecheAvant: 'تعرّف نوعي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u4-mab-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u4-mab-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u4-mab-s1', texteAr: 'تضرّر الخلايا السليمة بالكيميائي', estPiege: false },
        { id: 'u4-mab-s2', texteAr: 'تثبّت نوعي على مستضدّ الورم', estPiege: false },
        { id: 'u4-mab-s3', texteAr: 'دخول السمّ داخل الخلية الورمية', estPiege: false },
        { id: 'u4-mab-s4', texteAr: 'تخريب الورم وحماية السليمة', estPiege: false },
        { id: 'u4-mab-t1', texteAr: 'ارتباط الجسم المضاد بكلّ الخلايا', estPiege: true, feedbackPiegeAr: 'الأجسام المضادة وحيدة النسيلة نوعية جدًا ولا ترتبط إلّا بالمستضدّ الورمي.' },
        { id: 'u4-mab-t2', texteAr: 'غياب التكامل مع مستضدّ الورم', estPiege: true, feedbackPiegeAr: 'نجاح العلاج الموجَّه يقوم أساسًا على التكامل البنيوي بين الجسم المضاد والمستضدّ.' },
        { id: 'u4-mab-t3', texteAr: 'تنشيط تكاثر الورم بالجسم المضاد', estPiege: true, feedbackPiegeAr: 'الجسم المضاد المقترن يوصل السمّ الخلوي داخل الورم لتخريبه ومنع تكاثره.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف ترفع الأجسام المضادة المقترنة فعالية علاج السرطان وتقلّل آثاره الجانبية.',
      introDebut: 'يسبّب العلاج الكيميائي التقليدي أضرارًا واسعة بالخلايا السليمة، ممّا دفع نحو تطوير علاجات مناعية موجَّهة بالأجسام المضادة وحيدة النسيلة.',
      problemes: [
        'كيف يؤدّي التلقيح بالأناتوكسين إلى تشكيل خلايا ذاكرة طويلة العمر؟',
        'ما دور نظام CMH في التعرّف المزدوج بين الخلايا LTc والخلايا المصابة؟',
        'كيف تسمح الأجسام المضادة المقترنة بتخريب الخلايا الورمية وحماية السليمة؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التلقيح والذاكرة المناعية وليس العلاج بالأجسام المضادة المقترنة.',
        'السؤال يخصّ التعرّف المزدوج لـ LTc خارج موضوع الأجسام المضادة وحيدة النسيلة.',
        'مشكل علمي دقيق يربط نوعية الأجسام المضادة المقترنة بتخريب الورم وحماية السليمة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'العلاج الكيميائي غير الموجَّه',
          templateAr: 'في العلاج الكيميائي التقليدي يفتقر الدواء للتخصّص فيُصيب الخلايا الورمية والخلايا السليمة سريعة الانقسام، ممّا يولّد آثارًا جانبية مرهقة.',
        },
        {
          etiquetteBrancheAr: 'الأجسام المضادة المقترنة',
          templateAr: 'أمّا {{t1}} المقترنة بسمّ خلوي فتتعرّف بتكامل بنيوي على {{t2}}، فيدخل {{t3}} إلى الخلية السرطانية لتخريبها مع {{t4}} الخالية من ذلك المستضدّ.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ استغلال النوعية العالية للأجسام المضادة يوجّه السمّ نحو الورم ويحمي الأنسجة السليمة.',
      expectedBlanks: {
        t1: 'u4-mab-w1',
        t2: 'u4-mab-w2',
        t3: 'u4-mab-w3',
        t4: 'u4-mab-w4',
      },
      banqueMots: [
        { id: 'u4-mab-w1', texteAr: 'الأجسام المضادة النوعية', estPiege: false },
        { id: 'u4-mab-w2', texteAr: 'المستضدّ الورمي', estPiege: false },
        { id: 'u4-mab-w3', texteAr: 'السمّ المقترن', estPiege: false },
        { id: 'u4-mab-w4', texteAr: 'حماية الخلايا السليمة', estPiege: false },
        { id: 'u4-mab-wt1', texteAr: 'البلعميات الساذجة', estPiege: true, feedbackPiegeAr: 'الحامل الموجَّه الذي يتعرّف على المستضدّ الورمي هو الجسم المضاد وحيد النسيلة.' },
        { id: 'u4-mab-wt2', texteAr: 'المعقّد CMH-II', estPiege: true, feedbackPiegeAr: 'التثبّت النوعي للجسم المضاد المقترن يتمّ على المستضدّ السطحي الورمي.' },
        { id: 'u4-mab-wt3', texteAr: 'تثبيط الخلايا LT4', estPiege: true, feedbackPiegeAr: 'ميزة العلاج الموجَّه هي تخريب الورم مع حماية الخلايا السليمة.' },
      ],
    },
    regleOr: 'جسم مضاد وحيد النسيلة + سمّ خلوي = توجيه نوعي نحو المستضدّ الورمي ← تخريب الورم وسلامة الخلايا العادية.',
  },
];
