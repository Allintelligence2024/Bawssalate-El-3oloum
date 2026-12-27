# VERIFICATION HOSTILE READ-ONLY — LOT G1

**Date :** 2026-12-27  
**Verdict :** **`PASS LOT G1`**  
**Posture :** Auditeur QA hostile + testeur business (anti-contournement paywall `u3–u11` & porte de consentement)  
**Périmètre :** `390×844` & `1280×800` — Mode Sombre + Mode Clair (`vite preview`)  
**Contrainte respectée :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.

---

## 1. Contrôle statique & Sanctuaires

- **Sanctuaires intacts (`git diff --name-only`) :** **0** fichier interdit modifié (`passBacCrypto.ts`, `ModalPassBac.tsx`, `SchemaAnnote.tsx`, `Mourchid.tsx`, `LecteurLecon.tsx`, `methodologie/`, `bac/`, `data/`, `android/`, `public/audio/`).
- **Fichiers modifiés (hors nouveaux fichiers) :**
  - `src/App.tsx`
  - `src/components/Ana.tsx`
  - `src/components/BaguetteXp.tsx`
  - `src/components/GlossaireMoustakchif.tsx`
  - `src/components/Masari.tsx`
  - `src/components/masari/UniteRoomPanel.tsx`
  - `src/components/mindmap/UnitCardsMiniList.tsx`
  - `src/utils/passBac.ts`
  - `src/utils/storageRegistry.ts`
  - `src/utils/telemetry.ts`
- **Chaîne `إرسال إحصاءات مجهولة` dans `src/components/` :** **0** occurrence trouvée.

---

## 2. Tableau des 5 contrôles live Playwright (matrice complète)

`consoleErrors = 0`, `pageErrors = 0`, `overflows (scrollWidth > viewportWidth) = 0` sur les 4 combinaisons (`390×844` dark/light, `1280×800` dark/light).

| # | Contrôle | `390×844` Sombre | `390×844` Clair | `1280×800` Sombre | `1280×800` Clair | Verdict |
|---|---|---|---|---|---|---|
| 1 | **Porte de consentement** (`btnDisabledBefore`, `appVisibleBefore`, `stillBlockedAfterForceClick`, `btnDisabledAfterCheck`, `gateAfterReload`) | `true` / `0` / `1` / `false` / `0` | `true` / `0` / `1` / `false` / `0` | `true` / `0` / `1` / `false` / `0` | `true` / `0` / `1` / `false` / `0` | **PASS** |
| 2 | **Bandeau fin `Pass Bac`** (4 racines `<= 64px` : `اليوم`/`الوحدات`/`الباك والمنهجية`/`مستواي` ; absent sur `u1`, `u4`, `الإعدادات`) | `56px` ×4 ; `0` en sous-page | `56px` ×4 ; `0` en sous-page | `56px` ×4 ; `0` en sous-page | `56px` ×4 ; `0` en sous-page | **PASS** |
| 3 | **Anti-contournement Paywall** (`u1` : 0 cadenas, onglets ouverts ; `u4` : audio + 8 leçons + 2 onglets + 9 cartes verrouillés → clic ouvre `ModalPassBac`) | `u1: 0`, `u4: 1/8/2/9`, modals: `true/true/true` | `u1: 0`, `u4: 1/8/2/9`, modals: `true/true/true` | `u1: 0`, `u4: 1/8/2/9`, modals: `true/true/true` | `u1: 0`, `u4: 1/8/2/9`, modals: `true/true/true` | **PASS** |
| 4 | **`القاموس السريع` modal + Header** (`z >= 70`, clic backdrop ferme, `XP top >= 4px`, `<BoussoleMark />` SVG et 0 `<img>`) | `z=80`, fermé=`true`, `xpTop=22px`, `img=0 / svg=1` | `z=80`, fermé=`true`, `xpTop=22px`, `img=0 / svg=1` | `z=80`, fermé=`true`, `xpTop=14px`, `img=0 / svg=1` | `z=80`, fermé=`true`, `xpTop=14px`, `img=0 / svg=1` | **PASS** |
| 5 | **`الإعدادات` & `مستواي`** (`الدعم والخصوصية` absent de `مستواي`, présent dans `الإعدادات`, `0` toggle analytics) | `ana=0`, `settings=1`, `toggle=0` | `ana=0`, `settings=1`, `toggle=0` | `ana=0`, `settings=1`, `toggle=0` | `ana=0`, `settings=1`, `toggle=0` | **PASS** |

