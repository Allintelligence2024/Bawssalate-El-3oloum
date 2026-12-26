import { describe, expect, it } from 'vitest';
import { ENQUETE_DEFIS, type DefiEnquete } from '../../data/methodologie/academie8Min';
import { BANQUE_UNITES } from '../../data/methodologie/banqueUnitesMethodo';
import { DEFIS_PREUVE_DOC, getPreuveDocByUnit } from '../../data/methodologie/preuveDocDefis';
import {
  BADGE_PIEGE_BY_ERREUR,
  buildCorrecteurFromEnquete,
  buildDefiPreuveDoc,
  buildEquationRaisonnement,
  evaluerEquationRaisonnement,
  evaluerPreuveDoc,
  evaluateCorrecteurRaisonnement,
  formatCopieBacModele,
  splitDocIntoClauses,
  type ReponsePreuveDocInput,
} from './raisonnementEngine';
import { tokenizeSanad } from './sanadEngine';

const ALL_33_ENQUETE: readonly DefiEnquete[] = [
  ...ENQUETE_DEFIS,
  ...BANQUE_UNITES.flatMap((u) => u.defis.filter((d) => d.engine === 'stylo').map((d) => d.defi)),
];

const FORBIDDEN_PATTERNS: readonly RegExp[] = [
  /الاختزال/,
  /مختزل/,
  /حشوة الميتوكوندري/,
  /مباشرًة/,
  /يموت الإنزيم/,
  /تقتل/,
  /بقتل/,
  /حصريًا\s*LT4/,
  /ربّما/,
  /المستكشف/,
  /المُرشد/,
  /القبطان/,
  /\bC1\/C2\b/,
  /جيب المحامي/,
];

const REQUIRED_SYMBOLS = new Set([
  'P',
  'S',
  'وS',
  'ATP',
  'ADP',
  'O₂',
  'CO₂',
  'NADPH,H⁺',
  'NADH,H⁺',
  'H⁺',
  'GABA',
  'Cl⁻',
  'PD-1',
  'LTc',
  'HbS',
  'DCMU',
  'Moho',
  'LVZ',
  'km',
]);

