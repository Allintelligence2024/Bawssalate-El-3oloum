// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ProgressUnitsPicker from './ProgressUnitsPicker';
import { chargerClassProgress } from '../../utils/learnedUnits';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

const click = (sel: string) => act(() => {
  (document.querySelector(sel) as HTMLButtonElement | null)?.click();
});

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove(); zone = undefined;
  document.body.innerHTML = '';
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('ProgressUnitsPicker', () => {
  it('تعديل → و5 → حفظ وتطبيق persiste boussole_class_progress_v1 (up_to 5)', () => {
    const appliques: string[][] = [];
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    act(() => { root!.render(createElement(ProgressUnitsPicker, { onApplique: (ids: string[]) => appliques.push(ids) })); });

    expect(document.querySelector('[data-testid="progress-units-pill"]')?.textContent).toContain('تعديل');
    click('[data-testid="progress-units-pill"]');
    expect(document.querySelector('[data-testid="progress-units-sheet"]')).toBeTruthy();
    expect(document.body.textContent).toContain('أين وصلتَ في القسم؟');
    click('[data-testid="progress-unit-u5"]');
    expect(document.querySelector('[data-testid="progress-unit-u5"]')?.getAttribute('aria-checked')).toBe('true');
    click('[data-testid="progress-save-btn"]');

    const saved = chargerClassProgress();
    expect(saved?.mode).toBe('up_to');
    expect(saved?.maxUnitNumber).toBe(5);
    expect(saved?.hasManualOverride).toBe(true);
    expect(localStorage.getItem('boussole_class_progress_v1')).toContain('"maxUnitNumber":5');
    expect(appliques.length).toBeGreaterThan(0);
    expect(appliques[appliques.length - 1]).toContain('u5');
  });

  it('se monte en portal dans document.body et se ferme avec la touche Escape', () => {
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    act(() => {
      root!.render(createElement(ProgressUnitsPicker, {}));
    });

    click('[data-testid="progress-units-pill"]');
    const backdrop = document.querySelector('[data-testid="progress-units-backdrop"]');
    expect(backdrop).not.toBeNull();
    expect(backdrop?.parentElement).toBe(document.body);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(document.querySelector('[data-testid="progress-units-sheet"]')).toBeNull();
  });
});
