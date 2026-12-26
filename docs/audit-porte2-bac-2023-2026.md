# Audit Read-Only — Porte 2 : `مواضيع الباك` (2023–2026) & `Tadarobati`

- **Date :** 2026-12-26
- **Posture :** Auditeur QA hostile + élève 3AS Sciences Expérimentales (`390×844` mobile & `1280×800` desktop, **Sombre** + **Clair**)
- **Baseline :** `47007a1` (`v1-methodo-freeze`)
- **Contrainte :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.

---

## 1. Verdict franc

**`NEEDS SURGICAL FIX`** *(aucun P0 bloquant — **2 P1** visuels Dark Mode / classes legacy + **4 P2** BiDi / orphelins / polish).*

| Gravité | Nombre | Résumé |
| :--- | ---: | :--- |
| **P0** (bloquant / crash / data loss) | **0** | `0` erreur console, `0` erreur page, `0` 404, `0` image cassée, `51/51` figures présentes, `5+7+8=20` sur 8/8 sujets. |
| **P1** (majeur UX / Dark Mode) | **2** | 1) Flashbang blanc `#FFFFFF` sur les cartes SVG et scans originaux en Dark Mode (`02-bac-2026-1-exo2-figure-dark.png`, `04-bac-2025-1-desktop-1280-dark.png`). 2) Classes legacy clair-only dans `FigureBac.tsx` (7 occ.), `PinnedFigureBar.tsx` (3 occ.) et `Tadarobati.tsx` (1 occ.). |
| **P2** (BiDi / dette / polish) | **4** | 1) BiDi titre figure `2026-1` : `Cys34و S–S 17 جسر` (lettre `و` collée à `Cys34`). 2) 2 composants orphelins dans `src/components/bac/` (`BacPacksManager.tsx`, `PiloteBoussole2026.tsx`). 3) Libellé de la carte liste vs sous-titre à harmoniser. 4) Captures `02`/`03` : le clic initial est resté sur l'écran de lecture de document (`فهمت الوثيقة · ابدأ التمرين ←`) avant d'entrer dans le corrigé interactif (à re-capturer après le fix P1). |

---

## 2. Inventaire des composants `src/components/bac/`

- **Actifs (utilisés) :** `CauseEffectMatrix`, `ClozeBankGlobal`, `HypothesisBuilder`, `PlanSchemaBuilder`, `FigureBac`, `GesteCompleter`, `GesteOrdonner`, `GesteTrier`, `GrilleCorrection025`, `MoteurBacUniversel`, `MoteurBoussoleBac`, `PinnedFigureBar`.
- **Orphelins (`0` import hors tests) :** `BacPacksManager.tsx`, `PiloteBoussole2026.tsx`.
- **Tests Bac :** `src/components/bac/` + `src/data/bac/defisDocuments.test.ts` → **`4/4` fichiers, `9/9` tests PASS**.

---

## 3. Tableau des 8 sujets `2023–2026` (24 exercices)

