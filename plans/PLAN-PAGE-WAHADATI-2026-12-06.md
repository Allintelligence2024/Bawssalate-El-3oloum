# Plan Page 2 — `الوحدات` (Wahadati)

Date : 2026-12-06  
Composants principaux : `src/components/Masari.tsx`, `src/components/masari/UnitReelCard.tsx`, `src/components/masari/LessonCardModal.tsx`, `src/components/MicroNoeuds.tsx`, `src/components/LecteurLecon.tsx`, `src/components/IllustrationsLecon.tsx`, `src/components/Mindmap.tsx`, `src/components/CarteMindmapLecon.tsx`.  
Promesse de la page : **« J'arrive directement sur mon chapitre du lycée, je révise une leçon en 5 minutes avec schéma + audio + piège Bac, sans mur de texte ni cadenas absurde. »**

---

## 1. Ce qui marche déjà bien (À préserver)
- Structure officielle complète et rassurante : **3 domaines · 11 unités · 58 leçons**.
- Parcours visuel en courbe (`UnitReelCard`) + barre verticale de saut rapide sur le côté.
- **58 cartes visuelles (`الخريطة الذهنية`)** avec résumé, comparaison et piège Bac — énorme potentiel « coup de cœur » avant un devoir.
- Résumé audio intégré dans les leçons (idéal dans le bus ou le soir fatigué) et schémas numérotés interactifs.

