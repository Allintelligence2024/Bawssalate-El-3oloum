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
  it('Module3Poches refonte : القلم الفسفوري → فخّ ورقة التلميذ + X-Ray après تحقّق فقط', () => {
    monter(createElement(Module3Poches, { onQuitter: () => {} }));
    act(() => {
      (document.querySelector('[data-testid="poches-ecran-zero-start-btn"]') as HTMLButtonElement).click();
    });
    const click = (sel: string) => act(() => { (document.querySelector(sel) as HTMLButtonElement).click(); });

    // En-tête unifié : 1 seule barre (FocusShell), 1 seul bouton مساعدة, 0 pilule permanente
    expect(document.querySelectorAll('[role="progressbar"]').length).toBe(1);
    expect(document.querySelectorAll('[data-testid="methodo-aide-btn"]').length).toBe(1);
    expect(document.querySelector('[data-testid="methodo-outil-gps-btn"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-outil-carnet-btn"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-rappel-regle-btn"]')).toBeNull();
    // 1 seule ligne calme de guidage (défi 1 uniquement), pas de double consigne
    expect(document.querySelector('[data-testid="poches-ligne-guidage"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="methodo-instruction-banner"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-indice-defi1"]')).toBeNull();

    // ① phrase continue mot-à-mot : 100 % cliquable, aucun X-Ray/plan avant تحقّق, étape ② masquée
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).toBeNull();
    expect(document.querySelector('[data-testid="poches-etape2"]')).toBeNull();
    const consigne = document.querySelector('[data-testid="poches-consigne-continue"]')?.textContent ?? '';
    expect(consigne).toContain('حلّل');
    expect(consigne).toContain('α-أمانيتين');
    const tok0 = document.querySelector('[data-testid="poches-token-0"]') as HTMLButtonElement;
    expect(tok0.className).toContain('cursor-pointer');
    expect(tok0.className).not.toContain('border-amber');
    click('[data-testid="poches-token-0"]');
    expect(tok0.className).toContain('bg-amber-200/85');
    expect(document.querySelector('[data-testid="poches-plan-live"]')).toBeNull();
    expect(document.body.textContent).not.toContain('خطّة ورقتك في الباك');
    expect(document.querySelector('[data-testid="poches-compteur"]')?.textContent).toContain('سطّرتَ 1 كلمة');
    click('[data-testid="poches-token-0"]');
    expect(tok0.className).not.toContain('bg-amber-200/85');
    click('[data-testid="poches-token-0"]');
    click('[data-testid="poches-token-10"]'); // استنتج
    expect(document.querySelector('[data-testid="poches-compteur"]')?.textContent).toContain('سطّرتَ 2 كلمة');

    click('[data-testid="poches-confirmer-surlignage-btn"]');
    expect(document.querySelector('[data-testid="poches-etape1-resume"]')?.textContent).toContain('سطّرتَ 2 كلمة');
    expect(document.querySelector('[data-testid="poches-etape2"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="poches-copie-piegee"]')?.textContent).toContain('α-أمانيتين');

    // ② mauvais choix d'abord : feedback ambre + pas de X-Ray avant تحقّق
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).toBeNull();
    expect((document.querySelector('[data-testid="poches-validate-btn"]') as HTMLButtonElement).disabled).toBe(true);
    click('[data-testid="poches-piege-c2"]');
    expect((document.querySelector('[data-testid="poches-validate-btn"]') as HTMLButtonElement).disabled).toBe(false);
    click('[data-testid="poches-validate-btn"]');
    expect(document.querySelector('[data-testid="poches-bareme"]')?.textContent).toContain('/ 0.75');
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="poches-feedback-ambre"]')?.textContent).toContain('جولة الثأر');
    // X-Ray + plan visibles uniquement APRÈS تحقّق
    expect(document.querySelector('[data-testid="poches-xray-btn"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="poches-plan-post"]')?.textContent).toContain('قراءة القيم بالوحدة دون تفسير');

    // Corriger le choix → 0.75/0.75 strict + carte transfert
    click('[data-testid="poches-piege-c1"]');
    click('[data-testid="poches-validate-btn"]');
    expect(document.querySelector('[data-testid="poches-bareme"]')?.textContent).toContain('0.75');
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeTruthy();

    // Défi 2 : aucune ligne de guidage calme
    click('[data-testid="poches-continue-btn"]');
    expect(document.querySelector('[data-testid="poches-ligne-guidage"]')).toBeNull();
    expect(document.querySelector('[data-testid="poches-consigne-continue"]')?.textContent).toContain('البوتوكس');
  });

  it('Module3Poches : tiroir مساعدة unique, sans perdre l état du défi', () => {
    monter(createElement(Module3Poches, { onQuitter: () => {} }));
    act(() => {
      (document.querySelector('[data-testid="poches-ecran-zero-start-btn"]') as HTMLButtonElement).click();
    });
    const click = (sel: string) => act(() => { (document.querySelector(sel) as HTMLButtonElement).click(); });
    click('[data-testid="poches-token-0"]');
    click('[data-testid="methodo-aide-btn"]');
    expect(document.querySelector('[data-testid="methodo-aide-sheet"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="methodo-aide-gps-btn"]')).toBeTruthy();
    click('[data-testid="methodo-aide-sheet"] button[aria-label="إغلاق"]');
    expect(document.querySelector('[data-testid="methodo-aide-sheet"]')).toBeNull();
    // État préservé après fermeture du tiroir
    expect((document.querySelector('[data-testid="poches-token-0"]') as HTMLButtonElement).getAttribute('aria-pressed')).toBe('true');
  });

  it('ModuleSquelette refonte verrouillée : accordéon ①②③ + phrase live + barème 1.00/1', () => {
    monter(createElement(ModuleSquelette3Unites, { onQuitter: () => {} }));
    act(() => {
      (document.querySelector('[data-testid="methodo-ecran-zero-start-btn"]') as HTMLButtonElement).click();
    });

    const click = (sel: string) => act(() => { (document.querySelector(sel) as HTMLButtonElement).click(); });
    // Accordéon: étapes ②/③ masquées avant ①
    expect(document.querySelector('[data-testid="squelette-tendance-stable"]')).toBeNull();
    expect(document.querySelector('[data-testid="methodo-instruction-banner"]')?.textContent).toContain('المجال');

    // ① المجال attendu: من ز1 إلى ز2 (apres) — choisir avant = pièce ① fausse au تحقّق
    click('[data-testid="squelette-domaine-avant"]');
    // ① se replie en ligne validée, ② s'ouvre
    expect(document.querySelector('[data-testid="squelette-etape1-resume"]')).toBeTruthy();
    click('[data-testid="squelette-tendance-stable"]');
    // ثبات: une seule valeur (عند:) — pas de «إلى:»
    expect(document.querySelector('[data-testid="squelette-valeur-arrivee-0"]')).toBeNull();
    click('[data-testid="squelette-valeur-0"]');
    click('[data-testid="squelette-unite-0"]');
    // ② se replie, ③ الاستنتاج s'ouvre
    expect(document.querySelector('[data-testid="squelette-etape2-resume"]')).toBeTruthy();
    click('[data-testid="squelette-conclusion-0"]');
    expect(document.querySelector('[data-testid="squelette-phrase-live"]')?.textContent).toContain('100');

    click('[data-testid="squelette-validate-btn"]');
    // Domaine faux (avant au lieu de apres): barème < 1.00 affiché en détail
    const bareme = document.querySelector('[data-testid="squelette-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('/ 1.00');
    expect(bareme).toContain('0.25');
    expect(document.querySelector('[data-testid="squelette-feedback-error"]')).toBeTruthy();

    act(() => {
      (document.querySelector('[data-testid="squelette-feedback-error-compris-btn"]') as HTMLButtonElement).click();
    });
    // Reprendre ① via [تعديل], choisir le bon domaine, compléter ② en تناقص 100→0
    click('[data-testid="squelette-etape1-resume"] button');
    click('[data-testid="squelette-domaine-apres"]');
    click('[data-testid="squelette-tendance-baisse"]');
    click('[data-testid="squelette-valeur-depart-0"]');
    click('[data-testid="squelette-valeur-arrivee-2"]');
    click('[data-testid="squelette-unite-0"]');
    click('[data-testid="squelette-validate-btn"]');
    expect(document.querySelector('[data-testid="squelette-feedback-ok"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')?.textContent).toContain('1/1');
  });

  it('ModuleStyloRouge refonte verrouillée : accordéon doc أ→ب→ربط + preview + barème /2', () => {
    monter(createElement(ModuleStyloRouge, { onQuitter: () => {} }));

    act(() => {
      (document.querySelector('[data-testid="stylo-ecran-zero-start-btn"]') as HTMLButtonElement).click();
    });
    expect(document.querySelector('[data-testid="stylo-doc-a"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="stylo-doc-b"]')).toBeNull();

    const click = (sel: string) => act(() => { (document.querySelector(sel) as HTMLButtonElement).click(); });

    click('[data-testid="stylo-choix-0-1"]');
    expect(document.querySelector('[data-testid="stylo-doc-b"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="stylo-feedback-error"]')).toBeNull();
    click('[data-testid="stylo-choix-1-0"]');
    click('[data-testid="stylo-choix-2-0"]');
    expect(document.querySelector('[data-testid="stylo-preview"]')).toBeTruthy();

    click('[data-testid="stylo-validate-fix-btn"]');
    const bareme = document.querySelector('[data-testid="stylo-bareme"]')?.textContent ?? '';
    expect(bareme).toContain('/ 2.00');
    expect(document.querySelector('[data-testid="stylo-feedback-error"]')).toBeTruthy();

    act(() => {
      (document.querySelector('[data-testid="stylo-feedback-error-compris-btn"]') as HTMLButtonElement).click();
    });
    click('[data-testid="stylo-etape1-resume"] button');
    click('[data-testid="stylo-choix-0-0"]');
    click('[data-testid="stylo-validate-fix-btn"]');
    expect(document.querySelector('[data-testid="stylo-copy-complete"]')?.textContent).toContain('/ 2.00');
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeTruthy();
  });

  it('ModuleTexteEtSchema refonte verrouillée : texte + schéma + correcteur + bonus', () => {
    monter(createElement(ModuleTexteEtSchema, { onQuitter: () => {} }));
    act(() => {
      (document.querySelector('[data-testid="ts-ecran-zero-start-btn"]') as HTMLButtonElement).click();
    });
    const click = (sel: string) => act(() => { (document.querySelector(sel) as HTMLButtonElement).click(); });

    // Défi 1 (texte): ر disponible, 2/3 masqués avant 1
    expect(document.querySelector('[data-testid="ts-choix-0-0"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="ts-choix-1-0"]')).toBeNull();
    click('[data-testid="ts-choix-0-0"]');
    click('[data-testid="ts-choix-1-0"]');
    click('[data-testid="ts-choix-2-0"]');
    expect(document.querySelector('[data-testid="ts-preview"]')?.textContent).toContain('نصّك العلمي الكامل');
    click('[data-testid="ts-compare-btn"]');
    expect(document.querySelector('[data-testid="ts-bareme"]')?.textContent).toContain('3.50');
    click('[data-testid="ts-next-btn"]');

    // Défi 2 (schéma): schéma 2 colonnes visible, choix corrects -> 2/2
    expect(document.querySelector('[data-testid="ts-schema-apercu"]')).toBeTruthy();
    click('[data-testid="ts-choix-0-0"]');
    click('[data-testid="ts-choix-1-0"]');
    click('[data-testid="ts-choix-2-0"]');
    click('[data-testid="ts-compare-btn"]');
    expect(document.querySelector('[data-testid="ts-bareme"]')?.textContent).toContain('2.00');
    click('[data-testid="ts-next-btn"]');

    // Défi 3 (correcteur): seg1+seg3 + note 1.00 -> قارن مع المصحّح الرسمي
    click('[data-testid="ts-seg-seg1"]');
    click('[data-testid="ts-seg-seg3"]');
    click('[data-testid="ts-note-1"]');
    click('[data-testid="ts-compare-btn"]');
    expect(document.querySelector('[data-testid="ts-grade-result"]')?.textContent).toContain('1.00');
    click('[data-testid="ts-next-btn"]');

    // Bonus ورقة وقلم
    expect(document.querySelector('[data-testid="ts-bonus-card"]')).toBeTruthy();
    click('[data-testid="ts-bonus-case-0"]');
    click('[data-testid="ts-bonus-reveal-btn"]');
    expect(document.querySelector('[data-testid="methodo-transfert-card"]')).toBeTruthy();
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
