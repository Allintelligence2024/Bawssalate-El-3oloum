# Audit Report 1 — BAC Page (`الباك والمنهجية` → `الورقة والباك` & `تثبيت سريع`)

- **Application:** Bawssalate El 3oloum (بوصلة العلوم — Bac Sciences Expérimentales SVT, Coeff 6)
- **Audit Target:** BAC Hub (`Tadarobati.tsx`), Official Bac Subjects (`SujetsOfficiels.tsx`, `EntraineurSujet.tsx`, `BacPasAPas.tsx`, `SimulationEpreuve.tsx`), Scientific Text Builder (`BaniTexteScientifique.tsx`), Ultimate Document Exercises (`ExercicesUltimes.tsx`), Readiness Test /20 (`ExamenReadiness.tsx`), Free Synthesis (`ChoixSynthese.tsx` / `SyntheseLibre.tsx`), Quick Mock Exam (`ExamBlanc.tsx`), and Quick Consolidation (`تثبيت سريع`).
- **Test Environment:** Live headless Chromium at `http://localhost:3000/?autostart=1`, mobile viewport **`390×844`**, RTL (`dir="rtl"`), Light & Dark mode tested.
- **Coverage:** **38 interactive clicks** (`CLK-BAC-01`–`CLK-BAC-38`), **39 verified screenshots** (`BAC-00`–`BAC-38`), **0 console errors**, **0 failed network requests**, **0 horizontal overflow (`390/390px`)**.

---

## 1. Executive Verdict (Dual Lens)

### A. Algerian Gen Z Bac SVT Student Verdict — **7.0 / 10**
At 11:00 PM after *lycée* and *cours particuliers*, this BAC page feels **far better than a 2005 PDF dump**: it loads instantly offline, Dark Mode actually protects my eyes, the SVG curves look clean on my phone, and the Algerian Darija feedback (`جواب تام +3 / ناقص +2 / ما عرفتش +0`) doesn't lecture me. **What makes me close the app and open TikTok:**
1. The floating mascot button sits directly on top of buttons I'm trying to read or tap (`5 نقاط`, `ابدأ الاختبار (/20)`, `اصطد الفخاخ ←`).
2. When I actually try to solve **Bac 2026 Subject 2 Q1**, the app asks me to identify regions **(أ)** and **(ب)** from a diagram that **isn't even on the screen** — literal dead end.
3. The Boussole verb analyzer tells me `مثِّل` (draw a chemical formula) is `«سمِّ»` (label a figure), and the caption under the SIRT1 graph gives away the exact answer before I even think.

### B. 30-Year Senior App & UI/UX Architect Verdict — **6.8 / 10**
The architectural foundation is impressively lean and offline-first (zero runtime errors, clean local state persistence, crisp inline SVG figures, zero horizontal overflow at `390px`). However, **data-to-UI integrity, navigation state hygiene, mobile viewport budgeting, and RTL BiDi typography** have systemic leaks that erode user trust on a high-stakes national exam app.

### C. Severity Breakdown

| Severity | Count | Audit Points |
|---|---:|---|
| **P0 Blocker** | 1 | `PT-BAC-03` |
| **P1 High Friction** | 7 | `PT-BAC-01`, `PT-BAC-02`, `PT-BAC-04`, `PT-BAC-05`, `PT-BAC-06`, `PT-BAC-07`, `PT-BAC-08` |
| **P2 Medium Improvement** | 4 | `PT-BAC-09`, `PT-BAC-10`, `PT-BAC-11`, `PT-BAC-12` |
| **P3 Visual/Polish** | 1 | `PT-BAC-13` |
| **Positive (Keep & Amplify)** | 1 | `PT-BAC-14` |
| **Total Audit Points** | **14** | `PT-BAC-01` through `PT-BAC-14` |

### D. Top 3 Highest-Impact Fixes
1. **Eliminate Figure-Less Dead Ends & Verb Misclassification (`PT-BAC-03`, `PT-BAC-02`):** Audit all 30 subjects so figure-dependent consignes either embed their SVG figure or disable the `بوثائق` flag; fix the regex verb classifier to detect `مثِّل`, `اذكر`, and `تعرَّف` accurately before falling back to `سمِّ`.
2. **Isolate 4h30 Simulation State & Fix Back-Navigation Reset (`PT-BAC-08`, `PT-BAC-04`):** Give `SimulationEpreuve` an ephemeral exam session state (no leaked practice answers, lock rubric until submission, render `السند` inline) and preserve `SujetsOfficiels` filter/subject/mode when returning from `BacPasAPas`.
3. **Clear the Floating Mascot Collision & Reclaim Above-the-Fold Space (`PT-BAC-01`, `PT-BAC-09`):** Move the floating mascot to a compact header utility icon (or dock above bottom nav with safe bottom/left margins) and collapse `SujetsOfficiels` header chrome from 78% of viewport height down to ~25%.

---

## 2. Gen Z Student Core Questions Scorecard

| # | Core Student Question | Score | Grounded Evidence (Screenshots & Clicks) |
|---|---|---:|---|
| 1 | **First Impression (5-second test):** Clean & inviting or 2005 PDF dump? | **7.5/10** | Hub (`[BAC-00]`, `[BAC-02]`) is airy, modern, and eye-friendly in Dark Mode (`[CLK-BAC-02]`). Inside `SujetsOfficiels` (`[BAC-04]`, `[BAC-05]`), 78% stacked chrome feels cramped on `390×844`. |
| 2 | **Comprehension:** Clear, direct Arabic/RTL or academic/confusing? | **7.0/10** | Darija self-eval (`[BAC-18]`, `[CLK-BAC-18]`) and 30-year exam trends (`[BAC-10]`, `[CLK-BAC-10]`) are crystal clear. Hurt by wrong verb tags (`[BAC-05]`), BiDi flips `(20/)` & `؟7/20` (`[BAC-01]`, `[BAC-30]`), and leaked dev text `طبقة نصّية متاحة` (`[BAC-12]`). |
| 3 | **Functionality:** Worked on every tap, no dead ends or resets? | **6.0/10** | Zero JS crashes across 38 clicks, timers and filters work (`[BAC-13]`, `[BAC-21]`). Penalized hard by missing diagram dead-end (`[BAC-14]`, `[CLK-BAC-14]`), Back-button state wipe (`[BAC-19]`, `[CLK-BAC-19]`), and leaked simulation state (`[BAC-21]`, `[CLK-BAC-21]`). |
| 4 | **Practice & Self-Testing:** Instant active practice or passive reading? | **8.0/10** | Strong active practice across `BaniTexteScientifique` (`[BAC-24]`), `ExercicesUltimes` (`[BAC-29]`), `ExamenReadiness` (`[BAC-31]`), and `ExamBlanc` (`[BAC-36]`). Weakened by fake-pass template checks (`[BAC-07]`, `[BAC-24]`) and spoiler curve captions (`[BAC-11]`). |
| 5 | **Real Bac Value (16+ SVT):** Actually helps with Bac methodology/rubrics? | **8.5/10** | Authentic 5/7/8 rubric split (`[BAC-30]`), realistic 4h30 time allocation (`[BAC-20]`), official 2013–2026 trends (`[BAC-10]`), and keyword grading (`[BAC-24]`) directly target 16+ SVT scoring. |
| 6 | **Difficulty & Cognitive Load:** Where would I rage-quit to TikTok? | **6.5/10** | Rage-quit trigger #1: 3 confusingly overlapping solve modes (`الحلّ بمنهجية البوصلة` vs `ورقة الموضوع` vs `تدريب خطوة بخطوة`, `[BAC-04]`, `[BAC-12]`, `[BAC-17]`). Trigger #2: mascot covering buttons (`[BAC-01]`, `[BAC-37]`). |
| 7 | **Missing Expectations:** What did I expect that wasn't there? | **6.5/10** | Expected the diagram on a `بوثائق`-filtered subject (`[BAC-14]`), a clean blank sheet in 4h30 simulation (`[BAC-21]`), visual confirmation when toggling `ورقة وقلم` (`[BAC-19]`), and my active Unit 1 pre-selected in Readiness (`[BAC-30]`). |

