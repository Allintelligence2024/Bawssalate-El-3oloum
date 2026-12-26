# Inventaire Complet Read-Only des Documents Visuels (SVG / WebP / PNG / Graphes / Tableaux)

- **Date :** 2026-12-25
- **Périmètre :** lecture seule absolue sur `src/` et `public/`.
- **Assets sur disque (`public/`) :** `.html`: **38** · `.js`: **1** · `.json`: **2** · `.mp3`: **64** · `.png`: **1** · `.svg`: **1** · `.webmanifest`: **1** · `.webp`: **246**
- **Fichiers image `< 1 Ko` sur disque :** **0**
- **Composants SVG dédiés inspectés :** **11**

## 1. Tableau de synthèse globale

| Module / Fichier | Total items | 🟢 OK | 🟡 Suspect/Faible | 🔴 Manquant | ⚪ Texte pur | % Couverture réelle (`OK / (OK+Suspect+Manquant)`) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Bac Officiels (exercices) | 90 | 90 | 0 | 0 | 0 | 100.0% |
| FIGURES_SUJETS (détail) | 147 | 147 | 0 | 0 | 0 | 100.0% |
| Illustrations Leçons | 86 | 86 | 0 | 0 | 0 | 100.0% |
| Schémas SVT | 52 | 52 | 0 | 0 | 0 | 100.0% |
| Mindmap Infographies | 58 | 58 | 0 | 0 | 0 | 100.0% |
| Ateliers Cartes SVG | 30 | 30 | 0 | 0 | 0 | 100.0% |
| Exercices Ultimes | 6 | 6 | 0 | 0 | 0 | 100.0% |
| Enquêtes Bac | 5 | 5 | 0 | 0 | 0 | 100.0% |
| Enquêtes Bac (Micro-épreuves) | 6 | 0 | 0 | 0 | 6 | N/A (texte pur) |
| Textes Scientifiques (Banque) | 18 | 0 | 0 | 0 | 18 | N/A (texte pur) |
| Méthodo S01 (DEFIS_SANAD) | 110 | 0 | 0 | 0 | 110 | N/A (texte pur) |
| Méthodo S01 (DEFIS_POCHES_V2) | 3 | 0 | 0 | 0 | 3 | N/A (texte pur) |
| Méthodo S02 (GRAPH_DEFIS) | 3 | 3 | 0 | 0 | 0 | 100.0% |
| Méthodo S03 (ENQUETE_DEFIS) | 3 | 0 | 3 | 0 | 0 | 0.0% |
| Méthodo S03 (DEFIS_PREUVE_DOC) | 11 | 0 | 11 | 0 | 0 | 0.0% |
| Méthodo S04 (DEFIS_SYNTHESE) | 100 | 100 | 0 | 0 | 0 | 100.0% |
| Méthodo S04 Legacy (DEFIS_TEXTE_SCHEMA_V2) | 3 | 1 | 0 | 0 | 2 | 100.0% |
| Banque d’unités (BANQUE_UNITES) | 99 | 31 | 30 | 0 | 38 | 50.8% |
| Chaînes de mécanismes | 11 | 11 | 0 | 0 | 0 | 100.0% |
| Leçons officielles (programme) | 55 | 55 | 0 | 0 | 0 | 100.0% |
| **TOTAL** | **896** | **675** | **44** | **0** | **177** | **93.9%** |

### Inventaire des composants SVG dédiés

| Composant | Lignes | Primitives graphiques | Balises `<text>` |
| --- | :---: | :---: | :---: |
| `src/components/FigureSujet.tsx` | 605 | 57 | 43 |
| `src/components/SchemasBacOfficiels.tsx` | 1408 | 298 | 256 |
| `src/components/SchemasBacOfficielsSuite.tsx` | 363 | 21 | 21 |
| `src/components/SchemasUltimesSvg.tsx` | 540 | 130 | 98 |
| `src/components/CarteAtelierSvg.tsx` | 1449 | 64 | 27 |
| `src/components/SchemaALegender.tsx` | 174 | 1 | 2 |
| `src/components/SchemaAnnote.tsx` | 229 | 0 | 0 |
| `src/components/bac/FigureBac.tsx` | 108 | 0 | 0 |
| `src/components/methodologie/CourbeInteractive.tsx` | 178 | 8 | 5 |
| `src/components/methodologie/EtapeSchemaBilan.tsx` | 315 | 0 | 0 |
| `src/components/flashcards/GrowingTreeSvg.tsx` | 74 | 32 | 0 |

