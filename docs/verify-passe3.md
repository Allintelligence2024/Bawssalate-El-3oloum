# Vérification indépendante read-only — PASSE 3 (`الشكل (ب)` + Constructeur de titre S4 · 100/100)

- **Date :** 2026-12-26
- **Posture :** Lecture seule stricte sur `src/`, `public/`, `package.json` (zéro commit, zéro script temporaire laissé).
- **Verdict final :** **`PASS`**

---

## 1. Défauts résiduels relevés (0 bloquant, 0 important, 3 cosmétiques P2)
- **P0 (Bloquant) :** Aucun.
- **P1 (Important) :** Aucun.
- **P2 (Cosmétique / amélioration future non bloquante) :**
  1. **Frontières syntaxiques mineures dans `splitRestIntoTwoBalancedBlocks` (`syntheseEngine.ts`) :** sur quelques titres longs de la Station 4 (ex. `syn-u2-electrophorese-aa`, `syn-u2-amphotere-ph`, `syn-u1-alpha-amanitine`), la coupure médiane tombe entre un nom et son adjectif ou complément (`وسط | حمضي`, `وحمض | قاعدي`, `سمّ | ألفا`). Aucune coupure de mot, aucune parenthèse cassée et aucune formule chimique brisée (`ARNm`, `ATP`, `Na⁺`, `Moho`, `HP-BT`, `pH = 6`, `pHi` tous intacts).
  2. **Capture `01-s3-two-docs-live-dark.png` :** `FocusShell` utilise un conteneur à défilement interne, donc la capture `fullPage: true` ne montre visuellement que les premiers `844 px` (`الشكل (أ)`). La présence réelle des 2 visuels dans le DOM (`count=2`, hauteurs `328 px` et `285 px`) est confirmée en live, et `02-s3-step2-dossier-both-docs-dark.png` montre visuellement les deux documents `(أ)` et `(ب)` ensemble.
  3. **Avertissement jsdom `window.scrollTo` :** quelques logs `Not implemented: window.scrollTo` dans la sortie Vitest (propre à jsdom dans `FocusShell.tsx:60`, sans impact runtime ni test).

---

## 2. Audit des 11 nouveaux `visuelB` (`src/data/methodologie/preuveDocDefis.ts`)
- **Couverture :** `11 / 11` (`VISUELS_PREUVE_DOC_B` + `getVisuelPreuveDocB`). Total global vérifié par test : **`60 / 60` visuels**.
- **Résultats du scan automatique + relecture `docB` :**
  - Zéro `<` ou `>` nu (`ltgt=false` sur les 11 specs).
  - Zéro terme banni ONEC (`الاختزال`, `مختزل`, `حشوة الميتوكوندري`, `حمض اللاكتيك`, `السيالة العصبية`, `مباشرًة`, `تقتل`, `بقتل`, `حصريًا`, `يموت الإنزيم`).
  - Zéro chiffre inventé : seul `pd-u11-ophiolite` utilise `barres` avec les 2 mesures exactes de `docB` (`70 km` et `30 km`) ; les 10 autres utilisent `tableau` qualitatif strictement calé sur `docB`.
  - Zéro fuite de conclusion / spoil (`pd-u3-inhibiteur` sans `تنافسي`, `pd-u5-gaba` sans `دخول Cl⁻` littéral, `pd-u7-cyanure` sans `تثبيط المعقّد IV`, `pd-u11-ophiolite` sans `قاع محيط قديم`).
  - `pd-u4-pd1` : seuls les chiffres du nom du marqueur `PD-1` / `PD-L1` / `Anti-PD1` figurent dans `docB`.
- **Issues trouvées :** `0`.

---

## 3. Audit du constructeur de titre Station 4 (`100 / 100` défis)
- **Vérification exhaustive sur les 100 `DEFIS_SYNTHESE` :**
  - Reconstitution exacte `t1 + ' ' + t2 + ' ' + t3 === titreScientifique` : `100 / 100`
  - 6 puces distinctes (`3 justes + 3 pièges`) : `100 / 100`
  - Parenthèses équilibrées sur les 600 puces : `100 / 100`
  - Longueurs minimales (`t1 >= 10`, `t2 >= 6`, `t3 >= 6`) : `100 / 100`
  - Aucune formule chimique/numérique coupée : `100 / 100`
  - Barème exact `2.50` (Étape 1 : `4 × 0.50 + 0.50 titre`) + `2.50` (Étape 2 : `0.50 مشكل + 4 × 0.50 فراغات`) = **`5.00 ن`** : `100 / 100`
  - **Total d'anomalies structurelles :** `0`.

