# Rapport de Vérification Hostile — Lot E2 (`LecteurLecon` en micro-étapes)

- **Date :** 2026-12-27
- **Posture :** Audit QA hostile en lecture seule sur `src/`, `public/`, `package.json`.
- **Verdict tranché :** **`PASS LOT E2`**

---

## 1. Contrôles statiques sur `git diff` / `git status`

### 1.1. Sanctuaires intacts
Aucun fichier modifié dans les sanctuaires interdits :
- `src/components/methodologie/**` : **0**
- `src/components/bac/**` : **0**
- `src/data/**` : **0**
- `src/utils/storageRegistry.ts` : **0**
- `src/utils/moteurTuteurMoustakchif.ts` : **0**
- `android/**` : **0**
- `public/audio/**` : **0**

> **Note de contexte (P2 process) :** Lot E1 n'ayant pas été commité avant le démarrage de Lot E2, `git status --short` cumule les fichiers de Lot E1 (`AudioMourchidBloc.tsx`, `GlossaireMoustakchif.tsx`, `IllustrationsLecon.tsx`, `Mourchid.tsx`, `SchemaAnnote.tsx`, `SchemaAnnote.test.tsx`) et de Lot E2 (`LecteurLecon.tsx`, `LeconStepperBar.tsx`, `LecteurLeconSteps.test.tsx`).

### 1.2. Audit anti-perte de contenu dans `LecteurLecon.tsx`
- **`الفهم والمحاكي` (3 micro-étapes dynamiques non vides) :**
  1. `الفكرة والمشكل` (`lecon.missionAr`) — incluse uniquement si non vide.
  2. `المحاكي والشرح التفاعلي` (`iframe` HTML/simulateur) — reste montée en `hidden` sur les autres étapes afin de précharger silencieusement, conserver l'état interactif et garantir la compatibilité de `LecteurLecon.test.tsx`.
  3. `فخّ الباك والقاعدة` (`lecon.commonErrorAr` + `lecon.vocabulary`) — incluse uniquement si non vide, avec CTA final **`الانتقال إلى المخطّطات ←`**.
- **`المخطّطات` :** appel `<IllustrationsLecon lessonId={lessonId} unitId={unite?.id} />` (Lot E1) intégralement préservé.
- **`الخلاصة والصوت` (lecteur audio fixe en haut + 3 micro-étapes dynamiques non vides) :**
  - **En permanence au-dessus du stepper :** `<LecteurAudioResume lessonId={lessonId} />`.
  - Étape 1 : `الخلاصة المركّزة` (`mechanismAr`, `evidenceAr`, `BoutonMoustakchif`).
  - Étape 2 : `مصطلحات وقواعد الباك` (`vocabulary` + `commonErrorAr`).
  - Étape 3 : `اختبار التذكّر السريع` (`EscalierFinLecon` — quiz 4 questions 90s, pont méthodologie, leçon suivante / boss Bac).
- **Toggle `عرض الكل` (`lecon-toggle-full`) :** affiche 100 % des blocs ensemble sur les deux onglets.

---

## 2. Inspection visuelle des 4 captures LIVE (`390×844` RTL, vrai Mode Sombre)

| Capture | Taille | Constat visuel |
| --- | --- | --- |
| `01-lecon-comprendre-step1-390-dark.png` | `80 847 o` | Mode Sombre réel (`#0D211B` / `#122A23`), barre `الخطوة 1 من 3 · الفكرة والمشكل`, pastilles numérotées cliquables, bouton `عرض الكل`, carte `الإشكالية العلمية` aérée, `→ السابق` / `التالي ←` immédiatement accessibles. Zéro mur vertical. |
| `02-lecon-comprendre-simulator-390-dark.png` | `96 505 o` | `الخطوة 2 من 3 · المحاكي والشرح التفاعلي`, `iframe` synchronisée en Mode Sombre avec titre et objectif scientifique nets, navigation `→ السابق` / `التالي ←` en bas. |
| `03-lecon-resume-audio-step1-390-dark.png` | `115 514 o` | Lecteur audio 1 min (`0:58`) visible immédiatement en haut sans scroll, stepper `الخطوة 1 من 3 · الخلاصة المركّزة` et cartes `الخطوات السببية` propres et lisibles en Mode Sombre. |
| `04-lecon-resume-quiz-laststep-390-dark.png` | `121 411 o` | Lecteur audio toujours accessible en haut, barre de progression pleine (`الخطوة 3 من 3 · اختبار التذكّر السريع`), carte `EscalierFinLecon` (`ثبّت هذا الدرس الآن (4 أسئلة · 90 ثا) ←`) nette et contrastée. |

