// @vitest-environment jsdom
// Tests UI Path B de la Station 03 : 1 seule histoire scientifique · 2 étapes · surbrillance multi-mots sans auto-saut.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ModuleStyloRouge from './ModuleStyloRouge';
import { ENQUETE_DEFIS } from '../../data/methodologie/academie8Min';
import { DEFIS_PREUVE_DOC } from '../../data/methodologie/preuveDocDefis';
import {
  buildCorrecteurFromEnquete,
  buildEquationRaisonnement,
  evaluerPreuveDoc,
  splitDocIntoClauses,
  type ReponsePreuveDocInput,
} from './raisonnementEngine';
import { CLE_ERROR_LOG } from '../../utils/errorLog';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(node: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => {
    root!.render(node);
  });
}

function click(sel: string) {
  const el = document.querySelector(sel) as HTMLButtonElement | null;
  if (!el) throw new Error(`Element not found: ${sel}`);
  act(() => {
    el.click();
  });
}

afterEach(async () => {
  if (root) {
    await act(async () => {
      root!.unmount();
    });
  }
  root = undefined;
  zone?.remove();
  zone = undefined;
  localStorage.clear();
});

describe('Station 03 — Path B (1 histoire · 2 étapes · clauses cliquables 1 tap + Dossier)', () => {
  it('splitDocIntoClauses protège les décimaux et 33/33 affirmations DEFIS_PREUVE_DOC sont résolubles en 1 tap', () => {
    const sample = splitDocIntoClauses('تبلغ الكثافة 13.7 و 8.1 و.إ. بينما تهبط إلى 2.7 في المرحلة الثانية.');
    expect(sample.some((c) => c.text.includes('13.7'))).toBe(true);
    expect(sample.some((c) => c.text.includes('8.1'))).toBe(true);
    expect(sample.some((c) => c.text.includes('2.7'))).toBe(true);

    expect(DEFIS_PREUVE_DOC).toHaveLength(11);
    for (const pd of DEFIS_PREUVE_DOC) {
      const clausesA = splitDocIntoClauses(pd.docA);
      const clausesB = splitDocIntoClauses(pd.docB);
      expect(clausesA.length, `${pd.id} docA`).toBeGreaterThanOrEqual(1);
      expect(clausesB.length, `${pd.id} docB`).toBeGreaterThanOrEqual(1);

      const perfectReps = pd.affirmations.map((aff): ReponsePreuveDocInput => {
        if (aff.sourceAttendue === 'unproven') return { source: 'unproven' };
        const pool = aff.sourceAttendue === 'docA' ? clausesA : clausesB;
        const target = pool.find((c) =>
          aff.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end),
        );
        expect(target, `${pd.id}:${aff.id} aucun segment trouvé`).toBeDefined();
        return { source: aff.sourceAttendue, wordIndexes: target!.wordIndexes };
      });

      const res = evaluerPreuveDoc(pd, perfectReps);
      expect(res.score, `${pd.id} score`).toBe(1.5);
      expect(res.ok, `${pd.id} ok`).toBe(true);
    }
  });

  it('enchaîne Step 1 (clauses cliquables 1-à-1) → Step 2 M2 + DossierExerciceDrawer sur le MÊME probleme', () => {
    const onTerminer = vi.fn();
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        onTerminer,
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm2',
      }),
    );

    expect(document.querySelector('[data-testid="stylo-ecran-zero"]')).toBeTruthy();
    click('[data-testid="stylo-ecran-zero-start-btn"]');

    // Step 1 : الخطوة 1 من 2 · أثبتها من الوثيقة
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 1 من 2');
    expect(document.querySelector('[data-testid="preuve-claim-counter"]')?.textContent).toContain('1 من 3');
    // UX-1 : barre d'affirmation active sticky en haut du scroll + aucun bouton inline concurrent
    expect(document.querySelector('[data-testid="preuve-claim-card"]')?.className).toContain('sticky');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    expect(document.querySelector('[data-testid="preuve-doc-stage"]')?.innerHTML).not.toContain('emerald');

    const pickClauseFor = (affIdx: 0 | 1 | 2, forceWrong = false) => {
      const aff = pd.affirmations[affIdx];
      if (forceWrong) {
        if (aff.sourceAttendue === 'unproven') click('[data-testid="preuve-docA-clause-0"]');
        else click('[data-testid="preuve-unproven-btn"]');
        return;
      }
      if (aff.sourceAttendue === 'unproven') {
        click('[data-testid="preuve-unproven-btn"]');
        return;
      }
      const clauses = splitDocIntoClauses(aff.sourceAttendue === 'docA' ? pd.docA : pd.docB);
      const target = clauses.find((c) => aff.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
      click(`[data-testid="preuve-${aff.sourceAttendue}-clause-${target.index}"]`);
    };

    pickClauseFor(0);
    expect(document.querySelector('[data-testid="preuve-tab-0"]')?.getAttribute('aria-selected')).toBe('true');
    click('[data-testid="preuve-next-claim-btn"]');
    expect(document.querySelector('[data-testid="preuve-claim-counter"]')?.textContent).toContain('2 من 3');

    // Erreur volontaire sur ② pour vérifier : errorLog avec vrai unitId 'u1', navigation libre vers Step 2
    pickClauseFor(1, true);
    click('[data-testid="preuve-next-claim-btn"]');
    expect(document.querySelector('[data-testid="preuve-claim-counter"]')?.textContent).toContain('3 من 3');
    pickClauseFor(2);

    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="preuve-verdict"]')?.textContent).toContain('1.00 / 1.50');
    const rawLog = localStorage.getItem(CLE_ERROR_LOG) ?? '[]';
    expect(rawLog).toContain('"u1"');
    expect(rawLog).not.toContain('"u6"');

    // Bouton الخطوة التالية TOUJOURS libre (zéro otage !)
    click('[data-testid="stylo-next-copy-btn"]');
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 2 من 2');
    expect(document.querySelector('[data-testid="stylo-probleme"]')?.textContent).toContain(pd.probleme);
    // Dossier accessible avec le visuel et les réponses de l'étape 1
    click('[data-testid="stylo-step2-dossier-banner"]');
    expect(document.querySelector('[data-testid="dossier-exercice-drawer"]')).not.toBeNull();
    click('[data-testid="dossier-exercice-close"]');

    // M2 sur pd.enquete (même histoire !)
    const eq = buildEquationRaisonnement(pd.enquete);
    click(`[data-testid="stylo-choix-0-${eq.etapes[0].correctIndex}"]`);
    click(`[data-testid="stylo-choix-1-${eq.etapes[1].correctIndex}"]`);
    click(`[data-testid="stylo-choix-2-${eq.etapes[2].correctIndex}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeTruthy();

    // Fin directe après 2 étapes (zéro 3e étape forcée)
    click('[data-testid="stylo-next-copy-btn"]');
    expect(document.querySelector('[data-testid="module-stylo-rouge-done"]')).toBeTruthy();
    expect(onTerminer).toHaveBeenCalledTimes(1);
  });

  it('Step 2 en M3 ouvre الشكل (أ) و(ب) par défaut sur le MÊME probleme', () => {
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm3',
      }),
    );

    click('[data-testid="stylo-ecran-zero-start-btn"]');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    pd.affirmations.forEach((aff, i) => {
      if (aff.sourceAttendue === 'unproven') {
        click('[data-testid="preuve-unproven-btn"]');
      } else {
        const clauses = splitDocIntoClauses(aff.sourceAttendue === 'docA' ? pd.docA : pd.docB);
        const target = clauses.find((c) => aff.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
        click(`[data-testid="preuve-${aff.sourceAttendue}-clause-${target.index}"]`);
      }
      if (i < 2) click('[data-testid="preuve-next-claim-btn"]');
    });
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    expect(document.querySelector('[data-testid="correcteur-raisonnement-stage"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="stylo-corr-docs-toggle"]')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('[data-testid="correcteur-raisonnement-stage"]')?.textContent).toContain(pd.probleme);

    const cor = buildCorrecteurFromEnquete(pd.enquete);
    cor.segments.forEach((s, i) => {
      if (s.cout > 0) click(`[data-testid="stylo-corr-seg-${i}"]`);
    });
    click(`[data-testid="stylo-corr-note-${String(cor.noteReelle).replace('.', '_')}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="stylo-corr-bareme"]')?.textContent).toContain('2.00 / 2.00');
  });

  it('mode banque (1 défi) ouvre directement M2 sans intro', () => {
    const defi = ENQUETE_DEFIS[0];
    monter(createElement(ModuleStyloRouge, { onQuitter: () => {}, customDefis: [defi] }));

    expect(document.querySelector('[data-testid="stylo-ecran-zero"]')).toBeNull();
    expect(document.querySelector('[data-testid="equation-raisonnement-stage"]')).toBeTruthy();
  });

  it('retry M1 et M2 : zéro deadlock M2 (تحقّق réapparaît) et score final <= 3.50', () => {
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm2',
      }),
    );

    click('[data-testid="stylo-ecran-zero-start-btn"]');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;

    // M1 : erreur volontaire puis retry puis réussite
    pd.affirmations.forEach((aff, i) => {
      if (i === 0) {
        if (aff.sourceAttendue === 'unproven') click('[data-testid="preuve-docA-clause-0"]');
        else click('[data-testid="preuve-unproven-btn"]');
      } else if (aff.sourceAttendue === 'unproven') {
        click('[data-testid="preuve-unproven-btn"]');
      } else {
        const clauses = splitDocIntoClauses(aff.sourceAttendue === 'docA' ? pd.docA : pd.docB);
        const target = clauses.find((c) => aff.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
        click(`[data-testid="preuve-${aff.sourceAttendue}-clause-${target.index}"]`);
      }
      if (i < 2) click('[data-testid="preuve-next-claim-btn"]');
    });
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="stylo-optional-retry-btn"]')).toBeTruthy();
    click('[data-testid="stylo-optional-retry-btn"]');
    // Corriger l'affirmation 0
    click('[data-testid="preuve-tab-0"]');
    const aff0 = pd.affirmations[0];
    if (aff0.sourceAttendue === 'unproven') {
      click('[data-testid="preuve-unproven-btn"]');
    } else {
      const clauses = splitDocIntoClauses(aff0.sourceAttendue === 'docA' ? pd.docA : pd.docB);
      const target = clauses.find((c) => aff0.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
      click(`[data-testid="preuve-${aff0.sourceAttendue}-clause-${target.index}"]`);
    }
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    // M2 : erreur volontaire puis clic sur une autre option -> تحقّق réapparaît immédiatement
    const eq = buildEquationRaisonnement(pd.enquete);
    const wrongIdx0 = (eq.etapes[0].correctIndex + 1) % 3;
    click(`[data-testid="stylo-choix-0-${wrongIdx0}"]`);
    click(`[data-testid="stylo-choix-1-${eq.etapes[1].correctIndex}"]`);
    click(`[data-testid="stylo-choix-2-${eq.etapes[2].correctIndex}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="stylo-next-copy-btn"]')).toBeTruthy();

    // Modifier choix 0 sans cliquer retry : ouvrir [تعديل] puis changer → تحقّق doit réapparaître (zéro deadlock)
    const editBtn0 = document.querySelector('[data-testid="stylo-etape1-resume"] button') as HTMLButtonElement | null;
    expect(editBtn0).not.toBeNull();
    act(() => { editBtn0!.click(); });
    click(`[data-testid="stylo-choix-0-${eq.etapes[0].correctIndex}"]`);
    const recheckBtn = document.querySelector('[data-testid="stylo-validate-fix-btn"]') as HTMLButtonElement | null;
    expect(recheckBtn).not.toBeNull();
    expect(recheckBtn?.textContent).toContain('تحقّق');
    expect(recheckBtn?.disabled).toBe(false);
    click('[data-testid="stylo-validate-fix-btn"]');

    // Fin : score strictement <= 3.50
    click('[data-testid="stylo-next-copy-btn"]');
    const doneText = document.querySelector('[data-testid="module-stylo-rouge-done"]')?.textContent ?? '';
    const match = doneText.match(/(\d+\.\d{2})\s*\/\s*3\.50/);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeLessThanOrEqual(3.5);
  });

  it('M3 : choisir une note < 2 après avoir coché سليمة تمامًا (2/2) décoche m3Parfaite', () => {
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm3',
      }),
    );

    click('[data-testid="stylo-ecran-zero-start-btn"]');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    pd.affirmations.forEach((aff, i) => {
      if (aff.sourceAttendue === 'unproven') {
        click('[data-testid="preuve-unproven-btn"]');
      } else {
        const clauses = splitDocIntoClauses(aff.sourceAttendue === 'docA' ? pd.docA : pd.docB);
        const target = clauses.find((c) => aff.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
        click(`[data-testid="preuve-${aff.sourceAttendue}-clause-${target.index}"]`);
      }
      if (i < 2) click('[data-testid="preuve-next-claim-btn"]');
    });
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    // Cocher سليمة تمامًا (2/2)
    click('[data-testid="stylo-corr-perfect-btn"]');
    expect(document.querySelector('[data-testid="stylo-corr-perfect-btn"]')?.getAttribute('aria-pressed')).toBe('true');

    // Choisir 1.50 / 2 -> doit décocher m3Parfaite
    const note150 = document.querySelector('[data-testid="stylo-corr-note-1_5"]') as HTMLButtonElement | null;
    const anyLowerNote = note150 ?? (document.querySelector('[data-testid^="stylo-corr-note-"]:not([data-testid="stylo-corr-note-2"])') as HTMLButtonElement);
    expect(anyLowerNote).not.toBeNull();
    act(() => { anyLowerNote.click(); });
    expect(document.querySelector('[data-testid="stylo-corr-perfect-btn"]')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('B1 : désélection 1-tap (× إلغاء) et déblocage تحقّق dès 1 info liée (vide = ما ذكرتهاش الوثيقتين)', () => {
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm2',
      }),
    );

    click('[data-testid="stylo-ecran-zero-start-btn"]');
    const pd = DEFIS_PREUVE_DOC.find((d) => d.unitId === 'u1')!;
    const unprovenIdx = pd.affirmations.findIndex((a) => a.sourceAttendue === 'unproven');
    const provenIdx = pd.affirmations.findIndex((a) => a.sourceAttendue !== 'unproven');
    expect(provenIdx).toBeGreaterThanOrEqual(0);

    // Au départ : 0 liée -> تحقّق désactivé
    const getValidateBtn = () => document.querySelector('[data-testid="stylo-validate-fix-btn"]') as HTMLButtonElement;
    expect(getValidateBtn().disabled).toBe(true);
    expect(document.querySelector('[data-testid="preuve-clear-claim-btn"]')).toBeNull();

    // Lier une info puis la désélectionner avec × إلغاء
    click(`[data-testid="preuve-tab-${provenIdx}"]`);
    const affP = pd.affirmations[provenIdx];
    const clausesP = splitDocIntoClauses(affP.sourceAttendue === 'docA' ? pd.docA : pd.docB);
    const targetP = clausesP.find((c) => affP.acceptedWordIndexes!.some((wi) => wi >= c.start && wi <= c.end))!;
    click(`[data-testid="preuve-${affP.sourceAttendue}-clause-${targetP.index}"]`);
    expect(getValidateBtn().disabled).toBe(false);
    expect(document.querySelector('[data-testid="preuve-partial-reminder"]')?.textContent).toContain('ربطتَ 1 من 3');
    expect(document.querySelector('[data-testid="preuve-clear-claim-btn"]')?.textContent).toContain('× إلغاء');

    click('[data-testid="preuve-clear-claim-btn"]');
    expect(document.querySelector('[data-testid="preuve-clear-claim-btn"]')).toBeNull();
    expect(getValidateBtn().disabled).toBe(true);

    // Re-lier uniquement cette info prouvée et laisser les 2 autres vides -> valider directement
    click(`[data-testid="preuve-${affP.sourceAttendue}-clause-${targetP.index}"]`);
    click('[data-testid="stylo-validate-fix-btn"]');

    const verdict = document.querySelector('[data-testid="preuve-verdict"]')?.textContent ?? '';
    const expectedScore = pd.affirmations.reduce((sum, aff, idx) => {
      if (idx === provenIdx) return sum + 0.5;
      return aff.sourceAttendue === 'unproven' ? sum + 0.5 : sum;
    }, 0);
    expect(verdict).toContain(`${expectedScore.toFixed(2)} / 1.50`);
    if (unprovenIdx >= 0) {
      expect(verdict).toContain('+0.50');
    }
    expect(verdict).toContain('0.00');
  });

  it('Lot C : Step 2 M2 affiche visuelA dans ① et visuelB dans ② (et M3 affiche 2 visuels quand docsOuverts)', () => {
    // M2
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm2',
        skipIntro: true,
      }),
    );
    // Passer Step 1 -> Step 2 (M2)
    click('[data-testid="preuve-unproven-btn"]');
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    expect(document.querySelector('[data-testid="stylo-etape1"]')).toBeTruthy();
    expect(document.querySelectorAll('[data-testid="stylo-etape1"] [data-testid="document-svt-visuel"]').length).toBeGreaterThanOrEqual(1);

    // Choisir étape 1 -> ouvre étape 2 avec visuelB
    click('[data-testid="stylo-choix-0-0"]');
    expect(document.querySelector('[data-testid="stylo-etape2"]')).toBeTruthy();
    expect(document.querySelectorAll('[data-testid="stylo-etape2"] [data-testid="document-svt-visuel"]').length).toBeGreaterThanOrEqual(1);

    act(() => {
      root!.unmount();
    });
    zone?.remove();
    localStorage.clear();

    // M3
    monter(
      createElement(ModuleStyloRouge, {
        onQuitter: () => {},
        learnedUnitIds: ['u1'],
        step2ModeOverride: 'm3',
        skipIntro: true,
      }),
    );
    click('[data-testid="preuve-unproven-btn"]');
    click('[data-testid="stylo-validate-fix-btn"]');
    click('[data-testid="stylo-next-copy-btn"]');

    expect(document.querySelector('[data-testid="correcteur-raisonnement-stage"]')).toBeTruthy();
    expect(document.querySelectorAll('[data-testid="correcteur-raisonnement-stage"] [data-testid="document-svt-visuel"]').length).toBe(2);
  });
});
