// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Flashcards3D from '../flashcards3d/Flashcards3D';
import { SUJETS_PUBLIES } from '../../data/bac/publies';
import { etatDepuisBrut } from '../../utils/etat';
import { estSujetBacGratuit, estUniteGratuite } from '../../utils/passBac';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

async function monter(el: React.ReactElement): Promise<void> {
  if (!zone) {
    zone = document.createElement('div');
    document.body.appendChild(zone);
    root = createRoot(zone);
  }
  await act(async () => {
    root!.render(el);
  });
}

describe('LOT 1 Pass Bac — règles d’accès', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    (window as unknown as { requestAnimationFrame: (cb: FrameRequestCallback) => number }).requestAnimationFrame = () =>
      1 as unknown as number;
    (window as unknown as { cancelAnimationFrame: (id: number) => void }).cancelAnimationFrame = () => {};
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
    }
    root = undefined;
    zone?.remove();
    zone = undefined;
    vi.restoreAllMocks();
  });

  it('estUniteGratuite: u1,u2,u3 gratuites et u4..u11 verrouillées', () => {
    expect(estUniteGratuite('u1')).toBe(true);
    expect(estUniteGratuite('u2')).toBe(true);
    expect(estUniteGratuite('u3')).toBe(true);
    for (let i = 4; i <= 11; i++) {
      expect(estUniteGratuite(`u${i}`)).toBe(false);
    }
  });

  it('Flashcards3D «الكل» en mode gratuit ne sélectionne que و1, و2, و3', async () => {
    await monter(
      createElement(Flashcards3D, {
        etat: etatDepuisBrut({}),
        passActif: false,
        onFermer: () => {},
        onReponse: () => {},
      }),
    );

    const toggleAll = document.querySelector('[data-testid="fc3d-toggle-all-units"]') as HTMLButtonElement;
    expect(toggleAll).toBeTruthy();

    await act(async () => {
      toggleAll.click();
    });

    for (const n of [1, 2, 3]) {
      const chip = document.querySelector(`[data-testid="fc3d-unit-u${n}"]`) as HTMLButtonElement;
      expect(chip).toBeTruthy();
      expect(chip.className).toContain('is-selected');
    }
    for (let n = 4; n <= 11; n++) {
      const chip = document.querySelector(`[data-testid="fc3d-unit-u${n}"]`) as HTMLButtonElement;
      expect(chip).toBeTruthy();
      expect(chip.className).not.toContain('is-selected');
      expect(chip.className).toContain('is-locked');
    }
  });

  it('estSujetBacGratuit: exactement 1 sujet officiel gratuit et tous les autres verrouillés', () => {
    const gratuits = SUJETS_PUBLIES.filter((s) => estSujetBacGratuit(s.id));
    expect(gratuits).toHaveLength(1);
    expect(gratuits[0].id).toBe('2026-1');

    for (const s of SUJETS_PUBLIES) {
      if (s.id === '2026-1') {
        expect(estSujetBacGratuit(s.id)).toBe(true);
      } else {
        expect(estSujetBacGratuit(s.id)).toBe(false);
      }
    }
  });
});
