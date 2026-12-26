# Audit Final & Vérification Exhaustive (Read-Only) — Vagues 1 à 5 (49/49 visuels) + Code Méthodologie

**Date :** 2026-12-26  
**Périmètre :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro modification applicative, zéro `git commit`, zéro script temporaire laissé.

---

## 1. Verdict Final

> **VERDICT : `NEEDS SURGICAL FIX`** *(aucun `P0 Bloquant`, mais 3 `P1 Important` faciles à corriger chirurgicalement avant le freeze définitif & commit).*

### Liste numérotée de tous les défauts trouvés

#### `P0 Bloquant`
- *Aucun (`0`).*

#### `P1 Important`
1. **Test Vitest en échec (`src/components/__tests__/hubMethodoOutils.test.tsx:64`)** : `Tadarobati: 3 toolbox cards + callbacks` échoue (`expected 2 to be 3`). Drift pré-existant entre `Tadarobati.tsx` (2 cartes) et l'assertion du test (3 cartes). *Hors périmètre Vagues 1–5 visuels, mais bloque le vert CI global de la suite élargie.*
2. **`LTR_TOKEN_RE` incomplet dans `src/components/methodologie/DocumentSvtVisuel.tsx:23`** :
   - `NADH,H⁺` est coupé en deux (`["NADH", "H⁺"]`) car seule la forme `NADPH\s*,\s*H⁺` est prévue (remplacer par `NADP?H\s*,\s*H⁺`).
   - `µ` (U+00B5, micro sign Latin-1) est absent de la classe de caractères : `µmol·L⁻¹` échappe et ne matche que `mol·L⁻¹`. **Constaté en réel dans `pd-u6-dcmu`** : `axeY.unite` et `noteBasAr` laissent `µ` non isolé en RTL (`" من 190 إلى 8 µ"`).
3. **Inversion visuelle de `N1 + N2` en RTL dans `02-banque-stylo-u5-live-light.png` et `03-planche-vague4-11-visuels-dark.png` (`u5-integration-gaba`)** : bien que `N1 + N2` soit capturé par `LTR_TOKEN_RE` dans les tests unitaires, il apparaît visuellement comme `N2 + N1` dans la capture PNG (à vérifier/forcer avec `dir="ltr"` explicite ou espace insécable/ordre CSS dans `renderTextWithLtrTokens` et `ScientificText`).

#### `P2 Cosmétique`
4. **Symbole `<` nu dans `u1-alpha-amanitine` (`preuveDocDefis.ts`)** : `groupes[1].barres[0].valeurAffichee = "<5%"`. Rendu dans `<BdiLtr>` (sûr visuellement dans les barres), mais préférable de garder zéro `<`/`>` brut dans tout le JSON si on veut un invariant strict.
5. **Champ mort `motif?` dans `src/data/methodologie/documentSvtTypes.ts:93`** : `CoucheVerticaleSvt.motif` n'est jamais lu par `CouchesVerticalView`.
6. **Micro-polices `< 11px` dans `src/components/methodologie/DocumentSvtVisuel.tsx`** : présence de `text-[8px]`, `text-[9.5px]`, `text-[10px]`, `text-[10.5px]` (notamment `CouchesSymetriqueView` lignes 456/476 et `noteBasAr` ligne 546). Lisibles sur Retina, mais sous le seuil confort mobile `11px`.
7. **Nuance pédagogique `u9-dorsale-magnetisme` (`banque/u9.ts`)** : `CouchesSymetriqueView` affiche en dur la légende `شذوذ موجب (+)` / `شذوذ سالب (−)` alors que `docA` ne décrit que l'âge du basalte et l'épaisseur des sédiments (les anomalies magnétiques sont introduites en `docB`). Conforme au cahier des charges Vague 5, mais à noter honnêtement.
8. **Typographie RTL sur `u9-lvz-lithosphere` et `u11-convection-plaques` (`02-planche-vague5-9-visuels-dark.png`)** :
   - Sur `u9-lvz-lithosphere`, `بين 100 و 250 km` accole visuellement la conjonction `و` au bloc LTR `250 km`.
   - Sur `u11-convection-plaques`, `(U, Th, K)` passe sur deux lignes à `390px` sans débordement ni rognage.
