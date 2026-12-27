// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConsentementInitial, {
  CLE_CONSENT_INITIAL_V1,
  estConsentementInitialAccepte,
} from '../ConsentementInitial';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

async function monter(el: React.ReactElement): Promise<void> {
  if (!zone) {
    zone = document.createElement('div');
    document.body.appendChild(zone);
    root = createRoot(zone);
  }
  await act(async () => {
    root!.render(el);
  });
}

describe('ConsentementInitial', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
    }
    root = undefined;
    zone?.remove();
    zone = undefined;
  });

  it('désactive le bouton tant que la case n’est pas cochée puis persiste boussole_consent_v1', async () => {
    const onAccept = vi.fn();
    await monter(createElement(ConsentementInitial, { onAccept }));

    const checkbox = document.querySelector('[data-testid="consent-checkbox"]') as HTMLInputElement;
    const btn = document.querySelector('[data-testid="consent-accept-btn"]') as HTMLButtonElement;

    expect(btn.disabled).toBe(true);
    expect(estConsentementInitialAccepte()).toBe(false);

    // Clic sur bouton désactivé ne fait rien
    await act(async () => {
      btn.click();
    });
    expect(onAccept).not.toHaveBeenCalled();

    // Cocher la case
    await act(async () => {
      checkbox.click();
    });
    expect(checkbox.checked).toBe(true);
    expect(btn.disabled).toBe(false);

    // Valider
    await act(async () => {
      btn.click();
    });
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(estConsentementInitialAccepte()).toBe(true);

    const saved = JSON.parse(localStorage.getItem(CLE_CONSENT_INITIAL_V1) ?? '{}');
    expect(saved.accepted).toBe(true);
    expect(saved.version).toBe('1.0');
    expect(typeof saved.acceptedAt).toBe('number');
  });
});
