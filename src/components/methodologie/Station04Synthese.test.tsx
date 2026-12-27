// @vitest-environment jsdom
// Tests UI complets de la Station 04 refondue (Path B : المخطّط التحصيلي 2.00 ← النصّ العلمي 3.00 = 5.00 ن).

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ModuleTexteEtSchema from './ModuleTexteEtSchema';
import { DEFIS_SYNTHESE } from '../../data/methodologie/syntheseDefis';
import { DEFIS_TEXTE_SCHEMA_V2 } from '../../data/methodologie/academie8Min';
import {
  construireDefiTitreSchema,
  getShuffledProblemes,
  type SchemaSlotId,
} from './syntheseEngine';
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

describe('Station 04 — ModuleTexteEtSchema (Path B 5.00 / 5.00)', () => {
  it('parcourt Step 1 (شاهد المخطّط 2.50 مع بنّاء العنوان) → Step 2 (النصّ العلمي 2.50) sans vert avant verdict ni revanche forcée', () => {
    const onTerminer = vi.fn();
    monter(
      createElement(ModuleTexteEtSchema, {
        onQuitter: () => {},
        onTerminer,
        learnedUnitIds: ['u6'],
      }),
    );

    // Écran zéro
    expect(document.querySelector('[data-testid="synthese-ecran-zero"]')).toBeTruthy();
    click('[data-testid="synthese-ecran-zero-start-btn"]');

    // Step 1 : الخطوة 1 من 2 · المخطّط التحصيلي
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 1 من 2');
    const defi = DEFIS_SYNTHESE.find((d) => d.unitId === 'u6')!;

    // Zéro emerald avant تحقّق
    expect(document.querySelector('[data-testid="schema-bilan-stage"]')?.innerHTML).not.toContain('emerald');
    expect(document.querySelector('[data-testid="schema-title-reveal"]')).toBeNull();

    // Remplir les 4 slots dans l'ordre exact (s1..s4) : 1 piège volontaire sur s1
    const exact = {} as Record<SchemaSlotId, string>;
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') exact[n.slotId] = n.expectedChipId;
      }
    }
    const trap = defi.schema.banqueEtiquettes.find((e) => e.estPiege)!;
    click(`[data-testid="schema-chip-${trap.id}"]`); // s1 faux
    click(`[data-testid="schema-chip-${exact.s2}"]`);
    click(`[data-testid="schema-chip-${exact.s3}"]`);
    click(`[data-testid="schema-chip-${exact.s4}"]`);

    // Remplir les 3 blocs du titre (avec 1 piège volontaire sur t1)
    const td = construireDefiTitreSchema(defi);
    const titleTrap = td.banqueChips.find((c) => c.estPiege)!;
    click(`[data-testid="titre-chip-${titleTrap.id}"]`);
    click(`[data-testid="titre-chip-${td.expectedChipIds.t2}"]`);
    click(`[data-testid="titre-chip-${td.expectedChipIds.t3}"]`);

    // Toujours zéro emerald avant تحقّق
    expect(document.querySelector('[data-testid="schema-bilan-stage"]')?.innerHTML).not.toContain('emerald');

    click('[data-testid="synthese-validate-btn"]');
    expect(document.querySelector('[data-testid="schema-title-reveal"]')?.textContent).toContain(
      defi.schema.titreScientifique,
    );
    expect(document.querySelector('[data-testid="schema-verdict"]')?.textContent).toContain('1.50 / 2.50');
    const titreRow = document.querySelector('[data-testid="schema-verdict-titre-row"]');
    expect(titreRow?.textContent).toContain('عنوان المخطّط');
    expect(titreRow?.textContent).toContain('0.00');
    expect(titreRow?.textContent).toContain(titleTrap.feedbackPiegeAr ?? '');

    // Erreur enregistrée avec le VRAI unitId ('u6')
    const rawLog = localStorage.getItem(CLE_ERROR_LOG) ?? '[]';
    expect(rawLog).toContain('"u6"');

    // Navigation libre vers Step 2 (zéro revanche forcée !)
    click('[data-testid="synthese-next-btn"]');
    expect(document.querySelector('[data-testid="methodo-station-header"]')?.textContent).toContain('الخطوة 2 من 2');
    expect(document.querySelector('[data-testid="texte-scientifique-stage"]')?.innerHTML).not.toContain('emerald');

    // Rappel repliable 👁️ راجع المخطّط الصحيح (affiche toujours les bonnes réponses officielles, jamais le piège de Step 1)
    expect(document.querySelector('[data-testid="texte-schema-recall"]')).toBeNull();
    expect(document.querySelector('[data-testid="texte-toggle-schema-btn"]')?.textContent).toContain('راجع المخطّط الصحيح');
    click('[data-testid="texte-toggle-schema-btn"]');
    const recallText = document.querySelector('[data-testid="texte-schema-recall"]')?.textContent ?? '';
    const expectedS1Text = defi.schema.banqueEtiquettes.find((e) => e.id === exact.s1)?.texteAr ?? '';
    expect(recallText).toContain(expectedS1Text);
    expect(recallText).not.toContain(trap.texteAr);
    expect(recallText).toContain(defi.schema.titreScientifique);

    // Choisir le bon problème et les 4 mots-clés
    const sp = getShuffledProblemes(defi);
    click(`[data-testid="texte-probleme-${sp.correctIndex}"]`);
    click(`[data-testid="texte-chip-${defi.texte.expectedBlanks.t1}"]`);
    click(`[data-testid="texte-chip-${defi.texte.expectedBlanks.t2}"]`);
    click(`[data-testid="texte-chip-${defi.texte.expectedBlanks.t3}"]`);
    click(`[data-testid="texte-chip-${defi.texte.expectedBlanks.t4}"]`);

    // Toujours zéro emerald avant تحقّق
    expect(document.querySelector('[data-testid="texte-scientifique-stage"]')?.innerHTML).not.toContain('emerald');

    click('[data-testid="synthese-validate-btn"]');
    const verdictXray = document.querySelector('[data-testid="texte-verdict-xray"]');
    expect(verdictXray?.textContent).toContain('2.50 / 2.50');
    const probRow = document.querySelector('[data-testid="texte-verdict-probleme-row"]');
    expect(probRow?.textContent).toContain('المشكل العلمي الدقيق');
    expect(probRow?.textContent).toContain('+0.50');
    expect(document.querySelector('[data-testid="texte-modele-5sur5"]')).toBeTruthy();

    // Fin directe avec total exact 4.00 / 5.00
    click('[data-testid="synthese-next-btn"]');
    expect(document.querySelector('[data-testid="module-texte-schema-done"]')?.textContent).toContain('4.00 / 5.00');
    expect(onTerminer).toHaveBeenCalledTimes(1);
  });

  it('préserve le mode banque existant (customDefis)', () => {
    monter(
      createElement(ModuleTexteEtSchema, {
        onQuitter: () => {},
        customDefis: [DEFIS_TEXTE_SCHEMA_V2[0]],
      }),
    );
    expect(document.querySelector('[data-testid="synthese-ecran-zero"]')).toBeNull();
    expect(document.querySelector('[data-testid="ts-requis"]')).toBeTruthy();
  });

  it('mode banque (1 défi non-Atrazine) n’affiche NI SchemaApercu Atrazine NI جولة الثأر NI ts-bonus-card', () => {
    const nonAtrazineDefi = {
      ...DEFIS_TEXTE_SCHEMA_V2[0],
      id: 'banque-u10-geologie-schema',
      unitId: 'u10',
      uniteLabel: 'بنية الكرة الأرضية',
      type: 'schema' as const,
      requis: 'أكمل مخطّط انتشار الموجات الزلزالية في الأعماق.',
    };
    monter(
      createElement(ModuleTexteEtSchema, {
        onQuitter: () => {},
        customDefis: [nonAtrazineDefi],
      }),
    );

    expect(document.querySelector('[data-testid="ts-schema-apercu"]')).toBeNull();
    expect(document.body.textContent).not.toContain('جولة الثأر');

    click('[data-testid="ts-choix-0-0"]');
    click('[data-testid="ts-choix-1-0"]');
    click('[data-testid="ts-choix-2-0"]');
    click('[data-testid="ts-compare-btn"]');
    click('[data-testid="ts-next-btn"]');
    expect(document.querySelector('[data-testid="ts-bonus-card"]')).toBeNull();
    expect(document.querySelector('[data-testid="module-texte-schema-done"]')).not.toBeNull();
  });

  it('Lot C : Step 1 affiche السند والتعليمة au-dessus du schéma, Step 2 remplit إجاباتي avec titre + 4 notions, Banque affiche dossier-exercice-btn', () => {
    monter(
      createElement(ModuleTexteEtSchema, {
        onQuitter: () => {},
        learnedUnitIds: ['u6'],
        skipIntro: true,
      }),
    );

    const sanadCard = document.querySelector('[data-testid="station-sanad-card"]');
    const schemaStage = document.querySelector('[data-testid="schema-bilan-stage"]');
    expect(sanadCard).toBeTruthy();
    expect(schemaStage).toBeTruthy();
    expect(Boolean(sanadCard!.compareDocumentPosition(schemaStage!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);

    // Remplir Step 1 et passer à Step 2
    const defi = DEFIS_SYNTHESE.find((d) => d.unitId === 'u6')!;
    const exact = {} as Record<SchemaSlotId, string>;
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') exact[n.slotId] = n.expectedChipId;
      }
    }
    click(`[data-testid="schema-chip-${exact.s1}"]`);
    click(`[data-testid="schema-chip-${exact.s2}"]`);
    click(`[data-testid="schema-chip-${exact.s3}"]`);
    click(`[data-testid="schema-chip-${exact.s4}"]`);
    const td = construireDefiTitreSchema(defi);
    click(`[data-testid="titre-chip-${td.expectedChipIds.t1}"]`);
    click(`[data-testid="titre-chip-${td.expectedChipIds.t2}"]`);
    click(`[data-testid="titre-chip-${td.expectedChipIds.t3}"]`);
    click('[data-testid="synthese-validate-btn"]');
    click('[data-testid="synthese-next-btn"]');

    // Ouvrir le tiroir et aller sur إجاباتي
    click('[data-testid="dossier-exercice-btn"]');
    click('[data-testid="dossier-tab-answers"]');
    const answersText = document.querySelector('[data-testid="dossier-panel-answers"]')?.textContent ?? '';
    expect(answersText).toContain(defi.schema.titreScientifique);
    for (const sid of ['s1', 's2', 's3', 's4'] as SchemaSlotId[]) {
      const expectedLabel = defi.schema.banqueEtiquettes.find((c) => c.id === exact[sid])?.texteAr ?? '';
      expect(answersText).toContain(expectedLabel);
    }

    act(() => {
      root!.unmount();
    });
    zone?.remove();

    // Banque : dossier-exercice-btn présent
    monter(
      createElement(ModuleTexteEtSchema, {
        onQuitter: () => {},
        customDefis: [DEFIS_TEXTE_SCHEMA_V2[0]],
      }),
    );
    expect(document.querySelector('[data-testid="dossier-exercice-btn"]')).toBeTruthy();
  });
});
