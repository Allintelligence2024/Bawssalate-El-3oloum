# PASS 1C — Audit Scientifique & ONEC des Domaines 2 & 3 (`u6 → u11`) — 12 HTML + Scripts Audio

> **Périmètre :** Lecture **intégrale** (ligne 1 à EOF, en lecture seule) des **12 fichiers HTML** des Domaines 2 & 3 (`public/lecons/phase11..phase22`), ainsi que de toutes les entrées `texteAr` de `src/data/audioLecons.ts` (`u6..u11`, 27 pistes) et `src/data/audioMourchid.ts` (`d2`, `d3` + 3 capsules `methodo`).
> **Référentiel :** Programme officiel 3AS Sciences Expérimentales (Algérie / ONEC).
> **Règle respectée :** `0` modification dans `src/` et `public/`.

---

## 1. Table Preuve de Lecture (12 fichiers HTML lus intégralement)

| # | Fichier | Lignes | En-tête exact lu (`<h1>` + breadcrumb) | Chapitres (`#ch`) | Nb erreurs critiques | Nb alertes ONEC | Verdict simulateur & `النصّ العلمي النموذجي` |
| ---: | --- | ---: | --- | --- | ---: | ---: | --- |
| 1 | `phase11_chapitres_21_22.html` | 1662 | `#ch21`: *النشاط 2: تفاعلات المرحلة الكيميوضوئية* (الوحدة 1) · `#ch22`: *النشاط 3: السلسلة التركيبية الضوئية والفسفرة الضوئية* (الوحدة 1) | `#ch21`, `#ch22` | 0 *(stœchio SVG `2 e⁻` vs `4 e⁻`)* | 0 | **Corriger :** `النصّ العلمي` absent ; `simPhot`/`simPhos` propres mais basiques + JS `ch1/ch2` cassé. |
| 2 | `phase12_chapitres_23_24.html` | 1682 | `#ch23`: *النشاط 4: تفاعلات المرحلة الكيميوحيوية (حلقة كالفن)* (الوحدة 1) · `#ch24`: *النشاط 5: التكامل بين المرحلتين* (الوحدة 1) | `#ch23`, `#ch24` | 0 *(notation `NADP` sans `⁺`)* | 0 | **Conserver (corriger JS/tag) :** `النصّ العلمي` absent ; `simCalvin`/`simCoopPh` très bons pour le bac. |
| 3 | `phase13_chapitres_25_26.html` | 1680 | `#ch25`: *النشاط 1: التحلل السكري في الهيولى الأساسية* (الوحدة 2) · `#ch26`: *النشاط 2: البنية الفوقية للميتوكوندري وحلقة كريبس* (الوحدة 2) | `#ch25`, `#ch26` | 1 (`حشوة الميتوكوندري`) | **13** (`NADH` nu) | **Corriger :** `النصّ العلمي` absent ; `simGly`/`simKrebs` utiles mais pollués par `NADH` nu + JS cassé. |
| 4 | `phase14_chapitres_27_28.html` | 1674 | `#ch27`: *النشاط 3: الفسفرة التأكسدية والسلسلة التنفسية* (الوحدة 2) · `#ch28`: *النشاط 4: التخمر اللبني والكحولي* (الوحدة 2) | `#ch27`, `#ch28` | 0 | **3** (`NADH` nu) | **Conserver (corriger `NADH`/JS/tag) :** `النصّ العلمي` absent ; `simResp`/`simFerm` pertinents (cyanure, levures). |
| 5 | `phase15_chapitres_29_30.html` | 1678 | `#ch29`: *النشاط 1: المقارنة الشاملة بين الصانعة الخضراء والميتوكوندري* (الوحدة 3) · `#ch30`: *النشاط 2: دورة الطاقة والمادة* (الوحدة 3) | `#ch29`, `#ch30` | 0 *(formule `يصنعها الضوء`)* | **1** (`NADH` nu) | **Conserver (corriger JS/tag) :** `النصّ العلمي` absent ; `simComp`/`simBio` clairs et bien cadrés. |
| 6 | `phase16_chapitres_31_32.html` | 1625 | `#ch31`: *النشاط 1: مفهوم الصفيحة التكتونية* (الوحدة 1) · `#ch32`: *النشاط 2: شواهد اتساع قاع المحيط* (الوحدة 1) | `#ch31`, `#ch32` | **1** (causalité LVZ inversée) | 1 | **Corriger :** `النصّ العلمي` absent ; `simPlates`/`simOcean` clairs mais `< 30 كم` brut + LVZ inversée + JS cassé. |
| 7 | `phase17_chapitres_33_34.html` | 1662 | `#ch33`: *النشاط 3: ظاهرة الغوص وشواهدها* (الوحدة 1) · `#ch34`: *النشاط 4: المغماتية المميزة لمناطق الغوص* (الوحدة 1) | `#ch33`, `#ch34` | **1** (`الماء كصهارة`) | 2 | **Corriger :** `النصّ العلمي` absent ; `simSub`/`simMagma` utiles mais faute `الغرانودوريت` (×12) + JS cassé. |
| 8 | `phase18_chapitres_35_36.html` | 1671 | `#ch35`: *النشاط 4: الطاقة الداخلية للكرة الأرضية* (الوحدة 1) · `#ch36`: *النشاط 5: تيارات الحمل الحراري* (الوحدة 1) | `#ch35`, `#ch36` | **2** (litho=croûte, conv. rapide) | 0 | **Corriger :** `النصّ العلمي` absent ; `simHeat`/`simMotor` bons mais numéros dupliqués + notes éditoriales visibles + JS cassé. |
| 9 | `phase19_chapitres_37_38.html` | 1665 | `#ch37`: *النشاط 1: انتشار الموجات الزلزالية والانقطاعات* (الوحدة 2) · `#ch38`: *النشاط 2: التركيب الصخري والمعدني* (الوحدة 2) | `#ch37`, `#ch38` | 0 *(nuance `100%`)* | 1 | **Conserver (corriger JS) :** `النصّ العلمي` absent ; `simSeisme`/`simRock` justes et utiles. |
| 10 | `phase20_chapitres_39_40.html` | 1703 | `#ch39`: *النشاط 3: نمذجة البنية الداخلية للأرض* (الوحدة 2) · `#ch40`: *النشاط 2: البنيات الجيولوجية (الطيات والفوالق)* (الوحدة 3) | `#ch39`, `#ch40` | 1 *(ondes S / graine)* | 0 | **Corriger :** `النصّ العلمي` absent ; `simLayer`/`simDef` clairs mais fuite `U10 → #ch40`, image 404, `مستكشف` et JS cassé. |
| 11 | `phase21_chapitres_41_42.html` | 1636 | `#ch41`: *النشاط 3: المغماتية المميزة للظهرات المحيطية* (الوحدة 3) · `#ch42`: *النشاط 4: مناطق التصادم القاري* (الوحدة 3) | `#ch41`, `#ch42` | 0 *(nuance fusion 20-30%)* | 0 | **Conserver (corriger numéros/JS) :** `النصّ العلمي` absent ; `simDors`/`simColl` justes et utiles. |
| 12 | `phase22_chapitres_43_44.html` | 1717 | `#ch43`: *النشاط 5: دورة الصخور في الطبيعة* (الوحدة 3) · `#ch44`: *النشاط 6: الموارد الجيولوجية والطاقوية في الجزائر* (الوحدة 3) | `#ch43`, `#ch44` | 0 *(hors-programme TDM)* | 0 | **Reclasser / Corriger :** `النصّ العلمي` absent ; **hors-programme 3AS** (signalé TDM) mais contredit par « أسئلة البكالوريا المتكررة » + synthèse `D3-U11` hors place + image 404. |

