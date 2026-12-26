# AUDIT COMPLET & RAPPORT UNIQUE READ-ONLY — TOUTE L'APPLICATION

- **Date :** 2026-12-26
- **Commit audité :** `2db323f` (`feat(methodo): passes 1-3 UX S1-S4, 60/60 visuels, tiroir dossier exercice, titre S4 100/100`)
- **Posture :** Lecture seule stricte sur `src/`, `public/`, `package.json`, `index.html`, `vite.config.*`. Zéro commit, zéro script temporaire laissé.

---

## 1. Résumé Exécutif & Score de Santé Réel

| Pilier | Verdict | Preuve mesurée |
|---|---|---|
| **CI / Tests globaux** | **ROUGE (PARTIEL)** | `tsc=0`, `eslint=0`, `mojibake=0`, `vite build=0`, `offline=0`, MAIS **`vitest run` global : `15 failed | 144 passed (159)`** (`VITEST=1`). |
| **Layout Mobile (`390×844`) + Desktop (`1280×800`)** | **VERT** | `0` overflow horizontal, `0` erreur console/page/404, `0` image cassée, centrage Desktop `skew=0` (`left=256, right=256, width=768` sur `FocusShell`). |
| **Méthodologie (`S1–S4` + Banque)** | **VERT (dette P2)** | `20/20` fichiers · `225/225` tests PASS. `60/60` visuels (`11 A + 11 B + 3 enquête + 5 Bac + 30 banque stylo`). `100/100` `DEFIS_SYNTHESE` + constructeur de titre. Quelques `<BdiLtr>` contiennent encore `ن` hors `Module3Poches`/`EtapeTriAnalyse`. |
| **Sujets Bac (`2013–2026`)** | **VERT / À SURVEILLER** | `30/30` sujets présents dans `FIGURES_SUJETS`, `0` figure squelettique détectée, `0` sujet 2013–2022 sans figure correspondante. **Attention :** `bacFigures.test.ts` échoue (3 tests obsolètes suite à l'ajout du manifeste). |
| **Leçons / Assets / Audio** | **AMBRE** | `56` leçons cœur + `2` enrichissement (`58` uniques), `55` `.mp3` leçons + `9` `.mp3` المُرشد (`64` audio), `248` images/SVG, `0` fichier vide. Mais `illustrationsLecons.test.ts` signale **`u1-reticulum-golgi.webp` manquant / règle texte** et **`LecteurAudioResume.test.tsx` signale du latin dans `immunity_hiv_aids`**. |
| **BiDi / RTL** | **AMBRE** | `DocumentSvtVisuel.tsx` et `BdiLtr.tsx` isolent explicitement (`direction: ltr; unicode-bidi: isolate`), `0` badBdi sur le crawl live initial. **Mais** : **`7` `<BdiLtr>` contenant la lettre arabe `ن`** subsistent (`UnitStudioWorkspace.tsx`, `ModuleSquelette3Unites.tsx`, `ModuleTexteEtSchema.tsx`), et **`90` lignes `src/data/` contiennent `<` ou `>` nu** dans des chaînes arabes (hors balises HTML). |
| **Data / Rigueur ONEC 3AS** | **ROUGE (dette corpus hors Méthodo)** | Hors `DEFIS_SYNTHESE` et `60/60` visuels (qui sont propres), le reste de `src/data/` contient encore **`67` occurrences** de termes bannis ONEC : `مختزل` (29), `تقتل` (13), `السيالة العصبية` (10), `حشوة الميتوكوندري` (10), `حصريًا` (3), `بقتل` (2). |
| **Offline / PWA** | **VERT** | `verifier-hors-ligne.mjs` : **`RÉSULTAT : OK`** (`435` fichiers interrogés, `0` incohérence, `0` échec HTTP/type). |

### Comptage exact des constats recensés
- **`P0 Bloquant` :** **1** (échec de `bunx vitest run` global : `15` suites en échec dans la CI complète)
- **`P1 Important` :** **6** (termes bannis ONEC dans `src/data/`, 7 `<BdiLtr>` contenant `ن`, 90 `<`/`>` nus en arabe dans `src/data/`, test `u1-reticulum-golgi.webp` / `illustrationsLecons.test.ts`, latin dans `immunity_hiv_aids` / `garde-fous-anti-anxiete.test.ts`, 3 fichiers `localStorage` sans `try/catch`)
- **`P2 Cosmétique / Dette` :** **6** (2 chunks Vite `> 500 kB`, 8 composants `.tsx` orphelins, 1 `any` + 18 `as unknown as`, 1 `TODO` email dans `src/config/support.ts:9`, clé de test `hubMethodoOutils.test.tsx` obsolète, coupures nom/adjectif mineures dans `splitRestIntoTwoBalancedBlocks` en Station 4)

---

## 2. Sorties CI Complètes

### État Git
```text
2db323f feat(methodo): passes 1-3 UX S1-S4, 60/60 visuels, tiroir dossier exercice, titre S4 100/100
f20582c feat(methodologie): add 49/49 DocumentSvtSpec visuals with BiDi & docA-only fixes
51ce5ce feat(methodo): station 4 finale 100/100 schemas-textes ONEC + audit valide
3194f8c feat(methodo): surbrillance multi-mots (S1+S3) + station 3 Path B (1 histoire, 2 etapes)
5091f11 feat(methodo): station 1 X-Ray (110 sanads u1-u11) + station 2 hallil/qarin + phase A2
```

### Résultats des 6 commandes
1. `bun node_modules/typescript/bin/tsc --noEmit` → **`EXIT 0`**
2. `bunx eslint .` → **`EXIT 0`**
3. `bun run verifier:mojibake` → `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · **`EXIT 0`**
4. `bunx vitest run` (TOUT le dépôt) → **`EXIT 1`** (`Test Files 15 failed | 144 passed (159)`)
5. `NODE_ENV=production bunx vite build` → **`EXIT 0`** (`built in 4.83s`)
6. `bun scripts/verifier-hors-ligne.mjs` → **`EXIT 0`** (`RÉSULTAT : OK`, `435` fichiers, `0` erreur)

### Liste complète des 15 fichiers de test Vitest en échec
1. `src/__tests__/pwa-icones.test.ts` — `ENOENT` (ouverture d'un fichier d'icône/chemin)
2. `src/__tests__/lint.test.ts` (4 échecs) — `ENOENT` et `spawnSync npx ENOENT` (le test invoque `npx` au lieu de `bunx`)
3. `src/__tests__/metriques.test.ts` (6 échecs) — `README périmé — lancer node scripts/sync-metrics.mjs` + `ENOENT`
4. `src/__tests__/onglets-ui.test.tsx` (1 échec) — attend `'حصة اليوم'`, reçoit `'ابدأ اليوم'`
5. `src/__tests__/rapport-utilisabilite-ui.test.tsx` (4 échecs) — attend `'حصة اليوم'`, `'carte séance adaptative'`, `'module 3 poches'`
6. `src/utils/bacFigures.test.ts` (3 échecs) — manifeste non vide (`expected 'ready' to be 'text_only'`, `expected 'figures_only' to be 'missing'`)
7. `src/components/session/Session5MinRunner.test.tsx` (1 échec) — échec `Principal Energy Cockpit`
8. `src/components/__tests__/hubMethodoOutils.test.tsx` (1 échec) — `expected 2 to be 3`
9. `src/components/__tests__/LecteurAudioResume.test.tsx` (3 échecs) — Latin dans `immunity_hiv_aids`, texte `'المُلخّص الصوتي للدرس'`
10. `src/data/__tests__/illustrationsLecons.test.ts` (3 échecs) — `u1-reticulum-golgi.webp` manquant / `ENOENT`
11. `src/utils/__tests__/annee.test.ts` (1 échec) — `ENOENT`
12. `src/utils/__tests__/garde-fous-anti-anxiete.test.ts` (1 échec) — texte latin détecté (`Array(1)`)
13. `src/utils/__tests__/restauration-v2.test.ts` (1 échec) — `AUD-003 restauration V2/V3: expected false to be true`
14. `src/utils/__tests__/soudureDonneesVague3.test.tsx` (1 échec) — `expected null not to be null`
15. `src/utils/__tests__/stabilisationVague1.test.tsx` (1 échec) — `expected null to be type of 'function'`

### Chunks Vite `> 300 kB` & Warnings
- `dist/assets/Module3Poches-C6QCQ7YY.js` — **`394.73 kB`** (`gzip: 71.85 kB`)
- `dist/assets/SujetsOfficiels-DvKKx-tX.js` — **`397.24 kB`** (`gzip: 85.60 kB`)
- `dist/assets/ModuleTexteEtSchema-BCyFuaNX.js` — **`672.65 kB`** (`gzip: 127.54 kB`) ⚠️ `> 500 kB`
- `dist/assets/index-DLCn_-Te.js` — **`883.67 kB`** (`gzip: 225.16 kB`) ⚠️ `> 500 kB`
- Warning Vite : `Some chunks are larger than 500 kB after minification.`

---

## 3. Registre Maître de TOUS les Bugs, Erreurs et Manques

| # | Sévérité | Module | Catégorie | Fichier:Ligne | Constat factuel prouvé | Cause racine | Correctif minimal recommandé |
|---|---|---|---|---|---|---|---|
| 1 | **P0** | CI / Tests | Test | `vitest run` global | `15/159` fichiers de test en échec (`EXIT 1`). | Tests hérités non mis à jour après refonte UI (`حصة اليوم`→`ابدأ اليوم`, manifeste Bac, `npx` vs `bunx`, `README` désynchronisé) + vrais échecs (`illustrationsLecons`, `restauration-v2`, `soudureDonneesVague3`, `stabilisationVague1`). | Trier vrais bugs vs tests obsolètes et remettre `bunx vitest run` à `100 %`. |
| 2 | **P1** | Data / ONEC | Data | `src/data/*` (voir §7) | `67` occurrences de termes bannis ONEC (`مختزل`×29, `تقتل`×13, `السيالة العصبية`×10, `حشوة الميتوكوندري`×10, `حصريًا`×3, `بقتل`×2). | Anciens fichiers (`domaine2.ts`, `ateliersCartesD2D3.ts`, `uniteStudioData.ts`, `niveau3.ts`, `leconsPassives.ts`, `masariReels.ts`, `u2024s1/s2.ts`, `academie8Min.ts`, `c2015.ts`) non purgés lors des passes Méthodo. | Passe lexicale ONEC dédiée sur `src/data/` hors Méthodo. |
| 3 | **P1** | BiDi / RTL | BiDi | `UnitStudioWorkspace.tsx:893,944,991`, `ModuleSquelette3Unites.tsx:576,587`, `ModuleTexteEtSchema.tsx:703` | `7` `<BdiLtr>` contiennent encore la lettre arabe `ن` à l'intérieur (cause de `ن 0.25+` / inversions visuelles). | Oubli hors `Module3Poches.tsx` et `EtapeTriAnalyse.tsx`. | Sortir `ن` de `<BdiLtr>` sur ces 7 lignes. |
| 4 | **P1** | BiDi / RTL | Data / BiDi | `src/data/` (`ateliersCartesD1A.ts`, `uniteStudioData.ts`, `figuresSujetsArchives.ts`, `exercicesUltimes.ts`, `c2017.ts`, etc.) | `90` lignes contiennent `<` ou `>` nu mathématique dans une chaîne arabe (ex. `pH < pHi`, `> 5000 °C`, `<5%`). | Chaînes historiques non converties en mots arabes ou `<BdiLtr>`. | Isoler ou réécrire en `أقلّ من` / `أكبر من` dans les composants affichant ces chaînes. |
| 5 | **P1** | Leçons / Assets | Bug / Data | `src/data/__tests__/illustrationsLecons.test.ts` | `u1-reticulum-golgi.webp` signalé absent/non conforme + `56` leçons cœur pour `55` fichiers `.mp3` dans `public/audio/lecons/`. | Désynchronisation registre/disque. | Vérifier la leçon sans `.mp3` et restaurer/aligner `u1-reticulum-golgi.webp`. |
| 6 | **P1** | Audio / Garde-fous | Data | `src/components/__tests__/LecteurAudioResume.test.tsx`, `garde-fous-anti-anxiete.test.ts` | Texte latin détecté dans `immunity_hiv_aids` et dans le test anti-anxiété. | Chaîne latine non traduite/isolée. | Remplacer par le terme arabe officiel (ou isoler si acronyme requis). |
| 7 | **P1** | Persistance | Bug / Robustesse | `src/components/AtelierDesign.tsx`, `src/utils/coherenceStockage.ts` | Appels `localStorage` sans `try/catch` (`2` + `1`). | Oubli de garde-fou en navigation privée / quota plein. | Encapsuler dans `try/catch`. |
| 8 | **P2** | Performance | Architecture | `vite build` | `ModuleTexteEtSchema` (`672.65 kB`) et `index` (`883.67 kB`) dépassent `500 kB`. | Données `DEFIS_SYNTHESE` (100 défis) embarquées dans le chunk de Station 4. | Découper `synthese/u1..u11.ts` en imports dynamiques par unité si nécessaire. |
| 9 | **P2** | Hygiène code | Manque / Dette | `src/components/` (voir §7) | `8` composants `.tsx` jamais importés ailleurs dans `src/`. | Reliquats de refactorisations précédentes. | Supprimer après confirmation qu'aucun chargement dynamique ne les référence. |
| 10 | **P2** | Config | Manque | `src/config/support.ts:9` | `// TODO: remplacer par le vrai email avant déploiement`. | Placeholder non remplacé. | Renseigner l'email réel de support avant publication. |
| 11 | **P2** | TypeScript | Dette | `src/utils/lazyRetry.ts:197` + 10 fichiers | `1` `any` et `18` `as unknown as`. | Ponts Capacitor / Supabase / `MethodeExpressPanel.tsx:55,493,515,537`. | Typer les adaptateurs proprement. |
| 12 | **P2** | UX Station 4 | UX | `src/components/methodologie/syntheseEngine.ts` | Quelques coupures nom/adjectif dans `splitRestIntoTwoBalancedBlocks` (`وسط | حمضي`, `وحمض | قاعدي`). | Heuristique purement basée sur la longueur médiane. | Ajouter des règles de coupure avant prépositions/verbes (`في`, `على`, `عند`, `و`). |
| 13 | **P2** | Tests | Test | `src/components/__tests__/hubMethodoOutils.test.tsx` | `expected 2 to be 3`. | Ancienne attente sur `Tadarobati`. | Aligner le test sur la spec actuelle. |

---

## 4. Audit Détaillé par Module

- **Layout / `FocusShell` / Dark Mode :** `FocusShell.tsx` centre correctement via `mx-auto max-w-3xl` (`left=256, right=256, width=768, skew=0` sur `1280px`, `left=12, right=12, width=366` sur `390px`). **Aucun** `dark:bg-slate-900`/`950`, `indigo-950`, `blue-950`, `purple-950` ou `violet-950` restant dans `src/components/`. Clé réelle du thème : `kunz_theme` (`src/App.tsx`).
- **Station 1 (`Module3Poches` + `EtapeLectureSanad`) :** 2-clics contigu sans limite à 6 mots, `ن` sorti de `<BdiLtr>` dans `Module3Poches` et `EtapeLectureSanad`.
- **Station 2 (`ModuleSquelette3Unites` + `EtapeTriAnalyse`) :** P0 blocage CTA corrigé, `modeBanque` = `customDefis.length === 1` vérifié par test (session 3 défis → `module-squelette-done`), `ن` sorti de `<BdiLtr>` dans `EtapeTriAnalyse.tsx`, mais **`2` occurrences restantes dans `ModuleSquelette3Unites.tsx:576,587`**.
- **Station 3 (`ModuleStyloRouge` + `EtapePreuveDoc`) :** Clauses cliquables 1-tap, `11/11` `visuelA` + `11/11` `visuelB` (dont `pd-u1-rifampicine` nettoyé de sa note `docB`), les 2 visuels disponibles dans `📎 ملفّ التمرين` en Étape 2.
- **Station 4 (`ModuleTexteEtSchema` + `EtapeSchemaBilan` + `EtapeTexteScientifique`) :** `100/100` défis, constructeur de titre déterministe vérifié `100/100`, barème `2.50 + 2.50 = 5.00 ن`, **`1` `<BdiLtr>` avec `ن` restant** dans `ModuleTexteEtSchema.tsx:703`.
- **Banque & `DocumentSvtVisuel` :** `30/30` défis `stylo` équipés, `60/60` visuels testés verts (`DocumentSvtVisuel.test.tsx`).
- **Sujets Bac `2013–2026` & `Tadarobati` :** `30/30` sujets ont une entrée correspondante dans `FIGURES_SUJETS`, `0` figure squelettique. Mais `bacFigures.test.ts` (3 tests) échoue car le manifeste n'est plus vide.
- **Leçons / Schémas / Mindmaps / Audio :** `56` leçons cœur + `2` enrichissement (`58` uniques), `55` `.mp3` leçons + `9` المُرشد, `248` images/SVG, `0` fichier vide. `u1-reticulum-golgi.webp` et `immunity_hiv_aids` (latin) à corriger.
- **Flashcards / SRS / Persistance :** `storageRegistry.ts` bien structuré (`CLES_V3_ACTIVES`, `CLES_V2_ACTIVES`, `CLES_DONNEES_EXPORTABLES`, `CLES_SENSIBLES_EFFACEMENT_SEULEMENT`), mais `restauration-v2.test.ts` (AUD-003) et `soudureDonneesVague3.test.tsx` échouent.

---

## 5. Audit Couverture Visuelle & Figures Bac (`2023–2026` en détail + `2013–2022`)

| Sujet | ID | Exercices | Documents cités | Entrée `FIGURES_SUJETS` | Statut |
|---|---|---|---|---|---|
| 2026 · Sujet 1 | `2026-1` | 3 | 7 | `2026-1` | Présent |
| 2026 · Sujet 2 | `2026-2` | 3 | 6 | `2026-2` | Présent |
| 2025 · Sujet 1 | `2025-1` | 3 | 6 | `2025-1` | Présent |
| 2025 · Sujet 2 | `2025-2` | 3 | 6 | `2025-2` | Présent |
| 2024 · Sujet 1 | `2024-1` | 3 | 6 | `2024-1` | Présent |
| 2024 · Sujet 2 | `2024-2` | 3 | 6 | `2024-2` | Présent |
| 2023 · Sujet 1 | `2023-1` | 3 | 8 | `2023-1` | Présent |
| 2023 · Sujet 2 | `2023-2` | 3 | 4 | `2023-2` | Présent |
| 2013–2022 | 22 sujets | — | > 0 | 22/22 clés | `0` manquant, `0` squelettique |

### Complétude Méthodologie
- `GRAPH_DEFIS` : `3`
- `DEFIS_PREUVE_DOC` : `11` (`visuelA`: `11/11`, `visuelB`: `11/11`)
- `ENQUETE_DEFIS` : `3/3` avec visuel
- `ENQUETES_BAC` : `5/5` avec visuel
- `BANQUE_UNITES` : `11` unités (`stylo`: `30/30` avec visuel, `squelette`: `31`, `poches`: `19`)
- `DEFIS_SYNTHESE` : `100/100`

---

## 6. Résultats du Crawl Live Playwright (`390×844` vs `1280×800`, Clair + Sombre)

| Viewport / Thème | Écrans visités | `scrollWidth` | Overflow | `brokenImg` | Centrage (`skew`) | `consoleErrors` | `pageErrors` | `failedReqs` |
|---|---|---|---|---|---|---|---|---|
| `390×844` · Sombre | Accueil, 4 onglets (`اليوم`, `الوحدات`, `الباك والمنهجية`, `مستواي`), MethodoHub, S1, S3-Step1, S4-Step1 | `390` | `false` | `0` | `0` (`width=366` en `FocusShell`) | `0` | `0` | `0` |
| `1280×800` · Clair | Accueil, 4 onglets, MethodoHub, S1, S3-Step1, S4-Step1 | `1280` | `false` | `0` | `0` (`left=256, right=256, width=768`) | `0` | `0` | `0` |
| `1280×800` · Sombre | Accueil, 4 onglets, MethodoHub, S1, S3-Step1, S4-Step1 | `1280` | `false` | `0` | `0` (`left=256, right=256, width=768`) | `0` | `0` | `0` |

- `badBdi` (lettre arabe dans `<bdi>` sur les écrans crawlés) : **`0`** sur tous les écrans visités.

---

## 7. Dette Code & Propreté

### Clés `localStorage` littérales hors `storageRegistry.ts`
`bac_filiere_v1` (`SujetsOfficiels.tsx`), `design_theme` (`AtelierDesign.tsx`), `kunz_data_saver_4g` (`progressAssets.ts`), `kunz_methodo_v3` (`errorLog.ts`), `kunz_theme` (`App.tsx`), `murajih_svt_v1` (`pwa.ts`).
- `76` appels `localStorage.*` au total ; `3` fichiers sans `try/catch` : `src/components/AtelierDesign.tsx` (`2`), `src/utils/coherenceStockage.ts` (`1`), `src/utils/sprintV3.node-test.ts` (`1`).

### Hygiène TypeScript & commentaires
- `any` : **`1`** (`src/utils/lazyRetry.ts:197`)
- `as unknown as` : **`18`** (`BetaAdminDashboard.tsx`, `DictaphoneMoustakchif.tsx`, `MethodeExpressPanel.tsx`×4, `useOverlayBackGuard.ts`×2, `son.ts`, `sprintV3.node-test.ts`×4, `sync.ts`×4, `telemetry.ts`)
- `@ts-ignore` / `@ts-expect-error` : **`0`**
- `console.log` : **`0`**
- `TODO` / `FIXME` : **`1`** (`src/config/support.ts:9`)

### 8 composants `.tsx` orphelins (non importés statiquement dans `src/`)
1. `src/components/bac/BacPacksManager.tsx`
2. `src/components/bac/PiloteBoussole2026.tsx`
3. `src/components/CarteMindmapLecon.tsx`
4. `src/components/flashcards/CampfireNightScene.tsx`
5. `src/components/flashcards/GrowingTreeSvg.tsx`
6. `src/components/flashcards/LessonQuickSheet.tsx`
7. `src/components/flashcards/UnitPickerSheet.tsx`
8. `src/components/methodologie/BacEntrainementCritere.tsx`

### Termes bannis ONEC dans `src/data/` (`67` occurrences)
- `مختزل` : `29` (`domaine2.ts`×28, `u6.ts`×1)
- `تقتل` : `13` (`u2024s1.ts`×2, `u2024s2.ts`×2, `niveau3.ts`×2, `academie8Min.ts`×2, `ateliersCartesD1B.ts`, `audioLecons.ts`, `u4.ts`, `mindmapInfographies.ts`, `schemasSvt.ts`)
- `السيالة العصبية` : `10` (`niveau3.ts`×3, `leconsPassives.ts`×2, `masariReels.ts`×2, `programme.ts`×2, `uniteStudioData.ts`)
- `حشوة الميتوكوندري` : `10` (`ateliersCartesD2D3.ts`×6, `uniteStudioData.ts`×2, `c2015.ts`, `chainesMecanismes.ts`)
- `حصريًا` : `3` (`ateliersCartesD1A.ts`, `uniteStudioData.ts`, `privacyPolicy.ts`)
- `بقتل` : `2` (`leconsPassives.ts`, `masariReels.ts`)
- `الاختزال` / `حمض اللاكتيك` / `مباشرًة` / `يموت الإنزيم` : **`0`**

### `<` / `>` nus dans des chaînes arabes (`src/data/`)
- **`90` occurrences** hors balises HTML (ex. `pH < pHi`, `pH > pHi`, `> 5000 °C`, `<5%`, `ش1 < ش2 < ش3`).