9. **Accessibilité mineure sur `BarresView` (`DocumentSvtVisuel.tsx:318–323`)** : le `<div>` représentant chaque barre porte un `aria-label` sans `role="img"`.
10. **Casts `as unknown as` dans `MethodeExpressPanel.tsx` (lignes 55, 493, 515, 537) et `DocumentSvtVisuel.test.tsx` (lignes 90, 228)** : aucun `any`, mais des casts forcés pour unifier les types de `BANQUE_UNITES`.
11. **Tail blanc excédentaire sur `01-vague3-u2-fix-light.png`** : rendu interne propre, seule la hauteur de capture contient une zone vide en bas.

---

## 2. Tableau de couverture 49/49 (Vagues 1 à 5)

| Source | Couverts / Total | Manquants | `🟡 SUSPECT` restants |
| --- | :---: | :---: | :---: |
| `DEFIS_PREUVE_DOC` (Station 03 — M1) | **11 / 11** | 0 | **0** |
| `ENQUETE_DEFIS` (Station 03 — M2) | **3 / 3** | 0 | **0** |
| `ENQUETES_BAC` (`ExamBlanc`) | **5 / 5** | 0 | **0** |
| `BANQUE_UNITES` (`stylo` `u1..u11`) | **30 / 30** | 0 | **0** |
| **TOTAL GLOBAL** | **49 / 49 (100 %)** | **0** | **0** |

Répartition exacte `BANQUE_UNITES stylo` par unité :  
`u1: 2/2`, `u2: 3/3`, `u3: 3/3`, `u4: 2/2`, `u5: 2/2`, `u6: 3/3`, `u7: 3/3`, `u8: 3/3`, `u9: 3/3`, `u10: 3/3`, `u11: 3/3`.

### Vérification des invariants anti-fake (script read-only sur les 49 specs)
- `courbe` : `>= 1` série, `>= 4` points finis dans `[min, max]`, axes valides (`max > min`), ticks strictement croissants → **PASS (0 anomalie)**.
- `barres` : `>= 2` groupes, `maxY > 0`, valeurs dans `[0, maxY]`, étiquettes non vides → **PASS (0 anomalie)**.
- `tableau` : `>= 2` colonnes, `>= 2` lignes, `cellules.length === colonnes.length`, aucune cellule vide → **PASS (0 anomalie)**.
- `couches_bandes` : `>= 4` éléments, symétrie automatique sur `symetrique` → **PASS (0 anomalie)**.
- Termes bannis ONEC (`الاختزال`, `مختزل`, `حشوة الميتوكوندري`, `حمض اللاكتيك`, `السيالة العصبية`, `مباشرًة`, `تقتل`, `بقتل`, `حصريًا`, `يموت الإنزيم`) : **0 occurrence sur 49/49**.
- Symboles `<` / `>` nus : **1 hit** (`u1-alpha-amanitine`, `valeurAffichee: "<5%"` dans `<BdiLtr>`).

---

## 3. Grille d'audit détaillée des 20 fiches Vague 4 (`u5..u8`) & Vague 5 (`u9..u11`)

