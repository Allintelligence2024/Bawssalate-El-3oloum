# REVIEW & AUDIT INDÉPENDANT READ-ONLY — VAGUE 4 VISUELS SVT (`banque u5–u8` + FIX `u2`)

> **Date :** 2026-12-25  
> **Posture :** Audit SVT / QA mobile indépendant en **lecture seule absolue** sur `src/`, `public/`, `package.json`.  
> **Périmètre inspecté :** `u2-hbs-drepanocytose` (fix P2 Vague 3), les 11 nouveaux visuels `stylo` de `banque/u5.ts..u8.ts`, `LTR_TOKEN_RE` dans `DocumentSvtVisuel.tsx`, les 3 PNG de `screenshots/visuels-vague4/`, navigation live Playwright sur `vite preview` (`u5`, `u6`, `u7`, `u8`), et les 5 commandes CI.

---

## 1. Verdict tranché

**VERDICT : `PASS` (0 défaut `P0` / `P1` — prêt à commiter et passer en Vague 5)**

- **Zéro défaut bloquant** :
  - **Fix P2 `u2-hbs-drepanocytose` confirmé** : la ligne `الموضع 6 في β : Glu6 / Val6` issue de `docB` a été totalement retirée ; le titre est désormais `'الوثيقة (أ): مقارنة بين الكريات العادية (HbA) وكريات المريض (HbS)'`.
  - **Zéro valeur inventée, zéro fuite `docB`, zéro spoil** : les 11 fiches `u5..u8` sont strictement `docA`-only (`TOTAL_SCANNED: 12 ISSUES: 0`).
  - **Zéro terme banni ONEC** (`الاختزال`, `مختزل`, `حمض اللاكتيك`, `السيالة العصبية`, `حشوة الميتوكوندري`).
  - **BiDi RTL irréprochable** : `NADPH,H⁺`, `NADP⁺`, `CN⁻`, `O₂`, `CO₂`, `H⁺`, `N1 + N2`, `ADP + Pi`, `pH = 4`, `pH = 8`, `DCMU`, `DNP`, `ATP` tous isolés atomiquement dans `<bdi dir="ltr">`.
  - **Note franche (observation non bloquante `P2`)** : les 11 nouveaux visuels sont tous en gabarit `tableau`. C'est le choix **scientifiquement honnête** car aucun des 11 `docA` dans `u5..u8` ne fournit de série numérique permettant une `courbe` ou des `barres` sans inventer de chiffres.

---

## 2. Grille d'audit des 11 nouveaux visuels + fix `u2`

| ID | Unité | Gabarit | Fidélité `docA` | Zéro fuite `docB` & Anti-spoil | BiDi & 390px | Remarque franche |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `u2-hbs-drepanocytose` *(fix P2)* | `u2` | `tableau` | **OK** | **OK** | **OK** | Fuite `Glu6`/`Val6` supprimée ; 2 lignes fidèles à `docA` uniquement. |
| `u5-integration-gaba` | `u5` | `tableau` | **OK** | **OK** | **OK** | `N1` et `N1 + N2` strictement fidèles à `docA`, zéro `GABA`/`Cl⁻`/`PPSI`. |
| `u5-cocaine-dopamine` | `u5` | `tableau` | **OK** | **OK** | **OK** | Comparaison qualitative fidèle, zéro mention de `إعادة الامتصاص`. |
| `u6-couplage-nadp` | `u6` | `tableau` | **OK** | **OK** | **OK** | `غياب CO₂` vs `إعادة ضخّ CO₂` fidèles, zéro mention de `حلقة كالفن`. |
| `u6-dcmu-psii-bloque` | `u6` | `tableau` | **OK** | **OK** | **OK** | `NADP⁺` et `NADPH,H⁺` intacts en LTR, zéro mention de `PSII`/`T1`. |
| `u6-jagendorf-atp-obscurite` | `u6` | `tableau` | **OK** | **OK** | **OK** | `pH = 4`, `pH = 8`, `ADP + Pi`, `ATP` propres et fidèles ; zéro `تدرّج بروتوني`. |
| `u7-cyanure-mitochondrie` | `u7` | `tableau` | **OK** | **OK** | **OK** | `CN⁻`, `O₂`, `ATP` intacts ; zéro mention de `السلسلة التنفسية`/`المركّب IV`. |
| `u7-dnp-decouplant` | `u7` | `tableau` | **OK** | **OK** | **OK** | `O₂ مرتفع جدًا`, `ATP = 0` exacts ; zéro mention de `فكّ الاقتران`. |
| `u7-oligomycine-atp-synthase` | `u7` | `tableau` | **OK** | **OK** | **OK** | `تناقص واضح` de `O₂` / `توقّف` de `ATP` fidèles ; zéro mention de `قناة H⁺`. |
| `u8-atp-intermediaire` | `u8` | `tableau` | **OK** | **OK** | **OK** | Fidèle à `docA`, zéro mention d'`إماهة`. |
| `u8-atp-hydrolyse-biosynthese` | `u8` | `tableau` | **OK** | **OK** | **OK** | Fidèle à `docA`, zéro mention de `30.5 kJ/mol`. |
| `u8-atp-synthase-commune` | `u8` | `tableau` | **OK** | **OK** | **OK** | `فرق pH عبر غشاء بروتيني` dans les 2 organites ; zéro `الكرية المذنّبة`. |

