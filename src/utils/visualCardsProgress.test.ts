// @vitest-environment jsdom
import { describe, expect, it, beforeEach } from 'vitest';
import {
  VISUAL_CARDS_STORAGE_KEY,
  compterARevoir,
  compterMaitrisees,
  enregistrerStatutCarte,
  filtrerCartesARevoir,
  filtrerCartesRecherche,
  lireProgressionCartes,
  regrouperCartesParLecon,
} from './visualCardsProgress';
import { MINDMAP_INFOGRAPHIES } from '../data/mindmapInfographies';
import { UNITE_PAR_ID } from '../data/programme';

const numeroUniteParId = Object.fromEntries(
  Object.entries(UNITE_PAR_ID).map(([id, u]) => [id, u.numero]),
);

describe('visualCardsProgress', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('يتسامح مع غياب البيانات أو JSON التالف أو البنية غير الصالحة', () => {
    expect(lireProgressionCartes()).toEqual({});

    window.localStorage.setItem(VISUAL_CARDS_STORAGE_KEY, '{not-json');
    expect(lireProgressionCartes()).toEqual({});

    window.localStorage.setItem(VISUAL_CARDS_STORAGE_KEY, JSON.stringify(['bad']));
    expect(lireProgressionCartes()).toEqual({});

    window.localStorage.setItem(
      VISUAL_CARDS_STORAGE_KEY,
      JSON.stringify({
        ok: { status: 'mastered', updatedAt: 123 },
        badStatus: { status: 'unknown', updatedAt: 456 },
        badType: 'mastered',
      }),
    );
    expect(lireProgressionCartes()).toEqual({
      ok: { status: 'mastered', updatedAt: 123 },
    });
  });

  it('يحفظ حالتَي mastered و review في المفتاح المعزول ويحسب العدّادات', () => {
    const u1 = MINDMAP_INFOGRAPHIES.filter((c) => c.uniteId === 'u1');
    const c1 = u1[0];
    const c2 = u1[1];
    const c3 = u1[2];

    enregistrerStatutCarte(c1.id, 'mastered', undefined, 1000);
    enregistrerStatutCarte(c2.id, 'review', undefined, 2000);
    const etat = enregistrerStatutCarte(c3.id, 'mastered', undefined, 3000);

    expect(lireProgressionCartes()).toEqual({
      [c1.id]: { status: 'mastered', updatedAt: 1000 },
      [c2.id]: { status: 'review', updatedAt: 2000 },
      [c3.id]: { status: 'mastered', updatedAt: 3000 },
    });
    expect(compterMaitrisees(etat, u1)).toBe(2);
    expect(compterARevoir(etat, u1)).toBe(1);
    expect(filtrerCartesARevoir(etat, u1).map((c) => c.id)).toEqual([c2.id]);
  });

  it('يصفّي البطاقات فورًا بالكلمات العلمية أو رقم الوحدة', () => {
    const resTranscription = filtrerCartesRecherche(
      MINDMAP_INFOGRAPHIES,
      'الاستنساخ',
      numeroUniteParId,
    );
    expect(resTranscription.length).toBeGreaterThan(0);
    expect(resTranscription.some((c) => c.lessonId === 'lecon_transcription')).toBe(true);

    const resAtp = filtrerCartesRecherche(MINDMAP_INFOGRAPHIES, 'ATP', numeroUniteParId);
    expect(resAtp.length).toBeGreaterThan(0);

    const resSubduction = filtrerCartesRecherche(MINDMAP_INFOGRAPHIES, 'غوص', numeroUniteParId);
    expect(resSubduction.some((c) => c.uniteId === 'u9')).toBe(true);

    const resU1 = filtrerCartesRecherche(MINDMAP_INFOGRAPHIES, 'و1', numeroUniteParId);
    expect(resU1.every((c) => c.uniteId === 'u1')).toBe(true);
    expect(resU1).toHaveLength(5);
  });

  it('يجمّع البطاقات المتعددة لنفس الدرس مع الحفاظ على الترتيب', () => {
    const sample = [
      { ...MINDMAP_INFOGRAPHIES[0], id: 'a1', lessonId: 'l1' },
      { ...MINDMAP_INFOGRAPHIES[1], id: 'a2', lessonId: 'l1' },
      { ...MINDMAP_INFOGRAPHIES[2], id: 'b1', lessonId: 'l2' },
    ];
    const groupes = regrouperCartesParLecon(sample);
    expect(groupes).toHaveLength(2);
    expect(groupes[0].items.map((i) => i.id)).toEqual(['a1', 'a2']);
    expect(groupes[1].items.map((i) => i.id)).toEqual(['b1']);
  });
});
