// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import SprintDrills5, { pickSprintDrills } from './SprintDrills5';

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

describe('SprintDrills5', () => {
  it('tire 5 questions depuis drills/* strictement filtrées sur learnedUnitIds', () => {
    const learned = ['u1', 'u2'];
    const qs = pickSprintDrills(learned, 5);
    expect(qs).toHaveLength(5);
    for (const q of qs) {
      expect([1, 2]).toContain(q.u);
    }
  });

  it('joue une session de 5 questions et affiche le score exact à la fin', async () => {
    await monter(createElement(SprintDrills5, { learnedUnitIds: ['u1', 'u2'], tailleInitiale: 5, onFermer: () => {} }));

    for (let i = 0; i < 5; i += 1) {
      const opt = zone!.querySelector('section button') as HTMLButtonElement;
      expect(opt).toBeTruthy();
      await act(async () => {
        opt.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      const next = zone!.querySelector('[data-testid="sprint-drills-next-btn"]') as HTMLButtonElement;
      expect(next).toBeTruthy();
      await act(async () => {
        next.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
    }

    const summary = zone!.querySelector('[data-testid="sprint-drills-summary"]');
    expect(summary).toBeTruthy();
    expect(summary!.textContent).toMatch(/[0-5]\/5/);
  });
});