---

## 3. Detailed Numbered Audit Points

### `PT-BAC-01` — Floating Mascot Button Occludes Card CTAs & Metadata Across BAC Screens
- **Category & Severity:** Layout / Touch Targets — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-01`, `CLK-BAC-02`, `CLK-BAC-03`, `CLK-BAC-37`, `CLK-BAC-38`
- **Linked Screenshots:**

![BAC-00](./screenshots/bac/BAC-00_initial.png)
![BAC-01](./screenshots/bac/BAC-01_bac-hub-scroll-lower.png)
![BAC-02](./screenshots/bac/BAC-02_bac-hub-dark-mode.png)
![BAC-03](./screenshots/bac/BAC-03_bac-hub-bottom.png)
![BAC-37](./screenshots/bac/BAC-37_quick-consolidation-tab.png)
![BAC-38](./screenshots/bac/BAC-38_quick-sprint-pill.png)

- **Gen Z Student Reaction:** *"Wallah this little green guy is haunting my thumb. On `[BAC-00]` he's sitting right on top of `5 نقاط`, on `[BAC-01]` and `[BAC-02]` he covers `ابدأ الاختبار (/20) ←`, and on `[BAC-37]`/`[BAC-38]` he blocks `اصطد الفخاخ ←`. At 11 PM I'm going to mis-tap the mascot modal three times when I just wanted to start a quiz."*
- **30-Year Senior Technical & UX Diagnosis:** The fixed bottom-left FAB (`BulleMoustakchif`, `~56×56px` at `bottom-20 left-3`, `z-40`) sits directly in the RTL **trailing-edge CTA zone**, where all secondary card links (`افتح... ←`, `ابدأ... ←`) and bottom-left metadata badges align in RTL layouts. Because cards only have `px-4` horizontal padding and no FAB clearance gutter, collision happens on virtually every scrolled card on `390px` viewports.
- **Exact Actionable Fix:**
  1. Remove the floating bottom-left FAB on mobile (`< 768px`) and relocate the `المستكشف / القاموس` trigger into the top header bar next to the XP pill as a compact `36×36px` avatar icon button (zero scroll occlusion, always 1 tap away).
  2. If keeping a FAB is non-negotiable, dock it as a collapsible pill or add `pb-28` + move card footer CTAs to full-width centered buttons (`w-full justify-center`) with a `dismiss/minimize` edge tab.

---

### `PT-BAC-02` — Action Verb Classifier Mis-Tags `مثِّل` & `اذكر / تعرَّف` as `«سمِّ»`
- **Category & Severity:** Pedagogical Accuracy / Parser Logic — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-04`, `CLK-BAC-05`, `CLK-BAC-06`, `CLK-BAC-12`, `CLK-BAC-15`, `CLK-BAC-17`
- **Linked Screenshots:**

![BAC-04](./screenshots/bac/BAC-04_sujets-boussole-open.png)
![BAC-05](./screenshots/bac/BAC-05_sujet-boussole-steps.png)
![BAC-06](./screenshots/bac/BAC-06_sujet-step2-evidence.png)
![BAC-12](./screenshots/bac/BAC-12_sujet-paper-view.png)
![BAC-15](./screenshots/bac/BAC-15_paper-inline-compass.png)
![BAC-17](./screenshots/bac/BAC-17_bac-pas-a-pas.png)

- **Gen Z Student Reaction:** *"Bro, Bac 2026 Subject 1 Q1 literally says `مثِّل الصيغة العامة للأحماض الأمينية` (draw the general chemical formula of amino acids), and the Compass tells me the verb is `«سمِّ»` (label numbered parts of a drawing) and gives me an example about ARNm in the nucleus?! If I followed this advice in the Bac exam I'd lose the full 1.5 points!"*
- **30-Year Senior Technical & UX Diagnosis:** The consigne-to-verb matcher in `EntraineurSujet`, inline `ورقة الموضوع` compass (`[BAC-15]`), and `BacPasAPas` (`[BAC-17]`) uses a naive fallback or keyword priority bug that defaults unmatched/compound verbs (`مثِّل ... واذكر`, `اذكر ... وتعرَّف`) to the first dictionary entry (`سمّ / عنوِن`). Consequently, Step 1 (`[BAC-05]`), Step 2 (`[BAC-06]`), and the inline compass (`[BAC-15]`) teach the **wrong** ministerial verb rubric and show an irrelevant `ARNm` transcription example on an amino-acid chemistry question and a photosynthesis question.
- **Exact Actionable Fix:**
  1. Support **multi-verb detection** per consigne (returning an ordered array `VerbeDetecte[]`, e.g., `['مثِّل', 'اذكر']`) by matching normalized Arabic stems (stripping diacritics `[\u064B-\u065F\u0670]` first so `مثِّل` matches `مثل`).
  2. Add explicit dictionary rules for `مثِّل` (chemical formula / schematic representation), `اذكر` (concise recall), and `تعرَّف` (identify based on observable criteria).
  3. Never silently fall back to `سمّ / عنوِن`; if no verb matches, display a neutral `تعليمة مركّبة` card instead of false verb coaching.

---

### `PT-BAC-03` — Missing Diagram Blocker on Figure-Dependent Bac 2026 Subject 2 Question
- **Category & Severity:** Content Integrity / Core Functionality — **`P0 Blocker`**
- **Linked Clicks:** `CLK-BAC-13`, `CLK-BAC-14`, `CLK-BAC-16`, `CLK-BAC-17`
- **Linked Screenshots:**

![BAC-13](./screenshots/bac/BAC-13_sujet-filter-figures.png)
![BAC-14](./screenshots/bac/BAC-14_sujet-subject2.png)
![BAC-16](./screenshots/bac/BAC-16_paper-reveal-answers.png)
![BAC-17](./screenshots/bac/BAC-17_bac-pas-a-pas.png)

- **Gen Z Student Reaction:** *"I literally filtered by **`بوثائق (7)`** (`[BAC-13]`) specifically because I wanted subjects WITH figures! Then I open Subject 2 (`[BAC-14]`) and Question 1 asks me to identify الوسطين `(أ)` و `(ب)` — with NO figure anywhere! Even the official answer (`[BAC-16]`) says 'depends on the accompanying exam paper diagram'. How am I supposed to guess which side is (أ) and which is (ب)?!"*
- **30-Year Senior Technical & UX Diagnosis:** `SujetsOfficiels` flags an entire subject as `بوثائق` if **any** exercise inside it has an SVG figure, even when Exercise 1 (or another exercise) lacks its required figure. On `دورة 2026 · الموضوع 2 · التمرين الأول`, Q1 explicitly references `(أ)` and `(ب)` from the thylakoid membrane schematic, yet `exercice.figures` is empty — rendering an unanswerable question in both `ورقة الموضوع` (`[BAC-14]`) and `تدريب خطوة بخطوة` (`[BAC-17]`).
- **Exact Actionable Fix:**
  1. Add the missing thylakoid membrane schematic SVG (clearly labeling compartments `أ` = تجويف التيلاكويد and `ب` = الحشوة/الستروما) to Bac 2026 S2 Ex1.
  2. Enforce a build-time validation test (`node:test`) checking that any consigne mentioning `(أ)`, `(ب)`, `الوثيقة`, or `البيانات المرقّمة` has a non-empty `figures[]` array attached to its exercise; otherwise display an explicit badge `وثيقة غير متوفّرة بعد (اقرأ الورقة الأصلية)` and exclude the exercise from `بوثائق`-only interactive drills.

---