---

## 3. Inspection visuelle des 5 captures (`screenshots/lotG1-paywall-shell/`)

1. **`01-consent-gate-390-dark.png`** — Écran plein sobre, `<BoussoleMark />` net, 3 puces lisibles, lien politique ouvrable, case non cochée, bouton `الدخول إلى بوصلة العلوم ←` visiblement désactivé.
2. **`02-glossaire-modal-390-dark.png`** — Vrai bottom-sheet avec overlay noir flouté (`bg-black/65 backdrop-blur-sm`), zéro texte d'arrière-plan qui bave dessous.
3. **`03-root-passbac-banner-390-dark.png`** — En-tête propre (`<BoussoleMark />` net sans texte coupé, badge `0 XP` bien centré verticalement, icône `⚙️`), bandeau fin doré `Pass Bac · 500 دج حتى 1 جويلية 2027` sur 1 ligne avec bouton `تفعيل`.
4. **`04-unit4-gold-locks-390-dark.png`** — Chambre `الوحدة 4 (الدفاع عن الذات)` : bandeau racine disparu, petits cadenas dorés sur l'audio, les 8 leçons et les 2 onglets `تثبيت وفخاخ` / `منهجية وباك الوحدة`.
5. **`05-settings-screen-390-dark.png`** — Écran `الإعدادات` dédié : carte `Pass Bac`, thème Clair/Sombre, bloc `الدعم والخصوصية` (`رمز الدعم` + `نسخ`, `سياسة الخصوصية`, `الإبلاغ عن خطأ / الدعم`, mention indépendance ONEC), zéro toggle analytics.

---

## 4. Défauts résiduels

- **P0 :** Aucun.
- **P1 :** Aucun.
- **P2 (cosmétique mineur, non bloquant) :** Dans `04-unit4-gold-locks-390-dark.png`, le texte `افتح التسجيل والنصّ الكامل مع Pass Bac` dans la carte audio verrouillée passe à la ligne avec `Pass Bac` seul sur la 2e ligne à `390px`. Une formule légèrement plus courte garderait la ligne unique.

---

## 5. Sorties CI (re-exécutées en lecture seule)

- `bun node_modules/typescript/bin/tsc --noEmit` → **`TSC_EXIT=0`**
- `bunx eslint .` → **`ESLINT_EXIT=0`**
- `bun run verifier:mojibake` → **`Scanned 603 files under src/ (+ package.json) · Corrupted files: 0 · RESULT: OK` (`MOJIBAKE_EXIT=0`)**
- `bunx vitest run` (suites G1 + `passBacCrypto` + `ModalPassBac` + `SchemaAnnote` + `LecteurLeconSteps` + `methodologie/` + `garde-fous-anti-anxiete`) → **`Test Files 28 passed (28) · Tests 366 passed (366)`**
- `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK — problèmes de cohérence: 0, échecs HTTP/type: 0` (`OFFLINE_EXIT=0`)**

---

## 6. `git status --short`

```text
 M src/App.tsx
 M src/components/Ana.tsx
 M src/components/BaguetteXp.tsx
 M src/components/GlossaireMoustakchif.tsx
 M src/components/Masari.tsx
 M src/components/masari/UniteRoomPanel.tsx
 M src/components/mindmap/UnitCardsMiniList.tsx
 M src/utils/passBac.ts
 M src/utils/storageRegistry.ts
 M src/utils/telemetry.ts
?? docs/verify-lotG1.md
?? src/components/ConsentementInitial.tsx
?? src/components/EcranParametres.tsx
?? src/components/PassBacTopBanner.tsx
?? src/components/__tests__/ConsentementInitial.test.tsx
?? src/components/__tests__/PassBacLocksG1.test.tsx
?? src/components/__tests__/PassBacTopBanner.test.tsx
```
