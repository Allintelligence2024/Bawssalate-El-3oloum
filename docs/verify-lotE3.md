# VERIFICATION HOSTILE READ-ONLY — LOT E3

**Verdict : `PASS LOT E3`**

- **Date de contrôle :** 2026-12-27
- **Posture :** Professeur SVT 3AS ONEC + Auditeur QA hostile (lecture seule stricte sur `src/`, `public/`, `package.json`).
- **Périmètre vérifié :** Pastilles compactes `18 px` + zone tactile `32 px`, audit géométrique et visuel des **52 schémas annotés (334 repères)** de `src/data/schemasSvt.ts`, 3 micro-polish P2 (`IllustrationsLecon`, `BibliothequeResumesLecons`, `LeconStepperBar`), et `3` options distinctes persistées dans `errorSrs`.

---

## 1. Contrôle `git diff --name-only` & Sanctuaires

Fichiers modifiés (7) :
- `src/components/BibliothequeResumesLecons.tsx`
- `src/components/IllustrationsLecon.tsx`
- `src/components/LeconStepperBar.tsx`
- `src/components/SchemaAnnote.tsx`
- `src/components/__tests__/SchemaAnnote.test.tsx`
- `src/data/schemasSvt.ts`
- `src/utils/errorSrs.ts` *(élargissement minimal `[string, string] | [string, string, string]` et `correctIndex: 0 | 1 | 2` — requis pour que `tsc --noEmit` passe et que `loadErrorSrs()` ne jette pas les entrées à 3 options au rechargement)*

**Sanctuaires interdits touchés : `0`** (`methodologie/`, `bac/`, `Mourchid.tsx`, `LecteurLecon.tsx`, `storageRegistry.ts`, `android/`, `public/audio/`, autres fichiers `src/data/` tous intacts).

---

## 2. Contrôle géométrique exhaustif (`src/data/schemasSvt.ts`)

- **Schémas vérifiés :** `52 / 52`
- **Repères vérifiés :** `334`
- **Distance minimale globale entre 2 repères :** **`7.5%`** (`schema-u11-ressources-algerie`, paire `1–2`)
- **Paires `< 7%` :** **`0`**
- **Repères hors `[3, 97]` :** **`0`**
- **Numéros manquants ou dupliqués :** **`0`**

