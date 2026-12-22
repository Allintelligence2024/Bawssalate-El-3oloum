// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../../utils/son', () => ({ sonClic: vi.fn(), sonJuste: vi.fn(), sonFaux: vi.fn(), sonApplaudissement: vi.fn() }));

import { BoutonRappelRegle } from '../methodologie/MethodoFeedback';
import Tadarobati from '../Tadarobati';
import SujetsOfficiels from '../SujetsOfficiels';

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

describe('hub + outils complementaires', () => {
  it('MethodeExpressPanel: no old metaphors and 4 aligned stations', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/components/methodologie/MethodeExpressPanel.tsx'), 'utf8');
    for (const interdit of ['\u0633\u0631\u0651 \u0627\u0644\u0640 3 \u062c\u064a\u0648\u0628', '\u0627\u0644\u0639\u064a\u0646 \u0648\u0627\u0644\u0645\u062e\u0651 \u0648\u0627\u0644\u0645\u062d\u0627\u0645\u064a', '\u0646\u0641\u0633 \u0627\u0644\u0642\u0627\u0644\u0628', '\u0642\u0644\u0645 \u0627\u0644\u0645\u0635\u062d\u0651\u062d \u0627\u0644\u0623\u062d\u0645\u0631']) {
      expect(src).not.toContain(interdit);
    }
    expect(src).toContain('\u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0627\u0644\u0645\u0641\u062a\u0627\u062d\u064a\u0629 \u0648\u0647\u064a\u0643\u0644 \u0648\u0631\u0642\u062a\u0643 \u0648\u062c\u0645\u0644\u0629 \u0627\u0644\u0628\u062f\u0627\u064a\u0629');
    expect(src).toContain('\u0645\u0646\u062d\u0646\u0649\u060c \u0623\u0639\u0645\u062f\u0629 \u0645\u0642\u0627\u0631\u0646\u0629 \u0628\u0627\u0644\u0634\u0627\u0647\u062f\u060c \u0648\u0645\u0646\u062d\u0646\u0649 \u0645\u0632\u062f\u0648\u062c + \u0627\u0633\u062a\u0646\u062a\u0627\u062c');
    expect(src).toContain('\u0627\u0633\u062a\u063a\u0644\u0627\u0644 (\u0623) \u2190 \u0627\u0633\u062a\u063a\u0644\u0627\u0644 (\u0628) \u2190 \u0627\u0644\u0631\u0628\u0637 \u0648\u0627\u0644\u0645\u0635\u0627\u062f\u0642\u0629');
    expect(src).toContain('\u0645\u0642\u062f\u0651\u0645\u0629 \u0628\u0645\u0634\u0643\u0644\u060c \u0645\u062e\u0637\u0651\u0637 \u0645\u0642\u0627\u0631\u0646\u060c \u0648\u062a\u0646\u0642\u064a\u0637 /2');
    expect(src).not.toContain('defiCopie90s');
    expect(src).not.toContain('defiAnalyse60s');
  });

  it('Tadarobati: 3 toolbox cards + callbacks', () => {
    const onSalle = vi.fn();
    const onReadiness = vi.fn();
    const onFakh = vi.fn();
    const { host, root } = monter(
      <Tadarobati
        etat={{} as any}
        onOuvrirUltimes={() => {}}
        onOuvrirMethodo={() => {}}
        onOuvrirSchemas={() => {}}
        onOuvrirSalleExamen={onSalle}
        onOuvrirReadiness={onReadiness}
        onLancerAudioEtFakh={onFakh}
      />,
    );
    roots.push(root); hosts.push(host);
    const tab = host.querySelector('[data-testid="tab-bac-sujets"]') as HTMLButtonElement;
    act(() => { tab.click(); });
    expect(host.querySelector('[data-testid="tadarobati-boite-outils"]')).toBeTruthy();
    expect(host.querySelectorAll('[data-testid="tadarobati-boite-outils"] button').length).toBe(3);
    act(() => { (host.querySelector('[data-testid="btn-open-simulation-papier"]') as HTMLButtonElement).click(); });
    act(() => { (host.querySelector('[data-testid="btn-open-readiness"]') as HTMLButtonElement).click(); });
    act(() => { (host.querySelector('[data-testid="btn-open-fakh-session23h"]') as HTMLButtonElement).click(); });
    expect(onSalle).toHaveBeenCalled();
    expect(onReadiness).toHaveBeenCalled();
    expect(onFakh).toHaveBeenCalled();
  });

  it('station rappel opens GPS/Carnet as overlay without losing state', () => {
    const onRappel = vi.fn();
    const { host, root } = monter(<BoutonRappelRegle onClick={onRappel} />);
    roots.push(root); hosts.push(host);
    act(() => { (host.querySelector('[data-testid="methodo-rappel-regle-btn"]') as HTMLButtonElement).click(); });
    expect(document.querySelector('[data-testid="methodo-rappel-modal"]')).toBeTruthy();
    act(() => { (document.querySelector('[data-testid="methodo-rappel-carnet-btn"]') as HTMLButtonElement).click(); });
    expect(document.body.textContent).toContain('\u0642\u0627\u0645\u0648\u0633');
    expect(onRappel).not.toHaveBeenCalled();
  });

  it('SujetsOfficiels: outils methodo button opens GPS/Carnet', () => {
    const { host, root } = monter(
      <SujetsOfficiels onOuvrirSynthese={() => {}} onOuvrirRecherche={() => {}} onFermer={() => {}} />,
    );
    roots.push(root); hosts.push(host);
    const btn = host.querySelector('[data-testid="btn-sujets-outils-methodo"]') as HTMLButtonElement;
    expect(btn).toBeTruthy();
    act(() => { btn.click(); });
    expect(document.querySelector('[data-testid="sujets-outils-methodo-sheet"]')).toBeTruthy();
    act(() => { (document.querySelector('[data-testid="sujets-outils-gps-btn"]') as HTMLButtonElement).click(); });
    expect(document.querySelector('[data-testid="gps-copie-sheet"]')).toBeTruthy();
  });
});
