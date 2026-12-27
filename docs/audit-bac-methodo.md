# Audit lecture seule — Mécanique de réponse Bac vs Méthodologie ONEC

**Périmètre analysé :** `src/components/SujetsOfficiels.tsx`, `src/components/bac/MoteurBoussoleBac.tsx`, `src/components/bac/MoteurBacUniversel.tsx`, `src/data/bac/publies.ts`, `src/components/ExamBlanc.tsx`.  
**Posture :** Constat honnête et factuel pour Youcef & Ahmed (aucune modification du moteur pédagogique effectuée durant le Lot G2).

---

## 1. Comment l'élève répond concrètement dans un exercice Bac (`ت1`, `ت2`, `ت3`) ?

Dans `SujetsOfficiels.tsx`, deux modes coexistent :

1. **Mode guidé par défaut (`modeAutonomie === 'boussole'`) :**
   - **Étape 0 (`sujets-step0-document`) :** lecture seule du contexte et des figures (`FigureSujet` / `FigureBac`), sans question affichée, puis bouton `فهمت الوثيقة · ابدأ التمرين`.
   - **Étapes 1..3 (`MoteurBoussoleBac` → `MoteurBacUniversel` pour les 8 sujets `2023–2026` dans `BAC_UNIVERSEL_8`) :** résolution **guidée par micro-ateliers tactiles**, un seul atelier à l'écran à la fois :
     - `ClozeBankGlobal` (texte à trous avec banque de mots),
     - `CauseEffectMatrix` (appariement cause/effet),
     - `HypothesisBuilder` (construction d'hypothèse par briques),
     - `PlanSchemaBuilder` (construction de plan / schéma bilan),
     - `GesteOrdonner` (ordonner des étapes) et `GesteTrier` (trier des propositions).
   - **Notation anti-triche (`evaluerQuestionAntitriche`) :** note automatique au quart de point (`0.25`) déduite du nombre d'essais (`essais >= 3` → critère enregistré automatiquement dans `kunz_error_log_v1`).
   - **Bilan final (`GrilleCorrection025`) :** affichage de la grille officielle au quart de point avec synthèse des critères réussis ou manqués.

2. **Mode libre « ورقة وقلم » (`modeAutonomie === 'papier'`, accessible via `⋮ خيارات`) :**
   - L'élève lit les consignes complètes, rédige **sur sa vraie feuille** (aucune correction NLP de texte libre), puis passe un **verrou anti-illusion** (`papier-engagement-lock` : « أجبتُ في مسوّدتي » / « فكّرتُ في الجواب ذهنيًا ») avant de débloquer `GrilleCorrection025` pour s'auto-évaluer critère par critère (`0.25 ن`).

---

## 2. Quelles tâches ONEC réelles sont exercées vs manquantes ?

| Tâche ONEC réelle | Exercée en mode guidé (`MoteurBacUniversel`) ? | Exercée en mode `ورقة وقلم` ? | Remarque factuelle |
|---|---|---|---|
| **Exploitation d'un document (tableau/courbe)** | Oui (partiel via `GesteTrier`, `CauseEffectMatrix`, `ClozeBankGlobal`) | Oui (auto-évaluation via grille `0.25 ن`) | L'élève ne rédige pas elle-même la phrase d'observation + valeur chiffrée. |
| **Mise en relation de 2 documents (`الربط`)** | Oui (via `CauseEffectMatrix` / `GesteOrdonner`) | Oui (auto-évaluation) | La logique de lien est bien entraînée, mais le choix des connecteurs logiques reste pré-structuré. |
| **Formulation d'hypothèse (`الفرضية`)** | Oui (`HypothesisBuilder`) | Oui (auto-évaluation) | Sélection de briques guidée plutôt que rédaction libre à partir de zéro. |
| **Synthèse / Texte scientifique (`النصّ العلمي`, `ت1`)** | Partiel (`ClozeBankGlobal` / `PlanSchemaBuilder`) | Oui (auto-évaluation) | L'élève assemble le plan et complète les trous ; pas de vérification de rédaction autonome (mots-clés libres). |
| **Gestion du temps sur sujet complet (`4h30`)** | Non (volontairement sans chrono dans `SujetsOfficiels.tsx`) | Non | Réservée exclusivement à `قاعة الامتحان` / `ExamBlanc.tsx` (`setInterval` actif). |

---

## 3. Les 3 plus grosses frictions UX / pédagogiques observées dans le code

1. **Passage caché au mode « ورقة وقلم » :** `modeAutonomie` démarre toujours sur `'boussole'`. Une élève avancée qui veut lire les vraies questions d'un coup et rédiger sur son cahier doit ouvrir `⋮ خيارات` (`btn-sujets-options`) puis basculer manuellement — beaucoup d'élèves risquent de ne jamais découvrir ce mode pourtant essentiel en 3AS.
2. **Double niveau de friction sur le document pendant la réponse :** dans `MoteurBacUniversel`, les figures ne sont pas toujours sous les yeux pendant chaque micro-atelier (il faut cliquer `📄 عرض الوثيقة` ou activer `📌 ثبّت الوثيقة`). Sur un petit écran `390×844`, l'aller-retour entre figure et atelier ajoute de la charge cognitive.
3. **Surcharge terminologique sur les dates et le rôle des sujets `2023` vs `2024–2026` :** `SUJETS_PUBLIES` regroupe `6` sujets officiels (`2024–2026`) et `2` modèles d'entraînement (`2023`). L'écart entre le mode guidé par ateliers (ludique mais très assisté) et l'épreuve papier (copie blanche devant l'examinateur) n'est pas encore signalé par un avertissement clair de transfert (« جرّب الآن في ورقة وقلم »).

