// src/utils/__tests__/genzBacUpgrades.test.ts
// اختبارات شاملة لترقيات تجربة البكالوريا (الوثائق المرسومة، مرافق اليوتيوب المتجدّد،
// اختبار الجاهزية بوثائق SVG وتغطية u1-u11، باني الـ 18 نصًّا ومختبر تحليل الوثيقة،
// تحدّي الأصدقاء دون إنترنت، ووضع فرض غدوة 45 د).

import { describe, expect, it } from 'vitest';
import { UNITES } from '../../data/programme';
import {
  aDesFigures,
  FIGURES_SUJETS,
  figuresDe,
  SUJETS_AVEC_FIGURES,
} from '../../data/figuresSujets';
import {
  SUJETS_TEXTE_SCIENTIFIQUE,
  sujetsTexteDeUnite,
  sujetTexteParUnite,
} from '../../data/textesScientifiques';
import {
  CAS_ANALYSE_DOCUMENT,
  evaluerAnalyseDocument,
} from '../analyseTexteScientifique';
import {
  decoderDefiDepuisSearch,
  encoderLienDefi,
  messagePartageDefi,
} from '../defiPartage';
import { composerPlanExamenDemain } from '../examenDemain';
import { composerExamenReadiness } from '../readinessEngine';
import {
  composerYoutubeCheck,
  leconsDisponiblesYoutube,
} from '../youtubeCompanion';

describe('الوثائق المرسومة لمواضيع الباك (figuresSujets)', () => {
  it('توفّر وثائق أصلية لـ 30 موضوعًا رسميًّا تشمل جميع مواضيع 2013–2026 بالكامل', () => {
    expect(SUJETS_AVEC_FIGURES.length).toBe(30);
    for (const sid of ['2026-1', '2026-2', '2025-1', '2025-2', '2022-1', '2019-1', '2017x-1', '2013-1', '2013-2']) {
      expect(aDesFigures(sid)).toBe(true);
      expect(figuresDe(sid).length).toBeGreaterThanOrEqual(3);
    }
    expect(figuresDe('1999-1')).toEqual([]);
    expect(Object.values(FIGURES_SUJETS).flat().length).toBeGreaterThanOrEqual(100);
  });
});

describe('مرافق اليوتيوب (5 د) — التدوير، تخصيص الدروس، وفخاخ كل الوحدات', () => {
  it('يعمل على جميع الوحدات u1..u11 بدون أي مشتّتات هزلية', () => {
    for (const u of UNITES) {
      const s = composerYoutubeCheck(u.id, { seed: 42 });
      expect(s.questions).toHaveLength(5);
      expect(s.uniteId).toBe(u.id);
      for (const q of s.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        for (const opt of q.options) {
          expect(opt).not.toContain('رسم خريطة العالم');
          expect(opt).not.toContain('كتابة قصّة');
        }
      }
    }
  });

  it('يدوّر الأسئلة عند تغيير البذرة وتمرير dejaVus في الوحدة الثالثة', () => {
    const s1 = composerYoutubeCheck('u3', { seed: 101 });
    const vus = s1.questions.map((q) => q.id);
    const s2 = composerYoutubeCheck('u3', { seed: 202, dejaVus: vus });
    const ids1 = new Set(s1.questions.map((q) => q.id));
    const nouveaux = s2.questions.filter((q) => !ids1.has(q.id));
    expect(nouveaux.length).toBeGreaterThanOrEqual(2);
  });

  it('يدعم تخصيص الاختبار حسب درس/فيديو محدّد داخل الوحدة', () => {
    const leconsU3 = leconsDisponiblesYoutube('u3');
    expect(leconsU3.length).toBeGreaterThanOrEqual(2);
    const s = composerYoutubeCheck('u3', { lessonId: leconsU3[0].id, seed: 7 });
    expect(s.lessonId).toBe(leconsU3[0].id);
    expect(s.lessonTitre).toBe(leconsU3[0].titre);
    expect(s.questions).toHaveLength(5);
  });

  it('يعيد نفس الـ 5 أسئلة بالضبط عند نفس البذرة (شرط تحدّي الأصدقاء)', () => {
    const a = composerYoutubeCheck('u4', { seed: 4821 });
    const b = composerYoutubeCheck('u4', { seed: 4821 });
    expect(a.questions.map((q) => q.id)).toEqual(b.questions.map((q) => q.id));
  });
});

describe('اختبار جاهزية الباك (/20) — عزل الوحدات u1..u11 والوثائق المرسومة', () => {
  it('لا يسرّب أسئلة u1 عند اختبار وحدة u3 أو u6 أو u7 أو u9 أو u10 أو u11', () => {
    for (const uid of ['u3', 'u4', 'u5', 'u6', 'u7', 'u9', 'u10', 'u11']) {
      const sujet = composerExamenReadiness('unite', uid, { seed: 11 });
      expect(sujet.questionsConnaissance).toHaveLength(3);
      expect(sujet.questionsMethodologie).toHaveLength(7);
      expect(sujet.questionsRaisonnement).toHaveLength(4);
      // كل أسئلة الاستدلال الأربعة تابعة للوحدة المختارة نفسها
      for (const q of sujet.questionsRaisonnement) {
        expect(q.id.startsWith(`rr-${uid}-`)).toBe(true);
      }
      // يوجد على الأقل وثيقتان SVG مرسومتان في التمرين 2 والتمرين 3
      const nbDocs = [...sujet.questionsMethodologie, ...sujet.questionsRaisonnement].filter(
        (q) => Boolean(q.schemaId || q.figureCle),
      ).length;
      expect(nbDocs).toBeGreaterThanOrEqual(2);
    }
  });

  it('يدوّر أسئلة التمرين الثاني (المنهجية) بين المحاولة الأولى والثانية', () => {
    const e1 = composerExamenReadiness('unite', 'u3', { seed: 1 });
    const dejaVus = e1.questionsMethodologie.map((q) => q.id);
    const e2 = composerExamenReadiness('unite', 'u3', { seed: 2, dejaVus });
    const ids1 = new Set(dejaVus);
    const nouveaux = e2.questionsMethodologie.filter((q) => !ids1.has(q.id));
    expect(nouveaux.length).toBeGreaterThanOrEqual(5);
  });
});

