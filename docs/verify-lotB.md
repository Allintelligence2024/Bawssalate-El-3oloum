# Audit QA hostile — LOT B (UX Points 3–7 + Mur Darija / Fusha)

**Date :** 2026-12-27  
**Posture :** Auditeur QA hostile + élève 3AS (mobile `390×844` RTL, thèmes Sombre & Clair)  
**Périmètre :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.

## Verdict tranché

**`PASS LOT B`**

Les 5 frictions UX remontées par le test élève réel sont réglées, les 4 scénarios live passent à 100 % en **Sombre** et en **Clair** (`consoleErrors = []`, `pageErrors = []`, `scrollWidth = 390`), les 5 commandes CI retournent `EXIT 0`, et le mur étanche Darija / Fusha est respecté sur tous les modèles ONEC et dans `src/data/`.

---

## 1. Contrôles statiques & intégrité des sanctuaires

### Sanctuaires interdits
Vérifié via `git diff --name-only` : **0** fichier modifié dans :
- `src/data/**`
- `src/components/bac/**`
- `android/**`
- `storageRegistry.ts`
- `src/components/SujetsOfficiels.tsx`
- `src/components/Tadarobati.tsx`
- `src/App.tsx`

### Mur étanche Darija / Fusha
- **Fusha ONEC strict préservé (0 darija) :** tous les `السند`, les documents `(أ)` / `(ب)`, les options de réponse, `✍️ جملتك الحالية (حلّل)`, `✍️ هكذا تكتبها في ورقة الباك` et l'intégralité de `src/data/`.
- **Darija blanche (58 wilayas, respectueuse)** cantonnée uniquement aux consignes de guidage, sous-titres d'étapes, boutons `💡 منين نبدا؟`, indices et messages d'accompagnement.
- **Anciens termes rigides supprimés de l'UI active Lot B :** `عَين المصحّح`, `🚫 غير مُثبَت`, `صَفِّ الورقة`, `🔥 أعد الترتيب` = **0** occurrence affichée sur les écrans actifs.

### Inspection logique
- `ModuleStyloRouge.tsx` : `m1Ready = m1FilledCount >= 1` ; `validerM1()` normalise chaque case `null` en `{ source: 'unproven' as const }` avant d'appeler `evaluerPreuveDoc`.
- `ModuleSquelette3Unites.tsx` : `squelette-phrase-live` est rendu dans `footerAction` de `FocusShell` (mode `construire` avant soumission, `max-h-[84px] overflow-y-auto`) juste au-dessus de `squelette-validate-btn` (`disabled={!peutValider}`).
- `DefiChaineMecanismes.tsx` : enveloppé dans `<FocusShell>`, parseur sécurisé local `ScientificText` (`<sub>`/`<sup>`/`<bdi>`) conservé, **0** bouton `دخيل`/`رتّب` dupliqué.

---

## 2. Résultats des 4 contrôles Playwright live (`vite preview`, `390×844` RTL)

| Scénario | Sombre (`isDark: true`) | Clair (`isDark: false`) | Statut |
| --- | --- | --- | --- |
| **1. Station 3 Étape 1 (`pd-u1-rifampicine`)** | `scrollWidth: 390`, `initialDisabled: true`, `× إلغاء` visible et remet `disabled: true`, `disabledAfter1: false`, rappel `ربطتَ 1 من 3 — اللي خلّيتها فارغة تتّحسب «ما ذكرتهاش الوثيقتين».`, ② laissée vide → **`1.50 / 1.50 ن`** | Identique : `scrollWidth: 390`, **`1.50 / 1.50 ن`**, `0` erreur | **PASS** |
| **2. Station 2 (`construire`)** | `scrollWidth: 390`, `liveInsideFooter: true` (géométrie `boundingBox()` : footer `149px`, live `74px` juste au-dessus du bouton), `disabled`: ① `true`, ② `true`, ③ `false` | Identique : `scrollWidth: 390`, `liveInsideFooter: true`, footer `149px` / live `74px`, gating ①/②/③ exact | **PASS** |
| **3. `رتّب الآلية` (`DefiChaineMecanismes`)** | `scrollWidth: 390`, `focusShell: true`, `step1RattibCount: 0`, placement `2` → retrait 1-tap `1` → validation, `hasFireRetry: false`, `nextVisible: true`, `closeVisible: true` | Identique : `scrollWidth: 390`, `focusShell: true`, `hasFireRetry: false`, navigation libre | **PASS** |
| **4. Erreurs runtime** | `consoleErrors: []`, `pageErrors: []` | `consoleErrors: []`, `pageErrors: []` | **PASS** |

---

## 3. Inspection visuelle des 4 captures (`screenshots/lotB-ux-darija/`)

| Capture | Constat critique (`390×844` RTL sombre) |
| --- | --- |
| `01-s3-step1-optional-clickable-dark.png` | Phrases-preuves clairement cliquables (`○` → `✓ ①`, bordure et contraste nets). Barre collante lisible avec `المعلومة 1 من 3`, `المعلومة التالية ←`, `× إلغاء` et `ما ذكرتهاش الوثيقتين`. Bandeau de rappel rassurant au-dessus du CTA `تحقّق` actif. |
| `02-s2-pinned-sentence-footer-dark.png` | `✍️ جملتك الحالية (حلّل)` visible en permanence dans le footer compact (`149px` au total) juste au-dessus de `تحقّق` désactivé. Aucun débordement horizontal. |
| `03-chaine-step1-and-step2-dark.png` | Interface épurée en 2 étapes dans `FocusShell`, bandeau de l'intrus écarté avec `تغيير`, `ترتيبك الحالي (2 / 4)` avec `#1`/`#2` et retrait `×`, `الخطوات المتبقّية` propres. |
| `04-s2-darija-guide-correcteur-dark.png` | Consigne claire `فرّق بين واش يتكتب في التحليل وواش ممنوع`, bouton `💡 منين نبدا؟` ouvert avec conseil court en darija blanche parfaitement lisible. |

---

## 4. Défauts résiduels

- **P0 :** Aucun.
- **P1 :** Aucun.
- **P2 (cosmétique, mode banque legacy uniquement) :** Dans `src/components/methodologie/ModuleTexteEtSchema.tsx` (lignes 589 et 610, `LegacyModuleTexteEtSchema`), deux chaînes secondaires contiennent encore `بعين المصحّح` / `عين المصحّح` (un message d'erreur et un `questionPromptAr` SRS). Hors écran principal Lot B.

---

## 5. Sorties des 5 commandes CI

1. `bun node_modules/typescript/bin/tsc --noEmit` → `TSC_EXIT=0`
2. `bunx eslint .` → `ESLINT_EXIT=0`
3. `bun run verifier:mojibake` → `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`)
4. `bunx vitest run src/components/methodologie/ src/components/__tests__/academie8MinUi.test.tsx src/utils/__tests__/garde-fous-anti-anxiete.test.ts` → `Test Files 21 passed (21)` · `Tests 319 passed (319)` (`VITEST_EXIT=0`)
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
 M src/components/methodologie/ModuleSquelette3Unites.test.tsx
 M src/components/methodologie/ModuleSquelette3Unites.tsx
 M src/components/methodologie/ModuleStyloRouge.tsx
 M src/components/methodologie/ModuleTexteEtSchema.tsx
 M src/components/methodologie/Station03Raisonnement.test.tsx
?? docs/audit-lotA-bridge-and-visuals.md
?? docs/verify-lotA.md
?? docs/verify-lotB.md
```
