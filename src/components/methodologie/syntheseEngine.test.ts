// src/components/methodologie/syntheseEngine.test.ts
import { describe, expect, it } from 'vitest';
import { UNITES } from '../../data/programme';
import { DEFIS_SYNTHESE, getSyntheseByUnit } from '../../data/methodologie/syntheseDefis';
import {
  SCHEMA_SLOT_IDS,
  TEXTE_BLANK_IDS,
  TITRE_SLOT_IDS,
  construireDefiTitreSchema,
  evaluerSchemaBilan,
  evaluerTexteScientifique,
  getShuffledProblemes,
  getShuffledSchemaChips,
  getShuffledTexteChips,
  parseTemplateSegments,
  type SchemaSlotId,
  type TexteBlankId,
  type TitreSlotId,
} from './syntheseEngine';

const FORBIDDEN_PATTERNS: readonly RegExp[] = [
  /الاختزال/,
  /مختزل/,
  /حشوة الميتوكوندري/,
  /حمض اللاكتيك/,
  /السيالة العصبية/,
  /مباشرًة/,
  /كلا\s+(?:ال)?(?:مادتين|مرحلتين|جزيئتين|حالتين|صفيحتين|قشرتين)/,
  /يموت الإنزيم/,
  /تقتل/,
  /بقتل/,
  /حصريًا/,
  /ربّما/,
  /المستكشف/,
  /المُرشد/,
  /القبطان/,
  /\bC1\/C2\b/,
  /انصهار الماء/,
  /شجرة زيتون/,
  /أزهار النباتات/,
  /موت البروتين/,
  /انحلال نووي/,
  /وسائلة/,
];

