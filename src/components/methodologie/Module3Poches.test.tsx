// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Module3Poches from './Module3Poches';
import { DEFIS_POCHES_V2 } from '../../data/methodologie/academie8Min';
import { loadErrorSrs } from '../../utils/errorSrs';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter() {
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => { root!.render(createElement(Module3Poches, { onQuitter: () => {} })); });
  click(document.querySelector('[data-testid="poches-ecran-zero-start-btn"]'));
}

const click = (sel: string | Element | null) => act(() => {
  const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
  (el as HTMLButtonElement | null)?.click();
});

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove(); zone = undefined;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('Module3Poches — stabilo libre mot-à-mot + notation stricte', () => {
  it('100 % des mots sont des boutons cliquables identiques, zéro spoiler avant تحقّق', () => {
    monter();
    const defi = DEFIS_POCHES_V2[0];
    const tokens = Array.from(document.querySelectorAll('[data-testid^="poches-token-"]'));
    expect(tokens).toHaveLength(defi.consigneJetons.length);
    for (const t of tokens) {
      expect(t.className).toContain('cursor-pointer');
      expect(t.className).not.toContain('emerald');
      expect(t.className).not.toContain('rose');
    }
    expect(document.querySelector('[data-testid="poches-plan-post"]')).toBeNull();
    expect(document.querySelector('[data-testid="poches-plan-live"]')).toBeNull();
    expect(document.body.textContent).not.toContain('خطّة ورقتك في الباك');
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).toBeNull();
  });

  it('après تحقّق : barème strict ligne par ligne, plan révélé, X-Ray, الثأر + SRS si < max', () => {
    monter();
    // حلّل (requis) + الخلية (noise) — indices amanitin: 0 et 15
    click('[data-testid="poches-token-0"]');
    click('[data-testid="poches-token-15"]');
    expect(document.querySelector('[data-testid="poches-compteur"]')?.textContent).toContain('سطّرتَ 2 كلمة');
    click('[data-testid="poches-confirmer-surlignage-btn"]');
    expect(document.querySelector('[data-testid="poches-etape1-resume"]')?.textContent).toContain('سطّرتَ 2 كلمة');
    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');

    const bareme = document.querySelector('[data-testid="poches-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('سلم التنقيط الصارم');
    expect(bareme).toContain('+0.25 ن');
    expect(bareme).toContain('0.00 ن');
    expect(bareme).toContain('−0.25 ن');
    expect(bareme).toContain('النقطة المستحقّة');
    expect(document.querySelector('[data-testid="poches-plan-post"]')?.textContent).toContain('خطّة ورقتك في الباك');
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')?.textContent).toContain('جولة الثأر');
    const stored = loadErrorSrs();
    expect(stored.some((x) => x.id === 'station:poches:poches-amanitine')).toBe(true);
  });

  it('chaîne complète stricte (2 requis + ②) → 0.75 / 0.75 maîtrisée, sans الثأر', () => {
    monter();
    click('[data-testid="poches-token-0"]'); // حلّل
    click('[data-testid="poches-token-10"]'); // استنتج
    click('[data-testid="poches-confirmer-surlignage-btn"]');
    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');
    const bareme = document.querySelector('[data-testid="poches-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('0.75');
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).not.toBeNull();
  });
});
