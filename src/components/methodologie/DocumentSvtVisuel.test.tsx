// @vitest-environment jsdom
// Tests unitaires anti-fake, anti-spoil & BiDi pour DocumentSvtVisuel (49 documents — 100%) :
//   - 11 VISUELS_PREUVE_DOC (u1..u11)
//   - 3 ENQUETE_DEFIS (enquete-tetracycline, enquete-ache, enquete-atv)
//   - 5 ENQUETES_BAC (u1, u3, u4, u5, u6)
//   - 30 BANQUE_UNITES stylo (u1..u11) — zéro stylo sans visuel

import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  DEFIS_PREUVE_DOC,
  VISUELS_PREUVE_DOC,
  VISUELS_PREUVE_DOC_B,
  getVisuelPreuveDocB,
} from '../../data/methodologie/preuveDocDefis';
import { ENQUETE_DEFIS } from '../../data/methodologie/academie8Min';
import { ENQUETES_BAC } from '../../data/enquetesBac';
import { BANQUE_UNITES } from '../../data/methodologie/banqueUnitesMethodo';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import DocumentSvtVisuel, { renderTextWithLtrTokens } from './DocumentSvtVisuel';

const FORBIDDEN_SPOILERS: readonly string[] = [
  'تثبيط تنافسي',
  'تثبيط غير تنافسي',
  'غير تنافسي',
  'تنافسي',
  'قاع محيط قديم',
  'تعبر الصلب والسائل',
  'دخول Cl⁻',
  'هدم كلّي',
  'هدم جزئي',
  'تثبيط الاستنساخ',
  'طفرة غير معبّرة',
  'فكّ الاقتران',
  'إعادة الامتصاص',
  'تثبيط المعقّد IV',
  'الاختزال',
  'مختزل',
  'السيالة العصبية',
  'حشوة الميتوكوندري',
  'حمض اللاكتيك',
];

const BANQUE_STYLO_U1_U11_IDS = [
  'u1-stop-mutation',
  'u1-rifampicine-transcription',
  'u2-hbs-drepanocytose',
  'u2-cysteine-serine-pont',
  'u2-ph-liaisons-ioniques',
  'u3-inhibiteur-competitif',
  'u3-inhibiteur-noncompetitif',
  'u3-mutation-site-catalytique',
  'u4-marbrook-cooperation',
  'u4-anti-pd1-cancer',
  'u5-integration-gaba',
  'u5-cocaine-dopamine',
  'u6-couplage-nadp',
  'u6-dcmu-psii-bloque',
  'u6-jagendorf-atp-obscurite',
  'u7-cyanure-mitochondrie',
  'u7-dnp-decouplant',
  'u7-oligomycine-atp-synthase',
  'u8-atp-intermediaire',
  'u8-atp-hydrolyse-biosynthese',
  'u8-atp-synthase-commune',
  'u9-dorsale-magnetisme',
  'u9-lvz-lithosphere',
  'u9-paleomag-apparent-pole',
  'u10-magmatisme-subduction',
  'u10-tectonic-balance-size',
  'u10-eclogite-slab-pull',
  'u11-convection-plaques',
  'u11-tomographie-convection',
  'u11-conduction-convection',
] as const;

const GEO_SPOILERS_BY_ID: Record<string, readonly string[]> = {
  'u9-dorsale-magnetisme': ['تباعد القارات', 'المغنيتيت', 'كوري', 'انقلاب'],
  'u9-lvz-lithosphere': ['أستينوسفير', 'لدنة', 'مرنة', 'منصهرة', 'ليتوسفير', 'قاعدة الليتوسفير'],
  'u9-paleomag-apparent-pole': ['تقريب القارتين', 'يتطابق المساران', 'موقع وحيد', 'حركة القارات'],
  'u10-magmatisme-subduction': ['H₂O', 'الماء', 'انصهار جزئي', 'إماهة', 'المميه'],
  'u10-tectonic-balance-size': ['غوص', 'خنادق', 'تختفي'],
  'u10-eclogite-slab-pull': ['إكلوجيت', 'H₂O', 'تبريد', 'ضغط'],
  'u11-convection-plaques': ['تيارات الحمل', 'التصوير المقطعي', 'أقلّ كثافة', 'أكثر كثافة', 'الظهرات', 'الغوص'],
  'u11-tomographie-convection': ['تيارات الحمل', 'حمل حراري', 'ساخنة', 'باردة'],
  'u11-conduction-convection': ['تيارات الحمل', 'حمل حراري', 'كثافة', 'تصعد', 'تهبط'],
};

