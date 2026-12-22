// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import BanqueUnitesPanel from '../BanqueUnitesPanel';
import { BANQUE_STORAGE_KEY } from '../../../data/methodologie/banqueUnitesMethodo';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(node: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => { root!.render(node); });
}

function click(testId: string) {
  const el = zone?.querySelector(`[data-testid="${testId}"]`) as HTMLElement | null;
  if (!el) throw new Error('missing ' + testId);
  act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
}

afterEach(async () => {
  if (root) {
    await act(async () => { root!.unmount(); });
  }
  root = undefined;
  zone?.remove();
  zone = undefined;
});

describe('BanqueUnitesPanel', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('affiche 3 onglets domaines + pilules u1-u5 + 2 cartes', () => {
    monter(createElement(BanqueUnitesPanel, { onFermer: () => {} }));
    expect(zone?.querySelector('[data-testid="banque-domain-d1"]')).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-domain-d2"]')).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-domain-d3"]')).toBeTruthy();
    for (const u of ['u1','u2','u3','u4','u5']) expect(zone?.querySelector(`[data-testid="banque-unit-${u}"]`)).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-defi-u1-stop-mutation"]')).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-defi-u1-uridine-radioactive"]')).toBeTruthy();
  });

  it('affiche les unités u9-u11 du domaine 3 sans note obsolète', () => {
    monter(createElement(BanqueUnitesPanel, { onFermer: () => {} }));
    click('banque-domain-d3');
    expect(zone?.querySelector('[data-testid="banque-d3-note"]')).toBeNull();
    expect(zone?.querySelector('[data-testid="banque-unit-u9"]')).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-unit-u10"]')).toBeTruthy();
    expect(zone?.querySelector('[data-testid="banque-unit-u11"]')).toBeTruthy();
  });

  it('les cartes banque sont cliquables et la progression reste isolée de kunz_methodo_v3', () => {
    localStorage.setItem('kunz_methodo_v3', JSON.stringify({ v: 3, totalPochesCompletees: 7 }));
    const before = localStorage.getItem('kunz_methodo_v3');
    monter(createElement(BanqueUnitesPanel, { onFermer: () => {} }));
    click('banque-unit-u3');
    const card = zone?.querySelector('[data-testid="banque-defi-u3-temperature-vi"]') as HTMLElement | null;
    expect(card).toBeTruthy();
    // no bank progress written just by rendering/opening setup; kunz_methodo_v3 untouched
    expect(localStorage.getItem('kunz_methodo_v3')).toBe(before);
    expect(localStorage.getItem(BANQUE_STORAGE_KEY)).toBeNull();
  });
});