| Schéma | Repères | Dist. min | Paire la plus proche | Statut |
| :--- | :---: | :---: | :---: | :---: |
| `schema-u1-reticulum-golgi` | 7 | 13.04% | 6–7 | OK |
| `schema-u1-flux-information` | 9 | 13.00% | 4–5 | OK *(corrigé : `#1`/`#2` écartés)* |
| `schema-u1-transcription` | 5 | 11.66% | 4–5 | OK |
| `schema-u1-code-genetique` | 7 | 10.20% | 1–2 | OK |
| `schema-u4-prerequis-genetique` | 6 | 9.50% | 1–2 | OK |
| `schema-u1-traduction` | 8 | 12.04% | 1–7 | OK |
| `schema-u1-polysome` | 7 | 8.26% | 1–2 | OK *(corrigé : `#1` posé sur le fil nu entre R1 et R2)* |
| `schema-u2-niveaux-structure` | 7 | 14.04% | 3–5 | OK |
| `schema-u2-structure-3d` | 5 | 16.40% | 3–5 | OK |
| `schema-u2-drepanocytose` | 6 | 15.07% | 5–6 | OK |
| `schema-u2-electrophorese` | 6 | 12.00% | 4–5 | OK |
| `schema-u2-anfinsen` | 6 | 7.62% | 1–2 | OK |
| `schema-u3-complexe-enzyme-substrat` | 6 | 10.82% | 3–4 | OK |
| `schema-u3-specificite` | 6 | 8.25% | 1–2 | OK |
| `schema-u3-ph` | 6 | 27.00% | 2–3 | OK |
| `schema-u3-temperature` | 5 | 22.02% | 2–3 | OK |
| `schema-u3-michaelis` | 5 | 23.85% | 1–3 | OK |
| `schema-u3-inhibition` | 6 | 13.34% | 1–4 | OK |
| `schema-u4-cmh` | 5 | 12.38% | 1–2 | OK |
| `schema-u4-groupes-abo` | 6 | 24.08% | 4–5 | OK |
| `schema-u4-anticorps-plasmocyte` | 9 | 13.01% | 8–9 | OK |
| `schema-u4-phagocytose` | 7 | 10.83% | 4–5 | OK |
| `schema-u4-ltc-perforine` | 8 | 9.66% | 2–4 | OK |
| `schema-u4-cooperation-lt4` | 7 | 13.95% | 3–4 | OK |
| `schema-u4-memoire-immunitaire` | 7 | 9.65% | 1–2 | OK |
| `schema-u4-vih` | 5 | 20.66% | 4–5 | OK |
| `schema-u4-cycle-vih` | 8 | 12.01% | 4–5 | OK |
| `schema-u5-potentiel-repos` | 6 | 23.87% | 3–5 | OK |
| `schema-u5-potentiel-action` | 6 | 13.76% | 2–4 | OK |
| `schema-u5-transmission-synaptique` | 7 | 11.07% | 4–5 | OK |
| `schema-u5-integration` | 5 | 18.60% | 1–2 | OK |
| `schema-u5-morphine` | 7 | 10.00% | 1–2 | OK *(corrigé : `#1`/`#2` écartés)* |
| `schema-u6-cycle-calvin` | 7 | 19.09% | 3–5 | OK |
| `schema-u6-calvin-experience` | 5 | 19.60% | 2–5 | OK |
| `schema-u7-glycolyse` | 6 | 16.81% | 4–6 | OK |
| `schema-u7-cycle-krebs` | 6 | 16.51% | 1–6 | OK |
| `schema-u7-chaine-respiratoire` | 8 | 14.31% | 5–7 | OK |
| `schema-u8-cycle-matiere-energie` | 6 | 29.90% | 2–6 | OK |
| `schema-u9-limites-plaques` | 6 | 16.56% | 1–2 | OK *(corrigé : `#5`/`#6` écartés)* |
| `schema-u9-expansion-oceanique` | 7 | 10.82% | 3–4 | OK |
| `schema-u9-energie-interne` | 6 | 22.19% | 1–2 | OK |
| `schema-u10-ondes-sismiques` | 6 | 13.46% | 4–6 | OK |
| `schema-u10-sial-sima` | 6 | 30.50% | 1–4 | OK |
| `schema-u10-modelisation-terre` | 6 | 14.21% | 3–4 | OK |
| `schema-u10-coupe-terre-3d` | 9 | 9.00% | 8–9 | OK |
| `schema-u11-plis-failles` | 6 | 20.89% | 1–5 | OK |
| `schema-u11-migmatite` | 6 | 10.63% | 2–3 | OK |
| `schema-u11-subduction-3d` | 8 | 9.92% | 6–8 | OK |
| `schema-u11-cycle-roches` | 6 | 28.16% | 2–3 | OK |
| `schema-u11-cristallisation-bain-marie` | 6 | 31.50% | 1–3 | OK |
| `schema-u11-ressources-algerie` | 6 | 7.50% | 1–2 | OK *(à la limite exacte ; `#1` sur couverture étanche, `#2` sur poche de gaz — 0 collision à 18 px)* |
| `schema-u10-zones-ombre` | 6 | 22.77% | 1–6 | OK |

