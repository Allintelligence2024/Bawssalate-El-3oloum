// src/components/methodologie/sanadEngine.test.ts
// اختبارات شاملة لمحرّك «اقرأ السند» + buildDefiSanad + سلامة كلّ الـ 110 سندات (u1..u11:10 لكل وحدة).

import { describe, expect, it } from 'vitest';
import { UNITES } from '../../data/programme';
import { DEFIS_SANAD, SANAD_PAR_UNITE, sanadsDeUnite } from '../../data/methodologie/sanadDefis';
import {
  CLE_SANAD_ORDER,
  MAX_HIGHLIGHT_WORDS,
  buildDefiSanad,
  buildSanadXRaySegments,
  computeSanadScore,
  evaluateSanadDeduction,
  evaluateSanadTap,
  evaluerLectureSanad,
  evaluerSelectionMots,
  normalizeSanadWord,
  normalizeWordSelection,
  tokenizeSanad,
} from './sanadEngine';

const STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

const BANNED_MASCOT_RE = /المستكشف|المُرشد|المرشد|القبطان|\bdiscover\b/i;
const BANNED_JARGON_RE = /\bC1\/C2\b|جيب العين|المحامي/;
const BANNED_GLOBAL_RE =
  /يموت الإنزيم|الإنزيم\s+يموت|تقتل|بقتل|حصريًا|ربّما|ربما|حشوة\s+الميتوكوندري|الاختزال|مختزل|مباشرًة|كلا\s+(?:ال)?(?:مادتين|مرحلتين|جزيئتين|حالتين|صفيحتين|قشرتين)|المستكشف|المُرشد|المرشد|القبطان/;

