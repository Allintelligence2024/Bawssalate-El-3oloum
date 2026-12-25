# Audit Complet Read-Only — Station 04 (`DEFIS_SYNTHESE`) & Hygiène Méthodologie (Stations 1–4)

- **Date :** 2026-12-25
- **Périmètre :** `src/data/methodologie/synthese/*`, `src/data/methodologie/syntheseDefis.ts`, `src/data/methodologie/preuveDocDefis.ts`, UI Stations 1–4 & Hub (`MethodeExpressPanel.tsx`, `BanqueUnitesPanel.tsx`, `ModuleTexteEtSchema.tsx`, `EtapeSchemaBilan.tsx`, `EtapeTexteScientifique.tsx`).
- **Mode :** **Lecture seule stricte** sur `src/`, `public/`, `package.json`. Zéro modification applicative, zéro commit.
- **Note importante sur le volume :** La cible demandée dans le brief était `100` cas ; l'inventaire réel de `DEFIS_SYNTHESE` contient **`89` cas** (11 manquants par rapport à 100 : `u10: 1`, `u11: 1`, `u8: 6`, `u9: 8`, `u7: 9`).

---

## 1. Verdict global

> **Verdict : `PASS AVEC RÉSERVES`**
> L'intégrité structurelle, référentielle, moteur et lexicale ONEC des **89 cas réels** est exemplaire (**0** erreur structurelle, **0** terme banni ONEC, **0** débordement sur `390×844` RTL même sur le pire cas `parallel`, **0** console/page error). En revanche, **plusieurs écarts concrets** (volume `89` vs `100`, compteur Station 04 obsolète dans le hub, 2 tics lexicaux fortement biaisés vers les pièges, 17 ratios de longueur `banqueMots` hors `[0.70, 1.40]`, compteur codé en dur `111` dans `BanqueUnitesPanel.tsx`, et **18 fichiers Vitest en échec** sur la suite globale) justifient des correctifs chirurgicaux ciblés.

### Liste numérotée des bugs réels

#### `P0` Bloquant
*(Aucun bug `P0` empêchant le fonctionnement de Station 04.)*

#### `P1` Important
1. **Volume `DEFIS_SYNTHESE` incomplet (`89` au lieu de `100`)** — `src/data/methodologie/syntheseDefis.ts` (en-tête et tableau) : 11 défis manquants pour atteindre 100 (`u10` et `u11` n'ont qu'1 défi chacun).
2. **Compteur Station 04 désynchronisé dans le hub** — `src/components/methodologie/MethodeExpressPanel.tsx:68` : `poolForStation('texte_schema')` retourne encore `[...DEFIS_TEXTE_SCHEMA_V2, ...banqueDefis('texte_schema')]` au lieu de `DEFIS_SYNTHESE`. Résultat confirmé visuellement (`01-hub-methodo-light.png`) : pour `u9`, la carte 04 affiche **`0 / 2`** alors que Station 04 lance les **`8`** défis de `DEFIS_SYNTHESE` pour `u9`.
3. **2 tics lexicaux fortement biaisés côté pièges (`>= 80 %` avec `>= 6` occurrences)** — un élève peut deviner les pièges sans raisonner :
   - `مباشرةً` : **0** bonne réponse vs **11** pièges (**100,0 %** pièges).
   - `دائمًا` : **1** bonne réponse vs **5** pièges (**83,3 %** pièges).
4. **Symbole `<` inversé visuellement en RTL dans `noeudCommun`** — `src/data/methodologie/synthese/u9.ts:482` (`syn-u9-fusion-partielle-geotherme`) : `بيريدوتيت برنسي صلب (جيوحراري < سوليدوس)` s'affiche **`>`** visuellement en RTL (`04-s4-step2-drawer-open-light.png`), ce qui inverse le sens scientifique de l'inégalité.
5. **18 fichiers Vitest en échec sur la suite globale** (`18 failed | 139 passed`, `36 failed | 1137 passed` — voir §2). En particulier côté méthodologie : `src/components/__tests__/hubMethodoOutils.test.tsx` (2 échecs : assertion sur un ancien texte de `MethodeExpressPanel.tsx` + `Tadarobati` retourne 2 cartes au lieu de 3).

