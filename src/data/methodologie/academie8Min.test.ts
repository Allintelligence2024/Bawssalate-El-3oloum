// اختبارات وحدة نقية لبيانات أكاديمية 10 دقائق (مضادّة للحظّ) + مصفوفة GPS + المخزن الموحّد (`kunz_methodo_v3`).

import { describe, expect, it } from 'vitest';
import {
  CARTES_3_POCHES,
  COPIES_STYLO_ROUGE,
  DATA_TEXTE_ET_SCHEMA,
  DEFIS_POCHES_V2,
  DEFIS_TEXTE_SCHEMA_V2,
  ENQUETE_DEFIS,
  GPS_DOCUMENTS,
  GPS_VERBES,
  GRAPH_DEFIS,
  MOULES_SQUELETTE_3_UNITES,
  POCHES_META,
  QCM_PIEGES_CONSIGNES,
  construireCarteGps,
  genererQuestionsRapidesAcademie,
  gpsDocEstValidePourVerbe,
} from './academie8Min';
import {
  TOTAL_ACADEMIE,
  calculerPointsEssai,
  calculerProgressionAcademie,
  calculerRatioEssai,
  etatMethodoVierge,
  marquerCartePochePure,
  marquerCopieStyloPure,
  marquerEtapeTexteSchemaPure,
  marquerTourSquelettePure,
} from '../../utils/methodoStore';

function compterMots(texte: string): number {
  return texte.trim().split(/\s+/).filter(Boolean).length;
}

