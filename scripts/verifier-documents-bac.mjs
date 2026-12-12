#!/usr/bin/env node
// scripts/verifier-documents-bac.mjs
// Vérifie que chaque exercice des 8 sujets publiés (2023–2026) qui mentionne un document
// (« وثيقة » / « شكل » / « جدول » / « منحنى ») dispose bien d'un média visuel valide
// (image WebP officielle dans public/bac/figures/, SVG codé enregistré, graphique SVG ou tableau HTML).
//
// Usage :
//   node scripts/verifier-documents-bac.mjs          → échoue (exit 1) si un exercice avec document n'a aucun média valide
//   node scripts/verifier-documents-bac.mjs --strict → échoue aussi si une sous-figure officielle du corrigé manque

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = process.argv.includes('--strict');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const parentDir = dirname(fileURLToPath(context.parentURL));
      const brut = resolve(parentDir, specifier);
      for (const candidat of [brut, `${brut}.ts`, `${brut}.tsx`, join(brut, 'index.ts')]) {
        if (existsSync(candidat)) {
          return { url: pathToFileURL(candidat).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const REGEX_MENTION_DOC = /(?:الوثيقة|وثيقة|الشكل|شكل|الجدول|جدول|المنحنى|منحنى)/;
const SCHEMAS_INTEGRES = new Set(['synapses-2023', 'thylakoide-2026-2']);

function listerSchemasEnregistres() {
  const srcSchemas = readFileSync(join(RACINE, 'src/components/SchemasBacOfficiels.tsx'), 'utf8');
  const srcFigure = readFileSync(join(RACINE, 'src/components/FigureSujet.tsx'), 'utf8');
  const ids = new Set(SCHEMAS_INTEGRES);
  for (const m of srcSchemas.matchAll(/case\s+['"]([^'"]+)['"]\s*:/g)) ids.add(m[1]);
  for (const m of srcFigure.matchAll(/schema\s*===\s*['"]([^'"]+)['"]/g)) ids.add(m[1]);
  return ids;
}

function listerWebpOfficiels() {
  const dir = join(RACINE, 'public/bac/figures');
  if (!existsSync(dir)) return new Set();
  return new Set(
    readdirSync(dir)
      .filter((f) => f.endsWith('.webp'))
      .map((f) => f.replace(/\.webp$/, '')),
  );
}

/**
 * Compte les sous-figures distinctes attendues dans les documents officiels d'un exercice
 * (ex. « الشكل (أ) », « الشكل (ب) », « الوثيقة 2 », « الوثيقة 3 »).
 */
function compterSousFiguresOfficielles(corrigeExercice) {
  if (!corrigeExercice) return [];
  const slots = [];
  for (const [ip, partie] of (corrigeExercice.parties ?? []).entries()) {
    for (const desc of partie.documents ?? []) {
      const propre = desc.trim();
      if (!propre || propre.startsWith('نصّ قصير')) continue;
      // Une entrée du corrigé peut décrire plusieurs sous-figures séparées par « ؛ (ب) » ou « ؛ (ج) »
      const sous = propre.split(/؛\s*(?=\([أبجدهـ]\))/).map((s) => s.trim()).filter(Boolean);
      for (const s of sous) {
        slots.push(`ج${ip + 1}: ${s.slice(0, 65)}`);
      }
    }
  }
  return slots;
}

async function main() {
  const { SUJETS_PUBLIES } = await import('../src/data/bac/publies.ts');
  const { CORRIGES_PUBLIES } = await import('../src/data/corriges/publies.ts');
  const { FIGURES_SUJETS_PUBLIES } = await import('../src/data/figuresSujetsPublies.ts');

  const schemasEnregistres = listerSchemasEnregistres();
  const webpOfficiels = listerWebpOfficiels();
  const corrigeParId = new Map(CORRIGES_PUBLIES.map((c) => [c.sujetId, c]));

  const erreursBloquantes = [];
  const manquesSousFigures = [];
  const compteurs = {
    sujets: SUJETS_PUBLIES.length,
    exercices: 0,
    exercicesAvecMentionDoc: 0,
    webpOfficiels: 0,
    svgCode: 0,
    svgGraphique: 0,
    tableauHtml: 0,
    sousFiguresAttendues: 0,
    figuresRendues: 0,
  };

  for (const sujet of SUJETS_PUBLIES) {
    const figsSujet = FIGURES_SUJETS_PUBLIES[sujet.id] ?? [];
    const corrige = corrigeParId.get(sujet.id);

    for (const ex of sujet.exercices) {
      compteurs.exercices += 1;
      const textes = [ex.theme];
      for (const p of ex.parties) {
        if (p.titre) textes.push(p.titre);
        if (p.contexte) textes.push(p.contexte);
        if (p.document) textes.push(p.document);
        for (const c of p.consignes) textes.push(c.texte);
      }
      const mentionneDoc = REGEX_MENTION_DOC.test(textes.join('\n'));
      if (mentionneDoc) compteurs.exercicesAvecMentionDoc += 1;

      const figsEx = figsSujet.filter((f) => f.cle.includes(`-e${ex.numero}-`));
      const webpEx = [...webpOfficiels].filter((nom) => nom.startsWith(`${sujet.id}-e${ex.numero}-`));

      if (mentionneDoc && figsEx.length === 0 && webpEx.length === 0) {
        erreursBloquantes.push(
          `${sujet.id} ت${ex.numero} : l'énoncé mentionne une figure (« وثيقة » / « شكل ») sans aucun média visuel.`,
        );
      }

      for (const f of figsEx) {
        compteurs.figuresRendues += 1;
        if (webpOfficiels.has(f.cle)) compteurs.webpOfficiels += 1;
        if (f.type === 'tableau') compteurs.tableauHtml += 1;
        else if (f.type === 'courbe' || f.type === 'colonnes') compteurs.svgGraphique += 1;
        else if (f.type === 'schema') {
          if (!f.schema || !schemasEnregistres.has(f.schema)) {
            erreursBloquantes.push(
              `${sujet.id} ت${ex.numero} (${f.cle}) : schéma « ${f.schema ?? '(vide)'} » non enregistré dans SchemasBacOfficiels.tsx.`,
            );
          } else {
            compteurs.svgCode += 1;
          }
        }
      }

      const cEx = corrige?.exercices.find((e) => e.numero === ex.numero);
      const sousFigs = compterSousFiguresOfficielles(cEx);
      compteurs.sousFiguresAttendues += sousFigs.length;
      if (sousFigs.length > figsEx.length) {
        manquesSousFigures.push({
          id: `${sujet.id} ت${ex.numero}`,
          attendues: sousFigs.length,
          rendues: figsEx.length,
          ecart: sousFigs.length - figsEx.length,
        });
      }
    }
  }

  console.log('── Vérification des documents Bac (2023–2026) ──');
  console.log(`Sujets publiés            : ${compteurs.sujets} (${compteurs.exercices} exercices, ${compteurs.exercicesAvecMentionDoc} avec document)`);
  console.log(`Médias rendus             : ${compteurs.figuresRendues} (SVG codé: ${compteurs.svgCode} · SVG graphique: ${compteurs.svgGraphique} · Tableau HTML: ${compteurs.tableauHtml} · WebP officiel: ${compteurs.webpOfficiels})`);
  console.log(`Sous-figures officielles  : ${compteurs.sousFiguresAttendues} recensées dans les corrigés`);
  console.log(`Erreurs bloquantes        : ${erreursBloquantes.length}`);
  console.log(`Exercices à sous-figures incomplètes : ${manquesSousFigures.length}`);

  if (manquesSousFigures.length > 0) {
    for (const m of manquesSousFigures) {
      console.log(`  - ${m.id} : ${m.rendues}/${m.attendues} figures rendues (${m.ecart} sous-figure(s) manquante(s) ou fusionnée(s))`);
    }
  }

  if (erreursBloquantes.length > 0) {
    console.error('\nÉCHEC (erreurs bloquantes) :');
    for (const e of erreursBloquantes) console.error(`  ✗ ${e}`);
    process.exit(1);
  }

  if (STRICT && manquesSousFigures.length > 0) {
    console.error('\nÉCHEC (--strict) : des sous-figures officielles ne sont pas encore illustrées.');
    process.exit(1);
  }

  console.log('\nRÉSULTAT : OK — chaque exercice mentionnant un document dispose d’un média visuel valide.');
}

main();