#### `P2` Cosmétique / Qualité
6. **17 cas avec biais de longueur dans `banqueMots` (ratio hors `[0.70, 1.40]`)** et **1 cas dans `banqueEtiquettes`** (`syn-u8-respiration-fermentation`, ratio `0.68`). Pires cas `banqueMots` : `syn-u9-volcanisme-effusif-explosif` (`0.48`), `syn-u10-structure-terre` (`0.52`), `syn-u3-inhibiteur-competitif` (`0.54`).
7. **Compteur codé en dur dans `BanqueUnitesPanel.tsx:80`** : le texte affiche `10 تحدّيات لكل وحدة (111 تحدّي)` alors que le hub (`MethodeExpressPanel.tsx`) affiche dynamiquement **`99 تحدّيًا`** (`01-hub-methodo-light.png`).
8. **Tic mineur `فقط` (`< 6` occurrences)** : **0** bonne réponse vs **3** pièges (**100,0 %** pièges, tous dans `syn-u2-hba-hbs`).
9. **Espacement de préposition dans un template texte** — `syn-u9-fusion-partielle-geotherme` (`05-s4-step2-verdict-breakdown-dark.png`) : `لـ انخفاض الضغط` (espace parasite après `لـ`).
10. **Chunk production `ModuleTexteEtSchema` volumineux** : `dist/assets/ModuleTexteEtSchema-vrRp6YiU.js` = `597.02 kB` (`gzip: 113.29 kB`), au-dessus du seuil Vite de 500 kB.
11. **En-tête global `0 XP`** visible sur la capture hub (`01-hub-methodo-light.png`) : provient du shell global (pas de `MethodeExpressPanel.tsx`).
12. **Colonne `03` du hub (`01-hub-methodo-light.png`)** : `بوصلة التمرين` et `قاموس الأفعال` sont partiellement masqués derrière la barre de navigation basse sur la position initiale de scroll (`390×844`).

---

## 2. Résultats exacts des 6 commandes CI

| # | Commande | Code de sortie | Résultat exact |
| --- | --- | :---: | --- |
| 1 | `bun node_modules/typescript/bin/tsc --noEmit` | **`0`** | OK (0 erreur TypeScript) |
| 2 | `bunx eslint .` | **`0`** | OK (0 erreur / 0 warning) |
| 3 | `bun run verifier:mojibake` | **`0`** | `Scanned 581 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` |
| 4 | `bunx vitest run` | **`1`** | **`Test Files: 18 failed \| 139 passed (157)`** · **`Tests: 36 failed \| 1137 passed (1173)`** · `Duration: 101.39s` |
| 5 | `bun scripts/verifier-hors-ligne.mjs` | **`0`** | `assets JS/CSS: 147` · `problèmes de cohérence: 0` · `échecs HTTP/type: 0` · `RÉSULTAT : OK` |
| 6 | `NODE_ENV=production bunx vite build` | **`0`** | `✓ 2731 modules transformed.` · `✓ built in 22.40s` (warning chunk > 500 kB : `ModuleTexteEtSchema` `597.02 kB`, `index` `867.50 kB`) |

### Détail des 18 fichiers Vitest en échec (`vitest run`)
- **Tests méthodologie :**
  - `src/components/__tests__/hubMethodoOutils.test.tsx` (2 échecs : `MethodeExpressPanel: no old metaphors and 4 aligned stations`, `Tadarobati: 3 toolbox cards + callbacks` — `expected 2 to be 3`).
  - *(Note : `academie8MinUi.test.tsx`, `Station04Synthese.test.tsx` et `syntheseEngine.test.ts` passent tous.)*