| ID | Unité | Gabarit | Fidélité `docA` | Zéro fuite `docB` & Anti-spoil | BiDi & 390px | Remarque franche |
| --- | :---: | --- | :---: | :---: | :---: | --- |
| `u5-integration-gaba` | `u5` | `tableau` | OK | OK (zéro `GABA`/`Cl⁻`) | **P1** (`N1 + N2` affiché `N2 + N1` sur capture) | Corriger l'ordre visuel de `N1 + N2` |
| `u5-cocaine-dopamine` | `u5` | `tableau` | OK | OK (zéro recapture dopamine) | OK | Très propre |
| `u6-couplage-nadp` | `u6` | `tableau` | OK | OK (zéro Calvin/`ATP`/`NADPH`) | OK (`CO₂`, `O₂` nets) | Très propre |
| `u6-dcmu-psii-bloque` | `u6` | `tableau` | OK | OK (zéro `PSII`/`T1`) | OK (`NADP⁺`, `NADPH,H⁺` nets) | Espace retiré dans `NADPH,H⁺` (bien pour le regex) |
| `u6-jagendorf-atp-obscurite` | `u6` | `tableau` | OK | OK (zéro gradient `H⁺`/ATP synthase) | OK (`pH = 4`, `pH = 8`, `ADP + Pi`) | Très propre |
| `u7-cyanure-mitochondrie` | `u7` | `tableau` | OK | OK (zéro dernier transporteur) | OK (`CN⁻`, `O₂`, `ATP` nets) | Très propre |
| `u7-dnp-decouplant` | `u7` | `tableau` | OK | OK (zéro perméabilité `H⁺`) | OK (`DNP`, `O₂`, `ATP` nets) | Très propre |
| `u7-oligomycine-atp-synthase` | `u7` | `tableau` | OK | OK (zéro canal `H⁺`) | OK (`O₂`, `ATP` nets) | Très propre |
| `u8-atp-intermediaire` | `u8` | `tableau` | OK | OK (zéro `30.5 kJ/mol`/mitochondrie) | OK (`O₂`, `ATP` nets) | Très propre |
| `u8-atp-hydrolyse-biosynthese` | `u8` | `tableau` | OK | OK (zéro `ADP + Pi`/`30.5 kJ/mol`) | OK (`ATP` net) | Très propre |
| `u8-atp-synthase-commune` | `u8` | `tableau` | OK | OK (zéro chaîne e⁻/`ATP سنتاز`) | OK (`pH`, `ATP` nets) | Très propre |
| `u9-dorsale-magnetisme` | `u9` | `couches_bandes` (`symetrique`) | OK (âge/sédiments) | **P2** (légende `شذوذ موجب/سالب` codée en dur) | OK | Conforme au brief Vague 5 ; nuance pédagogique à garder en tête |
| `u9-lvz-lithosphere` | `u9` | `courbe` | OK (`100–250 km`, qualitatif `و.إ`) | OK (zéro `أستينوسفير`/`لدنة`) | **P2** (`و` collé à `250 km`) | Zéro `km/s` inventé, très honnête |
| `u9-paleomag-apparent-pole` | `u9` | `tableau` | OK (`500 Ma`, 2 trajectoires) | OK (zéro rapprochement/dérive) | OK (`500 Ma` net) | Très propre |
| `u10-magmatisme-subduction` | `u10` | `tableau` | OK (`100–150 km`) | OK (zéro `H₂O`/fusion partielle) | OK (zéro `<`/`>`) | Très propre |
| `u10-tectonic-balance-size` | `u10` | `tableau` | OK | OK (zéro `غوص`/`خنادق`) | OK | Très propre |
| `u10-eclogite-slab-pull` | `u10` | `tableau` | OK (qualitatif) | OK (zéro `إكلوجيت`/`H₂O`) | OK | Zéro `g/cm³` inventé |
| `u11-convection-plaques` | `u11` | `tableau` | OK (`U, Th, K` + gradient) | OK (zéro convection/tomographie) | **P2** (`(U, Th, K)` sur 2 lignes) | Lisible et sans débordement |
| `u11-tomographie-convection` | `u11` | `tableau` | OK (ralent./accél.) | OK (zéro convection/température) | OK | Très propre |
| `u11-conduction-convection` | `u11` | `tableau` | OK | OK (zéro convection/densité) | OK | Très propre |

---

## 4. Résultats du scan BiDi (`LTR_TOKEN_RE`)

Test de sonde sur 35 tokens scientifiques/géologiques + scan exhaustif de toutes les chaînes des 49 specs :

- **Tokens correctement isolés (33 / 35) :** `C¹⁸O₂`, `H₂¹⁸O`, `NADPH,H⁺`, `FADH₂`, `Anti-Aβ`, `ATV-Aβ`, `CN⁻`, `Na⁺`, `K⁺`, `Cl⁻`, `H⁺`, `Ca²⁺`, `O₂`, `CO₂`, `g/cm³`, `km/s`, `mW/m²`, `−70 mV`, `pH = 4`, `pH = 7`, `[S]`, `N1 + N2`, `°C`, `1200 °C`, `500 Ma`, `100–250 km`, `2 cm/an`, `LVZ`, `Moho`, `HP-BT`, `P`, `S`, `H₂O`.
- **Tokens échappés (2 / 35 — `P1`) :**
  1. `NADH,H⁺` → splitté en `["NADH", "H⁺"]` (motif `NADPH\s*,\s*H⁺` trop strict).
  2. `µmol·L⁻¹` → `µ` (U+00B5) non capturé, seul `mol·L⁻¹` matche.
