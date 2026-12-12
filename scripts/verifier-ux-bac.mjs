#!/usr/bin/env node
/* global sessionStorage, getComputedStyle */
// scripts/verifier-ux-bac.mjs
// Garde UX automatisée + planche contact visuelle (qa-board.html) pour « المنهجية » et « الباك ».
//
// Parcourt en Chromium headless 390×844 (dir="rtl") :
//   • المنهجية : accueil + parcours guidé 3 diapositives (« ابدأ من هنا ») + 1 gabarit ouvert
//   • Les 8 sujets officiels publiés (2023–2026, م1/م2) × 3 exercices (ت1, ت2, ت3) :
//       - Étape 0 (Document d'abord) : zéro question, CTA vert unique, présence réelle de document
//       - Étape 1 (Carte active unique) : <= 65 mots, aucun paragraphe > 90px (TEXT_WALL),
//         scrollHeight <= 1400, <= 1 CTA vert, zéro jargon technique, zéro débordement horizontal
//       - Vérification du barème 0.25 ن (Étape 3) : somme des cases à cocher === points déclarés (delta === 0)
//
// Usage :
//   npm run verifier:ux-bac
//   UX_GUARD_URL=http://localhost:3000 npm run verifier:ux-bac   (optionnel : cible un serveur déjà lancé)

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER_TEMP = join(RACINE, '.qa-temp');
const FICHIER_BOARD = join(RACINE, 'qa-board.html');

const VIEWPORT = { width: 390, height: 844 };
const REGEX_MENTION_DOC = /(?:الوثيقة|وثيقة|الشكل|شكل|الجدول|جدول|المنحنى|منحنى)/;
const JARGON_INTERDIT = [
  'الميكرو-مهمة',
  'الميكرو-مهمّة',
  'فكّ القفل',
  'مهمة بسيطة',
  'مهمّة بسيطة',
];

const LIMITES = {
  maxWordsActiveStep: 65,
  maxWordsTemplateCard: 25,
  maxParagraphHeightPx: 90,
  maxScrollHeightActive: 1400,
  maxPrimaryGreenCta: 1,
  maxScrollWidth: 390,
};

// Permet l'import direct des modules TS (src/data/bac/publies.ts) sans compilation séparée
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

function compterMotsArabes(texte) {
  const m = String(texte || '').match(/[\u0600-\u06FF]+/g);
  return m ? m.length : 0;
}

function echapperHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function detecterBinaireChromium() {
  const candidats = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
  ].filter(Boolean);
  for (const chemin of candidats) {
    if (existsSync(chemin)) return chemin;
  }
  return undefined;
}

function mentionneDocumentExercice(ex) {
  const morceaux = [ex.theme];
  for (const p of ex.parties ?? []) {
    if (p.titre) morceaux.push(p.titre);
    if (p.contexte) morceaux.push(p.contexte);
    if (p.document) morceaux.push(p.document);
    for (const c of p.consignes ?? []) {
      if (c.texte) morceaux.push(c.texte);
    }
  }
  return REGEX_MENTION_DOC.test(morceaux.join('\n'));
}

/**
 * Compte les sous-figures distinctes attendues dans les documents officiels d'un exercice
 * (même règle exacte que scripts/verifier-documents-bac.mjs).
 */
function compterSousFiguresOfficielles(corrigeExercice) {
  if (!corrigeExercice) return [];
  const slots = [];
  for (const [ip, partie] of (corrigeExercice.parties ?? []).entries()) {
    for (const desc of partie.documents ?? []) {
      const propre = desc.trim();
      if (!propre || propre.startsWith('نصّ قصير')) continue;
      const sous = propre
        .split(/؛\s*(?=\([أبجدهـ]\))/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const s of sous) {
        slots.push(`ج${ip + 1}: ${s.slice(0, 65)}`);
      }
    }
  }
  return slots;
}

async function demarrerServeurSiNecessaire() {
  if (process.env.UX_GUARD_URL) {
    return { url: process.env.UX_GUARD_URL, fermer: async () => {} };
  }
  if (!existsSync(join(RACINE, 'dist', 'index.html'))) {
    throw new Error('dist/index.html introuvable — exécutez « npm run build » avant npm run verifier:ux-bac.');
  }
  const serveur = await preview({
    root: RACINE,
    configFile: join(RACINE, 'vite.config.ts'),
    preview: {
      host: '127.0.0.1',
      port: 0,
      strictPort: false,
    },
    logLevel: 'silent',
  });
  const addr = serveur.httpServer.address();
  const port = typeof addr === 'object' && addr ? addr.port : 4173;
  return {
    url: `http://127.0.0.1:${port}`,
    fermer: async () => {
      await new Promise((resolveClose) => serveur.httpServer.close(() => resolveClose()));
    },
  };
}

/**
 * Mesure standard dans le DOM rendu (390×844) pour un écran donné.
 */
