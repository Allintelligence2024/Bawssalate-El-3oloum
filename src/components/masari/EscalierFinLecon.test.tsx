// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import EscalierFinLecon from './EscalierFinLecon';
import { UNITE_PAR_ID } from '../../data/programme';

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

describe('EscalierFinLecon', () => {
  it('affiche 1 seul CTA 90s puis débloque le pont méthodo contextuel après le quiz', async () => {
    const onLeconSuivante = vi.fn();
    await monter(
      createElement(EscalierFinLecon, {
        lessonId: 'd1-u1-l1-expression-genique',
        onLeconSuivante,
      }),
    );

    // Temps 1 : un seul CTA principal
    expect(zone!.querySelector('[data-testid="escalier-start-90s"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="escalier-methodo-bridge"]')).toBeNull();

    await click(zone!.querySelector('[data-testid="escalier-start-90s"]'));

    // Joue les 4 questions
    for (let i = 0; i < 4; i += 1) {
      await click(zone!.querySelector('[data-testid="escalier-opt-0"]'));
      await click(zone!.querySelector('[data-testid="escalier-next-btn"]'));
    }

    // Temps 2 : pont méthodo contextuel + bouton الدرس الموالي
    expect(zone!.querySelector('[data-testid="escalier-unlocked"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="escalier-methodo-bridge"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="escalier-next-lesson-btn"]')).toBeTruthy();
  });

  it('allume le bouton Boss Bac sur la dernière leçon de l’unité', async () => {
    const lastLesson = UNITE_PAR_ID['u1'].lessonIds[UNITE_PAR_ID['u1'].lessonIds.length - 1];
    const onOuvrirSujetBacCible = vi.fn();

    await monter(
      createElement(EscalierFinLecon, {
        lessonId: lastLesson,
        onOuvrirSujetBacCible,
      }),
    );

    await click(zone!.querySelector('[data-testid="escalier-start-90s"]'));
    for (let i = 0; i < 4; i += 1) {
      await click(zone!.querySelector('[data-testid="escalier-opt-0"]'));
      await click(zone!.querySelector('[data-testid="escalier-next-btn"]'));
    }

    const bossBtn = zone!.querySelector('[data-testid="escalier-boss-bac-btn"]');
    expect(bossBtn).toBeTruthy();
    await click(bossBtn);
    expect(onOuvrirSujetBacCible).toHaveBeenCalledWith('2025-1', 1);
  });
});