describe('M1 — PreuveDoc (11/11 DEFIS_PREUVE_DOC u1..u11, geste unique)', () => {
  it('couvre exactement u1..u11 avec alignement programme (u8/u10/u11 corrigés)', () => {
    expect(DEFIS_PREUVE_DOC).toHaveLength(11);
    expect(DEFIS_PREUVE_DOC.map((d) => d.unitId)).toEqual([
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
    ]);
    expect(new Set(DEFIS_PREUVE_DOC.map((d) => d.id)).size).toBe(11);
    expect(getPreuveDocByUnit('u8')?.id).toBe('pd-u8-bilan-energetique');
    expect(getPreuveDocByUnit('u10')?.id).toBe('pd-u10-gutenberg');
    expect(getPreuveDocByUnit('u11')?.id).toBe('pd-u11-ophiolite');
    expect(getPreuveDocByUnit('u99')).toBeUndefined();
  });

  it('respecte les invariants de longueur, d’indices, de symboles et de reconstruction X-Ray 100 %', () => {
    for (const defi of DEFIS_PREUVE_DOC) {
      const tokensA = tokenizeSanad(defi.docA);
      const tokensB = tokenizeSanad(defi.docB);
      expect(tokensA.length).toBeGreaterThanOrEqual(18);
      expect(tokensA.length).toBeLessThanOrEqual(35);
      expect(tokensB.length).toBeGreaterThanOrEqual(18);
      expect(tokensB.length).toBeLessThanOrEqual(35);

      const sources = new Set(defi.affirmations.map((a) => a.sourceAttendue));
      expect(sources.has('docA')).toBe(true);
      expect(sources.has('docB')).toBe(true);
      expect(sources.has('unproven')).toBe(true);

      for (const aff of defi.affirmations) {
        const affLen = tokenizeSanad(aff.texteAr).length;
        expect(affLen).toBeGreaterThanOrEqual(6);
        expect(affLen).toBeLessThanOrEqual(15);

        if (aff.sourceAttendue === 'unproven') {
          expect(aff.span).toBeUndefined();
          expect(aff.acceptedWordIndexes).toBeUndefined();
        } else {
          const docTokens = aff.sourceAttendue === 'docA' ? tokensA : tokensB;
          const [start, end] = aff.span!;
          expect(start).toBeGreaterThanOrEqual(0);
          expect(end).toBeGreaterThanOrEqual(start);
          expect(end).toBeLessThan(docTokens.length);

          const accepted = aff.acceptedWordIndexes!;
          expect(accepted.length).toBeGreaterThanOrEqual(2);
          expect(new Set(accepted).size).toBe(accepted.length);
          for (const idx of accepted) {
            expect(idx).toBeGreaterThanOrEqual(start);
            expect(idx).toBeLessThanOrEqual(end);
          }

          // Règle des symboles courts : tout symbole requis présent dans le span doit être dans acceptedWordIndexes
          for (let i = start; i <= end; i += 1) {
            const clean = docTokens[i].clean;
            if (REQUIRED_SYMBOLS.has(clean)) {
              expect(
                accepted.includes(i),
                `${defi.id}.${aff.id}: symbole "${clean}" (idx ${i}) manquant dans acceptedWordIndexes`,
              ).toBe(true);
            }
          }
        }
      }

      // Reconstruction X-Ray 100 % sur docA et docB
      const resVide = evaluerPreuveDoc(defi, [null, null, null]);
      expect(resVide.xrayDocA.map((s) => s.text).join(' ')).toBe(tokensA.map((t) => t.raw).join(' '));
      expect(resVide.xrayDocB.map((s) => s.text).join(' ')).toBe(tokensB.map((t) => t.raw).join(' '));
      expect(resVide.xrayDocA.some((s) => s.kind === 'proof')).toBe(true);
      expect(resVide.xrayDocB.some((s) => s.kind === 'proof')).toBe(true);
    }
  });

  it('évalue en 1 seul geste après تحقّق (0.50 × 3 = 1.50 ن) avec diagnostics exacts', () => {
    const defi = DEFIS_PREUVE_DOC[0];
    const bonnesReponses: ReponsePreuveDocInput[] = defi.affirmations.map((a) =>
      a.sourceAttendue === 'unproven'
        ? { source: 'unproven' }
        : { source: a.sourceAttendue, wordIndex: a.acceptedWordIndexes![0] },
    );

    const parfait = evaluerPreuveDoc(defi, bonnesReponses);
    expect(parfait.score).toBe(1.5);
    expect(parfait.maxScore).toBe(1.5);
    expect(parfait.ok).toBe(true);
    expect(parfait.details.map((d) => d.points)).toEqual([0.5, 0.5, 0.5]);

    // Mauvais document
    const idxDocA = defi.affirmations.findIndex((a) => a.sourceAttendue === 'docA');
    const wrongDocReps = [...bonnesReponses];
    wrongDocReps[idxDocA] = { source: 'docB', wordIndex: 0 };
    const resWrongDoc = evaluerPreuveDoc(defi, wrongDocReps);
    expect(resWrongDoc.ok).toBe(false);
    expect(resWrongDoc.score).toBe(1);
    expect(resWrongDoc.details[idxDocA].diagnosticAr).toContain('لا تستبق الوثيقة');

    // Bon document mais mauvais mot (hors acceptedWordIndexes)
    const affA = defi.affirmations[idxDocA];
    const tokensA = tokenizeSanad(defi.docA);
    const badIdx = tokensA.findIndex((_, i) => !affA.acceptedWordIndexes!.includes(i));
    const wrongWordReps = [...bonnesReponses];
    wrongWordReps[idxDocA] = { source: 'docA', wordIndex: badIdx };
    const resWrongWord = evaluerPreuveDoc(defi, wrongWordReps);
    expect(resWrongWord.ok).toBe(false);
    expect(resWrongWord.score).toBe(1);
    expect(resWrongWord.details[idxDocA].diagnosticAr).toContain('مُضاء في العبارة المحدّدة');

    // Sélection multi-mots (1–6 mots contigus dans le span) => accepté
    const multiReps = [...bonnesReponses];
    const [s0, s1] = affA.span!;
    const phrase: number[] = [];
    for (let i = s0; i <= Math.min(s1, s0 + 4); i += 1) phrase.push(i);
    if (!phrase.some((i) => affA.acceptedWordIndexes!.includes(i))) phrase.push(affA.acceptedWordIndexes![0]);
    multiReps[idxDocA] = { source: 'docA', wordIndexes: phrase };
    expect(evaluerPreuveDoc(defi, multiReps).ok).toBe(true);

    // Sélection d'une longue phrase/clause couvrant la cible => accepté (zéro limite rigide 6 mots)
    const longValidReps = [...bonnesReponses];
    const coreA = affA.acceptedWordIndexes![0];
    const loValid = Math.max(0, coreA - 3);
    const hiValid = Math.min(tokensA.length - 1, loValid + 7);
    const validClause: number[] = [];
    for (let i = loValid; i <= hiValid; i += 1) validClause.push(i);
    longValidReps[idxDocA] = { source: 'docA', wordIndexes: validClause };
    expect(evaluerPreuveDoc(defi, longValidReps).ok).toBe(true);

    // Sélection de 100% du document (> 95%) => rejeté (garde-fou anti-triche)
    const fullDocReps = [...bonnesReponses];
    fullDocReps[idxDocA] = {
      source: 'docA',
      wordIndexes: Array.from({ length: tokensA.length }, (_, i) => i),
    };
    expect(evaluerPreuveDoc(defi, fullDocReps).details[idxDocA].ok).toBe(false);
  });

  it('rejette les brouillons invalides dans buildDefiPreuveDoc', () => {
    const base = DEFIS_PREUVE_DOC[0];
    expect(() =>
      buildDefiPreuveDoc({
        id: 'bad-stopword',
        unitId: 'u1',
        uniteLabel: 'test',
        probleme: 'test',
        docA: base.docA,
        docB: base.docB,
        affirmations: [
          {
            id: 'x1',
            texteAr: 'يخفّض الريفامبيسين نسبة تركيب ARNm إلى 6% مقارنة بالشاهد.',
            sourceAttendue: 'docA',
            spanText: 'تنخفض نسبة تركيب ARNm إلى 6%',
            acceptedWords: ['إلى', 'ARNm'],
            feedbackAr: 'ok',
          },
          {
            id: 'x2',
            texteAr: 'يمنع الريفامبيسين استطالة ARNm بتثبّته داخل إنزيم ARN بوليميراز.',
            sourceAttendue: 'docB',
            spanText: 'يتثبّت داخل القناة الداخلية لإنزيم ARN بوليميراز البكتيري فيمنع استطالة سلسلة ARNm',
            acceptedWords: ['بوليميراز', 'استطالة'],
            feedbackAr: 'ok',
          },
          {
            id: 'x3',
            texteAr: 'يعطّل الريفامبيسين إنزيم تنشيط الأحماض الأمينية في الهيولى البكتيرية.',
            sourceAttendue: 'unproven',
            feedbackAr: 'ok',
          },
        ],
        regleOr: 'ok',
        conseilTransfertAr: 'ok',
        enqueteEtapes: base.enquete.etapes,
      }),
    ).toThrow();
  });

  it('unifie les 11/11 defi.enquete Path B (docA/docB identiques, équilibre longueur, M2 & M3 valides)', () => {
    let m3Parfaites = 0;
    const m3Notes = new Set<number>();

    for (const defi of DEFIS_PREUVE_DOC) {
      const enq = defi.enquete;
      expect(enq.docA).toBe(defi.docA);
      expect(enq.docB).toBe(defi.docB);
      expect(enq.unitId).toBe(defi.unitId);
      expect(enq.probleme).toBe(defi.probleme);

      // 33 étapes : longueur anti-fatigue + ratio max/min <= 1.7
      for (let i = 0; i < 3; i += 1) {
        const etape = enq.etapes[i];
        expect(etape.choix).toHaveLength(3);
        expect(etape.choix.filter((c) => c.correct)).toHaveLength(1);
        const charLens = etape.choix.map((c) => c.texte.trim().length);
        const ratio = Math.max(...charLens) / Math.min(...charLens);
        expect(ratio, `${defi.id} step ${i} lens=${charLens.join(',')}`).toBeLessThanOrEqual(1.7);

        for (const c of etape.choix) {
          const wc = tokenizeSanad(c.texte).length;
          if (i < 2) {
            expect(wc, `${defi.id} s${i}: "${c.texte}"`).toBeGreaterThanOrEqual(7);
            expect(wc, `${defi.id} s${i}: "${c.texte}"`).toBeLessThanOrEqual(16);
          } else {
            expect(wc, `${defi.id} s${i}: "${c.texte}"`).toBeGreaterThanOrEqual(12);
            expect(wc, `${defi.id} s${i}: "${c.texte}"`).toBeLessThanOrEqual(24);
          }
          if (!c.correct) {
            expect(c.feedback?.trim().length ?? 0).toBeGreaterThan(8);
          }
        }
      }

      // M2 sur defi.enquete
      const eq = buildEquationRaisonnement(enq);
      const picksOk = eq.etapes.map((e) => e.correctIndex);
      expect(evaluerEquationRaisonnement(eq, picksOk).ok).toBe(true);
      expect(formatCopieBacModele(enq)).toHaveLength(3);

      // M3 sur defi.enquete
      const cor = buildCorrecteurFromEnquete(enq);
      expect(cor.notesProposees).toContain(2);
      expect(cor.notesProposees).toContain(cor.noteReelle);
      expect(cor.notesProposees).not.toContain(1);
      m3Notes.add(cor.noteReelle);
      if (cor.noteReelle === 2) m3Parfaites += 1;
    }

    expect(m3Parfaites).toBeGreaterThan(0);
    expect(m3Notes.size).toBeGreaterThanOrEqual(3);
  });
});

