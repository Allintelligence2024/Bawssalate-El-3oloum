// @vitest-environment jsdom
// Architecture d'annotation (Étape 0) + Lot E1 (Spotlight + Flashcards → errorSrs + Mourchid progressif).

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LegendeAnnotations, SchemaAnnoteBloc, VisuelAnnote } from '../SchemaAnnote';
import Mourchid, { parseAssistantMessage } from '../Mourchid';
import { ILLUSTRATIONS_LECONS, type IllustrationLecon } from '../../data/illustrationsLecons';
import { SCHEMAS_SVT } from '../../data/schemasSvt';
import { ERROR_SRS_KEY, loadErrorSrs } from '../../utils/errorSrs';
import { migrerEtat } from '../../utils/etat';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let racine: Root | null = null;
let hote: HTMLDivElement | null = null;

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollIntoView = () => {};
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

const avecAnnotations = (fichier: string): IllustrationLecon => {
  const entree = ILLUSTRATIONS_LECONS.find((i) => i.fichier === fichier);
  if (!entree) throw new Error(`illustration absente du registre : ${fichier}`);
  return entree;
};

describe('VisuelAnnote — image muette + pastilles numérotées', () => {
  it('pose une pastille par annotation, aux coordonnées du registre', async () => {
    const illustration = avecAnnotations('u3-specificite.webp');
    const zone = await rendre(<VisuelAnnote illustration={illustration} />);

    const pastilles = [...zone.querySelectorAll('button[style], span[style]')].filter((s) =>
      /left:\s*[\d.]+%/.test(s.getAttribute('style') ?? ''),
    );
    expect(pastilles).toHaveLength(illustration.annotations!.length);

    illustration.annotations!.forEach((a, index) => {
      const style = pastilles[index].getAttribute('style') ?? '';
      expect(style).toContain(`left: ${a.x}%`);
      expect(style).toContain(`top: ${a.y}%`);
      expect(pastilles[index].textContent).toBe(String(a.num));
    });
  });

  it('garde l’image en chargement différé, dimensionnée et décrite en arabe', async () => {
    const illustration = avecAnnotations('u1-traduction.webp');
    const zone = await rendre(<VisuelAnnote illustration={illustration} />);
    const img = zone.querySelector('img')!;
    expect(img.getAttribute('src')).toContain('u1-traduction.webp');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('width')).toBe(String(illustration.largeur));
    expect(img.getAttribute('height')).toBe(String(illustration.hauteur));
    expect(img.getAttribute('alt')).toBe(illustration.altAr);
    expect(img.parentElement!.querySelector('span[aria-hidden="true"]')).not.toBeNull();
  });

  it('sert tous les schémas migrés vers WebP muette (même contrat, autre fichier)', async () => {
    const zone = await rendre(<VisuelAnnote illustration={avecAnnotations('u11-migmatite.webp')} />);
    expect(zone.querySelector('img')!.getAttribute('src')).toMatch(/u11-migmatite\.webp$/);
  });
});

describe('LegendeAnnotations — la parole arabe est dans l’application', () => {
  it('affiche les 8 légendes de u1-traduction dans l’ordre, en RTL', async () => {
    const illustration = avecAnnotations('u1-traduction.webp');
    const zone = await rendre(<LegendeAnnotations illustration={illustration} />);
    const liste = zone.querySelector('ol')!;
    expect(liste.getAttribute('dir')).toBe('rtl');
    expect(liste.getAttribute('aria-label')).toBe('مفتاح المخطط');
    const items = [...liste.querySelectorAll('li')];
    expect(items).toHaveLength(illustration.annotations!.length);
    items.forEach((li, index) => {
      const a = illustration.annotations![index];
      expect(li.textContent).toContain(String(a.num));
      expect(li.textContent).toContain(a.labelAr);
      if (a.detailAr) expect(li.textContent).toContain(a.detailAr);
    });
  });

  it('rend toutes les légendes des 16 schémas sans exception', async () => {
    for (const illustration of SCHEMAS_SVT) {
      expect(illustration.annotations!.length).toBeGreaterThan(0);
      const zone = await rendre(<LegendeAnnotations illustration={illustration} />);
      const items = [...zone.querySelectorAll('li')];
      expect(items, illustration.fichier).toHaveLength(illustration.annotations!.length);
      for (const a of illustration.annotations!) {
        expect(items.some((li) => li.textContent?.includes(a.labelAr)), `${illustration.fichier} #${a.num}`).toBe(true);
      }
      act(() => racine?.unmount());
      hote?.remove();
      racine = null;
      hote = null;
    }
  });

  it('ne rend rien pour un visuel sans annotation (les 21 WebP du manuel)', async () => {
    const legacy = ILLUSTRATIONS_LECONS.find((i) => i.typeVisuel === 'webp_legacy')!;
    const zone = await rendre(<LegendeAnnotations illustration={legacy} />);
    expect(zone.innerHTML).toBe('');
  });
});

