# Vérification Indépendante Read-Only — Passe 2 (S1 2-clics + S3 segments + Tiroir `📎 ملفّ التمرين`)

**Date :** 2026-12-26  
**Contrainte :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro `git commit`, zéro script temporaire laissé.

---

## 1. Verdict final

> **VERDICT : `PASS`**  
> **0 `P0 Bloquant`** · **0 `P1 Important`** · **2 `P2 Cosmétique` mineurs** relevés ci-dessous.

---

## 2. Audit de code & invariants (lecture seule)

| Contrôle | Résultat |
| --- | --- |
| Plafond `6 كلمات` / `MAX_HIGHLIGHT_WORDS` dans `EtapeLectureSanad.tsx` | **0 occurrence en code** (uniquement 2 commentaires explicatifs « بلا سقف 6 كلمات ») |
| Sélection 2-clics contiguë & rejet 100 % sur les `110 DEFIS_SANAD` | **`sanadOk: 110 / 110`**, **`sanadFullBlocked: 110 / 110`** |
| `splitDocIntoClauses` : décimaux protégés (`13.7`, `8.1`, `0.5`, `2.7`) | **`brokenDecimals: 0`** |
| `33/33` affirmations `DEFIS_PREUVE_DOC` résolubles en 1 tap | **`clausesOk: 33 / 33`** (`1.50 / 1.50` sur les 11 défis) |
| Palette Dark Mode dans `DossierExerciceDrawer.tsx` | **0** classe `dark:bg-slate-9*`, `indigo-950`, `blue-950`, `purple-950` (`#0D211B` / `#122A23` / `#1F4A3D`) |
| Contenu de l'onglet `إجاباتي` (S3 Step 2) | Affiche exclusivement les **preuves officielles corrigées** de Step 1 (`sourceAttendue` + `feedbackAr`) — jamais une mauvaise réponse non corrigée |

---

## 3. Parcours LIVE Playwright indépendant (`vite preview`, `390×844` RTL, Sombre + Clair)

| Parcours | `scrollWidth` | Vérifications clés | Statut |
| --- | :---: | --- | :---: |
| **Station 1** (plage 2 clics) | `390` | `selectedWords: 10`, `has6WordError: false`, `hasScatteredError: false` | **PASS** |
| **Station 3** (Step 1 → Step 2 → `📎 ملفّ التمرين`) | `390` | `zeroEmeraldBeforeValidate: true`, `s3VisuelVisible: true` (`الوثائق`), `s3AnswersVisible: true`, `answersHasCorrectedProofs: true` (`إجاباتي`) | **PASS** |
| **Station 2** (`📎 ملفّ التمرين`) | `390` | `drawerOpenedAndClosed: true` (`CourbeInteractive` accessible) | **PASS** |
| **Station 4** (`📎 ملفّ التمرين`) | `390` | `drawerOpenedAndClosed: true` | **PASS** |

- `CONSOLE_ERRORS = 0` · `PAGE_ERRORS = 0`.

---

## 4. Inspection visuelle des 5 PNG (`screenshots/passe2-ux/`) & défauts résiduels (`P2`)

- `01-s1-range-no-limit-dark.png` : plage contiguë de **9 mots** propre en bleu `sky`, badge ① unique, zéro débordement.
- `02-s3-step1-clauses-calm-dark.png` : parcours zen `الادّعاء 1 من 3`, clauses cliquables en 1 tap, gros CTA `الادّعاء التالي (2/3) ←` (zéro mini-bouton coincé à gauche).
- `03-s3-step2-dossier-open-dark.png` : tiroir `📎 ملفّ التمرين` ouvert sur `الوثائق`, `<DocumentSvtVisuel />` net en mode Sombre.
- `04-s3-step2-dossier-answers-light.png` : mode Clair propre sur `إجاباتي`, les 3 preuves corrigées sont lisibles.
- `05-s2-dossier-open-dark.png` : tiroir Station 2 ouvert avec `CourbeInteractive`.

### Défauts résiduels (`P2` uniquement — non bloquants)
1. **`P2` — `pd-u6-dcmu.docB`** reste en 1 seule clause longue (`23` mots) car son texte source est une phrase continue sans point ni virgule (tous les autres défis découpent en 2+ clauses). Validé à `100 %` grâce à `maxRatio: clausesCount <= 1 ? 1 : 0.95`.
2. **`P2` — `EtapePreuveDoc` en Étape 1** : le bouton `الادّعاء التالي (2/3) ←` apparaît dans la carte active en vert (`studio-cta-primary`), ce qui est cohérent avec les CTA globaux de l'app mais mérite d'être noté à côté de la règle « zéro indice de validation vert » (il reste toutefois neutre tant que la sélection n'est pas corrigée).

---

## 5. Résultats exacts des 5 commandes CI
1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT=0`
2. `bunx eslint .` → `ESLINT_EXIT=0`
3. `bun run verifier:mojibake` → `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → `Test Files 20 passed (20)` · `Tests 222 passed (222)` (`VITEST_EXIT=0`)
5. `bun scripts/verifier-hors-ligne.mjs` → `version du build : 37659f19a688d76377a6` · `problèmes de cohérence: 0` · `échecs HTTP/type : 0` · `RÉSULTAT : OK` (`OFFLINE_EXIT=0`)

---

## 6. `git status --short` (zéro fichier `src/` modifié par la vérification)
```text
 M src/components/__tests__/academie8MinUi.test.tsx
 M src/components/methodologie/EtapeLectureSanad.test.tsx
 M src/components/methodologie/EtapeLectureSanad.tsx
 M src/components/methodologie/EtapePreuveDoc.tsx
 M src/components/methodologie/Module3Poches.test.tsx
 M src/components/methodologie/Module3Poches.tsx
 M src/components/methodologie/ModuleSquelette3Unites.test.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/components/methodologie/ModuleTexteEtSchema.tsx
 M src/components/methodologie/Station03Raisonnement.test.tsx
 M src/components/methodologie/raisonnementEngine.test.ts
 M src/components/methodologie/raisonnementEngine.ts
 M src/components/methodologie/sanadEngine.ts
?? docs/verify-passe1.md
?? docs/verify-passe2.md
?? src/components/methodologie/DossierExerciceDrawer.test.tsx
?? src/components/methodologie/DossierExerciceDrawer.tsx
```
