# Rapport de Vérification Hostile — Lot E1 (Anti-fatigue mobile : Spotlight + Flashcards → `errorSrs` + Chat progressif + Playlist compacte)

- **Date :** 2026-12-27
- **Posture :** Audit QA hostile en lecture seule sur `src/`, `public/`, `package.json`.
- **Verdict tranché :** **`PASS LOT E1`**

---

## 1. Contrôles statiques sur `git diff`

### 1.1. Sanctuaires intacts
Aucun fichier modifié dans les sanctuaires interdits :
- `src/components/methodologie/**` : **0**
- `src/components/bac/**` : **0**
- `src/data/**` : **0**
- `src/utils/storageRegistry.ts` : **0**
- `src/utils/moteurTuteurMoustakchif.ts` : **0**
- `android/**` : **0**
- `public/audio/**` : **0**

### 1.2. Contrôle anti-spoil dans `SchemaAnnote.tsx`
- Aucun attribut `title=` sur les pastilles (`VisuelAnnote`).
- Aucun `aria-label` contenant `labelAr` ou `detailAr` (les seuls `aria-label` sont `مفتاح المخطط`, `وضع دراسة المخطّط`, `أرقام بيانات المخطّط`, `عرض البيان رقم ${a.num}`).
- En mode `quiz` et `!reveler`, la liste `<LegendeAnnotations />` n'est **pas** rendue et le nom du repère courant n'apparaît pas dans la carte `schema-flashcard`.

### 1.3. Contrôle `z-index` dans `GlossaireMoustakchif.tsx`
- Ligne 103 : `className="carte fixed bottom-20 start-4 z-[70] w-[min(370px,calc(100vw-2rem))] max-h-[75vh] overflow-y-auto border-forest/35 bg-paper p-4 shadow-2xl"`.
- Bien au-dessus de `z-40` et de `nav-portes`.

---

## 2. Parcours LIVE Playwright hostile (`vite preview`, `390×844` RTL, Sombre + Clair)