| Sujet | Exo | Barème | Docs cités | Figures (`FIGURES_SUJETS`) | Parties / Items | Données corrigé | Pass Bac | Problème constaté |
| :--- | :-: | :-: | :-: | :--- | :-: | :-: | :-: | :--- |
| **2026-1** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Gratuit | **P1** fond blanc SVG/scan en Dark Mode ; **P2** BiDi `Cys34و` |
| **2026-1** | 2 | 7 n | 2 | 4 (`courbe`×2, `schema`×2) | 2 / 4 | OK | Gratuit | — |
| **2026-1** | 3 | 8 n | 4 | 4 (`schema`×2, `tableau`, `courbe`) | 3 / 5 | OK | Gratuit | — |
| **2026-2** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Gratuit | — |
| **2026-2** | 2 | 7 n | 2 | 3 (`tableau`, `courbe`, `schema`) | 2 / 4 | OK | Gratuit | — |
| **2026-2** | 3 | 8 n | 2 | 3 (`schema`×2, `courbe`) | 3 / 4 | OK | Gratuit | — |
| **2025-1** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | Repli gracieux vers `2026-1` + bannière ambre non bloquante |
| **2025-1** | 2 | 7 n | 2 | 3 (`schema`×2, `courbe`) | 2 / 4 | OK | Pass Bac | — |
| **2025-1** | 3 | 8 n | 2 | 2 (`courbe`, `schema`) | 3 / 4 | OK | Pass Bac | — |
| **2025-2** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | — |
| **2025-2** | 2 | 7 n | 2 | 2 (`tableau`, `courbe`) | 2 / 4 | OK | Pass Bac | — |
| **2025-2** | 3 | 8 n | 2 | 2 (`tableau`×2) | 3 / 4 | OK | Pass Bac | — |
| **2024-1** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | — |
| **2024-1** | 2 | 7 n | 2 | 2 (`courbe`, `schema`) | 2 / 4 | OK | Pass Bac | — |
| **2024-1** | 3 | 8 n | 2 | 2 (`schema`×2) | 3 / 4 | OK | Pass Bac | — |
| **2024-2** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | — |
| **2024-2** | 2 | 7 n | 2 | 2 (`courbe`, `schema`) | 2 / 3 | OK | Pass Bac | — |
| **2024-2** | 3 | 8 n | 2 | 2 (`schema`×2) | 3 / 4 | OK | Pass Bac | — |
| **2023-1** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | — |
| **2023-1** | 2 | 7 n | 4 | 4 (`courbe`×3, `schema`) | 2 / 3 | OK | Pass Bac | — |
| **2023-1** | 3 | 8 n | 3 | 4 (`schema`×2, `courbe`×2) | 3 / 3 | OK | Pass Bac | — |
| **2023-2** | 1 | 5 n | 0 | 1 (`schema`) | 1 / 2 | OK | Pass Bac | — |
| **2023-2** | 2 | 7 n | 3 | 2 (`courbe`, `schema`) | 2 / 2 | OK | Pass Bac | — |
| **2023-2** | 3 | 8 n | 2 | 2 (`courbe`, `tableau`) | 3 / 3 | OK | Pass Bac | — |

**Total figures officielles/structurées : `51` figures** (`2026-1`: 9, `2026-2`: 7, `2025-1`: 6, `2025-2`: 5, `2024-1`: 5, `2024-2`: 5, `2023-1`: 9, `2023-2`: 5).

---

## 4. Liste numérotée des bugs / frictions (`P1 → P2`)

1. **[P1] Flashbang blanc `#FFFFFF` sur les figures & scans en Dark Mode**
   - **Preuve :** `screenshots/audit-porte2-bac/02-bac-2026-1-exo2-figure-dark.png` et `04-bac-2025-1-desktop-1280-dark.png`.
   - **Correctif minimal proposé :** En Dark Mode (`dark:`), appliquer une surface adoucie (`bg-[#122A23]` ou `bg-white/95` avec léger filtre `brightness-[0.92] contrast-[1.03]` pour les scans papier) et border discrète `dark:border-emerald-800/50`.
2. **[P1] Classes legacy clair-only restantes dans les composants Bac**
   - **Localisation exacte :**
     - `src/components/bac/FigureBac.tsx` : lignes `73, 74, 75, 76, 81, 89, 97` (`7` occurrences)
     - `src/components/bac/PinnedFigureBar.tsx` : lignes `50, 69, 86` (`3` occurrences)
     - `src/components/Tadarobati.tsx` : ligne `477` (`1` occurrence)
   - **Correctif minimal proposé :** Migrer vers les tokens `studio-*` / `dark:bg-[#0D211B]` / `dark:bg-[#122A23]` (même standard que `XRayConsigneSheet.tsx`).