- **Occurrences réelles non isolées dans les 49 specs :** **2** (`pd-u6-dcmu.axeY.unite` et `pd-u6-dcmu.noteBasAr`, toutes deux causées par `µ` U+00B5).

---

## 5. Rapport d'audit du code (7 axes techniques)

1. **Edge cases & robustesse runtime :**
   - `DocumentSvtVisuel.tsx:86–87` : `spanX`/`spanY` protégés par `Math.max(1e-6, ...)` contre la division par zéro ; `BarresView` (`line 293`) utilise `safeMax = Math.max(1e-6, spec.maxY)`.
   - `EtapePreuveDoc.tsx:326` & `EtapeEquationRaisonnement.tsx:77` : `visuel` optionnel proprement gardé (`{visuel && <DocumentSvtVisuel />}`).
   - Point à renforcer (`P2`) : `CourbeView` ne vérifie pas `Number.isFinite` ni `series.length === 0`.
2. **Qualité TypeScript :**
   - `0` occurrence de `any` dans les 11 fichiers inspectés.
   - `6` casts `as unknown as` (`MethodeExpressPanel.tsx:55,493,515,537` et `DocumentSvtVisuel.test.tsx:90,228`) — bénins mais améliorables.
   - `1` champ mort (`documentSvtTypes.ts:93` : `motif?`).
3. **Accessibilité & UX mobile (`390 px`) :**
   - `<svg>` dans `CourbeView` (`line 119`) possède `role="img"` et `aria-label={spec.titreAr}`.
   - `BarresView` (`line 318`) a `aria-label` sans `role="img"` (`P2`).
   - Zéro scroll horizontal sur toutes les vues live (`scrollWidth === 390`).
   - Polices `< 11px` présentes dans `DocumentSvtVisuel.tsx` (`8px`–`10.5px`, `P2`).
4. **Architecture & propreté du dépôt (chunks `dist/assets/` > 500 kB) :**
   - `index-BDthFpru.js` : **863.8 kB** (gzip `225.3 kB`) — bundle principal applicatif.
   - `ModuleTexteEtSchema--C1kRwSZ.js` : **645.8 kB** (gzip `124.7 kB`) — lazy-loadé à la demande (contient les données des schémas S04). Bénin car déjà chargé en `lazy()`.
   - Aucune dépendance circulaire introduite par `DocumentSvtVisuel.tsx`.
5. **Cohérence de persistance & progression :**
   - `MethodeExpressPanel.tsx` synchronise `chargerMethodoV3()`, `lireProgressionBanque()`, et `chargerRotation()` via `EVENT_METHODO_V3_MAJ`. Les compteurs du Hub reflètent dynamiquement les unités actives (`0 / 6`, `0 / 9`, `0 / 9`, `0 / 30` dans le parcours live).
6. **Qualité des tests :**
   - `DocumentSvtVisuel.test.tsx` (7 tests) couvre la complétude 49/49, les invariants anti-fake, le zéro spoil/terme banni ONEC, l'isolation BiDi et le rendu DOM réel de chaque visuel.
   - Angle mort : aucun test ne sonde encore `NADH,H⁺` ni `µmol·L⁻¹` (U+00B5), d'où l'échappement `P1` détecté par cet audit.
7. **Inspection visuelle des planches existantes :**
   - `screenshots/visuels-vague4/` (3 images) : très propres en Clair et Sombre, **sauf** inversion visuelle `N2 + N1` sur `u5-integration-gaba` (`P1`).
   - `screenshots/visuels-vague5/` (2 images) : très propres en Clair et Sombre ; deux micro-détails typographiques (`و 250 km` sur `u9-lvz-lithosphere` et wrap `(U, Th, K)` sur `u11-convection-plaques`, `P2`).