async function inspecterEcran(page, options = {}) {
  const {
    cardSelector = null,
    surfaceSelector = null,
    checkDocs = false,
    checkScrollContainer = true,
  } = options;

  return page.evaluate(
    ({ cardSel, surfSel, inspectDocs, inspectScroll, maxParaPx, jargonList }) => {
      const estVisible = (el) => {
        if (!el) return false;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) {
          return false;
        }
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };

      const focusShells = Array.from(document.querySelectorAll('[data-focus-shell="true"]')).filter(
        (el) => estVisible(el),
      );
      const activeSurface =
        (surfSel ? document.querySelector(surfSel) : null) ||
        (focusShells.length > 0 ? focusShells[focusShells.length - 1] : document.body);

      const rootEl = cardSel ? document.querySelector(cardSel) : activeSurface;
      const cardText = rootEl ? rootEl.innerText || '' : '';
      const surfaceText = activeSurface ? activeSurface.innerText || '' : '';
      const bodyText = document.body.innerText || '';

      // Hauteur réelle de défilement : fenêtre + conteneur principal (SujetsOfficiels utilise flex-1 overflow-y-auto)
      let scrollHeight = document.documentElement.scrollHeight;
      if (inspectScroll) {
        const scrollers = [
          activeSurface.querySelector('main'),
          document.querySelector('[data-focus-shell="true"] main'),
          document.querySelector('main'),
        ].filter(Boolean);
        for (const sc of scrollers) {
          const r = sc.getBoundingClientRect();
          const h = Math.round(sc.scrollHeight + Math.max(0, r.top));
          if (h > scrollHeight) scrollHeight = h;
        }
      }

      const scrollWidth = document.documentElement.scrollWidth;

      // Comptage des CTA verts principaux visibles sur la surface active au premier plan
      const ctasVerts = Array.from(activeSurface.querySelectorAll('.studio-cta-primary')).filter(
        (el) => estVisible(el),
      );

      // Détection TEXT_WALL : tout paragraphe visible > maxParaPx (90px) dans la carte / zone ciblée
      const scopePara = rootEl || activeSurface;
      const textWalls = [];
      for (const p of scopePara.querySelectorAll('p')) {
        if (!estVisible(p)) continue;
        const rect = p.getBoundingClientRect();
        if (rect.height > maxParaPx) {
          textWalls.push({
            height: Math.round(rect.height),
            excerpt: (p.innerText || '').trim().slice(0, 70),
          });
        }
      }

      // Jargon interdit sur la surface active
      const jargon = jargonList.filter((mot) => surfaceText.includes(mot) || bodyText.includes(mot));

      // Vérification des documents visuels rendus (img naturalWidth > 0 | svg width > 120 | table visible)
      let docs = { imgs: 0, svgs: 0, tables: 0, total: 0, brokenImgs: 0 };
      if (inspectDocs) {
        const docScope =
          document.querySelector('[data-testid="sujets-step0-document"]') ||
          document.querySelector('[data-testid="sujets-sanad-documents"]') ||
          activeSurface;
        const imgs = Array.from(docScope.querySelectorAll('img')).filter((img) => estVisible(img));
        const validImgs = imgs.filter((img) => img.complete && img.naturalWidth > 0);
        const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).length;
        const svgs = Array.from(docScope.querySelectorAll('svg')).filter((svg) => {
          if (!estVisible(svg)) return false;
          const r = svg.getBoundingClientRect();
          return r.width > 120;
        });
        const tables = Array.from(docScope.querySelectorAll('table')).filter((t) => estVisible(t));
        docs = {
          imgs: validImgs.length,
          svgs: svgs.length,
          tables: tables.length,
          total: validImgs.length + svgs.length + tables.length,
          brokenImgs,
        };
      }

      return {
        cardText,
        surfaceText,
        scrollHeight: Math.round(scrollHeight),
        scrollWidth: Math.round(scrollWidth),
        primaryGreenCtaCount: ctasVerts.length,
        textWalls,
        jargon,
        docs,
      };
    },
    {
      cardSel: cardSelector,
      surfSel: surfaceSelector,
      inspectDocs: checkDocs,
      inspectScroll: checkScrollContainer,
      maxParaPx: LIMITES.maxParagraphHeightPx,
      jargonList: JARGON_INTERDIT,
    },
  );
}

/**
 * Vérifie la somme exacte des cases 0.25 ن dans GrilleCorrection025 (Étape 3).
 */
async function verifierBaremeDom(page, baremeAttendu) {
  return page.evaluate((baremeExo) => {
    const parseArFloat = (str) => {
      if (!str) return NaN;
      const latin = str.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(',', '.');
      const m = latin.match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : NaN;
    };

    const blocs = Array.from(document.querySelectorAll('[data-testid^="onec-rubric-"]'));
    let maxDeltaQuestion = 0;
    let totalQuestionsDeclared = 0;
    let totalCheckboxesSum = 0;
    let checkboxCount = 0;
    const details = [];

    for (const bloc of blocs) {
      const testid = bloc.getAttribute('data-testid') || '';
      const badge = bloc.querySelector('.studio-brass-tag');
      const badgeText = badge ? badge.textContent || '' : '';
      // Format attendu : "0/1.50 ن" ou "0/2 ن"
      const parts = badgeText.split('/');
      const declaredMax = parts.length >= 2 ? parseArFloat(parts[1]) : NaN;

      const items = Array.from(bloc.querySelectorAll('[data-testid^="critere-025-"]'));
      let sumItems = 0;
      for (const item of items) {
        const cb = item.querySelector('input[type="checkbox"]');
        if (!cb) continue;
        checkboxCount += 1;
        // Le dernier span porte "+0.25 ن"
        const spans = item.querySelectorAll('span');
        const ptsSpan = spans[spans.length - 1];
        const pts = parseArFloat(ptsSpan ? ptsSpan.textContent : '');
        if (Number.isFinite(pts)) {
          sumItems += pts;
        }
      }

      const delta = Number.isFinite(declaredMax) ? Math.abs(sumItems - declaredMax) : 999;
      if (delta > maxDeltaQuestion) maxDeltaQuestion = delta;
      if (Number.isFinite(declaredMax)) totalQuestionsDeclared += declaredMax;
      totalCheckboxesSum += sumItems;

      details.push({
        testid,
        declaredMax,
        sumItems: Math.round(sumItems * 100) / 100,
        delta: Math.round(delta * 1000) / 1000,
      });
    }

    const deltaExo = Math.abs(totalCheckboxesSum - baremeExo);
    const rubricDelta = Math.round(Math.max(maxDeltaQuestion, deltaExo) * 1000) / 1000;

    return {
      questionCount: blocs.length,
      checkboxCount,
      declaredSum: Math.round(totalQuestionsDeclared * 100) / 100,
      checkboxSum: Math.round(totalCheckboxesSum * 100) / 100,
      baremeAttendu: baremeExo,
      rubricDelta,
      details,
    };
  }, baremeAttendu);
}

