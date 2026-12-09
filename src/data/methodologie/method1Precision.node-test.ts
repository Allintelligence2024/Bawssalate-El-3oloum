// اختبارات الوحدة الشاملة لدقّة الطريقة الأولى في منهجية البوصلة (اقرأ وفكّك التعليمة)
// تغطّي: التشريح بـ 4 عدسات، استخراج الوثائق والأشكال، القيود والشروط، الأفعال الحِربائية الـ 6،
// خريطة الـ 0.25 ن، واتساق قوالب التحرير مع منع «يدلّ على» داخل التحليل.

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  analyserConsigneBac,
  EXEMPLES_CONSIGNES_XRAY,
  segmenterAnatomieConsigne,
} from './analyseurConsigne';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import { SUJETS_OFFICIELS } from '../sujetsOfficiels';

test('التشريح رباعي العدسات يحافظ على 100% من حروف كل تعليمة دون حذف أو تكرار', () => {
  const casSupplementaires = [
    'باستغلالك للشكلين (أ) و(ب) من الوثيقة (2)، صادق بدقّة على صحّة إحدى الفرضيتين المقترحتين.',
    'حلّل منحنى الوثيقة (1) ثمّ فسّر سبب انخفاض النشاط الإنزيمي في وجود المثبّط.',
    'حدّد العلاقة بين البنية الفراغية والتخصّص الوظيفي للبروتين بإيجاز.',
    'باستغلالك للوثيقة (1)، بيّن آلية تأثير المضاد الحيوي على تركيب البروتين.',
    'أثبت باستدلال علمي صحّة الفرضية المقترحة.',
  ];

  for (const consigne of [...EXEMPLES_CONSIGNES_XRAY.map((e) => e.consigne), ...casSupplementaires]) {
    const segs = segmenterAnatomieConsigne(consigne);
    const reconstruit = segs.map((s) => s.texte).join('');
    assert.equal(reconstruit, consigne, `النصّ المعاد بناؤه يجب أن يطابق الأصل: ${consigne}`);
    assert.ok(
      segs.some((s) => s.role === 'verbe'),
      `يجب تمييز فعل أدائي واحد على الأقل داخل: ${consigne}`,
    );
  }
});

test('استخراج نطاق الوثائق والأشكال المتعدّدة يولّد خطوات مخصّصة لكلّ شكل مع توزيع 0.25 ن نظيف', () => {
  const res = analyserConsigneBac(
    'باستغلالك للشكلين (أ) و(ب) من الوثيقة (2)، صادق بدقّة على صحّة إحدى الفرضيتين المقترحتين.',
  );

  assert.equal(res.typeTache, 'complexe');
  assert.equal(res.figuresMultiples, true);
  assert.ok(res.documentsDetectes.includes('الوثيقة (2)'));
  assert.ok(res.figuresDetectees.includes('الشكل (أ)'));
  assert.ok(res.figuresDetectees.includes('الشكل (ب)'));

  // يجب أن تظهر خطوة مستقلّة للشكل (أ) وأخرى للشكل (ب) ثمّ التركيب والمصادقة
  assert.ok(res.operationsCachees.some((op) => op.titre.includes('الشكل (أ)')));
  assert.ok(res.operationsCachees.some((op) => op.titre.includes('الشكل (ب)')));
  assert.ok(res.operationsCachees.some((op) => op.titre.includes('المصادقة')));

  // التحقّق من القيود المرصودة
  const idsContraintes = res.contraintesDetectees.map((c) => c.id);
  assert.ok(idsContraintes.includes('hyp-choice'));
  assert.ok(idsContraintes.includes('precision'));

  // كل baremeEstime رقم نقي بلا حرف «ن» لتفادي قلب BiDi
  for (const op of res.operationsCachees) {
    assert.match(op.baremeEstime, /^\d+\.\d{2}$/);
  }
});

test('كشف الأفعال الحِربائية الـ 6 وقاعدة الفصل الصارم بين «حلّل» و«فسّر»', () => {
  // 1) حلّل ثمّ فسّر
  const hf = analyserConsigneBac('حلّل منحنى الوثيقة (1) ثمّ فسّر النتائج المحصّل عليها.');
  assert.ok(hf.alerteCameleon?.includes('حلّل ثمّ فسّر'));
  assert.ok(hf.contraintesDetectees.some((c) => c.id === 'separation-hf'));
  assert.equal(hf.operationsCachees.length, 3);
  assert.ok(hf.operationsCachees[0].titre.includes('بلا «لأنّ»'));

  // 2) حدّد العلاقة
  const rel = analyserConsigneBac('حدّد العلاقة بين الطفرة وفقدان الوظيفة الإنزيمية بإيجاز.');
  assert.ok(rel.alerteCameleon?.includes('حدّد العلاقة'));
  assert.ok(rel.contraintesDetectees.some((c) => c.id === 'concision'));

  // 3) حدّد + باستغلالك
  const hadidDoc = analyserConsigneBac(
    'باستغلالك لمعطيات أشكال الوثيقة (2)، حدّد بدقّة آلية تفلّت الخلايا السرطانية.',
  );
  assert.equal(hadidDoc.typeTache, 'complexe');
  assert.ok(hadidDoc.alerteCameleon?.includes('حدّد'));
  assert.equal(hadidDoc.figuresMultiples, true);

  // 4) اقترح فرضية على شكل جديد
  const hypDoc = analyserConsigneBac(
    'اعتمادًا على معطيات الشكل (ب) من الوثيقة (1)، اقترح فرضية تفسّر توقّف الترجمة.',
  );
  assert.equal(hypDoc.typeTache, 'complexe');
  assert.ok(hypDoc.alerteCameleon?.includes('اقترح فرضية'));

  // 5) بيّن مع استغلال وثيقة
  const bayyin = analyserConsigneBac(
    'باستغلالك للوثيقة (2)، بيّن كيف يؤثّر المضاد الحيوي على الريبوزوم.',
  );
  assert.equal(bayyin.typeTache, 'complexe');
  assert.ok(bayyin.alerteCameleon?.includes('بيّن'));

  // 6) أثبت / استدلّ
  const athbit = analyserConsigneBac('أثبت باستدلال علمي تأثير المادة على القناة الغشائية.');
  assert.equal(athbit.typeTache, 'complexe');
  assert.ok(athbit.alerteCameleon?.includes('استدلّ'));
});

test('اتساق قوالب التحرير وتمرير حقول الدقّة عبر كلّ مواضيع البكالوريا الـ 30', () => {
  let nbConsignes = 0;
  for (const sujet of SUJETS_OFFICIELS) {
    for (const ex of sujet.exercices) {
      for (const p of ex.parties) {
        for (const c of p.consignes) {
          nbConsignes += 1;
          const g = preparerBoussoleConsigne(c.verbe, c.texte);
          assert.ok(
            !g.modeleRedaction.includes('يدلّ على'),
            `قالب التحرير لا يجوز أن يحتوي على «يدلّ على» (${sujet.id} / ${c.verbe})`,
          );
          assert.ok(g.segmentsAnatomie.length > 0, 'التشريح رباعي العدسات متوفّر');
          assert.ok(g.positionBacEstimee.tempsMax > 0, 'الوقت المقترح موجب');
          assert.equal(
            g.segmentsAnatomie.map((s) => s.texte).join(''),
            g.analyseXray.consigneOriginale,
          );
        }
      }
    }
  }
  assert.ok(nbConsignes >= 200, `تمّ فحص ${nbConsignes} تعليمة بكالوريا حقيقية`);
});
