import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
  type RotatableDefi,
} from './methodoRotation';

function installLocalStorageMock() {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; },
  });
  return store;
}

function pool12(): RotatableDefi[] {
  const out: RotatableDefi[] = [];
  for (const u of ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']) {
    out.push({ id: `${u}-a`, unitId: u });
    out.push({ id: `${u}-b`, unitId: u });
  }
  return out;
}

describe('methodoRotation', () => {
  beforeEach(() => { installLocalStorageMock(); localStorage.clear(); });

  it('élève u1..u5, pool ≥6 : 1re visite = 3 défis u1..u5 à unités distinctes', () => {
    const picks = pickRotatedChallenges({ pool: pool12(), learnedUnitIds: ['u1', 'u2', 'u3', 'u4', 'u5'], count: 3, history: null });
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p) => p.unitId)).size).toBe(3);
    for (const p of picks) {
      expect(['u1', 'u2', 'u3', 'u4', 'u5']).toContain(p.unitId);
      expect(p.isMethodOnlyFallback).toBe(false);
    }
  });

  it('2e visite exclut lastShownIds', () => {
    const pool = pool12();
    const first = pickRotatedChallenges({ pool, learnedUnitIds: ['u1', 'u2', 'u3', 'u4', 'u5'], count: 3, history: null });
    let map = chargerRotation();
    map = appliquerRotationResult(map, 'poches', first.map((p) => p.id), []);
    const second = pickRotatedChallenges({ pool, learnedUnitIds: ['u1', 'u2', 'u3', 'u4', 'u5'], count: 3, history: map['poches'] });
    const firstIds = new Set(first.map((p) => p.id));
    for (const p of second) expect(firstIds.has(p.id)).toBe(false);
    expect(second).toHaveLength(3);
  });

  it('élève u1 avec 1 seul défi en portée : complète à 3 avec isMethodOnlyFallback', () => {
    const pool: RotatableDefi[] = [
      { id: 'u1-only', unitId: 'u1' },
      { id: 'u6-x', unitId: 'u6' },
      { id: 'u9-y', unitId: 'u9' },
      { id: 'u11-z', unitId: 'u11' },
    ];
    const picks = pickRotatedChallenges({ pool, learnedUnitIds: ['u1'], count: 3, history: null });
    expect(picks).toHaveLength(3);
    expect(picks[0].id).toBe('u1-only');
    expect(picks[0].isMethodOnlyFallback).toBe(false);
    expect(picks.filter((p) => p.isMethodOnlyFallback)).toHaveLength(2);
    expect(new Set(picks.map((p) => p.id)).size).toBe(3);
  });

  it('jamais u6..u11 quand le pool u1..u5 suffit', () => {
    const picks = pickRotatedChallenges({ pool: pool12(), learnedUnitIds: ['u1', 'u2', 'u3', 'u4', 'u5'], count: 3, history: { lastShownIds: [], seenIds: [], masteredIds: [] } });
    for (const p of picks) expect(p.unitId).not.toBe('u6');
    expect(picks.every((p) => !p.isMethodOnlyFallback)).toBe(true);
  });

  it('persistance tolérante au JSON corrompu', () => {
    localStorage.setItem('boussole_methodo_rotation_v1', '{bad');
    expect(chargerRotation()).toEqual({});
    let map = appliquerRotationResult({}, 'stylo', ['a'], ['a']);
    map = appliquerRotationResult(map, 'stylo', ['b'], []);
    expect(map['stylo'].lastShownIds).toEqual(['b']);
    expect(map['stylo'].seenIds).toEqual(['a', 'b']);
    expect(map['stylo'].masteredIds).toEqual(['a']);
    expect(chargerRotation()['stylo'].seenIds).toEqual(['a', 'b']);
  });
});
