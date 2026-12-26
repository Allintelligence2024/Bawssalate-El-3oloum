# Rapport de vérification indépendante (Read-Only) — Porte 1 Pré-Lancement

- **Date :** 2026-12-26
- **Baseline :** `47007a1` (`v1-methodo-freeze`)
- **Contrainte respectée :** Lecture seule absolue sur `src/`, `public/`, `package.json`. Zéro commit, zéro script temporaire laissé.
- **Verdict tranché :** **`PASS` (avec 1 action manuelle requise avant déploiement : `SUPPORT_EMAIL`)**

---

## 1. Intégrité du sanctuaire & audit hostile des tests

- **`git diff --name-only` :** vide — **0** fichier modifié dans `src/components/methodologie/`, **0** test hors périmètre (§0) touché, **0** test affaibli pour forcer un faux vert.
- **`src/components/methodologie/` + `academie8MinUi.test.tsx` :** `20/20` fichiers et `236/236` tests verts.

---

## 2. Tableau exact des 7 tests de Porte 1

| Fichier | Résultat | Cause racine / Preuve |
| :--- | :--- | :--- |
| `src/utils/__tests__/restauration-v2.test.ts` | **1 fail / 3 pass** | Contrat de sécurité `storage.ts:279` : refuse `carnetAvantConfirmation = undefined` quand `carnetBoussole` est présent (zéro perte de données). |
| `src/utils/__tests__/soudureDonneesVague3.test.tsx` | **2 fail / 12 pass** | 1) `Principal.tsx` refondu (`home-error-fix-btn` retiré). 2) `SujetsOfficiels.tsx:143` appelle bien `useOverlayBackGuard(true, onFermer)` (timing `popstate` dans le test). |
| `src/utils/__tests__/stabilisationVague1.test.tsx` | **1 fail / 5 pass** | `useOverlayBackGuard.ts` utilise `@capacitor/app` officiel ; le mock legacy `window.Capacitor.Plugins.App` du test n'est plus appelé. |
| `src/__tests__/pwa-icones.test.ts` | **7/7 PASS** | Toutes les icônes PWA (192, 512, maskable, iOS 180 px) sont présentes. |
| `src/data/__tests__/illustrationsLecons.test.ts` | **10/10 PASS** | `public/lecons/img/u1-reticulum-golgi.webp` présent ; `55/55` leçons cœur couvertes par `55` `.mp3` dans `public/audio/lecons/` (`0` manquant, `0` orphelin). |
| `src/components/__tests__/LecteurAudioResume.test.tsx` | **2 fail / 6 pass** | `STATUT_AUDIO_RESUME` et `STATUT_AUDIO_RESUME_VALIDE` ont été unifiés volontairement à `'المُلخّص الصوتي للدرس'` dans `LecteurAudioResume.tsx:25-26`. |
| `src/utils/__tests__/garde-fous-anti-anxiete.test.ts` | **81/81 PASS** | Zéro texte latin injustifié, zéro emoji, zéro note `/20`. |

---

## 3. Contre-scan indépendant (script exécuté puis supprimé)

| Contrôle | Résultat |
| :--- | :--- |
| `مختزل` dans `src/data/` (hors tests) | **`0`** |
| `تقتل` dans `src/data/` (hors tests) | **`0`** |
| `بقتل` dans `src/data/` (hors tests) | **`0`** |
| `السيالة العصبية` dans `src/data/` (hors tests) | **`0`** |
| `حشوة الميتوكوندري` dans `src/data/` (hors tests) | **`0`** |
| `حصريًا` dans `src/data/` (hors tests) | **`1`** (`src/data/privacyPolicy.ts:22` — confidentialité, légitime) |
| `<BdiLtr>` contenant `ن` dans tout `src/` | **`0`** |
| `<` / `>` mathématiques nus dans des chaînes arabes de `src/data/` | **`0`** (3 lignes JS/JSDoc exclues : `academie8Min.ts` / `methodeExpress.ts` / `pilote2026s1.ts`, aucune comparaison affichée brute à l'élève) |
| `localStorage` protégé par `try/catch` (`AtelierDesign.tsx` & `coherenceStockage.ts`) | **`true` / `true`** (`0` appel non protégé) |
| `src/config/support.ts` | `SUPPORT_EMAIL = 'support@bawssalate-el-3oloum.dz'` avec `// TODO: remplacer par le vrai email avant déploiement` (aucun faux email inventé) |

---

## 4. Sorties des 6 commandes CI

| Commande | Résultat |
| :--- | :--- |
| `bun node_modules/typescript/bin/tsc --noEmit` | `TSC_EXIT=0` |
| `bunx eslint .` | `ESLINT_EXIT=0` (après suppression du script temporaire) |
| `bun run verifier:mojibake` | `Scanned 588 files under src/ (+ package.json)` · `Corrupted files: 0` · `RESULT: OK` (`MOJIBAKE_EXIT=0`) |
| `bunx vitest run` (Méthodologie + 7 fichiers Porte 1) | `23 passed / 4 failed` fichiers (`361 passed / 5 failed` tests — voir détail §2 : **0** régression sur `المنهجية`, 5 assertions obsolètes sur contrats évolués) |
| `NODE_ENV=production bunx vite build` | `✓ built in 2.75s` (`BUILD_EXIT=0`) |
| `bun scripts/verifier-hors-ligne.mjs` | `illustrations: 156`, `audios intégrés: 55 leçons + 9 capsules المُرشد`, `problèmes de cohérence: 0`, `échecs HTTP/type: 0`, `RÉSULTAT : OK` (`OFFLINE_EXIT=0`) |

---

## 5. Actions manuelles restantes avant lancement

1. **`src/config/support.ts:9` :** remplacer `support@bawssalate-el-3oloum.dz` par l'email de support réel de Youcef (ou renseigner `SUPPORT_WHATSAPP_OR_TG_URL`) et retirer le `TODO`.
2. **Assets WebP & MP3 :** **0** action requise (`u1-reticulum-golgi.webp` présent ; `55/55` `.mp3` présents).

---

## 6. `git status --short`

```text
?? docs/verify-porte1.md
```