function getBanqueStyloSpecs(): Array<{ id: string; spec: DocumentSvtSpec }> {
  const out: Array<{ id: string; spec: DocumentSvtSpec }> = [];
  for (const u of BANQUE_UNITES) {
    for (const d of u.defis) {
      if (d.engine === 'stylo') {
        const spec = (d.defi as unknown as { visuel?: DocumentSvtSpec }).visuel;
        out.push({ id: d.id, spec: spec! });
      }
    }
  }
  return out;
}

let root: Root | undefined;
let host: HTMLDivElement | undefined;

afterEach(async () => {
  if (root) {
    await act(async () => {
      root!.unmount();
    });
  }
  root = undefined;
  host?.remove();
  host = undefined;
});

function renderNode(node: React.ReactNode) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => {
    root!.render(node);
  });
  return host;
}

function assertValidSpec(id: string, v: DocumentSvtSpec | undefined): asserts v is DocumentSvtSpec {
  expect(v, `${id} visuel manquant`).toBeDefined();
  expect(v!.titreAr.trim().length, `${id} titreAr`).toBeGreaterThan(5);

  if (v!.kind === 'courbe') {
    expect(v!.series.length).toBeGreaterThanOrEqual(1);
    for (const s of v!.series) {
      expect(s.points.length, `${id}:${s.id} points`).toBeGreaterThanOrEqual(4);
      for (const [x, y] of s.points) {
        expect(x, `${id}:${s.id} x`).toBeGreaterThanOrEqual(v!.axeX.min);
        expect(x, `${id}:${s.id} x`).toBeLessThanOrEqual(v!.axeX.max);
        expect(y, `${id}:${s.id} y`).toBeGreaterThanOrEqual(v!.axeY.min);
        expect(y, `${id}:${s.id} y`).toBeLessThanOrEqual(v!.axeY.max);
      }
    }
    for (let i = 1; i < v!.axeX.ticks.length; i += 1) {
      expect(v!.axeX.ticks[i]).toBeGreaterThan(v!.axeX.ticks[i - 1]);
    }
    for (let i = 1; i < v!.axeY.ticks.length; i += 1) {
      expect(v!.axeY.ticks[i]).toBeGreaterThan(v!.axeY.ticks[i - 1]);
    }
  } else if (v!.kind === 'barres') {
    expect(v!.groupes.length).toBeGreaterThanOrEqual(2);
    for (const g of v!.groupes) {
      for (const b of g.barres) {
        expect(b.valeur).toBeGreaterThanOrEqual(0);
        expect(b.valeur).toBeLessThanOrEqual(v!.maxY);
      }
    }
  } else if (v!.kind === 'tableau') {
    expect(v!.colonnes.length).toBeGreaterThanOrEqual(2);
    expect(v!.lignes.length).toBeGreaterThanOrEqual(2);
    for (const row of v!.lignes) {
      expect(row.cellules.length).toBe(v!.colonnes.length);
      for (const cell of row.cellules) {
        expect(cell.trim().length).toBeGreaterThan(0);
      }
    }
  } else if (v!.orientation === 'vertical') {
    expect(v!.couches.length).toBeGreaterThanOrEqual(4);
  } else {
    expect(v!.bandes.length).toBeGreaterThanOrEqual(4);
  }
}

