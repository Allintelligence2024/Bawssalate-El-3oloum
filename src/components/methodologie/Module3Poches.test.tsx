// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Module3Poches, { formatCompteurMots } from './Module3Poches';
import { DEFIS_POCHES_V2 } from '../../data/methodologie/academie8Min';
import { DEFIS_SANAD } from '../../data/methodologie/sanadDefis';
import { loadErrorSrs } from '../../utils/errorSrs';
import { chargerErrorLog } from '../../utils/errorLog';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(props?: { customDefis?: readonly typeof DEFIS_POCHES_V2[number][]; learnedUnitIds?: readonly string[] }) {
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => {
    root!.render(createElement(Module3Poches, { onQuitter: () => {}, ...props }));
  });
  const startBtn = document.querySelector('[data-testid="poches-ecran-zero-start-btn"]');
  if (startBtn) click(startBtn);
}

const click = (sel: string | Element | null) =>
  act(() => {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    (el as HTMLButtonElement | null)?.click();
  });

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
  localStorage.clear();
});

describe('formatCompteurMots', () => {
  it('accorde correctement le compteur arabe', () => {
    expect(formatCompteurMots(1)).toBe('كلمة واحدة');
    expect(formatCompteurMots(2)).toBe('كلمتان');
    expect(formatCompteurMots(3)).toBe('3 كلمات');
    expect(formatCompteurMots(10)).toBe('10 كلمات');
    expect(formatCompteurMots(11)).toBe('11 كلمة');
  });
});