---

## 3. Contrôle visuel des 3 captures (`screenshots/visuels-vague4/`)

1. **`01-vague3-u2-fix-light.png`** : **OK** — 2 lignes uniquement (`شكل الكريات`, `في غياب O₂`), `Glu6 / Val6` totalement absent.
2. **`02-banque-stylo-u5-live-light.png`** : **OK** — Vraie capture mobile complète (`390×844` RTL, Clair) de `u5-integration-gaba` dans `ModuleStyloRouge` (`header`, badge unité, problème, visuel `N1`/`N1 + N2`, `الشكل (أ)`, question, choix, `تحقّق`).
3. **`03-planche-vague4-11-visuels-dark.png`** : **OK** — Mode Sombre lisible et contrasté sur les 11 fiches, zéro chevauchement, zéro troncature, tous les tokens BiDi intacts (`NADPH,H⁺`, `CN⁻`, `pH = 4`, `pH = 8`, `ADP + Pi`, `N1 + N2`).

---

## 4. Test live Playwright indépendant sur `u5`, `u6`, `u7`, `u8` (`vite preview`, `390×844` RTL)

- **`consoleErrors` :** `[]` (`0`)
- **`pageErrors` :** `[]` (`0`)

| Unité | Défi `stylo` ouvert | Gabarit | `scrollWidth` | Dimensions visuel (`px`) | `height > 80` | Tokens `<bdi dir="ltr">` vérifiés | Interaction choix |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| `u5` | `u5-integration-gaba` | `tableau` | `390` | `366 × 193` | ✅ | `N1`, `N1 + N2` (`4` bdi) | **OK** (`3` choix) |
| `u6` | `u6-dcmu-psii-bloque` | `tableau` | `390` | `366 × 163` | ✅ | `DCMU`, `O₂`, `NADP⁺`, `NADPH,H⁺` (`5` bdi) | **OK** (`3` choix) |
| `u7` | `u7-cyanure-mitochondrie` | `tableau` | `390` | `366 × 147` | ✅ | `CN⁻`, `O₂`, `ATP` (`6` bdi) | **OK** (`3` choix) |
| `u8` | `u8-atp-synthase-commune` | `tableau` | `390` | `366 × 177` | ✅ | `ATP`, `pH` (`7` bdi) | **OK** (`3` choix) |

---

## 5. Sorties exactes des 5 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT:0`
2. `bunx eslint .` → `ESLINT_EXIT:0`
3. `bun run verifier:mojibake` → `Scanned 586 files under src/ (+ package.json) · Corrupted files: 0 · RESULT: OK` (`MOJIBAKE_EXIT:0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → `Test Files 19 passed (19) · Tests 213 passed (213) · Duration 3.31s` (`VITEST_EXIT:0`)
5. `bun scripts/verifier-hors-ligne.mjs` → `RÉSULTAT : OK — tout le contenu annoncé par le worker est servi réellement par le build.` (`problèmes de cohérence: 0`, `échecs HTTP/type: 0`, `HORS_LIGNE_EXIT:0`)