describe('sanadEngine — core pure logic & buildDefiSanad', () => {
  it('tokenizes Arabic paragraph preserving exact 0-based whitespace indexes', () => {
    const tokens = tokenizeSanad('تهدف هذه الدراسة، إلى تحديد (المرحلة) بدقة.');
    expect(tokens).toHaveLength(7);
    expect(tokens[0].clean).toBe('تهدف');
    expect(tokens[2].clean).toBe('الدراسة');
    expect(tokens[2].trailingPunct).toBe('،');
    expect(tokens[5].clean).toBe('المرحلة');
    expect(tokens[5].leadingPunct).toBe('(');
    expect(tokens[5].trailingPunct).toBe(')');
    expect(tokens[6].clean).toBe('بدقة');
    expect(tokens[6].trailingPunct).toBe('.');
  });

  it('buildDefiSanad throws loudly on missing spanText or stopWord acceptedWords', () => {
    const base = {
      id: 'bad',
      unitId: 'u1',
      uniteLabel: 'تركيب البروتين',
      titreCourt: 'اختبار',
      texteBrut: 'يدرس المخبر عملية تركيب البروتين بوجود مضاد حيوي لتحديد المرحلة المستهدفة بدقة.',
      cles: {
        domaine: {
          id: 'domaine' as const,
          badgeAr: '① المجال',
          inviteAr: 'سؤال',
          indiceAr: 'تلميح',
          spanText: 'عبارة غير موجودة',
          acceptedWords: ['تركيب', 'البروتين'],
          resumeAr: 'ملخص',
        },
        facteur: {
          id: 'facteur' as const,
          badgeAr: '② المتدخّل',
          inviteAr: 'سؤال',
          indiceAr: 'تلميح',
          spanText: 'مضاد حيوي',
          acceptedWords: ['مضاد', 'حيوي'],
          resumeAr: 'ملخص',
        },
        objectif: {
          id: 'objectif' as const,
          badgeAr: '③ الهدف',
          inviteAr: 'سؤال',
          indiceAr: 'تلميح',
          spanText: 'لتحديد المرحلة المستهدفة بدقة',
          acceptedWords: ['لتحديد', 'المرحلة'],
          resumeAr: 'ملخص',
        },
      },
      piegesDecor: [],
      deduction: {
        questionAr: 'س؟',
        options: ['خيار أول طويل', 'خيار ثان طويل', 'خيار ثالث طويل'] as const,
        correctIndex: 0 as const,
        feedbacks: ['ت1', 'ت2', 'ت3'] as const,
      },
      regleOr: 'قاعدة.',
    };
    expect(() => buildDefiSanad(base)).toThrow();
    expect(() =>
      buildDefiSanad({
        ...base,
        cles: {
          ...base.cles,
          domaine: {
            ...base.cles.domaine,
            spanText: 'عملية تركيب البروتين',
            acceptedWords: ['من', 'البروتين'],
          },
        },
      }),
    ).toThrow();
  });

  it('evaluates tap outcomes: correct, decor trap, other_key, and miss', () => {
    const defi = DEFIS_SANAD[0];
    const correct = evaluateSanadTap(defi, 'facteur', defi.cles.facteur.acceptedWordIndexes[0]);
    expect(correct.status).toBe('correct');

    const decor = evaluateSanadTap(defi, 'facteur', defi.piegesDecor[0].wordIndexes[0]);
    expect(decor.status).toBe('decor');
    expect(decor.feedbackAr).toBe(defi.piegesDecor[0].feedbackAr);

    const otherKey = evaluateSanadTap(defi, 'facteur', defi.cles.domaine.acceptedWordIndexes[0]);
    expect(otherKey.status).toBe('other_key');
    expect(otherKey.otherCleId).toBe('domaine');

    const miss = evaluateSanadTap(defi, 'facteur', 0);
    expect(miss.status).toBe('miss');
    expect(miss.feedbackAr).toBe(defi.cles.facteur.indiceAr);
  });

  it('evaluates deduction choices accurately', () => {
    const defi = DEFIS_SANAD[0];
    const ok = evaluateSanadDeduction(defi, defi.deduction.correctIndex);
    expect(ok.correct).toBe(true);
    const wrongIdx = ((defi.deduction.correctIndex + 1) % 3) as 0 | 1 | 2;
    expect(evaluateSanadDeduction(defi, wrongIdx).correct).toBe(false);
  });

  it('computes strict ONEC quarter-point score with anti-spam penalty and floor at 0', () => {
    const perfect = computeSanadScore({
      foundCles: ['domaine', 'facteur', 'objectif'],
      wrongTaps: 0,
      deductionCorrect: true,
    });
    expect(perfect.scoreTotal).toBe(1);
    expect(perfect.isMastered).toBe(true);

    const penalized = computeSanadScore({
      foundCles: ['domaine', 'facteur', 'objectif'],
      wrongTaps: 1,
      deductionCorrect: true,
    });
    expect(penalized.scoreTotal).toBe(0.75);
    expect(penalized.isMastered).toBe(false);

    const spam = computeSanadScore({
      foundCles: ['domaine', 'domaine'],
      wrongTaps: 10,
      deductionCorrect: false,
    });
    expect(spam.scoreTotal).toBe(0);
  });

  it('builds contiguous Rayon X segments covering every token cleanly', () => {
    const defi = DEFIS_SANAD[0];
    const tokens = tokenizeSanad(defi.texteBrut);
    const segs = buildSanadXRaySegments(defi, ['facteur', 'objectif', 'domaine']);
    expect(segs[0].start).toBe(0);
    expect(segs[segs.length - 1].end).toBe(tokens.length - 1);
    expect(segs.reduce((acc, s) => acc + s.tokens.length, 0)).toBe(tokens.length);
    for (const cleId of CLE_SANAD_ORDER) {
      expect(segs.some((s) => s.cleId === cleId)).toBe(true);
    }
  });
});