describe('M2 — EquationRaisonnement 3×3×3 (33/33 DefiEnquete)', () => {
  it('équilibre correctIndex sur les 99 étapes (>= 25 chacun) et bloque toute fuite de réponse', () => {
    expect(ALL_33_ENQUETE).toHaveLength(33);
    const counts: [number, number, number] = [0, 0, 0];
    let defisVaries = 0;

    for (const defi of ALL_33_ENQUETE) {
      const eq = buildEquationRaisonnement(defi);
      expect(eq.etapes).toHaveLength(3);

      const picksOk = eq.etapes.map((e) => {
        counts[e.correctIndex] += 1;
        return e.correctIndex;
      });
      if (new Set(picksOk).size > 1) defisVaries += 1;

      const parfait = evaluerEquationRaisonnement(eq, picksOk);
      expect(parfait.score).toBe(2);
      expect(parfait.maxScore).toBe(2);
      expect(parfait.ok).toBe(true);
      expect(parfait.details.map((d) => d.points)).toEqual([0.5, 0.75, 0.75]);

      // Modèle prêt pour le Bac
      const modele = formatCopieBacModele(defi);
      expect(modele).toHaveLength(3);
      expect(modele[0].startsWith('من الشكل (أ): ')).toBe(true);
      expect(modele[1].startsWith('ومن الشكل (ب): ')).toBe(true);
      expect(modele[2].startsWith('وبالربط: ')).toBe(true);

      // Règle anti-fuite : chaque choix erroné ne fuit jamais le texte exact de la bonne réponse
      for (let i = 0; i < 3; i += 1) {
        const etape = eq.etapes[i];
        const goodText = etape.options[etape.correctIndex].texte;
        for (let optIdx = 0; optIdx < 3; optIdx += 1) {
          if (optIdx === etape.correctIndex) continue;
          const badPicks: (number | null)[] = [...picksOk];
          badPicks[i] = optIdx;
          const res = evaluerEquationRaisonnement(eq, badPicks);
          expect(res.ok).toBe(false);
          const det = res.details[i];
          expect(det.points).toBe(0);
          expect(Object.values(BADGE_PIEGE_BY_ERREUR)).toContain(det.badgePiegeAr);
          expect(det.diagnosticAr).not.toContain(goodText);
        }
      }
    }

    expect(defisVaries).toBeGreaterThanOrEqual(20);
    expect(counts[0]).toBeGreaterThanOrEqual(25);
    expect(counts[1]).toBeGreaterThanOrEqual(25);
    expect(counts[2]).toBeGreaterThanOrEqual(25);
  });
});

