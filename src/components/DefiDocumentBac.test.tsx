// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import DefiDocumentBac from './DefiDocumentBac';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLDivElement | undefined;

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.scrollTo = () => {}; HTMLElement.prototype.scrollTo = () => {}; });
afterEach(async () => {
  if (root) await act(async () => { root?.unmount(); });
  host?.remove();
  root = undefined; host = undefined;
  document.body.innerHTML = '';
});

async function renderDefi() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root!.render(createElement(DefiDocumentBac, { onQuitter: () => {}, onTerminer: () => {} }));
  });
  return document.body as unknown as HTMLDivElement;
}

function click(el: Element | null | undefined) {
  return act(async () => { (el as HTMLButtonElement)?.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
}
function textOf(el: Element | null | undefined) { return (el?.textContent ?? '').replace(/\s+/g, ' ').trim(); }

describe('DefiDocumentBac (3 étapes)', () => {
  it('parcours: miss ① -> bons points ① -> ② sans verdict avant correction -> ③ rouge -> 2/3 honnête + réparation -> 3/3', async () => {
    const h = await renderDefi();
    const tabs = Array.from(h.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    expect(tabs.length).toBeGreaterThanOrEqual(3);
    await click(tabs[2]); // doc-2026-2-antiab

    // STEP 1
    const anyMiss = Array.from(h.querySelectorAll('[data-testid^="figure-point-"]'))[0] as HTMLElement | undefined;
    if (anyMiss) await click(anyMiss);
    const t1 = h.querySelector('[data-testid="figure-target-blood-25"]') as HTMLElement | null;
    const t2 = h.querySelector('[data-testid="figure-target-brain-25"]') as HTMLElement | null;
    expect(t1).toBeTruthy();
    expect(t2).toBeTruthy();
    await click(t1);
    await click(t2);
    expect(h.querySelector('[data-testid="defi-step1-extract"]')).toBeTruthy();
    await click(h.querySelector('[data-testid="defi-doc-confirm-step1"]'));

    // STEP 2
    expect(h.querySelector('[data-testid="defi-step2"]')).toBeTruthy();
    expect(h.querySelector('[data-testid="defi-step2-verdict"]')).toBeNull();
    await click(h.querySelector('[data-testid="defi-step2-slot-0"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-0-0"]'));
    await click(h.querySelector('[data-testid="defi-step2-slot-1"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-1-1"]'));
    await click(h.querySelector('[data-testid="defi-step2-slot-2"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-2-0"]'));
    expect(h.querySelector('[data-testid="defi-step2-verdict"]')).toBeNull();
    await click(h.querySelector('[data-testid="defi-doc-check-step2"]'));
    expect(h.querySelector('[data-testid="defi-step2-verdict"]')).toBeTruthy();
    await click(h.querySelector('[data-testid="defi-doc-next-step3"]'));

    // STEP 3
    expect(h.querySelector('[data-testid="defi-step3"]')).toBeTruthy();
    const fault = h.querySelector('[data-testid="defi-step3-seg-s2"]') as HTMLElement | null;
    expect(fault).toBeTruthy();
    await click(fault);
    await click(h.querySelector('[data-testid="defi-step3-corr-0"]'));
    await click(h.querySelector('[data-testid="defi-doc-check-step3"]'));
    expect(h.querySelector('[data-testid="defi-step3-verdict"]')).toBeTruthy();
    await click(h.querySelector('[data-testid="defi-doc-finalize"]'));

    // 2/3 honest
    const summary = h.querySelector('[data-testid="defi-doc-summary"]');
    expect(summary).toBeTruthy();
    expect(textOf(h.querySelector('[data-testid="defi-doc-score"]'))).toContain('2');
    expect(h.querySelector('[data-testid="defi-doc-honest"]')).toBeTruthy();
    expect(textOf(summary)).toContain('أعد إصلاح الخطأ');
    expect(textOf(summary)).not.toContain('تمّ كشف الفخّ المنهجي');
    expect(textOf(summary)).not.toContain('الوثيقة مُتقَنة');

    // repair
    await click(h.querySelector('[data-testid="defi-doc-repair"]'));
    expect(h.querySelector('[data-testid="defi-step2"]')).toBeTruthy();
    await click(h.querySelector('[data-testid="defi-step2-slot-0"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-0-0"]'));
    await click(h.querySelector('[data-testid="defi-step2-slot-1"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-1-0"]'));
    await click(h.querySelector('[data-testid="defi-step2-slot-2"]'));
    await click(h.querySelector('[data-testid="defi-step2-choice-2-0"]'));
    await click(h.querySelector('[data-testid="defi-doc-check-step2"]'));
    await click(h.querySelector('[data-testid="defi-doc-next-step3"]'));
    const fin = h.querySelector('[data-testid="defi-doc-finalize"]');
    expect(fin).toBeTruthy();
    await click(fin);

    expect(textOf(h.querySelector('[data-testid="defi-doc-score"]'))).toContain('3');
    expect(textOf(h.querySelector('[data-testid="defi-doc-summary"]'))).toContain('ورقتك النموذجية الجاهزة للباك');
  });
});