3. **[P2] BiDi inversé dans le titre de figure `2026-1` Exo 1**
   - **Preuve :** `02-bac-2026-1-exo2-figure-dark.png` — affiche `Cys34و S–S 17 جسر` au lieu de `17 جسر S–S و Cys34`.
   - **Correctif minimal proposé :** Isoler `S–S` et `Cys34` avec `<ScientificText>` / `<BdiLtr>` (ou `unicode-bidi: isolate`) et séparer `و` par un espace.
4. **[P2] 2 composants orphelins dans `src/components/bac/`**
   - `BacPacksManager.tsx`, `PiloteBoussole2026.tsx` (`0` référence hors tests). Action reportée après le 5 janvier.
5. **[P2] Libellé `01-bac-liste-390-dark.png` & micro-détail de test**
   - Sur `01-bac-liste-390-dark.png`, le badge indique `6 مواضيع باك رسمية (2024–2026) + موضوعان تدريبيان بنمط الباك` (cohérent avec `2023–2026`).
   - Sur `02`/`03`, la capture est restée sur l'écran d'introduction/lecture du document (`فهمت الوثيقة · ابدأ التمرين ←`).

---

## 5. Crawl live Playwright (`vite preview` statique sur `dist/`)

| Écran | Viewport / Thème | `scrollWidth` / `innerWidth` | `brokenImg` | `svgCount` | `skew` | `consoleErrors` | `pageErrors` | `req404` |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Liste `مواضيع الباك` | `390×844` Dark | `390 / 390` | `0` | `12` | `0` | `0` | `0` | `0` |
| `2026-1` (lecture + figure) | `390×844` Dark | `390 / 390` | `0` | `2` | `0` | `0` | `0` | `0` |
| `2026-1` (lecture) | `390×844` Light | `390 / 390` | `0` | `2` | `0` | `0` | `0` | — |
| Liste `مواضيع الباك` | `1280×800` Dark | `1280 / 1280` | `0` | `12` | `0` | `0` | `0` | — |
| `2025-1` (repli Pass Bac → `2026-1`) | `1280×800` Dark | `1280 / 1280` | `0` | `2` | `0` | `0` | `0` | — |

### 4 captures live (`screenshots/audit-porte2-bac/`)

- **`01-bac-liste-390-dark.png`** (`145514` B, SHA-256 `a331ab061776b28a6349aa3938d444da4862d5aa0c9ec8011db08f0c2b12816b`) : liste très propre, Dark Mode harmonieux, `2026-1/2` ouverts et `2025-1/2` verrouillés proprement.
- **`02-bac-2026-1-exo2-figure-dark.png`** (`108334` B, SHA-256 `c190dbb6158b09ed7cae2e4999bd37cdc167ec8b08ea328d4fcb5643cd883fa5`) : met en évidence le **P1** (fond blanc `#FFFFFF` brutal sur les 2 figures en Dark Mode) et le **P2** (`Cys34و`).
- **`03-bac-2026-1-corrige-light.png`** (`105036` B, SHA-256 `3540ef1051ee2f2f88f01bf4816a80927d6b749112396b28e7a6dadcaa4e0015`) : rendu **Clair** excellent, hiérarchie typographique lisible, bouton CTA net (`فهمت الوثيقة · ابدأ التمرين ←`). *(À noter : capture effectuée sur l'écran de lecture du document avant clic sur `فهمت الوثيقة`.)*
- **`04-bac-2025-1-desktop-1280-dark.png`** (`149641` B, SHA-256 `ba577b2e5dd925ef73d8c9f392670a8c8f09eb292d7cce6a705557b6950af61a`) : centrage Desktop parfait (`skew: 0`), bannière Pass Bac non bloquante très claire, même **P1** de fond blanc sur les figures en Dark Mode.

---

## 6. `git status --short` (zéro modification dans `src/` ou `public/`)

```text
?? docs/audit-porte2-bac-2023-2026.md
?? docs/verify-porte1.md
?? screenshots/audit-porte2-bac/
```