### `PT-BAC-04` — Exiting `تدريب خطوة بخطوة` Silently Wipes Subject, Filter, and Mode State
- **Category & Severity:** State Persistence / Navigation — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-14`, `CLK-BAC-17`, `CLK-BAC-19`
- **Linked Screenshots:**

![BAC-14](./screenshots/bac/BAC-14_sujet-subject2.png)
![BAC-17](./screenshots/bac/BAC-17_bac-pas-a-pas.png)
![BAC-19](./screenshots/bac/BAC-19_paper-and-pen-mode.png)

- **Gen Z Student Reaction:** *"I was on Bac 2026 **Subject 2** in Paper View with the `بوثائق` filter on (`[BAC-14]`). I tapped `تدريب خطوة بخطوة` (`[BAC-17]`), tried Question 1, tapped Back (`[BAC-19]`)... and BOOM, it threw me back to **Subject 1** in Boussole mode and wiped my filter! Super annoying when I'm working through a specific subject."*
- **30-Year Senior Technical & UX Diagnosis:** Launching `BacPasAPas` replaces the `SujetsOfficiels` component in parent state (unmounting `SujetsOfficiels`), destroying its local `useState` (`sujetSelectionne`, `mode`, `filtreFigures`, `exerciceIndex`). Pressing Back remounts `SujetsOfficiels` from default initializers (`2026 S1`, `boussole`, `filtreFigures = false`).
- **Exact Actionable Fix:**
  1. Render `BacPasAPas` as a child overlay/sub-view **inside** `SujetsOfficiels` (preserving parent state across mount/unmount), OR hoist `{ sujetId, mode, filtreFigures, exerciceIndex }` into `sessionStorage` / URL hash query params so Back navigation restores the exact subject, exercise, tab, and scroll position.

---

### `PT-BAC-05` — Blank Template Buttons Trigger False-Positive Green Checkmarks
- **Category & Severity:** Pedagogical Validation / Feedback Integrity — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-07`, `CLK-BAC-24`
- **Linked Screenshots:**

![BAC-07](./screenshots/bac/BAC-07_sujet-insert-template.png)
![BAC-24](./screenshots/bac/BAC-24_bani-texte-eval-result.png)

- **Gen Z Student Reaction:** *"Wait — in `[BAC-07]` I clicked `أدرج قالب البوصلة`, wrote literally ZERO biology (just `...`), and the app immediately gave me a green checkmark `1 / 2 مؤشّرات منهجية`! Same thing in `باني النص العلمي` (`[BAC-24]`): I clicked the 3 empty template buttons without typing one real word and ALL FOUR badges turned green (`مقدّمة ✓ · طرح المشكل ✓ · عرض بالآليات ✓ · خاتمة ✓`)! Good thing the final score still gave me `0.25 ن`, but those fake green checks fooled me for a second."*
- **30-Year Senior Technical & UX Diagnosis:** Both `EntraineurSujet` and `BaniTexteScientifique` evaluate structural indicators via pure substring/regex matching on connector tokens (`الإجابة المباشرة`, `فكيف`, `من جهة أخرى`, `ومنه نستنتج`) without stripping template placeholders (`...`, `[...]`) or requiring a minimum count of **non-template user-authored tokens**.
- **Exact Actionable Fix:**
  1. Strip inserted scaffold strings and ellipsis placeholders (`...`, `…`, `—`) before computing structural checkmarks.
  2. Require each section (Introduction, Problem, Body, Conclusion) to contain at least **5 unique non-template Arabic words** (or 1 domain keyword) before flipping its badge from `قالب مُدرج (أكمل محتواه)` (amber) to `✓` (green).

---

### `PT-BAC-06` — Caption Under Official Bac Curve Spoils the Exact Analysis & Conclusion
- **Category & Severity:** Pedagogical Design — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-11`
- **Linked Screenshots:**

![BAC-11](./screenshots/bac/BAC-11_sujet-ex2-figures.png)

- **Gen Z Student Reaction:** *"Look under the SIRT1 graph in `[BAC-11]`: before I even try to analyze the curve myself, the caption literally hands me the entire analysis and conclusion on a silver platter (`تتناقص بسرعة نحو الصفر دلالةً على تنشيط نزع الأستيل بإنزيم SIRT1`). In the real Bac, nobody writes the conclusion under Document 1!"*
- **30-Year Senior Technical & UX Diagnosis:** The `figcaption` / `description` field attached to SVG figures in `SujetsOfficiels` conflates **neutral figure metadata** (title, axes, units, experimental conditions) with **analytical interpretation** (`دلالةً على...`). Exposing the interpretation beneath the figure defeats active curve reading and violates Bac SVT methodology (which forbids mixing description with interpretation).
- **Exact Actionable Fix:**
  1. Split figure metadata into `legendeNeutre` (always shown: title + axes + units only) and `lectureGuidee` (hidden behind a collapsible `تلميح قراءة الوثيقة` toggle or revealed only inside Step 4 official correction).

---

### `PT-BAC-07` — SVG Curve & Molecular Diagram Label Collisions on `390px` Mobile
- **Category & Severity:** Visual Readability / Responsive SVG — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-25`, `CLK-BAC-28`
- **Linked Screenshots:**

![BAC-25](./screenshots/bac/BAC-25_bani-doc-analysis-tab.png)
![BAC-28](./screenshots/bac/BAC-28_ultimes-doc2.png)

- **Gen Z Student Reaction:** *"On `[BAC-25]` the red and green lines cut straight through the Arabic curve labels `ب: ركيزة + مثبّط (م)` and `أ: شاهد`, and on `[BAC-28]` `(شاهد) Na+ دخول` crashes right into `الغشاء بعد المشبكي (ع2)`. I have to squint at 11 PM to read what's behind the line."*
- **30-Year Senior Technical & UX Diagnosis:** Hardcoded SVG `<text>` coordinates inside `BaniTexteScientifique` Doc Lab (`[BAC-25]`) and `ExercicesUltimes` Doc 2 (`[BAC-28]`) lack background halo rects (`paint-order: stroke; stroke: var(--bg-paper); stroke-width: 4px`) and sit inside the curve/membrane bounding boxes rather than an external top legend bar. Arabic RTL text also expands wider than Latin glyphs in `viewBox` space.
- **Exact Actionable Fix:**
  1. Move curve legends (`أ: شاهد`, `ب: ركيزة + مثبّط`) out of the plot area into an HTML/SVG legend strip directly above the graph.
  2. On molecular diagrams (`[BAC-28]`), add a crisp `3–4px` paper-colored text stroke halo (`paintOrder="stroke"`) and nudge the `Na+` entry label `18px` above the postsynaptic membrane with a short leader arrow.

---

### `PT-BAC-08` — 4h30 Simulation Leaks Practice State, Leaves Rubric Unlocked Mid-Exam & Omits Context
- **Category & Severity:** Exam Simulation Integrity — **`P1 High Friction`**
- **Linked Clicks:** `CLK-BAC-20`, `CLK-BAC-21`, `CLK-BAC-22`
- **Linked Screenshots:**

![BAC-20](./screenshots/bac/BAC-20_simulation-4h30.png)
![BAC-21](./screenshots/bac/BAC-21_simulation-running-timer.png)
![BAC-22](./screenshots/bac/BAC-22_simulation-summary.png)

