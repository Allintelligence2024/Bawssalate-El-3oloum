# Rapport de vérification finale (Read-Only) — Master Fix Partie 2 (`المنهجية`)

- **Date :** 2026-12-26
- **Posture :** Audit QA hostile + élève 3AS (mobile `390×844` RTL, modes **Sombre** et **Clair**)
- **Verdict tranché :** **`READY TO FREEZE المنهجية`**

---

## 0. Synthèse des anomalies restantes

- **P0 (bloquant) :** Aucun.
- **P1 (majeur) :** Aucun.
- **P2 (cosmétique / BiDi mineur, non bloquant pour le freeze) :**
  1. `02-s1-xray-sheet-dark.png` : la plage de durée dans le badge X-Ray s'affiche visuellement `16–10 د` (ordre BiDi autour du tiret demi-cadratin dans `BdiLtr`).
  2. `01-s3-m2-retry-recheck-dark.png` : dans le texte de `الشكل (ب)`, le point d'interrogation à côté de `UAA` est légèrement serré en contexte mixte arabe/latin.

---

## 1. Contrôles statiques sur `git diff` / sources

| # | Contrôle | Fichier(s) | Preuve / Lignes vérifiées | Statut |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Score par étape borné (`<= 1.5` et `<= 2.0`), zéro `(من كلمة إلى 6 كلمات)` dans l'intro, `m3Parfaite` décoché si `n < 2`, `setValidee(false)` dans `onPick` M2 après erreur | `ModuleStyloRouge.tsx` | L140–143 (`stepScores`), L219 (`Math.min(1.5, pts)`), L255 & L290 (`Math.min(2.0, pts)`), L613 (`setValidee(false)`), L644 (`if (n < 2) setM3Parfaite(false)`), 0 occurrence de `من كلمة إلى 6 كلمات` | **PASS** |
| 2 | Zéro `'moins'` hardcodé sur `defi.type === 'barres'` | `station02Engine.ts` | L60–81 : déduction dynamique `expectedDir` (`hausse` / `stable` / `baisse`) depuis `domaineCompare` vs `domaineTemoin`, `['plus', 'hausse', 'superieur']` / `['egal', 'stable']` / `['moins', 'baisse', 'inferieur']` | **PASS** |
| 3 | Dans `LegacyModuleTexteEtSchema`, zéro `'جولة الثأر'`, `SchemaApercu` conditionné à l'Atrazine, `[تعديل]` verrouillé après soumission, zéro bonus forcé en défi unique Banque | `ModuleTexteEtSchema.tsx` | 0 occurrence de `جولة الثأر`; L523 (`modeBanqueUnique`); L527 (`isAtrazineSchema`) & L837 (`{isAtrazineSchema && <SchemaApercu />}`); L863 (`validee={validee}`); L685 (sortie directe en mode Banque unique sans `bonusOuvert`) | **PASS** |
| 4 | `createPortal`, `useOverlayBackGuard`, `Escape`, zéro classe legacy `bg-paper`/`text-ink`/`bg-sage-soft`/`bg-bg`/`border-line`/`text-forest`/`btn btn-primary` dans `XRayConsigneSheet.tsx` | `XRayConsigneSheet.tsx`, `ProgressUnitsPicker.tsx` | `XRayConsigneSheet.tsx` : L5 (`createPortal`), L7 & L85 (`useOverlayBackGuard`), L90 (`Escape`), L102 (`createPortal(..., document.body)`), **0** classe legacy ; `ProgressUnitsPicker.tsx` : L2, L4, L33, L38, L88 | **PASS** |
| 5 | `rotationState.preuve_doc` et `rotationState.synthese` pris en compte dans `masteredIdsForStation` (+ normalisation `*-enq`) | `MethodeExpressPanel.tsx` | L118 (`if (id.endsWith('-enq')) out.add(id.slice(0, -4))`), L299 (`rotationState.preuve_doc?.masteredIds`), L301 (`rotationState.synthese?.masteredIds`) | **PASS** |
| 6 | Zéro `'الكيموضوئية'` (corrigé en `'الكيميوضوئية'`) | `syntheseEngine.ts` | L290 : `'التفاعلات الكيميوضوئية وإنتاج NADPH,H⁺'` ; 0 occurrence de `'الكيموضوئية'` | **PASS** |

