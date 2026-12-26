# REVIEW & AUDIT INDÉPENDANT READ-ONLY — VAGUE 3 VISUELS SVT (+ CORRECTIFS BiDi VAGUE 2)

> **Date :** 2026-12-25  
> **Posture :** Audit SVT / QA mobile indépendant en **lecture seule absolue** sur `src/`, `public/`, `package.json`.  
> **Périmètre inspecté :** `git diff`, `DocumentSvtVisuel.tsx`, `banque/u1.ts..u4.ts` (10 nouveaux visuels `stylo`), `academie8Min.ts` (`enquete-atv`), `enquetesBac.ts` (`u6-origine-o2`), les 3 PNG de `screenshots/visuels-vague3/`, navigation live Playwright sur `vite preview` (`u1`, `u2`, `u3`, `u4`), et les 5 commandes CI.

---

## 1. Verdict tranché

**VERDICT : `PASS` (prêt à commiter et passer en Vague 4 — avec 2 réserves mineures `P2` non bloquantes)**

- **Zéro défaut `P0` / `P1` bloquant** :
  - Zéro contradiction scientifique, zéro terme banni ONEC (`الاختزال`, `مختزل`, `حمض اللاكتيك`, `السيالة العصبية`, `حشوة الميتوكوندري`, `تقتل`/`بقتل`, `حصريًا`).
  - Zéro spoil lexical interdit (`تنافسي`, `غير تنافسي`, `تثبيط الاستنساخ`, `طفرة غير معبّرة`, `قاع محيط قديم`, `هدم كلّي`, `هدم جزئي`, `دخول Cl⁻`, `تعبر الصلب والسائل`).
  - Fixes BiDi Vague 2 confirmés (`C¹⁸O₂`, `H₂¹⁸O`, `O₂ غني بـ ¹⁸O`, `O₂ خالٍ من ¹⁸O`, `e⁻`, `Anti-Aβ`, `ATV-Aβ` tous intacts).
  - Branchement live vérifié sur **les 4 unités (`u1`, `u2`, `u3`, `u4`)** dans `BanqueUnitesPanel` (`scrollWidth === 390`, `height > 80`, interaction OK, `0` erreur console/page).
