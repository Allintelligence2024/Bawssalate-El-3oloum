# Plan Page 3 — `الباك والمنهجية` (Bac & Minhadjiya)

Date : 2026-12-06  
Composants principaux : `src/components/Tadarobati.tsx`, `src/components/SujetsOfficiels.tsx`, `src/components/BaniTexteScientifique.tsx`, `src/components/ExamenReadiness.tsx`, `src/components/ExercicesUltimes.tsx`, `src/components/Methodologie.tsx`, `src/components/LaboratoireCuriosite.tsx`, `src/components/SchemaALegender.tsx`, `src/utils/analyseTexteScientifique.ts`, `src/utils/readinessEngine.ts`.  
Promesse de la page : **« C'est ici que je passe de "j'ai compris le cours" (9/20) à "j'écris comme le barème officiel" (16+/20), sans me perdre dans 14 boutons. »**

---

## 1. Ce qui marche déjà bien (À préserver et sublimer)
- **`مواضيع البكالوريا الرسمية (30 sujets, 2013–2026)`** avec `منهجية البوصلة` en 4 étapes (`فكّ التعليمة → الدليل → ابنِ جوابك → صحّح كأستاذ 0/1/2`) + mode `محاكاة 4 سا 30 د`. C'est le **cœur de valeur #1** de toute l'app.
- **`مختبر الفضول التفاعلي (22 expériences)`** : manipuler un curseur et voir la courbe changer en direct crée un vrai « déclic » visuel que YouTube ne peut pas offrir.
- **`باني النص العلمي (5 ن)`** : adresse directement les 5 points les plus rentables de l'épreuve.
- **Guide rapide des verbes scientifiques** (`حلّل / فسّر / استنتج / وضّح`).

## 2. Problèmes détectés lors du test élève (À corriger)
1. **Surcharge massive : ~14 modes qui se chevauchent sur 3 sous-onglets** :
   - Doublon rédaction : `باني النص العلمي` vs `التركيب الحرّ`.
   - Doublon examen : `اختبار جاهزية الباك (/20)` vs `الامتحان التجريبي السريع` vs `محاكاة 4 سا 30 د`.
   - Doublon express (onglet 3) : `كويست اليوم` + `سبرينت 3 د` + `تنشيط 60 ث` + `صيّاد الفخاخ` + `بنك الأسئلة` + `البطاقات الذكية` + `الرسوم والمخطّطات` + `المراجعة المتقاطعة` + `هدف الأسبوع` = 9 entrées dans un seul sous-onglet !
2. **Spoilers visibles par défaut** :
   - Dans `SujetsOfficiels` (ex. 2026 Sujet 1 Ex 2) et `ExamenReadiness` (Rubisco), la légende sous la figure donne toute l'analyse et la conclusion juste au-dessus de la question « حلِّل ».
   - Dans `BaniTexteScientifique`, `دليل البناء خطوة بخطوة` (le plan complet) est déplié par défaut au-dessus de la zone d'écriture.
3. **Correcteur `باني النص العلمي` trop laxiste et buggé (`analyseTexteScientifique.ts`)** :
   - Un texte minimal de 52 mots (sans le froid et avec des trous) obtenait **4,50 / 5**.
   - Valide tout le concept d'ionisation du pH dès que `"pH"` apparaît seul dans le texte.
   - Bug de sous-chaîne : `norm.includes("لان")` détecte `"لان"` à l'intérieur de `"الانزيم"` (après normalisation de `الإِنزيم`) et affiche faussement `"لأنّ"` dans les connecteurs trouvés !
4. **Bugs dans `اختبار جاهزية الباك (/20)` (`readinessEngine.ts`)** :
   - Choisir **Unité 3 seule** sert quand même des questions U6 (Rubisco), U1 (Transcription) et U4 (LTc) dans l'Exercice 2 (`BANQUE_METHODOLOGIE_BAC` n'est pas filtrée par unité).
   - Exercice 3 en Unité 3 affiche 3 figures qui ne correspondent pas aux questions.
   - Exercices 2 & 3 reposent trop sur des QCM à 3 choix dont 2 distracteurs sont trop faciles à éliminer.
