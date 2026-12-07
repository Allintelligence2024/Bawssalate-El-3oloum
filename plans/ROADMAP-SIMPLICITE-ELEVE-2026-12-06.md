# Roadmap Produit & Simplicité — بوصلة العلوم (Bac SVT Algérie)

Date : 2026-12-06  
Base : Audit terrain en persona d'élève de Terminale *Sciences Expérimentales* (1re ouverture complète, 4 onglets + tous les modes testés).  
Objectif : Faire passer l'application d'un outil **« prometteur mais chargé et parfois trompeur »** (≈ 75 % d'adéquation) à **l'application réflexe que tout élève de Bac SVT aime ouvrir le soir à 21h30** et recommande à ses camarades pour passer réellement de **10/20 → 16+/20**.

---

## 1. Le vrai diagnostic : pourquoi un élève garde ou supprime une app Bac

À 21h30, après le lycée + *les cours particuliers*, l'élève est fatigué, stressé par le **Coeff 6** et à un clic de TikTok/Reels. Une application Bac SVT ne gagne pas par le **nombre de fonctionnalités** — elle gagne sur **3 promesses non négociables** :

1. **Confiance scientifique absolue (Zéro trahison)**  
   Un seul schéma qui ne correspond pas à la question, un correcteur qui donne 4,5/5 à un brouillon ou une bannière « لم يُعتمد بعد / في انتظار مراجعة أستاذ » suffit à briser la confiance définitivement.
2. **Simplicité radicale (Règle des 3 choix max par écran)**  
   Quand un élève fatigué voit 14 modes qui se ressemblent dans `الباك والمنهجية`, son cerveau gèle (*overwhelm = procrastination*). Chaque écran doit répondre à **une seule question claire** en moins de 3 secondes.
3. **Plaisir & soulagement émotionnel (« Must Be Liked »)**  
   Ouvrir l'app doit **faire baisser la pression**, pas l'augmenter : micro-victoires visibles en 2–5 minutes, progression exprimée en **points Bac concrets gagnés/protégés** (pas seulement des XP abstraits), ton algérien naturel et bienveillant sans infantilisation, repos sans culpabilité.

---

## 2. Vue d'ensemble des 4 pages (Architecture cible simplifiée)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         بوصلة العلوم (4 portes)                          │
├──────────────────┬──────────────────┬──────────────────┬────────────────┤
│ 1. اليوم          │ 2. الوحدات        │ 3. الباك والمنهجية│ 4. مستواي       │
│ "Que faire là,   │ "Maîtriser ma    │ "Gagner des      │ "Où j'en suis  │
│  maintenant ?"   │  leçon & unité"  │  points au Bac"  │  & mes fuites" │
├──────────────────┼──────────────────┼──────────────────┼────────────────┤
│ • Unité lycée +  │ • Auto-focus sur │ • 3 onglets      │ • Courbe /20   │
│   Note /20       │   l'unité active │   épurés (14 →   │   Avant→Après  │
│ • Mission du jour│ • Leçon en 3 pas │   8 outils max)  │ • Top 2 fuites │
│   selon énergie  │   clairs         │ • Zéro spoiler   │   actionnables │
│   + Repos 1-clic │ • 58 fiches      │   par défaut     │ • Unités +     │
│ • 3 raccourcis   │   visuelles      │ • Correcteur     │   Carnet fautes│
│   de vraie vie   │   déverrouillées │   exigeant       │ • Réglages en  │
│   (YT/Copie/DS)  │   & sans bandeau │ • Retour fidèle  │   3 blocs nets │
└──────────────────┴──────────────────┴──────────────────┴────────────────┘
```

### Plans détaillés par page
- **Page 1 — `اليوم` (Aujourd'hui)** → `plans/PLAN-PAGE-AUJOURDHUI-2026-12-06.md`
- **Page 2 — `الوحدات` (Wahadati)** → `plans/PLAN-PAGE-WAHADATI-2026-12-06.md`
- **Page 3 — `الباك والمنهجية` (Bac & Minhadjiya)** → `plans/PLAN-PAGE-BAC-MINHADJIYA-2026-12-06.md`
- **Page 4 — `مستواي` (Moi)** → `plans/PLAN-PAGE-MOI-2026-12-06.md`

---

## 3. Roadmap priorisée en 4 vagues (Impact élève × Rapidité)

### Vague P0 — Confiance & Vérité scientifique (Semaine 1 · Bloquant avant toute diffusion)
> *But : éliminer 100 % des bugs qui font douter l'élève de la fiabilité de l'application.*

| # | Correctif critique | Pages impactées | Résultat attendu |
|---|---|---|---|
| **P0.1** | **Corriger le mapping figures ↔ questions** dans `BANQUE_RAISONNEMENT_UNITES` (notamment Unité 3 : pH, mutation site catalytique, inhibition compétitive) | `اليوم` (فرض غدوة), `الباك والمنهجية` (جاهزية /20) | Chaque question affiche exactement la courbe/le schéma décrit dans l'énoncé. |
| **P0.2** | **Corriger le mélange des réponses QCM** dans `ModeExamenDemain` (8/8 bonnes réponses tombaient en dernière position) | `اليوم` (فرض غدوة) | Mélange réel et équilibré des positions (test unitaire statistique obligatoire). |
| **P0.3** | **Durcir le correcteur local de `باني النص العلمي`** : supprimer le faux positif de sous-chaîne (`"لان"` détecté dans `"الانزيم"` → créditait `"لأنّ"`), exiger des termes combinés pour un concept (ne plus valider tout le concept d'ionisation juste sur `"pH"`), calibrer le barème sur 5 | `اليوم`, `الباك والمنهجية` | Un brouillon de 52 mots incomplet obtient ~2,25–2,75/5 (réaliste Bac), jamais 4,50/5. |
| **P0.4** | **Masquer tous les spoilers par défaut** : légendes analytiques sous les figures dans `SujetsOfficiels` et `ExamenReadiness`, et `دليل البناء خطوة بخطوة` replié par défaut dans `BaniTexteScientifique` | `اليوم`, `الباك والمنهجية` | L'élève réfléchit vraiment avant de cliquer « كشف الدليل / التحليل ». |
| **P0.5** | **Filtrer strictement par unité** l'Exercice 2 de `ExamenReadiness` quand l'élève choisit « وحدة محدّدة » | `اليوم`, `الباك والمنهجية`, `مستواي` | Choisir Unité 3 ne sert plus Rubisco (U6), Transcription (U1) ni LTc (U4). |
| **P0.6** | **Nettoyer les textes dev / anxiogènes visibles par l'élève** (`WebP`, `في انتظار مراجعة أستاذ · لم يُعتمد بعد`, `لا يُعتمد كمرجع رسمي نهائي`) et corriger la formulation `تمييز الركيزة عن التفاعل` | `الوحدات`, `اليوم` | Interface propre, digne d'un outil sérieux ; métadonnées éditoriales sorties de l'UI élève. |

---

### Vague P1 — Simplicité radicale & Refonte de navigation (Semaine 2)
> *But : diviser par deux la charge mentale sur les 4 onglets sans perdre la richesse pédagogique.*

| # | Chantier simplicité | Pages impactées | Résultat attendu |
|---|---|---|---|
| **P1.1** | **Réduire `الباك والمنهجية` de ~14 modes à 8 cartes claires** (3 + 3 + 2/lanceur unifié), fusionner les doublons (`التركيب الحرّ` → `باني النص العلمي`, `الامتحان التجريبي السريع` → `جاهزية /20`, modes express regroupés dans un seul lanceur) | `الباك والمنهجية` | L'élève comprend en 3 secondes où cliquer selon son objectif. |
| **P1.2** | **Préserver l'onglet actif au retour** + corriger le libellé `رجوع إلى تدريباتي` → `رجوع إلى الباك والمنهجية` | `الباك والمنهجية` | Revenir du Labo ou des Exercices Ultimes ne renvoie plus brutalement au 1er sous-onglet. |
| **P1.3** | **Auto-focus sur l'unité actuelle du lycée** à l'ouverture de `الوحدات` + déverrouillage cohérent dans `الخريطة الذهنية` | `الوحدات` | En décembre (Unité 3), l'élève arrive directement sur l'Unité 3, et ses 58 fiches visuelles sont toutes accessibles. |
| **P1.4** | **Alléger `اليوم`** : hiérarchie visuelle stricte (1 action primaire mise en avant + 3 raccourcis de situation nets), `يوم راحة محمي` accessible sans le cacher, suppression de la redondance visuelle | `اليوم` | Écran respirant sur mobile 390px ; zéro paralysie du choix. |
| **P1.5** | **Simplifier `مستواي`** : `تحليل أدائي` centré sur *Note /20 + Top 2 fuites actionnables + Unités + Carnet*, et `إعداداتي` regroupé en 3 blocs avec textes courts | `مستواي` | L'élève voit immédiatement *quoi travailler demain pour gagner +2 points*. |
| **P1.6** | **Cohérence des compteurs, labels et XP** : `18` sujets texte scientifique (pas `/ 6`), compteur unifié `منهجية البوصلة`, noms d'unités non tronqués, attribution d'XP sur tous les ateliers (y compris `باني النص العلمي` et `كملت يوتيوب`) | Transversal (4 pages) | Plus aucune contradiction chiffrée ; chaque effort est reconnu. |

---

### Vague P2 — « Must Be Liked » : Désirabilité, Plaisir & Rétention (Semaine 3)
> *But : transformer un « bon outil scolaire » en une app que les élèves **aiment vraiment** ouvrir chaque soir.*

1. **Récompense en « Points Bac protégés » au lieu d'XP abstraits seuls**  
   À la fin d'un sprint ou d'un texte scientifique, afficher un retour concret : *« حميت اليوم +0.75 ن في التمرين 1 (المشكل العلمي + الخاتمة) »*. L'élève ressent un progrès **directement lié à son 16/20**.
2. **Micro-boucle anti-TikTok (la règle des 90 secondes)**  
   Depuis `اليوم`, un tap sur `عيان · 2 د` ou `كملت فيديو يوتيوب؟` démarre la 1re question en **1 clic** (pas 3 écrans d'introduction), avec feedback tactile/visuel rapide et chaleureux.
3. **Mode « Avant / Après » gratifiant dans la rédaction**  
   Montrer visuellement la transformation entre la 1re tentative de l'élève et sa réponse corrigée/améliorée — c'est le moment « déclic » qui donne envie de recommencer.
4. **Fiches visuelles & « ورقة النجاة » ultra-partageables (WhatsApp / Telegram / Galerie)**  
   Les élèves algériens révisent en groupes Telegram/Instagram/WhatsApp : permettre de sauvegarder en image propre sa `ورقة نجاة الصباح` (avant un devoir) ou une carte `الخريطة الذهنية` crée un attachement énorme et du bouche-à-oreille naturel.
5. **Remplacer les QCM trop faciles (3 choix évidents) par de vrais micro-gestes Bac**  
   Dans `التمارين القصوى` et `جاهزية /20`, introduire des briques cliquables (« قراءة قيمة + مقارنة بالشاهد + استنتاج ») et des distracteurs crédibles issus de vraies copies d'élèves.
6. **Expérience mobile 390px irréprochable + Mode Sombre nocturne soigné**  
   85 %+ des élèves révisent sur téléphone Android dans leur lit le soir : cibles ≥ 44px, zéro texte tronqué, chargement instantané en 4G faible, mode sombre doux pour les yeux.

---

### Vague P3 — Couverture éditoriale & Qualité Bac (Semaine 4+)
> *But : combler les trous de contenu les plus visibles pour les élèves de Terminale.*

1. **Corriger l'étape 2 des leçons** (`ثبّت بالتمرين`) : ne plus générer automatiquement des questions séquentielles (« ماذا يحدث بعد… ») sur des définitions statiques ; utiliser des questions de compréhension/piège ciblées.
2. **Compléter `الرسوم والمخطّطات`** : ajouter en priorité **Immunologie (U4 — réponse humorale/cellulaire, CMH/LTc)** et **Enzymes (U3 — site actif, inhibition compétitive/non compétitive)** — deux chapitres majeurs du Bac.
3. **Étendre les figures dessinées sur les 30 sujets Bac** : passer de `7/30` sujets illustrés à au moins `15/30` en priorité sur les sessions récentes (2021–2026) et les unités à fort coefficient.

---

## 4. Critères de réussite (comment savoir que c'est réussi ?)

| Critère | Avant (Audit) | Cible après Roadmap |
|---|---|---|
| Erreurs scientifiques / figures décalées | 3 décalages en U3 + 8/8 options non mélangées | **0** (vérifié par tests unitaires automatisés) |
| Fiabilité du correcteur `النص العلمي` | 4,5/5 sur 52 mots + faux positif `"لأنّ"` | Écart ≤ 0,5 pt vs grille prof ; **0** faux positif sous-chaîne |
| Nombre de choix sur `الباك والمنهجية` | ~14 modes dispersés | **≤ 3 cartes par sous-onglet** (zéro doublon) |
| Temps entre ouverture et 1re question | 3–4 clics + hésitation | **≤ 2 clics (< 5 secondes)** |
| Mentions « لم يُعتمد بعد / WebP » visibles | Sur toutes les fiches & leçons | **0** dans l'interface élève |
| Cohérence unité lycée (`الوحدات` & `/20`) | Démarre sur U1, fuites U1/U4/U6 | **100 % aligné** sur l'unité choisie |
| Tests & qualité technique | Build vert, 0 erreur console | `npm test` + `lint` + `build` verts + vérification mobile 390px |
