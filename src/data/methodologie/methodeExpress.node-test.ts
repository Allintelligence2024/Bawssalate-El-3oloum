// اختبارات «المنهجية السريعة (90 ثانية)» — node:test:
// 1. القوالب الـ 5: 3 خطوات + سطر فخّ أحمر، وإجمالي الكلمات <= 40 كلمة لكل قالب
// 2. تحدّي «صحّح ورقة زميلك (90 ثانية)»: 3 بطاقات عبر كلّ الوحدات من COPIES_CORRECTEUR دون كتابة
// 3. ربط الأفعال الأدائية الفوري (Just-in-Time) بالقالب الموافق في مواضيع الباك
// 4. خلوّ الواجهة الرئيسية للمنهجية من عدّاد 0 / 140

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MOULES_BAC_5,
  compterMotsMoule,
  construireDefiCopie90s,
  trouverMoulePourVerbe,
} from './methodeExpress';

describe('المنهجية السريعة (90 ثانية) — القوالب الـ 5', () => {
  it('توفّر 5 قوالب بالضبط، لكلّ قالب 3 خطوات وفخّ أحمر بحدّ أقصى 40 كلمة', () => {
    assert.equal(MOULES_BAC_5.length, 5);
    const ids = MOULES_BAC_5.map((m) => m.id);
    assert.deepEqual(ids, [
      'analyse',
      'interpretation',
      'complexe',
      'texte_scientifique',
      'demarche',
    ]);

    for (const moule of MOULES_BAC_5) {
      assert.equal(moule.etapes.length, 3, `${moule.id} doit avoir 3 étapes`);
      assert.ok(moule.piegeRouge.length > 5, `${moule.id} sans piège rouge`);
      const mots = compterMotsMoule(moule);
      assert.ok(
        mots <= 40,
        `Le moule ${moule.id} dépasse 40 mots (${mots} mots)`,
      );
    }
  });

  it('يربط الأفعال الأدائية في مواضيع الباك بالقالب الصحيح (Just-in-Time)', () => {
    assert.equal(trouverMoulePourVerbe('حلّل', 'حلّل المنحنى المقابل').id, 'analyse');
    assert.equal(trouverMoulePourVerbe('فسّر', 'فسّر سبب توقّف النشاط الإنزيمي').id, 'interpretation');
    assert.equal(trouverMoulePourVerbe('بيّن', 'بيّن باستغلال الوثيقة 2 كيف يعمل الدواء').id, 'complexe');
    assert.equal(trouverMoulePourVerbe('لخّص', 'اكتب نصًا علميًا تبرز فيه...').id, 'texte_scientifique');
    assert.equal(trouverMoulePourVerbe('اقترح', 'اقترح فرضية تفسيرية ثم صادق عليها').id, 'demarche');
  });
});

describe('تحدّي «صحّح ورقة زميلك (90 ثانية)»', () => {
  it('يبني 3 بطاقات باللمس فقط من COPIES_CORRECTEUR مع 3 خيارات وإجابة صحيحة واحدة لكلّ بطاقة', () => {
    const cartes = construireDefiCopie90s({ uniteId: 'u4', tour: 0 });
    assert.equal(cartes.length, 3);
    assert.equal(cartes[0].uniteId, 'u4');

    const ids = new Set(cartes.map((c) => c.id));
    assert.equal(ids.size, 3);

    for (const c of cartes) {
      assert.ok(c.consigne.length > 10);
      assert.ok(c.phraseSaine.length > 10);
      assert.ok(c.phraseFautive.length > 10);
      assert.equal(c.options.length, 3);
      assert.equal(new Set(c.options).size, 3, 'Les 3 choix doivent être distincts');
      assert.ok(c.bonneIndex >= 0 && c.bonneIndex <= 2);
      assert.ok(c.correctionCourte.length > 10);
    }
  });

  it('يدوّر البطاقات عند طلب جولة جديدة دون تكرار فوري للبطاقة الأولى', () => {
    const t0 = construireDefiCopie90s({ tour: 0 });
    const t1 = construireDefiCopie90s({ tour: 1 });
    assert.equal(t0.length, 3);
    assert.equal(t1.length, 3);
    assert.notEqual(t0[0].id, t1[0].id);
  });

  it('لا يعرض عدّاد 0 / 140 في لوحة المنهجية السريعة ولا في بطاقة التقدّم', () => {
    const panel = readFileSync(
      new URL('../../components/methodologie/MethodeExpressPanel.tsx', import.meta.url),
      'utf8',
    )
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .filter((l) => !l.trimStart().startsWith('//'))
      .join('\n');
    assert.equal(panel.includes('140'), false);
    assert.equal(panel.includes('<svg'), false);
  });
});
