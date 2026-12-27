# Audit QA hostile — LOT C-ESSENTIEL (Pont `السند` S1→S4 + Visuels S3 Étape 2 + `📎 ملفّ التمرين` S4)

**Date :** 2026-12-27  
**Posture :** Auditeur QA hostile + prof de SVT 3AS ONEC + élève sur mobile `390×844` RTL (Sombre & Clair)  
**Périmètre :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé dans le dépôt. Seul fichier écrit : `docs/verify-lotC.md`.

## Verdict tranché

**`PASS LOT C`**

Les **53 nouveaux `السند`** (`34` S2 + `11` S3 + `8` S1-Consigne) sont tous uniques, en Fusha scientifique ONEC 3AS stricte (`0` terme banni, `0` darija, `0` `<`/`>` nu, `0` spoil de conclusion ou valeur chiffrée). Les visuels S3 Étape 2 (`M2` dans ① et ②, `M3` ×2 en test unitaire/composant), le `السند والتعليمة` S4 Étape 1 et l'onglet `إجاباتي` enrichi (titre + 4 notions) sont vérifiés en DOM réel sans débordement (`scrollWidth = 390`) ni erreur runtime (`consoleErrors = []`, `pageErrors = []`). Les 5 commandes CI retournent `EXIT 0`.

---

## 1. Contre-scan statique indépendant & intégrité des sanctuaires

### Sanctuaires interdits (`git diff --name-only`)
- `src/components/bac/**` : **0** fichier modifié
- `src/components/SujetsOfficiels.tsx` : **intact**
- `src/components/Tadarobati.tsx` : **intact**
- `src/App.tsx` : **intact**
- `android/**` : **0** fichier modifié
- `storageRegistry.ts` : **intact**
- `src/data/bac/**` : **0** fichier modifié
- `src/data/enquetesBac.ts` : **intact**
- `src/components/ExamBlanc.tsx` : **intact**
- `src/components/methodologie/DefiChaineMecanismes.tsx` & `.test.tsx` : présents dans `git diff` **uniquement** suite au Lot B non commité avant le démarrage de Lot C (**non touchés par Lot C**).

### Scan exhaustif des 53 nouveaux `السند`

| Contrôle | Résultat | Statut |
| --- | --- | --- |
| Couverture S2 (`GRAPH_DEFIS` ×3 + `banque/squelette` ×31) | **34 / 34** | **PASS** |
| Couverture S3 (`DEFIS_PREUVE_DOC`) | **11 / 11** | **PASS** |
| Couverture S1-Consigne ciblés (`poches` ×2 + `banque` ×6) | **8 / 8** | **PASS** |
| Champs vides (`emptyHits`) | **0** | **PASS** |
| Doublons copiés-collés (`dupes`) | **0** | **PASS** |
| Termes bannis ONEC (`مختزل`, `تقتل`, `بقتل`, `السيالة العصبية`, `حشوة الميتوكوندري`, `حمض اللاكتيك`, `مباشرًة`, `يموت الإنزيم`, `حصريًا`) | **0** | **PASS** |
| Chevrons `<` ou `>` nus | **0** | **PASS** |
| Darija réelle (`غير` détecté 2× en Fusha standard : `غير أنّ`, `غير القابلة` = faux positifs) | **0** | **PASS** |
| `<BdiLtr>` contenant `ن` dans les fichiers Lot C | **0** | **PASS** |
| Résiduels `عين المصحّح` dans `ModuleTexteEtSchema.tsx` | **0** | **PASS** |

### Échantillon qualitatif relu (8 `sanad`, prof SVT 3AS ONEC)

| Groupe | ID | Appréciation pédagogique ONEC |
| --- | --- | --- |
| S1 | `poches-botox` | Pose le modèle (protéine bactérienne / transmission neuromusculaire) et le problème sans dévoiler le blocage de l'exocytose. **OK** |
| S1 | `u7-respiration-fermentation-comparaison` | Introduit la double voie métabolique de la levure selon O₂ sans chiffrer le rendement ATP. **OK** |
| S2 | `g-p53a` | Contexte Fusha précis (`P53A`, `NAD⁺`, stress oxydatif) sans révéler la forme de la courbe. **OK** |
| S2 | `u1-uridine-radioactive` | Introduit le rôle intermédiaire de `ARNm` et le protocole au marqueur radioactif sans spoiler la migration. **OK** |
| S2 | `u4-ltc-specificite-double` | Présente la double reconnaissance de `LTc` et l'essai de spécificité sans donner le verdict. **OK** |
| S2 | `u10-peridotite-water-melting` | Relie subduction, fusion partielle et rôle de l'eau sans anticiper l'abaissement de température. **OK** |
| S3 | `pd-u1-rifampicine` | Pose le contexte antibactérien et la mesure transcription/traduction sans nommer l'ARN polymérase. **OK** |
| S3 | `pd-u9-dorsale` | Introduit l'expansion océanique et l'étude des bandes magnétiques/âges des basaltes sans spoiler la symétrie. **OK** |

---

## 2. Vérifications DOM Live Playwright (`vite preview`, `390×844` RTL, Sombre & Clair)

Erreurs runtime : **`consoleErrors: []`**, **`pageErrors: []`** dans les deux thèmes.  
Débordement horizontal : **`scrollWidth = 390`** sur tous les écrans testés.

