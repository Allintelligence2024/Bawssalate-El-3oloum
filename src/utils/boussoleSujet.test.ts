import { test } from 'vitest';
import assert from 'node:assert/strict';
import { SUJETS_OFFICIELS } from '../data/sujetsOfficiels';
import { evaluerBrouillonBoussole, preparerBoussoleConsigne } from './boussoleSujet';

test('preparerBoussoleConsigne produces complete 4-step Boussala guidance for every BAC question across all 30 subjects', () => {
  let totalQuestions = 0;
  for (const sujet of SUJETS_OFFICIELS) {
    for (const ex of sujet.exercices) {
      for (const p of ex.parties) {
        for (const c of p.consignes) {
          totalQuestions++;
          const g = preparerBoussoleConsigne(c.verbe, c.texte);
          assert.ok(g.verbePrincipal.length > 0, `Missing verb on ${sujet.id}`);
          assert.ok(g.planFeuilleExamen.length >= 1, `Missing plan on ${sujet.id}`);
          assert.ok(g.formulesGaranties.length >= 1, `Missing guaranteed formula on ${sujet.id}`);
          assert.ok(g.piegesAEviter.length >= 1, `Missing trap on ${sujet.id}`);
          assert.ok(g.modeleRedaction.length >= 15, `Missing scaffold on ${sujet.id}`);
        }
      }
    }
  }
  assert.ok(totalQuestions >= 200, `Expected >= 200 official BAC questions, got ${totalQuestions}`);
});

test('detects complex tasks, chameleon verbs, scientific texts, and diagrams accurately', () => {
  const cameleon = preparerBoussoleConsigne(
    'حدِّد',
    'باستغلالك لمعطيات أشكال الوثيقة (2)، حدّد بدقّة آلية تفلّت الخلايا السرطانية.',
  );
  assert.equal(cameleon.typeTache, 'complexe');
  assert.ok(cameleon.alerteCameleon !== null);

  const texteSci = preparerBoussoleConsigne(
    'نصّ علمي',
    'اكتب نصًّا علميًا تبيّن فيه العلاقة بين بنية البروتين وتخصّصه الوظيفي.',
  );
  assert.equal(texteSci.estTexteScientifique, true);
  assert.ok(texteSci.modeleRedaction.includes('المشكل العلمي'));

  const schema = preparerBoussoleConsigne(
    'مخطّط',
    'أنجز مخطّطًا وظيفيًّا يوضّح تأثير الأترازين على التركيب الضوئي.',
  );
  assert.equal(schema.estSchemaOuPlan, true);
  assert.ok(schema.modeleRedaction.includes('العنوان'));
});

test('evaluerBrouillonBoussole gives truthful live methodology signals on drafts', () => {
  const complexe = preparerBoussoleConsigne(
    'ناقش',
    'صادق على صحّة الفرضية باستغلال معطيات الوثيقة 2.',
  );
  const empty = evaluerBrouillonBoussole('', complexe);
  assert.equal(empty.scoreCriteres, 0);

  const strong = evaluerBrouillonBoussole(
    'نلاحظ انخفاض النشاط عند إضافة المادة، وهذا يدلّ على تثبيط التركيب الضوئي لأنّ المادة تمنع نقل الإلكترونات، ومنه نستنتج ما يؤكّد صحّة الفرضية الأولى.',
    complexe,
  );
  assert.equal(strong.scoreCriteres, strong.totalCriteres);
});
