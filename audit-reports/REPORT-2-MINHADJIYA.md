# Audit Report 2 — Minhadjiya Page (`المنهجية والمختبر`, `منهجية البوصلة`, `مختبر الفضول`, `الخرائط الذهنية`, `صيّاد الفخاخ` & `المستكشف / المرشد`)

- **Application:** Bawssalate El 3oloum (بوصلة العلوم — Bac Sciences Expérimentales SVT, Coeff 6)
- **Audit Target:** Methodology & Lab Hub (`Tadarobati.tsx` → `المنهجية والمختبر`), Boussole Methodology Suite (`Methodologie.tsx` — 4 stages, 16 workshops, 2-min Sprint, 3-min Diagnostic, 5–7–8 Simulator, X-Ray Consigne Analyzer + 26 Verbs + 5 Lethal Pairs, Pocket Notebook, Idea Bank, Filière Toggle, SNV Capsules), Interactive Curiosity Lab (`Boussole` / 22 experiments), Mindmap Workshops (`ورشات الخرائط الذهنية` / 30 interactive visual maps), Trap Hunter (`Fakh.tsx`), and Socratic Glossary + Offline Audio Mourchid (`BulleMoustakchif` / `Mourchid`).
- **Test Environment:** Live headless Chromium at `http://localhost:3000/?autostart=1`, mobile viewport **`390×844`**, RTL (`dir="rtl"`), Light & Dark mode tested, real MP3 playback verified (`206 Partial Content`, `readyState: 4`).
- **Coverage:** **49 interactive clicks** (`CLK-MIN-01`–`CLK-MIN-49`), **50 verified screenshots** (`MIN-00`–`MIN-49`), **0 console errors**, **0 failed network requests**, **0 horizontal overflow (`390/390px`)**.

---

## 1. Executive Verdict (Dual Lens)

### A. Algerian Gen Z Bac SVT Student Verdict — **7.4 / 10 (9.5 / 10 Pedagogy trapped inside a 6.0 / 10 Mobile Shell)**
Pedagogically, this Minhadjiya section is **genuinely next-level** — whoever wrote the content knows Algerian Bac SVT inside out: the X-Ray consigne analyzer, the red-pen `0.25pt` grader, the ministerial translator calling out `"الإنزيم يتخرّب ويموت وما يخدمش"`, the 30 interactive visual mindmaps, and the offline Algerian voice capsules (`«السلام عليكم يا أبطال الباك، واش راكم؟»`) are worth gold at 11:00 PM. **What immediately breaks trust and makes me close the app:**
1. **`صيّاد الفخاخ` (`Fakh.tsx`) has 100% BACKWARDS grading (`P0 Blocker`):** I clicked **`فخّ`** on a **TRUE** sentence, and it flashed green **`صيد ناجح`** + gave me **`+2 XP`** while saying *"the sentence is scientifically true — not a trap"*!! If I actually pick the right answer, it marks me WRONG!
2. **Inside `منهجية البوصلة`, every single tool opens 600px BELOW the screen (`P1`):** I tap `تشخيص نقطة ضعفك` or `خريطة 5–7–8` or `محلّل التعليمة` and **nothing appears above the fold** because 600px of menus stay stacked at the top!
3. **Audio player controls overlap (`1:30` crushed onto `-10s`)**, `▶ اسمع المستكشف` in Curiosity Lab does nothing silently, and internal teacher-book page numbers (`ص 46–47`, `ص 53–54`, `ص 138`) pop up everywhere like copy-pasted PDF notes.

### B. 30-Year Senior App & UI/UX Architect Verdict — **6.7 / 10**
This section contains the richest interactive SVT pedagogy in the entire application, running 100% offline with zero JS runtime exceptions. However, it suffers from **one severe P0 production logic inversion** (`Fakh.tsx` lines 62 & 214: `ditVrai !== p.vrai`), **severe mobile chrome bloat** inside `Methodologie.tsx` (consuming 75–85% of every sub-tool viewport), **navigation state loss** on Back from `Methodologie.tsx`, **systemic RTL BiDi fraction inversions**, and **mobile control collisions** (floating mascot + audio scrub bar).

### C. Severity Breakdown

| Severity | Count | Audit Points |
|---|---:|---|
| **P0 Blocker** | 1 | `PT-MIN-01` |
| **P1 High Friction** | 6 | `PT-MIN-02`, `PT-MIN-03`, `PT-MIN-04`, `PT-MIN-05`, `PT-MIN-06`, `PT-MIN-07` |
| **P2 Medium Improvement** | 4 | `PT-MIN-08`, `PT-MIN-09`, `PT-MIN-10`, `PT-MIN-11` |
| **P3 Visual/Polish** | 1 | `PT-MIN-12` |
| **Positive (Keep & Amplify)** | 1 | `PT-MIN-13` |
| **Total Audit Points** | **13** | `PT-MIN-01` through `PT-MIN-13` |

### D. Top 3 Highest-Impact Fixes
1. **Fix the P0 Inverted Grading Bug in `src/components/Fakh.tsx` (`PT-MIN-01`):** Change lines 62 & 214 from `!==` to `===` (`const bon = ditVrai === p.vrai;`) and add a unit test (`node:test`) covering all 4 `(ditVrai, p.vrai)` truth-table cases immediately.
2. **Collapse `Methodologie.tsx` Shell Chrome & Auto-Scroll on Workshop Open (`PT-MIN-02`, `PT-MIN-03`):** Hide the 4-stage navigation grid and Moustakchif banner inside active workshops (replacing them with a single `44px` breadcrumb bar) and preserve the active `المنهجية والمختبر` sub-tab when exiting `Methodologie.tsx`.
3. **Fix Mobile Occlusions & Audio Player Layout (`PT-MIN-04`, `PT-MIN-05`):** Move the floating mascot into the header, auto-dismiss the `+ N XP` toast, fix the flex gap between `1:30` and `-10s` on Mourchid audio cards, and add visual fallback feedback when browser TTS is unavailable in `مختبر الفضول`.

---

## 2. Gen Z Student Core Questions Scorecard

| # | Core Student Question | Score | Grounded Evidence (Screenshots & Clicks) |
|---|---|---:|---|
| 1 | **First Impression (5-second test):** Clean & inviting or overwhelming? | **6.5/10** | `المنهجية والمختبر` hub (`[MIN-00]`, `[MIN-02]`) and `ورشات الخرائط الذهنية` (`[MIN-40]`, `[MIN-44]`) feel crisp and inviting. Inside `Methodologie.tsx` (`[MIN-03]`, `[MIN-13]`), double mascots + 600px stacked menus immediately overwhelm a `390px` screen. |
| 2 | **Comprehension:** Clear, direct Arabic/RTL or academic/confusing? | **8.0/10** | Superb Algerian student tone (`كيفاش تخدم تمرين بالوثائق` `[MIN-01]`, `ما يخدمش` `[MIN-34]`, `واش راكم؟` `[MIN-48]`). Hurt by leaked book page citations (`ص 46–47` `[MIN-09]`, `ص 138` `[MIN-11]`) and flipped RTL counters (`141 / 0`, `5 / 0` `[MIN-03]`, `[MIN-05]`). |
| 3 | **Functionality:** Did every tap work with zero dead ends or bugs? | **5.5/10** | Zero JS crashes, offline MP3 plays (`[MIN-48]`, `[CLK-MIN-48]`), Filière toggle works (`[MIN-07]`). Severely penalized by **P0 inverted grading** in `Fakh.tsx` (`[MIN-43]`, `[CLK-MIN-43]`), Back-button tab reset (`[MIN-35]`, `[CLK-MIN-35]`), silent `▶ اسمع المستكشف` (`[MIN-39]`), and un-scrolled workshops (`[MIN-13]`, `[MIN-17]`). |
| 4 | **Practice & Self-Testing:** Instant active practice or passive reading? | **9.0/10** | Best-in-class active drills: 2-min Sprint (`[MIN-16]`), curve point extraction (`[MIN-26]`), intruder crossing (`[MIN-29]`), red-pen `0.25pt` grading (`[MIN-32]`), emergency delay slider (`[MIN-33]`), and tap-to-build mindmaps (`[MIN-44]`). |
| 5 | **Real Bac Value (16+ SVT):** Actually helps avoid traps & nail action verbs? | **9.5/10** | Unmatched Bac SVT specificity: X-Ray consigne deconstructor (`[MIN-19]`), 5 Lethal Verb Pairs (`[MIN-20]`), Relation ≠ Explanation drill (`[MIN-27]`), progressive hypothesis validation (`[MIN-28]`), and 25 audio methodology Q&As (`[MIN-49]`). |
| 6 | **Difficulty & Cognitive Load:** Where would I rage-quit to TikTok? | **6.0/10** | Rage-quit #1: tapping a workshop in `Methodologie.tsx` and thinking nothing happened because it loaded 600px below the fold (`[MIN-13]`, `[MIN-18]`). Rage-quit #2: getting marked wrong for a right answer in `صيّاد الفخاخ` (`[MIN-43]`). |
| 7 | **Missing Expectations:** What did I expect that wasn't there? | **6.5/10** | Expected `صيّاد الفخاخ` to grade accurately (`[MIN-43]`), `وضع صامت` to stay silent (`[MIN-30]`), Back from `Methodologie.tsx` to return to `المنهجية والمختبر` (`[MIN-35]`), and `▶ اسمع المستكشف` to play or explain why not (`[MIN-39]`). |

---

## 3. Detailed Numbered Audit Points

