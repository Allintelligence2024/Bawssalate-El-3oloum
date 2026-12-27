# Vérification Hostile Read-Only — Lot F (`Pass Bac` Crypto & Licences)

- **Date :** 2026-12-27
- **Posture :** Auditeur sécurité applicative + QA hostile mobile `390×844` RTL (Sombre & Clair)
- **Verdict tranché :** **`PASS LOT F`** (avec 1 défaut résiduel `P2` non bloquant et 4 échecs Vitest pré-existants hors périmètre Lot F)

---

## 1. Audit sécurité & sanctuaires

### 1.1 Sanctuaires intacts (`git diff --name-only` & untracked)
Aucun fichier n'a été modifié ni créé dans :
- `src/components/methodologie/` — **0**
- `src/components/bac/` — **0**
- `src/data/` — **0**
- `src/components/SchemaAnnote.tsx` — **0**
- `src/components/Mourchid.tsx` — **0**
- `src/components/LecteurLecon.tsx` — **0**
- `public/audio/` — **0**

### 1.2 Fuites dépôt & bundle `dist/`
| Vérification | Résultat | Preuve |
| :--- | :--- | :--- |
| `.env.local` dans `.gitignore` | **OK** | `.gitignore:15:.env.local` |
| `private-licenses/` dans `.gitignore` | **OK** | `.gitignore:18:private-licenses/` |
| Aucun `pass-bac-admin.html` ni `generer-code-pass-bac` ni `generer-pass-bac` dans `dist/` | **OK** | Scan récursif `dist/` : **0** correspondance |
| `getPassBacSecret()` fail-closed en `PROD` si `VITE_PASS_BAC_SECRET` absent | **OK** | Compilé en `function h_(){let e={BASE_URL:"/",DEV:!1,MODE:"production",PROD:!0,SSR:!1,VITE_PASS_BAC_SECRET:"..."},t=...;if(t.length>=16)return t;let n=e?.DEV===!0,r=e?.MODE==="test";return n\|\|r?t_:null}` → retourne `null` en `PROD` sans clé |
| Absence de mention de carte physique / grattage / librairie | **OK** | Scan `ModalPassBac.tsx` et `passBac.ts` : **0** match |
| Présence de `1 جويلية 2027` | **OK** | Présent dans `ModalPassBac.tsx` (badge, en-tête, tableau comparatif, confirmations) et `LIBELLE_EXPIRATION_PASS_BAC_AR` dans `passBac.ts` |

### 1.3 Notes d'architecture / défauts résiduels (`P0 / P1 / P2`)
- **P0 :** aucun.
- **P1 :** aucun.
- **P2 (hygiène bundle) :** la constante `PASS_BAC_DEV_SECRET` (`BOUSSOLE-DEV-ONLY-SECRET-NOT-FOR-PROD-2027`) reste émise comme littéral mort/inatteignable (`var t_='BOUSSOLE-DEV-ONLY-SECRET-NOT-FOR-PROD-2027'`) dans `dist/assets/index-*.js` car `getPassBacSecret()` lit `import.meta.env` via une variable locale typée au lieu d'une expression statique `import.meta.env.DEV` que Vite pourrait supprimer en *dead-code elimination*. Elle n'est **jamais** utilisée en `PROD` (`n=false, r=false`).
- **Note structurelle (hors défaut Lot F) :** par construction (vérification symétrique HMAC-SHA256 **100 % hors-ligne** sans serveur), toute valeur `VITE_PASS_BAC_SECRET` injectée au build est embarquée en clair dans `dist/assets/index-*.js`. La protection repose sur la liaison au `رمز الدعم`, le verrouillage 30 s, l'anti-retour d'horloge et l'absence de tout outil générateur dans `dist/`/`public/`.
- **Note CI (hors périmètre Lot F) :** 4 tests pré-existants échouent dans `src/components/__tests__/` (`hubMethodoOutils.test.tsx`, `LecteurAudioMourchid.test.tsx`, `LecteurAudioResume.test.tsx`) sur des fichiers non modifiés par Lot F.

---

## 2. Attaques hostiles en LIVE (`vite preview`, `390×844` RTL Sombre + Clair)

Exécutées sur le build preview compilé avec `VITE_PASS_BAC_SECRET=test-ci-secret-32-chars-minimum-xyz123` (`consoleErrors: []`, `pageErrors: []`, `scrollWidthDark: 390`, `scrollWidthLight: 390`).

