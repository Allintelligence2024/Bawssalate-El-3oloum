// @vitest-environment jsdom
// Preuve: SE 2026-1 ex2 doc1-a/b (manifeste mocké) s'affichent empilés pleine largeur en boussole ET en papier,
// fond blanc en mode sombre, et zoom modal fonctionnel.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const figures2026Ex2 = [
  {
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
  },
  {
    id: 'se-2026-s1-ex2-doc1-b',
    filiere: 'se',
    annee: 2026,
    sujet: 1,
    exercice: 2,
    doc: 1,
    figure: 'b',
    path: 'bac/se/2026-s1/ex2-doc1-b.webp',
    labelAr: 'الوثيقة (1) — الشكل (ب)',
    width: 900,
    height: 500,
    sizeKb: 41,
    storage: 'bundled',
  },
] as const;

vi.mock('../utils/bacFigures', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/bacFigures')>();
  return {
    ...actual,
    getFiguresForExercice: (filiere: string, annee: number, sujet: number, exercice: number) => {
      if (filiere === 'se' && annee === 2026 && sujet === 1 && exercice === 2) return [...figures2026Ex2];
      return [];
    },
    getSubjectReadiness: (input: { hasText: boolean; hasCorrection: boolean; filiere: 'se' | 'm'; annee: number; sujet: 1 | 2 }) => {
      if (input.filiere === 'se' && input.annee === 2026 && input.sujet === 1) {
        return input.hasText || input.hasCorrection ? 'ready' : 'figures_only';
      }
      return actual.getSubjectReadiness(input);
    },
  };
});

import SujetsOfficiels from '../components/SujetsOfficiels';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove();
  zone = undefined;
  document.body.innerHTML = '';
});

async function renderSujet(mode: 'boussole' | 'papier') {
  // force ex2 via nav session
  sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({ sujetId: '2026-1', annee: 2026, exoActif: 2, etapeGuide: 0, modeAutonomie: mode, filiere: 'se' }));
  localStorage.setItem('bac_filiere_v1', 'se');
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  await act(async () => {
    root!.render(
      createElement(SujetsOfficiels, {
        onOuvrirSynthese: () => {},
        onOuvrirRecherche: () => {},
        onFermer: () => {},
        sujetInitialId: '2026-1',
      }),
    );
  });
  // switch to mode if needed
  const btn = zone.querySelector(mode === 'papier' ? '[data-testid="btn-mode-papier"]' : '[data-testid="btn-mode-boussole"]') as HTMLButtonElement | null;
  if (btn) await act(async () => { btn.click(); });
  await act(async () => { await Promise.resolve(); });
  return zone;
}

describe('SE 2026-1 figures (mock manifest)', () => {
  it('rend ex2 doc1-a/b empilés pleine largeur en boussole + zoom modal', async () => {
    const z = await renderSujet('boussole');
    const imgs = Array.from(z.querySelectorAll('[data-testid="figurebac-card"] img')) as HTMLImageElement[];
    const srcs = imgs.map((i) => i.getAttribute('src') ?? '');
    expect(srcs.some((s) => s.includes('ex2-doc1-a.webp'))).toBe(true);
    expect(srcs.some((s) => s.includes('ex2-doc1-b.webp'))).toBe(true);
    // full width
    for (const img of imgs.filter((i) => (i.getAttribute('src') ?? '').includes('ex2-doc1'))) {
      expect(img.className).toContain('w-full');
      expect((img as HTMLElement).style.backgroundColor).toBe('rgb(255, 255, 255)');
    }
    // zoom modal
    const openBtns = Array.from(z.querySelectorAll('[data-testid="figurebac-open"]')) as HTMLButtonElement[];
    expect(openBtns.length).toBeGreaterThan(0);
    await act(async () => { openBtns[0].click(); });
    expect(document.body.querySelector('[data-testid="figurebac-zoom-modal"]')).toBeTruthy();
    // dark-mode safety: modal panel uses white bg
    const panel = document.body.querySelector('[data-testid="figurebac-zoom-pan"] .bg-white');
    expect(panel).toBeTruthy();
  });

  it('rend ex2 doc1-a/b en papier aussi', async () => {
    const z = await renderSujet('papier');
    const imgs = Array.from(z.querySelectorAll('[data-testid="figurebac-card"] img')) as HTMLImageElement[];
    const srcs = imgs.map((i) => i.getAttribute('src') ?? '');
    expect(srcs.some((s) => s.includes('ex2-doc1-a.webp'))).toBe(true);
    expect(srcs.some((s) => s.includes('ex2-doc1-b.webp'))).toBe(true);
  });
});
