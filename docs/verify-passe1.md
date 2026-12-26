# Vérification Indépendante Read-Only — Passe 1 (S1 + S2 + Dark Mode + BiDi)

**Date :** 2026-12-26  
**Contrainte :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro `git commit`, zéro script temporaire laissé.

---

## 1. Verdict final

> **VERDICT : `FAIL`** *(0 `P0 Bloquant`, **1 `P1 Important` découvert en parcours hostile live**, et **5 `P2 Cosmétique / BiDi`** repérés sur les PNG de `screenshots/passe1-fix/`).*

Les deux corrections principales de la Passe 1 sont **validées** :
- Le blocage CTA de **Station 2** à l'étape 1 est **résolu** (`تحقّق` bascule bien sur `التحدّي التالي ←` même avec erreurs, et avance de l'Étape 1 → Étape 2 → Étape 3 sans blocage).
- Le score contradictoire `· 0.25 ن`, la carte dupliquée `هكذا تضمن فهم التعليمة في 30 ثانية` et la revanche forcée `ابدأ جولة الثأر` de **Station 1** sont **supprimés**.
- **0 classe sombre discordante** (`dark:bg-slate-9*`, `dark:bg-indigo-950`, `dark:bg-blue-950`, `dark:bg-purple-950`) ne subsiste dans `src/components/methodologie/*.tsx`.

---

## 2. Liste numérotée des bugs résiduels

### `P0 Bloquant`
- *Aucun (`0`).*

### `P1 Important`
1. **Station 2 saute l'écran de fin `module-squelette-done` depuis le Hub (`src/components/methodologie/ModuleSquelette3Unites.tsx:94`)** :
   - `const modeBanque = Boolean(customDefis?.length);` évalue à `true` même quand le Hub lance une session normale de **3 défis** via `customDefis={getBatch('squelette')}` (`MethodeExpressPanel.tsx`).
   - Résultat constaté en parcours hostile live : après soumission de l'Étape 3 (`correcteur`) et clic sur `إنهاء المحطّة ←`, `suivant()` appelle `onExitCustom()` et renvoie directement au Hub au lieu d'afficher `module-squelette-done` (avec score final + CTA `طبّق الآن على باك 2026` / `المحطّة التالية`).
   - **Correctif recommandé (1 ligne) :** aligner sur `Module3Poches.tsx` → `const modeBanque = Boolean(customDefis && customDefis.length === 1);`.

### `P2 Cosmétique / BiDi`
2. **Inversion RTL des scores `X / Y` dans `EtapeTriAnalyse.tsx` (`03-s2-step1-to-step2-unblocked-dark.png`)** : `علامتك: 0.50 / 1.00` s'affiche visuellement `1.00 / 0.50` faute d'encapsulation `<BdiLtr>` autour du ratio, et les sous-scores affichent `ن 0.00` / `ن 0.25+`.
3. **Symbole `ن` inclus dans `<BdiLtr>` dans `Module3Poches.tsx` (`02-s1-consigne-verdict-dark.png`)** : les lignes du barème affichent `ن 0.25+` / `ن 0.25-` au lieu de `+0.25 ن` / `−0.25 ن` (car `ن` doit rester *en dehors* du `<bdi dir="ltr">`).
4. **Badge rouge barré un peu serré sur `02-s1-consigne-verdict-dark.png`** : sur le mot en trop `بين −0.25`, `line-through` traverse la pilule entière et rend la lecture un peu dense.
5. **En-tête `سلم التنقيط الصارم` sur `01-s1-xray-dark-readable.png`** : vérifier la direction effective de `<BdiLtr>` (`0.25 / 1.00 ن` apparaît visuellement `1.00 / 0.25 ن` sur la capture).
6. **`µmol·L⁻¹` absent de la planche `05-bidi-and-v5-fixes-dark.png`** : vérifié par test unitaire (`DocumentSvtVisuel.test.tsx`), mais non photographié sur la planche `05`. *(Tous les autres tokens de la planche — `N1 + N2`, `pH = 4`, `pH = 8`, `(U, Th, K)`, `u9-dorsale-magnetisme` sans légende magnétique, `u9-lvz-lithosphere` sans note méta — sont visuellement confirmés **OK**.)*

---

## 3. Contrôle du scan Dark Mode (`src/components/methodologie/*.tsx`)
- Recherche de `dark:bg-slate-9|dark:bg-indigo-950|dark:bg-blue-950|dark:bg-purple-950` : **`0` occurrence**.
- Harmonie vert forêt (`#0D211B` / `#122A23` / `#1F4A3D`) confirmée visuellement sur `01`, `02`, `03`, `04` et `05`.

---

## 4. Résultats exacts des 5 commandes CI
1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT=0`
2. `bunx eslint .` → `ESLINT_EXIT=0`
3. `bun run verifier:mojibake` → `Scanned 586 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → `Test Files 19 passed (19)` · `Tests 218 passed (218)` (`VITEST_EXIT=0`)
5. `bun scripts/verifier-hors-ligne.mjs` → `version du build : 27a79c027b0832035837` · `problèmes de cohérence: 0` · `échecs HTTP/type : 0` · `RÉSULTAT : OK` (`OFFLINE_EXIT=0`)

---

## 5. `git status --short` (zéro fichier `src/` modifié par la vérification)
```text
 M src/components/__tests__/academie8MinUi.test.tsx
 M src/components/methodologie/EtapeLectureSanad.tsx
 M src/components/methodologie/EtapePreuveDoc.tsx
 M src/components/methodologie/Module3Poches.test.tsx
 M src/components/methodologie/Module3Poches.tsx
 M src/components/methodologie/ModuleSquelette3Unites.test.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
?? docs/verify-passe1.md
```