describe('academie8Min — données et invariants pédagogiques (10 min · anti-hasard)', () => {
  it('Module 1 (3 Poches) : 8 consignes + 2 QCM multi-choix à nombre inconnu, <= 65 mots', () => {
    expect(CARTES_3_POCHES.length).toBe(8);
    const cameleons = CARTES_3_POCHES.filter((c) => c.estCameleon);
    expect(cameleons.length).toBeGreaterThanOrEqual(3);

    for (const c of CARTES_3_POCHES) {
      expect(c.consigne).toContain(c.declencheur);
      expect(c.whyAr).toContain('0.50');
      expect(compterMots(`${c.consigne} ${c.whyAr}`)).toBeLessThanOrEqual(65);
      // التحقّق من عدم حرق اسم الجيب الصحيح في رسائل الخطأ المبكّرة
      const nomBonnePoche = POCHES_META[c.poche].titre;
      for (const pid of ['oeil', 'cerveau', 'avocat'] as const) {
        if (pid === c.poche) continue;
        const msg = c.whyWrongByPoche[pid];
        expect(msg).toBeTruthy();
        expect(msg).not.toContain(nomBonnePoche);
      }
    }

    expect(QCM_PIEGES_CONSIGNES.length).toBe(2);
    for (const q of QCM_PIEGES_CONSIGNES) {
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      expect(q.options.length).toBeLessThanOrEqual(5);
      const nbVraies = q.options.filter((o) => o.valide).length;
      expect(nbVraies).toBeGreaterThanOrEqual(2);
      expect(nbVraies).toBeLessThanOrEqual(3);
      expect(compterMots(`${q.question} ${q.whyAr}`)).toBeLessThanOrEqual(65);
    }
  });

  it('Module 2 (Squelette 3 Unités) : 3 moules (dont استدلال علمي) × 3 tours (u3 → u4 → u6 mémoire)', () => {
    expect(MOULES_SQUELETTE_3_UNITES.length).toBe(3);
    expect(MOULES_SQUELETTE_3_UNITES.map((m) => m.id)).toEqual([
      'analyse_doc',
      'complexe_validation',
      'raisonnement_scientifique',
    ]);

    for (const moule of MOULES_SQUELETTE_3_UNITES) {
      expect(moule.casesTitres.length).toBe(3);
      expect(moule.tours.length).toBe(3);
      expect(moule.tours[0].uniteId).toBe('u3');
      expect(moule.tours[1].uniteId).toBe('u4');
      expect(moule.tours[2].uniteId).toBe('u6');
      expect(moule.tours[0].defiMemoire).toBe(false);
      expect(moule.tours[1].defiMemoire).toBe(false);
      expect(moule.tours[2].defiMemoire).toBe(true);

      for (const tour of moule.tours) {
        const valides = tour.briques.filter((b) => b.slotCible !== null);
        const pieges = tour.briques.filter((b) => b.slotCible === null);
        expect(valides.length).toBe(3);
        expect(pieges.length).toBe(2);
        expect(valides.map((b) => b.slotCible).sort()).toEqual([0, 1, 2]);
      }
    }
  });

  it('Module 3 (Stylo Rouge) : 4 mini-copies avec exactement 2 segments fautifs × 3 options ONEC', () => {
    expect(COPIES_STYLO_ROUGE.length).toBe(4);
    for (const copie of COPIES_STYLO_ROUGE) {
      const fautifs = copie.segments.filter((s) => s.fautif);
      const sains = copie.segments.filter((s) => !s.fautif);
      expect(fautifs.length).toBe(2);
      expect(sains.length).toBeGreaterThanOrEqual(2);
      for (const seg of fautifs) {
        expect(seg.options?.length).toBe(3);
        expect(seg.bonneIndex).toBeDefined();
      }
      const texteComplet = copie.segments.map((s) => s.texte).join(' ');
      expect(compterMots(`${copie.consigne} ${texteComplet}`)).toBeLessThanOrEqual(65);
    }
  });

  it('Module 4 (Texte & Schéma) : verrou intro multi-choix, 5 briques + 2 pièges, cloze H₂N–CH(R)–COOH et Miroir avec flèches ✕', () => {
    const { texte, schema } = DATA_TEXTE_ET_SCHEMA;
    expect(texte.verrouIntro.options.length).toBe(5);
    expect(texte.verrouIntro.options.filter((o) => o.valide).length).toBe(3);

    const validesDev = texte.devBriques.filter((b) => b.ordreCible !== null);
    const piegesDev = texte.devBriques.filter((b) => b.ordreCible === null);
    expect(validesDev.length).toBe(5);
    expect(piegesDev.length).toBe(2);
    expect(validesDev.map((b) => b.ordreCible).sort()).toEqual([0, 1, 2, 3, 4]);

    expect(texte.clozeBonnes.length).toBe(4);
    expect(texte.clozeSegments.length).toBe(5);
    expect(texte.clozeBonnes[0]).toBe('H₂N–CH(R)–COOH');

    expect(schema.verrouFormat.bonneId).toBe('tahsili');
    expect(schema.miroirTitre).toBe('مرآة المخطّط: الشاهد مقابل الأترازين (Ser264)');
    const slots = schema.branches.flatMap((b) => b.noeuds.filter((n) => Boolean(n.bonne)));
    const fleches = schema.branches.flatMap((b) => b.noeuds.filter((n) => Boolean(n.flecheAttendue)));
    expect(slots.length).toBe(4);
    expect(fleches.length).toBe(4);
    expect(fleches.map((n) => n.flecheAttendue)).toEqual(['→', '→', '✕', '→']);
    expect(fleches.some((n) => n.flecheAttendue === '✕' && n.coupeAval)).toBe(true);

    // Lot 1 : كلّ فخّ في المحطّة 04 يملك تعليل whyAr صريحًا، وتعليل الأسهم سلسلة نصّية وليست خريطة
    for (const d of texte.clozeDistracteurs) {
      expect(texte.whyAr[d]?.trim().length).toBeGreaterThan(15);
    }
    for (const d of schema.distracteurs) {
      expect(schema.whyAr[d]?.trim().length).toBeGreaterThan(15);
    }
    expect(typeof schema.whyArrowsAr).toBe('string');
    expect(slots.some((s) => s.bonne?.includes('ATP/NADPH'))).toBe(false);
  });

  it('GPS Copie : toutes les 35 combinaisons (7×5) produisent une carte concise et cohérente', () => {
    expect(GPS_VERBES.length).toBe(7);
    expect(GPS_DOCUMENTS.length).toBe(5);

    expect(gpsDocEstValidePourVerbe('hallil', 'sans_doc')).toBe(false);
    expect(gpsDocEstValidePourVerbe('sadiq', 'sans_doc')).toBe(false);
    expect(gpsDocEstValidePourVerbe('bayyin', 'sans_doc')).toBe(true);

    for (const v of GPS_VERBES) {
      for (const d of GPS_DOCUMENTS) {
        const carte = construireCarteGps(v.id, d.id);
        expect(carte.checklist.length).toBe(3);
        expect(carte.cibleBac.sujetId).toMatch(/^202[3-6]-[12]$/);
        const motsCarte = compterMots(
          [...carte.checklist.map((c) => c.texte), carte.phraseDemarrage, carte.piegeRouge].join(' '),
        );
        expect(motsCarte).toBeLessThanOrEqual(60);
      }
    }

    const barres = construireCarteGps('hallil', 'barres_tableau');
    expect(barres.poche).toBe('oeil');
    expect(barres.piegeRouge).toContain('يتزايد');

    const multi = construireCarteGps('bayyin', 'deux_figures');
    expect(multi.poche).toBe('avocat');

    const bayyinSansDoc = construireCarteGps('bayyin', 'sans_doc');
    expect(bayyinSansDoc.poche).toBe('cerveau');
    expect(bayyinSansDoc.phraseDemarrage).toContain('المكتسبات العلمية');
    expect(bayyinSansDoc.checklist.map((c) => c.texte).join(' ')).not.toContain('معطيات الوثيقة');

    const mokhattat = construireCarteGps('mokhattat', 'courbe');
    expect(mokhattat.checklist[1].texte).toContain('عمودان متقابلان عند وجود مقارنة');

    const fassir = construireCarteGps('fassir', 'courbe');
    expect(fassir.cibleBac.sujetId).toBe('2026-2');
  });

  it('génère 4 questions rapides de méthodologie pour Session3MinMix', () => {
    const qs = genererQuestionsRapidesAcademie(42);
    expect(qs.length).toBe(4);
    for (const q of qs) {
      expect(q.options.filter((o) => o.estCorrect).length).toBe(1);
    }
  });
});

