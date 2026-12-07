# Plan Page 4 — `مستواي` (Moi)

Date : 2026-12-06  
Composants principaux : `src/components/Ana.tsx`, `src/components/ArbreAnalyse.tsx`, `src/components/ReglagesParcours.tsx`, `src/components/CarteHorsLigne.tsx`, `src/components/CarteSync.tsx`.  
Promesse de la page : **« Je vois mes vrais progrès sans angoisse, je sais exactement quels 2 défauts corriger pour gagner +2 points, et mes réglages sont simples et rassurants. »**

---

## 1. Ce qui marche déjà bien (À préserver)
- Découpage propre en 2 onglets seulement (`تحليل أدائي` et `إعداداتي`).
- Carte de suivi de la note `/20` avec tendance **« قبل ← بعد »** (très parlante pour un élève de Terminale qui veut voir si son travail paie).
- Mode hors-ligne et économiseur de data 4G (`CarteHorsLigne`) — parfaitement pensé pour les élèves algériens.
- Compte 100 % optionnel, données locales d'abord, export/import de sauvegarde.

## 2. Problèmes détectés lors du test élève (À corriger)
1. **Incohérence des progrès / XP** : après avoir rédigé un texte scientifique complet, le compteur restait bloqué à `0 XP` (alors que la série passait à `1 يوم`), donnant l'impression que l'effort écrit ne compte pas.
2. **Surcharge visuelle dans `تحليل أدائي`** : la carte Readiness `/20` est suivie de tout `ArbreAnalyse` (anneau, métriques, 3 domaines dépliables, sources, 8 compétences, carnet d'erreurs, notes personnelles). Un élève ouvre la page et voit un « tableau de bord d'analytique » au lieu d'un **plan d'action simple**.
3. **`إعداداتي` ressemble à un panneau juridique/entreprise** : 9 cartes empilées avec des paragraphes techniques très longs (avertissements sur les onglets ouverts, le cache du navigateur, les anciennes versions du labo, le fichier JSON en texte clair…). L'élève veut régler 4 choses simples : *mon prénom, mon unité au lycée, la date du Bac, le mode 4G/hors-ligne*.
4. **Carnet d'erreurs sous-exploité** : les erreurs méthodologiques enregistrées sont rangées en bas dans un tiroir discret au lieu d'être transformées en **« قائمة النقاط التي سأربحها قبل الامتحان »** (check-list gratifiante).

---

## 3. Architecture cible simplifiée

### Onglet 1 : `تحليل أدائي` (4 blocs limpides, orientés action)
```
┌───────────────────────────────────────────────────────────┐
│  1. تطوّري الحقيقي (/20)                                   │
│     11.50 ← 14.25 / 20   (+2.75 ن في أسبوعين 📈)          │
│     [ أعد اختبار الجاهزية (/20) ]   [ ورقتي للطباعة ]     │
├───────────────────────────────────────────────────────────┤
│  2. أكبر فرصتين لرفع نقطتك هذا الأسبوع (Top 2)             │
│     • إهمال الشاهد في التحليل (-1.5 ن)     [ تدرّب 3 د ← ] │
│     • غياب المشكل العلمي في النص (-1 ن)    [ تدرّب 3 د ← ] │
├───────────────────────────────────────────────────────────┤
│  3. تقدّمي في الوحدات الـ 11 (وحدتي الحالية أولًا)         │
│     ★ الوحدة 3: النشاط الإنزيمي   ▓▓▓▓░░░░  40%           │
│     ▸ باقي الوحدات (10) — عرض الكل                         │
├───────────────────────────────────────────────────────────┤
│  4. سجلّ أخطائي الذكي (ورقة مراجعة قبل الفرض)              │
│     3 أخطاء مسجّلة · اضغط « تفاديتها ✅ » عند إتقانها      │
└───────────────────────────────────────────────────────────┘
```

### Onglet 2 : `إعداداتي` (3 sections propres au lieu de 9 cartes)
1. **مساري** : الاسم · وحدتي الحالية في الليسي · تاريخ الباك · الهدف اليومي (10 / 20 / 35 د) · حجم الخط.
2. **الهاتف والإنترنت** : وضع توفير 4G + التحميل دون إنترنت (`CarteHorsLigne`) + التذكير اليومي اللطيف (`ReglageRappel`).
3. **حسابي والنسخة الاحتياطية** :
   - Compte optionnel / synchro en 2 lignes claires.
   - Accordéon discret **« خيارات متقدّمة (النسخة الاحتياطية · الخصوصية · إعادة الضبط) »** contenant export/import/reset avec des explications courtes de 2 lignes max (sans murs de texte juridique).

---

## 4. Plan d'action concret (Par priorité)

### Lot 1 — Justesse des compteurs & Connexion réelle (P0–P1)
- [ ] **Unifier le calcul d'activité et d'XP (`utils/xp.ts` + `utils/arbreAnalyse.ts`)** :
  - Inclure les textes scientifiques (`textesScientifiques`), quiz YouTube (`youtubeChecks`), tests `/20` (`examensReadiness`) et sessions `عندي فرض غدوة` dans les XP, le temps d'étude et l'avancement par unité.
- [ ] **Éviter les doublons de navigation** :
  - Dans la carte Readiness en haut de `Ana.tsx`, garder 1 seul CTA clair (`اختبار الجاهزية (/20)`) au lieu de dupliquer `مواضيع الباك (30)` déjà mis en avant dans l'onglet 3.

### Lot 2 — Simplification de `ArbreAnalyse.tsx` et `Ana.tsx` (P1)
- [ ] **Mettre en avant le bloc « Top 2 fuites de points »** tout en haut de `ArbreAnalyse` (juste sous la courbe `/20`), avec un bouton direct 1-clic vers le bon exercice (ex. `باني النص` ou `منهجية البوصلة` ou `صيّاد الفخاخ`).
- [ ] **Épingler l'unité actuelle du lycée** en tête du bloc de progression des unités, avec les autres domaines repliés par défaut pour garder une page courte et lisible.
- [ ] **Réorganiser `إعداداتي` en 3 blocs nets** :
  - Regrouper identité + unité lycée + objectif + taille du texte dans une seule carte `مساري`.
  - Regrouper hors-ligne + 4G + rappel dans `الهاتف والإنترنت`.
  - Plier sauvegarde JSON, confidentialité et réinitialisation dans un `<details>` propre `خيارات متقدّمة`, et raccourcir les paragraphes d'avertissement de 6 lignes à 2 lignes claires et humaines.

### Lot 3 — « Must Be Liked » : Fierté, clarté & sérénité (P2)
- [ ] **Transformer le Carnet d'erreurs en « انتصاراتي على الأخطاء »** :
  - Permettre de cocher une erreur comme *« خلاص، ما نزيدش نطيح فيها ✅ »* pour ressentir une vraie progression émotionnelle (voir la liste d'erreurs rétrécir est extrêmement satisfaisant).
- [ ] **Carte de progrès partageable / imprimable (sans pression sociale)** :
  - Améliorer `FicheEleve` (« ورقة تقدّمي ») pour qu'un élève puisse la montrer à ses parents ou à son prof particulier quand ils demandent *« واش، راك مْبريباري؟ »* — preuve calme et concrète de son sérieux.
- [ ] **Zéro métrique anxiogène** :
  - Si l'élève n'a pas encore passé de test `/20`, afficher un message encourageant (*« أول نقطة هي فقط نقطة انطلاق — المهم هو المنحنى الطالع »*) plutôt qu'un vide ou un `0%` décourageant.

---

## 5. Critères d'acceptation de la page `مستواي`
1. Toute activité terminée dans l'app (texte scientifique, YouTube check, devoir demain, leçon, sujet Bac) incrémente de façon cohérente les XP, la série et la progression de l'unité concernée.
2. `تحليل أدائي` affiche en 1 coup d'œil : note `/20` (si mesurée) → Top 2 actions pour gagner des points → unité du lycée → carnet d'erreurs.
3. `إعداداتي` tient en 3 sections propres, sans mur de texte technique, avec les actions destructrices rangées dans `خيارات متقدّمة`.
4. Sur mobile `390×844`, aucun débordement horizontal, boutons ≥ 44px, lecture fluide en mode clair et sombre.
