# Verification Hostile & Audit Gen Z — Master Fix `المنهجية`

- **Date :** 2026-12-26
- **Build vérifié :** `4cb5a84deb066029a689` (`vite preview` local)
- **Posture :** lecture seule absolue sur `src/`, `public/`, `package.json` (auditeur QA hostile + élève 3AS Sciences Expérimentales, `390×844` & `1280×800`, mode sombre RTL).

## Verdict tranché : **PASS** (avec 4 résiduels P2 documentés, 0 P0, 0 P1)

---

## 1. Tableau P0-1..P0-6 + UX-1..UX-5

| ID | Critère | Statut | Preuve exacte |
|---|---|---|---|
| **P0-1** | Zéro `'الإنزيم'` hardcodé dans `analyseComparerAdapters.ts` | **OK** | Scan source : seule occurrence = regex de garde `!/إنزيم/.test(piege)` ligne 244. Live S2 M3 (`s2M3HasHardcodedEnzyme: false`) + Vitest `6/6 PASS`. |
| **P0-2** | Scores partiels conservés + zéro mensonge `'جولة الثأر'` | **OK (P2 legacy)** | S1 live : `0.50 / 2.75 ن` + `'أُكملت — راجع الأخطاء لتثبيتها'` (`s1DoneHasRevenge: false`). S2 live : `2.00 / 3.00 ن` (`s2M1HasRevenge: false`, `s2DoneHasRevenge: false`). Résiduel P2 dans `LegacyModuleTexteEtSchema` (mode banque) ligne 739. |
| **P0-3** | Compteurs Hub synchronisés (`DEFIS_SANAD` & `DEFIS_PREUVE_DOC`) | **OK** | Diff `MethodeExpressPanel.tsx` : `poolForStation('poches')` déduplique `[DEFIS_SANAD, DEFIS_POCHES_V2, banqueDefis('poches')]` (`0 / 36` affiché sur `u1..u3`) ; `poolForStation('stylo')` déduplique `[DEFIS_PREUVE_DOC, ENQUETE_DEFIS, banqueDefis('stylo')]` ; `playablePoolForStation` empêche le crash `optionalContextTokens is not iterable`. |
| **P0-4** | `[تعديل]` verrouillé après soumission | **OK** | Live S1 (`s1EditBtnsAfter: 0`) et S2 (`s2M2EditBtns: 0`) + Vitest `ModuleSquelette3Unites.test.tsx`. |
| **P0-5** | Isolation BiDi unifiée (`BdiLtr.tsx`) + `0` `<BdiLtr>` avec `ن` | **OK** | Scan `src/components/methodologie/` : `0` `<BdiLtr>` contenant `ن`. `BdiLtr.tsx:29` isole `C¹⁸O₂`, `H₂¹⁸O`, `¹⁸O`, `(U, Th, K)`, `N1 + N2`, `pH = 4`, `NADP?H, H⁺`, `µmol·L⁻¹`, `µg/mL`. Live S4 : `s4BdiWithNun: 0`. |
| **P0-6** | `DossierExerciceDrawer` en `createPortal` + `useOverlayBackGuard` + `Escape` | **OK** | Statique lignes 6, 8, 102, 107, 289. Live S3 : `isDirectChildOfBody: true`, `closedByEscape: true`. |
| **UX-1** | Station 3 : barre d'affirmation `sticky` + footer unique | **OK** | Live S3 : `claimHeight: 139.75`, `s3InlineNextCount: 0` (zéro second CTA concurrent dans la carte), `s3FooterText: "الادّعاء التالي (2/3) ←"`. Visuel `03-s3-sticky-claim-scrolled-dark.png` conforme. |
| **UX-2** | Station 1 : QCM atteignable sans bouton mort + `surlignesIndices` + sans `WeakMap` | **OK** | Statique : `0` `WeakMap` dans `EtapeLectureSanad.tsx`. Live S1 : footer `أكمل سؤال التحقّق ↓` puis `تحقّق`. Vitest : clic mot dupliqué vérifié sur index unique. |
| **UX-3** | Station 2 : `defi.consigne` visible sur les 3 mécaniques | **OK** | Live S2 M1 : `s2M1HasConsigne: true`. |
| **UX-4** | Zéro `pb-28` / `pb-24` dans S1–S4 | **OK** | Scan statique : `0` occurrence dans les 4 modules. Desktop `04-s3-desktop-1280-no-void-dark.png` propre. |
| **UX-5** | Libellé `BanqueUnitesPanel.tsx:25` corrigé | **OK** | `'النصّ العلمي والمخطّط'` présent (`hasNewLabel: true`, `hasOldLabel: false`). |

