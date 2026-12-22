// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import SayadElFikhakh, { buildSayadQuestions } from './SayadElFikhakh';
import { loadErrorSrs } from '../../utils/errorSrs';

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

describe('SayadElFikhakh', () => {
  it('charge 6 cartes piege strictement dans learnedUnitIds', () => {
    const learned = ['u1', 'u2', 'u3'];
    const qs = buildSayadQuestions(learned, undefined, 6);
    expect(qs).toHaveLength(6);
    for (const q of qs) {
      expect(q.card.type).toBe('piege');
      expect(learned).toContain(q.card.uniteId);
      expect(q.options[0]).not.toBe(q.options[1]);
    }
  });

  it('affiche le verdict et enregistre l’erreur dans errorSrs si la réponse est fausse', async () => {
    const learned = ['u1', 'u2', 'u3'];
    const qs = buildSayadQuestions(learned, undefined, 6);
    const wrongIdx = qs[0].correctIndex === 0 ? 1 : 0;

    await monter(createElement(SayadElFikhakh, { learnedUnitIds: learned, onFermer: () => {} }));

    const wrongBtn = zone!.querySelector(`[data-testid="sayad-option-${wrongIdx}"]`) as HTMLButtonElement;
    expect(wrongBtn).toBeTruthy();
    await act(async () => {
      wrongBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(zone!.querySelector('[data-testid="sayad-feedback"]')).toBeTruthy();
    expect(zone!.textContent).toContain('القاعدة:');

    const errors = loadErrorSrs();
    expect(errors.length).toBeGreaterThanOrEqual(1);
    expect(errors[0].id).toBe(`fikhakh:${qs[0].card.id}`);
  });
});
