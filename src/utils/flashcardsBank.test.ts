import { test } from 'vitest';
import assert from 'node:assert/strict';
import { etatVierge } from '../types';
import { UNITES } from '../data/programme';
import {
  construireSessionBanque,
  normaliserQuestionCarte,
  statsBanqueParUnite,
  toutesLesCartesBanque,
} from './flashcardsBank';

test('flashcards bank contains at least 1,000 unique, clean BAC cards across all 11 units', () => {
  const cartes = toutesLesCartesBanque();
  assert.ok(cartes.length >= 1000, `Expected >= 1000 cards, got ${cartes.length}`);

  const ids = new Set<string>();
  for (const c of cartes) {
    assert.ok(!ids.has(c.id), `Duplicate card id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.recto.length >= 6, `Card ${c.id} recto too short: ${c.recto}`);
    assert.ok(c.verso.length >= 1 && c.verso[0].length >= 2, `Card ${c.id} verso empty`);
    assert.ok(
      !/^(اختر العبارة|ما الخيار الموافق)/.test(c.recto),
      `Card ${c.id} retained MCQ phrasing: ${c.recto}`,
    );
  }
});

test('every single one of the 11 units has generous card coverage (>= 60 cards) and all 3 card types', () => {
  const stats = statsBanqueParUnite();
  assert.equal(Object.keys(stats).length, UNITES.length);
  for (const u of UNITES) {
    const s = stats[u.id];
    assert.ok(s, `Missing stats for unit ${u.id}`);
    assert.ok(s.total >= 60, `Unit ${u.id} (${u.titre}) only has ${s.total} cards`);
    assert.ok(s.rappel >= 10, `Unit ${u.id} has too few rappel cards (${s.rappel})`);
    assert.ok(s.preuve >= 10, `Unit ${u.id} has too few preuve cards (${s.preuve})`);
    assert.ok(s.piege >= 4, `Unit ${u.id} has too few piege cards (${s.piege})`);
  }
});

test('normaliserQuestionCarte converts MCQ phrasing into clean active-recall questions', () => {
  assert.equal(
    normaliserQuestionCarte('اختر العبارة العلمية الصحيحة بخصوص «قاعدة التكامل».'),
    'ما العبارة العلمية الصحيحة بخصوص «قاعدة التكامل»؟',
  );
  assert.equal(
    normaliserQuestionCarte('ما الخيار الموافق للبرنامج عندما نذكر «AUG»؟'),
    'ما المعلومة الدقيقة في البرنامج حول «AUG»؟',
  );
  assert.equal(
    normaliserQuestionCarte('أكمل: «يرتبط مصطلح ARNm في البرنامج بـ ________.»'),
    'بماذا يرتبط مصطلح «ARNm» في البرنامج؟',
  );
});

test('construireSessionBanque filters by units, type, session size, and prioritizes Leitner due cards', () => {
  const etat = etatVierge();
  const resAll = construireSessionBanque({
    etat,
    uniteIds: [],
    filtre: 'tous',
    taille: 25,
    jour: '2026-12-06',
  });
  assert.equal(resAll.session.length, 25);
  assert.ok(resAll.totalEligible >= 1000);
  // Round-robin interleaving should cover multiple distinct units in the first 11 cards
  const unitsInFirst11 = new Set(resAll.session.slice(0, 11).map((c) => c.uniteId));
  assert.equal(unitsInFirst11.size, 11);

  const resU4 = construireSessionBanque({
    etat,
    uniteIds: ['u4'],
    filtre: 'preuve',
    taille: 'all',
    jour: '2026-12-06',
  });
  assert.ok(resU4.session.length >= 20);
  assert.equal(resU4.session.every((c) => c.uniteId === 'u4' && c.type === 'preuve'), true);

  // Leitner due card from Box 1 must come before brand-new cards
  const targetCard = resU4.session[resU4.session.length - 1];
  etat.flashcards = {
    [targetCard.id]: { boite: 1, prochaine: '2026-12-05', vues: 2 },
  };
  const prioritized = construireSessionBanque({
    etat,
    uniteIds: ['u4'],
    filtre: 'preuve',
    taille: 12,
    jour: '2026-12-06',
  });
  assert.equal(prioritized.session[0].id, targetCard.id);
});
