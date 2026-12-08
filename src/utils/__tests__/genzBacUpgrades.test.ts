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
  analyserTexteScientifique,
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
  melangerDeterministe,
} from '../youtubeCompanion';
import { construireCartesExercice } from '../leconRapide';
import { LESSON_GOLD_SUMMARIES } from '../../data/lessonGoldSummaries';
import { QCM_LECONS } from '../../data/qcmLecons';
import { etatVierge } from '../../types';
import { xpDe } from '../xp';
import { calculerStatsMethodologieUnifiees } from '../statsMethodologieUnifiees';
import {
  construireVictoireBac,
  etiquetteImportanceBac,
  extraireTopManquants,
  surlignerSegmentsTexte,
} from '../pointsBacProteges';

describe('الوثائق المرسومة لمواضيع الباك (figuresSujets)', () => {
  it('توفّر وثائق أصلية لـ 16 موضوعًا رسميًا (2019-1 إلى 2026-2) وتُعيد قائمة فارغة لغير المصوّر', () => {
    expect(SUJETS_AVEC_FIGURES.length).toBeGreaterThanOrEqual(16);
    for (const sid of ['2026-1', '2026-2', '2025-1', '2025-2', '2024-1', '2024-2', '2023-1', '2023-2', '2021-1']) {
      expect(aDesFigures(sid)).toBe(true);
      expect(figuresDe(sid).length).toBeGreaterThanOrEqual(3);
    }
    for (const sid of ['2022-1', '2022-2', '2021-2', '2020-1', '2020-2', '2019-1', '2019-2']) {
      expect(aDesFigures(sid)).toBe(true);
      expect(figuresDe(sid).length).toBeGreaterThanOrEqual(2);
    }
    expect(figuresDe('2013-1')).toEqual([]);
    expect(Object.values(FIGURES_SUJETS).flat().length).toBeGreaterThanOrEqual(45);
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

describe('موجة P0 — الثقة والموثوقية العلمية (الوثائق، الخلط، المصحّح، عزل الوحدات)', () => {
  it('P0.1: كلّ وثائق الاستدلال في الوحدة 3 مطابقة تمامًا لأسئلتها دون تسريب SIRT1', () => {
    const sujet = composerExamenReadiness('unite', 'u3', { seed: 3 });
    const parId = Object.fromEntries(sujet.questionsRaisonnement.map((q) => [q.id, q]));
    expect(parId['rr-u3-1']?.schemaId).toBe('enzyme-vmax');
    expect(parId['rr-u3-2']?.schemaId).toBe('enzyme-mutation-catalyse');
    expect(parId['rr-u3-4']?.schemaId).toBe('enzyme-ph');
    expect(parId['rr-u3-4']?.figureCle).toBeUndefined();
    expect(CAS_ANALYSE_DOCUMENT[0].schemaId).toBe('enzyme-vmax');
  });

  it('P0.2: خلط الخيارات الحتمي يوزّع الإجابة الصحيحة بعدالة على كلّ المواضع حتى مع البذور الصغيرة', () => {
    const positions = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      const ordre = melangerDeterministe([0, 1, 2], seed);
      positions.add(ordre.indexOf(0));
    }
    expect(positions.has(0)).toBe(true);
    expect(positions.has(1)).toBe(true);
    expect(positions.has(2)).toBe(true);
  });

  it('P0.3: مصحّح النصّ العلمي لا يخلط «الإنزيم» مع «لأنّ» ولا يمنح التأيّن لمجرّد كلمة pH ويقيّم النص القصير الناقص بواقعية', () => {
    const sujetU3 = SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.id === 'ts-u3-enzymes')!;
    const essaiCourtIncomplet =
      'الإنزيم بروتين مهم في الخلية. فكيف يعمل الإنزيم وكيف تؤثّر درجة الحرارة والـ pH على نشاطه؟ ' +
      'يملك الإنزيم موقعًا فعّالًا يتكامل مع الركيزة لتشكيل معقّد ES عند شروط مثلى، وتتغيّر سرعة التفاعل بتغيّر درجة الحرارة والـ pH في الوسط. ' +
      'خلاصة: نشاط الإنزيم مرتبط بشروط الوسط المناسبة له.';

    const rapport = analyserTexteScientifique(essaiCourtIncomplet, sujetU3.concepts, {
      exigerStructureComplete: true,
    });
    expect(rapport.structure.connecteursTrouves).not.toContain('لأنّ');
    expect(rapport.concepts.find((c) => c.id === 'ph_ionisation')?.present).toBe(false);
    expect(rapport.concepts.find((c) => c.id === 'temp_haute')?.present).toBe(false);
    expect(rapport.concepts.find((c) => c.id === 'temp_basse')?.present).toBe(false);
    expect(rapport.noteEstimeeSur5).toBeLessThanOrEqual(2.75);

    // النموذج الكامل يبقى متينًا (≥ 4.25/5) لكلّ المواضيع الـ 18
    for (const s of SUJETS_TEXTE_SCIENTIFIQUE) {
      const rModele = analyserTexteScientifique(s.modeleComplet, s.concepts, {
        exigerStructureComplete: true,
      });
      expect(rModele.noteEstimeeSur5).toBeGreaterThanOrEqual(4.25);
      expect(rModele.structureComplete).toBe(true);
    }
  });

  it('P0.5: اختبار الوحدة 3 في الجاهزية (/20) لا يسرّب أسئلة وحدات أخرى في التمرين الثاني', () => {
    const interditsPourU3 = new Set(['rm-3', 'rm-6', 'rm-8', 'rm-9', 'rm-11', 'rm-13']);
    for (let seed = 1; seed <= 10; seed++) {
      const sujet = composerExamenReadiness('unite', 'u3', { seed });
      for (const q of sujet.questionsMethodologie) {
        expect(interditsPourU3.has(q.id)).toBe(false);
      }
    }
  });

  it('P0.6: الخطوة 2 في درس مفهوم الإنزيم لا تولّد سؤال «بعد خطوة» على تعريف ثابت، وشرح النوعية المزدوجة دقيق', () => {
    const lecon = LESSON_GOLD_SUMMARIES['phase3_chapitres_5_6_2'];
    const qcm = QCM_LECONS['phase3_chapitres_5_6_2'];
    const cartes = construireCartesExercice('phase3_chapitres_5_6_2', lecon, qcm);
    expect(cartes).toHaveLength(3);
    expect(cartes[0].question).not.toContain('الإنزيم بروتين يعمل كوسيط');
    expect(cartes[0].question).not.toContain('الموقع الفعال تجويف');
    expect(qcm.synthese?.explication).toContain('موقع تثبيت');
    expect(qcm.synthese?.explication).toContain('موقع تحفيز');
  });
});

describe('موجة P1 — توحيد العدادات والـ XP (النص العلمي، اليوتيوب، الجاهزية، السبرينت، المنهجية)', () => {
  it('P1.6: يحتسب xpDe النصوص العلمية ومرافق اليوتيوب واختبار الجاهزية وسبرينت 3 دقائق', () => {
    const vierge = etatVierge();
    expect(xpDe(vierge)).toBe(0);

    const enrichi = {
      ...vierge,
      textesScientifiques: {
        'ts-u3-enzymes': {
          dernierTexte: 'نص علمي متكامل',
          motsClesDetectes: 5,
          totalMotsCles: 6,
          structureOk: true,
          meilleurScore5: 4.5,
          tentatives: 1,
          majLe: '2026-12-06',
        },
      },
      youtubeChecks: [
        { date: '2026-12-06', uniteId: 'u3', score: 4, total: 5, verdict: 'solide' as const },
      ],
      examensReadiness: [
        {
          id: 'r1',
          date: '2026-12-06',
          portee: 'unite' as const,
          uniteId: 'u3',
          labelPortee: 'الوحدة 3',
          noteSur20: 14.5,
          details: { connaissance: 4, methodologie: 5, redaction: 5.5 },
          faiblesses: [],
        },
      ],
      sprints3Min: ['2026-12-06'],
    };

    // 25 (texte) + 20 (youtube) + 40 (readiness) + 15 (sprint3Min) = 100 XP
    expect(xpDe(enrichi)).toBe(100);
  });

  it('P1.6: عدّاد منهجية البوصلة الموحّد يطابق المجموع الكلّي لمسارات Methodologie ويكون 0 عند البداية', () => {
    const stats = calculerStatsMethodologieUnifiees();
    expect(stats.totalFaits).toBe(0);
    expect(stats.totalGlobal).toBeGreaterThanOrEqual(100);
  });
});

describe('موجة P2 — نقاط الباك المحميّة، تظليل «قبل ← بعد»، أهم خطوتين، وتسميات وزن الوحدات', () => {
  it('P2.1: يبني رسائل «نقاط الباك المحميّة» بواقعية لكل نشاط منجز', () => {
    const vTexte = construireVictoireBac({
      type: 'texte',
      noteSur5: 4.25,
      structureOk: true,
      presents: 6,
      total: 6,
    });
    expect(vTexte.pointsTexte).toContain('+1.25 ن');
    expect(vTexte.detail).toContain('4.25 / 5');

    const vYt = construireVictoireBac({
      type: 'youtube',
      score: 4,
      total: 5,
      uniteTitre: 'النشاط الإنزيمي',
    });
    expect(vYt.pointsTexte).toContain('+0.75 ن');
    expect(vYt.detail).toContain('النشاط الإنزيمي');

    const vDemain = construireVictoireBac({
      type: 'examenDemain',
      pourcent: 78,
      titreAr: 'الوحدة 3',
    });
    expect(vDemain.pointsTexte).toContain('+1 ن');
  });

  it('P2.2: يظلّل الكلمات العلمية العربية والرموز اللاتينية داخل نصّ التلميذ دون تغيير الحروف الأصلية', () => {
    const texte = 'يملك الإنزيم موقعًا فعّالًا يتكامل مع الركيزة لتشكيل معقد ES وإنتاج ATP.';
    const segs = surlignerSegmentsTexte(texte, ['الموقع الفعال', 'تكامل فراغي', 'ES', 'ATP']);
    // إعادة تركيب المقاطع تطابق النص الأصلي حرفًا بحرف
    expect(segs.map((s) => s.texte).join('')).toBe(texte);
    const surlignes = segs.filter((s) => s.surligne).map((s) => s.texte);
    expect(surlignes.some((t) => t.includes('موقعًا فعّالًا'))).toBe(true);
    expect(surlignes.some((t) => t.includes('يتكامل'))).toBe(true);
    expect(surlignes).toContain('ES');
    expect(surlignes).toContain('ATP');
  });

  it('P2.2: يستخرج بحدّ أقصى أهمّ خطوتين لرفع النقطة فورًا عند غياب المشكل أو المفاهيم', () => {
    const sujetU3 = SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.id === 'ts-u3-enzymes')!;
    const rapport = analyserTexteScientifique(
      'الإنزيم بروتين مهم في الخلية يتكامل مع الركيزة في الموقع الفعال فقط.',
      sujetU3.concepts,
      { exigerStructureComplete: true },
    );
    const top = extraireTopManquants(rapport);
    expect(top.length).toBe(2);
    expect(top[0].gainPoints).toMatch(/^\+0\.(5|75) ن$/);
  });

  it('P2.4: يعطي تسميات واضحة لثقل كل وحدة في الباك بدل النجوم الغامضة وحدها', () => {
    expect(etiquetteImportanceBac(5)).toBe('تطيح بزاف في الباك');
    expect(etiquetteImportanceBac(4)).toBe('مهمّة جدًّا للباك');
    expect(etiquetteImportanceBac(3)).toBe('أساسية في الباك');
    expect(etiquetteImportanceBac(2)).toBe('مطلوبة في البرنامج');
  });
});
