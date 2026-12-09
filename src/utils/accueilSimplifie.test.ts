// src/utils/accueilSimplifie.test.ts
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { etatVierge } from '../types';
import {
  resumerNoteBac,
  resumerUniteCourante,
  sessionJourSelonEnergie,
} from './accueilSimplifie';
import type { Mission } from './planDuJour';

const SAMPLE_MISSION: Mission = {
  type: 'noeud',
  minutes: 3,
  titre: 'اقرأ بسؤال · مفهوم الإنزيم',
  savoirFaire: 'تحدّد سؤال الدرس قبل أن تقرأ، فتعرف ما تبحث عنه.',
  pourquoi: 'مهمّة واحدة. لا أكثر اليوم.',
  cle: 'u3-l1',
};

test('resumerUniteCourante uses onboarding unit and counts only that unit lessons', () => {
  const etat = {
    ...etatVierge(),
    onboarding: {
      termine: true,
      uniteDepart: 'u3',
      obstaclePrincipal: 'methodologie' as const,
      dateConfig: '2026-12-05T00:00:00.000Z',
    },
  };

  const res = resumerUniteCourante(etat);
  assert.equal(res.unite.id, 'u3');
  assert.equal(res.leconsFaites, 0);
  assert.ok(res.leconsTotal > 0 && res.leconsTotal <= 12, 'should count only unit lessons, not 67');
  assert.equal(res.pourcentage, 0);
});

test('resumerNoteBac reports unmeasured when no readiness exam exists', () => {
  const res = resumerNoteBac(etatVierge());
  assert.equal(res.mesuree, false);
  assert.equal(res.derniereNote, null);
  assert.equal(res.essais, 0);
});

test('resumerNoteBac computes latest score and improvement delta across attempts', () => {
  const etat = {
    ...etatVierge(),
    examensReadiness: [
      {
        id: 'r1',
        date: '2026-12-01',
        portee: 'unite' as const,
        uniteId: 'u3',
        labelPortee: 'الوحدة 3 · النشاط الإنزيمي',
        noteSur20: 7.5,
        details: { connaissance: 2, methodologie: 2.5, redaction: 3 },
        faiblesses: [],
      },
      {
        id: 'r2',
        date: '2026-12-05',
        portee: 'unite' as const,
        uniteId: 'u3',
        labelPortee: 'الوحدة 3 · النشاط الإنزيمي',
        noteSur20: 13.25,
        details: { connaissance: 3.75, methodologie: 4.5, redaction: 5 },
        faiblesses: [],
      },
    ],
  };

  const res = resumerNoteBac(etat);
  assert.equal(res.mesuree, true);
  assert.equal(res.premiereNote, 7.5);
  assert.equal(res.derniereNote, 13.25);
  assert.equal(res.delta, 5.75);
  assert.equal(res.essais, 2);
});

test('sessionJourSelonEnergie adapts a single clear CTA for each energy state', () => {
  const { unite } = resumerUniteCourante(etatVierge());

  const fatigue = sessionJourSelonEnergie('fatigue', SAMPLE_MISSION, unite);
  assert.equal(fatigue.cible, 'sprint');
  assert.match(fatigue.libelleBouton, /2 د/);

  const moyen = sessionJourSelonEnergie('moyen', SAMPLE_MISSION, unite);
  assert.equal(moyen.cible, 'mission');
  assert.equal(moyen.libelleBouton, 'ابدأ 3 دقائق');

  const forme = sessionJourSelonEnergie('forme', SAMPLE_MISSION, unite);
  assert.equal(forme.cible, 'ultimes');
  assert.match(forme.libelleBouton, /8 د/);
});
