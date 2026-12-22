// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Tadarobati from '../Tadarobati';
import BanqueUnitesPanel from '../methodologie/BanqueUnitesPanel';
import { migrerEtat } from '../../utils/etat';
import { appliquerRotationResult, chargerRotation } from '../../utils/methodoRotation';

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

describe('Lot 2 — Tadarobati (3 sous-onglets) + MethodeExpressPanel + BanqueUnitesPanel', () => {
  it('conserve le titre الباك والمنهجية, affiche 3 onglets, 1 seul btn-open-gps-copie, 0 C1–C6, et البطاقات الذكية toujours visible', async () => {
    const onOuvrirFlashcards = vi.fn();
    await monter(
      createElement(Tadarobati, {
        etat: migrerEtat({}),
        onOuvrirUltimes: () => {},
        onOuvrirMethodo: () => {},
        onOuvrirSchemas: () => {},
        onOuvrirFlashcards,
      }),
    );

    const headerTitle = zone!.querySelector('h1')?.textContent?.trim();
    expect(headerTitle).toBe('الباك والمنهجية');
    expect(zone!.querySelector('[data-testid="tab-bac-methodologie"]')?.textContent).toContain('المنهجية');
    expect(zone!.querySelector('[data-testid="tab-bac-memoire"]')?.textContent).toContain('الذاكرة والفخاخ');
    expect(zone!.querySelector('[data-testid="tab-bac-sujets"]')?.textContent).toContain('مواضيع الباك');

    // Audit fixes sur المنهجية
    expect(zone!.textContent).not.toContain('تدريب معايير الباك (C1–C6)');
    expect(zone!.querySelectorAll('[data-testid="btn-open-gps-copie"]')).toHaveLength(1);
    expect(zone!.querySelector('[data-testid="btn-nouvelle-jolee"]')).toBeNull();
    expect(zone!.querySelector('[data-testid="card-methodo-gps-hero"]')).toBeNull();

    // Sous-onglet الذاكرة والفخاخ toujours accessible (même si dueSrsCount === 0)
    await click(zone!.querySelector('[data-testid="tab-bac-memoire"]'));
    expect(zone!.querySelector('[data-testid="btn-open-sayad-elfikhakh"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="btn-open-flashcards"]')).toBeTruthy();
    expect(zone!.querySelector('[data-testid="card-sprint-drills"]')).toBeTruthy();

    await click(zone!.querySelector('[data-testid="btn-open-flashcards"]'));
    expect(onOuvrirFlashcards).toHaveBeenCalledTimes(1);

    // Sous-onglet مواضيع الباك : raccourci تمرين واحد في 15 د
    await click(zone!.querySelector('[data-testid="tab-bac-sujets"]'));
    expect(zone!.querySelector('[data-testid="bac-quick-single-exo"]')).toBeTruthy();
  });

  it('BanqueUnitesPanel lance un défi unique directement sans écran d’intro', async () => {
    await monter(createElement(BanqueUnitesPanel, { onFermer: () => {} }));

    const firstDefiBtn = zone!.querySelector('[data-testid^="banque-defi-"]') as HTMLButtonElement;
    expect(firstDefiBtn).toBeTruthy();
    await click(firstDefiBtn);

    // Vérifie qu'on n'est PAS sur l'écran d'intro (aucun bouton ابدأ المحطّة)
    expect(zone!.textContent).not.toContain('ابدأ المحطّة');
    expect(zone!.querySelector('[data-testid="stylo-intro-start"]')).toBeNull();
    expect(zone!.querySelector('[data-testid="poches-intro-start"]')).toBeNull();
  });

  it('persiste bien les masteredIds dans boussole_methodo_rotation_v1', () => {
    const updated = appliquerRotationResult(chargerRotation(), 'poches', ['p1', 'p2'], ['p1']);
    expect(updated.poches.masteredIds).toContain('p1');
    expect(chargerRotation().poches.masteredIds).toContain('p1');
  });
});