describe('SchemaAnnoteBloc — Lot E1-A Spotlight & Flashcards → errorSrs', () => {
  const illustration = avecAnnotations('u3-ph.webp');
  const sorted = [...illustration.annotations!].sort((a, b) => a.num - b.num);

  it('mode استكشف : affiche 1 seule carte Spotlight, navigation السابق/التالي, pastille et toggle كلّ البيانات', async () => {
    const zone = await rendre(<SchemaAnnoteBloc illustration={illustration} unitId="u3" />);

    const card = zone.querySelector('[data-testid="schema-spotlight-card"]')!;
    expect(card).not.toBeNull();
    expect(card.textContent).toContain(`البيان 1 من ${sorted.length}`);
    expect(card.textContent).toContain(sorted[0].labelAr);
    // La liste complète est repliée par défaut
    expect(zone.querySelector('ol[aria-label="مفتاح المخطط"]')).toBeNull();

    // Navigation التالي ←
    const btnNext = [...card.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('التالي'))!;
    await act(async () => btnNext.click());
    expect(card.textContent).toContain(`البيان 2 من ${sorted.length}`);
    expect(card.textContent).toContain(sorted[1].labelAr);

    // Navigation → السابق
    const btnPrev = [...card.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('السابق'))!;
    await act(async () => btnPrev.click());
    expect(card.textContent).toContain(`البيان 1 من ${sorted.length}`);

    // Clic sur pastille numéro 3
    if (sorted.length >= 3) {
      const pastille3 = zone.querySelector(`button[aria-label="عرض البيان رقم ${sorted[2].num}"]`)!;
      await act(async () => (pastille3 as HTMLButtonElement).click());
      expect(card.textContent).toContain(sorted[2].labelAr);
    }

    // Toggle عرض كلّ البيانات
    const toggleAll = zone.querySelector('[data-testid="schema-toggle-all"]') as HTMLButtonElement;
    expect(toggleAll.getAttribute('aria-expanded')).toBe('false');
    await act(async () => toggleAll.click());
    expect(toggleAll.getAttribute('aria-expanded')).toBe('true');
    expect(zone.querySelectorAll('ol[aria-label="مفتاح المخطط"] li')).toHaveLength(sorted.length);
  });

  it('mode اختبر نفسك (بطاقات) : cache la réponse, enregistre dans errorSrs sur oubli, et rejoue uniquement les oublis', async () => {
    const zone = await rendre(<SchemaAnnoteBloc illustration={illustration} unitId="u3" />);

    const quizTab = zone.querySelector('[data-testid="schema-mode-quiz"]') as HTMLButtonElement;
    await act(async () => quizTab.click());

    // Avant révélation, la légende est masquée et la réponse n'apparaît pas
    const card = zone.querySelector('[data-testid="schema-flashcard"]')!;
    expect(card.textContent).toContain(`ما اسم البيان رقم ${sorted[0].num}؟`);
    expect(card.textContent).not.toContain(sorted[0].labelAr);
    expect(zone.querySelector('ol[aria-label="مفتاح المخطط"]')).toBeNull();

    // Révéler puis marquer « ما عرفتهاش » sur le 1er item
    const revealBtn = zone.querySelector('[data-testid="schema-reveal-btn"]') as HTMLButtonElement;
    await act(async () => revealBtn.click());
    expect(card.textContent).toContain(sorted[0].labelAr);

    const forgotBtn = zone.querySelector('[data-testid="schema-forgot-btn"]') as HTMLButtonElement;
    await act(async () => forgotBtn.click());

    // Vérification stricte dans localStorage / errorSrs
    const saved = loadErrorSrs();
    expect(saved).toHaveLength(1);
    expect(saved[0].id).toBe(`schema:${illustration.id}:item-${sorted[0].num}`);
    expect(saved[0].unitId).toBe('u3');
    expect(saved[0].options).toHaveLength(3);
    expect(new Set(saved[0].options).size).toBe(3);
    expect(saved[0].options[saved[0].correctIndex]).toBe(sorted[0].labelAr);
    expect(localStorage.getItem(ERROR_SRS_KEY)).not.toBeNull();

    // Terminer le reste des cartes avec « عرفتها »
    for (let i = 1; i < sorted.length; i++) {
      await act(async () => (zone.querySelector('[data-testid="schema-reveal-btn"]') as HTMLButtonElement).click());
      await act(async () => (zone.querySelector('[data-testid="schema-know-btn"]') as HTMLButtonElement).click());
    }

    // Écran bilan
    const summary = zone.querySelector('[data-testid="schema-quiz-summary"]')!;
    expect(summary).not.toBeNull();
    expect(summary.textContent).toContain(`تعرّفت على ${sorted.length - 1} من ${sorted.length} بيانات`);
    expect(summary.textContent).toContain('سُجّل 1 في «الذاكرة والفخاخ»');

    // Relancer uniquement les oublis (1 seule carte)
    const retryMissedBtn = [...summary.querySelectorAll('button')].find((b) =>
      (b.textContent ?? '').includes('أعد مراجعة البيانات اللي نسيتها'),
    )!;
    await act(async () => retryMissedBtn.click());
    const retryCard = zone.querySelector('[data-testid="schema-flashcard"]')!;
    expect(retryCard.textContent).toContain('البطاقة 1 من 1');
    expect(retryCard.textContent).toContain(`ما اسم البيان رقم ${sorted[0].num}؟`);
  });

  it('pose le calque de coordonnées en dir="ltr" (placement prévisible sous RTL)', async () => {
    const zone = await rendre(<SchemaAnnoteBloc illustration={illustration} />);
    const calque = zone.querySelector('span[aria-hidden="true"]')!;
    expect(calque.getAttribute('dir')).toBe('ltr');
  });

  it('ne casse pas l’image seule (sans annotations) — les 21 WebP du manuel', async () => {
    const legacy = ILLUSTRATIONS_LECONS.find((i) => i.typeVisuel === 'webp_legacy')!;
    const zone = await rendre(<SchemaAnnoteBloc illustration={legacy} />);
    expect(zone.querySelector('img')).not.toBeNull();
    expect(zone.querySelector('button')).toBeNull();
  });
});

