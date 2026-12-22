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

describe('LecteurLecon — refonte Pass 2B (3 onglets, 0 double scroll, 1 seul audio)', () => {
  it('leçon avec HTML (phase16_chapitres_31_32) : affiche 3 onglets, retire h-[72vh], 1 seul lecteur audio dans الخلاصة والصوت', async () => {
    const zone = await rendre(<LecteurLecon lessonId="phase16_chapitres_31_32" onFermer={() => {}} />);

    expect(zone.querySelector('[data-testid="lesson-tab-cours"]')).not.toBeNull();
    expect(zone.querySelector('[data-testid="lesson-tab-schemas"]')).not.toBeNull();
    expect(zone.querySelector('[data-testid="lesson-tab-resume"]')).not.toBeNull();

    const iframe = zone.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.className).not.toContain('h-[72vh]');
    expect(iframe?.getAttribute('scrolling')).toBe('no');

    // Aucune mention bannie ni bandeau anxiogène
    expect(zone.textContent).not.toContain('المستكشف');
    expect(zone.textContent).not.toContain('المُرشد');
    expect(zone.textContent).not.toContain('في انتظار مراجعة أستاذ');

    // Onglet الخلاصة والصوت : 1 seul lecteur audio
    await act(async () => {
      (zone.querySelector('[data-testid="lesson-tab-resume"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(zone.querySelector('[data-testid="lesson-panel-resume"]')).not.toBeNull();
    expect(zone.querySelectorAll('audio')).toHaveLength(1);
    expect(zone.textContent).toContain('هل لديك سؤال حول هذا الدرس؟');
    expect(zone.textContent).not.toContain('المستكشف');
  });

  it('leçon sans HTML (fallback synthétique — les 58/58 leçons officielles ont désormais un HTML) : 0 bandeau excuse, ouverture directe sur الخلاصة والصوت', async () => {
    const zone = await rendre(<LecteurLecon lessonId="lesson-sans-html-test" onFermer={() => {}} />);

    expect(zone.textContent).not.toContain('هذا الدرس متاح بصيغة الملخّص');
    expect(zone.querySelector('[data-testid="lesson-tab-cours"]')).toBeNull();
    expect(zone.querySelector('[data-testid="lesson-panel-resume"]')).not.toBeNull();
    expect(zone.querySelector('iframe')).toBeNull();
  });
});
