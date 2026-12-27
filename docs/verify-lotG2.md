# VERIFICATION HOSTILE READ-ONLY — LOT G2

**Date :** 2026-12-27  
**Verdict :** **`PASS LOT G2`**  
**Posture :** Auditeur QA hostile + élève 3AS sur mobile `390×844` RTL (Mode Sombre + Mode Clair, `vite preview`)  
**Contrainte respectée :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.

---

## 1. Contrôle statique & Sanctuaires

- **Sanctuaires intacts (`git diff --name-only`) :** **0** fichier interdit modifié (`passBacCrypto.ts`, `ModalPassBac.tsx`, `PassBacTopBanner.tsx`, `EcranParametres.tsx`, `ConsentementInitial.tsx`, `GlossaireMoustakchif.tsx`, `SchemaAnnote.tsx`, `Mourchid.tsx`, `LecteurLecon.tsx`, `data/`, `android/`, `public/audio/`).
  - Note : le working tree regroupe les modifications non commitées de Lot G1 et Lot G2. Les fichiers modifiés par **Lot G2** sont : `src/components/Tadarobati.tsx`, `src/components/Masari.tsx`, `src/components/methodologie/MethodeExpressPanel.tsx`, `src/components/SujetsOfficiels.tsx`, `src/components/__tests__/hubMethodoOutils.test.tsx`.
- **Audit méthodologie Bac (`docs/audit-bac-methodo.md`) :** présent (`7067` octets), factuel et adossé aux composants réels (`SujetsOfficiels.tsx`, `MoteurBoussoleBac.tsx`, `MoteurBacUniversel.tsx`, `GrilleCorrection025`, `ExamBlanc.tsx`).

---

## 2. Tableau des 4 contrôles live Playwright (`390×844` RTL, Sombre + Clair)

`consoleErrors = 0`, `pageErrors = 0`, `overflows (scrollWidth > 390) = 0`.

| # | Contrôle | `390×844` Sombre | `390×844` Clair | Verdict |
|---|---|---|---|---|
| 1 | **`الباك والمنهجية` (2 onglets uniquement)** | `count=2` (`المنهجية`, `مواضيع الباك`), `hasMemoireTab=false` | `count=2` (`المنهجية`, `مواضيع الباك`), `hasMemoireTab=false` | **PASS** |
| 2 | **`الوحدات` (`الذاكرة والفخاخ` + cadenas G1)** | `u1Lock=0`, `u4Lock=1`, `sayad=true`, `flashcards=true`, `drills=true` | `u1Lock=0`, `u4Lock=1`, `sayad=true`, `flashcards=true`, `drills=true` | **PASS** |
| 3 | **Hub `المنهجية` épuré** | `dictBtn=0`, `gpsBtn=0`, `refRow=0`, `stations=4`, `chaine=true`, `banque=true` | `dictBtn=0`, `gpsBtn=0`, `refRow=0`, `stations=4`, `chaine=true`, `banque=true` | **PASS** |
| 4 | **`مواضيع الباك` + `باك 2026 - م1` sans chrono + `قاعة الامتحان`** | `quickBar=0`, dates cohérentes `2023–2026` (`6` officiels `2024–2026` + `2` entraînement `2023`), `exTabs=3`, `barHasDurationMin=false`, `hasCountdown=false`, `ex2/ex3='true'`, `salleTimer=true` | `quickBar=0`, dates cohérentes `2023–2026`, `exTabs=3`, `barHasDurationMin=false`, `hasCountdown=false`, `ex2/ex3='true'`, `salleTimer=true` | **PASS** |

---

## 3. Inspection visuelle des 4 captures (`screenshots/lotG2-nav-bac/`)

1. **`01-wahadati-with-memory-tab-390-dark.png`** — Page `الوحدات` avec `المسار والوحدات` | `الذاكرة والفخاخ (15)`, bandeau fin doré `Pass Bac` intact, `u1`/`u2` sans cadenas et `u3`/`u4` avec pastille dorée `Pass Bac`.
2. **`02-methodo-hub-clean-390-dark.png`** — `الباك والمنهجية` avec 2 onglets uniquement (`المنهجية` | `مواضيع الباك`), Hub épuré : 4 Stations (`01`→`04`) + `رتّب الآلية (11 وحدة)` + `بنك التحدّيات`, sans `قاموس الأفعال` ni `بوصلة التمرين`.
3. **`03-bac-menu-guided-390-dark.png`** — Onglet `مواضيع الباك` sans barre `تمرين واحد في 15 د`, plage `2023–2026` cohérente entre titre et badge (`6 مواضيع رسمية (2024–2026) + موضوعان تدريبيان (2023)`), et sous-titres explicatifs clairs sur chaque outil.
4. **`04-bac-sujet-ex-by-ex-notimer-390-dark.png`** — Sujet `باك 2026 · م1` ouvert en mode exercice par exercice (`التمرين 1 · 5 ن` | `التمرين 2 · 7 ن` | `التمرين 3 · 8 ن`), zéro chronomètre ni mention de durée.

---

## 4. Défauts résiduels

- **P0 :** Aucun.
- **P1 :** Aucun.
- **P2 (cosmétique mineur, non bloquant) :** Dans `03-bac-menu-guided-390-dark.png`, la parenthèse `(2023)` du badge `6 مواضيع رسمية (2024–2026) + موضوعان تدريبيان (2023)` se coupe sur 2 lignes à `390px`. Une formule plus courte (`6 رسمية 2024–2026 + 2 تدريبية 2023`) ou un `whitespace-nowrap` sur `(<BdiLtr>2023</BdiLtr>)` évitera cette coupure.

---

## 5. Sorties CI (re-exécutées en lecture seule)

- `bun node_modules/typescript/bin/tsc --noEmit` → **`TSC_EXIT=0`**
- `bunx eslint .` → **`ESLINT_EXIT=0`**
- `bun run verifier:mojibake` → **`Scanned 603 files under src/ (+ package.json) · Corrupted files: 0 · RESULT: OK` (`MOJIBAKE_EXIT=0`)**
- `bunx vitest run src/components/methodologie/ src/components/bac/ src/components/__tests__/hubMethodoOutils.test.tsx src/utils/__tests__/passBacCrypto.test.ts src/utils/__tests__/garde-fous-anti-anxiete.test.ts` → **`Test Files 26 passed (26) · Tests 350 passed (350)`**
- `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK — problèmes de cohérence: 0, échecs HTTP/type: 0` (`OFFLINE_EXIT=0`)**

---

## 6. `git status --short`

```text
 M src/App.tsx
 M src/components/Ana.tsx
 M src/components/BaguetteXp.tsx
 M src/components/GlossaireMoustakchif.tsx
 M src/components/Masari.tsx
 M src/components/SujetsOfficiels.tsx
 M src/components/Tadarobati.tsx
 M src/components/__tests__/hubMethodoOutils.test.tsx
 M src/components/masari/UniteRoomPanel.tsx
 M src/components/methodologie/MethodeExpressPanel.tsx
 M src/components/mindmap/UnitCardsMiniList.tsx
 M src/utils/passBac.ts
 M src/utils/storageRegistry.ts
 M src/utils/telemetry.ts
?? docs/audit-bac-methodo.md
?? docs/verify-lotG1.md
?? docs/verify-lotG2.md
?? src/components/ConsentementInitial.tsx
?? src/components/EcranParametres.tsx
?? src/components/PassBacTopBanner.tsx
?? src/components/__tests__/ConsentementInitial.test.tsx
?? src/components/__tests__/PassBacLocksG1.test.tsx
?? src/components/__tests__/PassBacTopBanner.test.tsx
```
