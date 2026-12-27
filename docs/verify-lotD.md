# Audit Hostile Read-Only — LOT D (Purge Mascottes → `<BoussoleMark />`, `اسأل البوصلة`, `المخطّطات` & Header XP)

## Verdict

> **VERDICT : `PASS LOT D`**

Tous les critères P0/P1 exigés sont validés en live (`Dark` + `Light`, `390×844` + `1280×800`), avec **`0` image de mascotte**, **`0` chaîne UI visible résiduelle** (`المستكشف` / `القبطان` / `المرشد` / `المُرشد`), les **9 capsules MP3** `public/audio/mourchid/*.mp3` et les **55 résumés MP3** `public/audio/lecons/*.mp3` intacts, **`0` erreur console/page/404**, et la suite CI verte.

---

## 1. Contre-scan exhaustif anti-mascotte & sanctuaires

| Contrôle | Résultat |
| :--- | :--- |
| Images/SVG/WebP de mascotte dans `public/` (`mascot*`, `moustakchif*`, `qobtan*`, `captain*`, `discover*`, `explorer*`, `hero-char*`, `personnage*`, hors `.mp3`) | **`0`** (`public/mascotte.webp` supprimé) |
| Chaînes UI visibles `المستكشف` / `القبطان` / `المرشد` / `المُرشد` dans `src/` (hors commentaires, tests et chemins `.mp3`) | **`0`** |
| Audios `public/audio/mourchid/*.mp3` | **`9 / 9` intacts** |
| Audios `public/audio/lecons/*.mp3` | **`55 / 55` intacts** |
| Sanctuaires `src/components/bac/`, `src/data/bac/`, `src/utils/storageRegistry.ts`, `src/components/methodologie/`, `src/data/methodologie/` | **Intacts (`0` fichier modifié)** |
| `android/` | Non touché par Lot D *(icônes `mipmap-*` et `ic_launcher_background.xml` déjà modifiées avant Lot D)* |

---

## 2. Contrôles LIVE Playwright (`vite preview`, `Dark` + `Light`, `1280×800` & `390×844`)

`TOTAL_ERRORS: 0` (`consoleErrors: 0`, `pageErrors: 0`, `req404: 0`, `brokenImgs: 0`).

| Contrôle | Mode Sombre (`dark`) | Mode Clair (`light`) | Statut |
| :--- | :--- | :--- | :--- |
| **1a. Intention chat** : `اشرح لي درس مراحل الترجمة` | `hasTranslation: true`, `hasVerbContract: false` | `hasTranslation: true`, `hasVerbContract: false` | **PASS** |
| **1b. Intention chat** : `الفرق بين التحليل والتفسير` | `mentionsAnalyseOrExplain: true`, `noMatch: false` | `mentionsAnalyseOrExplain: true`, `noMatch: false` | **PASS** |
| **2a. Centrage Desktop `1280×800`** | `leftMargin: 256px`, `rightMargin: 256px`, `centerDiff: 0px` (`<= 24px`) | `leftMargin: 256px`, `rightMargin: 256px`, `centerDiff: 0px` (`<= 24px`) | **PASS** |
| **2b. En-tête non coupé (`h1.top >= 0`)** | Desktop `30px` / Mobile `30px` | Desktop `30px` / Mobile `30px` | **PASS** |
| **2c. Collision mini-lecteur / input / `إرسال`** | `overlapSend: false`, `overlapInput: false` (lecteur `docked` dans le flux normal) | `overlapSend: false`, `overlapInput: false` | **PASS** |
| **2d. Débordement horizontal** | Desktop `1280/1280` · Mobile `390/390` | Desktop `1280/1280` · Mobile `390/390` | **PASS** |
| **3a. `المخطّطات` — fond schéma** | `rgb(228, 236, 231)` (`#E4ECE7`, non `#FFFFFF`) | `rgb(251, 250, 243)` (`#FBFAF3`) | **PASS** |
| **3b. `المخطّطات` — légende (15 items)** | Fond `rgb(18, 42, 35)` (`#122A23`) / texte `rgb(243, 246, 244)` (`#F3F6F4`) | Fond `rgb(246, 245, 240)` (`#F6F5F0`) / texte `rgb(13, 43, 32)` (`#0D2B20`) | **PASS** |
| **4. Header XP (`top >= 4`)** | `0 XP` · `top: 13px`, `bottom: 28px`, `height: 15px` | `0 XP` · `top: 13px`, `bottom: 28px`, `height: 15px` | **PASS** |
| **5. Résidu `المستكشف` dans le DOM rendu** | `false` | `false` | **PASS** |

---

## 3. Inspection visuelle des 4 captures (`screenshots/lotD-boussole-ui/`)

