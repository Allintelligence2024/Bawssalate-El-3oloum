// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import UniteRoomPanel from './UniteRoomPanel';
import { migrerEtat } from '../../utils/etat';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

beforeEach(() => {
  localStorage.clear();
});

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  zone?.remove();
  zone = undefined;
});

async function monter(element: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  await act(async () => {
    root!.render(element);
  });
  return zone;
}

const click = async (el: Element | null) => {
  expect(el).toBeTruthy();
  await act(async () => {
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

describe('UniteRoomPanel (غرفة الوحدة — 3 onglets)', () => {
  it('navigue proprement entre les 3 onglets sur u1 (دروس وبطاقات · تثبيت وفخاخ · منهجية وباك)', async () => {
    const onOuvrirItem = vi.fn();
    const onOuvrirFlashcards = vi.fn();
    const onOuvrirSujetBacCible = vi.fn();

    await monter(
      createElement(UniteRoomPanel, {
        uniteId: 'u1',
        etat: migrerEtat({}),
        onRetour: () => {},
        onOuvrirItem,
        onOuvrirFlashcards,
        onOuvrirSujetBacCible,
      }),
    );

    // Onglet 1 : الدروس والبطاقات
    expect(zone!.querySelector('[data-testid="room-panel-lessons"]')).toBeTruthy();
    expect(zone!.textContent).toContain('البطاقات البصرية للوحدة');

    // Onglet 2 : تثبيت وفخاخ
    await click(zone!.querySelector('[data-testid="room-tab-memory"]'));
    expect(zone!.querySelector('[data-testid="room-panel-memory"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="room-btn-sayad"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="room-btn-drills"]')).toBeTruthy();
    await click(zone!.querySelector('[data-testid="room-btn-flashcards"]'));
    expect(onOuvrirFlashcards).toHaveBeenCalledWith('u1');

    // Onglet 3 : منهجية وباك الوحدة
    await click(zone!.querySelector('[data-testid="room-tab-methodo-bac"]'));
    expect(zone!.querySelector('[data-testid="room-panel-methodo-bac"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="room-btn-chaine"]')).toBeTruthy();
    const bacBtn = zone!.querySelector('[data-testid="room-bac-2025-1-1"]');
    expect(bacBtn).toBeTruthy();
    await click(bacBtn);
    expect(onOuvrirSujetBacCible).toHaveBeenCalledWith('2025-1', 1);
  });
});