### `PT-MIN-01` — P0 BLOCKER: 100% Inverted Grading Logic in `صيّاد الفخاخ` (`Fakh.tsx` Lines 62 & 214)
- **Category & Severity:** Core Functionality / Production Logic Bug — **`P0 Blocker`**
- **Linked Clicks:** `CLK-MIN-41`, `CLK-MIN-42`, `CLK-MIN-43`
- **Linked Screenshots:**

![MIN-41](./screenshots/minhadjiya/MIN-41_fakh-trap-hunter.png)
![MIN-42](./screenshots/minhadjiya/MIN-42_fakh-trap-q1.png)
![MIN-43](./screenshots/minhadjiya/MIN-43_fakh-feedback.png)
![MIN-45](./screenshots/minhadjiya/MIN-45_mascot-glossary-modal.png)

- **Gen Z Student Reaction:** *"WAIT A MINUTE! On `[MIN-42]` the statement was: `«لأن عدة ريبوزومات تترجم نفس ARNm في آن واحد، وكلما تأخر موقعها طالت سلسلتها»` — which is **100% TRUE** in Unit 1! I deliberately clicked **`فخّ`** (Trap) to test it (`[CLK-MIN-43]`), and look at `[MIN-43]`: it celebrated in GREEN **`صيد ناجح`** (Successful Catch!!), gave me **`+2 XP`** (my XP jumped from `3 XP` to `5 XP` visible in `[MIN-45]`!), AND literally wrote right next to it: **`الجملة صحيحة علميًّا — ماشي فخّ`**!! That means every student who knows the right biology gets punished as WRONG, and guessing wrong gives XP! Wallah if I revised with this the night before Bac it would fry my brain!"*
- **30-Year Senior Technical & UX Diagnosis:** Verified directly in live browser (`[MIN-42]` → `[MIN-43]` → `[MIN-45]`) and confirmed in `/src/components/Fakh.tsx`:
  - Line 253: Button **`فخّ`** invokes `juger(false)` (`ditVrai = false`).
  - Line 261: Button **`صحيح`** invokes `juger(true)` (`ditVrai = true`).
  - **Line 62:** `const bon = ditVrai !== p.vrai;` *(INVERTED!)*
  - **Line 214:** `const bon = aRepondu && reponse !== p.vrai;` *(INVERTED!)*
  Because `ditVrai` represents *"the student says the statement is TRUE (`p.vrai === true`)"*, using `!==` flips the entire game's grading truth table 100% backwards (`false !== true → true`, `true !== true → false`).
- **Exact Actionable Fix:**
  1. In `/src/components/Fakh.tsx`:
     - Line 62: change `const bon = ditVrai !== p.vrai;` to **`const bon = ditVrai === p.vrai;`**.
     - Line 214: change `const bon = aRepondu && reponse !== p.vrai;` to **`const bon = aRepondu && reponse === p.vrai;`**.
  2. Fix line 285 fallback mascot message when `!bon && p.vrai` so it doesn't say `"هذا فخّ"` when the missed statement was actually true (`p.vrai ? 'هذي جملة صحيحة علميًّا ماشي فخّ...' : 'هذا فخّ...'`).
  3. Extract `estJugementCorrect(ditVrai: boolean, vrai: boolean): boolean` into `/src/utils/fakh.ts` and add a `node:test` unit test asserting all 4 truth-table combinations.

---

### `PT-MIN-02` — 500–620px of Permanent Navigation Chrome Pushes Every `Methodologie.tsx` Workshop & Tool Below the Fold
- **Category & Severity:** Mobile Viewport Architecture / Navigation — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-03`, `CLK-MIN-13`, `CLK-MIN-14`, `CLK-MIN-15`, `CLK-MIN-17`, `CLK-MIN-18`
- **Linked Screenshots:**

![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-13](./screenshots/minhadjiya/MIN-13_diagnostic-3min.png)
![MIN-14](./screenshots/minhadjiya/MIN-14_diagnostic-q1-feedback.png)
![MIN-15](./screenshots/minhadjiya/MIN-15_sprint-2min-q1.png)
![MIN-17](./screenshots/minhadjiya/MIN-17_simulateur-578.png)
![MIN-18](./screenshots/minhadjiya/MIN-18_dictionnaire-26-xray.png)

- **Gen Z Student Reaction:** *"Look at `[MIN-13]`, `[MIN-14]`, `[MIN-17]`, and `[MIN-18]`! Every time I tap a tool inside `منهجية البوصلة` — Diagnostic, 5-7-8 Simulator, X-Ray Analyzer, ANY workshop — the screen barely changes because the giant header, `بنك أفكاري`, `كراس الجيب`, `خريطة المنهجية`, the 4-stage grid, AND the `المستكشف` box stay pinned on top taking 85% of my phone screen! In `[MIN-13]` and `[MIN-14]` you can't even SEE Question 1 or its feedback without scrolling 500px down!"*
- **30-Year Senior Technical & UX Diagnosis:** `Methodologie.tsx` renders its persistent shell header (`~185px`), the 4-stage + X-Ray navigation grid (`~235px`), AND the `CompagnonMoustakchif` banner (`~125px`) **above** every child view (`vue !== 'accueil'`), without hiding the hub shell or scrolling the viewport to the active tool container (`ref.scrollIntoView`). On a `390×844` mobile screen (minus `64px` app header and `64px` bottom tab bar = `716px` usable), **~580–620px (82–87%)** is permanent chrome!
- **Exact Actionable Fix:**
  1. When `vue !== 'accueil'`, hide the `منهجية البوصلة` hero title, the 2×2 stage grid, and the inline `المستكشف` card; replace them with a single **`44px` compact top bar**: `[ → خريطة المنهجية ] · [ Active Tool Title ] · [ كراس الجيب ]`.
  2. Call `window.scrollTo({ top: 0, behavior: 'instant' })` on every `vue` / `atelier` transition so Question 1 or the active interactive canvas starts immediately at `y = 110px` above the fold.

---

### `PT-MIN-03` — Exiting `Methodologie.tsx` Resets Active Sub-Tab Back to `الورقة والباك`
- **Category & Severity:** Navigation State Persistence — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-35`
- **Linked Screenshots:**

![MIN-35](./screenshots/minhadjiya/MIN-35_lab-curiosity-list.png)

- **Gen Z Student Reaction:** *"I opened `منهجية البوصلة` from the **`المنهجية والمختبر`** tab (`[MIN-00]`). When I tapped `→ رجوع إلى الباك والمنهجية` (`[CLK-MIN-35]`) to try `مختبر الفضول` right below it, it dumped me back on **`الورقة والباك`** (`[MIN-35]`)! Now I have to tap `المنهجية والمختبر` all over again every single time."*
- **30-Year Senior Technical & UX Diagnosis:** `Tadarobati.tsx` stores its active sub-tab (`'bac' | 'methodo' | 'rapide'`) in component-local `useState('bac')`. Because launching `Methodologie.tsx` (or `Boussole` / `AtelierCarte`) unmounts `Tadarobati.tsx`, returning via Back remounts `Tadarobati` with the default `'bac'` sub-tab.
- **Exact Actionable Fix:** Lift `tadarobatiSubTab` into `App.tsx` state (or persist it in `sessionStorage` keyed by `'bousala_tadarobati_tab'`) so returning from any tool restores the exact sub-tab (`المنهجية والمختبر` or `تثبيت سريع`) the student came from.

---

### `PT-MIN-04` — Floating Mascot, Double Mascot Duplication & Stuck `+ 3 XP` Toast Occlude Content Across Minhadjiya
- **Category & Severity:** Layout / Touch Targets / Notification Lifecycle — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-01`, `CLK-MIN-02`, `CLK-MIN-03`, `CLK-MIN-04`, `CLK-MIN-08`, `CLK-MIN-11`, `CLK-MIN-20`, `CLK-MIN-23`, `CLK-MIN-25`, `CLK-MIN-29`, `CLK-MIN-33`, `CLK-MIN-34`, `CLK-MIN-40`
- **Linked Screenshots:**

![MIN-00](./screenshots/minhadjiya/MIN-00_initial.png)
![MIN-01](./screenshots/minhadjiya/MIN-01_minhadjiya-hub-scroll.png)
![MIN-02](./screenshots/minhadjiya/MIN-02_minhadjiya-hub-dark.png)
![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-04](./screenshots/minhadjiya/MIN-04_methodo-hub-mid.png)
![MIN-08](./screenshots/minhadjiya/MIN-08_moustakchif-silent.png)
![MIN-11](./screenshots/minhadjiya/MIN-11_snv-capsule-visible.png)
![MIN-20](./screenshots/minhadjiya/MIN-20_dictionnaire-5-pairs.png)
![MIN-23](./screenshots/minhadjiya/MIN-23_atelier-surligneur-highlight.png)
![MIN-25](./screenshots/minhadjiya/MIN-25_stage2-radar-doc.png)
![MIN-29](./screenshots/minhadjiya/MIN-29_stage3-studio-texte.png)
![MIN-33](./screenshots/minhadjiya/MIN-33_stage4-gestion-temps.png)
![MIN-34](./screenshots/minhadjiya/MIN-34_stage4-traducteur.png)
![MIN-40](./screenshots/minhadjiya/MIN-40_mindmaps-atelier.png)

- **Gen Z Student Reaction:** *"Everywhere I scroll, TWO things block my screen: (1) The floating mascot sits right on top of `وضّح / اشرح` (`[MIN-01]`/`[MIN-02]`), Stage 04's counter (`[MIN-04]`), `استخرج الكلّ` (`[MIN-25]`), `اشطب` (`[MIN-29]`), `1 سا 40 د` (`[MIN-33]`), `المصطلحات الوزارية` (`[MIN-34]`), and `ابنِ الخريطة الآن` (`[MIN-40]`) — PLUS inside `Methodologie.tsx` (`[MIN-03]`, `[MIN-08]`) the EXACT SAME mascot appears TWICE on screen at once! (2) That golden `+ 3 XP` toast from 20 minutes ago NEVER went away and blocks titles on `[MIN-01]` through `[MIN-34]`!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. `BulleMoustakchif` (`fixed bottom-20 left-3 z-40`) collides systematically with RTL bottom-left actions and metadata across 14 screens, and duplicates `CompagnonMoustakchif` inside `Methodologie.tsx`. (Notice `MoteurAtelierCarte` `[MIN-44]` already suppresses the FAB cleanly — proving how much cleaner active workspaces look without it!)
  2. The `+ 3 XP` floating badge under the top XP pill stays mounted indefinitely instead of auto-clearing after a short animation timer (`2–2.5s`), obscuring upper card headers across every scroll and route change.
- **Exact Actionable Fix:**
  1. Relocate the global `المستكشف` trigger into the top header bar (36×36px icon) and suppress the floating FAB whenever an inline `CompagnonMoustakchif` banner or active workshop is mounted.
  2. Add a strict `useEffect` `setTimeout(..., 2500)` cleanup + route-change reset on the `+ N XP` toast with `pointer-events-none`.

---

### `PT-MIN-05` — Mourchid Audio Player (`1:30` Collides With `-10s`) & Silent No-Op `▶ اسمع المستكشف` in Curiosity Lab
- **Category & Severity:** Audio UX / Responsive Layout — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-36`, `CLK-MIN-37`, `CLK-MIN-38`, `CLK-MIN-39`, `CLK-MIN-47`, `CLK-MIN-48`
- **Linked Screenshots:**