- **Autres fichiers en échec (hors Station 04) :**
  - `src/__tests__/lint.test.ts` (4 échecs)
  - `src/__tests__/metriques.test.ts` (6 échecs)
  - `src/__tests__/pwa-icones.test.ts` (erreur de chargement)
  - `src/__tests__/accessibilite.test.tsx` (2 échecs)
  - `src/__tests__/onglets-ui.test.tsx` (1 échec)
  - `src/__tests__/rapport-utilisabilite-ui.test.tsx` (4 échecs)
  - `src/__tests__/sync-stockage-ui.test.ts` (1 échec)
  - `src/__tests__/sync-etat-illisible.test.ts` (1 échec)
  - `src/components/__tests__/LecteurAudioResume.test.tsx` (3 échecs — ex. Latin `HIV`/`AIDS` dans `immunity_hiv_aids`)
  - `src/components/session/Session5MinRunner.test.tsx` (1 échec)
  - `src/data/__tests__/illustrationsLecons.test.ts` (3 échecs — chemin Windows doublé `C:\C:\Users\...`)
  - `src/utils/__tests__/annee.test.ts` (1 échec — chemin Windows doublé `C:\C:\Users\...`)
  - `src/utils/__tests__/garde-fous-anti-anxiete.test.ts` (1 échec — `Mindmap.tsx` contient `ATP` dans un `placeholder`)
  - `src/utils/__tests__/restauration-v2.test.ts` (1 échec)
  - `src/utils/__tests__/soudureDonneesVague3.test.tsx` (1 échec)
  - `src/utils/__tests__/stabilisationVague1.test.tsx` (1 échec)
  - `src/utils/bacFigures.test.ts` (3 échecs)

---

## 3. Tableaux de l'audit programmatique des cas (`DEFIS_SYNTHESE` = 89)

### 3.1. Répartition par unité (`u1..u11`)

| Unité | Titre officiel (`programme.ts`) | Nb défis |
| --- | --- | :---: |
| `u1` | تركيب البروتين | 10 |
| `u2` | البنية والوظيفة | 10 |
| `u3` | النشاط الإنزيمي | 10 |
| `u4` | الدفاع عن الذات | 12 |
| `u5` | الاتصال العصبي | 12 |
| `u6` | التركيب الضوئي | 10 |
| `u7` | التنفّس الخلوي وإنتاج ATP | 9 |
| `u8` | وحدة إثرائية: توظيف المكتسبات الطاقوية | 6 |
| `u9` | النشاط التكتوني للصفائح | 8 |
| `u10` | بنية الكرة الأرضية | 1 |
| `u11` | البنيات الجيولوجية الناتجة عن النشاط التكتوني | 1 |
| **Total** | | **89** |

### 3.2. Intégrité structurelle & référentielle

| Contrôle | Résultat |
| --- | :---: |
| Doublons `defi.id` | **0** |
| Doublons `chip.id` (schéma / texte) | **0 / 0** |
| Écarts `uniteLabel` vs `src/data/programme.ts` | **0** |
| Répartition `layout` | `parallel`: **54** · `compartments`: **35** |
| Nombre de boîtes hors `[8, 10]` | **0** |
| Slots != 4 ou IDs invalides | **0** |
| Slots déséquilibrés `4-0` | **0** |
| `expectedChipId` invalide / `estPiege === true` | **0** |
| `banqueEtiquettes` != `7` (`4 false + 3 true`) | **0** |
| `feedbackPiegeAr` schéma `< 15` car. | **0** |
| Marqueurs `{{t1}}..{{t4}}` != 1 occurrence / accolade orpheline | **0** |
| `banqueMots` != `7` (`4 false + 3 true`) | **0** |
| `expectedBlanks` invalide / `estPiege === true` | **0** |
| `feedbackPiegeAr` texte `< 15` car. | **0** |
| Exécution `parseTemplateSegments` + `evaluerSchemaBilan` + `evaluerTexteScientifique` (parfait `2.00 + 3.00 = 5.00`, piège, inversion) | **0 erreur (89/89 OK)** |

### 3.3. Forensique longueurs mobile (`390 px`) — Top 5

#### `noeud.texteAr` (seuil `> 42` car. : **0** dépassement)
1. `[35]` `syn-u6-chaine-electrons-ps` (`compartments`) : `"التقاط الفوتونات بمركز التفاعل P680"`
2. `[35]` `syn-u6-atrazine-lumiere` (`parallel`) : `"ارتباط الأترازين ببروتين D1 بـ PSII"`
3. `[35]` `syn-u7-rotenone-antimycine` (`parallel`) : `"تثبيط المعقّد الأوّل (I) بالروتينون"`
4. `[35]` `syn-u9-fusion-partielle-geotherme` (`parallel`) : `"تقاطع الجيوحراري مع السوليدوس الجاف"`
5. `[35]` `syn-u9-convection-radioactivite` (`compartments`) : `"تبرّد اللوح وزيادة كثافته بالابتعاد"`

