import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ERROR_SRS_KEY,
  LAST_RESUME_KEY,
  clearLastResumeState,
  getDueMistakes,
  getLastResumeState,
  gradeMistakeRecall,
  loadErrorSrs,
  recordMistake,
  saveLastResumeState,
} from './errorSrs';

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

const NOW = Date.UTC(2026, 0, 10, 12, 0, 0); // 2026-01-10
const DAY = 24 * 60 * 60 * 1000;

function makeMistake(id: string) {
  return {
    id,
    source: 'chaine' as const,
    unitId: 'u5',
    titleAr: 'المشبك العصبي',
    mistakeSummaryAr: 'أخطأت في ترتيب الخطوات.',
    correctRuleAr: 'الدخول Ca²⁺ يحرر ACh في الشق.',
    questionPromptAr: 'ما الذي يحرر ACh؟',
    options: ['دخول Ca²⁺', 'خروج Na⁺'] as [string, string],
    correctIndex: 0 as const,
  };
}

describe('errorSrs', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('enregistre une erreur en Box 1 due à J+2', () => {
    recordMistake(makeMistake('e1'), NOW);
    const items = loadErrorSrs();
    expect(items).toHaveLength(1);
    expect(items[0].box).toBe(1);
    expect(items[0].nextDueAt).toBe(NOW + 2 * DAY);
    expect(getDueMistakes(NOW + 2 * DAY - 1)).toHaveLength(0);
    expect(getDueMistakes(NOW + 2 * DAY)).toHaveLength(1);
  });

  it('passe à Box 2 (J+7) après rappel réussi, puis Box 3', () => {
    recordMistake(makeMistake('e1'), NOW);
    const after1 = gradeMistakeRecall('e1', true, NOW + 2 * DAY);
    expect(after1?.box).toBe(2);
    expect(after1?.nextDueAt).toBe(NOW + 2 * DAY + 7 * DAY);

    const after2 = gradeMistakeRecall('e1', true, NOW + 9 * DAY);
    expect(after2?.box).toBe(3);
    expect(after2?.nextDueAt).toBe(NOW + 9 * DAY + 21 * DAY);
  });

  it('retourne en Box 1 (J+2) après rappel raté', () => {
    recordMistake(makeMistake('e1'), NOW);
    gradeMistakeRecall('e1', true, NOW + 2 * DAY); // box 2
    const failed = gradeMistakeRecall('e1', false, NOW + 5 * DAY);
    expect(failed?.box).toBe(1);
    expect(failed?.nextDueAt).toBe(NOW + 5 * DAY + 2 * DAY);
    expect(failed?.lastFailedAt).toBe(NOW + 5 * DAY);
  });

  it('respecte le plafond de 150 entrées', () => {
    for (let i = 0; i < 160; i++) {
      recordMistake(makeMistake(`e${i}`), NOW + i);
    }
    const items = loadErrorSrs();
    expect(items).toHaveLength(150);
    expect(items[0].id).toBe('e10');
    expect(items[149].id).toBe('e159');
  });

  it('tolère un JSON corrompu', () => {
    localStorage.setItem(ERROR_SRS_KEY, '{oops');
    expect(loadErrorSrs()).toEqual([]);
    expect(getDueMistakes(NOW)).toEqual([]);
  });

  it('sauvegarde et lit la reprise (expire après 48h)', () => {
    saveLastResumeState({ kind: 'chaine', label: 'و5 · المشبك', chainId: 'chain-u5', unitId: 'u5' }, NOW);
    expect(getLastResumeState(NOW + 47 * 60 * 60 * 1000)?.label).toBe('و5 · المشبك');
    expect(getLastResumeState(NOW + 49 * 60 * 60 * 1000)).toBeNull();
  });

  it('clearLastResumeState supprime la reprise', () => {
    saveLastResumeState({ kind: 'station', label: 'محطة 3', stationKey: 's3' }, NOW);
    clearLastResumeState();
    expect(localStorage.getItem(LAST_RESUME_KEY)).toBeNull();
    expect(getLastResumeState(NOW)).toBeNull();
  });
});