describe('DEFIS_SYNTHESE — invariants structurels (u1..u11, >= 89 cas)', () => {
  it('couvre les 11 unités u1..u11 avec ids uniques et titres officiels de programme.ts', () => {
    expect(DEFIS_SYNTHESE).toHaveLength(100);
    const counts: Record<string, number> = {};
    for (const d of DEFIS_SYNTHESE) counts[d.unitId] = (counts[d.unitId] ?? 0) + 1;
    expect(counts).toEqual({
      u1: 10,
      u2: 10,
      u3: 10,
      u4: 12,
      u5: 12,
      u6: 10,
      u7: 9,
      u8: 6,
      u9: 8,
      u10: 6,
      u11: 7,
    });
    expect(new Set(DEFIS_SYNTHESE.map((d) => d.unitId))).toEqual(
      new Set([
        'u1',
        'u2',
        'u3',
        'u4',
        'u5',
        'u6',
        'u7',
        'u8',
        'u9',
        'u10',
        'u11',
      ]),
    );
    expect(new Set(DEFIS_SYNTHESE.map((d) => d.id)).size).toBe(DEFIS_SYNTHESE.length);
    for (const d of DEFIS_SYNTHESE) {
      const unite = UNITES.find((u) => u.id === d.unitId);
      expect(d.uniteLabel).toBe(unite?.titre);
    }
    expect(getSyntheseByUnit('u6')?.id).toBe('syn-u6-photosynthese');
    expect(getSyntheseByUnit('u99')).toBeUndefined();
  });

  it('vérifie la géométrie mobile, les 4 slots répartis sur 2 branches et les 7 étiquettes du schéma', () => {
    for (const d of DEFIS_SYNTHESE) {
      const br0 = d.schema.branches[0];
      const br1 = d.schema.branches[1];
      const nbBoites =
        br0.noeuds.length + br1.noeuds.length + (d.schema.noeudCommun ? 1 : 0);
      expect(nbBoites, `${d.id} nbBoites`).toBeGreaterThanOrEqual(8);
      expect(nbBoites, `${d.id} nbBoites`).toBeLessThanOrEqual(11);

      const slots0 = br0.noeuds.filter((n) => n.kind === 'slot');
      const slots1 = br1.noeuds.filter((n) => n.kind === 'slot');
      expect(slots0.length, `${d.id} branch0 slots`).toBeGreaterThanOrEqual(1);
      expect(slots1.length, `${d.id} branch1 slots`).toBeGreaterThanOrEqual(1);

      const allSlots = [...slots0, ...slots1];
      expect(allSlots).toHaveLength(4);
      expect(new Set(allSlots.map((s) => s.slotId))).toEqual(new Set(SCHEMA_SLOT_IDS));

      for (const br of d.schema.branches) {
        for (const n of br.noeuds) {
          if (n.kind === 'fixed') {
            expect(n.texteAr.length, `${d.id} fixed "${n.texteAr}"`).toBeLessThanOrEqual(42);
          }
          if (n.flecheAvant) {
            expect(n.flecheAvant.length, `${d.id} arrow "${n.flecheAvant}"`).toBeLessThanOrEqual(24);
          }
        }
      }

      // 7 étiquettes : 4 vraies + 3 pièges avec feedback
      expect(d.schema.banqueEtiquettes).toHaveLength(7);
      const traps = d.schema.banqueEtiquettes.filter((e) => e.estPiege);
      const trues = d.schema.banqueEtiquettes.filter((e) => !e.estPiege);
      expect(trues).toHaveLength(4);
      expect(traps).toHaveLength(3);
      for (const e of d.schema.banqueEtiquettes) {
        expect(e.texteAr.length, `${d.id} chip "${e.texteAr}"`).toBeLessThanOrEqual(34);
        if (e.estPiege) {
          expect(e.feedbackPiegeAr?.trim().length ?? 0).toBeGreaterThan(8);
        }
      }

      const trueIds = new Set(trues.map((e) => e.id));
      for (const s of allSlots) {
        expect(trueIds.has(s.expectedChipId), `${d.id}.${s.slotId}`).toBe(true);
      }

      // Shuffle déterministe préserve les 7 éléments
      expect(getShuffledSchemaChips(d)).toHaveLength(7);
    }
  });

  it('vérifie les 4 marqueurs uniques {{t1}}..{{t4}}, les 7 mots, et l’équilibre des problemes', () => {
    const probCounts: [number, number, number] = [0, 0, 0];

    for (const d of DEFIS_SYNTHESE) {
      const fullTemplate = [
        d.texte.paragraphes[0].templateAr,
        d.texte.paragraphes[1].templateAr,
        d.texte.conclusionTemplateAr,
      ].join('\n');

      const segs = parseTemplateSegments(fullTemplate);
      const blanks = segs.filter((s) => s.kind === 'blank').map((s) => s.blankId);
      expect(blanks, `${d.id} blanks`).toHaveLength(4);
      expect(new Set(blanks)).toEqual(new Set(TEXTE_BLANK_IDS));

      expect(d.texte.banqueMots).toHaveLength(7);
      const traps = d.texte.banqueMots.filter((e) => e.estPiege);
      const trues = d.texte.banqueMots.filter((e) => !e.estPiege);
      expect(trues).toHaveLength(4);
      expect(traps).toHaveLength(3);
      for (const e of d.texte.banqueMots) {
        expect(e.texteAr.length, `${d.id} word "${e.texteAr}"`).toBeLessThanOrEqual(34);
        if (e.estPiege) {
          expect(e.feedbackPiegeAr?.trim().length ?? 0).toBeGreaterThan(8);
        }
      }

      const lens = d.texte.problemes.map((p) => p.trim().length);
      const ratio = Math.max(...lens) / Math.min(...lens);
      expect(ratio, `${d.id} problemes ratio=${ratio.toFixed(2)}`).toBeLessThanOrEqual(1.65);

      const sp = getShuffledProblemes(d);
      probCounts[sp.correctIndex] += 1;
      expect(getShuffledTexteChips(d)).toHaveLength(7);
    }

    expect(probCounts[0]).toBeGreaterThanOrEqual(2);
    expect(probCounts[1]).toBeGreaterThanOrEqual(2);
    expect(probCounts[2]).toBeGreaterThanOrEqual(2);

    // Anti-tic فقط؟ : au plus 2 problemes sur 33 se terminent par « فقط؟ »
    const allProblemes = DEFIS_SYNTHESE.flatMap((d) => [...d.texte.problemes]);
    const endingWithFaqat = allProblemes.filter((p) => p.trim().endsWith('فقط؟'));
    expect(endingWithFaqat.length, `problemes finissant par فقط؟: ${endingWithFaqat.length}`).toBeLessThanOrEqual(2);
  });
});

