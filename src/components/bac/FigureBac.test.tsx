// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import FigureBac from './FigureBac';
import type { BacFigureEntry } from '../../utils/bacFigures';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const figure: BacFigureEntry = {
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
};

function monter(ui: React.ReactElement) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => { root.render(ui); });
  return { host, root };
}

const roots: Root[] = [];
const hosts: HTMLElement[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) act(() => r.unmount());
  for (const h of hosts.splice(0)) h.remove();
  document.body.innerHTML = '';
});

describe('FigureBac', () => {
  it('renders white paper card and opens/closes zoom modal', () => {
    const { host, root } = monter(<FigureBac figure={figure} />);
    roots.push(root); hosts.push(host);

    const open = host.querySelector('[data-testid="figurebac-open"]') as HTMLButtonElement;
    expect(open).toBeTruthy();
    expect(open.className).toContain('bg-[#F7F9F8]');
    expect(open.className).toContain('dark:bg-[#E4ECE7]');
    expect(open.className).not.toContain('invert');

    act(() => { open.click(); });
    expect(document.querySelector('[data-testid="figurebac-zoom-modal"]')).toBeTruthy();

    // zoom in / reset
    act(() => { (document.querySelector('[data-testid="figurebac-zoom-in"]') as HTMLButtonElement).click(); });
    act(() => { (document.querySelector('[data-testid="figurebac-zoom-reset"]') as HTMLButtonElement).click(); });

    // close
    act(() => { (document.querySelector('[data-testid="figurebac-zoom-close"]') as HTMLButtonElement).click(); });
    expect(document.querySelector('[data-testid="figurebac-zoom-modal"]')).toBeNull();
  });
});