- **Gen Z Student Reaction:** *"The 4h30 setup screen (`[BAC-20]`) got me hyped — real Bac time budget (64m / 89m / 102m + 15m review)! Then I hit `ابدأ المحاكاة` (`[BAC-21]`) and my practice draft + `1.5 ن · مطابق ✓` score from earlier were ALREADY filled in, the official answer key (`دقّق إجابتك بالسلّم`) was right there to cheat, AND the exercise introduction (`السند`) was missing above Q1!"*
- **30-Year Senior Technical & UX Diagnosis:** `SimulationEpreuve` reads from the same shared `sujetBrouillons` / `sujetScores` store used by practice mode instead of initializing a clean, isolated exam attempt (`attemptId`). Furthermore, it renders consigne prompts without the parent exercise `contexte` (`السند`) and permits rubric disclosure while `timerRunning === true`.
- **Exact Actionable Fix:**
  1. Initialize a clean ephemeral `examDrafts` map on `ابدأ المحاكاة` (never pre-populating practice drafts/scores).
  2. Always render the exercise `السند` and figures above its consignes inside `SimulationEpreuve`.
  3. Lock `دقّق إجابتك بالسلّم` behind `أنهِ المحاكاة` (or require explicit confirmation to end the exam early before unlocking the official rubric and summary `[BAC-22]`).

---

### `PT-BAC-09` — Above-the-Fold Chrome Overload (78% of Viewport) & 3 Overlapping Solve Modes
- **Category & Severity:** Information Architecture / Mobile Ergonomics — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-BAC-04`, `CLK-BAC-05`, `CLK-BAC-12`, `CLK-BAC-19`
- **Linked Screenshots:**

![BAC-04](./screenshots/bac/BAC-04_sujets-boussole-open.png)
![BAC-05](./screenshots/bac/BAC-05_sujet-boussole-steps.png)
![BAC-12](./screenshots/bac/BAC-12_sujet-paper-view.png)
![BAC-19](./screenshots/bac/BAC-19_paper-and-pen-mode.png)

- **Gen Z Student Reaction:** *"When I open a Bac subject (`[BAC-04]`), I see SIX stacked rows of bars and buttons before the actual exercise even starts! Plus why are there THREE different ways to solve the same subject (`الحلّ بمنهجية البوصلة`, `ورقة الموضوع`, `تدريب خطوة بخطوة`)? And when I tapped `ورقة وقلم` (`[BAC-19]`), nothing visibly changed on my screen except a tiny `✓` on the button."*
- **30-Year Senior Technical & UX Diagnosis:** On `390×844`, `SujetsOfficiels` stacks: (1) global header, (2) back/filter/paper-pen bar, (3) session selector + S1/S2 toggle + 4h30 button, (4) 30-subject stats accordion, (5) 3 solve-mode tabs, and (6) Ex 1/2/3 selector — consuming **~658px (78%)** before the question card. Inside `EntraineurSujet` (`[BAC-05]`), Steps 3 & 4 remain rendered underneath Tab 1/2, making the 4-tab bar misleading. Toggling `ورقة وقلم` (`[BAC-19]`) only swaps the below-the-fold textarea, giving zero immediate visual confirmation.
- **Exact Actionable Fix:**
  1. Collapse the subject switcher (`دورة 2026 · الموضوع 1 ▾`) into a single `44px` sticky bar that opens a bottom-sheet picker for year/subject/filter/stats.
  2. Merge the 3 solve modes into **2 clear modes**: `تدريب موجّه (البوصلة)` and `ورقة الامتحان الكاملة` (removing duplicate `تدريب خطوة بخطوة`).
  3. Show an inline toast/banner (`تم تفعيل وضع الورقة والقلم — اكتب على كراسك ثم قيّم إجابتك`) and smooth-scroll to the active question when toggling `ورقة وقلم`.

---

### `PT-BAC-10` — Stale Counters, Leaked PDF-Extraction Metadata, Old Tab Name & Arabic Spelling Typos
- **Category & Severity:** Content Quality / Trust Signals — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-BAC-01`, `CLK-BAC-12`, `CLK-BAC-23`, `CLK-BAC-26`, `CLK-BAC-32`, `CLK-BAC-33`, `CLK-BAC-34`
- **Linked Screenshots:**

![BAC-01](./screenshots/bac/BAC-01_bac-hub-scroll-lower.png)
![BAC-12](./screenshots/bac/BAC-12_sujet-paper-view.png)
![BAC-23](./screenshots/bac/BAC-23_bani-texte-scientifique.png)
![BAC-26](./screenshots/bac/BAC-26_exercices-ultimes-list.png)
![BAC-32](./screenshots/bac/BAC-32_synthese-libre-list.png)
![BAC-33](./screenshots/bac/BAC-33_synthese-libre-editor.png)
![BAC-34](./screenshots/bac/BAC-34_exam-blanc-active.png)

- **Gen Z Student Reaction:** *"Small things like this make me wonder if the app is half-finished: the home card (`[BAC-01]`) says `6 نصوص` (`u1–u6`), then I open it (`[BAC-23]`) and there are **18 texts**! `التركيب الحرّ` says `11` on the card but has `15` inside (`[BAC-32]`), AND has a scary footer saying 'under teacher review'! `ExamBlanc` (`[BAC-34]`) misspells `وظيفة` as `وضيفة` with a `ض` — a Bac SVT student catches that in 0.5 seconds! And what is `نقل: قراءة بالعين (طبقة نصّية متاحة)` on `[BAC-12]`?!"*
- **30-Year Senior Technical & UX Diagnosis:** Multiple hardcoded copy strings drifted out of sync with data arrays, and developer/ingestion artifacts leaked directly into production UI:
  - `Tadarobati.tsx` hardcodes `6` (`u1–u6`) instead of reading `SUJETS_TEXTE.length` (**18** in `[BAC-23]`), and hardcodes `11` instead of `SITUATIONS_SYNTHESE.length` (**15** in `[BAC-32]`).
  - `SujetsOfficiels` (`[BAC-12]`) renders internal OCR provenance (`نقل: قراءة بالعين · طبقة نصّية متاحة`).
  - `ExercicesUltimes` (`[BAC-26]`) uses the legacy tab label `رجوع إلى تدريباتي` instead of `رجوع إلى الباك والمنهجية`.
  - `SyntheseLibre` (`[BAC-33]`) exposes raw unit ID `U1` instead of `الوحدة 1`.
  - `ExamBlanc` (`[BAC-34]`) contains an orthographic error (`وضيــفة شاملــة` → should be `وظيفة شاملة`) and awkward phrasing (`تُرقَّع درجة البارم` → `تحسّن علامتك في السلّم`).
  - `ChoixSynthese` (`[BAC-32]`) displays a trust-undermining disclaimer (`قيد المراجعة من طرف الأساتذة`).
- **Exact Actionable Fix:**
  1. Derive all hub counters dynamically from imported dataset arrays (`length`), eliminating hardcoded `6` and `11`.
  2. Remove internal OCR/source provenance badges from student-facing exam paper views (`[BAC-12]`) and replace `U1` with `الوحدة 1`.
  3. Update legacy `تدريباتي` back-labels globally to `الباك والمنهجية`, fix `وضيفة → وظيفة` and `تُرقَّع درجة البارم`, and replace the `قيد المراجعة` footer with a crisp pedagogical note (`مطابق لمنهجية البكالوريا الرسمية`).

---