- **2 réserves mineures `P2` (amélioration optionnelle ultérieure, non bloquantes) :**
  1. **`P2` — `u2-hbs-drepanocytose` (`banque/u2.ts`)** : le tableau intitulé `'الوثيقة: مقارنة بين الكريات العادية (HbA) وكريات المريض (HbS)'` regroupe `docA` + la 3ᵉ ligne issue de `docB` (`الموضع 6 في β : Glu6 / Val6`). Il est scientifiquement exact et non mensonger (pas intitulé `(أ)`), mais il atténue légèrement l'intérêt du piège `trop_tot` de l'étape 1 (« ماذا يثبت الشكل (أ) وحده؟ »).
  2. **`P2` — `u3-inhibiteur-competitif` & `u3-inhibiteur-noncompetitif` (`banque/u3.ts`)** : les points intermédiaires des courbes michaeliennes (hors valeurs d'ancrage `80`, `25`, `100`, `40` explicitement citées dans `docA`) sont des points d'allure cinétique illustratifs. Le profil est rigoureusement conforme à la cinétique enzymatique ONEC et sans contradiction, mais gagnerait idéalement à mentionner « منحنى تخطيطي » ou à limiter les points aux bornes.

---

## 2. Grille d'audit des 10 nouveaux visuels + 2 fixes BiDi

| ID | Unité | Gabarit | Fidélité chiffres | Anti-spoil | BiDi & Mobile 390px | Remarque franche |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `u1-stop-mutation` | `u1` | `barres` | **OK** | **OK** | **OK** | `ARNm 100%/100%`, `بروتين 100%/35%` exactement alignés sur `docA`. Aucune mention de `UAA` ni de `طفرة غير معبّرة`. |
| `u1-rifampicine-transcription` | `u1` | `barres` | **OK** | **OK** | **OK** | `100%/100%` vs `5%/5%` exactement alignés sur `docA`. Aucune mention de `ARN بوليميراز` ni `تثبيط الاستنساخ`. |
| `u2-hbs-drepanocytose` | `u2` | `tableau` | **OK** | **OK** *(P2)* | **OK** | Fidèle à `docA` + `docB`. Réserve `P2` : la ligne `Glu6 / Val6` provient de `docB` (visible avant la Q1 sur `(أ)` seul). |
| `u2-cysteine-serine-pont` | `u2` | `tableau` | **OK** | **OK** | **OK** | `طول كامل`, `مغلقة/مفتوحة`, `100%/0%` : strictement `docA`, zéro mention de `S–S` ou `-SH`. |
| `u2-ph-liaisons-ioniques` | `u2` | `barres` | **OK** | **OK** | **OK** | `pH = 7` (`100%`) vs `pH = 2` (`0%`) strictement fidèles. `LTR_TOKEN_RE` isole bien `pH = 7` et `pH = 2` dans `<bdi dir="ltr">`. |
| `u3-inhibiteur-competitif` | `u3` | `courbe` | **OK** *(P2)* | **OK** | **OK** | Ancres `80`, `25`, `Vmax = 100` exactes. Points intermédiaires d'allure michaelienne (`P2`). Zéro mention de `تنافسي`. |
| `u3-inhibiteur-noncompetitif` | `u3` | `courbe` | **OK** *(P2)* | **OK** | **OK** | Plafonds `Vmax = 100` vs `40` exacts. Points intermédiaires d'allure michaelienne (`P2`). Zéro mention de `غير تنافسي`. |
| `u3-mutation-site-catalytique` | `u3` | `tableau` | **OK** | **OK** | **OK** | `ES يتشكّل بسرعة` dans les 2 cas, `P` rapide vs `لا يظهر (0)` : strictement `docA`, gabarit pertinent (données qualitatives). |
| `u4-marbrook-cooperation` | `u4` | `tableau` | **OK** | **OK** | **OK** | `LB وحدها` (`شبه معدوم`) vs `LB + LT4` (`إنتاج كبير`) : strictement `docA`, zéro mention d'`IL-2`. |
| `u4-anti-pd1-cancer` | `u4` | `tableau` | **OK** | **OK** | **OK** | `فئران شاهدة` (نموّ مستمرّ) vs `حقن مضادّ PD-1` (تراجع واضح) : strictement `docA`, zéro mention de `PD-L1` ni برفورين. |
| `enquete-atv` *(fix BiDi)* | `u4` | `barres` | **OK** | **OK** | **OK** | `100%`, `≈0%`, `≈100%` fidèles. `Anti-Aβ` et `ATV-Aβ` parfaitement isolés, zéro inversion `βAnti-A`, zéro `β` orphelin. |
| `u6-origine-o2` *(fix BiDi)* | `u6` | `tableau` | **OK** | **OK** | **OK** | `H₂¹⁸O + CO₂`, `H₂O + C¹⁸O₂`, `O₂ غني بـ ¹⁸O`, `O₂ خالٍ من ¹⁸O`, `e⁻` tous intacts dans le bon ordre LTR. |

---

## 3. Contrôle visuel des 3 captures existantes (`screenshots/visuels-vague3/`)

1. **`01-vague2-bidi-fixes-dark.png`** : **OK** — Mode Sombre lisible et contrasté. `C¹⁸O₂`, `H₂¹⁸O`, `Anti-Aβ` et `ATV-Aβ` sont 100 % corrects sans coupure ni inversion.
2. **`02-banque-stylo-live-light.png`** : **OK** — Preuve **réelle** de l'écran mobile complet `390×844` (header `اربط واستدلّ 1/1`, bouton retour, badge unité, `المشكل العلمي`, `<DocumentSvtVisuel />` courbe `u3-inhibiteur-competitif`, bouton `من أين أبدأ؟`, bloc `الشكل (أ)`, question et bouton `تحقّق`).
3. **`03-planche-vague3-10-visuels-light.png`** : **OK** — Les 10 fiches en grille 2×5 sont nettes, sans chevauchement, sans troncature ni BiDi cassé.

---

## 4. Test live Playwright indépendant sur les 4 unités (`vite preview`, `390×844` RTL)

- **`consoleErrors` :** `[]` (`0`)
- **`pageErrors` :** `[]` (`0`)

| Unité | Défi `stylo` ouvert | Gabarit | `scrollWidth` | Dimensions visuel (`px`) | `height > 80` | `bdi[dir="ltr"]` | Interaction choix |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `u1` | `u1-stop-mutation` | `barres` | `390` | `366 × 269` | ✅ | `7` | **OK** (`3` choix) |
| `u2` | `u2-hbs-drepanocytose` | `tableau` | `390` | `366 × 194` | ✅ | `8` | **OK** (`3` choix) |
| `u3` | `u3-inhibiteur-competitif` | `courbe` | `390` | `366 × 317` | ✅ | `8` | **OK** (`3` choix) |
| `u4` | `u4-marbrook-cooperation` | `tableau` | `390` | `366 × 163` | ✅ | `4` | **OK** (`3` choix) |

---

## 5. Sorties exactes des 5 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT:0`
2. `bunx eslint .` → `ESLINT_EXIT:0`
3. `bun run verifier:mojibake` → `Scanned 586 files under src/ (+ package.json) · Corrupted files: 0 · RESULT: OK` (`MOJIBAKE_EXIT:0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → `Test Files 19 passed (19) · Tests 212 passed (212) · Duration 4.11s` (`VITEST_EXIT:0`)
5. `bun scripts/verifier-hors-ligne.mjs` → `RÉSULTAT : OK — tout le contenu annoncé par le worker est servi réellement par le build.` (`problèmes de cohérence: 0`, `échecs HTTP/type: 0`, `HORS_LIGNE_EXIT:0`)

*(Scan programmatique `u1..u4` + `enquete-atv` + `u6-origine-o2` : `SCANNED: 12 ISSUES: 0` pour termes bannis ONEC et expressions spoilers.)*