async function capturer(page, nomFichier) {
  const chemin = join(DOSSIER_TEMP, nomFichier);
  await page.screenshot({ path: chemin });
  const base64 = readFileSync(chemin).toString('base64');
  return { cheminRelatif: `.qa-temp/${nomFichier}`, dataUri: `data:image/png;base64,${base64}` };
}

function genererQaBoardHtml(rapport) {
  const {
    genereLe,
    total,
    passCount,
    failCount,
    missingDocs,
    incompleteSubFigures,
    textWalls,
    rubricFailures,
    maxStep1Words,
    totalRenderedSubFigures,
    totalExpectedSubFigures,
    sections,
  } = rapport;

  const badgeStatutGlobal =
    failCount === 0
      ? '<span class="pill pass">ALL PASS · 0 FAIL</span>'
      : `<span class="pill fail">${failCount} FAIL DÉTECTÉ(S)</span>`;

  const blocAlertes = [
    missingDocs.length > 0
      ? `<div class="alert"><strong>MISSING_DOC (${missingDocs.length}) :</strong> ${missingDocs.map(echapperHtml).join(' · ')}</div>`
      : '',
    incompleteSubFigures.length > 0
      ? `<div class="alert"><strong>INCOMPLETE_SUBFIGURES (${incompleteSubFigures.length}) :</strong> ${incompleteSubFigures.map(echapperHtml).join(' · ')}</div>`
      : '',
    textWalls.length > 0
      ? `<div class="alert"><strong>TEXT_WALL (${textWalls.length}) :</strong> ${textWalls.map(echapperHtml).join(' · ')}</div>`
      : '',
    rubricFailures.length > 0
      ? `<div class="alert"><strong>RUBRIC_DELTA (${rubricFailures.length}) :</strong> ${rubricFailures.map(echapperHtml).join(' · ')}</div>`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlSections = sections
    .map((sec) => {
      const secFail = sec.cards.filter((c) => !c.pass).length;
      const cardsHtml = sec.cards
        .map((c) => {
          const statusClass = c.pass ? 'pass' : 'fail';
          const statusLabel = c.pass ? 'PASS' : 'FAIL';
          const reasonsHtml =
            c.reasons.length > 0
              ? `<ul class="reasons">${c.reasons.map((r) => `<li>${echapperHtml(r)}</li>`).join('')}</ul>`
              : '';
          const baremeTxt =
            c.metrics.baremeLabel != null ? echapperHtml(c.metrics.baremeLabel) : '—';
          const docsTxt =
            c.metrics.docsLabel != null ? echapperHtml(c.metrics.docsLabel) : '—';
          const wordsLabel =
            c.kind === 'step0' ? 'mots (doc)' : c.kind === 'step1' ? 'mots (étape)' : 'mots';

          return `
          <article class="card ${statusClass}" data-status="${statusClass}" data-section="${echapperHtml(sec.groupKey)}">
            <div class="card-head">
              <div class="card-title-wrap">
                <span class="card-title">${echapperHtml(c.title)}</span>
                <span class="card-sub">${echapperHtml(c.subtitle)}</span>
              </div>
              <span class="pill ${statusClass}">${statusLabel}</span>
            </div>
            <button type="button" class="shot-btn" data-fullsrc="${c.shot.dataUri}" data-caption="${echapperHtml(`${sec.title} — ${c.title}`)}">
              <img src="${c.shot.dataUri}" alt="${echapperHtml(c.title)}" loading="lazy" />
            </button>
            <div class="metrics">
              <span><strong>${wordsLabel}</strong> ${c.metrics.words}</span>
              <span><strong>hauteur</strong> ${c.metrics.scrollHeight}px</span>
              <span><strong>docs</strong> ${docsTxt}</span>
              <span><strong>barème</strong> ${baremeTxt}</span>
            </div>
            ${reasonsHtml}
          </article>`;
        })
        .join('\n');

      return `
      <section class="group" data-group="${echapperHtml(sec.groupKey)}">
        <div class="group-head">
          <h2>${echapperHtml(sec.title)}</h2>
          <span class="group-meta">${sec.cards.length} écrans · ${secFail === 0 ? '100% PASS' : `${secFail} FAIL`}</span>
        </div>
        <div class="grid">
          ${cardsHtml}
        </div>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>QA Board — بوصلة العلوم (المنهجية & الباك)</title>
  <style>
    :root {
      --bg: #0f1412;
      --surface: #171f1c;
      --surface-2: #1f2a25;
      --border: #2a3932;
      --ink: #eef4f1;
      --muted: #98aea4;
      --pass: #10b981;
      --pass-bg: rgba(16, 185, 129, 0.14);
      --fail: #ef4444;
      --fail-bg: rgba(239, 68, 68, 0.16);
      --brass: #d6b36a;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.45;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(15, 20, 18, 0.94);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
    }
    .topbar-row {
      max-width: 1480px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand h1 {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }
    .brand .ts {
      font-size: 12px;
      color: var(--muted);
    }
    .stats {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .stat-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 6px 12px;
      font-size: 12.5px;
      font-weight: 700;
    }
    .stat-box strong { font-variant-numeric: tabular-nums; }
    .stat-box.pass-box { border-color: rgba(16,185,129,.4); color: #6ee7b7; }
    .stat-box.fail-box { border-color: rgba(239,68,68,.45); color: #fca5a5; }
    .filters {
      max-width: 1480px;
      margin: 10px auto 0;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .filter-btn {
      background: var(--surface);
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .filter-btn.active {
      background: var(--pass-bg);
      color: #6ee7b7;
      border-color: rgba(16,185,129,.5);
    }
    .alerts {
      max-width: 1480px;
      margin: 10px auto 0;
      display: grid;
      gap: 6px;
    }
    .alert {
      background: var(--fail-bg);
      border: 1px solid rgba(239,68,68,.45);
      color: #fecaca;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 12.5px;
    }
    .ok-banner {
      max-width: 1480px;
      margin: 10px auto 0;
      background: var(--pass-bg);
      border: 1px solid rgba(16,185,129,.35);
      color: #a7f3d0;
      border-radius: 10px;
      padding: 7px 12px;
      font-size: 12.5px;
      font-weight: 600;
    }
    main {
      max-width: 1480px;
      margin: 0 auto;
      padding: 20px;
      display: grid;
      gap: 28px;
    }
    .group-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      border-bottom: 1px solid var(--border);
      padding-bottom: 8px;
      margin-bottom: 14px;
    }
    .group-head h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
      color: var(--brass);
    }
    .group-meta {
      font-size: 12px;
      color: var(--muted);
      font-weight: 600;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
      gap: 14px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .card.fail {
      border-color: rgba(239, 68, 68, 0.7);
      box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.25);
    }
    .card-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .card-title-wrap {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .card-title {
      font-size: 12.5px;
      font-weight: 800;
      color: var(--ink);
    }
    .card-sub {
      font-size: 11px;
      color: var(--muted);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.03em;
      white-space: nowrap;
    }
    .pill.pass { background: var(--pass-bg); color: #34d399; border: 1px solid rgba(16,185,129,.4); }
    .pill.fail { background: var(--fail-bg); color: #f87171; border: 1px solid rgba(239,68,68,.5); }
    .shot-btn {
      padding: 0;
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
      background: #0a0d0c;
      cursor: zoom-in;
      display: block;
      width: 100%;
    }
    .shot-btn img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 390 / 844;
      object-fit: cover;
      object-position: top;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
    }
    .metrics span {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 4px 7px;
      color: var(--ink);
    }
    .metrics strong {
      color: var(--muted);
      font-weight: 600;
      margin-right: 4px;
    }
    .reasons {
      margin: 0;
      padding-left: 16px;
      color: #fca5a5;
      font-size: 11px;
      display: grid;
      gap: 3px;
    }
    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(0, 0, 0, 0.85);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .lightbox.open { display: flex; }
    .lightbox-inner {
      max-height: 94vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .lightbox-inner img {
      max-height: 86vh;
      width: auto;
      border-radius: 14px;
      border: 1px solid var(--border);
    }
    .lightbox-cap {
      font-size: 13px;
      font-weight: 700;
      color: #eef4f1;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-row">
      <div class="brand">
        <h1>QA Board — المنهجية &amp; الباك (390×844 RTL)</h1>
        <span class="ts">${echapperHtml(genereLe)}</span>
      </div>
      <div class="stats">
        ${badgeStatutGlobal}
        <span class="stat-box">Total: <strong>${total}</strong></span>
        <span class="stat-box pass-box">PASS: <strong>${passCount}</strong></span>
        <span class="stat-box fail-box">FAIL: <strong>${failCount}</strong></span>
        <span class="stat-box">Step 1 max: <strong>${maxStep1Words}/${LIMITES.maxWordsActiveStep} mots</strong></span>
        <span class="stat-box ${incompleteSubFigures.length === 0 ? 'pass-box' : 'fail-box'}">Sub-figs: <strong>${totalRenderedSubFigures}/${totalExpectedSubFigures}</strong></span>
      </div>
    </div>
    <div class="filters">
      <button type="button" class="filter-btn active" data-filter="all">Tous (${total})</button>
      <button type="button" class="filter-btn" data-filter="fail">FAIL uniquement (${failCount})</button>
      <button type="button" class="filter-btn" data-filter="methodo">المنهجية</button>
      <button type="button" class="filter-btn" data-filter="bac">الباك (8 sujets)</button>
    </div>
    ${
      blocAlertes
        ? `<div class="alerts">${blocAlertes}</div>`
        : `<div class="ok-banner">0 MISSING_DOC · 0 INCOMPLETE_SUBFIGURES (${totalRenderedSubFigures}/${totalExpectedSubFigures} figs) · Step 1 max ${maxStep1Words}/${LIMITES.maxWordsActiveStep} mots · 0 TEXT_WALL · 0 RUBRIC_DELTA · 0 OVERFLOW · 0 CONSOLE ERRORS</div>`
    }
  </header>

  <main>
    ${htmlSections}
  </main>

  <div id="lightbox" class="lightbox" role="dialog" aria-modal="true">
    <div class="lightbox-inner">
      <img id="lb-img" src="" alt="" />
      <div id="lb-cap" class="lightbox-cap"></div>
    </div>
  </div>

  <script>
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.card');
    const groups = document.querySelectorAll('.group');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-filter');
        cards.forEach((c) => {
          const st = c.getAttribute('data-status');
          const sec = c.getAttribute('data-section');
          const show =
            mode === 'all' ||
            (mode === 'fail' && st === 'fail') ||
            (mode === 'methodo' && sec === 'methodo') ||
            (mode === 'bac' && sec !== 'methodo');
          c.classList.toggle('hidden', !show);
        });
        groups.forEach((g) => {
          const visible = g.querySelectorAll('.card:not(.hidden)').length;
          g.classList.toggle('hidden', visible === 0);
        });
      });
    });

    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbCap = document.getElementById('lb-cap');
    document.querySelectorAll('.shot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.getAttribute('data-fullsrc') || '';
        lbCap.textContent = btn.getAttribute('data-caption') || '';
        lb.classList.add('open');
      });
    });
    lb.addEventListener('click', () => lb.classList.remove('open'));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') lb.classList.remove('open');
    });
  </script>
</body>
</html>`;
}

async function main() {
  const { SUJETS_PUBLIES } = await import('../src/data/bac/publies.ts');
  const { CORRIGES_PUBLIES } = await import('../src/data/corriges/publies.ts');
  const corrigeParId = new Map(CORRIGES_PUBLIES.map((c) => [c.sujetId, c]));

  rmSync(DOSSIER_TEMP, { recursive: true, force: true });
  mkdirSync(DOSSIER_TEMP, { recursive: true });

  const { url, fermer: fermerServeur } = await demarrerServeurSiNecessaire();
  const executablePath = detecterBinaireChromium();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const sections = [];
  const missingDocs = [];
  const incompleteSubFigures = [];
  const textWalls = [];
  const rubricFailures = [];
  let totalRenderedSubFigures = 0;
  let totalExpectedSubFigures = 0;

  try {
    const context = await browser.newContext({ viewport: VIEWPORT, locale: 'ar-DZ' });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(`PAGEERROR: ${err.message}`));

    const drainErrors = () => consoleErrors.splice(0, consoleErrors.length);

    // Pré-remplissage localStorage/sessionStorage (onboarding terminé + Pass Bac actif pour auditer les 8 sujets)
    await page.addInitScript(() => {
      const today = new Date().toISOString().slice(0, 10);
      const prev = JSON.parse(localStorage.getItem('murajih_svt_v1') || '{}');
      localStorage.setItem(
        'murajih_svt_v1',
        JSON.stringify({
          ...prev,
          onboarding: { ...(prev.onboarding || {}), termine: true },
          diagnosticDecideLe: today,
          diagnosticTermine: true,
        }),
      );
      localStorage.setItem(
        'boussole_pass_bac_v1',
        JSON.stringify({
          actif: true,
          saison: '2026-2027',
          expireLe: '2027-06-30',
          activeLe: today,
        }),
      );
      sessionStorage.setItem('kunz_demarrage', '1');
      sessionStorage.setItem('kunz_session_v1', '1');
    });

    // ═══════════════════════════════════════════════════════════════════════
    // SECTION 1 : المنهجية (Landing + 3 slides + 1 expanded template)
    // ═══════════════════════════════════════════════════════════════════════
    const methodoCards = [];
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.getByRole('button', { name: 'الباك والمنهجية' }).click();
    await page.getByTestId('btn-open-guide-60s').waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(450);

    // 1.1 Landing المنهجية
    {
      const errs = drainErrors();
      const shot = await capturer(page, 'methodo-landing.png');
      const m = await inspecterEcran(page, {
        cardSelector: '[data-testid="methode-express-panel"]',
      });
      const extra = await page.evaluate(() => {
        const panel = document.querySelector('[data-testid="bac-studio-page"]');
        const txt = panel ? panel.innerText : '';
        return {
          svgs: document.querySelectorAll('[data-testid="bac-studio-page"] svg').length,
          hasBadge: txt.includes('ابدأ من هنا'),
          hasPath:
            txt.includes('مثال محلول') &&
            txt.includes('جرّب باللمس') &&
            txt.includes('القوالب السريعة'),
        };
      });
      const words = compterMotsArabes(m.cardText);
      const reasons = [];
      if (!extra.hasBadge) reasons.push('Badge «ابدأ من هنا» absent');
      if (!extra.hasPath) reasons.push('Parcours numéroté 1→2→3 incomplet');
      if (extra.svgs > 0) reasons.push(`${extra.svgs} <svg> détecté(s) dans bac-studio-page`);
      if (m.scrollWidth > LIMITES.maxScrollWidth) reasons.push(`OVERFLOW ${m.scrollWidth}px`);
      if (m.primaryGreenCtaCount > LIMITES.maxPrimaryGreenCta)
        reasons.push(`CTAs verts: ${m.primaryGreenCtaCount}`);
      if (m.textWalls.length > 0) {
        reasons.push(`TEXT_WALL (${m.textWalls[0].height}px)`);
        textWalls.push(`المنهجية (Accueil): ${m.textWalls[0].height}px`);
      }
      if (m.jargon.length > 0) reasons.push(`Jargon: ${m.jargon.join(', ')}`);
      if (errs.length > 0) reasons.push(`Console errors: ${errs.length}`);

      methodoCards.push({
        id: 'methodo-landing',
        kind: 'methodo',
        title: 'المنهجية — Accueil',
        subtitle: 'ابدأ من هنا · 1 → 2 → 3',
        pass: reasons.length === 0,
        reasons,
        shot,
        metrics: {
          words,
          scrollHeight: m.scrollHeight,
          docsLabel: 'N/A',
          baremeLabel: 'N/A',
        },
      });
    }

    // 1.2 Guide 60s — 3 slides
    await page.getByTestId('btn-open-guide-60s').click();
    await page.getByTestId('guide-methodo-60s-modal').waitFor({ state: 'visible', timeout: 5000 });
    for (let slide = 1; slide <= 3; slide++) {
      await page.waitForTimeout(250);
      const errs = drainErrors();
      const shot = await capturer(page, `methodo-guide-slide-${slide}.png`);
      const m = await inspecterEcran(page, {
        cardSelector: '[data-testid="guide-methodo-60s-modal"] main',
        surfaceSelector: '[data-testid="guide-methodo-60s-modal"]',
        checkScrollContainer: false,
      });
      const words = compterMotsArabes(m.cardText);
      const reasons = [];
      if (words > LIMITES.maxWordsActiveStep)
        reasons.push(`wordCount ${words} > ${LIMITES.maxWordsActiveStep}`);
      if (m.scrollWidth > LIMITES.maxScrollWidth) reasons.push(`OVERFLOW ${m.scrollWidth}px`);
      if (m.primaryGreenCtaCount > LIMITES.maxPrimaryGreenCta)
        reasons.push(`CTAs verts: ${m.primaryGreenCtaCount}`);
      if (m.textWalls.length > 0) {
        reasons.push(`TEXT_WALL (${m.textWalls[0].height}px)`);
        textWalls.push(`المنهجية Guide Slide ${slide}: ${m.textWalls[0].height}px`);
      }
      if (slide === 2 && (!m.cardText.includes('المطلوب:') || !m.cardText.includes('تجنّب:'))) {
        reasons.push('Slide 2 sans «المطلوب:» + «تجنّب:»');
      }
      if (slide === 3 && !m.surfaceText.includes('الآن دورك')) {
        reasons.push('Slide 3 sans «الآن دورك»');
      }
      if (errs.length > 0) reasons.push(`Console errors: ${errs.length}`);

      methodoCards.push({
        id: `methodo-guide-slide-${slide}`,
        kind: 'methodo',
        title: `مثال 60 ثا — Slide ${slide}/3`,
        subtitle: slide === 1 ? 'الخطأ 0.50 ن' : slide === 2 ? 'الإجابة الكاملة' : 'الآن دورك ←',
        pass: reasons.length === 0,
        reasons,
        shot,
        metrics: {
          words,
          scrollHeight: m.scrollHeight,
          docsLabel: 'N/A',
          baremeLabel: 'N/A',
        },
      });

      if (slide < 3) {
        await page.getByTestId('btn-guide60-next').click();
      }
    }
    // Fermer la modale Guide 60s
    await page.getByTestId('btn-guide60-close').click();
    await page.waitForTimeout(200);

    // 1.3 Gabarit ouvert («التحليل») — strictement <= 25 mots (✓ المطلوب + ⚠️ تجنّب)
    await page.getByTestId('moule-toggle-analyse').click();
    await page.getByTestId('moule-body-analyse').waitFor({ state: 'visible', timeout: 3000 });
    await page.getByTestId('moule-body-analyse').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    {
      const errs = drainErrors();
      const shot = await capturer(page, 'methodo-template-analyse.png');
      const m = await inspecterEcran(page, {
        cardSelector: '[data-testid="moule-body-analyse"]',
      });
      const words = compterMotsArabes(m.cardText);
      const reasons = [];
      if (words > LIMITES.maxWordsTemplateCard)
        reasons.push(`Template words ${words} > ${LIMITES.maxWordsTemplateCard}`);
      if (!m.cardText.includes('المطلوب:') || !m.cardText.includes('تجنّب:')) {
        reasons.push('Manque «✓ المطلوب» ou «⚠️ تجنّب»');
      }
      if (m.textWalls.length > 0) {
        reasons.push(`TEXT_WALL (${m.textWalls[0].height}px)`);
        textWalls.push(`المنهجية Gabarit التحليل: ${m.textWalls[0].height}px`);
      }
      if (m.scrollWidth > LIMITES.maxScrollWidth) reasons.push(`OVERFLOW ${m.scrollWidth}px`);
      if (errs.length > 0) reasons.push(`Console errors: ${errs.length}`);

      methodoCards.push({
        id: 'methodo-template-analyse',
        kind: 'methodo',
        title: 'القالب المفتوح — التحليل',
        subtitle: '✓ المطلوب + ⚠️ تجنّب (≤ 25 mots)',
        pass: reasons.length === 0,
        reasons,
        shot,
        metrics: {
          words,
          scrollHeight: m.scrollHeight,
          docsLabel: 'N/A',
          baremeLabel: 'N/A',
        },
      });
    }

    sections.push({
      groupKey: 'methodo',
      title: 'المنهجية — Parcours débutant guidé',
      cards: methodoCards,
    });

    // ═══════════════════════════════════════════════════════════════════════
    // SECTION 2 : LES 8 SUJETS OFFICIELS PUBLIÉS (2023–2026 · م1 / م2)
    // ═══════════════════════════════════════════════════════════════════════
    for (const sujet of SUJETS_PUBLIES) {
      const sujetCards = [];

      const corrigeSujet = corrigeParId.get(sujet.id);

      for (const ex of sujet.exercices) {
        const mentionDoc = mentionneDocumentExercice(ex);
        const corEx = corrigeSujet?.exercices.find((ce) => ce.numero === ex.numero);
        const expectedSubFigures = compterSousFiguresOfficielles(corEx).length;
        const tag = `${sujet.id} ت${ex.numero}`;

        // Ouvrir directement le couple (sujet.id, ex.numero) via sessionStorage + onglet مواضيع الباك
        await page.evaluate(
          ({ annee, sujetId, exoNum }) => {
            sessionStorage.setItem(
              'kunz_sujets_nav_v1',
              JSON.stringify({
                annee,
                sujetId,
                exoActif: exoNum,
                exoNum,
                modeAutonomie: 'boussole',
                filtreFigures: false,
              }),
            );
          },
          { annee: sujet.annee, sujetId: sujet.id, exoNum: ex.numero },
        );

        await page.goto(url, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);
        await page.getByRole('button', { name: 'الباك والمنهجية' }).click();
        await page.getByTestId('tab-bac-sujets').click();
        await page.getByTestId('btn-open-sujets-bac').click();
        await page.getByTestId('sujets-step0-document').waitFor({ state: 'visible', timeout: 8000 });
        await page.waitForTimeout(300);

        // ── ÉTAPE 0 : Document d'abord (zéro question) ──
        const errs0 = drainErrors();
        const shot0 = await capturer(page, `bac-${sujet.id}-e${ex.numero}-step0.png`);
        const m0 = await inspecterEcran(page, {
          cardSelector: '[data-testid="sujets-step0-document"]',
          checkDocs: true,
        });
        const checks0 = await page.evaluate(() => ({
          hasQuestions: !!document.querySelector('[data-testid="micro-task-1-decode"]'),
          hasProgressBar: !!document.querySelector('[data-testid="sujets-progress-bar"]'),
          hasOptionsBtn: !!document.querySelector('[data-testid="btn-sujets-options"]'),
          hasStartCta: !!document.querySelector('[data-testid="btn-start-from-doc"]'),
        }));

        totalExpectedSubFigures += expectedSubFigures;
        totalRenderedSubFigures += m0.docs.total;

        const reasons0 = [];
        if (checks0.hasQuestions) reasons0.push('Questions visibles dès Step 0');
        if (!checks0.hasProgressBar) reasons0.push('Barre de progression absente');
        if (!checks0.hasOptionsBtn) reasons0.push('Menu «⋮ خيارات» absent');
        if (!checks0.hasStartCta) reasons0.push('CTA «فهمت الوثيقة · ابدأ التمرين» absent');
        if (m0.primaryGreenCtaCount > LIMITES.maxPrimaryGreenCta)
          reasons0.push(`CTAs verts: ${m0.primaryGreenCtaCount}`);
        if (m0.scrollWidth > LIMITES.maxScrollWidth) reasons0.push(`OVERFLOW ${m0.scrollWidth}px`);
        if (m0.jargon.length > 0) reasons0.push(`Jargon: ${m0.jargon.join(', ')}`);
        if (m0.docs.brokenImgs > 0) reasons0.push(`Images cassées: ${m0.docs.brokenImgs}`);
        if (mentionDoc && m0.docs.total === 0) {
          reasons0.push(`MISSING_DOC (${tag})`);
          missingDocs.push(tag);
        } else if (expectedSubFigures > 0 && m0.docs.total < expectedSubFigures) {
          reasons0.push(`INCOMPLETE_SUBFIGURES (${m0.docs.total}/${expectedSubFigures})`);
          incompleteSubFigures.push(`${tag} (${m0.docs.total}/${expectedSubFigures})`);
        }
        if (errs0.length > 0) reasons0.push(`Console errors: ${errs0.length}`);

        const docsLabel0 =
          expectedSubFigures > 0
            ? `${m0.docs.total}/${expectedSubFigures} figs`
            : mentionDoc
              ? `${m0.docs.total} ok`
              : `${m0.docs.total} (texte)`;

        sujetCards.push({
          id: `bac-${sujet.id}-e${ex.numero}-step0`,
          kind: 'step0',
          title: `ت${ex.numero} (${ex.bareme} ن) — Étape 0`,
          subtitle: 'الوثيقة أوّلًا (0 question)',
          pass: reasons0.length === 0,
          reasons: reasons0,
          shot: shot0,
          metrics: {
            words: compterMotsArabes(m0.cardText),
            scrollHeight: m0.scrollHeight,
            docsLabel: docsLabel0,
            renderedDocs: m0.docs.total,
            expectedDocs: expectedSubFigures,
            baremeLabel: `${ex.bareme} ن`,
          },
        });

        // ── ÉTAPE 1 : Carte active unique (1 question à la fois) ──
        await page.getByTestId('btn-start-from-doc').click();
        await page.getByTestId('micro-task-1-decode').waitFor({ state: 'visible', timeout: 5000 });
        await page.waitForTimeout(250);

        const errs1 = drainErrors();
        const shot1 = await capturer(page, `bac-${sujet.id}-e${ex.numero}-step1.png`);
        const m1 = await inspecterEcran(page, {
          cardSelector: '[data-testid="micro-task-1-decode"]',
        });
        const checks1 = await page.evaluate(() => ({
          hasDocPill: !!document.querySelector('[data-testid="btn-open-doc-sheet"]'),
          hasHintChip: !!document.querySelector('[data-testid="btn-hint-mt1"]'),
          hasMt2: !!document.querySelector('[data-testid="micro-task-2-action"]'),
          hasMt3: !!document.querySelector('[data-testid="micro-task-3-correction"]'),
        }));

        // ── VÉRIFICATION BARÈME 0.25 ن (Étape 3 via ⋮ خيارات → تخطّ إلى التصحيح) ──
        await page.getByTestId('btn-sujets-options').click();
        await page.getByTestId('btn-skip-to-correction').waitFor({ state: 'visible', timeout: 4000 });
        await page.getByTestId('btn-skip-to-correction').click();
        await page.getByTestId('micro-task-3-correction').waitFor({ state: 'visible', timeout: 5000 });
        await page.waitForTimeout(150);

        const baremeCheck = await verifierBaremeDom(page, ex.bareme);
        const errs3 = drainErrors();

        const words1 = compterMotsArabes(m1.cardText);
        const reasons1 = [];
        if (checks1.hasMt2 || checks1.hasMt3) reasons1.push('Cartes empilées simultanément');
        if (!checks1.hasDocPill) reasons1.push('Pilule «📄 عرض الوثيقة» absente');
        if (!checks1.hasHintChip) reasons1.push('Indice «💡 من أين أبدأ؟» absent');
        if (words1 > LIMITES.maxWordsActiveStep)
          reasons1.push(`wordCount ${words1} > ${LIMITES.maxWordsActiveStep}`);
        if (m1.textWalls.length > 0) {
          reasons1.push(`TEXT_WALL (${m1.textWalls[0].height}px)`);
          textWalls.push(`${tag} Step 1: ${m1.textWalls[0].height}px`);
        }
        if (m1.scrollHeight > LIMITES.maxScrollHeightActive)
          reasons1.push(`scrollHeight ${m1.scrollHeight} > ${LIMITES.maxScrollHeightActive}`);
        if (m1.primaryGreenCtaCount > LIMITES.maxPrimaryGreenCta)
          reasons1.push(`CTAs verts: ${m1.primaryGreenCtaCount}`);
        if (m1.scrollWidth > LIMITES.maxScrollWidth) reasons1.push(`OVERFLOW ${m1.scrollWidth}px`);
        if (m1.jargon.length > 0) reasons1.push(`Jargon: ${m1.jargon.join(', ')}`);
        if (baremeCheck.rubricDelta > 0.001) {
          reasons1.push(
            `RUBRIC_DELTA ${baremeCheck.rubricDelta} (cases=${baremeCheck.checkboxSum} vs barème=${ex.bareme})`,
          );
          rubricFailures.push(
            `${tag}: Δ=${baremeCheck.rubricDelta} (${baremeCheck.checkboxSum}/${ex.bareme})`,
          );
        }
        if (errs1.length + errs3.length > 0)
          reasons1.push(`Console errors: ${errs1.length + errs3.length}`);

        sujetCards.push({
          id: `bac-${sujet.id}-e${ex.numero}-step1`,
          kind: 'step1',
          title: `ت${ex.numero} (${ex.bareme} ن) — Étape 1`,
          subtitle: 'بطاقة خطوة واحدة + باريم 0.25 ن',
          pass: reasons1.length === 0,
          reasons: reasons1,
          shot: shot1,
          metrics: {
            words: words1,
            scrollHeight: m1.scrollHeight,
            docsLabel: checks1.hasDocPill ? 'pilule ok' : 'absent',
            baremeLabel: `${baremeCheck.checkboxSum}/${ex.bareme} ن (Δ=${baremeCheck.rubricDelta})`,
          },
        });
      }

      sections.push({
        groupKey: sujet.id,
        title: `باك ${sujet.annee} · الموضوع ${sujet.numero} (${sujet.id})`,
        cards: sujetCards,
      });
    }
  } finally {
    await browser.close();
    await fermerServeur();
  }

  const allCards = sections.flatMap((s) => s.cards);
  const total = allCards.length;
  const passCount = allCards.filter((c) => c.pass).length;
  const failCount = total - passCount;
  const step1Cards = allCards.filter((c) => c.kind === 'step1');
  const maxStep1Words =
    step1Cards.length > 0 ? Math.max(...step1Cards.map((c) => c.metrics.words)) : 0;

  const rapport = {
    genereLe: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    total,
    passCount,
    failCount,
    missingDocs,
    incompleteSubFigures,
    textWalls,
    rubricFailures,
    maxStep1Words,
    totalRenderedSubFigures,
    totalExpectedSubFigures,
    sections,
  };

  writeFileSync(FICHIER_BOARD, genererQaBoardHtml(rapport), 'utf8');

  // Tableau récapitulatif terminal (séparation explicite Step 1 actif vs Step 0 documents + parité sous-figures)
  console.log('\n══════════════════════════════════════════════════════════════════════════════════════════════');
  console.log('  UX GUARD — المنهجية & الباك (390×844 RTL · Parité sous-figures ONEC)');
  console.log('══════════════════════════════════════════════════════════════════════════════════════════════');
  console.log(
    `${'Section'.padEnd(16)} | ${'Écrans'.padEnd(6)} | ${'PASS'.padEnd(5)} | ${'FAIL'.padEnd(5)} | Détails (Step 1 actif vs Step 0 docs)`,
  );
  console.log('─────────────────┼────────┼───────┼───────┼───────────────────────────────────────────────────');
  for (const sec of sections) {
    const p = sec.cards.filter((c) => c.pass).length;
    const f = sec.cards.length - p;
    let details;
    if (f > 0) {
      details = sec.cards
        .filter((c) => !c.pass)
        .map((c) => `${c.title}: ${c.reasons.join('; ')}`)
        .join(' | ');
    } else if (sec.groupKey === 'methodo') {
      const maxM = Math.max(...sec.cards.map((c) => c.metrics.words));
      const maxH = Math.max(...sec.cards.map((c) => c.metrics.scrollHeight));
      details = `max ${maxM} mots (accueil/slides/gabarit) · max ${maxH}px`;
    } else {
      const s1 = sec.cards.filter((c) => c.kind === 'step1');
      const s0 = sec.cards.filter((c) => c.kind === 'step0');
      const maxS1 = Math.max(...s1.map((c) => c.metrics.words));
      const maxS1H = Math.max(...s1.map((c) => c.metrics.scrollHeight));
      const maxS0 = Math.max(...s0.map((c) => c.metrics.words));
      const rend = s0.reduce((acc, c) => acc + (c.metrics.renderedDocs || 0), 0);
      const exp = s0.reduce((acc, c) => acc + (c.metrics.expectedDocs || 0), 0);
      details = `Step1 max ${maxS1}/65 mots (${maxS1H}px) · Step0 docs ${rend}/${exp} figs (${maxS0} mots SVG/tab)`;
    }
    console.log(
      `${sec.groupKey.padEnd(16)} | ${String(sec.cards.length).padEnd(6)} | ${String(p).padEnd(5)} | ${String(f).padEnd(5)} | ${details}`,
    );
  }
  console.log('══════════════════════════════════════════════════════════════════════════════════════════════');
  console.log(
    `TOTAL: ${total} écrans | PASS: ${passCount} | FAIL: ${failCount} | Step1 max: ${maxStep1Words}/${LIMITES.maxWordsActiveStep} mots | Sub-figs: ${totalRenderedSubFigures}/${totalExpectedSubFigures}`,
  );
  console.log(
    `GUARDS: MISSING_DOC: ${missingDocs.length} | INCOMPLETE_SUBFIGURES: ${incompleteSubFigures.length} | TEXT_WALL: ${textWalls.length} | RUBRIC_DELTA: ${rubricFailures.length}`,
  );
  console.log(`Planche contact générée : ${FICHIER_BOARD}`);
  console.log(`Captures brutes         : ${DOSSIER_TEMP}/\n`);

  if (failCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('ERREUR FATALE verifier-ux-bac :', err);
  process.exit(1);
});
