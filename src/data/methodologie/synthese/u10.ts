// src/data/methodologie/synthese/u10.ts
// تحدّيات الوحدة U10 «بنية الكرة الأرضية» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (6/6).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U10_DEFIS: readonly DefiSynthese[] = [
  // ── U10 · بنية الكرة الأرضية (compartments) ────────────────────────────────
  {
    id: 'syn-u10-structure-terre',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'القشرة والبرنس ⇄ النواة عبر الانقطاعات',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن بنية الكرة الأرضية انطلاقًا من انقطاعات الموجات الزلزالية.',
      lienEntreCompartiments: 'انقطاع غوتنبرغ 2900 km : اختفاء S',
      branches: [
        {
          id: 'u10-ext',
          titreAr: 'القشرة والبرنس (صلبان)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'قشرة قارية أو محيطية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-sc1', flecheAvant: 'انقطاع Moho' },
            { kind: 'fixed', texteAr: 'منطقة LVZ منخفضة السرعة' },
            { kind: 'fixed', texteAr: 'برنس سفلي صلب متجانس' },
          ],
        },
        {
          id: 'u10-noyau',
          titreAr: 'النواة الخارجية والداخلية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-sc2', flecheAvant: 'عبور P فقط' },
            { kind: 'fixed', texteAr: 'امتصاص كلي للموجات S', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-sc3', flecheAvant: 'انقطاع ليمان 5100 km' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-sc4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-sc1', texteAr: 'برنس ليتوسفيري صلب', estPiege: false },
        { id: 'u10-sc2', texteAr: 'نواة خارجية سائلة', estPiege: false },
        { id: 'u10-sc3', texteAr: 'ارتفاع سرعة P مجددًا', estPiege: false },
        { id: 'u10-sc4', texteAr: 'بذرة (نواة داخلية) صلبة', estPiege: false },
        {
          id: 'u10-st1',
          texteAr: 'نواة خارجية صلبة جدًا',
          estPiege: true,
          feedbackPiegeAr: 'اختفاء الموجات S عند 2900 km يثبت أنّ النواة الخارجية سائلة.',
        },
        {
          id: 'u10-st2',
          texteAr: 'اختفاء P عند انقطاع Moho',
          estPiege: true,
          feedbackPiegeAr: 'الموجات P لا تختفي عند Moho بل تتسارع لانتقالها إلى وسط أكثر صلابة.',
        },
        {
          id: 'u10-st3',
          texteAr: 'بذرة داخلية سائلة كليًا',
          estPiege: true,
          feedbackPiegeAr: 'ارتفاع سرعة P عند ليمان (5100 km) يثبت أنّ البذرة الداخلية صلبة.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تستخلص فيه بنية باطن الأرض من تغيّرات سرعة الموجتين P وS.',
      introDebut: 'تسمح دراسة انتشار الموجات الزلزالية بكشف البنية الداخلية للكرة الأرضية وتحديد الحالة الفيزيائية لطبقاتها دون حفرها.',
      problemes: [
        'كيف تدلّ تغيّرات سرعة الموجات P وS على طبقيّة الأرض والحالة السائلة لنواتها الخارجية؟',
        'ما التركيب الكيميائي للنيازك الكوندريتية المشابهة لتكوين باطن الكرة الأرضية؟',
        'أين يقع انقطاع Moho الفاصل بين القشرة الأرضية والبرنس العلوي؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط الموجتين P وS بطبقيّة الأرض والحالة السائلة للنواة الخارجية.',
        'سؤال عن دراسة النيازك وليس عن استخلاص الطبقات من الموجات الزلزالية.',
        'سؤال جزئي يقتصر على انقطاع Moho ويهمل غوتنبرغ وليمان.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'القشرة والبرنس',
          templateAr: 'يفصل {{t1}} بين القشرة والبرنس الليتوسفيري الصلب، بينما تحدّد {{t2}} انخفاضًا نسبيًا في السرعة يميّز قاعدة الليتوسفير قبل البرنس السفلي.',
        },
        {
          etiquetteBrancheAr: 'النواة الخارجية والداخلية',
          templateAr: 'عند عمق 2900 km يحدّد انقطاع {{t3}} اختفاء الموجات S وهبوط سرعة P ممّا يثبت الحالة السائلة للنواة الخارجية، ثمّ يعود التسارع عند {{t4}} داخل البذرة الصلبة.',
        },
      ],
      conclusionTemplateAr: 'وهكذا تكشف الانقطاعات الزلزالية الثلاثة عن كوكب متمايز الطبقات يتراوح بين الصلب والسائل.',
      expectedBlanks: {
        t1: 'u10-tc1',
        t2: 'u10-tc2',
        t3: 'u10-tc3',
        t4: 'u10-tc4',
      },
      banqueMots: [
        { id: 'u10-tc1', texteAr: 'انقطاع Moho', estPiege: false },
        { id: 'u10-tc2', texteAr: 'منطقة LVZ', estPiege: false },
        { id: 'u10-tc3', texteAr: 'غوتنبرغ', estPiege: false },
        { id: 'u10-tc4', texteAr: 'ليمان (5100 km)', estPiege: false },
        {
          id: 'u10-tt1',
          texteAr: 'الأستينوسفير',
          estPiege: true,
          feedbackPiegeAr: 'الأستينوسفير جزء من البرنس العلوي وليس الانقطاع الفاصل بين القشرة والبرنس (Moho).',
        },
        {
          id: 'u10-tt2',
          texteAr: 'البيريدوتيت',
          estPiege: true,
          feedbackPiegeAr: 'البيريدوتيت صخر برنسي وليس اسم الانقطاع عند 2900 km (غوتنبرغ).',
        },
        {
          id: 'u10-tt3',
          texteAr: 'منطقة الظل الزلزالي',
          estPiege: true,
          feedbackPiegeAr: 'منطقة الظل ظاهرة ناتجة عن الانكسار والامتصاص، أمّا الحدّ عند 5100 km فهو ليمان.',
        },
      ],
    },
    regleOr: 'Moho ← LVZ ← غوتنبرغ (2900 km: نواة خارجية سائلة) ← ليمان (5100 km: بذرة صلبة).',
  },

  // 1) syn-u10-moho-croute-manteau (parallel · 9 boîtes)
  {
    id: 'syn-u10-moho-croute-manteau',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'القشرة القارية مقابل القشرة المحيطية وانقطاع Moho',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن خصائص القشرة القارية والمحيطية وعلاقتها بعمق انقطاع Moho.',
      noeudCommun: 'انتشار الموجات P عبر انقطاع Moho',
      branches: [
        {
          id: 'u10-moh-con',
          titreAr: 'القشرة القارية (غرانيتية)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'صخور غرانيتية أقلّ كثافة (2.7)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-moh-s1' },
            { kind: 'fixed', texteAr: 'انقطاع Moho عميق تحت الجبال' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-moh-s2' },
          ],
        },
        {
          id: 'u10-moh-oce',
          titreAr: 'القشرة المحيطية (بازلتية)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'صخور بازلت وغابرو أكثر كثافة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-moh-s3' },
            { kind: 'fixed', texteAr: 'انقطاع Moho قريب من السطح' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-moh-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-moh-s1', texteAr: 'سُمك كبير (30 إلى 70 km)', estPiege: false },
        { id: 'u10-moh-s2', texteAr: 'تسارع P بالبرنس البيريدوتيتي', estPiege: false },
        { id: 'u10-moh-s3', texteAr: 'سُمك رقيق (7 إلى 10 km)', estPiege: false },
        { id: 'u10-moh-s4', texteAr: 'اختلاف طبيعة وكثافة الصخور', estPiege: false },
        { id: 'u10-moh-t1', texteAr: 'تساوي سُمك القشرتين في كلّ مكان', estPiege: true, feedbackPiegeAr: 'القشرة القارية سميكة (30–70 km) بينما القشرة المحيطية رقيقة (7–10 km).' },
        { id: 'u10-moh-t2', texteAr: 'اختفاء الموجات S عند Moho', estPiege: true, feedbackPiegeAr: 'الموجات S لا تختفي عند Moho لأنّ القشرة والبرنس صلبان؛ بل تختفي عند غوتنبرغ.' },
        { id: 'u10-moh-t3', texteAr: 'تشكّل القشرة المحيطية من غرانيت', estPiege: true, feedbackPiegeAr: 'الغرانيت يميّز القشرة القارية، أمّا القشرة المحيطية فبازلتية وغابرو.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين القشرة القارية والمحيطية مبيّنًا دلالة انقطاع Moho.',
      introDebut: 'أثبتت القياسات الزلزالية وجود انقطاع أوّل في باطن الأرض يُعرف بانقطاع موهوروفيتشيتش (Moho) يتغيّر عمقه بين القارات والمحيطات.',
      problemes: [
        'كيف تكشف منطقة الظل الزلزالي بين 105° و142° عن وجود النواة الخارجية السائلة؟',
        'ما دلالة منطقة السرعة المنخفضة LVZ في التمييز بين الليتوسفير والأستينوسفير؟',
        'كيف يكشف عمق انقطاع Moho وتسارع الموجات عن طبيعة القشرتين القارية والمحيطية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ انقطاع غوتنبرغ ومنطقة الظل الزلزالي لا انقطاع Moho والقشرتين.',
        'السؤال يخصّ الحدّ الحراري LVZ بين الليتوسفير والأستينوسفير وليس Moho.',
        'مشكل علمي دقيق يربط تفاوت عمق Moho وتسارع الموجات بخصائص القشرتين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'القشرة القارية (غرانيتية)',
          templateAr: 'تتكوّن القشرة القارية من صخور {{t1}} ذات كثافة منخفضة (2.7) وسُمك كبير يتراوح بين 30 km بالسهول و70 km تحت السلاسل الجبلية، حيث يقع {{t2}} على عمق كبير.',
        },
        {
          etiquetteBrancheAr: 'القشرة المحيطية (بازلتية)',
          templateAr: 'في المقابل تتكوّن القشرة المحيطية من صخور {{t3}} الأكثر كثافة (2.9) وسُمك رقيق (7–10 km)، وتتسارع الموجات عند عبور Moho بسبب الانتقال نحو {{t4}} الأكثر كثافة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ انقطاع Moho حدّ بتروغرافي كيميائي يفصل القشرتين المختلفتين عن صخور البرنس البيريدوتيتية.',
      expectedBlanks: { t1: 'u10-moh-w1', t2: 'u10-moh-w2', t3: 'u10-moh-w3', t4: 'u10-moh-w4' },
      banqueMots: [
        { id: 'u10-moh-w1', texteAr: 'غرانيتية', estPiege: false },
        { id: 'u10-moh-w2', texteAr: 'انقطاع Moho', estPiege: false },
        { id: 'u10-moh-w3', texteAr: 'البازلت والغابرو', estPiege: false },
        { id: 'u10-moh-w4', texteAr: 'البيريدوتيت البرنسي', estPiege: false },
        { id: 'u10-moh-wt1', texteAr: 'انقطاع غوتنبرغ', estPiege: true, feedbackPiegeAr: 'الانقطاع الفاصل بين القشرة والبرنس هو Moho وليس غوتنبرغ (2900 km).' },
        { id: 'u10-moh-wt2', texteAr: 'الحديد والنيكل', estPiege: true, feedbackPiegeAr: 'الحديد والنيكل يكوّنان النواة، أمّا تحت Moho فنجد البيريدوتيت البرنسي.' },
        { id: 'u10-moh-wt3', texteAr: 'النواة السائلة', estPiege: true, feedbackPiegeAr: 'تسارع الموجات عند Moho ناتج عن الانتقال من القشرة نحو البرنس البيريدوتيتي الصلب.' },
      ],
    },
    regleOr: 'Moho حدّ كيميائي صخري: قشرة قارية غرانيتية (30–70 km) أو محيطية بازلت-غابرو (7–10 km) ← برنس بيريدوتيتي.',
  },

  // 2) syn-u10-lvz-litho-astheno (compartments · 8 boîtes)
  {
    id: 'syn-u10-lvz-litho-astheno',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'منطقة LVZ والتمييز بين الليتوسفير والأستينوسفير',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن دلالة منطقة LVZ في الفصل الفيزيائي بين الليتوسفير والأستينوسفير.',
      lienEntreCompartiments: 'حدّ 1300°C وبداية انخفاض السرعة',
      branches: [
        {
          id: 'u10-lvz-lit',
          titreAr: 'الليتوسفير (غلاف صخري صلب)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'قشرة + برنس ليتوسفيري صلب' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-lvz-s1' },
            { kind: 'fixed', texteAr: 'سلوك صلب وهشّ (صفائح تكتونية)' },
            { kind: 'fixed', texteAr: 'سُمك ≈ 100 km تحت المحيطات' },
          ],
        },
        {
          id: 'u10-lvz-ast',
          titreAr: 'منطقة LVZ والأستينوسفير المرن',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-lvz-s2', flecheAvant: 'عمق 100–250 km' },
            { kind: 'fixed', texteAr: 'وسط مطاطي مرن (أقلّ صلابة)' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-lvz-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-lvz-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-lvz-s1', texteAr: 'سرعة موجات زلزالية مرتفعة', estPiege: false },
        { id: 'u10-lvz-s2', texteAr: 'انخفاض واضح في سرعة P وS', estPiege: false },
        { id: 'u10-lvz-s3', texteAr: 'استمرار عبور S (الوسط صلب)', estPiege: false },
        { id: 'u10-lvz-s4', texteAr: 'انزلاق وحركة الصفائح الصخرية', estPiege: false },
        { id: 'u10-lvz-t1', texteAr: 'انصهار كلّي للبرنس في LVZ', estPiege: true, feedbackPiegeAr: 'لو كان البرنس في LVZ سائلًا لاختفت الموجات S؛ هو صلب لكنّه مرن ومطاطي.' },
        { id: 'u10-lvz-t2', texteAr: 'اختفاء تامّ للموجات S في LVZ', estPiege: true, feedbackPiegeAr: 'في منطقة LVZ تنخفض سرعة S دون أن تختفي، ممّا يثبت بقاء الوسط صلبًا.' },
        { id: 'u10-lvz-t3', texteAr: 'تطابق حدّ Moho مع حدّ LVZ', estPiege: true, feedbackPiegeAr: 'Moho يفصل القشرة عن البرنس (10–30 km)، أمّا LVZ فداخل البرنس العلوي (~100 km).' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف تكشف منطقة LVZ عن الحدّ الفيزيائي بين الليتوسفير والأستينوسفير.',
      introDebut: 'رغم تشابه التركيب الكيميائي البيريدوتيتي للبرنس العلوي، تسجّل الموجات الزلزالية انخفاضًا لافتًا في سرعتها انطلاقًا من عمق يقارب 100 km.',
      problemes: [
        'كيف تميّز منطقة LVZ بين الليتوسفير الصلب والأستينوسفير المرن داخل البرنس العلوي؟',
        'كيف تثبت النيازك الحديدية والكوندريتات الطبيعة المعدنية لنواة الكرة الأرضية؟',
        'لماذا تنخفض سرعة الموجات P فجأةً وتختفي S عند عمق 2900 km بالكرة الأرضية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط منطقة LVZ بالحدّ الفيزيائي بين الليتوسفير والأستينوسفير.',
        'السؤال يخصّ شواهد النيازك والتركيب الكيميائي للنواة لا منطقة LVZ.',
        'السؤال يخصّ انقطاع غوتنبرغ (2900 km) خارج البرنس العلوي ومنطقة LVZ.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الليتوسفير (الغلاف الصخري الصلب)',
          templateAr: 'تشكّل القشرة مع الجزء العلوي الصلب من البرنس {{t1}} الذي يتميّز بصلابة عالية وارتفاع سرعة الموجات الزلزالية، ويكوّن الصفائح التكتونية.',
        },
        {
          etiquetteBrancheAr: 'منطقة LVZ والأستينوسفير المرن',
          templateAr: 'عند عمق يقارب 100 km (خطّ تساوي الحرارة 1300°C) تنخفض سرعة P وS داخل {{t2}} دون اختفاء S، ممّا يدلّ على بداية {{t3}} الصلب المرن الذي يتيح {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الحدّ بين الليتوسفير والأستينوسفير حدّ فيزيائي حراري (صلب هشّ مقابل صلب مطاطي) وليس كيميائيًا.',
      expectedBlanks: { t1: 'u10-lvz-w1', t2: 'u10-lvz-w2', t3: 'u10-lvz-w3', t4: 'u10-lvz-w4' },
      banqueMots: [
        { id: 'u10-lvz-w1', texteAr: 'الليتوسفير', estPiege: false },
        { id: 'u10-lvz-w2', texteAr: 'منطقة LVZ', estPiege: false },
        { id: 'u10-lvz-w3', texteAr: 'الأستينوسفير', estPiege: false },
        { id: 'u10-lvz-w4', texteAr: 'حركة الصفائح', estPiege: false },
        { id: 'u10-lvz-wt1', texteAr: 'انقطاع ليمان', estPiege: true, feedbackPiegeAr: 'انقطاع ليمان عند 5100 km في النواة؛ أمّا منطقة انخفاض السرعة بالبرنس فهي LVZ.' },
        { id: 'u10-lvz-wt2', texteAr: 'النواة السائلة', estPiege: true, feedbackPiegeAr: 'استمرار الموجات S في LVZ يثبت أنّ الأستينوسفير صلب مرن لا سائل.' },
        { id: 'u10-lvz-wt3', texteAr: 'منطقة الظل', estPiege: true, feedbackPiegeAr: 'الغلاف الصخري الصلب (قشرة + برنس علوي صلب) يُدعى الليتوسفير.' },
      ],
    },
    regleOr: 'في الباك لا تقل الأستينوسفير سائل! استمرار S في LVZ يثبت أنّه صلب مرن/مطاطي (حدّ فيزيائي عند 1300°C).',
  },

  // 3) syn-u10-gutenberg-ombre (compartments · 8 boîtes)
  {
    id: 'syn-u10-gutenberg-ombre',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'انقطاع غوتنبرغ (2900 km) ومنطقة الظل الزلزالي',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يفسّر نشوء منطقة الظل الزلزالي (105°–142°) بانقطاع غوتنبرغ.',
      lienEntreCompartiments: 'انقطاع غوتنبرغ (2900 km)',
      branches: [
        {
          id: 'u10-gut-man',
          titreAr: 'قبل 2900 km (البرنس السفلي الصلب)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'انتشار الموجتين P وS معًا' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-gut-s1' },
            { kind: 'fixed', texteAr: 'بلوغ سرعة P نحو 13.7 km/s' },
            { kind: 'fixed', texteAr: 'رصد P وS حتى الزاوية 105°' },
          ],
        },
        {
          id: 'u10-gut-shd',
          titreAr: 'عند 2900 km ومنطقة الظل الزلزالي',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-gut-s2', flecheAvant: 'دخول وسط سائل' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-gut-s3', blocage: true },
            { kind: 'fixed', texteAr: 'غياب P وS بين 105° و142°' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-gut-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-gut-s1', texteAr: 'ارتفاع تدريجي للسرعة مع العمق', estPiege: false },
        { id: 'u10-gut-s2', texteAr: 'انكسار حادّ لـ P وهبوط سرعتها', estPiege: false },
        { id: 'u10-gut-s3', texteAr: 'امتصاص كلي واختفاء الموجات S', estPiege: false },
        { id: 'u10-gut-s4', texteAr: 'إثبات الحالة السائلة للنواة', estPiege: false },
        { id: 'u10-gut-t1', texteAr: 'عبور S للنواة الخارجية السائلة', estPiege: true, feedbackPiegeAr: 'الموجات S لا تنتشر في السوائل؛ لذا تُمتَصّ عند غوتنبرغ ولا تظهر بعد 105°.' },
        { id: 'u10-gut-t2', texteAr: 'ثبات مسار P دون انكسار بالعمق', estPiege: true, feedbackPiegeAr: 'هبوط سرعة P عند غوتنبرغ يسبّب انكسار مسارها بقوّة فتتشكّل منطقة الظل (105°–142°).' },
        { id: 'u10-gut-t3', texteAr: 'وجود منطقة الظل عند عمق Moho', estPiege: true, feedbackPiegeAr: 'منطقة الظل الزلزالي (105°–142°) دليل مباشر على انقطاع غوتنبرغ (2900 km) لا Moho.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه تشكّل منطقة الظل الزلزالي (105°–142°) ودلالتها على باطن الأرض.',
      introDebut: 'تُظهر التسجيلات الزلزالية العالمية وجود حزام دائري بين الزاويتين 105° و142° من المركز السطحي لا تصله الموجات المباشرة P وS.',
      problemes: [
        'كيف يفسّر تفاوت عمق انقطاع Moho الفرق بين القشرة القارية والقشرة المحيطية؟',
        'كيف يفسّر انقطاع غوتنبرغ نشوء منطقة الظل الزلزالي والحالة السائلة للنواة الخارجية؟',
        'ما دور الضغط المرتفع جدًا عند عمق 5100 km في تثبيت الحالة الصلبة للبذرة؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ Moho والقشرتين ولا يفسّر منطقة الظل الزلزالي.',
        'مشكل علمي دقيق يربط انقطاع غوتنبرغ بمنطقة الظل والحالة السائلة للنواة الخارجية.',
        'السؤال يخصّ انقطاع ليمان والبذرة الصلبة عند 5100 km لا منطقة الظل.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'قبل 2900 km (البرنس السفلي)',
          templateAr: 'في البرنس السفلي الصلب تتزايد سرعة الموجتين P وS تدريجيًا مع ازدياد الكثافة بالعمق، فتصل الموجتان المباشرتان إلى المحطّات حتى {{t1}}.',
        },
        {
          etiquetteBrancheAr: 'عند غوتنبرغ ومنطقة الظل',
          templateAr: 'عند عمق 2900 km يفرض {{t2}} انكسارًا حادًا للموجات P نحو الداخل و{{t3}} تمامًا، فتغيب الموجات المباشرة بين 105° و142° مشكّلةً {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ انكسار P واختفاء S وراء 105° برهان فيزيائي قاطع على وجود نواة خارجية سائلة.',
      expectedBlanks: { t1: 'u10-gut-w1', t2: 'u10-gut-w2', t3: 'u10-gut-w3', t4: 'u10-gut-w4' },
      banqueMots: [
        { id: 'u10-gut-w1', texteAr: 'الزاوية 105°', estPiege: false },
        { id: 'u10-gut-w2', texteAr: 'انقطاع غوتنبرغ', estPiege: false },
        { id: 'u10-gut-w3', texteAr: 'امتصاص الموجات S', estPiege: false },
        { id: 'u10-gut-w4', texteAr: 'منطقة الظل الزلزالي', estPiege: false },
        { id: 'u10-gut-wt1', texteAr: 'انقطاع Moho', estPiege: true, feedbackPiegeAr: 'الانقطاع الواقع عند 2900 km والمسبّب لمنطقة الظل الزلزالي هو غوتنبرغ.' },
        { id: 'u10-gut-wt2', texteAr: 'تسارع الموجات S', estPiege: true, feedbackPiegeAr: 'الموجات S لا تتسارع عند 2900 km بل تُمتَصّ وتختفي في النواة الخارجية السائلة.' },
        { id: 'u10-gut-wt3', texteAr: 'منطقة السرعة LVZ', estPiege: true, feedbackPiegeAr: 'المنطقة السطحية الخالية من الموجات المباشرة (105°–142°) هي منطقة الظل الزلزالي.' },
      ],
    },
    regleOr: 'منطقة الظل (105°–142°) = انكسار P + اختفاء S بعد 105° ← دليل قاطع على انقطاع غوتنبرغ ونواة خارجية سائلة.',
  },

  // 4) syn-u10-lehmann-graine (parallel · 9 boîtes)
  {
    id: 'syn-u10-lehmann-graine',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'النواة الخارجية السائلة مقابل البذرة الصلبة (انقطاع ليمان)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الحالة الفيزيائية للنواة الخارجية والبذرة الداخلية عند انقطاع ليمان.',
      noeudCommun: 'النواة الأرضية (خليط حديد ونيكل)',
      branches: [
        {
          id: 'u10-leh-ext',
          titreAr: 'النواة الخارجية (2900–5100 km)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'حرارة تغلب الضغط ← حالة سائلة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-leh-s1', blocage: true },
            { kind: 'fixed', texteAr: 'تيارات حمل في الحديد السائل' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-leh-s2' },
          ],
        },
        {
          id: 'u10-leh-int',
          titreAr: 'البذرة الداخلية (5100–6371 km)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'ضغط هائل يغلب الحرارة ← صلبة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-leh-s3', flecheAvant: 'عمق 5100 km' },
            { kind: 'fixed', texteAr: 'كثافة عالية جدًا (≈ 13)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-leh-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-leh-s1', texteAr: 'اختفاء S وتباطؤ سرعة P', estPiege: false },
        { id: 'u10-leh-s2', texteAr: 'توليد الحقل المغناطيسي للأرض', estPiege: false },
        { id: 'u10-leh-s3', texteAr: 'تسارع مفاجئ لـ P عند ليمان', estPiege: false },
        { id: 'u10-leh-s4', texteAr: 'حالة فيزيائية صلبة ومتماسكة', estPiege: false },
        { id: 'u10-leh-t1', texteAr: 'نواة داخلية سائلة بالكامل', estPiege: true, feedbackPiegeAr: 'رغم الحرارة العالية، يفرض الضغط الهائل عند 5100 km الحالة الصلبة على البذرة الداخلية.' },
        { id: 'u10-leh-t2', texteAr: 'اختفاء الموجات P عند ليمان', estPiege: true, feedbackPiegeAr: 'الموجات P تعبر السوائل والصلب معًا، وتتسارع مجدّدًا عند دخول البذرة الصلبة.' },
        { id: 'u10-leh-t3', texteAr: 'تشكّل النواة من صخر الغرانيت', estPiege: true, feedbackPiegeAr: 'الغرانيت صخر قشري قاري؛ أمّا النواة فمعدنية مكوّنة أساسًا من الحديد والنيكل.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين النواة الخارجية والبذرة الداخلية مفسّرًا سبب اختلاف حالتهما الفيزيائية.',
      introDebut: 'تتكوّن النواة الأرضية من نفس الخليط المعدني (الحديد والنيكل)، غير أنّ انقطاع ليمان عند عمق 5100 km يفصلها إلى طبقتين متباينتين فيزيائيًا.',
      problemes: [
        'كيف يكشف صخر البيريدوتيت عن التركيب المعدني للبرنس العلوي للأرض؟',
        'لماذا تنخفض سرعة الموجات الزلزالية عند دخول الأستينوسفير في منطقة LVZ؟',
        'كيف يفسّر انقطاع ليمان وتوازن الضغط والحرارة اختلاف حالة النواة الخارجية عن البذرة؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ بتروغرافية البرنس العلوي وليس النواة وانقطاع ليمان.',
        'السؤال يخصّ منطقة LVZ في البرنس خارج مقارنة النواة الخارجية والبذرة.',
        'مشكل علمي دقيق يجمع مؤشّر انقطاع ليمان وتفسير التوازن الفيزيائي داخل النواة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النواة الخارجية (2900–5100 km)',
          templateAr: 'تمتدّ {{t1}} بين 2900 و5100 km في حالة سائلة لأنّ الحرارة تتغلّب فيها على الضغط، ممّا يفسّر اختفاء S وتباطؤ P وتولّد {{t2}} بفضل تيارات الحديد السائل.',
        },
        {
          etiquetteBrancheAr: 'البذرة الداخلية (5100–6371 km)',
          templateAr: 'وعند عمق 5100 km يُسجِّل {{t3}} تسارعًا مفاجئًا للموجات P يُثبت انتقالها إلى {{t4}} التي تفرض فيها الضغوط الهائلة الحالة الصلبة رغم الحرارة المرتفعة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ انقطاع ليمان انقطاع فيزيائي يفصل بين حديد سائل وحديد صلب تحت تأثير الضغط المركزي.',
      expectedBlanks: { t1: 'u10-leh-w1', t2: 'u10-leh-w2', t3: 'u10-leh-w3', t4: 'u10-leh-w4' },
      banqueMots: [
        { id: 'u10-leh-w1', texteAr: 'النواة الخارجية', estPiege: false },
        { id: 'u10-leh-w2', texteAr: 'الحقل المغناطيسي', estPiege: false },
        { id: 'u10-leh-w3', texteAr: 'انقطاع ليمان', estPiege: false },
        { id: 'u10-leh-w4', texteAr: 'البذرة الصلبة', estPiege: false },
        { id: 'u10-leh-wt1', texteAr: 'انقطاع غوتنبرغ', estPiege: true, feedbackPiegeAr: 'الانقطاع الواقع عند 5100 km بين النواة الخارجية والداخلية هو ليمان.' },
        { id: 'u10-leh-wt2', texteAr: 'الأستينوسفير المرن', estPiege: true, feedbackPiegeAr: 'الطبقة المركزية الصلبة الممتدّة من 5100 إلى 6371 km هي البذرة الصلبة.' },
        { id: 'u10-leh-wt3', texteAr: 'تيارات القشرة', estPiege: true, feedbackPiegeAr: 'حركة الحديد السائل في النواة الخارجية هي مصدر الحقل المغناطيسي للأرض.' },
      ],
    },
    regleOr: 'نفس التركيب (Fe-Ni) لكن حالتان: نواة خارجية سائلة (تغلب الحرارة) ⇄ بذرة صلبة بعد ليمان 5100 km (يغلب الضغط).',
  },

  // 5) syn-u10-meteorites-peridotite (compartments · 8 boîtes)
  {
    id: 'syn-u10-meteorites-peridotite',
    unitId: 'u10',
    uniteLabel: 'بنية الكرة الأرضية',
    titreCourt: 'الشواهد البتروغرافية: البيريدوتيت والنيازك الكوندريتية والحديدية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن كيف تحدّد النيازك وصخر البيريدوتيت التركيب الكيميائي لباطن الأرض.',
      lienEntreCompartiments: 'تمايز الطبقات حسب الكثافة',
      branches: [
        {
          id: 'u10-met-man',
          titreAr: 'البرنس : صخر البيريدوتيت',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'مقذوفات بركانية وشواهد ميدانية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u10-met-s1' },
            { kind: 'fixed', texteAr: 'كثافة تقارب 3.3 وسرعة عالية' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u10-met-s2', flecheAvant: 'ازدياد الضغط' },
          ],
        },
        {
          id: 'u10-met-cor',
          titreAr: 'النواة : شواهد النيازك الكوندريتية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'كوندريتات تماثل التركيب الكلّي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u10-met-s3' },
            { kind: 'fixed', texteAr: 'تطابق كثافة الحديد-النيكل (10–13)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u10-met-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u10-met-s1', texteAr: 'معادن أوليفين وبيروكسين (سليكات)', estPiege: false },
        { id: 'u10-met-s2', texteAr: 'تغيّر بنية الأوليفين بالضغط', estPiege: false },
        { id: 'u10-met-s3', texteAr: 'نيازك حديدية غنية بـ Fe وNi', estPiege: false },
        { id: 'u10-met-s4', texteAr: 'إثبات طبيعة النواة المعدنية', estPiege: false },
        { id: 'u10-met-t1', texteAr: 'تركّب البرنس من حديد ونيكل', estPiege: true, feedbackPiegeAr: 'البرنس صخري سليكاتي (بيريدوتيت)، أمّا الحديد والنيكل فيشكّلان النواة.' },
        { id: 'u10-met-t2', texteAr: 'تركّب النواة من صخر البازلت', estPiege: true, feedbackPiegeAr: 'البازلت صخر قشري محيطي كثافته 2.9 لا يفسّر كثافة النواة العالية (10–13).' },
        { id: 'u10-met-t3', texteAr: 'الحفر الآلي حتى عمق 6371 km', estPiege: true, feedbackPiegeAr: 'أعمق حفر بشري لا يتجاوز ~12 km؛ لذا نعتمد على الموجات الزلزالية والنيازك.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف تكشف صخور البيريدوتيت والنيازك عن التركيب الكيميائي للبرنس والنواة.',
      introDebut: 'لأنّ الحفر البشري لا يتجاوز قشرة الأرض السطحية، يجمع الجيولوجيون بين المعطيات الزلزالية ودراسة البيريدوتيت والنيازك لتحديد تركيب باطن الأرض.',
      problemes: [
        'كيف تساعد دراسة البيريدوتيت والنيازك على تحديد التركيب الكيميائي للبرنس والنواة؟',
        'كيف يفسّر انكسار الموجات P عند غوتنبرغ تشكّل منطقة الظل بين 105° و142°؟',
        'ما الفرق في السُمك والكثافة بين القشرة القارية الغرانيتية والقشرة المحيطية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط البيريدوتيت والنيازك بالتركيب المعدني والكيميائي للبرنس والنواة.',
        'السؤال يخصّ منطقة الظل الزلزالي وليس الشواهد البتروغرافية والنيازك.',
        'السؤال يخصّ مقارنة القشرتين خارج تركيب البرنس والنواة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'البرنس : صخر البيريدوتيت',
          templateAr: 'يُظهر صخر {{t1}} الغنيّ بمعدني {{t2}} والبيروكسين توافقًا تامًا مع كثافة وسرعة الموجات في البرنس، وتتراصّ بنيته البلورية تدريجيًا مع ازدياد الضغط بالعمق.',
        },
        {
          etiquetteBrancheAr: 'النواة : شواهد النيازك',
          templateAr: 'أمّا {{t3}} غير المتمايزة والنيازك الحديدية الغنية بخليط {{t4}} فتفسّر الكثافة العالية للنواة الأرضية التي تجمّعت في المركز أثناء تمايز الكوكب.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تكامل المعطيات الزلزالية مع صخر البيريدوتيت والنيازك يبني نموذجًا دقيقًا لتركيب الكرة الأرضية.',
      expectedBlanks: { t1: 'u10-met-w1', t2: 'u10-met-w2', t3: 'u10-met-w3', t4: 'u10-met-w4' },
      banqueMots: [
        { id: 'u10-met-w1', texteAr: 'البيريدوتيت', estPiege: false },
        { id: 'u10-met-w2', texteAr: 'الأوليفين', estPiege: false },
        { id: 'u10-met-w3', texteAr: 'النيازك الكوندريتية', estPiege: false },
        { id: 'u10-met-w4', texteAr: 'الحديد والنيكل', estPiege: false },
        { id: 'u10-met-wt1', texteAr: 'الغرانيت', estPiege: true, feedbackPiegeAr: 'الصخر السليكاتي المكوّن للبرنس الأرضي هو البيريدوتيت وليس الغرانيت القاري.' },
        { id: 'u10-met-wt2', texteAr: 'البازلت الوسادي', estPiege: true, feedbackPiegeAr: 'المعدن الرئيسي السائد في صخر البيريدوتيت البرنسي هو الأوليفين.' },
        { id: 'u10-met-wt3', texteAr: 'الكوارتز والميكا', estPiege: true, feedbackPiegeAr: 'النواة المعدنية مكوّنة أساسًا من خليط الحديد والنيكل (Fe-Ni) لا الكوارتز.' },
      ],
    },
    regleOr: 'برنس = بيريدوتيت (أوليفين + بيروكسين، كثافة ~3.3)؛ نواة = حديد + نيكل (دليل النيازك الحديدية والكوندريتات).',
  },
];
