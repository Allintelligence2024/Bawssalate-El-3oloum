import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  DEFIS_TACHES_METHODO,
  evaluerChoixTache,
  filtrerVerbes26,
  QUIZ_SCHEMAS_3,
  TYPES_SCHEMAS_3,
  VERBES_ADAIYA_26,
} from './kitfiMethodo';

test('VERBES_ADAIYA_26 contains exactly 26 unique BAC action verbs with complete fields', () => {
  assert.equal(VERBES_ADAIYA_26.length, 26);
  const ids = new Set(VERBES_ADAIYA_26.map((v) => v.id));
  assert.equal(ids.size, 26);
  for (const v of VERBES_ADAIYA_26) {
    assert.ok(v.verbe.length > 0);
    assert.ok(v.roleExact.length > 10);
    assert.ok(v.formuleInterdite.length > 5);
    assert.ok(v.formuleGarantie.length > 5);
    assert.ok(v.exempleBac.length > 5);
  }
});

test('filtrerVerbes26 filters cleanly by cognitive family and Arabic search query', () => {
  const all = filtrerVerbes26('tous', '');
  assert.equal(all.length, 26);

  const analyse = filtrerVerbes26('analyse', '');
  assert.ok(analyse.length >= 5);
  assert.ok(analyse.every((v) => v.famille === 'analyse'));

  const search = filtrerVerbes26('tous', 'صادق');
  assert.equal(search.length, 1);
  assert.ok(search[0].verbe.includes('صادق'));
});

test('DEFIS_TACHES_METHODO covers both simple and complex BAC instructions with skeletons', () => {
  assert.ok(DEFIS_TACHES_METHODO.length >= 12);
  const simples = DEFIS_TACHES_METHODO.filter((d) => d.type === 'simple');
  const complexes = DEFIS_TACHES_METHODO.filter((d) => d.type === 'complexe');
  assert.ok(simples.length >= 5);
  assert.ok(complexes.length >= 5);

  const sample = complexes[0];
  assert.equal(evaluerChoixTache(sample, 'complexe').ok, true);
  assert.equal(evaluerChoixTache(sample, 'simple').ok, false);
  assert.ok(sample.squelette.length >= 2);
});

test('TYPES_SCHEMAS_3 and QUIZ_SCHEMAS_3 cover all 3 diagram types accurately', () => {
  assert.equal(TYPES_SCHEMAS_3.length, 3);
  const ids = new Set(TYPES_SCHEMAS_3.map((t) => t.id));
  assert.deepEqual(ids, new Set(['fonctionnel', 'interpretatif', 'bilan']));
  assert.equal(QUIZ_SCHEMAS_3.length, 3);
  for (const q of QUIZ_SCHEMAS_3) {
    assert.ok(ids.has(q.bonneReponse));
  }
});
