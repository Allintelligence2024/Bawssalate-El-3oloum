#!/usr/bin/env node
// بوابة التحقّق الصارمة (Anti-Cheat Universal Bac Gate — 8 sujets 2023–2026).
// الاستخدام:
//   node scripts/verifier-bac-antitriche.mjs                 (يفحص المواضيع الـ 8)
//   node scripts/verifier-bac-antitriche.mjs --sujet=2026-1  (يفحص موضوعًا واحدًا)
//   node scripts/verifier-bac-antitriche.mjs --lot=A         (2026-2, 2025-1, 2025-2)
//   node scripts/verifier-bac-antitriche.mjs --lot=B         (2024-1, 2024-2, 2023-1, 2023-2)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const ALL_SUJETS = ['2026-1', '2026-2', '2025-1', '2025-2', '2024-1', '2024-2', '2023-1', '2023-2'];
const LOTS = {
  pilot: ['2026-1'],
  A: ['2026-2', '2025-1', '2025-2'],
  B: ['2024-1', '2024-2', '2023-1', '2023-2'],
};

const GENERIC_TRAPS = [
  'الدواء يقتل البكتيريا',
  'اسم البروتين/الدواء/الطفرة',
  'تثبيت هذا المؤشّر في ورقة الباك',
];

const FIGURE_SPOILERS = [
  { cle: '2026-2-e1-thylakoide', interdit: 'الوسط (أ) الحشوة' },
  { cle: '2025-2-e1-doc1', interdit: 'إنتاج ATP' },
  { cle: '2024-1-e1-doc1', interdit: 'تثبيط النسخ العكسي' },
  { cle: '2023-1-e1-synapses', interdit: 'PPSI' },
  { cle: '2023-2-e1-doc1', interdit: 'عبر TCR وCMH I' },
];

