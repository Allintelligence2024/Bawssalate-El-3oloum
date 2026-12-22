// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import BetaOnboardingGate from './BetaOnboardingGate';
import { chargerProfilBeta } from '../../utils/betaTelemetry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function monter(ui: React.ReactElement) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => { root.render(ui); });
  return { host, root };
}
const roots: Root[] = []; const hosts: HTMLElement[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) act(() => r.unmount());
  for (const h of hosts.splice(0)) h.remove();
  document.body.innerHTML = '';
  vi.unstubAllEnvs();
});beforeEach(() => { localStorage.clear(); });

describe('BetaOnboardingGate', () => {
  it('blocks below 2 chars and saves testerLabel', () => {
    const onValider = vi.fn();
    const { host, root } = monter(<BetaOnboardingGate onValider={onValider} />);
    roots.push(root); hosts.push(host);
    const input = host.querySelector('[data-testid="beta-label-input"]') as HTMLInputElement;
    const btn = host.querySelector('[data-testid="beta-accept-btn"]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'T');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    // React controlled input: use native setter + input event via value tracker bypass
    act(() => {
      const proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, 'T01');
      input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    });
    expect(btn.disabled).toBe(false);
    expect(host.textContent).not.toContain('Refuser');
    act(() => { btn.click(); });
    expect(onValider).toHaveBeenCalledWith('T01');
    expect(chargerProfilBeta()?.testerLabel).toBe('T01');
  });
});
