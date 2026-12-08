# REPORT-3 — FORENSIC ARCHITECTURE, CROSS-PAGE & LIVE UX AUDIT: `مستواي` (MOSTAWAY)

**Application:** بوصلة العلوم (Bawssalate El 3oloum — Bac SVT Sciences Expérimentales, Algeria)  
**Target Scope:** `مستواي` (`src/components/Ana.tsx`) + all sub-tabs, cards, modals, overlays, settings, A4 export, privacy/FAQ, top-bar XP popover, and incoming/outgoing cross-page links (`اليوم`, `الوحدات`, `الباك والمنهجية`)  
**Audit Viewport & Environment:** `390×844` (Mobile RTL `dir="rtl"`), Light & Dark Mode, Headless Chromium via Playwright CLI (`http://localhost:3000`), Console & Network monitored (`0` runtime JS errors, `0` failed API calls)  
**Evidence Captured:** `30` live screenshots (`MOS-00`–`MOS-29`) · `47` sequential live actions (`CLK-MOS-01`–`CLK-MOS-47`) · `100%` Zero-Orphan Traceability Verified

---

## Section 1: Complete Anatomy & Inventory of `مستواي`

### 1.1 Full Component, Card, Modal & Setting Inventory

| # | Component / Card Name | File Path | Visible Arabic Title | What It Shows & Exact Calculation / Data Source | Interactive Actions | Linked Screenshot(s) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Global Header & XP/Streak Chip** (`BaguetteXp`) | `src/components/BaguetteXp.tsx` | `بوصلة العلوم` · `XP 0` / `XP 44` · `ابدأ اليوم` / `1 يوم` | Total XP via `xpDe(etat)` (`src/utils/xp.ts:38–61`: phases×15, lessons×60, jalons×200, ateliers×150, exercices×3, bac×10, fakh×2, focus×10, `examensReadiness×40`, `textesScientifiques×25`, `youtubeChecks×20`, `sprints3Min×15`, `bacExercices×6`, `fakhSeries×4`). Streak via `joursConsecutifs(etat.journal)` (**without rest-day shield**). Popover lists only 8 pre-V2 XP rows. | Open/close XP breakdown popover; click `أنشئ حسابًا (اختياري)`; toggle Light/Dark theme. | `MOS-00`, `MOS-04`, `MOS-12`, `MOS-24`, `MOS-28` |
| 2 | **Page Header & 2-Volet Segmented Tabs** | `src/components/Ana.tsx:214–253` | `نقطتك وتقدّمك الحقيقي` · **`مستواي`** · Tabs: `تحليل أدائي` / `إعداداتي` | Top-level title, subtitle (`تابع تطوّر نقطتك على 20، سجلّ أخطائك المنهجية، وتقدّمك في الوحدات الـ 11`), and ARIA `tablist` switching between `ongletAna = 'analyse' \| 'reglages'` (both panels stay mounted via `hidden={...}` to preserve backup file-input refs). | Switch between `تحليل أدائي` and `إعداداتي`. | `MOS-00`, `MOS-04`, `MOS-05`, `MOS-06`, `MOS-24` |
| 3 | **Readiness Hero Card (`/20`)** | `src/components/Ana.tsx:256–288` | `دليل تقدّمك الحقيقي · سلّم 5 / 7 / 8` · `لم تقِس جاهزيتك بعد` / `آخر جاهزية: 3.25 / 20` | Reads `calculerTendanceReadiness(etat.examensReadiness)` (`src/utils/readinessEngine.ts`). Displays latest `noteSur20` (`±delta` vs first exam when ≥2 exams), encouraging trend sentence, and primary CTA. | Click `اختبار الجاهزية (/20)` → opens `ExamenReadiness` setup modal/view. | `MOS-00`, `MOS-04`, `MOS-15`, `MOS-24` |
| 4 | **Root Performance Tree Node (`AnneauProgression`)** | `src/components/ArbreAnalyse.tsx:52–125, 421–513` + `src/utils/arbreAnalyse.ts` | `شجرة تحليل أدائك · مبتدئ` · `طالب البكالوريا` / `أمين` | SVG progress ring: `pctGlobal = round(itemsFaits(etat) / CHEMIN.length * 100)` where `CHEMIN.length = 67` (56 lessons + 11 unit jalons). Shows `niveauDe(xp).nom`, `nom` (falls back to `'طالب البكالوريا'` if empty or `'تلميذ'`), `resumeGlobal`, streak via `joursConsecutifsAvecBouclier(etat.journal, etat.boucliersRepos)`, `xpTexte(xp)`, `etat.minutesTotales`, and days until `etat.dateBac`. | Click `ملفّي A4` → opens printable A4 `FicheEleve` overlay. | `MOS-00`, `MOS-04`, `MOS-13`, `MOS-24`, `MOS-29` |
| 5 | **Branch 1: Smart Next Step, Opportunities, Strengths/Weaknesses & Error Journal** | `src/components/ArbreAnalyse.tsx:515–653` + `src/utils/statsUnite.ts` | `1. خطوتك الذكية القادمة` · `الأولوية المباشرة وسجلّ التصحيح` | **Top 2 Opportunities (`opportunites`):** pulled from latest `examensReadiness.faiblesses` if present; else fragile SM-2 revision; else static defaults (`باني النص العلمي` + `الأفعال الإجرائية واستغلال الوثائق`). **General Recommended Step:** `prochaineEtape(etat)`. **Strengths/Weaknesses:** `forcesFaiblesses(etat)` (hidden when 0 units started). **Collapsible Carnet & Notes:** `etat.carnet`, `etat.fautesMaitrisees`, `etat.notes`. | Click Opportunity CTAs (`باني النص العلمي ←` / `تدرّب في باني النص ←`, `منهجية البوصلة ←` / `افتح المنهجية ←`); click `نفّذ الخطوة ←`; click `اختبار التموضع` (`Diagnostic`); toggle `عرض الأخطاء والملاحظات ▼`; mark `تفاديتها ✓`; export/clear carnet. | `MOS-01`, `MOS-09`, `MOS-14`, `MOS-16`, `MOS-17`, `MOS-25` |
| 6 | **Branch 2: Answer Accuracy, Bac Counters & Competencies** | `src/components/ArbreAnalyse.tsx:655–747` + `src/utils/stats.ts` | `2. نتائجك الفعلية` · `دقّة الإجابات والمنهجية` | **Left/Top (`دقّة إجاباتك`):** reads separate `localStorage` key `kunz_stats_v1` (`noterReponse`), showing total attempts, green `صحيحة`, red `للمراجعة`, progress bar, and collapsible 5-source breakdown (`بوابات المراحل`, `جلسات الاسترجاع`, `الجسور`, `الورشات`, `التمارين`). **Right/Bottom (`جاهزية الباك والمنهجية`):** 3 tiles — `امتحان` (`examens.length + examensReadiness.length`), `فخّ مكتشف` (`Object.keys(fakh).length`), `جولات وأوسمة` (`sprints3Min.length + Object.keys(trophees).length`). Below tiles: 8 BAC competencies from `profilCompetences(etat.maitriseSujets)`. | Toggle `تفصيل حسب المصدر ▼`. | `MOS-02`, `MOS-10`, `MOS-26` |
| 7 | **Branch 3: Pinned Unit & 3-Domain / 11-Unit Tree** | `src/components/ArbreAnalyse.tsx:749–883` + `src/utils/statsUnite.ts` | `3. تقدّمي في الوحدات` · `3 مجالات ← 11 وحدة رسمية` | **Pinned Unit Box (`data-testid="ana-pinned-unit"`):** reads `etat.onboarding.uniteDepart \|\| 'u1'`, shows unit lesson count (`lecons` including `prerequis`) & drill count (`exercices`). **3 Collapsible Domains:** `التخصّص الوظيفي للبروتينات` (`0/29` lessons, Units 1–5), `التحوّلات الطاقوية` (`0/14`, Units 6–7), `التكتونية العامة` (`0/13`, Units 8–11). Each unit row shows status (`لم يبدأ` / `في الطريق` / `مُتقَنة`), lesson & drill fractions, and button `تمارين ←` (or `ثبّت الآن` if fragile lessons exist). | Click `تمارين الوحدة ←` on pinned unit; expand/collapse each Domain accordion; click `تمارين ←` or `ثبّت الآن` on any unit. | `MOS-03`, `MOS-11`, `MOS-18`, `MOS-27` |
| 8 | **Printable Student Report (`FicheEleve` A4)** | `src/components/FicheEleve.tsx` | `ورقة تقدّمي — ملفّي` | Full-screen A4-printable summary of `etat.nom`, `wilaya`, `uniteDepart`, `niveau + XP`, `joursConsecutifsAvecBouclier`, days to Bac, `TOTAL_LECONS` (`56`), `jalons` (`11`), `textesScientifiques`, `youtubeChecks`, `exercices`, active days this week (`X من 7`), competency cards, and unit breakdown. Footer explicitly states `لا علامة على 20`. | Click `اطبع ورقة تقدّمي (A4)` (`window.print()`); click `رجوع`. | `MOS-13`, `MOS-29` |
| 9 | **Placement Diagnostic Modal (`Diagnostic`)** | `src/components/Diagnostic.tsx` | `اختبار التموضع` · `أين تقف اليوم؟` | 22-question ~12-min placement quiz writing `etat.diagnostic` (unit-level strength/fragility tags). Contains stale copy referencing `«أنا»`. | Click `أبدأ الآن`, `لاحقا`, or `إغلاق ×`. | `MOS-14` |
| 10 | **Settings Section 1: Identity & Learning Path (`مساري` + `ReglagesParcours`)** | `src/components/Ana.tsx:314–387` + `src/components/ReglagesParcours.tsx` | `1. مساري` · `تخصيص خطّة المراجعة` | Editable `اسمي` (`etat.nom`, initialized to literal `'تلميذ'`), `تاريخ امتحاني` (`<input type="date">`, `etat.dateBac`), `وحدتي الحالية في الليسي` (`<select>`, `etat.onboarding.uniteDepart`), `هدفي في البكالوريا` (`10+` / `14+` / `18+`, `etat.objectif`), `المراجعة المكثّفة قبل الامتحان` (`تلقائي` / `مفعّل الآن` / `معطّل`, `etat.modeIntensif`), and `حجم الخط` (`صغير` / `متوسّط` / `كبير`, `etat.tailleTexte`). | Edit text/date/select inputs; click goal, intensive mode, and font-size segmented buttons. | `MOS-05`, `MOS-06`, `MOS-19` |
| 11 | **Settings Section 2: Offline Cache & Daily Reminder (`CarteHorsLigne` + `ReglageRappel`)** | `src/components/CarteHorsLigne.tsx` + `src/components/ReglageRappel.tsx` | `2. الهاتف والإنترنت` · `العمل بلا إنترنت والتذكير` | **4G Data Saver switch** (`localStorage` `kunz_data_saver_4g`), SW/Cache storage check & full offline download (`verifierCache`, `telechargerTout`), optional media packs, PWA install instructions. **Daily Reminder** (Capacitor Android native local notification switch + `<input type="time">` + sample texts `<details>`). | Toggle 4G switch; click `تحقّق` / download; toggle reminder switch (Android); pick time; expand `ماذا سيُكتب في التذكير؟`. | `MOS-07` |
| 12 | **Settings Section 3: Account, Sync & Advanced (`حسابي وخيارات متقدّمة` + `CarteSync`)** | `src/components/Ana.tsx:496–653` + `src/components/CarteSync.tsx` | `3. حسابي وخيارات متقدّمة` · `الحفظ بين الأجهزة والخصوصية` | Guest/Account card (`أنت في وضع الزائر` or profile summary + sign out). `ReglageSync` (renders `null` when Supabase env is absent). Collapsible `<details>` `خيارات متقدّمة`: JSON Backup (`تصدير نسختي` → downloads `bousala-sauvegarde.json` via `paquetExportComplet()`, `استيراد نسخة` with confirmation + atomic journal), link to `الخصوصية · الأسئلة الشائعة · عن التطبيق`, and `إعادة الضبط` (`مسح كل بياناتي` → confirmation → `viderStockage()`). | Click `أنشئ حسابًا`; expand `خيارات متقدّمة`; export/import JSON backup; open `الخصوصية`; open/cancel/confirm `مسح كل بياناتي`. | `MOS-08`, `MOS-20`, `MOS-22` |
| 13 | **Privacy, FAQ & About View (`Confidentialite`)** | `src/components/Confidentialite.tsx` | `الخصوصية · الأسئلة الشائعة · عن التطبيق` · `ما يحدث لبياناتك، بالضبط` | Data privacy commitments, 9 collapsible FAQ accordions (including stale FAQ #3 `لماذا لا أرى علامات ولا نسبًا مئوية؟`), and Section 5 `عن التطبيق` (`الإصدار 0.13.0`, referencing stale `«أنا › كرّاسة الأخطاء › تصدير»`). | Expand/collapse FAQ items; click `رجوع`. | `MOS-21` |
| 14 | **Local Account Creation Screen (`Inscription`)** | `src/components/Inscription.tsx` (via `onDemanderCompte`) | `أنشئ حسابك` | Local-device profile registration (`البريد الإلكتروني`, `كلمة المرور`, `تأكيد كلمة المرور`, `الولاية`, `الدائرة`) plus top bypass CTA `جرّب بلا حساب · ابدأ الآن ←`. No top Back button. | Fill form & submit, or click `جرّب بلا حساب · ابدأ الآن ←`. | `MOS-22` |

---

### 1.2 Top-to-Bottom Vertical Page Hierarchy & Mobile Scroll Depth (`390×844`)

Measured live on `390×844` (Light mode, default `متوسّط` font size, `overflowX: false` on both sub-tabs):

- **Persistent Fixed Chrome:** Top header (`56px`) + Bottom navigation bar (`52px`) = **`108px` fixed chrome (`12.8%` of the `844px` viewport)**, leaving `736px` usable reading height. A floating bottom-left mascot FAB (`BulleMoustakchif`, ~`48×48px`) floats above content and overlaps left-aligned interactive controls in RTL.
- **Sub-Tab 1 — `تحليل أدائي` (`scrollHeight = 2325px` → `~2.75×` viewport heights when collapsed):**
  1. **Title + Segmented 2-Tab Bar** (`top: 56px`, height `~213px`): Page header (`مستواي`) + `[تحليل أدائي | إعداداتي]` switcher.
  2. **Readiness Hero Card (`/20`)** (`top: 269px`, height `203px`): First data card above the fold (`MOS-00`).
  3. **Root Node — `ملخّص أدائي في العلوم`** (`top: 488px`, height `222px`): Progress ring (`0%`, `0 / 67`), student name, streak, XP, focus minutes, countdown to Bac, and `ملفّي A4` button — partially visible above the fold (`MOS-00`).
  4. **Branch 1 — `فرع الأولويات وسجلّ الأخطاء`** (`top: 726px`, height `611px` collapsed): Top 2 opportunity cards + general next-step banner + (when populated) Strength/Weakness cards + Carnet/Notes accordion & `اختبار التموضع` (`MOS-01`, `MOS-09`, `MOS-25`).
  5. **Branch 2 — `فرع المهارات والنتائج`** (`top: 1353px`, height `401px` collapsed): `دقّة إجاباتك` (`kunz_stats_v1`) + 3 Bac/Methodo counter tiles + Competencies area (`MOS-02`, `MOS-10`, `MOS-26`).
  6. **Branch 3 — `فرع مجالات ووحدات العلوم`** (`top: 1770px`, height `444px` collapsed; expands to `~860px` when Domain 1 is open): Pinned lycée unit card + 3 collapsible Domain accordions (`MOS-03`, `MOS-11`, `MOS-27`).
- **Sub-Tab 2 — `إعداداتي` (`scrollHeight = 2613px` → `~3.10×` viewport heights with Advanced collapsed; `~2980px` expanded):**
  1. **Section 1 — `1. مساري` (`تخصيص خطّة المراجعة`)** (`top: 269px`, height `1020px`): Identity form + Bac Goal + Intensive Mode + Font Size (`MOS-05`, `MOS-06`, `MOS-19`).
  2. **Section 2 — `2. الهاتف والإنترنت` (`العمل بلا إنترنت والتذكير`)** (`top: 1313px`, height `863px`): `CarteHorsLigne` + `ReglageRappel` (`MOS-07`).
  3. **Section 3 — `3. حسابي وخيارات متقدّمة` (`الحفظ بين الأجهزة والخصوصية`)** (`top: 2200px`, height `301px` collapsed; `~670px` expanded): Guest/Account card + `خيارات متقدّمة` (`MOS-08`, `MOS-20`).

---

## Section 2: Cross-Page Relationship & Data-Flow Map

### 2.1 Incoming Data Map (Other Pages → `مستواي`)

| Source Page | User Action | Storage / State Key Written | Consuming Card(s) on `مستواي` | Live Sync Test Result |
| :--- | :--- | :--- | :--- | :--- |
| **`الباك والمنهجية`** (`ExamenReadiness`) | Complete `/20` Bac Readiness Exam (`CLK-MOS-41`: Unit 4, `3.25 / 20`, 2 weaknesses) | `murajih_svt_v1` → `etat.examensReadiness[]`, `etat.journal[]` (does **NOT** write `kunz_stats_v1` or `etat.maitriseSujets`) | • Readiness Hero (`3.25 / 20`)<br>• Root Node (`XP +40`, `1 يوم`)<br>• Branch 1 Opportunities (2 weaknesses)<br>• Branch 1 `forcesFaiblesses`<br>• Branch 2 `1 امتحان` + Accuracy + Competencies<br>• `BaguetteXp` Popover & `FicheEleve` A4 | **PARTIAL / CONTRADICTORY:** Hero (`MOS-24`), Opportunities (`MOS-25`), and `1 امتحان` (`MOS-26`) **PASS**. **FAILS** on: (1) `forcesFaiblesses` labels failing `3.25/20` Unit 4 as **`نقطة قوّتك`** (`MOS-25`); (2) Branch 2 Accuracy stays untouched (`0` from Readiness) & Competencies stay empty despite copy claiming Readiness populates them (`MOS-26`); (3) `BaguetteXp` popover omits `+40 XP` row (`MOS-28`); (4) `FicheEleve` omits `/20` score (`MOS-29`). |
| **`الباك والمنهجية`** (`Fakh` — `صيّاد الفخاخ`) | Hunt 2 traps (`CLK-MOS-42`) | `murajih_svt_v1` → `etat.fakh{}`, `etat.fakhSeries{}` (does **NOT** write `kunz_stats_v1`) | • Root Node (`XP +4`)<br>• Branch 2 `2 فخّ مكتشف`<br>• `BaguetteXp` Popover (`2 × 2`)<br>• Branch 2 Accuracy (`kunz_stats_v1`) | **PARTIAL:** Counter `2 فخّ مكتشف` & `+4 XP` **PASS** (`MOS-26`, `MOS-28`). **FAIL** on Branch 2 `دقّة إجاباتك` (`noterReponse` never called by `Fakh`). |
| **`الباك والمنهجية`** (`Methodologie` V2 — `رادار الوثيقة`, `مختبر التحرير`, `قاعة الامتحان`, `سبرينت الورقة`, `محلّل الأفعال`, etc.) | Train/complete any V2 Methodologie module (`CLK-MOS-40`, `CLK-MOS-44`) | **13 isolated V2 `localStorage` keys** (`kunz_radar_document_v1`, `kunz_labo_reponse_logique_v1`, `kunz_simulateur_bac_v1`, `kunz_sprint_methodo_v1`, `kunz_kitfi_*`, `boussole_prescriptions_v1`, etc.) — **NOT** `murajih_svt_v1` or `kunz_stats_v1` | **NONE** (`Ana.tsx`, `ArbreAnalyse.tsx`, `xp.ts`, `FicheEleve.tsx`, `storage.ts` never read any of these keys!) | **FAIL (100% SILOED):** Completely invisible to `مستواي` progress, XP, error journal, A4 report, JSON backup export (`bousala-sauvegarde.json`), and Full Reset (`viderStockage`). |
| **`الباك والمنهجية`** (`Exercices` — `تمارين البرنامج`) | Answer 2 QCM questions + click `تحقّق` (`CLK-MOS-43`) | `kunz_stats_v1` (`parSource.exercice`: `fausses: 2`) + `murajih_svt_v1` → `etat.exercices` (when correct) | • Branch 2 `دقّة إجاباتك` (`2 محاولة` · `0 صحيحة` · `2 للمراجعة`)<br>• Branch 3 unit drill counter (`تمارين: X/Y`) | **PASS** for `kunz_stats_v1` (`MOS-26` live updated to `2 محاولة`). Note: `etat.exercices` only records correct IDs, so wrong attempts appear in `kunz_stats_v1` but `0/50` in Branch 3 (expected, though opaque). |
| **`الباك والمنهجية`** (`SujetsOfficiels` — `مواضيع الباك`) | Self-evaluate Bac consignes (`maitriseSujets`) | `murajih_svt_v1` → `etat.maitriseSujets{}`, `etat.bacExercices{}` | • Branch 2 8-Competency profile (`profilCompetences`)<br>• `FicheEleve` competency badges | **PASS (Code-verified)** — **ONLY** source feeding Branch 2 competencies (`arbreAnalyse.ts:183–200`), contradicting UI copy that claims Readiness also feeds them. |
| **`الباك والمنهجية`** (`Sprint3Min`, `BaniTexteScientifique`, `ExamBlanc`, `ModeYoutubeCompanion`, `Flashcards`) | Complete sprints, scientific texts, mock exams, YouTube checks | `murajih_svt_v1` → `sprints3Min`, `textesScientifiques`, `examens`, `youtubeChecks` (none call `noterReponse`) | • Root Node XP (`xpDe`)<br>• Branch 2 `امتحان` / `جولات وأوسمة`<br>• `FicheEleve` (`textesScientifiques`, `youtubeChecks`) | **PARTIAL (Code-verified):** Counted in `xpDe` and Branch 2 tiles, but **omitted** from `BaguetteXp` breakdown popover (`BaguetteXp.tsx:73–91`) and **omitted** from `kunz_stats_v1` answer accuracy. |
| **`الوحدات`** (`Masari`, `ProtocoleRunner`, `SchemaALegender`, `SessionRevision`, `JalonUnite`, `LaboratoireCuriosite`) | Complete lesson phases, unit jalons, SM-2 reviews, or Curiosity Lab cases | `murajih_svt_v1` → `progression`, `jalons`, `revisions`, `carnet`, `notes`; `kunz_stats_v1` (`phase`, `revision`, `jalon`); **Curiosity Lab writes isolated key `kunz_labo_curiosite_v1`** | • Root Node ring (`itemsFaits / 67`)<br>• Branch 1 fragile revision & Carnet<br>• Branch 2 Accuracy (`kunz_stats_v1`)<br>• Branch 3 Domain/Unit progress | **PARTIAL:** Core lessons/jalons/revisions sync cleanly; **FAIL** for moved V2 **`مختبر الفضول`** (`kunz_labo_curiosite_v1`) which is invisible to `مستواي`, backup, and reset. |
| **`اليوم`** (`Principal`) | Change `وحدتي الحالية في الليسي`, log focus timer, activate rest-day shield (`boucliersRepos`), dismiss/run daily mission | `murajih_svt_v1` → `onboarding.uniteDepart`, `minutesTotales`, `boucliersRepos[]`, `journal[]` | • Branch 3 Pinned Unit (`ana-pinned-unit`)<br>• Settings `وحدتي الحالية`<br>• Root Node Streak & Focus minutes<br>• Top-Bar `BaguetteXp` Streak | **PARTIAL / CONTRADICTORY:** Unit selector & Readiness sync (`MOS-23` ↔ `MOS-24`), **BUT** Unit 4 shows **`0 / 8 دروس`** on `اليوم` (`MOS-23`) vs **`0/9`** on `مستواي` (`MOS-27`), and activating a rest-day shield updates `مستواي` streak (`joursConsecutifsAvecBouclier`) while **`BaguetteXp` header drops streak** (`joursConsecutifs` without shield!). |

---

### 2.2 Outgoing Navigation Map (`مستواي` → Other Pages)

| # | Button / CTA on `مستواي` | Code Location | Target Route / View | Post-V2 Destination Status | Back Button Behavior (`رجوع`) | Linked Click(s) & Screenshot(s) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `اختبار الجاهزية (/20)` (Hero Card) | `Ana.tsx:281` → `App.tsx:2068` | `mode = 'readiness'` (`ExamenReadiness.tsx`) | **WORKS** (note: `App.tsx:2068` omits explicit `uniteId`, relying on `ExamenReadiness` reading `etat.onboarding.uniteDepart \|\| 'u3'`) | **PASS:** Returns cleanly to `مستواي` (`تحليل أدائي`). | `CLK-MOS-14`, `CLK-MOS-15`, `MOS-15` |
| 2 | `ملفّي A4` (Root Node) | `ArbreAnalyse.tsx:444` → `App.tsx:2065` | `mode = 'fiche'` (`FicheEleve.tsx`) | **WORKS** (full-screen A4 sheet; contains pre-V2 `"لا علامة على 20"` drift) | **PASS:** Returns cleanly to `مستواي` (`تحليل أدائي`). | `CLK-MOS-10`, `CLK-MOS-11`, `CLK-MOS-47`, `MOS-13`, `MOS-29` |
| 3 | `باني النص العلمي ←` / `تدرّب في باني النص ←` (Branch 1 Opp #1) | `ArbreAnalyse.tsx:249` → `App.tsx:2069` | `mode = 'bani_texte'` (`BaniTexteScientifique.tsx`) | **WORKS** (pre-selects current unit cleanly, e.g., Unit 3 in `MOS-16`) | **PASS:** Returns cleanly to `مستواي` (`تحليل أدائي`). | `CLK-MOS-16`, `CLK-MOS-17`, `MOS-16` |
| 4 | `منهجية البوصلة ←` / `افتح المنهجية ←` (Branch 1 Opp #2) | `ArbreAnalyse.tsx:242` → `App.tsx:2070` | `setOnglet('manhajia')` (`Methodologie.tsx`) | **WORKS** (opens V2 4-step Methodologie hub), **BUT** bottom nav switches highlight to `الباك والمنهجية`! | **FAIL (BROKEN BACK):** Top bar hardcodes `→ رجوع إلى الباك والمنهجية` (`App.tsx:1976–1986`); clicking Back dumps user into **`الباك والمنهجية`** instead of `مستواي`! | `CLK-MOS-18`, `CLK-MOS-19`, `MOS-17` |
| 5 | `نفّذ الخطوة ←` (Branch 1 General Next Step) | `ArbreAnalyse.tsx:582` → `executerAction` | Routes to `diagnostic` / `revision` / `exercices` / `masari` | **WORKS** (Day-1 routes to `Diagnostic` modal) | **PASS** when opening `Diagnostic` (`إغلاق ×` / `لاحقا` returns to `مستواي`). | `CLK-MOS-12`, `MOS-01` |
| 6 | `اختبار التموضع` (Branch 1 Carnet Row) | `ArbreAnalyse.tsx:608` → `App.tsx:2066` | `mode = 'diagnostic'` (`Diagnostic.tsx`) | **WORKS** (modal opens; stale bullet references `«أنا»`) | **PASS:** `لاحقا` / `إغلاق ×` returns to `مستواي`. | `CLK-MOS-12`, `CLK-MOS-13`, `MOS-14` |
| 7 | `تمارين الوحدة ←` (Pinned Unit) & `تمارين ←` (Every Unit in Branch 3) | `ArbreAnalyse.tsx:773, 862` → `App.tsx:2063` | `ouvrirExercices('ana')` (`Exercices.tsx`) | **BROKEN CONTEXT:** `onAllerExercices` accepts **zero `uniteId` parameter** — clicking `تمارين الوحدة ←` on Unit 3 or Unit 4 always dumps the student at the top of **Unit 1 (`1. تركيب البروتين`)**! | **PASS:** `→ رجوع إلى مستواي` returns cleanly to `مستواي`. | `CLK-MOS-20`, `CLK-MOS-21`, `MOS-18` |
| 8 | `ثبّت الآن` (Branch 3 fragile unit, conditional) | `ArbreAnalyse.tsx:853` → `onDemarrerRevision` | `SessionRevision` (SM-2 fragile lesson review) | **WORKS (Code-verified)** — passes `u.fragiles` lesson IDs directly. | **PASS (Code-verified):** Returns to `مستواي`. | Code-verified (`ArbreAnalyse.tsx:853`) |
| 9 | `الخصوصية · الأسئلة الشائعة · عن التطبيق` (`إعداداتي` → `خيارات متقدّمة`) | `Ana.tsx:584` → `App.tsx:2064` | `mode = 'confidentialite'` (`Confidentialite.tsx`) | **WORKS** (lazy-loaded with brief `لحظة...` screen; contains pre-V2 copy contradictions) | **PARTIAL FAIL:** Clicking `رجوع` returns to `مستواي`, **BUT resets sub-tab from `إعداداتي` back to `تحليل أدائي`** (`Ana` remount resets `useState('analyse')`)! | `CLK-MOS-34`, `CLK-MOS-35`, `MOS-21` |
| 10 | `أنشئ حسابًا` (`إعداداتي` Guest Card & `BaguetteXp` Popover) | `Ana.tsx:504` / `BaguetteXp.tsx:188` → `onDemanderCompte` | `Inscription.tsx` | **WORKS** (no Back button; password `إظهار` overlaps placeholder dots) | **FAIL (BROKEN BACK):** Clicking `جرّب بلا حساب · ابدأ الآن ←` redirects the student to **`اليوم`** (`Principal`) instead of returning to `مستواي` (`إعداداتي`)! | `CLK-MOS-37`, `CLK-MOS-38`, `MOS-22` |

---

### 2.3 Post-V2 Drift & Orphan Check

1. **14 Isolated V2 `localStorage` Silos Invisible to `مستواي`, XP, Backup, and Reset:**
   After the V2 BAC & Methodologie expansion (`الباك والمنهجية` + moved `مختبر الفضول`), 14 separate `localStorage` keys were introduced across `kitfiMethodo.ts`, `sprintMethodo.ts`, `redactionZeroPiege.ts`, `kitfiPro.ts`, `gestionTempsBac.ts`, `analyseProf.ts`, `kitfiVague1.ts` (3 keys), `radarDocument.ts` (`رادار الوثيقة`), `moustakchifMethodo.ts` (2 keys), `laboReponseLogique.ts` (`مختبر التحرير`), `simulateurBacComplet.ts` (`قاعة الامتحان`), and `LaboratoireCuriosite.tsx` (`مختبر الفضول`), plus `boussole_prescriptions_v1`.
   - `Tadarobati.tsx` aggregates Methodologie progress via `statsMethodologieUnifiees.ts` (e.g., `0 / 141` in `MOS-17`).
   - **`مستواي` (`Ana.tsx` / `ArbreAnalyse.tsx`), `xpDe()` (`xp.ts`), `FicheEleve.tsx`, `paquetExportComplet()` (`storage.ts`), and `viderStockage()` (`storage.ts`) read/export/delete ZERO of these keys.** Verified live: `.playwright-cli/bousala-sauvegarde.json` contains ONLY `['application', 'version', 'exporteLe', 'etat', 'stats', 'carnetBoussole']`.
   - **Privacy Hazard:** Clicking `مسح كل بياناتي` (`Ana.tsx:633`) on a shared family Android phone leaves all V2 Methodologie & Curiosity Lab records intact in `localStorage`.
2. **Disconnected V2 Modules (`رادار تسرب النقاط`, `قاعة الامتحان`, `مختبر التحرير`, `جلسة الـ 3 دقائق`, `مختبر الفضول`, `الخرائط الذهنية`):**
   - `مستواي` duplicates point-leak diagnosis inside Branch 1 (`opportunites` from `examensReadiness.faiblesses`) without knowing about **`قاعة الامتحان`** (`SimulateurBacComplet`), **`مختبر التحرير`** (`LaboReponseLogique`), or **`رادار الوثيقة`**.
   - None of the V2 modules append errors to `etat.carnet`, making Branch 1's empty message (`"كل خطأ في تمارين المنهجية يُحفظ هنا تلقائيًّا"`, `MOS-09`) inaccurate for V2 Methodologie drills.
3. **9 Dead Legacy Pre-V2 `Ana` Component Files Still in Repo:**
   `src/components/CarteBadges.tsx`, `CarteBoucliersSM2.tsx`, `CarteDiagnosticFavoris.tsx`, `CarteExamens.tsx`, `CarteForcesFaiblesses.tsx`, `CarteMesurePilote.tsx`, `CarteProfilCompetences.tsx`, `CarteStats.tsx`, `CarteTropheesTactiques.tsx` are completely unimported by `Ana.tsx` (replaced by `ArbreAnalyse.tsx`; `CartePlan30Jours.tsx` moved to `Principal.tsx`).
4. **Dead / Unused Props Passed to `ArbreAnalyse`:**
   `Ana.tsx:297–298` passes `onOuvrirLecon` and `onBasculerFavori` to `ArbreAnalyse`, which declares them in `Props` (`ArbreAnalyse.tsx:25–26`) and **never destructures or uses them**. Students cannot open a lesson or view/manage favorites from `مستواي`.
5. **Stale Pre-V2 Brand & Philosophy Copy Left Behind:**
   - Tab still called **`«أنا»`** in `Diagnostic.tsx:124` (`MOS-14`), `Confidentialite.tsx:159` (`MOS-21`), `BaguetteXp.tsx:202`, and `App.tsx:248`.
   - **`Confidentialite.tsx:79`** (`MOS-21`) and **`FicheEleve.tsx:171,184`** (`MOS-13`, `MOS-29`) still preach the pre-V2 *"no `/20` scores and no percentages"* philosophy, directly contradicting the V2 `/20` Readiness Hero and `0%` SVG ring sitting at the top of `مستواي` (`MOS-00`, `MOS-24`).

---

## Section 3: Executive Verdict (Dual Lens) & Gen Z Scorecard

### 3.1 Algerian Gen Z Bac SVT Student Verdict — **`6.2 / 10`**
> *"Honnêtement, opening `مستواي` at 11 PM on Day 1 feels MUCH calmer than those stressful apps that scream `0/20 FAIL` in red — the dark green theme, the clean `تحليل أدائي` vs `إعداداتي` split, and the `'بداية نظيفة'` message actually made me breathe. **BUT** the moment I actually studied and came back to check my progress, I stopped trusting the numbers: I failed my Unit 4 Readiness Exam with **`3.25 / 20`**, and `مستواي` literally told me **`نقطة قوّتك: الوحدة 4 · الدفاع عن الذات`**! Like… seriously?! Then it showed `2 محاولة` in `دقّة إجاباتك` even though I answered 18 questions across Readiness, Fakh, and Exercices, my header said `44 XP` while its own breakdown only added up to `4 XP`, `اليوم` said Unit 4 has `8` lessons while `مستواي` said `9`, clicking `تمارين الوحدة ←` on Unit 4 threw me into Unit 1, and clicking Back from `منهجية البوصلة` kicked me out of `مستواي`! The design feels premium, the idea is super smart for Bac SVT, but right now the numbers contradict each other too much for me to rely on it before June."*

- **Biggest Win:** Calming, anti-anxiety visual hierarchy (2-volet split + dynamic Readiness weakness recommendations in Branch 1 that immediately point to high-value Bac skills like `النص العلمي` and `الأفعال الإجرائية`).
- **Biggest Clutter / Trust-Breaker:** Contradictory metrics (`3.25/20` labeled as a "Strength", `44 XP` vs `4 XP` sum, `0/8` vs `0/9` lessons, `1 امتحان` yet empty competencies, invisible V2 Methodologie work) + BiDi-flipped scores (`(20/)`, `67 / 0`, `+18`) + floating mascot FAB blocking buttons.

### 3.2 30-Year Senior Architect Verdict — **`6.4 / 10`**
`Ana.tsx` underwent a commendable structural simplification from a sprawling 10-card dashboard into a focused 2-tab (`تحليل أدائي` / `إعداداتي`) architecture with `ArbreAnalyse`, zero horizontal overflow on `390×844`, clean Light/Dark contrast, atomic journaled JSON backup/restore, and zero runtime console/network errors. However, **the V2 BAC & Methodologie refactor introduced severe state-layer fragmentation and cross-page contract drift**: `مستواي` still reads a pre-V2 slice of state while 14 new V2 feature silos bypass `Etat`, `kunz_stats_v1`, `xpDe` popover breakdown, `paquetExportComplet`, and `viderStockage`. Combined with logic bugs (`forcesFaiblesses` ignoring Readiness scores), broken back-routing (`manhajia`, `Confidentialite`, `Inscription`), missing `uniteId` forwarding on `onAllerExercices`, and pervasive missing `<bdi dir="ltr">` wrappers on scores/fractions/XP, the page currently fails the **Single Source of Truth** principle.

- **Severity Breakdown (18 Audit Points):**
  - **`P0 Blocker`:** `2` (`PT-MOS-01`, `PT-MOS-02`)
  - **`P1 High Friction`:** `8` (`PT-MOS-03` – `PT-MOS-10`)
  - **`P2 Medium Improvement`:** `5` (`PT-MOS-11` – `PT-MOS-15`)
  - **`P3 Visual/Polish`:** `1` (`PT-MOS-16`)
  - **`Positive`:** `2` (`PT-MOS-17`, `PT-MOS-18`)
- **Top 3 Structural Observations:**
  1. **Unify State & Persistence:** Either fold V2 Methodologie & Curiosity Lab summaries into `Etat` (or a unified `storageRegistry`) so `مستواي`, `xpDe`, `FicheEleve`, JSON Backup, and Full Reset see 100% of student effort.
  2. **Fix Analytics Truthfulness:** Make `forcesFaiblesses()` Readiness-score-aware, wire `noterReponse()` across V2 modules, sync `BaguetteXp` streak/XP breakdown with `Ana.tsx`, and populate Branch 2 competencies from Readiness or align the empty-state copy.
  3. **Harden Mobile RTL & Routing Contracts:** Wrap every numeric expression (`/20`, `X / Y`, `18+`, `XP`, `+7 ن`) in `<bdi dir="ltr">`, preserve return routes/sub-tabs on `manhajia`/`Confidentialite`/`Inscription`, pass `uniteId` into `Exercices`, and offset `BulleMoustakchif` FAB above the bottom nav without covering content buttons.

### 3.3 Gen Z Core Questions Scorecard

| # | Core Evaluation Criterion | Score | Key Evidence (`[MOS-XX]` / `[CLK-MOS-XX]`) | Summary Rationale |
| :-: | :--- | :-: | :--- | :--- |
| 1 | **5-Second Clarity** *(level, weakness, next click)* | **7.5 / 10** | `[MOS-00]`, `[MOS-01]`, `[MOS-24]`, `[MOS-25]` | Top-to-bottom flow (Hero `/20` → Root Ring → Branch 1 Opportunities) immediately tells you your score and next click. Slightly undermined by `3.25 / 20` wrapping awkwardly across 2 lines and `0%` ring contradicting `3.25/20` activity. |
| 2 | **Emotional Motivation vs. Anxiety** | **8.0 / 10** | `[MOS-00]`, `[MOS-04]`, `[MOS-24]` | Warm sage palette, non-punitive Day-1 copy (`بداية نظيفة`), `"تحليل ذاتي بلا مقارنة بأحد"`, and encouraging first-score message (`أول نقطة هي فقط نقطة انطلاق`) genuinely calm 11 PM Bac stress. |
| 3 | **Trust & Accuracy of Numbers** | **3.5 / 10** | `[MOS-23]`, `[MOS-25]`, `[MOS-26]`, `[MOS-27]`, `[MOS-28]`, `[MOS-29]`, `[CLK-MOS-40]`–`[CLK-MOS-47]` | Severe trust erosion: `3.25/20` unit crowned `"نقطة قوّتك"`, `44 XP` vs `4 XP` sum in popover, `2 محاولة` out of `18` real answers, `0/8` vs `0/9` Unit 4 lessons, `1 امتحان` yet empty competencies, V2 Methodologie 100% invisible. |
| 4 | **Functionality & Cross-Page Links** | **5.5 / 10** | `[MOS-15]`, `[MOS-16]`, `[MOS-17]`, `[MOS-18]`, `[MOS-21]`, `[MOS-22]`, `[CLK-MOS-14]`–`[CLK-MOS-21]`, `[CLK-MOS-34]`–`[CLK-MOS-38]` | `ExamenReadiness`, `BaniTexte`, `Diagnostic`, `FicheEleve`, and JSON Export work cleanly; **but** `تمارين الوحدة ←` ignores `uniteId`, `منهجية البوصلة ←` Back dumps to `الباك والمنهجية`, `الخصوصية` Back resets to `تحليل أدائي`, and `أنشئ حسابًا` bypass dumps to `اليوم`. |
| 5 | **Real Bac SVT Usefulness (16+ Goal)** | **7.5 / 10** | `[MOS-01]`, `[MOS-03]`, `[MOS-15]`, `[MOS-25]`, `[MOS-27]` | Directly maps to Algerian 3AS Bac SVT `5/7/8` grading rubric, 3 official domains / 11 official units, scientific text writing (`النص العلمي`), and procedural verbs (`الأفعال الإجرائية`). Loses points because you can't jump straight to a specific unit's lessons/exercises from Branch 3. |
| 6 | **Bloat / Clutter vs. Simplicity** | **7.0 / 10** | `[MOS-00]`–`[MOS-08]`, `[MOS-19]`, `[MOS-20]` | Huge improvement over legacy 10-card wall: 2 clean tabs (`2325px` / `2613px`), Advanced tools tucked inside `<details>`. Minor clutter from `CarteHorsLigne` alarming dev cache error & raw `J+1 / J+3` jargon (`MOS-07`, `MOS-19`). |
| 7 | **Day-1 Empty-State Experience** | **7.5 / 10** | `[MOS-00]`, `[MOS-01]`, `[MOS-02]`, `[MOS-03]`, `[MOS-04]`, `[MOS-09]`, `[MOS-10]` | Zero `NaN`, zero broken empty charts, graceful hidden Strength/Weakness cards, concrete Day-1 starter buttons (`باني النص العلمي`, `منهجية البوصلة`, `اختبار الجاهزية`). Hurt by flipped `67 / 0` ring, `(20/)` button, and alarming red offline-check message in Settings. |

---

## Section 4: Detailed Numbered Audit Points (`PT-MOS-01`–`PT-MOS-18`)

---

### `PT-MOS-01` — 14 V2 Methodologie & Curiosity Lab `localStorage` Silos Invisible to `مستواي`, XP, Backup Export & Full Reset
- **Category & Severity:** `Data Sync / Post-V2 Drift / Privacy` — **`P0 Blocker`**
- **Linked Clicks:** `CLK-MOS-33`, `CLK-MOS-36`, `CLK-MOS-40`, `CLK-MOS-44`
- **Linked Screenshots:**
  ![MOS-17](./screenshots/mostaway/MOS-17_outgoing-methodologie.png)
  ![MOS-20](./screenshots/mostaway/MOS-20_advanced-expanded.png)
- **Gen Z Student Reaction (First-Person):**
  *"I spent 25 minutes inside `منهجية البوصلة` doing `رادار الوثيقة` and `مختبر التحرير` (`141` exercises!), then went to `مستواي` expecting my progress and XP to move — and literally NOTHING changed! Even worse, if I export my backup file (`تصدير نسختي`) to move to my new phone, or click `مسح كل بياناتي` on my brother's phone, my V2 Methodologie work isn't even in the backup and doesn't get erased!"*
- **30-Year Senior Technical & UX Diagnosis:**
  `Tadarobati.tsx` aggregates V2 Methodologie progress via `src/utils/statsMethodologieUnifiees.ts` across **13 independent `localStorage` keys** (`kitfiMethodo.ts`, `sprintMethodo.ts`, `redactionZeroPiege.ts`, `kitfiPro.ts`, `gestionTempsBac.ts`, `analyseProf.ts`, `kitfiVague1.ts` [3 keys], `radarDocument.ts`, `moustakchifMethodo.ts` [2 keys], `laboReponseLogique.ts`, `simulateurBacComplet.ts`), plus `LaboratoireCuriosite.tsx` (`kunz_labo_curiosite_v1`) and `boussole_prescriptions_v1` (seen live in `localStorage` during `CLK-MOS-40`).
  - `Ana.tsx`, `ArbreAnalyse.tsx`, `src/utils/xp.ts`, and `FicheEleve.tsx` read **zero** of these keys.
  - Verified live on `CLK-MOS-33`: downloaded `.playwright-cli/bousala-sauvegarde.json` contains top-level keys `['application', 'version', 'exporteLe', 'etat', 'stats', 'carnetBoussole']` only (`src/utils/storage.ts:paquetExportComplet`).
  - `src/utils/storage.ts:332` (`viderStockage()`) only deletes legacy `murajih_svt_v1`, `kunz_stats_v1`, telemetry, sync, and 4G keys — **never** clearing any V2 Methodologie/Curiosity keys (privacy defect on shared devices).
- **Recommended Action / Evaluation Focus:**
  Create a single `V2_STORAGE_KEYS` registry consumed by (1) `statsMethodologieUnifiees` & `ArbreAnalyse` (Branch 2 V2 Methodologie progress tile + `xpDe`), (2) `paquetExportComplet()` / `importerPaquetComplet()`, and (3) `viderStockage()`.

---

### `PT-MOS-02` — Failing `3.25 / 20` Unit Crowned as `"نقطة قوّتك"` (False Strength Bug)
- **Category & Severity:** `Bug / Data Sync` — **`P0 Blocker`**
- **Linked Clicks:** `CLK-MOS-41`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-24](./screenshots/mostaway/MOS-24_populated-top.png)
  ![MOS-25](./screenshots/mostaway/MOS-25_populated-branch1-opportunities.png)
- **Gen Z Student Reaction (First-Person):**
  *"Wait… I JUST scored `3.25 / 20` on Unit 4 (`الدفاع عن الذات`) — that's a catastrophic grade! I scroll down 200 pixels and `مستواي` proudly tells me: **`نقطة قوّتك: الوحدة 4 · الدفاع عن الذات`**?! How is a 3.25/20 unit my STRENGTH?! Now I can't trust a single diagnostic card in this app."*
- **30-Year Senior Technical & UX Diagnosis:**
  In `src/utils/statsUnite.ts`:
  - Line 70 marks a unit as started (`commencee: terminees > 0 || drillsFaits > 0 || activitesBac > 0`). Completing a Readiness Exam on `u4` increments `activitesBac` to `1`, making `u4` the only `commencee` unit.
  - Line 76–80 (`score(s)`) computes `avancement * 0.4 + couverture * 0.4 - fragilesRatio * 0.6 - malusDiag` and **completely ignores `examensReadiness.noteSur20`**.
  - Line 92–95: when `tri.length === 1`, if `seule.fragiles.length === 0`, it unconditionally returns `{ plusForte: seule, plusFaible: null }` — even when `terminees === 0`, `drillsFaits === 0`, and the student just scored **`3.25 / 20` (16%)**!
- **Recommended Action / Evaluation Focus:**
  Factor latest `examensReadiness.noteSur20` per unit into `score(s)` and never classify a unit as `plusForte` unless it meets a positive mastery threshold (e.g., `noteSur20 >= 12` or `avancement >= 0.4 && fragiles.length === 0`); classify any unit with `noteSur20 < 10` as `plusFaible`.

---

### `PT-MOS-03` — Branch 2 `دقّة إجاباتك` (`kunz_stats_v1`) Ignores All V2 Exams, Traps & Sprints
- **Category & Severity:** `Data Sync / Post-V2 Drift` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-07`, `CLK-MOS-41`, `CLK-MOS-42`, `CLK-MOS-43`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-02](./screenshots/mostaway/MOS-02_empty-branch2-stats.png)
  ![MOS-10](./screenshots/mostaway/MOS-10_empty-sources-expanded.png)
  ![MOS-26](./screenshots/mostaway/MOS-26_populated-branch2-stats.png)
- **Gen Z Student Reaction (First-Person):**
  *"I literally answered 14 questions in `اختبار الجاهزية`, 2 traps in `صيّاد الفخاخ`, and 2 questions in `تمارين البرنامج` — 18 questions total! Yet `دقّة إجاباتك` says **`2 محاولة`** and shows **`0 صحيحة · 2 للمراجعة`** right above **`1 امتحان · 2 فخّ مكتشف`**. It makes my work look invisible and my accuracy look like `0%`!"*
- **30-Year Senior Technical & UX Diagnosis:**
  `ArbreAnalyse.tsx:664–700` reads `chargerStats()` (`localStorage` key `kunz_stats_v1`, `src/utils/stats.ts`), which is ONLY populated by calls to `noterReponse(source, juste)`. Across the entire codebase, only `ProtocoleRunner.tsx`, `SchemaALegender.tsx`, and `Communs.tsx` (`SessionRevision`, `JalonUnite`, `Exercices`) invoke `noterReponse()`. **None** of the high-traffic V2 modules (`ExamenReadiness`, `Fakh`, `Sprint3Min`, `Defi60`, `BaniTexteScientifique`, `ExamBlanc`, `SujetsOfficiels`, `Flashcards`, `ExercicesUltimes`, `Methodologie`) call `noterReponse()`. Live verified: after 14 Readiness answers + 2 Fakh traps, `kunz_stats_v1` remained `null`; only after 2 `Exercices` clicks did it write `{"justes":0,"fausses":2}`.
- **Recommended Action / Evaluation Focus:**
  Extend `SourceStat` in `src/utils/stats.ts` with `'readiness' | 'fakh' | 'methodo' | 'sprint'` and wire `noterReponse()` into `ExamenReadiness`, `Fakh`, `Sprint3Min`, and V2 Methodologie validators.

---

### `PT-MOS-04` — Broken Back Navigation on `منهجية البوصلة ←`, `الخصوصية`, and `أنشئ حسابًا`
- **Category & Severity:** `Cross-Page Navigation` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-18`, `CLK-MOS-19`, `CLK-MOS-34`, `CLK-MOS-35`, `CLK-MOS-37`, `CLK-MOS-38`
- **Linked Screenshots:**
  ![MOS-17](./screenshots/mostaway/MOS-17_outgoing-methodologie.png)
  ![MOS-21](./screenshots/mostaway/MOS-21_confidentialite.png)
  ![MOS-22](./screenshots/mostaway/MOS-22_inscription-modal.png)
- **Gen Z Student Reaction (First-Person):**
  *"Three different times I opened something from `مستواي` and clicked Back — and NONE of them brought me back where I was! From `منهجية البوصلة` it kicked me to `الباك والمنهجية`; from `الخصوصية` (inside `إعداداتي`) it reset me back to `تحليل أدائي`; and from `أنشئ حسابًا` there isn't even a Back button, so tapping `جرّب بلا حساب` threw me all the way to `اليوم`!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. **`منهجية البوصلة ←` (`App.tsx:2070` → `App.tsx:1976–1986`):** `Ana` calls `setOnglet('manhajia')`, which highlights `الباك والمنهجية` in the bottom nav and hardcodes `BarreRetour` to `label="رجوع إلى الباك والمنهجية"` with `onRetour={() => setOnglet('tadarobati')}`. Origin (`'ana'`) is never tracked.
  2. **`الخصوصية` (`Ana.tsx:584` → `App.tsx:2064`):** Opening `mode = 'confidentialite'` unmounts `Ana.tsx`; returning remounts `Ana` with fresh `useState<'analyse' | 'reglages'>('analyse')`, discarding the user's `إعداداتي` tab & scroll position.
  3. **`أنشئ حسابًا` (`Ana.tsx:504` → `Inscription.tsx`):** `Inscription` has no close/back button for guests browsing from Settings, and its guest CTA (`جرّب بلا حساب · ابدأ الآن ←`) routes unconditionally to `اليوم` (`Principal`). Also visually caught in `MOS-22`: the password `إظهار` button overlaps the `••••••` placeholder dots.
- **Recommended Action / Evaluation Focus:**
  Store navigation return stack (`retourDepuis`) for `manhajia` and `inscription`, lift `ongletAna` state (or persist in `sessionStorage`) so `Confidentialite` Back restores `إعداداتي`, and add a top `رجوع` button + `pe-16` padding on the password field in `Inscription.tsx`.

---

### `PT-MOS-05` — Unit-Specific `تمارين الوحدة ←` / `تمارين ←` Ignores `uniteId` and Always Opens Unit 1
- **Category & Severity:** `Cross-Page Navigation / UX Friction` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-08`, `CLK-MOS-20`, `CLK-MOS-21`
- **Linked Screenshots:**
  ![MOS-03](./screenshots/mostaway/MOS-03_empty-branch3-units.png)
  ![MOS-11](./screenshots/mostaway/MOS-11_domain1-units-expanded.png)
  ![MOS-18](./screenshots/mostaway/MOS-18_outgoing-exercices.png)
- **Gen Z Student Reaction (First-Person):**
  *"I pinned `الوحدة 3 · النشاط الإنزيمي` (and later `الوحدة 4 · الدفاع عن الذات`) as my lycée unit and tapped **`تمارين الوحدة ←`** — and it dumped me at the top of `1. تركيب البروتين` and `2. البنية والوظيفة`! I have to scroll past 10 topics just to find the unit I literally just clicked!"*
- **30-Year Senior Technical & UX Diagnosis:**
  `ArbreAnalyse.tsx:773` (pinned unit CTA) and `ArbreAnalyse.tsx:862` (every unit row in all 3 domains) call `onClick={onAllerExercices}` with **no `uniteId` argument**. `Ana.tsx:56` and `App.tsx:2063` (`onAllerExercices={() => ouvrirExercices('ana')}`) accept no unit filter/anchor parameter, so `Exercices.tsx` always renders starting at Unit 1 (`MOS-18`).
- **Recommended Action / Evaluation Focus:**
  Update `onAllerExercices: (uniteId?: UniteId) => void` and auto-scroll or pre-filter `Exercices.tsx` to the selected `uniteId`.

---

### `PT-MOS-06` — `BaguetteXp` Header Popover Math Mismatch (`44 XP` Shown vs `4 XP` Sum) & Rest-Day Streak Contradiction
- **Category & Severity:** `Data Sync / Bug` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-09`, `CLK-MOS-41`, `CLK-MOS-42`, `CLK-MOS-46`
- **Linked Screenshots:**
  ![MOS-12](./screenshots/mostaway/MOS-12_xp-popover.png)
  ![MOS-28](./screenshots/mostaway/MOS-28_populated-xp-popover.png)
- **Gen Z Student Reaction (First-Person):**
  *"I tapped the `44 XP` pill at the top to see where my points came from: every single row says `0` except `فخاخ مصطادة: 2 × 2 = 4`. Where did the other `40 XP` come from?! And why are the multiplications written backwards (`15 × 0`, `60 × 0`, `200 × 0`)?!"*
- **30-Year Senior Technical & UX Diagnosis:**
  In `src/components/BaguetteXp.tsx`:
  1. **Missing V2 XP Breakdown Rows (lines 73–91):** Header displays `xpDe(etat)` (`44 XP` = `40` from `examensReadiness` + `4` from `fakh`), but the popover breakdown only renders 8 legacy rows (`phases`, `lecons`, `jalons`, `ateliers`, `exercices`, `bac`, `fakh`, `focus`), omitting all 6 V2 XP sources (`examensReadiness × 40`, `textesScientifiques × 25`, `youtubeChecks × 20`, `sprints3Min × 15`, `bacExercices × 6`, `fakhSeries × 4`). Live proof in `MOS-28`: `44 XP` total vs `4 XP` visible sum.
  2. **Streak Formula Mismatch (line 63):** `BaguetteXp.tsx:63` calls `joursConsecutifs(etat.journal)` (**no rest-day shield**), whereas `Ana.tsx:168`, `arbreAnalyse.ts:231`, `FicheEleve.tsx:60`, and `Principal.tsx:133` call `joursConsecutifsAvecBouclier(etat.journal, etat.boucliersRepos)`. On any day protected by a rest shield, the header pill and `مستواي` Root Node show two different streak numbers!
  3. **Stale Copy (line 202):** Footnote still reads `"بإعادة الضبط في «أنا»"`.
- **Recommended Action / Evaluation Focus:**
  Switch `BaguetteXp.tsx:63` to `joursConsecutifsAvecBouclier()`, drive the popover breakdown directly from a shared `detailXp(etat)` helper in `src/utils/xp.ts` so `sum(rows) === xpDe(etat)` by construction, wrap `{nb(n)} × {nb(mult)}` in `<bdi dir="ltr">`, and update `«أنا»` → `«مستواي»`.

---

### `PT-MOS-07` — Branch 2 Competencies Empty-State Lie (Claims Readiness Populates It, Code Only Reads `SujetsOfficiels`)
- **Category & Severity:** `Data Sync / UX Friction` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-41`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-02](./screenshots/mostaway/MOS-02_empty-branch2-stats.png)
  ![MOS-26](./screenshots/mostaway/MOS-26_populated-branch2-stats.png)
- **Gen Z Student Reaction (First-Person):**
  *"Right under `1 امتحان`, the card STILL tells me: `قيّم إجاباتك في مواضيع الباك أو اختبار الجاهزية لتظهر لك نقاط قوّتك ومهارات المنهجية هنا تلقائيًّا`! I literally JUST finished `اختبار الجاهزية` — you even counted `1 امتحان` right above that sentence! Why didn't my methodology skills appear?!"*
- **30-Year Senior Technical & UX Diagnosis:**
  `ArbreAnalyse.tsx:706` renders the fallback message promising that completing **`اختبار الجاهزية`** populates the 8 BAC competencies automatically. However, `src/utils/arbreAnalyse.ts:183–200` computes `competences` exclusively via `profilCompetences(etat.maitriseSujets)` (written ONLY by `SujetsOfficiels.tsx`) and never maps `etat.examensReadiness` exercise scores (`ex1/ex2/ex3` or `faiblesses`) into competency mastery.
- **Recommended Action / Evaluation Focus:**
  Map `examensReadiness` sub-scores (Ex1 Scientific Text, Ex2 Methodologie/Documents, Ex3 Reasoning) into the competency radar, OR update the copy in `ArbreAnalyse.tsx:706` to accurately link to `مواضيع الباك`.

---

### `PT-MOS-08` — Pervasive RTL / BiDi Numeric & Fraction Flips Across `مستواي`, `FicheEleve`, `ReglagesParcours` & `اليوم`
- **Category & Severity:** `RTL & BiDi` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-01`, `CLK-MOS-04`, `CLK-MOS-09`, `CLK-MOS-10`, `CLK-MOS-14`, `CLK-MOS-25`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-00](./screenshots/mostaway/MOS-00_empty-initial.png)
  ![MOS-04](./screenshots/mostaway/MOS-04_empty-dark-mode.png)
  ![MOS-06](./screenshots/mostaway/MOS-06_settings-parcours-light.png)
  ![MOS-13](./screenshots/mostaway/MOS-13_fiche-eleve-a4.png)
  ![MOS-15](./screenshots/mostaway/MOS-15_readiness-setup.png)
  ![MOS-19](./screenshots/mostaway/MOS-19_settings-modified.png)
- **Gen Z Student Reaction (First-Person):**
  *"Almost every score looks upside-down! The button says **`اختبار الجاهزية (20/)`** instead of `(/20)`, the circle says **`67 / 0`** instead of `0 / 67`, my goals say **`+10 / +14 / +18`** instead of `10+ / 14+ / 18+`, the A4 sheet says **`56 / 0`** and **`11 / 0`**, `اليوم` says **`20 / 3.25`**, and my Readiness card wrapped **`آخر جاهزية: 3.25 /`** onto one line and **`20`** alone on the next line! It feels rushed."*
- **30-Year Senior Technical & UX Diagnosis:**
  Because `<html dir="rtl">` applies the Unicode BiDi algorithm to neutral punctuation (`/`, `+`, `×`, `()`), bare numeric strings without `<bdi dir="ltr">` flip visually:
  - `Ana.tsx:282` & `ExamenReadiness.tsx`: `(/20)` → renders `(20/)` (`MOS-00`, `MOS-04`, `MOS-15`, `MOS-24`).
  - `Ana.tsx:262`: `سلّم 5 / 7 / 8` wraps orphan `8` onto line 2 (`MOS-00`, `MOS-24`).
  - `Ana.tsx:266`: `آخر جاهزية: 3.25 / 20` breaks mid-fraction (`MOS-24`).
  - `ArbreAnalyse.tsx:119`: `{nb(faits)} / {nb(total)}` inside `<svg>` renders **`67 / 0`** (`MOS-00`, `MOS-24`), while compact `{nb(u.terminees)}/{nb(u.lecons)}` in Branch 3 renders `0/6` (inconsistent fraction direction on the exact same screen!).
  - `ArbreAnalyse.tsx:531`: `+7 ن` / `+5 ن` renders **`7+ ن`** / **`5+ ن`** (`MOS-25`).
  - `ReglagesParcours.tsx:71`: `{nb(o.valeur)}+` renders **`+10` / `+14` / `+18`** (`MOS-05`, `MOS-06`, `MOS-19`).
  - `FicheEleve.tsx:116,120`: renders **`56 / 0`** and **`11 / 0`** (`MOS-13`, `MOS-29`).
  - `BaguetteXp.tsx` & `xp.ts:83`: `0 XP` renders **`XP 0`** and `0 × 15` renders **`15 × 0`** (`MOS-12`, `MOS-28`).
  - `CarteHorsLigne.tsx` (`MOS-07`): English parenthetical `(Add to Home Screen).` splits with a stray leading period `.(Home Screen`.
  - `Ana.tsx:346` (`MOS-06`, `MOS-19`): `<input type="date">` displays US `MM/DD/YYYY` (`06/10/2027`) under default browser locale rather than Algerian `DD/MM/YYYY` (`10/06/2027`).
- **Recommended Action / Evaluation Focus:**
  Introduce a tiny `<Bdi>` (`<bdi dir="ltr" className="inline-block whitespace-nowrap">`) component and wrap every `/20`, `X / Y`, `18+`, `+N ن`, `XP`, and `N × M` across `Ana.tsx`, `ArbreAnalyse.tsx`, `ReglagesParcours.tsx`, `FicheEleve.tsx`, and `BaguetteXp.tsx`.

---

### `PT-MOS-09` — Floating Mascot FAB (`BulleMoustakchif`) & Stuck `+4 XP` Toast Overlap Interactive Controls on `390×844`
- **Category & Severity:** `UX Friction / Mobile Ergonomics` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-02`, `CLK-MOS-03`, `CLK-MOS-05`, `CLK-MOS-07`, `CLK-MOS-08`, `CLK-MOS-27`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-01](./screenshots/mostaway/MOS-01_empty-branch1-opportunities.png)
  ![MOS-07](./screenshots/mostaway/MOS-07_settings-device-offline.png)
  ![MOS-10](./screenshots/mostaway/MOS-10_empty-sources-expanded.png)
  ![MOS-25](./screenshots/mostaway/MOS-25_populated-branch1-opportunities.png)
- **Gen Z Student Reaction (First-Person):**
  *"That little green explorer icon in the bottom-left corner is constantly sitting right on top of buttons and numbers I'm trying to read or tap — it covers `نفّذ الخطوة ←`, the `0 ✓ · 0 ✗` accuracy breakdown, `تمارين ←` for Unit 4, and the `07:30 PM` reminder time picker! And when I came back from Fakh, the `+4 XP` bubble hung right over the title `الأولوية المباشرة`!"*
- **30-Year Senior Technical & UX Diagnosis:**
  In RTL layouts, action buttons, counters, and inputs align to the **visual left (`end`)** — the exact corner where `BulleMoustakchif` is fixed-positioned (`bottom-16 left-3`). Live screenshots confirm collisions on:
  - `MOS-01` (blocks `نفّذ الخطوة ←`)
  - `MOS-02` & `MOS-11` (blocks `تمارين الوحدة ←` / `تمارين ←`)
  - `MOS-07` (blocks `07:30 PM` reminder time input)
  - `MOS-10` (blocks `جلسات الاسترجاع` & `الجسور` `0 ✓ · 0 ✗` values)
  - `MOS-19` (blocks text in `المراجعة المكثّفة` card)
  - `MOS-23`–`MOS-27` (`+4 XP` badge from `BaguetteXp` overlaps card headers underneath the sticky header).
- **Recommended Action / Evaluation Focus:**
  On `مستواي` (especially `إعداداتي`), hide or dock `BulleMoustakchif` into the top header bar instead of floating over the left-aligned RTL interactive column, and render XP gain toasts inside the header pill rather than dropping below it over main content.

---

### `PT-MOS-10` — Cross-Page Unit Lesson Count Contradiction (`0 / 8 دروس` on `اليوم` vs `0/9` on `مستواي`) & Default Unit Drift
- **Category & Severity:** `Data Sync / Cross-Page` — **`P1 High Friction`**
- **Linked Clicks:** `CLK-MOS-24`, `CLK-MOS-44`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-23](./screenshots/mostaway/MOS-23_crosspage-alyawm-sync.png)
  ![MOS-27](./screenshots/mostaway/MOS-27_populated-branch3-units.png)
- **Gen Z Student Reaction (First-Person):**
  *"I switched my lycée unit to `الوحدة 4 · الدفاع عن الذات`. On `اليوم` it says **`0 / 8 دروس`**; I tap `مستواي` 2 seconds later and it says **`دروس: 0/9`**! How many lessons are in Unit 4 — 8 or 9?!"*
- **30-Year Senior Technical & UX Diagnosis:**
  1. **Prerequisite Counting Discrepancy:** `src/utils/accueilSimplifie.ts:46–49` (`اليوم`) counts ONLY `unite.lessonIds.length` (`8` lessons for `u4`), whereas `src/utils/statsUnite.ts:28–30` (`مستواي`) counts `[...(unite.prerequis ?? []), ...unite.lessonIds]` (`1` prerequisite `prerequis2AS_genetique` + `8` lessons = **`9`**).
  2. **Progress Denominator Discrepancy:** `ArbreAnalyse.tsx` Root Ring divides by `CHEMIN.length` (`67` = 56 lessons + 11 jalons), whereas `FicheEleve.tsx:108–116` divides by `TOTAL_LECONS` (`56`), showing `0 من 56` (`MOS-13`, `MOS-29`) vs `0 / 67` (`MOS-00`, `MOS-24`).
  3. **Inconsistent Fallback Unit:** When `onboarding.uniteDepart` is unset, `Ana.tsx:368` & `ArbreAnalyse.tsx:170` fall back to `'u1'`, `ExamenReadiness.tsx:118` falls back to `'u3'`, and `App.tsx:497` falls back to `uniteDeLaClasse() ?? 'u3'`.
- **Recommended Action / Evaluation Focus:**
  Use a single shared `leconsDeUnite(uniteId)` helper across `اليوم`, `الوحدات`, `مستواي`, and `FicheEleve` (clearly labeling prerequisites separately or including them everywhere consistently), and centralize default unit fallback in `profil.ts`.

---

### `PT-MOS-11` — Stale Pre-V2 Copy & Philosophy Contradictions in `Confidentialite`, `FicheEleve`, and `Diagnostic`
- **Category & Severity:** `Post-V2 Drift / UX Friction` — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MOS-10`, `CLK-MOS-12`, `CLK-MOS-34`, `CLK-MOS-47`
- **Linked Screenshots:**
  ![MOS-13](./screenshots/mostaway/MOS-13_fiche-eleve-a4.png)
  ![MOS-14](./screenshots/mostaway/MOS-14_diagnostic-modal.png)
  ![MOS-21](./screenshots/mostaway/MOS-21_confidentialite.png)
  ![MOS-29](./screenshots/mostaway/MOS-29_populated-fiche-a4.png)
- **Gen Z Student Reaction (First-Person):**
  *"I opened the FAQ in `الخصوصية` and it asks `لماذا لا أرى علامات ولا نسبًا مئوية؟` and explains why there are NO grades or percentages — literally 30 seconds after I saw `3.25 / 20` and `0%` on `مستواي`! And both the FAQ and `اختبار التموضع` tell me to go to a tab called `«أنا»` and `«كرّاسة الأخطاء»` which don't exist anymore!"*
- **30-Year Senior Technical & UX Diagnosis:**
  - `Confidentialite.tsx:79` (`MOS-21`): FAQ #3 claims no scores or percentages exist; lines 19 & 101–102 claim local account is required by default (contradicting guest mode); line 159 cites `«أنا › كرّاسة الأخطاء › تصدير»` (renamed to `مستواي` / `سجلّ الأخطاء المنهجية`).
  - `FicheEleve.tsx:171,184` (`MOS-13`, `MOS-29`): Footer claims `"لا علامة على 20"` / `"بلا علامة على 20"` and omits the student's `/20` Readiness trend, `fakh` count, `sprints3Min`, and V2 Methodologie progress.
  - `Diagnostic.tsx:124` (`MOS-14`): Bullet #3 reads `"يمكنك تأجيله وإعادته متى شئت من «أنا»."`
  - `App.tsx:248`: Consent banner cites `"من كرّاسة «أنا»"`.
- **Recommended Action / Evaluation Focus:**
  Run a global copy audit replacing `«أنا»` → `«مستواي»`, update FAQ #3 to explain optional private `/20` Readiness self-checks, and include Readiness trend + V2 stats on `FicheEleve` A4.

---

### `PT-MOS-12` — `كبير` Font Size Truncates Top Header Brand (`بوصلة الع...`) & Wraps Streak Pill
- **Category & Severity:** `A11y / Mobile Ergonomics` — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MOS-27`, `CLK-MOS-28`
- **Linked Screenshots:**
  ![MOS-19](./screenshots/mostaway/MOS-19_settings-modified.png)
- **Gen Z Student Reaction (First-Person):**
  *"I tapped `حجم الخط: كبير` to read easier at night, and the app title at the top got chopped to **`بوصلة الع...`** and `ابدأ اليوم` broke awkwardly onto two lines."*
- **30-Year Senior Technical & UX Diagnosis:**
  Selecting `كبير` in `ReglagesParcours.tsx` scales root font size (`html`), expanding the `BaguetteXp` pill width and squeezing the `56px` fixed header on `390px` viewports (`MOS-19`). Additionally, `ReglagesParcours.tsx` uses raw French spaced-repetition notation **`(J+1 / J+3)`** inside Arabic copy (`MOS-06`, `MOS-19`), which feels technical/jargony to high school students.
- **Recommended Action / Evaluation Focus:**
  Keep top-bar brand & `BaguetteXp` at fixed `rem`-independent sizes (`text-[13px]` / `whitespace-nowrap`) so Large font improves body readability without breaking the `56px` header, and replace `(J+1 / J+3)` with `"غدًا ثم بعد 3 أيام"`.

---

### `PT-MOS-13` — Alarming Red/Error Offline Cache Copy on First Load & Non-Interactive Web Reminder Card
- **Category & Severity:** `UX Friction / Empty State` — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MOS-05`, `CLK-MOS-29`, `CLK-MOS-30`, `CLK-MOS-31`
- **Linked Screenshots:**
  ![MOS-07](./screenshots/mostaway/MOS-07_settings-device-offline.png)
- **Gen Z Student Reaction (First-Person):**
  *"Inside `إعداداتي`, the offline box immediately scared me with `تعذّر التحقّق لهذا الإصدار — تحقّق من الاتصال وأعد المحاولة` and blank dashes (`—`) even though my internet works fine! And why is there a full `التذكير اليومي` card with a time picker when it literally says it only works on the Android APK?"*
- **30-Year Senior Technical & UX Diagnosis:**
  - `CarteHorsLigne.tsx` (`MOS-07`): When running in web/dev mode without a registered production Service Worker manifest, `verifierCache()` falls into an alarming error message (`تعذّر التحقّق لهذا الإصدار...`) and displays `—` for cache size, even though the device is online. Note: toggling `وضع توفير الأنترنت 4G` (`CLK-MOS-29`) works cleanly (`kunz_data_saver_4g = "1"`).
  - `ReglageRappel.tsx` (`MOS-07`): On web (`!estNatifeAndroid()`), the daily reminder switch is disabled while the time input (`07:30 PM`) remains rendered — adding ~`280px` of dead vertical weight on web browsers.
- **Recommended Action / Evaluation Focus:**
  Gracefully detect unsupported/dev Service Worker environments in `CarteHorsLigne` with calm informational copy, and collapse `ReglageRappel` into a single compact one-line note on non-Capacitor web browsers.

---

### `PT-MOS-14` — Default `etat.nom = 'تلميذ'` Pre-Fills Name Input & Static `"فتح ▾"` Label on Expanded `<details>`
- **Category & Severity:** `UX Friction / Empty State` — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MOS-23`, `CLK-MOS-32`
- **Linked Screenshots:**
  ![MOS-06](./screenshots/mostaway/MOS-06_settings-parcours-light.png)
  ![MOS-20](./screenshots/mostaway/MOS-20_advanced-expanded.png)
- **Gen Z Student Reaction (First-Person):**
  *"When I went to type my name in `اسمي`, the box already had the word `تلميذ` typed in it so I had to backspace it first — and when I expanded `خيارات متقدّمة`, the toggle label still said `فتح ▾` instead of `إغلاق ▲`."*
- **30-Year Senior Technical & UX Diagnosis:**
  - `etatVierge()` initializes `nom: 'تلميذ'`, so `<input id="nom" value={etat.nom}>` (`Ana.tsx:335`, `MOS-06`) renders `'تلميذ'` as an actual editable value (and prints `الاسم: تلميذ` on `FicheEleve` `MOS-13`), instead of leaving `nom: ''` so the `placeholder="اكتب اسمك..."` displays cleanly.
  - `Ana.tsx:551`: Inside `<details><summary>`, the toggle text `"فتح ▾"` is static rather than `group-open:` toggled (`MOS-20` shows `"فتح ▾"` while the section is wide open!).
- **Recommended Action / Evaluation Focus:**
  Default `nom` to `''` (falling back to `'طالب البكالوريا'` only in display strings) and use CSS `group-open` on `<details>` to toggle `فتح ▾` ↔ `إغلاق ▲`.

---

### `PT-MOS-15` — Dead Legacy Code & Unused `ArbreAnalyse` Props (`onOuvrirLecon`, `onBasculerFavori`)
- **Category & Severity:** `IA & Bloat / Architecture` — **`P2 Medium Improvement`**
- **Linked Clicks:** `CLK-MOS-08`
- **Linked Screenshots:**
  ![MOS-11](./screenshots/mostaway/MOS-11_domain1-units-expanded.png)
- **Gen Z Student Reaction (First-Person):**
  *"When I expanded `التخصّص الوظيفي للبروتينات` in Branch 3 and saw `و3 · النشاط الإنزيمي (دروس: 0/6)`, I tapped the unit name expecting to open its lessons — nothing happened! The ONLY clickable thing is `تمارين ←`, which doesn't even open Unit 3."*
- **30-Year Senior Technical & UX Diagnosis:**
  - `Ana.tsx:297–298` passes `onOuvrirLecon` and `onBasculerFavori` into `ArbreAnalyse`, which declares them in its `Props` interface (`ArbreAnalyse.tsx:25–26`) without ever wiring them to any UI control. Users have zero way to view their bookmarked/favorite lessons or jump from a unit row to its lessons on `الوحدات`.
  - Nine superseded pre-V2 `Ana` cards (`CarteBadges`, `CarteBoucliersSM2`, `CarteDiagnosticFavoris`, `CarteExamens`, `CarteForcesFaiblesses`, `CarteMesurePilote`, `CarteProfilCompetences`, `CarteStats`, `CarteTropheesTactiques`) remain orphaned in `src/components/`, bloating maintenance surface.
- **Recommended Action / Evaluation Focus:**
  Make each unit title in Branch 3 clickable to jump directly to that unit on `الوحدات` (or open its next lesson via `onOuvrirLecon`), and remove/archive the 9 dead `Carte*.tsx` files once confirmed unused by tests.

---

### `PT-MOS-16` — Minor Copy Polish: Raw Unit Prefixes (`و1`, `و2`) & Missing `لحظة...` Loading Context on Lazy Sub-Views
- **Category & Severity:** `Visual/Polish` — **`P3 Visual/Polish`**
- **Linked Clicks:** `CLK-MOS-08`, `CLK-MOS-34`
- **Linked Screenshots:**
  ![MOS-11](./screenshots/mostaway/MOS-11_domain1-units-expanded.png)
  ![MOS-27](./screenshots/mostaway/MOS-27_populated-branch3-units.png)
- **Gen Z Student Reaction (First-Person):**
  *"Calling units `و1 · تركيب البروتين` feels a bit shorthand compared to `الوحدة 1` in the box right above it, and opening `الخصوصية` flashed a blank green screen with just `لحظة...` before loading."*
- **30-Year Senior Technical & UX Diagnosis:**
  Branch 3 mixes `الوحدة 4 · الدفاع عن الذات` in the pinned card with abbreviated `و4 · الدفاع عن الذات` two centimeters below (`MOS-11`, `MOS-27`). Lazy-loaded views (`Confidentialite`, `FicheEleve`) render a bare full-screen `لحظة...` Suspense fallback without preserving header chrome.
- **Recommended Action / Evaluation Focus:**
  Standardize unit numbering labels (`الوحدة 1` or badge `1`) and use a skeleton card fallback for lazy views.

---

### `PT-MOS-17` — Calming 2-Volet IA, Strong Light/Dark Theme Contrast & Zero Overflow on `390×844`
- **Category & Severity:** `Strength` — **`Positive`**
- **Linked Clicks:** `CLK-MOS-01`, `CLK-MOS-04`, `CLK-MOS-05`, `CLK-MOS-06`
- **Linked Screenshots:**
  ![MOS-00](./screenshots/mostaway/MOS-00_empty-initial.png)
  ![MOS-04](./screenshots/mostaway/MOS-04_empty-dark-mode.png)
  ![MOS-05](./screenshots/mostaway/MOS-05_settings-parcours-dark.png)
  ![MOS-08](./screenshots/mostaway/MOS-08_settings-account-advanced.png)
- **Gen Z Student Reaction (First-Person):**
  *"Opening this at 11 PM in Dark Mode feels super soothing — no blinding white flash, no noisy neon leaderboards, no clutter! Putting all settings into `إعداداتي` and hiding JSON backup / Reset inside `خيارات متقدّمة` keeps the main screen focused on my Bac."*
- **30-Year Senior Technical & UX Diagnosis:**
  Consolidating `مستواي` into 2 clean tabs (`2325px` / `2613px`) with `overflowX: false`, high WCAG contrast in both Light (`MOS-00`, `MOS-06`) and Dark (`MOS-04`, `MOS-05`), zero console/network errors across 47 clicks, and atomic journaled backup/restore (`storage.ts`) is an exemplary mobile-first foundation.
- **Recommended Action / Evaluation Focus:**
  Preserve the 2-tab separation, calm sage/forest design system, and tucked-away Advanced `<details>` pattern while fixing the underlying data-sync layer.

---

### `PT-MOS-18` — Dynamic Readiness Weakness-to-Action Loop in Branch 1 & Clean `BaniTexte` Unit Context Passing
- **Category & Severity:** `Strength` — **`Positive`**
- **Linked Clicks:** `CLK-MOS-16`, `CLK-MOS-17`, `CLK-MOS-41`, `CLK-MOS-45`
- **Linked Screenshots:**
  ![MOS-16](./screenshots/mostaway/MOS-16_outgoing-bani-texte.png)
  ![MOS-25](./screenshots/mostaway/MOS-25_populated-branch1-opportunities.png)
- **Gen Z Student Reaction (First-Person):**
  *"Honestly, the coolest moment was right after finishing my Unit 4 Readiness Exam: Branch 1 automatically swapped out the generic Day-1 tips and showed me my EXACT 2 biggest point leaks (`ضبط المعارف والمصطلحات` and `تحرير النص العلمي`) with direct buttons straight to `باني النص العلمي` pre-filtered to my unit!"*
- **30-Year Senior Technical & UX Diagnosis:**
  `arbreAnalyse.ts` dynamically prioritizes `latestReadiness.faiblesses` into the top 2 Branch 1 opportunity cards (`MOS-25`), and `onOuvrirBaniTexte` properly forwards unit context (`MOS-16`, pre-selecting the active unit with clean Back return to `مستواي`). This is the exact closed-loop diagnostic pattern every card on `مستواي` should replicate.
- **Recommended Action / Evaluation Focus:**
  Replicate this exact unit-context forwarding pattern for `onAllerExercices(uniteId)` and fix the return stack for `onOuvrirMethodologie`.

---

## Section 5: Complete Click-by-Click Journey Log & Zero-Orphan Screenshot Traceability Matrix

### 5.1 Chronological Click-by-Click Journey Log (`CLK-MOS-01`–`CLK-MOS-47`)

| Click ID | Action Executed (`390×844`, `dir="rtl"`) | Screenshot ID | Expected Result | Actual Result (Pass/Fail) | Linked Point(s) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CLK-MOS-01` | Open fresh app → tap bottom nav `مستواي` (Day-1 Empty State, Light Mode) | `MOS-00` | Clean empty state, Readiness Hero + Root Node visible, 0 console errors | **PASS** (0 errors; BiDi flips on `(20/)` & `67 / 0`) | `PT-MOS-08`, `PT-MOS-17` |
| `CLK-MOS-02` | Scroll `تحليل أدائي` to Branch 1 (`top ~650px`) | `MOS-01` | Starter opportunities + Carnet row visible without overlap | **PARTIAL** (cards clean, mascot FAB overlaps `نفّذ الخطوة ←`) | `PT-MOS-09` |
| `CLK-MOS-03` | Scroll `تحليل أدائي` to Branch 2 (`top ~1300px`) | `MOS-02` | Accuracy `0 محاولة` + 3 Bac counters + empty competencies message | **PASS** (mascot FAB overlaps `تمارين الوحدة ←` below) | `PT-MOS-03`, `PT-MOS-07`, `PT-MOS-09` |
| `CLK-MOS-04` | Scroll `تحليل أدائي` to Branch 3 (`top ~1750px`) → toggle Dark Mode in header | `MOS-03`, `MOS-04` | Pinned Unit 3 + 3 collapsed Domains; Dark Mode contrast clean | **PASS** (strong Dark contrast; BiDi flips persist) | `PT-MOS-05`, `PT-MOS-08`, `PT-MOS-17` |
| `CLK-MOS-05` | Switch to tab `إعداداتي` (Dark → Light) & scroll all 3 Settings sections | `MOS-05`, `MOS-06`, `MOS-07`, `MOS-08` | Smooth tab switch, `overflowX: false`, all 3 sections readable | **PARTIAL** (0 errors; `CarteHorsLigne` shows red check error; FAB overlaps time input) | `PT-MOS-08`, `PT-MOS-09`, `PT-MOS-13`, `PT-MOS-14`, `PT-MOS-17` |
| `CLK-MOS-06` | Return to `تحليل أدائي` → click `عرض الأخطاء والملاحظات ▼` | `MOS-09` | Carnet accordion expands; button label toggles to `إخفاء السجلّ ▲` | **PASS** (expands cleanly; empty copy overpromises V2 auto-save) | `PT-MOS-01`, `PT-MOS-17` |
| `CLK-MOS-07` | Collapse Carnet → click `تفصيل حسب المصدر ▼` in Branch 2 | `MOS-10` | 5 source breakdown rows expand (`بوابات المراحل`..`التمارين`) | **PARTIAL** (expands cleanly, mascot FAB covers `0 ✓ · 0 ✗` numbers) | `PT-MOS-03`, `PT-MOS-09` |
| `CLK-MOS-08` | Expand Domain 1 (`التخصّص الوظيفي للبروتينات`) accordion in Branch 3 | `MOS-11` | Shows Units 1–5 with lesson/drill counts & `تمارين ←` buttons | **PASS** (expands cleanly; unit titles non-clickable; FAB covers Unit 4 CTA) | `PT-MOS-05`, `PT-MOS-09`, `PT-MOS-15`, `PT-MOS-16` |
| `CLK-MOS-09` | Click top-bar `BaguetteXp` chip (`XP 0 · ابدأ اليوم`) → close via `Escape` | `MOS-12` | XP breakdown popover opens and closes cleanly | **PASS** (BiDi flips on `15 × 0`..`10 × 0`) | `PT-MOS-06`, `PT-MOS-08` |
| `CLK-MOS-10` | Click `ملفّي A4` in Root Node | `MOS-13` | Full-screen A4 printable report (`FicheEleve`) opens | **PASS** (BiDi `56 / 0`, `11 / 0`; default `'تلميذ'`; pre-V2 footer) | `PT-MOS-08`, `PT-MOS-11`, `PT-MOS-14` |
| `CLK-MOS-11` | Click `رجوع` inside `ملفّي A4` | — (`MOS-00`) | Returns to `مستواي` (`تحليل أدائي`) | **PASS** | `Section 2.2` |
| `CLK-MOS-12` | Click `اختبار التموضع` in Branch 1 | `MOS-14` | Opens `Diagnostic` 22-question modal | **PASS** (stale bullet mentions `«أنا»`) | `PT-MOS-11` |
| `CLK-MOS-13` | Click `لاحقا` / `إغلاق ×` in `Diagnostic` modal | — (`MOS-01`) | Closes modal back to `مستواي` | **PASS** | `Section 2.2` |
| `CLK-MOS-14` | Click `اختبار الجاهزية (/20)` in Readiness Hero Card | `MOS-15` | Opens `ExamenReadiness` setup with active unit pre-selected | **PASS** (BiDi `(20/)` & `؟7/20`) | `PT-MOS-08` |
| `CLK-MOS-15` | Click `رجوع` inside `ExamenReadiness` setup | — (`MOS-00`) | Returns to `مستواي` (`تحليل أدائي`) | **PASS** | `Section 2.2` |
| `CLK-MOS-16` | Click `باني النص العلمي ←` (Branch 1 Opp #1) | `MOS-16` | Opens `BaniTexteScientifique` pre-filtered to Unit 3 | **PASS** (unit context preserved!) | `PT-MOS-18` |
| `CLK-MOS-17` | Click `رجوع` inside `BaniTexteScientifique` | — (`MOS-01`) | Returns to `مستواي` (`تحليل أدائي`) | **PASS** | `PT-MOS-18` |
| `CLK-MOS-18` | Click `منهجية البوصلة ←` (Branch 1 Opp #2) | `MOS-17` | Opens `Methodologie` hub with return route to `مستواي` | **FAIL** (bottom nav switches to `الباك والمنهجية`; top Back says `رجوع إلى الباك والمنهجية`) | `PT-MOS-01`, `PT-MOS-04` |
| `CLK-MOS-19` | Click `→ رجوع إلى الباك والمنهجية` inside `Methodologie` | `MOS-17` | Should return to `مستواي` | **FAIL** (dumped user onto `الباك والمنهجية`!) | `PT-MOS-04` |
| `CLK-MOS-20` | Return to `مستواي` → click `تمارين الوحدة ←` on pinned Unit 3 | `MOS-18` | Opens `Exercices` filtered/scrolled to Unit 3 | **FAIL** (opened unfiltered at top of Unit 1 `1. تركيب البروتين`) | `PT-MOS-05` |
| `CLK-MOS-21` | Click `→ رجوع إلى مستواي` inside `Exercices` | — (`MOS-03`) | Returns cleanly to `مستواي` | **PASS** | `Section 2.2` |
| `CLK-MOS-22` | Switch to `إعداداتي` tab | `MOS-06` | Opens Settings panel | **PASS** | `PT-MOS-17` |
| `CLK-MOS-23` | Edit `#nom` input → `'أمين'` | `MOS-19` | Persists `etat.nom = 'أمين'` | **PASS** (had to overwrite default `'تلميذ'`) | `PT-MOS-14` |
| `CLK-MOS-24` | Change `وحدتي الحالية في الليسي` select → `'u4'` (`الدفاع عن الذات`) | `MOS-19` | Persists `onboarding.uniteDepart = 'u4'` | **PASS** (exposes `0/8` vs `0/9` drift) | `PT-MOS-10` |
| `CLK-MOS-25` | Click Bac goal `18+` (`امتياز`) | `MOS-19` | Updates `etat.objectif = 18` & shows `2 حصص + إضافية` | **PASS** (BiDi renders `+18`) | `PT-MOS-08` |
| `CLK-MOS-26` | Click `المراجعة المكثّفة` → `مفعّل الآن` | `MOS-19` | Updates `etat.modeIntensif = 'on'` | **PASS** (copy contains raw `J+1 / J+3`) | `PT-MOS-12` |
| `CLK-MOS-27` | Click `حجم الخط` → `كبير` | `MOS-19` | Scales text cleanly without breaking header | **PARTIAL** (body scales, header truncates to `بوصلة الع...` & streak wraps) | `PT-MOS-09`, `PT-MOS-12` |
| `CLK-MOS-28` | Click `حجم الخط` → `متوسّط` | — (`MOS-20`) | Reverts font size cleanly | **PASS** | `PT-MOS-12` |
| `CLK-MOS-29` | Toggle `وضع توفير الأنترنت 4G` switch (`role="switch"`) | `MOS-07` | Flips `aria-checked` & writes `kunz_data_saver_4g = "1"` | **PASS** (`false → true`, `ls4g=1`) | `PT-MOS-13` |
| `CLK-MOS-30` | Click `تحقّق` in `CarteHorsLigne` | `MOS-07` | Checks SW/cache status | **PASS** (runs cleanly; displays dev cache error text) | `PT-MOS-13` |
| `CLK-MOS-31` | Expand `ماذا سيُكتب في التذكير؟` `<details>` in `ReglageRappel` | `MOS-07` | Displays rotating Arabic reminder sample texts | **PASS** | `PT-MOS-13` |
| `CLK-MOS-32` | Expand `خيارات متقدّمة` `<details>` | `MOS-20` | Reveals Backup Export/Import, Privacy link, and Full Reset | **PARTIAL** (expands cleanly, static label still reads `فتح ▾`) | `PT-MOS-01`, `PT-MOS-14` |
| `CLK-MOS-33` | Click `تصدير نسختي` (JSON Backup Export) | `MOS-20` | Downloads complete `bousala-sauvegarde.json` | **PARTIAL** (downloads cleanly, **omits all 14 V2 keys**) | `PT-MOS-01` |
| `CLK-MOS-34` | Click `الخصوصية · الأسئلة الشائعة · عن التطبيق` → expand FAQ #3 | `MOS-21` | Opens `Confidentialite` (`h=2252px`), expands FAQ #3 | **PASS** (brief `لحظة...` lazy flash; stale FAQ #3 & `«أنا»` copy) | `PT-MOS-04`, `PT-MOS-11`, `PT-MOS-16` |
| `CLK-MOS-35` | Click `رجوع` inside `Confidentialite` | — (`MOS-00`) | Should return to `مستواي` → `إعداداتي` | **FAIL** (reset active sub-tab back to `تحليل أدائي`!) | `PT-MOS-04` |
| `CLK-MOS-36` | Re-open `إعداداتي` → `خيارات متقدّمة` → click `مسح كل بياناتي` → click `تراجع` | `MOS-20` | Shows confirmation dialog; Cancel preserves all data | **PASS** (confirm UI works; underlying `viderStockage` omits V2 keys) | `PT-MOS-01` |
| `CLK-MOS-37` | Click `أنشئ حسابًا` on Guest Card | `MOS-22` | Opens `Inscription` registration screen | **PARTIAL** (opens cleanly; no Back button; `إظهار` overlaps dots) | `PT-MOS-04` |
| `CLK-MOS-38` | Click `جرّب بلا حساب · ابدأ الآن ←` in `Inscription` | `MOS-22` | Should return to `مستواي` (`إعداداتي`) | **FAIL** (redirected user to **`اليوم`**!) | `PT-MOS-04` |
| `CLK-MOS-39` | Cross-Page Sync Step 1: Go to `الباك والمنهجية` → `تثبيت 3 د` → `صيّاد الفخاخ` (initial entry check) | — | Opens Fakh unit series selector (`ابدأ` buttons) | **PASS** | `PT-MOS-03` |
| `CLK-MOS-40` | Cross-Page Sync Step 2: Open `منهجية البوصلة` → interact with `رادار الوثيقة (15ث)` & `كراس الجيب` | `MOS-17` | Exercises V2 Methodologie (`boussole_prescriptions_v1` written) | **PASS** (proves V2 keys stay isolated from `مستواي`) | `PT-MOS-01` |
| `CLK-MOS-41` | Cross-Page Sync Step 3: Open `اختبار جاهزية الباك (/20)` → complete full Ex1 + Ex2 + Ex3 (14 QCM + text) on Unit 4 | `MOS-15`, `MOS-24` | Saves `/20` score (`3.25 / 20`, 2 weaknesses, `+40 XP`) to `examensReadiness` | **PASS** (`rdLen: 1`, `note: 3.25`; `kunz_stats_v1` stayed `null`!) | `PT-MOS-02`, `PT-MOS-03`, `PT-MOS-06`, `PT-MOS-07`, `PT-MOS-18` |
| `CLK-MOS-42` | Cross-Page Sync Step 4: Open `صيّاد الفخاخ` → click `ابدأ` → answer 2 traps | `MOS-26`, `MOS-28` | Saves 2 traps (`etat.fakh` len `2`, `+4 XP`) | **PASS** (did NOT update `kunz_stats_v1`) | `PT-MOS-03`, `PT-MOS-06` |
| `CLK-MOS-43` | Cross-Page Sync Step 5: Open `تمارين البرنامج` → `ADN` → answer 2 QCM + click `تحقّق` | `MOS-26` | Writes `kunz_stats_v1` (`exercice: fausses: 2`) | **PASS** (only source updating Branch 2 `دقّة إجاباتك`) | `PT-MOS-03` |
| `CLK-MOS-44` | Cross-Page Sync Step 6: Open `اليوم` (`Principal`) to compare Unit 4 & Readiness | `MOS-23` | Verify synced name `أمين`, Readiness `3.25/20`, Unit 4 lesson count | **PARTIAL** (`أمين` & `3.25/20` synced; Unit 4 shows `0 / 8 دروس` vs `مستواي` `0/9`!) | `PT-MOS-08`, `PT-MOS-10` |
| `CLK-MOS-45` | Return to `مستواي` (`تحليل أدائي`) & scroll Top → Branch 1 → Branch 2 → Branch 3 (expand Domain 1) | `MOS-24`, `MOS-25`, `MOS-26`, `MOS-27` | All live cross-page metrics reflect accurately | **FAIL (CRITICAL DRIFT)** (`3.25/20` crowned `"نقطة قوّتك"`; `2 محاولة`; empty competencies; `0/9` vs `0/8`) | `PT-MOS-02`, `PT-MOS-03`, `PT-MOS-07`, `PT-MOS-08`, `PT-MOS-09`, `PT-MOS-10`, `PT-MOS-16`, `PT-MOS-18` |
| `CLK-MOS-46` | Open top-bar `BaguetteXp` popover in Populated State (`44 XP`) | `MOS-28` | Breakdown rows sum to `44 XP` | **FAIL** (rows sum to **`4 XP`**, missing `+40 XP` Readiness!) | `PT-MOS-06` |
| `CLK-MOS-47` | Open `ملفّي A4` (`FicheEleve`) in Populated State | `MOS-29` | Reflects `أمين`, `u4`, `44 XP`, `1 يوم`, and Readiness `/20` | **PARTIAL** (`أمين`/`u4`/`44 XP` synced; omits `3.25/20` & `2` traps; BiDi `56 / 0`) | `PT-MOS-08`, `PT-MOS-11` |

---

### 5.2 Zero-Orphan Screenshot Traceability Matrix (`30 / 30` = `100%` Linked)

| Screenshot ID | Exact Filename (`./screenshots/mostaway/`) | State Captured | Linked Click(s) | Linked Section(s) / Audit Point(s) |
| :--- | :--- | :--- | :--- | :--- |
| `MOS-00` | `MOS-00_empty-initial.png` | Empty State (Light) — Top of `مستواي` (`تحليل أدائي`) | `CLK-MOS-01`, `CLK-MOS-11`, `CLK-MOS-15` | Sec 1.1 (#1–#4), Sec 1.2, Sec 3.3, `PT-MOS-08`, `PT-MOS-17` |
| `MOS-01` | `MOS-01_empty-branch1-opportunities.png` | Empty State (Light) — Branch 1 Opportunities & FAB overlap | `CLK-MOS-02`, `CLK-MOS-13`, `CLK-MOS-17` | Sec 1.1 (#5), Sec 1.2, Sec 3.3, `PT-MOS-09` |
| `MOS-02` | `MOS-02_empty-branch2-stats.png` | Empty State (Light) — Branch 2 Accuracy & Counters | `CLK-MOS-03` | Sec 1.1 (#6), Sec 1.2, Sec 3.3, `PT-MOS-03`, `PT-MOS-07` |
| `MOS-03` | `MOS-03_empty-branch3-units.png` | Empty State (Light) — Branch 3 Pinned Unit 3 & 3 Domains | `CLK-MOS-04`, `CLK-MOS-21` | Sec 1.1 (#7), Sec 1.2, Sec 3.3, `PT-MOS-05` |
| `MOS-04` | `MOS-04_empty-dark-mode.png` | Empty State (Dark) — Top of `مستواي` (`تحليل أدائي`) | `CLK-MOS-04` | Sec 1.1 (#1–#4), Sec 3.3, `PT-MOS-08`, `PT-MOS-17` |
| `MOS-05` | `MOS-05_settings-parcours-dark.png` | Empty State (Dark) — `إعداداتي` Section 1 (`مساري`) | `CLK-MOS-05` | Sec 1.1 (#2, #10), Sec 1.2, `PT-MOS-08`, `PT-MOS-17` |
| `MOS-06` | `MOS-06_settings-parcours-light.png` | Empty State (Light) — `إعداداتي` Section 1 (`مساري`) | `CLK-MOS-05`, `CLK-MOS-22` | Sec 1.1 (#2, #10), Sec 1.2, `PT-MOS-08`, `PT-MOS-14` |
| `MOS-07` | `MOS-07_settings-device-offline.png` | Empty State (Light) — `إعداداتي` Section 2 (`CarteHorsLigne` + `ReglageRappel`) | `CLK-MOS-05`, `CLK-MOS-29`, `CLK-MOS-30`, `CLK-MOS-31` | Sec 1.1 (#11), Sec 1.2, `PT-MOS-08`, `PT-MOS-09`, `PT-MOS-13` |
| `MOS-08` | `MOS-08_settings-account-advanced.png` | Empty State (Light) — `إعداداتي` Section 3 (Guest Card + Collapsed Advanced) | `CLK-MOS-05` | Sec 1.1 (#12), Sec 1.2, `PT-MOS-17` |
| `MOS-09` | `MOS-09_empty-carnet-expanded.png` | Interactive (Empty) — Branch 1 Error Journal expanded | `CLK-MOS-06` | Sec 1.1 (#5), Sec 2.3, Sec 3.3, `PT-MOS-01` |
| `MOS-10` | `MOS-10_empty-sources-expanded.png` | Interactive (Empty) — Branch 2 Source Breakdown expanded + FAB overlap | `CLK-MOS-07` | Sec 1.1 (#6), Sec 3.3, `PT-MOS-03`, `PT-MOS-09` |
| `MOS-11` | `MOS-11_domain1-units-expanded.png` | Interactive (Empty) — Branch 3 Domain 1 expanded (Units 1–4) | `CLK-MOS-08` | Sec 1.1 (#7), `PT-MOS-05`, `PT-MOS-15`, `PT-MOS-16` |
| `MOS-12` | `MOS-12_xp-popover.png` | Interactive (Empty) — Top-bar `BaguetteXp` popover | `CLK-MOS-09` | Sec 1.1 (#1), `PT-MOS-06`, `PT-MOS-08` |
| `MOS-13` | `MOS-13_fiche-eleve-a4.png` | Interactive (Empty) — `FicheEleve` A4 sheet | `CLK-MOS-10` | Sec 1.1 (#4, #8), `PT-MOS-08`, `PT-MOS-11`, `PT-MOS-14` |
| `MOS-14` | `MOS-14_diagnostic-modal.png` | Interactive — `Diagnostic` 22-question placement modal | `CLK-MOS-12` | Sec 1.1 (#5, #9), Sec 2.2, `PT-MOS-11` |
| `MOS-15` | `MOS-15_readiness-setup.png` | Outgoing CTA — `ExamenReadiness` setup screen | `CLK-MOS-14`, `CLK-MOS-41` | Sec 1.1 (#3), Sec 2.2, Sec 3.3, `PT-MOS-08` |
| `MOS-16` | `MOS-16_outgoing-bani-texte.png` | Outgoing CTA — `BaniTexteScientifique` (Unit 3 pre-selected) | `CLK-MOS-16` | Sec 1.1 (#5), Sec 2.2, `PT-MOS-18` |
| `MOS-17` | `MOS-17_outgoing-methodologie.png` | Outgoing CTA — `Methodologie` V2 with broken Back to `الباك والمنهجية` | `CLK-MOS-18`, `CLK-MOS-19`, `CLK-MOS-40` | Sec 1.1 (#5), Sec 2.2, `PT-MOS-01`, `PT-MOS-04` |
| `MOS-18` | `MOS-18_outgoing-exercices.png` | Outgoing CTA — `Exercices` ignoring Unit 3 (opens Unit 1) | `CLK-MOS-20` | Sec 1.1 (#7), Sec 2.2, `PT-MOS-05` |
| `MOS-19` | `MOS-19_settings-modified.png` | Interactive — `إعداداتي` edited (`أمين`, `u4`, `18+`, Intensive, `كبير` font) | `CLK-MOS-23`–`CLK-MOS-27` | Sec 1.1 (#10), `PT-MOS-08`, `PT-MOS-09`, `PT-MOS-12` |
| `MOS-20` | `MOS-20_advanced-expanded.png` | Interactive — `خيارات متقدّمة` expanded (Backup, Privacy, Reset) | `CLK-MOS-32`, `CLK-MOS-33`, `CLK-MOS-36` | Sec 1.1 (#12), `PT-MOS-01`, `PT-MOS-14` |
| `MOS-21` | `MOS-21_confidentialite.png` | Interactive — `Confidentialite` FAQ #3 expanded & stale `«أنا»` copy | `CLK-MOS-34` | Sec 1.1 (#13), Sec 2.2, `PT-MOS-04`, `PT-MOS-11` |
| `MOS-22` | `MOS-22_inscription-modal.png` | Interactive — `Inscription` account creation screen | `CLK-MOS-37`, `CLK-MOS-38` | Sec 1.1 (#14), Sec 2.2, `PT-MOS-04` |
| `MOS-23` | `MOS-23_crosspage-alyawm-sync.png` | Cross-Page Sync — `اليوم` (`أمين`, `u4 0/8 دروس`, `3.25/20`) | `CLK-MOS-44` | Sec 2.1, Sec 3.3, `PT-MOS-08`, `PT-MOS-10` |
| `MOS-24` | `MOS-24_populated-top.png` | Populated State — Top of `مستواي` (`3.25 / 20`, `أمين`, `44 XP`, `1 يوم`) | `CLK-MOS-41`, `CLK-MOS-45` | Sec 1.1 (#1–#4), Sec 2.1, `PT-MOS-02`, `PT-MOS-08` |
| `MOS-25` | `MOS-25_populated-branch1-opportunities.png` | Populated State — Branch 1 dynamic Readiness leaks + False Strength `u4` | `CLK-MOS-45` | Sec 1.1 (#5), Sec 2.1, `PT-MOS-02`, `PT-MOS-09`, `PT-MOS-18` |
| `MOS-26` | `MOS-26_populated-branch2-stats.png` | Populated State — Branch 2 (`2 محاولة`, `1 امتحان`, `2 فخّ`, empty competencies) | `CLK-MOS-42`, `CLK-MOS-43`, `CLK-MOS-45` | Sec 1.1 (#6), Sec 2.1, `PT-MOS-03`, `PT-MOS-07` |
| `MOS-27` | `MOS-27_populated-branch3-units.png` | Populated State — Branch 3 Pinned `u4 0/9` & Domain 1 expanded | `CLK-MOS-45` | Sec 1.1 (#7), Sec 2.1, `PT-MOS-10`, `PT-MOS-16` |
| `MOS-28` | `MOS-28_populated-xp-popover.png` | Populated State — `BaguetteXp` popover (`44 XP` vs `4 XP` visible sum) | `CLK-MOS-42`, `CLK-MOS-46` | Sec 1.1 (#1), Sec 2.1, `PT-MOS-06` |
| `MOS-29` | `MOS-29_populated-fiche-a4.png` | Populated State — `FicheEleve` A4 (`أمين`, `44 XP`, omits `3.25/20`) | `CLK-MOS-47` | Sec 1.1 (#8), Sec 2.1, `PT-MOS-08`, `PT-MOS-11` |

---

## Section 6: Strategic Evaluation Questions for Product Review

1. **Single Unified Progress Model vs. Fragmented V2 Silos:** Should the 14 V2 Methodologie & Curiosity Lab `localStorage` stores be migrated into `Etat` (or wrapped in a central `storageRegistry`) so `مستواي`, `xpDe`, `FicheEleve`, JSON Backup, and Full Reset reflect 100% of a student's work — or should `منهجية البوصلة` get its own dedicated summary tile inside `مستواي` Branch 2?
2. **Grading Philosophy Alignment (`/20` Readiness vs. Anti-Grade Legacy Copy):** V2 introduced an explicit `/20` Bac Readiness Hero (`Ana.tsx`) and `%` completion ring, while `Confidentialite` FAQ #3 and `FicheEleve` still promise *"no grades out of 20 and no percentages"*. Which philosophy is canonical for the June Bac cohort, and should `FicheEleve` A4 showcase the student's `/20` Readiness curve (`قبل ← بعد`) for parents/teachers?
3. **Role of Branch 3 (`3 مجالات ← 11 وحدة`) vs. `الوحدات` Tab:** Currently Branch 3 duplicates the 11-unit tree from `الوحدات` but only lets students tap `تمارين ←` (which ignores `uniteId`), leaving `onOuvrirLecon` and `onBasculerFavori` dead. Should Branch 3 become an interactive unit-mastery matrix where tapping a unit deep-links straight into that unit's lessons/drills (and shows its latest `/20` Readiness score), or should it stay compact and delegate navigation to `الوحدات`?
4. **Accuracy Metric Definition (`دقّة إجاباتك`):** Should `دقّة إجاباتك` track **every** graded student interaction across all 4 tabs (Lessons, Exercices, Readiness `/20`, Fakh, Sprint 3m, Methodologie V2) with rolling 7-day accuracy so Day-1 mistakes don't permanently drag the bar down, or should it be replaced by a cleaner **"نقاط القوّة والضعف حسب المهارة"** (Bac Ex1 / Ex2 / Ex3 skill breakdown)?
5. **Web vs. Android APK Settings Hygiene:** On mobile web browsers, `ReglageRappel` (Android Capacitor-only) and dev/unsupported `CarteHorsLigne` states add ~`863px` of friction and an alarming cache error in `إعداداتي`. Should native-only controls auto-collapse on web to make `إعداداتي` faster and calmer?
6. **Persistent Mascot FAB (`BulleMoustakchif`) Placement in RTL:** Since RTL action buttons, counters, and form inputs naturally live on the visual left (`end`), should `BulleMoustakchif` move into the top header bar (next to theme toggle) or become dismissible on analytics/settings screens so it never obscures clickable controls on `390px` Android screens?
