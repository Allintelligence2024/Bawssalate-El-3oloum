# Deep Repository Cleanup & Build Hygiene Report — Bawssalate El 3oloum (بوصلة العلوم)

**Date:** 2026-12-10  
**Scope:** Surgical, zero-regression dead-code elimination, media/asset hygiene, offline PWA shell optimization, and build verification across `src/`, `public/`, `plans/`, `scripts/`, `dist/`, and root configuration.

---

## 1. Before vs After Scorecard

| Metric | Before (Baseline) | After (Clean Build) | Delta |
| --- | --- | --- | --- |
| **Total repo size** (excl. `node_modules`, `.git`) | 129 MB | **103 MB** | **-26 MB (-20.2%)** |
| **`public/` size** | 53 MB | **42 MB** | **-11 MB (-20.8%)** |
| **`dist/` production bundle size** | 60 MB | **48 MB** | **-12 MB (-20.0%)** |
| **`.md` / AI dump files inside `dist/`** | 1 (`8.9 MB`) + 9 dumps | **0** | **-10.2 MB removed** |
| **Offline PWA shell (`coquille`)** | 2.19 Mio | **1.64 Mio** | **-0.55 Mio (-25.1%)** |
| **Offline on-demand pack (`contenu`)** | — | **4.39 Mio** (32 entries, incl. `audioMourchid-*.js`) | **0 coherence issues** |
| **`src/` size** | 8.9 MB | **8.7 MB** | **-200 KB** |
| **`plans/` size** | 1,003 KB | **925 KB** | **-78 KB** |
| **`scripts/` size** | 309 KB | **259 KB** | **-50 KB** |
| **Total files** (excl. `node_modules`, `.git`) | 1,430 | **1,369** | **-61 files** |
| **`src/components/` files** (`.ts`/`.tsx`) | 142 | **139** | **-4 dead components removed** (`+1 FocusShell.tsx`) |
| **Largest JS chunks in `dist/assets/`** | `index` 1.25 MB, `Methodologie` 563 KB | `index` 1.2 MB, `Methodologie` 540 KB | Cleaner startup shell |

---

## 2. Tier A — Deleted Files Manifest (100% Proven Zero References)

### Zone 1 — Root Temp Folders & Browser Artifacts
| Path | Size | Zero-Reference Proof |
| --- | --- | --- |
| `audit-reports/` (empty dir) | 0 KB | Empty local audit output directory; excluded in `.gitignore`. |
| `.playwright-cli/` | 4.2 MB | Ephemeral headless browser trace/screenshot cache; recreated on demand and excluded in `.gitignore`. |

### Zone 2 — Unused AI Studio Dumps in `public/assets/aistudio/` (10 files — 10.17 MB freed in `public/` & `dist/`)
*(Protected & kept: `public/assets/aistudio/u1-dna-rna_3bc50d48.png` — 37 KB, actively referenced in `src/data/masariReels.ts`.)*

