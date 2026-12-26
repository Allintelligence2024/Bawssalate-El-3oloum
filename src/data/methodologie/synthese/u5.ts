// src/data/methodologie/synthese/u5.ts
// تحدّيات الوحدة U5 «الاتصال العصبي» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (12/12).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U5_DEFIS: readonly DefiSynthese[] = [
  // ── U5 · الاتصال العصبي (parallel) ─────────────────────────────────────────
  {
    id: 'syn-u5-synapse-ache',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'المشبك المنبّه: طبيعي مقابل مثبّط AChE',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن النقل المشبكي العادي وتأثير مثبّط إنزيم AChE.',
      noeudCommun: 'وصول كمون عمل قبل مشبكي ← دخول Ca²⁺',
      branches: [
        {
          id: 'u5-normal',
          titreAr: 'مشبك طبيعي (ACh)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحرير ACh في الشقّ المشبكي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-sc1', flecheAvant: 'ارتباط بالمستقبل' },
            { kind: 'fixed', texteAr: 'تفكيك ACh بإنزيم AChE' },
            { kind: 'fixed', texteAr: 'تقلّص عابر ثمّ استرخاء' },
          ],
        },
        {
          id: 'u5-inhib',
          titreAr: 'بوجود مثبّط AChE',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيط إنزيم AChE', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-sc2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-sc3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-sc4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-sc1', texteAr: 'فتح قنوات Na⁺ ودخولها', estPiege: false },
        { id: 'u5-sc2', texteAr: 'تراكم ACh في الشقّ', estPiege: false },
        { id: 'u5-sc3', texteAr: 'PPSE مستمرّ وكمونات متواترة', estPiege: false },
        { id: 'u5-sc4', texteAr: 'تشنّج عضلي دائم', estPiege: false },
        {
          id: 'u5-st1',
          texteAr: 'فتح قنوات Cl⁻ وفرط استقطاب',
          estPiege: true,
          feedbackPiegeAr: 'قنوات Cl⁻ تخصّ المشابك المثبّطة (GABA) وليس مشبك الأستيل كولين المنبّه.',
        },
        {
          id: 'u5-st2',
          texteAr: 'منع تحرير ACh من الحويصلات',
          estPiege: true,
          feedbackPiegeAr: 'منع تحرير ACh يسبّب شللًا ارتخائيًا لا تشنّجًا مستمرًّا.',
        },
        {
          id: 'u5-st3',
          texteAr: 'مرور كهربائي مباشر عبر الشقّ',
          estPiege: true,
          feedbackPiegeAr: 'الرسالة العصبية تنتقل كيميائيًا عبر ACh في الشقّ المشبكي لا كهربائيًا.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية النقل في المشبك المنبّه وأثر تثبيط AChE.',
      introDebut: 'يسمح المشبك الكيميائي المنبّه بتمرير الرسالة العصبية عبر وسيط كيميائي يضمن دقّة التقلّص والاسترخاء العضلي.',
      problemes: [
        'كيف يؤدّي تثبيط إنزيم AChE إلى تشنّج عضلي مستمرّ مقارنةً بالنقل الطبيعي؟',
        'كيف تحافظ مضخّة Na⁺/K⁺ على ثبات كمون الراحة عند قيمة −70 mV؟',
        'كيف يُفكَّك الأستيل كولين في الشقّ المشبكي ليعود الغشاء للراحة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يقارن النقل الطبيعي بتأثير تثبيط AChE.',
        'سؤال عن كمون الراحة ومضخّة Na⁺/K⁺ وليس عن تثبيط إنزيم AChE.',
        'سؤال جزئي يتناول النقل الطبيعي فقط ويهمل أثر تثبيط AChE.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المشبك الطبيعي',
          templateAr: 'في الحالة العادية يتحرّر {{t1}} في الشقّ المشبكي فيفتح قنوات {{t2}} مولّدًا PPSE وتقلّصًا عابرًا، ثمّ يُفكَّك بإنزيم AChE ليعود الغشاء إلى الاستقطاب.',
        },
        {
          etiquetteBrancheAr: 'بوجود مثبّط AChE',
          templateAr: 'أمّا عند تثبيط AChE فيتراكم المبلّغ الكيميائي وتبقى القنوات مفتوحة، فينتج {{t3}} متواصل وتواتر مستمرّ لكمونات العمل يسبّب {{t4}} للعضلة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تفكيك المبلّغ الكيميائي ضروري لإنهاء التنبيه وضمان الاسترخاء العضلي الطبيعي.',
      expectedBlanks: {
        t1: 'u5-tc1',
        t2: 'u5-tc2',
        t3: 'u5-tc3',
        t4: 'u5-tc4',
      },
      banqueMots: [
        { id: 'u5-tc1', texteAr: 'الأستيل كولين', estPiege: false },
        { id: 'u5-tc2', texteAr: 'Na⁺ الكيميائية', estPiege: false },
        { id: 'u5-tc3', texteAr: 'PPSE', estPiege: false },
        { id: 'u5-tc4', texteAr: 'تشنّجًا دائمًا', estPiege: false },
        {
          id: 'u5-tt1',
          texteAr: 'Cl⁻ الكيميائية',
          estPiege: true,
          feedbackPiegeAr: 'شوارد Cl⁻ تولّد فرط استقطاب (PPSI) لا تنبيهًا في مشبك ACh.',
        },
        {
          id: 'u5-tt2',
          texteAr: 'ارتخاءً فوريًا',
          estPiege: true,
          feedbackPiegeAr: 'تراكم ACh يولّد تنبيهًا مستمرًّا وتشنّجًا دائمًا لا ارتخاءً.',
        },
        {
          id: 'u5-tt3',
          texteAr: 'Na⁺ الفولطية',
          estPiege: true,
          feedbackPiegeAr: 'قنوات Na⁺ الفولطية مسؤولة عن كمون العمل بالمحور، لا عن التشنّج الناتج عن تراكم ACh.',
        },
      ],
    },
    regleOr: 'المشبك المنبّه: دخول Na⁺ ← PPSE؛ تثبيط AChE يبقي التنبيه مستمرًّا فيحدث التشنّج.',
  },

  // 1) syn-u5-reflexe-myotatique (compartments · 8 boîtes)
  {
    id: 'syn-u5-reflexe-myotatique',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'المنعكس العضلي وتنسيق العضلتين المتضادّتين',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن مسار الرسالة العصبية وتنسيق العضلتين المتضادّتين في المنعكس العضلي.',
      lienEntreCompartiments: 'معالجة الإشارة في النخاع الشوكي',
      branches: [
        {
          id: 'u5-ref-sens',
          titreAr: 'المسار الحسّي والمركز العصبي',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'تمدّد المغزل العصبي العضلي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-ref-s1', flecheAvant: 'ليف حسّي Ia' },
            { kind: 'fixed', texteAr: 'وصول الرسالة للنخاع الشوكي' },
            { kind: 'fixed', texteAr: 'تشابك مباشر ومشبك مع عصبون جامع' },
          ],
        },
        {
          id: 'u5-ref-mot',
          titreAr: 'المسار الحركي والعضلتان المتضادّتان',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-ref-s2', flecheAvant: 'مشبك منبّه' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-ref-s3', flecheAvant: 'عصبون جامع مثبّط' },
            { kind: 'fixed', texteAr: 'تقلّص الباسطة واسترخاء القابضة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-ref-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-ref-s1', texteAr: 'تولّد رسالة عصبية حسّية', estPiege: false },
        { id: 'u5-ref-s2', texteAr: 'تنبيه عصبون حركي للعضلة الباسطة', estPiege: false },
        { id: 'u5-ref-s3', texteAr: 'تثبيط عصبون العضلة القابضة', estPiege: false },
        { id: 'u5-ref-s4', texteAr: 'حفظ توازن وضعية الجسم', estPiege: false },
        { id: 'u5-ref-t1', texteAr: 'تنبيه العضلتين المتضادّتين معًا', estPiege: true, feedbackPiegeAr: 'في المنعكس العضلي تتقلّص العضلة الممدّدة وتسترخي العضلة المضادّة لها بالتنسيق.' },
        { id: 'u5-ref-t2', texteAr: 'تدخّل القشرة المخّية بالمنعكس', estPiege: true, feedbackPiegeAr: 'المركز العصبي للمنعكس العضلي هو النخاع الشوكي وليس القشرة المخّية.' },
        { id: 'u5-ref-t3', texteAr: 'تثبيط الباسطة وتقلّص القابضة', estPiege: true, feedbackPiegeAr: 'العكس: تتقلّص العضلة الباسطة الممدّدة بينما تُثبّط العضلة القابضة المضادّة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف ينسّق النخاع الشوكي عمل العضلتين المتضادّتين أثناء المنعكس العضلي.',
      introDebut: 'يسمح المنعكس العضلي بالحفاظ على وضعية الجسم باستجابة لا إرادية سريعة تجمع بين تقلّص عضلة واسترخاء مضادّتها.',
      problemes: [
        'كيف ينسّق النخاع الشوكي بين تقلّص العضلة الممدّدة واسترخاء مضادّتها في المنعكس العضلي؟',
        'كيف تحافظ مضخّة Na⁺/K⁺ على ثبات كمون الراحة عند −70 mV في الليف العصبي؟',
        'لماذا يؤدّي حجب مستقبلات الأستيل كولين بالكورار إلى شلل ارتخائي للعضلات الهيكلية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يجمع دور النخاع الشوكي وتنسيق العضلتين المتضادّتين في المنعكس.',
        'السؤال يخصّ كمون الراحة ومضخّة Na⁺/K⁺ ولا يعالج المنعكس العضلي.',
        'السؤال يخصّ تأثير الكورار على اللوحة المحرّكة خارج موضوع المنعكس العضلي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المسار الحسّي والمركز العصبي',
          templateAr: 'عند تمدّد العضلة الباسطة يتنبّه {{t1}} فتتولّد رسالة عصبية حسّية تنتقل عبر الليف الحسّي نحو {{t2}} الذي يمثّل المركز العصبي الانعكاسي.',
        },
        {
          etiquetteBrancheAr: 'المسار الحركي والعضلتان المتضادّتان',
          templateAr: 'يُنبّه الليف الحسّي مباشرةً العصبون المحرّك للعضلة الباسطة فتتقلّص، بينما يثبّط العصبون المحرّك للقابضة عبر {{t3}} فتسترخي، ممّا يحقّق {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الجمع بين مشبك منبّه وآخر مثبّط عبر عصبون جامع يضمن التوازن الحركي للعضوية.',
      expectedBlanks: {
        t1: 'u5-ref-w1',
        t2: 'u5-ref-w2',
        t3: 'u5-ref-w3',
        t4: 'u5-ref-w4',
      },
      banqueMots: [
        { id: 'u5-ref-w1', texteAr: 'المغزل العصبي العضلي', estPiege: false },
        { id: 'u5-ref-w2', texteAr: 'النخاع الشوكي', estPiege: false },
        { id: 'u5-ref-w3', texteAr: 'العصبون الجامع المثبّط', estPiege: false },
        { id: 'u5-ref-w4', texteAr: 'العمل المتضادّ للعضلتين', estPiege: false },
        { id: 'u5-ref-wt1', texteAr: 'القشرة المخّية', estPiege: true, feedbackPiegeAr: 'المركز العصبي للمنعكس العضلي هو النخاع الشوكي لا القشرة المخّية.' },
        { id: 'u5-ref-wt2', texteAr: 'قنوات التسرّب', estPiege: true, feedbackPiegeAr: 'المستقبل الحسّي للتمدّد داخل العضلة هو المغزل العصبي العضلي.' },
        { id: 'u5-ref-wt3', texteAr: 'كمون الراحة', estPiege: true, feedbackPiegeAr: 'الذي يحوّل الرسالة الحسّية إلى تثبيط للعضلة المضادّة هو العصبون الجامع المثبّط.' },
      ],
    },
    regleOr: 'منعكس عضلي = مسار منبّه مباشر (تقلّص الممدّدة) + مسار عبر عصبون جامع مثبّط (استرخاء المضادّة).',
  },

  // 2) syn-u5-potentiel-repos (compartments · 8 boîtes)
  {
    id: 'syn-u5-potentiel-repos',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'أصل كمون الراحة (−70 mV) ودور مضخّة Na⁺/K⁺',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية نشوء وثبات كمون الراحة بفضل قنوات التسرّب ومضخّة Na⁺/K⁺.',
      lienEntreCompartiments: 'تعويض التسرّب الأيوني باستمرار',
      branches: [
        {
          id: 'u5-rep-orig',
          titreAr: 'أصل كمون الراحة (−70 mV)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'توزّع غير متساوٍ لـ Na⁺ وK⁺' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-rep-s1', flecheAvant: 'تدرّج التركيز' },
            { kind: 'fixed', texteAr: 'دخول ضعيف لـ Na⁺ نحو الداخل' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-rep-s2' },
          ],
        },
        {
          id: 'u5-rep-pump',
          titreAr: 'ثبات الكمون بمضخّة Na⁺/K⁺',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'نشاط مضخّة Na⁺/K⁺ الغشائية' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-rep-s3', flecheAvant: 'استهلاك ATP' },
            { kind: 'fixed', texteAr: 'نقل فعّال عكس تدرّج التركيز' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-rep-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-rep-s1', texteAr: 'خروج K⁺ عبر قنوات التسرّب', estPiege: false },
        { id: 'u5-rep-s2', texteAr: 'فائض شحنات سالبة بالوجه الداخلي', estPiege: false },
        { id: 'u5-rep-s3', texteAr: 'إخراج 3 Na⁺ وإدخال 2 K⁺', estPiege: false },
        { id: 'u5-rep-s4', texteAr: 'ثبات كمون الراحة عند −70 mV', estPiege: false },
        { id: 'u5-rep-t1', texteAr: 'انفتاح قنوات Na⁺ الفولطية بالراحة', estPiege: true, feedbackPiegeAr: 'القنوات الفولطية تكون مغلقة أثناء الراحة؛ قنوات التسرّب المفتوحة باستمرار هي المسؤولة.' },
        { id: 'u5-rep-t2', texteAr: 'إدخال 3 Na⁺ وإخراج 2 K⁺ بالمضخّة', estPiege: true, feedbackPiegeAr: 'العكس: مضخّة Na⁺/K⁺ تخرج 3 Na⁺ إلى الخارج وتدخل 2 K⁺ إلى الداخل.' },
        { id: 'u5-rep-t3', texteAr: 'تساوي تراكيز Na⁺ وK⁺ بالجهتين', estPiege: true, feedbackPiegeAr: 'تساوي التراكيز يلغي كمون الراحة؛ ثباته يستلزم بقاء التوزّع غير المتساوي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه مصدر كمون الراحة في الليف العصبي وكيفية المحافظة على ثباته.',
      introDebut: 'يُظهر غشاء الليف العصبي في حالة الراحة فرق كمون كهربائي ثابت يقدّر بحوالي −70 mV ناتج عن تدخّل بروتينات غشائية نوعية.',
      problemes: [
        'كيف يسبّب مخدّر الكوكايين تراكم الدوبامين في الشقّ المشبكي وحدوث الإدمان؟',
        'كيف تساهم قنوات التسرّب ومضخّة Na⁺/K⁺ في نشوء كمون الراحة والحفاظ على ثباته؟',
        'كيف تسمح القنوات الفولطية لـ Na⁺ وK⁺ بتوليد مراحل كمون العمل بعد التنبيه؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ تأثير الكوكايين في المشابك الدوبامينية وليس كمون الراحة.',
        'مشكل علمي دقيق يجمع مصدر كمون الراحة (قنوات التسرّب) وآلية ثباته (المضخّة).',
        'السؤال يخصّ كمون العمل والقنوات الفولطية خارج حالة الراحة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'أصل كمون الراحة (−70 mV)',
          templateAr: 'ينشأ كمون الراحة من التوزّع غير المتساوي للشوارد ومن نفاذية غشائية أكبر لشوارد K⁺ الخارجة عبر {{t1}} المفتوحة باستمرار وفق {{t2}} مقارنةً بدخول Na⁺.',
        },
        {
          etiquetteBrancheAr: 'ثبات الكمون بمضخّة Na⁺/K⁺',
          templateAr: 'ولمنع تساوي التراكيز، تعمل {{t3}} على إخراج 3 Na⁺ وإدخال 2 K⁺ عكس تدرّج التركيز عبر {{t4}} المستهلك لطاقة إماهة ATP، مما يحفظ ثبات −70 mV.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تكامل قنوات التسرّب ومضخّة Na⁺/K⁺ يضمن استقطاب الغشاء واستعداده للتنبيه.',
      expectedBlanks: {
        t1: 'u5-rep-w1',
        t2: 'u5-rep-w2',
        t3: 'u5-rep-w3',
        t4: 'u5-rep-w4',
      },
      banqueMots: [
        { id: 'u5-rep-w1', texteAr: 'قنوات التسرّب', estPiege: false },
        { id: 'u5-rep-w2', texteAr: 'تدرّج التركيز', estPiege: false },
        { id: 'u5-rep-w3', texteAr: 'مضخّة Na⁺/K⁺', estPiege: false },
        { id: 'u5-rep-w4', texteAr: 'النقل الفعّال', estPiege: false },
        { id: 'u5-rep-wt1', texteAr: 'القنوات الفولطية', estPiege: true, feedbackPiegeAr: 'القنوات المفتوحة في حالة الراحة هي قنوات التسرّب وليس القنوات الفولطية.' },
        { id: 'u5-rep-wt2', texteAr: 'النقل المنفعل', estPiege: true, feedbackPiegeAr: 'مضخّة Na⁺/K⁺ تنقل الشوارد عكس التدرّج باستهلاك ATP؛ فهو نقل فعّال.' },
        { id: 'u5-rep-wt3', texteAr: 'قنوات Cl⁻ الكيميائية', estPiege: true, feedbackPiegeAr: 'هذه القنوات تخصّ المشابك المثبّطة (GABA) وليس الحفاظ على كمون الراحة بالليف.' },
      ],
    },
    regleOr: 'أصل الراحة = قنوات التسرّب (K⁺ أكثر من Na⁺)؛ ثبات الراحة = مضخّة Na⁺/K⁺ (3 خارج / 2 داخل بـ ATP).',
  },

  // 3) syn-u5-potentiel-action (compartments · 8 boîtes)
  {
    id: 'syn-u5-potentiel-action',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'آلية كمون العمل ودور القنوات الفولطية Na⁺ وK⁺',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح تدخّل القنوات الفولطية لـ Na⁺ وK⁺ في مراحل كمون العمل.',
      lienEntreCompartiments: 'بلوغ الذروة +30 mV وانعكاس التدفق',
      branches: [
        {
          id: 'u5-pa-dep',
          titreAr: 'زوال الاستقطاب (بلوغ العتبة)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'تنبيه فعّال يبلغ عتبة −50 mV' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-pa-s1', flecheAvant: 'استجابة سريعة' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-pa-s2' },
            { kind: 'fixed', texteAr: 'ارتفاع الكمون نحو +30 mV' },
          ],
        },
        {
          id: 'u5-pa-rep',
          titreAr: 'عودة وفرط الاستقطاب ثمّ الراحة',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'انغلاق قنوات Na⁺ وانفتاح K⁺' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-pa-s3' },
            { kind: 'fixed', texteAr: 'تأخّر انغلاق K⁺ ← فرط استقطاب' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-pa-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-pa-s1', texteAr: 'انفتاح قنوات Na⁺ الفولطية', estPiege: false },
        { id: 'u5-pa-s2', texteAr: 'دخول سريع ومكثّف لـ Na⁺', estPiege: false },
        { id: 'u5-pa-s3', texteAr: 'خروج بطيء لشوارد K⁺ للخارج', estPiege: false },
        { id: 'u5-pa-s4', texteAr: 'عودة −70 mV بفضل مضخّة Na⁺/K⁺', estPiege: false },
        { id: 'u5-pa-t1', texteAr: 'دخول شوارد K⁺ لزوال الاستقطاب', estPiege: true, feedbackPiegeAr: 'زوال الاستقطاب ناتج عن دخول سريع لـ Na⁺، أمّا عودة الاستقطاب فتنتج عن خروج K⁺.' },
        { id: 'u5-pa-t2', texteAr: 'فتح قنوات Na⁺ الكيميائية بالليف', estPiege: true, feedbackPiegeAr: 'على طول الليف العصبي تتدخّل القنوات المرتبطة بالفولطية وليس القنوات الكيميائية.' },
        { id: 'u5-pa-t3', texteAr: 'توقّف مضخّة Na⁺/K⁺ بعد التنبيه', estPiege: true, feedbackPiegeAr: 'مضخّة Na⁺/K⁺ تستعيد التوزّع الأصلي للشوارد وتُرجع الغشاء إلى كمون الراحة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه دور البروتينات الغشائية الفولطية في توليد مختلف مراحل كمون العمل.',
      introDebut: 'يؤدّي تنبيه الليف العصبي تنبيهًا فعّالًا يبلغ عتبة −50 mV إلى تغيّر سريع وعابر في الاستقطاب الغشائي يشكّل كمون العمل.',
      problemes: [
        'كيف يؤدّي التوكسين البوتوليني إلى منع تحرير الأستيل كولين في اللوحة المحرّكة؟',
        'ما دور العصبون الجامع المثبّط في استرخاء العضلة القابضة أثناء المنعكس العضلي؟',
        'كيف تتحكّم القنوات المرتبطة بالفولطية لـ Na⁺ وK⁺ في توليد مراحل كمون العمل؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التوكسين البوتوليني في المشبك وليس توليد كمون العمل بالليف.',
        'السؤال يخصّ المنعكس العضلي ولا يتناول آلية القنوات الفولطية.',
        'مشكل علمي دقيق يربط القنوات الفولطية لـ Na⁺ وK⁺ بمراحل كمون العمل.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'زوال الاستقطاب (بلوغ العتبة)',
          templateAr: 'عند بلوغ عتبة التنبيه تنفتح بسرعة {{t1}} فتتدفق شوارد Na⁺ بكثافة نحو الداخل وفق تدرّج تركيزها، ممّا يولّد {{t2}} حتى +30 mV.',
        },
        {
          etiquetteBrancheAr: 'عودة وفرط الاستقطاب',
          templateAr: 'بعدها تنغلق قنوات Na⁺ وتنفتح {{t3}} فتخرج شوارد K⁺ مسبّبةً عودة الاستقطاب، ويؤدّي تأخّر انغلاقها إلى {{t4}} ثمّ تُعيد مضخّة Na⁺/K⁺ الغشاء للراحة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التعاقب المنظّم لانفتاح وانغلاق القنوات الفولطية يولّد كمون عمل ينقل الرسالة العصبية.',
      expectedBlanks: {
        t1: 'u5-pa-w1',
        t2: 'u5-pa-w2',
        t3: 'u5-pa-w3',
        t4: 'u5-pa-w4',
      },
      banqueMots: [
        { id: 'u5-pa-w1', texteAr: 'قنوات Na⁺ الفولطية', estPiege: false },
        { id: 'u5-pa-w2', texteAr: 'زوال الاستقطاب', estPiege: false },
        { id: 'u5-pa-w3', texteAr: 'قنوات K⁺ الفولطية', estPiege: false },
        { id: 'u5-pa-w4', texteAr: 'فرط الاستقطاب', estPiege: false },
        { id: 'u5-pa-wt1', texteAr: 'قنوات التسرّب', estPiege: true, feedbackPiegeAr: 'توليد كمون العمل يعتمد على القنوات المرتبطة بالفولطية وليس قنوات التسرّب.' },
        { id: 'u5-pa-wt2', texteAr: 'قنوات Cl⁻ الكيميائية', estPiege: true, feedbackPiegeAr: 'عودة الاستقطاب في الليف العصبي سببها خروج K⁺ عبر القنوات الفولطية لا Cl⁻.' },
        { id: 'u5-pa-wt3', texteAr: 'الكمون بعد المشبكي', estPiege: true, feedbackPiegeAr: 'تأخّر انغلاق قنوات K⁺ الفولطية في نهاية كمون العمل يسبّب فرط الاستقطاب.' },
      ],
    },
    regleOr: 'دخول Na⁺ فولطي ← زوال استقطاب؛ خروج K⁺ فولطي ← عودة ثمّ فرط استقطاب؛ مضخّة Na⁺/K⁺ ← راحة.',
  },

  // 4) syn-u5-synapse-gaba (parallel · 9 boîtes)
  {
    id: 'syn-u5-synapse-gaba',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'المقارنة بين المشبك المنبّه (ACh) والمشبك المثبّط (GABA)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الآلية الشاردية للمشبك المنبّه (ACh) والمشبك المثبّط (GABA).',
      noeudCommun: 'وصول كمون عمل ← تحرير مبلّغ كيميائي',
      branches: [
        {
          id: 'u5-gab-exc',
          titreAr: 'مشبك منبّه (الأستيل كولين)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت ACh على مستقبله القنوي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-gab-s1' },
            { kind: 'fixed', texteAr: 'زوال استقطاب غشائي (PPSE)' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-gab-s2' },
          ],
        },
        {
          id: 'u5-gab-inh',
          titreAr: 'مشبك مثبّط (GABA)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت GABA على مستقبله القنوي' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-gab-s3' },
            { kind: 'fixed', texteAr: 'فرط استقطاب غشائي (PPSI)' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-gab-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-gab-s1', texteAr: 'دخول Na⁺ عبر قنوات كيميائية', estPiege: false },
        { id: 'u5-gab-s2', texteAr: 'احتمال توليد كمون عمل بعد مشبكي', estPiege: false },
        { id: 'u5-gab-s3', texteAr: 'دخول Cl⁻ عبر قنوات كيميائية', estPiege: false },
        { id: 'u5-gab-s4', texteAr: 'كبح توليد كمون عمل بعد مشبكي', estPiege: false },
        { id: 'u5-gab-t1', texteAr: 'دخول Na⁺ في مشبك GABA المثبّط', estPiege: true, feedbackPiegeAr: 'مستقبلات GABA تفتح قنوات Cl⁻ الكيميائية (شحنة سالبة) وليس قنوات Na⁺.' },
        { id: 'u5-gab-t2', texteAr: 'خروج Cl⁻ لتوليد فرط استقطاب', estPiege: true, feedbackPiegeAr: 'فرط الاستقطاب (PPSI) ينتج عن دخول شوارد Cl⁻ السالبة نحو الهيولى بعد المشبكية.' },
        { id: 'u5-gab-t3', texteAr: 'انتقال كهربائي دون مبلّغ كيميائي', estPiege: true, feedbackPiegeAr: 'كلا المشبكين كيميائي يعتمد على تحرير مبلّغ عصبي (ACh أو GABA) في الشقّ.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين آلية عمل المشبك المنبّه (ACh) والمشبك المثبّط (GABA).',
      introDebut: 'تستقبل العصبونات المحرّكة رسائل عصبية عبر نوعين من المشابك الكيميائية، بعضها ينبّه الغشاء بعد المشبكي وبعضها يثبّطه.',
      problemes: [
        'كيف تحدّد طبيعة المبلّغ العصبي والقنوات الكيميائية أثر المشبك (PPSE أو PPSI)؟',
        'كيف يوقف سمّ التترودوتوكسين TTX انتشار كمون العمل على طول الليف العصبي؟',
        'ما دور أجسام مضادة ذاتية في ظهور الوهن العضلي الوخيم عند المرضى؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يقارن بين المبلّغين والقنوات الكيميائية وتأثيرهما على الغشاء بعد المشبكي.',
        'السؤال يخصّ سمّ TTX على الليف العصبي وليس المقارنة بين المشبكين المنبّه والمثبّط.',
        'السؤال يخصّ مرض الوهن العضلي الوخيم خارج مقارنة ACh وGABA.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المشبك المنبّه (ACh)',
          templateAr: 'في المشبك المنبّه يرتبط الأستيل كولين بمستقبله القنوي فيفتح {{t1}} فتدخل شوارد Na⁺ مولّدةً زوال استقطاب {{t2}} يقرّب الغشاء من عتبة توليد كمون عمل.',
        },
        {
          etiquetteBrancheAr: 'المشبك المثبّط (GABA)',
          templateAr: 'أمّا في المشبك المثبّط فيفتح ارتباط GABA قنوات كيميائية تسمح بدخول {{t3}} السالبة، فيسجّل فرط استقطاب {{t4}} يُبعد الغشاء عن العتبة ويكبح التنبيه.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ نوع القنوات الكيميائية المفتوحة في الغشاء بعد المشبكي هو الذي يحدّد طبيعة المشبك.',
      expectedBlanks: {
        t1: 'u5-gab-w1',
        t2: 'u5-gab-w2',
        t3: 'u5-gab-w3',
        t4: 'u5-gab-w4',
      },
      banqueMots: [
        { id: 'u5-gab-w1', texteAr: 'قنوات Na⁺ الكيميائية', estPiege: false },
        { id: 'u5-gab-w2', texteAr: 'PPSE', estPiege: false },
        { id: 'u5-gab-w3', texteAr: 'شوارد Cl⁻', estPiege: false },
        { id: 'u5-gab-w4', texteAr: 'PPSI', estPiege: false },
        { id: 'u5-gab-wt1', texteAr: 'قنوات K⁺ الفولطية', estPiege: true, feedbackPiegeAr: 'في الغشاء بعد المشبكي المنبّه تنفتح قنوات Na⁺ المرتبطة بالكيمياء لا K⁺ الفولطية.' },
        { id: 'u5-gab-wt2', texteAr: 'مضخّة Na⁺/K⁺', estPiege: true, feedbackPiegeAr: 'الشاردة السالبة الداخلة في مشبك GABA هي شوارد الكلور Cl⁻.' },
        { id: 'u5-gab-wt3', texteAr: 'التشنّج العضلي', estPiege: true, feedbackPiegeAr: 'الاستجابة الكهربائية لفرط الاستقطاب في مشبك GABA تُسمّى PPSI.' },
      ],
    },
    regleOr: 'ACh ← دخول Na⁺ ← PPSE (تنبيه)؛ GABA ← دخول Cl⁻ ← PPSI (تثبيط).',
  },

  // 5) syn-u5-sommation-integration (parallel · 9 boîtes)
  {
    id: 'syn-u5-sommation-integration',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'الإدماج العصبي والتجميع الفضائي والزمني للكمونات',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يوضّح مبدأ الإدماج العصبي في العصبون المحرّك حسب بلوغ العتبة.',
      noeudCommun: 'العصبون المحرّك يتلقّى عدة مشابك',
      branches: [
        {
          id: 'u5-som-fire',
          titreAr: 'محصّلة تبلغ العتبة (≥ −50 mV)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'وصول عدّة PPSE متقاربة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-som-s1' },
            { kind: 'fixed', texteAr: 'بلوغ عتبة التنبيه بالقطعة SI' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-som-s2' },
          ],
        },
        {
          id: 'u5-som-stop',
          titreAr: 'محصّلة دون العتبة (أقلّ من −50 mV)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تزامن PPSE مع PPSI مثبّط', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-som-s3', blocage: true },
            { kind: 'fixed', texteAr: 'بقاء الكمون دون عتبة −50 mV', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-som-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-som-s1', texteAr: 'تجميع فضائي أو زمني للكمونات', estPiege: false },
        { id: 'u5-som-s2', texteAr: 'تولّد كمون عمل وانتشاره بالمحور', estPiege: false },
        { id: 'u5-som-s3', texteAr: 'تجميع جبري يُضعف زوال الاستقطاب', estPiege: false },
        { id: 'u5-som-s4', texteAr: 'عدم تولّد كمون عمل (كبح)', estPiege: false },
        { id: 'u5-som-t1', texteAr: 'انعدام دور المشابك المثبّطة', estPiege: true, feedbackPiegeAr: 'المشابك المثبّطة (PPSI) تدخل في التجميع الجبري فتُخفض المحصّلة دون العتبة.' },
        { id: 'u5-som-t2', texteAr: 'تولّد كمون عمل رغم PPSI القوي', estPiege: true, feedbackPiegeAr: 'إذا أبقت المحصّلة الكمون دون عتبة −50 mV لا يتولّد أيّ كمون عمل.' },
        { id: 'u5-som-t3', texteAr: 'الإدماج يقع في نهاية المحور', estPiege: true, feedbackPiegeAr: 'الجمع الجبري واتّخاذ قرار توليد كمون العمل يتمّ في القطعة الابتدائية SI للمحور.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يدمج العصبون المحرّك الكمونات الواردة إليه ليقرّر توليد كمون عمل.',
      introDebut: 'يستقبل العصبون المحرّك في النخاع الشوكي في آنٍ واحد مئات الرسائل المنبّهة والمثبّطة، ومع ذلك يُصدر قرارًا عصبيًا موحّدًا.',
      problemes: [
        'كيف تحافظ قنوات التسرّب على توزّع شوارد Na⁺ وK⁺ أثناء الراحة؟',
        'كيف يدمج العصبون المحرّك الكمونات الواردة إليه ليولّد كمون عمل أو يكبحه؟',
        'كيف يؤثّر التوكسين الكزازي على العصبونات الجامعة المثبّطة في النخاع الشوكي؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ كمون الراحة ولا يعالج الإدماج العصبي والتجميع الفضائي والزمني.',
        'مشكل علمي دقيق يشرح مبدأ الإدماج العصبي وحالتي بلوغ العتبة أو الكبح.',
        'السؤال يخصّ التوكسين الكزازي خارج مبدأ الإدماج العصبي الطبيعي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'محصّلة تبلغ العتبة (≥ −50 mV)',
          templateAr: 'يجري العصبون المحرّك {{t1}} لمختلف الكمونات الواردة إليه على مستوى {{t2}}، فإذا بلغت المحصّلة عتبة زوال الاستقطاب يتولّد {{t3}} ينتشر نحو العضلة.',
        },
        {
          etiquetteBrancheAr: 'محصّلة دون العتبة (أقلّ من −50 mV)',
          templateAr: 'أمّا عند تزامن كمونات منبّهة PPSE مع مثبّطة PPSI، فإنّ المحصّلة الجبرية تبقى دون العتبة فلا تنفتح قنوات Na⁺ الفولطية ولا تتولّد رسالة عصبية.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ العصبون المحرّك يمتلك خاصّية {{t4}} التي تضبط استجابة العضلة بدقّة.',
      expectedBlanks: {
        t1: 'u5-som-w1',
        t2: 'u5-som-w2',
        t3: 'u5-som-w3',
        t4: 'u5-som-w4',
      },
      banqueMots: [
        { id: 'u5-som-w1', texteAr: 'التجميع الفضائي والزمني', estPiege: false },
        { id: 'u5-som-w2', texteAr: 'القطعة الابتدائية SI', estPiege: false },
        { id: 'u5-som-w3', texteAr: 'كمون عمل', estPiege: false },
        { id: 'u5-som-w4', texteAr: 'الإدماج العصبي', estPiege: false },
        { id: 'u5-som-wt1', texteAr: 'قنوات التسرّب', estPiege: true, feedbackPiegeAr: 'الموضع الذي تُجمع فيه الكمونات لتوليد كمون العمل هو القطعة الابتدائية SI.' },
        { id: 'u5-som-wt2', texteAr: 'الشقّ المشبكي', estPiege: true, feedbackPiegeAr: 'تجميع الكمونات يتمّ في العصبون بعد المشبكي عند القطعة الابتدائية SI لا الشقّ.' },
        { id: 'u5-som-wt3', texteAr: 'كمون الراحة', estPiege: true, feedbackPiegeAr: 'القدرة على الجمع الجبري للكمونات واتّخاذ قرار الاستجابة تُسمّى الإدماج العصبي.' },
      ],
    },
    regleOr: 'تجميع فضائي (مشابك متزامنة) + زمني (متتالية بنفس المشبك) في SI ← ≥ العتبة (كمون عمل) أو أقلّ من العتبة (كبح).',
  },

  // 6) syn-u5-curare (parallel · 9 boîtes)
  {
    id: 'syn-u5-curare',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'سمّ الكورار وحجب مستقبلات ACh (الشلل الارتخائي)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن النقل العصبي العضلي الطبيعي وتأثير سمّ الكورار على مستقبلات ACh.',
      noeudCommun: 'تحرير طبيعي لـ ACh في اللوحة المحرّكة',
      branches: [
        {
          id: 'u5-cur-norm',
          titreAr: 'نقل عصبي عضلي طبيعي',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت ACh على مستقبله القنوي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-cur-s1' },
            { kind: 'fixed', texteAr: 'انتشار كمون عمل بالليف العضلي' },
            { kind: 'fixed', texteAr: 'تقلّص طبيعي للعضلة الهيكلية' },
          ],
        },
        {
          id: 'u5-cur-tox',
          titreAr: 'بوجود الكورار (منافس ACh)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تماثل بنيوي مع الأستيل كولين', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-cur-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-cur-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-cur-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-cur-s1', texteAr: 'دخول Na⁺ وتولّد PPSE فعّال', estPiege: false },
        { id: 'u5-cur-s2', texteAr: 'احتلال الكورار لمستقبلات ACh', estPiege: false },
        { id: 'u5-cur-s3', texteAr: 'بقاء قنوات Na⁺ الكيميائية مغلقة', estPiege: false },
        { id: 'u5-cur-s4', texteAr: 'غياب PPSE وشلل ارتخائي للعضلة', estPiege: false },
        { id: 'u5-cur-t1', texteAr: 'منع تحرير ACh من الحويصلات', estPiege: true, feedbackPiegeAr: 'منع تحرير ACh يميّز التوكسين البوتوليني؛ أمّا الكورار فيحجب المستقبلات بعد المشبكية.' },
        { id: 'u5-cur-t2', texteAr: 'تثبيط إنزيم AChE وتشنّج دائم', estPiege: true, feedbackPiegeAr: 'تثبيط AChE يسبّب تشنّجًا دائمًا، أمّا الكورار فيسبّب شللًا ارتخائيًا.' },
        { id: 'u5-cur-t3', texteAr: 'فتح قنوات Na⁺ عند تثبّت الكورار', estPiege: true, feedbackPiegeAr: 'الكورار يثبت على المستقبل دون فتح القناة فيمنع دخول Na⁺.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يسبّب الكورار شللًا ارتخائيًا رغم سلامة الليف العصبي وتحرير ACh.',
      introDebut: 'يُستعمل الكورار ومشتقّاته في التخدير الجراحي لإرخاء العضلات، حيث يوقف النقل في اللوحة المحرّكة دون التأثير على إفراز المبلّغ العصبي.',
      problemes: [
        'كيف يساهم التجميع الفضائي والزمني في توليد كمون عمل بالقطعة الابتدائية؟',
        'ما آلية عمل مضخّة Na⁺/K⁺ في الحفاظ على ثبات كمون الراحة للغشاء؟',
        'كيف يوقف الكورار النقل العصبي العضلي فيسبّب شللًا ارتخائيًا رغم تحرير ACh؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ الإدماج العصبي ولا يعالج تأثير الكورار على اللوحة المحرّكة.',
        'السؤال يخصّ كمون الراحة خارج تأثير الكورار.',
        'مشكل علمي دقيق يطرح المفارقة (تحرير طبيعي لـ ACh مع شلل ارتخائي) ويربطها بالكورار.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النقل العصبي العضلي الطبيعي',
          templateAr: 'في الحالة العادية يرتبط الأستيل كولين المحرّر بـ {{t1}} على غشاء الليف العضلي، فتفتح {{t2}} ويدخل Na⁺ ليولّد PPSE وكمون عمل وتقلّصًا عضليًا.',
        },
        {
          etiquetteBrancheAr: 'بوجود الكورار (منافس ACh)',
          templateAr: 'بفضل تماثله البنيوي يحتلّ الكورار نفس المستقبلات دون فتح قنواتها، فيمنع تثبّت ACh ويلغي {{t3}} للغشاء العضلي ممّا يسبّب {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الكورار مثبّط تنافسي بعد مشبكي يقطع النقل نحو العضلة مع بقاء التحرير قبل المشبكي سليمًا.',
      expectedBlanks: {
        t1: 'u5-cur-w1',
        t2: 'u5-cur-w2',
        t3: 'u5-cur-w3',
        t4: 'u5-cur-w4',
      },
      banqueMots: [
        { id: 'u5-cur-w1', texteAr: 'مستقبلات ACh', estPiege: false },
        { id: 'u5-cur-w2', texteAr: 'قنوات Na⁺ الكيميائية', estPiege: false },
        { id: 'u5-cur-w3', texteAr: 'زوال الاستقطاب', estPiege: false },
        { id: 'u5-cur-w4', texteAr: 'شللًا ارتخائيًا', estPiege: false },
        { id: 'u5-cur-wt1', texteAr: 'إنزيم AChE', estPiege: true, feedbackPiegeAr: 'الكورار يحتلّ مستقبلات ACh القنوية بعد المشبكية لا إنزيم AChE.' },
        { id: 'u5-cur-wt2', texteAr: 'تشنّجًا دائمًا', estPiege: true, feedbackPiegeAr: 'حجب مستقبلات ACh يمنع التقلّص فيسبّب شللًا ارتخائيًا لا تشنّجًا.' },
        { id: 'u5-cur-wt3', texteAr: 'قنوات Ca²⁺ الفولطية', estPiege: true, feedbackPiegeAr: 'القنوات المرتبطة بمستقبل ACh على الغشاء العضلي هي قنوات Na⁺ الكيميائية.' },
      ],
    },
    regleOr: 'كورار / بونغاروتوكسين = حجب مستقبل ACh (بعد مشبكي) ← بقاء Na⁺ مغلقة ← شلل ارتخائي.',
  },

  // 7) syn-u5-toxine-botulique (parallel · 9 boîtes)
  {
    id: 'syn-u5-toxine-botulique',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'التوكسين البوتوليني ومنع الإطراح الخلوي لـ ACh',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن التحرير الطبيعي للأستيل كولين ومنعه بوجود التوكسين البوتوليني.',
      noeudCommun: 'وصول كمون عمل للنهاية قبل المشبكية',
      branches: [
        {
          id: 'u5-bot-norm',
          titreAr: 'نهاية مشبكية سليمة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول Ca²⁺ عبر قنوات فولطية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-bot-s1' },
            { kind: 'fixed', texteAr: 'تنبيه مستقبلات الليف العضلي' },
            { kind: 'fixed', texteAr: 'تقلّص عضلي طبيعي منتظم' },
          ],
        },
        {
          id: 'u5-bot-tox',
          titreAr: 'بوجود التوكسين البوتوليني',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول التوكسين للنهاية العصبية', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-bot-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-bot-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-bot-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-bot-s1', texteAr: 'هجرة الحويصلات وإطراح ACh', estPiege: false },
        { id: 'u5-bot-s2', texteAr: 'تفكيك بروتينات التحام الحويصلات', estPiege: false },
        { id: 'u5-bot-s3', texteAr: 'منع الإطراح الخلوي لـ ACh', estPiege: false },
        { id: 'u5-bot-s4', texteAr: 'انقطاع النقل وشلل ارتخائي', estPiege: false },
        { id: 'u5-bot-t1', texteAr: 'احتلال مستقبلات ACh بعد المشبك', estPiege: true, feedbackPiegeAr: 'التوكسين البوتوليني يعمل قبل المشبك بمنع تحرير ACh، بينما المستقبلات تبقى سليمة.' },
        { id: 'u5-bot-t2', texteAr: 'تراكم ACh وتشنّج عضلي مستمرّ', estPiege: true, feedbackPiegeAr: 'غياب تحرير ACh في الشقّ يسبّب شللًا ارتخائيًا لا تراكمًا ولا تشنّجًا.' },
        { id: 'u5-bot-t3', texteAr: 'توقّف وصول كمون العمل قبل المشبك', estPiege: true, feedbackPiegeAr: 'كمون العمل يصل للنهاية العصبية لكنّ التوكسين يمنع التحام الحويصلات وإطراح ACh.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يوقف التوكسين البوتوليني النقل في اللوحة المحرّكة قبل المشبك.',
      introDebut: 'يُفرز التوكسين البوتوليني من بكتيريا لاهوائية ويُستعمل بجرعات دقيقة طبيًا لإرخاء العضلات المتشنّجة، إذ يقطع الاتصال العصبي العضلي.',
      problemes: [
        'كيف يوقف التوكسين البوتوليني تحرير ACh قبل المشبك مسبّبًا شللًا ارتخائيًا؟',
        'كيف تميّز مستقبلات الغشاء بعد المشبكي بين الأستيل كولين وحمض GABA؟',
        'لماذا يؤدّي تراكم الدوبامين في الشقّ المشبكي بوجود الكوكايين إلى الإدمان؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يحدّد موضع تأثير التوكسين (قبل المشبك) ونتيجته (شلل ارتخائي).',
        'السؤال يقارن ACh وGABA ولا يعالج آلية التوكسين البوتوليني.',
        'السؤال يخصّ الكوكايين والدوبامين خارج موضوع التوكسين البوتوليني.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النهاية المشبكية السليمة',
          templateAr: 'في الحالة العادية يفتح وصول كمون العمل قنوات {{t1}} الفولطية، فيحفّز دخولها هجرة الحويصلات والتحامها بالغشاء لإتمام {{t2}} للأستيل كولين وتنبيه العضلة.',
        },
        {
          etiquetteBrancheAr: 'بوجود التوكسين البوتوليني',
          templateAr: 'عند دخول التوكسين البوتوليني للنهاية قبل المشبكية، يفكّك {{t3}} الغشائية للحويصلات فيمنع تحرير ACh رغم سلامة مستقبلات العضلة، مسبّبًا {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التوكسين البوتوليني يعطّل الخطوة قبل المشبكية للنقل (الإطراح الخلوي) فتسترخي العضلة.',
      expectedBlanks: {
        t1: 'u5-bot-w1',
        t2: 'u5-bot-w2',
        t3: 'u5-bot-w3',
        t4: 'u5-bot-w4',
      },
      banqueMots: [
        { id: 'u5-bot-w1', texteAr: 'شوارد Ca²⁺', estPiege: false },
        { id: 'u5-bot-w2', texteAr: 'الإطراح الخلوي', estPiege: false },
        { id: 'u5-bot-w3', texteAr: 'بروتينات الالتحام', estPiege: false },
        { id: 'u5-bot-w4', texteAr: 'شللًا ارتخائيًا', estPiege: false },
        { id: 'u5-bot-wt1', texteAr: 'إنزيم AChE', estPiege: true, feedbackPiegeAr: 'التوكسين البوتوليني يفكّك بروتينات التحام الحويصلات (SNARE) قبل المشبك لا AChE.' },
        { id: 'u5-bot-wt2', texteAr: 'مستقبلات GABA', estPiege: true, feedbackPiegeAr: 'النهاية المستهدفة هنا هي اللوحة المحرّكة المفرزة للأستيل كولين.' },
        { id: 'u5-bot-wt3', texteAr: 'تشنّجًا مستمرًّا', estPiege: true, feedbackPiegeAr: 'منع تحرير ACh يلغي تنبيه العضلة فيُحدث شللًا ارتخائيًا لا تشنّجًا.' },
      ],
    },
    regleOr: 'بوتوليني (قبل مشبكي) = يفكّك بروتينات الالتحام ← لا إطراح لـ ACh ← شلل ارتخائي (مع بقاء المستقبلات سليمة).',
  },

  // 8) syn-u5-toxine-tetanique (parallel · 9 boîtes)
  {
    id: 'syn-u5-toxine-tetanique',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'التوكسين الكزازي ورفع الكبح المثبّط (التشنّج العضلي)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن عمل المشبك المثبّط السليم وتأثير التوكسين الكزازي المسبّب للتشنّج.',
      noeudCommun: 'عصبون جامع مثبّط (GABA) ← عصبون محرّك',
      branches: [
        {
          id: 'u5-tet-norm',
          titreAr: 'المشبك المثبّط الطبيعي',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تحرير GABA في الشقّ المشبكي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-tet-s1' },
            { kind: 'fixed', texteAr: 'تنظيم وكبح نشاط العصبون المحرّك' },
            { kind: 'fixed', texteAr: 'تناسق التقلّص والاسترخاء العضلي' },
          ],
        },
        {
          id: 'u5-tet-tox',
          titreAr: 'بوجود التوكسين الكزازي',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيط تحرير GABA من الجامع', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-tet-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-tet-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-tet-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-tet-s1', texteAr: 'دخول Cl⁻ وتوليد PPSI مثبّط', estPiege: false },
        { id: 'u5-tet-s2', texteAr: 'غياب PPSI ورفع الكبح العصبي', estPiege: false },
        { id: 'u5-tet-s3', texteAr: 'تنبيه مفرط للعصبون المحرّك', estPiege: false },
        { id: 'u5-tet-s4', texteAr: 'تشنّج عضلي مؤلم ومستمرّ', estPiege: false },
        { id: 'u5-tet-t1', texteAr: 'شلل ارتخائي للعضلات الهيكلية', estPiege: true, feedbackPiegeAr: 'الشلل الارتخائي يميّز البوتوليني؛ أمّا الكزازي فيرفع التثبيط ويسبّب تشنّجًا مستمرًّا.' },
        { id: 'u5-tet-t2', texteAr: 'تثبيط تحرير ACh باللوحة المحرّكة', estPiege: true, feedbackPiegeAr: 'التوكسين الكزازي يستهدف العصبونات الجامعة المثبّطة في النخاع الشوكي ويمنع تحرير GABA.' },
        { id: 'u5-tet-t3', texteAr: 'زيادة دخول Cl⁻ بالخلية بعد المشبك', estPiege: true, feedbackPiegeAr: 'منع تحرير GABA يمنع فتح قنوات Cl⁻ فيزول فرط الاستقطاب المثبّط PPSI.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه لماذا يسبّب التوكسين الكزازي تشنّجًا عضليًا رغم أنّه يمنع إطراح مبلّغ كيميائي.',
      introDebut: 'يسبّب التوكسين الكزازي تشنّجات عضلية عنيفة ومستمرّة، رغم أنّ آليته الجزيئية تقوم على منع الإطراح الخلوي لمبلّغ عصبي في النخاع الشوكي.',
      problemes: [
        'كيف تنتقل الرسالة العصبية عبر القنوات الفولطية على طول المحور الأسطواني؟',
        'لماذا يؤدّي منع التوكسين الكزازي لتحرير GABA إلى تشنّج عضلي مستمرّ؟',
        'كيف يسبّب نقص عدد مستقبلات ACh في الوهن العضلي ضعف التقلّص العضلي؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ انتشار كمون العمل في الليف ولا يعالج التوكسين الكزازي.',
        'مشكل علمي دقيق يربط منع تحرير المبلّغ المثبّط GABA بالتشنّج العضلي المستمرّ.',
        'السؤال يخصّ مرض الوهن العضلي الوخيم وليس التوكسين الكزازي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المشبك المثبّط الطبيعي',
          templateAr: 'في الحالة الطبيعية يفرز العصبون الجامع في النخاع الشوكي {{t1}} الذي يفتح قنوات Cl⁻ فيولّد {{t2}} يكبح التقلّص المفرط ويضمن استرخاء العضلة المضادّة.',
        },
        {
          etiquetteBrancheAr: 'بوجود التوكسين الكزازي',
          templateAr: 'عند تدخّل التوكسين الكزازي يتوقّف تحرير GABA فيزول الكبح المثبّط عن {{t3}}، فتتواتر كمونات العمل نحو العضلات المتضادّة معًا مسبّبةً {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تعطيل مشبك مثبّط يؤدّي إلى رفع الكبح وفرط التنبيه العضلي المستمرّ.',
      expectedBlanks: {
        t1: 'u5-tet-w1',
        t2: 'u5-tet-w2',
        t3: 'u5-tet-w3',
        t4: 'u5-tet-w4',
      },
      banqueMots: [
        { id: 'u5-tet-w1', texteAr: 'المبلّغ GABA', estPiege: false },
        { id: 'u5-tet-w2', texteAr: 'كمون PPSI', estPiege: false },
        { id: 'u5-tet-w3', texteAr: 'العصبون المحرّك', estPiege: false },
        { id: 'u5-tet-w4', texteAr: 'تشنّج عضلي مستمرّ', estPiege: false },
        { id: 'u5-tet-wt1', texteAr: 'شلل ارتخائي', estPiege: true, feedbackPiegeAr: 'رفع التثبيط عن العصبونات المحرّكة يسبّب تشنّجًا مستمرًّا لا شللًا ارتخائيًا.' },
        { id: 'u5-tet-wt2', texteAr: 'إنزيم AChE', estPiege: true, feedbackPiegeAr: 'العصبون الجامع المثبّط يحرّر المبلّغ GABA (أو الغليسين) لا إنزيم AChE.' },
        { id: 'u5-tet-wt3', texteAr: 'مضخّة Na⁺/K⁺', estPiege: true, feedbackPiegeAr: 'الكمون المثبّط الناتج عن دخول Cl⁻ هو PPSI.' },
      ],
    },
    regleOr: 'بوتوليني يمنع ACh (منبّه) ← شلل ارتخائي؛ كزازي يمنع GABA (مثبّط) ← رفع الكبح ← تشنّج مستمرّ.',
  },

  // 9) syn-u5-cocaine-dopamine (parallel · 9 boîtes)
  {
    id: 'syn-u5-cocaine-dopamine',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'تأثير الكوكايين على مشابك الدوبامين وآلية الإدمان',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن النقل في مشبك الدوبامين الطبيعي وبوجود مخدّر الكوكايين.',
      noeudCommun: 'تحرير الدوبامين في مشابك نظام المكافأة',
      branches: [
        {
          id: 'u5-coc-norm',
          titreAr: 'مشبك دوباميني طبيعي',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت الدوبامين وتنبيه مؤقّت' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-coc-s1' },
            { kind: 'fixed', texteAr: 'انخفاض سريع للدوبامين بالشقّ' },
            { kind: 'fixed', texteAr: 'إحساس طبيعي متوازن دون إدمان' },
          ],
        },
        {
          id: 'u5-coc-drg',
          titreAr: 'بوجود مخدّر الكوكايين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط الكوكايين بنواقل الامتصاص', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-coc-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-coc-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-coc-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-coc-s1', texteAr: 'إعادة امتصاصه عبر نواقل غشائية', estPiege: false },
        { id: 'u5-coc-s2', texteAr: 'منع إعادة امتصاص الدوبامين', estPiege: false },
        { id: 'u5-coc-s3', texteAr: 'تراكم الدوبامين وتنبيه مستمرّ', estPiege: false },
        { id: 'u5-coc-s4', texteAr: 'شعور مفرط يتبعه تعوّد وإدمان', estPiege: false },
        { id: 'u5-coc-t1', texteAr: 'منع تحرير الدوبامين من الحويصلات', estPiege: true, feedbackPiegeAr: 'الكوكايين لا يمنع تحرير الدوبامين بل يمنع إعادة امتصاصه من الشقّ المشبكي.' },
        { id: 'u5-coc-t2', texteAr: 'حجب مستقبلات الدوبامين بعد المشبك', estPiege: true, feedbackPiegeAr: 'تبقى المستقبلات بعد المشبكية مفتوحة وتتلقّى تنبيهًا مفرطًا لتراكم الدوبامين.' },
        { id: 'u5-coc-t3', texteAr: 'توقّف النقل العصبي وشلل عضلي', estPiege: true, feedbackPiegeAr: 'الكوكايين يضخّم التنبيه في مشابك الدوبامين الدماغية فيسبّب نشوةً مؤقّتة ثمّ إدمانًا.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يختلّ النقل المشبكي للدوبامين بوجود الكوكايين مؤدّيًا إلى الإدمان.',
      introDebut: 'تؤثّر المخدّرات كالكوكايين على مستوى المشابك الدماغية لنظام المكافأة، فتُحدث خللًا خطيرًا في توازن الرسائل العصبية.',
      problemes: [
        'كيف يساهم المغزل العصبي العضلي والنخاع الشوكي في المنعكس العضلي؟',
        'كيف يوقف سمّ التترودوتوكسين TTX زوال الاستقطاب في الليف العصبي؟',
        'كيف يؤثّر الكوكايين على نواقل الدوبامين في الشقّ المشبكي ليُحدث الإدمان؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ المنعكس العضلي ولا يتناول مشابك الدوبامين والكوكايين.',
        'السؤال يخصّ سمّ TTX على القنوات الفولطية خارج موضوع المخدّرات.',
        'مشكل علمي دقيق يربط هدف الكوكايين (نواقل إعادة الامتصاص) بتراكم الدوبامين والإدمان.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المشبك الدوباميني الطبيعي',
          templateAr: 'في الحالة العادية يتحرّر {{t1}} في الشقّ المشبكي فينبّه الخلية بعد المشبكية مؤقّتًا، ثمّ يُسترجَع بسرعة عبر {{t2}} في الغشاء قبل المشبكي لإنهاء التنبيه.',
        },
        {
          etiquetteBrancheAr: 'بوجود مخدّر الكوكايين',
          templateAr: 'عند تعاطي الكوكايين يرتبط بهذه النواقل فيسدّها، ممّا يسبّب {{t3}} وتضخيم التنبيه بعد المشبكي، ومع التكرار يختلّ التوازن العصبي فيحدث {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ حجب نواقل إعادة امتصاص المبلّغ العصبي يضخّم الإشارة ويقود حتمًا إلى التبعيّة والإدمان.',
      expectedBlanks: {
        t1: 'u5-coc-w1',
        t2: 'u5-coc-w2',
        t3: 'u5-coc-w3',
        t4: 'u5-coc-w4',
      },
      banqueMots: [
        { id: 'u5-coc-w1', texteAr: 'الدوبامين', estPiege: false },
        { id: 'u5-coc-w2', texteAr: 'نواقل إعادة الامتصاص', estPiege: false },
        { id: 'u5-coc-w3', texteAr: 'تراكم الدوبامين', estPiege: false },
        { id: 'u5-coc-w4', texteAr: 'الإدمان والتبعيّة', estPiege: false },
        { id: 'u5-coc-wt1', texteAr: 'الأستيل كولين', estPiege: true, feedbackPiegeAr: 'المبلّغ العصبي المستهدف في مشابك نظام المكافأة بالكوكايين هو الدوبامين.' },
        { id: 'u5-coc-wt2', texteAr: 'قنوات Cl⁻ الكيميائية', estPiege: true, feedbackPiegeAr: 'الذي يُنهي تأثير الدوبامين طبيعيًا هو استرجاعه عبر نواقل إعادة الامتصاص.' },
        { id: 'u5-coc-wt3', texteAr: 'الشلل الارتخائي', estPiege: true, feedbackPiegeAr: 'تكرار تراكم الدوبامين في نظام المكافأة يؤدّي إلى التعوّد والإدمان والتبعيّة.' },
      ],
    },
    regleOr: 'الكوكايين يسدّ نواقل إعادة امتصاص الدوبامين (قبل المشبك) ← تراكم الدوبامين ← تنبيه مفرط ← إدمان.',
  },

  // 10) syn-u5-myasthenie (parallel · 9 boîtes)
  {
    id: 'syn-u5-myasthenie',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'مرض الوهن العضلي الوخيم ومهاجمة مستقبلات ACh',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن اللوحة المحرّكة السليمة وحالة مرض الوهن العضلي الوخيم.',
      noeudCommun: 'اللوحة المحرّكة (تحرير ACh سليم 100%)',
      branches: [
        {
          id: 'u5-mya-norm',
          titreAr: 'لوحة محرّكة سليمة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'وفرة مستقبلات ACh الغشائية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-mya-s1' },
            { kind: 'fixed', texteAr: 'تولّد كمون عمل عضلي منتظم' },
            { kind: 'fixed', texteAr: 'تقلّص عضلي قوي ومستقرّ' },
          ],
        },
        {
          id: 'u5-mya-dis',
          titreAr: 'مرض الوهن العضلي الوخيم',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'أجسام مضادة ضدّ مستقبلات ACh', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-mya-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-mya-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-mya-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-mya-s1', texteAr: 'تثبّت ACh وتولّد PPSE فوق العتبة', estPiege: false },
        { id: 'u5-mya-s2', texteAr: 'تثبّت الأجسام وتخريب المستقبلات', estPiege: false },
        { id: 'u5-mya-s3', texteAr: 'ضعف PPSE دون عتبة التنبيه', estPiege: false },
        { id: 'u5-mya-s4', texteAr: 'إرهاق سريع وضعف تقلّص عضلي', estPiege: false },
        { id: 'u5-mya-t1', texteAr: 'توقّف تحرير ACh قبل المشبكي', estPiege: true, feedbackPiegeAr: 'في الوهن العضلي يكون تحرير ACh طبيعيًا، والخلل هو نقص وتخريب المستقبلات بعد المشبكية.' },
        { id: 'u5-mya-t2', texteAr: 'تثبيط إنزيم AChE وحدوث تشنّج', estPiege: true, feedbackPiegeAr: 'العكس: تُستعمل مثبّطات AChE كعلاج لإطالة بقاء ACh وتعويض نقص المستقبلات.' },
        { id: 'u5-mya-t3', texteAr: 'نقص شوارد Ca²⁺ في النهاية العصبية', estPiege: true, feedbackPiegeAr: 'سبب المرض مناعي ذاتي يستهدف مستقبلات ACh على غشاء الليف العضلي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه سبب الضعف العضلي في مرض الوهن العضلي الوخيم رغم سلامة العصب المحرّك.',
      introDebut: 'يعاني المصابون بالوهن العضلي الوخيم من إرهاق وضعف شديد في التقلّص العضلي رغم سلامة الأعصاب المحرّكة وتحرير الأستيل كولين.',
      problemes: [
        'كيف يؤدّي إنتاج أجسام مضادة ضدّ مستقبلات ACh إلى ضعف التقلّص في الوهن العضلي؟',
        'كيف يفسّر انفتاح قنوات Na⁺ وK⁺ الفولطية تغيّرات كمون العمل في الليف؟',
        'ما دور قنوات التسرّب ومضخّة Na⁺/K⁺ في ثبات كمون الراحة عند −70 mV؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط الأجسام المضادة الذاتية بنقص مستقبلات ACh وضعف التقلّص.',
        'السؤال يخصّ كمون العمل بالليف العصبي ولا يعالج مرض الوهن العضلي.',
        'السؤال يخصّ كمون الراحة خارج سياق اللوحة المحرّكة والوهن العضلي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'اللوحة المحرّكة السليمة',
          templateAr: 'في الحالة السليمة تسمح وفرة {{t1}} على غشاء الليف العضلي بدخول كافٍ لـ Na⁺ عند تحرير ACh، فيتجاوز PPSE العتبة ويتولّد كمون عمل وتقلّص قوي.',
        },
        {
          etiquetteBrancheAr: 'مرض الوهن العضلي الوخيم',
          templateAr: 'عند المريض تهاجم {{t2}} مستقبلات ACh فتحجبها وتقلّل عددها بشدّة، فيضعف PPSE ولا يبلغ {{t3}} بسهولة، ممّا يفسّر الإرهاق وأعراض {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الوهن العضلي خلل مناعي ذاتي يضعف النقل بعد المشبكي في اللوحة المحرّكة ويمكن تخفيفه بإطالة بقاء ACh.',
      expectedBlanks: {
        t1: 'u5-mya-w1',
        t2: 'u5-mya-w2',
        t3: 'u5-mya-w3',
        t4: 'u5-mya-w4',
      },
      banqueMots: [
        { id: 'u5-mya-w1', texteAr: 'مستقبلات ACh', estPiege: false },
        { id: 'u5-mya-w2', texteAr: 'أجسام مضادة ذاتية', estPiege: false },
        { id: 'u5-mya-w3', texteAr: 'عتبة التنبيه', estPiege: false },
        { id: 'u5-mya-w4', texteAr: 'الوهن العضلي', estPiege: false },
        { id: 'u5-mya-wt1', texteAr: 'تثبيط AChE', estPiege: true, feedbackPiegeAr: 'سبب تخريب المستقبلات هو أجسام مضادة ذاتية؛ أمّا مثبّطات AChE فتُستعمل للعلاج.' },
        { id: 'u5-mya-wt2', texteAr: 'توكسين بوتوليني', estPiege: true, feedbackPiegeAr: 'الوهن العضلي مرض مناعي ذاتي ناتج عن أجسام مضادة ضدّ مستقبلات ACh.' },
        { id: 'u5-mya-wt3', texteAr: 'المبلّغ GABA', estPiege: true, feedbackPiegeAr: 'المشبك العصبي العضلي يعمل بالأستيل كولين ومستقبلاته القنوية لا GABA.' },
      ],
    },
    regleOr: 'وهن عضلي وخيم = أجسام مضادة تحجب وتقلّل مستقبلات ACh ← PPSE ضعيف دون العتبة ← علاج بمثبّطات AChE.',
  },

  // 11) syn-u5-tetrodotoxine-venin (parallel · 9 boîtes)
  {
    id: 'syn-u5-tetrodotoxine-venin',
    unitId: 'u5',
    uniteLabel: 'الاتصال العصبي',
    titreCourt: 'سمّ التترودوتوكسين (TTX) وحجب قنوات Na⁺ الفولطية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن انتشار كمون العمل الطبيعي وتوقّفه بوجود سمّ TTX على قنوات Na⁺.',
      noeudCommun: 'تنبيه فعّال لليف عصبي (≥ −50 mV)',
      branches: [
        {
          id: 'u5-ttx-norm',
          titreAr: 'ليف عصبي طبيعي (شاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'انفتاح قنوات Na⁺ الفولطية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u5-ttx-s1' },
            { kind: 'fixed', texteAr: 'خروج K⁺ ← عودة الاستقطاب' },
            { kind: 'fixed', texteAr: 'انتشار كمون العمل على طول الليف' },
          ],
        },
        {
          id: 'u5-ttx-tox',
          titreAr: 'بوجود سمّ التترودوتوكسين TTX',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت TTX على قنوات Na⁺ الفولطية', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u5-ttx-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u5-ttx-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u5-ttx-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u5-ttx-s1', texteAr: 'دخول سريع لـ Na⁺ ← زوال استقطاب', estPiege: false },
        { id: 'u5-ttx-s2', texteAr: 'انسداد قنوات Na⁺ ومنع دخولها', estPiege: false },
        { id: 'u5-ttx-s3', texteAr: 'غياب زوال الاستقطاب بالليف', estPiege: false },
        { id: 'u5-ttx-s4', texteAr: 'انقطاع الرسالة العصبية وشلل', estPiege: false },
        { id: 'u5-ttx-t1', texteAr: 'انسداد قنوات K⁺ وإطالة الكمون', estPiege: true, feedbackPiegeAr: 'انسداد قنوات K⁺ الفولطية يميّز مركّب TEA، أمّا TTX فيسدّ قنوات Na⁺ الفولطية.' },
        { id: 'u5-ttx-t2', texteAr: 'زيادة دخول Na⁺ وتواتر مفرط', estPiege: true, feedbackPiegeAr: 'TTX يغلق القناة الفولطية لـ Na⁺ فيمنع دخولها ويلغي كمون العمل.' },
        { id: 'u5-ttx-t3', texteAr: 'تثبيط مضخّة Na⁺/K⁺ أثناء الراحة', estPiege: true, feedbackPiegeAr: 'سمّ TTX لا يؤثّر على مضخّة الراحة؛ بل يوقف زوال الاستقطاب عند التنبيه.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يوقف سمّ TTX انتشار الرسالة العصبية على طول الليف العصبي.',
      introDebut: 'يُعدّ التترودوتوكسين (TTX) سمًّا عصبيًا قاتلًا يوقف انتقال الرسائل العصبية في الألياف ويسبّب شللًا تنفّسيًا سريعًا رغم بقاء كمون الراحة سليمًا.',
      problemes: [
        'كيف يعمل الكورار على حجب مستقبلات الأستيل كولين في اللوحة المحرّكة؟',
        'كيف يوقف سمّ التترودوتوكسين TTX توليد وانتشار كمون العمل على طول الليف؟',
        'كيف تتكامل الكمونات المنبّهة والمثبّطة في القطعة الابتدائية للعصبون المحرّك؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الكورار في المشبك العصبي العضلي لا سمّ TTX على الليف.',
        'مشكل علمي دقيق يربط تأثير سمّ TTX بتوقّف توليد وانتشار كمون العمل.',
        'السؤال يخصّ الإدماج العصبي خارج تأثير سمّ التترودوتوكسين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الليف العصبي الطبيعي (الشاهد)',
          templateAr: 'عند تنبيه الليف العصبي تنبيهًا فعّالًا تنفتح {{t1}} فتدخل شوارد Na⁺ بسرعة مولّدةً {{t2}} الذي يطلق موجة كمون العمل على طول المحور.',
        },
        {
          etiquetteBrancheAr: 'بوجود سمّ TTX',
          templateAr: 'عند إضافة {{t3}} يتثبّت نوعيًا على فوهة قنوات Na⁺ الفولطية ويسدّها، فينعدم التيار الداخل وزوال الاستقطاب، ممّا يوقف انتشار {{t4}} ويسبّب شللًا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ انفتاح قنوات Na⁺ الفولطية وتدفّق Na⁺ شرط أساسي لظهور كمون العمل وانتقاله.',
      expectedBlanks: {
        t1: 'u5-ttx-w1',
        t2: 'u5-ttx-w2',
        t3: 'u5-ttx-w3',
        t4: 'u5-ttx-w4',
      },
      banqueMots: [
        { id: 'u5-ttx-w1', texteAr: 'قنوات Na⁺ الفولطية', estPiege: false },
        { id: 'u5-ttx-w2', texteAr: 'زوال الاستقطاب', estPiege: false },
        { id: 'u5-ttx-w3', texteAr: 'سمّ TTX', estPiege: false },
        { id: 'u5-ttx-w4', texteAr: 'الرسالة العصبية', estPiege: false },
        { id: 'u5-ttx-wt1', texteAr: 'قنوات K⁺ الفولطية', estPiege: true, feedbackPiegeAr: 'القنوات المسدودة بـ TTX المسؤولة عن زوال الاستقطاب هي قنوات Na⁺ الفولطية.' },
        { id: 'u5-ttx-wt2', texteAr: 'قنوات Cl⁻ الكيميائية', estPiege: true, feedbackPiegeAr: 'الليف العصبي يعتمد على قنوات Na⁺ وK⁺ الفولطية وليس قنوات Cl⁻ المشبكية.' },
        { id: 'u5-ttx-wt3', texteAr: 'مضخّة Na⁺/K⁺', estPiege: true, feedbackPiegeAr: 'تيار Na⁺ الداخل المسؤول عن زوال الاستقطاب يمرّ عبر قنوات Na⁺ الفولطية.' },
      ],
    },
    regleOr: 'TTX يسدّ قنوات Na⁺ الفولطية ← لا زوال استقطاب (TEA يسدّ قنوات K⁺ الفولطية ← لا عودة استقطاب).',
  },
];
