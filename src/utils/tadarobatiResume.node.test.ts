import { test } from 'vitest';
import assert from 'node:assert/strict';
import { EXERCICES_ULTIMES } from '../data/exercicesUltimes';
import type { Etat } from '../types';
import { compteursTadarobati, resumeRevisionErreurs } from './tadarobatiResume';

function etatBase(extra: Partial<Etat> = {}): Etat {
  return {
    version: 2,
    progression: {},
    jalons: {},
    notes: [],
    carnet: [],
    journal: [],
    minutesTotales: 0,
    revisions: 0,
    nom: 'تلميذ',
    dateBac: '2027-06-10',
    seancesComptees: 0,
    ateliers: {},
    consentementSync: false,
    ...extra,
  };
}

test('resumeRevisionErreurs reste masqué pour un élève sans erreurs enregistrées', () => {
  const res = resumeRevisionErreurs(etatBase());
  assert.equal(res.visible, false);
  assert.equal(res.nbErreurs, 0);
});

test('resumeRevisionErreurs détecte les erreurs du carnet et cible صيّاد الفخاخ', () => {
  const res = resumeRevisionErreurs(
    etatBase({
      carnet: [
        {
          id: 'f1',
          ts: '2026-11-29T10:00:00Z',
          contexte: 'الوحدة 1',
          enonce: 'تحديد مقر الاستنساخ',
          donne: 'الهيولى',
          diagnostic: 'الخلط بين مقر الاستنساخ (النواة) ومقر الترجمة (الهيولى)',
        },
      ],
    }),
  );
  assert.equal(res.visible, true);
  assert.equal(res.nbErreurs, 1);
  assert.equal(res.cible, 'fakh');
  assert.match(res.detail, /النواة/);
});

test('compteursTadarobati sépare les exercices ultimes des QCM et compte 22 expériences labo', () => {
  const c = compteursTadarobati(
    etatBase({
      drills: { [EXERCICES_ULTIMES[0].id]: true, q001: true, q002: true },
      schemas: { synapse: true },
      ateliers: {
        d1: { fait: true, ts: '2026-11-29' },
        'u5-synapse': { fait: true, ts: '2026-11-29' },
      },
    }),
  );
  assert.equal(c.ultimesFaits, 1);
  assert.equal(c.ultimesTotal, 6);
  assert.equal(c.drillsFaits, 2);
  assert.equal(c.schemasFaits, 1);
  assert.equal(c.ateliersFaits, 2);
  assert.equal(c.ateliersTotal, 30);
  assert.equal(c.laboTotal, 22);
});
