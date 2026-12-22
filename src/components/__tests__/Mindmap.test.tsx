// @vitest-environment jsdom
// اختبارات الخريطة الذهنية بعد إعادة التصميم:
// - Hub مدمج (بلا جدار 58 حبّة)، 3 مجالات، بحث فوري، فلتر أحتاج مراجعتها
// - قائمة مصغّرة للوحدة بصور lazy بلا أقفال وبلا تكديس مخططات كبيرة
// - قارئ «1 بطاقة = 1 شاشة» مع 3 تبويبات + الاسترجاع النشط والحفظ في boussole_visual_cards_v1
// - دعم الدروس ذات الصورتين/الملخّصين: الوصول لكلتا الصورتين بالتتابع ودون تكديس متزامن

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import Mindmap from '../Mindmap';
import VisualCardReader from '../mindmap/VisualCardReader';
import { MINDMAP_INFOGRAPHIES, type InfographieMindmap } from '../../data/mindmapInfographies';
import { TOUTES_LECONS } from '../../data/programme';
import { etatVierge } from '../../types';
import {
  VISUAL_CARDS_STORAGE_KEY,
  lireProgressionCartes,
} from '../../utils/visualCardsProgress';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let racine: Root | null = null;
let hote: HTMLDivElement | null = null;

beforeEach(() => {
  window.localStorage.clear();
});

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