![MIN-36](./screenshots/minhadjiya/MIN-36_curiosity-lab-open.png)
![MIN-37](./screenshots/minhadjiya/MIN-37_curiosity-lab-exp1.png)
![MIN-38](./screenshots/minhadjiya/MIN-38_curiosity-lab-slider.png)
![MIN-39](./screenshots/minhadjiya/MIN-39_curiosity-lab-audio.png)
![MIN-47](./screenshots/minhadjiya/MIN-47_mourchid-audio-tab.png)
![MIN-48](./screenshots/minhadjiya/MIN-48_mourchid-audio-play.png)

- **Gen Z Student Reaction:** *"Two audio issues on my phone: (1) Inside `مختبر الفضول` (`[MIN-36]`–`[MIN-39]`), I tapped `▶ اسمع المستكشف` (`[CLK-MIN-39]`) and literally NOTHING happened — no sound, no pause icon, no message, zero feedback! (2) Inside `الصوت والملخّصات` (`[MIN-47]`/`[MIN-48]`), the real MP3 audio actually plays (fire!), BUT the `1:30` timestamp crashes right on top of the `-10s` rewind button so it looks like garbled `4:30s` text!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. **Mourchid Audio Bar Collision (`[MIN-47]`, `[MIN-48]`):** In the horizontal player row (`[Play] [-10s] [0:00 ---slider--- 1:30] [1×]`), the slider container overflows/shrinks below `min-w-0` on `390px`, causing the right-side total-duration `<span>` (`1:30`) to visually overlap the `-10s` button on all 3 methodology capsules.
  2. **Silent TTS Failure in `مختبر الفضول` (`[MIN-39]`):** `▶ اسمع المستكشف` relies on `window.speechSynthesis` without checking `speechSynthesis.getVoices().some(v => v.lang.startsWith('ar'))` or updating button state/fallback UI. On mid-range Android WebViews or offline browsers lacking Arabic TTS packs, tapping Play produces a silent dead click (`audioTags: []`, zero visual change).
- **Exact Actionable Fix:**
  1. Refactor the Mourchid audio player bar into a **2-row mobile layout**: Row 1 = full-width range slider with `0:00` and `1:30` neatly aligned underneath left/right; Row 2 = `[ Play/Pause ]`, `[ -10s ]`, `[ 1× ]` with `gap-3`.
  2. In `مختبر الفضول`, either bind `▶ اسمع المستكشف` to pre-recorded MP3 files (like Mourchid) or detect missing Arabic TTS voices and gracefully toggle a crisp inline text-script card (`القراءة الصوتية غير مدعومة على هذا المتصفّح — اقرأ توجيه المستكشف:`) instead of failing silently.

---

### `PT-MIN-06` — `المسطّر الذكي` Breaks Inline Paragraph Into Block Chips That Visually Spoil Hidden Keywords
- **Category & Severity:** Pedagogical Integrity / Inline Typography — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-21`, `CLK-MIN-22`, `CLK-MIN-23`
- **Linked Screenshots:**

![MIN-21](./screenshots/minhadjiya/MIN-21_stage1-workshops.png)
![MIN-22](./screenshots/minhadjiya/MIN-22_atelier-surligneur.png)
![MIN-23](./screenshots/minhadjiya/MIN-23_atelier-surligneur-highlight.png)

- **Gen Z Student Reaction:** *"The Smart Highlighter (`[MIN-22]`, `[MIN-23]`) is a cool idea — tapping coded clues in the Bac prompt to fill my draft margin! EXCEPT look at `[MIN-22]` before I even click anything: the paragraph splits into awkward broken lines where `أحماض أمينية` and `موسومة بنظير مشع` sit by themselves with huge gaps! I don't even need to read the biology — I can literally spot the secret keywords just from the weird line breaks!"*
- **30-Year Senior Technical & UX Diagnosis:** `AtelierSurligneur` renders each text segment (both plain distractors and target keywords) as separate `<button>` elements with block/inline-block display and asymmetric margins/padding (`px-2 py-1`), forcing premature line wraps right before and after every keyword button — leaking the answer structure visually before interaction.
- **Exact Actionable Fix:** Render the entire prompt inside a single flowing `<p className="leading-9 text-right">` where clickable tokens use `display: inline` (`className="inline p-0 m-0 border-0 bg-transparent font-inherit text-inherit hover:bg-gold/15 rounded px-0.5 transition"`), keeping 100% natural continuous Arabic paragraph flow until tapped!

---

### `PT-MIN-07` — Stage 2 Default Mismatch & `وضع صامت` Mute Preference Overridden by Red Trap Banner
- **Category & Severity:** Navigation Predictability / User Control — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MIN-08`, `CLK-MIN-25`, `CLK-MIN-26`, `CLK-MIN-30`
- **Linked Screenshots:**

![MIN-08](./screenshots/minhadjiya/MIN-08_moustakchif-silent.png)
![MIN-25](./screenshots/minhadjiya/MIN-25_stage2-radar-doc.png)
![MIN-26](./screenshots/minhadjiya/MIN-26_stage2-analyse-courbe.png)
![MIN-30](./screenshots/minhadjiya/MIN-30_stage3-redaction-piege.png)

- **Gen Z Student Reaction:** *"Two annoying surprises: (1) I explicitly clicked **`وضع صامت`** (`[CLK-MIN-08]`, `[MIN-08]`) to collapse the mascot card so I could focus — then the second I opened `محرّر الجملة الوزارية` (`[MIN-30]`), it ignored my setting and popped back open as a giant red warning banner! (2) When I tapped Stage 2 (`2. خطّط واستغلّ`, `[CLK-MIN-25]`), it skipped Workshop #1 (`رادار الوثيقة في 15 ثانية`) and opened Workshop #2 (`مختبر التحليل الحقيقي`, `[MIN-25]`/`[MIN-26]`) instead!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. `Methodologie.tsx` defaults Stage 2's initial active workshop to `'analyse_prof'` instead of the first listed workshop pill (`'radar_doc'`), creating a mismatch between pill order and default landing view (`[MIN-25]` === `[MIN-26]`).
  2. `CompagnonMoustakchif` bypasses `estSilencieux === true` whenever `alertePiege` is truthy (`[MIN-30]`), disrespecting the student's explicit mute toggle.
- **Exact Actionable Fix:**
  1. Align Stage 2's default workshop state with the first pill (`'radar_doc'`) OR move `'analyse_prof'` to pill #1 so tab order always matches default selection.
  2. Respect `estSilencieux` strictly: when muted, show only a compact 1-line red pill badge (`! تنبيه فخّ متاح — اضغط للعرض`) instead of re-expanding the full banner.

---