## 2. Problèmes détectés lors du test élève (À corriger)
1. **L'onglet s'ouvre toujours sur l'Unité 1 au lieu de l'unité actuelle du lycée** : même si l'élève a choisi l'Unité 3 (*النشاط الإنزيمي*) à l'onboarding, `Masari.tsx` calcule le domaine/unité de départ depuis `prochainItem(etat)` (= U1) au lieu de `etat.onboarding?.uniteDepart` (= U3). L'élève doit scroller ou ré-ouvrir le menu déroulant.
2. **Bandeaux internes « dev / non vérifié » qui détruisent la confiance** :
   - Dans `IllustrationsLecon.tsx` : *« صور محوّلة إلى WebP، محمّلة عند الحاجة فقط … في انتظار مراجعة أستاذ · لم يُعتمد بعد »*.
   - Dans `CarteMindmapLecon.tsx` (sur toutes les 58 cartes !) : *« نموذج بطاقة بصرية — في انتظار مراجعة أستاذ · لا يُعتمد كمرجع رسمي نهائي »*.
   - Dans `CarteLecon.tsx` : *« ملخّص في انتظار مراجعة أستاذ — استعمله كمنبّه، لا كمرجع »*.
   *(Un élève de Terminale ne révisera jamais son Bac sur une fiche qui lui dit « ne t'y fie pas ».)*
3. **Verrouillage incohérent dans `الخريطة الذهنية`** : les leçons 2 à 5 sont ouvertes dans `الوحدات`, mais leurs boutons sont grisés/verrouillés (`itemVerrouille`) dans `Mindmap.tsx`.
4. **Questions auto-générées absurdes dans l'Étape 2 des leçons (`ثبّت بالتمرين`)** : le moteur prend deux phrases de définition statique et demande *« بعد خطوة: [تعريف الإنزيم]… ماذا يحدث مباشرة في الآلية؟ »*, ce qui paraît robotique et nuit à la crédibilité pédagogique.
5. **Parcours leçon trop découpé** : entre `UnitReelCard` → `LessonCardModal` → `MicroNoeuds` / `LecteurLecon` / `Mindmap`, l'élève a du mal à distinguer *où lire l'essentiel vite* vs *où faire les 6 étapes*.

---

## 3. Architecture cible simplifiée

```
┌───────────────────────────────────────────────────────────┐
│  الوحدات                        [ 🔍 بحث ]  [ 🗺️ البطاقات ] │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ 📍 وحدتك في الليسي: الوحدة 3 · النشاط الإنزيمي [تغيير]│  │
│  └─────────────────────────────────────────────────────┘  │
│  [ التخصّص الوظيفي (5) ] [ الطاقة (2) ] [ التكتونية (4) ]  │
├───────────────────────────────────────────────────────────┤
│  ★ الوحدة 3 · النشاط الإنزيمي  (مثبّتة في الأعلى تلقائيًا) │
│  ثقل الباك: ●●●●● (مهمّة جدًّا) · 0 / 5 دروس              │
│                                                           │
│    ① مفهوم الإنزيم  [🎧 2 د]  [بطاقة بصرية]   [ابدأ ←]   │
│    ② البنية الفراغية والموقع الفعّال           [ابدأ ←]   │
│    ③ تأثير درجة الحرارة                        [ابدأ ←]   │
│    ④ تأثير درجة الحموضة pH                     [ابدأ ←]   │
│    ⑤ التثبيط الإنزيمي                          [ابدأ ←]   │
│    🏁 خلاصة الوحدة + اختبار الفخاخ                        │
└───────────────────────────────────────────────────────────┘
```

### À l'intérieur d'une leçon (Expérience unifiée en 3 temps clairs)
Au lieu d'éparpiller l'élève entre 6 micro-nœuds abstraits et un lecteur long :
1. **افهم بسرعة (2–3 د)** : 🎧 Audio court + Schéma propre zoomable + 3 points essentiels en puces courtes (max 3 lignes par bloc).
2. **ثبّت بلا غش (2 د)** : 2–3 vraies questions de compréhension + 1 piège Bac classique (zéro question mécanique sur des définitions).
3. **جملة الباك الجاهزة (1 د)** : La phrase-type attendue par le correcteur + le piège à ne jamais écrire (débloque la **بطاقة الدرس**).

---

## 4. Plan d'action concret (Par priorité)

### Lot 1 — Confiance & Cohérence immédiate (P0)
- [ ] **Supprimer toutes les mentions dev/doute de l'UI élève** :
  - Retirer la mention `WebP` et `في انتظار مراجعة أستاذ · لم يُعتمد بعد` de `IllustrationsLecon.tsx`, `CarteMindmapLecon.tsx`, `CarteLecon.tsx`, `Fetes.tsx` et `attenduVerbes.ts`.
  - Si un suivi éditorial interne reste souhaité, le garder uniquement dans les métadonnées/scripts de validation (`scripts/`), jamais dans l'interface vue par l'élève.
  - Remplacer le texte d'aide sous les images par une seule ligne utile : *« اضغط على الرسم لتكبيره وتفحّص البيانات »*.
- [ ] **Corriger la génération des questions d'ordre dans les leçons** :
  - Identifier le générateur qui transforme des définitions en *« بعد خطوة… ماذا يحدث مباشرة؟ »*.
  - N'activer la question séquentielle **que** lorsque la leçon possède de vraies étapes chronologiques (`mechanismAr` séquentiel validé) ; sinon, basculer automatiquement sur un QCM de compréhension ou de piège Bac de `qcmLecons.ts`.

### Lot 2 — Simplicité & Accès instantané (P1)
- [ ] **Auto-focus sur l'unité actuelle du lycée dans `Masari.tsx`** :
  - Initialiser `domaineId` et `activeUnitIdx` depuis `etat.onboarding?.uniteDepart` en priorité (fallback `uniteRecId`).
  - Au montage, scroller automatiquement (ou épingler en premier avec badge `وحدتك الآن في الليسي`) sur l'unité choisie par l'élève.
- [ ] **Déverrouiller `الخريطة الذهنية` (`Mindmap.tsx`)** :
  - Retirer le `disabled={verrouille}` bloquant les leçons 2–5 dans `Mindmap.tsx` pour être 100 % cohérent avec `الوحدات` (un élève de Terminale doit pouvoir réviser la leçon 4 la veille d'un DS même s'il n'a pas cliqué sur la leçon 1 dans l'app !).
  - Ouvrir automatiquement l'accordéon de l'unité actuelle du lycée à l'entrée de `الخريطة الذهنية`.
- [ ] **Clarifier l'entrée dans une leçon (`LessonCardModal.tsx`)** :
  - Proposer 2 boutons nets et compréhensibles au lieu d'un jargon interne :
    - Primaire : `ابدأ الدرس (5 دقائق)` (le parcours guidé court)
    - Secondaire : `ملخّص بصري سريع (دقيقة)` (ouvre directement la carte visuelle + audio de la leçon).

### Lot 3 — « Must Be Liked » : Faire de `الوحدات` la meilleure fiche de révision d'Algérie (P2)
- [ ] **Badge clair d'importance au Bac** sur chaque unité (ex. *« تطيح بزاف في الباك »* au lieu de simples petits points discrets sans légende).
- [ ] **Mode « مراجعة بالصوت في الطرونسبور »** : accès en 1 tap au lecteur audio de l'unité depuis la carte d'unité, avec enchaînement automatique des 5 résumés audio d'une unité.
- [ ] **Bouton « احفظ البطاقة للمراجعة » (Favori + partage image)** sur les 58 cartes visuelles de `الخريطة الذهنية` : un élève adore collectionner ses 5 fiches d'une unité avant un devoir.
- [ ] **Alléger le rail latéral sur petit mobile** : garder un indicateur compact qui ne rogne pas la largeur de la carte d'unité sur 360–390px.

---

## 5. Critères d'acceptation de la page `الوحدات`
1. Un élève ayant choisi Unité 3 à l'onboarding ouvre `الوحدات` et voit immédiatement l'Unité 3 centrée/en haut.
2. Zéro mention `WebP` ou `في انتظار مراجعة أستاذ / لم يُعتمد بعد` visible sur l'écran élève.
3. Toutes les 58 cartes dans `الخريطة الذهنية` sont consultables et leurs boutons d'ouverture de leçon sont actifs (0 faux cadenas).
4. Aucune question de leçon ne traite une définition statique comme une étape d'un mécanisme séquentiel.
