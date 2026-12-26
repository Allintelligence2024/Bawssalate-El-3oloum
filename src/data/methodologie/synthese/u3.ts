// src/data/methodologie/synthese/u3.ts
// تحدّيات الوحدة U3 «النشاط الإنزيمي» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (10/10).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U3_DEFIS: readonly DefiSynthese[] = [
  // ── U3 · النشاط الإنزيمي (parallel) ────────────────────────────────────────
  {
    id: 'syn-u3-inhibiteur-competitif',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'النشاط الإنزيمي: شاهد مقابل مثبّط تنافسي',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن النشاط الإنزيمي العادي وبوجود مثبّط تنافسي.',
      noeudCommun: 'إنزيم نوعي (E) + ركيزة (S)',
      branches: [
        {
          id: 'u3-normal',
          titreAr: 'الحالة الطبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تكامل فراغي مع الموقع الفعّال' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-sc1' },
            { kind: 'fixed', texteAr: 'تحفيز التفاعل وتحرير الناتج' },
            { kind: 'fixed', texteAr: 'سرعة قصوى Vmax مرتفعة' },
          ],
        },
        {
          id: 'u3-inhib',
          titreAr: 'بوجود مثبّط تنافسي (I)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تماثل بنيوي بين I وS', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-sc2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-sc3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-sc4', flecheAvant: 'رفع تركيز [S]' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-sc1', texteAr: 'تشكّل المعقّد ES بسرعة', estPiege: false },
        { id: 'u3-sc2', texteAr: 'ارتباط المثبّط بالموقع الفعّال', estPiege: false },
        { id: 'u3-sc3', texteAr: 'تباطؤ تشكّل المعقّد ES', estPiege: false },
        { id: 'u3-sc4', texteAr: 'استعادة Vmax كاملةً', estPiege: false },
        {
          id: 'u3-st1',
          texteAr: 'استهلاك الإنزيم كليًا في التفاعل',
          estPiege: true,
          feedbackPiegeAr: 'الإنزيم وسيط حيوي لا يُستهلك ولا يتحوّل إلى ناتج أثناء التفاعل.',
        },
        {
          id: 'u3-st2',
          texteAr: 'تخريب دائم للموقع الفعّال',
          estPiege: true,
          feedbackPiegeAr: 'المثبّط التنافسي لا يخرّب البنية؛ لذلك تعود Vmax عند رفع تركيز الركيزة.',
        },
        {
          id: 'u3-st3',
          texteAr: 'انخفاض Vmax بشكل لا عكسي',
          estPiege: true,
          feedbackPiegeAr: 'انخفاض Vmax غير العكسي يميّز التثبيط غير التنافسي لا التنافسي.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه نشاط الإنزيم الطبيعي وتأثير المثبّط التنافسي.',
      introDebut: 'تتّسم الإنزيمات بتخصّص مزدوج يعتمد على تكامل بنيتها الفراغية مع الركيزة، غير أنّ بعض الجزيئات تنافسها وتؤخّر التفاعل.',
      problemes: [
        'كيف يؤثّر المثبّط التنافسي في سرعة التفاعل الإنزيمي مقارنةً بالحالة الشاهدة؟',
        'كيف تغيّر درجة الحرارة المرتفعة أو pH البنية الفراغية للموقع الفعّال؟',
        'كيف يتشكّل المعقّد ES عند ارتباط الركيزة بالموقع الفعّال؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي سليم يربط الحالة الطبيعية بآلية التثبيط التنافسي.',
        'سؤال عن تأثير الحرارة وpH وليس عن آلية المثبّط التنافسي العكسي.',
        'سؤال جزئي يكتفي بالحالة الطبيعية ويهمل تأثير المثبّط التنافسي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية',
          templateAr: 'في غياب المثبّط يتكامل الإنزيم فراغيًا مع الركيزة ضمن {{t1}} فيتشكّل المعقّد {{t2}} بسرعة، ممّا يتيح تحويل الركيزة إلى ناتج دون استهلاك الإنزيم.',
        },
        {
          etiquetteBrancheAr: 'بوجود مثبّط تنافسي',
          templateAr: 'في وجود مثبّط مماثل بنيويًا للركيزة ينشأ {{t3}} على الموقع نفسه فيتباطأ التفاعل، لكنّ رفع تركيز الركيزة يزيحه ويسمح باستعادة السرعة القصوى {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يُعدُّ التثبيط التنافسي عكسيًا لأنّه يحافظ على سلامة البنية الفراغية للموقع الفعّال.',
      expectedBlanks: {
        t1: 'u3-tc1',
        t2: 'u3-tc2',
        t3: 'u3-tc3',
        t4: 'u3-tc4',
      },
      banqueMots: [
        { id: 'u3-tc1', texteAr: 'الموقع الفعّال', estPiege: false },
        { id: 'u3-tc2', texteAr: 'المعقّد ES', estPiege: false },
        { id: 'u3-tc3', texteAr: 'تنافس عكسي', estPiege: false },
        { id: 'u3-tc4', texteAr: 'السرعة Vmax', estPiege: false },
        {
          id: 'u3-tt1',
          texteAr: 'تخريب حراري',
          estPiege: true,
          feedbackPiegeAr: 'التخريب الحراري يفقد الإنزيم بنيته نهائيًا وليس آلية المثبّط التنافسي.',
        },
        {
          id: 'u3-tt2',
          texteAr: 'استهلاك الإنزيم',
          estPiege: true,
          feedbackPiegeAr: 'الإنزيم لا يُستهلك في التفاعل بل يُعاد حرًّا لتحفيز جزيئة أخرى.',
        },
        {
          id: 'u3-tt3',
          texteAr: 'تثبيط غير تنافسي',
          estPiege: true,
          feedbackPiegeAr: 'المثبّط التنافسي ينافس الركيزة عكسيًا وتُستعاد Vmax برفع تركيز [S].',
        },
      ],
    },
    regleOr: 'المثبّط التنافسي يشغل الموقع الفعّال عكسيًا دون تخريب الإنزيم أو خفض Vmax الحقيقية.',
  },

  // 1) syn-u3-inhibiteur-non-competitif (parallel · 9 boîtes)
  {
    id: 'syn-u3-inhibiteur-non-competitif',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'المثبّط غير التنافسي وانخفاض Vmax',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن النشاط الإنزيمي العادي وتأثير المثبّط غير التنافسي على Vmax.',
      noeudCommun: 'إنزيم نوعي (E) + ركيزة (S)',
      branches: [
        {
          id: 'u3-nc-norm',
          titreAr: 'الحالة الطبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'بنية سليمة للموقع الفعّال' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-nc-s1', flecheAvant: 'روابط انتقالية' },
            { kind: 'fixed', texteAr: 'تحفيز سريع وتحرير الناتج' },
            { kind: 'fixed', texteAr: 'بلوغ السرعة القصوى Vmax' },
          ],
        },
        {
          id: 'u3-nc-inh',
          titreAr: 'بوجود مثبّط غير تنافسي',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط المثبّط بموقع آخر', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-nc-s2', flecheAvant: 'تشوّه فراغي', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-nc-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-nc-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-nc-s1', texteAr: 'تكامل وتشكّل المعقّد ES', estPiege: false },
        { id: 'u3-nc-s2', texteAr: 'تغيّر شكل الموقع الفعّال', estPiege: false },
        { id: 'u3-nc-s3', texteAr: 'تراجع التحفيز وتباطؤ التفاعل', estPiege: false },
        { id: 'u3-nc-s4', texteAr: 'انخفاض Vmax رغم رفع [S]', estPiege: false },
        { id: 'u3-nc-t1', texteAr: 'استعادة Vmax برفع تركيز [S]', estPiege: true, feedbackPiegeAr: 'استعادة Vmax برفع [S] تميّز التثبيط التنافسي لا غير التنافسي.' },
        { id: 'u3-nc-t2', texteAr: 'تنافس مباشر على الموقع الفعّال', estPiege: true, feedbackPiegeAr: 'المثبّط غير التنافسي يرتبط بموقع مختلف عن الموقع الفعّال فيغيّر شكله.' },
        { id: 'u3-nc-t3', texteAr: 'استهلاك الإنزيم أثناء التفاعل', estPiege: true, feedbackPiegeAr: 'الإنزيم لا يُستهلك أثناء التفاعل؛ بل يقلّل المثبّط كفاءته التحفيزية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه لماذا يخفض المثبّط غير التنافسي السرعة القصوى Vmax رغم رفع تركيز الركيزة.',
      introDebut: 'تُخفض بعض المثبّطات الإنزيمية السرعة القصوى للتفاعل بشكل دائم طوال وجودها، حتى عند إضافة تراكيز عالية جدًا من الركيزة.',
      problemes: [
        'كيف يؤدّي المثبّط غير التنافسي إلى خفض السرعة القصوى Vmax رغم رفع تركيز الركيزة؟',
        'ما تأثير انخفاض درجة الحرارة إلى 4°C على حركية الجزيئات وسرعة التفاعل الإنزيمي؟',
        'كيف تضمن الأحماض الأمينية لموقع التثبيت التعرّف النوعي على مادّة التفاعل في الشاهد؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط آلية المثبّط غير التنافسي بثبات انخفاض Vmax رغم رفع [S].',
        'السؤال يخصّ تأثير الحرارة المنخفضة ولا يعالج التثبيط غير التنافسي.',
        'السؤال يقتصر على دور موقع التثبيت في الحالة العادية دون التثبيط.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية (الشاهد)',
          templateAr: 'في غياب المثبّط يحافظ الإنزيم على سلامة {{t1}}، فيرتبط بالركيزة مشكّلًا المعقّد ES ويحفّز التفاعل بكفاءة تسمح ببلوغ السرعة القصوى Vmax.',
        },
        {
          etiquetteBrancheAr: 'بوجود مثبّط غير تنافسي',
          templateAr: 'أمّا عند ارتباط {{t2}} بموقع مغاير على الإنزيم، فيُحدث {{t3}} في الموقع الفعّال يقلّل كفاءة التحفيز، فتبقى {{t4}} منخفضة مهما ارتفع تركيز الركيزة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ المثبّط غير التنافسي لا يزول أثره برفع تركيز الركيزة لأنّه لا ينافسها على نفس الموقع.',
      expectedBlanks: {
        t1: 'u3-nc-w1',
        t2: 'u3-nc-w2',
        t3: 'u3-nc-w3',
        t4: 'u3-nc-w4',
      },
      banqueMots: [
        { id: 'u3-nc-w1', texteAr: 'الموقع الفعّال', estPiege: false },
        { id: 'u3-nc-w2', texteAr: 'المثبّط غير التنافسي', estPiege: false },
        { id: 'u3-nc-w3', texteAr: 'تغيّرًا فراغيًا', estPiege: false },
        { id: 'u3-nc-w4', texteAr: 'السرعة القصوى Vmax', estPiege: false },
        { id: 'u3-nc-wt1', texteAr: 'المثبّط التنافسي', estPiege: true, feedbackPiegeAr: 'المثبّط الذي يرتبط بموقع مغاير ويخفض Vmax هو المثبّط غير التنافسي.' },
        { id: 'u3-nc-wt2', texteAr: 'تخريبًا حراريًا', estPiege: true, feedbackPiegeAr: 'تشوّه الموقع هنا ناتج عن ارتباط المثبّط بموقع جانبي لا عن الحرارة.' },
        { id: 'u3-nc-wt3', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'الجزء الذي يحافظ على سلامته في الشاهد لتشكيل المعقّد ES هو الموقع الفعّال.' },
      ],
    },
    regleOr: 'مثبّط تنافسي ← نفس الموقع ← Vmax ثابتة برفع [S]؛ غير تنافسي ← موقع آخر ← Vmax منخفضة دائمًا.',
  },

  // 2) syn-u3-specificite-substrat (parallel · 9 boîtes)
  {
    id: 'syn-u3-specificite-substrat',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'التخصّص النوعي تجاه الركيزة (GO مع الغلوكوز والفركتوز)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن التخصّص النوعي لإنزيم غلوكوز أكسيداز (GO) تجاه مادّة التفاعل.',
      noeudCommun: 'إنزيم غلوكوز أكسيداز (GO)',
      branches: [
        {
          id: 'u3-sub-glu',
          titreAr: 'مع الغلوكوز (ركيزة نوعية)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تكامل فراغي بين الغلوكوز وGO' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-sub-s1', flecheAvant: 'موقع التثبيت' },
            { kind: 'fixed', texteAr: 'أكسدة الغلوكوز واستهلاك O₂' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-sub-s2' },
          ],
        },
        {
          id: 'u3-sub-fru',
          titreAr: 'مع الفركتوز (سكر مغاير)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'عدم التكامل مع الموقع الفعّال', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-sub-s3', blocage: true },
            { kind: 'fixed', texteAr: 'ثبات تركيز O₂ في الوسط', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-sub-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-sub-s1', texteAr: 'نشوء روابط انتقالية بالموقع', estPiege: false },
        { id: 'u3-sub-s2', texteAr: 'تحرير حمض الغلوكونيك وH₂O₂', estPiege: false },
        { id: 'u3-sub-s3', texteAr: 'عدم تشكّل المعقّد إنزيم-ركيزة', estPiege: false },
        { id: 'u3-sub-s4', texteAr: 'غياب التفاعل التحفيزي تمامًا', estPiege: false },
        { id: 'u3-sub-t1', texteAr: 'تحفيز أكسدة الفركتوز ببطء', estPiege: true, feedbackPiegeAr: 'إنزيم GO نوعي للغلوكوز ولا يحفّز أكسدة الفركتوز إطلاقًا.' },
        { id: 'u3-sub-t2', texteAr: 'تغيّر بنية GO لتناسب الفركتوز', estPiege: true, feedbackPiegeAr: 'التكامل المحفَّز لا يحدث إلا مع الركيزة النوعية التي يتعرّف عليها موقع التثبيت.' },
        { id: 'u3-sub-t3', texteAr: 'تخريب إنزيم GO بوجود الفركتوز', estPiege: true, feedbackPiegeAr: 'الفركتوز لا يخرّب الإنزيم؛ بل يعجز ببساطة عن الارتباط بموقعه الفعّال.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه تخصّص إنزيم غلوكوز أكسيداز تجاه الغلوكوز دون الفركتوز.',
      introDebut: 'رغم تشابه الصيغة الكيميائية الإجمالية للغلوكوز والفركتوز، يستهلك إنزيم غلوكوز أكسيداز الأكسجين بوجود الغلوكوز دون الفركتوز.',
      problemes: [
        'كيف يفسّر تشبّع المواقع الفعّالة ثبات السرعة الابتدائية عند التراكيز العالية؟',
        'لماذا يحفّز إنزيم غلوكوز أكسيداز أكسدة الغلوكوز ولا يؤثّر على سكر الفركتوز؟',
        'كيف تغيّر قيم pH المتطرّفة الشحنة الكهربائية لجذور الأحماض الأمينية للإنزيم؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ ظاهرة التشبّع بتركيز الركيزة ولا يعالج التخصّص بين الغلوكوز والفركتوز.',
        'مشكل علمي دقيق يطرح المفارقة بين الغلوكوز والفركتوز مع نفس الإنزيم GO.',
        'السؤال يخصّ تأثير الـ pH على الإنزيم خارج موضوع التخصّص تجاه الركيزة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'مع الغلوكوز (ركيزة نوعية)',
          templateAr: 'بوجود الغلوكوز يحدث {{t1}} بين الركيزة والموقع الفعّال لإنزيم GO فتنشأ {{t2}} تسمح بتشكّل المعقّد ES وأكسدة الغلوكوز مع استهلاك O₂.',
        },
        {
          etiquetteBrancheAr: 'مع الفركتوز (سكر مغاير)',
          templateAr: 'في المقابل يمنع اختلاف البنية الفراغية للفركتوز ارتباطه بالموقع الفعّال، فلا يتشكّل {{t3}} ويبقى تركيز O₂ ثابتًا دون أيّ نشاط تحفيزي.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التكامل البنيوي الدقيق يفسّر {{t4}} لكلّ إنزيم تجاه مادّة تفاعل محدّدة.',
      expectedBlanks: {
        t1: 'u3-sub-w1',
        t2: 'u3-sub-w2',
        t3: 'u3-sub-w3',
        t4: 'u3-sub-w4',
      },
      banqueMots: [
        { id: 'u3-sub-w1', texteAr: 'تكامل فراغي', estPiege: false },
        { id: 'u3-sub-w2', texteAr: 'روابط انتقالية', estPiege: false },
        { id: 'u3-sub-w3', texteAr: 'المعقّد ES', estPiege: false },
        { id: 'u3-sub-w4', texteAr: 'التخصّص تجاه الركيزة', estPiege: false },
        { id: 'u3-sub-wt1', texteAr: 'روابط ببتيدية', estPiege: true, feedbackPiegeAr: 'تثبيت الركيزة داخل الموقع الفعّال يتمّ بروابط ضعيفة انتقالية لا ببتيدية.' },
        { id: 'u3-sub-wt2', texteAr: 'تثبيط تنافسي', estPiege: true, feedbackPiegeAr: 'الفركتوز لا يتكامل مع الموقع الفعّال هنا بل يثبت التخصّص النوعي للإنزيم.' },
        { id: 'u3-sub-wt3', texteAr: 'التخريب الحراري', estPiege: true, feedbackPiegeAr: 'غياب التفاعل مع الفركتوز ناتج عن غياب التكامل الفراغي وليس التخريب الحراري.' },
      ],
    },
    regleOr: 'نفس الإنزيم + ركيزتان مختلفتان ← نشاط مع إحداهما فقط = التخصّص النوعي تجاه مادّة التفاعل.',
  },

  // 3) syn-u3-specificite-reaction (parallel · 9 boîtes)
  {
    id: 'syn-u3-specificite-reaction',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'التخصّص تجاه نوع التفاعل (GO مقابل الهكسوكيناز)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن التخصّص النوعي للإنزيم تجاه نوع التفاعل على نفس الركيزة.',
      noeudCommun: 'نفس الركيزة: الغلوكوز (S)',
      branches: [
        {
          id: 'u3-rea-go',
          titreAr: 'بوجود غلوكوز أكسيداز (GO)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيت الغلوكوز بموقع GO الفعّال' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-rea-s1' },
            { kind: 'fixed', texteAr: 'تفاعل أكسدة بوجود O₂' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-rea-s2' },
          ],
        },
        {
          id: 'u3-rea-hk',
          titreAr: 'بوجود الهكسوكيناز (HK)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيت الغلوكوز بموقع HK الفعّال' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-rea-s3' },
            { kind: 'fixed', texteAr: 'نقل فوسفات من جزيئة ATP' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-rea-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-rea-s1', texteAr: 'أحماض تحفيز خاصة بالأكسدة', estPiege: false },
        { id: 'u3-rea-s2', texteAr: 'إنتاج حمض الغلوكونيك وH₂O₂', estPiege: false },
        { id: 'u3-rea-s3', texteAr: 'أحماض تحفيز خاصة بالفسفرة', estPiege: false },
        { id: 'u3-rea-s4', texteAr: 'إنتاج غلوكوز-6-فوسفات وADP', estPiege: false },
        { id: 'u3-rea-t1', texteAr: 'إنتاج نفس الناتج بالإنزيمين', estPiege: true, feedbackPiegeAr: 'اختلاف نوع التفاعل المحفَّز يعطي ناتجين مختلفين تمامًا رغم تطابق الركيزة.' },
        { id: 'u3-rea-t2', texteAr: 'تشابه موقع التحفيز بالإنزيمين', estPiege: true, feedbackPiegeAr: 'نوع التفاعل يتحدّد بطبيعة الأحماض الأمينية المختلفة في موقع التحفيز لكلّ إنزيم.' },
        { id: 'u3-rea-t3', texteAr: 'استهلاك ATP في تفاعل GO', estPiege: true, feedbackPiegeAr: 'استهلاك ATP يخصّ الفسفرة بالهكسوكيناز، بينما GO يحفّز الأكسدة بوجود O₂.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا توضّح فيه كيف يوجّه كلّ إنزيم نفس الركيزة (الغلوكوز) نحو تفاعل نوعي مختلف.',
      introDebut: 'يمكن لمادّة تفاعل واحدة كالغلوكوز أن تخضع لتفاعلات كيميائية مختلفة تمامًا حسب نوع الإنزيم الموجود معها في الوسط.',
      problemes: [
        'كيف يغيّر ارتفاع درجة الحرارة البنية الفراغية للموقع الفعّال للإنزيمات؟',
        'ما أثر مثبّط تنافسي على سرعة تشكّل المعقّد ES عند تراكيز منخفضة للركيزة؟',
        'كيف يؤثّر إنزيمان مختلفان على نفس الركيزة (الغلوكوز) فيُنتجان ناتجين مختلفين؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التخريب الحراري ولا يعالج اختلاف نوع التفاعل على نفس الركيزة.',
        'السؤال يخصّ التثبيط التنافسي خارج موضوع التخصّص تجاه نوع التفاعل.',
        'مشكل علمي دقيق يقارن عمل إنزيمين على نفس الركيزة ويفسّر اختلاف النواتج.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'بوجود غلوكوز أكسيداز (GO)',
          templateAr: 'مع إنزيم {{t1}} يرتبط الغلوكوز بالموقع الفعّال، فتقوم أحماض {{t2}} بتحفيز تفاعل أكسدة بوجود O₂ لإنتاج حمض الغلوكونيك والماء الأكسجيني.',
        },
        {
          etiquetteBrancheAr: 'بوجود الهكسوكيناز (HK)',
          templateAr: 'أمّا مع إنزيم {{t3}} فتوجّه أحماض التحفيز المختلفة تفاعل فسفرة باستهلاك ATP لإنتاج غلوكوز-6-فوسفات، رغم تطابق مادّة التفاعل الأصلية.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يثبت اختلاف النواتج امتلاك الإنزيم {{t4}} بفضل طبيعة أحماض موقع التحفيز.',
      expectedBlanks: {
        t1: 'u3-rea-w1',
        t2: 'u3-rea-w2',
        t3: 'u3-rea-w3',
        t4: 'u3-rea-w4',
      },
      banqueMots: [
        { id: 'u3-rea-w1', texteAr: 'غلوكوز أكسيداز (GO)', estPiege: false },
        { id: 'u3-rea-w2', texteAr: 'موقع التحفيز', estPiege: false },
        { id: 'u3-rea-w3', texteAr: 'الهكسوكيناز (HK)', estPiege: false },
        { id: 'u3-rea-w4', texteAr: 'تخصّصًا تجاه نوع التفاعل', estPiege: false },
        { id: 'u3-rea-wt1', texteAr: 'تخريبًا غير عكسي', estPiege: true, feedbackPiegeAr: 'اختلاف الناتجين على نفس الركيزة دليل على التخصّص تجاه نوع التفاعل.' },
        { id: 'u3-rea-wt2', texteAr: 'تشبّع المواقع الفعّالة', estPiege: true, feedbackPiegeAr: 'الجزء الذي يحدّد نوع التفاعل (أكسدة أو فسفرة) هو موقع التحفيز.' },
        { id: 'u3-rea-wt3', texteAr: 'تثبيطًا تنافسيًا', estPiege: true, feedbackPiegeAr: 'لا يوجد مثبّط هنا؛ بل إنزيمان نشطان يحفّز كلّ منهما تفاعلًا مختلفًا.' },
      ],
    },
    regleOr: 'نفس الركيزة + إنزيمان مختلفان ← ناتجان مختلفان = التخصّص النوعي تجاه نوع التفاعل.',
  },

  // 4) syn-u3-site-fixation-catalyse (compartments · 8 boîtes)
  {
    id: 'syn-u3-site-fixation-catalyse',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'موقع التثبيت وموقع التحفيز داخل الموقع الفعّال',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن تكامل موقع التثبيت وموقع التحفيز أثناء التفاعل الإنزيمي.',
      lienEntreCompartiments: 'تموضع الركيزة أمام التحفيز',
      branches: [
        {
          id: 'u3-sfc-fix',
          titreAr: 'موقع التثبيت (التعرّف)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'أحماض أمينية متقاربة فراغيًا' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-sfc-s1', flecheAvant: 'تكامل بنيوي' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-sfc-s2' },
            { kind: 'fixed', texteAr: 'تشكّل المعقّد إنزيم-ركيزة ES' },
          ],
        },
        {
          id: 'u3-sfc-cat',
          titreAr: 'موقع التحفيز (التفاعل)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'أحماض أمينية محفّزة نوعية' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-sfc-s3', flecheAvant: 'كسر/بناء روابط' },
            { kind: 'fixed', texteAr: 'تحرير الناتج P من التجويف' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-sfc-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-sfc-s1', texteAr: 'تعرّف نوعي على مادّة التفاعل', estPiege: false },
        { id: 'u3-sfc-s2', texteAr: 'نشوء روابط ضعيفة انتقالية', estPiege: false },
        { id: 'u3-sfc-s3', texteAr: 'تحويل الركيزة إلى ناتج P', estPiege: false },
        { id: 'u3-sfc-s4', texteAr: 'استرجاع الإنزيم حرًّا وسليمًا', estPiege: false },
        { id: 'u3-sfc-t1', texteAr: 'روابط تكافؤية دائمة مع الركيزة', estPiege: true, feedbackPiegeAr: 'ارتباط الركيزة بموقع التثبيت يتمّ بروابط ضعيفة انتقالية لسهولة تحرير الناتج.' },
        { id: 'u3-sfc-t2', texteAr: 'استهلاك الموقع الفعّال بالناتج', estPiege: true, feedbackPiegeAr: 'الإنزيم وسيط حيوي لا يُستهلك؛ بل يُسترجع حرًّا وسليمًا في نهاية التفاعل.' },
        { id: 'u3-sfc-t3', texteAr: 'تلاصق خطّي لأحماض الموقع الفعّال', estPiege: true, feedbackPiegeAr: 'أحماض الموقع الفعّال تكون متباعدة في السلسلة الأولية وتتقارب بالانطواء الفراغي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يتكامل موقع التثبيت وموقع التحفيز داخل الموقع الفعّال.',
      introDebut: 'يتمثّل الموقع الفعّال في تجويف دقيق على سطح الإنزيم يضمّ عددًا محدودًا من الأحماض الأمينية الموزّعة وظيفيًا إلى موقعين متكاملين.',
      problemes: [
        'كيف يتكامل موقع التثبيت وموقع التحفيز داخل الموقع الفعّال لإنجاز التفاعل الإنزيمي؟',
        'كيف يفسّر انخفاض درجة الحرارة التوقّف العكسي للنشاط الإنزيمي دون تخريب؟',
        'لماذا تنخفض السرعة القصوى Vmax بوجود مثبّط غير تنافسي رغم رفع تركيز الركيزة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي البنية الثنائية للموقع الفعّال (التثبيت والتحفيز) وتكاملهما.',
        'السؤال يخصّ تأثير الحرارة المنخفضة ولا يشرح بُنية الموقع الفعّال.',
        'السؤال يخصّ المثبّط غير التنافسي خارج موضوع موقعي التثبيت والتحفيز.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'موقع التثبيت (التعرّف)',
          templateAr: 'يضمّ الموقع الفعّال {{t1}} الذي يتعرّف على الركيزة نوعيًا ويثبّتها عبر {{t2}} تسمح بتشكّل المعقّد ES وتوجيه الرابطة المستهدفة بدقّة.',
        },
        {
          etiquetteBrancheAr: 'موقع التحفيز (التفاعل)',
          templateAr: 'يتدخّل بعد ذلك {{t3}} لتسريع تحويل الركيزة إلى ناتج P يتحرّر من التجويف، بينما يعود {{t4}} حرًّا دون أن يُستهلك لتحفيز جزيئة جديدة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ البنية الثنائية للموقع الفعّال تضمن التخصّص المزدوج واستمرارية النشاط الإنزيمي.',
      expectedBlanks: {
        t1: 'u3-sfc-w1',
        t2: 'u3-sfc-w2',
        t3: 'u3-sfc-w3',
        t4: 'u3-sfc-w4',
      },
      banqueMots: [
        { id: 'u3-sfc-w1', texteAr: 'موقع التثبيت', estPiege: false },
        { id: 'u3-sfc-w2', texteAr: 'روابط انتقالية', estPiege: false },
        { id: 'u3-sfc-w3', texteAr: 'موقع التحفيز', estPiege: false },
        { id: 'u3-sfc-w4', texteAr: 'الإنزيم سليمًا', estPiege: false },
        { id: 'u3-sfc-wt1', texteAr: 'روابط ببتيدية', estPiege: true, feedbackPiegeAr: 'تثبيت الركيزة يتمّ بروابط ضعيفة انتقالية وليس بروابط ببتيدية.' },
        { id: 'u3-sfc-wt2', texteAr: 'موقع غير تنافسي', estPiege: true, feedbackPiegeAr: 'الموقعان المكوّنان للموقع الفعّال هما موقع التثبيت وموقع التحفيز.' },
        { id: 'u3-sfc-wt3', texteAr: 'تخريبًا حراريًا', estPiege: true, feedbackPiegeAr: 'بعد تحرير الناتج يُسترجع الإنزيم حرًّا وسليمًا دون أيّ تخريب.' },
      ],
    },
    regleOr: 'الموقع الفعّال = موقع التثبيت (تعرّف + روابط انتقالية) + موقع التحفيز (تفاعل) ← إنزيم حرّ وسليم.',
  },

  // 5) syn-u3-ajustement-induit (compartments · 8 boîtes)
  {
    id: 'syn-u3-ajustement-induit',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'التكامل المحفَّز في إنزيم كاربوكسي ببتيداز',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح آلية التكامل المحفَّز في إنزيم كاربوكسي ببتيداز.',
      lienEntreCompartiments: 'اقتراب الركيزة يحفّز التغيّر',
      branches: [
        {
          id: 'u3-aju-free',
          titreAr: 'الإنزيم الحرّ (قبل الارتباط)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'كاربوكسي ببتيداز بدون ركيزة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-aju-s1' },
            { kind: 'fixed', texteAr: 'تباعد نسبي لحمض Tyr248 المحفّز' },
            { kind: 'fixed', texteAr: 'عدم جاهزية المجموعات للتحفيز' },
          ],
        },
        {
          id: 'u3-aju-es',
          titreAr: 'المعقّد ES (التكامل المحفَّز)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-aju-s2', flecheAvant: 'ارتباط الركيزة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-aju-s3' },
            { kind: 'fixed', texteAr: 'تكامل مثالي وتفكيك الرابطة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-aju-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-aju-s1', texteAr: 'موقع فعّال غير مكتمل التكامل', estPiege: false },
        { id: 'u3-aju-s2', texteAr: 'تغيّر فراغي طفيف للموقع الفعّال', estPiege: false },
        { id: 'u3-aju-s3', texteAr: 'اقتراب Tyr248 نحو رابطة الركيزة', estPiege: false },
        { id: 'u3-aju-s4', texteAr: 'تحرير الناتج وعودة شكل الإنزيم', estPiege: false },
        { id: 'u3-aju-t1', texteAr: 'تطابق جامد كالقفل والمفتاح', estPiege: true, feedbackPiegeAr: 'أثبتت دراسة كاربوكسي ببتيداز أنّ الموقع الفعّال مرن ويخضع لتكامل محفَّز لا جامد.' },
        { id: 'u3-aju-t2', texteAr: 'تخريب دائم لكاربوكسي ببتيداز', estPiege: true, feedbackPiegeAr: 'التغيّر الفراغي طفيف وعكسي يعود بعده الإنزيم إلى شكله الأصلي.' },
        { id: 'u3-aju-t3', texteAr: 'ثبات موضع Tyr248 دون أيّ حركة', estPiege: true, feedbackPiegeAr: 'ينتقل الحمض الأميني Tyr248 مقتربًا من الركيزة عند تشكّل المعقّد ES.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه مبدأ التكامل المحفَّز ودوره في فعالية إنزيم كاربوكسي ببتيداز.',
      introDebut: 'كشفت النماذج الجزيئية لإنزيم كاربوكسي ببتيداز أنّ شكل موقعه الفعّال قبل ارتباط الركيزة يختلف قليلًا عن شكله داخل المعقّد ES.',
      problemes: [
        'كيف يحدّد تغيّر pH الوسط الشحنة الإجمالية لجذور الأحماض الأمينية في الإنزيم؟',
        'كيف يسمح التكامل المحفَّز لإنزيم كاربوكسي ببتيداز بتحقيق الفعالية التحفيزية المثلى؟',
        'ما الفرق بين تأثير المثبّط التنافسي والمثبّط غير التنافسي على قيمة Vmax؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ تأثير الـ pH على الإنزيم لا آلية التكامل المحفَّز.',
        'مشكل علمي دقيق يربط مرونة الموقع الفعّال (التكامل المحفَّز) بكفاءة التحفيز.',
        'السؤال يقارن المثبّطين خارج موضوع كاربوكسي ببتيداز.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الإنزيم الحرّ (قبل الارتباط)',
          templateAr: 'في غياب الركيزة يكون الموقع الفعّال لإنزيم {{t1}} مفتوحًا نسبيًا وتكون المجموعات الكيميائية الضرورية للتحفيز (مثل {{t2}}) متباعدة عن موضع التفاعل.',
        },
        {
          etiquetteBrancheAr: 'المعقّد ES (التكامل المحفَّز)',
          templateAr: 'عند ارتباط الركيزة تُحرّض {{t3}} للموقع الفعّال يقرّب المجموعات المحفّزة نحو الرابطة المستهدفة؛ ويُعرف ذلك بـ {{t4}} الذي ينتهي بتحرير الناتج وعودة الإنزيم لشكله.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ مرونة الموقع الفعّال شرط أساسي لتقريب المجموعات التحفيزية وإتمام التفاعل بكفاءة.',
      expectedBlanks: {
        t1: 'u3-aju-w1',
        t2: 'u3-aju-w2',
        t3: 'u3-aju-w3',
        t4: 'u3-aju-w4',
      },
      banqueMots: [
        { id: 'u3-aju-w1', texteAr: 'كاربوكسي ببتيداز', estPiege: false },
        { id: 'u3-aju-w2', texteAr: 'الحمض Tyr248', estPiege: false },
        { id: 'u3-aju-w3', texteAr: 'تغيّرًا بنيويًا طفيفًا', estPiege: false },
        { id: 'u3-aju-w4', texteAr: 'التكامل المحفَّز', estPiege: false },
        { id: 'u3-aju-wt1', texteAr: 'التخريب الحراري', estPiege: true, feedbackPiegeAr: 'الركيزة تُحدث تغيّرًا بنيويًا طفيفًا وعكسيًا لتحسين التفاعل لا تخريبًا حراريًا.' },
        { id: 'u3-aju-wt2', texteAr: 'التكامل الجامد', estPiege: true, feedbackPiegeAr: 'انغلاق الموقع الفعّال حول الركيزة وتقارب Tyr248 يُثبت التكامل المحفَّز لا الجامد.' },
        { id: 'u3-aju-wt3', texteAr: 'التثبيط العكسي', estPiege: true, feedbackPiegeAr: 'هذه الآلية ترفع فعالية التفاعل عند ارتباط الركيزة وليست تثبيطًا.' },
      ],
    },
    regleOr: 'التكامل المحفَّز = تغيّر بنيوي طفيف وعكسي يقرّب أحماض التحفيز (Tyr248) نحو الرابطة المستهدفة.',
  },

  // 6) syn-u3-temperature-froid-chaleur (parallel · 9 boîtes)
  {
    id: 'syn-u3-temperature-froid-chaleur',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'تأثير الحرارة: برودة عكسية مقابل حرارة مخرِّبة',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن تأثير الحرارة المنخفضة والحرارة المرتفعة على النشاط الإنزيمي.',
      noeudCommun: 'إنزيم نوعي (درجة حرارة مثلى 37°C)',
      branches: [
        {
          id: 'u3-tmp-cold',
          titreAr: 'حرارة منخفضة جدًا (0–4°C)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'نقص حركية الجزيئات والتصادمات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-tmp-s1' },
            { kind: 'fixed', texteAr: 'سلامة الروابط وبنية الموقع الفعّال' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-tmp-s2' },
          ],
        },
        {
          id: 'u3-tmp-hot',
          titreAr: 'حرارة مرتفعة جدًا (أكثر من 60°C)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'اهتزاز حراري شديد للسلسلة', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-tmp-s3', blocage: true },
            { kind: 'fixed', texteAr: 'تخريب شكل الموقع الفعّال', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-tmp-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-tmp-s1', texteAr: 'بطء أو توقّف تشكّل المعقّد ES', estPiege: false },
        { id: 'u3-tmp-s2', texteAr: 'توقّف عكسي يعود عند 37°C', estPiege: false },
        { id: 'u3-tmp-s3', texteAr: 'كسر الروابط الضعيفة المثبّتة', estPiege: false },
        { id: 'u3-tmp-s4', texteAr: 'فقدان غير عكسي للنشاط الإنزيمي', estPiege: false },
        { id: 'u3-tmp-t1', texteAr: 'تخريب نهائي للإنزيم بالبرودة', estPiege: true, feedbackPiegeAr: 'الحرارة المنخفضة لا تخرّب البنية الفراغية؛ التوقّف بالبرودة عكسي.' },
        { id: 'u3-tmp-t2', texteAr: 'استعادة النشاط بعد 70°C بالتبريد', estPiege: true, feedbackPiegeAr: 'التخريب الحراري عند 70°C غير عكسي ولا يعود النشاط بالتبريد.' },
        { id: 'u3-tmp-t3', texteAr: 'انكسار الروابط الببتيدية بـ 60°C', estPiege: true, feedbackPiegeAr: 'الحرارة المرتفعة تكسر الروابط الضعيفة المثبّتة للفراغية لا الروابط الببتيدية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تقارن فيه بين تأثير الحرارة المنخفضة والحرارة المرتفعة على بنية ونشاط الإنزيم.',
      introDebut: 'ينعدم النشاط الإنزيمي عند الدرجات القريبة من 0°C وكذلك فوق 60°C، لكنّ عودة النشاط بعد إرجاع الوسط إلى 37°C تختلف جذريًا بين الحالتين.',
      problemes: [
        'كيف يفسّر تشبّع جميع جزيئات الإنزيم بلوغ السرعة القصوى Vmax في التفاعل؟',
        'كيف تميّز البنية الفراغية للموقع الفعّال بين الغلوكوز والفركتوز أثناء التثبيت؟',
        'لماذا يكون توقّف النشاط الإنزيمي بالبرودة عكسيًا بينما يكون بالحرارة المرتفعة غير عكسي؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التشبّع بتركيز الركيزة ولا يعالج الفرق بين البرودة والحرارة المرتفعة.',
        'السؤال يخصّ التخصّص النوعي تجاه الركيزة وليس تأثير درجة الحرارة.',
        'مشكل علمي دقيق يقارن عكسية أثر البرودة بعدم عكسية التخريب الحراري.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحرارة المنخفضة (0–4°C)',
          templateAr: 'عند درجات الحرارة المنخفضة تتباطأ {{t1}} فتقلّ فرص تشكّل المعقّد ES، لكنّ الروابط المثبّتة للبنية تبقى سليمة فيكون التوقّف {{t2}} عند العودة إلى 37°C.',
        },
        {
          etiquetteBrancheAr: 'الحرارة المرتفعة (أكثر من 60°C)',
          templateAr: 'أمّا عند الحرارة المرتفعة فتُكسَر {{t3}} المثبّتة للبنية الفراغية فيتخرّب الموقع الفعّال، ممّا يسبّب فقدانًا {{t4}} للنشاط الإنزيمي حتى بعد التبريد.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ درجة الحرارة المثلى توازن بين حركية الجزيئات وسلامة البنية الفراغية للإنزيم.',
      expectedBlanks: {
        t1: 'u3-tmp-w1',
        t2: 'u3-tmp-w2',
        t3: 'u3-tmp-w3',
        t4: 'u3-tmp-w4',
      },
      banqueMots: [
        { id: 'u3-tmp-w1', texteAr: 'حركية الجزيئات', estPiege: false },
        { id: 'u3-tmp-w2', texteAr: 'عكسيًا', estPiege: false },
        { id: 'u3-tmp-w3', texteAr: 'الروابط الضعيفة', estPiege: false },
        { id: 'u3-tmp-w4', texteAr: 'غير عكسي', estPiege: false },
        { id: 'u3-tmp-wt1', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'التخريب الحراري يكسر الروابط الضعيفة المثبّتة للفراغية دون كسر الروابط الببتيدية.' },
        { id: 'u3-tmp-wt2', texteAr: 'تخريبًا عكسيًا', estPiege: true, feedbackPiegeAr: 'في البرودة لا يحدث تخريب للبنية بل مجرّد تباطؤ وتوقّف عكسي.' },
        { id: 'u3-tmp-wt3', texteAr: 'المثبّط التنافسي', estPiege: true, feedbackPiegeAr: 'انخفاض النشاط في البرودة يعود لتباطؤ حركية الجزيئات لا لمثبّط كيميائي.' },
      ],
    },
    regleOr: 'برودة ← تباطؤ حركية (عكسي دون تخريب)؛ حرارة مرتفعة ← كسر روابط ضعيفة وتخريب الموقع (غير عكسي).',
  },

  // 7) syn-u3-ph-extreme (parallel · 9 boîtes)
  {
    id: 'syn-u3-ph-extreme',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'تأثير درجة الـ pH على تأيّن الموقع الفعّال',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن حالة الموقع الفعّال عند الـ pH الأمثل وعند pH غير ملائم.',
      noeudCommun: 'جذور أحماض الموقع الفعّال',
      branches: [
        {
          id: 'u3-ph-opt',
          titreAr: 'عند درجة الـ pH الأمثل',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تأيّن ملائم لجذور الموقع الفعّال' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-ph-s1' },
            { kind: 'fixed', texteAr: 'تكامل مثالي وتشكّل المعقّد ES' },
            { kind: 'fixed', texteAr: 'نشاط إنزيمي أعظمي (Vmax)' },
          ],
        },
        {
          id: 'u3-ph-ext',
          titreAr: 'عند pH غير ملائم (حمضي/قاعدي)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'فائض أو نقص شديد في H⁺', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-ph-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-ph-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-ph-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-ph-s1', texteAr: 'استقرار الروابط الشاردية بالموقع', estPiege: false },
        { id: 'u3-ph-s2', texteAr: 'تغيّر الشحنة الكهربائية للجذور', estPiege: false },
        { id: 'u3-ph-s3', texteAr: 'تفكّك الروابط الشاردية بالموقع', estPiege: false },
        { id: 'u3-ph-s4', texteAr: 'فقدان التثبيت وانعدام النشاط', estPiege: false },
        { id: 'u3-ph-t1', texteAr: 'ثبات شحنة الجذور مهما تغيّر pH', estPiege: true, feedbackPiegeAr: 'شحنة الجذور الجانبية القابلة للتأيّن تتغيّر مباشرةً بتغيّر تركيز H⁺ في الوسط.' },
        { id: 'u3-ph-t2', texteAr: 'عمل كلّ الإنزيمات عند pH = 7', estPiege: true, feedbackPiegeAr: 'لكلّ إنزيم pH أمثل خاصّ به (مثل الببسين في المعدة عند pH ≈ 2 والتربسين عند 8).' },
        { id: 'u3-ph-t3', texteAr: 'كسر الروابط الببتيدية بتغيّر pH', estPiege: true, feedbackPiegeAr: 'تغيّر الـ pH يخلّ بالحالة الكهربائية والروابط الشاردية لا بالروابط الببتيدية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه آلية تأثير تغيّر درجة pH الوسط على سرعة التفاعل الإنزيمي.',
      introDebut: 'يبلغ كلّ إنزيم نشاطه الأعظمي عند درجة pH مثلى محدّدة، بينما يتراجع نشاطه وينعدم كلّما ابتعد الوسط نحو الحموضة أو القاعدية الشديدة.',
      problemes: [
        'كيف يؤثّر تغيّر درجة pH الوسط على الحالة الكهربائية للموقع الفعّال وسرعة التفاعل؟',
        'كيف يؤثّر استبدال حمض أميني في موقع التحفيز على قدرة الإنزيم على تحويل الركيزة؟',
        'ما دور التكامل المحفَّز في تقريب المجموعات الكيميائية الفعّالة لإنزيم كاربوكسي ببتيداز؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط تغيّر pH الوسط بالحالة الكهربائية للموقع الفعّال وسرعة التفاعل.',
        'السؤال يخصّ الطفرات الوراثية في موقع التحفيز وليس تأثير الـ pH.',
        'السؤال يخصّ التكامل المحفَّز في كاربوكسي ببتيداز خارج موضوع الـ pH.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'عند درجة الـ pH الأمثل',
          templateAr: 'عند {{t1}} تأخذ الجذور الجانبية لأحماض الموقع الفعّال شحنة كهربائية مثالية تسمح باستقرار {{t2}} وتشكّل الروابط الانتقالية مع الركيزة فيبلغ النشاط ذروته.',
        },
        {
          etiquetteBrancheAr: 'عند pH غير ملائم',
          templateAr: 'أمّا عند pH حمضي جدًا أو قاعدي جدًا فيتغيّر {{t3}} لتلك الجذور، فتتفكّك الروابط الشاردية ويفقد الموقع الفعّال شكله الملائم فتتعذّر عملية {{t4}} وينعدم النشاط.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ لكلّ إنزيم درجة pH مثلى تحافظ على الحالة الكهربائية الملائمة لموقعه الفعّال.',
      expectedBlanks: {
        t1: 'u3-ph-w1',
        t2: 'u3-ph-w2',
        t3: 'u3-ph-w3',
        t4: 'u3-ph-w4',
      },
      banqueMots: [
        { id: 'u3-ph-w1', texteAr: 'درجة الـ pH الأمثل', estPiege: false },
        { id: 'u3-ph-w2', texteAr: 'الروابط الشاردية', estPiege: false },
        { id: 'u3-ph-w3', texteAr: 'التأيّن الكهربائي', estPiege: false },
        { id: 'u3-ph-w4', texteAr: 'تثبيت الركيزة', estPiege: false },
        { id: 'u3-ph-wt1', texteAr: 'الروابط الببتيدية', estPiege: true, feedbackPiegeAr: 'تغيّر الـ pH يؤثّر على الروابط الشاردية وحالة تأيّن الجذور لا الروابط الببتيدية.' },
        { id: 'u3-ph-wt2', texteAr: 'حركية الجزيئات', estPiege: true, feedbackPiegeAr: 'حركية الجزيئات عامل حراري، بينما الـ pH يغيّر التأيّن الكهربائي للجذور.' },
        { id: 'u3-ph-wt3', texteAr: 'التشبّع بالركيزة', estPiege: true, feedbackPiegeAr: 'تغيّر شحنة الموقع الفعّال يمنع تثبيت الركيزة ولا يسبّب تشبّعها.' },
      ],
    },
    regleOr: 'في تفسير الـ pH استعمل دائمًا: تغيّر الحالة الكهربائية (تأيّن الجذور) ← تفكّك روابط شاردية ← تعذّر التثبيت.',
  },

  // 8) syn-u3-saturation-vmax (compartments · 8 boîtes)
  {
    id: 'syn-u3-saturation-vmax',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'تأثير تركيز الركيزة [S] وتشبّع المواقع الفعّالة',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يفسّر تطوّر السرعة الابتدائية Vi وثباتها عند Vmax برفع تركيز الركيزة.',
      lienEntreCompartiments: 'رفع مستمرّ لتركيز الركيزة [S]',
      branches: [
        {
          id: 'u3-sat-low',
          titreAr: 'تراكيز ركيزة منخفضة',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'وفرة مواقع فعّالة حرّة للإنزيم' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-sat-s1' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-sat-s2' },
            { kind: 'fixed', texteAr: 'الإنزيم غير مشبع بالركيزة بعد' },
          ],
        },
        {
          id: 'u3-sat-high',
          titreAr: 'تراكيز ركيزة مرتفعة جدًا',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-sat-s3', flecheAvant: 'انعدام مواقع حرّة' },
            { kind: 'fixed', texteAr: 'أقصى عدد ممكن من معقّدات ES' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-sat-s4' },
            { kind: 'fixed', texteAr: 'التركيز [E] يصبح العامل المحدّد' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-sat-s1', texteAr: 'تصادم متزايد وتشكّل أسرع لـ ES', estPiege: false },
        { id: 'u3-sat-s2', texteAr: 'ارتفاع طردي للسرعة الابتدائية', estPiege: false },
        { id: 'u3-sat-s3', texteAr: 'تشبّع كلّ المواقع الفعّالة بـ S', estPiege: false },
        { id: 'u3-sat-s4', texteAr: 'ثبات السرعة عند القيمة Vmax', estPiege: false },
        { id: 'u3-sat-t1', texteAr: 'تخريب الإنزيم بزيادة تركيز [S]', estPiege: true, feedbackPiegeAr: 'ثبات السرعة عند Vmax دليل على تشبّع كلّ المواقع الفعّالة لا على تخريب الإنزيم.' },
        { id: 'u3-sat-t2', texteAr: 'ارتفاع Vi بلا حدود مع زيادة [S]', estPiege: true, feedbackPiegeAr: 'بما أنّ تركيز الإنزيم ثابت، تتوقّف السرعة عن الارتفاع عند تشبّع جميع مواقعه.' },
        { id: 'u3-sat-t3', texteAr: 'نفاد الركيزة سبب ثبات السرعة', estPiege: true, feedbackPiegeAr: 'الركيزة تكون في فائض كبير عند Vmax؛ العامل المحدّد هو عدد جزيئات الإنزيم.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه تغيّرات السرعة الابتدائية Vi بدلالة تركيز الركيزة عند تركيز ثابت للإنزيم.',
      introDebut: 'عند تثبيت تركيز الإنزيم ورفع تركيز الركيزة تدريجيًا، ترتفع السرعة الابتدائية في البداية ثمّ تثبت عند قيمة حدّية لا تتجاوزها.',
      problemes: [
        'كيف يميّز الموقع الفعّال بين تفاعل الأكسدة وتفاعل الفسفرة على نفس الركيزة؟',
        'كيف يتطوّر منحنى السرعة الابتدائية Vi برفع تركيز الركيزة ولماذا تثبت عند Vmax؟',
        'لماذا تفقد الإنزيمات نشاطها بشكل غير عكسي عند تعريضها لدرجة حرارة تفوق 60°C؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ التخصّص تجاه نوع التفاعل ولا يفسّر منحنى Vi بدلالة [S].',
        'مشكل علمي دقيق يربط تطوّر Vi بتركيز الركيزة ويفسّر سبب الثبات عند Vmax.',
        'السؤال يخصّ التخريب الحراري خارج موضوع تشبّع الإنزيم بالركيزة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'تراكيز ركيزة منخفضة',
          templateAr: 'عند التراكيز المنخفضة للركيزة تتوفّر مواقع فعّالة حرّة كثيرة، فيؤدّي رفع [S] إلى تزايد تشكّل {{t1}} وارتفاع {{t2}} بشكل طردي.',
        },
        {
          etiquetteBrancheAr: 'تراكيز ركيزة مرتفعة جدًا',
          templateAr: 'وعند التراكيز المرتفعة تبلغ جميع جزيئات الإنزيم حالة {{t3}} حيث تُشغَل كلّ المواقع الفعّالة، فتثبت السرعة عند قيمة أعظمية تُدعى {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ ثبات السرعة عند Vmax لا يدلّ على تخريب الإنزيم بل على تشبّع كلّ مواقعه الفعّالة.',
      expectedBlanks: {
        t1: 'u3-sat-w1',
        t2: 'u3-sat-w2',
        t3: 'u3-sat-w3',
        t4: 'u3-sat-w4',
      },
      banqueMots: [
        { id: 'u3-sat-w1', texteAr: 'المعقّد ES', estPiege: false },
        { id: 'u3-sat-w2', texteAr: 'السرعة الابتدائية Vi', estPiege: false },
        { id: 'u3-sat-w3', texteAr: 'التشبّع بالركيزة', estPiege: false },
        { id: 'u3-sat-w4', texteAr: 'السرعة القصوى Vmax', estPiege: false },
        { id: 'u3-sat-wt1', texteAr: 'التخريب الحراري', estPiege: true, feedbackPiegeAr: 'ثبات السرعة عند التراكيز العالية يعود لتشبّع المواقع الفعّالة لا للتخريب الحراري.' },
        { id: 'u3-sat-wt2', texteAr: 'التثبيط غير التنافسي', estPiege: true, feedbackPiegeAr: 'لا يوجد مثبّط هنا؛ بل تشبّع طبيعي لجميع جزيئات الإنزيم الموجودة في الوسط.' },
        { id: 'u3-sat-wt3', texteAr: 'تغيّر التأيّن الكهربائي', estPiege: true, feedbackPiegeAr: 'العامل المدروس هنا هو تركيز الركيزة وليس درجة الـ pH.' },
      ],
    },
    regleOr: 'مفتاح الـ 0.75 ن في الباك: ثبات السرعة عند Vmax سببه تشبّع جميع المواقع الفعّالة للإنزيم بالركيزة.',
  },

  // 9) syn-u3-mutation-site-actif (parallel · 9 boîtes)
  {
    id: 'syn-u3-mutation-site-actif',
    unitId: 'u3',
    uniteLabel: 'النشاط الإنزيمي',
    titreCourt: 'أثر الطفرة داخل الموقع الفعّال مقارنةً بخارجه',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن تأثير طفرة استبدال خارج الموقع الفعّال وداخله على النشاط الإنزيمي.',
      noeudCommun: 'طفرة استبدال في مورّثة الإنزيم',
      branches: [
        {
          id: 'u3-mut-out',
          titreAr: 'طفرة خارج الموقع الفعّال',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تغيّر حمض بعيد عن التجويف' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u3-mut-s1' },
            { kind: 'fixed', texteAr: 'تثبيت طبيعي للركيزة وتحفيزها' },
            { kind: 'fixed', texteAr: 'استمرار النشاط الإنزيمي 100%' },
          ],
        },
        {
          id: 'u3-mut-in',
          titreAr: 'طفرة داخل الموقع الفعّال',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'استبدال حمض تثبيت أو تحفيز', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u3-mut-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u3-mut-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u3-mut-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u3-mut-s1', texteAr: 'بقاء شكل الموقع الفعّال سليمًا', estPiege: false },
        { id: 'u3-mut-s2', texteAr: 'غياب التثبيت أو التحفيز للركيزة', estPiege: false },
        { id: 'u3-mut-s3', texteAr: 'عدم تشكّل ES أو غياب الناتج P', estPiege: false },
        { id: 'u3-mut-s4', texteAr: 'انعدام النشاط الإنزيمي (0%)', estPiege: false },
        { id: 'u3-mut-t1', texteAr: 'انعدام النشاط بكلّ طفرة بالإنزيم', estPiege: true, feedbackPiegeAr: 'الطفرة خارج الموقع الفعّال التي لا تغيّر انطواءه قد تبقي النشاط سليمًا.' },
        { id: 'u3-mut-t2', texteAr: 'تعويض تلقائي بأحماض خارج الموقع', estPiege: true, feedbackPiegeAr: 'الأحماض الأمينية لموقعي التثبيت والتحفيز دقيقة ولا تُعوَّض تلقائيًا.' },
        { id: 'u3-mut-t3', texteAr: 'توقّف استنساخ مورّثة الإنزيم', estPiege: true, feedbackPiegeAr: 'طفرة الاستبدال تُستنسخ وتُترجم إلى إنزيم طافر فاقد للفعالية عند مساسها بالموقع.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه اختلاف تأثير الطفرات النقطية على النشاط الإنزيمي حسب موضعها.',
      introDebut: 'تكشف تجارب الطفرات الموجَّهة أنّ استبدال بعض الأحماض الأمينية في الإنزيم يُلغي نشاطه كلّيًا، بينما يمرّ استبدال أحماض أخرى دون أثر يُذكر.',
      problemes: [
        'كيف يغيّر pH الوسط الحامضي حالة تأيّن الجذور المشحونة داخل الموقع الفعّال؟',
        'كيف يؤثّر المثبّط التنافسي على سرعة التفاعل عند رفع تركيز مادّة التفاعل؟',
        'لماذا تُلغي بعض الطفرات النقطية النشاط الإنزيمي بينما تحافظ طفرات أخرى عليه سليمًا؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ تأثير الـ pH على الجذور المشحونة وليس موضع الطفرة في الإنزيم.',
        'السؤال يخصّ المثبّط التنافسي خارج موضوع الطفرات الموجَّهة.',
        'مشكل علمي دقيق يطرح المفارقة بين الطفرات المُلغية للنشاط والطفرات المحافِظة عليه.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'طفرة خارج الموقع الفعّال',
          templateAr: 'إذا وقعت الطفرة على حمض أميني بعيد عن {{t1}} ولم تُغيّر الانطواء العام للبروتين، تبقى أحماض التثبيت والتحفيز في مواضعها ويستمرّ {{t2}} بشكل عادي.',
        },
        {
          etiquetteBrancheAr: 'طفرة داخل الموقع الفعّال',
          templateAr: 'أمّا إذا استُبدِل حمض من {{t3}} فينعدم تشكيل الروابط الانتقالية مع الركيزة، أو إذا استُبدِل حمض من {{t4}} فيتشكّل المعقّد ES دون تحوّله إلى ناتج فينعدم النشاط.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ النشاط الإنزيمي مرهون بسلامة الأحماض الأمينية الدقيقة المشكّلة للموقع الفعّال.',
      expectedBlanks: {
        t1: 'u3-mut-w1',
        t2: 'u3-mut-w2',
        t3: 'u3-mut-w3',
        t4: 'u3-mut-w4',
      },
      banqueMots: [
        { id: 'u3-mut-w1', texteAr: 'الموقع الفعّال', estPiege: false },
        { id: 'u3-mut-w2', texteAr: 'النشاط الإنزيمي', estPiege: false },
        { id: 'u3-mut-w3', texteAr: 'موقع التثبيت', estPiege: false },
        { id: 'u3-mut-w4', texteAr: 'موقع التحفيز', estPiege: false },
        { id: 'u3-mut-wt1', texteAr: 'البنية الأولية السليمة', estPiege: true, feedbackPiegeAr: 'في حالة الطفرة البعيدة تتغيّر البنية الأولية لكن يبقى الموقع الفعّال سليمًا.' },
        { id: 'u3-mut-wt2', texteAr: 'التثبيط العكسي', estPiege: true, feedbackPiegeAr: 'ما يتوقّف بمساس موقع التثبيت أو التحفيز هو النشاط الإنزيمي نفسه.' },
        { id: 'u3-mut-wt3', texteAr: 'درجة الحرارة المثلى', estPiege: true, feedbackPiegeAr: 'العامل المتأثّر بالطفرة الموضعية هو الموقع الفعّال (التثبيت والتحفيز).' },
      ],
    },
    regleOr: 'طفرة في موقع التثبيت ← لا ES؛ طفرة في موقع التحفيز ← ES يتشكّل لكن لا ناتج P.',
  },
];