---

## 6. Parcours live Playwright (`390×844` RTL, `vite preview`)

| Écran / Parcours | `scrollWidth` | Hauteur visuel | `visuelRight` (`<= 390`) | Interaction | Statut |
| --- | :---: | :---: | :---: | --- | :---: |
| Hub `MethodeExpressPanel` | `390` | — | — | 4 cartes (`0/6`, `0/9`, `0/9`, `0/30`), global `0%` | **PASS** |
| Station 03 (live `M1 PreuveDoc`) | `390` | `306 px` | `378 px` | `preuve-unproven-btn` `aria-pressed=true` | **PASS** |
| Station 04 (Step 1 live) | `390` | — | — | 4 slots visibles (`schema-slot-s1..s4`) | **PASS** |
| Banque `u5` (`u5-integration-gaba`) | `390` | `193 px` | `378 px` | Étape 1 → Étape 2 OK | **PASS** |
| Banque `u7` (`u7-cyanure-mitochondrie`) | `390` | `147 px` | `378 px` | Étape 1 → Étape 2 OK | **PASS** |
| Banque `u9` (`u9-lvz-lithosphere`) | `390` | `367 px` | `378 px` | Étape 1 → Étape 2 OK | **PASS** |
| Banque `u10` (`u10-magmatisme-subduction`) | `390` | `306 px` | `378 px` | Étape 1 → Étape 2 OK | **PASS** |
| Banque `u11` (`u11-tomographie-convection`) | `390` | `197 px` | `378 px` | Étape 1 → Étape 2 OK | **PASS** |

- `CONSOLE_ERRORS = 0` · `PAGE_ERRORS = 0`.

---

## 7. Sorties exactes des 6 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT=0`
2. `bunx eslint .` (après suppression de `_tmp_audit_live.mjs`) → `ESLINT_CLEAN_EXIT=0`
3. `bun run verifier:mojibake` → `Scanned 586 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx src/components/__tests__/hubMethodoOutils.test.tsx` → `Test Files 1 failed | 19 passed (20)` · `Tests 1 failed | 218 passed (219)` (`VITEST_EXIT=1`) — **seul échec** : `src/components/__tests__/hubMethodoOutils.test.tsx > Tadarobati: 3 toolbox cards + callbacks` (`expected 2 to be 3`, ligne 64).
5. `NODE_ENV=production bunx vite build` → `✓ 2734 modules transformed.` · `✓ built in 23.13s` (`BUILD_EXIT=0`)
6. `bun scripts/verifier-hors-ligne.mjs` → `version du build : 4318958550854b3a606d` · `problèmes de cohérence: 0` · `échecs HTTP/type : 0` · `RÉSULTAT : OK` (`OFFLINE_EXIT=0`)

### Preuve d'intégrité (`git status --short` — zéro fichier `src/` modifié par l'audit)
```text
 M src/components/ExamBlanc.tsx
 M src/components/methodologie/EtapeEquationRaisonnement.tsx
 M src/components/methodologie/EtapePreuveDoc.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/data/enquetesBac.ts
 M src/data/methodologie/academie8Min.ts
 M src/data/methodologie/banque/u1.ts
 M src/data/methodologie/banque/u10.ts
 M src/data/methodologie/banque/u11.ts
 M src/data/methodologie/banque/u2.ts
 M src/data/methodologie/banque/u3.ts
 M src/data/methodologie/banque/u4.ts
 M src/data/methodologie/banque/u5.ts
 M src/data/methodologie/banque/u6.ts
 M src/data/methodologie/banque/u7.ts
 M src/data/methodologie/banque/u8.ts
 M src/data/methodologie/banque/u9.ts
 M src/data/methodologie/preuveDocDefis.ts
?? docs/audit-final-visuels-et-code.md
?? docs/inventaire-documents-visuels.md
?? docs/review-visuels-vague3.md
?? docs/review-visuels-vague4.md
?? src/components/methodologie/DocumentSvtVisuel.test.tsx
?? src/components/methodologie/DocumentSvtVisuel.tsx
?? src/data/methodologie/documentSvtTypes.ts
```
