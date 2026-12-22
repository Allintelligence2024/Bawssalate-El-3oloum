import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildSession5Plan, pickTargetUnitId } from './session5Min';
import { ERROR_SRS_KEY } from './errorSrs';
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
    kafaa: {},
    kafaaHebdo: { debut: '2026-01-01', n: 0 },
    parMinute: {},
    syntheses: {},
    flashcards: {},
    modeIntensif: false,
    ...overrides,
  } as unknown as Etat;
}

const NOW = Date.UTC(2026, 0, 10, 12, 0, 0);

describe('session5Min', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('propose rappel + chaîne quand une erreur est due', () => {
    localStorage.setItem(ERROR_SRS_KEY, JSON.stringify([
      {
        id: 'err1',
        source: 'chaine',
        unitId: 'u5',
        titleAr: 'المشبك',
        mistakeSummaryAr: 'خطأ',
        correctRuleAr: 'قاعدة',
        questionPromptAr: 'سؤال؟',
        options: ['أ', 'ب'],
        correctIndex: 0,
        box: 1,
        nextDueAt: NOW - 1000,
        lastFailedAt: NOW - 3000,
      },
    ]));
    const plan = buildSession5Plan(makeEtat(), NOW);
    expect(plan.blocks[0].kind).toBe('recall');
    expect(plan.blocks.some((b) => b.kind === 'chaine')).toBe(true);
    expect(plan.subtitleAr).toContain('خطأ واحد');
  });

  it('propose 2 chaînes quand aucune erreur due', () => {
    const plan = buildSession5Plan(makeEtat(), NOW);
    const chainBlocks = plan.blocks.filter((b) => b.kind === 'chaine');
    expect(chainBlocks.length).toBeGreaterThanOrEqual(2);
    expect(plan.blocks.some((b) => b.kind === 'recall')).toBe(false);
  });

  it('cible l’unité la moins maîtrisée', () => {
    const etat = makeEtat({
      jalons: { u1: { fait: true }, u2: { fait: true }, u3: { fait: true } } as any,
      progression: {
        '1-1': { statut: 'terminee' },
        '1-2': { statut: 'terminee' },
        '1-3': { statut: 'terminee' },
      } as any,
    });
    const unitId = pickTargetUnitId(etat);
    expect(unitId).not.toBe('u1');
  });
});
