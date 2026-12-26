// src/data/methodologie/synthese/u7.ts
// تحدّيات الوحدة U7 «التنفّس الخلوي وإنتاج ATP» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (9/9).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U7_DEFIS: readonly DefiSynthese[] = [
  // ── U7 · التنفّس الخلوي وإنتاج ATP (compartments) ──────────────────────────
  {
    id: 'syn-u7-respiration',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'الهيولى ⇄ الميتوكوندري : أكسدة وفسفرة',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح مراحل التنفّس الخلوي بين الهيولى والميتوكوندري.',
      lienEntreCompartiments: 'دخول حمض البيروفيك وNADH,H⁺',
      branches: [
        {
          id: 'u7-hyalo',
          titreAr: 'الهيولى : التحلّل السكري',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'غلوكوز (C₆H₁₂O₆)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-sc1', flecheAvant: 'إنزيمات الهيولى' },
            { kind: 'fixed', texteAr: '2 حمض بيروفيك' },
            { kind: 'fixed', texteAr: 'إنتاج 2 ATP + 2 NADH,H⁺' },
          ],
        },
        {
          id: 'u7-mito',
          titreAr: 'الميتوكوندري : كريبس وفسفرة',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-sc2', flecheAvant: 'المادة الأساسية' },
            { kind: 'fixed', texteAr: 'NADH,H⁺ وFADH₂ + 2 ATP' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-sc3', flecheAvant: 'الغشاء الداخلي' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-sc4', flecheAvant: 'ATP سنتاز' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-sc1', texteAr: 'أكسدة جزئية للغلوكوز', estPiege: false },
        { id: 'u7-sc2', texteAr: 'حلقة كريبس وطرح CO₂', estPiege: false },
        { id: 'u7-sc3', texteAr: 'نقل e⁻ وإرجاع O₂ إلى H₂O', estPiege: false },
        { id: 'u7-sc4', texteAr: 'فسفرة تأكسدية لـ ADP', estPiege: false },
        {
          id: 'u7-st1',
          texteAr: 'إنتاج NADPH,H⁺ في الميتوكوندري',
          estPiege: true,
          feedbackPiegeAr: 'المرافقات المُرجَعة في التنفّس هي NADH,H⁺ وFADH₂ لا NADPH,H⁺.',
        },
        {
          id: 'u7-st2',
          texteAr: 'طرح O₂ أثناء حلقة كريبس',
          estPiege: true,
          feedbackPiegeAr: 'الميتوكوندري تستهلك O₂ كمستقبل نهائي للإلكترونات وتطرح CO₂.',
        },
        {
          id: 'u7-st3',
          texteAr: 'انحلال الغلوكوز داخل النواة',
          estPiege: true,
          feedbackPiegeAr: 'التحلّل السكري يتمّ في الهيولى لا في النواة.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه مراحل التنفّس الخلوي ومقرّ كلّ مرحلة داخل الخلية.',
      introDebut: 'تستخلص الخلايا الطاقة الكيميائية من الغلوكوز بهدمه كلّيًا بوجود O₂ عبر تفاعلات متتابعة في الهيولى والميتوكوندري.',
      problemes: [
        'كيف يُهدَم الغلوكوز كلّيًا بين الهيولى والميتوكوندري لإنتاج الطاقة على شكل ATP؟',
        'كيف تستمدّ الخلية طاقتها المحدودة خلال التخمّر الكحولي عند غياب O₂؟',
        'ما نواتج تفاعلات التحلّل السكري التي تحدث داخل الهيولى الخلوية؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يشمل المقرّين (الهيولى والميتوكوندري) وإنتاج ATP.',
        'سؤال عن التخمّر في غياب O₂ وليس عن مراحل التنفّس الهوائي.',
        'سؤال جزئي يتناول التحلّل السكري فقط ويهمل الميتوكوندري.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الهيولى : التحلّل السكري',
          templateAr: 'في الهيولى يخضع الغلوكوز لعملية {{t1}} يتحوّل خلالها إلى جزيئتي حمض بيروفيك مع إنتاج 2 ATP ومرافقين مُرجَعين من نوع {{t2}} دون استهلاك O₂.',
        },
        {
          etiquetteBrancheAr: 'الميتوكوندري',
          templateAr: 'في المادة الأساسية للميتوكوندري تتواصل الأكسدة عبر حلقة كريبس مع طرح CO₂ وتكوين NADH,H⁺ و{{t3}}، ثمّ في الغشاء الداخلي تُؤكسَد المرافقات وتُنتَج غالبية الطاقة عبر {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يُستقبَل الإلكترون النهائي على O₂ لتشكيل الماء وتوفير حصيلة طاقوية عالية للخلية.',
      expectedBlanks: {
        t1: 'u7-tc1',
        t2: 'u7-tc2',
        t3: 'u7-tc3',
        t4: 'u7-tc4',
      },
      banqueMots: [
        { id: 'u7-tc1', texteAr: 'التحلّل السكري', estPiege: false },
        { id: 'u7-tc2', texteAr: 'NADH,H⁺', estPiege: false },
        { id: 'u7-tc3', texteAr: 'FADH₂', estPiege: false },
        { id: 'u7-tc4', texteAr: 'الفسفرة التأكسدية', estPiege: false },
        {
          id: 'u7-tt1',
          texteAr: 'NADPH,H⁺',
          estPiege: true,
          feedbackPiegeAr: 'NADPH,H⁺ خاصّ بالتركيب الضوئي لا بالتنفّس الخلوي.',
        },
        {
          id: 'u7-tt2',
          texteAr: 'حلقة كالفن',
          estPiege: true,
          feedbackPiegeAr: 'حلقة كالفن تخصّ الصانعة الخضراء لا الميتوكوندري.',
        },
        {
          id: 'u7-tt3',
          texteAr: 'التخمّر الكحولي',
          estPiege: true,
          feedbackPiegeAr: 'التخمّر يحدث في غياب O₂ في الهيولى وليس في الغشاء الداخلي للميتوكوندري.',
        },
      ],
    },
    regleOr: 'المادة الأساسية للميتوكوندري (كريبس) والغشاء الداخلي (الفسفرة التأكسدية) بمرافقي NADH,H⁺ وFADH₂.',
  },

  // 1) syn-u7-glycolyse (compartments · 8 boîtes)
  {
    id: 'syn-u7-glycolyse',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'التحلّل السكري في الهيولى (مرحلة مشتركة)',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن مرحلتي التحلّل السكري للغلوكوز داخل الهيولى وحصيلته الطاقوية.',
      lienEntreCompartiments: 'تحوّل تريوز فوسفات إلى بيروفيك',
      branches: [
        {
          id: 'u7-gly-inv',
          titreAr: 'المرحلة 1 : تنشيط الغلوكوز (استثمار)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول الغلوكوز (C₆) للهيولى' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-gly-s1', flecheAvant: 'إنزيمات الهيولى' },
            { kind: 'fixed', texteAr: 'انشطار إلى جزيئتي تريوز فوسفات' },
            { kind: 'fixed', texteAr: 'تفاعلات لا هوائية دون استهلاك O₂' },
          ],
        },
        {
          id: 'u7-gly-pay',
          titreAr: 'المرحلة 2 : الأكسدة وإنتاج ATP',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-gly-s2', flecheAvant: 'نزع الهيدروجين' },
            { kind: 'fixed', texteAr: 'تشكّل 2 NADH,H⁺ في الهيولى' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-gly-s3' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-gly-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-gly-s1', texteAr: 'فسفرة الغلوكوز باستهلاك 2 ATP', estPiege: false },
        { id: 'u7-gly-s2', texteAr: 'أكسدة التريوز وإرجاع 2 NAD⁺', estPiege: false },
        { id: 'u7-gly-s3', texteAr: 'إنتاج 4 ATP (حصيلة صافية 2 ATP)', estPiege: false },
        { id: 'u7-gly-s4', texteAr: 'نهاية المسار: 2 حمض بيروفيك', estPiege: false },
        { id: 'u7-gly-t1', texteAr: 'حدوث التحلّل داخل الميتوكوندري', estPiege: true, feedbackPiegeAr: 'التحلّل السكري يقع في الهيولى الخلوية ولا يتدخّل فيه الميتوكوندري.' },
        { id: 'u7-gly-t2', texteAr: 'طرح غاز CO₂ أثناء التحلّل السكري', estPiege: true, feedbackPiegeAr: 'لا يُطرح CO₂ أثناء التحلّل السكري؛ بل يبدأ طرحه داخل المادة الأساسية للميتوكوندري.' },
        { id: 'u7-gly-t3', texteAr: 'استهلاك O₂ في الهيولى للتحلّل', estPiege: true, feedbackPiegeAr: 'التحلّل السكري مرحلة لا هوائية مشتركة لا تستهلك غاز الأكسجين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية التحلّل السكري في الهيولى وحصيلته المادّية والطاقوية.',
      introDebut: 'يبدأ هدم الغلوكوز في كلّ الخلايا الحيّة بسلسلة تفاعلات إنزيمية سريعة لا تتطلّب وجود الأكسجين وتسمّى التحلّل السكري.',
      problemes: [
        'كيف يتحوّل الغلوكوز في الهيولى إلى حمض بيروفيك مع إنتاج طاقة أولية دون O₂؟',
        'كيف يؤثّر سمّ السيانور على المعقّد الرابع فيوقف استهلاك O₂ داخل الميتوكوندري؟',
        'لماذا يرتفع استهلاك O₂ مع توقّف تركيب ATP عند إضافة مادّة DNP المفكّكة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي مقرّ التحلّل السكري ونواتجه المادّية والطاقوية دون O₂.',
        'السؤال يخصّ سمّ السيانور في الغشاء الداخلي وليس مرحلة التحلّل السكري.',
        'السؤال يخصّ مادّة DNP المفكّكة خارج موضوع التحلّل السكري في الهيولى.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : تنشيط الغلوكوز',
          templateAr: 'في {{t1}} يُفسفَر الغلوكوز باستهلاك جزيئتي ATP ثمّ ينشطر إلى جزيئتي سكر ثلاثي مفسفر (تريوز فوسفات) دون استهلاك O₂ أو طرح CO₂.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : الأكسدة وإنتاج ATP',
          templateAr: 'تتأكسد جزيئتا التريوز فوسفات بنزع الهيدروجين لإنتاج مرافقي {{t2}} وتتحوّلان إلى {{t3}} مع تركيب 4 ATP، لتكون الحصيلة النهائية {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التحلّل السكري أكسدة جزئية سريعة توفّر 2 حمض بيروفيك ومرافقات مُرجَعة للخطوات الموالية.',
      expectedBlanks: {
        t1: 'u7-gly-w1',
        t2: 'u7-gly-w2',
        t3: 'u7-gly-w3',
        t4: 'u7-gly-w4',
      },
      banqueMots: [
        { id: 'u7-gly-w1', texteAr: 'الهيولى', estPiege: false },
        { id: 'u7-gly-w2', texteAr: '2 NADH,H⁺', estPiege: false },
        { id: 'u7-gly-w3', texteAr: '2 حمض بيروفيك', estPiege: false },
        { id: 'u7-gly-w4', texteAr: '2 ATP صافية', estPiege: false },
        { id: 'u7-gly-wt1', texteAr: 'المادة الأساسية', estPiege: true, feedbackPiegeAr: 'مقرّ التحلّل السكري هو الهيولى، أمّا المادة الأساسية فهي مقرّ حلقة كريبس.' },
        { id: 'u7-gly-wt2', texteAr: '6 جزيئات CO₂', estPiege: true, feedbackPiegeAr: 'الناتج الكربوني للتحلّل السكري هو جزيئتا حمض بيروفيك (C₃) دون طرح CO₂.' },
        { id: 'u7-gly-wt3', texteAr: '38 ATP صافية', estPiege: true, feedbackPiegeAr: '38 ATP هي الحصيلة الكلّية للتنفّس؛ أمّا التحلّل السكري وحده فيعطي 2 ATP صافية.' },
      ],
    },
    regleOr: 'التحلّل السكري (في الهيولى، دون O₂ ودون CO₂): غلوكوز ← 2 بيروفيك + 2 NADH,H⁺ + 2 ATP صافية.',
  },

  // 2) syn-u7-krebs-matrice (compartments · 8 boîtes)
  {
    id: 'syn-u7-krebs-matrice',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'تشكّل أستيل CoA وحلقة كريبس في المادة الأساسية',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن أكسدة حمض البيروفيك وحلقة كريبس في المادة الأساسية للميتوكوندري.',
      lienEntreCompartiments: 'دخول أستيل مرافق الإنزيم أ',
      branches: [
        {
          id: 'u7-krb-acoa',
          titreAr: 'الخطوة 1 : التحوّل إلى أستيل CoA',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول حمض البيروفيك للمادة الأساسية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-krb-s1', flecheAvant: 'نزع كربوكسيل تأكسدي' },
            { kind: 'fixed', texteAr: 'إرجاع NAD⁺ إلى NADH,H⁺' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-krb-s2' },
          ],
        },
        {
          id: 'u7-krb-cyc',
          titreAr: 'الخطوة 2 : حلقة كريبس بالمادة الأساسية',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'اتّحاد أستيل CoA برباعي الكربون' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-krb-s3', flecheAvant: 'لكلّ دورة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-krb-s4' },
            { kind: 'fixed', texteAr: 'تركيب مباشر لـ 1 ATP وتجديد C₄' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-krb-s1', texteAr: 'نزع CO₂ ونزع H⁺ من البيروفيك', estPiege: false },
        { id: 'u7-krb-s2', texteAr: 'تشكّل أستيل مرافق الإنزيم أ', estPiege: false },
        { id: 'u7-krb-s3', texteAr: 'أكسدات متتالية وطرح 2 CO₂', estPiege: false },
        { id: 'u7-krb-s4', texteAr: 'إرجاع 3 NADH,H⁺ و1 FADH₂', estPiege: false },
        { id: 'u7-krb-t1', texteAr: 'حدوث حلقة كريبس بالغشاء الداخلي', estPiege: true, feedbackPiegeAr: 'تفاعلات أستيل CoA وحلقة كريبس تقع في المادة الأساسية للميتوكوندري لا الغشاء الداخلي.' },
        { id: 'u7-krb-t2', texteAr: 'استهلاك O₂ داخل حلقة كريبس', estPiege: true, feedbackPiegeAr: 'الأكسجين يُستهلك في الغشاء الداخلي كمستقبل نهائي للإلكترونات لا مباشرةً في كريبس.' },
        { id: 'u7-krb-t3', texteAr: 'إنتاج NADPH,H⁺ بالمادة الأساسية', estPiege: true, feedbackPiegeAr: 'المرافقات المُرجَعة في الميتوكوندري هي NADH,H⁺ وFADH₂، أمّا NADPH,H⁺ فللتركيب الضوئي.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه مصير حمض البيروفيك داخل المادة الأساسية للميتوكوندري وأهمّيته الطاقوية.',
      introDebut: 'في وجود الأكسجين ينتقل حمض البيروفيك الناتج عن التحلّل السكري إلى داخل الميتوكوندري ليخضع لهدم كربوني كامل.',
      problemes: [
        'كيف تتوقّف الفسفرة التأكسدية عند سدّ قناة ATP سنتاز بمادّة الأوليغوميسين؟',
        'كيف يُهدَم حمض البيروفيك كلّيًا في المادة الأساسية لإنتاج المرافقات المُرجَعة؟',
        'ما دور الغشاء الخارجي للميتوكوندري مقارنةً بطيّات الأعراف في الغشاء الداخلي؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ مثبّط الأوليغوميسين ولا يشرح تفاعلات المادة الأساسية.',
        'مشكل علمي دقيق يجمع تحوّل البيروفيك وحلقة كريبس وإنتاج المرافقات المُرجَعة.',
        'السؤال وصفي حول أغشية الميتوكوندري خارج مسار هدم البيروفيك.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الخطوة 1 : التحوّل إلى أستيل CoA',
          templateAr: 'يدخل حمض البيروفيك إلى {{t1}} للميتوكوندري فيخضع لنزع كربوكسيل تأكسدي يطرح CO₂ ويُرجِع NAD⁺، ليتكوّن {{t2}} الثنائي الكربون.',
        },
        {
          etiquetteBrancheAr: 'الخطوة 2 : حلقة كريبس',
          templateAr: 'يدمج أستيل CoA في {{t3}} مع مركّب رباعي الكربون فتتوالى الأكسدات بطرح 2 CO₂ وتركيب ATP واحد، مع إرجاع وفير لمرافقات {{t4}} الغنية بالطاقة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ المادة الأساسية للميتوكوندري تُتمّ الهدم الكربوني وتزوّد السلسلة التنفّسية بالمرافقات المُرجَعة.',
      expectedBlanks: {
        t1: 'u7-krb-w1',
        t2: 'u7-krb-w2',
        t3: 'u7-krb-w3',
        t4: 'u7-krb-w4',
      },
      banqueMots: [
        { id: 'u7-krb-w1', texteAr: 'المادة الأساسية', estPiege: false },
        { id: 'u7-krb-w2', texteAr: 'أستيل مرافق الإنزيم أ', estPiege: false },
        { id: 'u7-krb-w3', texteAr: 'حلقة كريبس', estPiege: false },
        { id: 'u7-krb-w4', texteAr: 'NADH,H⁺ وFADH₂', estPiege: false },
        { id: 'u7-krb-wt1', texteAr: 'الغشاء الداخلي', estPiege: true, feedbackPiegeAr: 'مقرّ تحوّل البيروفيك وحلقة كريبس هو المادة الأساسية للميتوكوندري.' },
        { id: 'u7-krb-wt2', texteAr: 'مرافق NADPH,H⁺', estPiege: true, feedbackPiegeAr: 'المرافقات المُرجَعة المنتَجة في حلقة كريبس هي NADH,H⁺ وFADH₂.' },
        { id: 'u7-krb-wt3', texteAr: 'غاز الأكسجين O₂', estPiege: true, feedbackPiegeAr: 'نواتج كريبس الغازية هي CO₂ المطروح، بينما تنتقل الطاقة عبر NADH,H⁺ وFADH₂.' },
      ],
    },
    regleOr: 'المادة الأساسية للميتوكوندري (وليس الحشوة!): بيروفيك ← أستيل CoA ← كريبس ← CO₂ + NADH,H⁺ وFADH₂.',
  },

  // 3) syn-u7-chaine-respiratoire (compartments · 8 boîtes)
  {
    id: 'syn-u7-chaine-respiratoire',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'السلسلة التنفّسية في الغشاء الداخلي وإرجاع O₂',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن مسار الإلكترونات في السلسلة التنفّسية وضخّ H⁺ وإرجاع O₂.',
      lienEntreCompartiments: 'نقل e⁻ عبر معقّدات الغشاء الداخلي',
      branches: [
        {
          id: 'u7-chr-ox',
          titreAr: 'أكسدة المرافقات وضخّ H⁺',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'وصول NADH,H⁺ وFADH₂ للغشاء الداخلي' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-chr-s1', flecheAvant: 'معقّدا I وII' },
            { kind: 'fixed', texteAr: 'انتقال e⁻ تلقائيًا نحو المعقّد IV' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-chr-s2', flecheAvant: 'طاقة الأكسدة' },
          ],
        },
        {
          id: 'u7-chr-o2',
          titreAr: 'إرجاع O₂ وتشكّل الماء',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'بلوغ e⁻ إلى المعقّد الرابع (IV)' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-chr-s3', flecheAvant: 'مستقبل نهائي' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-chr-s4' },
            { kind: 'fixed', texteAr: 'استمرار تجديد NAD⁺ وFAD لكريبس' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-chr-s1', texteAr: 'أكسدة المرافقات وتحرير e⁻ وH⁺', estPiege: false },
        { id: 'u7-chr-s2', texteAr: 'ضخّ H⁺ نحو الفراغ بين الغشائين', estPiege: false },
        { id: 'u7-chr-s3', texteAr: 'استقبال O₂ للإلكترونات وH⁺', estPiege: false },
        { id: 'u7-chr-s4', texteAr: 'إرجاع O₂ وتشكّل جزيئات الماء', estPiege: false },
        { id: 'u7-chr-t1', texteAr: 'ضخّ H⁺ نحو المادة الأساسية', estPiege: true, feedbackPiegeAr: 'معقّدات السلسلة التنفّسية تضخّ البروتونات H⁺ من المادة الأساسية نحو الفراغ بين الغشائين.' },
        { id: 'u7-chr-t2', texteAr: 'انطلاق غاز O₂ من الغشاء الداخلي', estPiege: true, feedbackPiegeAr: 'الميتوكوندري تستهلك O₂ لتشكيل الماء H₂O ولا تطرحه.' },
        { id: 'u7-chr-t3', texteAr: 'أكسدة الغلوكوز بالسلسلة التنفّسية', estPiege: true, feedbackPiegeAr: 'السلسلة التنفّسية تؤكسد المرافقات المُرجَعة (NADH,H⁺ وFADH₂) لا الغلوكوز مباشرةً.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه دور السلسلة التنفّسية في أكسدة المرافقات المُرجَعة وإرجاع O₂.',
      introDebut: 'يحمل الغشاء الداخلي للميتوكوندري أربعة معقّدات بروتينية متدرّجة في كمون الأكسدة-الإرجاع تستثمر طاقة المرافقات المُرجَعة.',
      problemes: [
        'كيف ينشطر الغلوكوز إلى جزيئتي حمض بيروفيك داخل الهيولى دون أكسجين؟',
        'كيف تفصل مادّة DNP بين استهلاك الأكسجين وعملية تركيب جزيئات ATP؟',
        'كيف يؤدّي تأكسد المرافقات المُرجَعة في الغشاء الداخلي إلى ضخّ H⁺ وإرجاع O₂؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ التحلّل السكري في الهيولى وليس السلسلة التنفّسية.',
        'السؤال يخصّ مادّة DNP المفكّكة خارج آلية السلسلة التنفّسية الطبيعية.',
        'مشكل علمي دقيق يربط أكسدة المرافقات بضخّ H⁺ وإرجاع O₂ في الغشاء الداخلي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'أكسدة المرافقات وضخّ H⁺',
          templateAr: 'على مستوى {{t1}} للميتوكوندري تتأكسد المرافقات NADH,H⁺ وFADH₂ وتنتقل إلكتروناتها تلقائيًا عبر معقّدات {{t2}}، فتُستغلّ الطاقة المحرّرة في ضخّ H⁺ نحو {{t3}}.',
        },
        {
          etiquetteBrancheAr: 'إرجاع O₂ وتشكّل الماء',
          templateAr: 'في نهاية السلسلة عند المعقّد الرابع يستقبل غاز O₂ الإلكترونات والبروتونات بصفته {{t4}} فيُرجَع إلى ماء H₂O، ممّا يضمن تجديد NAD⁺ وFAD واستمرار التنفّس.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ السلسلة التنفّسية تحوّل طاقة الأكسدة إلى تدرّج بروتوني وتُرجِع O₂ إلى ماء.',
      expectedBlanks: {
        t1: 'u7-chr-w1',
        t2: 'u7-chr-w2',
        t3: 'u7-chr-w3',
        t4: 'u7-chr-w4',
      },
      banqueMots: [
        { id: 'u7-chr-w1', texteAr: 'الغشاء الداخلي', estPiege: false },
        { id: 'u7-chr-w2', texteAr: 'السلسلة التنفّسية', estPiege: false },
        { id: 'u7-chr-w3', texteAr: 'الفراغ بين الغشائين', estPiege: false },
        { id: 'u7-chr-w4', texteAr: 'المستقبل النهائي', estPiege: false },
        { id: 'u7-chr-wt1', texteAr: 'المادة الأساسية', estPiege: true, feedbackPiegeAr: 'معقّدات السلسلة التنفّسية متوضّعة في الغشاء الداخلي وتضخّ H⁺ نحو الفراغ بين الغشائين.' },
        { id: 'u7-chr-wt2', texteAr: 'التحلّل السكري', estPiege: true, feedbackPiegeAr: 'سلسلة المعقّدات الناقلة للإلكترونات في الغشاء الداخلي تُسمّى السلسلة التنفّسية.' },
        { id: 'u7-chr-wt3', texteAr: 'المصدر الأولي', estPiege: true, feedbackPiegeAr: 'يقوم غاز O₂ بدور المستقبل النهائي للإلكترونات في السلسلة التنفّسية.' },
      ],
    },
    regleOr: 'السلسلة التنفّسية (الغشاء الداخلي): أكسدة NADH,H⁺/FADH₂ ← ضخّ H⁺ للفراغ ← إرجاع O₂ إلى H₂O.',
  },

  // 4) syn-u7-phosphorylation-oxydative (compartments · 8 boîtes)
  {
    id: 'syn-u7-phosphorylation-oxydative',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'تدرّج البروتونات H⁺ والفسفرة التأكسدية بـ ATP سنتاز',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية تشكّل تدرّج H⁺ وتركيب ATP عبر الكريات المذنّبة في الميتوكوندري.',
      lienEntreCompartiments: 'pH الفراغ أقلّ من pH المادة الأساسية',
      branches: [
        {
          id: 'u7-pho-grad',
          titreAr: 'تشكّل التدرّج البروتوني عبر الأعراف',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'ضخّ H⁺ بفضل طاقة السلسلة التنفّسية' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-pho-s1' },
            { kind: 'fixed', texteAr: 'انخفاض pH الفراغ وارتفاع pH المادة' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-pho-s2' },
          ],
        },
        {
          id: 'u7-pho-syn',
          titreAr: 'الفسفرة التأكسدية عبر ATP سنتاز',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'عدم نفاذية الغشاء الداخلي لـ H⁺' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-pho-s3', flecheAvant: 'نحو المادة الأساسية' },
            { kind: 'fixed', texteAr: 'تحرير طاقة تنشّط ATP سنتاز' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-pho-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-pho-s1', texteAr: 'تراكم H⁺ في الفراغ بين الغشائين', estPiege: false },
        { id: 'u7-pho-s2', texteAr: 'نشوء تدرّج كهروكيميائي لـ H⁺', estPiege: false },
        { id: 'u7-pho-s3', texteAr: 'تدفق سيل H⁺ عبر الكريات المذنّبة', estPiege: false },
        { id: 'u7-pho-s4', texteAr: 'فسفرة ADP + Pi لإنتاج ATP', estPiege: false },
        { id: 'u7-pho-t1', texteAr: 'خروج H⁺ للفراغ عبر ATP سنتاز', estPiege: true, feedbackPiegeAr: 'تعود البروتونات H⁺ عبر ATP سنتاز من الفراغ بين الغشائين نحو المادة الأساسية.' },
        { id: 'u7-pho-t2', texteAr: 'تركيب ATP دون وجود تدرّج H⁺', estPiege: true, feedbackPiegeAr: 'تدرّج البروتونات H⁺ هو مصدر الطاقة الضروري لتنشيط ATP سنتاز.' },
        { id: 'u7-pho-t3', texteAr: 'تحرّر ATP في الفراغ بين الغشائين', estPiege: true, feedbackPiegeAr: 'يتشكّل ATP في المادة الأساسية على مستوى رأس الكرية المذنّبة (ATP سنتاز).' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يؤدّي تدرّج البروتونات H⁺ في الميتوكوندري إلى تركيب غالبية ATP الخلوي.',
      introDebut: 'تُنتَج النسبة الأعظم من جزيئات ATP التنفّسية على مستوى الكريات المذنّبة للغشاء الداخلي بفضل تدرّج تركيز البروتونات H⁺.',
      problemes: [
        'كيف يسمح تدرّج البروتونات H⁺ عبر الغشاء الداخلي بتركيب ATP بالميتوكوندري؟',
        'لماذا يتوقّف إنتاج NADH,H⁺ في حلقة كريبس عند انقطاع دخول حمض البيروفيك؟',
        'ما الفرق بين دور المعقّد الأوّل والمعقّد الثاني في استقبال الإلكترونات؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط تدرّج البروتونات H⁺ عبر الغشاء الداخلي بعمل ATP سنتاز.',
        'السؤال يخصّ تزويد حلقة كريبس بحمض البيروفيك وليس الفسفرة التأكسدية.',
        'السؤال يخصّ مقارنة المعقّدين I وII خارج آلية الكريات المذنّبة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'تشكّل التدرّج البروتوني',
          templateAr: 'تضخّ السلسلة التنفّسية البروتونات نحو {{t1}} فيرتفع تركيزها وينخفض pH هذا الحيز مقارنةً بالمادة الأساسية، ممّا يولّد {{t2}} عبر الغشاء الداخلي الكتيم.',
        },
        {
          etiquetteBrancheAr: 'الفسفرة التأكسدية عبر ATP سنتاز',
          templateAr: 'لا تعود البروتونات نحو المادة الأساسية إلّا عبر {{t3}} (الكريات المذنّبة)، فتسمح طاقة سيل H⁺ بإنجاز {{t4}} لجزيئة ADP + Pi وإنتاج ATP وفير.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ التدرّج البروتوني يحوّل طاقة أكسدة المرافقات إلى طاقة كيميائية قابلة للاستعمال (ATP).',
      expectedBlanks: {
        t1: 'u7-pho-w1',
        t2: 'u7-pho-w2',
        t3: 'u7-pho-w3',
        t4: 'u7-pho-w4',
      },
      banqueMots: [
        { id: 'u7-pho-w1', texteAr: 'الفراغ بين الغشائين', estPiege: false },
        { id: 'u7-pho-w2', texteAr: 'تدرّج البروتونات H⁺', estPiege: false },
        { id: 'u7-pho-w3', texteAr: 'إنزيم ATP سنتاز', estPiege: false },
        { id: 'u7-pho-w4', texteAr: 'الفسفرة التأكسدية', estPiege: false },
        { id: 'u7-pho-wt1', texteAr: 'الهيولى الخلوية', estPiege: true, feedbackPiegeAr: 'تتراكم البروتونات H⁺ في الفراغ بين الغشائين (pH منخفض) لا في الهيولى.' },
        { id: 'u7-pho-wt2', texteAr: 'المعقّد الرابع', estPiege: true, feedbackPiegeAr: 'عودة H⁺ لتركيب ATP تتمّ عبر إنزيم ATP سنتاز (الكريات المذنّبة).' },
        { id: 'u7-pho-wt3', texteAr: 'التحلّل السكري', estPiege: true, feedbackPiegeAr: 'تركيب ATP المقترن بأكسدة المرافقات وسيل H⁺ يُسمّى الفسفرة التأكسدية.' },
      ],
    },
    regleOr: 'الميتوكوندري: pH الفراغ أقلّ من pH المادة الأساسية ← سيل H⁺ يعود للمادة الأساسية عبر ATP سنتاز ← ATP.',
  },

  // 5) syn-u7-cyanure-complexe4 (parallel · 9 boîtes)
  {
    id: 'syn-u7-cyanure-complexe4',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'سمّ السيانور وتثبيط المعقّد الرابع للسلسلة التنفّسية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن عمل السلسلة التنفّسية السليمة وتأثير سمّ السيانور على المعقّد IV.',
      noeudCommun: 'ميتوكوندريات + O₂ + بيروفيك + ADP+Pi',
      branches: [
        {
          id: 'u7-cya-norm',
          titreAr: 'ميتوكوندري سليمة (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'أكسدة المرافقات وضخّ البروتونات' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-cya-s1' },
            { kind: 'fixed', texteAr: 'تدرّج H⁺ وتنشيط ATP سنتاز' },
            { kind: 'fixed', texteAr: 'استهلاك مستمرّ لـ O₂ وإنتاج ATP' },
          ],
        },
        {
          id: 'u7-cya-tox',
          titreAr: 'بوجود سمّ السيانور (CN⁻)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط السيانور بالمعقّد الرابع IV', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-cya-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-cya-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-cya-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-cya-s1', texteAr: 'تسليم e⁻ من المعقّد IV إلى O₂', estPiege: false },
        { id: 'u7-cya-s2', texteAr: 'منع تسليم e⁻ وتوقّف ضخّ H⁺', estPiege: false },
        { id: 'u7-cya-s3', texteAr: 'ثبات تركيز O₂ وزوال تدرّج H⁺', estPiege: false },
        { id: 'u7-cya-s4', texteAr: 'توقّف تركيب ATP وهلاك الخلية', estPiege: false },
        { id: 'u7-cya-t1', texteAr: 'استمرار استهلاك O₂ مع السيانور', estPiege: true, feedbackPiegeAr: 'تثبيط المعقّد الرابع بالسيانور يمنع إرجاع O₂ فيتوقّف استهلاكه ويثبت تركيزه.' },
        { id: 'u7-cya-t2', texteAr: 'تثبيط مباشر لإنزيم ATP سنتاز', estPiege: true, feedbackPiegeAr: 'تثبيط ATP سنتاز يميّز الأوليغوميسين، أمّا السيانور فيثبّط المعقّد الرابع IV.' },
        { id: 'u7-cya-t3', texteAr: 'تثبيط التحلّل السكري في الهيولى', estPiege: true, feedbackPiegeAr: 'السيانور سمّ تنفّسي يستهدف المعقّد الرابع في الغشاء الداخلي للميتوكوندري.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يوقف سمّ السيانور استهلاك O₂ وتركيب ATP داخل الميتوكوندري.',
      introDebut: 'يسبّب حقن سمّ السيانور (CN⁻) في معلّق ميتوكوندريات نشطة ثباتًا فوريًا لتركيز O₂ في الوسط وتوقّفًا كاملًا لتركيب ATP.',
      problemes: [
        'كيف يفسّر انشطار الغلوكوز في الهيولى إنتاج 2 ATP في غياب الميتوكوندري؟',
        'كيف يؤدّي تثبيط السيانور للمعقّد الرابع إلى ثبات O₂ وتوقّف تركيب ATP؟',
        'كيف تستطيع الميتوكوندري مواصلة استهلاك O₂ بوجود السكسينات رغم الروتينون؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ التحلّل السكري في الهيولى ولا يعالج تأثير السيانور.',
        'مشكل علمي دقيق يربط تثبيط المعقّد الرابع بثبات O₂ وتوقّف إنتاج ATP.',
        'السؤال يخصّ الروتينون والسكسينات خارج موضوع سمّ السيانور.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الميتوكوندري السليمة (الشاهد)',
          templateAr: 'في الحالة العادية يسلّم {{t1}} الإلكترونات إلى الأكسجين فيُرجع إلى ماء، ويستمرّ {{t2}} نحو الفراغ بين الغشائين لتنشيط ATP سنتاز.',
        },
        {
          etiquetteBrancheAr: 'بوجود سمّ السيانور',
          templateAr: 'عند ارتباط السيانور بالمعقّد الرابع ينقطع تسليم الإلكترونات إلى O₂ فيُلاحظ {{t3}}، وتتعطّل السلسلة وضخّ H⁺ فينعدم التدرّج البروتوني ويتوقّف {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ السيانور يشلّ نهاية السلسلة التنفّسية فيحرم الخلايا سريعًا من طاقة ATP الضرورية للحياة.',
      expectedBlanks: {
        t1: 'u7-cya-w1',
        t2: 'u7-cya-w2',
        t3: 'u7-cya-w3',
        t4: 'u7-cya-w4',
      },
      banqueMots: [
        { id: 'u7-cya-w1', texteAr: 'المعقّد الرابع (IV)', estPiege: false },
        { id: 'u7-cya-w2', texteAr: 'ضخّ البروتونات H⁺', estPiege: false },
        { id: 'u7-cya-w3', texteAr: 'ثبات تركيز O₂', estPiege: false },
        { id: 'u7-cya-w4', texteAr: 'تركيب ATP', estPiege: false },
        { id: 'u7-cya-wt1', texteAr: 'إنزيم ATP سنتاز', estPiege: true, feedbackPiegeAr: 'المعقّد المسؤول عن تسليم الإلكترونات لـ O₂ والمثبَّط بالسيانور هو المعقّد الرابع IV.' },
        { id: 'u7-cya-wt2', texteAr: 'تسارع استهلاك O₂', estPiege: true, feedbackPiegeAr: 'تسارع O₂ يميّز مادّة DNP، أمّا السيانور فيسبّب ثبات تركيز O₂.' },
        { id: 'u7-cya-wt3', texteAr: 'المعقّد الأوّل (I)', estPiege: true, feedbackPiegeAr: 'المعقّد الأوّل هو هدف الروتينون، بينما السيانور يثبّط المعقّد الرابع.' },
      ],
    },
    regleOr: 'السيانور (CN⁻) يثبّط المعقّد الرابع (IV) ← ثبات O₂ + توقّف ضخّ H⁺ + توقّف ATP.',
  },

  // 6) syn-u7-oligomycine-atpsynthase (parallel · 9 boîtes)
  {
    id: 'syn-u7-oligomycine-atpsynthase',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'الأوليغوميسين وسدّ قناة ATP سنتاز (اقتران الأكسدة بالفسفرة)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الفسفرة التأكسدية العادية وتأثير الأوليغوميسين المثبّط لـ ATP سنتاز.',
      noeudCommun: 'ميتوكوندريات نشطة + O₂ + ADP + Pi',
      branches: [
        {
          id: 'u7-oli-norm',
          titreAr: 'الحالة الطبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'ضخّ H⁺ وتشكّل تدرّج بروتوني' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-oli-s1' },
            { kind: 'fixed', texteAr: 'فسفرة ADP+Pi إلى ATP باستمرار' },
            { kind: 'fixed', texteAr: 'استمرار السلسلة واستهلاك O₂' },
          ],
        },
        {
          id: 'u7-oli-tox',
          titreAr: 'بوجود الأوليغوميسين (مثبّط)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'انسداد قناة H⁺ في ATP سنتاز', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-oli-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-oli-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-oli-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-oli-s1', texteAr: 'عودة H⁺ عبر قناة ATP سنتاز', estPiege: false },
        { id: 'u7-oli-s2', texteAr: 'توقّف عودة H⁺ وتوقّف تركيب ATP', estPiege: false },
        { id: 'u7-oli-s3', texteAr: 'تراكم شديد لـ H⁺ بالفراغ', estPiege: false },
        { id: 'u7-oli-s4', texteAr: 'توقّف الضخّ وتباطؤ استهلاك O₂', estPiege: false },
        { id: 'u7-oli-t1', texteAr: 'تسارع O₂ بوجود الأوليغوميسين', estPiege: true, feedbackPiegeAr: 'الأوليغوميسين يبطّئ استهلاك O₂ لتراكم H⁺، بخلاف DNP الذي يسرّع O₂.' },
        { id: 'u7-oli-t2', texteAr: 'نفاذ عشوائي لـ H⁺ عبر الغشاء', estPiege: true, feedbackPiegeAr: 'جعل الغشاء نفوذًا عشوائيًا لـ H⁺ يميّز DNP، أمّا الأوليغوميسين فيسدّ قناة ATP سنتاز.' },
        { id: 'u7-oli-t3', texteAr: 'تثبيط مباشر للمعقّد الرابع IV', estPiege: true, feedbackPiegeAr: 'الهدف المباشر للأوليغوميسين هو قناة H⁺ لـ ATP سنتاز وليس المعقّد الرابع.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يؤدّي تثبيط ATP سنتاز بالأوليغوميسين إلى توقّف ATP وتباطؤ استهلاك O₂.',
      introDebut: 'يُثبّط المضادّ الحيوي الأوليغوميسين إنزيم ATP سنتاز مباشرةً، ومع ذلك يُلاحظ تجريبيًا توقّف استهلاك الأكسجين في السلسلة التنفّسية أيضًا.',
      problemes: [
        'ما نواتج تفاعلات حلقة كريبس داخل المادة الأساسية للميتوكوندري؟',
        'كيف تفكّ مادّة DNP الارتباط بين الأكسدة والفسفرة فتُسرّع استهلاك O₂؟',
        'لماذا يؤدّي تثبيط ATP سنتاز بالأوليغوميسين إلى توقّف ATP وتباطؤ استهلاك O₂؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ حلقة كريبس ولا يفسّر تأثير الأوليغوميسين على ATP وO₂.',
        'السؤال يخصّ مادّة DNP المفكّكة خارج موضوع الأوليغوميسين.',
        'مشكل علمي دقيق يطرح المفارقة بين هدف الأوليغوميسين وتباطؤ استهلاك O₂.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية (الشاهد)',
          templateAr: 'في الحالة العادية تعود البروتونات H⁺ عبر {{t1}} نحو المادة الأساسية فتُنجَز {{t2}}، ويحافظ ذلك على تدرّج متوازن يسمح باستمرار السلسلة واستهلاك O₂.',
        },
        {
          etiquetteBrancheAr: 'بوجود الأوليغوميسين',
          templateAr: 'عند سدّ القناة بالأوليغوميسين يتوقّف تركيب ATP ويحدث {{t3}} المفرط في الفراغ بين الغشائين، فيعجز الغشاء عن ضخّ مزيد من H⁺ وتتباطأ السلسلة واستهلاك O₂.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ توقّف استهلاك O₂ بالأوليغوميسين يثبت الاقتران الوثيق بين {{t4}} في الميتوكوندري.',
      expectedBlanks: {
        t1: 'u7-oli-w1',
        t2: 'u7-oli-w2',
        t3: 'u7-oli-w3',
        t4: 'u7-oli-w4',
      },
      banqueMots: [
        { id: 'u7-oli-w1', texteAr: 'قناة ATP سنتاز', estPiege: false },
        { id: 'u7-oli-w2', texteAr: 'الفسفرة التأكسدية', estPiege: false },
        { id: 'u7-oli-w3', texteAr: 'تراكم البروتونات H⁺', estPiege: false },
        { id: 'u7-oli-w4', texteAr: 'الأكسدة والفسفرة', estPiege: false },
        { id: 'u7-oli-wt1', texteAr: 'المعقّد الرابع IV', estPiege: true, feedbackPiegeAr: 'البروتونات تعود لتركيب ATP عبر قناة ATP سنتاز التي يسدّها الأوليغوميسين.' },
        { id: 'u7-oli-wt2', texteAr: 'نفاذ H⁺ العشوائي', estPiege: true, feedbackPiegeAr: 'الأوليغوميسين يمنع عودة H⁺ فيُراكمها بالفراغ، ولا يسبّب نفاذها العشوائي.' },
        { id: 'u7-oli-wt3', texteAr: 'التحلّل السكري', estPiege: true, feedbackPiegeAr: 'تأثير الأوليغوميسين يبرهن على الاقتران بين الأكسدة التنفّسية والفسفرة.' },
      ],
    },
    regleOr: 'الأوليغوميسين يسدّ قناة ATP سنتاز ← تراكم H⁺ بالفراغ ← توقّف ATP وتباطؤ استهلاك O₂ (اقتران الأكسدة والفسفرة).',
  },

  // 7) syn-u7-dnp-decouplant (parallel · 9 boîtes)
  {
    id: 'syn-u7-dnp-decouplant',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'مادّة DNP وفكّ الاقتران بين الأكسدة والفسفرة',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن التنفّس المقترن السليم بفكّ الاقتران بوجود مادّة DNP.',
      noeudCommun: 'ميتوكوندريات نشطة + تدرّج H⁺ + O₂',
      branches: [
        {
          id: 'u7-dnp-norm',
          titreAr: 'تنفّس مقترن (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'غشاء داخلي كتيم للبروتونات H⁺' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-dnp-s1' },
            { kind: 'fixed', texteAr: 'اقتران الأكسدة بتركيب ATP' },
            { kind: 'fixed', texteAr: 'استهلاك منتظم لـ O₂ دون تبديد' },
          ],
        },
        {
          id: 'u7-dnp-unc',
          titreAr: 'بوجود مادّة DNP (فكّ الاقتران)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'جعل الغشاء نفوذًا عشوائيًا لـ H⁺', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-dnp-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-dnp-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-dnp-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-dnp-s1', texteAr: 'عبور H⁺ عبر ATP سنتاز وحده', estPiege: false },
        { id: 'u7-dnp-s2', texteAr: 'عودة H⁺ دون المرور بـ ATP سنتاز', estPiege: false },
        { id: 'u7-dnp-s3', texteAr: 'زوال التدرّج وتوقّف تركيب ATP', estPiege: false },
        { id: 'u7-dnp-s4', texteAr: 'تسارع O₂ وضياع الطاقة كحرارة', estPiege: false },
        { id: 'u7-dnp-t1', texteAr: 'توقّف استهلاك O₂ بوجود DNP', estPiege: true, feedbackPiegeAr: 'العكس: مادّة DNP تسرّع استهلاك O₂ لأنّها تزيل مقاومة التدرّج البروتوني.' },
        { id: 'u7-dnp-t2', texteAr: 'تثبيط مباشر للمعقّد الرابع IV', estPiege: true, feedbackPiegeAr: 'DNP لا يثبّط المعقّدات بل ينقل H⁺ عبر الغشاء ويفكّ الاقتران عن ATP سنتاز.' },
        { id: 'u7-dnp-t3', texteAr: 'ارتفاع تركيب ATP مع مادّة DNP', estPiege: true, feedbackPiegeAr: 'تسرّب H⁺ خارج ATP سنتاز يُلغي التدرّج فيوقف تمامًا تركيب ATP.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه لماذا تتوقّف فسفرة ADP بوجود DNP مع تسارع استهلاك O₂ وارتفاع الحرارة.',
      introDebut: 'تُظهر تجارب الميتوكوندريات المعالَجة بمادّة DNP ظاهرة لافتة: يتوقّف تركيب ATP تمامًا بينما يتسارع استهلاك الأكسجين وتنبعث حرارة عالية.',
      problemes: [
        'لماذا تستمرّ السلسلة التنفّسية في استهلاك O₂ بوجود DNP رغم توقّف تركيب ATP؟',
        'كيف يحوّل التحلّل السكري الغلوكوز إلى حمض البيروفيك داخل الهيولى؟',
        'لماذا يوقف سمّ السيانور استهلاك الأكسجين وتركيب ATP معًا في الميتوكوندري؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يطرح مفارقة تسارع O₂ مع توقّف تركيب ATP بوجود DNP.',
        'السؤال يخصّ التحلّل السكري في الهيولى وليس مادّة DNP.',
        'السؤال يخصّ سمّ السيانور الذي يوقف O₂ وATP معًا بخلاف DNP.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التنفّس المقترن السليم',
          templateAr: 'في الحالة الطبيعية يضمن كتامة {{t1}} للميتوكوندري عدم عودة البروتونات H⁺ إلّا عبر إنزيم ATP سنتاز، ممّا يقرن الأكسدة التنفّسية بتركيب ATP.',
        },
        {
          etiquetteBrancheAr: 'فكّ الاقتران بوجود DNP',
          templateAr: 'عند إضافة {{t2}} يصبح الغشاء نفوذًا عشوائيًا لـ H⁺ فتعود للمادة الأساسية متجاوزةً ATP سنتاز، فيزول {{t3}} ويتوقّف تركيب ATP، بينما تتسارع السلسلة واستهلاك O₂ وتضيع الطاقة كـ {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ DNP يفكّ الاقتران بين الأكسدة والفسفرة بتبديد التدرّج البروتوني على شكل حرارة.',
      expectedBlanks: {
        t1: 'u7-dnp-w1',
        t2: 'u7-dnp-w2',
        t3: 'u7-dnp-w3',
        t4: 'u7-dnp-w4',
      },
      banqueMots: [
        { id: 'u7-dnp-w1', texteAr: 'الغشاء الداخلي', estPiege: false },
        { id: 'u7-dnp-w2', texteAr: 'مادّة DNP', estPiege: false },
        { id: 'u7-dnp-w3', texteAr: 'تدرّج البروتونات H⁺', estPiege: false },
        { id: 'u7-dnp-w4', texteAr: 'طاقة حرارية', estPiege: false },
        { id: 'u7-dnp-wt1', texteAr: 'سمّ السيانور', estPiege: true, feedbackPiegeAr: 'المادّة المفكّكة التي تجعل الغشاء نفوذًا لـ H⁺ وتُسرّع O₂ هي DNP لا السيانور.' },
        { id: 'u7-dnp-wt2', texteAr: 'ثبات تركيز O₂', estPiege: true, feedbackPiegeAr: 'الذي يزول بتسرّب H⁺ العشوائي هو تدرّج البروتونات H⁺، أمّا O₂ فيتسارع استهلاكه.' },
        { id: 'u7-dnp-wt3', texteAr: 'إنتاج وفير لـ ATP', estPiege: true, feedbackPiegeAr: 'بوجود DNP تتبدّد الطاقة المتحرّرة على شكل طاقة حرارية لا على شكل ATP.' },
      ],
    },
    regleOr: 'ميّز في الباك: سيانور (O₂ يتوقّف، ATP = 0)؛ أوليغوميسين (O₂ يتباطأ، ATP = 0)؛ DNP (O₂ يتسارع + حرارة، ATP = 0).',
  },

  // 8) syn-u7-rotenone-antimycine (parallel · 9 boîtes)
  {
    id: 'syn-u7-rotenone-antimycine',
    unitId: 'u7',
    uniteLabel: 'التنفّس الخلوي وإنتاج ATP',
    titreCourt: 'الروتينون (تثبيط المعقّد I) واستئناف التنفّس بالسكسينات (المعقّد II)',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن أثر الروتينون بوجود NADH,H⁺ واستئناف التنفّس بإضافة السكسينات (FADH₂).',
      noeudCommun: 'سلسلة تنفّسية (المعقّد I وII ← III ← IV)',
      branches: [
        {
          id: 'u7-rot-nadh',
          titreAr: 'ركيزة NADH,H⁺ + الروتينون',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيط المعقّد الأوّل (I) بالروتينون', blocage: true },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u7-rot-s1', blocage: true },
            { kind: 'fixed', texteAr: 'انقطاع e⁻ الآتية من NADH,H⁺', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u7-rot-s2', blocage: true },
          ],
        },
        {
          id: 'u7-rot-succ',
          titreAr: 'إضافة السكسينات (FADH₂) مع الروتينون',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول e⁻ السكسينات عبر المعقّد II' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u7-rot-s3' },
            { kind: 'fixed', texteAr: 'مرور e⁻ عبر المعقّدين III وIV' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u7-rot-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u7-rot-s1', texteAr: 'منع أكسدة NADH,H⁺ في المعقّد I', estPiege: false },
        { id: 'u7-rot-s2', texteAr: 'توقّف استهلاك O₂ وإنتاج ATP', estPiege: false },
        { id: 'u7-rot-s3', texteAr: 'تجاوز المعقّد الأوّل المثبَّط', estPiege: false },
        { id: 'u7-rot-s4', texteAr: 'استئناف استهلاك O₂ وإنتاج ATP', estPiege: false },
        { id: 'u7-rot-t1', texteAr: 'تثبيط المعقّد II بالروتينون', estPiege: true, feedbackPiegeAr: 'الروتينون يثبّط المعقّد الأوّل (I) فقط؛ لذلك يبقى المعقّد الثاني (II) نشطًا.' },
        { id: 'u7-rot-t2', texteAr: 'توقّف O₂ رغم إضافة السكسينات', estPiege: true, feedbackPiegeAr: 'السكسينات تُرجِع FAD إلى FADH₂ فتدخل الإلكترونات من المعقّد II ويستأنف O₂.' },
        { id: 'u7-rot-t3', texteAr: 'تثبيط ATP سنتاز بالروتينون', estPiege: true, feedbackPiegeAr: 'الهدف النوعي للروتينون هو المعقّد الأوّل (I) وليس إنزيم ATP سنتاز.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه لماذا يستأنف التنفّس بإضافة السكسينات رغم وجود الروتينون المثبّط.',
      introDebut: 'يوقف الروتينون استهلاك O₂ في ميتوكوندريات مزوّدة بركائز تنتج NADH,H⁺، لكنّ إضافة السكسينات (التي تنتج FADH₂) تعيد استهلاك الأكسجين وتركيب ATP.',
      problemes: [
        'كيف تتجدّد المرافقات NAD⁺ وFAD أثناء التحلّل السكري وحلقة كريبس؟',
        'لماذا يستأنف الميتوكوندري استهلاك O₂ بإضافة السكسينات رغم تثبيط الروتينون؟',
        'كيف يمنع الأوليغوميسين تدفّق البروتونات عبر قناة الكريات المذنّبة؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ تجديد المرافقات عمومًا ولا يفسّر مفعول الروتينون والسكسينات.',
        'مشكل علمي دقيق يطرح المفارقة بين تثبيط الروتينون واستئناف التنفّس بالسكسينات.',
        'السؤال يخصّ الأوليغوميسين خارج موضوع المعقّدين الأوّل والثاني.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'ركيزة NADH,H⁺ + الروتينون',
          templateAr: 'يرتبط الروتينون نوعيًا بـ {{t1}} فيمنع أكسدة {{t2}} وانطلاق إلكتروناته نحو السلسلة، ممّا يوقف ضخّ البروتونات واستهلاك الأكسجين.',
        },
        {
          etiquetteBrancheAr: 'إضافة السكسينات (FADH₂)',
          templateAr: 'عند إضافة السكسينات تتأكسد منتجةً FADH₂ الذي يسلّم إلكتروناته عبر {{t3}} السليم متجاوزًا المعقّد الأوّل نحو المعقّدين III وIV، فيستأنف {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ السلسلة التنفّسية تملك مدخلين مستقلّين للإلكترونات: المعقّد I لـ NADH,H⁺ والمعقّد II لـ FADH₂.',
      expectedBlanks: {
        t1: 'u7-rot-w1',
        t2: 'u7-rot-w2',
        t3: 'u7-rot-w3',
        t4: 'u7-rot-w4',
      },
      banqueMots: [
        { id: 'u7-rot-w1', texteAr: 'المعقّد الأوّل (I)', estPiege: false },
        { id: 'u7-rot-w2', texteAr: 'مرافق NADH,H⁺', estPiege: false },
        { id: 'u7-rot-w3', texteAr: 'المعقّد الثاني (II)', estPiege: false },
        { id: 'u7-rot-w4', texteAr: 'استهلاك O₂ وتركيب ATP', estPiege: false },
        { id: 'u7-rot-wt1', texteAr: 'المعقّد الرابع (IV)', estPiege: true, feedbackPiegeAr: 'لو ثبّط الروتينون المعقّد الرابع لتوقّف التنفّس حتى مع السكسينات؛ هو يثبّط المعقّد I.' },
        { id: 'u7-rot-wt2', texteAr: 'مرافق NADPH,H⁺', estPiege: true, feedbackPiegeAr: 'المرافق المؤكسد في المعقّد الأوّل للميتوكوندري هو NADH,H⁺ لا NADPH,H⁺.' },
        { id: 'u7-rot-wt3', texteAr: 'سمّ السيانور', estPiege: true, feedbackPiegeAr: 'دخول إلكترونات FADH₂ يتمّ عبر المعقّد الثاني (II) السليم.' },
      ],
    },
    regleOr: 'للميتوكوندري مدخلان: المعقّد I (NADH,H⁺، يثبّطه الروتينون) والمعقّد II (FADH₂/السكسينات، يتجاوز المعقّد I).',
  },
];
