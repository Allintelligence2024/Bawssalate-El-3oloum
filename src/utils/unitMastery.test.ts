import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  computeUnitMastery,
  getMethodoDefiIdForLesson,
  LESSON_TO_METHODO_DEFI,
  REAL_BAC_EXOS_BY_UNIT,
} from './unitMastery';
import { SUJETS_PUBLIES } from '../data/bac/publies';
import { BANQUE_UNITES, BANQUE_STORAGE_KEY } from '../data/methodologie/banqueUnitesMethodo';
import type { Etat } from '../types';

function installLocalStorageMock() {
  const store = new Map<string, string>();
  const mock = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; },
  };
  vi.stubGlobal('localStorage', mock);
  return mock;
}

function makeEtat(overrides: Partial<Etat> = {}): Etat {
  return {
    progression: {},
    revisions: 0,
    notes: [],
    journal: [],
    examensBlancs: [],
    rattrapages: [],
    fakh: {},
    drills: {},
    jalons: {},
    ateliers: {},
    bacExercices: {},
    ...overrides,
  } as unknown as Etat;
}

describe('unitMastery', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('tous les exercices Bac mappés existent réellement dans SUJETS_PUBLIES (0 lien mort)', () => {
    const sujetMap = new Map(SUJETS_PUBLIES.map((s) => [s.id, s]));
    for (const [, refs] of Object.entries(REAL_BAC_EXOS_BY_UNIT)) {
      for (const ref of refs) {
        const s = sujetMap.get(ref.sujetId);
        expect(s, `sujet introuvable: ${ref.sujetId}`).toBeTruthy();
        expect(s!.exercices.some((e) => e.numero === ref.exoNum)).toBe(true);
      }
    }
  });

  it('tous les défis méthodo mappés depuis les leçons existent réellement dans BANQUE_UNITES', () => {
    const allDefiIds = new Set(BANQUE_UNITES.flatMap((u) => u.defis.map((d) => d.id)));
    for (const [lessonId, defiId] of Object.entries(LESSON_TO_METHODO_DEFI)) {
      expect(allDefiIds.has(defiId), `défi introuvable pour ${lessonId}: ${defiId}`).toBe(true);
    }
    expect(getMethodoDefiIdForLesson('d1-u1-l1-expression-genique')).toBe('u1-uridine-radioactive');
  });

  it('calcule les 4 voyants correctement pour u1 (vert sur méthodo >= 3 et bac fait)', () => {
    const u1Defis = BANQUE_UNITES.find((u) => u.id === 'u1')!.defis.slice(0, 3);
    const prog: Record<string, true> = {};
    for (const d of u1Defis) prog[d.id] = true;
    localStorage.setItem(BANQUE_STORAGE_KEY, JSON.stringify(prog));

    const summary = computeUnitMastery(
      'u1',
      makeEtat({
        bacExercices: { '2025-1:1': true },
      }),
    );

    expect(summary.methodo.tone).toBe('emerald');
    expect(summary.methodoDone).toBe(3);
    expect(summary.bac.tone).toBe('emerald');
    expect(summary.hasBacMapping).toBe(true);
  });

  it('marque الباك comme غير متاح (na) sur une unité sans sujet officiel mappé (u9)', () => {
    const summary = computeUnitMastery('u9', makeEtat());
    expect(summary.bac.tone).toBe('na');
    expect(summary.bac.detailAr).toBe('غير متاح');
    expect(summary.hasBacMapping).toBe(false);
  });
});