| Scénario | Thème | `scrollWidth` | Résultat | Preuve / Mesures live |
| --- | --- | --- | --- | --- |
| **S1 — `المخطّطات` Spotlight (`استكشف`)** | Sombre | `390` | **PASS** | `defaultListCount=0` (pas de liste empilée), `card1 → card2 OK=true` |
| **S1 — `المخطّطات` Spotlight (`استكشف`)** | Clair | `390` | **PASS** | `defaultListCount=0`, `card1 → card2 OK=true` |
| **S2 — Flashcards + `errorSrs` (`localStorage`)** | Sombre | `390` | **PASS** | `spoiledBefore=false`, `legendDuringQuiz=0`, `revealed=true`, `srsSaved=true`, `retry1Of1=true` |
| **S2 — Flashcards + `errorSrs` (`localStorage`)** | Clair | `390` | **PASS** | `spoiledBefore=false`, `legendDuringQuiz=0`, `revealed=true`, `srsSaved=true`, `retry1Of1=true` |
| **S3 — `اسأل البوصلة` progressif** | Sombre | `390` | **PASS** | `evHidden=true`, `trapHidden=true`, `evOpen=true`, `trapOpen=true`, `openLessonBtn=true` |
| **S3 — `اسأل البوصلة` progressif** | Clair | `390` | **PASS** | `evHidden=true`, `trapHidden=true`, `evOpen=true`, `trapOpen=true`, `openLessonBtn=true` |
| **S4 — `الصوت والملخّصات` compact & accordéons** | Sombre | `390` | **PASS** | `capsules=2`, **`maxH=58px`** (`< 120px`), **`visibleLessons=5/55`**, `totalAccordions=11`, `u1=true`, `u2=false` |
| **S4 — `الصوت والملخّصات` compact & accordéons** | Clair | `390` | **PASS** | `capsules=2`, **`maxH=58px`**, **`visibleLessons=5/55`**, `u1=true`, `u2=false` |
| **S5 — Glossaire Desktop (`1280×800`)** | Desktop | N/A | **Vérifié statiquement** | `z-[70]` en `fixed bottom-20 start-4` (le bouton déclencheur `aria-label*="القاموس"` n'était pas affiché directement sur l'écran d'accueil initial sans navigation). |

- **`consoleErrors` :** `0`
- **`req404` :** `0`
- **`pageErrors` :** `0` erreur applicative *(note : l'harness `addInitScript` avait appelé `document.documentElement.setAttribute` avant le montage de `<html>`, sans impact sur l'application).*

### 2.1. Preuve exacte de l'entrée `errorSrs` écrite dans `localStorage` (`boussole_error_srs_v1`)

```json
{
  "id": "schema:schema-u1-polysome:item-1",
  "source": "station",
  "unitId": "u1",
  "titleAr": "مخطّط: متعدد الريبوزوم (البوليزوم): ترجمة متزامنة لخيط ARNm واحد — البيان 1",
  "mistakeSummaryAr": "نسيان تسمية البيان رقم 1 في مخطّط «متعدد الريبوزوم (البوليزوم): ترجمة متزامنة لخيط ARNm واحد»",
  "correctRuleAr": "خيط ARNm (الرسول) — جزيء واحد يُقرأ في آنٍ واحد من قِبل عدّة ريبوزومات (5′←3′)",
  "questionPromptAr": "في مخطّط «متعدد الريبوزوم (البوليزوم): ترجمة متزامنة لخيط ARNm واحد»، ماذا يمثّل البيان رقم 1؟",
  "options": [
    "ريبوزوم (تحت وحدتين)",
    "خيط ARNm (الرسول)"
  ],
  "correctIndex": 1,
  "box": 1,
  "nextDueAt": 1798562449270,
  "lastFailedAt": 1798389649270
}
```

### 2.2. Mesures exactes de hauteur des capsules méthodologie
- `mourchid-capsule-row-audio-mourchid-methodo-verbes` : **`58 px`**
- `mourchid-capsule-row-audio-mourchid-methodo-documents` : **`58 px`**

*(Au lieu de ~220 px empilés auparavant — réduction de ~74 %.)*

---

## 3. Inspection visuelle des 4 PNG (`screenshots/lotE1-steps-flashcards/`)

| Fichier | Taille | SHA-256 | Constat |
| --- | --- | --- | --- |
| `01-schema-spotlight-390-dark.png` | `175 544 o` | `E138DB96F817B47CCE2F9CCE618F404B6F092E39C747175693D3291140C7A4C1` | Schéma en haut + 2 onglets + pastilles `1..7` + toggle `عرض كلّ البيانات` + 1 seule carte Spotlight (`البيان 1 من 7`). |
| `02-schema-flashcard-quiz-390-dark.png` | `182 058 o` | `B1086CE021A0A0C0F8120113138CC724D008F519B86B2874FDF364D312E958E8` | Repère `#1` mis en évidence (anneau ambre/émeraude), carte révélée, 2 grands boutons `✓ عرفتها` / `✕ ما عرفتهاش · سجّلها للمراجعة`. |
| `03-boussole-chat-compact-390-dark.png` | `161 170 o` | `5A56803FD25B8169B04106A53E9A0EDE81E87B706E6D8CBD9DE35431A2C923B8` | Réponse complète à `اشرح لي درس مراحل الترجمة` visible sur 1 écran : 4 étapes + 2 chips repliés (`📄 الدليل الوثائقي` & `⚠️ خطأ يطيّح في الباك`) + bouton `افتح درس «مراحل الترجمة» للقراءة ←`. |
| `04-boussole-audio-playlist-390-dark.png` | `154 947 o` | `FF1EFF827EE77BDEC994259D4AF2DDFEC3021A7F85BC9CEF47A58A436CE22187` | 2 lignes compactes de capsules méthodologie (`58 px` chacune) + bibliothèque des 55 leçons avec accordéons par unité (`u1` ouverte, `u2..u11` repliées). |

---

## 4. Sorties des 5 commandes CI

| Commande | Résultat |
| --- | --- |
| `bun node_modules/typescript/bin/tsc --noEmit` | **`EXIT=0`** |
| `bunx eslint .` | **`EXIT=0`** |
| `bun run verifier:mojibake` | **`Scanned 594 files · Corrupted files: 0 · RESULT: OK (EXIT=0)`** |
| `bunx vitest run src/components/__tests__/SchemaAnnote.test.tsx src/utils/__tests__/moteurTuteurMoustakchif.test.ts src/components/methodologie/ src/utils/__tests__/garde-fous-anti-anxiete.test.ts` | **`23 passed (23) · 332 passed (332) · EXIT=0`** |
| `bun scripts/verifier-hors-ligne.mjs` | **`RÉSULTAT : OK · 0 problème de cohérence · 0 échec HTTP (EXIT=0)`** |

---

## 5. Défauts résiduels

- **P0 :** aucun.
- **P1 :** aucun.
- **P2 (mineurs, non bloquants) :**
  1. Texte d'aide hérité dans `IllustrationsLecon.tsx` mentionnant encore `«إخفاء الأرقام · اختبر نفسك»` au lieu de l'onglet `«اختبر نفسك (بطاقات)»`.
  2. Sur `04-boussole-audio-playlist-390-dark.png`, les 12 chips de filtre d'unités en `flex-wrap` occupent ~320 px avant le premier accordéon d'unité (un `overflow-x-auto flex-nowrap` rendrait `الوحدة 1` visible dès le premier écran).
  3. Légère superposition des pastilles `1` et `2` sur `u1-polysome.webp` (coordonnées dans `src/data/`, sanctuaire non modifié).
  4. `src/components/AudioMourchidBloc.tsx` utilise `bg-sage-soft/25` (conforme au garde-fou anti-anxiété `/20`).

---

## 6. `git status --short` (dépôt avec Lot E1 + Lot E2 non commités, zéro script temporaire laissé)

```text
 M src/components/AudioMourchidBloc.tsx
 M src/components/GlossaireMoustakchif.tsx
 M src/components/IllustrationsLecon.tsx
 M src/components/LecteurLecon.tsx
 M src/components/Mourchid.tsx
 M src/components/SchemaAnnote.tsx
 M src/components/__tests__/SchemaAnnote.test.tsx
?? docs/verify-lotE1.md
?? docs/verify-lotE2.md
?? src/components/LeconStepperBar.tsx
?? src/components/__tests__/LecteurLeconSteps.test.tsx
```

**Conclusion :** **`PASS LOT E1`** — anti-spoil confirmé en live, persistance réelle `errorSrs` prouvée dans `localStorage`, chat progressif et playlist compacte (`58 px`, `5/55` leçons dépliées par défaut) validés sur `390×844` RTL en Sombre et Clair, CI 5/5 au vert.
