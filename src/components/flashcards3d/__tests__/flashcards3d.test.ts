import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ERROR_SRS_KEY, EVENT_SRS_UPDATED, gradeMistakeRecall, saveErrorSrs, type ErrorSrsItem } from '../../../utils/errorSrs';
import type { CarteBanque } from '../../../utils/flashcardsBank';
import {
  carteBanqueTo3D,
  countTrapsQueue,
  deduplicateBullets,
  errorSrsItemTo3D,
  isDuplicateText,
  pickInitialRingIndex,
} from '../deckBuilder';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
}

describe('flashcards3d — deckBuilder fixes', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  it('deduplicates bullets against answer, trap, and each other', () => {
    const answer = 'يحدث الاستنساخ في النواة بوساطة إنزيم ARN بوليميراز.';
    const trap = 'الخلط بين الثيمين T واليوراسيل U أثناء الاستنساخ.';
    const bullets = deduplicateBullets(
      [
        'الخلط بين الثيمين T واليوراسيل U أثناء الاستنساخ', // duplicate of trap (no period)
        'يحدث الاستنساخ في النواة بوساطة إنزيم ARN بوليميراز', // duplicate of answer
        'اتجاه البناء هو 5\'→3\'.',
        'اتجاه البناء هو 5\'→3\'', // duplicate of previous bullet
      ],
      answer,
      trap,
    );
    expect(bullets).toEqual(['اتجاه البناء هو 5\'→3\'.']);
    expect(isDuplicateText(trap, 'الخلط بين الثيمين T واليوراسيل U أثناء الاستنساخ')).toBe(true);
  });

  it('never injects generic filler "مفهوم مفتاحي" when no keyTerm exists', () => {
    const carte: CarteBanque = {
      id: 'test-c1',
      uniteId: 'u1',
      lessonId: 'd1-u1-l1-expression-genique',
      type: 'rappel',
      recto: 'ما دور إنزيم ARN بوليميراز؟',
      verso: ['تركيب جزيئة ARNm انطلاقًا من السلسلة المستنسخة.'],
    };
    const item = carteBanqueTo3D(carte);
    expect(item.keyTerm).toBeUndefined();
    expect(item.answer).toContain('ARNm');
    expect(item.bullets).toEqual([]);
  });

  it('does not repeat mistakeSummaryAr as a bullet on errorSrs cards', () => {
    const errItem: ErrorSrsItem = {
      id: 'e1',
      source: 'unit_bank',
      unitId: 'u1',
      titleAr: 'الاستنساخ واليوراسيل',
      mistakeSummaryAr: 'الخلط بين الثيمين (T) واليوراسيل (U) أثناء الاستنساخ.',
      correctRuleAr: 'يدمج إنزيم ARN بوليميراز النكليوتيدة U أمام A.',
      questionPromptAr: 'ما النكليوتيدة المدمجة أمام A في ARNm؟',
      options: ['T', 'U'],
      correctIndex: 1,
      box: 1,
      nextDueAt: Date.now() - 1000,
      lastFailedAt: Date.now() - 2000,
    };
    const card = errorSrsItemTo3D(errItem);
    expect(card.keyTerm).toBe('الاستنساخ واليوراسيل');
    expect(card.trap).toBe(errItem.mistakeSummaryAr);
    expect(card.bullets).toEqual([]);
  });

  it('counts only active/due traps in countTrapsQueue', () => {
    const now = Date.now();
    const items: ErrorSrsItem[] = [
      {
        id: 'active-1',
        source: 'unit_bank',
        unitId: 'u1',
        titleAr: 'خطأ نشط 1',
        mistakeSummaryAr: 'ملخص 1',
        correctRuleAr: 'قاعدة 1',
        questionPromptAr: 'سؤال 1',
        options: ['أ', 'ب'],
        correctIndex: 0,
        box: 1,
        nextDueAt: now - 60_000,
        lastFailedAt: now - 120_000,
      },
      {
        id: 'active-2',
        source: 'unit_bank',
        unitId: 'u2',
        titleAr: 'خطأ نشط 2',
        mistakeSummaryAr: 'ملخص 2',
        correctRuleAr: 'قاعدة 2',
        questionPromptAr: 'سؤال 2',
        options: ['أ', 'ب'],
        correctIndex: 1,
        box: 1,
        nextDueAt: now - 60_000,
        lastFailedAt: now - 120_000,
      },
      {
        id: 'mastered-future',
        source: 'unit_bank',
        unitId: 'u1',
        titleAr: 'خطأ متقن',
        mistakeSummaryAr: 'ملخص 3',
        correctRuleAr: 'قاعدة 3',
        questionPromptAr: 'سؤال 3',
        options: ['أ', 'ب'],
        correctIndex: 0,
        box: 3,
        nextDueAt: now + 7 * 86_400_000,
        lastFailedAt: now - 86_400_000,
      },
    ];
    localStorage.setItem(ERROR_SRS_KEY, JSON.stringify(items));
    expect(countTrapsQueue(now)).toBe(2);
  });

  it('picks a random initial degree when seedDegree is omitted, and honors explicit seedDegree', () => {
    expect(pickInitialRingIndex(20, '5')).toBe(4);
    expect(pickInitialRingIndex(20, '1')).toBe(0);
    expect(pickInitialRingIndex(20, '21')).toBe(0);
    expect(pickInitialRingIndex(20, null, () => 0.45)).toBe(9);
    expect(pickInitialRingIndex(20, '', () => 0.99)).toBe(19);
    expect(pickInitialRingIndex(0, null)).toBe(0);
  });

  it('dispatches boussole-srs-updated and decrements active traps count after grading a trap', () => {
    const now = Date.now();
    const dispatchSpy = vi.fn();
    vi.stubGlobal('window', { dispatchEvent: dispatchSpy });

    const items: ErrorSrsItem[] = [
      {
        id: 't1',
        source: 'unit_bank',
        unitId: 'u1',
        titleAr: 'فخ 1',
        mistakeSummaryAr: 'ملخص 1',
        correctRuleAr: 'قاعدة 1',
        questionPromptAr: 'سؤال 1',
        options: ['أ', 'ب'],
        correctIndex: 0,
        box: 1,
        nextDueAt: now - 60_000,
        lastFailedAt: now - 120_000,
      },
      {
        id: 't2',
        source: 'unit_bank',
        unitId: 'u2',
        titleAr: 'فخ 2',
        mistakeSummaryAr: 'ملخص 2',
        correctRuleAr: 'قاعدة 2',
        questionPromptAr: 'سؤال 2',
        options: ['أ', 'ب'],
        correctIndex: 1,
        box: 1,
        nextDueAt: now - 60_000,
        lastFailedAt: now - 120_000,
      },
    ];

    saveErrorSrs(items);
    expect(countTrapsQueue(now)).toBe(2);
    expect(dispatchSpy).toHaveBeenCalled();
    expect(dispatchSpy.mock.calls[0][0].type).toBe(EVENT_SRS_UPDATED);

    gradeMistakeRecall('t1', true, now);
    expect(countTrapsQueue(now)).toBe(1);
    expect(dispatchSpy.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
