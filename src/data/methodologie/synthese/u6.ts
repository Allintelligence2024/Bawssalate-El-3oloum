// src/data/methodologie/synthese/u6.ts
// تحدّيات الوحدة U6 «التركيب الضوئي» لـ Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (10/10).
// مطابقة للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../../components/methodologie/syntheseEngine';

export const SYNTHESE_U6_DEFIS: readonly DefiSynthese[] = [
  // ── U6 · التركيب الضوئي (compartments) ─────────────────────────────────────
  {
    id: 'syn-u6-photosynthese',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'تكامل الكيميوضوئية وحلقة كالفن',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يوضّح تكامل المرحلتين الكيميوضوئية والكيميوحيوية في الصانعة.',
      lienEntreCompartiments: 'ATP + NADPH,H⁺ ⇄ ADP+Pi + NADP⁺',
      branches: [
        {
          id: 'u6-thylakoide',
          titreAr: 'غشاء التيلاكويد : كيميوضوئية',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'امتصاص الضوء في PSII وPSI' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-sc1', flecheAvant: 'أكسدة H₂O' },
            { kind: 'fixed', texteAr: 'تدرّج H⁺ في التجويف', flecheAvant: 'نقل الإلكترونات' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-sc2', flecheAvant: 'ATP سنتاز' },
          ],
        },
        {
          id: 'u6-stroma',
          titreAr: 'الحشوة : حلقة كالفن',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'تثبيت CO₂ على RuBP', flecheAvant: 'إنزيم Rubisco' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-sc3' },
            { kind: 'fixed', texteAr: 'تشكّل سكريات ثلاثية', flecheAvant: 'استهلاك ATP' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-sc4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-sc1', texteAr: 'انطلاق O₂ وإرجاع NADP⁺', estPiege: false },
        { id: 'u6-sc2', texteAr: 'إنتاج ATP وNADPH,H⁺', estPiege: false },
        { id: 'u6-sc3', texteAr: 'إرجاع APG بـ NADPH,H⁺', estPiege: false },
        { id: 'u6-sc4', texteAr: 'تجديد RuBP وتركيب سكر', estPiege: false },
        {
          id: 'u6-st1',
          texteAr: 'إنتاج NADH,H⁺ في التيلاكويد',
          estPiege: true,
          feedbackPiegeAr: 'المرافق المُرجَع في التركيب الضوئي هو NADPH,H⁺ وليس NADH,H⁺.',
        },
        {
          id: 'u6-st2',
          texteAr: 'انطلاق O₂ من تفكيك CO₂',
          estPiege: true,
          feedbackPiegeAr: 'مصدر O₂ المنطلق هو التحلّل الضوئي للماء H₂O وليس CO₂.',
        },
        {
          id: 'u6-st3',
          texteAr: 'دورة كريبس داخل الحشوة',
          estPiege: true,
          feedbackPiegeAr: 'دورة كريبس تقع في المادة الأساسية للميتوكوندري لا حشوة الصانعة.',
        },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه التكامل بين المرحلة الكيميوضوئية وحلقة كالفن.',
      introDebut: 'تحوّل الصانعة الخضراء الطاقة الضوئية إلى طاقة كيميائية مخزّنة في المادة العضوية عبر مرحلتين متكاملتين.',
      problemes: [
        'كيف تتكامل المرحلة الكيميوضوئية وحلقة كالفن لتركيب المادة العضوية في الصانعة؟',
        'ما هو طيف امتصاص الأصبغة اليخضورية للأشعّة الضوئية المختلفة بالورقة؟',
        'كيف يتمّ التحلّل الضوئي للماء وانطلاق O₂ داخل تجويف التيلاكويد؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يعالج تكامل المرحلتين والمقرّين داخل الصانعة.',
        'سؤال عن طيف الامتصاص الضوئي وليس عن تكامل المرحلتين في الصانعة.',
        'سؤال جزئي يقتصر على المرحلة الكيميوضوئية ويهمل حلقة كالفن.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'غشاء التيلاكويد',
          templateAr: 'عند الإضاءة يُؤكسَد الماء فينطلق {{t1}} وتنتقل الإلكترونات لإرجاع NADP⁺ إلى {{t2}}، بينما يُستعمل تدرّج H⁺ في تركيب ATP عبر إنزيم ATP سنتاز.',
        },
        {
          etiquetteBrancheAr: 'الحشوة : حلقة كالفن',
          templateAr: 'في الحشوة يثبّت إنزيم {{t3}} غاز CO₂ على RuBP لإنتاج APG، ثمّ يُرجَع هذا المركّب باستهلاك ATP وNADPH,H⁺ لتركيب المادة العضوية وتجديد {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'وبذلك تعود النواقل المؤكسدة ADP+Pi وNADP⁺ إلى التيلاكويد لضمان استمرار الدورة الضوئية.',
      expectedBlanks: {
        t1: 'u6-tc1',
        t2: 'u6-tc2',
        t3: 'u6-tc3',
        t4: 'u6-tc4',
      },
      banqueMots: [
        { id: 'u6-tc1', texteAr: 'O₂', estPiege: false },
        { id: 'u6-tc2', texteAr: 'NADPH,H⁺', estPiege: false },
        { id: 'u6-tc3', texteAr: 'Rubisco', estPiege: false },
        { id: 'u6-tc4', texteAr: 'RuBP', estPiege: false },
        {
          id: 'u6-tt1',
          texteAr: 'NADH,H⁺',
          estPiege: true,
          feedbackPiegeAr: 'في التركيب الضوئي المرافق المُرجَع هو NADPH,H⁺ وليس NADH,H⁺.',
        },
        {
          id: 'u6-tt2',
          texteAr: 'FADH₂',
          estPiege: true,
          feedbackPiegeAr: 'FADH₂ مرافق مُرجَع خاصّ بالتنفّس الخلوي في الميتوكوندري.',
        },
        {
          id: 'u6-tt3',
          texteAr: 'APG',
          estPiege: true,
          feedbackPiegeAr: 'مركّب APG ناتج تثبيت CO₂ وليس الإنزيم المثبّت (Rubisco).',
        },
      ],
    },
    regleOr: 'التيلاكويد ينتج ATP وNADPH,H⁺ وO₂؛ الحشوة تستهلكهما في حلقة كالفن لتركيب السكر.',
  },

  // 1) syn-u6-photolyse-hill (compartments · 8 boîtes)
  {
    id: 'syn-u6-photolyse-hill',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'تجربة هيل والتحلّل الضوئي للماء',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن شروط انطلاق O₂ وأكسدة الماء في تجربة هيل.',
      lienEntreCompartiments: 'انتقال الإلكترونات نحو المستقبل',
      branches: [
        {
          id: 'u6-hil-wat',
          titreAr: 'التحلّل الضوئي للماء (PSII)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'تيلاكويدات معزولة مضاءة + H₂O' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-hil-s1', flecheAvant: 'إثارة PSII' },
            { kind: 'fixed', texteAr: 'تحرير 2H⁺ و2e⁻ في التجويف' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-hil-s2' },
          ],
        },
        {
          id: 'u6-hil-acc',
          titreAr: 'دور المستقبل النهائي للإلكترونات',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'وجود كاشف هيل Fe³⁺ أو NADP⁺' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-hil-s3', flecheAvant: 'استقبال e⁻' },
            { kind: 'fixed', texteAr: 'استمرار أكسدة الماء وانطلاق O₂' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-hil-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-hil-s1', texteAr: 'أكسدة ضوئية لجزيئة الماء', estPiege: false },
        { id: 'u6-hil-s2', texteAr: 'انطلاق غاز O₂ من الماء', estPiege: false },
        { id: 'u6-hil-s3', texteAr: 'إرجاع المستقبل (Fe²⁺ / NADPH,H⁺)', estPiege: false },
        { id: 'u6-hil-s4', texteAr: 'توقّف O₂ عند غياب المستقبل', estPiege: false },
        { id: 'u6-hil-t1', texteAr: 'انطلاق O₂ من تفكيك غاز CO₂', estPiege: true, feedbackPiegeAr: 'أثبتت تجربة هيل والنظير ¹⁸O أنّ مصدر O₂ المنطلق هو الماء H₂O لا CO₂.' },
        { id: 'u6-hil-t2', texteAr: 'انطلاق O₂ في الظلام بكاشف هيل', estPiege: true, feedbackPiegeAr: 'انطلاق O₂ يشترط وجود الضوء ومستقبل إلكترونات معًا.' },
        { id: 'u6-hil-t3', texteAr: 'إنتاج NADH,H⁺ في غشاء التيلاكويد', estPiege: true, feedbackPiegeAr: 'المستقبل الطبيعي في الصانعة الخضراء هو NADP⁺ الذي يُرجع إلى NADPH,H⁺.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه شروط انطلاق O₂ ومصدره انطلاقًا من نتائج تجربة هيل.',
      introDebut: 'أجرى العالم هيل تجارب على معلّق صانعات خضراء معزولة في وسط خالٍ من CO₂ لتحديد الشروط الحقيقية لانطلاق غاز الأكسجين.',
      problemes: [
        'ما مصدر غاز O₂ المنطلق في التركيب الضوئي وما الشروط اللازمة لاستمراره؟',
        'كيف يثبّت إنزيم الروبيسكو غاز CO₂ على مركّب RuBP داخل الحشوة؟',
        'لماذا يتوقّف إنتاج ATP عند اختفاء تدرّج البروتونات H⁺ عبر التيلاكويد؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي مصدر O₂ (الماء) وشروط انطلاقه (الضوء ومستقبل الإلكترونات).',
        'السؤال يخصّ حلقة كالفن في الحشوة ولا يعالج شروط تجربة هيل.',
        'السؤال يخصّ الفسفرة الضوئية وATP سنتاز خارج موضوع تجربة هيل.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التحلّل الضوئي للماء',
          templateAr: 'في وجود الضوء تخضع جزيئات الماء في غشاء التيلاكويد لظاهرة {{t1}} عند النظام الضوئي PSII، فتتحرّر إلكترونات وبروتونات H⁺ وينطلق {{t2}} حتى في غياب CO₂.',
        },
        {
          etiquetteBrancheAr: 'دور مستقبل الإلكترونات',
          templateAr: 'لا يستمرّ هذا التفاعل إلّا بتوفّر {{t3}} (مثل كاشف هيل Fe³⁺ تجريبيًا أو NADP⁺ طبيعيًا) الذي يستقبل الإلكترونات ويخضع لعملية {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ مصدر O₂ هو أكسدة الماء ضوئيًا، ويشترط ذلك الضوء ووجود مستقبل إلكترونات مؤكسد.',
      expectedBlanks: {
        t1: 'u6-hil-w1',
        t2: 'u6-hil-w2',
        t3: 'u6-hil-w3',
        t4: 'u6-hil-w4',
      },
      banqueMots: [
        { id: 'u6-hil-w1', texteAr: 'الأكسدة الضوئية', estPiege: false },
        { id: 'u6-hil-w2', texteAr: 'غاز O₂', estPiege: false },
        { id: 'u6-hil-w3', texteAr: 'مستقبل إلكترونات', estPiege: false },
        { id: 'u6-hil-w4', texteAr: 'الإرجاع', estPiege: false },
        { id: 'u6-hil-wt1', texteAr: 'تثبيت CO₂', estPiege: true, feedbackPiegeAr: 'في تجربة هيل ينطلق O₂ بغياب CO₂ نتيجة الأكسدة الضوئية للماء.' },
        { id: 'u6-hil-wt2', texteAr: 'إنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'استمرار انطلاق O₂ في تجربة هيل يشترط مستقبل إلكترونات (Fe³⁺ أو NADP⁺).' },
        { id: 'u6-hil-wt3', texteAr: 'الفسفرة التأكسدية', estPiege: true, feedbackPiegeAr: 'تحوّل Fe³⁺ إلى Fe²⁺ أو NADP⁺ إلى NADPH,H⁺ باكتساب الإلكترونات هو تفاعل إرجاع.' },
      ],
    },
    regleOr: 'شرطا تجربة هيل لانطلاق O₂: الضوء + مستقبل إلكترونات مؤكسد (Fe³⁺ أو NADP⁺)؛ مصدر O₂ هو الماء لا CO₂.',
  },

  // 2) syn-u6-chaine-electrons-ps (compartments · 8 boîtes)
  {
    id: 'syn-u6-chaine-electrons-ps',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'الأنظمة الضوئية PSII وPSI وسلسلة نقل الإلكترونات',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن مسار الإلكترونات عبر PSII وPSI حتى إرجاع NADP⁺ في التيلاكويد.',
      lienEntreCompartiments: 'انتقال e⁻ تلقائيًا عبر النواقل T1-T2-T3',
      branches: [
        {
          id: 'u6-ps-ii',
          titreAr: 'النظام الضوئي الثاني (PSII)',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'التقاط الفوتونات بمركز التفاعل P680' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-ps-s1', flecheAvant: 'أكسدة P680' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-ps-s2' },
            { kind: 'fixed', texteAr: 'نقل الإلكترونات نحو المعقّد T2' },
          ],
        },
        {
          id: 'u6-ps-i',
          titreAr: 'النظام الضوئي الأوّل (PSI) وإرجاع NADP⁺',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'إثارة مركز التفاعل P700 بالضوء' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-ps-s3', flecheAvant: 'تلقّي e⁻ من PSII' },
            { kind: 'fixed', texteAr: 'مرور e⁻ عبر T′1 نحو الإنزيم T′2' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-ps-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-ps-s1', texteAr: 'تحرير 2e⁻ نحو السلسلة التركيبية', estPiege: false },
        { id: 'u6-ps-s2', texteAr: 'تعويض e⁻ بأكسدة الماء (H₂O)', estPiege: false },
        { id: 'u6-ps-s3', texteAr: 'استرجاع استقرار P700 المؤكسد', estPiege: false },
        { id: 'u6-ps-s4', texteAr: 'إرجاع NADP⁺ إلى NADPH,H⁺', estPiege: false },
        { id: 'u6-ps-t1', texteAr: 'أكسدة الماء على مستوى PSI', estPiege: true, feedbackPiegeAr: 'التحلّل الضوئي للماء وتعويض الإلكترونات يحدثان على مستوى PSII لا PSI.' },
        { id: 'u6-ps-t2', texteAr: 'انتقال e⁻ من كمون مرتفع لمنخفض', estPiege: true, feedbackPiegeAr: 'الإلكترونات تنتقل تلقائيًا من كمون أكسدة-إرجاع منخفض نحو كمون مرتفع.' },
        { id: 'u6-ps-t3', texteAr: 'تشكّل NADH,H⁺ في نهاية PSI', estPiege: true, feedbackPiegeAr: 'المستقبل النهائي في الصانعة الخضراء هو NADP⁺ ليعطي NADPH,H⁺.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف ينقل النظامان الضوئيان الإلكترونات من الماء إلى NADP⁺.',
      introDebut: 'يحوي غشاء التيلاكويد نظامين ضوئيين وسلسلة نواقل متدرّجة في كمون الأكسدة-الإرجاع تؤمّن تدفّق الإلكترونات تحت الإضاءة.',
      problemes: [
        'لماذا تنخفض شدّة التركيب الضوئي بشدّة عند إضاءة الورقة بالأشعّة الخضراء؟',
        'كيف يتكامل النظامان الضوئيان PSII وPSI في نقل الإلكترونات لإرجاع NADP⁺؟',
        'كيف يتغيّر تركيز كلّ من APG وRuBP عند إيقاف ضخّ CO₂ تحت الإضاءة؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ طيف امتصاص الأصبغة ولا يشرح مسار الإلكترونات عبر PSII وPSI.',
        'مشكل علمي دقيق يجمع دور النظامين الضوئيين وسلسلة النواقل في إرجاع NADP⁺.',
        'السؤال يخصّ التجارب التبادلية لـ APG وRuBP في حلقة كالفن.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النظام الضوئي الثاني (PSII)',
          templateAr: 'عند امتصاص الفوتونات يتأكسد مركز التفاعل {{t1}} محرّرًا إلكترونات تنتقل عبر السلسلة التركيبية، ويعوّض فقدها من {{t2}} مع انطلاق غاز O₂.',
        },
        {
          etiquetteBrancheAr: 'النظام الضوئي الأوّل (PSI) وإرجاع NADP⁺',
          templateAr: 'بالتوازي يُثار مركز التفاعل {{t3}} فيحيل إلكتروناته نحو النواقل النهائية لعملية {{t4}} إلى NADPH,H⁺، بينما يسترجع استقراره من الإلكترونات القادمة من PSII.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تدفّق الإلكترونات وفق تزايد كمون الأكسدة-الإرجاع يحوّل الطاقة الضوئية إلى قوّة مُرجِعة NADPH,H⁺.',
      expectedBlanks: {
        t1: 'u6-ps-w1',
        t2: 'u6-ps-w2',
        t3: 'u6-ps-w3',
        t4: 'u6-ps-w4',
      },
      banqueMots: [
        { id: 'u6-ps-w1', texteAr: 'P680 في PSII', estPiege: false },
        { id: 'u6-ps-w2', texteAr: 'أكسدة الماء', estPiege: false },
        { id: 'u6-ps-w3', texteAr: 'P700 في PSI', estPiege: false },
        { id: 'u6-ps-w4', texteAr: 'إرجاع NADP⁺', estPiege: false },
        { id: 'u6-ps-wt1', texteAr: 'إنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'مركز التفاعل الذي يعوّض إلكتروناته من أكسدة الماء هو P680 في PSII.' },
        { id: 'u6-ps-wt2', texteAr: 'تثبيت CO₂', estPiege: true, feedbackPiegeAr: 'نهاية سلسلة نقل الإلكترونات في التيلاكويد تُخصّص لإرجاع NADP⁺ إلى NADPH,H⁺.' },
        { id: 'u6-ps-wt3', texteAr: 'مضخّة Na⁺/K⁺', estPiege: true, feedbackPiegeAr: 'النقل هنا إلكتروني عبر الأنظمة الضوئية في غشاء التيلاكويد.' },
      ],
    },
    regleOr: 'الماء يعوّض PSII (P680) ← نواقل ← يعوّض PSI (P700) ← يُرجِع NADP⁺ إلى NADPH,H⁺.',
  },

  // 3) syn-u6-gradient-h-atp (compartments · 8 boîtes)
  {
    id: 'syn-u6-gradient-h-atp',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'تدرّج البروتونات H⁺ والفسفرة الضوئية بـ ATP سنتاز',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن آلية تشكّل تدرّج H⁺ وتركيب ATP عبر الكريات المذنّبة في التيلاكويد.',
      lienEntreCompartiments: 'تراكم H⁺ بالتجويف ← pH التجويف أقلّ من pH الحشوة',
      branches: [
        {
          id: 'u6-atp-grad',
          titreAr: 'بناء تدرّج البروتونات H⁺',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'أكسدة H₂O تطرح H⁺ داخل التجويف' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-atp-s1', flecheAvant: 'طاقة نقل e⁻' },
            { kind: 'fixed', texteAr: 'استهلاك H⁺ بالحشوة لإرجاع NADP⁺' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-atp-s2' },
          ],
        },
        {
          id: 'u6-atp-syn',
          titreAr: 'الفسفرة الضوئية (ATP سنتاز)',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'fixed', texteAr: 'انفتاح قناة الكريات المذنّبة' },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-atp-s3', flecheAvant: 'تدفق تلقائي' },
            { kind: 'fixed', texteAr: 'تحرير طاقة تنشّط ATP سنتاز' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-atp-s4' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-atp-s1', texteAr: 'ضخّ H⁺ عبر T2 من الحشوة للتجويف', estPiege: false },
        { id: 'u6-atp-s2', texteAr: 'تشكّل تدرّج كهروكيميائي لـ H⁺', estPiege: false },
        { id: 'u6-atp-s3', texteAr: 'خروج سيل H⁺ نحو الحشوة', estPiege: false },
        { id: 'u6-atp-s4', texteAr: 'فسفرة ADP + Pi إلى ATP', estPiege: false },
        { id: 'u6-atp-t1', texteAr: 'تساوي pH التجويف والحشوة', estPiege: true, feedbackPiegeAr: 'تركيب ATP يشترط فرق pH (التجويف حمضي غنيّ بـ H⁺ مقارنةً بالحشوة).' },
        { id: 'u6-atp-t2', texteAr: 'دخول H⁺ عبر ATP سنتاز للتجويف', estPiege: true, feedbackPiegeAr: 'تخرج البروتونات H⁺ عبر ATP سنتاز من التجويف نحو الحشوة وفق تدرّجها.' },
        { id: 'u6-atp-t3', texteAr: 'تركيب ATP داخل تجويف التيلاكويد', estPiege: true, feedbackPiegeAr: 'يتحرّر ATP الناتج في الحشوة ليستعمل مباشرةً في حلقة كالفن.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه كيف يسبّب تدرّج البروتونات H⁺ عبر غشاء التيلاكويد تركيب ATP.',
      introDebut: 'أثبتت تجارب جاغندورف إمكانية تركيب ATP في الظلام داخل تيلاكويدات معزولة بمجرّد فرض فرق في درجة pH بين التجويف والوسط الخارجي.',
      problemes: [
        'كيف يوقف مبيد الباراكوات إنتاج NADPH,H⁺ رغم استمرار انطلاق O₂ بالتيلاكويد؟',
        'كيف يفسّر طيف امتصاص اليخضور شدّة التركيب الضوئي في الأحمر والأزرق؟',
        'كيف يُبنى تدرّج البروتونات H⁺ عبر غشاء التيلاكويد وكيف يقود تركيب ATP؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ مبيد الباراكوات ولا يعالج آلية تدرّج H⁺ وATP سنتاز.',
        'السؤال يخصّ الأصبغة اليخضورية خارج موضوع الفسفرة الضوئية.',
        'مشكل علمي دقيق يجمع مصدر تدرّج H⁺ ودوره في تنشيط ATP سنتاز.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'بناء تدرّج البروتونات H⁺',
          templateAr: 'يرتفع تركيز H⁺ في {{t1}} نتيجة أكسدة الماء وضخّ البروتونات عبر الناقل T2، بينما ينخفض في الحشوة، فينشأ {{t2}} يجعل التجويف أكثر حموضة من الحشوة.',
        },
        {
          etiquetteBrancheAr: 'الفسفرة الضوئية عبر ATP سنتاز',
          templateAr: 'تندفع البروتونات H⁺ وفق تدرّج تركيزها عبر {{t3}} نحو الحشوة، فتسمح الطاقة المتحرّرة بـ {{t4}} لجزيئة ADP + Pi وتوفير ATP اللازم لحلقة كالفن.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تدرّج H⁺ عبر غشاء التيلاكويد هو المحرّك المباشر للفسفرة الضوئية وتوليد ATP.',
      expectedBlanks: {
        t1: 'u6-atp-w1',
        t2: 'u6-atp-w2',
        t3: 'u6-atp-w3',
        t4: 'u6-atp-w4',
      },
      banqueMots: [
        { id: 'u6-atp-w1', texteAr: 'تجويف التيلاكويد', estPiege: false },
        { id: 'u6-atp-w2', texteAr: 'تدرّج بروتونات H⁺', estPiege: false },
        { id: 'u6-atp-w3', texteAr: 'إنزيم ATP سنتاز', estPiege: false },
        { id: 'u6-atp-w4', texteAr: 'الفسفرة الضوئية', estPiege: false },
        { id: 'u6-atp-wt1', texteAr: 'الحشوة السائلة', estPiege: true, feedbackPiegeAr: 'تتراكم البروتونات H⁺ بتركيز عالٍ (pH منخفض) داخل تجويف التيلاكويد لا الحشوة.' },
        { id: 'u6-atp-wt2', texteAr: 'إنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'الإنزيم الغشائي (الكريات المذنّبة) المسؤول عن تركيب ATP هو ATP سنتاز.' },
        { id: 'u6-atp-wt3', texteAr: 'عملية إرجاع APG', estPiege: true, feedbackPiegeAr: 'تحويل ADP + Pi إلى ATP بفضل سيل H⁺ يُسمّى الفسفرة الضوئية.' },
      ],
    },
    regleOr: 'في التيلاكويد: pH التجويف أقلّ من pH الحشوة ← سيل H⁺ يخرج نحو الحشوة عبر ATP سنتاز ← تركيب ATP بالحشوة.',
  },

  // 4) syn-u6-cycle-calvin (compartments · 8 boîtes)
  {
    id: 'syn-u6-cycle-calvin',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'مراحل حلقة كالفن (تثبيت CO₂ وإرجاع APG وتجديد RuBP)',
    schema: {
      layout: 'compartments',
      titreScientifique: 'مخطّط تحصيلي يبيّن مراحل حلقة كالفن في الحشوة ودور ATP وNADPH,H⁺.',
      lienEntreCompartiments: 'استهلاك نواتج المرحلة الكيميوضوئية',
      branches: [
        {
          id: 'u6-cal-fix',
          titreAr: 'التثبيت والإرجاع في الحشوة',
          ton: 'compartimentA',
          noeuds: [
            { kind: 'fixed', texteAr: 'دخول CO₂ + مستقبل خماسي RuBP' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-cal-s1', flecheAvant: 'إنزيم Rubisco' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-cal-s2', flecheAvant: 'ATP + NADPH,H⁺' },
            { kind: 'fixed', texteAr: 'تشكّل سكريات ثلاثية مفسفرة (TP)' },
          ],
        },
        {
          id: 'u6-cal-reg',
          titreAr: 'التركيب العضوي وتجديد RuBP',
          ton: 'compartimentB',
          noeuds: [
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-cal-s3', flecheAvant: 'جزء من السكريات' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-cal-s4', flecheAvant: 'باستهلاك ATP' },
            { kind: 'fixed', texteAr: 'تحرير ADP+Pi وNADP⁺ للتيلاكويد' },
            { kind: 'fixed', texteAr: 'استمرار دورة التثبيت بانتظام' },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-cal-s1', texteAr: 'تشكّل جزيئتي APG ثلاثي الكربون', estPiege: false },
        { id: 'u6-cal-s2', texteAr: 'فسفرة وإرجاع APG إلى سكريات TP', estPiege: false },
        { id: 'u6-cal-s3', texteAr: 'تركيب غلوكوز ونشاء (مادة عضوية)', estPiege: false },
        { id: 'u6-cal-s4', texteAr: 'تجديد المستقبل الخماسي RuBP', estPiege: false },
        { id: 'u6-cal-t1', texteAr: 'إنتاج O₂ أثناء تثبيت CO₂', estPiege: true, feedbackPiegeAr: 'ينطلق O₂ في المرحلة الكيميوضوئية بأكسدة الماء ولا ينطلق في حلقة كالفن.' },
        { id: 'u6-cal-t2', texteAr: 'تثبيت CO₂ على مركّب APG أوّلًا', estPiege: true, feedbackPiegeAr: 'يُثبّت CO₂ على RuBP (خماسي الكربون) فيعطي APG كأوّل مركّب ناتج.' },
        { id: 'u6-cal-t3', texteAr: 'تحويل كلّ السكريات إلى غلوكوز', estPiege: true, feedbackPiegeAr: 'الجزء الأكبر من السكريات الثلاثية يُستعمل لتجديد RuBP لضمان استمرار الحلقة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه مراحل حلقة كالفن في الحشوة لتركيب المادة العضوية من CO₂.',
      introDebut: 'تستغلّ المرحلة الكيميوحيوية نواتج المرحلة الكيميوضوئية داخل حشوة الصانعة الخضراء لدمج الكربون المعدني في جزيئات عضوية.',
      problemes: [
        'كيف يتمّ تثبيت CO₂ وإرجاعه وتجديد مستقبله خلال حلقة كالفن داخل الحشوة؟',
        'كيف يؤدّي مبيد DCMU إلى توقّف نقل الإلكترونات وزيادة تألّق اليخضور؟',
        'كيف تثبت تجربة هيل أنّ مصدر الأكسجين المنطلق هو التحلّل الضوئي للماء؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يغطّي الخطوات الثلاث الكبرى لحلقة كالفن في الحشوة.',
        'السؤال يخصّ مبيد DCMU في غشاء التيلاكويد لا مراحل حلقة كالفن.',
        'السؤال يخصّ تجربة هيل والمرحلة الكيميوضوئية خارج حلقة كالفن.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'التثبيت والإرجاع في الحشوة',
          templateAr: 'في الحشوة يثبّت إنزيم {{t1}} غاز CO₂ على المركّب الخماسي RuBP فيتشكل مركّب {{t2}}، ثمّ يُفسفَر ويُرجَع باستهلاك ATP و{{t3}} إلى سكريات ثلاثية مفسفرة.',
        },
        {
          etiquetteBrancheAr: 'التركيب العضوي وتجديد RuBP',
          templateAr: 'يُستعمل جزء من هذه السكريات لتركيب الغلوكوز والنشاء، بينما يُستعمل الجزء الأكبر باستهلاك ATP في {{t4}} لضمان استمرار تثبيت CO₂.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ حلقة كالفن تحوّل الطاقة الكيميائية للـ ATP وNADPH,H⁺ إلى طاقة مخزّنة في المادة العضوية.',
      expectedBlanks: {
        t1: 'u6-cal-w1',
        t2: 'u6-cal-w2',
        t3: 'u6-cal-w3',
        t4: 'u6-cal-w4',
      },
      banqueMots: [
        { id: 'u6-cal-w1', texteAr: 'الروبيسكو (Rubisco)', estPiege: false },
        { id: 'u6-cal-w2', texteAr: 'حمض APG', estPiege: false },
        { id: 'u6-cal-w3', texteAr: 'NADPH,H⁺', estPiege: false },
        { id: 'u6-cal-w4', texteAr: 'تجديد RuBP', estPiege: false },
        { id: 'u6-cal-wt1', texteAr: 'ATP سنتاز', estPiege: true, feedbackPiegeAr: 'الإنزيم المثبّت لغاز CO₂ على RuBP في الحشوة هو الروبيسكو لا ATP سنتاز.' },
        { id: 'u6-cal-wt2', texteAr: 'NADH,H⁺', estPiege: true, feedbackPiegeAr: 'المرافق المُرجَع المستعمل في إرجاع APG بحلقة كالفن هو NADPH,H⁺.' },
        { id: 'u6-cal-wt3', texteAr: 'أكسدة الماء', estPiege: true, feedbackPiegeAr: 'الحفاظ على استمرار حلقة كالفن يستلزم تجديد المستقبل الخماسي RuBP.' },
      ],
    },
    regleOr: 'حلقة كالفن = تثبيت (CO₂+RuBP → APG بالروبيسكو) ← إرجاع (بـ ATP وNADPH,H⁺) ← تركيب سكر + تجديد RuBP.',
  },

  // 5) syn-u6-dcmu-inhibiteur (parallel · 9 boîtes)
  {
    id: 'syn-u6-dcmu-inhibiteur',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'مبيد DCMU وتوقّف نقل الإلكترونات في PSII',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن المرحلة الكيميوضوئية السليمة وتأثير مبيد DCMU على موقع QB في PSII.',
      noeudCommun: 'صانعات خضراء مضاءة + H₂O + NADP⁺',
      branches: [
        {
          id: 'u6-dcm-norm',
          titreAr: 'غشاء تيلاكويد سليم (شاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'إثارة PSII وتوضّع البلاستوكينون QB' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-dcm-s1' },
            { kind: 'fixed', texteAr: 'تدرّج H⁺ وانطلاق مستمرّ لـ O₂' },
            { kind: 'fixed', texteAr: 'إنتاج ATP وNADPH,H⁺ لكالفن' },
          ],
        },
        {
          id: 'u6-dcm-tox',
          titreAr: 'بوجود مبيد الأعشاب DCMU',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'احتلال DCMU لموقع QB في PSII', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-dcm-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-dcm-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-dcm-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-dcm-s1', texteAr: 'انتقال e⁻ عبر السلسلة نحو PSI', estPiege: false },
        { id: 'u6-dcm-s2', texteAr: 'قطع انتقال e⁻ وزيادة تألّق اليخضور', estPiege: false },
        { id: 'u6-dcm-s3', texteAr: 'توقّف انطلاق O₂ وإرجاع NADP⁺', estPiege: false },
        { id: 'u6-dcm-s4', texteAr: 'توقّف ATP وكالفن وهلاك النبات', estPiege: false },
        { id: 'u6-dcm-t1', texteAr: 'تثبيط مباشر لإنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'DCMU يحتلّ موقع QB في PSII بالغشاء ولا يثبّط إنزيم الروبيسكو مباشرةً.' },
        { id: 'u6-dcm-t2', texteAr: 'استمرار انطلاق O₂ بوجود DCMU', estPiege: true, feedbackPiegeAr: 'قطع نقل الإلكترونات بعد PSII يوقف أكسدة الماء فينعدم انطلاق O₂.' },
        { id: 'u6-dcm-t3', texteAr: 'انعدام تألّق اليخضور بوجود DCMU', estPiege: true, feedbackPiegeAr: 'العكس: انسداد مسار الإلكترونات يجعل الطاقة الضوئية تُفقد بشدّة كأشعّة تألّق.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تشرح فيه آلية عمل مبيد DCMU في إيقاف التركيب الضوئي وإهلاك الأعشاب الضارّة.',
      introDebut: 'يُستعمل مبيد الأعشاب DCMU للقضاء على النباتات الضارّة، إذ يؤدّي حقنه في معلّق صانعات مضاءة إلى هبوط سريع لـ O₂ وزيادة تألّق اليخضور.',
      problemes: [
        'كيف يساهم إنزيم ATP سنتاز في تحويل تدرّج البروتونات إلى طاقة كيميائية؟',
        'كيف يوقف مبيد DCMU انتقال الإلكترونات في PSII فيُعطّل التركيب الضوئي كلّيًا؟',
        'ما دور المركّب الخماسي RuBP في تثبيت غاز CO₂ داخل حشوة الصانعة؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ الفسفرة الضوئية ولا يعالج آلية مبيد DCMU.',
        'مشكل علمي دقيق يربط هدف DCMU (موقع QB في PSII) بتعطّل المرحلتين.',
        'السؤال يخصّ حلقة كالفن خارج تأثير مبيد الأعشاب DCMU.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الشاهد السليم',
          templateAr: 'في غياب المبيد يستقبل الناقل {{t1}} في النظام الضوئي PSII الإلكترونات ويمرّرها عبر السلسلة نحو PSI، فيستمرّ انطلاق O₂ وإنتاج ATP و{{t2}}.',
        },
        {
          etiquetteBrancheAr: 'بوجود مبيد DCMU',
          templateAr: 'بوجود DCMU يحتلّ المبيد موقع QB فيقطع {{t3}} وتضيع الطاقة الضوئية كتألّق، فيتوقّف انطلاق O₂ وتدرّج H⁺ وإنتاج نواتج الكيميوضوئية ممّا يوقف {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ DCMU يضرب بداية السلسلة التركيبية في PSII فيحرم حلقة كالفن من طاقتها ويهلك العشب.',
      expectedBlanks: {
        t1: 'u6-dcm-w1',
        t2: 'u6-dcm-w2',
        t3: 'u6-dcm-w3',
        t4: 'u6-dcm-w4',
      },
      banqueMots: [
        { id: 'u6-dcm-w1', texteAr: 'البلاستوكينون QB', estPiege: false },
        { id: 'u6-dcm-w2', texteAr: 'NADPH,H⁺', estPiege: false },
        { id: 'u6-dcm-w3', texteAr: 'انتقال الإلكترونات', estPiege: false },
        { id: 'u6-dcm-w4', texteAr: 'حلقة كالفن', estPiege: false },
        { id: 'u6-dcm-wt1', texteAr: 'إنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'الموقع الذي يحتلّه DCMU في النظام الضوئي الثاني هو البلاستوكينون QB.' },
        { id: 'u6-dcm-wt2', texteAr: 'جزيئة RuBP', estPiege: true, feedbackPiegeAr: 'المرافق المُرجَع الناتج في المرحلة الكيميوضوئية هو NADPH,H⁺.' },
        { id: 'u6-dcm-wt3', texteAr: 'امتصاص الفوتونات', estPiege: true, feedbackPiegeAr: 'اليخضور يواصل امتصاص الفوتونات (لذا يزيد التألّق)، والمتوقّف هو انتقال الإلكترونات.' },
      ],
    },
    regleOr: 'DCMU يحتلّ موقع QB في PSII ← قطع الإلكترونات ← زيادة التألّق + هبوط O₂ + غياب ATP وNADPH,H⁺.',
  },

  // 6) syn-u6-paraquat-herbicide (parallel · 9 boîtes)
  {
    id: 'syn-u6-paraquat-herbicide',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'مبيد الباراكوات وتحويل إلكترونات PSI عن NADP⁺',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن مصير إلكترونات PSI في الشاهد وبوجود مبيد الباراكوات.',
      noeudCommun: 'وصول إلكترونات مثارة إلى نهاية PSI',
      branches: [
        {
          id: 'u6-par-norm',
          titreAr: 'الحالة الطبيعية (الشاهد)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'انتقال e⁻ من PSI إلى T′1 وT′2' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-par-s1' },
            { kind: 'fixed', texteAr: 'توفّر القوّة المُرجِعة بالحشوة' },
            { kind: 'fixed', texteAr: 'إرجاع APG وتركيب السكّريات' },
          ],
        },
        {
          id: 'u6-par-tox',
          titreAr: 'بوجود مبيد الباراكوات',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'اقتناص الباراكوات لإلكترونات PSI', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-par-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-par-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-par-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-par-s1', texteAr: 'إرجاع NADP⁺ إلى NADPH,H⁺', estPiege: false },
        { id: 'u6-par-s2', texteAr: 'تحويل e⁻ نحو O₂ وتوليد جذور سامّة', estPiege: false },
        { id: 'u6-par-s3', texteAr: 'عدم إرجاع NADP⁺ رغم عمل PSII', estPiege: false },
        { id: 'u6-par-s4', texteAr: 'توقّف إرجاع APG وتخريب الأغشية', estPiege: false },
        { id: 'u6-par-t1', texteAr: 'توقّف أكسدة الماء في PSII فورًا', estPiege: true, feedbackPiegeAr: 'على عكس DCMU، يعمل الباراكوات في نهاية PSI فيستمرّ سحب الإلكترونات مؤقّتًا.' },
        { id: 'u6-par-t2', texteAr: 'زيادة إنتاج NADPH,H⁺ بالباراكوات', estPiege: true, feedbackPiegeAr: 'الباراكوات يسرق إلكترونات PSI فيمنع تمامًا إرجاع NADP⁺ إلى NADPH,H⁺.' },
        { id: 'u6-par-t3', texteAr: 'عمل الباراكوات في الظلام التامّ', estPiege: true, feedbackPiegeAr: 'سميّة الباراكوات تتطلّب الضوء لإثارة PSI وتدفق الإلكترونات نحو الأكسجين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه آلية تأثير مبيد الباراكوات في إيقاف حلقة كالفن وتخريب الصانعة الخضراء.',
      introDebut: 'يُعدّ الباراكوات مبيدًا عشبيًا فائق الفعالية تحت الإضاءة، إذ يستهدف نهاية النظام الضوئي الأوّل PSI دون حجب موقع QB في PSII.',
      problemes: [
        'كيف يتجدّد المستقبل الخماسي RuBP من السكريات الثلاثية في حلقة كالفن؟',
        'لماذا يتوقّف انطلاق الأكسجين عند غياب مستقبل الإلكترونات في تجربة هيل؟',
        'كيف يحوّل الباراكوات إلكترونات PSI عن NADP⁺ فيوقف كالفن ويخرّب الأغشية؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ تجديد RuBP في حلقة كالفن ولا يعالج تأثير الباراكوات.',
        'السؤال يخصّ تجربة هيل وليس آلية مبيد الباراكوات على PSI.',
        'مشكل علمي دقيق يربط سرقة إلكترونات PSI بغياب NADPH,H⁺ وتوليد الجذور السامّة.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الحالة الطبيعية (الشاهد)',
          templateAr: 'في الحالة العادية تسير الإلكترونات المثارة من {{t1}} نحو الإنزيم النهائي ليتمّ إرجاع NADP⁺ إلى {{t2}} المستعمل في إرجاع APG داخل الحشوة.',
        },
        {
          etiquetteBrancheAr: 'بوجود مبيد الباراكوات',
          templateAr: 'عند وجود الباراكوات يقتنص إلكترونات PSI منافسًا NADP⁺ ويحوّلها نحو الأكسجين فتتشكّل {{t3}} تخرّب أغشية الصانعة، وينعدم NADPH,H⁺ فيتوقّف {{t4}}.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ تحويل مسار الإلكترونات عند PSI يحرم النبات من القوّة المُرجِعة ويدمّر بنيته الغشائية.',
      expectedBlanks: {
        t1: 'u6-par-w1',
        t2: 'u6-par-w2',
        t3: 'u6-par-w3',
        t4: 'u6-par-w4',
      },
      banqueMots: [
        { id: 'u6-par-w1', texteAr: 'النظام الضوئي PSI', estPiege: false },
        { id: 'u6-par-w2', texteAr: 'NADPH,H⁺', estPiege: false },
        { id: 'u6-par-w3', texteAr: 'جذور أكسجينية سامّة', estPiege: false },
        { id: 'u6-par-w4', texteAr: 'إرجاع APG', estPiege: false },
        { id: 'u6-par-wt1', texteAr: 'موقع QB في PSII', estPiege: true, feedbackPiegeAr: 'الباراكوات يعمل عند نهاية النظام الضوئي PSI وليس في موقع QB (هدف DCMU).' },
        { id: 'u6-par-wt2', texteAr: 'إنزيم ATP سنتاز', estPiege: true, feedbackPiegeAr: 'المرافق المُرجَع الذي يُحرم منه النبات هو NADPH,H⁺.' },
        { id: 'u6-par-wt3', texteAr: 'أكسدة الماء', estPiege: true, feedbackPiegeAr: 'غياب NADPH,H⁺ في الحشوة يوقف مرحلة إرجاع APG في حلقة كالفن.' },
      ],
    },
    regleOr: 'DCMU يسدّ PSII (موقع QB)؛ الباراكوات يسرق إلكترونات PSI ← لا NADPH,H⁺ + جذور أكسجينية سامّة.',
  },

  // 7) syn-u6-atrazine-lumiere (parallel · 9 boîtes)
  {
    id: 'syn-u6-atrazine-lumiere',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'مبيد الأترازين وتوقّف حلقة كالفن غير المباشر',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يبيّن كيف يؤدّي تثبيط الكيميوضوئية بالأترزين إلى توقّف حلقة كالفن.',
      noeudCommun: 'نبات أخضر معرّض للضوء وغاز CO₂',
      branches: [
        {
          id: 'u6-atr-norm',
          titreAr: 'نبات شاهد (بلا أترازين)',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'سير عادي للتيلاكويد وإنتاج نواتجه' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-atr-s1' },
            { kind: 'fixed', texteAr: 'تحوّل مستمرّ لـ APG وتجديد RuBP' },
            { kind: 'fixed', texteAr: 'تراكم النشاء ونموّ النبات' },
          ],
        },
        {
          id: 'u6-atr-tox',
          titreAr: 'نبات معالَج بالأترزين',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'ارتباط الأترازين ببروتين D1 بـ PSII', blocage: true },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-atr-s2', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-atr-s3', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-atr-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-atr-s1', texteAr: 'تزويد الحشوة بـ ATP وNADPH,H⁺', estPiege: false },
        { id: 'u6-atr-s2', texteAr: 'نقص حادّ في ATP وNADPH,H⁺', estPiege: false },
        { id: 'u6-atr-s3', texteAr: 'تراكم APG وعدم تجديد RuBP', estPiege: false },
        { id: 'u6-atr-s4', texteAr: 'توقّف تثبيت CO₂ واصفرار النبات', estPiege: false },
        { id: 'u6-atr-t1', texteAr: 'تخريب إنزيم الروبيسكو بالأترزين', estPiege: true, feedbackPiegeAr: 'الأترازين يثبّط بروتين D1 في PSII؛ توقّف حلقة كالفن نتيجة غير مباشرة لنقص ATP وNADPH,H⁺.' },
        { id: 'u6-atr-t2', texteAr: 'استمرار تركيب النشاء بالأترزين', estPiege: true, feedbackPiegeAr: 'دون ATP وNADPH,H⁺ لا يُرجَع APG ولا يُنتَج النشاء.' },
        { id: 'u6-atr-t3', texteAr: 'ارتفاع تركيز RuBP وانخفاض APG', estPiege: true, feedbackPiegeAr: 'نقص ATP وNADPH,H⁺ يمنع إرجاع APG وتجديد RuBP فيتراكم APG وينخفض RuBP.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه لماذا يتوقّف دمج CO₂ عند معالجة الأعشاب بالأترزين رغم سلامة إنزيمات الحشوة.',
      introDebut: 'رغم أنّ مبيد الأترازين يتثبّت على مستوى غشاء التيلاكويد ولا يمسّ إنزيمات الحشوة، إلّا أنّه يوقف تمامًا تثبيت غاز CO₂ وتركيب المادة العضوية.',
      problemes: [
        'لماذا يتوقّف تثبيت CO₂ بحلقة كالفن عند تأثير الأترازين على غشاء التيلاكويد؟',
        'كيف تُنتج الكريات المذنّبة ATP انطلاقًا من فرق الـ pH بين التجويف والحشوة؟',
        'كيف يفسّر طيف امتصاص اليخضور عدم فعالية الإشعاعات الخضراء في التركيب الضوئي؟',
      ],
      correctProblemeIndex: 0,
      problemeFeedbacks: [
        'مشكل علمي دقيق يطرح المفارقة بين هدف الأترازين الغشائي وتوقّف تفاعلات الحشوة.',
        'السؤال يخصّ آلية ATP سنتاز ولا يفسّر أثر الأترازين على حلقة كالفن.',
        'السؤال يخصّ طيف الامتصاص خارج سياق الأترازين والتكامل بين المرحلتين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'النبات الشاهد (تكامل المرحلتين)',
          templateAr: 'في النبات الشاهد يوفّر غشاء التيلاكويد نواتج المرحلة الكيميوضوئية ({{t1}}) فتستغلّها الحشوة لإرجاع {{t2}} وتجديد RuBP وتركيب السكّريات.',
        },
        {
          etiquetteBrancheAr: 'النبات المعالَج بالأترزين',
          templateAr: 'عند تثبّت الأترازين على {{t3}} في PSII، ينقطع نقل الإلكترونات وينعدم تزويد الحشوة بـ ATP وNADPH,H⁺، فيتراكم APG وينفد {{t4}} ويتوقّف دمج CO₂.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ توقّف حلقة كالفن بالأترزين دليل مباشر على الترابط التكاملي بين المرحلتين.',
      expectedBlanks: {
        t1: 'u6-atr-w1',
        t2: 'u6-atr-w2',
        t3: 'u6-atr-w3',
        t4: 'u6-atr-w4',
      },
      banqueMots: [
        { id: 'u6-atr-w1', texteAr: 'ATP وNADPH,H⁺', estPiege: false },
        { id: 'u6-atr-w2', texteAr: 'حمض APG', estPiege: false },
        { id: 'u6-atr-w3', texteAr: 'البروتين D1', estPiege: false },
        { id: 'u6-atr-w4', texteAr: 'المركّب RuBP', estPiege: false },
        { id: 'u6-atr-wt1', texteAr: 'إنزيم الروبيسكو', estPiege: true, feedbackPiegeAr: 'الأترازين يتثبّت على البروتين الغشائي D1 في PSII لا على الروبيسكو.' },
        { id: 'u6-atr-wt2', texteAr: 'ADP وNADP⁺', estPiege: true, feedbackPiegeAr: 'النواتج الطاقوية التي تمنحها المرحلة الكيميوضوئية للحشوة هي ATP وNADPH,H⁺.' },
        { id: 'u6-atr-wt3', texteAr: 'غاز O₂', estPiege: true, feedbackPiegeAr: 'المركّب الذي ينفد في الحشوة بسبب عدم تجديده فيتوقّف دمج CO₂ هو RuBP.' },
      ],
    },
    regleOr: 'الأترازين يثبّط D1 في PSII ← لا ATP ولا NADPH,H⁺ ← يتراكم APG وينفد RuBP ← يتوقّف دمج CO₂.',
  },

  // 8) syn-u6-spectre-absorption (parallel · 9 boîtes)
  {
    id: 'syn-u6-spectre-absorption',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'طيف الامتصاص وطيف النشاط للأصبغة اليخضورية',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن فعالية الإشعاعات الحمراء والزرقاء مقابل الإشعاعات الخضراء في التركيب الضوئي.',
      noeudCommun: 'الضوء الأبيض الساقط على الأصبغة اليخضورية',
      branches: [
        {
          id: 'u6-spe-rb',
          titreAr: 'إشعاعات حمراء وزرقاء-بنفسجية',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'امتصاص أعظمي بـ يخضور أ وب' },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-spe-s1' },
            { kind: 'fixed', texteAr: 'تحويل فعّال للطاقة الضوئية' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-spe-s2' },
          ],
        },
        {
          id: 'u6-spe-gr',
          titreAr: 'إشعاعات خضراء (≈ 550 nm)',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'امتصاص شبه معدوم باليخضور', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-spe-s3', blocage: true },
            { kind: 'fixed', texteAr: 'عدم إثارة مراكز التفاعل P680/P700', blocage: true },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-spe-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-spe-s1', texteAr: 'انتقال طاقة نحو مركزي التفاعل', estPiege: false },
        { id: 'u6-spe-s2', texteAr: 'انطلاق أعظمي لـ O₂ (طيف النشاط)', estPiege: false },
        { id: 'u6-spe-s3', texteAr: 'انعكاس ونفاذ الضوء الأخضر', estPiege: false },
        { id: 'u6-spe-s4', texteAr: 'شدّة تركيب ضوئي شبه معدومة', estPiege: false },
        { id: 'u6-spe-t1', texteAr: 'امتصاص أعظمي للضوء الأخضر', estPiege: true, feedbackPiegeAr: 'الأصبغة اليخضورية تعكس الضوء الأخضر (لذا نرى الأوراق خضراء) ولا تمتصّه.' },
        { id: 'u6-spe-t2', texteAr: 'تساوي نشاط كلّ ألوان الطيف', estPiege: true, feedbackPiegeAr: 'طيف النشاط يطابق طيف الامتصاص: ذروتان في الأزرق والأحمر وانخفاض في الأخضر.' },
        { id: 'u6-spe-t3', texteAr: 'امتصاص الضوء في حشوة الصانعة', estPiege: true, feedbackPiegeAr: 'الأصبغة اليخضورية الماصّة للفوتونات متوضّعة في غشاء التيلاكويد لا في الحشوة.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه تطابق طيف الامتصاص مع طيف النشاط للتركيب الضوئي في تجربة أنجلمان.',
      introDebut: 'تُظهر تجربة أنجلمان تجمّع البكتيريا الهوائية حول الطحلب الأخضر في المناطق المضاءة بالأحمر والأزرق وغيابها في المنطقة الخضراء.',
      problemes: [
        'كيف يؤثّر مبيد الأترازين على بروتين D1 فيوقف تجديد RuBP في الحشوة؟',
        'لماذا تبلغ شدّة التركيب الضوئي ذروتها في الإشعاعات الحمراء والزرقاء وتنعدم في الخضراء؟',
        'ما دور سلسلة النواقل في نقل الإلكترونات من PSII نحو PSI عبر التيلاكويد؟',
      ],
      correctProblemeIndex: 1,
      problemeFeedbacks: [
        'السؤال يخصّ مبيد الأترازين ولا يعالج ألوان الطيف وتجربة أنجلمان.',
        'مشكل علمي دقيق يربط طيف الامتصاص بتفاوت شدّة التركيب الضوئي حسب لون الإشعاع.',
        'السؤال يخصّ سلسلة نقل الإلكترونات خارج موضوع طيف الامتصاص.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الإشعاعات الحمراء والزرقاء',
          templateAr: 'تمتصّ {{t1}} (يخضور أ وب وأشباه الجزرين) بقوّة الإشعاعات الحمراء والزرقاء-البنفسجية، فتُنقل طاقتها نحو {{t2}} لبدء أكسدة الماء وانطلاق أعظمي لـ O₂.',
        },
        {
          etiquetteBrancheAr: 'الإشعاعات الخضراء',
          templateAr: 'أمّا الإشعاعات الخضراء فلا يُمتصّ منها إلّا القليل بل {{t3}} معطيًا الأوراق لونها الأخضر، فتكاد تنعدم إثارة اليخضور وتنخفض {{t4}} إلى أدنى حدّ.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ الإشعاعات الأكثر امتصاصًا هي الأكثر فعاليةً، مما يفسّر التطابق التامّ بين طيف الامتصاص وطيف النشاط.',
      expectedBlanks: {
        t1: 'u6-spe-w1',
        t2: 'u6-spe-w2',
        t3: 'u6-spe-w3',
        t4: 'u6-spe-w4',
      },
      banqueMots: [
        { id: 'u6-spe-w1', texteAr: 'الأصبغة اليخضورية', estPiege: false },
        { id: 'u6-spe-w2', texteAr: 'مراكز التفاعل', estPiege: false },
        { id: 'u6-spe-w3', texteAr: 'تُعكَس وتنفذ', estPiege: false },
        { id: 'u6-spe-w4', texteAr: 'شدّة التركيب الضوئي', estPiege: false },
        { id: 'u6-spe-wt1', texteAr: 'إنزيمات الحشوة', estPiege: true, feedbackPiegeAr: 'امتصاص الفوتونات الضوئية وظيفة الأصبغة اليخضورية في غشاء التيلاكويد.' },
        { id: 'u6-spe-wt2', texteAr: 'تُثبّت CO₂', estPiege: true, feedbackPiegeAr: 'الإشعاعات الخضراء تنعكس وتنفذ عبر الورقة ولا تُمتصّ.' },
        { id: 'u6-spe-wt3', texteAr: 'حلقة كالفن', estPiege: true, feedbackPiegeAr: 'أصبغة الهوائي اللاقط تنقل الطاقة نحو مراكز التفاعل P680 وP700.' },
      ],
    },
    regleOr: 'طيف الامتصاص يطابق طيف النشاط: ذروتان في الأحمر والأزرق، وانعدام في الأخضر لأنّ اليخضور يعكسه.',
  },

  // 9) syn-u6-couplage-lumiere-co2 (parallel · 9 boîtes)
  {
    id: 'syn-u6-couplage-lumiere-co2',
    unitId: 'u6',
    uniteLabel: 'التركيب الضوئي',
    titreCourt: 'مصير APG وRuBP في غياب CO₂ مقابل غياب الضوء',
    schema: {
      layout: 'parallel',
      titreScientifique: 'مخطّط تحصيلي يقارن تطوّر تراكيز APG وRuBP عند قطع CO₂ وعند الانتقال للظلام.',
      noeudCommun: 'حشوة الصانعة (توازن طبيعي بين APG وRuBP)',
      branches: [
        {
          id: 'u6-cpl-noco2',
          titreAr: 'ضوء مستمرّ مع قطع CO₂',
          ton: 'normal',
          noeuds: [
            { kind: 'fixed', texteAr: 'توقّف تثبيت CO₂ على RuBP', blocage: true },
            { kind: 'slot', slotId: 's1', expectedChipId: 'u6-cpl-s1' },
            { kind: 'fixed', texteAr: 'استمرار تجديد RuBP بفضل الضوء' },
            { kind: 'slot', slotId: 's2', expectedChipId: 'u6-cpl-s2' },
          ],
        },
        {
          id: 'u6-cpl-dark',
          titreAr: 'CO₂ مستمرّ مع الانتقال للظلام',
          ton: 'alerte',
          noeuds: [
            { kind: 'fixed', texteAr: 'توقّف إنتاج ATP وNADPH,H⁺', blocage: true },
            { kind: 'slot', slotId: 's3', expectedChipId: 'u6-cpl-s3', blocage: true },
            { kind: 'fixed', texteAr: 'استمرار تثبيت CO₂ مؤقّتًا على RuBP' },
            { kind: 'slot', slotId: 's4', expectedChipId: 'u6-cpl-s4', blocage: true },
          ],
        },
      ],
      banqueEtiquettes: [
        { id: 'u6-cpl-s1', texteAr: 'عدم تشكّل APG وهبوط تركيزه', estPiege: false },
        { id: 'u6-cpl-s2', texteAr: 'تراكم RuBP ثمّ ثباته عاليًا', estPiege: false },
        { id: 'u6-cpl-s3', texteAr: 'توقّف إرجاع APG وتجديد RuBP', estPiege: false },
        { id: 'u6-cpl-s4', texteAr: 'تراكم APG ونفاد RuBP سريعًا', estPiege: false },
        { id: 'u6-cpl-t1', texteAr: 'تراكم APG عند قطع غاز CO₂', estPiege: true, feedbackPiegeAr: 'قطع CO₂ يوقف تشكّل APG فينخفض تركيزه ويتراكم RuBP.' },
        { id: 'u6-cpl-t2', texteAr: 'تراكم RuBP عند الانتقال للظلام', estPiege: true, feedbackPiegeAr: 'في الظلام ينقطع ATP وNADPH,H⁺ فلا يتجدّد RuBP بل ينفد ويتراكم APG.' },
        { id: 'u6-cpl-t3', texteAr: 'استقلال تامّ للضوء عن حلقة كالفن', estPiege: true, feedbackPiegeAr: 'تراكم APG في الظلام يثبت أنّ كالفن تحتاج باستمرار إلى ATP وNADPH,H⁺ الضوئيين.' },
      ],
    },
    texte: {
      consigneCourte: 'اكتب نصًّا علميًا تفسّر فيه التغيّرات المتعاكسة لتركيَزي APG وRuBP عند قطع CO₂ وعند الانتقال للظلام.',
      introDebut: 'مكّنت تجارب كالفن بالوسم الإشعاعي ¹⁴C من تتبّع تغيّرات تركيز APG وRuBP عند حرمان الطحالب من CO₂ أو من الضوء لكشف آلية الحلقة.',
      problemes: [
        'كيف يساهم النظام الضوئي الثاني في تعويض إلكتروناته من أكسدة الماء؟',
        'كيف تعمل الكريات المذنّبة على تركيب ATP انطلاقًا من سيل البروتونات؟',
        'كيف تفسّر تغيّرات APG وRuBP المتعاكسة عند قطع CO₂ وفي الظلام التكامل بين المرحلتين؟',
      ],
      correctProblemeIndex: 2,
      problemeFeedbacks: [
        'السؤال يخصّ أكسدة الماء في PSII ولا يفسّر تغيّرات APG وRuBP.',
        'السؤال يخصّ الفسفرة الضوئية خارج التجارب التبادلية لكالفن.',
        'مشكل علمي دقيق يربط التغيّرات المتعاكسة لـ APG وRuBP بتكامل المرحلتين.',
      ],
      paragraphes: [
        {
          etiquetteBrancheAr: 'الضوء مع قطع CO₂',
          templateAr: 'عند قطع CO₂ تحت الإضاءة يتوقّف تثبيت الكربون فيتوقّف تشكّل {{t1}} ويهبط تركيزه، بينما يستمرّ تجديد {{t2}} بفضل نواتج الضوء فيتراكم.',
        },
        {
          etiquetteBrancheAr: 'وجود CO₂ مع الانتقال للظلام',
          templateAr: 'أمّا عند الانتقال للظلام فيتوقّف تزويد الحشوة بـ {{t3}}، فيتعذّر إرجاع APG وتجديد RuBP؛ مما يؤدّي إلى {{t4}} وهبوط RuBP ثمّ توقّف الحلقة.',
        },
      ],
      conclusionTemplateAr: 'نستنتج أنّ العلاقة الدورية بين APG وRuBP تثبت أنّ المرحلة الكيميوحيوية تابعة مباشرةً لنواتج المرحلة الكيميوضوئية.',
      expectedBlanks: {
        t1: 'u6-cpl-w1',
        t2: 'u6-cpl-w2',
        t3: 'u6-cpl-w3',
        t4: 'u6-cpl-w4',
      },
      banqueMots: [
        { id: 'u6-cpl-w1', texteAr: 'حمض APG', estPiege: false },
        { id: 'u6-cpl-w2', texteAr: 'المركّب RuBP', estPiege: false },
        { id: 'u6-cpl-w3', texteAr: 'ATP وNADPH,H⁺', estPiege: false },
        { id: 'u6-cpl-w4', texteAr: 'تراكم APG', estPiege: false },
        { id: 'u6-cpl-wt1', texteAr: 'انخفاض APG', estPiege: true, feedbackPiegeAr: 'في الظلام يتوقّف إرجاع APG بينما يستمرّ تشكّله مؤقّتًا فيتراكم APG.' },
        { id: 'u6-cpl-wt2', texteAr: 'تراكم O₂', estPiege: true, feedbackPiegeAr: 'في غياب CO₂ ومع استمرار الضوء يتراكم المستقبل الخماسي RuBP.' },
        { id: 'u6-cpl-wt3', texteAr: 'غاز O₂', estPiege: true, feedbackPiegeAr: 'نواتج المرحلة الكيميوضوئية التي تنقطع في الظلام هي ATP وNADPH,H⁺.' },
      ],
    },
    regleOr: 'قطع CO₂ ← RuBP يرتفع وAPG ينخفض؛ ظلام ← APG يرتفع وRuBP ينخفض (قاعدة ذهبية في تمارين الباك).',
  },
];