#### `banqueEtiquettes[].texteAr` (seuil `> 34` car. : **0** dépassement)
1. `[34]` `syn-u6-dcmu-inhibiteur:u6-dcm-s2` (`parallel`, piège=`false`) : `"قطع انتقال e⁻ وزيادة تألّق اليخضور"`
2. `[33]` `syn-u1-chloramphenicol:u1-chl-s3` (`parallel`, piège=`false`) : `"انحباس الريبوزوم وتوقّف الاستطالة"`
3. `[33]` `syn-u1-activation-aa:u1-act-t3` (`compartments`, piège=`true`) : `"تعرّف الريبوزوم على الحمض مباشرةً"`
4. `[33]` `syn-u2-hba-hbs:u2-st2` (`parallel`, piège=`true`) : `"استقرار البنية بروابط ببتيدية فقط"`
5. `[33]` `syn-u5-potentiel-repos:u5-rep-t1` (`compartments`, piège=`true`) : `"انفتاح قنوات Na⁺ الفولطية بالراحة"`

#### `banqueMots[].texteAr` (seuil `> 34` car. : **0** dépassement)
1. `[32]` `syn-u1-tetracycline-synth:u1-tet-wt1` (piège=`true`) : `"الموقع التحفيزي لـ ARN بوليميراز"`
2. `[26]` `syn-u1-mutation-non-sens:u1-mut-w4` (piège=`false`) : `"بروتينًا مبتورًا غير وظيفي"`
3. `[26]` `syn-u8-couplage-chloroplaste-mito:u8-cm-w3` (piège=`false`) : `"طاقة قابلة للاستعمال (ATP)"`
4. `[25]` `syn-u1-rifampicine-synth:u1-rif-wt2` (piège=`true`) : `"السلسلة الببتيدية مباشرةً"`
5. `[25]` `syn-u1-tetracycline-synth:u1-tet-w3` (piège=`false`) : `"استطالة السلسلة الببتيدية"`

#### `flecheAvant` (seuil `> 26` car. : **0** dépassement)
1. `[24]` `syn-u1-chloramphenicol` (`parallel`) : `"تثبيط ببتيديل ترانسفيراز"`
2. `[20]` `syn-u10-structure-terre` (`compartments`) : `"انقطاع ليمان 5100 km"`
3. `[19]` `syn-u1-expression-genique` (`compartments`) : `"إنزيم ARN بوليميراز"`
4. `[19]` `syn-u1-expression-genique` (`compartments`) : `"تشكّل روابط ببتيدية"`
5. `[19]` `syn-u7-krebs-matrice` (`compartments`) : `"نزع كربوكسيل تأكسدي"`

### 3.4. Biais de longueur (anti-triche)
- **`problemes` (`maxLen / minLen > 1.65`) :** **0** cas signalé.
- **`banqueEtiquettes` (hors `[0.70, 1.40]`) :** **1** cas :
  - `syn-u8-respiration-fermentation` : ratio `0.68` (`good=17.3`, `trap=25.3`).
- **`banqueMots` (hors `[0.70, 1.40]`) :** **17** cas :
  - `syn-u1-chloramphenicol` (`1.45`), `syn-u2-hba-hbs` (`0.60`), `syn-u2-insuline-ponts` (`1.45`), `syn-u3-inhibiteur-competitif` (`0.54`), `syn-u3-temperature-froid-chaleur` (`0.69`), `syn-u4-cooperation-immunitaire` (`0.60`), `syn-u4-cmh-greffe` (`0.69`), `syn-u4-selection-clonale-lb` (`1.60`), `syn-u5-reflexe-myotatique` (`1.54`), `syn-u5-synapse-gaba` (`0.65`), `syn-u6-gradient-h-atp` (`1.57`), `syn-u7-krebs-matrice` (`1.61`), `syn-u8-couplage-chloroplaste-mito` (`1.48`), `syn-u8-bilan-organique-mineral` (`1.57`), `syn-u9-volcanisme-effusif-explosif` (`0.48`), `syn-u10-structure-terre` (`0.52`), `syn-u11-collision-montagnes` (`0.64`).