### Échantillon de 10 titres générés vérifiés (`u1..u11`)
1. `syn-u1-expression-genique` (`u1`) : `[مخطّط تحصيلي]` | `[يوضّح آلية التعبير المورّثي]` | `[وتكامله بين النواة والهيولى]`
2. `syn-u1-alpha-amanitine` (`u1`) : `[مخطّط تحصيلي]` | `[يقارن الاستنساخ العادي وتأثير سمّ]` | `[ألفا أمانيتين على ARN بوليميراز II]`
3. `syn-u2-hba-hbs` (`u2`) : `[مخطّط تحصيلي]` | `[يقارن العلاقة بين البنية]` | `[والوظيفة في HbA وHbS]`
4. `syn-u2-electrophorese-aa` (`u2`) : `[مخطّط تحصيلي]` | `[يبيّن مبدأ فصل حمض حامضي (Glu) وحمض]` | `[قاعدي (Lys) بالهجرة عند pH = 6]`
5. `syn-u3-inhibiteur-competitif` (`u3`) : `[مخطّط تحصيلي]` | `[يقارن النشاط الإنزيمي]` | `[العادي وبوجود مثبّط تنافسي]`
6. `syn-u4-cooperation-immunitaire` (`u4`) : `[مخطّط تحصيلي]` | `[يبيّن التكامل بين الاستجابتين]` | `[الخلطية والخلوية عبر LT4]`
7. `syn-u5-synapse-gaba` (`u5`) : `[مخطّط تحصيلي]` | `[يقارن الآلية الشاردية للمشبك المنبّه]` | `[(ACh) والمشبك المثبّط (GABA)]`
8. `syn-u6-photosynthese` (`u6`) : `[مخطّط تحصيلي]` | `[يوضّح تكامل المرحلتين الكيميوضوئية]` | `[والكيميوحيوية في الصانعة]`
9. `syn-u6-photolyse-hill` (`u6`) : `[مخطّط تحصيلي]` | `[يبيّن شروط انطلاق O₂]` | `[وأكسدة الماء في تجربة هيل]`
10. `syn-u7-respiration` (`u7`) : `[مخطّط تحصيلي]` | `[يوضّح مراحل التنفّس الخلوي]` | `[بين الهيولى والميتوكوندري]`

---

## 4. Parcours LIVE Playwright indépendant (`vite preview`, `390×844` RTL)

| Étape vérifiée | Thème | Visuels / Assertions | `scrollWidth` | Erreurs |
|---|---|---|---|---|
| Station 3 · Étape 1 (`pd-u1-rifampicine`) | Sombre | `count=2`, `heights=[328,285]`, `rifampicine=true` | `390` | `0` |
| Station 3 · Étape 2 · Tiroir `📎 ملفّ التمرين` (`الوثائق`) | Sombre | `count=2`, `heights=[328,254]` | `390` | `0` |
| Station 3 · Étape 1 (2ᵉ cas rotatif) | Sombre | `count=2`, `heights=[300,193]` *(note : clé de rotation interne différente de `bawsala_methodo_rotation_v1`, cas `u11` vérifié statiquement et par Vitest `60/60`)* | `390` | `0` |
| Station 4 · Étape 1 (`u1` `compartments`) | Sombre | `تحقّق` `disabled` à `0/3` et `2/3` blocs titre · `hasEmerald=false` avant `تحقّق` · verdict `/ 2.50` + ligne titre visible | `390` | `0` |
| Station 4 · Étape 2 → Fin (`u1`) | Sombre | Verdict Étape 2 `/ 2.50` · Écran final `/ 5.00` | `390` | `0` |
| Station 4 · 2ᵉ cas | Clair | `titleBuilder=true` | `390` | `0` |

---

## 5. Inspection des 4 PNG (`screenshots/passe3-final/`)
- `01-s3-two-docs-live-dark.png` : contraste net, palette vert forêt unifiée, zéro débordement horizontal, BiDi `ARNm` et `%` propres.
- `02-s3-step2-dossier-both-docs-dark.png` : tiroir `📎 ملفّ التمرين` très lisible, `الوثيقة (أ)` (barres) et `الوثيقة (ب)` (tableau) bien rendues ensemble.
- `03-s4-title-builder-selection-light.png` : 3 blocs du titre en bleu calme `sky`, **zéro vert avant `تحقّق`**, puces lisibles et aérées sur `390 px`.
- `04-s4-title-verdict-250-dark.png` : titre officiel révélé proprement en haut du schéma, erreurs surlignées en ambre calme avec `الصحيح:` clair.

---

## 6. Sorties des 5 commandes CI
- `bun node_modules/typescript/bin/tsc --noEmit` → **`EXIT 0`**
- `bunx eslint .` → **`EXIT 0`**
- `bun run verifier:mojibake` → `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · **`RESULT: OK`**
- `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → **`Test Files 20 passed (20)` · `Tests 224 passed (224)`**
- `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK`** (`problèmes de cohérence: 0`, `échecs HTTP/type: 0`)

---

## 7. `git status --short` (inchangé côté `src/`, script temporaire supprimé)
```text
 M src/components/__tests__/academie8MinUi.test.tsx
 M src/components/methodologie/DocumentSvtVisuel.test.tsx
 M src/components/methodologie/EtapeLectureSanad.test.tsx
 M src/components/methodologie/EtapeLectureSanad.tsx
 M src/components/methodologie/EtapePreuveDoc.tsx
 M src/components/methodologie/EtapeSchemaBilan.tsx
 M src/components/methodologie/EtapeTexteScientifique.tsx
 M src/components/methodologie/Module3Poches.test.tsx
 M src/components/methodologie/Module3Poches.tsx
 M src/components/methodologie/ModuleSquelette3Unites.test.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/components/methodologie/ModuleTexteEtSchema.tsx
 M src/components/methodologie/Station03Raisonnement.test.tsx
 M src/components/methodologie/Station04Synthese.test.tsx
 M src/components/methodologie/raisonnementEngine.test.ts
 M src/components/methodologie/raisonnementEngine.ts
 M src/components/methodologie/sanadEngine.ts
 M src/components/methodologie/syntheseEngine.test.ts
 M src/components/methodologie/syntheseEngine.ts
 M src/data/methodologie/preuveDocDefis.ts
?? docs/verify-passe1.md
?? docs/verify-passe2.md
?? docs/verify-passe3.md
?? src/components/methodologie/DossierExerciceDrawer.test.tsx
?? src/components/methodologie/DossierExerciceDrawer.tsx
```
