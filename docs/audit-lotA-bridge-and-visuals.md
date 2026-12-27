# Audit LOT A — Pont `السند` + Visuels manquants + `📎 ملفّ التمرين`

> **Mode** : LECTURE SEULE ABSOLUE sur `src/`, `public/`, `package.json`.  
> **Méthode** : inspection directe des composants React (`src/components/`) + analyse statique exhaustive par script Bun sur **100 % des défis** (`DEFIS_SANAD`, `DEFIS_POCHES_V2`, `GRAPH_DEFIS`, `DEFIS_PREUVE_DOC`, `ENQUETE_DEFIS`, `DEFIS_SYNTHESE`, `DEFIS_TEXTE_SCHEMA_V2`, `BANQUE` 99 défis, `CHAINES_MECANISMES`, `ENQUETES_BAC`).  
> **Posture** : auditeur pédagogique SVT (ONEC 3AS) + ingénieur QA hostile.

---

## 1. Matrice de synthèse globale

| Écran | Nb défis | `السند` visible sur l'écran ? | Visuel visible sur l'écran ? (A / B / 0) | Bouton `📎 ملفّ التمرين` ? (onglets) | Verdict |
|---|---:|---|---|---|---|
| **S1-Sanad** (`EtapeLectureSanad`) | 110 (`DEFIS_SANAD`) | **Oui** (`texteBrut`, 222–301 car., moy. 266.5) | 0 (volontaire) | Non | **`NON REQUIS (NORMAL ONEC)`** — lecture du `السند` avant les documents. |
| **S1-Consigne** (`Module3Poches` — consigne) | 3 (`DEFIS_POCHES_V2`) + 19 (`banque/poches`) = **22** | **Non** (`consigne` seule ; 2/3 V2 + 6/19 banque citent `الوثيقة`/`الشكل`/`الجدول` sans contexte) | 0 | Non | **`MANQUE RÉEL — السند REQUIS`** (8/22 défis citent un doc absent) · **`NON REQUIS`** pour les 14 autres (drill pur sur verbe/structure). |
| **S2-M1** (`EtapeTriAnalyse`) | 3 (`GRAPH_DEFIS`) + 31 (`banque/squelette`) = **34** | **Partiel / Non** (`consigne` courte 39–76 car., 0 champ `sanad`) | **Oui (A)** (`CourbeInteractive`, 34/34 avec `courbeValeurs` > 0) | Oui (`السند` synthétique = `uniteLabel: consigne`, `الوثائق` = graphe) ; `إجاباتي` vide | **`MANQUE RÉEL — السند REQUIS`** (contexte expérimental absent avant le graphe). |
| **S2-M2** (`ModuleSquelette3Unites` — construire) | 3 (`GRAPH_DEFIS`) + 31 (`banque/squelette`) = **34** | **Partiel / Non** (`consigne` courte 39–76 car., 0 champ `sanad`) | **Oui (A)** (`CourbeInteractive`, 34/34) | Oui (`السند` = `uniteLabel: consigne`, `الوثائق` = graphe, `إجاباتي` = étapes ①/② remplies) | **`MANQUE RÉEL — السند REQUIS`** (contexte expérimental de 2–3 phrases absent). |
| **S2-M3** (`EtapeCorrecteurAnalyse`) | 3 (`GRAPH_DEFIS`) + 31 (`banque/squelette`) = **34** | **Partiel / Non** (`consigne` courte 39–76 car., 0 champ `sanad`) | **Oui (A)** (`CourbeInteractive`, 34/34) | Oui (`السند` = `uniteLabel: consigne`, `الوثائق` = graphe) ; `إجاباتي` vide | **`MANQUE RÉEL — السند REQUIS`**. |
| **S3-Step1** (`EtapePreuveDoc`, M1) | 11 (`DEFIS_PREUVE_DOC`) | **Non** (`probleme` seul, 47–71 car., moy. 60.5 ; 0 champ `sanad`) | **Oui (A + B)** (`11/11` affichent `visuelA` ET `visuelB`) | Oui (`السند` = `probleme` seul, `الوثائق` = A+B + texte, `إجاباتي` vide) | **`MANQUE RÉEL — السند REQUIS`** (pas de mise en situation avant `الشكل أ/ب`). Visuels OK. |
| **S3-Step2-M2** (`EtapeEquationRaisonnement` std) | 11 (`DEFIS_PREUVE_DOC`) | **Non** (`probleme` seul, 47–71 car.) | **0** (`enquete.visuel` est `NONE` sur **11/11**, alors que `visuelA`/`visuelB` existent dans `preuveDocDefis.ts` !) | Oui (`السند` = `probleme`, `الوثائق` = A+B + texte, `إجاباتي` = preuves Step 1) | **`MANQUE RÉEL — VISUEL REQUIS` (P0)** (réafficher A+B existants) + **`MANQUE RÉEL — السند REQUIS`**. |
| **S3-Step2-M3** (`EtapeCorrecteurRaisonnement` std) | 11 (`DEFIS_PREUVE_DOC`) | **Non** (`probleme` seul, 47–71 car.) | **0** (seul `DocConditionsCard` texte est rendu, ni `visuelA` ni `visuelB` !) | Oui (`السند` = `probleme`, `الوثائق` = A+B + texte, `إجاباتي` = preuves Step 1) | **`MANQUE RÉEL — VISUEL REQUIS` (P0)** (réafficher A+B existants) + **`MANQUE RÉEL — السند REQUIS`**. |
| **S3-Banque** (`ModuleStyloRouge` mode banque) | 3 (`ENQUETE_DEFIS`) + 30 (`banque/stylo`) = **33** | **Non** (`probleme` seul, 50–148 car. ; 0 champ `sanad`) | **A seul (33/33)** · **B absent (0/33)** | Oui (`السند` = `probleme`, `الوثائق` = `visuelA` + texte A/B ; pas de `visuelB`, pas d'`إجاباتي`) | **`MANQUE RÉEL — VISUEL REQUIS` (P1)** (`visuelB` manquant sur 33/33) + **`MANQUE RÉEL — السند REQUIS`**. |
| **S4-Step1** (`SynthesePathB` / `EtapeSchemaBilan`) | 100 (`DEFIS_SYNTHESE`) | **Non (caché)** (`introDebut` + `consigneCourte` existent, 175–247 car., mais **uniquement** dans le tiroir `📎` !) | Schéma interactif (`parallel`/`compartments`) ; 4/100 citent une expérience classique (`أنفينسن`, `هيل`, `أنجلمان`, `البيريدوتيت`) | Oui (`السند` = `introDebut + consigneCourte`, **pas** d'onglet `الوثائق` ni `إجاباتي`) | **`MANQUE RÉEL — السند REQUIS` (P0)** (déjà en base, juste caché !). |
| **S4-Step2** (`SynthesePathB` / `EtapeTexteScientifique`) | 100 (`DEFIS_SYNTHESE`) | **Oui** (`consigneCourte` 72–109 car. + `introDebut` 91–153 car. affichés) | Rappel repliable du schéma officiel (`راجع المخطّط الصحيح`) | Oui (`السند` = `introDebut + consigneCourte`, `الوثائق` = schéma officiel, `إجاباتي` = **titre seul**, sans les puces de l'élève) | **`MANQUE RÉEL — TIROIR 📎 ملفّ التمرين INCOMPLET/ABSENT`** (onglet `إجاباتي` ne reflète que le titre officiel). |
| **S4-Banque** (`LegacyModuleTexteEtSchema`) | 3 (`DEFIS_TEXTE_SCHEMA_V2`) + 19 (`banque/texte_schema`) = **22** | **Non** (`requis` seul : 84–116 car., 0 `sanad`) | **1/22** (`schema-atrazin` → `SchemaApercu`) · **0** sur 21/22 (1 texte + 20 `correcteur`) | **Non** (aucun `DossierExerciceDrawer`) | **`MANQUE RÉEL — TIROIR 📎 ملفّ التمرين INCOMPLET/ABSENT`** + `NON REQUIS (NORMAL ONEC)` pour les visuels sur `texte`/`correcteur` (استرجاع المعارف). |
| **Rettab-Aliya** (`DefiChaineMecanismes`) | 11 (`CHAINES_MECANISMES`) | Question 1 ligne (41–67 car., moy. 52.2), 0 `sanad` | 0 (cartes textuelles à ordonner) | **Non** (et n'utilise pas `FocusShell`) | **`NON REQUIS (NORMAL ONEC)`** pour le visuel (mécanisme en 4 étapes) ; amélioration UX possible (`FocusShell`). |
| **ExamBlanc** (`ExamBlanc` — Partie 2) | 5 (`ENQUETES_BAC`) | **Oui** (`situation`, 55–109 car.) | **A seul (5/5)** · **B absent (0/5)** (`doc1` et `doc2` présents en texte) | **Non** (tout est affiché en ligne au-dessus des étapes) | **`MANQUE RÉEL — VISUEL REQUIS` (P1)** (5/5 n'ont qu'un seul visuel pour 2 documents `doc1`/`doc2`). |

### Compteurs exacts de manques réels (périmètre total audité = 294 instances / défis uniques)
- **Défis sans visuel alors qu'il existe déjà en base (`S3-Step2-M2` + `S3-Step2-M3`)** : **11 défis** (× 2 écrans = **22 écrans** impactés, P0 — quick win code-only).
- **Défis avec 1 seul visuel sur 2 (`visuelA` sans `visuelB`)** : **38 défis** (`3 ENQUETE_DEFIS` + `30 banque/stylo` + `5 ENQUETES_BAC`, P1).
- **Défis avec `السند` déjà présent mais caché à l'écran (`S4-Step1`)** : **100 défis** (P0 — quick win code-only).
- **Défis citant un document/tableau absent sans `السند` (`S1-Consigne`)** : **8 défis** (`2 DEFIS_POCHES_V2` + `6 banque/poches`, P1).
- **Défis sans champ `السند` réel (uniquement `consigne` ou `probleme` court)** : **34 `squelette`** (3 `GRAPH_DEFIS` + 31 banque) + **44 `stylo`/`preuveDoc`** (11 `DEFIS_PREUVE_DOC` + 3 `ENQUETE_DEFIS` + 30 banque).
- **Écrans sans `📎 ملفّ التمرين` (`S4-Banque`)** : **22 défis** (`3 V2` + `19 banque/texte_schema`), plus **onglet `إجاباتي` incomplet/vide** sur `S2-M1`, `S2-M3`, `S4-Step2`.

---

## 2. Liste exhaustive des défis sans visuel ou avec 1 seul visuel sur 2 (`docA` sans `docB`)

### 2A. Station 3 — Parcours standard Étape 2 (`M2` et `M3`) : **0 visuel à l'écran (P0)**
Tous les `11` défis de `DEFIS_PREUVE_DOC` possèdent bien `visuelA` et `visuelB` via `getVisuelPreuveDoc` / `getVisuelPreuveDocB`, **mais** :
- `ModuleStyloRouge.tsx` ne passe **pas** `visuelA` / `visuelB` à `EtapeEquationRaisonnement` (M2) : `eq.visuel` vaut `undefined` car `enquete.visuel` est `NONE` pour les 11 défis.
- `EtapeCorrecteurRaisonnement` (M3) ne rend aucun `DocumentSvtVisuel`, uniquement le texte `DocConditionsCard`.

| Module | ID | Unité | Docs cités | Visuel(s) actuel(s) à l'écran (Step 2) | Visuel manquant exact (déjà en base !) | Priorité |
|---|---|---|---|---|---|---|
| S3-Step2 (M2/M3) | `pd-u1-rifampicine` | `u1` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: barres` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u2-hbs` | `u2` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: tableau` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u3-inhibiteur` | `u3` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: courbe` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u4-pd1` | `u4` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: barres` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u5-gaba` | `u5` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: courbe` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u6-dcmu` | `u6` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: courbe` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u7-cyanure` | `u7` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: courbe` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u8-bilan-energetique` | `u8` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: barres` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u9-dorsale` | `u9` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: couches_bandes` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u10-gutenberg` | `u10` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: courbe` + `visuelB: tableau` | **P0** |
| S3-Step2 (M2/M3) | `pd-u11-ophiolite` | `u11` | `docA`, `docB` | 0 (Step 1 affiche A+B) | `visuelA: couches_bandes` + `visuelB: barres` | **P0** |

### 2B. Station 3 — Mode Banque (`ENQUETE_DEFIS` + `banque/stylo`) : **1 seul visuel sur 2 (`visuelA` sans `visuelB`, 33/33, P1)**

| Module | ID | Unité | Docs cités | Visuel(s) actuel(s) | Visuel manquant exact | Priorité |
|---|---|---|---|---|---|---|
| S3-Banque (`ENQUETE_DEFIS`) | `enquete-tetracycline` | `u1` | `docA`, `docB` | `visuelA: barres` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`ENQUETE_DEFIS`) | `enquete-ache` | `u5` | `docA`, `docB` | `visuelA: courbe` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`ENQUETE_DEFIS`) | `enquete-atv` | `u4` | `docA`, `docB` | `visuelA: barres` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u1-stop-mutation` | `u1` | `docA`, `docB` | `visuelA: barres` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u1-rifampicine-transcription` | `u1` | `docA`, `docB` | `visuelA: barres` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u2-hbs-drepanocytose` | `u2` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u2-cysteine-serine-pont` | `u2` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u2-ph-liaisons-ioniques` | `u2` | `docA`, `docB` | `visuelA: barres` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u3-inhibiteur-competitif` | `u3` | `docA`, `docB` | `visuelA: courbe` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u3-inhibiteur-noncompetitif` | `u3` | `docA`, `docB` | `visuelA: courbe` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u3-mutation-site-catalytique` | `u3` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u4-marbrook-cooperation` | `u4` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u4-anti-pd1-cancer` | `u4` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u5-integration-gaba` | `u5` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u5-cocaine-dopamine` | `u5` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u6-couplage-nadp` | `u6` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u6-dcmu-psii-bloque` | `u6` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u6-jagendorf-atp-obscurite` | `u6` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u7-cyanure-mitochondrie` | `u7` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u7-dnp-decouplant` | `u7` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u7-oligomycine-atp-synthase` | `u7` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u8-atp-intermediaire` | `u8` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u8-atp-hydrolyse-biosynthese` | `u8` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u8-atp-synthase-commune` | `u8` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u9-dorsale-magnetisme` | `u9` | `docA`, `docB` | `visuelA: couches_bandes` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u9-lvz-lithosphere` | `u9` | `docA`, `docB` | `visuelA: courbe` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u9-paleomag-apparent-pole` | `u9` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u10-magmatisme-subduction` | `u10` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u10-tectonic-balance-size` | `u10` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u10-eclogite-slab-pull` | `u10` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u11-convection-plaques` | `u11` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u11-tomographie-convection` | `u11` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |
| S3-Banque (`stylo`) | `u11-conduction-convection` | `u11` | `docA`, `docB` | `visuelA: tableau` | `visuelB` pour `الشكل (ب)` | **P1** |

### 2C. `ExamBlanc` (`ENQUETES_BAC`) : **1 seul visuel pour 2 documents (`5/5`, P1)**

| Module | ID | Unité | Docs cités | Visuel(s) actuel(s) | Visuel manquant exact | Priorité |
|---|---|---|---|---|---|---|
| ExamBlanc | `u6-origine-o2` | `u6` | `doc1`, `doc2` | `visuel: tableau` (synthèse des 2) | `visuelB` distinct pour `doc2` (Ruben & Kamen) | **P2** |
| ExamBlanc | `u1-alpha-amanitine` | `u1` | `doc1`, `doc2` | `visuel: barres` | `visuelB` pour `doc2` | **P1** |
| ExamBlanc | `u3-ph-site-actif` | `u3` | `doc1`, `doc2` | `visuel: barres` | `visuelB` pour `doc2` | **P1** |
| ExamBlanc | `u4-cooperation-il2` | `u4` | `doc1`, `doc2` | `visuel: barres` | `visuelB` pour `doc2` | **P1** |
| ExamBlanc | `u5-synapse-gaba` | `u5` | `doc1`, `doc2` | `visuel: courbe` | `visuelB` pour `doc2` | **P1** |

### 2D. Station 1 (`S1-Consigne`) — défis citant un document absent (contexte seul, **non** un bug SVG)
Conformément à la classification ONEC, en Station 1 on entraîne le surlignage de la consigne. Toutefois, **8/22** défis mentionnent un document ou un tableau précis (`الوثيقة (1)` / `الوثيقة (2)` / `الشكلين (أ) و(ب)` / `الجدول`) sans `سند` d'introduction :
- `DEFIS_POCHES_V2` (**2/3**) : `poches-botox` (`u5`), `poches-ltc` (`u4`).
- `banque/poches` (**6/19**) : `u2-uree-mercaptoethanol` (`u2`), `u4-reponse-secondaire-memoire` (`u4`), `u5-morphine-douleur` (`u5`), `u7-respiration-fermentation-comparaison` (`u7`), `u9-expansion-atlantique` (`u9`), `u11-flux-geothermique` (`u11`).

### 2E. Station 4 (`S4-Banque` — `LegacyModuleTexteEtSchema`) : **22 défis**
- **1** défi `schema` (`schema-atrazin`, `u6`) : affiche `<SchemaApercu choix={choix} />`.
- **1** défi `texte` (`texte-albumine`, `u2`) et **20** défis `correcteur` (`correcteur-oxyfluorfen` + 19 `banque/texte_schema`) : **0 visuel** — classé **`NON REQUIS (NORMAL ONEC)`** (exercice de rédaction/correction textuelle, pas d'exploitation de courbes expérimentales).

---

## 3. Audit du pont `السند` (`S1 → S2 → S3 → S4`)

| Station / Dataset | Nb défis | Champ `السند` dédié ? | Champ texte existant réutilisable | Longueur (min / moy / max car.) | Verdict pont `السند` |
|---|---:|---|---|---|---|
| **S1 `DEFIS_SANAD`** | 110 | Oui (`texteBrut`) | `texteBrut` | **222 / 266.5 / 301** (0 court) | **Solide** — référence pédagogique de l'app. |
| **S1 `DEFIS_POCHES_V2`** | 3 | Non | `consigneContinue` | 103 / 121.3 / 131 | `2/3` citent un doc absent. |
| **S1 `banque/poches`** | 19 | Non | `consigneContinue` | 112 / 188.2 / 265 | `6/19` citent un doc/tableau absent. |
| **S2 `GRAPH_DEFIS`** | 3 | Non | `consigne` | **42 / 49.7 / 56** | **Insuffisant** — phrase d'ordre sèche, pas de contexte expérimental (2–3 phrases). |
| **S2 `banque/squelette`** | 31 | Non | `consigne` | **39 / 60.9 / 76** | **Insuffisant** — même constat (31/31). |
| **S3 `DEFIS_PREUVE_DOC`** | 11 | Non | `probleme` | **47 / 60.5 / 71** | **Insuffisant** — une question ne remplace pas un `السند` posant le modèle expérimental. |
| **S3 `ENQUETE_DEFIS`** | 3 | Non | `probleme` | **52 / 84.3 / 148** | **Insuffisant** (`enquete-atv` = 148 car. plus riche ; les 2 autres = 52–53 car.). |
| **S3 `banque/stylo`** | 30 | Non | `probleme` | **50 / 68.6 / 111** | **Insuffisant** — pas de contexte expérimental avant `الشكل (أ)`. |
| **S4 `DEFIS_SYNTHESE`** | 100 | Oui (`texte.introDebut` + `texte.consigneCourte`) | `introDebut` + `consigneCourte` | `introDebut`: **91 / 120.3 / 153** · `consigneCourte`: **72 / 90.8 / 109** · combiné: **175 / 212.2 / 247** (0 court !) | **Données prêtes à 100 %** — mais **cachées dans le tiroir `📎` en Étape 1** ! 4/100 citent une expérience classique (`syn-u2-anfinsen`, `syn-u6-photolyse-hill`, `syn-u6-spectre-absorption`, `syn-u9-fusion-partielle-geotherme`). |
| **S4 `DEFIS_TEXTE_SCHEMA_V2`** | 3 | Non | `requis` | 84 / 104.0 / 116 | Concis, acceptable pour Exercice 1 (`استرجاع المعارف`). |
| **S4 `banque/texte_schema`** | 19 | Non | `requis` | 112 / 112.0 / 112 (gabarit identique) | Consigne générique identique sur 19/19 `correcteur`. |
| **Sat `CHAINES_MECANISMES`** | 11 | Non | `question` | 41 / 52.2 / 67 | **Acceptable** (`NON REQUIS` pour un long `سند`). |
| **Sat `ENQUETES_BAC`** | 5 | Oui (`situation`) | `situation` | **55 / 86.2 / 109** | **Présent et affiché** au-dessus de `doc1`/`doc2`. |

**Observation majeure :** le pont `السند` se casse **dès la Station 2** : S1 entraîne longuement l'élève à lire un `texteBrut` de ~266 car., puis S2 et S3 la lâchent sans `سند` (seulement une `consigne` de 50–68 car.), et S4 possède un excellent `introDebut + consigneCourte` (~212 car.) sur **100/100** défis mais le cache dans le tiroir en Étape 1 !

---

## 4. Audit du bouton coin `📎 ملفّ التمرين`

| Écran | Présent ? | Onglet `السند` | Onglet `الوثائق` | Onglet `إجاباتي` | Ce qui manque pour ne jamais bloquer l'élève |
|---|---|---|---|---|---|
| **S1-Sanad** | Non | N/A (déjà affiché) | N/A | N/A | Rien (`NON REQUIS`). |
| **S1-Consigne** | Non | Absent | Absent | Absent | Optionnel : court bandeau de contexte pour les 8 défis citant un document. |
| **S2-M1 (`tri`)** | **Oui** | `uniteLabel: consigne` (pas de vrai `سند`) | `CourbeInteractive` | **Absent** (vide) | Un vrai `السند` (2–3 phrases). |
| **S2-M2 (`construire`)** | **Oui** | `uniteLabel: consigne` (pas de vrai `سند`) | `CourbeInteractive` | Étapes ① et ② remplies | Un vrai `السند` (2–3 phrases). |
| **S2-M3 (`correcteur`)** | **Oui** | `uniteLabel: consigne` (pas de vrai `سند`) | `CourbeInteractive` | **Absent** (vide) | Un vrai `السند` (2–3 phrases). |
| **S3-Step1 (`M1`)** | **Oui** | `probleme` seul (pas de vrai `سند`) | `visuelA` + `visuelB` + `docA`/`docB` | **Absent** (vide) | Un vrai `السند` avant `docA`/`docB`. |
| **S3-Step2 (`M2`/`M3`)** | **Oui** | `probleme` seul | `visuelA` + `visuelB` + `docA`/`docB` | Preuves validées Step 1 | Vrai `السند` + **surtout** afficher `visuelA`/`visuelB` directement sur l'écran ! |
| **S3-Banque** | **Oui** | `probleme` seul | `visuelA` + `docA`/`docB` (**pas de `visuelB`**) | **Absent** | `visuelB` + vrai `السند`. |
| **S4-Step1** | **Oui** | `introDebut + consigneCourte` | **Absent** | **Absent** | Afficher `introDebut + consigneCourte` **au-dessus du schéma** (pas caché dans `📎`). |
| **S4-Step2** | **Oui** | `introDebut + consigneCourte` | Schéma officiel (`EtapeSchemaBilan` read-only) | **Titre officiel seul** (pas les puces placées par l'élève) | Afficher les **4 choix/réponses de l'élève** (ou corrigés) en plus du titre. |
| **S4-Banque** | **Non** | Absent | Absent | Absent | Ajouter `DossierExerciceDrawer` minimal (`requis` + `SchemaApercu` si `schema-atrazin`). |
| **Rettab-Aliya** | **Non** | Absent | Absent | Absent | Optionnel (`FocusShell` pour homogénéiser la navigation). |
| **ExamBlanc** | **Non** | Déjà en ligne (`situation`) | Déjà en ligne (`visuel` + `doc1`/`doc2`) | N/A | Ajouter un second visuel (`visuelB`) pour `doc2`. |

---

## 5. Plan d'action minimal chiffré pour Lot C

### A. Quick wins code-only (**0 réécriture massive de données**)
1. **S4-Step1 (`EtapeSchemaBilan.tsx` / `ModuleTexteEtSchema.tsx`)** — **impact : 100 défis (`DEFIS_SYNTHESE`)**  
   Afficher directement au-dessus du schéma un bandeau compact `السند` réutilisant `defi.texte.introDebut` + `defi.texte.consigneCourte` (déjà présents et calibrés à 175–247 car.).
2. **S3-Step2-M2 (`ModuleStyloRouge.tsx` → `EtapeEquationRaisonnement.tsx`)** — **impact : 11 défis (100 % du parcours standard M2)**  
   Passer `activeVisuel` **et** `activeVisuelB` (déjà chargés par `ModuleStyloRouge` pour le tiroir `📎` !) à `EtapeEquationRaisonnement` et les afficher dans les cartes `الشكل (أ)` / `الشكل (ب)`.
3. **S3-Step2-M3 (`ModuleStyloRouge.tsx` → `EtapeCorrecteurRaisonnement.tsx`)** — **impact : 11 défis (100 % du parcours standard M3)**  
   Passer et afficher `visuelA` et `visuelB` dans le bloc dépliable `الشكل (أ) والشكل (ب)` au-dessus de `DocConditionsCard`.
4. **S4-Step2 (`ModuleTexteEtSchema.tsx`)** — **impact : 100 défis**  
   Enrichir `reponsesValidees` du tiroir `📎 ملفّ التمرين` avec les 4 valeurs du schéma placées/validées en Étape 1 (et pas seulement le titre scientifique).
5. **S4-Banque (`LegacyModuleTexteEtSchema`)** — **impact : 22 défis**  
   Ajouter le bouton `📎 ملفّ التمرين` dans l'en-tête (`requis` + rappel visuel si `isAtrazineSchema`).

### B. Ajouts de données / visuels ciblés (priorisés P0 → P1 → P2)
1. **P1 — `visuelB` manquants en S3-Banque** : **33 `DocumentSvtSpec`** à créer (`3 ENQUETE_DEFIS` + `30 banque/stylo`) pour couvrir `الشكل (ب)` au lieu du seul `visuelA`.
2. **P1 — `visuelB` manquants dans `ExamBlanc`** : **4 à 5 `DocumentSvtSpec`** à créer (`u1-alpha-amanitine`, `u3-ph-site-actif`, `u4-cooperation-il2`, `u5-synapse-gaba` en P1 ; `u6-origine-o2` en P2 car le tableau couvre déjà les 2 expériences).
3. **P1 — `سند` courts (2–3 phrases) en S2 (`GRAPH_DEFIS` + `banque/squelette`)** : **34 `سند`** courts à ajouter (champ `sanad?: string` réutilisé à l'écran et dans le tiroir `📎`).
4. **P1 — `سند` courts en S3 (`DEFIS_PREUVE_DOC` + `ENQUETE_DEFIS` + `banque/stylo`)** : **44 `سند`** courts (11 `DEFIS_PREUVE_DOC` d'abord en priorité haute, puis 3 `ENQUETE_DEFIS`, puis 30 `banque/stylo`).
5. **P2 — `سند` d'amorce en S1-Consigne** : **8 contextes courts** pour les seuls défis qui citent explicitement un document/tableau (`poches-botox`, `poches-ltc` + 6 `banque/poches`).
