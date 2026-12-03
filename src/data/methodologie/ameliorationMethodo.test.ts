import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  calculerBilanSprint,
  genererQuestionsSprint,
} from './sprintMethodo';
import {
  calculerPointsFeuille,
  evaluerPhaseSimulateur,
  EXERCICES_SIMULATEUR_BAC,
} from './simulateurBacComplet';

describe('سبرينت الورقة السريع (sprintMethodo)', () => {
  it('يولّد دائمًا 5 أسئلة فريدة تغطّي الخطوات الأربع لورقة البكالوريا', () => {
    const qs = genererQuestionsSprint(2026);
    assert.equal(qs.length, 5);

    const ids = new Set(qs.map((q) => q.id));
    assert.equal(ids.size, 5);

    const etapes = new Set(qs.map((q) => q.etape));
    assert.ok(etapes.has('etape1'));
    assert.ok(etapes.has('etape2'));
    assert.ok(etapes.has('etape3'));
    assert.ok(etapes.has('etape4'));

    for (const q of qs) {
      const bonnes = q.options.filter((o) => o.estCorrect);
      assert.equal(bonnes.length, 1, `السؤال ${q.id} يجب أن يحتوي إجابة صحيحة واحدة فقط`);
      assert.equal(q.points, 0.25);
      assert.ok(q.reglePapier.length > 10);
    }
  });

  it('حتمي عند نفس البذرة ويُنوّع الأسئلة عند بذور مختلفة', () => {
    const a = genererQuestionsSprint(100);
    const b = genererQuestionsSprint(100);
    assert.deepEqual(
      a.map((q) => q.id),
      b.map((q) => q.id),
    );

    const c = genererQuestionsSprint(99991);
    const identiques = a.every((q, i) => q.id === c[i].id);
    assert.equal(identiques, false);
  });

  it('يحسب النقاط المحفوظة بدقّة (+1.25ن للعلامة الكاملة) ويوجه للورشة الأضعف', () => {
    const qs = genererQuestionsSprint(42);
    const toutesBonnes: Record<string, string> = {};
    for (const q of qs) {
      toutesBonnes[q.id] = q.options.find((o) => o.estCorrect)!.id;
    }
    const bilanParfait = calculerBilanSprint(qs, toutesBonnes);
    assert.equal(bilanParfait.score, 5);
    assert.equal(bilanParfait.pointsSauves, 1.25);
    assert.equal(bilanParfait.pointsMax, 1.25);
    assert.equal(bilanParfait.etapeFaible, null);

    // نُخطئ فقط في السؤال 4 (الخطوة 3 · الرسوم)
    const avecErreurE3 = { ...toutesBonnes };
    avecErreurE3[qs[3].id] = qs[3].options.find((o) => !o.estCorrect)!.id;
    const bilanE3 = calculerBilanSprint(qs, avecErreurE3);
    assert.equal(bilanE3.score, 4);
    assert.equal(bilanE3.pointsSauves, 1);
    assert.equal(bilanE3.etapeFaible, 'etape3');
    assert.equal(bilanE3.outilRecommande, 'schemas3');
  });
});

describe('محاكي تمرين باك كامل (simulateurBacComplet)', () => {
  it('يضمّ 3 تمارين رسمية (5ن · 7ن · 8ن) لكلّ منها 4 خطوات متسلسلة ومجموع نقاط دقيق', () => {
    assert.equal(EXERCICES_SIMULATEUR_BAC.length, 3);

    for (const exo of EXERCICES_SIMULATEUR_BAC) {
      assert.equal(exo.phases.length, 4);
      assert.deepEqual(
        exo.phases.map((p) => p.etape),
        ['etape1', 'etape2', 'etape3', 'etape4'],
      );

      for (const phase of exo.phases) {
        const bonnes = phase.options.filter((o) => o.estCorrect);
        assert.equal(bonnes.length, 1, `المرحلة ${phase.id} يجب أن تملك خيارًا صحيحًا واحدًا`);
        assert.ok(phase.lignesFeuilleDebloquees.length >= 1);
      }

      const totalValide = calculerPointsFeuille(
        exo,
        exo.phases.map((p) => p.id),
      );
      assert.equal(totalValide, exo.noteTotale);
    }
  });

  it('يقيّم اختيار التلميذ في كل مرحلة ويعيد تغذية راجعة واضحة', () => {
    const phase1 = EXERCICES_SIMULATEUR_BAC[0].phases[0];
    const bonneId = phase1.options.find((o) => o.estCorrect)!.id;
    const fausseId = phase1.options.find((o) => !o.estCorrect)!.id;

    assert.equal(evaluerPhaseSimulateur(phase1, bonneId).ok, true);
    assert.equal(evaluerPhaseSimulateur(phase1, fausseId).ok, false);
    assert.equal(calculerPointsFeuille(EXERCICES_SIMULATEUR_BAC[0], [phase1.id]), 0.5);
  });
});