describe('syntheseEngine — évaluation ONEC 5.00 / 5.00', () => {
  it('construit un défi titre déterministe (3 blocs + 3 pièges) valide sur 100/100 DEFIS_SYNTHESE', () => {
    const hasBalanced = (s: string) => {
      let depth = 0;
      for (const ch of s) {
        if (ch === '(') depth += 1;
        else if (ch === ')') {
          depth -= 1;
          if (depth < 0) return false;
        }
      }
      return depth === 0;
    };

    for (const d of DEFIS_SYNTHESE) {
      const td = construireDefiTitreSchema(d, DEFIS_SYNTHESE);
      expect(td.banqueChips, `${d.id} 6 puces`).toHaveLength(6);
      expect(td.blocsAttendus.t1.length, `${d.id} t1`).toBeGreaterThanOrEqual(10);
      expect(td.blocsAttendus.t2.length, `${d.id} t2`).toBeGreaterThanOrEqual(6);
      expect(td.blocsAttendus.t3.length, `${d.id} t3`).toBeGreaterThanOrEqual(6);

      const expectedJoined = `${td.blocsAttendus.t1} ${td.blocsAttendus.t2} ${td.blocsAttendus.t3}`;
      expect(expectedJoined, `${d.id} titreOfficiel`).toBe(td.titreOfficiel);
      expect(
        d.schema.titreScientifique.trim().replace(/[.۔]+$/g, '').trim(),
        `${d.id} fidélité titre`,
      ).toBe(expectedJoined);

      const texts = td.banqueChips.map((c) => c.texteAr);
      expect(new Set(texts).size, `${d.id} 6 puces distinctes`).toBe(6);

      const traps = td.banqueChips.filter((c) => c.estPiege);
      const trues = td.banqueChips.filter((c) => !c.estPiege);
      expect(trues).toHaveLength(3);
      expect(traps).toHaveLength(3);
      for (const c of td.banqueChips) {
        expect(hasBalanced(c.texteAr), `${d.id} parenthèses "${c.texteAr}"`).toBe(true);
      }
      for (const tr of traps) {
        expect(tr.feedbackPiegeAr?.trim().length ?? 0, `${d.id} feedback piège`).toBeGreaterThanOrEqual(15);
      }

      // Déterministe
      const td2 = construireDefiTitreSchema(d, DEFIS_SYNTHESE);
      expect(td2.banqueChips.map((c) => c.id)).toEqual(td.banqueChips.map((c) => c.id));
    }
  });

  it('évalue le schéma (2.50 ن avec titre) : parfait, piège titre, inversion et vide', () => {
    for (const d of DEFIS_SYNTHESE) {
      const exact = {} as Record<SchemaSlotId, string | null>;
      for (const br of d.schema.branches) {
        for (const n of br.noeuds) {
          if (n.kind === 'slot') exact[n.slotId] = n.expectedChipId;
        }
      }
      const td = construireDefiTitreSchema(d);
      const exactTitre: Record<TitreSlotId, string | null> = { ...td.expectedChipIds };

      const okRes = evaluerSchemaBilan(d, exact, exactTitre);
      expect(okRes.ok).toBe(true);
      expect(okRes.score).toBe(2.5);
      expect(okRes.maxScore).toBe(2.5);
      expect(okRes.scoreBoxes).toBe(2);
      expect(okRes.scoreTitre).toBe(0.5);
      expect(okRes.titreResultat?.ok).toBe(true);

      // Piège sur le titre => 2.00 / 2.50
      const trapTitre = td.banqueChips.find((c) => c.estPiege)!;
      const badTitreRes = evaluerSchemaBilan(d, exact, { ...exactTitre, t1: trapTitre.id });
      expect(badTitreRes.ok).toBe(false);
      expect(badTitreRes.score).toBe(2);
      expect(badTitreRes.titreResultat?.ok).toBe(false);
      expect(badTitreRes.titreResultat?.diagnosticAr).toBe(trapTitre.feedbackPiegeAr);

      // Inversion s1 <-> s2 (avec titre juste) => 1.50 / 2.50
      const swapped: Record<SchemaSlotId, string | null> = {
        ...exact,
        s1: exact.s2,
        s2: exact.s1,
      };
      const swapRes = evaluerSchemaBilan(d, swapped, exactTitre);
      expect(swapRes.ok).toBe(false);
      expect(swapRes.score).toBe(1.5);
      expect(swapRes.details[0].diagnosticAr).toContain('موضع آخر');

      // Piège en s1 (avec titre juste) => 2.00 / 2.50
      const trap = d.schema.banqueEtiquettes.find((e) => e.estPiege)!;
      const trapRes = evaluerSchemaBilan(d, { ...exact, s1: trap.id }, exactTitre);
      expect(trapRes.ok).toBe(false);
      expect(trapRes.score).toBe(2);
      expect(trapRes.details[0].diagnosticAr).toBe(trap.feedbackPiegeAr);

      // Vide
      const emptyRes = evaluerSchemaBilan(d, { s1: null, s2: null, s3: null, s4: null }, { t1: null, t2: null, t3: null });
      expect(emptyRes.score).toBe(0);
      expect(TITRE_SLOT_IDS).toHaveLength(3);
    }
  });

  it('évalue le texte scientifique (2.50 ن) : parfait, mauvais problème, piège et inversion', () => {
    for (const d of DEFIS_SYNTHESE) {
      const sp = getShuffledProblemes(d);
      const exact: Record<TexteBlankId, string | null> = { ...d.texte.expectedBlanks };

      const okRes = evaluerTexteScientifique(d, sp.correctIndex, exact);
      expect(okRes.ok).toBe(true);
      expect(okRes.score).toBe(2.5);
      expect(okRes.maxScore).toBe(2.5);
      expect(okRes.texteCompletModele.introduction).toContain(sp.options[sp.correctIndex]);

      // Mauvais problème => 2.00 / 2.50
      const wrongProbIdx = (sp.correctIndex + 1) % 3;
      const wpRes = evaluerTexteScientifique(d, wrongProbIdx, exact);
      expect(wpRes.ok).toBe(false);
      expect(wpRes.problemeOk).toBe(false);
      expect(wpRes.score).toBe(2);

      // Piège en t1 => 2.00 / 2.50
      const trap = d.texte.banqueMots.find((e) => e.estPiege)!;
      const trapRes = evaluerTexteScientifique(d, sp.correctIndex, { ...exact, t1: trap.id });
      expect(trapRes.ok).toBe(false);
      expect(trapRes.score).toBe(2);
      expect(trapRes.detailsBlanks[0].diagnosticAr).toBe(trap.feedbackPiegeAr);

      // Inversion t1 <-> t2 => 1.50 / 2.50
      const swapRes = evaluerTexteScientifique(d, sp.correctIndex, {
        ...exact,
        t1: exact.t2,
        t2: exact.t1,
      });
      expect(swapRes.score).toBe(1.5);
      expect(swapRes.detailsBlanks[0].diagnosticAr).toContain('فراغًا آخر');
    }
  });
});