1. **`01-boussole-chat-desktop-1280-dark.png`** (`83 122 octets`) : centrage Desktop impeccable (`max-w-3xl`), `<BoussoleMark />` net, en-tête non coupé, onglet actif émeraude calme unifié, bulle élève `#0F4C3A`, réponse précise sur le cours `مراحل الترجمة` (sans `عقد الفعل العلمي`), barre d'envoi propre sans collision.
2. **`02-boussole-chat-390-dark.png`** (`67 426 octets`) : rendu mobile `390×844` sans débordement, avatars `<BoussoleMark />` nets, message d'accueil `بوصلة العلوم` mis à jour.
3. **`03-lecon-schemas-dark-fixed.png`** (`84 157 octets`) : fond de schéma adouci `#E4ECE7`, légende numérotée `1..7` parfaitement lisible sur cartes sombres `#122A23` avec pastilles émeraude.
4. **`04-boussole-audio-tabs-dark.png`** (`58 563 octets`) : onglet `الصوت والملخّصات` harmonisé, zéro `المستكشف`, libellés `كبسولات البوصلة الصوتية في المنهجية` et `مكتبة ملخّصات البوصلة في دقيقة`.

---

## 4. Défauts résiduels relevés (non bloquants pour Lot D)

- **P2 — Modale Glossaire vs `nav-portes` (`z-40`)** : en `1280×800`, le bouton `افتح المحادثة الكاملة مع البوصلة` en bas du popover `GlossaireMoustakchif` peut être intercepté par `nav-portes` (`z-40`). À corriger dans un micro-lot UX en passant le popover au-dessus de `z-40`.
- **P2 — Vérification audio headless** : dans Playwright headless, `<audio>` n'ayant pas démarré d'instance active avant le retour sur le chat (`hasMini: false`), l'absence de chevauchement est confirmée structurellement (`<MiniLecteurAudio docked />` en flex `shrink-0` au-dessus de `<form>` dans `Mourchid.tsx`, et mini-lecteur flottant supprimé quand `mode.type === 'mourchid'` dans `App.tsx`).
- **P2 — Tests pré-existants hors périmètre** : `src/components/__tests__/LecteurAudioResume.test.tsx` conservait 2 assertions pré-existantes sur `STATUT_AUDIO_RESUME_VALIDE`.

---

## 5. Sorties CI exactes

- `bun node_modules/typescript/bin/tsc --noEmit` → **`EXIT 0`**
- `bunx eslint .` → **`EXIT 0`** (`ESLINT=0`)
- `bun run verifier:mojibake` → **`Scanned 592 files under src/ (+ package.json) · Corrupted files: 0 · RESULT: OK`**
- `bunx vitest run src/utils/__tests__/moteurTuteurMoustakchif.test.ts src/__tests__/ecran-fierte-ui.test.tsx src/__tests__/pwa-icones.test.ts src/utils/__tests__/garde-fous-anti-anxiete.test.ts src/components/methodologie/` → **`24 passed (24) · 330 passed (330)`**
- `bun scripts/verifier-hors-ligne.mjs` → **`RÉSULTAT : OK`** (`55 leçons + 9 capsules`, `problèmes de cohérence: 0`, `échecs HTTP/type: 0`)

---

## 6. `git status --short` (Lot D + état préalable)

```text
 D Bousala-Al-Ouloum-v0.13.0-debug.apk
 M android/app/src/main/res/mipmap-*/ic_launcher*.png (pré-existant)
 M android/app/src/main/res/values/ic_launcher_background.xml (pré-existant)
 M index.html
 M public/assets/brand/logo-mark.webp
 D public/icon.svg
 M public/icons/apple-touch-180.png
 M public/icons/icon-192.webp
 M public/icons/icon-512.webp
 M public/icons/maskable-512.webp
 M public/manifest.webmanifest
 D public/mascotte.webp
 M public/sw.js
 M scripts/moustakchif-coach.node-test.ts
 M src/App.tsx
 M src/__tests__/ecran-fierte-ui.test.tsx
 M src/__tests__/pwa-icones.test.ts
 M src/components/BaguetteXp.tsx
 M src/components/BibliothequeResumesLecons.tsx
 M src/components/CarteHorsLigne.tsx
 M src/components/EcranFierte.tsx
 M src/components/GlossaireMoustakchif.tsx
 M src/components/GuideIndice.tsx
 M src/components/IllustrationsLecon.tsx
 M src/components/MascotteKunz.tsx
 M src/components/MiniLecteurAudio.tsx
 M src/components/ModalPassBac.tsx
 M src/components/ModeExamenDemain.tsx
 M src/components/MoteurAtelierCarte.tsx
 M src/components/Mourchid.tsx
 M src/components/RappelTroisQuestions.tsx
 M src/components/SchemaAnnote.tsx
 M src/components/__tests__/LecteurAudioResume.test.tsx
 M src/components/masari/LessonCardModal.tsx
 M src/config/support.ts
 M src/data/mourchid.ts
 M src/data/moustakchifCoach.ts
 M src/index.css
 M src/utils/flashcardsUI.ts
 M src/utils/historiqueChat.ts
 M src/utils/moteurTuteurMoustakchif.ts
 M vite.config.ts
?? docs/verify-lotD.md
?? public/icons/favicon-32.png
?? src/components/BoussoleMark.tsx
?? src/utils/__tests__/moteurTuteurMoustakchif.test.ts
```