---

## 3. Contrôle contraste Dark Mode & tests automatisés

- **Dark Mode :** tous les blocs de `LeconStepperBar.tsx` et `LecteurLecon.tsx` utilisent les tokens `dark:bg-[#0D211B]`, `dark:bg-[#122A23]`, `dark:border-[#1F4A3D]`, `dark:text-emerald-300`. Aucun texte clair illisible sur fond blanc observé sur les 4 captures.
- **Tests unitaires `LecteurLeconSteps.test.tsx` :** prouve les étapes dynamiques non vides, la navigation `التالي ←` / `→ السابق`, les pastilles `lecon-step-dot-*`, le toggle `عرض الكل`, le CTA vers `المخطّطات`, la présence constante de l'audio, le quiz `EscalierFinLecon`, et la réinitialisation à l'étape 1 au changement de leçon.

---

## 4. Sorties des 5 commandes CI

| Commande | Résultat |
| --- | --- |
| `bun node_modules/typescript/bin/tsc --noEmit` | **`EXIT=0`** |
| `bunx eslint .` | **`EXIT=0`** |
| `bun run verifier:mojibake` | **`Scanned 594 files · Corrupted files: 0 · RESULT: OK (EXIT=0)`** |
| `bunx vitest run src/components/__tests__/LecteurLeconSteps.test.tsx src/components/__tests__/SchemaAnnote.test.tsx src/utils/__tests__/moteurTuteurMoustakchif.test.ts src/components/methodologie/ src/utils/__tests__/garde-fous-anti-anxiete.test.ts` | **`24 passed (24) · 335 passed (335) · EXIT=0`** |
| `bun scripts/verifier-hors-ligne.mjs` | **`RÉSULTAT : OK · 0 problème de cohérence · 0 échec HTTP (EXIT=0)`** |

*(Build production validé juste avant : `vite build` `EXIT=0`, version `d9bc8efff62872c91baa`.)*

---

## 5. Défauts résiduels

- **P0 :** aucun.
- **P1 :** aucun.
- **P2 (mineurs, non bloquants) :**
  1. Sur `الخلاصة والصوت` (`03-lecon-resume-audio-step1-390-dark.png`), le bouton `عرض الكل` passe sur une seconde ligne sous le sous-titre `اسمع الملخّص في دقيقة...` (`flex-wrap`). Un `items-start flex-nowrap` le garderait aligné en haut à gauche comme sur `الفهم والمحاكي`.
  2. `git status --short` cumule Lot E1 et Lot E2 (à commiter proprement par l'utilisateur).

---

## 6. `git status --short` (zéro script temporaire laissé)

```text
 M src/components/AudioMourchidBloc.tsx
 M src/components/GlossaireMoustakchif.tsx
 M src/components/IllustrationsLecon.tsx
 M src/components/LecteurLecon.tsx
 M src/components/Mourchid.tsx
 M src/components/SchemaAnnote.tsx
 M src/components/__tests__/SchemaAnnote.test.tsx
?? docs/verify-lotE2.md
?? src/components/LeconStepperBar.tsx
?? src/components/__tests__/LecteurLeconSteps.test.tsx
```

**Conclusion :** **`PASS LOT E2`** — aucune régression fonctionnelle, zéro étape vide, réduction nette de la fatigue de scroll sur `390×844` RTL en Mode Sombre et les 5 checks CI sont au vert.