describe('Module3Poches — Station 01 (Sanad → Sanad → Consigne) + modeBanque', () => {
  it('parcours standard : 2 défis Sanad filtrés sur learnedUnitIds puis Consigne', () => {
    monter({ learnedUnitIds: ['u4', 'u5'] });
    // Défi 1 : u4 Sanad
    const u4 = DEFIS_SANAD.find((d) => d.unitId === 'u4')!;
    expect(document.querySelector('[data-testid="sanad-raw-paragraph"]')).not.toBeNull();
    click(`[data-testid="sanad-word-${u4.cles.domaine.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${u4.cles.facteur.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${u4.cles.objectif.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-deduction-${u4.deduction.correctIndex}"]`);
    click('[data-testid="sanad-validate-btn"]');
    expect(document.querySelector('[data-testid="sanad-verdict"]')?.textContent).toContain('1.00 / 1.00');

    // Défi 2 : u5 Sanad (échec volontaire → enregistre vrai unitId u5 dans errorLog + errorSrs)
    click('[data-testid="poches-continue-btn"]');
    const u5 = DEFIS_SANAD.find((d) => d.unitId === 'u5')!;
    click(`[data-testid="sanad-word-${u5.cles.domaine.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${u5.piegesDecor[0].wordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${u5.cles.objectif.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-deduction-${u5.deduction.correctIndex}"]`);
    click('[data-testid="sanad-validate-btn"]');

    const srs = loadErrorSrs();
    const err = srs.find((x) => x.id === `station:poches:${u5.id}`);
    expect(err?.unitId).toBe('u5');
    const log = chargerErrorLog();
    expect(log.some((e) => e.sourceId === `poches:${u5.id}` && e.uniteId === 'u5')).toBe(true);

    // Défi 3 : Consigne (avec 1 seul bouton en bas)
    click('[data-testid="poches-continue-btn"]');
    expect(document.querySelector('[data-testid="poches-consigne-continue"]')).not.toBeNull();
    expect(document.querySelectorAll('[data-testid="poches-confirmer-surlignage-btn"]')).toHaveLength(1);
    expect(document.querySelector('[data-testid="poches-validate-btn"]')).toBeNull();
  });

  it('modeBanque (1 seul défi) : lance directement Consigne, zéro vert avant تحقّق', () => {
    const defi = DEFIS_POCHES_V2[0];
    monter({ customDefis: [defi] });

    const tokens = Array.from(document.querySelectorAll('[data-testid^="poches-token-"]'));
    expect(tokens).toHaveLength(defi.consigneJetons.length);
    for (const t of tokens) {
      expect(t.className).toContain('cursor-pointer');
      expect(t.className).not.toContain('emerald');
      expect(t.className).not.toContain('rose');
    }
    expect(document.querySelector('[data-testid="poches-plan-post"]')).toBeNull();
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).toBeNull();

    // حلّل (0) + استنتج (10) + الخلية (15) = 3 كلمات
    click('[data-testid="poches-token-0"]');
    click('[data-testid="poches-token-10"]');
    click('[data-testid="poches-token-15"]');
    expect(document.querySelector('[data-testid="poches-compteur"]')?.textContent).toContain('3 كلمات');

    click('[data-testid="poches-confirmer-surlignage-btn"]');
    const resume = document.querySelector('[data-testid="poches-etape1-resume"]');
    expect(resume?.textContent).toContain('3 كلمات');
    expect(resume?.className).not.toContain('success');
    expect(resume?.className).toContain('sky-500');

    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');

    const bareme = document.querySelector('[data-testid="poches-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('سلم التنقيط الصارم');
    expect(bareme).toContain('−0.25 ن');
    expect(document.querySelector('[data-testid="poches-plan-post"]')?.textContent).toContain('خطّة ورقتك في الباك');
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')?.textContent).not.toContain('جولة الثأر');
    expect(document.querySelector('[data-testid="poches-retry-btn"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="poches-continue-btn"]')).not.toBeNull();
    const stored = loadErrorSrs();
    expect(stored.some((x) => x.id === 'station:poches:poches-amanitine')).toBe(true);
  });

  it('rotation Sanad : 2 sessions successives sur u1 ne tirent pas les mêmes DefiSanad', async () => {
    monter({ learnedUnitIds: ['u1'] });
    const firstParagraph = document.querySelector('[data-testid="sanad-raw-paragraph"]')?.textContent ?? '';
    expect(firstParagraph.length).toBeGreaterThan(40);
    const firstDefi = DEFIS_SANAD.find((d) => firstParagraph.includes(d.texteBrut.slice(0, 28)))!;
    expect(firstDefi).toBeTruthy();

    // Complète le défi 1 pour l'inscrire dans la rotation 'sanad'
    click(`[data-testid="sanad-word-${firstDefi.cles.domaine.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${firstDefi.cles.facteur.acceptedWordIndexes[0]}"]`);
    click('[data-testid="sanad-next-lens-btn"]');
    click(`[data-testid="sanad-word-${firstDefi.cles.objectif.acceptedWordIndexes[0]}"]`);
    click(`[data-testid="sanad-deduction-${firstDefi.deduction.correctIndex}"]`);
    click('[data-testid="sanad-validate-btn"]');

    // Démonte et relance une 2e session sur u1
    await act(async () => { root!.unmount(); });
    root = undefined;
    zone?.remove();
    zone = undefined;

    monter({ learnedUnitIds: ['u1'] });
    const secondParagraph = document.querySelector('[data-testid="sanad-raw-paragraph"]')?.textContent ?? '';
    expect(secondParagraph.length).toBeGreaterThan(40);
    expect(secondParagraph).not.toBe(firstParagraph);
  });

  it('modeBanque chaîne complète stricte (2 requis + ②) → 0.75 / 0.75 maîtrisée, sans الثأر', () => {
    monter({ customDefis: [DEFIS_POCHES_V2[0]] });
    click('[data-testid="poches-token-0"]');
    click('[data-testid="poches-token-10"]');
    click('[data-testid="poches-confirmer-surlignage-btn"]');
    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');
    const bareme = document.querySelector('[data-testid="poches-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('0.75 / 0.75');
    expect(bareme).not.toContain('· 0.25 ن');
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeNull();
    expect(document.querySelector('[data-testid="poches-plan-post"]')?.textContent).toContain('القاعدة الذهبية');
    expect(document.querySelector('[data-testid="poches-continue-btn"]')).not.toBeNull();
  });

  it('UX-2 : un clic sur un mot dupliqué dans la consigne ne surligne que l’index cliqué', () => {
    const defi = DEFIS_POCHES_V2[0];
    const counts = new Map<string, number>();
    defi.consigneJetons.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    const dupToken = [...counts.entries()].find(([, n]) => n >= 2)?.[0];
    if (!dupToken) return;
    const indices = defi.consigneJetons
      .map((t, i) => (t === dupToken ? i : -1))
      .filter((i) => i >= 0);
    expect(indices.length).toBeGreaterThanOrEqual(2);

    monter({ customDefis: [defi] });
    click(`[data-testid="poches-token-${indices[0]}"]`);
    expect(document.querySelector(`[data-testid="poches-token-${indices[0]}"]`)?.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector(`[data-testid="poches-token-${indices[1]}"]`)?.getAttribute('aria-pressed')).toBe('false');
  });

  it('X-Ray dans Station 1 s’ouvre gratuitement même si le quota est épuisé, en portal dans document.body, et se ferme avec Escape', () => {
    // Épuiser volontairement le quota X-Ray quotidien
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem('boussole_xray_usage_v1', JSON.stringify({ date: today, count: 99 }));

    monter({ customDefis: [DEFIS_POCHES_V2[0]] });
    click('[data-testid="poches-token-0"]');
    click('[data-testid="poches-token-10"]');
    click('[data-testid="poches-confirmer-surlignage-btn"]');
    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');

    click('[data-testid="poches-xray-btn"]');
    const sheet = document.querySelector('[data-testid="xray-bottom-sheet"]');
    expect(sheet).not.toBeNull();
    expect(sheet?.parentElement).toBe(document.body);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(document.querySelector('[data-testid="xray-bottom-sheet"]')).toBeNull();
  });
});