describe('VISUELS SVT (Vagues 1 + 2 + 3 + 4 + 5 = 49 documents) — BiDi, anti-fake & anti-spoil', () => {
  it('isole C¹⁸O₂, H₂¹⁸O, Anti-Aβ, ATV-Aβ, NADPH,H⁺, CN⁻, −70 mV, pH = 4, pH = 8 et N1 + N2 dans un <bdi dir="ltr">', () => {
    const container = renderNode(
      createElement(
        'div',
        null,
        renderTextWithLtrTokens(
          'تجربة H₂¹⁸O و C¹⁸O₂ مع Anti-Aβ و ATV-Aβ ثمّ NADPH,H⁺ و CN⁻ و −70 mV من pH = 4 إلى pH = 8 وتنبيه N1 + N2',
        ),
      ),
    );
    const bdis = [...container.querySelectorAll('bdi')];
    const texts = bdis.map((el) => el.textContent);
    for (const token of ['H₂¹⁸O', 'C¹⁸O₂', 'Anti-Aβ', 'ATV-Aβ', 'NADPH,H⁺', 'CN⁻', '−70 mV', 'pH = 4', 'pH = 8', 'N1 + N2']) {
      expect(texts, token).toContain(token);
    }
    for (const el of bdis) {
      expect(el.getAttribute('dir')).toBe('ltr');
      expect(el.className).toContain('whitespace-nowrap');
    }
  });

  it('isole les symboles et unités géologiques P, S, LVZ, Moho, HP-BT, km, km/s, °C, Ma, g/cm³, mW/m², cm/an, H₂O', () => {
    const container = renderNode(
      createElement(
        'div',
        null,
        renderTextWithLtrTokens(
          'الموجات P و S عند LVZ و Moho وتحوّل HP-BT مع 100–250 km و 7.8 km/s و 1200 °C و 500 Ma و 3.3 g/cm³ و 240 mW/m² و 2 cm/an و H₂O',
        ),
      ),
    );
    const bdis = [...container.querySelectorAll('bdi')];
    const texts = bdis.map((el) => el.textContent);
    for (const token of [
      'P',
      'S',
      'LVZ',
      'Moho',
      'HP-BT',
      '100–250 km',
      '7.8 km/s',
      '1200 °C',
      '500 Ma',
      '3.3 g/cm³',
      '240 mW/m²',
      '2 cm/an',
      'H₂O',
    ]) {
      expect(texts, token).toContain(token);
    }
    for (const el of bdis) {
      expect(el.getAttribute('dir')).toBe('ltr');
      expect(el.className).toContain('whitespace-nowrap');
    }
  });

  it('isole NADH,H⁺, µmol·L⁻¹, N1 + N2, pH = 4, pH = 8 et (U, Th, K) chacun dans un seul <bdi dir="ltr"> avec style isolate explicite', () => {
    for (const [sample, expected] of [
      ['تنبيه N1 + N2 معًا', 'N1 + N2'],
      ['pH = 4 (في الظلام)', 'pH = 4'],
      ['pH = 8 (في الظلام)', 'pH = 8'],
      ['اختبار NADH,H⁺ هنا', 'NADH,H⁺'],
      ['انطلاق 8 µmol·L⁻¹ هنا', '8 µmol·L⁻¹'],
      ['عناصر (U, Th, K) هنا', '(U, Th, K)'],
    ] as const) {
      const container = renderNode(createElement('div', null, renderTextWithLtrTokens(sample)));
      const bdis = [...container.querySelectorAll('bdi')];
      expect(bdis, `${expected} doit produire exactement 1 <bdi>`).toHaveLength(1);
      expect(bdis[0].textContent).toBe(expected);
      expect(bdis[0].getAttribute('dir')).toBe('ltr');
      expect(bdis[0].style.direction).toBe('ltr');
      expect(bdis[0].style.unicodeBidi).toBe('isolate');
      expect(bdis[0].className).toContain('whitespace-nowrap');
    }
  });

  it('garantit zéro note méta, zéro < ou > nu sur les 49 specs et zéro légende magnétique sur u9-dorsale-magnetisme', () => {
    const allSpecs: Array<{ id: string; spec: DocumentSvtSpec }> = [
      ...DEFIS_PREUVE_DOC.map((d) => ({ id: d.id, spec: VISUELS_PREUVE_DOC[d.id] })),
      ...ENQUETE_DEFIS.map((d) => ({ id: d.id, spec: d.visuel! })),
      ...ENQUETES_BAC.map((e) => ({ id: e.id, spec: e.visuel! })),
      ...getBanqueStyloSpecs(),
    ];
    expect(allSpecs).toHaveLength(49);
    for (const { id, spec } of allSpecs) {
      const serialized = JSON.stringify(spec);
      expect(serialized, `${id} contient < nu`).not.toContain('<');
      expect(serialized, `${id} contient > nu`).not.toContain('>');
      if (spec.noteBasAr) {
        expect(spec.noteBasAr, `${id} note méta "فقط دون تفسير"`).not.toContain('فقط دون تفسير');
        expect(spec.noteBasAr, `${id} note méta "الوثيقة (أ) فقط"`).not.toContain('الوثيقة (أ) فقط');
      }
    }

    const u9Dorsale = getBanqueStyloSpecs().find((x) => x.id === 'u9-dorsale-magnetisme')!.spec;
    const container = renderNode(createElement(DocumentSvtVisuel, { spec: u9Dorsale }));
    const text = container.textContent ?? '';
    expect(text).not.toContain('شذوذ موجب');
    expect(text).not.toContain('شذوذ سالب');
  });

  it('retire la fuite docB (Glu6 / Val6) du visuel de u2-hbs-drepanocytose', () => {
    const u2 = BANQUE_UNITES.find((x) => x.id === 'u2')!;
    const hbs = u2.defis.find((d) => d.id === 'u2-hbs-drepanocytose')!;
    const spec = (hbs.defi as unknown as { visuel?: DocumentSvtSpec }).visuel!;
    const serialized = JSON.stringify(spec);
    expect(serialized).not.toContain('Glu6');
    expect(serialized).not.toContain('Val6');
    expect(spec.titreAr).toContain('الوثيقة (أ)');
  });

  it('couvre les 11 preuveDoc + 3 ENQUETE_DEFIS + 5 ENQUETES_BAC + 30 banque stylo u1..u11 (= 49, zéro stylo sans visuel)', () => {
    expect(DEFIS_PREUVE_DOC).toHaveLength(11);
    for (const d of DEFIS_PREUVE_DOC) assertValidSpec(d.id, VISUELS_PREUVE_DOC[d.id]);

    expect(ENQUETE_DEFIS).toHaveLength(3);
    for (const d of ENQUETE_DEFIS) assertValidSpec(d.id, d.visuel);

    expect(ENQUETES_BAC).toHaveLength(5);
    for (const e of ENQUETES_BAC) assertValidSpec(e.id, e.visuel);

    // Zéro défi stylo sans visuel sur les 11 unités BANQUE_UNITES
    expect(BANQUE_UNITES).toHaveLength(11);
    const banqueSpecs = getBanqueStyloSpecs();
    expect(banqueSpecs).toHaveLength(30);
    expect(banqueSpecs.map((x) => x.id).sort()).toEqual([...BANQUE_STYLO_U1_U11_IDS].sort());
    for (const { id, spec } of banqueSpecs) assertValidSpec(id, spec);
  });

  it('respecte docA-only et zéro spoil sur les 9 visuels géologie (u9..u11)', () => {
    const banqueSpecs = getBanqueStyloSpecs();
    for (const [id, forbiddenList] of Object.entries(GEO_SPOILERS_BY_ID)) {
      const entry = banqueSpecs.find((x) => x.id === id);
      expect(entry, `${id} introuvable`).toBeDefined();
      const spec = entry!.spec;
      expect(spec.titreAr.startsWith('الوثيقة (أ):'), `${id} titreAr docA`).toBe(true);
      const serialized = JSON.stringify(spec);
      expect(serialized, `${id} contient < nu`).not.toContain('<');
      expect(serialized, `${id} contient > nu`).not.toContain('>');
      for (const word of forbiddenList) {
        expect(serialized, `${id} fuite/spoil "${word}"`).not.toContain(word);
      }
    }
  });

  it('couvre les 11 visuelB (الشكل ب) sans spoil, sans < / >, sans note méta et les rend tous (= 60/60 visuels)', () => {
    expect(DEFIS_PREUVE_DOC).toHaveLength(11);
    for (const d of DEFIS_PREUVE_DOC) {
      const vb = getVisuelPreuveDocB(d.id);
      assertValidSpec(`${d.id}:B`, vb);
      expect(VISUELS_PREUVE_DOC_B[d.id]).toBe(vb);
      expect(vb.titreAr.startsWith('الوثيقة (ب):'), `${d.id}:B titreAr`).toBe(true);
      const serialized = JSON.stringify(vb);
      expect(serialized, `${d.id}:B < nu`).not.toContain('<');
      expect(serialized, `${d.id}:B > nu`).not.toContain('>');
      if (vb.noteBasAr) {
        expect(vb.noteBasAr).not.toContain('فقط دون تفسير');
        expect(vb.noteBasAr).not.toContain('الوثيقة (ب) فقط');
      }
      for (const forbidden of FORBIDDEN_SPOILERS) {
        expect(serialized, `${d.id}:B spoiler/interdit: "${forbidden}"`).not.toContain(forbidden);
      }
      const container = renderNode(createElement(DocumentSvtVisuel, { spec: vb }));
      const fig = container.querySelector('[data-testid="document-svt-visuel"]');
      expect(fig, `${d.id}:B DOM`).toBeTruthy();
      expect(fig?.getAttribute('data-visuel-kind')).toBe(vb.kind);
    }

    const all60: Array<{ id: string; spec: DocumentSvtSpec }> = [
      ...DEFIS_PREUVE_DOC.map((d) => ({ id: d.id, spec: VISUELS_PREUVE_DOC[d.id] })),
      ...DEFIS_PREUVE_DOC.map((d) => ({ id: `${d.id}:B`, spec: VISUELS_PREUVE_DOC_B[d.id] })),
      ...ENQUETE_DEFIS.map((d) => ({ id: d.id, spec: d.visuel! })),
      ...ENQUETES_BAC.map((e) => ({ id: e.id, spec: e.visuel! })),
      ...getBanqueStyloSpecs(),
    ];
    expect(all60).toHaveLength(60);
  });

  it('ne contient aucune expression spoiler ni terme banni ONEC dans aucun des 49 visuels', () => {
    const allSpecs: Array<{ id: string; spec: DocumentSvtSpec }> = [
      ...DEFIS_PREUVE_DOC.map((d) => ({ id: d.id, spec: VISUELS_PREUVE_DOC[d.id] })),
      ...ENQUETE_DEFIS.map((d) => ({ id: d.id, spec: d.visuel! })),
      ...ENQUETES_BAC.map((e) => ({ id: e.id, spec: e.visuel! })),
      ...getBanqueStyloSpecs(),
    ];
    expect(allSpecs).toHaveLength(49);
    for (const { id, spec } of allSpecs) {
      const serialized = JSON.stringify(spec);
      for (const forbidden of FORBIDDEN_SPOILERS) {
        expect(serialized, `${id} contient un spoil/terme interdit: "${forbidden}"`).not.toContain(forbidden);
      }
    }
  });

  it('rend sans erreur chacun des 49 documents visuels avec data-testid="document-svt-visuel"', () => {
    const allSpecs: Array<{ id: string; spec: DocumentSvtSpec }> = [
      ...DEFIS_PREUVE_DOC.map((d) => ({ id: d.id, spec: VISUELS_PREUVE_DOC[d.id] })),
      ...ENQUETE_DEFIS.map((d) => ({ id: d.id, spec: d.visuel! })),
      ...ENQUETES_BAC.map((e) => ({ id: e.id, spec: e.visuel! })),
      ...getBanqueStyloSpecs(),
    ];
    for (const { id, spec } of allSpecs) {
      const container = renderNode(createElement(DocumentSvtVisuel, { spec }));
      const fig = container.querySelector('[data-testid="document-svt-visuel"]');
      expect(fig, id).toBeTruthy();
      expect(fig?.getAttribute('data-visuel-kind')).toBe(spec.kind);
    }
  });
});
