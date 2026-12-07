# Plan Page 1 — `اليوم` (Aujourd'hui)

Date : 2026-12-06  
Composant principal : `src/components/Principal.tsx` (+ flux lancés depuis l'accueil : `ModeYoutubeCompanion`, `ModeExamenDemain`, `BaniTexteScientifique`, `ExamenReadiness`, `OnboardingRapide`).  
Promesse de la page : **« J'ouvre l'app fatigué à 21h30, je sais en 3 secondes quoi faire sans me sentir coupable ni submergé. »**

---

## 1. Ce qui marche déjà bien (À préserver)
- Ton chaleureux et réaliste en arabe/darja légère (*« واش راك دير درك؟ »*, *« عيان / لاباس / في الفورمة »*).
- Onboarding sans compte qui détecte automatiquement l'unité du mois au lycée (ex. Unité 3 en décembre).
- Les 3 vrais cas d'usage de la vie quotidienne d'un élève algérien : **après YouTube**, **s'entraîner sur la copie**, **devoir/compo demain**.
- Le bouclier de repos (*يوم راحة محمي*) et le rythme hebdomadaire doux (*إيقاع هذا الأسبوع*).

## 2. Problèmes détectés lors du test élève (À corriger)
1. **Trop de points d'entrée concurrents au premier écran** : bandeau Unité + bouton `قيس مستواك (/20)` + 3 cartes avec 4 boutons (`كملت فيديو`, `باني النص`, `وثائق ومنحنيات`, `عندي فرض غدوة`) + carte `حصّة اليوم` avec 3 boutons d'énergie + `إيقاع الأسبوع` + accordéon `خطة 30 يومًا ومواضيع الباك` → sur mobile, l'élève voit 6–7 appels à l'action différents.
2. **`يوم راحة محمي` caché** : le bouton n'apparaît que si l'élève pense à cliquer sur `عيان`. Un élève épuisé qui culpabilise a besoin de voir tout de suite qu'il a droit à 1 jour de repos protégé par semaine.
3. **Bugs critiques dans les modes lancés depuis `اليوم`** :
   - `عندي فرض / اختبار غدوة` : **8/8 bonnes réponses en dernière position** (non mélangées visuellement) + **3 figures sur 3 décalées** par rapport aux questions en Unité 3.
   - `كملت فيديو في اليوتيوب؟` : explication imprécise (`تمييز الركيزة عن التفاعل`).
   - `باني النص العلمي` : pas d'XP crédité à la fin + plan ouvert par défaut + correcteur trop généreux (4,50/5 pour 52 mots).
4. **Incohérence de retour émotionnel** : finir un vrai texte scientifique depuis `اليوم` laissait `0 XP` (alors qu'entrer simplement dans une leçon donnait `30 XP`).

---

## 3. Architecture cible simplifiée (Mobile-first 390px & Desktop)

```
┌───────────────────────────────────────────────────────────┐
│  مساء الخير · الخميس 6 ديسمبر          🔥 3 أيام  🛡️ راحة │
│  [ الوحدة 3: النشاط الإنزيمي (تغيير) ]   [ مستواي: --/20 ] │
├───────────────────────────────────────────────────────────┤
│  ★ حصّة اليوم (البطل الوحيد · 1 زر أساسي)                  │
│  [ عيان 2 د ]  [ لاباس 5 د ]  [ في الفورمة 10 د ]         │
│  "سؤالان سريعان + فخّ واحد في النشاط الإنزيمي"            │
│  [            ابدأ الآن (2 دقائق) ←            ]          │
│  أو: خذ يوم راحة محمي هذا الأسبوع (يحفظ السلسلة)          │
├───────────────────────────────────────────────────────────┤
│  واش راك دير درك؟ (3 خيارات صافية، زر واحد لكل خيار)       │
│  1) 🎬 كملت فيديو في اليوتيوب؟  (5 أسئلة · 4 د)     ابدأ ← │
│  2) ✍️ تدرّب على ورقة الباك    (نص علمي 5 ن)        ابدأ ← │
│  3) 🚨 عندي فرض / اختبار غدوة  (خطة إنقاذ 45 د)    أنقذني ←│
├───────────────────────────────────────────────────────────┤
│  إيقاع الأسبوع:  ● ● ● ○ ○ ○ ○   (3 من 5 أيام)            │
│  ▸ خطة 30 يومًا (مهمّة اليوم فقط + فتح الكل اختياريًا)     │
└───────────────────────────────────────────────────────────┘
```

### Changements clés de simplicité
1. **Un seul bloc « Héros » en haut sur mobile** : mettre `حصّة اليوم` **en premier** sur mobile (au-dessus de `واش راك دير درك؟`), car l'élève fatigué veut qu'on décide *pour lui* en 1 tap. Sur desktop, garder la grille équilibrée 2 colonnes.
2. **Alléger la carte 2 de `واش راك دير درك؟`** : au lieu d'une double carte avec 2 boutons rivaux (`باني النص` + `وثائق ومنحنيات` qui renvoie déjà vers `الباك والمنهجية`), pointer clairement vers **l'exercice le plus rentable** (ou un toggle propre `نص علمي (5 ن)` / `وثائق (15 ن)`) avec 1 CTA net, pour garder exactement **3 cartes homogènes**.
3. **Rendre le `يوم راحة محمي` visible et déculpabilisant** : petite action discrète toujours visible sous la carte `حصّة اليوم` (si le bouclier hebdomadaire est dispo), sans obliger à deviner qu'il faut cliquer `عيان`.
4. **Rendre le bloc `خطة 30 يومًا` vraiment utile et minimal** : afficher juste *« اليوم في خطة 30 يومًا : … »* en 1 ligne dans le résumé de l'accordéon, et retirer le doublon « مواضيع الباك (30) » de l'accordéon (déjà star de l'onglet 3).

---

## 4. Plan d'action concret (Par priorité)

### Lot 1 — Fiabilité des 3 flux lancés depuis `اليوم` (P0)
- [ ] **`ModeExamenDemain.tsx` + `utils/examenDemain.ts`** :
  - Corriger le mélange des options QCM (vérifier pourquoi `melangerDeterministe` produisait la bonne réponse en dernière position sur 8/8 questions ; passer à un Fisher-Yates propre + test unitaire vérifiant que l'index de la bonne réponse varie).
  - Relier chaque question documentaire de Phase 2 à la bonne figure SVG/Bac (via le correctif `readinessEngine.ts`).
  - Ajouter un bouton **« احفظ ورقة النجاة كصورة / مشاركة »** en fin de parcours pour la relire dans le bus le matin du devoir.
- [ ] **`data/qcmLecons.ts` (flux `كملت فيديو يوتيوب`)** :
  - Corriger l'explication fautive : remplacer `« الموقع الفعال يجمع تمييز الركيزة عن التفاعل »` par `« الموقع الفعّال يتضمّن موقع تثبيت (النوعية تجاه الركيزة) وموقع تحفيز (النوعية تجاه التفاعل) »`.
- [ ] **Crédit XP & progression unifiés (`App.tsx` + `utils/xp.ts`)** :
  - Créditer des XP et enregistrer la journée active dès qu'un élève termine : un texte scientifique, un quiz YouTube, un mode `فرض غدوة`, ou un test `/20`.

### Lot 2 — Simplicité & Hiérarchie visuelle de `Principal.tsx` (P1)
- [ ] Compacter la barre supérieure (Unité actuelle + Note `/20` sur une bande nette et respirante, moins de texte explicatif redondant).
- [ ] Placer `حصّة اليوم` en priorité d'ordre visuel sur mobile (`order-first lg:order-none`) afin que le bouton primaire `ابدأ` apparaisse **au-dessus de la ligne de flottaison** sur un écran 390×844.
- [ ] Uniformiser les 3 cartes `واش راك دير درك؟` (même hauteur visuelle, 1 titre + 1 bénéfice concret en 1 ligne + 1 flèche).
- [ ] Afficher l'option `يوم راحة محمي` en lien doux permanent dès que le bouclier hebdomadaire est disponible.
- [ ] Retirer la redondance « مواضيع الباك (30) » de l'accordéon du bas pour éviter la confusion entre onglet 1 et onglet 3.

### Lot 3 — Plaisir & « Must Be Liked » (P2)
- [ ] **Micro-feedback immédiat de retour sur `اليوم`** : après une micro-session réussie, afficher une bannière calme et fière de 1 ligne (*« برافو — ثبتّ اليوم +0.5 ن منهجية في النشاط الإنزيمي »*) au lieu de revenir silencieusement à l'accueil identique.
- [ ] **Mode `عيان · 2 د` ultra-fluide** : lancer directement 3 questions courtes en mode zen sans écran intermédiaire inutile.
- [ ] **Onboarding encore plus rapide** : garder les 2 étapes, mais permettre de changer son unité en 1 tap depuis l'accueil sans relancer tout l'onboarding.

---

## 5. Critères d'acceptation de la page `اليوم`
1. Sur mobile `390×844`, le bouton primaire de `حصّة اليوم` est visible sans scroller (ou au premier geste).
2. Un élève qui termine `باني النص العلمي`, `كملت يوتيوب` ou `فرض غدوة` voit immédiatement son streak / XP / rythme hebdomadaire se mettre à jour.
3. Dans `عندي فرض / اختبار غدوة` (Unité 3), les 3 figures affichées correspondent 100 % aux énoncés et les bonnes réponses ne sont plus systématiquement en dernière position.
4. Aucun texte culpabilisant ; le repos protégé est accessible en 1 tap.
