import { describe, expect, it } from 'vitest';
import { cartesErreursOuvertes, idCarteErreur } from '../errorToSrs';
import { appliquerRevueSrs, appliquerClotureErreurSrs, construireSessionSrs } from '../srsBridge';
import type { ErrorLogEntry } from '../errorLog';
import { etatVierge } from '../../types';

function err(id: string, mastered = false): ErrorLogEntry {
  return {
    id, uniteId: 'u1', competence: 'documents', sourceType: 'bac', sourceId: `src-${id}`,
    titre: `Titre ${id}`, detail: `Detail ${id}`, nextReviewAt: Date.now(), consecutiveSuccesses: 0, mastered, createdAt: Date.now(),
  } as ErrorLogEntry;
}

describe('errorToSrs bridge', () => {
  it('generates deduplicated cards from open errors only', () => {
    const cards = cartesErreursOuvertes([err('a'), err('a'), err('b', true), err('c')]);
    expect(cards.map((c) => c.id)).toEqual([idCarteErreur('a'), idCarteErreur('c')]);
  });

  it('builds session capped at 15 and prioritizes due open error cards', () => {
    const etat = etatVierge();
    const errors = Array.from({ length: 20 }, (_, i) => err(`e${i}`));
    const { session } = construireSessionSrs({ etat, errorLog: errors, uniteActuelle: 'u1', jour: '2026-06-01', limite: 15 });
    expect(session.length).toBe(15);
    expect(session[0].id.startsWith('err-srs:')).toBe(true);
  });

  it('single good review does NOT close error; two spaced good recalls (>=24h apart, q>=4) closes it', () => {
    const log = [err('x')];
    const first = appliquerRevueSrs(undefined, 5, '2026-06-01');
    const logAfterFirst = appliquerClotureErreurSrs(log, idCarteErreur('x'), first, 5, Date.parse('2026-06-01T00:00:00Z'));
    expect(logAfterFirst[0].mastered).toBe(false);

    const second = appliquerRevueSrs(first, 5, '2026-06-02');
    const logAfterSecond = appliquerClotureErreurSrs(logAfterFirst, idCarteErreur('x'), second, 5, Date.parse('2026-06-02T00:00:00Z'));
    expect(logAfterSecond[0].mastered).toBe(true);
  });
});
