// @vitest-environment jsdom
// اختبارات تفاعلية شاملة للمكوّنات المضادّة للحظّ:
// Module3Poches · ModuleSquelette3Unites · ModuleStyloRouge · ModuleTexteEtSchema · GpsCopieSheet
// + تزامن الباك: ClozeBankGlobal (وضع التمويه) · PlanSchemaBuilder (مفاتيح الأسهم → / + / ✕)

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import CarnetPocheMethodo from '../methodologie/CarnetPocheMethodo';
import GpsCopieSheet from '../methodologie/GpsCopieSheet';
import Module3Poches from '../methodologie/Module3Poches';
import ModuleSquelette3Unites from '../methodologie/ModuleSquelette3Unites';
import ModuleStyloRouge from '../methodologie/ModuleStyloRouge';
import ModuleTexteEtSchema from '../methodologie/ModuleTexteEtSchema';
import ClozeBankGlobal from '../bac/ateliers/ClozeBankGlobal';
import PlanSchemaBuilder from '../bac/ateliers/PlanSchemaBuilder';
import { CLE_ERROR_LOG } from '../../utils/errorLog';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

function monter(node: React.ReactElement) {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  act(() => {
    root!.render(node);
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

describe('Académie 10 min Anti-Hasard — tests UI interactifs', () => {
  it('Module3Poches : sélection neutre + validation groupée «تحقّق» + barème 50% au 2e essai + errorLog', () => {
    monter(createElement(Module3Poches, { onQuitter: () => {} }));

    // Cliquer 'avocat' ne déclenche AUCUN feedback avant «تحقّق»
    act(() => {
      (document.querySelector('[data-testid="poches-choice-avocat"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="poches-feedback-error"]')).toBeNull();

    // Appuyer sur «تحقّق» déclenche le diagnostic SANS spoiler le nom de la bonne poche + surlignage + errorLog
    act(() => {
      (document.querySelector('[data-testid="poches-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="poches-trigger-highlight"]')?.textContent).toContain('حلّل منحنى');
    const errText = document.querySelector('[data-testid="poches-feedback-error"]')?.textContent ?? '';
    expect(errText).toContain('فرضية');
    expect(errText).not.toContain('العين');
    const log = JSON.parse(localStorage.getItem(CLE_ERROR_LOG) ?? '[]');
    expect(log.length).toBeGreaterThanOrEqual(1);
    expect(log[0].sourceType).toBe('methodo');

    // Corriger au 2e essai ('oeil') + «تحقّق» -> 50% = +0.25 ن
    act(() => {
      (document.querySelector('[data-testid="poches-choice-oeil"]') as HTMLButtonElement).click();
    });
    act(() => {
      (document.querySelector('[data-testid="poches-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="poches-feedback-ok"]')?.textContent).toContain('+0.25');
    expect(document.querySelectorAll('textarea').length).toBe(0);
  });

  it('ModuleSquelette3Unites : piège placé neutre sans révélation puis rejeté sur «تحقّق», puis Tour 1 → 2 → 3 (؟)', () => {
    monter(createElement(ModuleSquelette3Unites, { onQuitter: () => {} }));

    // Placer 1 piège + 2 valides : ZÉRO erreur immédiate avant «تحقّق»
    act(() => {
      (document.querySelector('[data-trap="true"]') as HTMLButtonElement).click();
      (document.querySelector('[data-slot-target="0"]') as HTMLButtonElement).click();
      (document.querySelector('[data-slot-target="1"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="squelette-feedback-error"]')).toBeNull();

    // Valider groupé -> affiche whyAr
    act(() => {
      (document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="squelette-feedback-error"]')).toBeTruthy();

    // Retirer les 3 slots et placer dans le bon ordre 0 → 1 → 2 + «تحقّق»
    act(() => {
      (document.querySelector('[data-testid="squelette-slot-0"]') as HTMLButtonElement).click();
      (document.querySelector('[data-testid="squelette-slot-1"]') as HTMLButtonElement).click();
      (document.querySelector('[data-testid="squelette-slot-2"]') as HTMLButtonElement).click();
    });
    for (const slot of ['0', '1', '2']) {
      act(() => {
        (document.querySelector(`[data-slot-target="${slot}"]`) as HTMLButtonElement).click();
      });
    }
    act(() => {
      (document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="squelette-feedback-ok"]')).toBeTruthy();

    act(() => {
      (document.querySelector('[data-testid="squelette-next-tour-btn"]') as HTMLButtonElement).click();
    });

    // Tour 2 : المناعة
    expect(document.querySelector('[data-testid="squelette-unit-badge"]')?.textContent).toContain('المناعة');
    for (const slot of ['0', '1', '2']) {
      act(() => {
        (document.querySelector(`[data-slot-target="${slot}"]`) as HTMLButtonElement).click();
      });
    }
    act(() => {
      (document.querySelector('[data-testid="squelette-validate-btn"]') as HTMLButtonElement).click();
    });
    act(() => {
      (document.querySelector('[data-testid="squelette-next-tour-btn"]') as HTMLButtonElement).click();
    });

    // Tour 3 : التركيب الضوئي + titres masqués « ؟ »
    expect(document.querySelector('[data-testid="squelette-unit-badge"]')?.textContent).toContain('التركيب الضوئي');
    expect(document.querySelector('[data-testid="squelette-slot-label-0"]')?.textContent?.trim()).toBe('الخطوة 1 · ؟');
    expect(document.querySelector('[data-testid="squelette-slot-label-1"]')?.textContent?.trim()).toBe('الخطوة 2 · ؟');
    expect(document.querySelector('[data-testid="squelette-slot-label-2"]')?.textContent?.trim()).toBe('الخطوة 3 · ؟');
  });

  it('ModuleStyloRouge : détection groupée sans fuite puis remplacement ONEC groupé -> 1.00 / 1.00 ن', () => {
    monter(createElement(ModuleStyloRouge, { onQuitter: () => {} }));
    expect(document.querySelector('[data-testid="stylo-live-score"]')?.textContent).toContain('0.25 / 1.00');

    // Sélectionner 1 sain + 1 fautif : zéro indice immédiat avant «تحقّق»
    const healthy = document.querySelector('[data-faulty="false"]') as HTMLButtonElement;
    const faulties = [...document.querySelectorAll('[data-faulty="true"]')] as HTMLButtonElement[];
    act(() => {
      healthy.click();
      faulties[0].click();
    });
    expect(document.querySelector('[data-testid="stylo-feedback-error"]')).toBeNull();

    // Valider la détection -> erreur sans révéler quel segment est sain
    act(() => {
      (document.querySelector('[data-testid="stylo-validate-detect-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="stylo-feedback-error"]')).toBeTruthy();

    // Désélectionner le sain et sélectionner le 2e fautif + valider détection
    act(() => {
      healthy.click();
      faulties[1].click();
    });
    act(() => {
      (document.querySelector('[data-testid="stylo-validate-detect-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="stylo-options"]')).toBeTruthy();

    // Choisir les 2 bonnes options ONEC + «تحقّق وصحّح الورقة»
    const correctOpts = [...document.querySelectorAll('[data-correct="true"]')] as HTMLButtonElement[];
    expect(correctOpts.length).toBe(2);
    act(() => {
      correctOpts.forEach((b) => b.click());
    });
    act(() => {
      (document.querySelector('[data-testid="stylo-validate-fix-btn"]') as HTMLButtonElement).click();
    });

    const liveBadge = document.querySelector('[data-testid="stylo-live-score"]');
    expect(liveBadge?.textContent).toContain('1.00 / 1.00');
    expect(liveBadge?.getAttribute('data-state')).toBe('success');
    expect(document.querySelector('[data-testid="stylo-copy-complete"]')).toBeTruthy();
  });

  it('ModuleTexteEtSchema : Partie A (multi-choix + 5 briques + cloze + mode flou) & Partie B (Miroir + flèches ✕)', () => {
    monter(createElement(ModuleTexteEtSchema, { onQuitter: () => {} }));

    // 1) Verrou intro multi-choix
    const validIntro = [...document.querySelectorAll('[data-testid^="ts-intro-opt-"][data-valid="true"]')] as HTMLButtonElement[];
    act(() => {
      validIntro.forEach((b) => b.click());
    });
    act(() => {
      (document.querySelector('[data-testid="ts-intro-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-intro-ok"]')).toBeTruthy();
    act(() => {
      (document.querySelector('[data-testid="ts-next-to-dev-btn"]') as HTMLButtonElement).click();
    });

    // 2a) 5 briques dans l'ordre 0..4
    for (let o = 0; o < 5; o++) {
      act(() => {
        (document.querySelector(`[data-order="${o}"]`) as HTMLButtonElement).click();
      });
    }
    act(() => {
      (document.querySelector('[data-testid="ts-dev-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-dev-ok"]')).toBeTruthy();
    act(() => {
      (document.querySelector('[data-testid="ts-next-to-cloze-btn"]') as HTMLButtonElement).click();
    });

    // 2b) Cloze 4 mots + Mode Feuille Blanche (flou)
    const bonnes = [
      'H₂N–CH(R)–COOH',
      'البنية الفراغية الوظيفية',
      'الروابط الهيدروجينية والشاردية',
      'تخريب البنية',
    ];
    for (const mot of bonnes) {
      const btn = [...document.querySelectorAll('[data-testid^="ts-cloze-word-"]')].find((el) =>
        el.textContent?.includes(mot),
      ) as HTMLButtonElement;
      expect(btn).toBeTruthy();
      act(() => {
        btn.click();
      });
    }
    act(() => {
      (document.querySelector('[data-testid="ts-cloze-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-cloze-ok"]')).toBeTruthy();

    // Activer mode flou puis révéler mot 0 au clic
    act(() => {
      (document.querySelector('[data-testid="ts-blur-toggle-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-cloze-slot-0"]')?.getAttribute('data-blurred')).toBe('true');
    act(() => {
      (document.querySelector('[data-testid="ts-cloze-slot-0"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-cloze-slot-0"]')?.getAttribute('data-blurred')).toBe('false');

    // Passer à Partie B
    act(() => {
      (document.querySelector('[data-testid="ts-next-to-schema-btn"]') as HTMLButtonElement).click();
    });

    // 3) Format schéma = تحصيلي
    act(() => {
      (document.querySelector('[data-testid="ts-format-opt-tahsili"]') as HTMLButtonElement).click();
    });
    act(() => {
      (document.querySelector('[data-testid="ts-format-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-format-ok"]')).toBeTruthy();
    act(() => {
      (document.querySelector('[data-testid="ts-next-to-miroir-btn"]') as HTMLButtonElement).click();
    });

    // 4) Miroir Double Verrou : 4 slots + 4 flèches (→, →, ✕, →)
    const motsMiroir = [
      'نقل الإلكترونات لـ QB',
      'إنتاج ATP وNADPH,H⁺',
      'نقل الإلكترونات إلى QB',
      'ارتفاع تألّق اليخضور وغياب ATP وNADPH, H⁺',
    ];
    for (const mot of motsMiroir) {
      const btn = [...document.querySelectorAll('[data-testid^="ts-miroir-word-"]')].find(
        (el) => el.textContent?.trim() === mot,
      ) as HTMLButtonElement;
      expect(btn).toBeTruthy();
      act(() => {
        btn.click();
      });
    }
    // Régler flèches : ms-2 -> '→' (1 clic), ms-3 -> '→' (1 clic), mm-2 -> '✕' (3 clics), mm-3 -> '→' (1 clic)
    const clickTimes = (selector: string, n: number) => {
      for (let i = 0; i < n; i++) {
        act(() => {
          (document.querySelector(selector) as HTMLButtonElement).click();
        });
      }
    };
    clickTimes('[data-testid="ts-arrow-ms-2"]', 1);
    clickTimes('[data-testid="ts-arrow-ms-3"]', 1);
    clickTimes('[data-testid="ts-arrow-mm-2"]', 3);
    clickTimes('[data-testid="ts-arrow-mm-3"]', 1);

    act(() => {
      (document.querySelector('[data-testid="ts-miroir-validate-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="ts-miroir-ok"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="ts-miroir-slot-mm-2"]')?.getAttribute('data-inhibited')).toBe('true');
    expect(document.querySelector('[data-testid="ts-miroir-slot-mm-3"]')?.getAttribute('data-inhibited')).toBe('false');
    expect(document.querySelector('[data-testid="ts-miroir-fixed-mm-4"]')?.getAttribute('data-blocked-downstream')).toBe('true');
  });

  it('Sync Bac : ClozeBankGlobal (mode flou mémoire) & PlanSchemaBuilder (flèches → / + / ✕)', () => {
    const onTermine = vi.fn();
    monter(
      createElement(ClozeBankGlobal, {
        config: {
          kind: 'clozeGlobal',
          id: 'test-cloze',
          titre: 'نص علمي',
          consigne: 'أكمل النصّ',
          indice: '',
          mode: 'texte',
          segments: ['الصيغة هي ', ' وتستقرّ بـ ', '.'],
          bonnes: ['H₂N–CH(R)–COOH', 'الروابط الهيدروجينية'],
          distracteurs: ['موت البروتين'],
          whyAr: {},
          competence: 'texte',
        },
        onErreur: () => {},
        onTermine,
      }),
    );

    for (let i = 0; i < 2; i++) {
      const opt = document.querySelector('[data-correct="true"]') as HTMLButtonElement;
      act(() => {
        opt.click();
      });
    }
    const blurBtn = document.querySelector('[data-testid="cloze-memory-blur-btn"]') as HTMLButtonElement;
    expect(blurBtn).toBeTruthy();
    act(() => {
      blurBtn.click();
    });
    expect(document.querySelector('[data-testid="cloze-slot-0"]')?.getAttribute('data-blurred')).toBe('true');

    // Tester PlanSchemaBuilder avec flecheAttendue + coupeAval
    act(() => {
      root!.render(
        createElement(PlanSchemaBuilder, {
          config: {
            kind: 'planSchema',
            id: 'test-plan',
            titre: 'مخطّط',
            consigne: 'أكمل المخطّط',
            indice: '',
            branches: [
              {
                id: 'b1',
                titre: 'مع مبيد',
                ton: 'rose',
                noeuds: [
                  { id: 'n1', fixe: 'أترازين' },
                  { id: 'n2', bonne: 'توقّف PSII', flecheAttendue: '✕', coupeAval: true },
                  { id: 'n3', fixe: 'موت العشب' },
                ],
              },
            ],
            distracteurs: ['تنشيط'],
            whyAr: {},
            competence: 'texte',
          },
          onErreur: () => {},
          onTermine,
        }),
      );
    });

    act(() => {
      (document.querySelector('[data-correct="true"]') as HTMLButtonElement).click();
    });
    // Régler flèche n2 sur ✕ (3 clics) puis valider
    for (let i = 0; i < 3; i++) {
      act(() => {
        (document.querySelector('[data-testid="plan-arrow-n2"]') as HTMLButtonElement).click();
      });
    }
    act(() => {
      (document.querySelector('[data-testid="plan-validate-arrows-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="plan-slot-n2"]')?.getAttribute('data-blocked-downstream')).toBe('true');
    expect(document.querySelector('[data-testid="btn-geste-next"]')).toBeTruthy();
  });

  it('GpsCopieSheet : teste حلّل + أعمدة et بيّن + شكلين, coche la checklist et appelle le pont Bac', () => {
    const onBac = vi.fn();
    monter(
      createElement(GpsCopieSheet, {
        ouvert: true,
        onFermer: () => {},
        onOuvrirSujetBacCible: onBac,
      }),
    );

    act(() => {
      (document.querySelector('[data-testid="gps-verbe-hallil"]') as HTMLButtonElement).click();
      (document.querySelector('[data-testid="gps-doc-barres_tableau"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="gps-red-trap"]')?.textContent).toContain('يتزايد');

    const check0 = document.querySelector('[data-testid="gps-check-0"]') as HTMLButtonElement;
    act(() => {
      check0.click();
    });
    expect(check0.getAttribute('aria-checked')).toBe('true');

    // حلّل يفرض وثيقة : خيار «بلا وثيقة» معطّل
    expect((document.querySelector('[data-testid="gps-doc-sans_doc"]') as HTMLButtonElement).disabled).toBe(true);

    act(() => {
      (document.querySelector('[data-testid="gps-verbe-bayyin"]') as HTMLButtonElement).click();
    });
    expect((document.querySelector('[data-testid="gps-doc-sans_doc"]') as HTMLButtonElement).disabled).toBe(false);
    act(() => {
      (document.querySelector('[data-testid="gps-doc-sans_doc"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="gps-starter-phrase"]')?.textContent).toContain('المكتسبات العلمية');

    // الانتقال من «بلا وثيقة» إلى «صادق» يعطّل «بلا وثيقة» ويحوّل تلقائيًا إلى وثيقة صالحة
    act(() => {
      (document.querySelector('[data-testid="gps-verbe-sadiq"]') as HTMLButtonElement).click();
    });
    expect((document.querySelector('[data-testid="gps-doc-sans_doc"]') as HTMLButtonElement).disabled).toBe(true);
    expect(document.querySelector('[data-testid="gps-doc-deux_figures"]')?.getAttribute('aria-pressed')).toBe('true');

    act(() => {
      (document.querySelector('[data-testid="gps-verbe-bayyin"]') as HTMLButtonElement).click();
      (document.querySelector('[data-testid="gps-doc-deux_figures"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="gps-pocket-badge"]')?.textContent).toContain('المحامي');

    act(() => {
      (document.querySelector('[data-testid="gps-bac-bridge-btn"]') as HTMLButtonElement).click();
    });
    expect(onBac).toHaveBeenCalledWith('2026-1', 2);
  });

  it('CarnetPocheMethodo : affiche le 3e onglet «قبل 0.25 ← بعد 1/1» avec les 5 exemples MOULES_BAC_5', () => {
    monter(createElement(CarnetPocheMethodo, { ouvert: true, onFermer: () => {} }));

    const tabExemples = document.querySelector('[data-testid="carnet-tab-exemples"]') as HTMLButtonElement;
    expect(tabExemples).toBeTruthy();
    act(() => {
      tabExemples.click();
    });

    const cards = document.querySelectorAll('[data-testid^="carnet-exemple-"]');
    expect(cards.length).toBe(5);
    expect(document.querySelector('[data-testid="carnet-exemples-list"]')?.textContent).toContain('0.25/1');
    expect(document.querySelector('[data-testid="carnet-exemples-list"]')?.textContent).toContain('1/1');
  });
});
