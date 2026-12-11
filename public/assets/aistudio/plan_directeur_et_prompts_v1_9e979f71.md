# بوصلة العلوم (Bawssalate El 3oloum) — Plan Directeur V1 & Prompts Agents

> **Objectif :** Lancer un APK Android V1 propre, 100 % hors-ligne, crédible pour les élèves algériens de Terminale (Bac SVT, 17–18 ans) et prêt pour la conversion **Pass Bac (500 DA — paiement unique jusqu'à juin 2027)**.

---

## 1. Résumé des Décisions Stratégiques & Produit

### A. Identité Visuelle & Maturité (Gen Z — 17/18 ans)
* **Abandon des mascottes enfantines :** Fini la peluche verte de jungle et le robot mignon. Un élève de Terminale qui révise à 23 h veut un outil qui le respecte (esprit *Notion / Obsidian / Linear / Apple Fitness*).
* **Logo officiel :** Une **boussole géométrique minimaliste** (cadran fin + aiguille affûtée émeraude `#10B981` et blanc mat sur fond `#070B0A`), lisible en `48×48px` sur Play Store et dans le header, accompagnée d'une typographie arabe sobre sans biseau 3D.
* **Progression dans `مستواي` :** Remplacement du personnage par **5 boussoles évolutives en métal et verre** (`مبتدئ` → `مكتشف` → `محلّل` → `خبير` → `بطل 20/20`) en PNG/WebP légers + animations CSS 60fps (**zéro `<svg>` décoratif**).
* **Audio :** `المستكشف` devient **`المُلخّص الصوتي`** représenté par 3 barres d'onde sonore minimalistes.

### B. Ergonomie « Serious Study Studio » & Règles Anti-Surcharge
1. **Loi du Bouton Unique :** Maximum **1 seul CTA vert principal** par écran visible. Jamais deux cartes « Répare ta faiblesse » qui se contredisent.
2. **Universal `<FocusShell>` :** Dès qu'un élève lance un atelier, un exercice, un labo ou un sujet de Bac, on **masque** la barre de navigation du bas, le header XP/mascotte et toutes les bannières. On n'affiche que `[ × ] + barre de progression` en haut, la question/document au centre, et **1 bouton collé en bas**.
3. **Zéro écran de configuration (Lobby) :** L'application pré-sélectionne automatiquement l'unité actuelle du lycée (`onboarding.uniteDepart`) et démarre directement à la Question 1.
4. **Règle BiDi & Maths :** Toutes les fractions, notes et unités (`0 / 29 درس`, `-1.25 ن`, `0.25 ن`, `pH = 7`, `70°C`) sont encapsulées dans `<Bdi dir="ltr" className="inline-block whitespace-nowrap">`.

### C. Rituel de 23 h (5 à 15 minutes — Zéro Clavier)
* **`عيّان (3 د)` :** 1 clic direct depuis `اليوم` → 3 questions réflexes `صحّ / فخّ` sur l'unité actuelle → 1 assemblage d'étiquettes (glisser/cliquer) → écran de sortie apaisant **`خلاصة الليلة · طفي تليفونك وارقد مرتاح`**.
* **`لاباس (10–15 د)` :** Capsules audio MP3 (`المُلخّص الصوتي`) + exercices visuels rapides sans clavier.

### D. Révolution de la Section BAC (Zéro Effet Marathon 4h30)
* **Unification des modes :** Suppression de la séparation confuse « Mode Boussole » vs « Mode Normal ». Il n'existe qu'**un seul écran Bac propre** où `🧭 كيفاش نجاوب؟` est un bouton d'aide replié (Bottom Sheet à la demande).
* **Découpage en 3 Épisodes :** Chaque sujet officiel (2023–2026) est jouable par exercice indépendant (`ت1 · 5 ن`, `ت2 · 7 ن`, `ت3 · 8 ن`) avec sauvegarde automatique et cumul sur `/20` dans `مستواي`.
* **Défi 1 Document (5 min) :** `تحدّي وثيقة باك (5 د)` pioché directement dans les figures existantes (2023–2026).
* **Auto-évaluation réelle `0.25 ن` :** Chaque correction officielle ONEC affiche des cases à cocher `0.25 ن` qui calculent la vraie note de l'élève.
* **Simulation 4h30 :** Présentée comme mode bureau du week-end (`ورقة وقلم`), sur le même écran propre avec corrigé verrouillé jusqu'à la fin.

### E. Organisation 2013–2026 (Pour la V2 Janvier — Gelé pour la V1)
* **2022–2026 :** Sujets complets officiels en 3 épisodes (`5 / 7 / 8`). *(V1 = 8 sujets complets 2023–2026 déjà vérifiés).*
* **2017–2021 :** Meilleurs documents/exercices isolés classés par Unité (`الوحدات` / `تحدّي وثيقة 5 د`).
* **2013–2016 :** Recyclés uniquement en Textes Scientifiques (Ex 1) et pièges rapides (`صيّاد الفخاخ`).
* **Double Tag :** `uniteId` + `techniqueId` (5 réflexes clés) + `ideeCle` + `niveau`.

---

## 2. Plan de Bataille 24 Heures (Release V1 APK)

### Phase 1 — Exécution Parallèle en 5 Branches Isolées (H0 à H12)
*Interdiction absolue de modifier les fichiers d'une autre branche pour éviter tout conflit Git.*

| Branche | Périmètre fichiers | Mission V1 |
| :--- | :--- | :--- |
| `fix/brand-mostaway` | `public/assets/brand/`, `public/assets/progress/`, `Header`, `Onboarding`, `Ana.tsx`, `ArbreAnalyse.tsx`, config `dateBac` | Nouveau logo boussole minimaliste, 5 PNG de boussole évolutive, `dateBac` → `2027-06-15`, compteur dynamique des 8 sujets Bac, fix BiDi `0 / 29 درس`, fond modale onboarding `fixed inset-0`. |
| `feat/today-23h` | `Principal.tsx`, `SessionRapide23h.tsx`, `public/assets/studio/icons/` | Refonte `اليوم` en style Serious Study Studio (1 seul CTA vert). Câblage direct de `عيّان (3 د)` (3 pièges `صحّ / فخّ` → 1 assemblage → `خلاصة الليلة · طفي تليفونك وارقد مرتاح`). |
| `feat/units-studio` | `Masari.tsx` + vue détail unité | Alignement sur le design de `مستواي` (3 bannières PNG de domaines, accordéons CSS Grid, zéro `<svg>` décoratif, `المُلخّص الصوتي`). |
| `feat/bac-episodes` | `Tadarobati.tsx`, `Methodologie.tsx`, `SujetsOfficiels.tsx`, `FocusShell.tsx` | Nettoyage `Methodologie.tsx` (1 hero, liste 1 colonne). 8 sujets (2023–2026) en 3 épisodes (`ت1`, `ت2`, `ت3`) cumulés sur `/20`. Ajout `تحدّي وثيقة باك (5 د)`. `<FocusShell>` strict sur tout exercice actif. |
| `feat/pass-bac-v1` | `PassBacModal.tsx` + config Free/Pro | Frontière Gratuit (Unités 1–2 + 2 sujets Bac complets + `عيّان 3 د`) vs Pass Bac 500 DA (jusqu'à juin 2027) + flux d'activation simple. |

### Phase 2 — Fusion & QA Automatisé (H12 à H18)
1. Fusion séquentielle dans `main` : `fix/brand-mostaway` → `feat/pass-bac-v1` → `feat/units-studio` → `feat/today-23h` → `feat/bac-episodes`.
2. Enregistrement de tous les nouveaux PNG dans `public/sw.js`.
3. Validation 0 erreur : `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `node scripts/verifier-hors-ligne.mjs`.
4. Audit Chromium `390×844` (Dark & Light, `dir="rtl"`) : 0 erreur console, 0 404, 0 débordement horizontal, `<= 1` CTA vert par écran.

### Phase 3 — Build APK & Test Mode Avion (H18 à H24)
* Compiler l'APK release signé, l'installer sur un vrai smartphone Android, activer le **Mode Avion**, dérouler tout le parcours (`Onboarding` → `عيّان 3 د` → `Audio` → `Épisode 1 Bac 2026 + 0.25 ن` → `مستواي` → `Pass Bac 500 DA`), puis envoyer aux 5 premiers élèves testeurs.

---

## 3. Prompts Prêts à Copier-Coller pour Tes Agents

### Prompt 1 — Orchestrateur 24h (À donner en priorité pour le Sprint V1)

```markdown
# 24H RELEASE SPRINT — STRICT ORCHESTRATION RULES (Bawssalate El 3oloum V1 APK)

## HARD SCOPE FREEZE (DO NOT TOUCH)
- DO NOT encode or draw diagrams for archived 2013–2022 Bac subjects (keep only the 8 verified 2023–2026 subjects published).
- DO NOT generate heavy video loops (use crisp compressed PNG/WebP <= 90KB + 60fps CSS motion).
- DO NOT add new features outside the 5 locked tracks below.

## PARALLEL FILE OWNERSHIP (ZERO MERGE CONFLICTS)
Spawn exactly 5 isolated worker branches with strict write boundaries:
1. Branch `fix/brand-mostaway`: Brand logo PNGs, 5 compass rank PNGs, Header, Onboarding modal backdrop (`fixed inset-0`), `Ana.tsx`, `ArbreAnalyse.tsx`, `dateBac` -> `2027-06-15`, dynamic published Bac count, BiDi `<Bdi>` fix on `0 / 29 درس`.
2. Branch `feat/today-23h`: `Principal.tsx`, new `SessionRapide23h.tsx`, matte PNG studio icons (`public/assets/studio/icons/`). Clicking `عيّان (3 د)` drops immediately into 3 tap-only `صحّ / فخّ` traps -> 1 tap-order card -> `خلاصة الليلة · طفي تليفونك وارقد مرتاح`.
3. Branch `feat/units-studio`: `Masari.tsx` + Unit detail view. Serious Study Studio aesthetic reusing the 3 domain PNG banners, CSS Grid accordions, zero UI `<svg>`, clean audio player (`المُلخّص الصوتي`) and unit links.
4. Branch `feat/bac-episodes`: `Tadarobati.tsx`, `Methodologie.tsx`, `SujetsOfficiels.tsx`, `FocusShell.tsx`. Clean 1-CTA `Methodologie.tsx`; split each of the 8 published Bac exams into 3 resumable episodes (`ت1 5ن`, `ت2 7ن`, `ت3 8ن`) that auto-sum to `/20`; add `تحدّي وثيقة باك (5 د)` sourced from existing 2023–2026 figures; enforce `<FocusShell>` (zero nav/header) on all active exercises.
5. Branch `feat/pass-bac-v1`: `PassBacModal.tsx` + Free/Pro gate config (Free = Units 1–2 + 2 full 2023–2026 Bac exams + `عيّان 3 د`; Pass Bac = 500 DA until June 2027).

## MERGE & RELEASE GATE
After all 5 branches pass local typecheck, one Integrator agent merges sequentially into `main`, registers all new assets in `public/sw.js`, and must pass ALL gates with 0 errors:
- `npx tsc --noEmit`
- `npm run lint`
- `npm test`
- `npm run build`
- `node scripts/verifier-hors-ligne.mjs`
- Headless Chromium visual audit at `390x844` (Dark + Light, `dir="rtl"`): 0 console errors, 0 404s, 0 horizontal overflow, <= 1 primary green CTA per viewport.
```

---

### Prompt 2 — Simplification Chirurgicale de l'Intérieur des Outils (`Methodologie` + `<FocusShell>`)

```markdown
# SURGICAL INSIDE-TOOL SIMPLIFICATION SPRINT (ZERO-CLUTTER ARCHITECTURE)
# App: Bawssalate El 3oloum (بوصلة العلوم — Mobile-First 390x844, RTL Arabic)

## CRITICAL RULE
SUBTRACT, DO NOT ADD. Simplify by deleting redundant blocks, collapsing chrome, and enforcing strict UI budgets inside every single tool and page.

## FIVE MANDATORY UX LAWS
1. **Strict Screen Budget:** Max 1 primary filled green CTA per viewport; max 3 distinct visual sections; max 3 elements per list row (`Title <= 5 words` + `1 short line` + `1 status`); single subtle lock icon (`🔒`) on Pass Bac items (never duplicate lock pills + buttons).
2. **Universal `<FocusShell>`:** Inside EVERY active exercise/workshop/exam/lab, HIDE global header, HIDE bottom nav bar, HIDE parent hub cards and quotes. SHOW ONLY: `48px` top bar (`[ × ]` + progress bar) + clean active workspace + 1 sticky bottom button.
3. **Zero Lobby / Setup Screens:** Pre-select `onboarding.uniteDepart` automatically and drop straight into Question 1.
4. **Progressive Disclosure:** Move secondary tools (`كراس الجيب`, `بنكي`, `X-Ray`) into one compact top icon/sheet. Move `علوم تجريبية | رياضيات` into Settings.
5. **Zero Math / BiDi Bugs:** Wrap EVERY number+symbol expression in `<Bdi dir="ltr" className="inline-block whitespace-nowrap">`. Derive all counts from a single source of truth.

## PRIORITY TARGET: `Methodologie.tsx`
Replace the 8-block layout with ONLY 3 clean zones:
1. Compact `48px` sub-header (`[ ← رجوع ]` · `منهجية البوصلة` · `[ كراس الجيب ]`).
2. ONE single Smart Hero Card (delete the duplicate second hero card) with 1 green CTA (`أصلحها الآن — 3 د ←`).
3. Clean 4-stage pills (`1. اقرأ` · `2. استغلّ` · `3. حرّر` · `4. صحّح`) + full-width single-column workshop rows underneath.
DELETE: duplicate hero card, filière toggle, `4 سا و30 د` strip, `كلّ الورشات (17)`, bottom `X-Ray`/`سبرينت` full cards, and motivational quote card.
```

---

### Prompt 3 — Unification de la Section BAC (Un Seul Parcours Propre)

```markdown
# SURGICAL BAC SECTION SIMPLIFICATION PROMPT (ONE UNIFIED EXAM FLOW)
# Target: `Tadarobati.tsx`, `SujetsOfficiels.tsx`, `EntraineurSujet.tsx`, `BacPasAPas.tsx`, `SimulationEpreuve.tsx`, `ExamenReadiness.tsx`, `BaniTexteScientifique.tsx`

## FIVE MANDATORY LAWS
1. **ONE Single Way to Solve a Bac Subject:** Delete the mode switcher between "Bawssala Mode" and "Normal Mode". Render ONE clean Bac Paper Flow: `السند` -> Zoomable Document/SVG (zero spoiler captions) -> `التعليمة`.
2. **Bawssala Is a 1-Tap Helper, Never a Wall of Text:** Never pre-expand methodology boxes above questions. Show ONE subtle chip `🧭 كيفاش نجاوب؟` opening a clean half-screen Bottom Sheet on tap (Task type + 3 short steps + #1 trap).
3. **Paper-First by Default, Optional Typing in 1 Tap:** Show `حلّ على ورقتك، أو:` + inline toggle `✍️ اكتب إجابتك هنا`. One sticky primary bottom button: `اعرض التصحيح الرسمي` -> reveals official ONEC `0.25 ن` interactive rubric checkboxes -> computes live `/5`, `/7`, `/8` -> `/20` score.
4. **Exam Simulation (`4h30`) Uses the Exact Same Screen:** Calm timer in `48px` top bar; locks hints & correction until `أنهيت الامتحان`.
5. **Universal `<FocusShell>` & Clean Setup:** Delete defensive 3-line intros on `ExamenReadiness` and `ExamBlanc`; guarantee `ابدأ الاختبار` CTA is 100% visible above the fold on `390x844`.
```

---

### Prompt 4 — Audit & Organisation Canonique des Fichiers BAC (Pour Nettoyage / V2)

```markdown
# FULL BAC FILES AUDIT, VERIFICATION & CANONICAL ORGANIZATION PROMPT
# Goal: Put every Bac subject and asset into one clean canonical registry (`src/data/bac/`).

## CANONICAL STRUCTURE
src/data/bac/
  index.ts       # Single source of truth: SUJETS_PUBLIES (newest first), SUJETS_ARCHIVES, helpers by year/unit/id
  types.ts       # Strict TypeScript schema
  publies/       # 100% complete, document-verified exams (2023–2026)
  archives/      # Incomplete 2013–2022 exams isolated from student bundle
  figures/       # Clean offline SVG & HTML table definitions indexed by sujetId + exerciceIndex + docId

## RULES
1. Verify every published exam sums to `5 + 7 + 8 = 20`, has valid `uniteId` (`u1`–`u11`), and matches every referenced document label (`الوثيقة`, `الشكل`, `الجدول`).
2. Replace ALL hardcoded `30 موضوعًا` strings across the entire app with dynamic counts from `SUJETS_PUBLIES.length`.
3. Add automated `node:test` integrity guard (`src/__tests__/bacIntegrity.test.ts`) verifying points, units, documents, and non-empty `0.25 ن` rubrics.
```

---

### Prompt 5 — Design « Serious Study Studio » (`اليوم`, `الوحدات`, `الباك والمنهجية`)

```markdown
# FLAGSHIP "SERIOUS STUDY STUDIO" REDESIGN SPRINT
# Visual Standard: Match the craft, Light/Dark elegance, and 60fps CSS motion of `مستواي` — tuned for SERIOUS, CALM, HIGH-FOCUS BAC SVT STUDY.

## VISUAL RULES
- Zero `<svg>` in UI chrome/cards (keep scientific SVGs strictly for Bac exam documents and science labs).
- Matte Academic 3D-Glass PNG Icon Set (`public/assets/studio/icons/`, <= 25 KB each): `icon-desk-study.png`, `icon-exam-paper.png`, `icon-method-compass.png`, `icon-lab-flask.png`, `icon-mindmap.png`, `icon-timer.png`, `icon-audio.png`, `icon-rescue.png`.
- Reuse the 3 Domain PNG banners (`domain-1-proteines.png`, `domain-2-energie.png`, `domain-3-tectonique.png`) in `الوحدات`.
- Dark Mode: `#070B0A` / `#081C15` canvas, `#101815` cards, `1px` hairline borders, `#10B981` primary CTA. Light Mode: `#F6F5F0` warm paper canvas, `#FFFFFF` crisp cards.
- Quiet 60fps CSS motion (`prefers-reduced-motion` safe), zero bouncing mascots, zero XP toasts during active study.
```

---

## 4. Checklist Finale Avant Envoi de l'APK aux 5 Premiers Testeurs

- [ ] `dateBac` affiche bien le compte à rebours vers **juin 2027** (plus de `0 يومًا`).
- [ ] Nouveau logo boussole minimaliste visible sur l'icône Android et dans le header.
- [ ] `عيّان (3 د)` se lance en 1 clic sans écran de réglage et se termine par `خلاصة الليلة`.
- [ ] Les 8 sujets officiels (2023–2026) s'ouvrent par épisode (`ت1 / ت2 / ت3`), affichent leurs documents zoomables, et enregistrent la note `0.25 ن` dans `مستواي`.
- [ ] L'application tourne à **100 % en Mode Avion** (y compris les audios et tous les PNG).
- [ ] **Gel du code activé :** aucune nouvelle fonctionnalité ajoutée avant les retours des 5 premiers élèves.