| Scénario | Sombre | Clair | Statut |
| --- | --- | --- | --- |
| **1. S1-Consigne** (banque) | `sanadVisible: true`, `collapsible: true`, `tokens: 20`, `sw: 390` | Identique (`sw: 390`) | **PASS** |
| **2. S2** (standard) | `sanadVisible: true`, `hasRealSanadInDrawer: true`, `sw: 390` | Identique (`sw: 390`) | **PASS** |
| **3. S3 Étape 1 (`M1`)** | `s3m1Sanad: true`, `s3m1Visuals: 2`, `sw: 390` | Identique (`sw: 390`) | **PASS** |
| **4a. S3 Étape 2 (`M2`)** | `s3m2VisualsStep1: 1` (dans ①), `s3m2VisualsStep2: 1` (dans ②), `sw: 390` | Identique (`sw: 390`) | **PASS** |
| **4b. S3 Étape 2 (`M3`)** | Non forcé en live (`methodo_rotation_v2` a tiré `M2` ; `s3m3Visuals: 0` car M3 non monté). **Prouvé à 2 visuels** dans `Station03Raisonnement.test.tsx` (`step2ModeOverride: 'm3'`). | Idem (couvert par Vitest) | **PASS (Vitest)** |
| **5. S4 Étape 1 & 2** (`SynthesePathB`) | `s4SanadVisible: true`, `s4AnswerCards: 5` (titre + 4 notions), `sw: 390` | Identique (`sw: 390`) | **PASS** |
| **6. S4 Banque** (`LegacyModuleTexteEtSchema`) | `opened: true`, `dossierBtn: true`, `dossierOpens: true`, `sw: 390` | Identique (`sw: 390`) | **PASS** |

---

## 3. Inspection visuelle des 4 captures (`screenshots/lotC-bridge/`)

| Capture | Constat (`390×844` RTL) |
| --- | --- |
| `01-s2-sanad-bridge-dark.png` | Carte `السند` propre et lisible au-dessus de la consigne et du graphe, bouton `إخفاء` clair, `ARNm` bien orienté en BiDi, zéro débordement. |
| `02-s3-step2-m2-with-visuals-dark.png` | `تذكير بالسند` compact replié en 1 ligne, bandeau `📎 افتح ملفّ التمرين` net, `visuelA` rendu directement au-dessus de `الشكل (أ)` dans la carte ①. |
| `03-s4-step1-sanad-visible-dark.png` | `السند والتعليمة` ouvert juste au-dessus de `EtapeSchemaBilan`, séparation visuelle claire, `ADN` / `ARNm` / `A-U` lisibles. |
| `04-s4-step2-dossier-answers-dark.png` | Tiroir `📎 ملفّ التمرين` ouvert sur `إجاباتي` : titre scientifique + 4 notions clés (`①`…`④`) propres et lisibles (`الصحيح المعتمد: ...`). |

---

## 4. Défauts résiduels

- **P0 :** Aucun.
- **P1 :** Aucun.
- **P2 (mineurs / non bloquants) :**
  1. Les 4 PNG de `screenshots/lotC-bridge/` ont été capturés visuellement en thème clair (le script initial avait écrit `bawsala_theme_v1` / `theme` au lieu de `design_theme`). Le DOM live Sombre & Clair a toutefois été vérifié dans la passe hostile.
  2. La clé `localStorage` utilisée dans le script live pour forcer `M3` en alternance n'a pas déclenché `M3` (la couverture `2` visuels en `M3` est confirmée par le test composant `Station03Raisonnement.test.tsx`).

---

## 5. Sorties des 5 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC=0`
2. `bunx eslint .` → `ESLINT=0`
3. `bun run verifier:mojibake` → `Scanned 590 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE=0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx src/utils/__tests__/garde-fous-anti-anxiete.test.ts` → `Test Files 22 passed (22)` · `Tests 324 passed (324)` (`VITEST=0`)
5. `bun scripts/verifier-hors-ligne.mjs` → `problèmes de cohérence: 0` · `échecs HTTP/type: 0` · `RÉSULTAT : OK` (`OFFLINE_EXIT=0`)

---

## 6. `git status --short`

```text
 M src/components/methodologie/DefiChaineMecanismes.test.tsx
 M src/components/methodologie/DefiChaineMecanismes.tsx
 M src/components/methodologie/EtapeCorrecteurAnalyse.tsx
 M src/components/methodologie/EtapeCorrecteurRaisonnement.tsx
 M src/components/methodologie/EtapeEquationRaisonnement.tsx
 M src/components/methodologie/EtapeLectureSanad.tsx
 M src/components/methodologie/EtapePreuveDoc.tsx
 M src/components/methodologie/EtapeTriAnalyse.tsx
 M src/components/methodologie/MethodeExpressPanel.tsx
 M src/components/methodologie/Module3Poches.tsx
 M src/components/methodologie/ModuleSquelette3Unites.test.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/components/methodologie/ModuleTexteEtSchema.tsx
 M src/components/methodologie/Station03Raisonnement.test.tsx
 M src/components/methodologie/Station04Synthese.test.tsx
 M src/components/methodologie/raisonnementEngine.ts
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
?? docs/audit-lotA-bridge-and-visuals.md
?? docs/verify-lotA.md
?? docs/verify-lotB.md
?? docs/verify-lotC.md
?? src/components/methodologie/SanadContextCard.tsx
?? src/components/methodologie/bridgeLotC.test.ts
```
