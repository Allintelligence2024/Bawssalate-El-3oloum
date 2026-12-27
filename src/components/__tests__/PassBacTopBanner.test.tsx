// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PassBacTopBanner from '../PassBacTopBanner';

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

describe('PassBacTopBanner', () => {
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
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

  it('s’affiche en mode gratuit et déclenche onActiver au clic', async () => {
    const onActiver = vi.fn();
    await monter(createElement(PassBacTopBanner, { passActif: false, onActiver }));

    const banner = document.querySelector('[data-testid="passbac-root-banner"]');
    expect(banner).toBeTruthy();

    const btn = document.querySelector('[data-testid="passbac-root-banner-btn"]') as HTMLButtonElement;
    await act(async () => {
      btn.click();
    });
    expect(onActiver).toHaveBeenCalledTimes(1);
  });

  it('est masqué quand Pass Bac est actif', async () => {
    await monter(createElement(PassBacTopBanner, { passActif: true, onActiver: () => {} }));
    expect(document.querySelector('[data-testid="passbac-root-banner"]')).toBeNull();
  });
});