describe('M3 — CorrecteurRaisonnement (33/33 DefiEnquete)', () => {
  it('garantit 2 - Σcout === noteReelle, >= 3 notes distinctes, copies parfaites et barème 2/1/0', () => {
    const distinctNotes = new Set<number>();
    let parfaites = 0;

    for (const defi of ALL_33_ENQUETE) {
      const cor = buildCorrecteurFromEnquete(defi);
      const sumCout = cor.segments.reduce((s, x) => s + x.cout, 0);
      expect(Number((2 - sumCout).toFixed(2))).toBe(cor.noteReelle);
      expect(cor.notesProposees).toHaveLength(4);
      expect(cor.notesProposees).toContain(cor.noteReelle);
      expect(cor.notesProposees).toContain(2);
      expect(cor.notesProposees).not.toContain(1);
      distinctNotes.add(cor.noteReelle);

      const fautifs = cor.segments.filter((s) => s.cout > 0).map((s) => s.id);
      if (fautifs.length === 0) {
        parfaites += 1;
        const okRes = evaluateCorrecteurRaisonnement(cor, [], 2, true);
        expect(okRes.ok).toBe(true);
        expect(okRes.score).toBe(2);
      } else {
        const okRes = evaluateCorrecteurRaisonnement(cor, fautifs, cor.noteReelle, false);
        expect(okRes.ok).toBe(true);
        expect(okRes.score).toBe(2);

        // Segments exacts mais note décalée => 1.00 et ok: false (déclenche la revanche)
        const wrongNote = cor.notesProposees.find((n) => n !== cor.noteReelle)!;
        const halfRes = evaluateCorrecteurRaisonnement(cor, fautifs, wrongNote, false);
        expect(halfRes.ok).toBe(false);
        expect(halfRes.score).toBe(1);
        expect(halfRes.segmentsExact).toBe(true);
        expect(halfRes.noteExacte).toBe(false);

        // Déclarer parfaite à tort => 0.00 et ok: false
        const zeroRes = evaluateCorrecteurRaisonnement(cor, [], 2, true);
        expect(zeroRes.ok).toBe(false);
        expect(zeroRes.score).toBe(0);
      }
    }

    expect(parfaites).toBeGreaterThan(0);
    expect(distinctNotes.size).toBeGreaterThanOrEqual(3);
  });
});

