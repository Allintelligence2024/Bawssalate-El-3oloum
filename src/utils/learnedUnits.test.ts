import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLE_CLASS_PROGRESS,
  chargerClassProgress,
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  sauvegarderClassProgress,
  unitesDepuisEtat,
} from './learnedUnits';
import { UNITE_PAR_ID } from '../data/programme';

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

const NOW = Date.UTC(2026, 0, 10, 12, 0, 0);

describe('learnedUnits', () => {
  beforeEach(() => { installLocalStorageMock(); localStorage.clear(); });

  it('défaut u1..u3 sans مساري ni override', () => {
    expect(getEffectiveLearnedUnits({ progression: {}, jalons: {} })).toEqual(['u1', 'u2', 'u3']);
    expect(getEffectiveLearnedUnits(null)).toEqual(['u1', 'u2', 'u3']);
  });

  it('dérivation مساري : jalon fait OU ≥1 leçon présente dans progression', () => {
    const leconU2 = UNITE_PAR_ID['u2'].lessonIds[0];
    const etat = {
      progression: { [leconU2]: { statut: 'en_cours' } },
      jalons: { u5: { fait: true } },
    };
    const units = unitesDepuisEtat(etat as never);
    expect(units).toContain('u2');
    expect(units).toContain('u5');
    expect(units).not.toContain('u1');
    expect(getEffectiveLearnedUnits(etat as never)).toEqual(units);
  });

  it('1-tap و5 (up_to + override) → union u1..u5 ET مساري', () => {
    sauvegarderClassProgress({ mode: 'up_to', maxUnitNumber: 5, hasManualOverride: true }, NOW);
    const eff = getEffectiveLearnedUnits({ progression: {}, jalons: { u9: { fait: true } } } as never);
    expect(eff).toEqual(['u1', 'u2', 'u3', 'u4', 'u5', 'u9']);
    expect(formatLearnedLabel(['u1', 'u2', 'u3', 'u4', 'u5'])).toBe('و1 ← و5');
  });

  it('mode custom exact (min 1)', () => {
    sauvegarderClassProgress({ mode: 'custom', maxUnitNumber: 11, customUnitIds: ['u7', 'u2'], hasManualOverride: true }, NOW);
    expect(getEffectiveLearnedUnits({ progression: {}, jalons: { u5: { fait: true } } } as never)).toEqual(['u2', 'u7']);
  });

  it('JSON corrompu → toléré, état null, défaut appliqué', () => {
    localStorage.setItem(CLE_CLASS_PROGRESS, '{oops');
    expect(chargerClassProgress()).toBeNull();
    expect(getEffectiveLearnedUnits({ progression: {}, jalons: {} })).toEqual(['u1', 'u2', 'u3']);
  });

  it('sauvegarde persiste les champs bornés', () => {
    const saved = sauvegarderClassProgress({ mode: 'up_to', maxUnitNumber: 99, hasManualOverride: true }, NOW);
    expect(saved.maxUnitNumber).toBe(11);
    expect(chargerClassProgress()?.maxUnitNumber).toBe(11);
    expect(chargerClassProgress()?.updatedAt).toBe(NOW);
  });
});
