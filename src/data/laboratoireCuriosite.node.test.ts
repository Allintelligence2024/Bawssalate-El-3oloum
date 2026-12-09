import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  EXPERIENCES_LABO,
  UNITES_LABO,
  experiencesDeUnite,
} from './laboratoireCuriosite';

test('مختبر الفضول يغطّي كل الوحدات الإحدى عشرة بتجربتين تفاعليتين على الأقل لكل وحدة', () => {
  assert.equal(UNITES_LABO.length, 11);
  assert.ok(EXPERIENCES_LABO.length >= 22, `Expected >= 22 experiments, got ${EXPERIENCES_LABO.length}`);

  for (let i = 1; i <= 11; i++) {
    const uid = `u${i}`;
    const liste = experiencesDeUnite(uid);
    assert.ok(
      liste.length >= 2,
      `Unit ${uid} must have at least 2 interactive experiments (found ${liste.length})`,
    );
  }
});

test('كل تجربة تستجيب لتبديل الشروط وحركة المنزلق دون قيم NaN أو انهيار', () => {
  for (const exp of EXPERIENCES_LABO) {
    assert.ok(exp.conditions.length >= 2, `${exp.id} must have at least 2 conditions`);
    assert.ok(exp.sliderMax > exp.sliderMin, `${exp.id} sliderMax must exceed sliderMin`);
    assert.ok(
      exp.quizBonneIndex >= 0 && exp.quizBonneIndex < exp.quizOptions.length,
      `${exp.id} quizBonneIndex out of bounds`,
    );

    const valeursTest = [exp.sliderMin, exp.sliderDefaut, exp.sliderMax];
    const observations = new Set<string>();

    for (const cond of exp.conditions) {
      for (const val of valeursTest) {
        const res = exp.simuler(cond.id, val);
        assert.equal(Number.isFinite(res.valeurA), true, `${exp.id} valeurA must be finite`);
        assert.equal(Number.isFinite(res.valeurB), true, `${exp.id} valeurB must be finite`);
        assert.ok(res.badge.trim().length > 0, `${exp.id} badge must be non-empty`);
        assert.ok(res.observation.trim().length > 0, `${exp.id} observation must be non-empty`);
        assert.ok(res.conclusion.trim().length > 0, `${exp.id} conclusion must be non-empty`);
        observations.add(`${res.badge}|${res.valeurA}|${res.valeurB}`);
      }
    }

    assert.ok(
      observations.size >= 2,
      `${exp.id} simulation output should change when student alters conditions/slider`,
    );
  }
});

test('نصوص مختبر الفضول نظيفة من كلمة باك/بكالوريا ومن الاسم القديم المرشد', () => {
  const interdits = ['بكالوريا', 'الباك', 'المرشد', 'المُرشد'];
  for (const exp of EXPERIENCES_LABO) {
    const sample = [
      exp.titre,
      exp.questionCuriosite,
      exp.quizQuestion,
      exp.quizExplication,
      ...exp.quizOptions,
      ...exp.conditions.map((c) => c.label),
      exp.simuler(exp.conditions[0].id, exp.sliderDefaut).observation,
      exp.simuler(exp.conditions[0].id, exp.sliderDefaut).conclusion,
    ].join(' ');

    for (const mot of interdits) {
      assert.equal(
        sample.includes(mot),
        false,
        `${exp.id} should not contain forbidden term "${mot}"`,
      );
    }
  }
});
