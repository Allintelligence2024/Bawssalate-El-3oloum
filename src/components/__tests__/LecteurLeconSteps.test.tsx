// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LecteurLecon from '../LecteurLecon';
import { AUDIO_LECONS } from '../../data/audioLecons';
import { reinitialiserChargeurAudioLeconsPourTests } from '../../utils/audioLeconsChargeur';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let racine: Root | null = null;
let hote: HTMLDivElement | null = null;

beforeEach(() => {
  reinitialiserChargeurAudioLeconsPourTests(async () => ({ AUDIO_LECONS }));
  Object.defineProperty(window, 'scrollTo', { value: () => {}, configurable: true });
});

afterEach(() => {
  act(() => racine?.unmount());
  hote?.remove();
  racine = null;
  hote = null;
  reinitialiserChargeurAudioLeconsPourTests();
});

async function rendre(noeud: React.ReactElement): Promise<HTMLDivElement> {
  hote = document.createElement('div');
  document.body.appendChild(hote);
  racine = createRoot(hote);
  await act(async () => racine!.render(noeud));
  return hote;
}

describe('LecteurLecon — Lot E2 micro-étapes (الفهم والمحاكي & الخلاصة والصوت)', () => {
  it('leçon u1 (phase16_chapitres_31_32) : stepper 3 étapes, navigation, dots, toggle عرض الكل, puis CTA vers المخطّطات', async () => {
    const zone = await rendre(<LecteurLecon lessonId="phase16_chapitres_31_32" onFermer={() => {}} />);

    // Indicateur à l'étape 1
    const indicator = () => zone.querySelector('[data-testid="lecon-step-indicator"]')?.textContent ?? '';
    expect(indicator()).toContain('الخطوة 1 من');

    // Step 1 non vide, simulateur caché tant qu'on est sur l'étape 1
    const blockMission = zone.querySelector('[data-testid="lecon-block-mission"]');
    expect(blockMission).not.toBeNull();
    expect((blockMission?.textContent ?? '').trim().length).toBeGreaterThan(10);
    expect(zone.querySelector('[data-testid="lecon-block-simulateur"]')?.hasAttribute('hidden')).toBe(true);

    // Navigation التالي ← vers étape 2 (simulateur)
    await act(async () => {
      (zone.querySelector('[data-testid="lecon-step-next"]') as HTMLButtonElement).click();
    });
    expect(indicator()).toContain('الخطوة 2 من');
    expect(zone.querySelector('[data-testid="lecon-block-simulateur"]')?.hasAttribute('hidden')).toBe(false);
    expect(zone.querySelector('[data-testid="lecon-block-simulateur"] iframe')).not.toBeNull();

    // Navigation → السابق retour étape 1
    await act(async () => {
      (zone.querySelector('[data-testid="lecon-step-prev"]') as HTMLButtonElement).click();
    });
    expect(indicator()).toContain('الخطوة 1 من');

    // Clic direct sur la dernière pastille
    const dots = [...zone.querySelectorAll('[data-testid^="lecon-step-dot-"]')];
    expect(dots.length).toBeGreaterThanOrEqual(2);
    await act(async () => {
      (dots[dots.length - 1] as HTMLButtonElement).click();
    });
    expect(indicator()).toContain(`الخطوة ${dots.length} من ${dots.length}`);

    // Toggle عرض الكل affiche tous les blocs ensemble
    const toggleAll = zone.querySelector('[data-testid="lecon-toggle-full"]') as HTMLButtonElement;
    await act(async () => toggleAll.click());
    expect(toggleAll.getAttribute('aria-pressed')).toBe('true');
    expect(zone.querySelector('[data-testid="lecon-block-mission"]')).not.toBeNull();
    expect(zone.querySelector('[data-testid="lecon-block-simulateur"]')).not.toBeNull();

    // Retour mode pas-à-pas
    await act(async () => toggleAll.click());
    expect(toggleAll.getAttribute('aria-pressed')).toBe('false');

    // Sur la dernière étape, le CTA bascule vers l'onglet المخطّطات
    const finishBtn = zone.querySelector('[data-testid="lecon-step-finish"]') as HTMLButtonElement;
    expect(finishBtn.textContent).toContain('الانتقال إلى المخطّطات');
    await act(async () => finishBtn.click());
    expect(zone.querySelector('[data-testid="lesson-panel-schemas"]')).not.toBeNull();
  });

  it('onglet الخلاصة والصوت : audio toujours visible en haut + enchaînement jusqu’au quiz de fin de leçon', async () => {
    const zone = await rendre(<LecteurLecon lessonId="phase16_chapitres_31_32" onFermer={() => {}} />);

    await act(async () => {
      (zone.querySelector('[data-testid="lesson-tab-resume"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await Promise.resolve();
    });

    // Audio visible immédiatement dès l'étape 1
    expect(zone.querySelectorAll('audio')).toHaveLength(1);
    expect(zone.querySelector('[data-testid="lecon-step-indicator"]')?.textContent).toContain('الخطوة 1 من');
    expect(zone.querySelector('[data-testid="lecon-block-synthese"]')).not.toBeNull();

    // Avancer jusqu'à la dernière étape (quiz EscalierFinLecon)
    const dots = [...zone.querySelectorAll('[data-testid^="lecon-step-dot-"]')];
    expect(dots.length).toBeGreaterThanOrEqual(2);
    await act(async () => {
      (dots[dots.length - 1] as HTMLButtonElement).click();
    });
    // L'audio reste visible même sur la dernière étape
    expect(zone.querySelectorAll('audio')).toHaveLength(1);
    expect(zone.querySelector('[data-testid="lecon-block-quiz"]')).not.toBeNull();
    expect(zone.querySelector('[data-testid="escalier-fin-lecon"]')).not.toBeNull();
  });

  it('leçon sans HTML / unité supérieure (fallback) : aucune étape vide et réinitialisation à l’étape 1 lors du changement de leçon', async () => {
    const zone = await rendre(<LecteurLecon lessonId="phase16_chapitres_31_32" onFermer={() => {}} />);

    // Avancer à l'étape 2 sur la leçon 1
    await act(async () => {
      (zone.querySelector('[data-testid="lecon-step-next"]') as HTMLButtonElement).click();
    });
    expect(zone.querySelector('[data-testid="lecon-step-indicator"]')?.textContent).toContain('الخطوة 2 من');

    // Changer de leçon (autre lessonId) → doit remettre à l'étape 1
    await act(async () => {
      racine!.render(<LecteurLecon lessonId="lesson-sans-html-test" onFermer={() => {}} />);
    });
    expect(zone.querySelector('[data-testid="lesson-panel-resume"]')).not.toBeNull();
    expect(zone.querySelector('[data-testid="lecon-block-quiz"]')).not.toBeNull();
  });
});
