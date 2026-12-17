// @vitest-environment jsdom
// اختبارات الخريطة الذهنية وبطاقات الإنفوغرافيك المضغوطة (WebP):
// - التأكد من وجود الصور الثلاث المضغوطة بحجم ≤ 150 Ko وصيغة WebP فقط
// - منع توسّع أيقونات SVG غير المقيدة بالأبعاد
// - عمل نافذة التكبير (Lightbox) مع الإغلاق بمفتاح Escape وإمكانية الوصول (axe-core)

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import Mindmap from '../Mindmap';
import { MINDMAP_INFOGRAPHIES } from '../../data/mindmapInfographies';
import { TOUTES_LECONS } from '../../data/programme';
import { etatVierge } from '../../types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let racine: Root | null = null;
let hote: HTMLDivElement | null = null;

afterEach(() => {
  act(() => racine?.unmount());
  hote?.remove();
  racine = null;
  hote = null;
});

async function rendre(noeud: React.ReactElement): Promise<HTMLDivElement> {
  hote = document.createElement('div');
  document.body.appendChild(hote);
  racine = createRoot(hote);
  await act(async () => racine!.render(noeud));
  return hote;
}

describe('Mindmap — بطاقات الإنفوغرافيك البصرية', () => {
  it('توفّر الصور الـ 58 كاملةً (100% من المنهاج) بصيغة WebP مضغوطة (≤ 150 Ko)', () => {
    expect(MINDMAP_INFOGRAPHIES).toHaveLength(58);
    expect(new Set(MINDMAP_INFOGRAPHIES.map((i) => i.lessonId))).toEqual(new Set(TOUTES_LECONS));
    expect(MINDMAP_INFOGRAPHIES.map((i) => i.lessonId)).toEqual([
      'd1-u1-l1-expression-genique',
      'phase1_chapitres_1_2',
      'lecon_transcription',
      'phase1_chapitres_1_2_2',
      'phase2_chapitres_3_4',
      'lecon_representation',
      'phase2_chapitres_3_4_2',
      'amino_acid_behavior',
      'phase3_chapitres_5_6',
      'phase3_chapitres_5_6_2',
      'lecon_activite_structure',
      'phase4_chapitres_7_8',
      'phase4_chapitres_7_8_2',
      'd1-u3-l1-enzyme',
      'enzyme_inhibitors',
      'prerequis2AS_genetique',
      'phase5_chapitres_9_10',
      'phase5_chapitres_9_10_2',
      'phase6_chapitres_11_12',
      'phase6_chapitres_11_12_2',
      'phase7_chapitres_13_14',
      'phase7_chapitres_13_14_2',
      'immunity_memory_response',
      'immunity_hiv_aids',
      'phase8_chapitres_15_16',
      'phase8_chapitres_15_16_2',
      'phase9_chapitres_17_18',
      'phase9_chapitres_17_18_2',
      'phase10_chapitres_19_20',
      'phase10_chapitres_19_20_2',
      'phase11_chapitres_21_22_2',
      'd2-u6-l1-hill-ruben',
      'd2-u6-l2-jagendorf',
      'phase12_chapitres_23_24',
      'd2-u6-l3-calvin',
      'phase12_chapitres_23_24_2',
      'phase13_chapitres_25_26',
      'phase13_chapitres_25_26_2',
      'phase14_chapitres_27_28',
      'd2-u7-l1-mitchell-racker',
      'phase14_chapitres_27_28_2',
      'phase15_chapitres_29_30',
      'phase15_chapitres_29_30_2',
      'phase16_chapitres_31_32',
      'phase16_chapitres_31_32_2',
      'phase17_chapitres_33_34',
      'phase18_chapitres_35_36',
      'phase18_chapitres_35_36_2',
      'phase19_chapitres_37_38',
      'phase19_chapitres_37_38_2',
      'phase20_chapitres_39_40',
      'phase17_chapitres_33_34_2',
      'phase20_chapitres_39_40_2',
      'phase21_chapitres_41_42',
      'phase21_chapitres_41_42_2',
      'd3-u11-l1-migmatite',
      'phase22_chapitres_43_44',
      'phase22_chapitres_43_44_2',
    ]);
    for (const info of MINDMAP_INFOGRAPHIES) {
      expect(info.fichier).toMatch(/\.webp$/);
      expect(info.reviewed).toBe(false);
      expect(info.pointsClesAr).toHaveLength(3);
      const chemin = join(process.cwd(), 'public/mindmap/img', info.fichier);
      const taille = statSync(chemin).size;
      expect(taille).toBeGreaterThan(1000);
      expect(taille).toBeLessThanOrEqual(150 * 1024);
    }
  });

  it('تعرض بطاقات الوحدة 1 الخمس كاملة مع صور WebP وقسم مقارنة وتقيّد أبعاد أيقونات SVG', async () => {
    const etat = etatVierge();
    const zone = await rendre(
      <Mindmap etat={etat} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;

    const imgs = [...root.querySelectorAll('img[src*="/mindmap/img/"]')];
    expect(imgs).toHaveLength(5);
    expect(imgs[0].getAttribute('src')).toContain('/mindmap/img/u1-expression-genique.webp');
    expect(imgs[1].getAttribute('src')).toContain('/mindmap/img/u1-siege-synthese-rer-golgi.webp');
    expect(imgs[2].getAttribute('src')).toContain('/mindmap/img/u1-transcription-adn-arnm.webp');
    expect(imgs[2].getAttribute('loading')).toBe('lazy');
    expect(imgs[3].getAttribute('src')).toContain('/mindmap/img/u1-code-genetique-activation.webp');
    expect(imgs[4].getAttribute('src')).toContain('/mindmap/img/u1-traduction-ribosome.webp');

    // ضمان عدم عودة مشكلة SVG العملاقة: كل svg إمّا له أبعاد صريحة أو داخل حاوية بأبعاد صريحة h-* w-*
    for (const svg of root.querySelectorAll('svg')) {
      const svgCls = svg.getAttribute('class') ?? '';
      const parentCls = svg.parentElement?.getAttribute('class') ?? '';
      const combined = `${svgCls} ${parentCls}`;
      expect(combined).toMatch(/\bw-/);
      expect(combined).toMatch(/\bh-/);
    }

    // حتى لو كان الدرس مقفلًا، المعاينة البصرية متاحة والتكبير يعمل
    const zoomBtn = root.querySelector<HTMLButtonElement>(
      'button[aria-label*="تكبير إنفوغرافيك: الاستنساخ"]',
    );
    expect(zoomBtn).not.toBeNull();
    await act(async () => {
      zoomBtn!.click();
    });
    expect(root.querySelector('[role="dialog"][aria-modal="true"]')).not.toBeNull();

    // الإغلاق بمفتاح Escape
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(root.querySelector('[role="dialog"]')).toBeNull();
  });

  it('تتيح الانتقال السريع إلى بطاقة الوحدة 6 (المرحلة الكيميوضوئية)', async () => {
    const etat = etatVierge();
    const zone = await rendre(
      <Mindmap etat={etat} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;

    const sautU6 = [...root.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('المرحلة الكيميوضوئية'),
    );
    expect(sautU6).toBeDefined();
    await act(async () => {
      sautU6!.click();
    });

    const imgU6 = [...root.querySelectorAll('img')].find((i) =>
      i.getAttribute('src')?.includes('u6-phase-photochimique.webp'),
    );
    expect(imgU6).toBeDefined();
  });

  it('تخلو من مخالفات إمكانية الوصول (axe-core)', async () => {
    const etat = etatVierge();
    const zone = await rendre(
      <Mindmap etat={etat} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;
    const resultat = await axe.run(root, {
      resultTypes: ['violations'],
      rules: {
        'color-contrast': { enabled: false },
        'html-has-lang': { enabled: false },
      },
    });
    expect(resultat.violations).toEqual([]);
  });
});