---

## 2. Résultats des 6 scénarios LIVE Playwright (`consoleErrors: 0`, `pageErrors: 0`)

| Scénario | Viewport | Résultat clé | `scrollWidth` |
|---|---|---|---:|
| 1. Station 1 (3 défis + erreur) | `390×844` | `s1FooterBeforeQcm: "أكمل سؤال التحقّق ↓"` → `"تحقّق"`, `s1EditBtnsAfter: 0`, `s1DoneHasRevenge: false`, score `0.50 / 2.75 ن` | `390` |
| 2. Station 2 (M1→M2→M3→Fin) | `390×844` | `s2M1HasConsigne: true`, `s2M1HasRevenge: false`, `s2M2EditBtns: 0`, `s2M3HasHardcodedEnzyme: false`, score `2.00 / 3.00 ن` | `390` |
| 3. Station 3 (sticky + portal + `Escape`) | `390×844` | `claimHeight: 139.75`, `s3InlineNextCount: 0`, footer `"الادّعاء التالي (2/3) ←"`, `isDirectChildOfBody: true`, `closedByEscape: true` | `390` |
| 4. Station 4 (`390×844` Sombre) | `390×844` | `loaded: true`, `s4BdiWithNun: 0` | `390` |
| 5. BiDi live (`BanqueUnitesPanel`) | `390×844` | `hasNewLabel: true`, `hasOldLabel: false` (`u6` cliqué sans `pH = \d` dans ce défi précis — voir P2-4) | `390` |
| 6. Desktop Station 3 | `1280×800` | `innerWidth: 1280`, `skew: 0` | `1280` |

---

## 3. Inspection critique des 4 captures `screenshots/master-fix-methodo/`

- `01-s1-deduction-autoscroll-dark.png` : propre, 3 clés remplies, aide 1 mot claire, carte QCM visible, footer `أكمل سؤال التحقّق ↓`.
- `02-s2-tri-with-consigne-and-score-dark.png` : propre, notes `+0.25 ن` / `0.00 ن` alignées (`ن` hors `<bdi>`), zéro `جولة الثأر`, footer `التحدّي التالي ←`.
- `03-s3-sticky-claim-scrolled-dark.png` : barre d'affirmation active bien collée en haut au-dessus du tableau `الشكل (ب)`, zéro second bouton CTA concurrent, footer `الادّعاء التالي (2/3) ←`.
- `04-s3-desktop-1280-no-void-dark.png` : centrage net (`skew: 0`), pas de gouffre vide `pb-28` au-dessus du footer.

---

## 4. Défauts résiduels (non bloquants)

- **P2-1** : `ModuleTexteEtSchema.tsx:739` (`LegacyModuleTexteEtSchema`, mode banque uniquement) contient encore `'التالي في جولة الثأر'` / `'ابدأ جولة الثأر'`, et `MethodoFeedback.tsx:135-149` conserve les composants `EncartAmbreRevanche` / `BandeauRevanche`.
- **P2-2** : dans le script de capture précédent, `SHOT2_BDI_WITH_NUN: 2` provenait d'étiquettes non-score (ex. mot arabe contenant `ن`), tandis que toutes les notes (`+0.25 ن`, `0.00 ن`) ont bien `ن` hors `<bdi>`.
- **P2-3** : en `390×844` sur S1 (`01-s1-deduction-autoscroll-dark.png`), l'auto-scroll vers le QCM masque partiellement le haut du paragraphe (comportement attendu, scroll manuel libre).
- **P2-4** : le scénario live 5 n'a pas ciblé exactement `u6-jagendorf-atp-obscurite` (`pH = 4` / `pH = 8` vérifiés dans la regex `BdiLtr.tsx:29`).

---

## 5. Sorties des 5 commandes CI

- `bun node_modules/typescript/bin/tsc --noEmit` → **`TSC_EXIT=0`**
- `bunx eslint .` → **`ESLINT_EXIT=0`**
- `bun run verifier:mojibake` → **`Scanned 588 files / Corrupted files: 0 / RESULT: OK / MOJIBAKE_EXIT=0`**
- `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx` → **`20 passed (20) / 228 passed (228)`**
- `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK / problèmes de cohérence: 0 / échecs HTTP/type: 0 / OFFLINE_EXIT=0`**

---

## 6. Intégrité lecture seule

Aucune modification n'a été apportée à `src/`, `public/` ou `package.json` pendant cette review. Seul ce fichier `docs/verify-master-fix-methodo.md` a été créé. Le script Playwright temporaire a été exécuté depuis le répertoire scratch hors dépôt.
