// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import UniteRoomPanel from '../masari/UniteRoomPanel';
import { etatDepuisBrut } from '../../utils/etat';
import { UNITE_PAR_ID } from '../../data/programme';
import { estLeconGratuite, estUniteGratuite } from '../../utils/passBac';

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

describe('LOT G1 — Pass Bac locks on u4..u11', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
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

  it('marque u1, u2 et u3 gratuites et u4..u11 verrouillées dans passBac.ts', () => {
    expect(estUniteGratuite('u1')).toBe(true);
    expect(estUniteGratuite('u2')).toBe(true);
    expect(estUniteGratuite('u3')).toBe(true);
    for (const lid of UNITE_PAR_ID.u3.lessonIds) {
      expect(estLeconGratuite(lid)).toBe(true);
    }
    for (let i = 4; i <= 11; i++) {
      const uid = `u${i}`;
      expect(estUniteGratuite(uid)).toBe(false);
      const unite = UNITE_PAR_ID[uid];
      for (const lid of unite.lessonIds) {
        expect(estLeconGratuite(lid)).toBe(false);
      }
    }
  });

  it('verrouille audio, leçons, cartes visuelles, تثبيت وفخاخ et منهجية وباك على u4 في الوضع المجاني', async () => {
    const onOuvrirPassBac = vi.fn();
    const onOuvrirItem = vi.fn();
    const onOuvrirFlashcards = vi.fn();
    const onOuvrirSujetBacCible = vi.fn();

    await monter(
      createElement(UniteRoomPanel, {
        uniteId: 'u4',
        etat: etatDepuisBrut({}),
        passActif: false,
        onOuvrirPassBac,
        onRetour: () => {},
        onOuvrirItem,
        onOuvrirFlashcards,
        onOuvrirSujetBacCible,
      }),
    );

    // 1. Audio verrouillé
    const audioLocked = document.querySelector('[data-testid="room-audio-locked"]') as HTMLButtonElement;
    expect(audioLocked).toBeTruthy();
    expect(document.querySelector('[data-testid="room-audio-lock-badge"]')).toBeTruthy();
    await act(async () => {
      audioLocked.click();
    });
    expect(onOuvrirPassBac).toHaveBeenCalledTimes(1);

    // 2. Toutes les leçons de u4 ont un cadenas et ouvrent Pass Bac au clic
    const u4 = UNITE_PAR_ID.u4;
    for (const lid of u4.lessonIds) {
      expect(document.querySelector(`[data-testid="room-lesson-lock-${lid}"]`)).toBeTruthy();
    }
    const firstLessonBtn = document.querySelector(`[data-testid="room-lesson-${u4.lessonIds[0]}"]`) as HTMLButtonElement;
    await act(async () => {
      firstLessonBtn.click();
    });
    expect(onOuvrirItem).not.toHaveBeenCalled();
    expect(onOuvrirPassBac).toHaveBeenCalledTimes(2);

    // 3. Cadenas sur les 2 onglets secondaires
    expect(document.querySelector('[data-testid="room-tab-lock-memory"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="room-tab-lock-methodo_bac"]')).toBeTruthy();

    // 4. Onglet تثبيت وفخاخ affiche la carte verrouillée
    const tabMemory = document.querySelector('[data-testid="room-tab-memory"]') as HTMLButtonElement;
    await act(async () => {
      tabMemory.click();
    });
    expect(document.querySelector('[data-testid="room-locked-memory"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="room-btn-sayad"]')).toBeNull();
    const unlockMemoryBtn = document.querySelector('[data-testid="room-unlock-memory-btn"]') as HTMLButtonElement;
    await act(async () => {
      unlockMemoryBtn.click();
    });
    expect(onOuvrirPassBac).toHaveBeenCalledTimes(3);

    // 5. Onglet منهجية وباك الوحدة affiche la carte verrouillée
    const tabMethodo = document.querySelector('[data-testid="room-tab-methodo-bac"]') as HTMLButtonElement;
    await act(async () => {
      tabMethodo.click();
    });
    expect(document.querySelector('[data-testid="room-locked-methodo-bac"]')).toBeTruthy();
    const unlockMethodoBtn = document.querySelector('[data-testid="room-unlock-methodo-bac-btn"]') as HTMLButtonElement;
    await act(async () => {
      unlockMethodoBtn.click();
    });
    expect(onOuvrirPassBac).toHaveBeenCalledTimes(4);
    expect(onOuvrirFlashcards).not.toHaveBeenCalled();
    expect(onOuvrirSujetBacCible).not.toHaveBeenCalled();
  });

  it('ne montre aucun cadenas sur u1, u2 et u3 en mode gratuit', async () => {
    const onOuvrirItem = vi.fn();
    for (const uid of ['u1', 'u2', 'u3'] as const) {
      await monter(
        createElement(UniteRoomPanel, {
          uniteId: uid,
          etat: etatDepuisBrut({}),
          passActif: false,
          onRetour: () => {},
          onOuvrirItem,
        }),
      );

      expect(document.querySelector('[data-testid="room-audio-locked"]')).toBeNull();
      expect(document.querySelector('[data-testid="room-tab-lock-memory"]')).toBeNull();
      expect(document.querySelector('[data-testid="room-tab-lock-methodo_bac"]')).toBeNull();
      for (const lid of UNITE_PAR_ID[uid].lessonIds) {
        expect(document.querySelector(`[data-testid="room-lesson-lock-${lid}"]`)).toBeNull();
      }
    }
    const firstU3 = UNITE_PAR_ID.u3.lessonIds[0];
    const btn = document.querySelector(`[data-testid="room-lesson-${firstU3}"]`) as HTMLButtonElement;
    await act(async () => {
      btn.click();
    });
    expect(onOuvrirItem).toHaveBeenCalledWith({ type: 'lecon', id: firstU3 });
  });

  it('retire tous les cadenas sur u4 quand passActif === true', async () => {
    await monter(
      createElement(UniteRoomPanel, {
        uniteId: 'u4',
        etat: etatDepuisBrut({}),
        passActif: true,
        onRetour: () => {},
        onOuvrirItem: () => {},
      }),
    );

    expect(document.querySelector('[data-testid="room-audio-locked"]')).toBeNull();
    expect(document.querySelector('[data-testid="room-tab-lock-memory"]')).toBeNull();
    expect(document.querySelector('[data-testid="room-tab-lock-methodo_bac"]')).toBeNull();
    for (const lid of UNITE_PAR_ID.u4.lessonIds) {
      expect(document.querySelector(`[data-testid="room-lesson-lock-${lid}"]`)).toBeNull();
    }
  });
});
