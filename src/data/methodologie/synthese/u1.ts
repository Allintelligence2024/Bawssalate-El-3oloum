// src/data/methodologie/synthese/u1.ts
// تحدّيات الوحدة U1 «تركيب البروتين» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (10/10).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U1_DEFIS: readonly DefiSynthese[] = [
  // ── U1 · تركيب البروتين (compartments) ─────────────────────────────────────
  {
    id: 'syn-u1-expression-genique',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'التعبير المورّثي: استنساخ ← ترجمة',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح آلية التعبير المورّثي وتكامله بين النواة والهيولى.',
      lienEntreCompartiments: 'خروج ARNm عبر الثقب النووي',
      branches: [
        {
          id: 'u1-noyau',
          titreAr: 'النواة : الاستنساخ',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'المورّثة (سلسلتا ADN)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-sc1', flecheAvant: 'إنزيم ARN بوليميراز' },
            { kind: 'fixed', texteAr: 'تركيب خيط ARNm مكمّل', flecheAvant: 'تكامل القواعد A-U' },
            { kind: 'fixed', texteAr: 'نضج ARNm ونقله للهيولى' },
          ],
        },
        {
          id: 'u1-cyto',
          titreAr: 'الهيولى : التنشيط والترجمة',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-sc2' },
            { kind: 'fixed', texteAr: 'تثبّت تحت وحدتَي الريبوزوم', flecheAvant: 'رامزة البدء AUG' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-sc3', flecheAvant: 'تشكّل روابط ببتيدية' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-sc4', flecheAvant: 'رامزة التوقّف' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-sc1', texteAr: 'فتح سلسلتي الـ ADN موضعيًا', estPiege: false },
        { id: 'u1-sc2', texteAr: 'تنشيط الأحماض الأمينية بـ ATP', estPiege: false },
        { id: 'u1-sc3', texteAr: 'استطالة السلسلة الببتيدية', estPiege: false },
        { id: 'u1-sc4', texteAr: 'تحرير بروتين وظيفي', estPiege: false },
        {
          id: 'u1-st1',
          texteAr: 'ترجمة الـ ADN بالريبوزوم',
          estPiege: true,
          feedbackPiegeAr: 'لا يغادر الـ ADN النواة؛ بل يُستنسخ إلى ARNm وسيط يُترجم في الهيولى.',
        },
        {
          id: 'u1-st2',
          texteAr: 'استنساخ الـ ARNm داخل الهيولى',
          estPiege: true,
          feedbackPiegeAr: 'الاستنساخ يتمّ داخل النواة بإنزيم ARN بوليميراز وليس في الهيولى.',
        },
        {
          id: 'u1-st3',
          texteAr: 'تضاعف كامل للـ ADN أثناء الترجمة',
          estPiege: true,
          feedbackPiegeAr: 'التركيب البروتيني يحتاج فتحًا موضعيًا للمورّثة لا تضاعفًا كاملًا للـ ADN.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه مراحل التعبير المورّثي وتكاملها بين النواة والهيولى.',
      introDebut: 'يتمّ تركيب البروتينات النوعية انطلاقًا من المعلومة الوراثية المحمولة في النواة وفق مرحلتين متكاملتين.',
      problemes: [
        'كيف تُحوَّل المعلومة الوراثية من النواة إلى بروتين وظيفي في الهيولى؟',
        'كيف تتضاعف جزيئة الـ ADN داخل النواة قبل حدوث الانقسام الخلوي؟',
        'ما دور إنزيم ARN بوليميراز أثناء فتح المورّثة داخل النواة؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يجمع المرحلتين (الاستنساخ والترجمة) والمقرّين.',
        'سؤال عن تضاعف الـ ADN وليس عن التعبير المورّثي (استنساخ ← ترجمة).',
        'سؤال جزئي يغطّي الاستنساخ في النواة فقط ويهمل مرحلة الترجمة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النواة : الاستنساخ',
          templateAr: 'في النواة يفتح إنزيم {{t1}} سلسلتي المورّثة موضعيًا فيُركِّب خيط {{t2}} مكمّلًا للسلسلة المستنسخة، ثمّ ينتقل عبر الثقوب النووية نحو الهيولى.',
        },
        {
          etiquetteBrancheAr: 'الهيولى : التنشيط والترجمة',
          templateAr: 'في الهيولى يتمّ تنشيط الأحماض الأمينية وربطها بـ ARNt، ثمّ يترجم الريبوزوم الرامزات متتالياً لتشكيل روابط ببتيدية أثناء مرحلة {{t3}} حتى رامزة التوقّف.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يُترجم تسلسل النكليوتيدات إلى تسلسل أحماض أمينية يحقّق {{t4}} داخل الخلية.',
      expectedBlanks: {
        t1: 'u1-tc1',
        t2: 'u1-tc2',
        t3: 'u1-tc3',
        t4: 'u1-tc4',
      },
      banqueMots: [
        { id: 'u1-tc1', texteAr: 'ARN بوليميراز', estPiege: false },
        { id: 'u1-tc2', texteAr: 'ARNm', estPiege: false },
        { id: 'u1-tc3', texteAr: 'الاستطالة', estPiege: false },
        { id: 'u1-tc4', texteAr: 'التخصّص الوظيفي للبروتين', estPiege: false },
        {
          id: 'u1-tt1',
          texteAr: 'ADN بوليميراز',
          estPiege: true,
          feedbackPiegeAr: 'إنزيم ADN بوليميراز خاصّ بتضاعف الـ ADN، أمّا الاستنساخ فيؤدّيه ARN بوليميراز.',
        },
        {
          id: 'u1-tt2',
          texteAr: 'ARNt',
          estPiege: true,
          feedbackPiegeAr: 'الناقل ARNt يحمل الأحماض الأمينية إلى الريبوزوم ولا ينسخ المورّثة من النواة.',
        },
        {
          id: 'u1-tt3',
          texteAr: 'تضاعف الـ ADN',
          estPiege: true,
          feedbackPiegeAr: 'تضاعف الـ ADN يخصّ الانقسام الخلوي وليس نتيجة التعبير المورّثي.',
        },
      ],
    },
    regleOr: 'النواة للاستنساخ بـ ARN بوليميراز، والهيولى للترجمة بالريبوزومات عبر وسيط ARNm.',
  },

  // 1) syn-u1-alpha-amanitine (parallel · 9 boîtes)
  {
    id: 'syn-u1-alpha-amanitine',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'تأثير سمّ ألفا أمانيتين على الاستنساخ',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الاستنساخ العادي وتأثير سمّ ألفا أمانيتين على ARN بوليميراز II.',
      noeudCommun: 'مورّثة نشطة في النواة + نكليوتيدات حرّة',
      branches: [
        {
          id: 'u1-ama-norm',
          titreAr: 'الحالة الطبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت إنزيم ARN بوليميراز II' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-ama-s1', flecheAvant: 'فتح موضعي للـ ADN' },
            { kind: 'fixed', texteAr: 'خروج ARNm نحو الهيولى' },
            { kind: 'fixed', texteAr: 'ترجمة وتركيب بروتين طبيعي' },
          ],
        },
        {
          id: 'u1-ama-tox',
          titreAr: 'بوجود سمّ ألفا أمانيتين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط السمّ بـ ARN بوليميراز II', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-ama-s2', flecheAvant: 'إعاقة حركة الإنزيم', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-ama-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-ama-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-ama-s1', texteAr: 'استطالة خيط ARNm مكمّل', estPiege: false },
        { id: 'u1-ama-s2', texteAr: 'توقّف استطالة سلسلة ARNm', estPiege: false },
        { id: 'u1-ama-s3', texteAr: 'غياب ARNm في الهيولى', estPiege: false },
        { id: 'u1-ama-s4', texteAr: 'توقّف تركيب البروتين الخلوي', estPiege: false },
        { id: 'u1-ama-t1', texteAr: 'إغلاق الموقع A في الريبوزوم', estPiege: true, feedbackPiegeAr: 'ألفا أمانيتين يستهدف إنزيم الاستنساخ النووي وليس الموقع A في الريبوزوم.' },
        { id: 'u1-ama-t2', texteAr: 'توقّف تنشيط الأحماض الأمينية', estPiege: true, feedbackPiegeAr: 'السمّ يوقف الاستنساخ في النواة ولا يثبّط إنزيمات التنشيط الهيولية.' },
        { id: 'u1-ama-t3', texteAr: 'تخريب الريبوزومات في الهيولى', estPiege: true, feedbackPiegeAr: 'تبقى الريبوزومات سليمة، لكنّ غياب ARNm يمنع حدوث الترجمة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يوقف سمّ ألفا أمانيتين تركيب البروتين مقارنةً بالحالة الطبيعية.',
      introDebut: 'يسبّب الفطر السامّ أمانيتا فالوييديس توقّفًا خطيرًا لتركيب البروتينات في خلايا الكبد بفضل جزيئة ألفا أمانيتين.',
      problemes: [
        'كيف يؤثّر سمّ ألفا أمانيتين على مرحلة الاستنساخ فيوقف تركيب البروتين مقارنةً بالشاهد؟',
        'كيف ترتبط الأحماض الأمينية بجزيئات ARNt النوعية داخل الهيولى قبل بداية الترجمة؟',
        'ما هي خصائص الشفرة الوراثية التي تسمح بقراءة الرامزات المتتالية على خيط ARNm؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يشمل آلية السمّ على الاستنساخ وأثرها على البروتين مقارنةً بالشاهد.',
        'هذا السؤال يخصّ تنشيط الأحماض الأمينية في الهيولى ولا يتناول تأثير ألفا أمانيتين.',
        'السؤال يركّز على خصائص الشفرة الوراثية دون معالجة التثبيط الإنزيمي للسمّ.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية (الشاهد)',
          templateAr: 'في الحالة الطبيعية يثبّت إنزيم {{t1}} نفسه على بداية المورّثة فيفتح سلسلتي ADN موضعيًا ويدمج النكليوتيدات الريبية الحرّة لتركيب {{t2}} يخرج إلى الهيولى ليُترجم إلى بروتين.',
        },
        {
          etiquetteBrancheAr: 'بوجود سمّ ألفا أمانيتين',
          templateAr: 'أمّا بوجود ألفا أمانيتين، فيرتبط السمّ بالإنزيم معيقًا تقدّمه فتتوقّف {{t3}} وينعدم وصول ARNm إلى الريبوزومات رغم سلامتها، مما يؤدّي إلى {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ ألفا أمانيتين مثبّط نوعي للاستنساخ في النواة يمنع توفير النسخة الرسولة الضرورية للترجمة.',
      expectedBlanks: {
        t1: 'u1-ama-w1',
        t2: 'u1-ama-w2',
        t3: 'u1-ama-w3',
        t4: 'u1-ama-w4',
      },
      banqueMots: [
        { id: 'u1-ama-w1', texteAr: 'ARN بوليميراز II', estPiege: false },
        { id: 'u1-ama-w2', texteAr: 'خيط ARNm مكمّل', estPiege: false },
        { id: 'u1-ama-w3', texteAr: 'استطالة سلسلة ARNm', estPiege: false },
        { id: 'u1-ama-w4', texteAr: 'توقّف تركيب البروتين', estPiege: false },
        { id: 'u1-ama-wt1', texteAr: 'ADN بوليميراز', estPiege: true, feedbackPiegeAr: 'ADN بوليميراز إنزيم خاصّ بتضاعف الـ ADN وليس بالاستنساخ.' },
        { id: 'u1-ama-wt2', texteAr: 'تحت الوحدة الصغرى', estPiege: true, feedbackPiegeAr: 'الناتج المباشر للاستنساخ هو خيط ARNm وليس تحت وحدة الريبوزوم.' },
        { id: 'u1-ama-wt3', texteAr: 'تنشيط الأحماض الأمينية', estPiege: true, feedbackPiegeAr: 'المرحلة المتوقّفة داخل النواة هي استطالة ARNm لا تنشيط الأحماض الأمينية.' },
      ],
    },
    regleOr: 'ألفا أمانيتين يثبّط ARN بوليميراز II في النواة ← لا ARNm ← توقّف الترجمة دون إتلاف الريبوزوم.',
  },

  // 2) syn-u1-rifampicine-synth (parallel · 9 boîtes)
  {
    id: 'syn-u1-rifampicine-synth',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'المضاد الحيوي الريفامبيسين والنسخ البكتيري',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن تركيب البروتين البكتيري في الشاهد وبوجود الريفامبيسين.',
      noeudCommun: 'بكتيريا نامية (ADN + ARN بوليميراز + ريبوزومات)',
      branches: [
        {
          id: 'u1-rif-norm',
          titreAr: 'بكتيريا شاهدة',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط ARN بوليميراز بالمورّثة' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-rif-s1', flecheAvant: 'استنساخ نشط' },
            { kind: 'fixed', texteAr: 'ترجمة فورية بالريبوزومات' },
            { kind: 'fixed', texteAr: 'تركيب بروتين 100% ونمو بكتيري' },
          ],
        },
        {
          id: 'u1-rif-ab',
          titreAr: 'بوجود الريفامبيسين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول الريفامبيسين لقناة الإنزيم', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-rif-s2', flecheAvant: 'سدّ مسار النسخ', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-rif-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-rif-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-rif-s1', texteAr: 'تركيب ARNm بنسبة 100%', estPiege: false },
        { id: 'u1-rif-s2', texteAr: 'منع استطالة خيط ARNm', estPiege: false },
        { id: 'u1-rif-s3', texteAr: 'هبوط ARNm والبروتين معًا', estPiege: false },
        { id: 'u1-rif-s4', texteAr: 'توقّف تكاثر البكتيريا', estPiege: false },
        { id: 'u1-rif-t1', texteAr: 'بقاء ARNm عند 100% رغم التثبيط', estPiege: true, feedbackPiegeAr: 'بقاء ARNm عند 100% يميّز مثبّطات الترجمة (كالتتراسيكلين) لا الريفامبيسين.' },
        { id: 'u1-rif-t2', texteAr: 'تخريب الريبوزومات البكتيرية', estPiege: true, feedbackPiegeAr: 'تبقى الريبوزومات سليمة وقادرة على قراءة أيّ ARNm يُضاف جاهزًا.' },
        { id: 'u1-rif-t3', texteAr: 'منع ربط ARNt بالحمض الأميني', estPiege: true, feedbackPiegeAr: 'الريفامبيسين يسدّ قناة ARN بوليميراز ولا يستهدف إنزيمات التنشيط.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية تأثير الريفامبيسين في إيقاف تكاثر البكتيريا.',
      introDebut: 'تُستعمل المضادّات الحيوية لعلاج الالتهابات البكتيرية باستهداف خطوات محدّدة من التعبير المورّثي البكتيري.',
      problemes: [
        'ما الفرق بين عدد تحت وحدات الريبوزوم في الخلية البكتيرية والخلية حقيقية النوى؟',
        'كيف يثبّط المضاد الحيوي الريفامبيسين الاستنساخ البكتيري فيوقف تركيب البروتين وتكاثر البكتيريا؟',
        'كيف يتمّ انتقاء رامزة البدء AUG على مستوى تحت الوحدة الصغرى للريبوزوم البكتيري؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال وصفي حول بنية الريبوزوم ولا يفسّر آلية الريفامبيسين في وقف التكاثر.',
        'مشكل علمي دقيق يربط هدف الريفامبيسين بنتيجته على البروتين وتكاثر البكتيريا.',
        'السؤال يتناول مرحلة انطلاق الترجمة بينما الريفامبيسين يستهدف الاستنساخ.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'البكتيريا الشاهدة',
          templateAr: 'في غياب المضادّ الحيوي يقوم إنزيم {{t1}} باستنساخ المورّثات البكتيرية إلى ARNm بنسبة 100%، فتترجمه الريبوزومات إلى بروتينات ضرورية للنموّ والتكاثر.',
        },
        {
          etiquetteBrancheAr: 'بوجود الريفامبيسين',
          templateAr: 'عند إضافة الريفامبيسين، يتثبّت داخل {{t2}} فيسدّ مسار استطالة {{t3}}، فينهار تركيزه وتنعدم البروتينات البكتيرية رغم بقاء الريبوزومات سليمة.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يوقف الريفامبيسين {{t4}} بمنع مرحلة الاستنساخ من مصدرها الأوّل.',
      expectedBlanks: {
        t1: 'u1-rif-w1',
        t2: 'u1-rif-w2',
        t3: 'u1-rif-w3',
        t4: 'u1-rif-w4',
      },
      banqueMots: [
        { id: 'u1-rif-w1', texteAr: 'ARN بوليميراز البكتيري', estPiege: false },
        { id: 'u1-rif-w2', texteAr: 'القناة الداخلية للإنزيم', estPiege: false },
        { id: 'u1-rif-w3', texteAr: 'سلسلة ARNm', estPiege: false },
        { id: 'u1-rif-w4', texteAr: 'تكاثر البكتيريا', estPiege: false },
        { id: 'u1-rif-wt1', texteAr: 'الموقع A للريبوزوم', estPiege: true, feedbackPiegeAr: 'الموقع A للريبوزوم هو هدف التتراسيكلين وليس الريفامبيسين.' },
        { id: 'u1-rif-wt2', texteAr: 'السلسلة الببتيدية المتطاولة', estPiege: true, feedbackPiegeAr: 'التثبيط المباشر للريفامبيسين يقع على استطالة ARNm أثناء الاستنساخ.' },
        { id: 'u1-rif-wt3', texteAr: 'مضاد الرامزة في ARNt', estPiege: true, feedbackPiegeAr: 'لا يتدخّل الريفامبيسين في ارتباط ARNt بالرامزات.' },
      ],
    },
    regleOr: 'هبوط ARNm والبروتين معًا = تثبيط الاستنساخ؛ بقاء ARNm ثابتًا وهبوط البروتين = تثبيط الترجمة.',
  },

  // 3) syn-u1-tetracycline-synth (parallel · 9 boîtes)
  {
    id: 'syn-u1-tetracycline-synth',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'التتراسيكلين وإغلاق الموقع A للريبوزوم',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن تأثير التتراسيكلين على مرحلة الاستطالة أثناء الترجمة.',
      noeudCommun: 'استنساخ طبيعي ← خيط ARNm جاهز (100%)',
      branches: [
        {
          id: 'u1-tet-norm',
          titreAr: 'ترجمة طبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'توضّع معقّد ARNt-حمض أميني بـ A' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-tet-s1', flecheAvant: 'تطابق رامزة/مضادها' },
            { kind: 'fixed', texteAr: 'انتقال الريبوزوم برامزة واحدة' },
            { kind: 'fixed', texteAr: 'استطالة وتشكّل بروتين بكتيري' },
          ],
        },
        {
          id: 'u1-tet-ab',
          titreAr: 'بوجود التتراسيكلين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت الدواء على تحت الوحدة 30S', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-tet-s2', flecheAvant: 'إغلاق الموقع A', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-tet-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-tet-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-tet-s1', texteAr: 'تشكّل رابطة ببتيدية جديدة', estPiege: false },
        { id: 'u1-tet-s2', texteAr: 'منع توضّع ARNt في الموقع A', estPiege: false },
        { id: 'u1-tet-s3', texteAr: 'توقّف استطالة السلسلة الببتيدية', estPiege: false },
        { id: 'u1-tet-s4', texteAr: 'انعدام البروتين وتوقّف التكاثر', estPiege: false },
        { id: 'u1-tet-t1', texteAr: 'توقّف نشاط ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'التتراسيكلين لا يؤثّر على الاستنساخ، بدليل بقاء نسبة ARNm عند 100%.' },
        { id: 'u1-tet-t2', texteAr: 'تفكيك جزيئات ARNm فورًا', estPiege: true, feedbackPiegeAr: 'يبقى خيط ARNm سليمًا وموجودًا لكنّ الريبوزوم يعجز عن استطالة السلسلة.' },
        { id: 'u1-tet-t3', texteAr: 'انفصال سلسلة قصيرة بالبيروميسين', estPiege: true, feedbackPiegeAr: 'تحرير سلاسل قصيرة مبتورة يميّز البيروميسين لا التتراسيكلين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه توقّف تركيب البروتين البكتيري بالتتراسيكلين رغم استمرار الاستنساخ.',
      introDebut: 'تستمرّ البكتيريا المعالَجة بالتتراسيكلين في إنتاج ARNm بشكل عادي، غير أنّ تركيب بروتيناتها يتوقّف فجأةً.',
      problemes: [
        'كيف يوقف التتراسيكلين مرحلة استطالة الترجمة عند البكتيريا رغم استمرار الاستنساخ طبيعيًا؟',
        'أين تتوضّع الثقوب النووية التي تسمح بخروج خيط ARNm نحو الهيولى عند حقيقيات النوى؟',
        'كيف يحدّد إنزيم ARN بوليميراز السلسلة المستنسخة من بين سلسلتي جزيئة ADN؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يطرح المفارقة (استمرار الاستنساخ مع توقّف الترجمة) ويربطها بالتتراسيكلين.',
        'البكتيريا بدائية النوى لا تملك غلافًا نوويًا، والسؤال خارج آلية التتراسيكلين.',
        'السؤال يخصّ مرحلة الاستنساخ بينما التتراسيكلين يعمل في مرحلة الترجمة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الترجمة الطبيعية',
          templateAr: 'في الحالة العادية يستقبل {{t1}} في الريبوزوم معقّد {{t2}} الموافق للرامزة، فتتشكّل رابطة ببتيدية ويستطيل الببتيد بانتقال الريبوزوم على طول ARNm.',
        },
        {
          etiquetteBrancheAr: 'بوجود التتراسيكلين',
          templateAr: 'بوجود التتراسيكلين، يتثبّت المضادّ الحيوي على تحت الوحدة الصغرى مانعًا دخول ARNt الجديد، فتتوقّف {{t3}} وتنعدم البروتينات الضرورية لعملية {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يوقف التتراسيكلين الترجمة في خطوة الاستطالة بإغلاق الموقع A دون المساس بالاستنساخ.',
      expectedBlanks: {
        t1: 'u1-tet-w1',
        t2: 'u1-tet-w2',
        t3: 'u1-tet-w3',
        t4: 'u1-tet-w4',
      },
      banqueMots: [
        { id: 'u1-tet-w1', texteAr: 'الموقع A', estPiege: false },
        { id: 'u1-tet-w2', texteAr: 'ARNt-حمض أميني', estPiege: false },
        { id: 'u1-tet-w3', texteAr: 'استطالة السلسلة الببتيدية', estPiege: false },
        { id: 'u1-tet-w4', texteAr: 'تكاثر البكتيريا', estPiege: false },
        { id: 'u1-tet-wt1', texteAr: 'الموقع التحفيزي لـ ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'التتراسيكلين يستهدف الموقع A للريبوزوم لا إنزيم الاستنساخ.' },
        { id: 'u1-tet-wt2', texteAr: 'رامزة التوقّف UAG', estPiege: true, feedbackPiegeAr: 'الموقع A يستقبل معقّد ARNt-حمض أميني في الاستطالة لا رامزة التوقّف.' },
        { id: 'u1-tet-wt3', texteAr: 'عملية الاستنساخ', estPiege: true, feedbackPiegeAr: 'الاستنساخ يبقى طبيعيًا (100% ARNm) والمتوقّف هو الاستطالة الببتيدية.' },
      ],
    },
    regleOr: 'في استدلال التتراسيكلين لا تقفز مباشرةً للتكاثر: اذكر إغلاق الموقع A ← منع ARNt ← توقّف الاستطالة.',
  },

  // 4) syn-u1-puromycine (parallel · 9 boîtes)
  {
    id: 'syn-u1-puromycine',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'البيروميسين والإنهاء المبكّر للترجمة',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن الاستطالة العادية بالإنهاء المبكّر للترجمة بوجود البيروميسين.',
      noeudCommun: 'ريبوزوم نشط في مرحلة الاستطالة (سلسلة ببتيدية في الموقع P)',
      branches: [
        {
          id: 'u1-pur-norm',
          titreAr: 'استطالة طبيعية',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول معقّد ARNt-حمض أميني بـ A' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-pur-s1' },
            { kind: 'fixed', texteAr: 'بلوغ رامزة التوقّف في النهاية' },
            { kind: 'fixed', texteAr: 'تحرير بروتين كامل وظيفي' },
          ],
        },
        {
          id: 'u1-pur-ab',
          titreAr: 'بوجود البيروميسين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تماثل بنيوي مع نهاية ARNt', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-pur-s2', flecheAvant: 'دخول الموقع A', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-pur-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-pur-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-pur-s1', texteAr: 'استمرار استطالة السلسلة بانتظام', estPiege: false },
        { id: 'u1-pur-s2', texteAr: 'ارتباط البيروميسين بالسلسلة', estPiege: false },
        { id: 'u1-pur-s3', texteAr: 'توقّف مبكّر وانفصال السلسلة', estPiege: false },
        { id: 'u1-pur-s4', texteAr: 'ببتيدات قصيرة غير وظيفية', estPiege: false },
        { id: 'u1-pur-t1', texteAr: 'منع انطلاق الاستنساخ بالنواة', estPiege: true, feedbackPiegeAr: 'البيروميسين يماثل ARNt فيؤثّر على الترجمة بالريبوزوم لا على الاستنساخ.' },
        { id: 'u1-pur-t2', texteAr: 'تشكّل بروتين أطول من الطبيعي', estPiege: true, feedbackPiegeAr: 'العكس تمامًا: البيروميسين يُنهي الترجمة قبل أوانها فيُنتج سلاسل قصيرة.' },
        { id: 'u1-pur-t3', texteAr: 'عدم تشكّل أيّ رابطة ببتيدية', estPiege: true, feedbackPiegeAr: 'البيروميسين يرتبط بالسلسلة النامية ثمّ يُنهي الاستطالة مبكّرًا.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه لماذا يُنتج البيروميسين سلاسل ببتيدية قصيرة وغير وظيفية.',
      introDebut: 'يمتلك المضادّ الحيوي البيروميسين بنية فراغية تشبه الطرف الحامل للحمض الأميني في جزيئة ARNt.',
      problemes: [
        'ما دور جزيئات ATP في تنشيط الأحماض الأمينية الحرّة داخل الهيولى قبل الترجمة؟',
        'كيف يسبّب التماثل البنيوي للبيروميسين مع ARNt إنهاءً مبكّرًا للترجمة وإنتاج ببتيدات قصيرة؟',
        'كيف يضمن تتابع الرامزات على خيط ARNm تحديد ترتيب الأحماض الأمينية في الحالة الطبيعية؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ مرحلة التنشيط ولا يفسّر سبب قصر السلاسل الببتيدية بوجود البيروميسين.',
        'مشكل علمي دقيق يربط التماثل البنيوي للبيروميسين بالإنهاء المبكّر للترجمة.',
        'هذا السؤال يقتصر على الحالة العادية ولا يعالج تدخّل المضادّ الحيوي.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الاستطالة الطبيعية',
          templateAr: 'في الحالة العادية يدخل معقّد ARNt الموافق إلى {{t1}} فتستطيل السلسلة الببتيدية بانتظام حتى وصول الريبوزوم إلى {{t2}} ليتحرّر بروتين كامل.',
        },
        {
          etiquetteBrancheAr: 'بوجود البيروميسين',
          templateAr: 'بفضل {{t3}} مع نهاية ARNt، يتوضّع البيروميسين في الموقع A ويرتبط بالسلسلة الببتيدية النامية، ممّا يسبّب انفصالها المبكّر وإنتاج {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ البيروميسين يُفشل الترجمة بتحويلها إلى إنهاء مبكّر يحرم الخلية من البروتينات الوظيفية.',
      expectedBlanks: {
        t1: 'u1-pur-w1',
        t2: 'u1-pur-w2',
        t3: 'u1-pur-w3',
        t4: 'u1-pur-w4',
      },
      banqueMots: [
        { id: 'u1-pur-w1', texteAr: 'الموقع A', estPiege: false },
        { id: 'u1-pur-w2', texteAr: 'رامزة التوقّف', estPiege: false },
        { id: 'u1-pur-w3', texteAr: 'التماثل البنيوي', estPiege: false },
        { id: 'u1-pur-w4', texteAr: 'ببتيدات قصيرة غير وظيفية', estPiege: false },
        { id: 'u1-pur-wt1', texteAr: 'رامزة البدء AUG', estPiege: true, feedbackPiegeAr: 'التحرّر الطبيعي للبروتين الكامل يحدث عند رامزة التوقّف لا رامزة البدء.' },
        { id: 'u1-pur-wt2', texteAr: 'تثبيط ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'آلية البيروميسين تعتمد على تماثله البنيوي مع ARNt داخل الريبوزوم.' },
        { id: 'u1-pur-wt3', texteAr: 'بروتينات أطول من العادي', estPiege: true, feedbackPiegeAr: 'الانفصال المبكّر يعطي ببتيدات قصيرة ومبتورة لا بروتينات أطول.' },
      ],
    },
    regleOr: 'البيروميسين لا يمنع الدخول للموقع A كالتتراسيكلين؛ بل يدخله لتماثله مع ARNt ويحرّر ببتيدات قصيرة.',
  },

  // 5) syn-u1-chloramphenicol (parallel · 9 boîtes)
  {
    id: 'syn-u1-chloramphenicol',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'الكلورامفينيكول ومنع تشكّل الروابط الببتيدية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن تأثير الكلورامفينيكول على نشاط الببتيديل ترانسفيراز في الريبوزوم.',
      noeudCommun: 'ريبوزوم بكتيري (معقّدات ARNt متوضّعة في P وA)',
      branches: [
        {
          id: 'u1-chl-norm',
          titreAr: 'استطالة طبيعية',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'نشاط إنزيم تحت الوحدة الكبرى 50S' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-chl-s1', flecheAvant: 'تحفيز كيميائي' },
            { kind: 'fixed', texteAr: 'انتقال السلسلة نحو الموقع A' },
            { kind: 'fixed', texteAr: 'تركيب بروتين بكتيري وظيفي' },
          ],
        },
        {
          id: 'u1-chl-ab',
          titreAr: 'بوجود الكلورامفينيكول',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت الدواء بتحت الوحدة 50S', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-chl-s2', flecheAvant: 'تثبيط ببتيديل ترانسفيراز', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-chl-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-chl-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-chl-s1', texteAr: 'تشكّل رابطة ببتيدية بين الحمضين', estPiege: false },
        { id: 'u1-chl-s2', texteAr: 'توقّف تشكّل الروابط الببتيدية', estPiege: false },
        { id: 'u1-chl-s3', texteAr: 'انحباس الريبوزوم وتوقّف الاستطالة', estPiege: false },
        { id: 'u1-chl-s4', texteAr: 'توقّف تركيب البروتين والنمو', estPiege: false },
        { id: 'u1-chl-t1', texteAr: 'منع خروج ARNm من النواة', estPiege: true, feedbackPiegeAr: 'البكتيريا بدائية النوى والكلورامفينيكول يعمل على تحت الوحدة الكبرى 50S.' },
        { id: 'u1-chl-t2', texteAr: 'تثبيط إنزيم ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'لا يتأثّر الاستنساخ؛ بل يتوقّف الربط الببتيدي داخل الريبوزوم.' },
        { id: 'u1-chl-t3', texteAr: 'عدم تعرّف الرامزة ومضادها', estPiege: true, feedbackPiegeAr: 'الكلورامفينيكول يثبّط تشكيل الرابطة الببتيدية في 50S لا التعرّف في 30S.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يوقف الكلورامفينيكول الاستطالة رغم توضّع ARNt في الريبوزوم.',
      introDebut: 'يسمح الكلورامفينيكول بتوضّع معقّدات ARNt في الريبوزوم البكتيري، ومع ذلك تتوقّف استطالة السلسلة الببتيدية.',
      problemes: [
        'كيف تنتظم الريبوزومات المتعدّدة (البوليزوم) على خيط ARNm لرفع سرعة تركيب البروتين؟',
        'لماذا يتوقّف تركيب البروتين البكتيري بوجود الكلورامفينيكول رغم توضّع ARNt في الموقعين P وA؟',
        'ما العلاقة بين تتابع القواعد الآزوتية في السلسلة غير المستنسخة وخيط ARNm الناتج؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ دور البوليزوم في مضاعفة الإنتاج ولا يعالج تثبيط الكلورامفينيكول.',
        'مشكل علمي دقيق يبرز استمرار توضّع ARNt ويبحث عن سبب توقّف الربط الببتيدي.',
        'هذا السؤال يخصّ مقارنة سلاسل الاستنساخ وليس آلية الكلورامفينيكول في الترجمة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الاستطالة الطبيعية',
          templateAr: 'في الحالة الطبيعية يحفّز نشاط {{t1}} على مستوى {{t2}} تشكّل رابطة ببتيدية بين الحمض الأميني في الموقع P والحمض القادم في الموقع A.',
        },
        {
          etiquetteBrancheAr: 'بوجود الكلورامفينيكول',
          templateAr: 'بوجود الكلورامفينيكول، يرتبط الدواء بتحت الوحدة الكبرى مثبّطًا هذا النشاط الإنزيمي، فيتوقّف {{t3}} وتنحبس {{t4}} ويتوقّف نمو البكتيريا.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الكلورامفينيكول مضادّ حيوي يعطّل الخطوة التحفيزية لتشكيل الروابط الببتيدية في تحت الوحدة 50S.',
      expectedBlanks: {
        t1: 'u1-chl-w1',
        t2: 'u1-chl-w2',
        t3: 'u1-chl-w3',
        t4: 'u1-chl-w4',
      },
      banqueMots: [
        { id: 'u1-chl-w1', texteAr: 'الببتيديل ترانسفيراز', estPiege: false },
        { id: 'u1-chl-w2', texteAr: 'تحت الوحدة الكبرى 50S', estPiege: false },
        { id: 'u1-chl-w3', texteAr: 'تشكّل الروابط الببتيدية', estPiege: false },
        { id: 'u1-chl-w4', texteAr: 'استطالة السلسلة الببتيدية', estPiege: false },
        { id: 'u1-chl-wt1', texteAr: 'تحت الوحدة الصغرى 30S', estPiege: true, feedbackPiegeAr: 'تشكيل الرابطة الببتيدية يتمّ في تحت الوحدة الكبرى 50S وليس 30S.' },
        { id: 'u1-chl-wt2', texteAr: 'ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'الإنزيم المستهدف في الريبوزوم هو الببتيديل ترانسفيراز لا ARN بوليميراز.' },
        { id: 'u1-chl-wt3', texteAr: 'نضج خيط ARNm', estPiege: true, feedbackPiegeAr: 'العملية المتوقّفة هي الاستطالة الببتيدية في الريبوزوم لا نضج ARNm.' },
      ],
    },
    regleOr: 'تتراسيكلين يغلق الموقع A في 30S؛ كلورامفينيكول يثبّط تشكيل الرابطة الببتيدية في 50S.',
  },

  // 6) syn-u1-ricine (parallel · 9 boîtes)
  {
    id: 'syn-u1-ricine',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'سمّ الريسين وتعطيل تحت الوحدة الكبرى للريبوزوم',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن وظيفة الريبوزوم السليم وتأثير سمّ الريسين على الترجمة.',
      noeudCommun: 'خلايا حقيقية النوى (ARNm ناضج + أحماض أمينية منشّطة)',
      branches: [
        {
          id: 'u1-ric-norm',
          titreAr: 'ريبوزوم سليم (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'سلامة ARNr في تحت الوحدة 60S' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-ric-s1' },
            { kind: 'fixed', texteAr: 'تشكّل البوليزوم واستطالة سريعة' },
            { kind: 'fixed', texteAr: 'إنتاج بروتينات حيوية للخلية' },
          ],
        },
        {
          id: 'u1-ric-tox',
          titreAr: 'بوجود سمّ الريسين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول السلسلة A للريسين للهيولى', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-ric-s2', flecheAvant: 'نزع قاعدة أدينين', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-ric-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-ric-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-ric-s1', texteAr: 'تثبّت عوامل الاستطالة طبيعيًا', estPiege: false },
        { id: 'u1-ric-s2', texteAr: 'تخريب موقع مهمّ في ARNr 28S', estPiege: false },
        { id: 'u1-ric-s3', texteAr: 'تعطيل نهائي لتحت الوحدة 60S', estPiege: false },
        { id: 'u1-ric-s4', texteAr: 'توقّف الترجمة وموت الخلية', estPiege: false },
        { id: 'u1-ric-t1', texteAr: 'توقّف الاستنساخ داخل النواة', estPiege: true, feedbackPiegeAr: 'الريسين يعمل في الهيولى على الريبوزوم ولا يثبّط الاستنساخ النووي.' },
        { id: 'u1-ric-t2', texteAr: 'منع تنشيط الميثيونين بـ ATP', estPiege: true, feedbackPiegeAr: 'الأحماض الأمينية تبقى منشّطة؛ العطب يقع في تحت الوحدة الكبرى 60S.' },
        { id: 'u1-ric-t3', texteAr: 'تحرير سلاسل ببتيدية قصيرة', estPiege: true, feedbackPiegeAr: 'الريسين يعطّل الريبوزوم كلّيًا بتخريب ARNr 28S وليس كالبيروميسين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا توضّح فيه كيف يعطّل سمّ الريسين الريبوزوم ويوقف تركيب البروتين.',
      introDebut: 'الريسين بروتين نباتي شديد السميّة يتكوّن من سلسلتين، تدخل سلسلته A إلى الهيولى فتوقف تركيب البروتين بكمّيات ضئيلة.',
      problemes: [
        'كيف تحدّد بنية جزيئة ARNt قدرتها على التعرّف على الرامزات وحمل الحمض الأميني؟',
        'ما آلية تفكيك المعلومة الوراثية عند غياب النكليوتيدات الريبية الحرّة داخل النواة؟',
        'كيف يؤدّي تأثير السلسلة A لسمّ الريسين على تحت الوحدة الكبرى 60S إلى توقّف الترجمة؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ بنية ARNt ولا يفسّر آلية سمّ الريسين على الريبوزوم.',
        'السؤال يتناول نقص النكليوتيدات في النواة بينما الريسين يعمل في الهيولى.',
        'مشكل علمي دقيق يربط هدف الريسين (تحت الوحدة 60S) بتوقّف الترجمة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الريبوزوم السليم',
          templateAr: 'تتطلّب استطالة السلسلة الببتيدية سلامة {{t1}} داخل تحت الوحدة الكبرى 60S لتمكين تثبّت {{t2}} واستمرار قراءة خيط ARNm.',
        },
        {
          etiquetteBrancheAr: 'بوجود سمّ الريسين',
          templateAr: 'عند دخول {{t3}} للريسين إلى الهيولى، تنزع قاعدة أدينين من ARNr 28S فتعطّل {{t4}} نهائيًا، ممّا يوقف الترجمة ويؤدّي إلى هلاك الخلية.',
        },
      ],
      conclusionTemplateAr: 'وهكذا يُثبت تأثير الريسين أنّ سلامة الـ ARNr الريبوزومي شرط أساسي لاستمرار الترجمة.',
      expectedBlanks: {
        t1: 'u1-ric-w1',
        t2: 'u1-ric-w2',
        t3: 'u1-ric-w3',
        t4: 'u1-ric-w4',
      },
      banqueMots: [
        { id: 'u1-ric-w1', texteAr: 'ARNr 28S', estPiege: false },
        { id: 'u1-ric-w2', texteAr: 'عوامل الاستطالة', estPiege: false },
        { id: 'u1-ric-w3', texteAr: 'السلسلة A', estPiege: false },
        { id: 'u1-ric-w4', texteAr: 'تحت الوحدة الكبرى 60S', estPiege: false },
        { id: 'u1-ric-wt1', texteAr: 'إنزيم ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'الهدف الجزيئي للريسين هو ARNr 28S في الريبوزوم لا إنزيم الاستنساخ.' },
        { id: 'u1-ric-wt2', texteAr: 'الثقوب النووية', estPiege: true, feedbackPiegeAr: 'تبقى الثقوب النووية وخروج ARNm سليمين؛ التعطيل يقع في الهيولى.' },
        { id: 'u1-ric-wt3', texteAr: 'جزيئة الـ ADN النووي', estPiege: true, feedbackPiegeAr: 'الريسين لا يخترق النواة ولا يغيّر الـ ADN؛ بل يعطّل تحت الوحدة 60S.' },
      ],
    },
    regleOr: 'جزيئة ريسين واحدة تعطّل آلاف الريبوزومات لأنّها تعمل كإنزيم يخرّب ARNr 28S في 60S.',
  },

  // 7) syn-u1-activation-aa (compartments · 8 boîtes)
  {
    id: 'syn-u1-activation-aa',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'تنشيط الأحماض الأمينية ودقّة الترجمة',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية تنشيط الأحماض الأمينية ودورها في دقّة الترجمة.',
      lienEntreCompartiments: 'انتقال معقّد ARNt-حمض أميني نحو الريبوزوم',
      branches: [
        {
          id: 'u1-act-step1',
          titreAr: 'المرحلة 1 : تنشيط الأحماض الأمينية',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'حمض أميني حرّ + ARNt نوعي + ATP' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-act-s1', flecheAvant: 'موقعان نوعيان' },
            { kind: 'fixed', texteAr: 'إماهة ATP إلى AMP + PPi' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-act-s2', flecheAvant: 'رابطة غنية بالطاقة' },
          ],
        },
        {
          id: 'u1-act-step2',
          titreAr: 'المرحلة 2 : القراءة الدقيقة في الريبوزوم',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول المعقّد إلى الموقع A' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-act-s3', flecheAvant: 'تكامل قواعد' },
            { kind: 'fixed', texteAr: 'دمج الحمض في موضعه الصحيح' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-act-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-act-s1', texteAr: 'تثبّت على إنزيم التنشيط النوعي', estPiege: false },
        { id: 'u1-act-s2', texteAr: 'تشكّل معقّد ARNt-حمض أميني', estPiege: false },
        { id: 'u1-act-s3', texteAr: 'تطابق رامزة ARNm ومضاد الرامزة', estPiege: false },
        { id: 'u1-act-s4', texteAr: 'ضمان تسلسل أميني دقيق للوظيفة', estPiege: false },
        { id: 'u1-act-t1', texteAr: 'ربط عشوائي دون استهلاك ATP', estPiege: true, feedbackPiegeAr: 'تنشيط الأحماض الأمينية تفاعل نوعي جدًا ويستهلك طاقة إماهة ATP.' },
        { id: 'u1-act-t2', texteAr: 'حدوث التنشيط داخل النواة', estPiege: true, feedbackPiegeAr: 'تنشيط الأحماض الأمينية يحدث في الهيولى بإنزيمات أمينوأسيل-ARNt سينتيتاز.' },
        { id: 'u1-act-t3', texteAr: 'تعرّف الريبوزوم على نوع الحمض', estPiege: true, feedbackPiegeAr: 'الريبوزوم يتعرّف على مضاد الرامزة في ARNt لا على نوع الحمض الأميني المحمول.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تبيّن فيه كيف يضمن تنشيط الأحماض الأمينية دقّة ترجمة المعلومة الوراثية.',
      introDebut: 'تتطلّب ترجمة ARNm إلى بروتين سليم ربط كلّ حمض أميني بناقله الخاصّ قبل بلوغه الريبوزوم في الهيولى.',
      problemes: [
        'كيف تسمح آلية تنشيط الأحماض الأمينية وارتباطها بـ ARNt بضمان دقّة الترجمة في الريبوزوم؟',
        'كيف يوقف المضاد الحيوي التتراسيكلين استطالة السلسلة الببتيدية في الريبوزوم البكتيري؟',
        'ما هي مراحل استنساخ المورّثة إلى خيط ARNm داخل النواة بإنزيم ARN بوليميراز؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط خطوة التنشيط بدقّة قراءة الرامزات في الريبوزوم.',
        'السؤال يتحدّث عن تثبيط دوائي خارج موضوع تنشيط الأحماض الأمينية.',
        'السؤال يخصّ الاستنساخ النووي وليس مرحلة التنشيط والترجمة الهيولية.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المرحلة 1 : تنشيط الأحماض الأمينية',
          templateAr: 'في الهيولى يثبّت {{t1}} الحمض الأميني الخاصّ به و{{t2}} الموافق، ويستعمل طاقة إماهة {{t3}} لتشكيل رابطة غنية بالطاقة تُنتج معقّدًا منشّطًا.',
        },
        {
          etiquetteBrancheAr: 'المرحلة 2 : القراءة في الريبوزوم',
          templateAr: 'عند وصول المعقّد إلى الريبوزوم، يرتبط {{t4}} برامزة ARNm المكمّلة له فيُدمَج الحمض الأميني بدقّة في السلسلة الببتيدية دون خطأ.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ دقّة الترجمة تقوم على التخصّص المزدوج لإنزيم التنشيط وتكامل الرامزة مع مضادّها.',
      expectedBlanks: {
        t1: 'u1-act-w1',
        t2: 'u1-act-w2',
        t3: 'u1-act-w3',
        t4: 'u1-act-w4',
      },
      banqueMots: [
        { id: 'u1-act-w1', texteAr: 'إنزيم التنشيط النوعي', estPiege: false },
        { id: 'u1-act-w2', texteAr: 'الـ ARNt', estPiege: false },
        { id: 'u1-act-w3', texteAr: 'جزيئة ATP', estPiege: false },
        { id: 'u1-act-w4', texteAr: 'مضاد الرامزة', estPiege: false },
        { id: 'u1-act-wt1', texteAr: 'إنزيم ARN بوليميراز', estPiege: true, feedbackPiegeAr: 'إنزيم التنشيط هو أمينوأسيل-ARNt سينتيتاز وليس ARN بوليميراز.' },
        { id: 'u1-act-wt2', texteAr: 'الـ ARNr', estPiege: true, feedbackPiegeAr: 'الناقل الذي يرتبط بالحمض الأميني هو ARNt وليس ARNr الريبوزومي.' },
        { id: 'u1-act-wt3', texteAr: 'رامزة التوقّف', estPiege: true, feedbackPiegeAr: 'التطابق مع رامزة ARNm يتمّ عبر مضاد الرامزة المحمول على ARNt.' },
      ],
    },
    regleOr: 'الريبوزوم لا يفحص الحمض الأميني بل مضاد الرامزة؛ لذا يضمن إنزيم التنشيط وحده مطابقة الحمض لـ ARNt.',
  },

  // 8) syn-u1-maturation-arnm (compartments · 8 boîtes)
  {
    id: 'syn-u1-maturation-arnm',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'نضج الـ ARNm قبل الرسول عند حقيقيات النوى',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح استنساخ ونضج الـ ARNm قبل الرسول وترجمته عند حقيقيات النوى.',
      lienEntreCompartiments: 'خروج ARNm الناضج عبر الثقوب النووية',
      branches: [
        {
          id: 'u1-mat-nuc',
          titreAr: 'النواة : استنساخ ثمّ نضج ARNm',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'مورّثة متقطّعة (إكسونات وإنترونات)' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-mat-s1', flecheAvant: 'ARN بوليميراز' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-mat-s2', flecheAvant: 'تعديل ما بعد النسخ' },
            { kind: 'fixed', texteAr: 'ARNm ناضج أقصر طولًا' },
          ],
        },
        {
          id: 'u1-mat-cyt',
          titreAr: 'الهيولى : ترجمة ARNm الناضج',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبّت الريبوزوم عند AUG' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-mat-s3' },
            { kind: 'fixed', texteAr: 'تشكّل سلسلة ببتيدية موافقة' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-mat-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-mat-s1', texteAr: 'تركيب ARNm قبل الرسول', estPiege: false },
        { id: 'u1-mat-s2', texteAr: 'حذف الإنترونات وربط الإكسونات', estPiege: false },
        { id: 'u1-mat-s3', texteAr: 'ترجمة القطع الدالّة (الإكسونات)', estPiege: false },
        { id: 'u1-mat-s4', texteAr: 'بروتين قصير يوافق الإكسونات', estPiege: false },
        { id: 'u1-mat-t1', texteAr: 'حذف الإكسونات وإبقاء الإنترونات', estPiege: true, feedbackPiegeAr: 'العكس: الإنترونات (غير الدالّة) هي التي تُحذف وتُربط الإكسونات الدالّة.' },
        { id: 'u1-mat-t2', texteAr: 'نضج ARNm داخل الريبوزوم بالهيولى', estPiege: true, feedbackPiegeAr: 'نضج الـ ARNm قبل الرسول يتمّ داخل النواة قبل خروجه نحو الهيولى.' },
        { id: 'u1-mat-t3', texteAr: 'تساوي طول ADN وARNm الناضج', estPiege: true, feedbackPiegeAr: 'حذف الإنترونات يجعل ARNm الناضج أقصر بوضوح من المورّثة الأصلية.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه سبب قصر ARNm الناضج مقارنةً بالمورّثة عند حقيقيات النوى.',
      introDebut: 'يُظهر التهجين الجزيئي بين ADN المورّثة وARNm الهيولي عند حقيقيات النوى تشكّل عُرى غير مهجّنة تدلّ على قصر النسخة الهيولية.',
      problemes: [
        'لماذا يكون ARNm الهيولي أقصر من المورّثة عند حقيقيات النوى وكيف ينعكس ذلك على البروتين؟',
        'كيف يتدخّل إنزيم أمينوأسيل-ARNt سينتيتاز في ربط الأحماض الأمينية بنواقلها في الهيولى؟',
        'لماذا يتوقّف تركيب البروتين عند إضافة المضادّ الحيوي الريفامبيسين للوسط البكتيري؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يربط ظاهرة قصر ARNm الناضج بالنضج النووي وانعكاسه على الترجمة.',
        'السؤال يخصّ تنشيط الأحماض الأمينية ولا يفسّر قصر ARNm مقارنةً بالمورّثة.',
        'السؤال يتناول تثبيط الاستنساخ بالريفامبيسين خارج سياق نضج ARNm.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النواة : الاستنساخ والنضج',
          templateAr: 'تُستنسخ المورّثة المتقطّعة أولًا إلى {{t1}} يماثلها طولًا، ثمّ يخضع داخل النواة لعملية نضج تُحذَف فيها القطع غير الدالّة ({{t2}}) وتُربَط القطع الدالّة ({{t3}}).',
        },
        {
          etiquetteBrancheAr: 'الهيولى : ترجمة ARNm الناضج',
          templateAr: 'يخرج {{t4}} الأقصر عبر الثقوب النووية نحو الهيولى، فتترجم الريبوزومات رامزاته الدالّة لإنتاج بروتين يطابق طوله مجموع الإكسونات المربوطة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ نضج ARNm في النواة بحذف الإنترونات يفسّر قصره مقارنةً بالمورّثة ويحدّد طول البروتين.',
      expectedBlanks: {
        t1: 'u1-mat-w1',
        t2: 'u1-mat-w2',
        t3: 'u1-mat-w3',
        t4: 'u1-mat-w4',
      },
      banqueMots: [
        { id: 'u1-mat-w1', texteAr: 'ARNm قبل الرسول', estPiege: false },
        { id: 'u1-mat-w2', texteAr: 'الإنترونات', estPiege: false },
        { id: 'u1-mat-w3', texteAr: 'الإكسونات', estPiege: false },
        { id: 'u1-mat-w4', texteAr: 'الـ ARNm الناضج', estPiege: false },
        { id: 'u1-mat-wt1', texteAr: 'الـ ARNt الناقل', estPiege: true, feedbackPiegeAr: 'الناتج المباشر للاستنساخ قبل النضج هو ARNm قبل الرسول لا ARNt.' },
        { id: 'u1-mat-wt2', texteAr: 'رامزات التوقّف', estPiege: true, feedbackPiegeAr: 'القطع غير الدالّة المحذوفة أثناء النضج هي الإنترونات وليست رامزات التوقّف.' },
        { id: 'u1-mat-wt3', texteAr: 'تحت الوحدة الكبرى', estPiege: true, feedbackPiegeAr: 'الذي يخرج عبر الثقوب النووية ليُترجم هو ARNm الناضج.' },
      ],
    },
    regleOr: 'العُرى غير المهجّنة في التهجين ADN/ARNm = إنترونات حُذفت أثناء النضج داخل النواة.',
  },

  // 9) syn-u1-mutation-non-sens (parallel · 9 boîtes)
  {
    id: 'syn-u1-mutation-non-sens',
    unitId: 'u1',
    uniteLabel: 'تركيب البروتين',
    titreCourt: 'الطفرة غير المعبّرة وظهور رامزة توقّف مبكّرة',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن التعبير المورّثي العادي وتأثير طفرة استبدال غير معبّرة.',
      noeudCommun: 'استنساخ المورّثة في النواة ← ترجمة في الهيولى',
      branches: [
        {
          id: 'u1-mut-norm',
          titreAr: 'مورّثة طبيعية',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'رامزة عادية مشفّرة لحمض أميني' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u1-mut-s1' },
            { kind: 'fixed', texteAr: 'توقّف الترجمة عند النهاية العادية' },
            { kind: 'fixed', texteAr: 'بروتين كامل وبنية وظيفية' },
          ],
        },
        {
          id: 'u1-mut-err',
          titreAr: 'طفرة غير معبّرة (استبدال)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'استبدال نكليوتيدة في المورّثة', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u1-mut-s2', flecheAvant: 'استنساخ ARNm طافر', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u1-mut-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u1-mut-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u1-mut-s1', texteAr: 'استطالة كاملة للسلسلة الببتيدية', estPiege: false },
        { id: 'u1-mut-s2', texteAr: 'ظهور رامزة توقّف مبكّرة UAA', estPiege: false },
        { id: 'u1-mut-s3', texteAr: 'توقّف مبكّر للترجمة بالريبوزوم', estPiege: false },
        { id: 'u1-mut-s4', texteAr: 'بروتين مبتور غير وظيفي', estPiege: false },
        { id: 'u1-mut-t1', texteAr: 'توقّف الاستنساخ عند موضع الطفرة', estPiege: true, feedbackPiegeAr: 'إنزيم ARN بوليميراز يستنسخ المورّثة كاملةً؛ التوقّف المبكّر يقع أثناء الترجمة.' },
        { id: 'u1-mut-t2', texteAr: 'دمج نفس الحمض الأميني بالطفرة', estPiege: true, feedbackPiegeAr: 'دمج نفس الحمض الأميني يميّز الطفرة الصامتة لا الطفرة غير المعبّرة.' },
        { id: 'u1-mut-t3', texteAr: 'تغيير حمض واحد بنفس الطول', estPiege: true, feedbackPiegeAr: 'بقاء نفس الطول يميّز الطفرة ذات المعنى الخاطئ، أمّا غير المعبّرة فتقصّر البروتين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه كيف يؤدّي استبدال نكليوتيدة واحدة إلى إنتاج بروتين مبتور غير وظيفي.',
      introDebut: 'تؤدّي بعض الطفرات النقطية بالاستبدال على مستوى المورّثة إلى إنتاج بروتين قصير فاقد للوظيفة رغم استمرار الاستنساخ طبيعيًا.',
      problemes: [
        'ما دور الثقوب النووية والريبوزومات الحرّة في نقل المعلومة الوراثية نحو الهيولى؟',
        'كيف يفسّر مبدأ ترادف الشفرة الوراثية عدم تغيّر البروتين في حالة الطفرة الصامتة؟',
        'كيف يؤدّي استبدال نكليوتيدة واحدة في المورّثة إلى إنهاء مبكّر للترجمة وإنتاج بروتين مبتور؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال وصفي حول النقل والريبوزومات ولا يفسّر سبب بتر البروتين بالطفرة.',
        'الطفرة الصامتة تحافظ على البروتين كاملًا، بينما النصّ يفسّر البروتين المبتور.',
        'مشكل علمي دقيق يربط الاستبدال النكليوتيدي بالإنهاء المبكّر للترجمة وبتر البروتين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'المورّثة الطبيعية',
          templateAr: 'في الحالة الطبيعية يُترجَم كلّ ثلاثي نكليوتيدات على ARNm إلى حمض أميني محدّد فتستمرّ {{t1}} حتى رامزة التوقّف النهائية لإنتاج بروتين كامل.',
        },
        {
          etiquetteBrancheAr: 'الطفرة غير المعبّرة',
          templateAr: 'عند حدوث {{t2}} تُحوّل رامزة عادية إلى {{t3}} (مثل UAA أو UAG)، يتوقّف الريبوزوم مبكّرًا فتنتج سلسلة ببتيدية ناقصة تعطي {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ ظهور رامزة توقّف مبكّرة يوقف الترجمة قبل إتمامها فيُفقد البروتين بنيته ووظيفته.',
      expectedBlanks: {
        t1: 'u1-mut-w1',
        t2: 'u1-mut-w2',
        t3: 'u1-mut-w3',
        t4: 'u1-mut-w4',
      },
      banqueMots: [
        { id: 'u1-mut-w1', texteAr: 'استطالة السلسلة الببتيدية', estPiege: false },
        { id: 'u1-mut-w2', texteAr: 'طفرة غير معبّرة', estPiege: false },
        { id: 'u1-mut-w3', texteAr: 'رامزة توقّف مبكّرة', estPiege: false },
        { id: 'u1-mut-w4', texteAr: 'بروتينًا مبتورًا غير وظيفي', estPiege: false },
        { id: 'u1-mut-wt1', texteAr: 'طفرة صامتة', estPiege: true, feedbackPiegeAr: 'الطفرة الصامتة لا تغيّر تسلسل الأحماض الأمينية ولا توقف الترجمة مبكّرًا.' },
        { id: 'u1-mut-wt2', texteAr: 'رامزة البدء AUG', estPiege: true, feedbackPiegeAr: 'إنهاء الترجمة المبكّر ينتج عن ظهور رامزة توقّف (UAA/UAG/UGA) لا AUG.' },
        { id: 'u1-mut-wt3', texteAr: 'توقّف الاستنساخ النووي', estPiege: true, feedbackPiegeAr: 'الاستنساخ يكتمل طبيعيًا والخلل يظهر في قراءة الرامزة أثناء الترجمة.' },
      ],
    },
    regleOr: 'طفرة غير معبّرة ← رامزة توقّف مبكّرة في ARNm ← استنساخ كامل لكن ترجمة مبتورة وبروتين قصير.',
  },
];
