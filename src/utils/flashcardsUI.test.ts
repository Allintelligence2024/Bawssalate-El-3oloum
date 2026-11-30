import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { etatVierge } from '../types';
import {
  calculerStadeArbre,
  CAPTAIN_MIFTAH_SRC,
  ficheRapidePourCarte,
  filtrerSessionCartes,
  libelleBoiteLeitner,
  META_TYPE_CARTE,
  STADES_ARBRE,
} from './flashcardsUI';

test('transparent Captain Miftah PNG exists on disk and is non-empty', () => {
  const fullPath = path.join(process.cwd(), 'public', CAPTAIN_MIFTAH_SRC.replace(/^\//, ''));
  assert.equal(fs.existsSync(fullPath), true, `Missing asset: ${fullPath}`);
  const stat = fs.statSync(fullPath);
  assert.ok(stat.size > 10_000, `Asset unexpectedly small: ${stat.size} bytes`);
});

test('META_TYPE_CARTE covers all three card types with Arabic copy', () => {
  for (const t of ['preuve', 'rappel', 'piege'] as const) {
    assert.ok(META_TYPE_CARTE[t].libelle.length > 0);
    assert.ok(META_TYPE_CARTE[t].versoTitre.length > 0);
    assert.ok(META_TYPE_CARTE[t].deviseFront.length > 0);
    assert.ok(META_TYPE_CARTE[t].chuchotementBack.length > 0);
  }
});

test('calculerStadeArbre clamps cleanly within 0..5', () => {
  assert.equal(STADES_ARBRE.length, 6);
  assert.equal(calculerStadeArbre(0, 0), 2);
  assert.equal(calculerStadeArbre(10, 0), 5);
  assert.equal(calculerStadeArbre(0, 10), 0);
  assert.equal(calculerStadeArbre(3, 1), 4);
});

test('libelleBoiteLeitner maps boxes 1, 2, 3 accurately', () => {
  assert.equal(libelleBoiteLeitner(undefined).delai, 'غدًا');
  assert.equal(libelleBoiteLeitner(1).titre, 'الصندوق 1');
  assert.equal(libelleBoiteLeitner(2).delai, '3 أيام');
  assert.equal(libelleBoiteLeitner(3).delai, 'أسبوع');
});

test('filtrerSessionCartes filters due cards by type and supports free review mode', () => {
  const etat = etatVierge();
  etat.progression['d1-u1-l1-expression-genique'] = {
    statut: 'terminee',
    phases: [1, 2, 3, 4, 5, 6],
    minutes: 20,
    repetitions: 1,
    intervalle: 3,
    facilite: 2.5,
  };
  const allDue = filtrerSessionCartes(etat, 'tous', false, '2026-11-30');
  assert.equal(allDue.length, 3);
  const onlyPreuve = filtrerSessionCartes(etat, 'preuve', false, '2026-11-30');
  assert.equal(onlyPreuve.length, 1);
  assert.equal(onlyPreuve[0].type, 'preuve');

  // Mark all 3 cards answered for next week → due session empty, free mode still returns 3
  etat.flashcards = {};
  for (const c of allDue) {
    etat.flashcards[c.id] = { boite: 3, prochaine: '2026-12-10', vues: 3 };
  }
  assert.equal(filtrerSessionCartes(etat, 'tous', false, '2026-11-30').length, 0);
  assert.equal(filtrerSessionCartes(etat, 'tous', true, '2026-11-30').length, 3);
});

test('ficheRapidePourCarte extracts real gold summary points for lessons', () => {
  const f = ficheRapidePourCarte('d1-u1-l1-expression-genique');
  assert.ok(f.uniteTitre.includes('الوحدة 1'));
  assert.ok(f.points.length >= 2);
  assert.ok(f.callout.length > 10);
});