| # | Attaque hostile | Résultat observé | Statut |
| :--- | :--- | :--- | :--- |
| **1** | **Falsification `localStorage`** (`{ actif: true, statut: "active", expireLe: "2099-01-01", serial: 1 }` sans code HMAC valide + `reload()`) | `activeBannerCount: 0`, `inputPresentCount: 1` → reste verrouillé en `free` | **PASS** |
| **2** | **Anti-Telegram** (code valide `Q6BM-D8GK-J5RN-ZRBT` généré pour `AAAA-BBBB`, saisi sur l'appareil courant) | Rejeté avec message clair : `الرمز غير صحيح أو لا يطابق رمز الدعم الخاص بهذا الهاتف.` | **PASS** |
| **3** | **Brute-force** (5 mauvais codes consécutifs) | Bouton désactivé (`disabled: true`, `انتظر 30 ثا`), alerte : `محاولات كثيرة — انتظر 30 ثا` | **PASS** |
| **4** | **Activation réelle + persistance** (code `3T29-NC4H-GM3E-QB74` généré via `genererCodePassBac` pour le `رمز الدعم` live + `page.reload()`) | Bandeau actif `مُفعّل` + `1 جويلية 2027` présent et **persistant** après rechargement | **PASS** |
| **5** | **1er juillet + recul d'horloge** (horloge sautée au `02/07/2027` → `reload()`, puis reculée au `15/06/2027`) | `02/07/2027` : `expiredBanner: 1`, `activeBanner: 0`, `maxSeenAt: 1814529600000`, `boussole_error_srs_v1` intact (`KEEP_PROGRESS_XP_420`). Après recul au `15/06/2027` : `expiredBanner: 1`, `activeBanner: 0`, progrès intact | **PASS** |

### Inspection des 2 PNG (`screenshots/lotF-passbac/`)
- **`01-modal-passbac-before-390-dark.png`** : rendu RTL sombre propre à `390×844` sans débordement horizontal, affiche `تفعيل Pass Bac (صالح حتى 1 جويلية 2027)`, `رمز الدعم الخاص بهاتفك` (`0DAE-5034`) + bouton `نسخ`, champ `XXXX-XXXX-XXXX-XXXX`, 0 mention de carte physique.
- **`02-modal-passbac-activated-390-dark.png`** : confirmation active `Pass Bac مُفعّل · صالح حتى 1 جويلية 2027 · رقم #1`, code masqué `5K0M-••••-••••-K2XZ` avec actions `إظهار` et `نسخ`, avertissement de sauvegarde visible.

---

## 3. Sorties des 5 commandes CI

1. **`bun node_modules/typescript/bin/tsc --noEmit`** → `TSC_EXIT=0`
2. **`bunx eslint .`** → `ESLINT_EXIT=0`
3. **`bun run verifier:mojibake`** → `Scanned 597 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`)
4. **`bunx vitest run src/utils/__tests__/passBacCrypto.test.ts src/components/__tests__/ src/components/methodologie/ src/utils/__tests__/garde-fous-anti-anxiete.test.ts`** → `VITEST_EXIT=1` (`30 passed / 33 files`, `397 passed / 401 tests`)
   - `passBacCrypto.test.ts` & `ModalPassBac.test.tsx` : **100 % PASS**
   - 4 échecs pré-existants hors Lot F : `hubMethodoOutils.test.tsx` (1), `LecteurAudioMourchid.test.tsx` (1), `LecteurAudioResume.test.tsx` (2)
5. **`bun scripts/verifier-hors-ligne.mjs`** → `problèmes de cohérence: 0` · `échecs HTTP/type: 0` · `RÉSULTAT : OK — tout le contenu annoncé par le worker est servi réellement par le build.` (`OFFLINE_EXIT=0`)

---

## 4. `git status --short`

```text
 M .gitignore
 M package.json
 M src/components/Ana.tsx
 M src/components/ModalPassBac.tsx
 M src/utils/__tests__/conformitePreLancement.test.tsx
 M src/utils/passBac.node-test.ts
 M src/utils/passBac.ts
 M src/utils/storageRegistry.ts
 M src/vite-env.d.ts
?? .env.local.example
?? docs/verify-lotF.md
?? scripts/generer-code-pass-bac.ts
?? scripts/verifier-env-release.mjs
?? src/components/__tests__/ModalPassBac.test.tsx
?? src/utils/__tests__/passBacCrypto.test.ts
?? src/utils/passBacCrypto.ts
?? tools/generer-pass-bac.ts
?? tools/pass-bac-admin.html
```