| Path | Size | Zero-Reference Proof |
| --- | --- | --- |
| `public/assets/aistudio/discover_personnage_700480f3.md` | 8,935.7 KB | 0 references in `src/`, `public/`, `index.html`, `sw.js`. |
| `public/assets/aistudio/image_039b9db0.png` | 633.4 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/code_artifact_c5f266b7.html` | 198.2 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/3d_8a0752e9.html` | 162.8 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/image_ea720142.png` | 142.0 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/code_artifact__1__31a65f80.html` | 86.3 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/image_7261e86f.png` | 76.9 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/image_f462d7b3.png` | 73.5 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/image_37ea9064.png` | 52.0 KB | 0 references anywhere in repo. |
| `public/assets/aistudio/image_a2e6cb08.png` | 49.3 KB | 0 references anywhere in repo. |

**Dynamic media verified 100% live (zero false positives):**
- All 55 `/audio/lecons/*.mp3` and 10 `/audio/mourchid/*.mp3` capsules verified reachable via HTTP HEAD.
- All 86 `/lecons/img/*`, 5 `/lecons/schemas/*`, 58 `/mindmap/img/*`, and 4 `/icons/*` verified live.
- Optimized 2 oversized Masari PNGs to pass the `150 KB` offline file budget with identical pixel dimensions:
  - `public/assets/masari/u6-chloroplast.png`: `194 KB → 63 KB` (`372×354`, -68%)
  - `public/assets/masari/u7-mitochondria.png`: `179 KB → 53 KB` (`390×374`, -70%)

### Zone 3 — Dead Source Code, Orphaned Components & Legacy Tests (12 files — 126.6 KB)
| Path | Size | Zero-Reference Proof |
| --- | --- | --- |
| `src/components/CartePlan30Jours.tsx` | 13.0 KB | 0 runtime imports; retired in V5 One-Road Home. |
| `src/components/CarteProfilCompetences.tsx` | 4.7 KB | 0 production imports; only referenced by removed dead test block in `accessibilite.test.tsx`. |
| `src/components/GuideAccueil.tsx` | 10.7 KB | 0 runtime imports; `Energie` type cleanly migrated to `src/types.ts`. |
| `src/components/SujetGuide.tsx` | 19.1 KB | 0 production imports; superseded by `SujetsOfficiels.tsx` / `EntraineurSujet.tsx`. |
| `src/utils/parcoursSujet.ts` | 6.4 KB | 0 production imports; only used by deleted `SujetGuide.tsx`. |
| `src/utils/tadarobatiResume.ts` | 3.5 KB | 0 production imports; `Tadarobati.tsx` V5/V6 no longer displays giant denominators. |
| `src/utils/tadarobatiResume.node.test.ts` | 2.1 KB | Unit test for deleted `tadarobatiResume.ts`. |
| `src/data/methodologie/enquetesAutopsie.ts` | 53.3 KB | 0 production or test imports across entire repository. |
| `src/data/methodologie/index.ts` | 0.1 KB | Barrel exporting only deleted `enquetesAutopsie.ts` / `logique.ts`; 0 imports. |
| `src/data/methodologie/logique.ts` | 6.0 KB | 0 production or test imports across entire repository. |
| `src/__tests__/sujet-guide-ui.test.tsx` | 6.1 KB | Legacy UI test for deleted `SujetGuide.tsx`. |
| `src/utils/__tests__/parcours-sujet.test.ts` | 4.5 KB | Legacy unit test for deleted `parcoursSujet.ts`. |

### Zone 4 — Raw QA Logs & XML UI Dumps in `plans/` (12 files — 77.7 KB)
| Path | Size | Zero-Reference Proof |
| --- | --- | --- |
| `plans/QA-APP-ARTEMIS-2026-11-22-logcat.txt` | 1.5 KB | Raw historical Android logcat dump. |
| `plans/QA-APP-ARTEMIS-2026-11-22-ui-00-lancement.xml` | 0.1 KB | Raw Android UIAutomator XML dump. |
| `plans/QA-APP-ARTEMIS-2026-11-22-android-details.json` | 13.7 KB | Raw historical QA probe JSON dump. |
| `plans/QA-APP-ARTEMIS-2026-11-22-web-full.json` | 3.7 KB | Raw historical QA probe JSON dump. |
| `plans/QA-APP-ARTEMIS-2026-11-22-web-https-final.json` | 16.5 KB | Raw historical QA probe JSON dump. |
| `plans/QA-APP-ARTEMIS-2026-11-22-web-local-final.json` | 16.5 KB | Raw historical QA probe JSON dump. |
| `plans/screenshots/ui-00-lancement.xml` | 4.4 KB | Raw Android UIAutomator XML dump. |
| `plans/screenshots/ui-01-after-wait.xml` | 4.4 KB | Raw Android UIAutomator XML dump. |
| `plans/screenshots/ui-02-reinstall.xml` | 4.4 KB | Raw Android UIAutomator XML dump. |
| `plans/screenshots/ui-03-after-wait.xml` | 2.7 KB | Raw Android UIAutomator XML dump. |
| `plans/screenshots/ui-10-now.xml` | 4.4 KB | Raw Android UIAutomator XML dump. |
| `plans/screenshots/ui-20-home.xml` | 4.4 KB | Raw Android UIAutomator XML dump. |

### Zone 5 — Duplicate Lockfile & Generated Script Report (2 files — 132.0 KB)
| Path | Size | Zero-Reference Proof |
| --- | --- | --- |
| `bun.lock` | 82.9 KB | Unused lockfile; `.github/workflows/ci.yml` and build strictly use `npm` (`package-lock.json`). |
| `scripts/drills-rapport.md` | 49.1 KB | Generated report output of `scripts/importer-drills.mjs`; 0 references in runtime or tests. |

---

## 3. Tier B — Quarantined Candidates (Kept for Human Sign-Off)

| Path | Size | Current Status | Recommendation |
| --- | --- | --- | --- |
| `plans/**/*.md` & helper scripts | ~925 KB | Historical product specs, QA notes, and design plans. | Archive to a separate docs branch/wiki or delete once no longer needed for product history. |
| `modules/boussole/` | 959 KB | Active CI target verified by `npm run verifier:inventaire-boussole` (28 files). | **Keep** while Boussole offline lab module is maintained. |
| `scripts/` author tooling (`generer-schemas-svt.mjs`, `frequence-bac.py`, `importer-drills.mjs`, `importer-images-lecons.mjs`, etc.) | 259 KB | Authoring & content pipeline scripts (not bundled in `dist/`). | **Keep** for content authoring and CI verification (`verifier-*.mjs`, `sync-metrics.mjs`). |
| `src/utils/plan30Jours.ts` | 14.4 KB | Tested by 3 unit tests; currently not mounted on Home. | **Quarantine:** Delete if 30-day plan will not return in `مستواي`, or re-mount behind a drawer. |
| `src/utils/conseilRubrique.ts` | 2.7 KB | Referenced by `scripts/moustakchif-coach.node-test.ts`. | **Quarantine:** Keep until coach script is retired. |
| `src/data/methodologie/exercicesUnite1.ts` & `verbesEtMethodes.ts` | 37.0 KB | Tested by `src/utils/__tests__/niveau3.test.ts`. | **Quarantine:** Keep until legacy methodo bank is superseded. |
| `README.md` | 89.8 KB | Checked automatically by `npm run verifier:metriques`. | **Keep** (metrics auto-synced via `scripts/sync-metrics.mjs`). |
| `.aistudio/` | 1.4 MB | Active AI Studio platform artifact directory; excluded from git and `dist/`. | **Do not touch** inside AI Studio environment. |

---

## 4. Configuration, CSS & Offline Hygiene Changes

- **`.gitignore`:** Hardened with `Thumbs.db`, `bousala-sauvegarde*.json`, and `carnet-failles*.json` alongside `.aistudio/`, `audit-reports/`, `.playwright-cli/`, `dist/`, `*.tsbuildinfo`, `.DS_Store`, `*.log`, and `*.zip`.
- **`package.json`:** Audited all dependencies — **0 unused packages found** (`@capacitor/*` used by Android build, `postgres` used by `scripts/verifier-parite-rls.mjs`, `axe-core`/`jsdom`/`playwright` used by test & CI suites).
- **`src/App.tsx` (Lazy Audio Chunk Fix):** Replaced static `import { audioPourUnite } from './data/audioMourchid'` with dynamic `chargerAudioMourchid()` from `./utils/audioMourchidChargeur`, moving `audioMourchid-*.js` out of the startup shell and back into the on-demand offline `contenu` precache bundle.
- **`src/index.css` (Dead CSS Pruning):** Removed ~230 lines of proven zero-reference selectors & keyframes (`.greet-row`, `.streak`, `.hero-quest .mascot/.mission/.foot-note`, `.btn-hero-mini`, `.ecran-maquette .rhythm/.head-row/.pill*/.week-dots/.day/.bead/.quick-row/.drills/.chips-row/.chip`, `.fade-in*`, `.slide-up`, `.confetti-*`, `.fullscreen-mode`, `.theme-clair/.theme-sombre`, `.masari-compass-aura/.masari-eyelids/.masari-sprout`).
- **`public/sw.js` & `dist/precache-manifest.json`:** Rebuilt cleanly from scratch (`rm -rf dist && npm run build`); verified `COQUILLE` (7 entries, `1.64 Mio`) and `contenu` (32 entries, `4.39 Mio`) match `sw.js` rules with 0 mismatches.
- **`README.md`:** Synced automatically via `node scripts/sync-metrics.mjs` (`108` test files, `1.64 Mio` shell, `4.39 Mio` content).

---

## 5. Verification Gate Proof (100% Passed)

| Check | Result | Details |
| --- | --- | --- |
| `npx tsc --noEmit` | **PASS** | 0 TypeScript errors |
| `npm run lint` | **PASS** | 0 ESLint errors |
| `npm test` (Vitest + Boussole) | **PASS** | 108/108 files, 896/896 tests passing |
| `src/**/*.node-test.ts` | **PASS** | 83/83 tests passing |
| `rm -rf dist && npm run build` | **PASS** | Clean build, 0 `.md` files in `dist/` |
| `node scripts/verifier-drills.mjs` | **PASS** | 700 items, 0 problems |
| `node scripts/verifier-hors-ligne.mjs` | **PASS** | 271 HTTP checks, **0 coherence issues**, **0 HTTP/type failures** |
| `npm run verifier:deploiement` | **PASS** | Shell `1.64 Mio` (under `2.25 Mio` limit), 0 problems |
| `npm run verifier:inventaire-boussole` | **PASS** | 28 files coherent |
| `npm run verifier:metriques` | **PASS** | `README.md` metrics synced, 0 drift |
| **Live Mobile Browser Smoke Test (`390×844`, `dir="rtl"`)** | **PASS** | Verified all 4 tabs (`اليوم`, `الوحدات`, `الباك والمنهجية`, `مستواي`), Unit 1 lesson images, Mourchid MP3 HTTP 200, Bac 2023 SVG figures, and Dark Mode toggle in `مستواي → إعداداتي` with **0 console errors**, **0 page errors**, and **0 HTTP ≥ 400 responses**. |
