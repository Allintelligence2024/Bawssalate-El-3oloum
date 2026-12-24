// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import SujetsOfficiels from '../SujetsOfficiels';
import { ERROR_SRS_KEY, loadErrorSrs } from '../../utils/errorSrs';
import { BAC_AUTONOTE_KEY, getBacAutoNote } from '../../utils/bacPaperBridge';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = undefined;
  zone?.remove();
  zone = undefined;
  document.body.innerHTML = '';
});

async function renderSujet(mode: 'boussole' | 'papier' = 'boussole') {
  sessionStorage.setItem(
    'kunz_sujets_nav_v1',
    JSON.stringify({ sujetId: '2026-1', annee: 2026, exoActif: 2, modeAutonomie: mode }),
  );
  localStorage.setItem('bac_filiere_v1', 'se');
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  await act(async () => {
    root!.render(
      createElement(SujetsOfficiels, {
        onOuvrirSynthese: () => {},
        onOuvrirRecherche: () => {},
        onFermer: () => {},
        sujetInitialId: '2026-1',
      }),
    );
  });
  return zone;
}

describe('Phase A2 — SujetsOfficiels UX', () => {
  it('shows all 3 mission pills (ت1 / ت2 / ت3) directly at top without opening options menu', async () => {
    const z = await renderSujet('boussole');
    const bar = z.querySelector('[data-testid="sujets-missions-bar"]');
    expect(bar).toBeTruthy();
    expect(z.querySelector('[data-testid="sujets-exo-tab-1"]')).toBeTruthy();
    expect(z.querySelector('[data-testid="sujets-exo-tab-2"]')).toBeTruthy();
    expect(z.querySelector('[data-testid="sujets-exo-tab-3"]')).toBeTruthy();
    expect(z.querySelector('[data-testid="sujets-options-sheet"]')).toBeNull();
  });

  it('pins figure into sticky PinnedFigureBar with zero invert class', async () => {
    const z = await renderSujet('papier');
    const pinBtn = z.querySelector('[data-testid="btn-pin-figure"]') as HTMLButtonElement | null;
    expect(pinBtn).toBeTruthy();
    await act(async () => { pinBtn!.click(); });

    const pinnedBar = z.querySelector('[data-testid="pinned-figure-bar"]');
    expect(pinnedBar).toBeTruthy();
    expect(pinnedBar!.className).toContain('sticky');
    expect(pinnedBar!.className).not.toContain('invert');

    // Every img/svg inside pinned bar has zero invert class
    pinnedBar!.querySelectorAll('img, svg').forEach((el) => {
      expect(el.getAttribute('class') ?? '').not.toContain('invert');
    });

    // Unpin works cleanly
    const unpinBtn = z.querySelector('[data-testid="pinned-fig-unpin-btn"]') as HTMLButtonElement;
    await act(async () => { unpinBtn.click(); });
    expect(z.querySelector('[data-testid="pinned-figure-bar"]')).toBeNull();
  });

  it('locks correction in papier mode until engagement, then saves auto-note and <=3 SRS mistakes', async () => {
    const z = await renderSujet('papier');
    // Locked before engagement
    expect(z.querySelector('[data-testid="papier-engagement-lock"]')).toBeTruthy();
    expect(z.querySelector('[data-testid="grille-correction-025"]')).toBeNull();

    const unlockBtn = z.querySelector('[data-testid="btn-unlock-rubric-after-engage"]') as HTMLButtonElement;
    expect(unlockBtn.disabled).toBe(true);

    // Pick 1-tap commitment
    const engageBtn = z.querySelector('[data-testid="btn-engage-brouillon"]') as HTMLButtonElement;
    await act(async () => { engageBtn.click(); });
    expect(unlockBtn.disabled).toBe(false);

    // Unlock rubric
    await act(async () => { unlockBtn.click(); });
    expect(z.querySelector('[data-testid="grille-correction-025"]')).toBeTruthy();

    // Save evaluation -> writes boussole_bac_autonote_v1 + up to 3 items in boussole_error_srs_v1
    const saveBtn = z.querySelector('[data-testid="btn-rubric-save-evaluation"]') as HTMLButtonElement;
    expect(saveBtn).toBeTruthy();
    await act(async () => { saveBtn.click(); });

    expect(z.querySelector('[data-testid="rubric-save-confirmation"]')).toBeTruthy();
    expect(getBacAutoNote('2026-1', 2)).toBeTruthy();
    expect(localStorage.getItem(BAC_AUTONOTE_KEY)).toBeTruthy();
    const srsItems = loadErrorSrs();
    expect(srsItems.length).toBeGreaterThan(0);
    expect(srsItems.length).toBeLessThanOrEqual(3);
    expect(localStorage.getItem(ERROR_SRS_KEY)).toBeTruthy();
  });
});