## 2. Liens morts / fichiers cassés

**0 lien mort détecté** sur `public/` (`illustrationsLecons`, `schemasSvt`, `mindmapInfographies`, références `/lecons/`, `/mindmap/`, `/assets/`, `/bac/`, `/icons/`).

## 3. Liste exhaustive des 🔴 MANQUANT (0) et 🟡 SUSPECT / FAIBLE (44)

### Méthodo S03 (ENQUETE_DEFIS) (3)

| ID | Unité | Fichier source | Statut | Type de visuel nécessaire | Extrait court |
| --- | :---: | --- | :---: | --- | --- |
| `enquete-tetracycline` | `u1` | `src/data/methodologie/academie8Min.ts` | 🟡 SUSPECT | Figure Bac | بكتيريا شاهدة: نسبة ARNm = 100% · نسبة تركيب البروتين = 100% / مع التتراسيك |
| `enquete-atv` | `u4` | `src/data/methodologie/academie8Min.ts` | 🟡 SUSPECT | Figure Bac | في الدم: Anti-Aβ يزيل صفائح Aβ من 100% إلى 0%. أمّا في المخ: تشكّل المعقّدا |
| `enquete-ache` | `u5` | `src/data/methodologie/academie8Min.ts` | 🟡 SUSPECT | Enregistrement nerveux | حالة شاهدة: تواتر كمونات عمل عابر ← تقلّص ثمّ استرخاء / مع المبيد: تواتر مس |

### Méthodo S03 (DEFIS_PREUVE_DOC) (11)