### `PT-BAC-11` — RTL BiDi Score/Punctuation Flips & Mid-Word Unit Tab Truncation
- **Category & Severity:** RTL Typography / Internationalization — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-BAC-01`, `CLK-BAC-02`, `CLK-BAC-03`, `CLK-BAC-23`, `CLK-BAC-30`
- **Linked Screenshots:**

![BAC-01](./screenshots/bac/BAC-01_bac-hub-scroll-lower.png)
![BAC-02](./screenshots/bac/BAC-02_bac-hub-dark-mode.png)
![BAC-03](./screenshots/bac/BAC-03_bac-hub-bottom.png)
![BAC-23](./screenshots/bac/BAC-23_bani-texte-scientifique.png)
![BAC-30](./screenshots/bac/BAC-30_readiness-test-open.png)

- **Gen Z Student Reaction:** *"Why does every `/20` look backwards like `(20/)` on `[BAC-01]` and `[BAC-30]`, and `7/20؟` turn into `؟7/20` on `[BAC-03]`? And in `باني النص العلمي` (`[BAC-23]`), Unit 9 & 10 tabs cut off mid-word (`النشاط التكتون`, `البنية الداخلي`)!"*
- **30-Year Senior Technical & UX Diagnosis:** Neutral characters (`/`, `?`, `(`, `)`) adjacent to ASCII numerals in `dir="rtl"` without `<bdi dir="ltr">` isolation undergo Unicode BiDi reordering (`(/20)` → `(20/)`, `7/20؟` → `؟7/20`). In `BaniTexteScientifique` (`[BAC-23]`), unit pill labels use `max-w` + `overflow-hidden` without `text-ellipsis` or concise short titles (`و9 · التكتونية`, `و10 · بنية الأرض`).
- **Exact Actionable Fix:**
  1. Create a reusable `<ScoreBdi>` helper wrapping numeric fractions in `<bdi dir="ltr" className="tnum inline-block">/20</bdi>` and `<bdi dir="ltr">7/20</bdi>` so slashes and question marks never flip in RTL.
  2. Give unit filter pills short explicit labels (`و9 · التكتونية`, `و10 · بنية الأرض`) or add `truncate` (`text-overflow: ellipsis`) with generous pill padding.

---

### `PT-BAC-12` — Accessibility & Control Polish: Inverted Theme Icon, Reversed RTL Arrows, Empty Back Labels & Unlinked Rubric Checkboxes
- **Category & Severity:** Accessibility / Interaction Semantics — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-BAC-02`, `CLK-BAC-08`, `CLK-BAC-09`, `CLK-BAC-17`, `CLK-BAC-30`, `CLK-BAC-33`, `CLK-BAC-35`
- **Linked Screenshots:**

![BAC-00](./screenshots/bac/BAC-00_initial.png)
![BAC-02](./screenshots/bac/BAC-02_bac-hub-dark-mode.png)
![BAC-08](./screenshots/bac/BAC-08_sujet-reveal-answer.png)
![BAC-09](./screenshots/bac/BAC-09_sujet-self-eval-score.png)
![BAC-17](./screenshots/bac/BAC-17_bac-pas-a-pas.png)
![BAC-30](./screenshots/bac/BAC-30_readiness-test-open.png)
![BAC-33](./screenshots/bac/BAC-33_synthese-libre-editor.png)
![BAC-35](./screenshots/bac/BAC-35_exam-blanc-q1.png)

- **Gen Z Student Reaction:** *"In Light mode (`[BAC-00]`) the top-left button shows a Sun instead of a Moon — I thought it would make it brighter! In `[BAC-08]`/`[BAC-09]` I didn't check a SINGLE box on the official rubric, yet I could still click `2 — مطابق` and give myself full marks. Also `اختبار الجاهزية` (`[BAC-30]`) randomly defaulted to Unit 3 (Enzymes) when my active unit is Unit 1!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. **Theme Toggle Icon Semantics (`[BAC-00]`, `[BAC-02]`):** Displays Sun in Light mode and Moon in Dark mode (current-state indicator rather than target-action icon), contradicting its `aria-label="الوضع الليلي"`.
  2. **Reversed RTL Chevrons (`[BAC-08]`, `[BAC-09]`):** The "Next" button (`التعليمة التالية`) uses a right-pointing chevron `>` instead of left-pointing `<` in RTL.
  3. **Empty Accessible Names (`[BAC-17]`, `[BAC-33]`, `[BAC-35]`):** Icon-only Back buttons in `BacPasAPas`, `SyntheseLibre`, and `ExamBlanc` lack `aria-label="رجوع"`.
  4. **Disconnected Rubric Checklist (`[BAC-08]`, `[BAC-09]`):** Checking 0 of 2 rubric items still allows selecting `2 — مطابق` with no auto-suggestion or warning.
  5. **Default Unit Mismatch (`[BAC-30]`):** `ExamenReadiness` hardcodes default `u3` instead of reading the student's active unit (`u1`).
- **Exact Actionable Fix:**
  1. Render Moon icon in Light mode (`الوضع الليلي`) and Sun icon in Dark mode (`الوضع النهاري`).
  2. Mirror directional chevrons in RTL (`rtl:rotate-180`), add `aria-label="رجوع"` to every icon-only back button, and pre-select the user's current active unit in `ExamenReadiness`.
  3. Auto-suggest the self-eval grade from ticked rubric checkboxes (`0% → 0`, `1–99% → 1`, `100% → 2`) while still letting the student override with a gentle confirmation.

---

### `PT-BAC-13` — Orphan Wrapping of `2 — مطابق` Button & Persistent Floating `+ 3 XP` Toast
- **Category & Severity:** Visual Polish — **`P3 Visual/Polish`**
- **Linked Clicks:** `CLK-BAC-09`, `CLK-BAC-37`, `CLK-BAC-38`
- **Linked Screenshots:**

![BAC-09](./screenshots/bac/BAC-09_sujet-self-eval-score.png)
![BAC-37](./screenshots/bac/BAC-37_quick-consolidation-tab.png)
![BAC-38](./screenshots/bac/BAC-38_quick-sprint-pill.png)

- **Gen Z Student Reaction:** *"The `2 — مطابق` button (`[BAC-09]`) drops lonely onto a second line by itself, and once I earned `+ 3 XP` in the quick mock exam (`[BAC-36]` → `[BAC-37]`/`[BAC-38]`), that little golden `+ 3 XP` bubble stayed stuck under the top bar covering the card titles forever!"*
- **30-Year Senior Technical & UX Diagnosis:** The 3-option self-eval button row (`0 — ناقص جدًا`, `1 — جزئي`, `2 — مطابق`) uses `flex-wrap` with wide labels instead of `grid-cols-3`, causing button 3 to wrap solo on `390px`. The `+ 3 XP` reward toast (`[BAC-37]`, `[BAC-38]`) either has an excessively long TTL or fails to unmount on route/tab transitions, persistently occluding upper content.
- **Exact Actionable Fix:**
  1. Change the 3 self-eval buttons to `grid grid-cols-3 gap-2` with compact 2-line labels (`0 · ناقص`, `1 · جزئي`, `2 · مطابق`).
  2. Auto-dismiss the `+ N XP` toast after `2500ms` with `pointer-events-none` and clear it immediately on view/tab navigation.

---

### `PT-BAC-14` — Core Strengths to Keep & Amplify (Offline Speed, Dark Mode, SVG Curves, Darija Coaching & Real Bac Structure)
- **Category & Severity:** Positive Benchmark — **`Positive`**
- **Linked Clicks:** `CLK-BAC-02`, `CLK-BAC-10`, `CLK-BAC-11`, `CLK-BAC-18`, `CLK-BAC-20`, `CLK-BAC-27`, `CLK-BAC-29`, `CLK-BAC-31`, `CLK-BAC-35`, `CLK-BAC-36`, `CLK-BAC-37`, `CLK-BAC-38`
- **Linked Screenshots:**

![BAC-00](./screenshots/bac/BAC-00_initial.png)
![BAC-02](./screenshots/bac/BAC-02_bac-hub-dark-mode.png)
![BAC-10](./screenshots/bac/BAC-10_sujet-stats-accordion.png)
![BAC-11](./screenshots/bac/BAC-11_sujet-ex2-figures.png)
![BAC-18](./screenshots/bac/BAC-18_bac-pas-a-pas-compare.png)
![BAC-20](./screenshots/bac/BAC-20_simulation-4h30.png)
![BAC-27](./screenshots/bac/BAC-27_exercices-ultimes-active.png)
![BAC-29](./screenshots/bac/BAC-29_ultimes-step1-feedback.png)
![BAC-31](./screenshots/bac/BAC-31_readiness-test-active.png)
![BAC-35](./screenshots/bac/BAC-35_exam-blanc-q1.png)
![BAC-36](./screenshots/bac/BAC-36_exam-blanc-feedback.png)
![BAC-37](./screenshots/bac/BAC-37_quick-consolidation-tab.png)
![BAC-38](./screenshots/bac/BAC-38_quick-sprint-pill.png)