### `PT-MIN-08` — Contradictory Challenge Counters (`42` vs `141` vs `136`, `21` vs `88`) & Confusing `4 أفكار مكرّرة` Label
- **Category & Severity:** Data Integrity / Micro-Copy — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MIN-03`, `CLK-MIN-04`, `CLK-MIN-12`, `CLK-MIN-41`
- **Linked Screenshots:**

![MIN-00](./screenshots/minhadjiya/MIN-00_initial.png)
![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-04](./screenshots/minhadjiya/MIN-04_methodo-hub-mid.png)
![MIN-12](./screenshots/minhadjiya/MIN-12_banque-idees.png)
![MIN-41](./screenshots/minhadjiya/MIN-41_fakh-trap-hunter.png)

- **Gen Z Student Reaction:** *"The math isn't mathing! On `[MIN-00]`, the card tells me `منهجية البوصلة` has **`42`** challenges. I tap inside (`[MIN-03]`) and it jumps to **`141`**! Then I add up the 4 stages (`[MIN-04]`): `41 + 49 + 14 + 32 = 136`! Meanwhile `صيّاد الفخاخ` (`[MIN-41]`) says **`21 فخًّا رسميًّا`** at the top right above 11 units with **8 traps each (88 traps)**! And in `بنك أفكاري` (`[MIN-12]`) it says **`4 أفكار مكرّرة`** — why are my 4 ideas 'duplicated'?!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. `Tadarobati.tsx` hardcodes `42` for `منهجية البوصلة` (`[MIN-00]`), while `Methodologie.tsx` totals `141` (`136` stage challenges + `5` lethal pairs outside the 4 stages, `[MIN-03]`/`[MIN-04]`).
  2. `Fakh.tsx` line 92 counts the bottom reference list `officiels` (`21`), not the playable quiz items (`jouables × 8 = 88`), creating immediate confusion on `[MIN-41]`.
  3. `بنك أفكاري` (`[MIN-12]`) writes `4 أفكار مكرّرة` (ambiguous: reads as "duplicate ideas") instead of `4 أفكار متكرّرة في الباك`.
- **Exact Actionable Fix:**
  1. Export a single `totalDefisMethodo()` selector used by both `Tadarobati.tsx` and `Methodologie.tsx`, and clearly break down `136 في الورشات + 5 ثنائيات قاتلة` (or include the 5 pairs inside Stage 1).
  2. Label the `Fakh.tsx` top badge explicitly as `88 جملة تفاعلية · 21 فخًّا وزاريًّا` and change `4 أفكار مكرّرة` → `4 أفكار أساسية للباك`.

---

### `PT-MIN-09` — Leaked Internal Textbook Page Citations (`ص 46–47`, `ص 53–54`, `ص 138`, `الكتاب ص 23–24`, `ص 39 و111`)
- **Category & Severity:** Content Hygiene / Student Context — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MIN-09`, `CLK-MIN-11`, `CLK-MIN-20`, `CLK-MIN-24`, `CLK-MIN-27`, `CLK-MIN-28`, `CLK-MIN-31`
- **Linked Screenshots:**

![MIN-09](./screenshots/minhadjiya/MIN-09_carnet-de-poche.png)
![MIN-11](./screenshots/minhadjiya/MIN-11_snv-capsule-visible.png)
![MIN-20](./screenshots/minhadjiya/MIN-20_dictionnaire-5-pairs.png)
![MIN-24](./screenshots/minhadjiya/MIN-24_atelier-tache-ouverte.png)
![MIN-27](./screenshots/minhadjiya/MIN-27_stage2-conclusion.png)
![MIN-28](./screenshots/minhadjiya/MIN-28_stage2-validation-hyp.png)
![MIN-31](./screenshots/minhadjiya/MIN-31_stage3-schemas3.png)

- **Gen Z Student Reaction:** *"What book is **`ص 46–47`**, **`ص 53 و73`**, **`الكتاب ص 23–24`**, **`ص 138`**, and **`ص 39 و111`**?! I don't have that book on my desk at 11 PM! It makes the app feel like raw notes copied out of a teacher's private PDF instead of a self-contained mobile app."*
- **30-Year Senior Technical & UX Diagnosis:** Seven distinct Minhadjiya components (`CarnetDePoche` `[MIN-09]`, SNV Capsule `[MIN-11]`, `DictionnaireVerbes26` `[MIN-20]`, `AtelierTacheSimpleComplexe` `[MIN-24]`, `AtelierConclusionRelation` `[MIN-27]`, `AtelierValidationProgressive` `[MIN-28]`, and `ComparateurSchemas3` `[MIN-31]`) expose internal author source-book page numbers (`ص ...`) in headings and eyebrow labels. Beyond confusing students, mixed Arabic/numeric ranges like `ص 53–54 و67 و75` wrap awkwardly on `390px` screens.
- **Exact Actionable Fix:** Strip all `ص XX` / `الكتاب ص XX` page references from student-facing UI copy (keep bibliographic attribution in code comments or an optional `مصادر المنهجية` modal if desired), replacing them with clean Bac context tags (`التمرين 2 و3`, `الجزء II — المسعى العلمي`, `الجزء III — التركيب`).

---

### `PT-MIN-10` — Hub Entry-Point Redundancy & Non-Auto-Scrolling Overlay (`مختبر الفضول`)
- **Category & Severity:** Information Architecture / Ergonomics — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MIN-04`, `CLK-MIN-05`, `CLK-MIN-06`, `CLK-MIN-36`, `CLK-MIN-37`, `CLK-MIN-38`
- **Linked Screenshots:**

![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-04](./screenshots/minhadjiya/MIN-04_methodo-hub-mid.png)
![MIN-05](./screenshots/minhadjiya/MIN-05_methodo-hub-bottom.png)
![MIN-06](./screenshots/minhadjiya/MIN-06_snv-capsule-next.png)
![MIN-36](./screenshots/minhadjiya/MIN-36_curiosity-lab-open.png)
![MIN-37](./screenshots/minhadjiya/MIN-37_curiosity-lab-exp1.png)
![MIN-38](./screenshots/minhadjiya/MIN-38_curiosity-lab-slider.png)

- **Gen Z Student Reaction:** *"On `Methodologie.tsx` (`[MIN-03]`–`[MIN-05]`), the SAME tools appear 2 or 3 times: `بنك أفكاري` is at the top AND in the 6 shortcuts; `رادار الوثيقة` is in the mascot card, in the 6 shortcuts, AND in Stage 2! Meanwhile in `مختبر الفضول` (`[MIN-36]`–`[MIN-38]`), I tapped Experiment 1 (`تأثير الألفا-أمانيتين`) expecting the interactive curve & slider to appear, and NOTHING scrolled — the actual experiment stayed buried way down below a huge 3-step intro box!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. `Methodologie.tsx` hub (`[MIN-03]`–`[MIN-06]`) exposes 14+ competing entry points before Stage 1 workshops even start, creating choice paralysis (`5-second test` fail).
  2. In `مختبر الفضول` (`[MIN-36]`–`[MIN-38]`), the 3-step tutorial card (`منهجية المختبر المبسّطة`) permanently occupies ~400px above the unit picker and experiment list, and clicking an experiment card (`[CLK-MIN-37]`) does not scroll the inner overlay container (`overflow-y-auto`) down to the live slider/SVG canvas.
- **Exact Actionable Fix:**
  1. Deduplicate `Methodologie.tsx` hub shortcuts: keep `بنك أفكاري` & `كراس الجيب` strictly in the top utility bar, trim the 6 redundant quick-launch buttons down to **2 high-signal entry CTAs** (`سبرينت 2 د` + `تشخيص 3 د`), and put the 4-stage journey right above the fold.
  2. Make the 3-step intro card in `مختبر الفضول` collapsible (auto-collapsed after first visit) and call `experimentCanvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })` whenever an experiment card is tapped.

---

### `PT-MIN-11` — Systemic RTL BiDi Fraction/Formula Flips, Double Guillemets (`««...»»`) & Clipped Input Placeholder
- **Category & Severity:** RTL Typography / BiDi Precision — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MIN-05`, `CLK-MIN-07`, `CLK-MIN-10`, `CLK-MIN-15`, `CLK-MIN-16`, `CLK-MIN-20`, `CLK-MIN-24`, `CLK-MIN-27`, `CLK-MIN-28`, `CLK-MIN-31`, `CLK-MIN-32`, `CLK-MIN-34`, `CLK-MIN-40`, `CLK-MIN-46`
- **Linked Screenshots:**

![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-05](./screenshots/minhadjiya/MIN-05_methodo-hub-bottom.png)
![MIN-07](./screenshots/minhadjiya/MIN-07_filiere-math-toggle.png)
![MIN-10](./screenshots/minhadjiya/MIN-10_carnet-search-tab.png)
![MIN-15](./screenshots/minhadjiya/MIN-15_sprint-2min-q1.png)
![MIN-16](./screenshots/minhadjiya/MIN-16_sprint-2min-feedback.png)
![MIN-20](./screenshots/minhadjiya/MIN-20_dictionnaire-5-pairs.png)
![MIN-24](./screenshots/minhadjiya/MIN-24_atelier-tache-ouverte.png)
![MIN-27](./screenshots/minhadjiya/MIN-27_stage2-conclusion.png)
![MIN-28](./screenshots/minhadjiya/MIN-28_stage2-validation-hyp.png)
![MIN-31](./screenshots/minhadjiya/MIN-31_stage3-schemas3.png)
![MIN-32](./screenshots/minhadjiya/MIN-32_stage4-rayons-x.png)
![MIN-34](./screenshots/minhadjiya/MIN-34_stage4-traducteur.png)
![MIN-40](./screenshots/minhadjiya/MIN-40_mindmaps-atelier.png)
![MIN-46](./screenshots/minhadjiya/MIN-46_mourchid-chat.png)