---

## 2. Parcours live Playwright hostile (`390×844` RTL, Sombre + Clair)

Serveur HTTP statique local sur `dist/` (script temporaire exécuté puis supprimé avant `git status --short`).

| # | Scénario | Sombre (`dark`) | Clair (`light`) | Statut |
| :-: | :--- | :--- | :--- | :-: |
| 1 | **Station 3** (retry M1 + deadlock M2 + score final `<= 3.50`) | `m1RetryVisible: true`, `m2RecheckAppeared: true`, `finalScore: 1.25 <= 3.50`, `scrollWidth: 390` | `m1RetryVisible: true`, `m2RecheckAppeared: true`, `finalScore: 1.25 <= 3.50`, `scrollWidth: 390` | **PASS** |
| 2 | **Station 1 → X-Ray** (quota épuisé = 99, portal `document.body`, fermeture `Escape`) | `xrayPortal: true`, `bg: rgb(13, 33, 27)`, `xrayClosedByEscape: true`, `scrollWidth: 390` | `xrayPortal: true`, `bg: rgb(255, 255, 255)`, `xrayClosedByEscape: true`, `scrollWidth: 390` | **PASS** |
| 3 | **Banque Station 4** (défi `d3` non-Atrazine, après erreur) | `SchemaApercu: false`, `جولة الثأر: false` (avant/après erreur), `bonus: false`, `skipFree: true`, `scrollWidth: 390` | `SchemaApercu: false`, `جولة الثأر: false` (avant/après erreur), `bonus: false`, `skipFree: true`, `scrollWidth: 390` | **PASS** |
| 4 | **Hub Sync + `ProgressUnitsPicker`** (portal `document.body`, `Escape`, incrément compteur Hub) | `pickerPortal: true`, `pickerClosedByEscape: true`, `s3: 0/24 → 1/24`, `scrollWidth: 390` | `pickerPortal: true`, `pickerClosedByEscape: true`, `s3: 0/24 → 1/24`, `scrollWidth: 390` | **PASS** |
| 5 | **Erreurs runtime & Inspection des 4 PNG** | `consoleErrors: 0`, `pageErrors: 0` ; 4 PNG propres (2 micro-notes P2 BiDi listées en §0) | `consoleErrors: 0`, `pageErrors: 0` | **PASS** |

---

## 3. Sorties des 5 commandes CI

| Commande | Résultat exact |
| :--- | :--- |
| `bun node_modules/typescript/bin/tsc --noEmit` | `TSC_EXIT=0` |
| `bunx eslint .` | `ESLINT_EXIT=0` |
| `bun run verifier:mojibake` | `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`) |
| `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` | `Test Files 20 passed (20)` · `Tests 236 passed (236)` (`VITEST_EXIT=0`) |
| `bun scripts/verifier-hors-ligne.mjs` | `problèmes de cohérence: 0` · `échecs HTTP/type: 0` · `RÉSULTAT : OK` (`OFFLINE_EXIT=0`) |

---

## 4. `git status --short` (zéro script temporaire, périmètre strict `src/components/methodologie/`)

```text
 M src/components/methodologie/EtapeLectureSanad.test.tsx
 M src/components/methodologie/MethodeExpressPanel.tsx
 M src/components/methodologie/Module3Poches.test.tsx
 M src/components/methodologie/Module3Poches.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/components/methodologie/ModuleTexteEtSchema.tsx
 M src/components/methodologie/ProgressUnitsPicker.test.tsx
 M src/components/methodologie/ProgressUnitsPicker.tsx
 M src/components/methodologie/Station03Raisonnement.test.tsx
 M src/components/methodologie/Station04Synthese.test.tsx
 M src/components/methodologie/XRayConsigneSheet.tsx
 M src/components/methodologie/raisonnementEngine.test.ts
 M src/components/methodologie/raisonnementEngine.ts
 M src/components/methodologie/sanadEngine.test.ts
 M src/components/methodologie/sanadEngine.ts
 M src/components/methodologie/station02Engine.test.ts
 M src/components/methodologie/station02Engine.ts
 M src/components/methodologie/syntheseEngine.ts
?? docs/verify-master-fix-part2.md
```