### 3.5. Détecteur de tics lexicaux

| Mot | Nb dans bonnes réponses | Nb dans pièges | % pièges | Statut |
| --- | :---: | :---: | :---: | --- |
| `فقط؟` | 0 | 0 | 0.0% | OK |
| `فقط` | 0 | 3 | 100.0% | Surveillance (< 6 occ.) |
| `دائمًا` | 1 | 5 | **83.3%** | **BIAIS >= 80%** |
| `كلّيًا` | 3 | 0 | 0.0% | OK |
| `تمامًا` | 1 | 1 | 50.0% | OK |
| `أبدًا` | 0 | 0 | 0.0% | OK |
| `مباشرةً` | 0 | 11 | **100.0%** | **BIAIS >= 80%** |
| `لا علاقة` | 0 | 0 | 0.0% | OK |
| `عكس` | 10 | 13 | 56.5% | OK |
| `دون` | 5 | 12 | 70.6% | OK |

### 3.6. Distribution FNV-1a après mélange
- **`getShuffledProblemes` `correctIndex` (`0, 1, 2`) :** `[32, 27, 30]` (équilibré sur 89).
- **`getShuffledSchemaChips` index 0 :** `good=51, trap=38` (attendu `50.9 / 38.1`) · répartition des bonnes réponses sur positions `0..6` : `[51, 54, 50, 51, 54, 50, 46]`.
- **`getShuffledTexteChips` index 0 :** `good=58, trap=31` (`65.2%` vs `57.1%` théorique) · répartition sur positions `0..6` : `[58, 45, 53, 57, 48, 52, 43]`.

### 3.7. Balayage lexical ONEC 3AS (`synthese/*.ts`, `syntheseDefis.ts`, `preuveDocDefis.ts`)
- Termes bannis ONEC, distracteurs caricaturaux, mascottes / jargon interne (`C1`, `C2`, `المستكشف`, `المُرشد`, `القبطان`, `جيب المحامي`) : **`0` occurrence**.

---

## 4. Constatations statiques UI & Logique (Stations 1–4 & Hub)

1. **`src/components/methodologie/EtapeTexteScientifique.tsx`**
   - **Ligne `المشكل العلمي (+1.00 ن)`** : **PRÉSENTE** (`lignes 319–338`, `data-testid="texte-verdict-probleme-row"`), la somme visuelle est bien `1.00 + 4 × 0.50 = 3.00 ن`.
   - **Protection RTL `<BdiLtr>`** : tous les scores (`+1.00`, `+0.50`, `0.00`, `1.00`, `2.00`, `3.00 / 3.00`) sont encapsulés dans `<BdiLtr>`.
   - **Tiroir `👁️ راجع المخطّط الذي بنيتَه`** : **fonctionne proprement** pour les schémas `parallel` (`lignes 167–177`, confirmé en capture `04`).
2. **`src/components/methodologie/EtapeSchemaBilan.tsx` & `ModuleTexteEtSchema.tsx`**
   - **Mode `parallel`** : `grid min-w-0 grid-cols-2 gap-2`, `min-w-0`, `break-words` — 0 débordement de colonne sur `390 px`.
   - **Enregistrement d'erreur (`enregistrerErreurMethodo` / `recordMistake`)** : utilise le **vrai `defi.unitId`** (`ModuleTexteEtSchema.tsx:142, 152` en `SynthesePathB`, et `const defiUnitId = defi.unitId ?? 'u1'` ligne `465` en mode banque). **0 `'u2'` ou `'u6'` codé en dur.**
   - **Zéro revanche forcée bloquante** en `SynthesePathB` : le bouton `الخطوة التالية ←` reste cliquable immédiatement après erreur (`nextEnabledAfterError: true`), avec `أعد المحاولة` optionnel.
   - **`pickRotatedChallenges` sur `DEFIS_SYNTHESE` :**
     - `learnedUnitIds = []` → fallback propre (`syn-u1-expression-genique`, `isMethodOnlyFallback: true`).
     - `learnedUnitIds = ['u1']` → `syn-u1-expression-genique` (`isMethodOnlyFallback: false`).
     - `learnedUnitIds = ['u1'..'u11']` → `syn-u1-expression-genique` (`isMethodOnlyFallback: false`).
   - **Mode banque (`BanqueUnitesPanel.tsx`)** : compatible via `LegacyModuleTexteEtSchema` quand `customDefis?.length > 0`. **Bug cosmétique :** texte codé en dur ligne `80` : `10 تحدّيات لكل وحدة (111 تحدّي)`.