describe('باني النص العلمي (18 موضوعًا) ومختبر تحليل الوثيقة والفرضية', () => {
  it('يغطّي ≥ 18 نصًّا علميًّا تشمل u1..u7 و u9..u11', () => {
    expect(SUJETS_TEXTE_SCIENTIFIQUE.length).toBeGreaterThanOrEqual(18);
    for (const uid of ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u9', 'u10', 'u11']) {
      expect(sujetsTexteDeUnite(uid).length).toBeGreaterThanOrEqual(1);
      expect(sujetTexteParUnite(uid).uniteId).toBe(uid);
    }
  });

  it('يميّز في مختبر تحليل الوثيقة بين تحليل منهجي مضبوط (وثيقة+قيم+شاهد+استنتاج+فرضية) وتحليل سطحي', () => {
    expect(CAS_ANALYSE_DOCUMENT.length).toBeGreaterThanOrEqual(4);
    const cas = CAS_ANALYSE_DOCUMENT[0]; // إنزيم + مثبط
    const bonTexte =
      'تمثّل الوثيقة تغيّر السرعة الابتدائية للتفاعل الإنزيمي بدلالة تركيز الركيزة (S) في الشاهد وبوجود المثبّط. ' +
      'عند غياب المثبّط (الشاهد) تزداد السرعة لتبلغ Vmax = 100% عند 20 mM، بينما بوجود المثبّط تنخفض السرعة الابتدائية عند التراكيز المنخفضة لكنها تبلغ نفس Vmax = 100% عند 100 mM. ' +
      'نستنتج أنّه تثبيط تنافسي يزول بزيادة تركيز الركيزة. ' +
      'الفرضية المقترحة: يرتبط المثبّط على مستوى الموقع الفعّال للإنزيم بفضل تماثل بنيوي مع الركيزة مما يمنع تشكّل المعقّد إنزيم-ركيزة (ES).';
    const faibleTexte = 'الإنزيم مهم في الجسم ويقوم بعمله.';

    const repBon = evaluerAnalyseDocument(bonTexte, cas);
    const repFaible = evaluerAnalyseDocument(faibleTexte, cas);

    expect(repBon.noteSur3).toBeGreaterThanOrEqual(2.5);
    expect(repBon.criteres.every((c) => c.ok)).toBe(true);
    expect(repFaible.noteSur3).toBeLessThanOrEqual(1);
  });
});

describe('تحدّي الأصدقاء دون إنترنت (defiPartage)', () => {
  it('يرمّز ويفكّ ترميز رابط التحدّي بدقّة ويرفض الروابط غير الصالحة', () => {
    const lien = encoderLienDefi('https://bousala.dz/', {
      uniteId: 'u3',
      seed: 4821,
      scoreAmi: 4,
      totalAmi: 5,
    });
    const url = new URL(lien);
    const decode = decoderDefiDepuisSearch(url.search);
    expect(decode).not.toBeNull();
    expect(decode?.uniteId).toBe('u3');
    expect(decode?.seed).toBe(4821);
    expect(decode?.scoreAmi).toBe(4);
    expect(decode?.totalAmi).toBe(5);
    expect(messagePartageDefi('النشاط الإنزيمي', 4, 5, lien)).toContain('4/5');
    expect(decoderDefiDepuisSearch('?challenge=invalid-xyz')).toBeNull();
    expect(decoderDefiDepuisSearch('?challenge=u99-1234')).toBeNull();
  });
});

describe('وضع «عندي فرض / اختبار غدوة (45 دقيقة إنقاذ)»', () => {
  it('يبني خطة إنقاذ كاملة لوحدة واحدة أو وحدتين (5 فخاخ + 3 وثائق SVG + نص علمي + ورقة نجاة)', () => {
    const plan1 = composerPlanExamenDemain(['u3'], 9);
    expect(plan1.uniteIds).toEqual(['u3']);
    expect(plan1.questionsPieges).toHaveLength(5);
    expect(plan1.questionsDocuments).toHaveLength(3);
    expect(plan1.questionsDocuments.some((q) => Boolean(q.schemaId || q.figureCle))).toBe(true);
    expect(plan1.sujetTexte.uniteId).toBe('u3');
    expect(plan1.piegesARelireMatin.length).toBeGreaterThanOrEqual(2);

    const plan2 = composerPlanExamenDemain(['u3', 'u4'], 12);
    expect(plan2.uniteIds).toEqual(['u3', 'u4']);
    expect(plan2.questionsPieges).toHaveLength(5);
    expect(plan2.questionsDocuments).toHaveLength(3);
    expect(plan2.piegesARelireMatin.length).toBeGreaterThanOrEqual(4);
  });
});
