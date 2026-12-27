# Vérification hostile Read-Only — LOT A (`docs/verify-lotA.md`)

> **Mode** : LECTURE SEULE ABSOLUE sur `src/`, `public/`, `package.json`.  
> **Méthode** : (1) contre-scan statique indépendant Bun sur `BANQUE_UNITES` + toutes les banques autonomes ; (2) crawl DOM live Playwright (Chrome headless, `vite preview`, `390×844` RTL Sombre, `localStorage.kunz_theme = 'dark'`).

---

## 1. Verdict

**`ÉCARTS DÉTECTÉS` (mineur — comptable uniquement ; 100 % des constats fonctionnels, visuels et DOM sont CONFIRMÉS)**

### Vérification des effectifs statiques (contre-scan indépendant)
- `DEFIS_SANAD` : **110** (`0` `texteBrut` vide) — **CONFIRMÉ**
- `DEFIS_POCHES_V2` : **3** (`0` consigne vide) — **CONFIRMÉ**
- `GRAPH_DEFIS` : **3** (`0` consigne vide, `0` courbe vide) — **CONFIRMÉ**
- `DEFIS_PREUVE_DOC` : **11** (`0` `probleme` vide, `11/11` `visuelA`, `11/11` `visuelB`, **`0/11` `enquete.visuel`**) — **CONFIRMÉ**
- `ENQUETE_DEFIS` : **3** (`0` `probleme` vide, `3/3` `visuel`, **`0/3` `visuelB`**) — **CONFIRMÉ**
- `DEFIS_SYNTHESE` : **100** (`0` `introDebut` vide, `0` `consigneCourte` vide, `0` `titreScientifique` vide) — **CONFIRMÉ**
- `DEFIS_TEXTE_SCHEMA_V2` : **3** (`texte-albumine:texte`, `schema-atrazin:schema`, `correcteur-oxyfluorfen:correcteur`) — **CONFIRMÉ**
- `BANQUE_UNITES` (aplati, 11 unités, `99/99` IDs uniques, **0 chevauchement** avec les banques ci-dessus) :
  - `stylo` : **30** (`0` `probleme` vide, `30/30` `docA`+`docB`, `30/30` `visuel`, **`0/30` `visuelB`**) — **CONFIRMÉ**
  - `squelette` : **31** (`0` consigne vide, `0` courbe vide, **`0/31` champ `sanad`**) — **CONFIRMÉ**
  - `poches` : **19** (`0` consigne vide, **`6/19` citent doc/figure/tableau**) — **CONFIRMÉ**
  - `texte_schema` : **19** (`0` `requis` vide, `100 %` `correcteur`, `0/19` `visuel`) — **CONFIRMÉ**
- `CHAINES_MECANISMES` : **11** (`0` `question` vide) — **CONFIRMÉ**
- `ENQUETES_BAC` : **5** (`0` `situation` vide, `5/5` `doc1`+`doc2`, `5/5` `visuel`, **`0/5` `visuelB`**) — **CONFIRMÉ**

