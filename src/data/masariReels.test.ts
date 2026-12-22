import { test } from 'vitest';
import assert from 'node:assert/strict';
import { CHEMIN, DOMAINES, UNITES, cleItem } from './programme';
import { etatVierge } from '../types';
import {
  MASARI_DOMAINES,
  MASARI_UNITES,
  calculerEtatNoeud,
  calculerGeometrieSCurve,
  calculerNiveauEveil,
  itemsUniteComplets,
  obtenirQuizOr,
} from './masariReels';

test('every official domain and all 11 units have complete Masari visual metadata', () => {
  assert.equal(DOMAINES.length, 3);
  for (const d of DOMAINES) {
    const meta = MASARI_DOMAINES[d.id as 'd1' | 'd2' | 'd3'];
    assert.ok(meta, `missing domain meta for ${d.id}`);
    assert.ok(meta.court.length > 0);
  }

  assert.equal(UNITES.length, 11);
  for (const u of UNITES) {
    const meta = MASARI_UNITES[u.id];
    assert.ok(meta, `missing unit meta for ${u.id}`);
    assert.ok(meta.bannerBg.includes('linear-gradient'));
    assert.equal(meta.artSvgId, u.id, `unit ${u.id} must specify artSvgId`);
  }
});

test('itemsUniteComplets includes prerequis, all lessonIds, and trailing Unit Bridge for every unit', () => {
  for (const u of UNITES) {
    const items = itemsUniteComplets(u.id);
    const expected = (u.prerequis?.length ?? 0) + u.lessonIds.length + 1;
    assert.equal(items.length, expected, `unexpected node count for ${u.id}`);
    const last = items[items.length - 1];
    assert.equal(last.type, 'jalon');
    if (last.type === 'jalon') {
      assert.equal(last.uniteId, u.id);
    }
  }
});

test('dynamic S-curve geometry produces bounded non-overlapping coordinates and 8 blooms for N=3..10', () => {
  for (let n = 3; n <= 10; n++) {
    const g = calculerGeometrieSCurve(n);
    assert.equal(g.points.length, n);
    assert.equal(g.blooms.length, 8);
    assert.ok(g.pathD.startsWith('M '));
    assert.ok(g.stageHeightPx >= 430);

    // First node stays clear of top-left 3D art pocket; last node stays clear of bottom-right mascot pocket
    assert.ok(g.points[0].xPct >= 60, `N=${n}: first node xPct=${g.points[0].xPct} too far left`);
    assert.ok(g.points[n - 1].xPct <= 50, `N=${n}: last node xPct=${g.points[n - 1].xPct} too far right`);

    // Strictly monotonic Y with comfortable vertical spacing
    for (let i = 1; i < n; i++) {
      const dy = g.points[i].ySvg - g.points[i - 1].ySvg;
      assert.ok(dy >= 65, `N=${n}: vertical gap too tight (${dy}px) between nodes ${i - 1} and ${i}`);
    }
  }
});

test('awakening tier normalizes proportionally across short and long units', () => {
  assert.equal(calculerNiveauEveil(0, 0, 10), 'awake-0');
  assert.equal(calculerNiveauEveil(1, 0, 10), 'awake-1');
  assert.equal(calculerNiveauEveil(3, 0, 10), 'awake-2');
  assert.equal(calculerNiveauEveil(6, 0, 10), 'awake-3');
  assert.equal(calculerNiveauEveil(8, 0, 10), 'awake-4');
  assert.equal(calculerNiveauEveil(10, 0, 10), 'awake-5');
  assert.equal(calculerNiveauEveil(10, 10, 10), 'awake-golden');
  // Short 3-node unit (u8)
  assert.equal(calculerNiveauEveil(0, 0, 3), 'awake-0');
  assert.equal(calculerNiveauEveil(1, 0, 3), 'awake-2');
  assert.equal(calculerNiveauEveil(3, 0, 3), 'awake-5');
  assert.equal(calculerNiveauEveil(3, 3, 3), 'awake-golden');
});

test('node visual state accurately reflects dead, in-progress focal, alive, and golden persistence', () => {
  const etat = etatVierge();
  const item = { type: 'lecon' as const, id: 'phase1_chapitres_1_2' };
  const cle = cleItem(item);

  const sDead = calculerEtatNoeud(etat, item, cle);
  assert.equal(sDead.state, 'dead');
  assert.equal(sDead.estFocal, true);
  assert.equal(sDead.enCours, false);

  etat.progression[item.id] = {
    statut: 'en_cours',
    phases: [1],
    minutes: 5,
    repetitions: 0,
    intervalle: 0,
    facilite: 2.5,
  };
  const sEnCours = calculerEtatNoeud(etat, item, cle);
  assert.equal(sEnCours.state, 'dead');
  assert.equal(sEnCours.enCours, true);

  etat.progression[item.id].statut = 'terminee';
  const sAlive = calculerEtatNoeud(etat, item, cle);
  assert.equal(sAlive.state, 'alive');
  assert.equal(sAlive.estFocal, false);

  etat.noeudsOr = { [cle]: '2026-11-30' };
  const sGold = calculerEtatNoeud(etat, item, cle);
  assert.equal(sGold.state, 'golden');
});

test('every single item in CHEMIN yields a valid, deterministically shuffled Golden Quiz', () => {
  assert.ok(CHEMIN.length >= 60);
  for (const item of CHEMIN) {
    const q = obtenirQuizOr(item);
    assert.ok(q.question.trim().length > 8, `empty question for ${cleItem(item)}`);
    assert.ok(q.options.length >= 3, `too few options for ${cleItem(item)}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    assert.ok(q.explication.trim().length > 5);

    // Deterministic across calls
    const q2 = obtenirQuizOr(item);
    assert.deepEqual(q, q2);
  }
});

test('u1..u11 Golden Quizzes are unit-specific and never duplicate u4 CMH across other units', () => {
  const seenQuestions = new Set<string>();
  for (const u of UNITES) {
    const qJalon = obtenirQuizOr({ type: 'jalon', uniteId: u.id });
    const qDirect = obtenirQuizOr({ type: 'lecon', id: u.id });
    assert.equal(qJalon.question, qDirect.question, `direct lookup for ${u.id} must match its unit jalon`);
    assert.ok(!seenQuestions.has(qJalon.question), `duplicate gold quiz question on ${u.id}`);
    seenQuestions.add(qJalon.question);

    const blob = `${qJalon.question} ${qJalon.options.join(' ')} ${qJalon.explication}`;
    if (u.id === 'u4') {
      assert.ok(blob.includes('CMH'), 'u4 gold quiz must cover CMH/Immunity');
    } else {
      assert.ok(!blob.includes('CMH'), `unit ${u.id} must not inherit u4 CMH quiz`);
    }
  }
  assert.ok(obtenirQuizOr({ type: 'jalon', uniteId: 'u1' }).options.join(' ').includes('ARNm'));
  assert.ok(obtenirQuizOr({ type: 'jalon', uniteId: 'u2' }).question.includes('البنية الفراغية'));
  assert.ok(obtenirQuizOr({ type: 'jalon', uniteId: 'u3' }).question.includes('التكامل المحفّز'));
});