describe('Audit scientifique ONEC 3AS — DEFIS_PREUVE_DOC', () => {
  it('ne contient aucun terme interdit, mascotte ou jargon interne, et NADPH est toujours avec H⁺', () => {
    const corpus = DEFIS_PREUVE_DOC.map((d) =>
      [
        d.probleme,
        d.docA,
        d.docB,
        d.regleOr,
        d.conseilTransfertAr,
        ...d.affirmations.flatMap((a) => [a.texteAr, a.feedbackAr]),
      ].join('\n'),
    ).join('\n');

    for (const pattern of FORBIDDEN_PATTERNS) {
      expect(corpus).not.toMatch(pattern);
    }

    const nadphSnippets = [...corpus.matchAll(/NADPH.{0,4}/g)].map((m) => m[0]);
    expect(nadphSnippets.length).toBeGreaterThan(0);
    for (const snip of nadphSnippets) {
      expect(snip).toContain('H⁺');
    }
  });

  it('splitDocIntoClauses fusionne un mini-titre de <= 2 mots en tête avec la clause suivante', () => {
    const clauses = splitDocIntoClauses('التجربة: يرتفع تركيز الأكسجين في الوسط المضاء ثم يستقر عند قيمة عظمى.');
    expect(clauses.length).toBeGreaterThanOrEqual(1);
    expect(clauses[0].wordIndexes.length).toBeGreaterThan(2);
    expect(clauses[0].text).toContain('التجربة:');
    expect(clauses[0].text).toContain('يرتفع');
  });
});