5. **Bugs UX & incohérences de navigation/compteurs** :
   - Cliquer « رجوع » depuis `التمارين القصوى` ou `مختبر الفضول` affiche l'ancien nom `رجوع إلى تدريباتي` et réinitialise l'onglet actif sur le 1er sous-onglet (`الورقة والباك`).
   - Compteurs contradictoires : `1 / 6 نصوص مجرّبة` sur la carte alors qu'il y a **18 sujets** dedans ; `0 / 42 تحدّيًا` sur la carte `منهجية البوصلة` contre `0 / 141` à l'intérieur.
   - Noms d'unités tronqués dans `باني النص العلمي` (`النشاط التكتون`, `البنية الداخلي`).
   - Couverture visuelle incomplète : seulement `7 / 30` sujets Bac ont des figures dessinées ; `الرسوم والمخطّطات` (6 schémas) ne couvre ni l'Immunologie ni les Enzymes.

---

## 3. Refonte radicale par la simplicité : de 14 modes → 3 onglets limpides

```
┌───────────────────────────────────────────────────────────┐
│  الباك والمنهجية                                           │
│  [ 1. الباك والورقة ]  [ 2. المنهجية والمختبر ]  [ 3. تثبيت 3 د ]│
└───────────────────────────────────────────────────────────┘

  ONGLET 1 : الباك والورقة (3 cartes — zéro doublon)
  ├── ★ مواضيع البكالوريا الرسمية (30 موضوعًا · 2013–2026)
  │     [ ابدأ بمنهجية البوصلة ← ]   [ محاكاة 4 سا 30 د ]
  ├── ✍️ باني النص العلمي والتحرير (5 ن · 18 موضوعًا)
  │     (absorbe « التركيب الحرّ » comme mode interne)
  └── 🎯 اختبار جاهزية الباك (/20)
        (absorbe « الامتحان التجريبي السريع » · filtré par unité)

  ONGLET 2 : المنهجية والمختبر (3 cartes + mémo verbes)
  ├── ★ منهجية البوصلة — مختبر الإجابة (الأفعال + تركيب الجواب)
  ├── 🧪 مختبر الفضول التفاعلي (22 تجربة بالمنزلقات)
  ├── 📊 الوثائق والرسوم الوظيفية
  │     (regroupe « التمارين القصوى » + « الرسوم والمخطّطات »)
  └── 📋 دليل الأفعال العلمية السريع (3 خطوات + 4 أفعال ذهبية)

  ONGLET 3 : تثبيت سريع 3 د (1 priorité + 1 lanceur + 2 outils)
  ├── ⚠️ أولوية الآن : راجع أخطاءك (si erreurs présentes)
  ├── ⚡ جلسة 3 دقائق ذكية (1 bouton principal — mélange adaptatif
  │     rappel + pièges + verbes, fini le tri entre Kouest/Sprint/60s)
  └── 2 cartes complémentaires :
        • 🎯 صيّاد الفخاخ (صح أم فخّ؟)
        • 🃏 البطاقات الذكية + بنك الأسئلة (accès unifié par unité)
```

---

## 4. Plan d'action concret (Par priorité)