describe('Audit scientifique ONEC 3AS — syntheseDefis.ts', () => {
  it('ne contient aucun terme banni, mascotte ou jargon, et respecte NADPH,H⁺ / NADH,H⁺ / FADH₂', () => {
    const corpus = JSON.stringify(DEFIS_SYNTHESE);
    for (const pattern of FORBIDDEN_PATTERNS) {
      expect(corpus).not.toMatch(pattern);
    }

    const u6 = getSyntheseByUnit('u6')!;
    expect(JSON.stringify(u6)).toContain('NADPH,H⁺');

    const u7 = getSyntheseByUnit('u7')!;
    expect(JSON.stringify(u7)).toContain('NADH,H⁺');
    expect(JSON.stringify(u7)).toContain('FADH₂');
  });

  it('verrouille l’absence de لـ {{, l’absence de < / > dans les nœuds, et les tics lexicaux (< 80 %)', () => {
    for (const d of DEFIS_SYNTHESE) {
      if (d.schema.noeudCommun) {
        expect(d.schema.noeudCommun, `${d.id} noeudCommun`).not.toMatch(/[<>]/);
      }
      for (const br of d.schema.branches) {
        for (const n of br.noeuds) {
          if (n.kind === 'fixed') {
            expect(n.texteAr, `${d.id} fixed "${n.texteAr}"`).not.toMatch(/[<>]/);
          }
        }
      }
      const allTemplates = [
        d.texte.paragraphes[0].templateAr,
        d.texte.paragraphes[1].templateAr,
        d.texte.conclusionTemplateAr,
      ].join(' ');
      expect(allTemplates, `${d.id} لـ {{`).not.toContain('لـ {{');
    }

    for (const tic of ['مباشرةً', 'دائمًا', 'فقط']) {
      let good = 0;
      let trap = 0;
      for (const d of DEFIS_SYNTHESE) {
        for (const c of [...d.schema.banqueEtiquettes, ...d.texte.banqueMots]) {
          if (c.texteAr.includes(tic)) {
            if (c.estPiege) trap += 1;
            else good += 1;
          }
        }
      }
      const total = good + trap;
      if (total >= 4) {
        expect(trap / total, `tic ${tic}: ${trap}/${total}`).toBeLessThan(0.8);
      }
    }
  });
});