- **Gen Z Student Reaction:** *"Honestly, the core of this app is FIRE when it works: Dark Mode (`[BAC-02]`) is super comfortable at midnight, the 30-subject stats (`[BAC-10]`) tell me what actually drops in Bac every year, the oscilloscope & SIRT1 graphs (`[BAC-11]`, `[BAC-27]`) are razor-sharp with zero lag, `ExercicesUltimes` (`[BAC-29]`) and `ExamBlanc` (`[BAC-36]`) give instant green feedback + real scientific explanations, and the non-judgmental Darija self-eval (`[BAC-18]`) + realistic 5/7/8 readiness test (`[BAC-31]`) + 4h30 time breakdown (`[BAC-20]`) feel built by someone who actually passed Algerian Bac SVT!"*
- **30-Year Senior Technical & UX Diagnosis:** Zero console errors, zero failed network requests, zero horizontal overflow (`390/390px`), 100% offline-local evaluation/data, high-contrast forest-and-warm-paper visual identity in both Light & Dark themes, and strong micro-interaction feedback (`ExamBlanc` +3 XP, `ExercicesUltimes` step validation, `تثبيت سريع` 3-minute quest & sprint pills `[BAC-37]`/`[BAC-38]`).
- **Keep & Amplify Action:** Preserve the 100% offline-first local engine, crisp SVG chart styling, authentic Darija encouragement, and 30-subject statistical telemetry — and surface the `ExercicesUltimes` / `ExamBlanc` instant-feedback UX pattern as the gold standard across the rest of the BAC module.

---

## 4. Complete Click-by-Click Journey Log (BAC Page)