- **Gen Z Student Reaction:** *"Every single counter in Arabic looks reversed: `141 / 0`, `5 / 0`, `الثنائية 5 / 1`, `الجملة 10 / 1`, `المرحلة 2 / 1`, `2.00 / 0.00 نقطة`, `التحدّي 12 / 1`, `4 / 0`! Plus `pH = 7` flips to `7 = pH` (`[MIN-10]`), `70°C` flips to `C° 70` (`[MIN-34]`), `+1.25` flips to `1.25+` (`[MIN-07]`, `[MIN-15]`), there are double quotes `««...»»` on `[MIN-34]`, and the Mourchid chat placeholder cuts off (`عربي أو فرنس`, `[MIN-46]`)."*
- **30-Year Senior Technical & UX Diagnosis:** Bare `${done} / ${total}`, `+${n}`, `pH = 7`, and `70°C` strings rendered inside `dir="rtl"` without `<bdi dir="ltr">` isolation undergo Unicode BiDi reordering across 15+ screens (`[MIN-03]`..`[MIN-46]`). In `AtelierTraducteurBac` (`[MIN-34]`), the JSX template wraps `«{item.fausse}»` around data strings that already contain `«...»`, producing `««...»»`. In `Mourchid` (`[MIN-46]`), the chat input placeholder overflows the `390px` field width.
- **Exact Actionable Fix:**
  1. Introduce `<RatioBdi done={x} total={y} />` rendering `<bdi dir="ltr" className="tnum inline-block">{x} / {y}</bdi>` and wrap all scientific units (`<bdi dir="ltr">70°C</bdi>`, `<bdi dir="ltr">pH = 7</bdi>`, `<bdi dir="ltr">+1.25</bdi>`) globally.
  2. Strip outer guillemets in `AtelierTraducteurBac` (`item.fausse.replace(/^[«"]+|[»"]+$/g, '')`) and shorten the Mourchid chat placeholder to `اسأل عن درس أو مصطلح...`.

---

### `PT-MIN-12` — Micro-Layout Polish: Orphan Number Pills, Missing Arabic Spaces & Tiny 7px Mindmap Labels
- **Category & Severity:** Visual Polish — **`P3 Visual/Polish`**
- **Linked Clicks:** `CLK-MIN-07`, `CLK-MIN-24`, `CLK-MIN-27`, `CLK-MIN-28`, `CLK-MIN-40`, `CLK-MIN-44`
- **Linked Screenshots:**

![MIN-03](./screenshots/minhadjiya/MIN-03_methodologie-hub-top.png)
![MIN-07](./screenshots/minhadjiya/MIN-07_filiere-math-toggle.png)
![MIN-24](./screenshots/minhadjiya/MIN-24_atelier-tache-ouverte.png)
![MIN-27](./screenshots/minhadjiya/MIN-27_stage2-conclusion.png)
![MIN-28](./screenshots/minhadjiya/MIN-28_stage2-validation-hyp.png)
![MIN-40](./screenshots/minhadjiya/MIN-40_mindmaps-atelier.png)
![MIN-44](./screenshots/minhadjiya/MIN-44_mindmap-active-canvas.png)

- **Gen Z Student Reaction:** *"Tiny visual rough edges: button `10` sits lonely on row 2 in `[MIN-27]`, `د)` wraps alone onto line 2 in Math stream (`[MIN-07]`), there are missing spaces (`الأعمدة≠المنحنى` `[MIN-03]`, `وVEGF` `[MIN-28]`, `و14` `[MIN-40]`), and the SVG box labels in the mindmap (`الخطوة 2 ←؟`, `[MIN-44]`) are super tiny on my phone screen."*
- **30-Year Senior Technical & UX Diagnosis:** Multi-item numeric paginators (`1..14` `[MIN-24]`, `1..10` `[MIN-27]`) wrap awkwardly across 2 rows on `390px` instead of using a clean `overflow-x-auto` single strip or `grid-cols-5`; inline punctuation lacks non-breaking spaces (`\u00A0`); the Mindmap SVG `viewBox` scales a wide horizontal flowchart down to `358px`, shrinking node labels to `~7–8px` effective size (`[MIN-44]`).
- **Exact Actionable Fix:**
  1. Convert 10–14 item number strips into a single horizontally scrollable pill strip (`flex flex-nowrap overflow-x-auto gap-1.5`) or balanced `grid-cols-5`.
  2. Add spaces around `≠`, `و 14`, `و VEGF`, and use `1\u00A0سا\u00A025\u00A0د` to prevent orphan `د)`.
  3. Increase Mindmap SVG node font size by ~30% (or allow pinch/tap-to-zoom on the diagram container) so step labels stay ≥11px legible on `390px` phones.

---

### `PT-MIN-13` — Core Strengths to Keep & Amplify (World-Class Bac SVT Active Pedagogy & Offline Audio)
- **Category & Severity:** Positive Benchmark — **`Positive`**
- **Linked Clicks:** `CLK-MIN-02`, `CLK-MIN-07`, `CLK-MIN-09`, `CLK-MIN-10`, `CLK-MIN-12`, `CLK-MIN-15`, `CLK-MIN-16`, `CLK-MIN-17`, `CLK-MIN-19`, `CLK-MIN-20`, `CLK-MIN-26`, `CLK-MIN-27`, `CLK-MIN-29`, `CLK-MIN-30`, `CLK-MIN-31`, `CLK-MIN-32`, `CLK-MIN-33`, `CLK-MIN-34`, `CLK-MIN-40`, `CLK-MIN-44`, `CLK-MIN-45`, `CLK-MIN-46`, `CLK-MIN-47`, `CLK-MIN-48`, `CLK-MIN-49`
- **Linked Screenshots:**

![MIN-02](./screenshots/minhadjiya/MIN-02_minhadjiya-hub-dark.png)
![MIN-07](./screenshots/minhadjiya/MIN-07_filiere-math-toggle.png)
![MIN-09](./screenshots/minhadjiya/MIN-09_carnet-de-poche.png)
![MIN-10](./screenshots/minhadjiya/MIN-10_carnet-search-tab.png)
![MIN-12](./screenshots/minhadjiya/MIN-12_banque-idees.png)
![MIN-15](./screenshots/minhadjiya/MIN-15_sprint-2min-q1.png)
![MIN-16](./screenshots/minhadjiya/MIN-16_sprint-2min-feedback.png)
![MIN-17](./screenshots/minhadjiya/MIN-17_simulateur-578.png)
![MIN-19](./screenshots/minhadjiya/MIN-19_xray-analyzer-active.png)
![MIN-20](./screenshots/minhadjiya/MIN-20_dictionnaire-5-pairs.png)
![MIN-26](./screenshots/minhadjiya/MIN-26_stage2-analyse-courbe.png)
![MIN-27](./screenshots/minhadjiya/MIN-27_stage2-conclusion.png)
![MIN-29](./screenshots/minhadjiya/MIN-29_stage3-studio-texte.png)
![MIN-30](./screenshots/minhadjiya/MIN-30_stage3-redaction-piege.png)
![MIN-31](./screenshots/minhadjiya/MIN-31_stage3-schemas3.png)
![MIN-32](./screenshots/minhadjiya/MIN-32_stage4-rayons-x.png)
![MIN-33](./screenshots/minhadjiya/MIN-33_stage4-gestion-temps.png)
![MIN-34](./screenshots/minhadjiya/MIN-34_stage4-traducteur.png)
![MIN-40](./screenshots/minhadjiya/MIN-40_mindmaps-atelier.png)
![MIN-44](./screenshots/minhadjiya/MIN-44_mindmap-active-canvas.png)
![MIN-45](./screenshots/minhadjiya/MIN-45_mascot-glossary-modal.png)
![MIN-46](./screenshots/minhadjiya/MIN-46_mourchid-chat.png)
![MIN-47](./screenshots/minhadjiya/MIN-47_mourchid-audio-tab.png)
![MIN-48](./screenshots/minhadjiya/MIN-48_mourchid-audio-play.png)
![MIN-49](./screenshots/minhadjiya/MIN-49_mourchid-methodo-qa.png)

- **Gen Z Student Reaction:** *"Once you fix the shell chrome and the `Fakh` bug, this is literally the best Algerian Bac SVT app I've ever seen. Look at what's inside: an instant **X-Ray Consigne Analyzer** (`[MIN-19]`), **5 Lethal Verb Pairs** (`[MIN-20]`), **2-Min Trap Sprint** (`[MIN-15]`/`[MIN-16]`), **10-Second Pocket Notebook + 26-Verb Search** (`[MIN-09]`/`[MIN-10]`), **Filière Math/Sci switcher** (`[MIN-07]`), **Idea Bank attributed to real Algerian SVT teachers** (`[MIN-12]`), **Glowing Interactive Curve Points** (`[MIN-26]`), **Relation ≠ Explanation Classifier** (`[MIN-27]`), **Scientific Text Intruder-Crossing Studio** (`[MIN-29]`), **Zero-Trap Ministerial Editor** (`[MIN-30]`), **Live Dual-Diagram Builder** (`[MIN-31]`), **Teacher's Red Pen 0.25pt Grader** (`[MIN-32]`), **4h30 Emergency Delay Simulator** (`[MIN-33]`), **Ministerial Translator roasting `"ما يخدمش"`** (`[MIN-34]`), **30 Tap-to-Build Mindmaps** (`[MIN-40]`/`[MIN-44]`), **Offline Socratic Glossary & Chat** (`[MIN-45]`/`[MIN-46]`), **25 Audio Methodology Q&As** (`[MIN-49]`), and **Real Offline MP3 Capsules with Full Transcripts** (`[MIN-47]`/`[MIN-48]`)!"*
- **30-Year Senior Technical & UX Diagnosis:** Exceptional pedagogical product-market fit engineered as a 100% offline-capable SPA with real locally served MP3 capsules (`206 Partial Content`, `readyState: 4`), crisp Dark Mode (`[MIN-02]`), and zero console or runtime errors across 49 deep interactions.
- **Keep & Amplify Action:** Preserve every single one of these active workshops and offline MP3 guides — and promote the top 3 crown jewels (**X-Ray Consigne Analyzer**, **Red Pen 0.25pt**, **30 Mindmaps**) to front-and-center 1-tap cards once the `Methodologie.tsx` shell chrome is trimmed.