---

## 2. Journal détaillé des anomalies HTML (`1C-01` → `1C-28`)

| ID | Sévérité | Fichier:ligne | Citation exacte | Pourquoi c'est faux / gênant | Correction exacte proposée |
| --- | --- | --- | --- | --- | --- |
| `1C-01` | `CRITIQUE-SCIENTIFIQUE` | `phase11_chapitres_21_22.html:507` | Carte SVG 4 : `2 e⁻ / 4 H⁺` | Contredit l'équation de photolyse juste à `:514` (`2 H₂O → O₂ ↑ + 4 H⁺ + 4 e⁻`). | Remplacer `2 e⁻` par `4 e⁻`. |
| `1C-02` | `COHERENCE` | `phase12_chapitres_23_24.html:746,755` | `الوحدة: D2-U6 — ... نص بتنسيق قرائي` · `(ATP, NADP)` | Tag interne + note éditoriale visibles ; charge `⁺` omise sur `NADP⁺`. | Retirer la note interne ; écrire `(ADP + Pi, NADP⁺)`. |
| `1C-03` | `CRITIQUE-SCIENTIFIQUE` | `phase13_chapitres_25_26.html:685` | `المكان: حشوة الميتوكوندري (Matrix)` | Erreur de terminologie 3AS : `حشوة` désigne le **stroma du chloroplaste**, pas la **matrice mitochondriale** (`المادة الأساسية`). | Remplacer par `المادة الأساسية للميتوكوندري (Matrice)`. |
| `1C-04` | `ONEC` | `phase13_chapitres_25_26.html:498,506,510,577,646,668,682,684,751,787,845,848(×2)` | `NADH` nu (13 occurrences sur 12 lignes, ex. `2 ATP + 2 NADH`) | Non-conformité ONEC : le coenzyme réduit doit **toujours** s'écrire `NADH, H⁺` (jamais `NADH` nu). | Remplacer les 13 occurrences par `NADH, H⁺`. |
| `1C-05` | `COHERENCE` | `phase13_chapitres_25_26.html:509,512` | `السيتوبلازم` · `المراحل الكيميائية الثلاثة` | Imprécision (`الهيولى الأساسية` attendue) et accord grammatical (`الثلاث`). | Corriger en `الهيولى الأساسية` et `الثلاث`. |
| `1C-06` | `ONEC` | `phase14_chapitres_27_28.html:472,475,512` | `NADH → NAD⁺` · `NADH` · `أكسدة NADH` | **3 occurrences de `NADH` nu** dans les SVG de `#ch27`. | Remplacer par `NADH, H⁺`. |
| `1C-07` | `COHERENCE` | `phase14_chapitres_27_28.html:522,739,748,751,754` | `D2-U7 — نص بتنسيق قرائي` · `2CO2`, `FADH2` · `فتلتقطها الأكسجين` | Tag interne visible, indices chimiques non formatés, accord de genre. | Supprimer `D2-U7...`, formater `2 CO₂`/`FADH₂`, écrire `فيلتقطها الأكسجين`. |
| `1C-08` | `ONEC` | `phase15_chapitres_29_30.html:492` | `<span class="ltr-seq">NADH</span>` | **1 occurrence de `NADH` nu**. | Remplacer par `NADH, H⁺`. |
| `1C-09` | `COHERENCE` | `phase15_chapitres_29_30.html:497,746` | `والطاقة يصنعها الضوء` · `الوحدة: D2-U8 — نص بتنسيق قرائي` | L'énergie ne se crée pas (`يحولها الضوء` / conservation) ; tag interne visible. | Corriger `:497` en `يحولها الضوء` et supprimer la note `:746`. |
| `1C-10` | `CRITIQUE-SCIENTIFIQUE` | `phase16_chapitres_31_32.html:536` | `وأعلى حرارة بسبب سرعة الموجات الزلزالية المنخفضة (منطقة LVZ)` | **Causalité LVZ inversée** (erreur grave de bac) : ce sont les ondes `P` et `S` qui ralentissent *parce que* l'asthénosphère est chaude/ductile, jamais l'inverse. | Corriger en : *تنخفض فيها سرعة الموجات الزلزالية (LVZ) بسبب ارتفاع حرارتها ولدونتها*. |
| `1C-11` | `COHERENCE` | `phase16_chapitres_31_32.html:521,720` | `(< 30 كم)` | Caractère `<` brut non échappé (déjà relevé en `1A-06` + occurrence JS `:720`). | Remplacer par `(&lt; 30 كم)`. |
| `1C-12` | `ONEC` | `phase16_chapitres_31_32.html:639` | `مما يثبت أن القاع يتشكل باستمرار...` | Formulation conclusive à l'intérieur de l'étape 2 (`التحليل المنهجي`). | Déplacer dans l'étape `استنتاج`. |
| `1C-13` | `CRITIQUE-SCIENTIFIQUE` | `phase17_chapitres_33_34.html:666` | `الماء يتدخل كصهارة تخفض عتبة انصهار البيريدوتيت من 1200° إلى 800°C` | **Erreur grave :** l'eau (`H₂O`) est un **fluide**, **jamais** un magma (`صهارة`). De plus `800°C` est trop bas pour la péridotite hydratée (~`950–1050°C`). | Écrire `الماء مائع/سائل يخفض نقطة انصهار البيريدوتيت` et ajuster la température. |
| `1C-14` | `COHERENCE` | `phase17_chapitres_33_34.html:542,559..828,724` | `الغرانودوريت` (×12) · `تقويم النشاط 1` (`#ch34`) · densité ambiguë (`:542`) | Faute récurrente (`الغرانوديوريت`), mauvais numéro de quiz (`1` au lieu de `4`), densité `2.7` placée juste après `الاستينوسفير والقشرة القارية`. | Corriger en `الغرانوديوريت`, `تقويم النشاط 4`, séparer densités (`3.3` vs `2.7`). |
| `1C-15` | `ONEC` | `phase17_chapitres_33_34.html:504,505` | `مما يثبت...` · `لأنها باردة... بسبب صعود الماغما` | Explication causale (`لأنها`/`بسبب`) et conclusion à l'intérieur de `التحليل المنهجي`. | Séparer `تحليل` / `تفسير` / `استنتاج`. |
| `1C-16` | `CRITIQUE-SCIENTIFIQUE` | `phase18_chapitres_35_36.html:748` | `ينقسم الغلاف الصخري (القشرة الأرضية) إلى صفائح صلبة` | **Faux :** la lithosphère = **croûte + partie supérieure rigide du manteau** (jamais la croûte seule ; contredit `phase16:675`). | Écrire `الغلاف الصخري (القشرة + البرنس العلوي الصلب)`. |
| `1C-17` | `CRITIQUE-SCIENTIFIQUE` | `phase18_chapitres_35_36.html:409,498,709` | `الحمل الحراري السريع` / `نقل سريع وفعال` / `تيارات الحمل الحراري السريعة` | **Faux :** la convection mantellique est une **convection lente à l'état solide** (qq cm/an), plus *efficace* que la conduction mais pas « rapide ». | Remplacer `السريع(ة)` par `البطيئة والفعّالة (في الحالة الصلبة)`. |
| `1C-18` | `COHERENCE` | `phase18_chapitres_35_36.html:493,745,755` | `حوالي 90% عن التفكك الإشعاعي` · `نصّ حصيلة الوحدة 9 مصحَّح يدوياً؛ لم تُستخرج من النسخة الممسوحة ضوئياً` | Part radiogénique surestimée (omet que le **manteau** domine par son volume + chaleur primordiale) ; notes éditoriales internes exposées. | Nuancer `:493` et supprimer les notes `:745`/`:755`. |
| `1C-19` | `ONEC` | `phase19_chapitres_37_38.html:535` | `مما يثبت أن النواة الخارجية سائلة` | Conclusion à l'intérieur de `التحليل المنهجي`. | Déplacer dans `استنتاج`. |
| `1C-20` | `COHERENCE` | `phase19_chapitres_37_38.html:706,780` | `المكون للبرنس الأرضي بنسبة 100%` | Exagération (manteau supérieur = péridotite ; manteau inférieur = polymorphes haute pression type pérovskite). | Nuancer : *المكون الرئيسي للبرنس العلوي*. |
| `1C-21` | `CRITIQUE-SCIENTIFIQUE` | `phase20_chapitres_39_40.html:746` | `خارجية سائلة وداخلية صلبة (دليلها الموجات S)` | L'arrêt des ondes **S** prouve le noyau externe **liquide** (2900 km) ; la graine **solide** (5100 km) est prouvée par les ondes **P** (Lehmann). | Préciser : `خارجية سائلة (توقّف S) وداخلية صلبة (تسارع P عند ليمان)`. |
| `1C-22` | `COHERENCE` | `phase20_chapitres_39_40.html:701,740,758,770,777,387,525` | `6375` vs `6371`, `120–700` vs `30–670`, `مرناً` au lieu de `لدناً`, `مستكشف`, `U10`, `النص المُدخل آلياً`, image 404 (`1A-04`) | Incohérences chiffrées, contamination `#zone-synthese` `U10` vers `#ch40`, branding `مستكشف`, note pipeline visible. | Harmoniser `6371 كم`, remplacer `مرناً` par `لدناً`, déplacer `#zone-synthese` dans `#ch39`, nettoyer les tags/branding et restaurer le WebP. |
| `1C-23` | `COHERENCE` | `phase21_chapitres_41_42.html:421,506,534,703` | `النشاط 34`, `بنسبة 20 إلى 30%`, `تقويم النشاط 1/2` (`#ch41`/`#ch42`) | Numéros d'activités incohérents ; taux de fusion partielle sous dorsale classiquement `~10–20%`. | Harmoniser les numéros de quiz et nuancer le taux (`10–20%`). |
| `1C-24` | `COHERENCE` | `phase22_chapitres_43_44.html:405,581,561,731,741,873` | Bandeau `خارج المنهاج الرسمي (TDM) وغير مطلوبة في البكالوريا` vs `أسئلة البكالوريا المتكررة` | Contradiction pédagogique : `phase22` est bien **hors-programme 3AS officiel** (enrichissement), mais les titres de quiz et `#resume` le présentent comme indispensable au bac. | Retirer `أسئلة البكالوريا المتكررة` et `المصطلح المفتاحي في البكالوريا` ; retirer la mention technique `(TDM)`. |
| `1C-25` | `COHERENCE` | `phase22_chapitres_43_44.html:759-795,765,770,780,392,699` | `#zone-synthese` `D3-U11` (orogenèse/migmatite) + `schema_synthese_orogenese_U11.webp` 404 (`1A-05`) + `منصفة تاكسنة` + `مستكشف` | La synthèse `D3-U11` devrait être dans **`phase21`**, pas sur des chapitres hors-programme ; coquille probable `منصفة` → `منطقة` ; tag `D3-U11` et `مستكشف` visibles ; divergence épaisseur `50 km` vs `70 km` (`phase21`). | Déplacer vers `phase21`, nettoyer `D3-U11` / `مستكشف`, vérifier `تاكسنة`, restaurer le WebP. |
| `1C-26` | `COHERENCE` | `phase11..phase22` *(12 fichiers)* | Breadcrumbs `الوحدة 1/2/3` (re-numérotation par domaine) au lieu de `U6..U11` | Confusion avec la numérotation officielle du programme (`u1 → u11` utilisée dans l'application). | Harmoniser : `الوحدة 6..11` (ou `الوحدة 1 من المجال 2 — و6`). |
| `1C-27` | `COHERENCE` | `phase11..phase22` *(12 fichiers)* | `scrollToStep()` & `updateBadges()` codent `'ch1'` / `'ch2'` en dur | **Bug JS transversal sur 100 % des 12 fichiers :** les vrais IDs sont `ch21..ch44` → `TypeError` au clic sur le sommaire et badges QCM inactifs. | Remplacer `'ch1'`/`'ch2'` par les vrais IDs (ou détection dynamique `.chapter-view.active`). |
| `1C-28` | `COHERENCE` | `phase11..phase22` *(12 fichiers)* | `25 دقيقة` dans les 24 en-têtes | Durée affichée décourageante sur mobile. | Alléger (`5–8 دقائق للمراجعة المركّزة`). |

---

## 3. Audit des scripts audio `texteAr` (`u6..u11` + `methodo`)

### 3.1. `src/data/audioLecons.ts` (27 entrées `u6..u11` lues intégralement)

Les **27 scripts** sont d'excellente qualité scientifique : **`0` occurrence de `NADH` / `NADPH` nu**, **`0` formule ONEC interdite**, `O₂` attribué à la photolyse de `H₂O`, fermentation lactique sans `CO₂`, asthénosphère explicitement qualifiée de **« صلب لدن » (non liquide)** (`phase16`), ondes `P` ralenties sans disparaître à Gutenberg (`phase19`), fusion sèche par décompression sous la dorsale (`phase21`).

| ID | Sévérité | Fichier:ligne | Citation exacte | Constat | Régénération MP3 ? |
| --- | --- | --- | --- | --- | :---: |
| `1C-AUD-01` | `COHERENCE` | `src/data/audioLecons.ts:659` (`phase18_chapitres_35_36`) | `وبالتيّارات الحملية السريعة والفعّالة في الوشاح` | Même nuance que `1C-17` : la convection mantellique est **lente** à l'état solide (qq cm/an), mais plus *efficace* que la conduction. | Optionnel (si régénération groupée). |

### 3.2. `src/data/audioMourchid.ts` (`d2`, `d3` et 3 capsules `methodo`)

Le contenu scientifique des 5 `texteAr` est **exact** (`O₂` ← eau, respiration/photosynthèse flux vs cycle, ondes `S` stoppées à 2900 km, hydratation péridotite en subduction, 4 verbes ONEC).

| ID | Sévérité | Fichier:ligne | Citation exacte | Constat | Régénération MP3 ? |
| --- | --- | --- | --- | --- | :---: |
| `1C-AUD-02` | `COHERENCE` | `src/data/audioMourchid.ts:104,117,156` | `titreAr: 'ملخّص المستكشف: ...'` / `'كلمة المستكشف قبل القاعة: ...'` | Mention de l'ancien branding `المستكشف` dans les titres affichés (`d2`, `d3`, `methodo-examen`). | **Non** (texte affiché uniquement). |
| `1C-AUD-03` | `COHERENCE` | `src/data/audioMourchid.ts:161` (`audio-mourchid-methodo-examen`) | `هذه كلمة قلبية من المستكشف قبل دخولكم قاعة الامتحان!` | Mention de `المستكشف` **prononcée dans l'audio lui-même** (`texteAr`). | **Oui** (si suppression complète du terme `المستكشف` souhaitée). |

---

## 4. Confirmation de lecture seule
- **0 modification** effectuée dans `src/` ou `public/`.
- Seul fichier créé dans cette passe : `docs/audit-pass1/1C-scientifique-d2-d3.md`.