| Click ID | Element Clicked / Action | Screenshot ID | Expected Result | Actual Result (Pass/Fail) | Linked Report Point(s) |
|---|---|---|---|---|---|
| *(Initial)* | Open `الباك والمنهجية` → `الورقة والباك` (`390×844`) | `BAC-00` | Clean mobile hub, zero overflow, visible CTAs | **Partial** — Zero overflow, clean UI, but floating mascot overlaps `5 نقاط` & theme icon shows Sun in Light mode | `PT-BAC-01`, `PT-BAC-12`, `PT-BAC-14` |
| `CLK-BAC-01` | Scroll down `الورقة والباك` hub (`y=620`) | `BAC-01` | Show `باني النص العلمي`, `التمارين القصوى`, `اختبار الجاهزية` cleanly | **Partial** — Mascot covers `ابدأ الاختبار (/20)`, stale `6` count, BiDi `(20/)` flip | `PT-BAC-01`, `PT-BAC-10`, `PT-BAC-11` |
| `CLK-BAC-02` | Toggle Dark Mode (`الوضع الليلي`) | `BAC-02` | High-contrast dark palette, correct icon semantics | **Partial** — Crisp eye-friendly Dark Mode, but icon shows Moon in Dark mode & mascot still occludes CTA | `PT-BAC-01`, `PT-BAC-11`, `PT-BAC-12`, `PT-BAC-14` |
| `CLK-BAC-03` | Toggle back Light Mode & scroll to bottom | `BAC-03` | Show `التركيب الحرّ` & `الامتحان التجريبي السريع` | **Partial** — Cards render cleanly; BiDi flips `7/20؟` → `؟7/20`; mascot overlaps card edge | `PT-BAC-01`, `PT-BAC-11` |
| `CLK-BAC-04` | Click `ابدأ حلّ موضوع بمنهجية البوصلة ←` | `BAC-04` | Open Bac 2026 S1 directly to active consigne | **Partial** — Opens S1 cleanly, but 78% viewport taken by chrome & Q1 verb mis-tagged `سمِّ` | `PT-BAC-02`, `PT-BAC-09` |
| `CLK-BAC-05` | Scroll down inside `EntraineurSujet` | `BAC-05` | Show 4 Boussole steps for `مثِّل` + `اذكر` | **Fail (Pedagogical)** — Misclassifies `مثِّل` as `سمّ / عنوِن` with ARNm example; Steps 3–4 bleed below tabs | `PT-BAC-02`, `PT-BAC-09` |
| `CLK-BAC-06` | Click `2. الدليل والصيغ` tab | `BAC-06` | Show guaranteed formulas for chemical formula drawing | **Fail (Pedagogical)** — Shows `سمّ` labeling template (`1: سلسلة ARNm`) instead of amino acid formula rules | `PT-BAC-02` |
| `CLK-BAC-07` | Click `أدرج قالب البوصلة` button | `BAC-07` | Insert scaffold without falsely passing structure checks | **Fail (Validation)** — Inserts `...` placeholders and immediately grants green `1 / 2 مؤشّرات منهجية` | `PT-BAC-05` |
| `CLK-BAC-08` | Click `اكشف عناصر الإجابة الرسمية` | `BAC-08` | Reveal official Bac 2026 S1 Ex1 Q1 rubric checklist | **Partial** — Rubric reveals cleanly; RTL Next chevron points wrong direction (`>`) | `PT-BAC-12` |
| `CLK-BAC-09` | Click `2 — مطابق` self-eval (0 rubric boxes checked) | `BAC-09` | Warn or link to rubric, update score cleanly | **Partial** — Score updates (`1.5 / 20`), but allows full marks with 0/2 checkboxes & button wraps orphan | `PT-BAC-12`, `PT-BAC-13` |
| `CLK-BAC-10` | Expand `إحصائيات ما يتكرّر في 30 موضوع بكالوريا` | `BAC-10` | Show 2013–2026 verb & unit frequency stats | **Pass** — Crisp, motivating real Bac exam statistics | `PT-BAC-14` |
| `CLK-BAC-11` | Switch to `التمرين الثاني 7 ن` (`SIRT1`) | `BAC-11` | Display crisp SVG curves without spoiling answers | **Partial** — Crisp SVG curves, but caption directly below graph spoils full analysis & conclusion | `PT-BAC-06`, `PT-BAC-14` |
| `CLK-BAC-12` | Switch to `ورقة الموضوع` tab | `BAC-12` | Render clean official exam paper layout | **Partial** — Full paper renders well, but leaks OCR metadata (`قراءة بالعين · طبقة نصّية متاحة`) & verb mis-tag | `PT-BAC-02`, `PT-BAC-09`, `PT-BAC-10` |
| `CLK-BAC-13` | Click `بوثائق (7)` filter button | `BAC-13` | Filter subjects strictly to figure-complete exams | **Partial** — Narrows list to 7 subjects (2023–2026), but includes S2 Ex1 which lacks its required diagram | `PT-BAC-03` |
| `CLK-BAC-14` | Switch to `الموضوع 2` (Bac 2026, Unit 6) | `BAC-14` | Show thylakoid diagram needed to identify `(أ)` & `(ب)` | **Fail (P0 Blocker)** — Q1 asks to identify `(أ)` & `(ب)` with NO diagram rendered anywhere | `PT-BAC-03`, `PT-BAC-04` |
| `CLK-BAC-15` | Click `بوصلة التعليمة` inline card in Paper View | `BAC-15` | Show accurate verb guide for `اذكر... وتعرَّف` | **Fail (Pedagogical)** — Mis-tags consigne as `سمِّ` with ARNm transcription example | `PT-BAC-02` |
| `CLK-BAC-16` | Click `إظهار عناصر الإجابة` in Paper View | `BAC-16` | Reveal inline rubric answers for all consignes | **Partial** — Answers reveal cleanly, confirming Q1 literally relies on the missing paper figure | `PT-BAC-03` |
| `CLK-BAC-17` | Click `تدريب خطوة بخطوة` (`BacPasAPas`) | `BAC-17` | Open guided step-by-step practice for active subject | **Partial** — Clean step UI & disabled submit before typing, but still lacks S2 diagram, mis-tags verb & empty back `aria-label` | `PT-BAC-02`, `PT-BAC-03`, `PT-BAC-04`, `PT-BAC-12` |
| `CLK-BAC-18` | Type answer & click `قارن بعناصر الإجابة` | `BAC-18` | Compare draft vs official rubric with Darija self-eval | **Pass** — Instant comparison + non-judgmental Darija grading (`جواب تام +3 / ناقص +2 / ما عرفتش +0`) | `PT-BAC-14` |
| `CLK-BAC-19` | Exit `BacPasAPas` & click `ورقة وقلم` toggle | `BAC-19` | Return to S2 Paper View & show clear pen-paper state | **Fail (State Loss)** — Back resets to S1 Boussole & clears `بوثائق` filter; `ورقة وقلم ✓` gives no visible feedback | `PT-BAC-04`, `PT-BAC-09` |
| `CLK-BAC-20` | Click `محاكاة 4 سا 30 د` (`SimulationEpreuve`) | `BAC-20` | Show exam duration presets & Bac time budget | **Pass** — Clear 270/180/90 min buttons & realistic 64/89/102 + 15 min review breakdown | `PT-BAC-08`, `PT-BAC-14` |
| `CLK-BAC-21` | Click `ابدأ المحاكاة` to start live exam | `BAC-21` | Clean blank sheet, live timer, exercise context, locked rubric | **Fail (Integrity)** — Timer ticks (`4:29:59`), but leaks practice draft/score (`1.5 ن`), leaves rubric unlocked & hides `السند` | `PT-BAC-08` |
| `CLK-BAC-22` | Click `أنهِ المحاكاة` to finish simulation | `BAC-22` | Show exam completion & time summary | **Pass** — Non-judgmental completion summary (`0 من 3`) with clean restart/exit controls | `PT-BAC-08` |
| `CLK-BAC-23` | Exit to Hub → open `باني النص العلمي` | `BAC-23` | Open scientific text builder with accurate topic list | **Partial** — Rich 18-topic builder (Units 1–11), contradicting hub `6`; Units 9–10 labels truncate mid-word | `PT-BAC-10`, `PT-BAC-11` |
| `CLK-BAC-24` | Click 3 template buttons → `قيّم نصّي` | `BAC-24` | Score low on empty templates without fake green badges | **Partial** — Final local score correctly flags `0.25 ن` & missing keywords, but all 4 structure badges turn false-green | `PT-BAC-05` |
| `CLK-BAC-25` | Switch to `تحليل وثيقة وفرضية (4 وثائق)` | `BAC-25` | Render legible enzyme kinetics SVG graph | **Fail (Visual)** — Red and green curves cut directly through Arabic curve legend labels | `PT-BAC-07` |
| `CLK-BAC-26` | Exit → open `التمارين القصوى بالوثائق` | `BAC-26` | Show list of 6 advanced document exercises | **Partial** — Clean 6-exercise list, but back button uses outdated label `رجوع إلى تدريباتي` | `PT-BAC-10` |
| `CLK-BAC-27` | Click `ابدأ التمرين الأقصى` on Ex 1 (Alpha-toxin) | `BAC-27` | Open Ex 1 with crisp Doc 1 oscilloscope traces | **Pass** — Super sharp oscilloscope traces and clear guided reasoning step | `PT-BAC-14` |
| `CLK-BAC-28` | Switch to `الوثيقة 2` tab (Synaptic cleft) | `BAC-28` | Display legible molecular synapse schematic | **Fail (Visual)** — `(شاهد) Na+ دخول` text collides with `الغشاء بعد المشبكي (ع2)` | `PT-BAC-07` |
| `CLK-BAC-29` | Select option 1 & click `تحقّق من الاستدلال` | `BAC-29` | Show instant reasoning validation & explanation | **Pass** — Green `إجابة دقيقة ✓` + detailed mechanism rationale + `الخطوة التالية ←` | `PT-BAC-14` |
| `CLK-BAC-30` | Exit → open `اختبار جاهزية الباك (/20)` | `BAC-30` | Setup screen pre-selecting active Unit 1, clean RTL | **Partial** — Realistic 5/7/8 rubric & timer toggle, but defaults to Unit 3 & flips `(/20)` → `(20/)` | `PT-BAC-11`, `PT-BAC-12` |
| `CLK-BAC-31` | Click `ابدأ اختبار الجاهزية (/20) ←` | `BAC-31` | Start active Ex 1 (3 MCQs + 3.5 pt scientific text) | **Pass** — Smooth start with ticking `0:01` timer and authentic Bac Ex 1 structure | `PT-BAC-14` |
| `CLK-BAC-32` | Exit → open `التركيب الحرّ` (`ChoixSynthese`) | `BAC-32` | Show list of writing situations matching hub count | **Partial** — Lists 15 situations (hub said 11) + trust-undermining `قيد المراجعة` disclaimer | `PT-BAC-10` |
| `CLK-BAC-33` | Click Unit 1 (`تركيب البروتين`) | `BAC-33` | Open Stage 1 of 5 with audio & clear Arabic unit tag | **Partial** — Audio player & 5-stage flow load well, but leaks `U1` dev tag & empty back `aria-label` | `PT-BAC-10`, `PT-BAC-12` |
| `CLK-BAC-34` | Exit → click `ابدأ الامتحان ←` (`ExamBlanc`) | `BAC-34` | Show clean intro screen for Quick Mock Exam | **Partial** — Good pacing overview, but misspells `وضيــفة` (should be `وظيفة`) & awkward `تُرقَّع درجة البارم` | `PT-BAC-10` |
| `CLK-BAC-35` | Click `ابدأ الامتحان` to start Q1 | `BAC-35` | Display Q1 of 6 with crisp choices | **Partial** — Crisp Q1 MCQ layout; icon-only back button lacks accessible name | `PT-BAC-12`, `PT-BAC-14` |
| `CLK-BAC-36` | Select option 4 & click `تحقَّق` | `BAC-36` | Instant correctness feedback + rationale + XP | **Pass** — Instant green `إجابة صحيحة.` + clear rationale + `+3 XP` | `PT-BAC-14` |
| `CLK-BAC-37` | Exit → click `تثبيت سريع` tab | `BAC-37` | Show daily quest, sprint & trap hunter cleanly | **Partial** — Clean quick-drill cards & `XP 3` update, but `+ 3 XP` toast stays stuck & mascot covers `اصطد الفخاخ ←` | `PT-BAC-01`, `PT-BAC-13`, `PT-BAC-14` |
| `CLK-BAC-38` | Click `سبرينت · 3 د` pill inside `تثبيت سريع` | `BAC-38` | Activate 3-minute sprint mode pill | **Partial** — Pill switches smoothly; sticky `+ 3 XP` toast & mascot overlap persist | `PT-BAC-01`, `PT-BAC-13`, `PT-BAC-14` |

---

## 5. Master Screenshot Traceability Matrix (Zero-Orphan Check — 39/39 Linked)