describe('Mourchid — Lot E1-B réponses progressives', () => {
  it('parseAssistantMessage découpe proprement الدليل الوثائقي et خطأ يجب تجنّبه', () => {
    const texte = [
      'مراحل الترجمة',
      'الإشكالية: كيف تُترجم الرسالة الوراثية؟',
      '1. الانطلاق',
      '2. الاستطالة',
      'الدليل الوثائقي: تجربة نيرنبرغ حول الشفرة الوراثية.',
      'خطأ يجب تجنّبه: الخلط بين الاستنساخ والترجمة.',
    ].join('\n');

    const parsed = parseAssistantMessage(texte);
    expect(parsed.mainText).toContain('1. الانطلاق');
    expect(parsed.mainText).not.toContain('نيرنبرغ');
    expect(parsed.evidenceText).toContain('نيرنبرغ');
    expect(parsed.trapText).toContain('الخلط بين الاستنساخ والترجمة');
  });

  it('replie les blocs secondaires par défaut dans Mourchid et les déplie au clic sur les chips', async () => {
    const zone = await rendre(
      <Mourchid
        etat={migrerEtat({})}
        questionInitiale="اشرح لي درس مراحل الترجمة"
        onAller={() => {}}
        onFermer={() => {}}
      />,
    );

    const submitBtn = zone.querySelector('button[type="submit"]') as HTMLButtonElement;
    await act(async () => submitBtn.click());

    const evBtn = zone.querySelector('[data-testid="chat-toggle-evidence"]') as HTMLButtonElement | null;
    const trapBtn = zone.querySelector('[data-testid="chat-toggle-trap"]') as HTMLButtonElement | null;

    expect(evBtn || trapBtn).not.toBeNull();
    if (evBtn) {
      expect(zone.querySelector('[data-testid="chat-evidence-panel"]')).toBeNull();
      await act(async () => evBtn.click());
      expect(zone.querySelector('[data-testid="chat-evidence-panel"]')).not.toBeNull();
    }
    if (trapBtn) {
      expect(zone.querySelector('[data-testid="chat-trap-panel"]')).toBeNull();
      await act(async () => trapBtn.click());
      expect(zone.querySelector('[data-testid="chat-trap-panel"]')).not.toBeNull();
    }
  });
});
