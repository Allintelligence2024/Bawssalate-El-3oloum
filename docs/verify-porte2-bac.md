# Rapport de vérification indépendante (Read-Only) — Porte 2 (`مواضيع الباك` 2023–2026)

- **Date :** 2026-12-26
- **Posture :** Audit indépendant read-only sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.
- **Verdict tranché :** **`READY TO FREEZE الباك`**

---

## 1. Intégrité du sanctuaire & classes legacy

- **`git diff --name-only -- src/components/methodologie/` :** **0 fichier modifié** (sanctuaire `المنهجية` intact).
- **Fichiers modifiés (strictement périmètre Bac/BiDi) :** `BdiLtr.tsx`, `FigureSujet.tsx`, `FigureBac.tsx`, `FigureBac.test.tsx`, `PinnedFigureBar.tsx`, `figuresSujetsPublies.ts`.
- **Scan classes legacy (`bg-paper`, `text-ink`, `bg-bg`, `border-line`, `bg-white`, `invert`) :**
  - `FigureBac.tsx` : **`0`** occurrence.
  - `PinnedFigureBar.tsx` : **`0`** occurrence active (1 commentaire L3 uniquement).
  - `GrilleCorrection025.tsx` : **`0`** occurrence.
  - `Tadarobati.tsx` : L477 `bg-white/[0.06]` (overlay alpha volontaire sur carte héro sombre).
  - `FigureSujet.tsx` : **P2 mineur** — 5 lignes restantes dans les sous-composants `FigureTableau` / `Legende` (L407, 416, 425, 429, 447).

---

## 2. Défauts résiduels (`P0 / P1 / P2`)

- **P0 :** Aucun.
- **P1 :** Aucun.
- **P2 (non bloquants pour le freeze) :**
  1. `src/components/FigureSujet.tsx` (L407, 416, 425, 429, 447) : quelques classes legacy `bg-paper`/`border-line`/`text-ink` subsistent dans `FigureTableau` / `Legende` (sous-composants tableaux/légendes uniquement, non éblouissants car encapsulés dans le conteneur `dark:bg-[#E4ECE7]`).
  2. `src/components/bac/BacPacksManager.tsx` et `PiloteBoussole2026.tsx` : 2 composants orphelins (reportés après le 5 janvier).

---

## 3. Parcours LIVE Playwright hostile (`390×844` RTL, `dark` + `light`)

| Contrôle | Sombre (`dark`) | Clair (`light`) | Statut |
| :--- | :--- | :--- | :-: |
| `2026-1` Exo 1 — titre BiDi (`17 جسر` + `و Cys34`) | `true` | `true` | **PASS** |
| Modale `تكبير الوثيقة` (portal `document.body` + `Escape`) | `opened: true`, `inBody: true`, `closedEsc: true` | `opened: true`, `inBody: true`, `closedEsc: true` | **PASS** |
| `فهمت الوثيقة` → `📌 ثبّت الوثيقة` (`PinnedFigureBar`) | `pinnedVisible: true` | `pinnedVisible: true` | **PASS** |
| Exo 1 (`t1`) | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | **PASS** |
| Exo 2 (`t2 · 7 ن`) | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | **PASS** |
| Exo 3 (`t3 · 8 ن`) | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | **PASS** |
| `2026-2` | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | `390/390`, `brokenImg: 0`, `bdiNoon: 0` | **PASS** |
| Erreurs runtime / réseau | `console: 0`, `page: 0`, `404: 0` | `console: 0`, `page: 0`, `404: 0` | **PASS** |

---

## 4. Inspection visuelle des 4 PNG (`screenshots/fix-porte2-bac/`)

- **`01-bac-2026-1-figure-soft-dark.png`** : flashbang `#FFFFFF` **éliminé** (fond mat `#E4ECE7`, filtre doux `brightness-[0.90] contrast-[1.04]`, zéro `invert`), titre BiDi net `(17 جسر S–S و Cys34)`.
- **`02-bac-2026-1-interactive-pinned-dark.png`** : écran interactif `2026-1` Exo 1 **+ barre `PinnedFigureBar`** harmonieuse en Dark Mode `#0D211B` / `#122A23`.
- **`03-bac-2026-1-corrige-grille025-dark.png`** : retour de correction en Dark Mode net, formules chimiques `H₂N–CH(R)–COOH`, `H₂N–CH₂–COH`, `(CO–NH)`, `(S–S)` parfaitement isolées en LTR.
- **`04-bac-2026-1-exo2-desktop-1280-dark.png`** : `2026-1` Exo 2 interactif centré sur `1280×800` (`skew: 0`), lisibilité excellente.

---

## 5. Sorties des 6 commandes CI

| Commande | Résultat exact |
| :--- | :--- |
| `bun node_modules/typescript/bin/tsc --noEmit` | `TSC_EXIT=0` |
| `bunx eslint .` | `ESLINT_EXIT=0` |
| `bun run verifier:mojibake` | `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`) |
| `bunx vitest run src/components/bac/ src/data/bac/defisDocuments.test.ts src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` | `Test Files 24 passed (24)` · `Tests 245 passed (245)` (`VITEST_EXIT=0`) |
| `NODE_ENV=production bunx vite build` | `✓ built in 4.97s` (`BUILD_EXIT=0`) |
| `bun scripts/verifier-hors-ligne.mjs` | `illustrations: 156`, `audios intégrés: 55 leçons + 9 capsules المُرشد`, `problèmes de cohérence: 0`, `échecs HTTP/type: 0`, `RÉSULTAT : OK` (`OFFLINE_EXIT=0`) |

---

## 6. `git status --short`

```text
 M src/components/BdiLtr.tsx
 M src/components/FigureSujet.tsx
 M src/components/bac/FigureBac.test.tsx
 M src/components/bac/FigureBac.tsx
 M src/components/bac/PinnedFigureBar.tsx
 M src/data/figuresSujetsPublies.ts
?? docs/audit-porte2-bac-2023-2026.md
?? docs/verify-porte1.md
?? docs/verify-porte2-bac.md
```