**Pastilles encore à ajuster :** **Aucune** bloquante. *(Point d'attention mineur non bloquant : `schema-u11-ressources-algerie` paire `1–2` = `7.50%`, visuellement séparée à `18 px` sur `audit-sheet-13.png`.)*

---

## 3. Inspection visuelle des captures (`screenshots/lotE3-schemas-audit/`)

- **`audit-sheet-01.png` … `audit-sheet-13.png` (52/52 schémas) :** Pastilles `18 px` nettes, lisibles sur fond clair, pointant exactement sur les structures biologiques/géologiques cibles, zéro superposition après les 4 corrections (`u1-flux-information`, `u1-polysome`, `u5-morphine`, `u9-limites-plaques`).
- **`live-01-polysome-pins-18px-390-dark.png` :** `1` posé sur le brin `ARNm` nu entre R1 et R2, `2` centré sur le premier ribosome (`5′`), zéro collision, sous-titre obsolète `إخفاء الأرقام` disparu.
- **`live-02-polysome-quiz-390-dark.png` :** Halo ambre compact autour de `1` qui ne touche ni `2` ni `3` ; les autres repères sont estompés (`opacity-45`, `16 px`).
- **`live-03-audio-horizontal-chips-390-dark.png` :** Les 12 chips d'unités tiennent sur 1 seule ligne horizontale défilable ; l'accordéon `الوحدة 1: تركيب البروتين` et ses 5 leçons sont visibles dès le premier écran `390×844`. *(Note : `Mourchid` n'a pas de bouton d'ouverture direct sur les onglets principaux actuels ; capture réalisée avec le CSS compilé de `dist/` et les données réelles `AUDIO_LECONS`/`UNITES`.)*
- **`live-04-resume-stepper-aligned-390-dark.png` :** `عرض الكل` aligné proprement en haut à gauche sur la même ligne que `الخطوة 1 من 3 · الخلاصة المركّزة` (aucun saut de ligne).

---

## 4. Contrôle live Playwright (`390×844` Sombre, `dist/`)

Mesures DOM réelles sur `مراحل الترجمة → المخطّطات` (`u1-polysome`, 7 repères) :
- **Zone tactile `<button>` :** `32 × 32 px` (`allButtonsGe28: true`)
- **Pastille visible normale (`#2`) :** `18 × 18 px`
- **Pastille visible sélectionnée (`#1`, `scale-110`) :** `19.8 × 19.8 px` (`allPinsLe20: true`)
- **Texte obsolète `إخفاء الأرقام` présent :** `false`
- **Nouveau sous-titre présent :** `true`

Vérification `localStorage` (`boussole_error_srs_v1`) après `اختبر نفسك (بطاقات)` → `اكشف الإجابة` → `✕ ما عرفتهاش` :
- **`id` :** `schema:schema-u1-polysome:item-1`
- **`unitId` :** `u1`
- **`options.length` :** **`3`**
- **Options distinctes :** **`3`** (`["ريبوزوم (تحت وحدتين)", "خيط ARNm (الرسول)", "اتجاه القراءة (5′ ← 3′)"]`)
- **`correctIndex` :** `1` → `"خيط ARNm (الرسول)"` (exact)

---

## 5. Résultats des 5 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → **`EXIT 0`**
2. `bunx eslint .` → **`EXIT 0`**
3. `bun run verifier:mojibake` → **`Corrupted files: 0`**, **`RESULT: OK`** (`EXIT 0`)
4. `bunx vitest run src/components/__tests__/SchemaAnnote.test.tsx src/components/__tests__/LecteurLeconSteps.test.tsx src/components/methodologie/ src/utils/__tests__/garde-fous-anti-anxiete.test.ts` → **`23 passed (23)` / `331 passed (331)`** (`EXIT 0`)
5. `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK`** (`0` problème de cohérence, `0` échec HTTP/type, `EXIT 0`)

---

## 6. `git status --short`

```
 M src/components/BibliothequeResumesLecons.tsx
 M src/components/IllustrationsLecon.tsx
 M src/components/LeconStepperBar.tsx
 M src/components/SchemaAnnote.tsx
 M src/components/__tests__/SchemaAnnote.test.tsx
 M src/data/schemasSvt.ts
 M src/utils/errorSrs.ts
?? docs/verify-lotE3.md
```