describe('methodoStore — barème anti-mitraillage & progression unifiée kunz_methodo_v3', () => {
  it('barème anti-mitraillage : 1er essai = 100%, 2e = 50%, 3e+ = 0%', () => {
    expect(calculerRatioEssai(0)).toBe(1);
    expect(calculerRatioEssai(1)).toBe(0.5);
    expect(calculerRatioEssai(2)).toBe(0);
    expect(calculerRatioEssai(5)).toBe(0);

    expect(calculerPointsEssai(1, 0)).toBe(1);
    expect(calculerPointsEssai(1, 1)).toBe(0.5);
    expect(calculerPointsEssai(1, 2)).toBe(0);
    expect(calculerPointsEssai(0.5, 1)).toBe(0.25);
  });

  it('calcule 0% → 100% sans doublons sur les 4 modules (21 étapes)', () => {
    let etat = etatMethodoVierge();
    expect(calculerProgressionAcademie(etat).pct).toBe(0);

    for (const c of CARTES_3_POCHES) {
      etat = marquerCartePochePure(etat, c.id, 4, 0.5);
    }
    for (const q of QCM_PIEGES_CONSIGNES) {
      etat = marquerCartePochePure(etat, q.id, 5, 0.5);
    }
    // Doublon ignoré
    etat = marquerCartePochePure(etat, CARTES_3_POCHES[0].id, 3, 0.5);
    expect(etat.pochesReussies.length).toBe(10);

    for (const tour of MOULES_SQUELETTE_3_UNITES[0].tours) {
      etat = marquerTourSquelettePure(etat, tour.id, 'analyse_doc', tour.numero === 3, 1);
    }
    for (const copie of COPIES_STYLO_ROUGE) {
      etat = marquerCopieStyloPure(etat, copie.id, 0.75);
    }
    etat = marquerCopieStyloPure(etat, COPIES_STYLO_ROUGE[0].id, 0.75);
    expect(etat.styloPointsSauves).toBe(3);

    for (const etape of ['texte_intro', 'texte_dev_cloze', 'schema_format', 'schema_miroir']) {
      etat = marquerEtapeTexteSchemaPure(etat, etape, 1);
    }

    const prog = calculerProgressionAcademie(etat);
    expect(prog.poches.termine).toBe(true);
    expect(prog.squelette.termine).toBe(true);
    expect(prog.styloRouge.termine).toBe(true);
    expect(prog.texteEtSchema.termine).toBe(true);
    expect(prog.total).toBe(TOTAL_ACADEMIE);
    expect(prog.faits).toBe(TOTAL_ACADEMIE);
    expect(prog.pct).toBe(100);
    expect(prog.pointsReelsTotal).toBe(15);
  });
});

