// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Principal from '../Principal';
import Session5MinRunner from './Session5MinRunner';
import { migrerEtat } from '../../utils/etat';
import { ENERGY_OPTIONS } from '../../utils/session5Min';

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

describe('Principal Energy Cockpit + Session5MinRunner tunnel', () => {
  it('met à jour l’aperçu 1 ligne au clic sur 5 د / 12 د / 20 د et affiche le prénom sans mascotte', async () => {
    const etat = migrerEtat({ nom: 'يوسف' });
    await monter(
      createElement(Principal, {
        etat,
        onOuvrirItem: () => {},
        onDemarrerRevision: () => {},
        onVoirUnite: () => {},
      }),
    );

    const text = zone!.textContent ?? '';
    expect(text).toContain('أهلًا يوسف');
    expect(text).not.toContain('القبطان');
    expect(text).not.toContain('استكشف');

    // Par défaut 12 د est actif
    const preview = () => zone!.querySelector('[data-testid="home-energy-preview"]')?.textContent ?? '';
    expect(preview()).toBe(ENERGY_OPTIONS[1].previewAr);

    await click(zone!.querySelector('[data-testid="home-energy-5"]'));
    expect(preview()).toBe(ENERGY_OPTIONS[0].previewAr);

    await click(zone!.querySelector('[data-testid="home-energy-20"]'));
    expect(preview()).toBe(ENERGY_OPTIONS[2].previewAr);

    await click(zone!.querySelector('[data-testid="home-energy-12"]'));
    expect(preview()).toBe(ENERGY_OPTIONS[1].previewAr);
  });

  it('lance le tunnel 5 د avec 5 flashcards puis 1 chaîne sans crash', async () => {
    const etat = migrerEtat({ nom: 'يوسف' });
    await monter(
      createElement(Session5MinRunner, {
        etat,
        energy: 5,
        studentName: 'يوسف',
        onClose: () => {},
      }),
    );

    expect(zone!.textContent).not.toContain('القبطان');
    expect(zone!.querySelector('[data-testid="session-step-counter"]')?.textContent).toContain('الخطوة 1 من 2');
    expect(zone!.querySelector('[data-testid="session-flashcards-block"]')).toBeTruthy();

    // Joue les 5 flashcards
    for (let i = 0; i < 5; i += 1) {
      await click(zone!.querySelector('[data-testid="session-flashcard-reveal"]'));
      await click(zone!.querySelector('[data-testid="session-flashcard-knew"]'));
    }

    // Passe au bloc 2 : chaîne
    expect(zone!.querySelector('[data-testid="session-step-counter"]')?.textContent).toContain('الخطوة 2 من 2');
    expect(zone!.querySelector('[data-testid="session-chaine-block"]')).toBeTruthy();
  });
});