---

## 4. Écart avec la vraie méthodologie ONEC du Bac algérien

- **Ce qui ressemble au vrai Bac :**
  - Le barème officiel exact (`5 ن · 7 ن · 8 ن`, incréments de `0.25 ن` jusqu'à `/20`).
  - La structure réelle `الجزء الأول / الجزء الثاني / الجزء الثالث` et les consignes authentiques des sujets `2024–2026`.
  - La grille critériée `GrilleCorrection025` qui entraîne l'élève à repérer les **mots-clés rémunérés** exactement comme un correcteur ONEC.
  - Le verrou anti-illusion en mode `ورقة وقلم`, qui décourage la lecture passive du corrigé.
- **Ce qui reste artificiel / trop guidé :**
  - Les ateliers tactiles (`ClozeBankGlobal`, `GesteTrier`, `GesteOrdonner`) transforment une tâche de **production écrite** en tâche de **reconnaissance / assemblage**. C'est excellent pour apprendre la structure sans découragement, mais insuffisant seul pour garantir un `16+/20` le jour J si l'élève ne s'entraîne jamais sur papier blanc.

---

## 5. Proposition réaliste en 2 niveaux

### Niveau 1 — Micro-lot rapide (faible risque, fort impact)
- Rendre le sélecteur **`موجّه` | `ورقة وقلم`** visible directement à côté des exercices (`ت1 / ت2 / ت3`) dans `SujetsOfficiels.tsx` au lieu de l'enfouir dans `⋮ خيارات`.
- Ajouter en fin de bilan d'un exercice guidé un CTA discret : *« ممتاز! جرّب نفس التمرين الآن في وضع ورقة وقلم لتثبيت الصياغة. »*

### Niveau 2 — Chantier v1.1 (après retour terrain des élèves)
- Ajouter un mode intermédiaire **« سطر فارغ + كشف كلمات مفتاحية »** (l'élève tape 1–2 phrases clés avant de voir le corrigé et de cocher sa grille `0.25 ن`).
- Intégrer un aperçu split-view intelligent (figure réduite épinglée par défaut sur les questions de `ت2` et `ت3` qui exploitent directement un graphique).
- Aligner le barème des modèles `2023` et enrichir l'archive officielle (`2022–2017`) déjà présente dans `src/data/sujets/s2017_2022.ts` dès que les specs visuelles/corrigés `0.25 ن` sont validées.