describe('Phase B — zéro répétition sur le parcours rapide (12 cas distincts)', () => {
  const parcoursRapide = [
    ...DEFIS_POCHES_V2.map((d) => ({ id: d.id, texte: JSON.stringify(d) })),
    ...GRAPH_DEFIS.map((d) => ({ id: d.id, texte: JSON.stringify(d) })),
    ...ENQUETE_DEFIS.map((d) => ({ id: d.id, texte: JSON.stringify(d) })),
    ...DEFIS_TEXTE_SCHEMA_V2.map((d) => ({ id: d.id, texte: JSON.stringify(d) })),
  ];

  it('12 défis, ids uniques', () => {
    expect(parcoursRapide.length).toBe(12);
    expect(new Set(parcoursRapide.map((d) => d.id)).size).toBe(12);
  });

  it('les doublons ciblés ont disparu : الأترازين hors S02-D2/S03-D1/D2, RSV/P53A hors S03-D2', () => {
    expect(JSON.stringify(GRAPH_DEFIS[1])).not.toContain('الأترازين');
    expect(JSON.stringify(ENQUETE_DEFIS[0])).not.toContain('الأترازين');
    expect(JSON.stringify(ENQUETE_DEFIS[1])).not.toContain('الأترازين');
    expect(JSON.stringify(ENQUETE_DEFIS[0])).not.toContain('P53A');
    expect(JSON.stringify(ENQUETE_DEFIS[1])).not.toContain('P53A');
    expect(JSON.stringify(ENQUETE_DEFIS[1])).not.toContain('RSV');
  });

  it('chaque sujet biologique principal n apparaît que dans un seul défi du parcours', () => {
    const sujetsUniques = ['α-أمانيتين', 'البوتوكس', 'P53A', 'الكورار', 'التتراسيكلين', 'AChE', 'ATV-Aβ', 'الألبومين'];
    for (const sujet of sujetsUniques) {
      const occurrences = parcoursRapide.filter((d) => d.texte.includes(sujet));
      expect(occurrences.length, `${sujet} doit être unique`).toBe(1);
    }
  });

  it('Station 02 Défi 2 = الكورار / PPSE : 25 vs 3 mV, barres propres', () => {
    const defi = GRAPH_DEFIS[1];
    expect(defi.uniteLabel).toContain('الوحدة 5');
    expect(defi.type).toBe('barres');
    expect(defi.axeYLabel).toContain('PPSE');
    expect(defi.uniteAttendue).toBe('mV');
    expect(defi.valeurDepartAttendue).toBe('25');
    expect(defi.valeurArriveeAttendue).toBe('3');
    expect(defi.domaines[0].labelCourt).toBe('مشبك عادي (25)');
    expect(defi.domaines[1].labelCourt).toBe('مشبك + كورار (3)');
    expect(defi.choixUnites).toEqual(['mV', 'µmol', 'و.إ']);
    expect(defi.conclusions?.filter((c) => c.correct)).toHaveLength(1);
    expect(defi.conclusions?.[0].texte).toContain('PPSE');
    expect(defi.tendancesChoix?.find((t) => t.id === 'temps')?.label).toContain('يتناقص تدريجيًا مع الزمن');
  });

  it('Station 03 Défi 1 = التتراسيكلين والريبوزوم (أ: ARNm 100% / تركيب 5% → ب: موقع A)', () => {
    const defi = ENQUETE_DEFIS[0];
    expect(defi.probleme).toContain('التتراسيكلين');
    expect(defi.docA).toContain('100%');
    expect(defi.docA).toContain('5%');
    expect(defi.docB).toContain('الموقع A');
    for (const etape of defi.etapes) {
      expect(etape.choix.filter((c) => c.correct)).toHaveLength(1);
      expect(etape.choix).toHaveLength(3);
    }
    expect(defi.etapes[0].choix[0].correct).toBe(true);
  });

  it('Station 03 Défi 2 = مبيد يثبّط AChE والتشنّج العضلي', () => {
    const defi = ENQUETE_DEFIS[1];
    expect(defi.probleme).toContain('تشنّج');
    expect(defi.docA).toContain('تشنّج عضلي دائم');
    expect(defi.docB).toContain('AChE');
    for (const etape of defi.etapes) {
      expect(etape.choix.filter((c) => c.correct)).toHaveLength(1);
    }
    expect(defi.etapes[2].choix[0].texte).toContain('AChE');
  });

  it('conformité ONEC des 3 remplacements : zéro ربّما / هذا يدلّ على, zéro لأنّ dans le Défi 2 Station 02 (حلّل)', () => {
    const textes = [JSON.stringify(GRAPH_DEFIS[1]), JSON.stringify(ENQUETE_DEFIS[0]), JSON.stringify(ENQUETE_DEFIS[1])].join('\n');
    expect(textes).not.toContain('ربّما');
    expect(textes).not.toContain('هذا يدلّ على');
    expect(JSON.stringify(GRAPH_DEFIS[1])).not.toContain('لأنّ');
  });
});