3. **`src/components/methodologie/MethodeExpressPanel.tsx`**
   - **Bug compteur Station 04 (`ligne 68`)** : `poolForStation('texte_schema')` pointe encore sur `DEFIS_TEXTE_SCHEMA_V2` + `banqueDefis('texte_schema')` au lieu de `DEFIS_SYNTHESE`.
   - **Badges `XP` / jargon `C1/C2`** : **0** dans `MethodeExpressPanel.tsx` (le badge `0 XP` vu en capture `01` appartient au header global).
   - `26 فعلًا` (`ligne 476`) : compteur de l'outil dictionnaire des 26 verbes.
4. **Stations 1, 2, 3 (`EtapeLectureSanad.tsx`, `ModuleSquelette3Unites.tsx`, `ModuleStyloRouge.tsx`, `EtapeCorrecteurRaisonnement.tsx`)**
   - **0** typo `تماما` sans tanwin.
   - **0** `:` orphelin (`>:<`).
   - **0** `'u2'`/`'u6'` codé en dur détecté.

---

## 5. Mesures DOM & tableau des 6 captures Playwright (`390×844`, RTL)

- **Pire cas `parallel` sélectionné :** `syn-u9-fusion-partielle-geotherme` (`u9`, `maxBox: 35`, `maxChip: 32`, `sumFixed: 126`).
- **Erreurs runtime :** `consoleErrors: []`, `pageErrors: []`, `brokenImgs: 0` sur tous les écrans.
- **Anti-spoil (`hasEmerald`) :** `false` avant `تحقّق` sur Étape 1 (`02`) et Étape 2 (`step2BeforeValidate`).
- **Liberté après erreur :** `nextEnabledAfterError: true`.
- **Persistance `errorSrs` :** `boussole_error_srs_v1` enregistre bien `unitId: "u9"` et `id: "station:texte_schema:schema:syn-u9-fusion-partielle-geotherme"`.
- **Présence `+1.00 / 0.00` `المشكل العلمي` dans le verdict Étape 2 :** `hasProblemeRowInVerdict: true`.
- **Texte hub Station 04 (avec `u9` seule sélectionnée) :** `"04 | النصّ العلمي والمخطّط | 3 د · 0 / 2 | مخطّط تحصيلي حقيقي ← تحويله لنصّ علمي 5/5"`.

| # | Fichier (`screenshots/audit-methodo-100/`) | `scrollWidth` | `overflowBoxes` | Hauteur max boîte | Lignes max est. | Taille (octets) | SHA-256 |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| 1 | `01-hub-methodo-light.png` | `390` | — | — | — | `194 050` | `b7e74c3e3d931368d49dfb365acfe51628ffd0a6acd604be30bd007b529143df` |
| 2 | `02-s4-worst-parallel-selection-light.png` | `390` | `0` | `44 px` | `2` | `107 201` | `083c025fc239830c4330b391d5cb9016868a2dca1f66c04bf19040278b3d1039` |
| 3 | `03-s4-worst-parallel-error-dark.png` | `390` | `0` | `44 px` | `2` | `168 422` | `9485c389b0688ff5cd6649d7423ac47290b151076543aee730af628287c7ffce` |
| 4 | `04-s4-step2-drawer-open-light.png` | `390` | `0` | `44 px` | `2` | `147 083` | `627a1c65316e9147f45ac52dd515888607a932fc4cb7daaf125baab649b3b561` |
| 5 | `05-s4-step2-verdict-breakdown-dark.png` | `390` | — | — | — | `203 710` | `169b5d419932c75d33ba8c5f4bc90f3e8f510d14094aee57328bbf6305401644` |
| 6 | `06-s4-session-summary-light.png` | `390` | — | — | — | `59 202` | `32b9872244af30ad237a0f00cbfa0471acaaf85bc62da661769fa6d7cc5e4a78` |
