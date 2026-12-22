import { describe, expect, it } from 'vitest';
import { estArchiveAvant2018, getFiguresForDoc, getFiguresForExercice, getSubjectReadiness, resolveBacFigureSrc, type BacFigureEntry } from './bacFigures';

const base: BacFigureEntry = {
  id: 'se-2026-s1-ex2-doc1-a',
  filiere: 'se',
  annee: 2026,
  sujet: 1,
  exercice: 2,
  doc: 1,
  figure: 'a',
  path: 'bac/se/2026-s1/ex2-doc1-a.webp',
  labelAr: 'الوثيقة (1) — الشكل (أ)',
  width: 900,
  height: 500,
  sizeKb: 42,
  storage: 'bundled',
};

describe('bacFigures resolver', () => {
  it('resolves bundled path with BASE_URL', () => {
    const src = resolveBacFigureSrc(base);
    expect(src).toContain('bac/se/2026-s1/ex2-doc1-a.webp');
    expect(src.startsWith('/')).toBe(true);
  });

  it('pack storage keeps safe fallback path (no crash)', () => {
    const src = resolveBacFigureSrc({ ...base, storage: 'pack' });
    expect(src).toContain('bac/se/2026-s1/ex2-doc1-a.webp');
  });
});

describe('bacFigures filtering (manifest empty by default)', () => {
  it('returns empty arrays without crashing', () => {
    expect(getFiguresForExercice('se', 2026, 1, 2)).toEqual([]);
    expect(getFiguresForDoc('se', 2026, 1, 2, 1)).toEqual([]);
  });

  it('separates a/b by id convention (pure data expectation)', () => {
    const a = base;
    const b: BacFigureEntry = { ...base, id: 'se-2026-s1-ex2-doc1-b', figure: 'b', path: 'bac/se/2026-s1/ex2-doc1-b.webp', labelAr: 'الوثيقة (1) — الشكل (ب)' };
    const list = [b, a].sort((x, y) => (x.figure ?? '').localeCompare(y.figure ?? ''));
    expect(list.map((x) => x.figure)).toEqual(['a', 'b']);
  });
});

describe('archive 2013–2017', () => {
  it('badge only for annee <= 2017', () => {
    expect(estArchiveAvant2018(2013)).toBe(true);
    expect(estArchiveAvant2018(2017)).toBe(true);
    expect(estArchiveAvant2018(2018)).toBe(false);
    expect(estArchiveAvant2018(2026)).toBe(false);
  });
});

describe('subject readiness', () => {
  it('returns text_only when text exists but no manifest figures', () => {
    expect(getSubjectReadiness({ filiere: 'se', annee: 2026, sujet: 1, hasText: true, hasCorrection: true })).toBe('text_only');
  });

  it('returns missing when no text and no figures', () => {
    expect(getSubjectReadiness({ filiere: 'm', annee: 2023, sujet: 1, hasText: false, hasCorrection: false })).toBe('missing');
  });
});