### Lot 1 — Correctifs scientifiques & anti-spoiler (P0)
- [ ] **`utils/analyseTexteScientifique.ts` (Correcteur strict et honnête)** :
  - Corriger la détection des connecteurs logiques : utiliser une détection par **frontière de mot arabe** (`tokens` ou regex délimitée par espaces/ponctuation), jamais `norm.includes(cNorm)` → élimine définitivement le faux positif `"لان"` dans `"الانزيم"`.
  - Durcir les concepts dans `data/textesScientifiques.ts` : ne jamais permettre qu'un symbole isolé comme `"pH"` ou `"T"` valide seul un concept complet ; exiger une co-occurrence (ex. `pH` + `تأين` / `شحنة` / `روابط شاردية` / `تخريب`).
  - Recalibrer la formule de note `/5` : pénaliser clairement les concepts manquants et les textes trop courts (< 80 mots) pour qu'un brouillon de 52 mots reste autour de `2.25–2.75 / 5`.
  - Ajouter une suite de tests unitaires dédiée (dont le cas exact de l'essai de 52 mots + le test `"الإنزيم"` ne doit jamais matcher `"لأنّ"`).
- [ ] **Masquer les spoilers par défaut** :
  - Dans `FigureSujet.tsx` / `SujetsOfficiels.tsx` / `ExamenReadiness.tsx` : ajouter une prop `masquerAnalyse?: boolean` (active par défaut avant soumission) qui n'affiche que le **titre neutre de la figure** (ex. *« الشكل أ: تغيّر نشاط Rubisco بدلالة الزمن »*) et cache la phrase d'interprétation/conclusion jusqu'à la correction.
  - Dans `BaniTexteScientifique.tsx` : replier `دليل البناء خطوة بخطوة` par défaut (bouton `أظهر خطّة المساعدة` à la demande).
- [ ] **Corriger `utils/readinessEngine.ts`** :
  - Tagger chaque question de `BANQUE_METHODOLOGIE_BAC` avec `uniteIds?: string[]` (ou `generique: true`) afin que le mode « وحدة محدّدة » ne serve que des questions génériques de méthodologie + des documents de l'unité choisie.
  - Corriger le mapping `schemaId` / `figureCle` des 4 cas de `BANQUE_RAISONNEMENT_UNITES['u3']` (et auditer `u1..u11`) pour garantir 100 % d'adéquation figure ↔ énoncé.

### Lot 2 — Simplification de `Tadarobati.tsx` & Cohérence UX (P1)
- [ ] **Réduire et fusionner les cartes dans `Tadarobati.tsx`** selon l'architecture cible ci-dessus (3 cartes en Onglet 1, 3 cartes + mémo en Onglet 2, 1 lanceur + 2 outils en Onglet 3).
- [ ] **Mémoriser le sous-onglet actif dans `App.tsx`** (passer `ongletInitial` + `onChangerOnglet` à `Tadarobati`) pour que le bouton retour revienne exactement sur `المنهجية والمختبر` ou `تثبيت سريع`.
- [ ] **Corriger les libellés de retour** : remplacer `رجوع إلى تدريباتي` par `رجوع إلى الباك والمنهجية` dans `ExercicesUltimes.tsx` et `LaboratoireCuriosite.tsx`.
- [ ] **Réconcilier tous les compteurs** :
  - `BaniTexteScientifique` : utiliser `TEXTES_SCIENTIFIQUES.length` (`18`) au lieu de `/ 6` codé en dur.
  - `منهجية البوصلة` : utiliser la même fonction de calcul entre la carte d'entrée et l'en-tête interne (plus d'écart `42` vs `141`).
- [ ] **Corriger les onglets d'unités tronqués dans `BaniTexteScientifique.tsx`** : utiliser des titres courts propres ou un scroll horizontal (`whitespace-nowrap shrink-0`) sans couper les mots arabes (`النشاط التكتون`).
- [ ] **Attribuer les XP / avancement** à la validation d'un texte scientifique dans `BaniTexteScientifique`.

### Lot 3 — « Must Be Liked » & Montée en niveau pédagogique (P2–P3)
- [ ] **Comparaison « Avant → Après » dans `باني النص العلمي`** : surligner en vert les mots-clés trouvés directement dans le texte de l'élève et montrer les 2 phrases exactes à ajouter pour gagner `+1.5 ن` immédiatement.
- [ ] **Bouton flottant « دليل الأفعال »** accessible dans `SujetsOfficiels` et `BaniTexteScientifique` (1 tap pour vérifier ce que demande `حلّل` vs `فسّر` sans quitter sa rédaction).
- [ ] **Rehausser la crédibilité des QCM** dans `ExercicesUltimes` et `ExamenReadiness` : remplacer les distracteurs caricaturaux par de vraies erreurs fréquentes d'élèves (oubli du témoin, confusion corrélation/causalité, oubli des unités).
- [ ] **Enrichir les schémas & figures** :
  - Ajouter 2 schémas prioritaires dans `SchemaALegender` : **Complexe Enzyme-Substrat / Site actif (U3)** et **Réponse immunitaire cellulaire LTc / CMH (U4)**.
  - Prioriser l'ajout de figures SVG sur les sujets Bac 2021–2026 manquants (passer de `7/30` à `15+/30`).

---

## 5. Critères d'acceptation de la page `الباك والمنهجية`
1. Chaque sous-onglet affiche au maximum 3 cartes principales claires, zéro doublon de fonctionnalité.
2. Retour depuis `مختبر الفضول` ou `التمارين القصوى` ramène sur le même sous-onglet avec le libellé `رجوع إلى الباك والمنهجية`.
3. Zéro spoiler visible par défaut dans `مواضيع الباك`, `اختبار الجاهزية (/20)` et `باني النص العلمي`.
4. Le test `/20` en mode Unité 3 ne pose aucune question d'une autre unité et affiche 100 % de figures exactes.
5. Un texte de 52 mots incomplet dans `باني النص العلمي` reçoit une note exigeante et réaliste, sans faux positif `"لأنّ"` ni validation sur `"pH"` seul.