### Écarts exacts relevés dans `docs/audit-lotA-bridge-and-visuals.md`
1. **Total global sous-estimé (erreur d'addition)** : `audit-lotA-bridge-and-visuals.md` indique *« périmètre total audité = 294 instances / défis uniques »*. La somme réelle est **`348`** (`110 + 3 + 19 + 3 + 31 + 11 + 3 + 30 + 100 + 3 + 19 + 11 + 5 = 348`).
2. **Précision d'interface S4-Step1 (`DossierExerciceDrawer`)** : en live DOM, comme seul l'onglet `السند` est non vide, le tiroir `📎 ملفّ التمرين` s'affiche en **panneau unique sans barre d'onglets** (`single:السند`), et non sous forme d'onglet cliquable.
3. **Précision de routage S2 (parcours standard)** : lancé depuis `MethodeExpressPanel`, `ModuleSquelette3Unites` ne démarre pas sur `GRAPH_DEFIS` mais sur des défis de `BANQUE_UNITES` (`u1`, `u2`…). Cela ne change pas le diagnostic (`1` graphe visible, `0` champ `sanad`).

**Aucune omission** de défi à `0` visuel ou `1/2` visuel n'a été détectée : les 11 `DEFIS_PREUVE_DOC` (S3 Step 2 M2/M3), les 33 défis `S3-Banque` (`3 ENQUETE_DEFIS + 30 banque/stylo`) et les 5 `ENQUETES_BAC` sont tous exactement recensés.

---

## 2. Tableau des mesures DOM Live Playwright (`vite preview`, `390×844` RTL Sombre)

| Écran | Visuels sur écran | Bouton `📎` + onglets | `السند` visible sur écran ? | Cohérent avec Lot A ? |
|---|---|---|---|---|
| **S2 — M1** (`ModuleSquelette3Unites`) | **`1`** (`squelette-graphe`) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`) | **Non** (`consigne` courte seule : `حلّل تطوّر كمية الإشعاع...`) | **Oui** |
| **S2 — M2** (`ModuleSquelette3Unites`) | **`1`** (`squelette-graphe`) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`) *(avant étape ①/②)* | **Non** (`consigne` courte seule : `قارن نسبة النشاط...`) | **Oui** |
| **S3 — Étape 1 (`M1`)** (`EtapePreuveDoc`) | **`2`** (`document-svt-visuel` × 2 : A + B) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`) | **Non** (`المشكل العلمي` seul) | **Oui** |
| **S3 — Étape 2 (`M2`)** (`EtapeEquationRaisonnement`) | **`0`** (**disparition confirmée**) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`, `dossier-tab-answers:إجاباتي`) | **Non** (`المشكل العلمي` seul) | **Oui (P0 confirmé)** |
| **S3 — Étape 2 (`M3`)** (`EtapeCorrecteurRaisonnement`) | **`0`** (**disparition confirmée**) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`, `dossier-tab-answers:إجاباتي`) | **Non** (`المشكل العلمي` seul) | **Oui (P0 confirmé)** |
| **S3 — Mode Banque (`stylo`)** (`BanqueUnitesPanel`) | **`1`** (`document-svt-visuel` × 1 : A seul, 0 B) | **Oui** (`dossier-tab-sanad:السند`, `dossier-tab-docs:الوثائق`) | **Non** (`المشكل العلمي` seul) | **Oui (P1 confirmé)** |
| **S4 — Étape 1 (`SynthesePathB`)** (`EtapeSchemaBilan`) | `schema-bilan-stage: 1` (`document-svt-visuel: 0`) | **Oui** (panneau unique `single:السند`, pas d'onglets) | **Non** (caché dans `📎`, saute direct à `أكمل الخانات الأربع`) | **Oui (P0 confirmé)** |
| **S4 — Mode Banque (`texte_schema`)** (`BanqueUnitesPanel`) | **`0`** (`ts-schema-apercu: 0`, `document-svt-visuel: 0`) | **Non** (`dossier-exercice-btn` absent) | **Non** (`المطلوب:` générique seul) | **Oui** |

---

## 3. Top 5 des chantiers Lot C à plus fort impact élève (priorisés pour le 5 janvier)

1. **[P0 · Code-only · ~20 min]** Réafficher `visuelA` et `visuelB` (déjà en mémoire dans `ModuleStyloRouge.tsx` !) sur l’écran principal de **S3 Étape 2 (`M2` + `M3`)** — corrige **11 défis / 22 écrans** immédiatement.
2. **[P0 · Code-only · ~15 min]** Sortir `defi.texte.introDebut` + `defi.texte.consigneCourte` du tiroir `📎` pour afficher un bandeau `السند` compact au-dessus du schéma en **S4 Étape 1 (`SynthesePathB`)** — corrige **100 défis** immédiatement.
3. **[P0 · Code-only · ~20 min]** Enrichir l’onglet `إجاباتي` du tiroir `📎` en **S4 Étape 2** (afficher les 4 notions du schéma en plus du titre) et ajouter le bouton `📎 ملفّ التمرين` dans **`LegacyModuleTexteEtSchema` (S4-Banque, 22 défis)**.
4. **[P1 · Données · visuels]** Créer les **`visuelB`** manquants pour **`S3-Banque` (33 défis : 3 `ENQUETE_DEFIS` + 30 `banque/stylo`)** et **`ExamBlanc` (4 `ENQUETES_BAC` P1)** afin de ne plus jamais avoir `1` visuel sur `2`.
5. **[P1 · Données · `السند`]** Ajouter un champ `sanad` court (2–3 phrases) en **S2 (`34` défis : 3 `GRAPH_DEFIS` + 31 `banque/squelette`)** puis en **S3 (`44` défis : 11 `DEFIS_PREUVE_DOC` en priorité, puis 33 banque)** et un contexte d'amorce sur les **8 défis `S1-Consigne`** qui citent un document absent.

---

## 4. Preuve d’intégrité du dépôt (`git status --short`)

```text
?? docs/audit-lotA-bridge-and-visuals.md
?? docs/verify-lotA.md
```

**0 modification** dans `src/`, `public/`, `package.json`. Tous les scripts temporaires ont été supprimés.
