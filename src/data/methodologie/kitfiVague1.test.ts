import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  calculerResultatDiagnostic,
  calculerStatsVague1,
  CAPSULES_SNV,
  CAS_PLAN_DOUBLE_P3,
  CAS_USINE_CONCLUSION,
  CAS_VALIDATION_PROGRESSIVE,
  DEFIS_VERBES_CAMELEONS,
  DUOS_VERBES_PIEGES,
  evaluerEtapeValidation,
  evaluerPlanDouble,
  FILIERES_BAC,
  PHRASES_ANALYSE_RELATION_EXPLICATION,
  progresVague1Initial,
  QUESTIONS_DIAGNOSTIC_METHODO,
} from './kitfiVague1';

test('FILIERES_BAC defines official SE (3 exercises) and Math (2 exercises) exam structures', () => {
  assert.equal(FILIERES_BAC.se.coefficient, 6);
  assert.equal(FILIERES_BAC.se.exercices.length, 3);
  assert.equal(FILIERES_BAC.math.coefficient, 2);
  assert.equal(FILIERES_BAC.math.exercices.length, 2);
  assert.ok(CAPSULES_SNV.length >= 6);
});

test('DEFIS_VERBES_CAMELEONS has 6 unique challenges each with exactly 1 correct answer', () => {
  assert.equal(DEFIS_VERBES_CAMELEONS.length, 6);
  const ids = new Set(DEFIS_VERBES_CAMELEONS.map((d) => d.id));
  assert.equal(ids.size, 6);
  for (const d of DEFIS_VERBES_CAMELEONS) {
    assert.equal(d.options.filter((o) => o.estCorrect).length, 1);
    assert.ok(d.modelePapier.length >= 1);
  }
});

test('Conclusion factory and Clause classifier cover all 3 clause types and fix Chloroquine pH direction', () => {
  assert.equal(PHRASES_ANALYSE_RELATION_EXPLICATION.length, 10);
  const types = new Set(PHRASES_ANALYSE_RELATION_EXPLICATION.map((p) => p.typeExact));
  assert.deepEqual([...types].sort(), ['deconstruction', 'explication', 'relation']);

  assert.equal(CAS_USINE_CONCLUSION.length, 6);
  for (const c of CAS_USINE_CONCLUSION) {
    assert.equal(c.options.filter((o) => o.estCorrect).length, 1);
  }
  const chloro = CAS_USINE_CONCLUSION.find((c) => c.id === 'conc-04-chloroquine');
  assert.ok(chloro);
  const bonne = chloro.options.find((o) => o.estCorrect);
  assert.ok(bonne?.texte.includes('من 6.4 إلى 7.1'));
});

test('CAS_VALIDATION_PROGRESSIVE evaluates incomplete, wrong, and perfect hypothesis statuses accurately', () => {
  assert.equal(CAS_VALIDATION_PROGRESSIVE.length, 3);
  const rifa = CAS_VALIDATION_PROGRESSIVE[0];
  const etape1 = rifa.etapes[0];

  assert.equal(evaluerEtapeValidation(etape1, { h1: 'confirmee' }).statut, 'incomplet');
  assert.equal(
    evaluerEtapeValidation(etape1, { h1: 'infirmee', h2: 'infirmee', h3: 'infirmee' }).statut,
    'erreur',
  );
  assert.equal(
    evaluerEtapeValidation(etape1, { h1: 'confirmee', h2: 'infirmee', h3: 'infirmee' }).ok,
    true,
  );
});

test('CAS_PLAN_DOUBLE_P3 rejects intruders and validates exact dual-state Part-III columns', () => {
  assert.equal(CAS_PLAN_DOUBLE_P3.length, 3);
  const sarin = CAS_PLAN_DOUBLE_P3[0];

  const badIntrus: Record<string, 'normal' | 'anormal' | 'ecarte'> = {};
  for (const b of sarin.boites) {
    badIntrus[b.id] = b.colonneAttendue === 'intrus' ? 'anormal' : b.colonneAttendue;
  }
  assert.equal(evaluerPlanDouble(sarin, badIntrus).ok, false);

  const good: Record<string, 'normal' | 'anormal' | 'ecarte'> = {};
  for (const b of sarin.boites) {
    good[b.id] = b.colonneAttendue === 'intrus' ? 'ecarte' : b.colonneAttendue;
  }
  assert.equal(evaluerPlanDouble(sarin, good).ok, true);
});

test('DUOS_VERBES_PIEGES and 3-minute diagnostic identify weakest step accurately', () => {
  assert.equal(DUOS_VERBES_PIEGES.length, 5);
  for (const d of DUOS_VERBES_PIEGES) {
    assert.equal(d.optionsFlash.filter((o) => o.estCorrect).length, 1);
  }

  assert.equal(QUESTIONS_DIAGNOSTIC_METHODO.length, 8);
  // Fail only Step 2 questions -> diagnostic must pinpoint etape2 & conclusions
  const reponses: Record<string, string> = {};
  for (const q of QUESTIONS_DIAGNOSTIC_METHODO) {
    const bonne = q.options.find((o) => o.estCorrect)!;
    const fausse = q.options.find((o) => !o.estCorrect)!;
    reponses[q.id] = q.etape === 'etape2' ? fausse.id : bonne.id;
  }
  const res = calculerResultatDiagnostic(reponses);
  assert.equal(res.scoreTotal, 6);
  assert.equal(res.etapeFaible, 'etape2');
  assert.equal(res.outilPrioritaire, 'conclusions');

  const stats = calculerStatsVague1(progresVague1Initial());
  assert.equal(stats.totalFaits, 0);
  assert.equal(stats.totalGlobal, 6 + 10 + 6 + 3 + 3 + 5);
});