function countWords(text) {
  return String(text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function parseArgs() {
  const args = process.argv.slice(2);
  let sujets = ALL_SUJETS;
  for (const a of args) {
    if (a.startsWith('--sujet=')) {
      sujets = a.slice('--sujet='.length).split(',').filter(Boolean);
    } else if (a.startsWith('--lot=')) {
      const lotKey = a.slice('--lot='.length);
      if (LOTS[lotKey]) sujets = LOTS[lotKey];
    }
  }
  return { sujets };
}

async function main() {
  const { sujets } = parseArgs();
  const vite = await createServer({
    root: ROOT,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  const failures = [];
  const fail = (scope, msg) => failures.push(`[FAIL] ${scope}: ${msg}`);

  try {
    // 1. فحص قفل منع الغشّ في المكوّنات الأساسية
    const moteurSrc = fs.readFileSync(path.join(ROOT, 'src/components/bac/MoteurBacUniversel.tsx'), 'utf8');
    const grilleSrc = fs.readFileSync(path.join(ROOT, 'src/components/bac/GrilleCorrection025.tsx'), 'utf8');
    const routerSrc = fs.readFileSync(path.join(ROOT, 'src/components/bac/MoteurBoussoleBac.tsx'), 'utf8');

    if (moteurSrc.includes('أصبت كلّ المؤشّرات')) {
      fail('anti-cheat', 'MoteurBacUniversel contient encore « أصبت كلّ المؤشّرات ».');
    }
    if (!moteurSrc.includes('lectureSeule')) {
      fail('anti-cheat', 'MoteurBacUniversel doit passer lectureSeule à GrilleCorrection025.');
    }
    if (grilleSrc.includes('أصبت كلّ المؤشّرات')) {
      fail('anti-cheat', 'GrilleCorrection025 contient encore « أصبت كلّ المؤشّرات ».');
    }
    if (!grilleSrc.includes('!lectureSeule')) {
      fail('anti-cheat', 'GrilleCorrection025 doit bloquer les cases manuelles quand lectureSeule=true.');
    }
    if (!routerSrc.includes('BAC_UNIVERSEL_8')) {
      fail('anti-cheat', 'MoteurBoussoleBac doit router les 8 sujets via BAC_UNIVERSEL_8.');
    }

    // 2. فحص خلوّ وثائق السند من كشف البيانات المرقّمة (Zero Spoilers)
    const { FIGURES_SUJETS_PUBLIES } = await vite.ssrLoadModule('/src/data/figuresSujetsPublies.ts');
    for (const sp of FIGURE_SPOILERS) {
      const allFigs = Object.values(FIGURES_SUJETS_PUBLIES).flat();
      const fig = allFigs.find((f) => f.cle === sp.cle);
      if (fig && `${fig.titre} ${fig.legende}`.includes(sp.interdit)) {
        fail('spoilers', `Figure ${sp.cle} révèle encore « ${sp.interdit} ».`);
      }
    }

    // 3. فحص المواضيع المستهدفة مقابل الإجابات النموذجية الرسمية ONEC
    const { BAC_UNIVERSEL_8 } = await vite.ssrLoadModule('/src/data/bac/universel/index.ts');
    const { SUJETS_PUBLIES } = await vite.ssrLoadModule('/src/data/bac/publies.ts');
    const { corrigePublieDe } = await vite.ssrLoadModule('/src/data/corriges/publies.ts');

    const rows = [];

    for (const sujetId of sujets) {
      const specSujet = BAC_UNIVERSEL_8[sujetId];
      const sujetOfficiel = SUJETS_PUBLIES.find((s) => s.id === sujetId);
      const corrige = corrigePublieDe(sujetId);

      const counts = {
        sujetId,
        planSchema: 0,
        hypothesis: 0,
        causeEffect: 0,
        clozeGlobal: 0,
        fragments: 0,
        delta: 0,
        failsBefore: failures.length,
      };

      if (!specSujet) {
        fail(sujetId, 'Absent de BAC_UNIVERSEL_8.');
        rows.push({ ...counts, fails: failures.length - counts.failsBefore });
        continue;
      }
      if (!sujetOfficiel || !corrige) {
        fail(sujetId, 'Sujet officiel ou corrigé ONEC introuvable.');
        rows.push({ ...counts, fails: failures.length - counts.failsBefore });
        continue;
      }

      let totalSujet = 0;

      for (const exoNum of [1, 2, 3]) {
        const exoSpec = specSujet[exoNum];
        const exoOff = sujetOfficiel.exercices.find((e) => e.numero === exoNum);
        const exoCor = corrige.exercices.find((e) => e.numero === exoNum);
        const scopeExo = `${sujetId}:e${exoNum}`;

        if (!exoSpec || !exoOff || !exoCor) {
          fail(scopeExo, 'Exercice manquant.');
          continue;
        }

        const expectedBareme = exoNum === 1 ? 5 : exoNum === 2 ? 7 : 8;
        let sumExo = 0;

        // التحقّق من تغطية 100% من تعليمات التمرين
        const officialKeys = [];
        exoOff.parties.forEach((p, pi) => {
          p.consignes.forEach((_, ci) => {
            officialKeys.push(`${sujetId}-e${exoNum}-p${pi}-c${ci}`);
          });
        });

        const specKeys = exoSpec.questions.map((q) => q.cle);
        for (const k of officialKeys) {
          if (!specKeys.includes(k)) {
            fail(scopeExo, `Consigne officielle non couverte: ${k}`);
          }
        }

        for (const q of exoSpec.questions) {
          const scopeQ = `${sujetId}:e${exoNum}:${q.id}`;
          const pCor = exoCor.parties[q.partieIndex];
          const rCor = pCor?.reponses.find((r) => r.consigne === q.consigneIndex);
          const expectedPts = rCor?.points ?? q.points;

          // مجموع المعايير + حدّ 0.75 ن للمعيار
          const sumCrit = Math.round(q.criteres.reduce((a, c) => a + c.points, 0) * 100) / 100;
          if (Math.abs(sumCrit - expectedPts) > 0.001) {
            fail(scopeQ, `Somme critères (${sumCrit}) != barème ONEC (${expectedPts}).`);
          }
          if (Math.abs(q.points - expectedPts) > 0.001) {
            fail(scopeQ, `q.points (${q.points}) != barème ONEC (${expectedPts}).`);
          }
          for (const c of q.criteres) {
            if (c.points > 0.75) {
              fail(scopeQ, `Critère trop gros (${c.points} > 0.75 ن): ${c.texte}`);
            }
          }
          sumExo = Math.round((sumExo + sumCrit) * 100) / 100;

          // خلوّ فخّ المصحّح من النصوص العامّة
          if (!q.piege || q.piege.trim().length < 15) {
            fail(scopeQ, 'Piège du correcteur manquant ou trop court.');
          }
          for (const gen of GENERIC_TRAPS) {
            if (q.piege.includes(gen)) {
              fail(scopeQ, `Piège générique interdit détecté: ${gen}`);
            }
          }

          // فحص المصفوفة الصارمة (Type de question -> Ateliers obligatoires)
          const kinds = q.ateliers.map((a) => a.kind);
          const consigneText = exoOff.parties[q.partieIndex]?.consignes[q.consigneIndex]?.texte ?? '';
          const verbe = exoOff.parties[q.partieIndex]?.consignes[q.consigneIndex]?.verbe ?? '';

          if (/مخطّط|مخطط/.test(`${verbe} ${consigneText}`) && !kinds.includes('planSchema')) {
            fail(scopeQ, 'Question schéma sans PlanSchemaBuilder.');
          }
          if (/(?:اقترح|قدّم|قدِّم|صغ|صُغ)\s+فرضي/.test(`${verbe} ${consigneText}`) && !kinds.includes('hypothesis')) {
            fail(scopeQ, 'Question hypothèse sans HypothesisBuilder.');
          }
          if (q.typeMatrice === 'schema' && !kinds.includes('planSchema')) {
            fail(scopeQ, 'typeMatrice=schema sans planSchema.');
          }
          if (q.typeMatrice === 'hypothese' && !kinds.includes('hypothesis')) {
            fail(scopeQ, 'typeMatrice=hypothese sans hypothesis.');
          }
          if (q.typeMatrice === 'justification' && !kinds.includes('causeEffect')) {
            fail(scopeQ, 'typeMatrice=justification sans causeEffect.');
          }
          if (q.typeMatrice === 'texteScientifique') {
            if (!kinds.includes('ordonner') || !kinds.includes('clozeGlobal')) {
              fail(scopeQ, 'texteScientifique doit combiner ordonner + clozeGlobal.');
            }
          }
          if (q.typeMatrice === 'demonstration') {
            if (!kinds.includes('trier') || !kinds.includes('ordonner')) {
              fail(scopeQ, 'demonstration doit combiner trier + ordonner.');
            }
          }
          if (q.typeMatrice === 'restitution' && !kinds.includes('clozeGlobal')) {
            fail(scopeQ, 'restitution doit utiliser clozeGlobal.');
          }

          // فحص جودة كلّ ورشة على حدة
          for (const at of q.ateliers) {
            const scopeA = `${scopeQ}:${at.id}`;
            const headerWords = countWords(`${at.titre} ${at.consigne} ${at.indice}`);
            if (headerWords > 65) {
              fail(scopeA, `Texte de carte trop long (${headerWords} > 65 mots).`);
            }

            if (at.kind === 'planSchema') {
              counts.planSchema += 1;
              if (at.branches.length < 2) fail(scopeA, 'planSchema doit avoir >= 2 branches.');
              const slots = at.branches.flatMap((b) => b.noeuds.filter((n) => n.bonne));
              if (slots.length < 4) fail(scopeA, `planSchema doit avoir >= 4 cases vides (${slots.length}).`);
              if (at.distracteurs.length < 2) fail(scopeA, 'planSchema doit avoir >= 2 distracteurs.');
              for (const d of at.distracteurs) {
                if (!at.whyAr[d]) fail(scopeA, `Distracteur sans whyAr: ${d}`);
              }
            } else if (at.kind === 'hypothesis') {
              counts.hypothesis += 1;
              const totalWords = at.motsJustes.length + at.motsPieges.length;
              if (totalWords < 16 || totalWords > 20) {
                fail(scopeA, `HypothesisBuilder doit contenir 16–20 mots (actuel: ${totalWords}).`);
              }
              if (at.motsPieges.length < 6 || at.motsPieges.length > 8) {
                fail(scopeA, `HypothesisBuilder doit contenir 6–8 mots pièges (actuel: ${at.motsPieges.length}).`);
              }
              if (at.defi5.length !== 5) {
                fail(scopeA, `defi5 doit contenir exactement 5 hypothèses (actuel: ${at.defi5.length}).`);
              } else {
                const valides = at.defi5.filter((h) => h.valide);
                if (valides.length !== 1) fail(scopeA, `defi5 doit avoir exactement 1 valide (${valides.length}).`);
                for (const h of at.defi5.filter((x) => !x.valide)) {
                  if (!h.whyAr || h.whyAr.trim().length < 8) fail(scopeA, `defi5 piège sans whyAr: ${h.id}`);
                }
              }
            } else if (at.kind === 'causeEffect') {
              counts.causeEffect += 1;
              if (at.causes.length !== 4 || at.effets.length !== 4) {
                fail(scopeA, 'causeEffect doit être strictement 4x4.');
              }
              if (!at.causes.some((c) => c.id === at.bonneCauseId)) fail(scopeA, 'bonneCauseId invalide.');
              if (!at.effets.some((e) => e.id === at.bonEffetId)) fail(scopeA, 'bonEffetId invalide.');
            } else if (at.kind === 'clozeGlobal') {
              counts.clozeGlobal += 1;
              const bankSize = at.bonnes.length + at.distracteurs.length;
              if (at.mode === 'texte') {
                if (at.bonnes.length < 4 || at.bonnes.length > 6) {
                  fail(scopeA, `clozeGlobal texte doit avoir 4–6 trous (${at.bonnes.length}).`);
                }
                if (bankSize < 12 || bankSize > 15) {
                  fail(scopeA, `clozeGlobal texte doit avoir une banque de 12–15 mots (${bankSize}).`);
                }
                if ((at.segments?.length ?? 0) !== at.bonnes.length + 1) {
                  fail(scopeA, 'segments.length doit égaler bonnes.length + 1.');
                }
              } else {
                if (at.distracteurs.length < 2) fail(scopeA, 'clozeGlobal legende doit avoir >= 2 distracteurs.');
                if ((at.reperes?.length ?? 0) !== at.bonnes.length) {
                  fail(scopeA, 'reperes.length doit égaler bonnes.length.');
                }
              }
              const uniqueBonnes = new Set(at.bonnes);
              if (uniqueBonnes.size !== at.bonnes.length) {
                fail(scopeA, 'clozeGlobal contient des bonnes réponses dupliquées.');
              }
            } else if (at.kind === 'ordonner') {
              counts.fragments += 1;
              const distractors = at.distractors ?? [];
              if (distractors.length < 1) {
                fail(scopeA, 'ordonner doit inclure au moins 1 fragment piège (distractor).');
              }
              for (const it of [...at.items, ...distractors]) {
                const w = countWords(it.texte);
                if (w > 6) {
                  fail(scopeA, `Fragment trop long (${w} > 6 mots): "${it.texte}"`);
                }
                if (!it.whyAr || it.whyAr.trim().length < 6) {
                  fail(scopeA, `Fragment sans whyAr: ${it.id}`);
                }
              }
            }
          }
        }

        if (Math.abs(sumExo - expectedBareme) > 0.001) {
          fail(scopeExo, `Somme exercice (${sumExo}) != ${expectedBareme}.`);
        }
        totalSujet = Math.round((totalSujet + sumExo) * 100) / 100;
      }

      counts.delta = Math.round((totalSujet - 20) * 100) / 100;
      if (Math.abs(counts.delta) > 0.001) {
        fail(sujetId, `Total sujet (${totalSujet}) != 20.00.`);
      }
      rows.push({ ...counts, fails: failures.length - counts.failsBefore });
    }

    console.log('\n=== AUDIT BAC ANTI-TRICHE UNIVERSEL (2023–2026) ===');
    console.log('| Sujet | PlanSchema | Hypothesis | CauseEffect | ClozeGlobal | Fragments | Δ Barème | FAIL |');
    console.log('|-------|------------|------------|-------------|-------------|-----------|----------|------|');
    for (const r of rows) {
      console.log(
        `| ${r.sujetId.padEnd(5)} | ${String(r.planSchema).padEnd(10)} | ${String(r.hypothesis).padEnd(10)} | ${String(r.causeEffect).padEnd(11)} | ${String(r.clozeGlobal).padEnd(11)} | ${String(r.fragments).padEnd(9)} | ${r.delta.toFixed(2).padEnd(8)} | ${String(r.fails).padEnd(4)} |`,
      );
    }

    if (failures.length > 0) {
      console.error(`\n❌ ${failures.length} FAIL détecté(s):`);
      for (const f of failures.slice(0, 60)) console.error(`  ${f}`);
      if (failures.length > 60) console.error(`  ... et ${failures.length - 60} autres.`);
      process.exitCode = 1;
    } else {
      console.log(`\n✅ 0 FAIL sur ${rows.length} sujet(s) contrôlé(s).`);
    }
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