| Screenshot ID | Filename | Triggering Click ID | Linked Audit Point(s) |
|---|---|---|---|
| `BAC-00` | `BAC-00_initial.png` | *(Initial Load)* | `PT-BAC-01`, `PT-BAC-12`, `PT-BAC-14` |
| `BAC-01` | `BAC-01_bac-hub-scroll-lower.png` | `CLK-BAC-01` | `PT-BAC-01`, `PT-BAC-10`, `PT-BAC-11` |
| `BAC-02` | `BAC-02_bac-hub-dark-mode.png` | `CLK-BAC-02` | `PT-BAC-01`, `PT-BAC-11`, `PT-BAC-12`, `PT-BAC-14` |
| `BAC-03` | `BAC-03_bac-hub-bottom.png` | `CLK-BAC-03` | `PT-BAC-01`, `PT-BAC-11` |
| `BAC-04` | `BAC-04_sujets-boussole-open.png` | `CLK-BAC-04` | `PT-BAC-02`, `PT-BAC-09` |
| `BAC-05` | `BAC-05_sujet-boussole-steps.png` | `CLK-BAC-05` | `PT-BAC-02`, `PT-BAC-09` |
| `BAC-06` | `BAC-06_sujet-step2-evidence.png` | `CLK-BAC-06` | `PT-BAC-02` |
| `BAC-07` | `BAC-07_sujet-insert-template.png` | `CLK-BAC-07` | `PT-BAC-05` |
| `BAC-08` | `BAC-08_sujet-reveal-answer.png` | `CLK-BAC-08` | `PT-BAC-12` |
| `BAC-09` | `BAC-09_sujet-self-eval-score.png` | `CLK-BAC-09` | `PT-BAC-12`, `PT-BAC-13` |
| `BAC-10` | `BAC-10_sujet-stats-accordion.png` | `CLK-BAC-10` | `PT-BAC-14` |
| `BAC-11` | `BAC-11_sujet-ex2-figures.png` | `CLK-BAC-11` | `PT-BAC-06`, `PT-BAC-14` |
| `BAC-12` | `BAC-12_sujet-paper-view.png` | `CLK-BAC-12` | `PT-BAC-02`, `PT-BAC-09`, `PT-BAC-10` |
| `BAC-13` | `BAC-13_sujet-filter-figures.png` | `CLK-BAC-13` | `PT-BAC-03` |
| `BAC-14` | `BAC-14_sujet-subject2.png` | `CLK-BAC-14` | `PT-BAC-03`, `PT-BAC-04` |
| `BAC-15` | `BAC-15_paper-inline-compass.png` | `CLK-BAC-15` | `PT-BAC-02` |
| `BAC-16` | `BAC-16_paper-reveal-answers.png` | `CLK-BAC-16` | `PT-BAC-03` |
| `BAC-17` | `BAC-17_bac-pas-a-pas.png` | `CLK-BAC-17` | `PT-BAC-02`, `PT-BAC-03`, `PT-BAC-04`, `PT-BAC-12` |
| `BAC-18` | `BAC-18_bac-pas-a-pas-compare.png` | `CLK-BAC-18` | `PT-BAC-14` |
| `BAC-19` | `BAC-19_paper-and-pen-mode.png` | `CLK-BAC-19` | `PT-BAC-04`, `PT-BAC-09` |
| `BAC-20` | `BAC-20_simulation-4h30.png` | `CLK-BAC-20` | `PT-BAC-08`, `PT-BAC-14` |
| `BAC-21` | `BAC-21_simulation-running-timer.png` | `CLK-BAC-21` | `PT-BAC-08` |
| `BAC-22` | `BAC-22_simulation-summary.png` | `CLK-BAC-22` | `PT-BAC-08` |
| `BAC-23` | `BAC-23_bani-texte-scientifique.png` | `CLK-BAC-23` | `PT-BAC-10`, `PT-BAC-11` |
| `BAC-24` | `BAC-24_bani-texte-eval-result.png` | `CLK-BAC-24` | `PT-BAC-05` |
| `BAC-25` | `BAC-25_bani-doc-analysis-tab.png` | `CLK-BAC-25` | `PT-BAC-07` |
| `BAC-26` | `BAC-26_exercices-ultimes-list.png` | `CLK-BAC-26` | `PT-BAC-10` |
| `BAC-27` | `BAC-27_exercices-ultimes-active.png` | `CLK-BAC-27` | `PT-BAC-14` |
| `BAC-28` | `BAC-28_ultimes-doc2.png` | `CLK-BAC-28` | `PT-BAC-07` |
| `BAC-29` | `BAC-29_ultimes-step1-feedback.png` | `CLK-BAC-29` | `PT-BAC-14` |
| `BAC-30` | `BAC-30_readiness-test-open.png` | `CLK-BAC-30` | `PT-BAC-11`, `PT-BAC-12` |
| `BAC-31` | `BAC-31_readiness-test-active.png` | `CLK-BAC-31` | `PT-BAC-14` |
| `BAC-32` | `BAC-32_synthese-libre-list.png` | `CLK-BAC-32` | `PT-BAC-10` |
| `BAC-33` | `BAC-33_synthese-libre-editor.png` | `CLK-BAC-33` | `PT-BAC-10`, `PT-BAC-12` |
| `BAC-34` | `BAC-34_exam-blanc-active.png` | `CLK-BAC-34` | `PT-BAC-10` |
| `BAC-35` | `BAC-35_exam-blanc-q1.png` | `CLK-BAC-35` | `PT-BAC-12`, `PT-BAC-14` |
| `BAC-36` | `BAC-36_exam-blanc-feedback.png` | `CLK-BAC-36` | `PT-BAC-14` |
| `BAC-37` | `BAC-37_quick-consolidation-tab.png` | `CLK-BAC-37` | `PT-BAC-01`, `PT-BAC-13`, `PT-BAC-14` |
| `BAC-38` | `BAC-38_quick-sprint-pill.png` | `CLK-BAC-38` | `PT-BAC-01`, `PT-BAC-13`, `PT-BAC-14` |

---

## 6. Prioritized Engineering & UX Fix Roadmap

### Phase 1 — P0 & P1 Critical Fixes (Ship Before Exam Season)
1. **Audit & embed missing exam figures (`PT-BAC-03`):** Add thylakoid schematic SVG to Bac 2026 S2 Ex1 and enforce a unit test preventing figure-less exercises from entering `بوثائق` mode.
2. **Fix Arabic verb classifier & stop false `سمِّ` fallback (`PT-BAC-02`):** Normalize diacritics, support multi-verb extraction (`مثِّل`, `اذكر`, `تعرَّف`), and remove silent fallback to `سمّ / عنوِن`.
3. **Isolate 4h30 Simulation state & preserve Back-navigation state (`PT-BAC-08`, `PT-BAC-04`):** Give `SimulationEpreuve` an isolated blank session with inline `السند` and rubric lock; keep `SujetsOfficiels` state mounted/persisted across `BacPasAPas`.
4. **Fix floating mascot occlusion, template fake-passes, curve spoilers & SVG label collisions (`PT-BAC-01`, `PT-BAC-05`, `PT-BAC-06`, `PT-BAC-07`):** Move mascot trigger to header on mobile, strip template placeholders before ticking green checks, hide analytical figure captions behind a hint toggle, and add SVG legend bars + text halos.

### Phase 2 — P2 UX, IA, Trust & Accessibility Hardening
5. **Compact `SujetsOfficiels` header chrome & consolidate solve modes (`PT-BAC-09`):** Reduce stacked top chrome from 78% to ~25%, merge 3 solve modes into 2, and add toast feedback for `ورقة وقلم`.
6. **Sync dynamic counters & clean leaked copy (`PT-BAC-10`):** Compute `18` / `15` counts from data arrays, strip OCR/dev strings (`طبقة نصّية متاحة`, `U1`, `تدريباتي`), fix `وضيفة → وظيفة`, and remove the `قيد المراجعة` disclaimer.
7. **Standardize RTL BiDi, pill labels & a11y (`PT-BAC-11`, `PT-BAC-12`):** Wrap all `/20` and fraction badges in `<bdi dir="ltr">`, add short unit pill titles, fix inverted theme icon & RTL chevrons, add `aria-label="رجوع"`, pre-select user's active unit in Readiness, and link rubric checkboxes to self-eval.

### Phase 3 — P3 Visual Polish
8. **Polish micro-layouts & reward toasts (`PT-BAC-13`):** Switch 3-button self-eval bar to `grid-cols-3` and auto-dismiss the `+ N XP` toast after `2.5s` or on navigation.
