import { describe, expect, it } from 'vitest';
import { mettreAJourSrsFlashcard, SRS_FLASHCARD_EF_INIT, SRS_FLASHCARD_EF_MIN } from '../srs';

describe('srs flashcard SM-2', () => {
  it('uses EF 2.5 and interval progression 1 -> 6 -> round(prev*EF), cap 45', () => {
    const base = { repetitions: 0, intervalle: 0, facilite: SRS_FLASHCARD_EF_INIT };
    const r1 = mettreAJourSrsFlashcard(base, 4, '2026-01-01');
    expect(r1.intervalle).toBe(1);
    expect(r1.repetitions).toBe(1);
    const r2 = mettreAJourSrsFlashcard(r1, 4, '2026-01-02');
    expect(r2.intervalle).toBe(6);
    expect(r2.repetitions).toBe(2);
    const r3 = mettreAJourSrsFlashcard(r2, 4, '2026-01-08');
    expect(r3.intervalle).toBe(Math.round(6 * r2.facilite));
    expect(r3.intervalle).toBeLessThanOrEqual(45);
  });

  it('failure resets reps to 0 and interval to 1 (never 0) and EF floor stays 1.3', () => {
    const hard = { repetitions: 5, intervalle: 20, facilite: 1.3 };
    const fail = mettreAJourSrsFlashcard(hard, 1, '2026-01-01');
    expect(fail.repetitions).toBe(0);
    expect(fail.intervalle).toBe(1);
    expect(fail.facilite).toBeGreaterThanOrEqual(SRS_FLASHCARD_EF_MIN);
  });

  it('caps max interval at 45 days', () => {
    const big = { repetitions: 10, intervalle: 40, facilite: 2.5 };
    const next = mettreAJourSrsFlashcard(big, 5, '2026-01-01');
    expect(next.intervalle).toBe(45);
  });
});