const REQUIRED_SYMBOLS = new Set([
  'pH', 'Vmax', '[S]', 'ES', 'CMH', 'HLA', 'HLAI', 'ABO',
  'LT4', 'LT8', 'LTc', 'LB', 'IL-2', 'VIH', 'CD4',
  'TCR', 'BCR', 'CPA', 'Her2', 'NAGA', 'COX', 'SOD',
  'Na⁺', 'K⁺', 'Na⁺/K⁺', 'Ca²⁺', 'Cl⁻', 'ACh', 'AChE', 'GABA',
  'PPSE', 'PPSI', 'TTX', 'Mtb', 'SNARE', 'ATP', 'ADP', 'CO₂',
  'O₂', 'H⁺', 'NADP⁺', 'NADPH,H⁺', 'PSII', 'PSI', 'DCPIP',
  'RuBP', 'APG', 'Rubisco', 'Pi', 'H₂O', 'NAD⁺', 'FAD',
  'NADH,H⁺', 'FADH₂', 'DNP', 'UCP1', 'ARNt', '2-DG',
  'P', 'S', 'وS', 'GPS', 'LVZ', 'Moho', 'SiO₂', 'U', 'Th', 'K', 'km',
]);

describe('DEFIS_SANAD — Lot 5 FINAL invariants (u1..u11:10 each = 110 challenges)', () => {
  it('has exact counts per unit (10 each) and covers all official programme.ts titles', () => {
    const expectedIds = UNITES.map((u) => u.id);
    expect(Object.keys(SANAD_PAR_UNITE)).toEqual(expectedIds);
    for (const u of expectedIds) {
      expect(sanadsDeUnite(u)).toHaveLength(10);
    }
    expect(DEFIS_SANAD).toHaveLength(110);
    for (const defi of DEFIS_SANAD) {
      const unite = UNITES.find((u) => u.id === defi.unitId);
      expect(defi.uniteLabel).toBe(unite?.titre);
    }
  });

  it('has unique IDs and unique texteBrut across all 110 challenges', () => {
    const ids = new Set(DEFIS_SANAD.map((d) => d.id));
    const texts = new Set(DEFIS_SANAD.map((d) => d.texteBrut.trim()));
    expect(ids.size).toBe(DEFIS_SANAD.length);
    expect(texts.size).toBe(DEFIS_SANAD.length);
  });

  it('balances correctIndex separately for all 11 units (3–4 each)', () => {
    for (const unitId of UNITES.map((u) => u.id)) {
      const counts = [0, 0, 0];
      for (const d of sanadsDeUnite(unitId)) counts[d.deduction.correctIndex] += 1;
      for (const c of counts) {
        expect(c, `${unitId} correctIndex counts=${counts.join(',')}`).toBeGreaterThanOrEqual(3);
        expect(c, `${unitId} correctIndex counts=${counts.join(',')}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it('contains zero banned terms anywhere across all 110 challenges', () => {
    const fullBlob = JSON.stringify(DEFIS_SANAD);
    expect(BANNED_GLOBAL_RE.test(fullBlob)).toBe(false);
    expect(BANNED_MASCOT_RE.test(fullBlob)).toBe(false);
    expect(BANNED_JARGON_RE.test(fullBlob)).toBe(false);
  });

  for (const defi of DEFIS_SANAD) {
    it(`${defi.unitId} (${defi.id}): word count, natural anchors, >=2 core words, non-overlapping spans, balanced options`, () => {
      const tokens = tokenizeSanad(defi.texteBrut);
      expect(tokens.length).toBeGreaterThanOrEqual(35);
      expect(tokens.length).toBeLessThanOrEqual(65);

      expect(defi.cles.domaine.span[1]).toBeLessThan(defi.cles.objectif.span[0]);

      // Verify zero overlap between spans
      const spans = CLE_SANAD_ORDER.map((id) => defi.cles[id].span);
      for (let i = 0; i < spans.length; i += 1) {
        for (let j = i + 1; j < spans.length; j += 1) {
          expect(spans[i][0] <= spans[j][1] && spans[j][0] <= spans[i][1]).toBe(false);
        }
      }

      for (const cleId of CLE_SANAD_ORDER) {
        const cle = defi.cles[cleId];
        expect(cle.span[0]).toBeGreaterThanOrEqual(0);
        expect(cle.span[1]).toBeLessThan(tokens.length);
        expect(cle.acceptedWordIndexes.length).toBeGreaterThanOrEqual(2);
        expect(
          new Set(cle.acceptedWordIndexes).size,
          `${defi.id}.${cleId} contains duplicate acceptedWordIndexes`,
        ).toBe(cle.acceptedWordIndexes.length);
        for (const wi of cle.acceptedWordIndexes) {
          expect(wi).toBeGreaterThanOrEqual(cle.span[0]);
          expect(wi).toBeLessThanOrEqual(cle.span[1]);
          const norm = normalizeSanadWord(tokens[wi].clean);
          expect(norm.length).toBeGreaterThan(0);
          expect(STOP_WORDS.has(norm), `${defi.id}.${cleId} stopWord="${tokens[wi].clean}"`).toBe(false);
        }
        // Every critical scientific symbol inside the span MUST be accepted
        const acceptedSet = new Set(cle.acceptedWordIndexes);
        for (let si = cle.span[0]; si <= cle.span[1]; si += 1) {
          const sym = tokens[si].raw.replace(/[،؛:.؟!,;()]/g, '');
          if (REQUIRED_SYMBOLS.has(sym)) {
            expect(acceptedSet.has(si), `${defi.id}.${cleId} missing symbol "${sym}"`).toBe(true);
          }
        }
      }

      if (defi.id === 'sanad-u10-ondes-sismiques') {
        const acceptedWords = defi.cles.facteur.acceptedWordIndexes.map((i) => tokens[i].clean);
        expect(acceptedWords).toContain('P');
        expect(acceptedWords).toContain('وS');
      }

      const acceptedAll = new Set(
        CLE_SANAD_ORDER.flatMap((id) => [...defi.cles[id].acceptedWordIndexes]),
      );
      expect(defi.piegesDecor.length).toBeGreaterThanOrEqual(1);
      for (const piege of defi.piegesDecor) {
        expect(piege.wordIndexes.length).toBeGreaterThan(0);
        for (const wi of piege.wordIndexes) {
          expect(acceptedAll.has(wi)).toBe(false);
        }
      }

      const lens = defi.deduction.options.map((o) => o.trim().length);
      const ratio = Math.max(...lens) / Math.min(...lens);
      expect(ratio, `${defi.id} options=${lens.join(',')}`).toBeLessThanOrEqual(1.7);
    });
  }
});

describe('sanadEngine — multi-word highlighting anti-cheat (1–6 words)', () => {
  it('supports single word (number & [idx]), 3–5 word phrase, 1 stray non-stopWord, and rejects too_broad/scattered/too_long', () => {
    const defi = DEFIS_SANAD[0];
    const tokens = tokenizeSanad(defi.texteBrut);
    const cle = defi.cles.facteur;
    const core = cle.acceptedWordIndexes[0];

    expect(MAX_HIGHLIGHT_WORDS).toBe(6);
    expect(normalizeWordSelection([core, core, -1, 2])).toEqual(core < 2 ? [core, 2] : [2, core]);

    // 1 mot-noyau seul (number rétrocompatible et [idx])
    expect(evaluerSelectionMots(tokens, core, cle.span, cle.acceptedWordIndexes).ok).toBe(true);
    expect(evaluerSelectionMots(tokens, [core], cle.span, cle.acceptedWordIndexes).ok).toBe(true);

    // Expression complète de 3–5 mots dans le span
    const phraseEnd = Math.min(cle.span[1], cle.span[0] + 3);
    const phrase: number[] = [];
    for (let i = cle.span[0]; i <= phraseEnd; i += 1) phrase.push(i);
    if (!phrase.some((i) => cle.acceptedWordIndexes.includes(i))) phrase.push(core);
    expect(evaluerSelectionMots(tokens, phrase, cle.span, cle.acceptedWordIndexes).ok).toBe(true);

    // 1 mot non-stopWord adjacent hors-span => toléré
    const outsideIdx = tokens.findIndex(
      (t, idx) =>
        (idx === cle.span[0] - 1 || idx === cle.span[1] + 1) &&
        !STOP_WORDS.has(normalizeSanadWord(t.clean)),
    );
    if (outsideIdx >= 0) {
      expect(evaluerSelectionMots(tokens, [outsideIdx, core], cle.span, cle.acceptedWordIndexes).ok).toBe(true);
    }

    // too_broad : >= 2 non-stopWords hors-span à portée contiguë
    const strayNear = tokens
      .map((t, idx) => ({ idx, clean: t.clean }))
      .filter(
        ({ idx, clean }) =>
          (idx < cle.span[0] || idx > cle.span[1]) &&
          Math.abs(idx - core) <= 4 &&
          !STOP_WORDS.has(normalizeSanadWord(clean)),
      )
      .slice(0, 2)
      .map((x) => x.idx);
    if (strayNear.length === 2) {
      const tooBroad = evaluerSelectionMots(
        tokens,
        [core, ...strayNear],
        cle.span,
        cle.acceptedWordIndexes,
      );
      expect(tooBroad.ok).toBe(false);
      expect(tooBroad.reason).toBe('too_broad');
    }

    // scattered : mots très éloignés dans le texte
    const farIdx = core + 10 < tokens.length ? core + 10 : Math.max(0, core - 10);
    const scattered = evaluerSelectionMots(tokens, [core, farIdx], cle.span, cle.acceptedWordIndexes);
    expect(scattered.ok).toBe(false);
    expect(scattered.reason).toBe('scattered');

    // too_long : 7 mots (> MAX_HIGHLIGHT_WORDS)
    const tooLong = evaluerSelectionMots(
      tokens,
      [0, 1, 2, 3, 4, 5, 6],
      cle.span,
      cle.acceptedWordIndexes,
    );
    expect(tooLong.ok).toBe(false);
    expect(tooLong.reason).toBe('too_long');

    // evaluerLectureSanad rétrocompatible (mix number et number[])
    const full = evaluerLectureSanad(
      defi,
      {
        domaine: defi.cles.domaine.acceptedWordIndexes[0],
        facteur: [cle.acceptedWordIndexes[0]],
        objectif: defi.cles.objectif.acceptedWordIndexes.slice(0, 2),
      },
      defi.deduction.correctIndex,
    );
    expect(full.score.isMastered).toBe(true);
    expect(full.score.scoreTotal).toBe(1);
  });

  it('anti-triche doux (unlimitedRange) : accepte 10-12 mots honnêtes, refuse >45% ou chevauchement d’une autre clé', () => {
    const defi = DEFIS_SANAD[0];
    const tokens = tokenizeSanad(defi.texteBrut);
    const cle = defi.cles.domaine;
    const core = cle.acceptedWordIndexes[0];

    // Sélection honnête de 10 mots contenant le mot-noyau sans dépasser 45% du texte
    const startHonest = Math.max(0, Math.min(core, tokens.length - 10));
    const honest10 = Array.from({ length: 10 }, (_, k) => startHonest + k);
    const honestRes = evaluerSelectionMots(tokens, honest10, cle.span, cle.acceptedWordIndexes, {
      unlimitedRange: true,
    });
    expect(honestRes.ok).toBe(true);

    // Sélection > 45% du texte refusée calmement
    const tooManyCount = Math.floor(tokens.length * 0.45) + 2;
    const tooMany = Array.from({ length: tooManyCount }, (_, k) => k);
    const broadRes = evaluerSelectionMots(tokens, tooMany, cle.span, cle.acceptedWordIndexes, {
      unlimitedRange: true,
    });
    expect(broadRes.ok).toBe(false);
    expect(broadRes.reason).toBe('too_broad');

    // Sélection dépassant spanLen + 5 et englobant un mot-noyau d'une autre clé
    const otherCore = defi.cles.facteur.acceptedWordIndexes[0];
    const lo = Math.min(core, otherCore);
    const hi = Math.max(core, otherCore);
    const spanLen = cle.span[1] - cle.span[0] + 1;
    if (hi - lo + 1 > spanLen + 5 && (hi - lo + 1) / tokens.length <= 0.45) {
      const overlap = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
      const overlapRes = evaluateSanadTap(defi, 'domaine', overlap);
      expect(overlapRes.status).toBe('miss');
      expect(overlapRes.feedbackAr).toContain('مفتاح آخر');
    }
  });
});
