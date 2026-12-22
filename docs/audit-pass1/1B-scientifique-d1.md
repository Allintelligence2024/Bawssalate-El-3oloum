# PASS 1B — Audit Scientifique & ONEC du Domaine 1 (`u1 → u5`) — 13 HTML + Scripts Audio

> **Périmètre :** Lecture **intégrale** (ligne 1 à EOF, en lecture seule) des **13 fichiers HTML** du Domaine 1 (`public/lecons/`, y compris le basculement `#ch20` → `u6` dans `phase10_chapitres_19_20.html`), ainsi que de toutes les entrées `texteAr` de `src/data/audioLecons.ts` (`u1..u5`, 28 pistes) et `src/data/audioMourchid.ts` (`u1..u5`, 5 pistes).
> **Référentiel :** Programme officiel 3AS Sciences Expérimentales (Algérie / ONEC).
> **Règle respectée :** `0` modification dans `src/` et `public/`.

---

## 1. Table Preuve de Lecture (13 fichiers HTML lus intégralement)

| # | Fichier | Lignes | En-tête exact lu (`<h1>` + breadcrumb) | Chapitres (`#ch`) | Nb erreurs critiques | Nb alertes ONEC | Verdict simulateur & `النصّ العلمي النموذجي` |
| ---: | --- | ---: | --- | --- | ---: | ---: | --- |
| 1 | `phase1_chapitres_1_2.html` | 1698 | `#ch1`: *النشاط 1: تذكير بالمكتسبات ومقر تركيب البروتين في الخلية* (U1) · `#ch2`: *النشاط 2: الشفرة الوراثية وتنشيط الأحماض الأمينية* (U1) | `#ch1`, `#ch2` | 1 | 2 | **Corriger :** `النصّ العلمي` absent ; `exploreTime`/`decodeCodon` utiles mais `decodeCodon` ne nomme que ~12/64 codons. |
| 2 | `lecon_transcription.html` | 1670 | `#ch3`: *النشاط 3: استنساخ المعلومات الوراثية (La Transcription)* (U1) | `#ch3` | 0 *(Q2 exact ✅)* | 0 | **Conserver :** `النصّ العلمي النموذجي` solide (ajouter excision introns) ; simulateur de transcription exact (`AUG CGA UUC GAU UAA`). |
| 3 | `phase2_chapitres_3_4.html` | 1778 | `#ch3`: *النشاط 4: مراحل الترجمة في الريبوزوم وظاهرة متعدد الريبوزوم* (U1) · `#ch4`: *النشاط 2: مستويات البنية الفراغية للبروتين وأنواع الروابط الكيميائية* (U2) | `#ch3`, `#ch4` | 0 *(1 imprécision)* | 0 | **Corriger :** `النصّ العلمي` absent ; `simTrans`/`showStruct` clairs mais JS `scrollToStep` cassé + image 404. |
| 4 | `lecon_representation.html` | 1573 | `#chU21`: *النشاط 1: تمثيل البنية الفراغية للبروتين (Rastop)* (U2) | `#chU21` | 1 | 0 | **Corriger :** `النصّ العلمي` bon mais contredit par la puce `:678` ; aucun simulateur actif (JS mort de transcription). |
| 5 | `phase3_chapitres_5_6.html` | 1679 | `#ch5`: *النشاط 3: العلاقة بين بنية ووظيفة البروتين وتأثير الطفرات الوراثية* (U2) · `#ch6`: *النشاط 1: مفهوم الإنزيم والخصوصية المزدوجة* (U3) | `#ch5`, `#ch6` | 0 | 0 | **Conserver (corriger JS/fuite) :** `النصّ العلمي` absent ; `simMut` et `simEnz` exacts et efficaces. |
| 6 | `lecon_activite_structure.html` | 1583 | `#chU32`: *النشاط 2: النشاط الإنزيمي وعلاقته ببنية الإنزيم (المعقد ES)* (U3) | `#chU32` | 0 | 1 | **Corriger :** `النصّ العلمي النموذجي` concis et juste ; aucun simulateur actif (JS mort de transcription `:730-759`). |
| 7 | `phase4_chapitres_7_8.html` | 1691 | `#ch7`: *النشاط 3: تأثير درجة الحموضة (pH الوسط) على النشاط الإنزيمي* (U3) · `#ch8`: *النشاط 4: تأثير درجة الحرارة وحركية التفاعل الإنزيمي* (U3) | `#ch7`, `#ch8` | 0 *(1 titre trompeur)* | 0 | **Corriger :** `النصّ العلمي` absent ; `simPh`/`simTemp` bons mais `<` cassé (`:532`) et JS `scrollToStep` cassé. |
| 8 | `phase5_chapitres_9_10.html` | 1624 | `#ch9`: *النشاط 1: التمييز بين الذات واللاذات ومؤشرات الهوية البيولوجية (CMH / HLA)* (U4) · `#ch10`: *النشاط 2: نظام الزمر الدموية ABO والعامل الريزوسي Rh* (U4) | `#ch9`, `#ch10` | 1 *(omission Rh)* | 1 | **Corriger :** `النصّ العلمي` absent ; `simGreffe`/`simBlood` utiles mais `Rh` absent du corps et JS cassé. |
| 9 | `phase6_chapitres_11_12.html` | 1648 | `#ch11`: *النشاط 3: الاستجابة المناعية الخلطية وبنية الجسم المضاد* (U4) · `#ch12`: *النشاط 4: تشكل المعقد المناعي وآلية التخلص منه بواسطة البلعميات الكبيرة* (U4) | `#ch11`, `#ch12` | 0 *(courbe électro absente)* | 0 | **Conserver (corriger JS) :** `النصّ العلمي` absent ; `simAb`/`simPhago` exacts (anti-mythe « l'anticorps tue » bien présent). |
| 10 | `phase7_chapitres_13_14.html` | 1725 | `#ch13`: *النشاط 5: الاستجابة المناعية ذات الوساطة الخلوية (RIMC)* (U4) · `#ch14`: *النشاط 6: التعاون الخلوي ودور LT4 والأنترلوكين-2 (IL-2)* (U4) | `#ch13`, `#ch14` | 2 | 0 | **Corriger :** `النصّ العلمي` absent ; `simLtc` bon, `simCoop('sida')` entaché par confusion `Thymus`/`Sélection clonale` + image 404. |
| 11 | `phase8_chapitres_15_16.html` | 1647 | `#ch15`: *النشاط 1: كمون الراحة والآليات الأيونية والغشائية (-70 mV)* (U5) · `#ch16`: *النشاط 2: كمون العمل وآلية عمل القنوات المبوبة كهربائياً* (U5) | `#ch15`, `#ch16` | 1 *(SVG `K⁺ سالب`)* | 1 | **Corriger :** `النصّ العلمي` absent ; `simRepos`/`simPa` basiques (texte seul), `#resume` absent dans `#ch15`, JS cassé. |
| 12 | `phase9_chapitres_17_18.html` | 1650 | `#ch17`: *النشاط 3: النقل المشبكي الكيميائي (ACh)* (U5) · `#ch18`: *النشاط 4: الإدماج العصبي وأنواع المشابك (PPSE مقابل PPSI)* (U5) | `#ch17`, `#ch18` | 1 *(SVG PPSE/PPSI)* | 1 | **Corriger :** `النصّ العلمي` absent ; `simSyn`/`simInteg` solides conceptuellement, mais SVG `:643-647` faux et JS cassé. |
| 13 | `phase10_chapitres_19_20.html` | 1701 | `#ch19`: *النشاط 5: تأثير المخدرات على النقل المشبكي (المورفين والأنكيفالين)* (U5) · **`#ch20` (bascule U6)** : *النشاط 1: مقر التركيب الضوئي والبنية الفوقية للصانعة الخضراء* (D2-U1) | `#ch19`, `#ch20` | 1 *(imprécision PA)* | 1 | **Corriger urgemment :** `النصّ العلمي` absent ; `simPain`/`simChloro` propres mais fuite `U5 → U6` + texte QA interne + image 404. |

### Vérification explicite demandée : Q2 de `lecon_transcription.html:793-800` ✅
- **Question (`:794`) :** `2. إذا كانت قطعة من السلسلة غير المستنسخة للـ ADN تحمل التسلسل 5'- ATG CGC -3'، فإن تسلسل الـ ARNm الموافق هو:`
- **Options (`:796-798`) :**
  - أ : `onclick="checkAnswer(2, 0, false)"` → `5'- UAC GCG -3'`
  - **ب : `onclick="checkAnswer(2, 1, true)"` → `5'- AUG CGC -3'`**
  - ج : `onclick="checkAnswer(2, 2, false)"` → `5'- TAC GCG -3'`
- **Verdict :** **CORRECT.** S'agissant du brin **non transcrit** (`5'→3'`), l'ARNm est identique avec remplacement de `T` par `U`. Le simulateur (`:702` vs `:820`) est également exact (`AUG CGA UUC GAU UAA`).

---

## 2. Journal détaillé des anomalies HTML (`1B-01` → `1B-33`)

| ID | Sévérité | Fichier:ligne | Citation exacte | Pourquoi c'est faux / gênant | Correction exacte proposée |
| --- | --- | --- | --- | --- | --- |
| `1B-01` | `CRITIQUE-SCIENTIFIQUE` | `phase1_chapitres_1_2.html:448,558,581,617` | `100% من الإشعاع متمركز في الشبكة (REG)` / `يظهر الإشعاع حصريا على مستوى الشبكة الهيولية الداخلية المحببة REG` | Surgénéralisation : la `REG` synthétise les protéines **sécrétées/membranaires** (ex. cellule acineuse) ; les protéines cytosoliques/nucléaires sont synthétisées sur les **ribosomes libres**. | Préciser : *للبروتينات المُصدَّرة/الغشائية* (et mentionner les ribosomes libres). |
| `1B-02` | `ONEC` | `phase1_chapitres_1_2.html:603,807` | `وهذا يدل على أن عملية دمج الأحماض الأمينية...` | Formulation interdite ONEC (`يدل على`). | Remplacer par `ومنه نستنتج أن...`. |
| `1B-03` | `COHERENCE` | `phase1_chapitres_1_2.html:430,592` | `1-3 مستكشف` / `المستكشف التفاعلي` | Référence au personnage/libellé `المستكشف` dans un cours HTML. | Renommer en `1-3 محاكي` / `المحاكي التفاعلي`. |
| `1B-04` | `COHERENCE` | `phase1_chapitres_1_2.html:489` | `x="30" text-anchor="end"` (`القطب القاعدي (Pôle basal)`) | Texte SVG coupé hors du bord gauche du `viewBox="0 0 800 480"`. | Ajuster `x` / `text-anchor="start"`. |
| `1B-05` | `COHERENCE` | `lecon_transcription.html:646-664` | Légende mentionnant `الخيوط الخضراء المتدرجة` et `الكريات البرتقالية` | Le SVG ProFigureEngine est un placeholder générique (`خيط الـ ADN`) qui ne correspond pas à sa légende. | Remplacer par le vrai schéma ou adapter la légende. |
| `1B-06` | `COHERENCE` | `lecon_transcription.html:752` | `خاتمة` de `النص العلمي النموذجي` | Omet la maturation (excision des **introns**) avant sortie de l'ARNm vers le cytoplasme. | Ajouter une phrase sur `نضج الـ ARNm الأولي (حذف الإنترونات)`. |
| `1B-07` | `COHERENCE` | `phase2_chapitres_3_4.html:608` | `انتقال الموقع A إلى P` | Imprécision : c'est le **peptidyl-ARNt** qui passe du site A au site P lors de la translocation du ribosome vers `3'`. | Écrire `انتقال الـ ARNt الحامل للسلسلة من الموقع A إلى الموقع P`. |
| `1B-08` | `COHERENCE` | `phase2_chapitres_3_4.html:762,770,834` | `الوحدة: D1-U1` / `تحقّق آلي داخلي: 12/12` + `#zone-synthese` hors `.chapter-view` | Tag interne + note QA exposés à l'élève ; la synthèse U1 déborde sur `#ch4` (U2). | Déplacer dans `#ch3` et supprimer les mentions `D1-U1` / `تحقّق آلي داخلي`. |
| `1B-09` | `CRITIQUE-SCIENTIFIQUE` | `lecon_representation.html:678` | `تكشف النماذج الثلاثة الروابط المساهمة في استقرار البنية ثلاثية الأبعاد.` | Contredit `:567` (le modèle compact *cache* les liaisons internes) et `:617` (seul le modèle boules-et-bâtonnets montre atomes/liaisons). | Remplacer par : *يُكمِل كل نموذج الآخر لإبراز جانب محدد من البنية*. |
| `1B-10` | `COHERENCE` | `lecon_representation.html:707-714` | Q2 : `النموذج الشريطي` coché `true` pour `Glu→Val` | Imprécision : `Glu6→Val6` crée surtout une zone hydrophobe en surface (polymérisation) ; la question omet position 6 / chaîne β. | Préciser chaîne β / position 6 et reformuler le rationnel. |
| `1B-11` | `COHERENCE` | `lecon_representation.html:553-556,598-601,729-755` | SVGs génériques + JS mort de transcription (`codons`, `transcribeNext`) | Légendes couleur absentes du SVG ; code JS copié-collé inutilisé. | Nettoyer le JS mort et corriger les schémas SVG. |
| `1B-12` | `COHERENCE` | `phase3_chapitres_5_6.html:744,752` | `الوحدة: D1-U2` + `#hosila` hors `.chapter-view` | Tag interne visible ; la synthèse U2 s'affiche sous `#ch6` (U3). | Déplacer dans `#ch5` et supprimer le tag `D1-U2`. |
| `1B-13` | `ONEC` | `lecon_activite_structure.html:610-613` | Section `#step2` (`التحليل المنهجي`), Onglet 2 | Passe directement à l'explication causale (`الحرارة المرتفعة تكسر الروابط الضعيفة...`) sans observation/analyse neutre préalable. | Ajouter 1 phrase descriptive (`تحليل`) avant le `تفسير`. |
| `1B-14` | `COHERENCE` | `lecon_activite_structure.html:730-759` | `const codons = ['AUG','CGA','UUC','GAU','UAA']` | JS mort de transcription copié-collé dans une leçon sur les enzymes. | Supprimer ce script inutilisé. |
| `1B-15` | `COHERENCE` | `phase4_chapitres_7_8.html:532` | `onclick="simPh('acid')">🔴 وسط حامضي قوي (pH < pH optimum)</button>` | `<` brut non échappé (déjà relevé en `1A-07`). | Remplacer `<` par `&lt;`. |
| `1B-16` | `COHERENCE` | `phase4_chapitres_7_8.html:571,836,853` | Titre `#ch8`: `وحركية التفاعل الإنزيمي` · `:836`: `الأحماض` · `:853`: `طاقتها` | Absence de courbe `Vi=f([S])`/`Vmax`/inhibiteurs malgré le titre ; wording imprécis (`الأحماض` au lieu de `الأحماض الأمينية`). | Ajuster le titre ou ajouter un lien vers `d1-u3-l1-enzyme` ; corriger `:836` et `:853`. |
| `1B-17` | `CRITIQUE-SCIENTIFIQUE` | `phase5_chapitres_9_10.html:548` | Titre `#ch10` : `نظام الزمر الدموية ABO والعامل الريزوسي Rh` | Omission majeure : le corps du cours ne traite **pas** du facteur Rh (gène chr. 1, allèle D, anti-D acquis). | Ajouter la section `Rh` ou retirer `العامل الريزوسي Rh` du titre. |
| `1B-18` | `ONEC` | `phase5_chapitres_9_10.html:483-496,656-667` | Sections `التحليل المنهجي` | Présentent directement l'explication génétique/moléculaire sans étape d'observation neutre. | Séparer explicitement `تحليل` / `تفسير` / `استنتاج`. |
| `1B-19` | `COHERENCE` | `phase6_chapitres_11_12.html:429` | `التحليل المنهجي للرحلان الكهربائي لمصل الدم` | Aucune courbe d'électrophorèse sérique n'apparaît dans `#ch11`. | Ajouter le graphique/tableau ou corriger le titre de section. |
| `1B-20` | `CRITIQUE-SCIENTIFIQUE` | `phase7_chapitres_13_14.html:623` | `يهاجم فيروس السيدا (VIH) حصرياً الخلايا اللمفاوية التائية المساعدة LT4` | Faux : `VIH` cible `LT4` **ET les macrophages / cellules dendritiques** porteurs de `CD4` (pas *exclusivement* `LT4`). | Remplacer `حصرياً` par `بشكل رئيسي` et citer `البلعميات الكبيرة (CD4)`. |
| `1B-21` | `CRITIQUE-SCIENTIFIQUE` | `phase7_chapitres_13_14.html:845` | `تُدعى هذه الظاهرة الانتقاء الذاتي أو Sélection clonale` | Confusion conceptuelle : dans le **thymus**, il s'agit de la **sélection thymique / tolérance centrale** (compétence immunitaire), pas de la *sélection clonale* périphérique induite par l'antigène. | Corriger en `الانتقاء التوتّري / الكفاءة المناعية (Sélection thymique)` et déplacer hors de `simCoop('sida')`. |
| `1B-22` | `COHERENCE` | `phase7_chapitres_13_14.html:776,786,802,848` | `D1-U4`, `تحقّق آلي داخلي: 12/12`, `التحفيز الهرموني`, `بغيب` | Tag interne + note QA exposés ; `IL-2` est une cytokine (paracrine/autocrine), pas une hormone ; faute `بغيب` → `بغياب` ; image 404 (`1A-02`). | Nettoyer les métadonnées, corriger `هرموني` → `سيتوكيني/خلوي` et restaurer le WebP. |
| `1B-23` | `CRITIQUE-SCIENTIFIQUE` | `phase8_chapitres_15_16.html:483` | SVG text : `غني بـ K⁺ سالب` | Formule scientifiquement ambiguë (`K⁺` est un cation positif ; c'est le *milieu interne* qui est électronégatif). | Écrire `غني بـ K⁺ (وسط داخلي سالب)`. |
| `1B-24` | `COHERENCE` | `phase8_chapitres_15_16.html:567,752` | `Seuil > -50 mV` · `فيموت الليف ويزول الكمون` | Seuil doit être `≥ -50 mV` ; expression dramatique pour DNP. | Corriger en `≥ -50 mV` et `يزول الاستقطاب ويتوقف نشاط الليف`. |
| `1B-25` | `ONEC` | `phase8_chapitres_15_16.html:429,493,575,656` | `التحليل المنهجي...` | Présente directement `التفسير الأيوني` sans phase descriptive neutre. | Séparer `تحليل` et `تفسير`. |
| `1B-26` | `CRITIQUE-SCIENTIFIQUE` | `phase9_chapitres_17_18.html:643-647` | SVG `مقارنة الكمون التنبيهي PPSE والكمون التثبيطي PPSI` | **Double erreur grave de tracé :** (1) le `PPSE` culmine à **`+30 mV`** (amplitude d'un **PA**, non d'un `PPSE` !) ; (2) le `PPSI` monte **jusqu'au seuil `-50 mV`** avant de redescendre. | Redessiner : `PPSE` = légère dépolarisation sous `-50 mV` (ex. `-60 mV`) ; `PPSI` = hyperpolarisation directe sous `-70 mV` (ex. `-78 mV`). |
| `1B-27` | `ONEC` | `phase9_chapitres_17_18.html:429,581` | `التحليل المنهجي...` | Mélange `تحليل` et `تفسير` dès le corps du texte. | Séparer explicitement les deux verbes ONEC. |
| `1B-28` | `CRITIQUE-SCIENTIFIQUE` | `phase10_chapitres_19_20.html:779` | `دخول شوارد الصوديوم يولد كمون عمل في غشاء الخلية بعد المشبكية` | Imprécision : l'entrée de `Na⁺` par les canaux chimio-dépendants génère un **`PPSE`**, qui ne déclenche un `PA` que si la sommation atteint `-50 mV`. | Remplacer `كمون عمل` par `كمون بعد مشبكي تنبيهي (PPSE)`. |
| `1B-29` | `COHERENCE` | `phase10_chapitres_19_20.html:743-783` | `#zone-synthese` (U5 + `schema_synthese_nerf_U5.webp` 404) hors `.chapter-view` | Contamination inter-unités : les élèves lisant **`#ch20` (Photosynthèse, D2-U1)** voient la synthèse **U5 Système nerveux** et un schéma synaptique ! | Déplacer `#zone-synthese` à l'intérieur de `#ch19` et restaurer l'image (`1A-03`). |
| `1B-30` | `COHERENCE` | `phase10_chapitres_19_20.html:749,782` | `الوحدة: U5` · `(تحقّق آلي داخلي)` | Tag interne et note de pipeline QA exposés à l'élève. | Supprimer ces mentions techniques. |
| `1B-31` | `ONEC` | `phase10_chapitres_19_20.html:431,581` | `التحليل المنهجي...` | Passe directement aux mécanismes explicatifs sans analyse descriptive neutre. | Séparer `تحليل` / `تفسير`. |
| `1B-32` | `COHERENCE` | `phase2` à `phase10` *(9 fichiers)* | `scrollToStep()` & `updateBadges()` codent `'ch1'` / `'ch2'` en dur | **Bug JS transversal :** sur `phase2`, `phase3`, `phase4`, `phase5`, `phase6`, `phase7`, `phase8`, `phase9`, `phase10`, les vrais IDs sont `ch3..ch20` → `TypeError` au clic sur le sommaire et badges QCM inactifs. | Remplacer `'ch1'`/`'ch2'` par les vrais IDs de chapitre (ou détecter dynamiquement `.chapter-view.active`). |
| `1B-33` | `COHERENCE` | `phase1..phase10` *(12 fichiers)* | `25 دقيقة` (ou `20 دقيقة بدون معلم`) dans les en-têtes | Durée perçue comme décourageante sur mobile (en particulier dans les 2 fichiers `lecon_*.html` et les 10 `phase*.html`). | Alléger ou remplacer par une indication courte (`5–8 دقائق للمراجعة المركّزة`). |

---

## 3. Audit des scripts audio `texteAr` (`u1..u5`)

### 3.1. `src/data/audioLecons.ts` (28 entrées `u1..u5` lues intégralement)

L'ensemble des 28 scripts `u1..u5` est **scientifiquement très propre** et déjà nettement mieux formulé que les HTML (ex. `phase1_chapitres_1_2` qualifie bien `أغلب الإشعاع`, `phase6_chapitres_11_12_2` récuse explicitement que l'anticorps tue l'antigène, `phase8..10` distinguent bien canaux voltage-dépendants vs chimio-dépendants, `PPSE`/`PPSI`, et action présynaptique de la morphine). **Aucune** occurrence de `هذا يدل على`, `ربما`, « الإنزيم يموت », « الجسم المضاد يقتل » ou `المستكشف / المُرشد`.

| ID | Sévérité | Fichier:ligne | Constat exact | Impact MP3 |
| --- | --- | --- | --- | --- |
| `1B-AUD-01` | `COHERENCE` | `src/data/audioLecons.ts:310-321` (`immunity_hiv_aids`) | Dit : `يهاجم هذا الفيروس اللمفاويات التائية أربعة بالتحديد` — simplification légère (omet les **macrophages** et cellules dendritiques porteurs de `CD4`). | Optionnel (texte seul suffit si précision pédagogique ajoutée à l'écrit, sinon régénération ciblée). |
| `1B-AUD-02` | `COHERENCE` | `src/data/audioLecons.ts:212-223` (`phase5_chapitres_9_10_2`) | Ne mentionne que `ABO` (pas `Rh`), ce qui est acceptable mais à signaler face au titre HTML `#ch10` qui promettait `Rh`. | Pas de régénération nécessaire. |
| `1B-AUD-03` | `COHERENCE` | `src/data/audioLecons.ts:127-138` (`phase3_chapitres_5_6_2`) | Utilise `يتغيّر شكل الموقع الفعّال ليتكامل معها، وهو التوافق المحرَّض` — **conforme ✅**, aucune allusion rigide clé-serrure. | Aucun (RAS). |

### 3.2. `src/data/audioMourchid.ts` (5 entrées `u1..u5` lues intégralement)

Le contenu scientifique des 5 `texteAr` (`audio-mourchid-u1` à `audio-mourchid-u5`) est **exact** (brin transcrit / ARNm, expérience d'Anfinsen / drépanocytose, ajustement induit, double reconnaissance / IL-2 / anti-mythe anticorps, pompe `Na⁺/K⁺` / exocytose `Ca²⁺` / morphine).

| ID | Sévérité | Fichier:ligne | Citation exacte | Pourquoi gênant | Régénération MP3 ? |
| --- | --- | --- | --- | --- | :---: |
| `1B-AUD-04` | `COHERENCE` | `src/data/audioMourchid.ts:39,52,65,78,91` | `titreAr: 'ملخّص المستكشف: الوحدة 1..5 — ...'` | Mention de l'ancien branding `المستكشف` dans les titres affichés des 5 capsules (absente du `texteAr` parlé lui-même). | **Non** — texte affiché uniquement (`titreAr`). |

---

## 4. Confirmation de lecture seule
- **0 modification** effectuée dans `src/` ou `public/`.
- Seul fichier créé dans cette passe : `docs/audit-pass1/1B-scientifique-d1.md`.