describe('Mindmap — كرّاس البطاقات البصرية المدمج', () => {
  it('يوفّر الصور الـ 58 كاملةً (100% من المنهاج) بصيغة WebP مضغوطة (≤ 150 Ko)', () => {
    expect(MINDMAP_INFOGRAPHIES).toHaveLength(58);
    expect(new Set(MINDMAP_INFOGRAPHIES.map((i) => i.lessonId))).toEqual(new Set(TOUTES_LECONS));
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

  it('يزيل جدار الـ 58 حبّة ويعرض فقط وحدات المجال النشط (5 وحدات في المجال 1)', async () => {
    const zone = await rendre(
      <Mindmap etat={etatVierge()} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;

    expect(root.querySelector('[aria-label="البطاقات البصرية الجاهزة"]')).toBeNull();
    expect(root.querySelector('[data-testid="mindmap-hub"]')).not.toBeNull();

    const units = root.querySelectorAll('[data-testid="mindmap-units-list"] > li');
    expect(units).toHaveLength(5);

    // لا تُعرض صور كبيرة مكدّسة عند الفتح
    expect(root.querySelectorAll('img[src*="/mindmap/img/"]')).toHaveLength(0);

    // ضمان تقييد أبعاد أيقونات SVG
    for (const svg of root.querySelectorAll('svg')) {
      const svgCls = svg.getAttribute('class') ?? '';
      const parentCls = svg.parentElement?.getAttribute('class') ?? '';
      expect(`${svgCls} ${parentCls}`).toMatch(/\bw-/);
      expect(`${svgCls} ${parentCls}`).toMatch(/\bh-/);
    }
  });

  it('النقر على الوحدة 1 يعرض قائمتها المصغّرة (5 مصغّرات lazy بلا أقفال)', async () => {
    const zone = await rendre(
      <Mindmap etat={etatVierge()} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;

    const btnU1 = root.querySelector<HTMLButtonElement>('[data-testid="mindmap-units-list"] button');
    expect(btnU1).not.toBeNull();
    await act(async () => {
      btnU1!.click();
    });

    const imgs = [...root.querySelectorAll('img[src*="/mindmap/img/"]')];
    expect(imgs).toHaveLength(5);
    for (const img of imgs) {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('decoding')).toBe('async');
    }
    expect(root.textContent).not.toContain('معاينة بصرية قبل الفتح');
    expect(root.textContent).not.toContain('أكمل الدرس السابق لفتح التمارين');
  });

  it('يفتح القارئ 1 بطاقة مع 3 تبويبات، ويخفي الملخّص في «اختبر نفسك» حتى الكشف ويحفظ التقييم', async () => {
    const zone = await rendre(
      <Mindmap etat={etatVierge()} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;

    // فتح الوحدة 1 ثم بطاقة الاستنساخ
    await act(async () => {
      root.querySelector<HTMLButtonElement>('[data-testid="mindmap-units-list"] button')!.click();
    });
    const btnTranscription = [...root.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('الاستنساخ: ADN و ARNm'),
    );
    expect(btnTranscription).toBeDefined();
    await act(async () => {
      btnTranscription!.click();
    });

    // صورة واحدة فقط في القارئ
    expect(root.querySelector('[data-testid="visual-card-reader"]')).not.toBeNull();
    expect(root.querySelectorAll('[data-testid="visual-card-reader"] img')).toHaveLength(1);
    expect(root.querySelector('[data-testid="reader-counter"]')?.textContent).toContain('3 / 5');
    expect(root.querySelector('[data-testid="reader-panel-zoubda"]')).not.toBeNull();

    // نافذة التكبير + الإغلاق بـ Escape
    const zoomBtn = root.querySelector<HTMLButtonElement>('button[aria-label*="تكبير المخطط"]');
    expect(zoomBtn).not.toBeNull();
    await act(async () => {
      zoomBtn!.click();
    });
    expect(root.querySelector('[role="dialog"][aria-modal="true"]')).not.toBeNull();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(root.querySelector('[role="dialog"]')).toBeNull();

    // التبديل إلى «اختبر نفسك» — يجب إخفاء الملخّص قبل الكشف
    const tabQuiz = [...root.querySelectorAll('[role="tab"]')].find((b) =>
      b.textContent?.includes('اختبر نفسك'),
    ) as HTMLButtonElement;
    expect(tabQuiz).toBeDefined();
    await act(async () => {
      tabQuiz.click();
    });
    expect(root.querySelector('[data-testid="reader-panel-zoubda"]')).toBeNull();
    expect(root.querySelector('[data-testid="quiz-revealed-answer"]')).toBeNull();

    // كشف الجواب ثم التقييم «✓ ضبطتها»
    const btnReveal = [...root.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('اكشف الجواب'),
    ) as HTMLButtonElement;
    await act(async () => {
      btnReveal.click();
    });
    expect(root.querySelector('[data-testid="quiz-revealed-answer"]')).not.toBeNull();

    const btnMastered = [...root.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('ضبطتها'),
    ) as HTMLButtonElement;
    await act(async () => {
      btnMastered.click();
    });

    expect(window.localStorage.getItem(VISUAL_CARDS_STORAGE_KEY)).not.toBeNull();
    expect(lireProgressionCartes()['mindmap-u1-transcription']?.status).toBe('mastered');
  });

  it('يدعم البحث الفوري ويصفّي البطاقات مباشرة', async () => {
    const zone = await rendre(
      <Mindmap etat={etatVierge()} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
    );
    const root = document.body.querySelector<HTMLElement>('[data-testid="mindmap-shell"]') ?? zone;
    const input = root.querySelector<HTMLInputElement>('input[type="search"]');
    expect(input).not.toBeNull();

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input!, 'الاستنساخ');
      input!.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(root.textContent).toContain('نتائج البحث');
    expect(root.textContent).toContain('الاستنساخ: ADN و ARNm');
  });

  it('يعرض صورتَي وملخّصَي درس متعدّد الصور بالتتابع دون تكديس متزامن', async () => {
    const carte1: InfographieMindmap = {
      ...MINDMAP_INFOGRAPHIES[0],
      id: 'multi-1',
      lessonId: 'multi-lesson',
      titreAr: 'الشكل الأول: ملخّص أ',
      fichier: 'u1-expression-genique.webp',
      pointsClesAr: ['نقطة أ1', 'نقطة أ2', 'نقطة أ3'],
    };
    const carte2: InfographieMindmap = {
      ...MINDMAP_INFOGRAPHIES[1],
      id: 'multi-2',
      lessonId: 'multi-lesson',
      titreAr: 'الشكل الثاني: ملخّص ب',
      fichier: 'u1-siege-synthese-rer-golgi.webp',
      pointsClesAr: ['نقطة ب1', 'نقطة ب2', 'نقطة ب3'],
    };

    let idxActuel = 0;
    const rerendre = async () => {
      await act(async () => {
        racine!.render(
          <VisualCardReader
            cartes={[carte1, carte2]}
            indexActif={idxActuel}
            titreContexte="درس بصورتين"
            progression={{}}
            onChangerIndex={(n) => {
              idxActuel = n;
              void rerendre();
            }}
            onRetour={vi.fn()}
            onEvaluer={vi.fn()}
          />,
        );
      });
    };

    const zone = await rendre(
      <VisualCardReader
        cartes={[carte1, carte2]}
        indexActif={idxActuel}
        titreContexte="درس بصورتين"
        progression={{}}
        onChangerIndex={(n) => {
          idxActuel = n;
          void rerendre();
        }}
        onRetour={vi.fn()}
        onEvaluer={vi.fn()}
      />,
    );

    // الشكل الأول فقط معروض في DOM
    expect(zone.querySelectorAll('img')).toHaveLength(1);
    expect(zone.textContent).toContain('نقطة أ1');
    expect(zone.textContent).not.toContain('نقطة ب1');
    expect(zone.textContent).toContain('الشكل 1 / 2');

    // الانتقال إلى الشكل الثاني
    const tab2 = [...zone.querySelectorAll('[role="tab"]')].find((b) =>
      b.textContent?.includes('الشكل 2 / 2'),
    ) as HTMLButtonElement;
    expect(tab2).toBeDefined();
    await act(async () => {
      tab2.click();
    });

    // الشكل الثاني فقط معروض في DOM
    expect(zone.querySelectorAll('img')).toHaveLength(1);
    expect(zone.textContent).toContain('نقطة ب1');
    expect(zone.textContent).not.toContain('نقطة أ1');
  });

  it('يخلو من مخالفات إمكانية الوصول (axe-core)', async () => {
    const zone = await rendre(
      <Mindmap etat={etatVierge()} onFermer={vi.fn()} onOuvrirItem={vi.fn()} />,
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
