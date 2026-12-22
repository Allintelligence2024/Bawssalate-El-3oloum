import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildSession5Plan, buildSessionPlan, pickTargetUnitId } from './session5Min';
import { ERROR_SRS_KEY, type ErrorSrsItem } from './errorSrs';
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

const SAMPLE_MISTAKE: ErrorSrsItem = {
  id: 'err-u2',
  source: 'chaine',
  unitId: 'u2',
  titleAr: 'البنية والوظيفة',
  mistakeSummaryAr: 'خطأ في الربط',
  correctRuleAr: 'وظيفة البروتين مرتبطة ببنيته الفراغية',
  questionPromptAr: 'ما الذي يحدّد وظيفة البروتين؟',
  options: ['بنيته الفراغية', 'عدد النيوكليوتيدات فقط'],
  correctIndex: 0,
  box: 1,
  nextDueAt: NOW - 1000,
  lastFailedAt: NOW - 3 * 24 * 60 * 60 * 1000,
};

describe('session5Min (legacy exports)', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('propose rappel + chaîne quand une erreur est due', () => {
    localStorage.setItem(ERROR_SRS_KEY, JSON.stringify([SAMPLE_MISTAKE]));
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

describe('buildSessionPlan (multi-énergie 5 / 12 / 20 & 70/30)', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('construit un plan 5 min (2 blocs: 5 flashcards + 1 chaîne) filtré sur learnedUnitIds', () => {
    const learned = ['u1', 'u2', 'u3', 'u4', 'u5'];
    const plan = buildSessionPlan({ energy: 5, learnedUnitIds: learned, dueMistakes: [] });

    expect(plan.energy).toBe(5);
    expect(plan.blocks).toHaveLength(2);
    expect(plan.blocks[0].kind).toBe('flashcards');
    expect(plan.blocks[1].kind).toBe('chaine');
    expect(plan.split70_30Applied).toBe(true);

    const fc = plan.blocks[0];
    if (fc.kind === 'flashcards') {
      expect(fc.cards).toHaveLength(5);
      for (const c of fc.cards) {
        expect(learned).toContain(c.uniteId);
      }
      // Vérifie la présence du ratio 70/30 (unités récentes u4-u5 + anciennes u1-u3)
      const recentCount = fc.cards.filter((c) => plan.recentUnitIds.includes(c.uniteId)).length;
      const olderCount = fc.cards.filter((c) => plan.olderUnitIds.includes(c.uniteId)).length;
      expect(recentCount).toBeGreaterThanOrEqual(3);
      expect(olderCount).toBeGreaterThanOrEqual(1);
    }

    const ch = plan.blocks[1];
    if (ch.kind === 'chaine') {
      expect(learned).toContain(ch.chain.unitId);
    }
  });

  it('construit un plan 12 min (3 blocs: recall + station + 5 drills) avec erreur due', () => {
    const learned = ['u1', 'u2', 'u3', 'u4', 'u5'];
    const plan = buildSessionPlan({ energy: 12, learnedUnitIds: learned, dueMistakes: [SAMPLE_MISTAKE] });

    expect(plan.energy).toBe(12);
    expect(plan.blocks).toHaveLength(3);
    expect(plan.blocks[0].kind).toBe('recall');
    expect(plan.blocks[1].kind === 'station' || plan.blocks[1].kind === 'chaine').toBe(true);
    expect(plan.blocks[2].kind).toBe('drills');

    const dr = plan.blocks[2];
    if (dr.kind === 'drills') {
      expect(dr.questions).toHaveLength(5);
      for (const q of dr.questions) {
        expect(learned).toContain(`u${q.u}`);
      }
    }
  });

  it('remplace le rappel par 5 flashcards pièges en 12 min si dueMistakes est vide', () => {
    const learned = ['u1', 'u2', 'u3'];
    const plan = buildSessionPlan({ energy: 12, learnedUnitIds: learned, dueMistakes: [] });

    expect(plan.blocks).toHaveLength(3);
    expect(plan.blocks[0].kind).toBe('flashcards');
    if (plan.blocks[0].kind === 'flashcards') {
      expect(plan.blocks[0].focusPiege).toBe(true);
      expect(plan.blocks[0].cards).toHaveLength(5);
    }
  });

  it('construit un plan 20 min complet avec 2 défis actifs + 8 flashcards pièges + 5 drills', () => {
    const learned = ['u1', 'u2', 'u3', 'u4', 'u5'];
    const plan = buildSessionPlan({ energy: 20, learnedUnitIds: learned, dueMistakes: [SAMPLE_MISTAKE] });

    expect(plan.energy).toBe(20);
    expect(plan.blocks.some((b) => b.kind === 'recall')).toBe(true);
    expect(plan.blocks.some((b) => b.kind === 'station')).toBe(true);
    expect(plan.blocks.some((b) => b.kind === 'chaine')).toBe(true);
    const fc = plan.blocks.find((b) => b.kind === 'flashcards');
    expect(fc && fc.kind === 'flashcards' && fc.cards.length).toBe(8);
    expect(fc && fc.kind === 'flashcards' && fc.focusPiege).toBe(true);
    const dr = plan.blocks.find((b) => b.kind === 'drills');
    expect(dr && dr.kind === 'drills' && dr.questions.length).toBe(5);
  });

  it('gère proprement le cas limite learnedUnitIds = ["u1"] sans fuite hors unité', () => {
    const plan = buildSessionPlan({ energy: 5, learnedUnitIds: ['u1'], dueMistakes: [] });
    expect(plan.split70_30Applied).toBe(false);
    expect(plan.learnedUnitIds).toEqual(['u1']);

    const fc = plan.blocks.find((b) => b.kind === 'flashcards');
    if (fc && fc.kind === 'flashcards') {
      expect(fc.cards.length).toBeGreaterThan(0);
      for (const c of fc.cards) {
        expect(c.uniteId).toBe('u1');
      }
    }

    const ch = plan.blocks.find((b) => b.kind === 'chaine');
    if (ch && ch.kind === 'chaine') {
      expect(ch.chain.unitId).toBe('u1');
    }
  });
});