| ID | Unité | Fichier source | Statut | Type de visuel nécessaire | Extrait court |
| --- | :---: | --- | :---: | --- | --- |
| `pd-u1-rifampicine` | `u1` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Schéma bio-géo | في البكتيريا الشاهدة تبلغ نسبة تركيب البروتين 100% ونسبة تركيب ARNm أيضًا 1 |
| `pd-u10-gutenberg` | `u10` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Courbe | عند عمق 2900 km تنخفض فجأةً سرعة الموجات P من 13.7 إلى 8.1 km/s وتختفي المو |
| `pd-u11-ophiolite` | `u11` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Figure Bac | في قمم السلسلة الجبلية تظهر صخور الأفيوليت المرتّبة (بيريدوتيت، غابرو، بازل |
| `pd-u2-hbs` | `u2` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Courbe | عند استبدال حمض الغلوتاميك القطبي بالفالين الكاره للماء في الموضع السادس لل |
| `pd-u3-inhibiteur` | `u3` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Courbe | في غياب المركّب (X) تبلغ السرعة القصوى للإنزيم 120 و.إ. بوجود المركّب (X) ت |
| `pd-u4-pd1` | `u4` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Figure Bac | في زرع الخلايا LTc مع خلايا سرطانية حاملة لـ PD-L1 تنخفض نسبة تدمير الورم إ |
| `pd-u5-gaba` | `u5` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Enregistrement nerveux | قبل حقن GABA يبقى كمون الغشاء بعد المشبكي ثابتًا عند −70 mV. مباشرةً بعد حق |
| `pd-u6-dcmu` | `u6` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Courbe | في معلّق صانعات خضراء مضاء تتناقص سرعة انطلاق O₂ من 190 إلى 8 µmol·L⁻¹ بعد  |
| `pd-u7-cyanure` | `u7` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Courbe | في معلّق ميتوكوندريات معزولة بوجود البيروفات وADP وPi ينخفض تركيز O₂ بسرعة  |
| `pd-u8-bilan-energetique` | `u8` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Figure Bac | في وجود O₂ تهدم الخلية مولًا واحدًا من الغلوكوز كليًا إلى CO₂ وماء فتنتج 38 |
| `pd-u9-dorsale` | `u9` | `src/data/methodologie/preuveDocDefis.ts` | 🟡 SUSPECT | Figure Bac | يسجّل مقياس المغناطيسية على جانبي محور الظهرة المحيطية شرائط متناظرة من الش |

### Banque d’unités (BANQUE_UNITES) (30)

| ID | Unité | Fichier source | Statut | Type de visuel nécessaire | Extrait court |
| --- | :---: | --- | :---: | --- | --- |
| `u1-rifampicine-transcription` | `u1` | `src/data/methodologie/banque/u1.ts` | 🟡 SUSPECT | Figure Bac | لماذا ينخفض كلٌّ من الـ ARNm والبروتين مع الريفامبيسين عند البكتيريا؟ |
| `u1-stop-mutation` | `u1` | `src/data/methodologie/banque/u1.ts` | 🟡 SUSPECT | Figure Bac | كيف تسبّب طفرة نقطية إنتاج بروتين قصير غير وظيفي رغم سلامة طول الـ ARNm؟ |
| `u10-eclogite-slab-pull` | `u10` | `src/data/methodologie/banque/u10.ts` | 🟡 SUSPECT | Figure Bac | لماذا تزداد كثافة الصفيحة المحيطية فتغوص في البرنس؟ |
| `u10-magmatisme-subduction` | `u10` | `src/data/methodologie/banque/u10.ts` | 🟡 SUSPECT | Figure Bac | كيف ينصهر برنس الصفيحة الطافية جزئيًا في منطقة الغوص رغم أنّ حرارته أقلّ من |
| `u10-tectonic-balance-size` | `u10` | `src/data/methodologie/banque/u10.ts` | 🟡 SUSPECT | Figure Bac | لماذا تبقى أبعاد الكرة الأرضية ثابتة رغم تشكّل قشرة محيطية جديدة؟ |
| `u11-conduction-convection` | `u11` | `src/data/methodologie/banque/u11.ts` | 🟡 SUSPECT | Figure Bac | لماذا لا يكفي التوصيل الحراري لنقل حرارة البرنس نحو السطح؟ |
| `u11-convection-plaques` | `u11` | `src/data/methodologie/banque/u11.ts` | 🟡 SUSPECT | Schéma bio-géo | كيف تتحوّل الطاقة الحرارية الداخلية للأرض إلى حركة مستمرّة للصفائح الليتوسف |
| `u11-tomographie-convection` | `u11` | `src/data/methodologie/banque/u11.ts` | 🟡 SUSPECT | Courbe | كيف يؤكد التصوير المقطعي الزلزالي وجود تيارات الحمل في البرنس؟ |
| `u2-cysteine-serine-pont` | `u2` | `src/data/methodologie/banque/u2.ts` | 🟡 SUSPECT | Schéma bio-géo | لماذا يفقد بروتين كامل الطول نشاطه تمامًا بعد استبدال سيستئين واحد بسيرين؟ |
| `u2-hbs-drepanocytose` | `u2` | `src/data/methodologie/banque/u2.ts` | 🟡 SUSPECT | Figure Bac | كيف يؤدّي استبدال حمض أميني واحد في الهيموغلوبين إلى تشوّه الكريات الحمراء؟ |
| `u2-ph-liaisons-ioniques` | `u2` | `src/data/methodologie/banque/u2.ts` | 🟡 SUSPECT | Schéma bio-géo | لماذا يفقد بروتينٌ سليمُ السلسلة الأولية نشاطه عند pH = 2؟ |
| `u3-inhibiteur-competitif` | `u3` | `src/data/methodologie/banque/u3.ts` | 🟡 SUSPECT | Figure Bac | كيف يُلغي رفع تركيز الركيزة [S] تأثير المثبّط (M) على سرعة التفاعل الإنزيمي |
| `u3-inhibiteur-noncompetitif` | `u3` | `src/data/methodologie/banque/u3.ts` | 🟡 SUSPECT | Figure Bac | لماذا تبقى السرعة منخفضة حتى عند تراكيز عالية جدًا من الركيزة بوجود المثبّط |
| `u3-mutation-site-catalytique` | `u3` | `src/data/methodologie/banque/u3.ts` | 🟡 SUSPECT | Courbe | لماذا يتشكّل معقّد ES بشكل عادي بينما سرعة ظهور الناتج P تساوي صفرًا؟ |
| `u4-anti-pd1-cancer` | `u4` | `src/data/methodologie/banque/u4.ts` | 🟡 SUSPECT | Figure Bac | كيف يُعيد حجب PD-1 نشاط LTc ضدّ الخلايا السرطانية؟ |
| `u4-marbrook-cooperation` | `u4` | `src/data/methodologie/banque/u4.ts` | 🟡 SUSPECT | Figure Bac | كيف تتعاون LT4 وLB لإنتاج الأجسام المضادة رغم فصلهما بغشاء نفوذ؟ |
| `u5-cocaine-dopamine` | `u5` | `src/data/methodologie/banque/u5.ts` | 🟡 SUSPECT | Enregistrement nerveux | كيف يزيد الكوكايين مدّة الإحساس بالنشوة في المشبك الدوباميني؟ |
| `u5-integration-gaba` | `u5` | `src/data/methodologie/banque/u5.ts` | 🟡 SUSPECT | Enregistrement nerveux | كيف يمنع تنبيه العصبون المثبّط (N2) توليد كمون عمل رغم تنبيه العصبون المنبّ |
| `u6-couplage-nadp` | `u6` | `src/data/methodologie/banque/u6.ts` | 🟡 SUSPECT | Figure Bac | كيف يؤدّي غياب CO₂ إلى توقّف انطلاق O₂ رغم توفّر الضوء والماء؟ |
| `u6-dcmu-psii-bloque` | `u6` | `src/data/methodologie/banque/u6.ts` | 🟡 SUSPECT | Figure Bac | كيف يوقف DCMU انطلاق O₂ وإنتاج NADPH, H⁺ في الضوء؟ |
| `u6-jagendorf-atp-obscurite` | `u6` | `src/data/methodologie/banque/u6.ts` | 🟡 SUSPECT | Courbe | ما الشرط المباشر لتركيب ATP في الصانعة الخضراء وفق تجربة ياغندورف؟ |
| `u7-cyanure-mitochondrie` | `u7` | `src/data/methodologie/banque/u7.ts` | 🟡 SUSPECT | Figure Bac | كيف يوقف سمّ السيانور (CN⁻) إنتاج الـ ATP رغم توفّر O₂ وحمض البيروفيك؟ |
| `u7-dnp-decouplant` | `u7` | `src/data/methodologie/banque/u7.ts` | 🟡 SUSPECT | Figure Bac | لماذا يستمر استهلاك O₂ في الميتوكوندري مع انعدام تركيب ATP بوجود DNP؟ |
| `u7-oligomycine-atp-synthase` | `u7` | `src/data/methodologie/banque/u7.ts` | 🟡 SUSPECT | Figure Bac | لماذا يتناقص استهلاك O₂ أيضًا عند إغلاق قناة ATP سنتاز بالأوليغوميسين؟ |
| `u8-atp-hydrolyse-biosynthese` | `u8` | `src/data/methodologie/banque/u8.ts` | 🟡 SUSPECT | Figure Bac | كيف تسمح إماهة ATP باستمرار تركيب البروتين في الخلية؟ |
| `u8-atp-intermediaire` | `u8` | `src/data/methodologie/banque/u8.ts` | 🟡 SUSPECT | Figure Bac | كيف يؤكّد تثبيط تركيب الـ ATP أنّ الميتوكوندري والصانعة لا تغذّيان النشاطات |
| `u8-atp-synthase-commune` | `u8` | `src/data/methodologie/banque/u8.ts` | 🟡 SUSPECT | Figure Bac | ما أوجه التشابه الوظيفي في تركيب ATP بين الصانعة الخضراء والميتوكوندري؟ |
| `u9-dorsale-magnetisme` | `u9` | `src/data/methodologie/banque/u9.ts` | 🟡 SUSPECT | Figure Bac | كيف تثبت دراسة قاع المحيط الأطلسي حدوث توسّع مستمرّ لقاع المحيط وتباعد القا |
| `u9-lvz-lithosphere` | `u9` | `src/data/methodologie/banque/u9.ts` | 🟡 SUSPECT | Courbe | كيف يسمح اكتشاف LVZ بتحديد الحدّ السفلي لليتوسفير؟ |
| `u9-paleomag-apparent-pole` | `u9` | `src/data/methodologie/banque/u9.ts` | 🟡 SUSPECT | Figure Bac | كيف يفسّر اختلاف مساري القطب الظاهري المسجَّلين في قارتين؟ |

## 4. Liste compacte des 🟢 OK (675)

- **Bac Officiels (exercices) (90)** — Types: `Figure Bac (courbe) · 1 fig.`: 10, `Figure Bac (schema+courbe) · 3 fig.`: 7, `Figure Bac (schema) · 1 fig.`: 7, `Figure Bac (colonnes) · 1 fig.`: 5, `Figure Bac (tableau) · 2 fig.`: 4, `Figure Bac (tableau) · 1 fig.`: 4 · Unités: `u1`:15, `u10`:1, `u2`:4, `u3`:12, `u4`:20, `u5`:16, `u6`:12, `u7`:7, `u8`:1, `u9`:2
- **FIGURES_SUJETS (détail) (147)** — Types: `SVG composant (schema)`: 55, `Graphe données (courbe, 2 série(s), 12 pts)`: 14, `Tableau (3 lignes)`: 13, `Tableau (4 lignes)`: 9, `SVG composant (colonnes)`: 9, `Tableau (2 lignes)`: 8 · Unités: `2013-1`:5, `2013-2`:5, `2014-1`:5, `2014-2`:4, `2015-1`:4, `2015-2`:4, `2016-1`:5, `2016-2`:5, `2017-1`:5, `2017-2`:4, `2017x-1`:4, `2017x-2`:4
- **Illustrations Leçons (86)** — Types: `WebP annoté (6 annot., 19 Ko)`: 4, `WebP (33 Ko)`: 3, `WebP annoté (6 annot., 10 Ko)`: 3, `WebP (21 Ko)`: 2, `WebP (58 Ko)`: 2, `WebP (60 Ko)`: 2 · Unités: `u1`:8, `u10`:5, `u11`:11, `u2`:10, `u3`:9, `u4`:12, `u5`:5, `u6`:11, `u7`:5, `u8`:3, `u9`:7
- **Schémas SVT (52)** — Types: `WebP annoté (6 annot., 19 Ko)`: 4, `WebP annoté (6 annot., 10 Ko)`: 3, `WebP annoté (7 annot., 15 Ko)`: 2, `WebP annoté (6 annot., 14 Ko)`: 2, `WebP annoté (6 annot., 17 Ko)`: 2, `WebP annoté (6 annot., 35 Ko)`: 2 · Unités: `u1`:6, `u10`:5, `u11`:6, `u2`:5, `u3`:6, `u4`:10, `u5`:5, `u6`:2, `u7`:3, `u8`:1, `u9`:3
- **Mindmap Infographies (58)** — Types: `WebP (35 Ko)`: 7, `WebP (28 Ko)`: 6, `WebP (32 Ko)`: 6, `WebP (25 Ko)`: 5, `WebP (24 Ko)`: 5, `WebP (26 Ko)`: 5 · Unités: `u1`:5, `u10`:3, `u11`:7, `u2`:4, `u3`:6, `u4`:9, `u5`:5, `u6`:7, `u7`:5, `u8`:2, `u9`:5
- **Ateliers Cartes SVG (30)** — Types: `Schéma interactif (5 nœuds, 3 liens, 2 zones)`: 13, `Schéma interactif (5 nœuds, 3 liens, 3 zones)`: 8, `Schéma interactif (6 nœuds, 3 liens, 2 zones)`: 8, `Schéma interactif (5 nœuds, 3 liens, 0 zones)`: 1 · Unités: `u1`:4, `u10`:1, `u11`:2, `u2`:3, `u3`:3, `u4`:5, `u5`:5, `u6`:3, `u7`:2, `u8`:1, `u9`:1
- **Exercices Ultimes (6)** — Types: `SVG composant (2 doc(s))`: 6 · Unités: `u1`:1, `u11`:1, `u3`:1, `u4`:1, `u5`:1, `u6`:1
- **Enquêtes Bac (5)** — Types: `Graphe/Tableau données (doc1=texte, doc2=texte)`: 5 · Unités: `u1`:1, `u3`:1, `u4`:1, `u5`:1, `u6`:1
- **Méthodo S02 (GRAPH_DEFIS) (3)** — Types: `Graphe données (courbe)`: 1, `Graphe données (barres)`: 1, `Graphe données (double)`: 1 · Unités: `u5`:1, `u6`:1, `u7`:1
- **Méthodo S04 (DEFIS_SYNTHESE) (100)** — Types: `Schéma interactif (parallel, 9 boîtes)`: 58, `Schéma interactif (compartments, 8 boîtes)`: 42 · Unités: `u1`:10, `u10`:6, `u11`:7, `u2`:10, `u3`:10, `u4`:12, `u5`:12, `u6`:10, `u7`:9, `u8`:6, `u9`:8
- **Méthodo S04 Legacy (DEFIS_TEXTE_SCHEMA_V2) (1)** — Types: `Schéma interactif`: 1 · Unités: `u6`:1
- **Banque d’unités (BANQUE_UNITES) (31)** — Types: `Graphe données (squelette)`: 31 · Unités: `u1`:3, `u10`:3, `u11`:3, `u2`:3, `u3`:3, `u4`:3, `u5`:2, `u6`:2, `u7`:3, `u8`:3, `u9`:3
- **Chaînes de mécanismes (11)** — Types: `Schéma interactif (4 étapes)`: 11 · Unités: `u1`:1, `u10`:1, `u11`:1, `u2`:1, `u3`:1, `u4`:1, `u5`:1, `u6`:1, `u7`:1, `u8`:1, `u9`:1
- **Leçons officielles (programme) (55)** — Types: `WebP (illustrationsLecons)`: 55 · Unités: `u1`:5, `u10`:3, `u11`:5, `u2`:4, `u3`:6, `u4`:8, `u5`:5, `u6`:7, `u7`:5, `u8`:2, `u9`:5

## 5. Recommandation de découpage en vagues (sans rien coder)

1. **Vague P0 — Sujets de Bac officiels (`Bac Officiels (exercices)`) :** compléter prioritairement les exercices 🔴 `MANQUANT` (notamment `2023–2026`, puis `2017–2022`, puis `2013–2016`), regroupés par type (`Courbe`, `Tableau`, `Électrophorèse`, `Enregistrement nerveux`, `Schéma bio-géo`).
2. **Vague P1 — Méthodologie Station 03 & Banque `stylo` :** enrichir les `ENQUETE_DEFIS` (3), `DEFIS_PREUVE_DOC` (11) et les cartes `stylo` de `BANQUE_UNITES` qui reposent actuellement sur du texte plat `docA`/`docB` (🟡 `SUSPECT`) avec des mini-graphes/tableaux structurés comme Station 02. *(Station 04 `DEFIS_SYNTHESE` est déjà à **100/100 🟢 OK**.)*
3. **Vague P2 — Revue qualitative des assets existants :** `Illustrations Leçons` (86 WebP), `Schémas SVT` (52 WebP annotés) et `Mindmap Infographies` (58 WebP) sont **100 % présents sur disque (> 1 Ko, 0 lien mort)** ; aucun manque technique, uniquement validation pédagogique enseignant si nécessaire.
