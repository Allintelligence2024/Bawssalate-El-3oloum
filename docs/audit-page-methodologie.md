# Audit complet — Onglet « الباك والمنهجية → المنهجية »

> Document d'audit en lecture seule généré à partir du code réel de `src/`. Aucun fichier de `src/` ni de configuration n'a été modifié.

---

## Partie A — Cartographie & Synthèse Exécutive

| Bloc UI | Fichier(s) | Mécanique réelle (Active / QCM / Référence statique) | Utilise `learnedUnits` ? | Connecté à `errorSrs` ? | Clé(s) `localStorage` | Nb d'items réels |
|---|---|---|---|---|---|---:|
| **Conteneur parent « الباك والمنهجية »** | `src/components/Tadarobati.tsx` | Switch d'onglets (`المنهجية` / `مواضيع الباك`) + modale `CarnetPocheMethodo` | Non | Non | *(via sous-composants)* | 2 onglets |
| **Sélecteur d'unités apprises** (`الوحدات المفعّلة: و1 ← و3 · تعديل`) | `src/components/methodologie/ProgressUnitsPicker.tsx`, `src/utils/learnedUnits.ts` | Active (filtre de périmètre pédagogique) | Oui (producteur/éditeur) | Non | `boussole_class_progress_v1`, lit `murajih_svt_v1` | 11 unités (`u1..u11`) |
| **Orchestrateur** (`MethodeExpressPanel`) | `src/components/methodologie/MethodeExpressPanel.tsx`, `src/utils/methodoRotation.ts` | Orchestration + rotation des défis par unité apprise | Oui (`pickRotatedChallenges`) | Non (délègue aux stations) | `boussole_methodo_rotation_v1`, lit `kunz_methodo_v3` | Pools combinés : 22 + 34 + 33 + 22 = **111** |
| **Bloc 1 — `خطة تمريني في نقرتين`** (`بوصلة التمرين`) | `src/components/methodologie/GpsCopieSheet.tsx`, `src/data/methodologie/academie8Min.ts` | Référence interactive (2 sélections + checklist cochable) | Non | Non | `kunz_methodo_v3` (`gpsUtilisations`) | 7 verbes × 5 types de documents (**35 combinaisons**) |
| **Bloc 2 — `إتقان المنهجية في 10 دقائق`** (Stations 01 → 04 + `جولة جديدة`) | `Module3Poches.tsx`, `ModuleSquelette3Unites.tsx`, `ModuleStyloRouge.tsx`, `ModuleTexteEtSchema.tsx`, `src/utils/methodoStore.ts`, `src/utils/methodoRotation.ts`, `academie8Min.ts` | **Active** (surlignage consigne, accordéon courbe/barres, enquête Doc أ/ب, texte/schéma/correcteur + revanche) | Oui (via `customDefis` tirés par `pickRotatedChallenges`) | **Oui** (`recordMistake` dans les 4 stations + `enregistrerErreurMethodo` vers `errorLog`) | `kunz_methodo_v3`, `boussole_methodo_rotation_v1`, `boussole_error_srs_v1`, `kunz_error_log_v1` | Cœur `academie8Min` : 3 + 3 + 3 + 3 = **12 défis V2** (compteurs hérités : **10 / 3 / 4 / 4 = 21**) · Pool rotatif avec banque : **111** |
| **Bloc 3 — `C2 · رتّب الآلية`** (`سلسلة آلية (4 خطوات + دخيل)`) | `src/components/methodologie/DefiChaineMecanismes.tsx`, `src/data/methodologie/chainesMecanismes.ts` | **Active** (repérage d'intrus + remise en ordre de 4 étapes) | **Non** (accepte `uniteInitiale?: string`, mais `MethodeExpressPanel` ne le passe pas) | **Oui** (`recordMistake` + `saveLastResumeState`) | `boussole_error_srs_v1` (en cas d'erreur / reprise) | **11 chaînes** (1 par unité `u1..u11`) |
| **Bloc 4 — `تدريب معايير الباك (C1–C6)`** (`C1, C2, C3, C6`) | `src/components/methodologie/BacEntrainementCritere.tsx` | **QCM statique** à 3 choix (1 question par critère) | **Non** | **Oui** (`recordMistake` + `saveLastResumeState`) | `boussole_error_srs_v1` (en cas d'erreur / reprise) | **4 exercices** (1 × C1, 1 × C2, 1 × C3, 1 × C6 ; C4 et C5 absents) |
| **Bloc 5 — `تدرّب أكثر حسب وحدتك (11 وحدة)`** | `src/components/methodologie/BanqueUnitesPanel.tsx`, `src/data/methodologie/banqueUnitesMethodo.ts`, `src/data/methodologie/banque/u1..u11.ts` | **Active** (réutilise les 4 moteurs Stations en mode `customDefis`) | Non (l'élève choisit librement domaine/unité) | Oui (via les 4 moteurs Stations) | Clé dédiée dans `banqueUnitesMethodo.ts` + clés des stations | **99 défis** répartis sur **11 unités** (7 à 10 défis/unité) |
| **Bloc 6a — `بوصلة الورقة (35 بطاقة)`** | `GpsCopieSheet.tsx` (même modale que Bloc 1) | Référence interactive (doublon exact du bouton Hero) | Non | Non | `kunz_methodo_v3` (`gpsUtilisations`) | **35 combinaisons** (7 × 5) |
| **Bloc 6b — `قاموس الأفعال (26 فعلًا)`** | `src/components/methodologie/CarnetPocheMethodo.tsx`, `src/data/methodologie/kitfiMethodo.ts`, `src/data/methodologie/methodeExpress.ts` | Référence statique filtrable (3 onglets : 8 verbes essentiels / 4 règles / 5 moules avant-après) | Non | Non | Aucune | **26 verbes** + **4 règles** + **5 moules** |

---

## Partie B — Analyse détaillée par bloc

### Conteneur parent — `Tadarobati.tsx`, `MethodeExpressPanel.tsx`, `ProgressUnitsPicker.tsx`
- **Ce qu'il sait faire :**
  - `Tadarobati.tsx` gère le switch `المنهجية` / `مواضيع الباك` et ouvre `CarnetPocheMethodo` via le callback `onOuvrirDictionnaire26`.
  - `ProgressUnitsPicker.tsx` permet de régler manuellement l'avancement en classe (`up_to` : « حتى الوحدة » ou `custom` : cases à cocher par unité) et persiste dans `boussole_class_progress_v1`. Par défaut (si aucune progression n'est enregistrée dans `murajih_svt_v1`), `getEffectiveLearnedUnits()` retourne `['u1', 'u2', 'u3']`.
  - `MethodeExpressPanel.tsx` orchestre les 6 blocs, maintient un cache de tirage par station (`batchCacheRef`), et transmet `customDefis` aux 4 modules Stations lorsqu'elles sont ouvertes.
- **Limites, doublons et bugs visibles dans le code :**
  - **En-tête obsolète dans `MethodeExpressPanel.tsx`** : le commentaire en tête annonce « 3 كتل هادئة فقط … <= 80 كلمة », alors que l'écran affiche désormais **6 blocs empilés** (Hero GPS, 10 min, C2 chaîne, C1–C6, Banque 11 unités, 2 outils bas).
  - **Clé `data-testid` dupliquée** : `data-testid="btn-open-gps-copie"` est posé sur **deux** boutons différents (le CTA Hero du Bloc 1 et le bouton `بوصلة الورقة (35 بطاقة)` du Bloc 6a).
  - **Prop `onOuvrirFlashcards` inutilisée** dans `Tadarobati.tsx` (reçue en ligne 62, jamais déstructurée ni rendue — constaté lors de l'audit précédent).

---

### Bloc 1 — `خطة تمريني في نقرتين` (`GpsCopieSheet.tsx`)
- **Ce qu'il sait faire :**
  - Permet en 2 clics (1. verbe de consigne parmi 7 : `GPS_VERBES`, 2. type de document parmi 5 : `GPS_DOCUMENTS`) d'afficher une **carte de bataille** issue de `construireCarteGps(verbeId, docId)` : poche (`العين` / `المخّ` / `المحامي`), checklist cochable avec barème indicatif (`+0.25 ن`, `+0.50 ن`), phrase de démarrage, piège rouge, et pont direct vers un sujet Bac réel (`onOuvrirSujetBacCible`).
  - Incrémente `gpsUtilisations` dans `kunz_methodo_v3` à chaque changement de verbe ou de document.
  - Supporte la fermeture par `Escape` et `useOverlayBackGuard`.
- **Limites, doublons et bugs visibles dans le code :**
  - **Doublon UI strict** : le bouton `افتح بوصلة التمرين` (Bloc 1) et le bouton `بوصلة الورقة (35 بطاقة)` (Bloc 6a) ouvrent **exactement la même modale** `GpsCopieSheet` (même état `gpsOuvert`).
  - **L'état des coches (`coches`) n'est pas persisté** (réinitialisé à chaque fermeture ou changement de verbe/doc).
  - **`gpsDocEstValidePourVerbe` :** l'objet `GPS_VERBES_EXIGEANT_DOC` dans `academie8Min.ts` a **0 clé** (toutes les combinaisons sont donc actuellement actives, mais la garde est prête pour `sadiq`).

---

### Bloc 2 — `إتقان المنهجية في 10 دقائق` (Stations 01–04 + `جولة جديدة`)
- **Ce qu'il sait faire :**
  - 4 stations actives en `FocusShell` (lazy-loaded) avec mode **revanche**, système d'indices (`aideUtilisee`), notation honnête (`calculerPointsEssai`), et fermeture automatique des erreurs liées dans `errorLog` lorsque la station dépasse le seuil de maîtrise.
  - **Station 01 (`Module3Poches.tsx`, 532 lignes)** : surlignage des mots-clés dans une consigne continue, identification du piège, construction du plan en direct, feuille `XRayConsigneSheet` après validation uniquement.
  - **Station 02 (`ModuleSquelette3Unites.tsx`, 473 lignes)** : accordéon ①②③ (domaine/témoin → tendance/valeurs/unité → conclusion) sur courbe interactive (`CourbeInteractive`), phrase live et barème `1.00 / 1`.
  - **Station 03 (`ModuleStyloRouge.tsx`, 392 lignes)** : enquête progressive (Doc أ → Doc ب → mise en relation et validation), barème `2.00`.
  - **Station 04 (`ModuleTexteEtSchema.tsx`, 612 lignes)** : accordéon texte scientifique / schéma comparatif 2 colonnes **ou** mode `correcteur` (repérer les erreurs + attribuer une note sur 2), + bonus papier optionnel.
  - **Rotation (`methodoRotation.ts`)** : `pickRotatedChallenges` filtre le pool combiné (`academie8Min` + `BANQUE_UNITES`) sur `learnedUnitIds`, priorise les défis **non vus** → vus non maîtrisés → maîtrisés hors dernier tirage, en diversifiant les unités. Cliquer `جولة جديدة` incrémente `batchTick` pour forcer un nouveau tirage de 3 défis.
- **Limites, doublons et bugs visibles dans le code :**
  - **Décalage majeur entre les compteurs affichés et les défis réellement disponibles :**
    - Dans `src/utils/methodoStore.ts`, les dénominateurs sont encore calculés à partir des **anciens tableaux V1/hérités** :
      - `TOTAL_POCHES = CARTES_3_POCHES.length + QCM_PIEGES_CONSIGNES.length = 8 + 2 = 10`
      - `TOTAL_SQUELETTE = MOULES_SQUELETTE_3_UNITES.length = 3`
      - `TOTAL_STYLO_ROUGE = COPIES_STYLO_ROUGE.length = 4`
      - `TOTAL_TEXTE_SCHEMA = 4` (codé en dur)
      - Total global `TOTAL_ACADEMIE = 21`, d'où vient le `prog.pct%`.
    - En parallèle, `MethodeExpressPanel.tsx` affiche sous chaque station `متاح من وحداتك: N تحدّيات` calculé sur **`poolForStation(station)`** qui fusionne `academie8Min` V2 (3 défis/station) + `BANQUE_UNITES` (99 défis au total). Les deux chiffres n'utilisent donc **ni la même source ni le même dénominateur**.
  - **`noterRotationVue()` n'enregistre jamais `masteredIdsNew`** : `MethodeExpressPanel.tsx` appelle `appliquerRotationResult(..., items.map(d => d.id), [])` avec un tableau vide `[]`. Les défis réussis ne sont donc jamais marqués maîtrisés dans `boussole_methodo_rotation_v1`.
  - **Bouton `جولة جديدة` sans feedback visuel** : incrémente `batchTick` silencieusement sans toast ni changement de sous-titre indiquant quel lot a été tiré.
  - **Défauts mineurs dans `ModuleTexteEtSchema.tsx`** : condition redondante ligne 70 (`noteChoisie !== null && (declareParfaite || segmentsChoisis.length > 0 || true) && noteChoisie !== null`).

---

### Bloc 3 — `C2 · رتّب الآلية` (`DefiChaineMecanismes.tsx`)
- **Ce qu'il sait faire :**
  - Présente 5 cartes mélangées (4 étapes chronologiques + 1 intrus) via `shuffleChainCards` (garantit que les 4 étapes ne sont jamais déjà dans l'ordre exact à l'affichage).
  - L'élève désigne l'intrus (`دخيل`), place et réordonne les 4 étapes avec des flèches haut/bas, puis valide.
  - Correction honnête (détail intrus + bon ordre si faux), mode « réessayer » sans révéler la solution, puis enregistrement dans `errorSrs` (`recordMistake`, `saveLastResumeState`) en cas d'erreur.
- **Limites, doublons et bugs visibles dans le code :**
  - **Contradiction d'affichage de durée** : l'en-tête de la section affiche **`60 ث`** (ligne 346 de `MethodeExpressPanel.tsx`), tandis que la carte juste en dessous affiche **`2-3 د`** (ligne 362).
  - **Double étiquette `C2`** : ce bloc porte le titre `C2 · رتّب الآلية`, alors que juste en dessous dans le Bloc 4 (`C1–C6`), il existe une autre carte intitulée `C2 — استغلال وثيقة`.
  - **N'utilise pas `learnedUnits`** : `DefiChaineMecanismes` accepte une prop `uniteInitiale?: string`, mais `MethodeExpressPanel.tsx` ne la passe pas (l'élève peut donc tomber sur `u11` même si ses unités activées sont `و1 ← و3`).
  - **Rendu `dangerouslySetInnerHTML`** sur `it.text` / `s.text` (issu de données locales statiques, mais différent de `ScientificText` utilisé partout ailleurs).

---

### Bloc 4 — `تدريب معايير الباك (C1–C6)` (`BacEntrainementCritere.tsx`)
- **Ce qu'il sait faire :**
  - Affiche 4 cartes (C1, C2, C3, C6) avec une question QCM à 3 choix, feedback immédiat, règle Bac (`regleBac`), et enregistrement en cas d'erreur dans `errorSrs` (`recordMistake`).
- **Limites, doublons et bugs visibles dans le code :**
  - **QCM statique et minimaliste** : contrairement aux Stations actives, il s'agit d'un simple QCM passif avec **1 seule question par critère** (4 questions au total codées en dur dans `BacEntrainementCritere.tsx`).
  - **Critères C4 et C5 absents** malgré le titre `تدريب معايير الباك (C1–C6)`.
  - **N'utilise pas `learnedUnits`** : la question C3 porte sur `ACh` / `PPSE` (`u5`) et C6 sur la phosphorylation oxydative (`u7`), même si l'élève est en `و1 ← و3`.
  - **Pas de bouton « suivant » ni de progression persistée** (uniquement `recordMistake` en cas d'erreur).
  - **Bug potentiel de reprise (`saveLastResumeState`)** : enregistre `{ kind: 'chaine', label: 'معيار ...', chainId: exercice.id }` (utilise `kind: 'chaine'` au lieu d'un type propre aux critères).

---

### Bloc 5 — `تدرّب أكثر حسب وحدتك (11 وحدة)` (`BanqueUnitesPanel.tsx`)
- **Ce qu'il sait faire :**
  - Navigation propre par 3 domaines (`d1/d2/d3`) et 11 unités (`u1..u11`) avec pastilles de progression `done/total`.
  - Réutilise directement les 4 moteurs Stations (`Module3Poches`, `ModuleSquelette3Unites`, `ModuleStyloRouge`, `ModuleTexteEtSchema`) en mode `customDefis={[defiActif.defi]}`.
  - Dévoile `فكرة الباك` après réussite du défi.
- **Limites, doublons et bugs visibles dans le code :**
  - **Sous-titre obsolète dans `MethodeExpressPanel.tsx`** : affiche encore `تحدّيان قصيران لكل وحدة` (ligne 404), alors que la banque contient en réalité **99 défis** (soit **7 à 10 défis par unité**, jamais 2 !).
  - **Passe par l'écran d'introduction des stations** : comme les 4 moteurs Stations initialisent `const [intro, setIntro] = useState(true)`, ouvrir un seul défi unitaire depuis `BanqueUnitesPanel` force l'élève à cliquer d'abord sur l'écran d'intro générique de la station.
  - **Note de domaine `d3` potentiellement obsolète** : affiche `وحدات التكتونية مبرمجة في الاختبارات الفصلية وأرشيف الأفكار.` alors que `u9`, `u10` et `u11` contiennent déjà **10 défis chacune** (30 défis actifs).

---

### Bloc 6 — Outils du bas (`بوصلة الورقة` & `قاموس الأفعال`)
- **Ce qu'il sait faire :**
  - **6a `بوصلة الورقة (35 بطاقة)`** : ouvre `GpsCopieSheet` (même modale que Bloc 1).
  - **6b `قاموس الأفعال (26 فعلًا)`** : ouvre `CarnetPocheMethodo` avec 3 onglets : les 8 verbes essentiels (+ recherche et bouton pour afficher les 18 autres), les 4 règles d'or, et les 5 moules avant/après (`0.25/1 → 1/1`).
- **Limites, doublons et bugs visibles dans le code :**
  - **Redondance fonctionnelle entre Bloc 1, Bloc 6a et Bloc 6b** : `بوصلة الورقة` (6a) est le doublon strict de `بوصلة التمرين` (Bloc 1) ; et `CarnetPocheMethodo` (6b) reprend partiellement les règles de poche (`العين / المخّ / المحامي`) déjà exploitées dans `GpsCopieSheet` et `Module3Poches`.

---

## Partie C — Code source complet & Échantillons de données

### C.1 — Composants UI & Logique (code source intégral)

#### `src/components/methodologie/MethodeExpressPanel.tsx`
```tsx
// الشاشة الرئيسية الوحيدة لقسم «المنهجية» — أكاديمية الـ 10 دقائق المضادّة للحظّ + بوصلة التمرين (GPS).
// 3 كتل هادئة فقط: 1) بطاقة Hero GPS  2) مسار 10 دقائق (01 ← 04)  3) زرّ قاموس الأفعال (26).
// صفر SVG، صفر <textarea>، صفر تميمة، <= 80 كلمة على شاشة الاستقبال.

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
import {
  EVENT_METHODO_V3_MAJ,
  calculerProgressionAcademie,
  chargerMethodoV3,
  type EtatMethodoV3,
} from '../../utils/methodoStore';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GpsCopieSheet from './GpsCopieSheet';
import BanqueUnitesPanel from './BanqueUnitesPanel';
import DefiChaineMecanismes from './DefiChaineMecanismes';
import BacEntrainementCritere, { EXERCICES_CRITERES_BAC } from './BacEntrainementCritere';
import ProgressUnitsPicker from './ProgressUnitsPicker';
import {
  DEFIS_POCHES_V2,
  GRAPH_DEFIS,
  ENQUETE_DEFIS,
  DEFIS_TEXTE_SCHEMA_V2,
  type DefiPochesV2,
  type DefiGraphe,
  type DefiEnquete,
  type DefiTexteSchemaV2,
} from '../../data/methodologie/academie8Min';
import { BANQUE_UNITES } from '../../data/methodologie/banqueUnitesMethodo';
import { getEffectiveLearnedUnits } from '../../utils/learnedUnits';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
  type RotatedDefi,
} from '../../utils/methodoRotation';

type StationId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

function banqueDefis(engine: string): Array<Record<string, unknown> & { id: string; unitId?: string }> {
  return BANQUE_UNITES.flatMap((u) =>
    u.defis
      .filter((d) => d.engine === engine)
      .map((d) => ({ ...(d.defi as unknown as Record<string, unknown>), id: d.id, unitId: u.id })),
  );
}

function poolForStation(station: StationId): Array<{ id: string; unitId?: string }> {
  switch (station) {
    case 'poches':
      return [...DEFIS_POCHES_V2, ...banqueDefis('poches')];
    case 'squelette':
      return [...GRAPH_DEFIS, ...banqueDefis('squelette')];
    case 'stylo':
      return [...ENQUETE_DEFIS, ...banqueDefis('stylo')];
    case 'texte_schema':
      return [...DEFIS_TEXTE_SCHEMA_V2, ...banqueDefis('texte_schema')];
  }
}

const Module3Poches = lazy(() => import('./Module3Poches'));
const ModuleSquelette3Unites = lazy(() => import('./ModuleSquelette3Unites'));
const ModuleStyloRouge = lazy(() => import('./ModuleStyloRouge'));
const ModuleTexteEtSchema = lazy(() => import('./ModuleTexteEtSchema'));

export type ModuleAcademieActif = 'poches' | 'squelette' | 'stylo' | 'texte_schema' | null;

interface Props {
  onOuvrirDictionnaire26: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onTravailEffectue?: () => void;
  moduleInitial?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onModuleInitialConsomme?: () => void;
  onStationActiveChange?: (active: boolean) => void;
  ongletTexteSchemaInitial?: 'texte' | 'schema';
  ouvrirGpsInitial?: boolean;
}

function ChargementModule() {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[90] grid place-items-center bg-[var(--studio-canvas)] text-sm font-bold text-[var(--studio-ink-muted)]"
    >
      جاري فتح المحطّة...
    </div>
  );
}

export default function MethodeExpressPanel({
  onOuvrirDictionnaire26,
  onOuvrirSujetBacCible,
  onTravailEffectue,
  moduleInitial = null,
  mouleSqueletteInitial,
  onModuleInitialConsomme,
  onStationActiveChange,
  ongletTexteSchemaInitial = 'texte',
  ouvrirGpsInitial = false,
}: Props) {
  const [etatMethodo, setEtatMethodo] = useState<EtatMethodoV3>(() => chargerMethodoV3());
  const [moduleActif, setModuleActif] = useState<ModuleAcademieActif>(moduleInitial);
  const [mouleSqueletteActif, setMouleSqueletteActif] = useState<MouleSqueletteId | undefined>(
    mouleSqueletteInitial,
  );
  const [gpsOuvert, setGpsOuvert] = useState(ouvrirGpsInitial);
  const [banqueOuverte, setBanqueOuverte] = useState(false);
  const [chaineOuverte, setChaineOuverte] = useState(false);
  const [critereActifId, setCritereActifId] = useState<string | null>(null);
  const [learnedIds, setLearnedIds] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [batchTick, setBatchTick] = useState(0);
  const batchCacheRef = useRef<Record<string, { tick: number; items: RotatedDefi<{ id: string; unitId?: string }>[] }>>({});
  const rotationClosedRef = useRef(false);

  function getBatch(station: StationId) {
    const cached = batchCacheRef.current[station];
    if (cached && cached.tick === batchTick) return cached.items;
    const picked = pickRotatedChallenges({
      pool: poolForStation(station),
      learnedUnitIds: learnedIds,
      count: 3,
      history: chargerRotation()[station] ?? null,
    });
    batchCacheRef.current[station] = { tick: batchTick, items: picked };
    return picked;
  }

  function ouvrirStation(station: StationId) {
    rotationClosedRef.current = false;
    batchCacheRef.current[station] = { tick: -1, items: [] };
    setBatchTick((n) => n + 1);
    setModuleActif(station);
  }

  function noterRotationVue(station: StationId) {
    if (rotationClosedRef.current) return;
    rotationClosedRef.current = true;
    const items = batchCacheRef.current[station]?.items ?? [];
    if (items.length > 0) {
      appliquerRotationResult(chargerRotation(), station, items.map((d) => d.id), []);
    }
  }

  function cloreStation(station: StationId) {
    noterRotationVue(station);
    setModuleActif(null);
  }

  useEffect(() => {
    if (moduleInitial) {
      setModuleActif(moduleInitial);
      setMouleSqueletteActif(mouleSqueletteInitial);
      onModuleInitialConsomme?.();
    }
  }, [moduleInitial, mouleSqueletteInitial, onModuleInitialConsomme]);

  useEffect(() => {
    onStationActiveChange?.(moduleActif !== null || gpsOuvert || banqueOuverte || chaineOuverte || critereActifId !== null);
    return () => {
      onStationActiveChange?.(false);
    };
  }, [moduleActif, gpsOuvert, banqueOuverte, chaineOuverte, critereActifId, onStationActiveChange]);

  useEffect(() => {
    const rafraichir = () => setEtatMethodo(chargerMethodoV3());
    window.addEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
    return () => window.removeEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
  }, []);

  const prog = calculerProgressionAcademie(etatMethodo);

  if (banqueOuverte) {
    return <BanqueUnitesPanel onFermer={() => setBanqueOuverte(false)} />;
  }

  if (chaineOuverte) {
    return (
      <DefiChaineMecanismes
        onFermer={() => setChaineOuverte(false)}
      />
    );
  }

  if (critereActifId) {
    const ex = EXERCICES_CRITERES_BAC.find((e) => e.id === critereActifId);
    if (ex) {
      return <BacEntrainementCritere exercice={ex} onFermer={() => setCritereActifId(null)} />;
    }
  }

  const ouvrirBac2026 = (exoNum: 1 | 2 | 3) => {
    setModuleActif(null);
    onOuvrirSujetBacCible?.('2026-1', exoNum);
  };

  const modules = [
    {
      id: 'poches' as const,
      num: '01',
      titre: 'اقرأ التعليمة',
      duree: '2 د',
      desc: 'الكلمات المفتاحية وهيكل ورقتك وجملة البداية',
      faits: prog.poches.faits,
      total: prog.poches.total,
      termine: prog.poches.termine,
    },
    {
      id: 'squelette' as const,
      num: '02',
      titre: 'حلّل الوثيقة بيدك',
      duree: '2 د',
      desc: 'منحنى، أعمدة مقارنة بالشاهد، ومنحنى مزدوج + استنتاج',
      faits: prog.squelette.faits,
      total: prog.squelette.total,
      termine: prog.squelette.termine,
    },
    {
      id: 'stylo' as const,
      num: '03',
      titre: 'اربط واستدلّ',
      duree: '3 د',
      desc: 'استغلال (أ) ← استغلال (ب) ← الربط والمصادقة',
      faits: prog.styloRouge.faits,
      total: prog.styloRouge.total,
      termine: prog.styloRouge.termine,
    },
    {
      id: 'texte_schema' as const,
      num: '04',
      titre: 'النصّ العلمي، المخطّط وعين المصحّح',
      duree: '3 د',
      desc: 'مقدّمة بمشكل، مخطّط مقارن، وتنقيط /2',
      faits: prog.texteEtSchema.faits,
      total: prog.texteEtSchema.total,
      termine: prog.texteEtSchema.termine,
    },
  ];

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      <div className="flex justify-start px-1">
        <ProgressUnitsPicker
          onApplique={(ids) => {
            setLearnedIds(ids);
            setBatchTick((n) => n + 1);
          }}
        />
      </div>

      {/* 1. بطاقة Hero العليا — GPS الورقة */}
      <section
        data-testid="card-methodo-gps-hero"
        aria-label="بوصلة التمرين في نقرتين"
        className="studio-hero studio-enter p-4 sm:p-6"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="relative z-10 space-y-3">
          <div className="space-y-1">
            <h2 className="font-naskh text-lg font-black leading-snug text-[#F3F6F4] sm:text-xl">
              خطّة تمريني في نقرتين
            </h2>
            <p className="text-xs font-medium leading-relaxed text-[#9BB3A8]">
              الفعل + الوثيقة ← خطوات الورقة وصيغة البداية.
            </p>
          </div>

          <button
            type="button"
            data-testid="btn-open-gps-copie"
            onClick={() => {
              sonClic();
              setGpsOuvert(true);
            }}
            className="studio-cta-primary w-full px-5 text-sm"
          >
            <span>افتح بوصلة التمرين</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      </section>

      {/* 2. مسار «إتقان المنهجية في 10 دقائق» (01 ← 04) */}
      <section
        data-testid="section-academie-8min"
        aria-label="إتقان المنهجية في 10 دقائق"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            إتقان المنهجية في 10 دقائق
          </h3>
          <span
            data-testid="academie-global-pct"
            className="tnum text-xs font-black text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${prog.pct}%`}</BdiLtr>
          </span>
        </div>

        {/* شريط التقدّم العام 0% → 100% */}
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]"
          role="progressbar"
          aria-valuenow={prog.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم مسار 10 دقائق"
        >
          <div
            className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${prog.pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`btn-module-${m.id}`}
              onClick={() => {
                sonClic();
                ouvrirStation(m.id as StationId);
              }}
              className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
            >
              <div
                aria-hidden="true"
                className={`tnum grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-sm font-black ${
                  m.termine
                    ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                }`}
              >
                {m.termine ? <span className="studio-check-glyph" /> : m.num}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                    {m.titre}
                  </span>
                  <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {m.duree} · <BdiLtr>{`${m.faits} / ${m.total}`}</BdiLtr>
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
                  {m.desc}
                </p>
                <p className="mt-0.5 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  متاح من وحداتك: {poolForStation(m.id as StationId).filter((d) => d.unitId !== undefined && learnedIds.includes(d.unitId)).length} تحدّيات
                </p>
              </div>

              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          data-testid="btn-nouvelle-jolee"
          onClick={() => { sonClic(); setBatchTick((n) => n + 1); }}
          className="studio-btn-quiet min-h-[40px] w-full px-4 text-xs"
        >
          <span>جولة جديدة (تحدّيات أخرى من وحداتك) ←</span>
        </button>
      </section>

      {/* C2 — آلية / فهم وثيقة (تدريب سريع) */}
      <section className="studio-enter space-y-2.5" style={{ '--studio-stagger': 2.4 } as React.CSSProperties}>
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            C2 · رتّب الآلية
          </h3>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">60 ث</span>
        </div>
        <button
          type="button"
          data-testid="btn-open-chaine-mecanismes"
          onClick={() => {
            sonClic();
            setChaineOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink)]">
            C2
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">سلسلة آلية (4 خطوات + دخيل)</span>
              <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">2-3 د</span>
            </div>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              رتّب خطوات آلية بيولوجية أو جيولوجية، واكتشف العنصر الدخيل. تصحيح فوري.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </section>

      {/* تدريب معايير الباك (C1–C6) */}
      <section className="studio-enter space-y-2.5" style={{ '--studio-stagger': 2.45 } as React.CSSProperties}>
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            تدريب معايير الباك (C1–C6)
          </h3>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">4 تمارين</span>
        </div>
        <div className="grid gap-2">
          {EXERCICES_CRITERES_BAC.map((ex) => (
            <button
              key={ex.id}
              type="button"
              data-testid={`btn-critere-${ex.id}`}
              onClick={() => { sonClic(); setCritereActifId(ex.id); }}
              className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3 text-right"
            >
              <div aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[11px] font-black text-[var(--studio-ink)]">
                {ex.critere}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-[var(--studio-ink)]">{ex.titre}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">{ex.consigne}</p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section className="studio-enter" style={{ '--studio-stagger': 2.5 } as React.CSSProperties}>
        <button
          type="button"
          data-testid="btn-open-banque-unites"
          onClick={() => { sonClic(); setBanqueOuverte(true); }}
          className="studio-card studio-card-interactive flex w-full items-center justify-between gap-3 p-3.5 text-right"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">مسار إضافي هادئ</p>
            <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">تدرّب أكثر حسب وحدتك (11 وحدة)</p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">تحدّيان قصيران لكل وحدة — بنفس محرّكات المحطّات.</p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </section>

      {/* 3. مرجعان جيبيّان (سطر واحد مضغوط) */}
      <div className="studio-enter grid grid-cols-2 gap-2 pt-1" style={{ '--studio-stagger': 3 } as React.CSSProperties} data-testid="methodo-hub-ref-row">
        <button
          type="button"
          data-testid="btn-open-gps-copie"
          onClick={() => {
            sonClic();
            setGpsOuvert(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">بوصلة الورقة (35 بطاقة)</span>
          <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="btn-open-dictionnaire-26"
          onClick={() => {
            sonClic();
            onOuvrirDictionnaire26();
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">قاموس الأفعال (26 فعلًا)</span>
          <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </div>

      {/* بوصلة التمرين (GPS الورقة) */}
      <GpsCopieSheet
        ouvert={gpsOuvert}
        onFermer={() => setGpsOuvert(false)}
        onOuvrirSujetBacCible={onOuvrirSujetBacCible}
      />

      {/* تحميل كسول للمحطّات الـ 4 داخل FocusShell */}
      {moduleActif && (
        <Suspense fallback={<ChargementModule />}>
          {moduleActif === 'poches' && (
            <Module3Poches
              customDefis={getBatch('poches') as unknown as DefiPochesV2[]}
              onExitCustom={() => cloreStation('poches')}
              onQuitter={() => cloreStation('poches')}
              onTerminer={() => { noterRotationVue('poches'); onTravailEffectue?.(); }}
              onModuleSuivant={() => { cloreStation('poches'); ouvrirStation('squelette'); }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => { setModuleActif(null); setGpsOuvert(true); }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'squelette' && (
            <ModuleSquelette3Unites
              customDefis={getBatch('squelette') as unknown as DefiGraphe[]}
              onExitCustom={() => cloreStation('squelette')}
              mouleInitial={mouleSqueletteActif}
              onQuitter={() => cloreStation('squelette')}
              onTerminer={() => { noterRotationVue('squelette'); onTravailEffectue?.(); }}
              onModuleSuivant={() => { cloreStation('squelette'); ouvrirStation('stylo'); }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => { setModuleActif(null); setGpsOuvert(true); }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'stylo' && (
            <ModuleStyloRouge
              customDefis={getBatch('stylo') as unknown as DefiEnquete[]}
              onExitCustom={() => cloreStation('stylo')}
              onQuitter={() => cloreStation('stylo')}
              onTerminer={() => { noterRotationVue('stylo'); onTravailEffectue?.(); }}
              onModuleSuivant={() => { cloreStation('stylo'); ouvrirStation('texte_schema'); }}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(3) : undefined}
            />
          )}
          {moduleActif === 'texte_schema' && (
            <ModuleTexteEtSchema
              customDefis={getBatch('texte_schema') as unknown as DefiTexteSchemaV2[]}
              onExitCustom={() => cloreStation('texte_schema')}
              onQuitter={() => cloreStation('texte_schema')}
              onTerminer={() => { noterRotationVue('texte_schema'); onTravailEffectue?.(); }}
              ongletInitial={ongletTexteSchemaInitial}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(1) : undefined}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}

```

#### `src/components/methodologie/ProgressUnitsPicker.tsx`
```tsx
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  chargerClassProgress,
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  sauvegarderClassProgress,
  sortUnitIds,
  unitLabel,
  UNIT_ORDER,
} from '../../utils/learnedUnits';

interface Props {
  onApplique?: (learnedUnitIds: string[]) => void;
}

export default function ProgressUnitsPicker({ onApplique }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [effective, setEffective] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [mode, setMode] = useState<'up_to' | 'custom'>('up_to');
  const [maxUnit, setMaxUnit] = useState<number>(() => {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride && saved.mode === 'up_to') return saved.maxUnitNumber;
    const eff = getEffectiveLearnedUnits();
    const nums = eff.map((u) => UNIT_ORDER.indexOf(u) + 1).filter((n) => n > 0);
    return nums.length > 0 ? Math.max(...nums) : 3;
  });
  const [customIds, setCustomIds] = useState<string[]>(() => getEffectiveLearnedUnits());

  const label = useMemo(() => formatLearnedLabel(effective), [effective]);
  const previewIds = mode === 'up_to' ? UNIT_ORDER.slice(0, maxUnit) : sortUnitIds(customIds);

  function ouvrir() {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride) {
      setMode(saved.mode);
      setMaxUnit(saved.maxUnitNumber);
      if (saved.customUnitIds) setCustomIds(saved.customUnitIds);
    }
    setOuvert(true);
  }

  function toggleCustom(unitId: string) {
    setCustomIds((prev) => (prev.includes(unitId) ? prev.filter((u) => u !== unitId) : sortUnitIds([...prev, unitId])));
  }

  function appliquer() {
    const idsToSave = mode === 'custom' ? sortUnitIds(customIds) : UNIT_ORDER.slice(0, maxUnit);
    if (idsToSave.length === 0) return;
    sauvegarderClassProgress({
      mode,
      maxUnitNumber: maxUnit,
      customUnitIds: mode === 'custom' ? idsToSave : undefined,
      hasManualOverride: true,
    });
    const eff = getEffectiveLearnedUnits();
    setEffective(eff);
    onApplique?.(eff);
    setOuvert(false);
  }

  return (
    <>
      <button
        type="button"
        data-testid="progress-units-pill"
        onClick={ouvrir}
        className="inline-flex min-h-[36px] max-w-full items-center gap-1.5 truncate rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1 text-[11px] font-extrabold text-[var(--studio-ink)]"
      >
        <span className="truncate">الوحدات المفعّلة: {label}</span>
        <span className="shrink-0 text-[var(--studio-emerald)]">· تعديل</span>
      </button>

      {ouvert && (
        <div className="fixed inset-0 z-[85] overflow-y-auto bg-black/45" dir="rtl" role="dialog" aria-modal="true" aria-label="أين وصلتَ في القسم؟">
          <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-end px-4 py-5 sm:justify-center">
            <div className="studio-card space-y-4 p-4 sm:p-5" data-testid="progress-units-sheet">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">أين وصلتَ في القسم؟</h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">
                    نختبرك فقط في الوحدات التي درستها (تُضاف وحدات مساري تلقائيًا).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOuvert(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="الوحدات">
                {UNIT_ORDER.map((unitId, idx) => {
                  const n = idx + 1;
                  const actif = previewIds.includes(unitId);
                  return (
                    <button
                      key={unitId}
                      type="button"
                      role={mode === 'up_to' ? 'radio' : 'checkbox'}
                      aria-checked={actif}
                      data-testid={`progress-unit-${unitId}`}
                      onClick={() => {
                        if (mode === 'up_to') setMaxUnit(n);
                        else toggleCustom(unitId);
                      }}
                      className={`min-h-[44px] rounded-xl border px-2 py-2 text-sm font-black transition ${
                        actif
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {unitLabel(unitId)}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {mode === 'up_to' ? `و1 ← و${maxUnit}` : formatLearnedLabel(previewIds)}
                </p>
                {mode === 'up_to' ? (
                  <button
                    type="button"
                    data-testid="progress-custom-toggle"
                    onClick={() => { setMode('custom'); setCustomIds(previewIds); }}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار يدوي لكلّ وحدة
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="progress-upto-toggle"
                    onClick={() => setMode('up_to')}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار «حتى الوحدة»
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="progress-save-btn"
                disabled={previewIds.length === 0}
                onClick={appliquer}
                className="min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white disabled:opacity-45 dark:bg-emerald-600"
              >
                حفظ وتطبيق ←
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

```

#### `src/components/methodologie/GpsCopieSheet.tsx`
```tsx
// المحطّة 04 — بوصلة التمرين في نقرتين (GPS ورقة الامتحان):
// أداة يومية تعمل مع أي تمرين ورقي (فرض، سلسلة، حوليات) أو داخل التطبيق:
// نقرة 1: الفعل الأدائي · نقرة 2: نوع الوثيقة ← بطاقة المعركة (<= 50 كلمة) + قائمة تفاعلية + جسر الباك.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GPS_DOCUMENTS,
  GPS_VERBES,
  construireCarteGps,
  gpsDocEstValidePourVerbe,
  type GpsDocId,
  type GpsVerbeId,
} from '../../data/methodologie/academie8Min';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { enregistrerUtilisationGps } from '../../utils/methodoStore';
import { sonClic, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

export default function GpsCopieSheet({
  ouvert,
  onFermer,
  onOuvrirSujetBacCible,
}: Props) {
  const [verbeId, setVerbeId] = useState<GpsVerbeId>('hallil');
  const [docId, setDocId] = useState<GpsDocId>('courbe');
  const [coches, setCoches] = useState<Record<string, boolean>>({});

  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const carte = construireCarteGps(verbeId, docId);

  function choisirVerbe(id: GpsVerbeId) {
    sonClic();
    setVerbeId(id);
    if (!gpsDocEstValidePourVerbe(id, docId)) {
      setDocId(id === 'sadiq' ? 'deux_figures' : 'courbe');
    }
    setCoches({});
    enregistrerUtilisationGps();
  }

  function choisirDoc(id: GpsDocId) {
    if (!gpsDocEstValidePourVerbe(verbeId, id)) return;
    sonClic();
    setDocId(id);
    setCoches({});
    enregistrerUtilisationGps();
  }

  function basculerCoche(stepId: string) {
    setCoches((prev) => {
      const next = !prev[stepId];
      if (next) sonJuste();
      else sonClic();
      return { ...prev, [stepId]: next };
    });
  }

  const sheet = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="خطّة تمريني في نقرتين"
      data-testid="gps-copie-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        {/* ترويسة مضغوطة */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
              خطّة تمريني في نقرتين
            </h2>
            <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
              تعمل مع ورقتك الآن في الفرض أو السلسلة.
            </p>
          </div>
          <button
            type="button"
            data-testid="gps-close-btn"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق بوصلة التمرين"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 pb-10">
          {/* النقرة 1 — الفعل في السؤال */}
          <section className="space-y-2" aria-label="الفعل في السؤال">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              1. الفعل في السؤال:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_VERBES.map((v) => {
                const actif = v.id === verbeId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`gps-verbe-${v.id}`}
                    aria-pressed={actif}
                    onClick={() => choisirVerbe(v.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition active:scale-[0.97] ${
                      actif
                        ? 'border-[#0f6b4e] bg-[#0f6b4e] text-[#f3f6f4]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النقرة 2 — نوع الوثيقة */}
          <section className="space-y-2" aria-label="نوع الوثيقة في التمرين">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              2. نوع الوثيقة:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_DOCUMENTS.map((d) => {
                const actif = d.id === docId;
                const desactive = !gpsDocEstValidePourVerbe(verbeId, d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    data-testid={`gps-doc-${d.id}`}
                    aria-pressed={actif}
                    disabled={desactive}
                    aria-disabled={desactive}
                    title={desactive ? 'هذا الفعل يتطلّب وثيقة' : undefined}
                    onClick={() => choisirDoc(d.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition ${
                      desactive
                        ? 'cursor-not-allowed border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-45'
                        : actif
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)] active:scale-[0.97]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)] active:scale-[0.97]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النتيجة الفورية — بطاقة المعركة (<= 50 كلمة) */}
          <section
            data-testid="gps-battle-card"
            aria-label="بطاقة المعركة"
            className="studio-card space-y-3 p-4 pb-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                بطاقة المعركة
              </span>
              <span
                data-testid="gps-pocket-badge"
                className="text-xs font-black text-[var(--studio-emerald)]"
              >
                جيب: {carte.pocheLabel}
              </span>
            </div>

            {/* قائمة خطوات الورقة القابلة للتأشير */}
            <div className="space-y-2" role="group" aria-label="خطوات الورقة">
              {carte.checklist.map((step, idx) => {
                const coche = Boolean(coches[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="checkbox"
                    aria-checked={coche}
                    data-testid={`gps-check-${idx}`}
                    onClick={() => basculerCoche(step.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                      coche
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${
                          coche
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        }`}
                      >
                        {coche ? '✓' : ''}
                      </span>
                      <span className={coche ? 'line-through opacity-80' : ''}>
                        {step.texte}
                      </span>
                    </span>
                    <span className="tnum shrink-0 text-[11px] font-black text-[var(--studio-brass)]">
                      <BdiLtr>{step.points}</BdiLtr>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* صيغة البداية المخصّصة */}
            <div
              data-testid="gps-starter-phrase"
              className="rounded-xl border border-emerald-500/25 bg-[var(--studio-emerald-soft)] p-3 text-xs leading-relaxed text-[var(--studio-ink)]"
            >
              <p className="text-[11px] font-black text-[var(--studio-emerald)]">صيغة البداية:</p>
              <p className="mt-1 font-bold">
                <ScientificText text={carte.phraseDemarrage} />
              </p>
            </div>

            {/* الفخّ رقم 1 بالأحمر */}
            <div
              data-testid="gps-red-trap"
              className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] p-3 text-xs font-extrabold leading-relaxed text-[var(--studio-danger-ink)]"
            >
              ✕ <ScientificText text={carte.piegeRouge} />
            </div>

            {/* زرّ الجسر المباشر إلى باك حقيقي */}
            {onOuvrirSujetBacCible && (
              <button
                type="button"
                data-testid="gps-bac-bridge-btn"
                onClick={() => {
                  sonClic();
                  onFermer();
                  onOuvrirSujetBacCible(carte.cibleBac.sujetId, carte.cibleBac.exoNum);
                }}
                className="studio-cta-primary w-full px-4 text-xs sm:text-sm"
              >
                <span>تدرّب على هذه الحالة في باك حقيقي</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheet, document.body) : sheet;
}

```

#### `src/components/methodologie/BacEntrainementCritere.tsx`
```tsx
import { useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';

export interface CritereBacExercice {
  id: string;
  critere: 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
  titre: string;
  consigne: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explication: string;
  regleBac: string;
}

export const EXERCICES_CRITERES_BAC: CritereBacExercice[] = [
  {
    id: 'crit-c1-def',
    critere: 'C1',
    titre: 'C1 — استرجاع دقيق',
    consigne: 'اختر التعريف الأدقّ (مصطلح bac).',
    question: 'ما التعريف الأدق لـ "الاستنساخ"؟',
    options: [
      'تركيب ARNm انطلاقًا من إحدى سلسلتي ADN في النواة بفضل ARN بوليميراز.',
      'تركيب بروتين انطلاقًا من ARNm على مستوى الريبوزوم.',
      'مضاعفة جزيئة ADN بالكامل قبل الانقسام الخلوي.',
    ],
    correctIndex: 0,
    explication: 'الاستنساخ = ADN → ARNm (في النواة). الترجمة = ARNm → بروتين. التضخّم = نسخ ADN نفسه.',
    regleBac: 'C1: مصطلح = تعريف دقيق + مكان + آلية (لا تخلط الاستنساخ بالترجمة).',
  },
  {
    id: 'crit-c2-doc',
    critere: 'C2',
    titre: 'C2 — استغلال وثيقة',
    consigne: 'ما الاستغلال الصحيح لمؤشّر من الوثيقة؟',
    question: 'الوثيقة تُظهر: "بعد حقن الإشعاع، ظهرت الإشعاعية أولًا في النواة ثم في الهيولى". ماذا تستنتج؟',
    options: [
      'الـ ARNm يُصنَّع في النواة ثم ينتقل إلى الهيولى، إذًا هو الناقل الوسيط للمعلومة.',
      'البروتين يُصنَّع في النواة ثم ينتقل إلى الهيولى.',
      'الـ ADN ينتقل من النواة إلى الهيولى لتركيب البروتين.',
    ],
    correctIndex: 0,
    explication: 'المؤشّر (نواة ثم هيولى) + المعارف = ARNm رسول ينتقل. الـ ADN لا يغادر النواة.',
    regleBac: 'C2: استغلال = مؤشّر مأخوذ من الوثيقة + معرفة توظَّف + استنتاج.',
  },
  {
    id: 'crit-c3-meca',
    critere: 'C3',
    titre: 'C3 — تفسير آلية',
    consigne: 'اختر التفسير الآليّ المنطقي (سبب → نتيجة).',
    question: 'لماذا يؤدي تثبّت ACh على مستقبلاته بعد المشبكية إلى زوال استقطاب الغشاء؟',
    options: [
      'لأن ذلك يفتح قنوات Na⁺ الكيميائية فيدخل Na⁺ فيتولّد PPSE (زوال استقطاب).',
      'لأن ACh يدخل إلى داخل العصبون بعد المشبكي عبر الشق المشبكي.',
      'لأن دخول Ca²⁺ إلى النهاية قبل المشبكية يفتح قنوات Na⁺ بعد المشبكية مباشرةً.',
    ],
    correctIndex: 0,
    explication: 'الأوسيط لا يدخل؛ هو يثبّت على مستقبل قنوي فيفتح قناة Na⁺. Ca²⁺ دوره في قبل المشبكي فقط.',
    regleBac: 'C3: التفسير = آلية خطوة بخطوة (مسبّب → تغيير → نتيجة) بمصطلحات دقيقة.',
  },
  {
    id: 'crit-c6-com',
    critere: 'C6',
    titre: 'C6 — تواصل علمي نظيف',
    consigne: 'أيّ إجابة تلتزم بالتواصل العلمي (مصطلح + تنظيم)؟',
    question: 'سؤال: "حدّد مقرّ الفسفرة التأكسدية." أيّ جواب أفضل؟',
    options: [
      'مقرّ الفسفرة التأكسدية هو الغشاء الداخلي للميتوكوندري (الكرات المذنّبة/ATP سنتاز).',
      'تحدث في الميتوكوندري وتُعطي طاقة للخلية.',
      'في الهيولى والميتوكوندري معًا لأن التنفس هناك.',
    ],
    correctIndex: 0,
    explication: 'الجواب الأفضل يحدّد بدقة (الغشاء الداخلي / الكرات المذنّبة) بدل تعميم "الميتوكوندري".',
    regleBac: 'C6: دقة المصطلح + مقرّ محدّد + لا تعميم. كلمة ناقصة = نقطة ناقصة.',
  },
];

interface Props {
  exercice: CritereBacExercice;
  onFermer: () => void;
  onTerminer?: (ok: boolean) => void;
}

export default function BacEntrainementCritere({ exercice, onFermer, onTerminer }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const ok = picked === exercice.correctIndex;

  function choose(i: number) {
    if (checked) return;
    tapLight();
    setPicked(i);
  }

  function validate() {
    if (picked === null || checked) return;
    setChecked(true);
    const success = picked === exercice.correctIndex;
    try {
      saveLastResumeState({ kind: 'chaine', label: `معيار ${exercice.critere}`, chainId: exercice.id });
      if (!success) {
        recordMistake({
          id: `critere:${exercice.id}`,
          source: 'bac',
          titleAr: exercice.titre,
          mistakeSummaryAr: 'اختيار غير مطابق لمعيار التصحيح.',
          correctRuleAr: exercice.regleBac,
          questionPromptAr: exercice.question,
          options: [exercice.options[exercice.correctIndex].slice(0, 72), exercice.options[(exercice.correctIndex + 1) % 3].slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.(success);
    } catch {
      // no-op
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">تدريب معيار باك</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">{exercice.titre}</h2>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <p className="text-[12px] font-bold text-[var(--studio-ink-muted)]">{exercice.consigne}</p>
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{exercice.question}</p>
        </div>

        <div className="grid gap-2">
          {exercice.options.map((opt, i) => {
            let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (checked && i === exercice.correctIndex) cls = 'border-emerald-500/50 bg-emerald-500/10';
            if (checked && picked === i && i !== exercice.correctIndex) cls = 'border-rose-500/50 bg-rose-500/10';
            if (!checked && picked === i) cls = 'border-sky-400/60 bg-sky-500/10';
            return (
              <button key={i} type="button" onClick={() => choose(i)} disabled={checked} className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] leading-relaxed text-[var(--studio-ink)] ${cls}`}>
                {opt}
              </button>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={picked === null} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${picked !== null ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{ok ? 'مطابق لمعيار الباك.' : 'ليس مطابقًا تمامًا.'}</p>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--studio-ink)]">{exercice.explication}</p>
            <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 text-[12px] font-bold text-[var(--studio-ink)] dark:bg-black/10">{exercice.regleBac}</p>
            <button type="button" onClick={onFermer} className="mt-3 min-h-[44px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600">إغلاق</button>
          </div>
        )}
      </div>
    </div>
  );
}

```

#### `src/components/methodologie/BanqueUnitesPanel.tsx`
```tsx
import { useMemo, useState } from 'react';
import {
  BANQUE_DOMAINES,
  BANQUE_UNITES,
  compterDefisReussis,
  lireProgressionBanque,
  marquerDefiBanqueReussi,
  type BanqueDefi,
} from '../../data/methodologie/banqueUnitesMethodo';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import Module3Poches from './Module3Poches';
import ModuleSquelette3Unites from './ModuleSquelette3Unites';
import ModuleStyloRouge from './ModuleStyloRouge';
import ModuleTexteEtSchema from './ModuleTexteEtSchema';

interface Props {
  onFermer: () => void;
}

const ENGINE_LABEL: Record<BanqueDefi['engine'], string> = {
  poches: 'اقرأ التعليمة',
  squelette: 'حلّل الوثيقة',
  stylo: 'اربط واستدلّ',
  texte_schema: 'عيّن المصحّح',
};

export default function BanqueUnitesPanel({ onFermer }: Props) {
  const [domaineId, setDomaineId] = useState<'d1' | 'd2' | 'd3'>('d1');
  const [uniteId, setUniteId] = useState<string>('u1');
  const [progression, setProgression] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [defiActif, setDefiActif] = useState<BanqueDefi | null>(null);

  const domaine = BANQUE_DOMAINES.find((d) => d.id === domaineId) ?? BANQUE_DOMAINES[0];
  const unitesDomaine = useMemo(() => BANQUE_UNITES.filter((u) => u.domaineId === domaine.id), [domaine.id]);
  const uniteActive = useMemo(() => BANQUE_UNITES.find((u) => u.id === uniteId) ?? unitesDomaine[0], [uniteId, unitesDomaine]);

  function choisirDomaine(id: 'd1' | 'd2' | 'd3') {
    sonClic();
    setDomaineId(id);
    const first = BANQUE_UNITES.find((u) => u.domaineId === id);
    if (first) setUniteId(first.id);
  }

  function ouvrirDefi(defi: BanqueDefi) {
    sonClic();
    setDefiActif(defi);
  }

  function terminerDefi(defiId: string) {
    const next = marquerDefiBanqueReussi(defiId);
    setProgression(next);
    setDefiActif(null);
  }

  function fermerDefi() {
    setDefiActif(null);
  }

  if (defiActif) {
    if (defiActif.engine === 'poches') {
      return <Module3Poches onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'squelette') {
      return <ModuleSquelette3Unites onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'stylo') {
      return <ModuleStyloRouge onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    return <ModuleTexteEtSchema onQuitter={fermerDefi} customDefis={[defiActif.defi]} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
  }

  return (
    <div data-testid="banque-unites-panel" dir="rtl" className="space-y-4">
      <section className="studio-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">مسار إضافي هادئ</p>
            <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">تدرّب أكثر حسب وحدتك</h2>
            <p className="text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">اختر المجال ثمّ وحدتك وتمرّن في دقيقتين بنفس الطريقة.</p>
          </div>
          <button type="button" data-testid="banque-close-btn" onClick={() => { sonClic(); onFermer(); }} className="studio-btn-quiet min-h-[44px] px-3 text-xs">رجوع</button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="المجالات">
          {BANQUE_DOMAINES.map((d) => {
            const active = d.id === domaineId;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`banque-domain-${d.id}`}
                onClick={() => choisirDomaine(d.id)}
                className={`min-h-[44px] rounded-xl border px-2 py-2 text-[11px] font-black leading-snug transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {domaineId === 'd3' && (
          <p data-testid="banque-d3-note" className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-bold leading-relaxed text-amber-800 dark:text-amber-200">
            وحدات التكتونية مبرمجة في الاختبارات الفصلية وأرشيف الأفكار.
          </p>
        )}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="الوحدات">
          {unitesDomaine.map((u) => {
            const active = u.id === uniteActive?.id;
            const done = compterDefisReussis(u.id, progression);
            const total = u.defis.length;
            return (
              <button
                key={u.id}
                type="button"
                data-testid={`banque-unit-${u.id}`}
                onClick={() => { sonClic(); setUniteId(u.id); }}
                className={`min-h-[44px] shrink-0 rounded-full border px-3 py-2 text-[11px] font-black transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                <span>{u.titre}</span>
                <span className="mr-1 tnum">{total > 0 ? (done >= total ? ' ✓' : ` ${done}/${total}`) : ''}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2.5" data-testid="banque-defis-list">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-black text-[var(--studio-ink)]">{uniteActive?.titre}</h3>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${compterDefisReussis(uniteActive?.id ?? '', progression)}/${uniteActive?.defis.length ?? 0}`}</BdiLtr>
          </span>
        </div>

        {(uniteActive?.defis.length ?? 0) === 0 ? (
          <div data-testid="banque-empty-unit" className="studio-card p-4 text-sm font-bold text-[var(--studio-ink-muted)]">
            تحدّيات هذه الوحدة تُضاف في المرحلة التالية.
          </div>
        ) : (
          <div className="grid gap-2.5">
            {uniteActive?.defis.map((d) => {
              const done = Boolean(progression[d.id]);
              return (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`banque-defi-${d.id}`}
                  onClick={() => ouvrirDefi(d)}
                  className="studio-card studio-card-interactive w-full p-4 text-right"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--studio-surface-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink-muted)]">{ENGINE_LABEL[d.engine]}</span>
                        <span className="text-[10px] font-bold text-[var(--studio-ink-muted)]">{d.duree}</span>
                      </div>
                      <p className="text-sm font-black leading-snug text-[var(--studio-ink)]">{d.titre}</p>
                    </div>
                    <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-sm font-black ${done ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}>
                      {done ? '✓' : '←'}
                    </div>
                  </div>
                  <div className={`mt-3 rounded-xl px-3 py-2 text-[11px] font-bold leading-relaxed ${done ? 'bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'bg-[var(--studio-surface-soft)] text-[var(--studio-ink-muted)]'}`}>
                    <span className="ml-1">فكرة الباك:</span>
                    <span>{done ? d.ideeBac : 'تظهر بعد إنجاز التحدّي.'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

```

#### `src/components/methodologie/CarnetPocheMethodo.tsx`
```tsx
// كراس الجيب المنهجي — موحّد بنظام التصميم `studio-*` (وضع نهاري + ليلي).
// يبرز الأفعال الـ 8 الأساسية التي تصنع 90% من نقطة الباك، والـ 18 الأخرى خلف البحث أو زرّ التوسيع.

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { VERBES_ADAIYA_26, filtrerVerbes26 } from '../../data/methodologie/kitfiMethodo';
import { MOULES_BAC_5 } from '../../data/methodologie/methodeExpress';
import { sonClic } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

type OngletCarnet = 'regles' | 'verbes' | 'exemples';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  ongletInitial?: OngletCarnet;
}

/** الأفعال الأدائية الثمانية الأساسية التي تمثّل 90% من نقطة الباك. */
export const IDS_VERBES_ESSENTIELS_8 = [
  'v06', // حلّل
  'v12', // فسّر
  'v07', // قارن
  'v14', // استنتج
  'v17', // بيّن / وضّح
  'v16', // اشرح
  'v19', // اقترح فرضية
  'v20', // صادق على / تحقّق من
] as const;

const REGLES_POCHE = [
  {
    titre: '1. خطوات التحليل (معيار الباك)',
    points: [
      'تعريف الوثيقة: نوعها + محور التراتيب بدلالة الفواصل + الشروط (+0.25 ن).',
      'تفكيك المعطيات: تقسيم المجالات بالأرقام والوحدات دون أي «لأنّ».',
      'العلاقة البيانية: «كلّما زاد X زاد/تناقص Y» — ممنوع «هذا يدلّ على» داخل التحليل!',
      'الاستنتاج: إجابة مباشرة عن هدف السياق دون تكرار أرقام المنحنى.',
    ],
  },
  {
    titre: '2. العين ≠ المخّ ≠ المحامي',
    points: [
      'العين (حلّل، قارن، استخرج): ما تراه بالأرقام والوحدات بلا تفسير.',
      'المخّ (فسّر، علّل، اشرح بلا وثيقة): آلية علمية مباشرة من مكتسباتك.',
      'المحامي (باستغلال الوثيقة، بيّن، صادق): استغلّ كلّ شكل ← استنتاجات ← ربط وحكم.',
    ],
  },
  {
    titre: '3. الرسوم الـ 3 والمخطط التحصيلي',
    points: [
      'رسم وظيفي: تسلسل زمني بأرقام (1 ← 2 ← 3) + أسهم + مفتاح + عنوان.',
      'رسم تفسيري: بنية جزيئية وروابط وتكامل بنيوي.',
      'مخطّط تحصيلي: إطارات نصّية + أسهم + عمودان (طبيعي | دواء/خلل) + عنوان مؤطّر.',
    ],
  },
  {
    titre: '4. عبارات ممنوعة ✕ ← صياغة وزارية ✓',
    points: [
      '✕ «المنحنى يصعد» ← ✓ «تتزايد قيمة [المتغيّر] من ... إلى ...».',
      '✕ «الإنزيم يموت» ← ✓ «تتكسّر الروابط فتتخرّب بنيته الفراغية».',
      '✕ «ربما سبب المرض...» ← ✓ جملة سببية جازمة قابلة للاختبار دون «ربما».',
      '✕ «الجسم المضاد يقتل الميكروب» ← ✓ «يشكّل معقّدًا مناعيًا يُبطل مفعوله ويُسهّل بلعمته».',
    ],
  },
];

export default function CarnetPocheMethodo({
  ouvert,
  onFermer,
  ongletInitial = 'verbes',
}: Props) {
  useOverlayBackGuard(ouvert, onFermer);
  const [onglet, setOnglet] = useState<OngletCarnet>(ongletInitial);
  const [recherche, setRecherche] = useState('');
  const [voirTousLesVerbes, setVoirTousLesVerbes] = useState(false);

  const verbesEssentiels = useMemo(() => {
    const parId = new Map(VERBES_ADAIYA_26.map((v) => [v.id, v]));
    return IDS_VERBES_ESSENTIELS_8.map((id) => parId.get(id)).filter(
      (v): v is (typeof VERBES_ADAIYA_26)[number] => Boolean(v),
    );
  }, []);

  const verbesAffiches = useMemo(() => {
    const q = recherche.trim();
    if (q) return filtrerVerbes26('tous', q);
    if (voirTousLesVerbes) {
      const idsTop = new Set<string>(IDS_VERBES_ESSENTIELS_8);
      return [...verbesEssentiels, ...VERBES_ADAIYA_26.filter((v) => !idsTop.has(v.id))];
    }
    return verbesEssentiels;
  }, [recherche, verbesEssentiels, voirTousLesVerbes]);

  useEffect(() => {
    if (!ouvert) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const autresCount = VERBES_ADAIYA_26.length - verbesEssentiels.length;

  const modal = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="قاموس الأفعال الأدائية"
      data-testid="carnet-poche-methodo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3.5 sm:px-5">
          <div>
            <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
              مرجع فوري دون مغادرة تمرينك
            </p>
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)] sm:text-lg">
              قاموس الأفعال الأدائية (<BdiLtr>26</BdiLtr>)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق قاموس الأفعال"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div
          role="tablist"
          aria-label="أقسام كراس الجيب المنهجي"
          className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 sm:gap-2 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'verbes'}
            data-testid="carnet-tab-verbes"
            onClick={() => {
              sonClic();
              setOnglet('verbes');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'verbes'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            الأفعال الـ 8 الأساسية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'regles'}
            data-testid="carnet-tab-regles"
            onClick={() => {
              sonClic();
              setOnglet('regles');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'regles'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            4 قواعد ذهبية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'exemples'}
            data-testid="carnet-tab-exemples"
            onClick={() => {
              sonClic();
              setOnglet('exemples');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'exemples'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            قبل <BdiLtr>0.25</BdiLtr> ← بعد <BdiLtr>1/1</BdiLtr>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {onglet === 'exemples' ? (
            <div className="space-y-3" data-testid="carnet-exemples-list">
              {MOULES_BAC_5.map((m) => (
                <article
                  key={m.id}
                  data-testid={`carnet-exemple-${m.id}`}
                  className="studio-card space-y-2.5 p-3.5 text-xs leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                      {m.titre}
                    </h3>
                    <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                      <ScientificText text={m.sourceBac} />
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 py-2 text-[var(--studio-danger-ink)]">
                    <p className="text-[11px] font-black">
                      ✕ قبل (<BdiLtr>0.25/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-semibold">
                      <ScientificText text={m.avant025} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-[var(--studio-success-ink)]">
                    <p className="text-[11px] font-black">
                      ✓ بعد (<BdiLtr>1/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-bold">
                      <ScientificText text={m.apres100} />
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : onglet === 'regles' ? (
            <div className="space-y-3">
              {REGLES_POCHE.map((bloc) => (
                <section
                  key={bloc.titre}
                  className="studio-card p-4"
                >
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                    {bloc.titre}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
                    {bloc.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-[var(--studio-emerald)]" aria-hidden="true">
                          •
                        </span>
                        <span>
                          <ScientificText text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <label htmlFor="poche-verbe-search" className="sr-only">
                ابحث عن فعل أدائي
              </label>
              <input
                id="poche-verbe-search"
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="ابحث في كلّ الأفعال (26 فعلًا: سمّ، أثبت، مخطّط...)"
                className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm font-semibold text-[var(--studio-ink)] placeholder:text-[var(--studio-ink-muted)] focus:border-[var(--studio-emerald)] focus:outline-none"
              />

              {!recherche.trim() && (
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  الأفعال الـ 8 الأكثر ورودًا (تمثّل <BdiLtr>90%</BdiLtr> من نقطة الباك):
                </p>
              )}

              <div className="space-y-2.5" data-testid="carnet-verbes-list">
                {verbesAffiches.map((v) => (
                  <div
                    key={v.id}
                    data-testid={`carnet-verbe-${v.id}`}
                    className="studio-card p-3.5 text-xs leading-relaxed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                        {v.verbe}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                        {v.typeTache === 'complexe' ? 'مهمة مركّبة' : 'مهمة بسيطة'}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-[var(--studio-ink)]">
                      <ScientificText text={v.roleExact} />
                    </p>
                    <p className="mt-2 rounded-lg bg-[var(--studio-emerald-soft)] px-2.5 py-1.5 font-bold text-[var(--studio-emerald)]">
                      ✓ <ScientificText text={v.formuleGarantie} />
                    </p>
                  </div>
                ))}
                {verbesAffiches.length === 0 && (
                  <p className="py-6 text-center text-xs font-bold text-[var(--studio-ink-muted)]">
                    لا توجد نتيجة لـ «{recherche}» — جرّب كلمة أقصر.
                  </p>
                )}
              </div>

              {!recherche.trim() && autresCount > 0 && (
                <button
                  type="button"
                  data-testid="btn-toggle-all-verbes"
                  onClick={() => {
                    sonClic();
                    setVoirTousLesVerbes((v) => !v);
                  }}
                  className="studio-btn-quiet w-full min-h-[44px] px-3 text-xs"
                >
                  {voirTousLesVerbes
                    ? 'إخفاء الأفعال الإضافية'
                    : `عرض الـ ${autresCount} فعلًا الأخرى`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}

```

#### `src/components/methodologie/DefiChaineMecanismes.tsx`
```tsx
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, AlertCircle, RotateCcw, X } from 'lucide-react';
import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../../data/methodologie/chainesMecanismes';
import { UNITE_PAR_ID } from '../../data/programme';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  uniteInitiale?: string;
  chainIdInitiale?: string;
  onTerminer?: (resultat: { chainId: string; ok: boolean }) => void;
  onFermer: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isIdentityDisplay(items: { id: string }[], chain: ChaineMecanismeDefi): boolean {
  const stepIds = new Set(chain.steps.map((s) => s.id));
  const shown = items.filter((it) => stepIds.has(it.id)).map((it) => it.id);
  const correct = chain.steps.map((s) => s.id);
  return shown.length === correct.length && shown.every((id, i) => id === correct[i]);
}

export function shuffleChainCards(chain: ChaineMecanismeDefi): { id: string; text: string }[] {
  const all = [...chain.steps, chain.intrus];
  for (let attempt = 0; attempt < 10; attempt++) {
    const shuffled = shuffle(all);
    if (!isIdentityDisplay(shuffled, chain)) return shuffled;
  }
  // Secours déterministe : échanger les deux premières cartes du tirage identité.
  const fallback = shuffle(all);
  if (isIdentityDisplay(fallback, chain) && fallback.length >= 2) {
    [fallback[0], fallback[1]] = [fallback[1], fallback[0]];
  }
  return fallback;
}

function pickChain(unitId?: string): ChaineMecanismeDefi {
  const pool = unitId ? CHAINES_MECANISMES.filter((c) => c.unitId === unitId) : [];
  const src = pool.length > 0 ? pool : CHAINES_MECANISMES;
  return src[Math.floor(Math.random() * src.length)] ?? CHAINES_MECANISMES[0];
}

export default function DefiChaineMecanismes({ uniteInitiale, chainIdInitiale, onTerminer, onFermer }: Props) {
  const [chain, setChain] = useState<ChaineMecanismeDefi>(() => {
    const byId = chainIdInitiale ? CHAINES_MECANISMES.find((c) => c.id === chainIdInitiale) : undefined;
    return byId ?? pickChain(uniteInitiale);
  });
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [essais, setEssais] = useState(0);

  const shuffled = useMemo(() => shuffleChainCards(chain), [chain]);

  function resetFor(next: ChaineMecanismeDefi) {
    setChain(next);
    setIntrusPick(null);
    setOrder([]);
    setChecked(false);
    setEssais(0);
  }

  function reessayer() {
    tapLight();
    setChecked(false);
    setIntrusPick(null);
    setOrder([]);
  }

  // Ensure order/intrus are clean if chain identity changes (useMemo shuffle is per chain)
  // when chain changes, we reset via resetFor.

  const correctOrder = chain.steps.map((s) => s.id);
  const remaining = shuffled.filter((it) => it.id !== intrusPick && !order.includes(it.id));

  function pickIntrus(id: string) {
    if (checked) return;
    tapLight();
    setIntrusPick((prev) => (prev === id ? null : id));
    setOrder((o) => o.filter((x) => x !== id));
  }
  function addStep(id: string) {
    if (checked || id === intrusPick || order.includes(id)) return;
    tapLight();
    setOrder((o) => [...o, id]);
  }
  function removeStep(id: string) {
    if (checked) return;
    tapLight();
    setOrder((o) => o.filter((x) => x !== id));
  }
  function move(id: string, dir: -1 | 1) {
    if (checked) return;
    const idx = order.indexOf(id);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= order.length) return;
    tapLight();
    const copy = order.slice();
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setOrder(copy);
  }

  const intrusOk = intrusPick === chain.intrus.id;
  const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
  const allOk = intrusOk && orderOk;
  const canCheck = intrusPick !== null && order.length === correctOrder.length;

  function validate() {
    if (!canCheck || checked) return;
    setChecked(true);
    setEssais((n) => n + 1);
    try {
      saveLastResumeState({ kind: 'chaine', label: `آلية · ${chain.unitLabel}`, unitId: chain.unitId, chainId: chain.id });
      if (!(intrusOk && orderOk)) {
        recordMistake({
          id: `chain:${chain.id}`,
          source: 'chaine',
          unitId: chain.unitId,
          titleAr: `${chain.unitLabel} · آلية`,
          mistakeSummaryAr: !intrusOk ? 'اختيار الدخيل كان خاطئًا.' : 'ترتيب خطوات الآلية كان خاطئًا.',
          correctRuleAr: chain.bacIdea,
          questionPromptAr: `ما الخطوة الأولى الصحيحة: ${chain.question}`,
          options: [chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 72), chain.steps[2].text.replace(/<[^>]+>/g, '').slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.({ chainId: chain.id, ok: intrusOk && orderOk });
    } catch {
      // no-op
    }
  }

  function nextChain() {
    const pool = CHAINES_MECANISMES.filter((c) => c.id !== chain.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? CHAINES_MECANISMES[0];
    resetFor(pick);
  }

  const unitTitle = UNITE_PAR_ID[chain.unitId]?.titre ?? chain.unitId;

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">C2 · فهم آلية / وثيقة</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">رتّب الآلية</h2>
          <p className="mt-0.5 text-[12px] text-[var(--studio-ink-muted)]">{chain.unitLabel} — {unitTitle}</p>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{chain.question}</p>
          <p className="mt-2 text-[11px] text-[var(--studio-ink-muted)]">اختر العنصر الدخيل (1)، ثم رتّب الخطوات الأربع بالترتيب الصحيح.</p>
        </div>

        <div className="space-y-2">
          {shuffled.map((it) => {
            const isIntrus = intrusPick === it.id;
            const inOrder = order.includes(it.id);
            const pos = order.indexOf(it.id);
            const isActualIntrus = it.id === chain.intrus.id;
            let border = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (!checked && (isIntrus || inOrder)) border = 'border-[var(--studio-ink)]/45 bg-[var(--studio-surface-muted)]';
            if (checked && isActualIntrus) border = 'border-rose-400/60 bg-rose-500/10';
            if (checked && !isActualIntrus && inOrder) border = pos === correctOrder.indexOf(it.id) ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-400/60 bg-amber-500/5';
            return (
              <div key={it.id} className={`rounded-xl border px-3 py-2 ${border}`}>
                <div className="flex items-start gap-2">
                  <div className="flex shrink-0 flex-col gap-1">
                    <button type="button" disabled={checked} onClick={() => pickIntrus(it.id)} className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${isIntrus ? 'bg-[var(--studio-ink)] text-white' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>دخيل</button>
                    {!isIntrus && !inOrder && (
                      <button type="button" disabled={checked} onClick={() => addStep(it.id)} className="min-h-[32px] rounded-lg bg-[var(--studio-surface-muted)] px-2 text-[10px] font-black text-[var(--studio-ink-muted)]">رتّب</button>
                    )}
                    {inOrder && !checked && (
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(it.id, -1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => move(it.id, 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowDown className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {inOrder && <span className="mb-1 inline-flex rounded-md bg-[var(--studio-ink)] px-1.5 py-0.5 text-[10px] font-black text-white">#{pos + 1}</span>}
                    <p className="text-[12px] leading-relaxed text-[var(--studio-ink)]" dangerouslySetInnerHTML={{ __html: it.text }} />
                    {inOrder && !checked && (
                      <button type="button" onClick={() => removeStep(it.id)} className="mt-1 text-[10px] font-bold text-[var(--studio-ink-muted)] underline">إزالة من الترتيب</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={!canCheck} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${canCheck ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق من الترتيب ←
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {allOk ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{allOk ? 'صحيح — آلية منطقية.' : 'تصحيح صادق:'}</p>
            </div>
            <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-[var(--studio-ink)]">
              <p><span className="font-bold">الدخيل: </span>{intrusOk ? 'صحيح ✅' : 'خطأ ❌'} — {chain.explicationIntrus}</p>
              <p><span className="font-bold">الترتيب: </span>{orderOk ? 'صحيح ✅' : 'إعادة ترتيب مطلوبة ❌'}</p>
              {!orderOk && (
                <ol className="mt-1 list-decimal space-y-1 pr-5">
                  {chain.steps.map((s) => <li key={s.id} dangerouslySetInnerHTML={{ __html: s.text }} />)}
                </ol>
              )}
              <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 font-bold dark:bg-black/10">فكرة الباك: {chain.bacIdea}</p>
            </div>
            {!allOk ? (
              <div className="mt-3 space-y-2">
                <button type="button" onClick={reessayer} className="min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-white">
                  🔥 أعد الترتيب
                </button>
                {essais >= 1 && (
                  <div className="flex gap-2">
                    <button type="button" onClick={nextChain} className="min-h-[40px] flex-1 rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                      تخطّي / آلية أخرى
                    </button>
                    <button type="button" onClick={onFermer} className="min-h-[40px] rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">إغلاق</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={nextChain} className="min-h-[44px] flex-1 rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600 inline-flex items-center justify-center gap-2">
                  <RotateCcw className="h-4 w-4" /> آلية أخرى
                </button>
                <button type="button" onClick={onFermer} className="min-h-[44px] rounded-xl border border-[var(--studio-border)] px-4 py-2 text-sm font-bold text-[var(--studio-ink)]">إغلاق</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

```

#### `src/utils/methodoRotation.ts`
```ts
// Rotation auto des défis méthodo filtrée sur les unités apprises (440×844 safe, pur + persistance tolérante).

export interface RotationEntry {
  lastShownIds: string[];
  seenIds: string[];
  masteredIds: string[];
}

export type RotationMap = Record<string, RotationEntry>;

export const CLE_ROTATION = 'boussole_methodo_rotation_v1';
export const ROTATION_COUNT = 3;

export interface RotatableDefi {
  id: string;
  unitId?: string;
}

export type RotatedDefi<T extends RotatableDefi> = T & { isMethodOnlyFallback: boolean };

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function normalizeEntry(raw: unknown): RotationEntry {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const arr = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  return {
    lastShownIds: arr(r.lastShownIds),
    seenIds: arr(r.seenIds),
    masteredIds: arr(r.masteredIds),
  };
}

export function chargerRotation(): RotationMap {
  const st = storage();
  if (!st) return {};
  try {
    const raw = st.getItem(CLE_ROTATION);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: RotationMap = {};
    for (const [k, v] of Object.entries(parsed)) out[k] = normalizeEntry(v);
    return out;
  } catch {
    return {};
  }
}

export function sauvegarderRotation(map: RotationMap): void {
  try {
    storage()?.setItem(CLE_ROTATION, JSON.stringify(map));
  } catch {
    // best-effort
  }
}

function withFallback<T extends RotatableDefi>(items: T[]): RotatedDefi<T>[] {
  return items.map((d) => ({ ...d, isMethodOnlyFallback: false }));
}

/** Choisit, au sein d'une tranche, en privilégiant des unitId distincts. */
function pickDiverse<T extends RotatableDefi>(items: T[], alreadyPicked: readonly T[], need: number): T[] {
  const picked: T[] = [];
  const usedUnits = new Set(alreadyPicked.map((d) => d.unitId));
  const remaining = [...items];
  while (picked.length < need && remaining.length > 0) {
    let idx = remaining.findIndex((d) => !d.unitId || !usedUnits.has(d.unitId));
    if (idx === -1) idx = 0;
    const [choice] = remaining.splice(idx, 1);
    picked.push(choice);
    if (choice.unitId) usedUnits.add(choice.unitId);
  }
  return picked;
}

export function pickRotatedChallenges<T extends RotatableDefi>(args: {
  pool: readonly T[];
  learnedUnitIds: readonly string[];
  count?: number;
  history?: RotationEntry | null;
}): RotatedDefi<T>[] {
  const count = Math.max(0, Math.floor(args.count ?? ROTATION_COUNT));
  const learned = new Set(args.learnedUnitIds);
  const seen = new Set(args.history?.seenIds ?? []);
  const mastered = new Set(args.history?.masteredIds ?? []);
  const lastShown = new Set(args.history?.lastShownIds ?? []);

  const inScope = args.pool.filter((d) => d.unitId !== undefined && learned.has(d.unitId));

  const tranche1 = inScope.filter((d) => !seen.has(d.id));
  const tranche2 = inScope.filter((d) => seen.has(d.id) && !mastered.has(d.id) && !lastShown.has(d.id));
  const tranche3 = inScope.filter((d) => mastered.has(d.id) && !lastShown.has(d.id));
  const inTranches = new Set([...tranche1, ...tranche2, ...tranche3].map((d) => d.id));
  const tranche4 = inScope.filter((d) => !inTranches.has(d.id));

  const picked: T[] = [];
  for (const tranche of [tranche1, tranche2, tranche3, tranche4]) {
    if (picked.length >= count) break;
    picked.push(...pickDiverse(tranche, picked, count - picked.length));
  }

  const out: RotatedDefi<T>[] = withFallback(picked);
  if (out.length < count) {
    const pickedIds = new Set(out.map((d) => d.id));
    for (const d of args.pool) {
      if (out.length >= count) break;
      if (pickedIds.has(d.id)) continue;
      out.push({ ...d, isMethodOnlyFallback: true });
      pickedIds.add(d.id);
    }
  }
  return out;
}

export function appliquerRotationResult(
  map: RotationMap,
  stationId: string,
  pickedIds: readonly string[],
  masteredIdsNew: readonly string[] = [],
): RotationMap {
  const prev = map[stationId] ?? { lastShownIds: [], seenIds: [], masteredIds: [] };
  const seen = [...new Set([...prev.seenIds, ...pickedIds])];
  const mastered = [...new Set([...prev.masteredIds, ...masteredIdsNew])];
  const next: RotationMap = {
    ...map,
    [stationId]: { lastShownIds: [...pickedIds], seenIds: seen, masteredIds: mastered },
  };
  sauvegarderRotation(next);
  return next;
}

```

---

### C.2 — Résumés d'interface des 4 modules Stations (tous > 350 lignes)

#### `Module3Poches.tsx` (532 lignes)
- **Props :** `onQuitter`, `onTerminer?`, `onModuleSuivant?`, `onOuvrirBac2026?`, `onOuvrirGps?`, `onOuvrirCarnet?`, `customDefis?: readonly DefiPochesV2[]`, `onExitCustom?`, `onCustomDefiComplete?: (defiId: string) => void`.
- **États principaux :** `intro` (true), `phase` (`'principal' | 'revanche'`), `index`, `surlignes: string[]`, `etape1Confirmee`, `piegeChoisi`, `resultat: ResultatPoches | null`, `validee`, `pointsActuel`, `pointsSession`, `essaisRates`, `aideUtilisee`, `revanche: EtatRevanche`, `termine`.
- **Flux & scoring :** Intro → surlignage des jetons requis + confirmation → choix du piège d'élève → `evaluerDefiPoches` → `calculerPointsEssai`, `enregistrerCartePoche`, `onCustomDefiComplete`. En cas d'erreur : `recordMistake` (`errorSrs`) + `enregistrerErreurMethodo` (`errorLog`) + ajout à la file `revanche`. `XRayConsigneSheet` accessible après validation uniquement.

#### `ModuleSquelette3Unites.tsx` (473 lignes)
- **Props :** identiques à `Module3Poches` + `mouleInitial?: string`, `customDefis?: readonly DefiGraphe[]`.
- **États principaux :** `intro` (true), `index`, `enRevanche`, `revancheEtat`, `choix: ChoixStation02`, `ouverte: 1 | 2 | 3`, `resultat: ResultatStation02 | null`, `feedbackErr`, `validee`, `pointsActuel`, `pointsSession`, `essaisRates`, `aideUtilisee`, `termine`.
- **Flux & scoring :** Intro → accordéon ① (domaine/témoin sur `CourbeInteractive`) → ② (tendance, valeurs, unité) → ③ (conclusion) → `validerStation02`, barème fixe `POINTS = 1.0`. Appelle `enregistrerTourSquelette`, `onCustomDefiComplete`, `recordMistake`, `enregistrerErreurMethodo`.

#### `ModuleStyloRouge.tsx` (392 lignes)
- **Props :** identiques à `Module3Poches` + `customDefis?: readonly DefiEnquete[]`.
- **États principaux :** `intro` (true), `index`, `enRevanche`, `revancheEtat`, `ouverte: 1 | 2 | 3`, `choix: (number | null)[]`, `resultat: ResultatEnquete | null`, `feedbackErr`, `validee`, `pointsActuel`, `pointsSession`, `essaisRates`, `aideUtilisee`, `termine`.
- **Flux & scoring :** Intro → enquête en 3 étapes (Doc أ seul → Doc ب révélé → mise en relation/validation) → `evaluateReasoningChallenge`, barème `POINTS_MAX = 2.0`. Appelle `enregistrerCopieStylo`, `onCustomDefiComplete`, `recordMistake`, `enregistrerErreurMethodo`.

#### `ModuleTexteEtSchema.tsx` (612 lignes)
- **Props :** identiques à `Module3Poches` + `ongletInitial?: 'texte' | 'schema'`, `customDefis?: readonly DefiTexteSchemaV2[]`.
- **États principaux :** `intro` (true), `index`, `enRevanche`, `revancheEtat`, `ouverte: 1 | 2 | 3`, `choix: (number | null)[]`, `segmentsChoisis: string[]`, `declareParfaite`, `noteChoisie: number | null`, `resultat`, `resultatCorr`, `bonusOuvert`, `bonusCases`, `bonusRevele`, `termine`.
- **Flux & scoring :** Deux modes : classique (accordéon 3 étapes texte/schéma comparatif → `evaluerDefiTexte`) et `correcteur` (repérer les fautes + attribuer une note sur 2 → `evaluerCorrecteur`). Bonus papier optionnel auto-évalué. Appelle `enregistrerEtapeTexteSchema`, `onCustomDefiComplete`, `recordMistake`, `enregistrerErreurMethodo`.

---

### C.3 — Échantillons de données (Types TS + comptages exacts + 2 entrées représentatives)

#### 1. `src/data/methodologie/academie8Min.ts`
- **Comptages exacts des tableaux exportés :**
  - `CARTES_3_POCHES` : **8** *(hérité, utilisé par `methodoStore.ts`)*
  - `QCM_PIEGES_CONSIGNES` : **2** *(hérité, utilisé par `methodoStore.ts`)*
  - `MOULES_SQUELETTE_3_UNITES` : **3** *(hérité, utilisé par `methodoStore.ts`)*
  - `COPIES_STYLO_ROUGE` : **4** *(hérité, utilisé par `methodoStore.ts`)*
  - `DEFIS_POCHES_V2` : **3**
  - `GRAPH_DEFIS` : **3**
  - `ENQUETE_DEFIS` : **3**
  - `DEFIS_TEXTE_SCHEMA_V2` : **3**
  - `GPS_VERBES` : **7** · `GPS_DOCUMENTS` : **5** (→ **35 combinaisons** via `construireCarteGps`)
- **Types exacts :**
```ts
export type GpsVerbeId =
  | 'hallil'
  | 'fassir'
  | 'bayyin'
  | 'faradiya'
  | 'sadiq'
  | 'nass'
  | 'mokhattat';

export type GpsDocId =
  | 'courbe'
  | 'barres_tableau'
  | 'deux_figures'
  | 'schema_structure'
  | 'sans_doc';

export interface DefiPochesV2 {
  id: string;
  uniteLabel: string;
  unitId?: string;
  consigneJetons: readonly string[];
  requiredTokens: readonly string[];
  optionalContextTokens: readonly string[];
  blocs: readonly BlocPlanPoches[];
  amorces: readonly AmorcePoches[];
  regleOr: string;
  segments?: readonly ConsigneSegment[];
  copiePiegee?: string;
  questionPiege?: string;
  choixPiege?: readonly ChoixPiegePoches[];
  feedbackPiege?: string;
  strict?: StrictSpec;
}

export interface DefiGraphe {
  id: string;
  uniteLabel: string;
  unitId?: string;
  consigne: string;
  type: 'courbe' | 'barres' | 'double';
  courbe: readonly { x: number; y: number }[];
  points: readonly PointGraphe[];
  ruptureAttendueId: string;
  tendanceAttendue: TendanceAnalyse;
  valeurDepartAttendue: string;
  valeurArriveeAttendue: string;
  uniteAttendue: string;
  choixValeurs: readonly string[];
  choixUnites: readonly string[];
  regleOr: string;
  /** Lecture guidée v2: 3 contrôles numérotés (المجال · التغيّر · القيمة والوحدة). */
  sujetLabel: string;
  domaines: readonly DomaineGraphe[];
  axeXLabel: string;
  axeYLabel: string;
  tendancesChoix?: readonly { id: string; label: string }[];
  conclusions?: readonly { texte: string; correct: boolean; feedback?: string }[];
  /** Valeurs réelles du tracé (projection Y explicite: val=yMax en haut, val=yMin en bas). */
  courbeValeurs?: readonly PointValeurGraphe[];
  yMin?: number;
  yMax?: number;
  graduationsY?: readonly number[];
  etiquettesX?: readonly { x: number; label: string }[];
}

export interface DefiEnquete {
  id: string;
  uniteLabel: string;
  unitId?: string;
  probleme: string;
  docA: string;
  docB: string;
  etapes: readonly [EtapeEnquete, EtapeEnquete, EtapeEnquete];
}

export interface DefiTexteSchemaV2 {
  id: string;
  uniteLabel: string;
  unitId?: string;
  requis: string;
  type: 'texte' | 'schema' | 'correcteur';
  etapes: readonly EtapeDefiTexte[];
  regleOr: string;
  segmentsCopie?: readonly { id: string; texte: string; cout: number; explication: string }[];
  notesProposees?: readonly number[];
}
```
- **Échantillon `construireCarteGps('hallil', 'courbe')` :**
```json
{
  "verbeId": "hallil",
  "docId": "courbe",
  "poche": "oeil",
  "pocheLabel": "العين",
  "checklist": [
    {
      "id": "c1",
      "texte": "عرّف المنحنى (التراتيب بدلالة الفواصل).",
      "points": "+0.25 ن"
    },
    {
      "id": "c2",
      "texte": "قسّم المجالات بالأرقام والوحدات.",
      "points": "+0.50 ن"
    },
    {
      "id": "c3",
      "texte": "اكتب استنتاجًا جديدًا دون «لأنّ».",
      "points": "+0.25 ن"
    }
  ],
  "phraseDemarrage": "يمثّل المنحنى تغيّر [المتغيّر] بدلالة [المحور]، حيث في المجال [...] يتزايد/يتناقص من [...] إلى [...].",
  "piegeRouge": "ممنوع «المنحنى يصعد» وممنوع «لأنّ» أو «هذا يدلّ على» داخل التحليل!",
  "cibleBac": {
    "sujetId": "2026-1",
    "exoNum": 3,
    "label": "باك 2026 · موضوع 1 · ت3"
  }
}
```
- **Échantillon `DEFIS_POCHES_V2` (2 premières entrées sur 3) :**
```json
[
  {
    "id": "poches-amanitine",
    "unitId": "u1",
    "uniteLabel": "الوحدة 1 · تركيب البروتين",
    "consigneJetons": [
      "حلّل",
      "منحنى",
      "تغيّر",
      "نسبة",
      "تشكل",
      "ARNm",
      "بدلالة",
      "تركيز",
      "α-أمانيتين،",
      "ثمّ",
      "استنتج",
      "تأثير",
      "هذه",
      "المادة",
      "على",
      "الخلية",
      "الحيّة."
    ],
    "requiredTokens": [
      "حلّل",
      "ثمّ استنتج"
    ],
    "optionalContextTokens": [],
    "blocs": [
      {
        "id": "b1",
        "label": "قراءة القيم بالوحدة دون تفسير",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "استنتاج مباشر في نهاية التحليل",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "تفسير بالآلية الجزيئية من الدرس",
        "obligatoire": false,
        "feedback": "التفسير داخل سؤال «حلّل» خارج التعليمة ولا يُنقّط!"
      }
    ],
    "amorces": [
      {
        "texte": "يمثّل المنحنى تغيّر نسبة تشكّل ARNm بدلالة تركيز α-أمانيتين، حيث نلاحظ أنّ...",
        "correct": true
      },
      {
        "texte": "يعود انخفاض ARNm إلى تثبيط ARN بوليميراز...",
        "correct": false,
        "feedback": "بدأتَ بالتفسير («يعود إلى») بدل قراءة الأرقام بالوحدة!"
      },
      {
        "texte": "α-أمانيتين سمّ خطير يضرّ الخلية...",
        "correct": false,
        "feedback": "جملة عامة تضيّع المطلوب؛ ابدأ بقراءة المنحنى."
      }
    ],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "strict": {
      "requiredGroups": [
        {
          "id": "analyser",
          "labelAr": "الفعل الإجرائي «حلّل»",
          "planStepAr": "قراءة القيم بالوحدة دون تفسير",
          "tokenIds": [
            "حلّل"
          ]
        },
        {
          "id": "conclure",
          "labelAr": "الفعل الإجرائي «استنتج»",
          "planStepAr": "استنتاج مباشر في نهاية التحليل",
          "tokenIds": [
            "استنتج"
          ]
        }
      ],
      "toleratedTokenIds": [
        "منحنى",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "حلّل",
        "type": "trigger",
        "plan": "قراءة القيم بالوحدة دون تفسير"
      },
      {
        "id": "s2",
        "texte": " منحنى تغيّر نسبة تشكل ARNm بدلالة تركيز α-أمانيتين، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "ثمّ استنتج",
        "type": "trigger",
        "plan": "استنتاج مباشر في نهاية التحليل"
      },
      {
        "id": "s4",
        "texte": " تأثير هذه المادة على ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "الخلية الحيّة",
        "type": "distractor",
        "plan": "تفصيل عامّ لا يضيف خطوة"
      },
      {
        "id": "s6",
        "texte": ".",
        "type": "plain"
      }
    ],
    "copiePiegee": "يرتبط α-أمانيتين بإنزيم ARN بوليميراز فيثبّطه ويمنع استنساخ المورّثة، وهذا ما يفسّر انخفاض ARNm وتوقّف تركيب البروتين.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "لا يأخذ العلامة الكاملة — كتب تفسيرًا بالآلية داخل سؤال «حلّل» ونسي قراءة الأرقام بالوحدة",
        "correct": true,
        "feedback": "صحيح: الآلية صحيحة، لكنّ «حلّل» يطلب أرقامًا بالوحدة + استنتاجًا، لا تفسيرًا. التفسير هنا لا يُنقّط."
      },
      {
        "id": "c2",
        "texte": "نعم، يأخذ العلامة كاملة (2/2) لأنّ الآلية العلمية صحيحة تمامًا",
        "correct": false,
        "feedback": "خطأ: صحّة المعلومة لا تكفي؛ المصحّح ينقّط مطابقةَ شكل الورقة لفعل التعليمة."
      },
      {
        "id": "c3",
        "texte": "نعم، ينقصه فقط ذكر اسم القواعد الآزوتية (A, U, C, G)",
        "correct": false,
        "feedback": "خطأ: لا أحد طلب القواعد الآزوتية؛ المطلوب قراءة المنحنى بالأرقام ثمّ استنتاج."
      }
    ],
    "feedbackPiege": "كتب تفسيرًا بالآلية داخل سؤال «حلّل» ونسي قراءة الأرقام بالوحدة — المصحّح ينقّط شكل الورقة المطلوب، لا صحّة المعلومة وحدها."
  },
  {
    "id": "poches-botox",
    "unitId": "u5",
    "uniteLabel": "الوحدة 5 · الاتصال العصبي",
    "consigneJetons": [
      "باستغلال",
      "معطيات",
      "الوثيقة",
      "(2)",
      "ومكتسباتك،",
      "اشرح",
      "سبب",
      "شلل",
      "العضلة",
      "عند",
      "الحقن",
      "بسمّ",
      "البوتوكس،",
      "ثمّ",
      "اقترح",
      "استعمالًا",
      "طبيًّا",
      "مفيدًا",
      "لهذه",
      "المادة."
    ],
    "requiredTokens": [
      "باستغلال معطيات الوثيقة (2)",
      "اشرح",
      "ثمّ اقترح"
    ],
    "optionalContextTokens": [],
    "blocs": [
      {
        "id": "b1",
        "label": "استغلال أرقام الوثيقة + استنتاج جزئي",
        "obligatoire": true
      },
      {
        "id": "b2",
        "label": "الربط والشرح بالآلية المشبكية",
        "obligatoire": true
      },
      {
        "id": "b3",
        "label": "اقتراح تطبيق أو حلّ منطقي في النهاية",
        "obligatoire": true
      },
      {
        "id": "b4",
        "label": "الشرح من الدرس مباشرةً دون ذكر أرقام الوثيقة",
        "obligatoire": false,
        "feedback": "كلمة «باستغلال» تمنع الشرح المباشر من الحفظ؛ إغفال الوثيقة يضيّع نصف العلامة!"
      }
    ],
    "amorces": [
      {
        "texte": "باستغلال الوثيقة (2)، نلاحظ أنّ... ثمّ نشرح الآلية...",
        "correct": true
      },
      {
        "texte": "يمنع البوتوكس...",
        "correct": false,
        "feedback": "قفزتَ لشرح الدرس دون استغلال أرقام الوثيقة (2)!"
      },
      {
        "texte": "البوتوكس سمّ خطير...",
        "correct": false,
        "feedback": "جملة عامة بلا معطيات ولا اقتراح علاجي."
      }
    ],
    "regleOr": "سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا",
    "strict": {
      "requiredGroups": [
        {
          "id": "exploiter",
          "labelAr": "الفعل الإجرائي «باستغلال»",
          "planStepAr": "استغلال أرقام الوثيقة + استنتاج جزئي",
          "tokenIds": [
            "باستغلال"
          ]
        },
        {
          "id": "expliquer",
          "labelAr": "الفعل الإجرائي «اشرح»",
          "planStepAr": "الربط والشرح بالآلية المشبكية",
          "tokenIds": [
            "اشرح"
          ]
        },
        {
          "id": "proposer",
          "labelAr": "الفعل الإجرائي «اقترح»",
          "planStepAr": "اقتراح تطبيق أو حلّ منطقي في النهاية",
          "tokenIds": [
            "اقترح"
          ]
        }
      ],
      "toleratedTokenIds": [
        "معطيات",
        "الوثيقة",
        "(2)",
        "ثمّ"
      ]
    },
    "segments": [
      {
        "id": "s1",
        "texte": "باستغلال معطيات الوثيقة (2)",
        "type": "trigger",
        "plan": "استغلال أرقام الوثيقة + استنتاج جزئي"
      },
      {
        "id": "s2",
        "texte": " ومكتسباتك، ",
        "type": "plain"
      },
      {
        "id": "s3",
        "texte": "اشرح",
        "type": "trigger",
        "plan": "الربط والشرح بالآلية المشبكية"
      },
      {
        "id": "s4",
        "texte": " سبب شلل العضلة عند الحقن بسمّ البوتوكس، ",
        "type": "plain"
      },
      {
        "id": "s5",
        "texte": "ثمّ اقترح",
        "type": "trigger",
        "plan": "اقتراح تطبيق أو حلّ منطقي في النهاية"
      },
      {
        "id": "s6",
        "texte": " استعمالًا طبيًّا مفيدًا لهذه المادة.",
        "type": "plain"
      }
    ],
    "copiePiegee": "يمنع البوتوكس هجرة واندماج الحويصلات المشبكية فلا يتحرّر الأستيل كولين في الشقّ المشبكي، فلا تنفتح قنوات Na⁺ الكيميائية وتبقى العضلة مسترخية.",
    "questionPiege": "هذه الإجابة صحيحة علميًا 100% — هل يأخذ صاحبها العلامة الكاملة في الباك؟",
    "choixPiege": [
      {
        "id": "c1",
        "texte": "يأخذ العلامة كاملة لأنّه شرح آلية النقل المشبكي بدقّة تامّة",
        "correct": false,
        "feedback": "خطأ: دقّة الآلية لا تعوّض غياب أرقام الوثيقة (2) وغياب الاقتراح الطبي."
      },
      {
        "id": "c2",
        "texte": "يخسر نصف العلامة — شرح من الدرس مباشرةً دون استغلال أرقام الوثيقة (2) ونسي اقتراح الاستعمال الطبي",
        "correct": true,
        "feedback": "صحيح: تعليمة مزدوجة = وثيقة أولًا + شرح + اقتراح في النهاية. أغفل ثلثي المطلوب."
      },
      {
        "id": "c3",
        "texte": "إجابته خاطئة علميًا لأنّ البوتوكس يثبّط إنزيم الأستيل كولين إستراز",
        "correct": false,
        "feedback": "خطأ علميًا: الإجابة صحيحة في الآلية؛ الخلل في عدم مطابقتها لشكل التعليمة."
      }
    ],
    "feedbackPiege": "شرح من الدرس مباشرةً دون استغلال أرقام الوثيقة (2)، ونسي اقتراح الاستعمال الطبي — تعليمة مزدوجة تعني خطوات مزدوجة في الورقة."
  }
]
```
- **Échantillon `GRAPH_DEFIS` (2 premières entrées sur 3) :**
```json
[
  {
    "id": "g-p53a",
    "unitId": "u7",
    "uniteLabel": "باك 2026 · الموضوع 1 · التمرين 2",
    "consigne": "حلّل منحنى كمية P53A بدلالة الزمن مع NAD⁺.",
    "type": "courbe",
    "courbe": [
      {
        "x": 8,
        "y": 22
      },
      {
        "x": 38,
        "y": 22
      },
      {
        "x": 55,
        "y": 45
      },
      {
        "x": 72,
        "y": 45
      },
      {
        "x": 92,
        "y": 85
      }
    ],
    "points": [
      {
        "id": "p-debut",
        "x": 8,
        "y": 22,
        "label": "ز0"
      },
      {
        "id": "p-rupture",
        "x": 38,
        "y": 22,
        "label": "ز1",
        "estRupture": true
      },
      {
        "id": "p-milieu",
        "x": 55,
        "y": 45,
        "label": "ز1–ز2"
      },
      {
        "id": "p-fin",
        "x": 92,
        "y": 85,
        "label": "ز2"
      }
    ],
    "ruptureAttendueId": "p-rupture",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "100",
    "valeurArriveeAttendue": "75",
    "uniteAttendue": "و.إ",
    "choixValeurs": [
      "100",
      "75",
      "0",
      "25"
    ],
    "choixUnites": [
      "و.إ",
      "µmol",
      "mg"
    ],
    "regleOr": "التحليل = قيم + وحدة + مقارنة بالشاهد، ثمّ استنتاج بلا «لأنّ».",
    "sujetLabel": "كمية P53A",
    "domaines": [
      {
        "id": "avant",
        "label": "قبل NAD⁺",
        "labelCourt": "من ز0 إلى ز1",
        "tendanceAttendue": "stable",
        "valeurAttendue": "100",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "100"
      },
      {
        "id": "apres",
        "label": "بعد إضافة NAD⁺",
        "labelCourt": "من ز1 إلى ز2",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "0",
        "valeurDepartAttendue": "100",
        "valeurArriveeAttendue": "0"
      }
    ],
    "axeXLabel": "الزمن (د)",
    "axeYLabel": "كمية P53A (و.إ)",
    "courbeValeurs": [
      {
        "x": 4,
        "val": 100,
        "etiquette": "100"
      },
      {
        "x": 38,
        "val": 100
      },
      {
        "x": 94,
        "val": 0,
        "etiquette": "0"
      }
    ],
    "yMin": 0,
    "yMax": 100,
    "graduationsY": [
      0,
      25,
      50,
      75,
      100
    ],
    "etiquettesX": [
      {
        "x": 4,
        "label": "ز0"
      },
      {
        "x": 38,
        "label": "ز1"
      },
      {
        "x": 94,
        "label": "ز2"
      }
    ],
    "conclusions": [
      {
        "texte": "نشاط إنزيم SIRT1 (نزع الأستيل عن P53A) يتطلّب وجود NAD⁺.",
        "correct": true
      },
      {
        "texte": "نستنتج أنّ كمية P53A انخفضت من 100 إلى 0 و.إ بعد ز1.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ ذلك يعود إلى تغيير NAD⁺ لبنية الموقع الفعّال لإنزيم SIRT1.",
        "correct": false,
        "feedback": "معلومة تفسيرية بآلية خارج سؤال «حلّل»! (−0.25 ن)"
      }
    ]
  },
  {
    "id": "g-curare-ppse",
    "unitId": "u5",
    "uniteLabel": "الوحدة 5 · الاتصال العصبي (نموذج باك)",
    "consigne": "قارن سعة PPSE بين المشبك العادي والمشبك مع الكورار.",
    "type": "barres",
    "courbe": [
      {
        "x": 15,
        "y": 15
      },
      {
        "x": 50,
        "y": 15
      },
      {
        "x": 50,
        "y": 85
      },
      {
        "x": 85,
        "y": 85
      }
    ],
    "points": [
      {
        "id": "p-temoin",
        "x": 15,
        "y": 15,
        "label": "الشاهد",
        "estTemoin": true
      },
      {
        "id": "p-compare",
        "x": 85,
        "y": 85,
        "label": "+ كورار"
      }
    ],
    "ruptureAttendueId": "p-temoin",
    "tendanceAttendue": "baisse",
    "valeurDepartAttendue": "25",
    "valeurArriveeAttendue": "3",
    "uniteAttendue": "mV",
    "choixValeurs": [
      "25",
      "3",
      "10",
      "20"
    ],
    "choixUnites": [
      "mV",
      "µmol",
      "و.إ"
    ],
    "regleOr": "المقارنة بالشاهد أولًا: قيمة + وحدة، ثمّ استنتاج جديد.",
    "sujetLabel": "سعة PPSE",
    "domaines": [
      {
        "id": "temoin",
        "label": "مشبك عادي (شاهد)",
        "labelCourt": "مشبك عادي (25)",
        "tendanceAttendue": "stable",
        "valeurAttendue": "25",
        "valeurDepartAttendue": "25",
        "valeurArriveeAttendue": "25"
      },
      {
        "id": "apres",
        "label": "مشبك + كورار",
        "labelCourt": "مشبك + كورار (3)",
        "tendanceAttendue": "baisse",
        "valeurAttendue": "3",
        "valeurDepartAttendue": "25",
        "valeurArriveeAttendue": "3"
      }
    ],
    "axeXLabel": "الحالة",
    "axeYLabel": "سعة PPSE (mV)",
    "courbeValeurs": [
      {
        "x": 18,
        "val": 25,
        "etiquette": "25"
      },
      {
        "x": 82,
        "val": 3,
        "etiquette": "3"
      }
    ],
    "yMin": 0,
    "yMax": 30,
    "graduationsY": [
      0,
      10,
      20,
      30
    ],
    "etiquettesX": [
      {
        "x": 18,
        "label": "الشاهد"
      },
      {
        "x": 82,
        "label": "مع الكورار"
      }
    ],
    "tendancesChoix": [
      {
        "id": "moins",
        "label": "أقلّ بكثير من الشاهد"
      },
      {
        "id": "temps",
        "label": "يتناقص تدريجيًا مع الزمن ↘"
      },
      {
        "id": "plus",
        "label": "أكبر من الشاهد"
      }
    ],
    "conclusions": [
      {
        "texte": "مادة الكورار تثبّط بشدّة توليد الكمون بعد المشبكي التنبيهي (PPSE).",
        "correct": true
      },
      {
        "texte": "نستنتج أنّ سعة PPSE تساوي 3 mV مع الكورار بدل 25 mV في الشاهد.",
        "correct": false,
        "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
      },
      {
        "texte": "نستنتج أنّ الكورار يحتلّ مستقبلات الأستيل كولين فيمنع دخول Na⁺.",
        "correct": false,
        "feedback": "آلية المستقبلات ليست في هذه الأعمدة — هذا تفسير لا استنتاج! (−0.25 ن)"
      }
    ]
  }
]
```
- **Échantillon `ENQUETE_DEFIS` (2 premières entrées sur 3) :**
```json
[
  {
    "id": "enquete-tetracycline",
    "unitId": "u1",
    "uniteLabel": "الوحدة 1 · تركيب البروتين",
    "probleme": "كيف يوقف المضاد الحيوي التتراسيكلين تكاثر البكتيريا؟",
    "docA": "بكتيريا شاهدة: نسبة ARNm = 100% · نسبة تركيب البروتين = 100% | مع التتراسيكلين: نسبة ARNm = 100% · نسبة تركيب البروتين = 5%.",
    "docB": "يتثبّت التتراسيكلين على تحت الوحدة الصغرى للريبوزوم البكتيري فيغلق الموقع A ويمنع توضّع معقّدات (ARNt–حمض أميني).",
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "التتراسيكلين يثبّط مرحلة الترجمة ولا يؤثّر على مرحلة الاستنساخ",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "التتراسيكلين يمنع توضّع ARNt في الموقع A للريبوزوم",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "معلومة صحيحة لكنّها تخصّ الشكل (ب) ولم تظهر في (أ) بعد!"
          },
          {
            "texte": "التتراسيكلين يوقف نشاط إنزيم ARN بوليميراز",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض مع الشكل (أ)! نسبة ARNm بقيت 100%."
          }
        ]
      },
      {
        "question": "ما النتيجة الجزيئية المباشرة لهذا التثبّت؟",
        "choix": [
          {
            "texte": "توقّف استطالة السلسلة الببتيدية وعدم تشكّل الروابط الببتيدية",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "موت البكتيريا مباشرةً وتوقّف تكاثرها",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (توقّف الاستطالة والروابط الببتيدية) التي تساوي 0.75 ن!"
          },
          {
            "texte": "توقّف تنشيط الأحماض الأمينية في الهيولى",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "التتراسيكلين يستهدف الموقع A في الريبوزوم لا إنزيم التنشيط."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "تثبّت التتراسيكلين في الموقع A يوقف الترجمة وتركيب البروتينات البكتيرية الضرورية للنموّ رغم استمرار الاستنساخ ← فيتوقّف تكاثر البكتيريا.",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن التتراسيكلين مضاد حيوي فعّال جدًا لأنه خفّض تركيب البروتين البكتيري إلى 5% مع بقاء ARNm ثابتًا.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "هذا تكرار لنتيجة الشكل (أ) دون ربطه بالموقع A وتوقّف الترجمة."
          },
          {
            "texte": "بما أن كمية ARNm بقيت 100% فإنّ عمليتَي الاستنساخ والإستطالة والترجمة سليمتان ولا خلل فيهما.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! بقاء ARNm عند 100% يثبت استمرار الاستنساخ، والتوقف في الترجمة لا قتل فوري بالتراكم."
          }
        ]
      }
    ]
  },
  {
    "id": "enquete-ache",
    "unitId": "u5",
    "uniteLabel": "الوحدة 5 · الاتصال العصبي",
    "probleme": "كيف يؤدّي مبيد حشري إلى تشنّج عضلي مستمرّ عند الحشرة؟",
    "docA": "حالة شاهدة: تواتر كمونات عمل عابر ← تقلّص ثمّ استرخاء | مع المبيد: تواتر مستمرّ لكمونات العمل بعد المشبكية ← تشنّج عضلي دائم.",
    "docB": "يرتبط المبيد تساهميًا بالموقع الفعّال لإنزيم AChE (المسؤول عن تفكيك الأستيل كولين) فيعطّل نشاطه.",
    "etapes": [
      {
        "question": "ماذا يثبت الشكل (أ) وحده؟",
        "choix": [
          {
            "texte": "المبيد يسبّب تنبيهًا مستمرًّا للخلية بعد المشبكية وتشنّجًا عضليًا دائمًا",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "المبيد يرتبط بالموقع الفعّال لإنزيم الأستيل كولين إستراز (AChE)",
            "correct": false,
            "typeErreur": "trop_tot",
            "feedback": "الآلية الإنزيمية تظهر في الشكل (ب) لا في (أ)!"
          },
          {
            "texte": "المبيد يمنع تحرير الأستيل كولين في الشقّ المشبكي",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! منع التحرير يسبّب شللًا/استرخاءً لا تشنّجًا مستمرًّا."
          }
        ]
      },
      {
        "question": "ما النتيجة الجزيئية المباشرة لهذا التثبيط الإنزيمي؟",
        "choix": [
          {
            "texte": "تراكم الأستيل كولين في الشقّ المشبكي ← بقاء قنوات Na⁺ الكيميائية مفتوحة وتوليد PPSE مستمرّ",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "يتوقف النقل العصبي عبر المشبك فورًا ويموت الكائن الحي مباشرةً",
            "correct": false,
            "typeErreur": "raccourci",
            "feedback": "قفزتَ فوق الحلقة الجزيئية (تراكم ACh وبقاء قنوات Na⁺ مفتوحة = 0.75 ن)!"
          },
          {
            "texte": "يؤدي تراكم الأسيتيل كولين إلى فتح قنوات Cl⁻ ويولّد فرط استقطاب دائم للغشاء بعد المشبكي",
            "correct": false,
            "typeErreur": "mauvaise_cible",
            "feedback": "الأستيل كولين مشبك منبّه يفتح قنوات Na⁺ لا Cl⁻."
          }
        ]
      },
      {
        "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
        "choix": [
          {
            "texte": "تثبيط إنزيم AChE يمنع تفكيك الأستيل كولين فيتراكم في الشقّ المشبكي ويبقي قنوات Na⁺ مفتوحة ← تواتر مستمرّ لكمونات العمل بعد المشبكية وتشنّج عضلي دائم.",
            "correct": true,
            "typeErreur": "correct"
          },
          {
            "texte": "إذن المبيد يسبب تشنجات عضلية دائمة مستمرة كما يظهر في تسجيل الشكل (أ) لدى الجراد المعالج.",
            "correct": false,
            "typeErreur": "incomplet",
            "feedback": "هذا تكرار لنتيجة الشكل (أ) دون ربطه بتراكم الأستيل كولين وبقاء قنوات Na⁺ مفتوحة."
          },
          {
            "texte": "تثبيط إنزيم AChE يوقف إنزيمات التحلل السكري في الهيولى فينعدم التنفس الخلوي وإنتاج الطاقة.",
            "correct": false,
            "typeErreur": "contradiction",
            "feedback": "تناقض! تثبيط AChE يتراكم معه الأستيل كولين فيستمرّ التنبيه والتشنّج لا الاسترخاء."
          }
        ]
      }
    ]
  }
]
```
- **Échantillon `DEFIS_TEXTE_SCHEMA_V2` (2 premières entrées sur 3) :**
```json
[
  {
    "id": "texte-albumine",
    "unitId": "u2",
    "uniteLabel": "باك 2026 · الموضوع 1 · التمرين 1",
    "requis": "اكتب نصًّا علميًا تبيّن فيه العلاقة بين بنية الألبومين وتخصّصه الوظيفي، وكيف تؤدّي جذور الهيدروكسيل إلى ظهور الوذمة.",
    "type": "texte",
    "regleOr": "مقدّمة بسؤال مشكل مفتوح (؟) ← عرض بوثيقة الألبومين ← خاتمة تجيب عن المشكل.",
    "etapes": [
      {
        "titre": "① المقدّمة والمشكل",
        "points": 0.75,
        "question": "اختر المقدّمة الصحيحة:",
        "choix": [
          {
            "texte": "يضمن استقرار البنية الفراغية لبروتين الألبومين أداءه لوظيفته، غير أنّ التعرّض لجذور الهيدروكسيل يسبّب الوذمة. فما العلاقة بين بنية الألبومين وتخصّصه الوظيفي وكيف تؤدّي جذور الهيدروكسيل لظهور الوذمة؟",
            "correct": true
          },
          {
            "texte": "الألبومين بروتين مستقرّ بـ 17 جسرًا ثنائي الكبريت، وتكسره جذور الهيدروكسيل فتحوّل Cys34 إلى Ala فتظهر الوذمة دون طرح مشكل.",
            "correct": false,
            "feedback": "كشفتَ الإجابة داخل المقدّمة ونسيتَ سؤال المشكل العلمي (؟)! (−0.75 ن)"
          },
          {
            "texte": "الألبومين بروتين مهمّ في الدم يتأثّر بالجذور الحرّة التي تخرب بنيته. هل تتغيّر بنية الألبومين عند تعرّضه لجذور الهيدروكسيل؟",
            "correct": false,
            "feedback": "تجنّب السؤال المغلق «هل…؟»؛ اطرح مشكلًا مفتوحًا «ما العلاقة… وكيف…؟»."
          }
        ]
      },
      {
        "titre": "② صلب العرض",
        "points": 2,
        "question": "اختر صلب العرض الصحيح:",
        "choix": [
          {
            "texte": "تتحدّد البنية الفراغية للألبومين بعدد ونوع وترتيب أحماضه الأمينية وتثبّتها 17 جسرًا ثنائي الكبريت، مع دور Cys34 الحرّ في امتصاص الماء. تكسّر جذور الهيدروكسيل هذه الجسور وتحوّل Cys34 إلى Ala فتتغيّر البنية الفراغية ويفقد قدرته على امتصاص الماء فيتراكم في الأنسجة (الوذمة).",
            "correct": true
          },
          {
            "texte": "تتحدّد البنية الفراغية لكلّ بروتين بروابط هيدروجينية وشاردية وكارهة للماء وجسور ثنائية الكبريت بين جذور الأحماض الأمينية، وأيّ تغيّر في هذه البنية يؤدّي حتمًا إلى فقدان الوظيفة وظهور أمراض.",
            "correct": false,
            "feedback": "عرضك صحيح علميًا لكنّه عامّ جدًّا! نسيتَ توظيف حالة الألبومين (17 جسر S–S وCys34 ← Ala والوذمة)."
          },
          {
            "texte": "تستقرّ البنية الثالثية للألبومين بفضل الروابط الببتيدية فقط، وتؤدّي جذور الهيدروكسيل إلى تفكيك المورّثة فيتوقّف تركيب الألبومين وتظهر الوذمة.",
            "correct": false,
            "feedback": "البنية الثالثية تثبّتها الجسور S–S والروابط الضعيفة لا الببتيدية فقط، والجذور تستهدف البروتين لا المورّثة."
          }
        ]
      },
      {
        "titre": "③ الخاتمة",
        "points": 0.75,
        "question": "اختر الخاتمة الصحيحة:",
        "choix": [
          {
            "texte": "ثبات البنية الفراغية شرط أساسي للتخصّص الوظيفي للبروتين؛ وتخريبها بعوامل مثل الجذور الحرّة يفقد الوظيفة ويسبّب حالات مرضية كالوذمة.",
            "correct": true
          },
          {
            "texte": "تحتوي جزيئة الألبومين على 17 جسرًا ثنائي الكبريت وعلى الحمض الأميني Cys34 الحرّ الذي يلعب دورًا مهمًا.",
            "correct": false,
            "feedback": "هذا تكرار لمعطى جزئي من العرض وليس خاتمة تجيب عن المشكل العلمي."
          },
          {
            "texte": "لذلك يجب الحفاظ على صحّة الجسم وتجنّب التلوّث والجذور الحرّة للوقاية من الأمراض والحفاظ على البروتينات.",
            "correct": false,
            "feedback": "الخاتمة في النصّ العلمي خلاصة بيولوجية دقيقة وليست نصيحة عامة."
          }
        ]
      }
    ]
  },
  {
    "id": "schema-atrazin",
    "unitId": "u6",
    "uniteLabel": "باك 2026 · الموضوع 1 · التمرين 3",
    "requis": "أنجز مخطّطًا تحصيليًا يوضّح تأثير مبيد الأترازين على التركيب الضوئي مقارنةً بالشاهد.",
    "type": "schema",
    "regleOr": "مخطّط تحصيلي = عمودان (شاهد | حالة) + إطارات وأسهم + مفتاح وعنوان مؤطّر.",
    "etapes": [
      {
        "titre": "① اختيار الشكل الصحيح",
        "points": 0.5,
        "question": "أيّ شكل يطابق التعليمة؟",
        "choix": [
          {
            "texte": "عمودان متقابلان (شاهد | بوجود الأترازين) بإطارات نصّية وأسهم سببية",
            "correct": true
          },
          {
            "texte": "رسم تشريحي مفصّل للصانعة الخضراء وأغشية التيلاكويد",
            "correct": false,
            "feedback": "التعليمة تطلب «مخطّطًا تحصيليًا» (إطارات وأسهم) لا رسمًا تشريحيًا! (−0.50 ن)"
          },
          {
            "texte": "عمود واحد لمسار الأترازين فقط دون عمود الشاهد",
            "correct": false,
            "feedback": "التعليمة تشترط «مقارنةً بالشاهد»؛ غياب عمود الشاهد يضيّع 0.50 ن."
          }
        ]
      },
      {
        "titre": "② إكمال الإطار الفارغ في المخطّط المقارن",
        "points": 1,
        "question": "ما الذي يحدث في الإطار [ ؟ ] من عمود «مع الأترازين»؟",
        "choix": [
          {
            "texte": "توقّف نقل e⁻ ← غياب ATP وNADPH, H⁺",
            "correct": true
          },
          {
            "texte": "توقّف نقل e⁻ ← غياب ATP وNADH, H⁺",
            "correct": false,
            "feedback": "فخّ قاتل في الباك! في التركيب الضوئي المرافق هو NADPH, H⁺ وليس NADH, H⁺ الخاصّ بالتنفّس."
          },
          {
            "texte": "موت النبات مباشرةً في الضوء",
            "correct": false,
            "feedback": "قفزتَ فوق الحلقة الجزيئية في التيلاكويد (توقّف نقل e⁻ وغياب ATP وNADPH, H⁺)."
          }
        ]
      },
      {
        "titre": "③ العنوان والمفتاح المؤطّر",
        "points": 0.5,
        "question": "اختر العنوان والمفتاح الصحيحين:",
        "choix": [
          {
            "texte": "مخطّط تحصيلي يوضّح آلية تأثير مبيد الأترازين على التركيب الضوئي مقارنةً بالشاهد (+ مفتاح: → يؤدّي إلى · ✕ تثبيط)",
            "correct": true
          },
          {
            "texte": "رسم تخطيطي للبنية الفوقية للصانعة الخضراء يوضّح أغشية التيلاكويد والحشوة دون مقارنة",
            "correct": false,
            "feedback": "العنوان لا يطابق نوع التمثيل المطلوب ولا موضوع الأترازين."
          },
          {
            "texte": "مخطّط حول تأثير مبيد الأترازين على النبات الأخضر (دون مفتاح ودون ذكر عمود الشاهد)",
            "correct": false,
            "feedback": "العنوان الناقص وغياب المفتاح يضيّعان 0.25–0.50 ن في شبكة ONEC."
          }
        ]
      }
    ]
  }
]
```

#### 2. `src/data/methodologie/banqueUnitesMethodo.ts` + `src/data/methodologie/banque/u1..u11.ts`
- **Total : 99 défis** sur **3 domaines** et **11 unités** :

| Unité | Titre | Total défis | Répartition par moteur |
|---|---|---:|---|
| `u1` | تركيب البروتين | 8 | poches: 1, squelette: 3, stylo: 2, texte_schema: 2 |
| `u2` | البنية والوظيفة | 9 | poches: 2, squelette: 3, stylo: 3, texte_schema: 1 |
| `u3` | النشاط الإنزيمي | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |
| `u4` | الدفاع عن الذات | 8 | poches: 1, squelette: 3, stylo: 2, texte_schema: 2 |
| `u5` | الاتصال العصبي | 7 | poches: 1, squelette: 2, stylo: 2, texte_schema: 2 |
| `u6` | التركيب الضوئي | 7 | poches: 2, squelette: 2, stylo: 3, texte_schema: 0 |
| `u7` | التنفّس الخلوي وإنتاج ATP | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |
| `u8` | وحدة إثرائية: توظيف المكتسبات الطاقوية | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |
| `u9` | النشاط التكتوني للصفائح | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |
| `u10` | بنية الكرة الأرضية | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |
| `u11` | البنيات الجيولوجية الناتجة عن النشاط التكتوني | 10 | poches: 2, squelette: 3, stylo: 3, texte_schema: 2 |

- **Types exacts :**
```ts
export type BanqueEngine = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

export type BanqueDefi =
  | { id: string; uniteId: string; unitId: string; engine: 'poches'; titre: string; duree: string; ideeBac: string; defi: DefiPochesV2 }

export interface BanqueUnite {
  id: string;
  domaineId: 'd1' | 'd2' | 'd3';
  titre: string;
  defis: BanqueDefi[];
}

export interface BanqueDomaine {
  id: 'd1' | 'd2' | 'd3';
  label: string;
  unites: string[];
}
```
- **Échantillon (2 premières entrées de `u1`) :**
```json
[
  {
    "id": "u1-stop-mutation",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "stylo",
    "titre": "طفرة رامزة التوقّف المبكّرة",
    "duree": "≈ 2 د",
    "ideeBac": "ARNm طبيعي الطول + بروتين قصير = طفرة رامزة توقّف مبكّرة (توقّف الترجمة لا الاستنساخ).",
    "defi": {
      "id": "u1-stop-mutation",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "probleme": "كيف تسبّب طفرة نقطية إنتاج بروتين قصير غير وظيفي رغم سلامة طول الـ ARNm؟",
      "docA": "شخص سليم: طول ARNm = 100% · طول البروتين = 100% (وظيفي) | شخص مريض: طول ARNm = 100% · طول البروتين = 35% (غير وظيفي).",
      "docB": "مقارنة تتابع السلسلة الناسخة للـ ADN تُظهر استبدال نيكليوتيدة واحدة تحوّل الرامزة الموافقة في ARNm إلى رامزة التوقّف UAA في الثلث الأول من الخيط.",
      "etapes": [
        {
          "question": "ماذا يثبت الشكل (أ) وحده؟",
          "choix": [
            {
              "texte": "عند الشخص المريض، الاستنساخ سليم لكنّ الترجمة تتوقّف مبكّرًا فتنتج بروتينًا قصيرًا",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "الطفرة حوّلت إحدى رامزات ARNm إلى رامزة التوقّف UAA",
              "correct": false,
              "typeErreur": "trop_tot",
              "feedback": "رامزة UAA تظهر في الشكل (ب) لا في (أ)!"
            },
            {
              "texte": "الطفرة منعت نشاط إنزيم ARN بوليميراز فتوقّف الاستنساخ",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! طول ARNm بقي 100%."
            }
          ]
        },
        {
          "question": "ما النتيجة الجزيئية المباشرة لظهور رامزة التوقّف UAA؟",
          "choix": [
            {
              "texte": "مصادفة الريبوزوم لرامزة التوقّف UAA مبكّرًا توقف استطالة السلسلة الببتيدية وتفكّك الريبوزوم",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "يظهر المرض مباشرةً بعد تغيّر المورّثة في ADN دون ذكر آلية الترجمة",
              "correct": false,
              "typeErreur": "raccourci",
              "feedback": "قفزتَ فوق الحلقة الجزيئية (توقّف الاستطالة عند UAA = 0.75 ن)!"
            },
            {
              "texte": "يربط إنزيم التنشيط حمضًا أمينيًا خاطئًا بالرامزة UAA فيتعطّل تركيب البروتين",
              "correct": false,
              "typeErreur": "mauvaise_cible",
              "feedback": "رامزات التوقّف لا توافق أيّ حمض أميني ولا أيّ ARNt."
            }
          ]
        },
        {
          "question": "اختر جملة الربط الكاملة التي تجيب عن المشكل:",
          "choix": [
            {
              "texte": "استبدال قاعدة في ADN أنشأ رامزة توقّف UAA على ARNm طبيعي الطول ← توقّفت الترجمة مبكّرًا فنتج بروتين قصير فاقد الوظيفة.",
              "correct": true,
              "typeErreur": "correct"
            },
            {
              "texte": "إذن طول البروتين الناتج يساوي 35% فقط عند الشخص المريض مقارنة بالبروتين العادي الوظيفي.",
              "correct": false,
              "typeErreur": "incomplet",
              "feedback": "هذا تكرار لنتيجة الشكل (أ) دون آلية رامزة التوقّف UAA."
            },
            {
              "texte": "توقّف الاستنساخ عند رامزة UAA في ADN يمنع تشكّل جزيئة ARNm كاملة في نواة الخلية المريضة.",
              "correct": false,
              "typeErreur": "contradiction",
              "feedback": "تناقض! طول ARNm بقي 100% والتوقّف حدث في الترجمة لا الاستنساخ."
            }
          ]
        }
      ]
    }
  },
  {
    "id": "u1-uridine-radioactive",
    "uniteId": "u1",
    "unitId": "u1",
    "engine": "squelette",
    "titre": "دمج اليوريدين المشعّ في النواة",
    "duree": "≈ 2 د",
    "ideeBac": "هجرة الإشعاع من النواة إلى الهيولى تثبت أنّ ARNm وسيط ينقل المعلومة الوراثية.",
    "defi": {
      "id": "u1-uridine-radioactive",
      "uniteLabel": "الوحدة 1 · تركيب البروتين",
      "consigne": "حلّل تطوّر كمية الإشعاع في النواة بدلالة الزمن.",
      "type": "courbe",
      "courbe": [
        {
          "x": 0,
          "y": 90
        },
        {
          "x": 30,
          "y": 10
        },
        {
          "x": 70,
          "y": 10
        },
        {
          "x": 100,
          "y": 80
        }
      ],
      "points": [
        {
          "id": "p0",
          "x": 0,
          "y": 90,
          "label": "0 د"
        },
        {
          "id": "p15",
          "x": 30,
          "y": 10,
          "label": "15 د",
          "estRupture": true
        },
        {
          "id": "p45",
          "x": 100,
          "y": 80,
          "label": "45 د"
        }
      ],
      "ruptureAttendueId": "p15",
      "tendanceAttendue": "baisse",
      "valeurDepartAttendue": "90",
      "valeurArriveeAttendue": "10",
      "uniteAttendue": "و.إ",
      "choixValeurs": [
        "90",
        "10",
        "0",
        "100"
      ],
      "choixUnites": [
        "و.إ",
        "%",
        "µmol"
      ],
      "regleOr": "التحليل = قيم + وحدة + استنتاج بلا تفسير.",
      "sujetLabel": "كمية الإشعاع في النواة",
      "domaines": [
        {
          "id": "avant",
          "label": "من 0 إلى 15 د (وسط به يوريدين مشعّ)",
          "labelCourt": "من 0 إلى 15 د",
          "tendanceAttendue": "hausse",
          "valeurAttendue": "90",
          "valeurDepartAttendue": "0",
          "valeurArriveeAttendue": "90"
        },
        {
          "id": "apres",
          "label": "من 15 إلى 45 د (وسط عادي)",
          "labelCourt": "من 15 إلى 45 د",
          "tendanceAttendue": "baisse",
          "valeurAttendue": "10",
          "valeurDepartAttendue": "90",
          "valeurArriveeAttendue": "10"
        }
      ],
      "axeXLabel": "الزمن (د)",
      "axeYLabel": "كمية الإشعاع في النواة (و.إ)",
      "courbeValeurs": [
        {
          "x": 4,
          "val": 0,
          "etiquette": "0"
        },
        {
          "x": 30,
          "val": 90,
          "etiquette": "90"
        },
        {
          "x": 94,
          "val": 10,
          "etiquette": "10"
        }
      ],
      "yMin": 0,
      "yMax": 100,
      "graduationsY": [
        0,
        25,
        50,
        75,
        100
      ],
      "etiquettesX": [
        {
          "x": 4,
          "label": "0"
        },
        {
          "x": 30,
          "label": "15 د"
        },
        {
          "x": 94,
          "label": "45 د"
        }
      ],
      "conclusions": [
        {
          "texte": "يتشكّل الـ ARNm في النواة ثمّ ينتقل منها نحو الهيولى.",
          "correct": true
        },
        {
          "texte": "نستنتج أنّ الإشعاع انخفض في النواة من 90 إلى 10 و.إ.",
          "correct": false,
          "feedback": "هذا تكرار للأرقام وليس استنتاجًا جديدًا! (−0.25 ن)"
        },
        {
          "texte": "نستنتج أنّ ARN بوليميراز يربط النيكليوتيدات الريبية بتكامل مع السلسلة الناسخة.",
          "correct": false,
          "feedback": "آلية الاستنساخ تفسير خارج سؤال «حلّل»! (−0.25 ن)"
        }
      ]
    }
  }
]
```

#### 3. `src/data/methodologie/chainesMecanismes.ts`
- **Total : 11 chaînes** (1 par unité `u1..u11`).
- **Types exacts :**
```ts
export interface ChaineMecanismeStep {
  id: string;
  text: string;
}

export interface ChaineMecanismeDefi {
  id: string;
  unitId: string; // u1..u11
  unitLabel: string; // و1..و11
  question: string; // problème d'1 ligne
  steps: [ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep]; // ordre chronologique correct
  intrus: ChaineMecanismeStep;
  explicationIntrus: string; // pourquoi c'est l'intrus
  bacIdea: string; // فكرة الباك (1 ligne)
}
```
- **Échantillon (2 premières entrées) :**
```json
[
  {
    "id": "chain-u1-proteine",
    "unitId": "u1",
    "unitLabel": "و1",
    "question": "كيف تنتقل المعلومة الوراثية من ADN إلى بروتين وظيفي؟",
    "steps": [
      {
        "id": "u1-s1",
        "text": "انفتاح الـ ADN واستنساخ <bdi dir=\"ltr\">ARNm</bdi> بواسطة ARN بوليميراز في النواة"
      },
      {
        "id": "u1-s2",
        "text": "نضج الـ <bdi dir=\"ltr\">ARNm</bdi> (حذف الأنترونات) وخروجه عبر الثقوب النووية إلى الهيولى"
      },
      {
        "id": "u1-s3",
        "text": "تثبّت الـ <bdi dir=\"ltr\">ARNm</bdi> على الريبوزوم وقراءة الرامزات بفضل <bdi dir=\"ltr\">ARNt</bdi> الحاملة للأحماض الأمينية"
      },
      {
        "id": "u1-s4",
        "text": "تشكّل روابط ببتيدية واستطالة السلسلة حتى رامزة التوقّف وتحرّر البروتين"
      }
    ],
    "intrus": {
      "id": "u1-i",
      "text": "تضاعف جزيئة الـ ADN في الهيولى قبل بدء الترجمة"
    },
    "explicationIntrus": "الـ ADN يبقى في النواة ولا يتضاعف لتركيب البروتين.",
    "bacIdea": "ترتيب تعبير المورثة ثابت: استنساخ ← نضج ← ترجمة ← بروتين."
  },
  {
    "id": "chain-u2-repliement",
    "unitId": "u2",
    "unitLabel": "و2",
    "question": "كيف يكتسب البروتين بنيته الفراغية الوظيفية؟",
    "steps": [
      {
        "id": "u2-s1",
        "text": "تحديد عدد ونوع وترتيب الأحماض الأمينية وراثيًا في السلسلة الببتيدية الأولية"
      },
      {
        "id": "u2-s2",
        "text": "انطواء السلسلة بتشكّل روابط هيدروجينية في البنية الثانوية (α وβ)"
      },
      {
        "id": "u2-s3",
        "text": "استقرار البنية الثالثية بفضل 4 روابط (هيدروجينية، شاردية، كارهة للماء، جسور S–S)"
      },
      {
        "id": "u2-s4",
        "text": "بروز الموقع الفعّال ذي الشكل المحدّد واكتساب البروتين تخصصه الوظيفي"
      }
    ],
    "intrus": {
      "id": "u2-i",
      "text": "تفكّك الروابط الببتيدية عند تشكل البنية الثالثية"
    },
    "explicationIntrus": "الروابط الببتيدية تكافؤية قوية تبقى سليمة.",
    "bacIdea": "البنية الأولية تملي الانطواء، والموقع الفعّال يحدد الوظيفة."
  }
]
```

#### 4. `src/data/methodologie/kitfiMethodo.ts`
- **Total : `VERBES_ADAIYA_26` = 26 verbes** (`FAMILLES_VERBES` = 6, `DEFIS_TACHES_METHODO` = 14, `TYPES_SCHEMAS_3` = 3, `QUIZ_SCHEMAS_3` = 3).
- **Types exacts :**
```ts
export type TypeTache = 'simple' | 'complexe';

export type FamilleVerbe =
  | 'observation'
  | 'analyse'
  | 'raisonnement'
  | 'demarche'
  | 'synthese';

export interface VerbeAdaiya {
  id: string;
  verbe: string;
  famille: FamilleVerbe;
  typeTache: TypeTache;
  roleExact: string;
  formuleInterdite: string;
  formuleGarantie: string;
  exempleBac: string;
}
```
- **Échantillon (`VERBES_ADAIYA_26`, 2 premières entrées) :**
```json
[
  {
    "id": "v01",
    "verbe": "سمّ / عنوِن",
    "famille": "observation",
    "typeTache": "simple",
    "roleExact": "إعطاء الاسم العلمي الدقيق للبيانات المرقّمة أو وضع عنوان يعكس الظاهرة والعضية.",
    "formuleInterdite": "«البيان 1 هو خيط طويل يخرج من النواة»",
    "formuleGarantie": "«1: سلسلة ARNm · العنوان: رسم تخطيطي لظاهرة الاستنساخ داخل النواة»",
    "exempleBac": "سمّ البيانات المرقّمة من 1 إلى 4 في الشكل (أ) وأعطِ عنوانًا مناسبًا له."
  },
  {
    "id": "v02",
    "verbe": "حدّد / عيّن",
    "famille": "observation",
    "typeTache": "simple",
    "roleExact": "تسمية عنصر واحد محدّد بدقة (مقرّ، شرط، طبيعة، نوع) دون إسهاب.",
    "formuleInterdite": "«العملية تحدث في الخلية وهي مهمة جدًا للجسم»",
    "formuleGarantie": "«مقرّ الاستنساخ هو النواة، ومقرّ الترجمة هو الهيولى (الريبوزومات الحرّة، والشبكة الهيولية المحبّبة للبروتينات المفرزة)»",
    "exempleBac": "حدّد مقرّ حدوث كل من الاستنساخ والترجمة."
  }
]
```

#### 5. `src/data/methodologie/methodeExpress.ts`
- **Total : `MOULES_BAC_5` = 5 moules** (`CARTES_ANALYSE_INTERPRETATION_60S` = 8).
- **Types exacts :**
```ts
export type MouleBacId =
  | 'analyse'
  | 'interpretation'
  | 'complexe'
  | 'texte_scientifique'
  | 'demarche';

export interface MouleBac {
  id: MouleBacId;
  titre: string;
  sousTitre: string;
  badge: string;
  /** خلاصة المطلوب في سطرين بحدّ أقصى (<= 20 كلمة) */
  requisCourt: string;
  /** 3 خطوات مختصرة جدًّا يبحث عنها المصحّح */
  etapes: [string, string, string];
  /** سطر الفخّ الأحمر (<= 12 كلمة) */
  piegeRouge: string;
  /** مثال حقيقي من الباك: قبل (0.25/1) مقابل بعد (1/1) */
  sourceBac: string;
  avant025: string;
  apres100: string;
  verbesCles: readonly string[];
}
```
- **Échantillon (`MOULES_BAC_5`, 2 premières entrées) :**
```json
[
  {
    "id": "analyse",
    "titre": "التحليل",
    "sousTitre": "تعريف الوثيقة ← أرقام ← استنتاج",
    "badge": "الوثائق",
    "requisCourt": "عرّف الوثيقة، اذكر تغيّر الأرقام والوحدات، ثمّ اكتب الاستنتاج.",
    "etapes": [
      "عرّف بالوثيقة والشرط التجريبي.",
      "اذكر تغيّر الأرقام والوحدات بدقّة.",
      "أنهِ بجملة استنتاج موجزة."
    ],
    "piegeRouge": "لا تذكر السبب («لأنّ») داخل التحليل أبدًا.",
    "sourceBac": "باك 2026 · الألبومين",
    "avant025": "ينخفض الألبومين عند المريض لأنّ الكلية تالفة.",
    "apres100": "ينخفض الألبومين من 42 إلى 24 g/L عند المصاب. الاستنتاج: الإصابة ترتبط بنقصه.",
    "verbesCles": [
      "حلّل",
      "حلل",
      "تحليل",
      "قارن",
      "صف",
      "استخرج"
    ]
  },
  {
    "id": "interpretation",
    "titre": "التفسير",
    "sousTitre": "الظاهرة ← السبب العلمي (يعود إلى...)",
    "badge": "الآلية",
    "requisCourt": "اذكر الظاهرة باختصار، ثمّ اربطها بالسبب العلمي بعبارة «يعود إلى».",
    "etapes": [
      "اذكر الظاهرة الملاحَظة باختصار.",
      "اشرح السبب العلمي بعبارة «يعود إلى».",
      "وظّف المصطلحات الوزارية الدقيقة."
    ],
    "piegeRouge": "لا تكرّر قراءة الأرقام؛ التفسير يجيب عن «لماذا».",
    "sourceBac": "باك 2025 · التثبيط",
    "avant025": "تنخفض السرعة من 100% إلى 18% مع المثبّط.",
    "apres100": "يعود انخفاض السرعة إلى تثبّت المثبّط بالموقع الفعّال، ما يمنع تشكّل المعقّد ES.",
    "verbesCles": [
      "فسّر",
      "فسر",
      "تفسير",
      "علّل",
      "علل",
      "برّر"
    ]
  }
]
```
