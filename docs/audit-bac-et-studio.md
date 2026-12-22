# Audit complet (lecture seule) — Sujets Bac, Images/Figures, `bac-studio` & UI Bac

**Date de l'audit :** 2026-12-22  
**Mode :** Lecture seule stricte sur `src/`, `public/`, `tools/`, `scripts/`, `package.json`.  
**Environnement d'exécution :** Windows PowerShell 5.1 · `bun 1.4.4` disponible · `node` absent du `PATH` · `python` du `PATH` défectueux (`0x80070003` sur `Python312`) · CPython `3.11.16` installé via `uv` mais **sans** `pymupdf` (`fitz`) ni `Pillow` (`PIL`).

---

## 1. Synthèse exécutive chiffrée

| Indicateur | Valeur exacte | Détail / Statut |
|---|---|---|
| **Sujets Bac dans le code (`SUJETS_OFFICIELS`)** | **30** | 2013 → 2026 (14 années, inclut `2017x-1` et `2017x-2` session exceptionnelle). **Tous complets** (`ت1 / ت2 / ت3`). |
| **Sujets Bac publiés en V1 (`SUJETS_PUBLIES`)** | **8** | 2023–2026 (`2026-1`, `2026-2`, `2025-1`, `2025-2`, `2024-1`, `2024-2`, `2023-1`, `2023-2`). |
| **Corrigés (`SUJETS_CORRIGES`)** | **30** | 100 % de couverture sur les 30 sujets (`src/data/corriges/c2013.ts` → `c2026.ts`, `c2017x.ts`). |
| **Specs interactives universelles (`BAC_UNIVERSEL_8`)** | **8** | `u2023s1.ts` → `u2026s2.ts` (0 FAIL sur `verifier:bac-antitriche`). |
| **Défis d'analyse documentaire (`DEFIS_DOCUMENTS_BAC`)** | **6** | `doc-2026-1-atrazine`, `doc-2026-2-asic1a`, `doc-2026-2-antiab`, `doc-2025-1-ca-enzyme`, `doc-2024-2-rubisco`, `doc-2023-1-ml901`. |
| **Figures déclarées dans le code (`FIGURES_SUJETS`)** | **147** | `schema: 55`, `courbe: 47`, `tableau: 36`, `colonnes: 9` (réparties sur les 30 sujets). Doublon de clé `2023-2` entre `figuresSujetsPublies.ts` et `figuresSujetsRecents.ts`. |
| **Images raster Bac (`.webp`, `.png`, `.jpg`, `.jpeg`)** | **0** | `public/bac/` contient uniquement `manifest.json` (`[]`, 4 o) et `packs-meta.json` (57 o). **0 fichier WebP/PNG/JPG Bac** sur disque. |
| **Clés `schema` SVG uniques référencées** | **54** | **37** implémentées en SVG dédié (`SchemasBacOfficiels.tsx` : 20 `<svg>`, `SchemasBacOfficielsSuite.tsx` : 2 `<svg>`, `FigureSujet.tsx` : 5 `<svg>`). **17** tombent en fallback `<SchemaSynapses />` (dont `synapses-2023` correct par coïncidence ; **16 clés d'archives 2013–2018 affichent le mauvais schéma**). |
| **Fichiers PDF présents dans le dépôt** | **32** | Total **79,99 Mo** : `M/` (15 PDFs) et `SN/` (17 PDFs). |
| **État de `tools/bac-studio/`** | **Bloqué + 3 bugs** | Stack Python 3.10+ (`http.server` + `PyMuPDF` + `Pillow`) + UI HTML/JS. Bloqué localement par Python/dépendances manquantes. **3 bugs de code détectés** : (1) `RAW_PDFS = ROOT / "raw-bac-pdfs"` alors que les PDFs sont dans `M/` et `SN/` à la racine ; (2) `GET /api/manifest` appelé par `index.html` mais absent de `server.py` ; (3) clé `pack["filename"]` absente de `PACKS` dans `build_packs.py`. |
| **`verifier:bac-figures`** | **EXIT 0** | `0 figure(s), 0 sujet(s), total 0.00 Mo — Aucune alerte.` |
| **`verifier:bac-antitriche`** | **EXIT 0** | `0 FAIL sur 8 sujet(s) contrôlé(s).` |

### Résumé des fonctionnalités UI Bac

| Fonctionnalité | `SujetsOfficiels.tsx` | `FigureSujet.tsx` | `FigureBac.tsx` | `DefiDocumentBac.tsx` |
|---|---|---|---|---|
| Sélecteur par exercice (`ت1 / ت2 / ت3`) | **OUI** (dans la modale `خيارات`, `sujets-exo-tab-1..3`) | N/A | N/A | Sélecteur de défi (6 documents) |
| Figure épinglée (`sticky` / `ثبّت الوثيقة`) | **Partiel** (bouton fixe hors scroll `عرض التصحيح` / `عرض الوثيقة` qui ouvre une modale plein écran ; pas de bandeau `sticky` gardant la figure visible pendant le scroll) | Non | Non | Non (carte figure en haut du flow) |
| Zoom plein écran (`lightbox`) | **OUI** (`docZoomSheet`, portail `z-[110]`) | **OUI** (`bac-figure-zoom-modal`, `z-[120]`, Escape) | **OUI** (`figurebac-zoom-modal`, `z-[120]`, paliers `1x/1.5x/2x/2.5x`, Escape) | **OUI** (`defi-doc-zoom-modal`, `z-[130]`) |
| Mode sombre sur les figures (fond papier clair, sans `invert`) | Via `FigureSujet` / `FigureBac` | **OUI** (classe `.fond-schema-clair` → `#fbfaf3` / `#183d31`, **aucun `invert`**) | **OUI** (`bg-white`, `backgroundColor: '#ffffff'`, **aucun `invert`**, testé dans `FigureBac.test.tsx`) | **OUI** (conteneur `bg-white`) |
| Verrou anti-illusion avant corrigé | **OUI** en mode guidé `boussole` via `MoteurBacUniversel` (`lectureSeule` + `scoreAntitricheBac` : 100 % / 50 % / 0 %) ; **NON** en mode libre `papier` (toggle direct) | N/A | N/A | **OUI** (3 étapes séquentielles + boucle de réparation max 2× avant `redactionModele`) |
| Auto-notation cochable au `0.25 ن` | **OUI** (`GrilleCorrection025.tsx`, mode `papier` cochable ; mode `boussole` lecture seule calculée automatiquement) | N/A | N/A | Score sur `3` (non `0.25 ن`) |
| Connexion `errorSrs` / journal d'erreurs | **OUI** via `enregistrerErreurBoucle` (module `src/utils/errorLog.ts`, clé `kunz_error_log_v1`) — pas de symbole nommé `errorSrs`/`recordMistake` | N/A | N/A | Télémétrie `trackBetaEvent` uniquement |

> **Constat annexe (encodage) :** `src/components/SujetsOfficiels.tsx` contient du **mojibake réel** (caractères arabes/ponctuation double-encodés type `┘à┘êÏºÏÂ┘èÏ╣`, `ÔåÆ`, `Ôï«`) aux lignes commentées et dans certains libellés UI, bien que `bun scripts/verifier-mojibake.mjs` renvoie `Corrupted files: 0`. Aucune modification effectuée (règle lecture seule).

---

## 2. Inventaire exhaustif des sujets Bac, corrigés & fichiers de données

### 2.1 Fichiers Bac dans `src/data/`

| Catégorie | Fichier | Taille (octets) | Lignes |
|---|---|---:|---:|
| Structures de sujets | `src/data/sujetsOfficiels.ts` | 22 957 | 329 |
| Structures de sujets | `src/data/sujets/s2013_2016.ts` | 42 600 | 507 |
| Structures de sujets | `src/data/sujets/s2017_2022.ts` | 46 471 | 540 |
| Structures de sujets | `src/data/sujets/s2023.ts` | 10 064 | 229 |
| Structures de sujets | `src/data/sujets/s2024_2026.ts` | 26 499 | 317 |
| Corrigés (index + types) | `src/data/sujetsCorriges.ts` | 3 226 | 62 |
| Corrigés publiés | `src/data/corriges/publies.ts` | 633 | 17 |
| Corrigés par année | `src/data/corriges/c2013.ts` → `c2026.ts` (+ `c2017x.ts`) | 15 475 – 38 483 / fichier | 95 – 252 / fichier |
| Manifestes figures TS | `src/data/figuresSujets.ts` | 983 | 23 |
| Figures publiées (2023–2026) | `src/data/figuresSujetsPublies.ts` | 33 415 | — |
| Figures récentes (2019–2023) | `src/data/figuresSujetsRecents.ts` | 27 372 | — |
| Figures archives (2013–2018) | `src/data/figuresSujetsArchives.ts` | 56 199 | — |
| Moteur universel (2023–2026) | `src/data/bac/universel/index.ts` + `u2023s1.ts` → `u2026s2.ts` | 33 887 – 50 775 / fichier | 504 – 746 / fichier |
| Défis documents Bac | `src/data/bac/defisDocuments.ts` | 34 323 | — |
| Autres modules `src/data/bac/` | `publies.ts`, `microTachesBac.ts`, `boussoleEngine.ts`, `pilote2026s1.ts`, `uniteStudioData.ts`, `types.ts`, `index.ts` | — | — |
| Manifestes JSON raster | `public/bac/manifest.json` (`[]`) | 4 | 2 |
| Packs offline metadata | `public/bac/packs-meta.json` | 57 | 5 |

### 2.2 Structure TypeScript des corrigés (sans recopier le texte des corrigés)

Dans `src/data/sujetsCorriges.ts` (62 lignes, `CORRIGES_ACTIVES = true`) :
```ts
export interface ElementsReponse {
  consigne: number;
  points?: number;
  attendu: string[];
}
export interface PartieCorrigee {
  documents?: string[];
  reponses: ElementsReponse[];
}
export interface ExerciceCorrige {
  numero: 1 | 2 | 3;
  baremeCorrige?: number;
  parties: PartieCorrigee[];
}
export interface CorrigeSujet {
  sujetId: string;
  source: string;
  exercices: ExerciceCorrige[];
}
```
Couverture : **30/30 sujets** disposent d'une entrée correspondante dans `SUJETS_CORRIGES` (0 orphelin).

### 2.3 Table complète des 30 sujets Bac (2013–2026)

| `sujetId` | Année | Session | Sujet | Exercices (`ت1 / ت2 / ت3`) | Unités liées | Nb figures déclarées | Types de figures déclarées | Corrigé | Statut V1 |
|---|---:|---|---|---|---|---:|---|---|---|
| `2026-1` | 2026 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u2, u1, u3, u6` | 9 | `schema:5, courbe:3, tableau:1` | OUI | PUBLIÉ |
| `2026-2` | 2026 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u6, u5, u2, u4` | 7 | `schema:4, tableau:1, courbe:2` | OUI | PUBLIÉ |
| `2025-1` | 2025 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u1, u6, u5` | 6 | `schema:4, courbe:2` | OUI | PUBLIÉ |
| `2025-2` | 2025 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u7, u3, u2, u4` | 5 | `schema:1, tableau:3, courbe:1` | OUI | PUBLIÉ |
| `2024-1` | 2024 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u4, u1, u5, u2` | 5 | `schema:4, courbe:1` | OUI | PUBLIÉ |
| `2024-2` | 2024 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u1, u6, u3, u4` | 5 | `schema:4, courbe:1` | OUI | PUBLIÉ |
| `2023-1` | 2023 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u5, u1, u3, u2` | 9 | `schema:4, courbe:5` | OUI | PUBLIÉ |
| `2023-2` | 2023 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u4, u6, u2, u3` | 5 | `schema:2, courbe:2, tableau:1` | OUI | PUBLIÉ |
| `2022-1` | 2022 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u4, u2, u5, u1` | 6 | `schema:3, tableau:1, courbe:1, colonnes:1` | OUI | ARCHIVE |
| `2022-2` | 2022 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u5, u1, u4, u8, u3` | 4 | `schema:1, courbe:2, colonnes:1` | OUI | ARCHIVE |
| `2021-1` | 2021 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u1, u2, u3, u4` | 4 | `schema:1, courbe:2, colonnes:1` | OUI | ARCHIVE |
| `2021-2` | 2021 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u4, u1, u5` | 5 | `schema:1, tableau:2, courbe:1, colonnes:1` | OUI | ARCHIVE |
| `2020-1` | 2020 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u10, u3, u4, u2` | 3 | `schema:1, colonnes:1, courbe:1` | OUI | ARCHIVE |
| `2020-2` | 2020 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u4, u1, u5` | 3 | `schema:1, courbe:2` | OUI | ARCHIVE |
| `2019-1` | 2019 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u9, u3, u2, u4` | 3 | `schema:1, colonnes:2` | OUI | ARCHIVE |
| `2019-2` | 2019 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u9, u5, u1` | 3 | `schema:1, courbe:2` | OUI | ARCHIVE |
| `2018-1` | 2018 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u5, u2, u1, u7` | 5 | `schema:1, tableau:3, courbe:1` | OUI | ARCHIVE |
| `2018-2` | 2018 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u4, u3, u6` | 6 | `schema:1, courbe:1, tableau:4` | OUI | ARCHIVE |
| `2017-1` | 2017 | عادية | S1 | ت1(5) / ت2(7) / ت3(8) | `u1, u4, u6` | 5 | `schema:2, tableau:1, courbe:2` | OUI | ARCHIVE |
| `2017-2` | 2017 | عادية | S2 | ت1(5) / ت2(7) / ت3(8) | `u7, u6, u5, u1, u2` | 4 | `schema:1, courbe:1, tableau:2` | OUI | ARCHIVE |
| `2017x-1` | 2017 | استثنائية | S1 | ت1(5) / ت2(7) / ت3(8) | `u7, u6, u3, u2, u4` | 4 | `schema:1, tableau:2, courbe:1` | OUI | ARCHIVE |
| `2017x-2` | 2017 | استثنائية | S2 | ت1(5) / ت2(7) / ت3(8) | `u5, u6, u7, u4` | 4 | `schema:1, courbe:1, tableau:1, colonnes:1` | OUI | ARCHIVE |
| `2016-1` | 2016 | عادية | S1 | ت1(6) / ت2(7) / ت3(7) | `u1, u4, u7, u6` | 5 | `schema:2, tableau:1, colonnes:1, courbe:1` | OUI | ARCHIVE |
| `2016-2` | 2016 | عادية | S2 | ت1(6) / ت2(7) / ت3(7) | `u3, u6, u5` | 5 | `tableau:3, courbe:1, schema:1` | OUI | ARCHIVE |
| `2015-1` | 2015 | عادية | S1 | ت1(7) / ت2(6) / ت3(7) | `u3, u5, u6` | 4 | `schema:1, courbe:2, tableau:1` | OUI | ARCHIVE |
| `2015-2` | 2015 | عادية | S2 | ت1(6) / ت2(7) / ت3(7) | `u1, u7, u4` | 4 | `tableau:1, schema:1, courbe:2` | OUI | ARCHIVE |
| `2014-1` | 2014 | عادية | S1 | ت1(6) / ت2(6) / ت3(8) | `u1, u7, u4` | 5 | `tableau:2, schema:2, courbe:1` | OUI | ARCHIVE |
| `2014-2` | 2014 | عادية | S2 | ت1(5.5) / ت2(7.5) / ت3(7) | `u3, u2, u5, u6` | 4 | `tableau:2, courbe:2` | OUI | ARCHIVE |
| `2013-1` | 2013 | عادية | S1 | ت1(8) / ت2(8) / ت3(4) | `u1, u4, u5` | 5 | `schema:2, courbe:1, tableau:2` | OUI | ARCHIVE |
| `2013-2` | 2013 | عادية | S2 | ت1(8) / ت2(6) / ت3(6) | `u6, u3, u2, u4` | 5 | `tableau:2, schema:1, courbe:2` | OUI | ARCHIVE |

**Vérification explicite `2026`, `2025-1`, `2025-2`, `2024` … `2013` :**
- `2026-1`, `2026-2` : **présents & complets** (structure + corrigé + figures vectorielles + spec universelle).
- `2025-1`, `2025-2` : **présents & complets** (structure + corrigé + figures vectorielles + spec universelle).
- `2024-1`, `2024-2` : **présents & complets** (structure + corrigé + figures vectorielles + spec universelle).
- `2023-1`, `2023-2` : **présents & complets** (structure + corrigé + figures vectorielles + spec universelle). Note : `2023-2` est en doublon entre `figuresSujetsPublies.ts` et `figuresSujetsRecents.ts`.
- `2022` → `2013` (y compris `2017x-1` et `2017x-2`) : **présents & complets en données structurées + corrigés**, **archivés** hors V1 (`SUJETS_PUBLIES`), **mais 16 clés `schema` d'archives tombent en fallback `<SchemaSynapses />`**.

---

## 3. Scan exhaustif des images raster, SVG & PDFs Bac

### 3.1 Images raster Bac (`.webp`, `.png`, `.jpg`, `.jpeg`)

**Déclaration ferme : il existe exactement `0` image raster Bac (`.webp`, `.png`, `.jpg`, `.jpeg`) sur disque dans tout le dépôt.**

Preuve par scan PowerShell (hors `node_modules/`, `.git/`, `dist/`, `screenshots/`, `android/`) :
```text
modules\boussole\assets          count=20  bytes=532002
public\mascotte.webp             count=1   bytes=34364
public\assets\brand              count=1   bytes=5056
public\assets\progress           count=12  bytes=118114
public\assets\studio             count=8   bytes=40448
public\assets\units              count=11  bytes=85326
public\icons\apple-touch-180.png count=1   bytes=36594
public\icons\icon-192.webp       count=1   bytes=5056
public\icons\icon-512.webp       count=1   bytes=18822
public\icons\maskable-512.webp   count=1   bytes=14636
public\lecons\img                count=86  bytes=2517174
public\mindmap\img               count=58  bytes=1758784
```
Vérification des dossiers Bac attendus :
- `public/bac` : `exists=True`, contenu exact = `manifest.json` (4 o, `[]`) et `packs-meta.json` (57 o, `packs: []`).
- `public/sujets` : `exists=False`
- `public/figures` : `exists=False`
- `raw-bac-pdfs` : `exists=False`
- `bac-packs-src` : `exists=False`
- `dist-packs` : `exists=False`

### 3.2 Figures vectorielles SVG Bac

Fichiers `.svg` autonomes dans le dépôt (hors `node_modules/` et `.git/`) : **2** (`public/icon.svg` et `dist/icon.svg`, 1 403 o chacun — icône d'app, **pas** de figure Bac).

Figures Bac vectorielles codées en TSX :
- `src/components/SchemasBacOfficiels.tsx` (79 897 o) : **20 balises `<svg>`**
- `src/components/SchemasBacOfficielsSuite.tsx` (20 069 o) : **2 balises `<svg>`**
- `src/components/FigureSujet.tsx` (27 691 o) : **5 balises `<svg>`** (courbe, colonnes, `SchemaSynapses`, `SchemaThylakoide2026`, légende)

Sur **54 clés `schema` uniques** dans `FIGURES_SUJETS` :
- **37** ont un rendu SVG dédié.
- **17** tombent sur le fallback `<SchemaSynapses />` :
  - `synapses-2023` (`2023-1:2023-1-e1-synapses`) — coïncidence heureuse.
  - **16 clés d'archives 2013–2018 (mauvais schéma affiché) :** `integration-2018-1`, `abo-2018-2`, `cellule-2017-1`, `ltc-2016-1` (utilisée dans `2017-1` et `2016-1`), `cellules-2017-2`, `bioenerg-2017x-1`, `reflexe-2017x-2`, `polysome-2016-1`, `chloroplaste-2016-2`, `enz-site-2015-1`, `arn-trad-2015-2`, `mito-mem-2014-1`, `ac-2014-1`, `acetabularia-2013-1`, `ac-2013-1`, `chloroplaste-2013-2`.

### 3.3 Fichiers PDF présents dans le dépôt (32 PDFs — 79,99 Mo)

| Chemin | Taille (Mo) | Taille (octets) |
|---|---:|---:|
| `M/dzexams-bac-sciences-1413929.pdf` | 1.67 | 1 751 241 |
| `M/dzexams-bac-sciences-1777391.pdf` | 2.01 | 2 103 532 |
| `M/dzexams-bac-sciences-1803994.pdf` | 1.90 | 1 988 523 |
| `M/dzexams-bac-sciences-1967487.pdf` | 2.08 | 2 177 191 |
| `M/dzexams-bac-sciences-2068087.pdf` | 2.29 | 2 403 488 |
| `M/dzexams-bac-sciences-2273619.pdf` | 1.96 | 2 060 203 |
| `M/dzexams-bac-sciences-2275712.pdf` | 2.33 | 2 441 144 |
| `M/dzexams-bac-sciences-2280992.pdf` | 2.52 | 2 641 720 |
| `M/dzexams-bac-sciences-2369148.pdf` | 2.37 | 2 483 008 |
| `M/dzexams-bac-sciences-2723927.pdf` | 2.60 | 2 724 300 |
| `M/dzexams-bac-sciences-2770867.pdf` | 2.75 | 2 884 740 |
| `M/dzexams-bac-sciences-naturelles-1077342.pdf` | 1.27 | 1 330 097 |
| `M/dzexams-bac-sciences-naturelles-1343688.pdf` | 1.28 | 1 343 688 |
| `M/dzexams-bac-sciences-naturelles-1482576.pdf` | 1.41 | 1 481 788 |
| `M/dzexams-bac-sciences-naturelles-1554243.pdf` | 1.48 | 1 554 243 |
| `SN/BAC2025_SVT_Sujet1.pdf` | 1.05 | 1 099 674 |
| `SN/BAC2025_SVT_Sujet2.pdf` | 1.11 | 1 158 907 |
| `SN/dzexams-bac-sciences-2116452.pdf` | 2.24 | 2 351 655 |
| `SN/dzexams-bac-sciences-2311208.pdf` | 2.69 | 2 820 909 |
| `SN/dzexams-bac-sciences-2356016.pdf` | 2.76 | 2 891 811 |
| `SN/dzexams-bac-sciences-2581269.pdf` | 2.85 | 2 987 862 |
| `SN/dzexams-bac-sciences-2586794.pdf` | 2.96 | 3 108 059 |
| `SN/dzexams-bac-sciences-2728849.pdf` | 3.19 | 3 350 043 |
| `SN/dzexams-bac-sciences-3051478.pdf` | 3.34 | 3 501 775 |
| `SN/dzexams-bac-sciences-3509975.pdf` | 3.61 | 3 785 824 |
| `SN/dzexams-bac-sciences-3814840.pdf` | 3.76 | 3 941 128 |
| `SN/dzexams-bac-sciences-4380238.pdf` | 4.19 | 4 391 442 |
| `SN/dzexams-bac-sciences-4463279.pdf` | 4.37 | 4 583 055 |
| `SN/dzexams-bac-sciences-5906014.pdf` | 5.64 | 5 915 393 |
| `SN/dzexams-bac-sciences-naturelles-1751784.pdf` | 1.67 | 1 750 903 |
| `SN/dzexams-bac-sciences-naturelles-1780707.pdf` | 2.10 | 2 203 695 |
| `SN/dzexams-bac-sciences-naturelles-2667863.pdf` | 2.54 | 2 667 863 |

---

## 4. Audit de `tools/bac-studio/` & des scripts Bac

### 4.1 Fichiers dans `tools/bac-studio/` et `scripts/`
- `tools/bac-studio/` : `README.md` (2 086 o), `requirements.txt` (31 o), `server.py` (14 817 o), `compress_and_audit.py` (11 755 o), `build_packs.py` (5 350 o), `index.html` (15 218 o).
- `scripts/` liés au Bac : `verifier-bac-figures.mjs` (3 802 o), `verifier-bac-antitriche.mjs` (16 037 o), `frequence-bac.py` (20 105 o), `verifier-banque-defis.mjs` (9 913 o).
- Scripts `package.json` : `verifier:bac-antitriche`, `verifier:bac-figures`.

### 4.2 Diagnostic technique de `bac-studio`
- **Stack :** Python 3.10+ (`http.server.ThreadingHTTPServer`, `pymupdf>=1.24.0`, `pillow>=10.0.0`) + frontend mono-page `index.html` (HTML/CSS/JS vanilla).
- **Exécutable aujourd'hui ? NON.** `node` absent (remplacé par `bun 1.4.4`), `python` du `PATH` cassé (`0x80070003`), et `CPython 3.11.16` (`uv`) ne possède ni `fitz` (PyMuPDF) ni `PIL` (Pillow).
- **Fonctionnalités déjà codées :** chargement PDF + rendu 300 DPI avec cache PNG, recadrage souris + zoom + raccourcis clavier (`Entrée`, `R`, `+`, `-`, `1/2/3`, `a/b/c`), trim blanc + redimensionnement max 1000px + compression WebP (`lossless`/`q85` N&B, `q80` couleur), routage `2023–2026 → public/bac/` et `2013–2022 → bac-packs-src/`, reconstruction de `public/bac/manifest.json`, suivi de couverture `/api/coverage`, marquage sujet complet `/api/mark-complete`, génération ZIP/SHA-256 pour R2 (`build_packs.py`).
- **3 bugs bloquants détectés :**
  1. `RAW_PDFS = ROOT / "raw-bac-pdfs"` dans `compress_and_audit.py`, alors que les 32 PDFs présents sont dans `M/` et `SN/` à la racine du dépôt.
  2. `index.html` appelle `GET /api/manifest` (lignes 190 et 200), route **absente** de `Handler.do_GET` dans `server.py` → HTTP 404.
  3. `build_packs.py` lit `pack["filename"]` dans `build_one()`, alors qu'aucune entrée de `PACKS` ne définit la clé `"filename"` → `KeyError: 'filename'`.

### 4.3 Sorties brutes des scripts de vérification

#### `bun scripts/verifier-bac-figures.mjs` (`EXIT_CODE=0`)
```text
BAC figures: 0 figure(s), 0 sujet(s), total 0.00 Mo
Aucune alerte.
```

#### `bun scripts/verifier-bac-antitriche.mjs` (`EXIT_CODE=0`)
```text
=== AUDIT BAC ANTI-TRICHE UNIVERSEL (2023–2026) ===
| Sujet | PlanSchema | Hypothesis | CauseEffect | ClozeGlobal | Fragments | Δ Barème | FAIL |
|-------|------------|------------|-------------|-------------|-----------|----------|------|
| 2026-1 | 1          | 1          | 2           | 3           | 6         | 0.00     | 0    |
| 2026-2 | 1          | 1          | 2           | 2           | 5         | 0.00     | 0    |
| 2025-1 | 1          | 1          | 2           | 2           | 5         | 0.00     | 0    |
| 2025-2 | 0          | 1          | 2           | 3           | 6         | 0.00     | 0    |
| 2024-1 | 1          | 1          | 2           | 2           | 5         | 0.00     | 0    |
| 2024-2 | 1          | 1          | 1           | 2           | 5         | 0.00     | 0    |
| 2023-1 | 1          | 1          | 0           | 2           | 5         | 0.00     | 0    |
| 2023-2 | 1          | 1          | 0           | 2           | 4         | 0.00     | 0    |

✅ 0 FAIL sur 8 sujet(s) contrôlé(s).
```

#### `bun scripts/verifier-mojibake.mjs` (`EXIT_CODE=0`)
```text
--- verifier:mojibake ---
Scanned 535 files under src/ (+ package.json)
Corrupted files: 0
RESULT: OK
```

---

## 5. Code source intégral des fichiers clés


### `tools/bac-studio/README.md`

````markdown
# BAC Studio (découpe figures WebP)

Outil local (hors APK) pour découper les figures des sujets BAC depuis des PDF, puis générer des WebP optimisés + `public/bac/manifest.json`.

## Prérequis (Windows)
- Python 3.10+ installé
- Dépendances (roues binaires, sans outil système lourd) :

```powershell
cd "C:\Users\pc\Desktop\Boussol\Finish app V1.0"
python -m pip install -r tools/bac-studio/requirements.txt
```

## Dossiers PDF locaux (hors Git)
Placer les PDF originaux ici (ignorés par Git / hors APK) :
- `raw-bac-pdfs/SN/`  -> filière normalisée `se` (علوم تجريبية)
- `raw-bac-pdfs/M/`   -> filière normalisée `m` (رياضيات)

## Lancer le studio
```powershell
cd "C:\Users\pc\Desktop\Boussol\Finish app V1.0"
python tools/bac-studio/server.py
```
Puis ouvrir : http://127.0.0.1:8765

## Utilisation rapide
1. Choisir filière (`SN -> se` / `M -> m`) et le PDF.
2. Choisir la page (rendu 300 DPI, cache local `.cache/`).
3. Tracer un rectangle à la souris sur la figure (molette/zoom + `R` pour reset).
4. Sélectionner Année / Sujet / Exercice / Document / Sous-figure.
5. `Entrée` ou bouton **Enregistrer**.
6. Le backend rogne les marges blanches, plafonne à 1000px, compresse en WebP, écrit dans `public/bac/...` et met à jour `public/bac/manifest.json`.

## Packs offlines 2013–2022 (hors APK)
Les figures 2013–2022 vont dans `bac-packs-src/` (jamais `public/bac/`). Pour générer les ZIP + catalogue R2 :

```powershell
python tools/bac-studio/build_packs.py
```
Sortie : `dist-packs/*.zip` + `dist-packs/packs-catalog.json` (upload R2) et miroir `public/bac/packs-meta.json`.
Configurer `VITE_BAC_PACKS_BASE_URL` avec l'URL publique R2 pour activer le téléchargement dans l'appli.

## Audit / rebuild manifest
```powershell
python tools/bac-studio/compress_and_audit.py --audit
python tools/bac-studio/compress_and_audit.py --rebuild-manifest
python tools/bac-studio/compress_and_audit.py --self-test
```

## Sortie (APK)
- Uniquement `public/bac/**/*.webp` + `public/bac/manifest.json`
- **Aucun PDF** dans `public/` ni `dist/`.
````

### `tools/bac-studio/requirements.txt`

```text
pymupdf>=1.24.0
pillow>=10.0.0
```

### `tools/bac-studio/server.py`

```python
#!/usr/bin/env python3
from __future__ import annotations

import io
import json
import mimetypes
import os
import re
import sys
import traceback
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import fitz  # PyMuPDF
from PIL import Image

from compress_and_audit import (
    ROOT,
    PUBLIC_BAC,
    MANIFEST_PATH,
    RAW_PDFS,
    compress_image,
    rebuild_manifest,
)

HOST = "127.0.0.1"
PORT = 8765
PACKS_SRC = ROOT / "bac-packs-src"
CACHE = ROOT / "tools" / "bac-studio" / ".cache"
CACHE.mkdir(parents=True, exist_ok=True)

FILIERE_MAP = {"se": "SN", "m": "M"}  # normalized -> folder
FILIERE_FROM_FOLDER = {"SN": "se", "M": "m"}


def json_bytes(obj) -> bytes:
    return json.dumps(obj, ensure_ascii=False).encode("utf-8")


def safe_name(name: str) -> str:
    name = os.path.basename(name or "")
    if not re.fullmatch(r"[A-Za-z0-9._()\-\s]+", name):
        raise ValueError("nom de fichier invalide")
    return name


def pdf_path(filiere: str, filename: str) -> Path:
    folder = FILIERE_MAP.get(filiere)
    if not folder:
        raise ValueError("filière invalide")
    p = (RAW_PDFS / folder / safe_name(filename)).resolve()
    if RAW_PDFS.resolve() not in p.parents:
        raise ValueError("chemin invalide")
    if p.suffix.lower() != ".pdf" or not p.exists():
        raise FileNotFoundError("PDF introuvable")
    return p


def detect_year(name: str) -> int | None:
    m = re.search(r"(20\d{2})", name)
    if not m:
        return None
    y = int(m.group(1))
    return y if 2013 <= y <= 2026 else None


def detect_sujet(name: str) -> int | None:
    # common patterns: s1, sujet 1, session 1
    m = re.search(r"(?:sujet|session|s)[ _-]*([12])", name, re.I)
    if m:
        return int(m.group(1))
    return None


def list_pdfs() -> dict:
    out = {"se": [], "m": []}
    for folder, filiere in FILIERE_FROM_FOLDER.items():
        base = RAW_PDFS / folder
        if not base.exists():
            continue
        for p in sorted(base.glob("*.pdf")):
            try:
                doc = fitz.open(p)
                pages = doc.page_count
                doc.close()
            except Exception:
                pages = 0
            out[filiere].append({
                "name": p.name,
                "pages": pages,
                "year": detect_year(p.name),
                "sujet": detect_sujet(p.name),
            })
    return out


def render_page_png(filiere: str, filename: str, page: int) -> tuple[bytes, int, int]:
    p = pdf_path(filiere, filename)
    key = re.sub(r"[^A-Za-z0-9._-]+", "_", f"{filiere}__{p.stem}__p{page}__300")
    cache_path = CACHE / f"{key}.png"
    meta_path = CACHE / f"{key}.json"
    if cache_path.exists() and meta_path.exists():
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        return cache_path.read_bytes(), int(meta["w"]), int(meta["h"])

    doc = fitz.open(p)
    try:
        if page < 1 or page > doc.page_count:
            raise ValueError("page hors limites")
        pg = doc.load_page(page - 1)
        mat = fitz.Matrix(300 / 72, 300 / 72)
        pix = pg.get_pixmap(matrix=mat, alpha=False)
        png = pix.tobytes("png")
        cache_path.write_bytes(png)
        meta_path.write_text(json.dumps({"w": pix.width, "h": pix.height}), encoding="utf-8")
        return png, pix.width, pix.height
    finally:
        doc.close()


def build_dest(filiere: str, annee: int, sujet: int, ex: int, doc_n: int, fig: str | None) -> Path:
    if filiere not in ("se", "m"):
        raise ValueError("filière invalide")
    if annee < 2013 or annee > 2026:
        raise ValueError("année invalide")
    if sujet not in (1, 2) or ex not in (1, 2, 3):
        raise ValueError("sujet/exercice invalide")
    if doc_n < 1 or doc_n > 20:
        raise ValueError("doc invalide")
    if fig not in (None, "", "a", "b", "c"):
        raise ValueError("figure invalide")
    suffix = f"-{fig}" if fig else ""
    # 2023-2026 -> noyau APK ; 2013-2022 -> packs offline (hors APK)
    root = PUBLIC_BAC if annee >= 2023 else PACKS_SRC
    return root / filiere / f"{annee}-s{sujet}" / f"ex{ex}-doc{doc_n}{suffix}.webp"


def read_json_body(handler: BaseHTTPRequestHandler) -> dict:
    n = int(handler.headers.get("Content-Length", "0"))
    raw = handler.rfile.read(n) if n > 0 else b"{}"
    return json.loads(raw.decode("utf-8"))


class Handler(BaseHTTPRequestHandler):
    server_version = "BacStudio/1.0"

    def _send(self, code: int, body: bytes, content_type: str = "application/json; charset=utf-8"):
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _err(self, code: int, msg: str):
        self._send(code, json_bytes({"ok": False, "error": msg}))

    def do_GET(self):
        try:
            u = urlparse(self.path)
            if u.path == "/" or u.path == "/index.html":
                p = ROOT / "tools" / "bac-studio" / "index.html"
                return self._send(200, p.read_bytes(), "text/html; charset=utf-8")
            if u.path == "/api/pdfs":
                return self._send(200, json_bytes({"ok": True, "pdfs": list_pdfs()}))
            if u.path == "/api/coverage":
                manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries":[],"completedSubjects":[]}
                if isinstance(manifest, list): manifest = {"entries": manifest, "completedSubjects": []}
                entries = manifest.get("entries", [])
                completed = set(manifest.get("completedSubjects", []))

                def pack_files(filiere: str, y0: int, y1: int):
                    base = PACKS_SRC / filiere
                    out = []
                    if base.exists():
                        for p in base.rglob("*.webp"):
                            try:
                                y = int(p.relative_to(base).parts[0].split("-")[0])
                            except Exception:
                                continue
                            if y0 <= y <= y1:
                                out.append((y, p))
                    return out

                def case(filiere: str, annee: int, sujet: int, count: int, kb: float, status: str):
                    return {"key": f"{filiere}-{annee}-s{sujet}", "filiere": filiere, "annee": annee,
                            "sujet": sujet, "count": count, "kb": round(kb, 1), "status": status}

                groups = []
                apk = []
                for filiere in ("se", "m"):
                    for annee in (2026, 2025, 2024, 2023):
                        for sujet in (1, 2):
                            es = [e for e in entries if e.get("filiere") == filiere and e.get("annee") == annee and e.get("sujet") == sujet]
                            kb = sum(float(e.get("sizeKb", 0)) for e in es)
                            key = f"{filiere}-{annee}-s{sujet}"
                            st = "validated" if key in completed else ("in_progress" if es else "empty")
                            apk.append(case(filiere, annee, sujet, len(es), kb, st))
                groups.append({"id": "apk", "title": "2023–2026 (APK)", "cases": apk})
                for gid, title, y0, y1 in (("modern", "2018–2022 (Pack Moderne)", 2018, 2022), ("archive", "2013–2017 (Pack Archive)", 2013, 2017)):
                    cs = []
                    for filiere in ("se", "m"):
                        files = pack_files(filiere, y0, y1)
                        for annee in range(y1, y0 - 1, -1):
                            for sujet in (1, 2):
                                fs = [p for (y, p) in files if y == annee and f"-s{sujet}" in p.parent.name]
                                kb = sum(p.stat().st_size for p in fs) / 1024
                                cs.append(case(filiere, annee, sujet, len(fs), kb, "in_progress" if fs else "empty"))
                    groups.append({"id": gid, "title": title, "cases": cs})
                return self._send(200, json_bytes({"ok": True, "groups": groups, "completedSubjects": list(completed)}))

            if u.path == "/api/page":
                q = parse_qs(u.query)
                filiere = q.get("filiere", ["se"])[0]
                filename = q.get("file", [""])[0]
                page = int(q.get("page", ["1"])[0])
                png, w, h = render_page_png(filiere, filename, page)
                # send png with metadata headers
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("X-Image-Width", str(w))
                self.send_header("X-Image-Height", str(h))
                self.send_header("Content-Length", str(len(png)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return self.wfile.write(png)
            if u.path.startswith("/bac/"):
                # preview saved webp from public/bac
                rel = u.path.lstrip("/")
                target = (ROOT / "public" / rel).resolve()
                if PUBLIC_BAC.resolve() not in target.parents and target != PUBLIC_BAC.resolve():
                    return self._err(403, "forbidden")
                if not target.exists() or not target.is_file():
                    return self._err(404, "not found")
                mime = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
                return self._send(200, target.read_bytes(), mime)
            return self._err(404, "not found")
        except FileNotFoundError as e:
            return self._err(404, str(e))
        except Exception as e:
            traceback.print_exc()
            return self._err(500, str(e))

    def do_POST(self):
        try:
            u = urlparse(self.path)
            if u.path == "/api/save":
                body = read_json_body(self)
                filiere = body["filiere"]
                filename = body["file"]
                page = int(body["page"])
                # rect in rendered image pixels
                x = float(body["x"]); y = float(body["y"]); w = float(body["w"]); h = float(body["h"])
                annee = int(body["annee"]); sujet = int(body["sujet"]); ex = int(body["exercice"]); doc_n = int(body["doc"])
                fig = (body.get("figure") or None)
                if fig == "":
                    fig = None

                png, img_w, img_h = render_page_png(filiere, filename, page)
                # clamp rect
                x = max(0, min(x, img_w - 1)); y = max(0, min(y, img_h - 1))
                w = max(1, min(w, img_w - x)); h = max(1, min(h, img_h - y))
                crop_box = (int(x), int(y), int(x + w), int(y + h))

                with Image.open(io.BytesIO(png)) as im:
                    cropped = im.crop(crop_box)
                    dest = build_dest(filiere, annee, sujet, ex, doc_n, fig)
                    res = compress_image(cropped, dest)

                manifest = rebuild_manifest() if dest.is_relative_to(PUBLIC_BAC) else []
                entry = next((e for e in manifest if e["id"] == dest.stem), None)
                if entry is None:
                    entry = {
                        "id": dest.stem, "filiere": filiere, "annee": annee, "sujet": sujet,
                        "exercice": ex, "doc": doc_n, **({"figure": fig} if fig else {}),
                        "path": dest.relative_to(ROOT).as_posix().replace("bac-packs-src/", "bac/"),
                        "labelAr": "", "width": res.width, "height": res.height,
                        "sizeKb": round(res.size_kb, 1), "storage": "pack",
                    }
                return self._send(200, json_bytes({
                    "ok": True,
                    "entry": entry,
                    "result": {
                        "width": res.width, "height": res.height, "sizeKb": round(res.size_kb, 1),
                        "mode": res.mode, "grayscale": res.grayscale, "alert": res.alert,
                        "path": entry["path"] if entry else str(dest),
                    },
                    "manifestCount": len(manifest),
                }))

            if u.path == "/api/mark-complete":
                body = read_json_body(self)
                key = str(body.get("key",""))
                if not re.fullmatch(r"(se|m)-20\d{2}-s[12]", key): return self._err(400, "key invalide")
                manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries":[],"completedSubjects":[]}
                if isinstance(manifest, list): manifest = {"entries": manifest, "completedSubjects": []}
                done = set(manifest.get("completedSubjects", []))
                if key in done: done.remove(key)
                else: done.add(key)
                manifest["completedSubjects"] = sorted(done)
                MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                return self._send(200, json_bytes({"ok":True, "completedSubjects": manifest["completedSubjects"]}))

            if u.path == "/api/delete":
                body = read_json_body(self)
                fig_id = str(body.get("id", ""))
                if not re.fullmatch(r"[a-z0-9\-]+", fig_id):
                    return self._err(400, "id invalide")
                # find and delete
                deleted = False
                for p in list(PUBLIC_BAC.rglob(f"{fig_id}.webp")) + list(PACKS_SRC.rglob(f"{fig_id}.webp")):
                    p.unlink(missing_ok=True)
                    deleted = True
                manifest = rebuild_manifest()
                return self._send(200, json_bytes({"ok": True, "deleted": deleted, "manifestCount": len(manifest)}))

            return self._err(404, "not found")
        except Exception as e:
            traceback.print_exc()
            return self._err(400, str(e))

    def log_message(self, fmt, *args):
        sys.stdout.write("[bac-studio] " + (fmt % args) + "\n")


def main():
    PUBLIC_BAC.mkdir(parents=True, exist_ok=True)
    if not MANIFEST_PATH.exists():
        MANIFEST_PATH.write_text("[]\n", encoding="utf-8")
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"BAC Studio -> http://{HOST}:{PORT}")
    print(f"RAW PDFs: {RAW_PDFS}")
    print(f"Output:   {PUBLIC_BAC}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
```

### `tools/bac-studio/compress_and_audit.py`

```python
#!/usr/bin/env python3
"""BAC figures pipeline: trim/resize/compress WebP + manifest generation + audit.

Usage:
  python tools/bac-studio/compress_and_audit.py --audit
  python tools/bac-studio/compress_and_audit.py --self-test
  python tools/bac-studio/compress_and_audit.py --rebuild-manifest
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_BAC = ROOT / "public" / "bac"
MANIFEST_PATH = PUBLIC_BAC / "manifest.json"
RAW_PDFS = ROOT / "raw-bac-pdfs"

NAME_RE = re.compile(r"^(?P<filiere>se|m)-(?P<annee>20\d{2})-s(?P<sujet>[12])-ex(?P<ex>[123])-doc(?P<doc>\d+)(?:-(?P<fig>[abc]))?\.webp$")


@dataclass
class ProcessResult:
    path: Path
    width: int
    height: int
    size_kb: float
    mode: str  # lossless|q85|q80
    grayscale: bool
    alert: str | None


def is_grayscale_like(img: Image.Image) -> bool:
    rgb = img.convert("RGB")
    # sample by downscaling for speed
    thumb = rgb.resize((max(1, rgb.width // 4), max(1, rgb.height // 4)))
    pixels = list(thumb.getdata())
    if not pixels:
        return True
    # colorfulness: average channel spread
    spread = sum((max(r, g, b) - min(r, g, b)) for r, g, b in pixels) / len(pixels)
    return spread < 12.0


def trim_white(img: Image.Image, padding: int = 12) -> Image.Image:
    rgb = img.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg)
    # tolerate slight JPEG/PDF noise
    bbox = diff.getbbox()
    if not bbox:
        return rgb
    # expand bbox by finding near-white threshold area
    gray = diff.convert("L")
    mask = gray.point(lambda p: 255 if p > 18 else 0)
    bbox2 = mask.getbbox() or bbox
    l, t, r, b = bbox2
    l = max(0, l - padding)
    t = max(0, t - padding)
    r = min(rgb.width, r + padding)
    b = min(rgb.height, b + padding)
    if r <= l or b <= t:
        return rgb
    return rgb.crop((l, t, r, b))


def resize_max_width(img: Image.Image, max_width: int = 1000) -> Image.Image:
    if img.width <= max_width:
        return img
    h = round(img.height * (max_width / img.width))
    return img.resize((max_width, max(1, h)), Image.LANCZOS)


def _save_webp(img: Image.Image, path: Path, *, lossless: bool, quality: int) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    params = {"format": "WEBP", "method": 6}
    if lossless:
        params["lossless"] = True
        params["quality"] = 100
    else:
        params["quality"] = quality
    img.save(path, **params)
    return path.stat().st_size


def compress_image(img: Image.Image, out_path: Path) -> ProcessResult:
    work = trim_white(img, padding=12)
    work = resize_max_width(work, 1000)
    gray = is_grayscale_like(work)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if gray:
        # try lossless and q85, keep smaller (while preserving legibility)
        tmp_lossless = out_path.with_suffix(".lossless.tmp.webp")
        tmp_q85 = out_path.with_suffix(".q85.tmp.webp")
        try:
            size_l = _save_webp(work, tmp_lossless, lossless=True, quality=100)
            size_q = _save_webp(work, tmp_q85, lossless=False, quality=85)
            if size_l <= size_q * 1.15:  # prefer crisp lossless unless much bigger
                tmp_lossless.replace(out_path)
                tmp_q85.unlink(missing_ok=True)
                chosen_size = size_l
                mode = "lossless"
            else:
                tmp_q85.replace(out_path)
                tmp_lossless.unlink(missing_ok=True)
                chosen_size = size_q
                mode = "q85"
        finally:
            tmp_lossless.unlink(missing_ok=True)
            tmp_q85.unlink(missing_ok=True)
    else:
        chosen_size = _save_webp(work, out_path, lossless=False, quality=80)
        mode = "q80"

    size_kb = chosen_size / 1024
    alert = None
    limit = 75.0 if gray else 95.0
    if size_kb > limit:
        alert = f"poids {size_kb:.1f} Ko > {limit:.0f} Ko"
    if work.width < 350:
        alert = ((alert + " ; ") if alert else "") + f"largeur {work.width}px < 350px"
    return ProcessResult(out_path, work.width, work.height, size_kb, mode, gray, alert)


def entry_from_path(path: Path) -> dict | None:
    m = NAME_RE.match(path.name)
    if not m:
        return None
    filiere = m.group("filiere")
    annee = int(m.group("annee"))
    sujet = int(m.group("sujet"))
    ex = int(m.group("ex"))
    doc = int(m.group("doc"))
    fig = m.group("fig")
    # label
    fig_label = {"a": "أ", "b": "ب", "c": "ج"}.get(fig or "")
    label = f"الوثيقة ({_ar_num(doc)})"
    if fig_label:
        label += f" — الشكل ({fig_label})"
    rel = path.relative_to(PUBLIC_BAC).as_posix()
    with Image.open(path) as im:
        w, h = im.size
    size_kb = round(path.stat().st_size / 1024, 1)
    storage = "bundled" if annee >= 2023 else "pack"
    return {
        "id": path.stem,
        "filiere": filiere,
        "annee": annee,
        "sujet": sujet,
        "exercice": ex,
        "doc": doc,
        **({"figure": fig} if fig else {}),
        "path": f"bac/{rel}",
        "labelAr": label,
        "width": w,
        "height": h,
        "sizeKb": size_kb,
        "storage": storage,
    }


def _ar_num(n: int) -> str:
    # simple Arabic-Indic digits
    table = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
    return str(n).translate(table)


def rebuild_manifest() -> list[dict]:
    PUBLIC_BAC.mkdir(parents=True, exist_ok=True)
    entries = []
    for p in sorted(PUBLIC_BAC.rglob("*.webp")):
        e = entry_from_path(p)
        if e:
            entries.append(e)
    entries.sort(key=lambda e: (e["filiere"], -e["annee"], e["sujet"], e["exercice"], e["doc"], e.get("figure", "")))
    existing = {}
    if MANIFEST_PATH.exists():
        try:
            existing = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            existing = {}
    completed = existing.get("completedSubjects", []) if isinstance(existing, dict) else []
    payload = {"entries": entries, "completedSubjects": completed}
    MANIFEST_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return entries


def audit() -> int:
    entries = rebuild_manifest()
    alerts: list[str] = []
    # stray PDFs in public
    for p in (ROOT / "public").rglob("*.pdf"):
        alerts.append(f"PDF interdit dans public/: {p.relative_to(ROOT).as_posix()}")
    for p in (ROOT / "dist").rglob("*.pdf") if (ROOT / "dist").exists() else []:
        alerts.append(f"PDF interdit dans dist/: {p.relative_to(ROOT).as_posix()}")
    # validate names and sizes
    seen = set()
    total = 0
    for p in sorted(PUBLIC_BAC.rglob("*.webp")):
        total += p.stat().st_size
        e = entry_from_path(p)
        if not e:
            alerts.append(f"nom hors convention: {p.relative_to(ROOT).as_posix()}")
            continue
        if e["id"] in seen:
            alerts.append(f"doublon id: {e['id']}")
        seen.add(e["id"])
        gray = is_grayscale_like(Image.open(p))
        limit = 75 if gray else 95
        if e["sizeKb"] > limit:
            alerts.append(f"poids > {limit}Ko: {e['path']} ({e['sizeKb']} Ko)")
        if e["width"] < 350:
            alerts.append(f"largeur < 350px: {e['path']} ({e['width']}px)")
    # noyau APK uniquement 2023-2026 dans public/bac/
    for e in entries:
        if 2013 <= e["annee"] <= 2022:
            alerts.append(f"figure 2013-2022 interdite dans public/bac/: {e['path']}")
        if e["sizeKb"] > 110:
            alerts.append(f"poids > 110Ko: {e['path']} ({e['sizeKb']} Ko)")
    for p in list(PUBLIC_BAC.rglob("*.png")) + list(PUBLIC_BAC.rglob("*.jpg")) + list(PUBLIC_BAC.rglob("*.jpeg")):
        alerts.append(f"image non-WebP interdite: {p.relative_to(ROOT).as_posix()}")

    # tableau budget par sujet
    par_sujet: dict[str, dict] = {}
    for e in entries:
        k = f"{e['filiere']}-{e['annee']}-s{e['sujet']}"
        s = par_sujet.setdefault(k, {"n": 0, "ko": 0.0, "max": 0.0, "alerts": 0})
        s["n"] += 1
        s["ko"] += float(e["sizeKb"])
        s["max"] = max(s["max"], float(e["sizeKb"]))
    print("Sujet                Figures   Poids Ko   Max Ko/figure   Alertes")
    for k in sorted(par_sujet):
        s = par_sujet[k]
        print(f"{k:<20} {s['n']:>7} {s['ko']:>10.1f} {s['max']:>15.1f} {s['alerts']:>9}")

    total_mo = total / 1024 / 1024
    if total_mo > 8.0:
        alerts.append(f"poids total embarqué {total_mo:.2f} Mo > 8.0 Mo (hard cap)")
    elif total_mo > 6.0:
        print(f"⚠️ Budget cible dépassé: {total_mo:.2f} Mo > 6.0 Mo (cible)")
    print(f"BAC figures: {len(entries)} figure(s), total {total_mo:.2f} Mo")
    print(f"Manifest: {MANIFEST_PATH.relative_to(ROOT).as_posix()}")
    if alerts:
        print("ALERTES:")
        for a in alerts:
            print(f" - {a}")
        return 1
    print("Aucune alerte.")
    return 0


def self_test() -> int:
    from PIL import ImageDraw

    tmp = ROOT / "tools" / "bac-studio" / ".cache" / "_selftest"
    out = PUBLIC_BAC / "_selftest"
    tmp.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    try:
        # synthetic B/W curve 1600x900 with white margins
        img = Image.new("RGB", (1600, 900), (255, 255, 255))
        d = ImageDraw.Draw(img)
        # axes
        d.line((200, 750, 1400, 750), fill=(0, 0, 0), width=3)
        d.line((200, 150, 200, 750), fill=(0, 0, 0), width=3)
        # curve
        pts = [(200 + i * 20, 750 - int(500 * (1 / (1 + ((i - 30) / 8) ** 2)))) for i in range(60)]
        d.line(pts, fill=(0, 0, 0), width=4)
        d.text((220, 160), "P53A (u.a.)", fill=(0, 0, 0))
        d.text((1300, 760), "t (h)", fill=(0, 0, 0))

        res = compress_image(img, out / "se-2099-s1-ex1-doc1-a.webp")
        ok = True
        if res.width > 1000:
            print(f"FAIL width {res.width}")
            ok = False
        if res.width < 350:
            print(f"FAIL width too small {res.width}")
            ok = False
        if res.size_kb >= 50:
            print(f"FAIL size {res.size_kb:.1f} Ko >= 50 Ko")
            ok = False
        with Image.open(out / "se-2099-s1-ex1-doc1-a.webp") as im:
            im.verify()
        # ensure trimming happened (smaller than 1600)
        if res.width >= 1500:
            print(f"FAIL trim not applied width {res.width}")
            ok = False
        print(f"SELFTEST {'OK' if ok else 'FAIL'} — {res.width}x{res.height}, {res.size_kb:.1f} Ko, mode={res.mode}, gray={res.grayscale}")
        return 0 if ok else 1
    finally:
        # cleanup: never leave test artifacts
        for p in out.glob("se-2099-*"):
            p.unlink(missing_ok=True)
        try:
            out.rmdir()
        except OSError:
            pass
        # keep manifest clean/empty unless real figures exist
        rebuild_manifest()


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--audit", action="store_true", help="rebuild manifest and audit")
    ap.add_argument("--rebuild-manifest", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args(argv)

    if args.self_test:
        return self_test()
    if args.rebuild_manifest:
        entries = rebuild_manifest()
        print(f"Manifest rebuilt: {len(entries)} entries")
        return 0
    if args.audit:
        return audit()

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

### `tools/bac-studio/build_packs.py`

```python
#!/usr/bin/env python3
"""Build offline BAC figure packs for Cloudflare R2."""
from __future__ import annotations

import hashlib
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "bac-packs-src"
DIST = ROOT / "dist-packs"
PUBLIC_META = ROOT / "public" / "bac" / "packs-meta.json"

PACKS = [
    {"id": "se-2018-2022", "filiere": "se", "years": [2018, 2022], "titleAr": "حزمة 2018–2022 (المنهجية الحديثة)"},
    {"id": "m-2018-2022", "filiere": "m", "years": [2018, 2022], "titleAr": "حزمة 2018–2022 (المنهجية الحديثة)"},
    {"id": "se-2013-2017", "filiere": "se", "years": [2013, 2017], "titleAr": "حزمة 2013–2017 (أرشيف الأفكار)", "noteAr": "أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)"},
    {"id": "m-2013-2017", "filiere": "m", "years": [2013, 2017], "titleAr": "حزمة 2013–2017 (أرشيف الأفكار)", "noteAr": "أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)"},
]


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_entries(pack: dict) -> list[dict]:
    filiere = pack["filiere"]
    y0, y1 = pack["years"]
    base = SRC / filiere
    if not base.exists():
        return []
    entries = []
    for p in sorted(base.rglob("*.webp")):
        rel = p.relative_to(SRC).as_posix()  # se/2021-s1/ex2-doc1-a.webp
        parts = rel.split("/")
        if len(parts) < 3:
            continue
        year = int(parts[1].split("-")[0])
        if year < y0 or year > y1:
            continue
        # reuse name convention
        name = p.name
        import re
        m = re.match(r"^ex([123])-doc(\d+)(?:-([abc]))?\.webp$", name)
        if not m:
            continue
        ex = int(m.group(1)); doc = int(m.group(2)); fig = m.group(3)
        sujet = int(parts[1].split("-s")[1])
        fig_label = {"a": "أ", "b": "ب", "c": "ج"}.get(fig or "")
        label = f"الوثيقة ({doc})" + (f" — الشكل ({fig_label})" if fig_label else "")
        entries.append({
            "id": f"{filiere}-{year}-s{sujet}-ex{ex}-doc{doc}" + (f"-{fig}" if fig else ""),
            "filiere": filiere,
            "annee": year,
            "sujet": sujet,
            "exercice": ex,
            "doc": doc,
            **({"figure": fig} if fig else {}),
            "path": f"bac/{rel}",
            "labelAr": label,
            "width": 0,
            "height": 0,
            "sizeKb": round(p.stat().st_size / 1024, 1),
            "storage": "pack",
        })
    # fill width/height from webp
    from PIL import Image
    for e in entries:
        src = SRC / e["path"].replace("bac/", "", 1)
        with Image.open(src) as im:
            e["width"], e["height"] = im.size
    return entries


def build_one(pack: dict) -> dict | None:
    entries = collect_entries(pack)
    if not entries:
        return None
    DIST.mkdir(parents=True, exist_ok=True)
    zip_path = DIST / pack["filename"]
    manifest = {"packId": pack["id"], "version": "1", "entries": entries}
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for e in entries:
            src = SRC / e["path"].replace("bac/", "", 1)
            arc = e["path"].replace("bac/", "", 1)  # se/2021-s1/...
            z.write(src, arc)
        z.writestr("pack-manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
    size = zip_path.stat().st_size
    sha = sha256_file(zip_path)
    subjects = sorted({f"{e['annee']}-s{e['sujet']}" for e in entries})
    meta = {
        "id": pack["id"],
        "filiere": pack["filiere"],
        "years": pack["years"],
        "filename": pack["filename"],
        "titleAr": pack["titleAr"],
        **({"noteAr": pack["noteAr"]} if pack.get("noteAr") else {}),
        "sizeBytes": size,
        "figureCount": len(entries),
        "subjects": subjects,
        "sha256": sha,
        "version": "1",
    }
    if size > 6.5 * 1024 * 1024:
        print(f"ALERTE: {pack['id']} dépasse 6.5 Mo ({size/1024/1024:.2f} Mo)")
    return meta


def main() -> int:
    DIST.mkdir(parents=True, exist_ok=True)
    metas = []
    for pack in PACKS:
        meta = build_one(pack)
        if meta:
            metas.append(meta)
            print(f"OK {meta['id']}: {meta['figureCount']} figs, {meta['sizeBytes']/1024/1024:.2f} Mo, sha256={meta['sha256'][:12]}...")
        else:
            metas.append({**pack, "sizeBytes": 0, "figureCount": 0, "subjects": [], "sha256": "", "version": "0"})
            print(f"SKIP {pack['id']}: aucune figure source")
    catalog = {"version": 1, "packs": metas}
    (DIST / "packs-catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PUBLIC_META.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_META.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Catalog: {DIST / 'packs-catalog.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

### `tools/bac-studio/index.html`

```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>BAC Studio — Découpe figures</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background:#f6f7f5; color:#1f2a24; }
    header { padding:12px 16px; background:#1f4d3a; color:#fff; }
    header h1 { margin:0; font-size:18px; }
    .wrap { display:grid; grid-template-columns: 360px 1fr; gap:12px; padding:12px; }
    .panel { background:#fff; border:1px solid #d8e0da; border-radius:10px; padding:12px; }
    label { display:block; font-size:12px; font-weight:700; margin:8px 0 4px; }
    select,input,button { font:inherit; }
    select,input { width:100%; padding:8px; border:1px solid #c8d5cd; border-radius:8px; box-sizing:border-box; }
    .row { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .btn { padding:9px 12px; border-radius:8px; border:1px solid #2d6a50; background:#2d6a50; color:#fff; font-weight:700; cursor:pointer; }
    .btn.secondary { background:#fff; color:#1f4d3a; }
    .btn.danger { background:#fff; color:#a33; border-color:#d9b5b5; }
    .toolbar { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:8px 0; }
    #stageWrap { overflow:auto; border:1px solid #cfd8d2; border-radius:8px; background:#e9ece8; max-height:78vh; position:relative; }
    #stage { position:relative; display:inline-block; transform-origin: top left; }
    #pageImg { display:block; max-width:none; user-select:none; -webkit-user-drag:none; }
    #rect { position:absolute; border:2px solid #d97706; background:rgba(217,119,6,0.12); box-shadow:0 0 0 9999px rgba(0,0,0,0.15); display:none; pointer-events:none; }
    .muted { color:#5f6d66; font-size:12px; }
    .status { margin-top:10px; padding:10px; border-radius:8px; background:#f3f6f4; font-size:13px; white-space:pre-wrap; }
    .ok { color:#1f6a45; font-weight:700; }
    .warn { color:#a35a00; font-weight:700; }
    .list { margin-top:10px; max-height:28vh; overflow:auto; border-top:1px solid #e3e8e5; padding-top:8px; }
    .item { display:flex; gap:8px; align-items:center; justify-content:space-between; padding:6px 0; border-bottom:1px solid #eef2ef; font-size:12px; }
    .item code { font-size:11px; }
    .pill { display:inline-block; padding:2px 8px; border-radius:999px; background:#eef5f1; font-size:11px; font-weight:700; }
  </style>
</head>
<body>
  <header>
    <h1>BAC Studio — découpe PDF → WebP (300 DPI, trim, max 1000px)</h1>
    <div class="muted" style="color:#d7e7df">Raccourcis: Entrée = enregistrer · R = reset cadre · + / - = zoom vue</div>
  </header>
  <div class="wrap">
    <div class="panel">
      <div class="row">
        <div>
          <label>Filière</label>
          <select id="filiere">
            <option value="se">SN → se (علوم تجريبية)</option>
            <option value="m">M → m (رياضيات)</option>
          </select>
        </div>
        <div>
          <label>Page</label>
          <input id="page" type="number" min="1" value="1" />
        </div>
      </div>

      <label>PDF</label>
      <select id="pdf"></select>
      <div class="muted" id="pdfMeta"></div>

      <div class="row">
        <div><label>Année</label><select id="annee"></select></div>
        <div><label>Sujet</label><select id="sujet"><option value="1">1</option><option value="2">2</option></select></div>
      </div>
      <div class="row">
        <div><label>Exercice</label><select id="ex"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></div>
        <div><label>Document</label><select id="doc"></select></div>
      </div>
      <label>Sous-figure</label>
      <select id="fig">
        <option value="">— (document entier)</option>
        <option value="a">أ (a)</option>
        <option value="b">ب (b)</option>
        <option value="c">ج (c)</option>
      </select>

      <div class="toolbar">
        <button class="btn" id="saveBtn">Enregistrer (Entrée)</button>
        <button class="btn secondary" id="resetRectBtn">Reset cadre (R)</button>
        <button class="btn secondary" id="markCompleteBtn">Marquer sujet complet</button>
      </div>
      <div class="toolbar">
        <button class="btn secondary" id="zoomOut">Zoom vue -</button>
        <button class="btn secondary" id="zoomIn">Zoom vue +</button>
        <span class="pill" id="zoomLabel">100%</span>
      </div>

      <div class="status" id="status">Prêt.</div>

      <label>Couverture 2023–2026</label><div id="coverage" class="list" style="max-height:18vh"></div><label>Figures enregistrées (sujet courant)</label>
      <div class="list" id="list"></div>
    </div>

    <div class="panel">
      <div class="muted" id="imgMeta">Aucune page chargée.</div>
      <div id="stageWrap">
        <div id="stage">
          <img id="pageImg" alt="page PDF" />
          <div id="rect"></div>
        </div>
      </div>
    </div>
  </div>

<script>
const $ = (id) => document.getElementById(id);
const state = { pdfs:{se:[],m:[]}, manifest:[], imgW:0, imgH:0, naturalW:0, naturalH:0, zoom:1, rect:null, dragging:false, start:null };

function fillYears() {
  const sel = $('annee'); sel.innerHTML='';
  for (let y=2026; y>=2013; y--) { const o=document.createElement('option'); o.value=String(y); o.textContent=String(y); sel.appendChild(o); }
}
function fillDocs(){ const sel=$('doc'); sel.innerHTML=''; for(let i=1;i<=6;i++){ const o=document.createElement('option'); o.value=String(i); o.textContent=String(i); sel.appendChild(o);} }

async function api(url, opts) {
  const r = await fetch(url, opts);
  const t = await r.json().catch(()=>({ok:false,error:'réponse invalide'}));
  if (!r.ok || t.ok === false) throw new Error(t.error || ('HTTP '+r.status));
  return t;
}

function currentPdf() {
  const f = $('filiere').value; const name = $('pdf').value;
  return state.pdfs[f].find(p => p.name === name) || null;
}

async function loadPdfs() {
  const data = await api('/api/pdfs');
  state.pdfs = data.pdfs;
  renderPdfOptions();
}
function renderPdfOptions() {
  const f = $('filiere').value; const sel=$('pdf'); sel.innerHTML='';
  for (const p of state.pdfs[f] || []) {
    const o=document.createElement('option'); o.value=p.name; o.textContent=`${p.name} (${p.pages}p)`; sel.appendChild(o);
  }
  onPdfChange();
}

function onPdfChange() {
  const p = currentPdf();
  $('pdfMeta').textContent = p ? `Pages: ${p.pages} — ${p.name}` : 'Aucun PDF dans ce dossier.';
  if (p && p.year) $('annee').value = String(p.year);
  if (p && p.sujet) $('sujet').value = String(p.sujet);
  $('page').max = p ? String(p.pages) : '1';
  if (p) loadPage();
  renderList();
}

async function loadPage() {
  const p = currentPdf(); if (!p) return;
  const page = Math.max(1, parseInt($('page').value||'1',10));
  $('status').textContent = 'Rendu page 300 DPI...';
  const url = `/api/page?filiere=${encodeURIComponent($('filiere').value)}&file=${encodeURIComponent(p.name)}&page=${page}`;
  const r = await fetch(url);
  if (!r.ok) { const t=await r.json().catch(()=>({})); throw new Error(t.error||'Erreur rendu'); }
  state.naturalW = parseInt(r.headers.get('X-Image-Width')||'0',10);
  state.naturalH = parseInt(r.headers.get('X-Image-Height')||'0',10);
  const blob = await r.blob();
  $('pageImg').src = URL.createObjectURL(blob);
  $('pageImg').onload = () => {
    state.imgW = state.naturalW || $('pageImg').naturalWidth;
    state.imgH = state.naturalH || $('pageImg').naturalHeight;
    $('imgMeta').textContent = `Page ${page} — rendu ${state.imgW}×${state.imgH}px (300 DPI)`;
    resetRect();
    applyZoom();
    $('status').textContent = 'Page prête. Trace un rectangle sur la figure.';
  };
}

function applyZoom() {
  $('stage').style.transform = `scale(${state.zoom})`;
  $('zoomLabel').textContent = Math.round(state.zoom*100)+'%';
}
function resetRect() { state.rect=null; const r=$('rect'); r.style.display='none'; }
function showRect() {
  const r=$('rect'); if(!state.rect){ r.style.display='none'; return; }
  const {x,y,w,h}=state.rect; r.style.display='block'; r.style.left=x+'px'; r.style.top=y+'px'; r.style.width=w+'px'; r.style.height=h+'px';
}

function stagePoint(e){
  const img = $('pageImg'); const b = img.getBoundingClientRect();
  const scaleX = state.imgW / b.width; const scaleY = state.imgH / b.height;
  return { x: Math.max(0, Math.min(state.imgW, (e.clientX - b.left) * scaleX)), y: Math.max(0, Math.min(state.imgH, (e.clientY - b.top) * scaleY)) };
}

$('stage').addEventListener('mousedown', (e)=>{ if(e.button!==0) return; state.dragging=true; state.start=stagePoint(e); state.rect={x:state.start.x,y:state.start.y,w:1,h:1}; showRect(); });
window.addEventListener('mousemove', (e)=>{ if(!state.dragging) return; const p=stagePoint(e); const x=Math.min(state.start.x,p.x), y=Math.min(state.start.y,p.y); state.rect={x,y,w:Math.max(1,p.x-state.start.x?Math.abs(p.x-state.start.x):1),h:Math.max(1,Math.abs(p.y-state.start.y))}; showRect(); });
window.addEventListener('mouseup', ()=>{ if(!state.dragging) return; state.dragging=false; if(state.rect && (state.rect.w<10||state.rect.h<10)) resetRect(); });

async function saveCrop() {
  const p = currentPdf(); if(!p) return $('status').textContent='Aucun PDF.';
  if(!state.rect) return $('status').textContent='Trace un rectangle d\'abord.';
  $('saveBtn').disabled = true; $('status').textContent='Découpe + compression...';
  try {
    const body = {
      filiere: $('filiere').value, file: p.name, page: parseInt($('page').value||'1',10),
      x: state.rect.x, y: state.rect.y, w: state.rect.w, h: state.rect.h,
      annee: parseInt($('annee').value,10), sujet: parseInt($('sujet').value,10), exercice: parseInt($('ex').value,10), doc: parseInt($('doc').value,10),
      figure: $('fig').value || null,
    };
    const res = await api('/api/save', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
    const r = res.result;
    const badge = r.alert ? `⚠️ Alerte: ${r.alert}` : '✅ OK';
    $('status').innerHTML = `<span class="${r.alert?'warn':'ok'}">${badge}</span>\n${r.path}\n${r.width}×${r.height}px — ${r.sizeKb} Ko — ${r.mode}${r.grayscale?' (N&B)':''}`;
    const mm = (await api('/api/manifest')).manifest; state.manifest = Array.isArray(mm)?mm:(mm.entries||[]); state.completedSubjects = Array.isArray(mm)?[]:(mm.completedSubjects||[]);
    renderList();
  } catch(e) {
    $('status').textContent = 'Erreur: ' + e.message;
  } finally { $('saveBtn').disabled = false; }
}

async function loadManifest(){ const m = (await api('/api/manifest')).manifest; state.manifest = Array.isArray(m) ? m : (m.entries||[]); state.completedSubjects = Array.isArray(m) ? [] : (m.completedSubjects||[]); renderList(); await loadCoverage().catch(()=>{}); }
async function loadCoverage(){
  try {
    const r = await api('/api/coverage');
    const el = document.getElementById('coverage'); if(!el) return;
    const groups = r.groups || [{ title: '', cases: r.cases || [] }];
    el.innerHTML = groups.map(g => {
      const head = g.title ? `<div style="font-size:11px;font-weight:800;color:#1f4d3a;padding:4px 0">${g.title}</div>` : '';
      const rows = g.cases.map(c => {
        const icon = c.status==='validated'?'🟢':c.status==='in_progress'?'🟡':'⚪';
        return `<div style="font-size:11px;padding:3px 0;border-bottom:1px solid #eef2ef">${icon} <b>${c.key.toUpperCase()}</b> — ${c.count} figs · ${c.kb} Ko</div>`;
      }).join('');
      return `<div style="margin-bottom:8px">${head}${rows}</div>`;
    }).join('');
  } catch(e){}
}
function renderList(){
  const f=$('filiere').value, annee=parseInt($('annee').value,10), sujet=parseInt($('sujet').value,10);
  const items = state.manifest.filter(e=>e.filiere===f && e.annee===annee && e.sujet===sujet);
  const el=$('list'); el.innerHTML='';
  if(!items.length){ el.innerHTML='<div class="muted">Aucune figure pour ce sujet.</div>'; return; }
  for(const it of items){
    const row=document.createElement('div'); row.className='item';
    row.innerHTML = `<div><code>${it.id}</code><div class="muted">${it.width}×${it.height} · ${it.sizeKb} Ko</div></div>`;
    const actions=document.createElement('div');
    const del=document.createElement('button'); del.className='btn danger'; del.textContent='Supprimer';
    del.onclick=async()=>{ if(!confirm('Supprimer '+it.id+' ?')) return; await api('/api/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:it.id})}); await loadManifest(); $('status').textContent='Supprimé: '+it.id; };
    actions.appendChild(del); row.appendChild(actions); el.appendChild(row);
  }
}

$('filiere').addEventListener('change', ()=>{ renderPdfOptions(); renderList(); });
$('pdf').addEventListener('change', onPdfChange);
$('page').addEventListener('change', ()=>loadPage().catch(e=>$('status').textContent=e.message));
$('annee').addEventListener('change', renderList);
$('sujet').addEventListener('change', renderList);
$('saveBtn').addEventListener('click', ()=>saveCrop());
$('resetRectBtn').addEventListener('click', resetRect);
$('markCompleteBtn').addEventListener('click', async()=>{
  const key = `${$('filiere').value}-${$('annee').value}-s${$('sujet').value}`;
  const r = await api('/api/mark-complete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})});
  state.completedSubjects = r.completedSubjects; $('status').textContent = 'Statut sujet basculé: '+key; await loadCoverage().catch(()=>{});
});
$('zoomIn').addEventListener('click', ()=>{ state.zoom=Math.min(3, +(state.zoom+0.1).toFixed(2)); applyZoom(); });
$('zoomOut').addEventListener('click', ()=>{ state.zoom=Math.max(0.2, +(state.zoom-0.1).toFixed(2)); applyZoom(); });
window.addEventListener('keydown', (e)=>{
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { const tag=(e.target.tagName||'').toLowerCase(); if(tag!=='textarea'){ e.preventDefault(); saveCrop(); } }
  if (e.key.toLowerCase() === 'r' && (e.target.tagName||'').toLowerCase() !== 'input') { resetRect(); }
  if (e.key === '+' || e.key === '=') { state.zoom=Math.min(3, +(state.zoom+0.1).toFixed(2)); applyZoom(); }
  if (e.key === '-') { state.zoom=Math.max(0.2, +(state.zoom-0.1).toFixed(2)); applyZoom(); }
  const tag=(e.target.tagName||'').toLowerCase(); if(tag==='input' || tag==='select' || tag==='textarea') return;
  if (e.key==='1'||e.key==='2'||e.key==='3') $('ex').value=e.key;
  if (e.key.toLowerCase()==='a') $('fig').value='a';
  if (e.key.toLowerCase()==='b') $('fig').value='b';
  if (e.key.toLowerCase()==='c') $('fig').value='c';
  if (e.key==='0') $('fig').value='';
  if (e.key==='ArrowRight') { const p=Math.max(1,parseInt($('page').value||'1',10)-1); $('page').value=String(p); loadPage().catch(()=>{}); }
  if (e.key==='ArrowLeft') { const max=parseInt($('page').max||'1',10); const p=Math.min(max,parseInt($('page').value||'1',10)+1); $('page').value=String(p); loadPage().catch(()=>{}); }
});

fillYears(); fillDocs();
loadPdfs().then(loadManifest).catch(e=>{ $('status').textContent='Erreur: '+e.message; });
</script>
</body>
</html>
```

### `scripts/verifier-bac-figures.mjs`

```js
#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const bacDir = path.join(root, 'public', 'bac');
const manifestPath = path.join(bacDir, 'manifest.json');

function readManifest() {
  if (!fs.existsSync(manifestPath)) return { entries: [], completedSubjects: [] };
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (Array.isArray(raw)) return { entries: raw, completedSubjects: [] };
  return { entries: Array.isArray(raw.entries) ? raw.entries : [], completedSubjects: Array.isArray(raw.completedSubjects) ? raw.completedSubjects : [] };
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const manifest = readManifest();
const entries = manifest.entries;
const alerts = [];
const files = walk(bacDir);
const webps = files.filter((f) => f.toLowerCase().endsWith('.webp'));
const bad = files.filter((f) => /\.(pdf|png|jpe?g)$/i.test(f));
for (const f of bad) alerts.push(`Fichier interdit dans public/bac: ${path.relative(root, f).replace(/\\/g, '/')}`);

const byId = new Map();
let totalBytes = 0;
for (const e of entries) {
  if (!e || typeof e !== 'object') { alerts.push('Entrée manifest invalide'); continue; }
  if (byId.has(e.id)) alerts.push(`Doublon id: ${e.id}`);
  byId.set(e.id, e);
  const p = path.join(root, 'public', e.path.replace(/^\/+/, ''));
  if (!fs.existsSync(p)) alerts.push(`Fichier manquant: ${e.path}`);
  else totalBytes += fs.statSync(p).size;
  if (e.width < 350) alerts.push(`Largeur < 350px: ${e.id} (${e.width}px)`);
  if (e.sizeKb > 110) alerts.push(`Poids > 110Ko: ${e.id} (${e.sizeKb}Ko)`);
  if (!/^bac\/(se|m)\/20\d{2}-s[12]\/ex[123]-doc\d+(-[abc])?\.webp$/.test(e.path)) alerts.push(`Path hors convention: ${e.path}`);
  if (e.annee >= 2023 && e.annee <= 2026 && e.storage !== 'bundled') alerts.push(`storage doit être bundled pour 2023-2026: ${e.id}`);
}

for (const f of webps) {
  const rel = path.relative(path.join(root, 'public'), f).replace(/\\/g, '/');
  const expected = `bac/${rel.slice('bac/'.length)}`;
  const found = entries.some((e) => e.path === expected);
  if (!found) alerts.push(`WebP orphelin (absent du manifest): ${expected}`);
  const y = /\/bac\/(?:se|m)\/(20\d{2})-s[12]\//.exec(`/${expected}`);
  if (y && Number(y[1]) >= 2013 && Number(y[1]) <= 2022) {
    alerts.push(`Figure 2013-2022 interdite dans public/bac (doit aller dans bac-packs-src): ${expected}`);
  }
}
for (const e of entries) {
  if (e.annee >= 2013 && e.annee <= 2022) alerts.push(`Entrée manifest 2013-2022 interdite dans public/bac: ${e.id}`);
}

const totalMb = totalBytes / 1024 / 1024;
if (totalMb > 8.0) alerts.push(`Poids total embarqué ${totalMb.toFixed(2)} Mo > 8.0 Mo (hard cap)`);

const bySubject = new Map();
for (const e of entries) {
  const k = `${e.filiere}-${e.annee}-s${e.sujet}`;
  const s = bySubject.get(k) || { key: k, count: 0, kb: 0, maxKb: 0 };
  s.count += 1; s.kb += Number(e.sizeKb || 0); s.maxKb = Math.max(s.maxKb, Number(e.sizeKb || 0));
  bySubject.set(k, s);
}

console.log(`BAC figures: ${entries.length} figure(s), ${bySubject.size} sujet(s), total ${totalMb.toFixed(2)} Mo`);
for (const s of [...bySubject.values()].sort((a,b)=>a.key.localeCompare(b.key))) {
  console.log(` - ${s.key}: ${s.count} figs, ${s.kb.toFixed(1)} Ko, max ${s.maxKb.toFixed(1)} Ko`);
}
if (totalMb > 6.0) console.log(`⚠️ Budget cible dépassé: ${totalMb.toFixed(2)} Mo > 6.0 Mo (cible)`);
if (alerts.length) {
  console.log('ALERTES:');
  for (const a of alerts) console.log(` - ${a}`);
  process.exit(1);
}
console.log('Aucune alerte.');
```

### `src/components/FigureSujet.tsx`

```tsx
// عرض وثائق الموضوع (رسوم أصلية عالية الدقّة وجداول رسمية) — يعمل 100% دون اتّصال ويدعم RTL.
import { useEffect, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import type { Figure, SerieFigure } from '../data/figuresSujets';
import { nb } from '../utils/dates';
import { ScientificText } from './BdiLtr';
import { renderSchemaBacOfficiel } from './SchemasBacOfficiels';

const COULEURS: Record<SerieFigure['couleur'], string> = {
  forest: '#2f5d47',
  gold: '#5e8f6f',
  clay: '#dc2626',
  sage: '#8fae82',
  ink: '#3a403b',
};

const L = 54;   // marge gauche (étiquettes de l'axe Y + titre pivoté)
const R = 10;   // marge droite
const T = 12;   // marge haute
const B = 34;   // marge basse (étiquettes de l'axe X + nom)
const W = 320;
const H = 200;
const AIRE_L = L;
const AIRE_R = W - R;
const AIRE_T = T;
const AIRE_B = H - B;
const PAD = 14;

const BX0 = AIRE_L + PAD;
const BX1 = AIRE_R - PAD;
const BY0 = AIRE_B - PAD;
const BY1 = AIRE_T + PAD;

function echelle(v: number, min: number, max: number, a: number, b: number): number {
  const part = (v - min) / (max - min || 1);
  return a + part * (b - a);
}

/** عزل الوحدات العلمية اللاتينية (mV، pH، µM...) داخل SVG حتى لا تنقلب في RTL. */
function estUniteLtr(unite?: string): boolean {
  return Boolean(unite && /[A-Za-zµ%²³⁺⁻°/]/.test(unite));
}

function SchemaSynapses() {
  const C = '#2f5d47';
  const C2 = '#dc2626';
  const S = '#5c6b60';

  return (
    <svg
      viewBox="0 0 320 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="عصبون محرّك يتلقّى مشبكًا تنبيهيًّا ومشبكًا تثبيطيًّا، مع راسمي اهتزاز (أ) و(ب)"
    >
      <circle cx="48" cy="34" r="17" fill="#eaf1e4" stroke={C} strokeWidth="2" />
      <text x="48" y="38" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">Ach</text>
      <path d="M48 51 V78" stroke={C} strokeWidth="2" />
      <path d="M48 78 l-5 -7 M48 78 l5 -7" stroke={C} strokeWidth="2" fill="none" />

      <circle cx="48" cy="150" r="17" fill="#fde8e8" stroke={C2} strokeWidth="2" />
      <text x="48" y="154" textAnchor="middle" fontSize="10" fill={C2} fontWeight="bold">GABA</text>
      <path d="M48 133 V106" stroke={C2} strokeWidth="2" />
      <path d="M48 106 l-5 7 M48 106 l5 7" stroke={C2} strokeWidth="2" fill="none" />

      <ellipse cx="128" cy="92" rx="42" ry="52" fill="#f8fafc" stroke={C} strokeWidth="2.5" />
      <text x="128" y="88" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">عصبون</text>
      <text x="128" y="103" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">محرّك</text>
      <path d="M170 92 H236" stroke={C} strokeWidth="3" fill="none" />

      <g>
        <rect x="246" y="8" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />
        <line x1="250" y1="28" x2="308" y2="28" stroke="#c9d4c9" strokeWidth="1" strokeDasharray="3 3" />
        <text x="279" y="5" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C}>(أ)</text>
        <path
          d="M250 28 h10 q4 0 5 6 q3 10 12 10 q9 0 12 -10 q1 -6 5 -6 h14"
          fill="none"
          stroke={C2}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text x="279" y="68" textAnchor="middle" fontSize="7.5" fill={C2} direction="rtl">
          <tspan direction="ltr" unicodeBidi="isolate">PPSI</tspan> · فرط استقطاب
        </text>
      </g>
      <g>
        <rect x="246" y="102" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />
        <line x1="250" y1="140" x2="308" y2="140" stroke="#c9d4c9" strokeWidth="1" strokeDasharray="3 3" />
        <text x="279" y="99" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C}>(ب)</text>
        <path
          d="M250 140 h10 q4 0 5 -6 q3 -12 12 -12 q9 0 12 12 q1 6 5 6 h14"
          fill="none"
          stroke={C}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text x="279" y="162" textAnchor="middle" fontSize="7.5" fill={C} direction="rtl">
          <tspan direction="ltr" unicodeBidi="isolate">PPSE</tspan> · زوال استقطاب
        </text>
      </g>
      <path d="M236 92 l-4 -6 M236 92 l-4 6" stroke={C} strokeWidth="2" fill="none" />
      <text x="150" y="196" textAnchor="middle" fontSize="9.5" fill={S}>
        دمج الكمونات بعد المشبكية على مستوى الجسم الخلوي
      </text>
    </svg>
  );
}

function SchemaThylakoide2026() {
  return (
    <svg
      viewBox="0 0 420 240"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="نموذج لجزء من غشاء التيلاكويد يفصل بين الوسط أ في الأعلى والوسط ب في الأسفل مع موضع تثبيط مبيد الأوكسيفلورفين"
    >
      <rect x="0" y="0" width="420" height="240" rx="10" fill="#fbfaf5" />

      <rect x="8" y="8" width="404" height="82" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <rect x="330" y="14" width="74" height="22" rx="6" fill="#1e5a40" />
      <text x="367" y="29" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        الوسط (أ)
      </text>
      <text x="206" y="27" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e5a40">
        NADP⁺ + 2H⁺ + 2e⁻ → NADPH,H⁺
      </text>
      <text x="76" y="27" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f5132">
        ADP + Pi → ATP
      </text>
      <g fontSize="8.5" fontWeight="700" fill="#475569">
        <text x="80" y="42" textAnchor="start" direction="ltr">[H⁺]</text>
        <text x="76" y="42" textAnchor="end">منخفض</text>
      </g>

      <rect x="8" y="92" width="404" height="54" rx="4" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.6" />
      <line x1="12" y1="119" x2="408" y2="119" stroke="#2f5d47" strokeWidth="0.8" strokeDasharray="4 3" opacity="0.55" />
      <text x="379" y="139" textAnchor="middle" fontSize="8" fontWeight="800" fill="#173c35">
        غشاء التيلاكويد
      </text>

      <rect x="8" y="148" width="404" height="84" rx="8" fill="#fef3e8" stroke="#f2cfa9" strokeWidth="1.2" />
      <rect x="330" y="202" width="74" height="22" rx="6" fill="#9a3412" />
      <text x="367" y="217" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        الوسط (ب)
      </text>
      <text x="242" y="202" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9a3412">
        2H₂O → O₂ + 4H⁺ + 4e⁻
      </text>
      <g fontSize="9" fontWeight="800" fill="#b45309">
        <text x="284" y="219" textAnchor="end">تراكم بروتونات</text>
        <text x="202" y="219" textAnchor="middle" direction="ltr">H⁺</text>
        <text x="190" y="219" textAnchor="end">(تركيز مرتفع)</text>
      </g>

      <g>
        <rect x="54" y="88" width="28" height="62" rx="6" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />
        <ellipse cx="68" cy="68" rx="33" ry="16" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" />
        <g fontSize="8.5" fontWeight="800" fill="#ffffff">
          <text x="72" y="66" textAnchor="start" direction="ltr">ATP</text>
          <text x="69" y="66" textAnchor="end">سينتاز</text>
        </g>
        <text x="68" y="76" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#ecfdf5">
          (كرية مذنّبة)
        </text>
        <path d="M68 184 L68 154" stroke="#b45309" strokeWidth="2.4" />
        <polygon points="63,157 73,157 68,148" fill="#b45309" />
        <path d="M68 92 L68 52" stroke="#b45309" strokeWidth="2.2" strokeDasharray="3 2" />
        <polygon points="64,55 72,55 68,47" fill="#b45309" />
        <text x="41" y="176" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b45309">
          H⁺
        </text>
      </g>

      <g>
        <rect x="136" y="88" width="44" height="62" rx="10" fill="#1e5a40" stroke="#143d2b" strokeWidth="1.5" />
        <text x="158" y="123" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">PSI</text>
        <path d="M140 50 L152 84" stroke="#d97706" strokeWidth="1.8" />
        <polygon points="148,82 155,80 154,88" fill="#d97706" />
        <text x="135" y="47" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b45309">ضوء</text>
      </g>

      <g>
        <circle cx="204" cy="118" r="13" fill="#ffffff" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="204" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40">T3</text>

        <rect x="228" y="92" width="26" height="54" rx="7" fill="#3f7d5e" stroke="#1e5a40" strokeWidth="1.5" />
        <text x="241" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">T2</text>
        <path d="M241 62 L241 168" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="3 2" />
        <polygon points="237,165 245,165 241,173" fill="#c2410c" />
        <text x="255" y="74" textAnchor="start" fontSize="8.5" fontWeight="800" fill="#c2410c">H⁺</text>

        <circle cx="274" cy="118" r="13" fill="#ffffff" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="274" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40">T1</text>
      </g>

      <g>
        <rect x="298" y="88" width="46" height="62" rx="10" fill="#2f6f51" stroke="#143d2b" strokeWidth="1.5" />
        <text x="321" y="123" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">PSII</text>
        <path d="M304 50 L316 84" stroke="#d97706" strokeWidth="1.8" />
        <polygon points="312,82 319,80 318,88" fill="#d97706" />
        <text x="300" y="47" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b45309">ضوء</text>
      </g>

      <path d="M298 110 L287 112 M261 112 L254 112 M228 112 L217 112 M191 112 L180 112" stroke="#2563eb" strokeWidth="2.2" />
      <path d="M168 88 Q180 54 198 34" fill="none" stroke="#2563eb" strokeWidth="1.8" />
      <polygon points="193,34 201,32 199,40" fill="#2563eb" />
      <text x="206" y="102" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1d4ed8">e⁻</text>

      <g>
        <rect x="195" y="154" width="112" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
        <text x="251" y="170" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#b91c1c" direction="rtl">
          ✕ مبيد الأوكسيفلورفين
        </text>
        <path d="M241 154 L241 146" stroke="#dc2626" strokeWidth="1.6" />
        <circle cx="241" cy="144" r="7" fill="#dc2626" />
        <text x="241" y="147.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">✕</text>
      </g>
    </svg>
  );
}

function Axe({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a403b" strokeWidth="1.4" />;
}

function LabelAxe({ nom, unite }: { nom: string; unite?: string }) {
  return (
    <>
      {nom}
      {unite ? (
        <>
          {' ('}
          {estUniteLtr(unite) ? (
            <tspan direction="ltr" unicodeBidi="isolate">{unite}</tspan>
          ) : (
            unite
          )}
          {')'}
        </>
      ) : null}
    </>
  );
}

function FigureCourbe({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget, onMissTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void; }) {
  const ax = figure.axeX!;
  const ay = figure.axeY!;
  const px = (v: number) => echelle(v, ax.min, ax.max, BX0, BX1);
  const py = (v: number) => echelle(v, ay.min, ay.max, BY0, BY1);

  const ticksX: number[] = [];
  for (let v = ax.min; v <= ax.max + 1e-9; v += ax.pas) ticksX.push(Math.round(v * 100) / 100);
  const ticksY: number[] = [];
  for (let v = ay.min; v <= ay.max + 1e-9; v += ay.pas) ticksY.push(Math.round(v * 100) / 100);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }} role="img" aria-label={figure.titre}>
      {ticksY.map((v) => (
        <line key={`g${v}`} x1={BX0} y1={py(v)} x2={BX1} y2={py(v)} stroke="#e2e8e1" strokeWidth="1" />
      ))}
      <Axe x1={BX0} y1={BY1} x2={BX0} y2={BY0} />
      <Axe x1={BX0} y1={BY0} x2={BX1} y2={BY0} />

      {ticksY.map((v) => (
        <text key={`ty${v}`} x={BX0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#3a403b">
          {nb(v)}
        </text>
      ))}
      {ticksX.map((v) => (
        <text key={`tx${v}`} x={px(v)} y={BY0 + 12} textAnchor="middle" fontSize="8.5" fill="#3a403b">
          {nb(v)}
        </text>
      ))}

      <text x={(BX0 + BX1) / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="#3a403b" direction="rtl">
        <LabelAxe nom={ax.nom} unite={ax.unite} />
      </text>
      <text
        x={11}
        y={(AIRE_T + AIRE_B) / 2}
        textAnchor="middle"
        fontSize="9"
        fill="#3a403b"
        direction="rtl"
        transform={`rotate(-90 11 ${(AIRE_T + AIRE_B) / 2})`}
      >
        <LabelAxe nom={ay.nom} unite={ay.unite} />
      </text>

      {figure.series!.map((s) => {
        const d = s.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(' ');
        const col = COULEURS[s.couleur];
        return (
          <g key={s.nom}>
            <path
              d={d}
              fill="none"
              stroke={col}
              strokeWidth="2.2"
              strokeDasharray={s.pointille ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {s.points.map(([x, y], i) => {
              const cx = px(x);
              const cy = py(y);
              const target = interactiveTargets?.find((t) => t.serieNom === s.nom && t.x === x && t.y === y);
              const locked = target ? (lockedTargetIds ?? []).includes(target.id) : false;
              const selected = target ? (selectedTargetIds ?? []).includes(target.id) : false;
              const testId = interactiveTargets?.length ? { 'data-testid': target ? `figure-target-${target.id}` : `figure-point-${s.nom}-${x}-${y}` } : {};
              const common = target ? {
                onClick: (e: React.MouseEvent) => { e.stopPropagation(); if (locked) return; onSelectTarget?.(target.id, { serieNom: s.nom, x, y }); },
                style: { cursor: 'pointer' } as React.CSSProperties,
                ...testId,
              } : (interactiveTargets?.length ? {
                onClick: (e: React.MouseEvent) => { e.stopPropagation(); onMissTarget?.({ serieNom: s.nom, x, y }); },
                style: { cursor: 'pointer' } as React.CSSProperties,
                ...testId,
              } : {});
              const hit = interactiveTargets?.length ? <circle cx={cx} cy={cy} r="14" fill="transparent" /> : null;
              const ring = (selected || locked) ? <circle cx={cx} cy={cy} r="7" fill="none" stroke={locked ? '#10b981' : '#0ea5e9'} strokeWidth="2" /> : null;
              if (s.marque === 'carre') return <g key={i} {...common}><rect x={cx - 3} y={cy - 3} width="6" height="6" fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
              if (s.marque === 'triangle') return <g key={i} {...common}><path d={`M${cx} ${cy - 4} L${cx + 4} ${cy + 3} L${cx - 4} ${cy + 3} Z`} fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
              return <g key={i} {...common}><circle cx={cx} cy={cy} r="3.2" fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
            })}
          </g>
        );
      })}
    </svg>
  );
}

function FigureColonnes({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget, onMissTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void; }) {
  const ax = figure.axeX!;
  const ay = figure.axeY!;
  const px = (v: number) => echelle(v, ax.min, ax.max, BX0, BX1);
  const py = (v: number) => echelle(v, ay.min, ay.max, BY0, BY1);
  const nbSeries = figure.series!.length;
  const largeurTotale = 30;
  const largeur = largeurTotale / nbSeries;

  const ticksX: number[] = [];
  for (let v = ax.min; v <= ax.max + 1e-9; v += ax.pas) ticksX.push(Math.round(v * 100) / 100);
  const ticksY: number[] = [];
  for (let v = ay.min; v <= ay.max + 1e-9; v += ay.pas) ticksY.push(Math.round(v * 100) / 100);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }} role="img" aria-label={figure.titre}>
      {ticksY.map((v) => (
        <line key={`g${v}`} x1={BX0} y1={py(v)} x2={BX1} y2={py(v)} stroke="#e2e8e1" strokeWidth="1" />
      ))}
      <Axe x1={BX0} y1={BY1} x2={BX0} y2={BY0} />
      <Axe x1={BX0} y1={BY0} x2={BX1} y2={BY0} />

      {ticksY.map((v) => (
        <text key={`ty${v}`} x={BX0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#3a403b">{nb(v)}</text>
      ))}
      {ticksX.map((v) => (
        <text key={`tx${v}`} x={px(v)} y={BY0 + 12} textAnchor="middle" fontSize="8.5" fill="#3a403b">{nb(v)}</text>
      ))}

      <text x={(BX0 + BX1) / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="#3a403b" direction="rtl">
        <LabelAxe nom={ax.nom} unite={ax.unite} />
      </text>
      <text
        x={11}
        y={(AIRE_T + AIRE_B) / 2}
        textAnchor="middle"
        fontSize="9"
        fill="#3a403b"
        direction="rtl"
        transform={`rotate(-90 11 ${(AIRE_T + AIRE_B) / 2})`}
      >
        <LabelAxe nom={ay.nom} unite={ay.unite} />
      </text>

      {figure.series!.map((s, si) => (
        <g key={s.nom}>
          {s.points.map(([x, y], i) => {
            const cx = px(x) - largeurTotale / 2 + si * largeur;
            const h = Math.max(0, BY0 - py(y));
            const target = interactiveTargets?.find((t) => t.serieNom === s.nom && t.x === x && t.y === y);
            const locked = target ? (lockedTargetIds ?? []).includes(target.id) : false;
            const selected = target ? (selectedTargetIds ?? []).includes(target.id) : false;
            const interactive = !!(target || interactiveTargets?.length);
            return (
              <g key={i} onClick={interactive ? (e) => { e.stopPropagation(); if (locked) return; if (target) onSelectTarget?.(target.id, { serieNom: s.nom, x, y }); else onMissTarget?.({ serieNom: s.nom, x, y }); } : undefined} style={interactive ? { cursor: 'pointer' } : undefined}>
                <rect x={cx} y={py(y)} width={largeur - 1.5} height={h} fill={COULEURS[s.couleur]} opacity={locked ? 1 : selected ? 0.95 : 0.85} rx="1" stroke={locked ? '#10b981' : selected ? '#0ea5e9' : 'none'} strokeWidth={locked || selected ? 2 : 0} />
                {interactive && <rect x={cx - 4} y={py(y) - 4} width={largeur + 6.5} height={h + 8} fill="transparent" />}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function FigureTableau({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; }) {
  const colonnes = figure.colonnes ?? [];
  const lignes = figure.lignes ?? [];
  return (
    <div dir="rtl" className="w-full overflow-x-auto rounded-lg border border-line bg-paper">
      <table className="w-full border-collapse text-right text-xs">
        <caption className="sr-only">{figure.titre}</caption>
        <thead>
          <tr className="bg-sage-soft/55 text-forest-deep">
            {colonnes.map((col, idx) => (
              <th
                key={idx}
                scope="col"
                className="border-b border-line px-2.5 py-2 font-extrabold leading-snug"
              >
                <ScientificText text={col} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((ligne, ri) => (
            <tr key={ri} className={ri % 2 === 1 ? 'bg-cream/55' : 'bg-paper'}>
              {ligne.map((cell, ci) => (
                <td
                  key={ci}
                  className={`border-b border-line/70 px-2.5 py-2 leading-snug text-ink ${
                    ci === 0 ? 'font-bold text-forest-deep' : 'tnum font-semibold'
                  }`}
                >
                  <ScientificText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Legende({ figure }: { figure: Figure }) {
  if (figure.type === 'schema' || figure.type === 'tableau' || !figure.series) return null;
  return (
    <ul className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-soft">
      {figure.series.map((s) => (
        <li key={s.nom} className="flex items-center gap-1.5">
          <svg width="16" height="8" aria-hidden="true">
            <line
              x1="0"
              y1="4"
              x2="16"
              y2="4"
              stroke={COULEURS[s.couleur]}
              strokeWidth="2.4"
              strokeDasharray={s.pointille ? '4 3' : undefined}
            />
          </svg>
          <ScientificText text={s.nom} />
        </li>
      ))}
    </ul>
  );
}

/** بطاقة الوثيقة: عنوان + معاينة مدمجة (≤165px) وزرّ واحد «تكبير الوثيقة» لملء الشاشة. */
export interface FigureInteractiveTarget {
  id: string;
  serieNom?: string;
  x?: number;
  y?: number;
  cellKey?: string;
  labelAr: string;
  valeurAr: string;
}

export default function FigureSujet({
  figure,
  compact = false,
  interactiveTargets,
  selectedTargetIds,
  lockedTargetIds,
  onSelectTarget,
  onMissTarget,
}: {
  figure: Figure;
  compact?: boolean;
  interactiveTargets?: readonly FigureInteractiveTarget[];
  selectedTargetIds?: readonly string[];
  lockedTargetIds?: readonly string[];
  onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void;
  onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void;
}) {
  const [zoomOuvert, setZoomOuvert] = useState(false);

  useEffect(() => {
    if (!zoomOuvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOuvert(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOuvert]);

  const schemaOfficiel = renderSchemaBacOfficiel(figure.schema);
  const schemaEl =
    schemaOfficiel ??
    (figure.schema === 'thylakoide-2026-2' ? (
      <SchemaThylakoide2026 />
    ) : (
      <SchemaSynapses />
    ));

  const dessin =
    figure.type === 'tableau' ? (
      <FigureTableau figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} />
    ) : figure.type === 'schema' ? (
      schemaEl
    ) : figure.type === 'colonnes' ? (
      <FigureColonnes figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} onMissTarget={onMissTarget} />
    ) : (
      <FigureCourbe figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} onMissTarget={onMissTarget} />
    );

  return (
    <figure
      data-testid={`bac-figure-${figure.cle}`}
      className={`rounded-xl border border-line bg-paper ${compact ? 'p-2' : 'p-3'}`}
    >
      <figcaption className="line-clamp-2 text-[11.5px] font-bold leading-snug text-forest-deep">
        <ScientificText text={figure.titre} />
      </figcaption>

      {interactiveTargets?.length ? (
        <div className={`fond-schema-clair mt-1.5 block w-full overflow-hidden rounded-lg bg-white p-1 ${compact ? 'max-h-[165px] [&_svg]:mx-auto [&_svg]:max-h-[155px] [&_svg]:w-auto' : ''}`}>
          {dessin}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setZoomOuvert(true)}
          aria-label={`تكبير الوثيقة: ${figure.titre}`}
          className={`fond-schema-clair mt-1.5 block w-full overflow-hidden rounded-lg bg-cream/60 p-1 text-start transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-forest ${
            compact ? 'max-h-[165px] [&_svg]:mx-auto [&_svg]:max-h-[155px] [&_svg]:w-auto' : ''
          }`}
        >
          {dessin}
        </button>
      )}

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Legende figure={figure} />
        </div>
        <button
          type="button"
          data-testid={`bac-figure-zoom-${figure.cle}`}
          onClick={() => setZoomOuvert(true)}
          aria-label="تكبير الوثيقة"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-line bg-cream px-2 text-[11px] font-bold text-ink-soft transition-colors hover:border-forest/40 hover:text-forest"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تكبير الوثيقة</span>
        </button>
      </div>

      {zoomOuvert && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label={figure.titre}
          data-testid="bac-figure-zoom-modal"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomOuvert(false);
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-auto rounded-2xl border border-line bg-paper p-3.5 shadow-2xl">
            <div className="flex items-start justify-between gap-2 border-b border-line pb-2.5">
              <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-forest-deep">
                <ScientificText text={figure.titre} />
              </p>
              <button
                type="button"
                onClick={() => setZoomOuvert(false)}
                aria-label="إغلاق التكبير"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink-soft hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="fond-schema-clair mt-3 touch-pinch-zoom overflow-auto rounded-xl bg-cream/60 p-2">
              {dessin}
            </div>
            <Legende figure={figure} />
          </div>
        </div>
      )}
    </figure>
  );
}


```

### `src/data/figuresSujets.ts`

```ts
// سجلّ وثائق البكالوريا الكامل (المنشورة 2023–2026 + الأرشيف 2013–2022 للاختبارات).
// لواجهة V1 الخفيفة دون الأرشيف، استورد مباشرة من `./figuresSujetsPublies`.
import { FIGURES_SUJETS_PUBLIES, type Figure } from './figuresSujetsPublies';
import { FIGURES_SUJETS_2019_2023 } from './figuresSujetsRecents';
import { FIGURES_SUJETS_ARCHIVES } from './figuresSujetsArchives';

export type { Figure, SerieFigure, TypeFigure } from './figuresSujetsPublies';

export const FIGURES_SUJETS: Record<string, Figure[]> = {
  ...FIGURES_SUJETS_PUBLIES,
  ...FIGURES_SUJETS_2019_2023,
  ...FIGURES_SUJETS_ARCHIVES,
};

export function figuresDe(sujetId: string): Figure[] {
  return FIGURES_SUJETS[sujetId] ?? [];
}

export function aDesFigures(sujetId: string): boolean {
  return (FIGURES_SUJETS[sujetId]?.length ?? 0) > 0;
}

export const SUJETS_AVEC_FIGURES: string[] = Object.keys(FIGURES_SUJETS);
```

### `public/bac/manifest.json`

```json
[]

```

### `public/bac/packs-meta.json`

```json
{
  "version": 1,
  "generatedAt": null,
  "packs": []
}
```