---

## 4. Complete Click-by-Click Journey Log (Minhadjiya Page)

| Click ID | Element Clicked / Action | Screenshot ID | Expected Result | Actual Result (Pass/Fail) | Linked Report Point(s) |
|---|---|---|---|---|---|
| *(Initial)* | Open `الباك والمنهجية` → `المنهجية والمختبر` (`390×844`) | `MIN-00` | Clean methodology hub with accurate counters | **Partial** — Clean layout, but card hardcodes `42` challenges (inside is `141`) & mascot overlaps edge | `PT-MIN-04`, `PT-MIN-08` |
| `CLK-MIN-01` | Scroll down `المنهجية والمختبر` hub | `MIN-01` | Show Curiosity Lab, Mindmaps & Quick Reference cleanly | **Partial** — Great Darija quick-reference, but mascot covers `وضّح / اشرح` & stuck `+ 3 XP` toast blocks top card | `PT-MIN-04` |
| `CLK-MIN-02` | Toggle Dark Mode (`الوضع الليلي`) | `MIN-02` | High-contrast eye-friendly Dark Mode | **Partial** — Crisp Dark Mode palette, but mascot & stuck `+ 3 XP` toast still occlude text | `PT-MIN-04`, `PT-MIN-13` |
| `CLK-MIN-03` | Toggle Light Mode & click `ابدأ منهجية البوصلة ←` | `MIN-03` | Open `Methodologie.tsx` with clear CTA above fold | **Partial** — Double mascot on screen, `141 / 0` BiDi flip (vs hub `42`), Sprint CTA cut off, `الأعمدة≠المنحنى` spacing | `PT-MIN-02`, `PT-MIN-04`, `PT-MIN-08`, `PT-MIN-10`, `PT-MIN-11`, `PT-MIN-12` |
| `CLK-MIN-04` | Scroll `Methodologie.tsx` hub (`y=680`) | `MIN-04` | Show Sprint CTA, shortcuts & 4 stages clearly | **Partial** — Redundant shortcuts, stages sum `136` ≠ `141`, mascot covers Stage 04 `0 / 32` counter | `PT-MIN-04`, `PT-MIN-08`, `PT-MIN-10` |
| `CLK-MIN-05` | Scroll further down `Methodologie.tsx` (`y=1550`) | `MIN-05` | Show Stage 01 workshops & X-Ray card cleanly | **Partial** — Workshops render cleanly; BiDi flips `0 / 6`, `0 / 20`, `5 / 0 ثنائية متقنة`; stuck toast | `PT-MIN-10`, `PT-MIN-11` |
| `CLK-MIN-06` | Click `كبسولة أخرى ↻` button (SNV capsule) | `MIN-06` | Rotate SNV motivational capsule visibly | **Partial** — Click works silently below viewport (`y=1550` doesn't show capsule; verified at bottom in `MIN-11`) | `PT-MIN-10` |
| `CLK-MIN-07` | Scroll top & toggle Filière `رياضيات` | `MIN-07` | Switch exam coeff/time to Math stream (`2 سا و30 د`) | **Pass (Minor Polish)** — Immediately updates coeff 2 & 2h30 budget; tiny orphan `د)` wrap & `1.25+` BiDi flip | `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `CLK-MIN-08` | Switch back `علوم تجريبية` & click `وضع صامت` | `MIN-08` | Collapse Moustakchif banner to free space | **Pass (Minor Occlusion)** — Collapses banner nicely revealing Sprint CTA; floating mascot still overlaps CTA left edge | `PT-MIN-04`, `PT-MIN-07` |
| `CLK-MIN-09` | Click `كراس الجيب (10 ث)` utility button | `MIN-09` | Open 10-second methodology cheat-sheet drawer | **Partial** — Super useful 4 golden rules, but leaks book citations (`ص 46–47`, `ص 53 و73`, `ص 39`) | `PT-MIN-09`, `PT-MIN-13` |
| `CLK-MIN-10` | Click `بحث فوري في 26 فعلًا` inside `كراس الجيب` | `MIN-10` | Instant search & examples across 26 action verbs | **Pass (Minor BiDi)** — Fast, super crisp verb cards + Bac examples; `pH = 7` flips to `7 = pH` | `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-11` | Close `كراس الجيب` & scroll to bottom (SNV capsule) | `MIN-11` | Inspect SNV motivational capsule at page bottom | **Partial** — Encouraging enzyme quote, but leaks `ص 138` book page & mascot touches card corner | `PT-MIN-04`, `PT-MIN-09` |
| `CLK-MIN-12` | Scroll top & click `بنك أفكاري (4)` | `MIN-12` | Open personal Bac idea bank drawer | **Pass (Minor Copy)** — High-value Algerian teacher rules + add/filter/30s review; confusing `4 أفكار مكرّرة` phrasing | `PT-MIN-08`, `PT-MIN-13` |
| `CLK-MIN-13` | Close Idea Bank & click `تشخيص نقطة ضعفك (3 د)` | `MIN-13` | Open 3-min Diagnostic immediately visible above fold | **Fail (Viewport Chrome)** — 600px of permanent nav chrome pushes Question 1 completely below the fold | `PT-MIN-02` |
| `CLK-MIN-14` | Select option `ب` on Diagnostic Q1 | `MIN-14` | Display instant feedback above the fold | **Fail (Viewport Chrome)** — Progress bar advances, but feedback remains completely hidden below 600px of chrome | `PT-MIN-02` |
| `CLK-MIN-15` | Return to `خريطة المنهجية` & click `ابدأ سبرينت 2 د ←` | `MIN-15` | Start 2-min 5-trap Sprint & view Q1 | **Partial** — Requires scrolling past top chrome; once scrolled, Q1 (`حدّد العلاقة`) is crisp; BiDi `+0.00` / `5 / 1` | `PT-MIN-02`, `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-16` | Click option 1 (wrong answer) in 2-min Sprint | `MIN-16` | Show clear red trap feedback + Bac rule | **Pass (Minor BiDi)** — Instant red `✕ فخّ شائع! احفظ قاعدة الورقة:` + clear rationale + `الفخّ التالي ←` | `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-17` | Return to hub & click `خريطة 5–7–8 + لوح الأدلة` | `MIN-17` | Open Ex 1/2/3 rhythm simulator clearly | **Partial** — Great 5/7/8 structure (`توقيت أ. شاوش`), but 500px top chrome pushes Ex 3 off screen | `PT-MIN-02`, `PT-MIN-13` |
| `CLK-MIN-18` | Click `محلّل + 26 فعلًا X-Ray فوري` button | `MIN-18` | Open X-Ray consigne analyzer directly above fold | **Fail (Viewport Chrome)** — 620px of stacked menus push the actual X-Ray input completely off screen | `PT-MIN-02` |
| `CLK-MIN-19` | Scroll down inside `DictionnaireVerbes26` (X-Ray) | `MIN-19` | View live X-Ray consigne diagnosis & 8 real presets | **Pass** — Outstanding Bac SVT X-Ray deconstructor (`مهمة مركّبة (تعليمة مفتوحة)`) + 8 instant Bac presets | `PT-MIN-13` |
| `CLK-MIN-20` | Click `3. ثنائيات الخلط القاتل` tab | `MIN-20` | Display 5 lethal verb pairs cleanly | **Partial** — High-value side-by-side pairs (`عرّف ≠ صف`), but leaks `الكتاب ص 23–24`, `5 / 1` BiDi & mascot overlap | `PT-MIN-04`, `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-21` | Return to hub & click Stage 1 (`1. اقرأ الموضوع`) | `MIN-21` | Display Stage 1's 3 interactive workshops | **Pass** — Lists all 3 Stage 1 workshops clearly (`المسطّر الذكي`, `مغلقة أم مفتوحة؟`, `فكّ التعليمة السريع`) | `PT-MIN-06` |
| `CLK-MIN-22` | Click `ابدأ الورشة ←` on `المسطّر الذكي` | `MIN-22` | Show continuous Bac prompt paragraph for highlighting | **Fail (Pedagogical/UI)** — Splits inline paragraph into ragged button lines, visually spoiling hidden keywords | `PT-MIN-06` |
| `CLK-MIN-23` | Tap `أحماض أمينية` & `اليوريدين المشع` keywords | `MIN-23` | Highlight words & populate live draft margin | **Partial** — Gold highlights + live decoder work well, but mascot covers `هامش مسوّدتك الحيّ` counter | `PT-MIN-04`, `PT-MIN-06` |
| `CLK-MIN-24` | Switch to `مغلقة أم مفتوحة؟ + الحِربائية` | `MIN-24` | Open closed vs open consigne drill | **Partial** — Clean 2-choice drill, but leaks `ص 53–54 و67 و75`, `14 / 1` BiDi flip & 2-row 14-button clutter | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12` |
| `CLK-MIN-25` | Click Stage 2 (`2. خطّط واستغلّ`) tab | `MIN-25` | Open Stage 2 Workshop #1 (`رادار الوثيقة`) | **Fail (Navigation)** — Skips Workshop #1 & opens Workshop #2 (`مختبر التحليل`); mascot covers `استخرج الكلّ` | `PT-MIN-04`, `PT-MIN-07` |
| `CLK-MIN-26` | Click `مختبر التحليل الحقيقي على المنحنى` pill | `MIN-26` | Open interactive Rifampicin SVG curve lab | **Pass (Redundant w/ MIN-25)** — Awesome interactive glowing curve dots `(1)` on Bac 2019 Rifampicin graph | `PT-MIN-07`, `PT-MIN-13` |
| `CLK-MIN-27` | Click `مصنع الاستنتاج والعلاقة ≠ التفسير` | `MIN-27` | Open relation vs explanation classifier | **Partial** — High-value drill (`تفكيك معطيات` vs `علاقة` vs `تفسير`), but leaks `ص 46–47`, `10 / 1` BiDi & orphan `10` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `CLK-MIN-28` | Click `المصادقة التدريجية على الفرضيات` | `MIN-28` | Open figure-by-figure hypothesis validation | **Partial** — Great progressive workflow, but leaks `ص 68–73` & `(ص 70–73)`, `2 / 1` BiDi & `وVEGF` spacing | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12` |
| `CLK-MIN-29` | Click Stage 3 (`3. حرّر وارسم`) tab | `MIN-29` | Open `استوديو النص العلمي` 4-step builder | **Partial** — Super interactive intruder-crossing workflow, but floating mascot clips `اشطب` button | `PT-MIN-04`, `PT-MIN-13` |
| `CLK-MIN-30` | Click `محرّر الجملة الوزارية بلا فخاخ` | `MIN-30` | Open trap-free editor respecting `وضع صامت` | **Partial** — Brilliant live 4-check editor, but overrides user's `وضع صامت` mute setting with red banner | `PT-MIN-07`, `PT-MIN-13` |
| `CLK-MIN-31` | Click `باني المخطط المزدوج الحيّ + الـ 3 رسوم` | `MIN-31` | Open live Sarin GB dual-diagram builder | **Partial** — Awesome live Part III diagram builder, but leaks `ص 39 و111` & flips `7 / 0` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-32` | Click Stage 4 (`4. صحّح واضمن 20`) tab | `MIN-32` | Open `قلم الأستاذ المصحّح 0.25ن` | **Pass (Minor BiDi)** — Genius red-pen Bac 2019 grader; `2.00 / 0.00 نقطة` BiDi flip | `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-33` | Click `بوصلة وقت القاعة (4سا30)` | `MIN-33` | Open 4h30 time planner + emergency delay slider | **Partial** — Super helpful delay slider (`0–45 min`), but floating mascot covers Ex 3 duration (`1 سا 40 د`) | `PT-MIN-04`, `PT-MIN-13` |
| `CLK-MIN-34` | Click `مترجم المصطلح الوزاري` | `MIN-34` | Open colloquial-to-ministerial phrasing translator | **Partial** — Hilarious & high-impact Bac SVT trainer, but has `««...»»` double quotes, `C° 70` flip & mascot overlap | `PT-MIN-04`, `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-35` | Click `→ رجوع إلى الباك والمنهجية` from `Methodologie` | `MIN-35` | Return to `المنهجية والمختبر` sub-tab | **Fail (State Loss)** — Silently resets back to `الورقة والباك` sub-tab | `PT-MIN-03` |
| `CLK-MIN-36` | Switch to `المنهجية والمختبر` → open `مختبر الفضول` | `MIN-36` | Open 22-experiment interactive curiosity lab | **Partial** — Clean full-screen overlay, but 400px intro card pushes actual interactive canvas below fold | `PT-MIN-05`, `PT-MIN-10` |
| `CLK-MIN-37` | Click Experiment 1 (`تأثير الألفا-أمانيتين`) | `MIN-37` | Auto-scroll to interactive experiment curve & slider | **Fail (UX)** — Overlay does not scroll down to the active experiment; viewport stays on top intro card | `PT-MIN-05`, `PT-MIN-10` |
| `CLK-MIN-38` | Adjust experiment slider (`value=100`) & condition | `MIN-38` | Update experiment curve visibly | **Partial** — State updates in DOM (`rangeVal=100`), but remains below fold without scrolling inner overlay | `PT-MIN-05`, `PT-MIN-10` |
| `CLK-MIN-39` | Click `▶ اسمع المستكشف` audio button in Curiosity Lab | `MIN-39` | Play voice guidance or show fallback feedback | **Fail (Audio)** — Silent no-op (`audioTags: []`), zero icon change, zero toast/transcript fallback | `PT-MIN-05` |
| `CLK-MIN-40` | Exit Lab → `المنهجية والمختبر` → `ورشات الخرائط الذهنية` | `MIN-40` | Open 30 interactive concept maps catalog | **Partial** — Clean filters & 30 maps; `4 / 0` BiDi flip, `و14` missing space & mascot touches CTA edge | `PT-MIN-04`, `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `CLK-MIN-41` | Exit Mindmaps → `تثبيت سريع` → `صيّاد الفخاخ` | `MIN-41` | Open Trap Hunter unit selector with accurate count | **Partial** — Authentic Darija intro (`الغلط ما ينقصش والو`), but top badge says `21 فخًّا رسميًّا` above 88 playable traps | `PT-MIN-01`, `PT-MIN-08` |
| `CLK-MIN-42` | Click `ابدأ` on Unit 1 (`تركيب البروتين`) in `Fakh` | `MIN-42` | Display Statement 1 of 8 with `فخّ` / `صحيح` buttons | **Pass** — Clean focused trap-or-true card with `تلميح المستكشف` hint | `PT-MIN-01` |
| `CLK-MIN-43` | Click `فخّ` on TRUE Unit 1 polyribosome statement | `MIN-43` | Mark answer WRONG (`موش مشكل`) & award 0 XP | **FAIL — P0 BLOCKER** — Inverted logic (`ditVrai !== p.vrai`) shows green `صيد ناجح` + awards `+2 XP` on a WRONG answer! | `PT-MIN-01` |
| `CLK-MIN-44` | Exit `Fakh` → Mindmaps → `ابنِ الخريطة الآن` (Map 1) | `MIN-44` | Open clean interactive cell-to-protein map builder | **Pass (Minor Polish)** — Clean distraction-free workspace (mascot hidden!) + crisp tap cards; tiny ~7px SVG node text | `PT-MIN-12`, `PT-MIN-13` |
| `CLK-MIN-45` | Exit Map 1 → click floating mascot (`قاموس والمساعد`) | `MIN-45` | Open Socratic Quick Glossary popup (`المعجم السقراطي`) | **Pass** — Clean quick-search popup with 7 instant SVT chips (`حلّل`, `فسّر`, `الاستنساخ`...); confirms XP jumped to `5 XP` from P0 Fakh bug | `PT-MIN-01`, `PT-MIN-13` |
| `CLK-MIN-46` | Click `افتح المحادثة الكاملة مع المستكشف ←` | `MIN-46` | Open full offline Mourchid chat screen | **Pass (Minor Polish)** — Clean offline chat + 6 instant study chips; bottom input placeholder slightly clipped (`عربي أو فرنس`) | `PT-MIN-11`, `PT-MIN-13` |
| `CLK-MIN-47` | Click `الصوت والملخّصات` tab in Mourchid | `MIN-47` | Display 3 methodology audio capsules cleanly | **Fail (Visual Overlap)** — `1:30` duration text physically collides on top of `-10s` rewind button on all 3 players | `PT-MIN-05`, `PT-MIN-13` |
| `CLK-MIN-48` | Click Play & `اقرأ النصّ الكامل للمستكشف` on Capsule 1 | `MIN-48` | Play real offline MP3 + expand full Arabic transcript | **Pass (Overlap Persists)** — Real MP3 plays (`0:02`, `206 Partial Content`, `readyState: 4`) + awesome Algerian transcript; `1:30`/`-10s` overlap persists | `PT-MIN-05`, `PT-MIN-13` |
| `CLK-MIN-49` | Click `أسئلة المنهجية (25)` tab in Mourchid | `MIN-49` | Display 25 audio-backed methodology Q&A categories | **Pass** — Clean 5-category Q&A hub (5 questions each, offline voice + text) | `PT-MIN-13` |

---

## 5. Master Screenshot Traceability Matrix (Zero-Orphan Check — 50/50 Linked)

| Screenshot ID | Filename | Triggering Click ID | Linked Audit Point(s) |
|---|---|---|---|
| `MIN-00` | `MIN-00_initial.png` | *(Initial Load)* | `PT-MIN-04`, `PT-MIN-08` |
| `MIN-01` | `MIN-01_minhadjiya-hub-scroll.png` | `CLK-MIN-01` | `PT-MIN-04` |
| `MIN-02` | `MIN-02_minhadjiya-hub-dark.png` | `CLK-MIN-02` | `PT-MIN-04`, `PT-MIN-13` |
| `MIN-03` | `MIN-03_methodologie-hub-top.png` | `CLK-MIN-03` | `PT-MIN-02`, `PT-MIN-04`, `PT-MIN-08`, `PT-MIN-10`, `PT-MIN-11`, `PT-MIN-12` |
| `MIN-04` | `MIN-04_methodo-hub-mid.png` | `CLK-MIN-04` | `PT-MIN-04`, `PT-MIN-08`, `PT-MIN-10` |
| `MIN-05` | `MIN-05_methodo-hub-bottom.png` | `CLK-MIN-05` | `PT-MIN-10`, `PT-MIN-11` |
| `MIN-06` | `MIN-06_snv-capsule-next.png` | `CLK-MIN-06` | `PT-MIN-10` |
| `MIN-07` | `MIN-07_filiere-math-toggle.png` | `CLK-MIN-07` | `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `MIN-08` | `MIN-08_moustakchif-silent.png` | `CLK-MIN-08` | `PT-MIN-04`, `PT-MIN-07` |
| `MIN-09` | `MIN-09_carnet-de-poche.png` | `CLK-MIN-09` | `PT-MIN-09`, `PT-MIN-13` |
| `MIN-10` | `MIN-10_carnet-search-tab.png` | `CLK-MIN-10` | `PT-MIN-11`, `PT-MIN-13` |
| `MIN-11` | `MIN-11_snv-capsule-visible.png` | `CLK-MIN-11` | `PT-MIN-04`, `PT-MIN-09` |
| `MIN-12` | `MIN-12_banque-idees.png` | `CLK-MIN-12` | `PT-MIN-08`, `PT-MIN-13` |
| `MIN-13` | `MIN-13_diagnostic-3min.png` | `CLK-MIN-13` | `PT-MIN-02` |
| `MIN-14` | `MIN-14_diagnostic-q1-feedback.png` | `CLK-MIN-14` | `PT-MIN-02` |
| `MIN-15` | `MIN-15_sprint-2min-q1.png` | `CLK-MIN-15` | `PT-MIN-02`, `PT-MIN-11`, `PT-MIN-13` |
| `MIN-16` | `MIN-16_sprint-2min-feedback.png` | `CLK-MIN-16` | `PT-MIN-11`, `PT-MIN-13` |
| `MIN-17` | `MIN-17_simulateur-578.png` | `CLK-MIN-17` | `PT-MIN-02`, `PT-MIN-13` |
| `MIN-18` | `MIN-18_dictionnaire-26-xray.png` | `CLK-MIN-18` | `PT-MIN-02` |
| `MIN-19` | `MIN-19_xray-analyzer-active.png` | `CLK-MIN-19` | `PT-MIN-13` |
| `MIN-20` | `MIN-20_dictionnaire-5-pairs.png` | `CLK-MIN-20` | `PT-MIN-04`, `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-13` |
| `MIN-21` | `MIN-21_stage1-workshops.png` | `CLK-MIN-21` | `PT-MIN-06` |
| `MIN-22` | `MIN-22_atelier-surligneur.png` | `CLK-MIN-22` | `PT-MIN-06` |
| `MIN-23` | `MIN-23_atelier-surligneur-highlight.png` | `CLK-MIN-23` | `PT-MIN-04`, `PT-MIN-06` |
| `MIN-24` | `MIN-24_atelier-tache-ouverte.png` | `CLK-MIN-24` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12` |
| `MIN-25` | `MIN-25_stage2-radar-doc.png` | `CLK-MIN-25` | `PT-MIN-04`, `PT-MIN-07` |
| `MIN-26` | `MIN-26_stage2-analyse-courbe.png` | `CLK-MIN-26` | `PT-MIN-07`, `PT-MIN-13` |
| `MIN-27` | `MIN-27_stage2-conclusion.png` | `CLK-MIN-27` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `MIN-28` | `MIN-28_stage2-validation-hyp.png` | `CLK-MIN-28` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-12` |
| `MIN-29` | `MIN-29_stage3-studio-texte.png` | `CLK-MIN-29` | `PT-MIN-04`, `PT-MIN-13` |
| `MIN-30` | `MIN-30_stage3-redaction-piege.png` | `CLK-MIN-30` | `PT-MIN-07`, `PT-MIN-13` |
| `MIN-31` | `MIN-31_stage3-schemas3.png` | `CLK-MIN-31` | `PT-MIN-09`, `PT-MIN-11`, `PT-MIN-13` |
| `MIN-32` | `MIN-32_stage4-rayons-x.png` | `CLK-MIN-32` | `PT-MIN-11`, `PT-MIN-13` |
| `MIN-33` | `MIN-33_stage4-gestion-temps.png` | `CLK-MIN-33` | `PT-MIN-04`, `PT-MIN-13` |
| `MIN-34` | `MIN-34_stage4-traducteur.png` | `CLK-MIN-34` | `PT-MIN-04`, `PT-MIN-11`, `PT-MIN-13` |
| `MIN-35` | `MIN-35_lab-curiosity-list.png` | `CLK-MIN-35` | `PT-MIN-03` |
| `MIN-36` | `MIN-36_curiosity-lab-open.png` | `CLK-MIN-36` | `PT-MIN-05`, `PT-MIN-10` |
| `MIN-37` | `MIN-37_curiosity-lab-exp1.png` | `CLK-MIN-37` | `PT-MIN-05`, `PT-MIN-10` |
| `MIN-38` | `MIN-38_curiosity-lab-slider.png` | `CLK-MIN-38` | `PT-MIN-05`, `PT-MIN-10` |
| `MIN-39` | `MIN-39_curiosity-lab-audio.png` | `CLK-MIN-39` | `PT-MIN-05` |
| `MIN-40` | `MIN-40_mindmaps-atelier.png` | `CLK-MIN-40` | `PT-MIN-04`, `PT-MIN-11`, `PT-MIN-12`, `PT-MIN-13` |
| `MIN-41` | `MIN-41_fakh-trap-hunter.png` | `CLK-MIN-41` | `PT-MIN-01`, `PT-MIN-08` |
| `MIN-42` | `MIN-42_fakh-trap-q1.png` | `CLK-MIN-42` | `PT-MIN-01` |
| `MIN-43` | `MIN-43_fakh-feedback.png` | `CLK-MIN-43` | `PT-MIN-01` |
| `MIN-44` | `MIN-44_mindmap-active-canvas.png` | `CLK-MIN-44` | `PT-MIN-12`, `PT-MIN-13` |
| `MIN-45` | `MIN-45_mascot-glossary-modal.png` | `CLK-MIN-45` | `PT-MIN-01`, `PT-MIN-13` |
| `MIN-46` | `MIN-46_mourchid-chat.png` | `CLK-MIN-46` | `PT-MIN-11`, `PT-MIN-13` |
| `MIN-47` | `MIN-47_mourchid-audio-tab.png` | `CLK-MIN-47` | `PT-MIN-05`, `PT-MIN-13` |
| `MIN-48` | `MIN-48_mourchid-audio-play.png` | `CLK-MIN-48` | `PT-MIN-05`, `PT-MIN-13` |
| `MIN-49` | `MIN-49_mourchid-methodo-qa.png` | `CLK-MIN-49` | `PT-MIN-13` |

---

## 6. Prioritized Engineering & UX Fix Roadmap

### Phase 1 — P0 & P1 Critical Fixes (Immediate Release Blocker)
1. **Fix `Fakh.tsx` P0 inverted grading (`PT-MIN-01`):** Change lines 62 & 214 from `!==` to `===`, fix the `!bon && p.vrai` mascot copy, and add a `node:test` truth-table unit test.
2. **Collapse `Methodologie.tsx` persistent chrome & preserve Back sub-tab (`PT-MIN-02`, `PT-MIN-03`):** Replace 600px of stacked menus inside active workshops with a single `44px` breadcrumb bar + auto-scroll to top; persist `Tadarobati` sub-tab in `App.tsx` / `sessionStorage`.
3. **Clear mobile occlusions & fix audio controls (`PT-MIN-04`, `PT-MIN-05`):** Move the floating mascot trigger into the top header on mobile, auto-dismiss `+ N XP` toasts after `2.5s`, convert Mourchid's audio player to a clean 2-row layout (eliminating `1:30` / `-10s` collision), and add graceful script fallback when TTS is absent in `مختبر الفضول`.
4. **Fix inline highlighter spoiling, Stage 2 default & `وضع صامت` respect (`PT-MIN-06`, `PT-MIN-07`):** Render `AtelierSurligneur` tokens as true `display: inline` spans inside a continuous paragraph, match Stage 2's initial workshop to pill #1, and keep muted Moustakchif banners collapsed on red trap alerts.

### Phase 2 — P2 Data Integrity, Content Hygiene & RTL BiDi
5. **Unify counters & remove leaked book page numbers (`PT-MIN-08`, `PT-MIN-09`):** Compute `141` dynamically across Hub & Methodologie, label `Fakh` `88 جملة · 21 فخًّا وزاريًّا`, clarify `4 أفكار أساسية للباك`, and strip all `ص XX` / `الكتاب ص XX` internal citations.
6. **Streamline Hub IA & auto-scroll Curiosity Lab (`PT-MIN-10`):** Deduplicate shortcuts on `Methodologie.tsx`, collapse the 3-step tutorial box in `مختبر الفضول` after first use, and scroll smoothly to the active experiment canvas on selection.
7. **Fix systemic RTL BiDi inversions (`PT-MIN-11`):** Roll out `<RatioBdi>` (`dir="ltr"`) across all `done / total`, `+N`, `pH = 7`, and `70°C` strings; remove duplicate `««...»»` in `AtelierTraducteurBac`; shorten Mourchid's chat placeholder.

### Phase 3 — P3 Visual Polish
8. **Polish micro-layouts & mindmap legibility (`PT-MIN-12`):** Convert 10–14 item number strips to horizontal scroll or `grid-cols-5`, add missing Arabic spacing (`≠`, `و 14`, `و VEGF`, non-breaking `د)`), and bump Mindmap SVG node typography to ≥11px effective size on `390px`.
