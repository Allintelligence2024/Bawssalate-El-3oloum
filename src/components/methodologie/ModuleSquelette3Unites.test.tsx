// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ModuleSquelette3Unites from './ModuleSquelette3Unites';
import { GRAPH_DEFIS } from '../../data/methodologie/academie8Min';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

const click = (sel: string) => act(() => {
  (document.querySelector(sel) as HTMLButtonElement | null)?.click();
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove(); zone = undefined;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('Station 02 barres — instruction, en-tête, valeurs centrées', () => {
  it('curare : العمود المرجعي (الشاهد), jamais المنحنى dans ①, en-tête propre, barres 25/3 centrées', () => {
    const curare = GRAPH_DEFIS.find((d) => d.id === 'g-curare-ppse')!;
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    // mode banque (1 défi) => M2 direct, intro sautée
    act(() => { root!.render(createElement(ModuleSquelette3Unites, { onQuitter: () => {}, customDefis: [curare] })); });

    const body = document.body.textContent ?? '';
    expect(body).toContain('العمود المرجعي (الشاهد)');
    expect(body).not.toContain('3 دقائق · 3 تحدّيات');
    expect(body).not.toContain('بلا كتابة');
    const header = document.querySelector('[data-testid="methodo-station-header"]')?.textContent ?? '';
    expect(header).toContain('التحدّي');
    expect(header).not.toContain('≈');

    const svg = document.querySelector('[data-testid="squelette-graphe"] svg')!;
    expect(svg).toBeTruthy();
    const rects = Array.from(svg.querySelectorAll('rect')).filter((r) => {
      const fill = r.getAttribute('fill') ?? '';
      return fill.includes('emerald') || fill.includes('danger');
    });
    expect(rects.length).toBe(2);
    const h = rects.map((r) => Number(r.getAttribute('height')));
    expect(h[0]).toBeGreaterThan(h[1] * 5);

    const texts = Array.from(svg.querySelectorAll('text'));
    const v25 = texts.find((t) => t.textContent?.trim() === '25');
    const v3 = texts.find((t) => t.textContent?.trim() === '3');
    expect(v25).toBeTruthy();
    expect(v3).toBeTruthy();
    for (const t of [v25!, v3!]) {
      expect(t.getAttribute('text-anchor') ?? t.getAttribute('textAnchor')).toBe('middle');
      const x = Number(t.getAttribute('x'));
      const rect = rects.find((r) => Number(r.getAttribute('x')) + Number(r.getAttribute('width')) / 2 === x);
      expect(rect).toBeTruthy();
      expect(t.querySelector('tspan')).toBeTruthy();
    }
  });
});
