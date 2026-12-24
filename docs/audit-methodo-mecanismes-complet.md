# Audit complet — page « المنهجية » (parcours, mécanismes, comparaison Bac, code & interfaces)

> **Date** : 2026-12-24 · **Nature** : audit **lecture seule** (aucune modification de `src/`, `public/`, `tools/`, `scripts/`, `package.json`).
> **HEAD** : `0d2cbac fix(gitignore): ancrer /SN/ et /M/ a la racine et versionner public/bac/m/ (24 figures 2023-2026)`.
> **État git préexistant (non touché)** : ` M src/components/SujetsOfficiels.tsx`, ` M src/components/bac/GrilleCorrection025.tsx`, ` M src/utils/unitMastery.ts`, `?? src/components/bac/PinnedFigureBar.tsx`, `?? src/components/bac/SujetsOfficielsUx.test.tsx`, `?? src/utils/bacPaperBridge.test.ts`, `?? src/utils/bacPaperBridge.ts`.
> **Captures** : 10 PNG réels dans `screenshots/audit-methodo-10/` (dossier ignoré par git), Playwright Chromium `390×844`, RTL, `scrollWidth === 390`, 0 erreur console/page/image cassée.
> **Méthode** : lecture intégrale des sources via l'outil `read` (l'Arabe du code est reproduit tel quel), comptages de lignes sur fichiers LF, sondes Playwright temporaires supprimées après usage, aucun commit.

---

## Sommaire

- [(0) Méthode, périmètre et compteurs de référence](#0-méthode-périmètre-et-compteurs-de-référence)
- [(A) Flux de navigation et câblage](#a-flux-de-navigation-et-câblage)
  - [A.1 `App.tsx` — trois interfaces « méthode » qui coexistent](#a1-apptsx--trois-interfaces-méthode-qui-coexistent)
  - [A.2 `Tadarobati.tsx` — l'onglet « الباك والمنهجية » et ses 3 sous-onglets](#a2-tadarobatitsx--longlet--الباك-والمنهجية--et-ses-3-sous-onglets)
  - [A.3 `MethodeExpressPanel.tsx` — le hub « المنهجية »](#a3-methodeexpresspaneltSX--le-hub--المنهجية)
  - [A.4 `ProgressUnitsPicker` et `learnedUnits`](#a4-progressunitspicker-et-learnedunits)
  - [A.5 Rotation des défis (`methodoRotation.ts`)](#a5-rotation-des-défis-methodorotationts)
  - [A.6 Compteurs et persistance (`methodoStore.ts`)](#a6-compteurs-et-persistance-methodostorets)
  - [A.7 Câblage des erreurs `errorSrs` / `errorLog`](#a7-câblage-des-erreurs-errorsrs--errorlog)
- [(B) Fiches techniques des 8 mécanismes + comparaison Bac](#b-fiches-techniques-des-8-mécanismes--comparaison-bac)
  - [B.1 `Module3Poches.tsx` (station 01 — اقرأ التعليمة)](#b1-module3pochestsx--station-01--اقرأ-التعليمة)
  - [B.2 `ModuleSquelette3Unites.tsx` (station 02 — حلّل الوثيقة بيدك)](#b2-modulesquelette3unitestsx--station-02--حلّل-الوثيقة-بيدك)
  - [B.3 `ModuleStyloRouge.tsx` (station 03 — اربط واستدلّ)](#b3-modulestylorougetsx--station-03--اربط-واستدلّ)
  - [B.4 `ModuleTexteEtSchema.tsx` (station 04 — النصّ العلمي، المخطّط وعين المصحّح)](#b4-moduletexteetschematsx--station-04--النصّ-العلمي-المخطّط-وعين-المصحّح)
  - [B.5 `DefiChaineMecanismes.tsx` (رتّب الآلية)](#b5-defichainemecanismestsx--رتّب-الآلية)
  - [B.6 `BanqueUnitesPanel.tsx` (بنك التحدّيات)](#b6-banqueunitespaneltsx--بنك-التحدّيات)
  - [B.7 `GpsCopieSheet.tsx` (بوصلة التمرين — 7 verbes × 5 documents = 35 cartes)](#b7-gpscopiesheettsx--بوصلة-التمرين--7-verbes--5-documents--35-cartes)
  - [B.8 `CarnetPocheMethodo.tsx` (قاموس الأفعال — 26 verbes + 4 règles + 5 modèles)](#b8-carnetpochemethodotsx--قاموس-الأفعال--26-verbes--4-règles--5-modèles)
  - [B.9 Comparaison avec `src/components/bac/` et `src/data/bac/universel/`](#b9-comparaison-avec-srccomponentsbac-et-srcbactauniversel)
- [(C) Code et interfaces (verbatim)](#c-code-et-interfaces-verbatim)
- [(D) Défauts, incohérences et limites (numérotés, avec preuve)](#d-défauts-incohérences-et-limites-numérotés-avec-preuve)
- [(E) Captures vérifiées (10 PNG) et statistiques du document](#e-captures-vérifiées-10-png-et-statistiques-du-document)

---

## (0) Méthode, périmètre et compteurs de référence

### 0.1 Ce qui a été lu

| Couche | Fichier | Lignes |
|---|---|---:|
| Coquille | `src/App.tsx` | 2372 |
| Onglet Bac/Méthode | `src/components/Tadarobati.tsx` | 646 |
| Hub méthode | `src/components/methodologie/MethodeExpressPanel.tsx` | 567 |
| Station 01 | `src/components/methodologie/Module3Poches.tsx` | 536 |
| Station 02 | `src/components/methodologie/ModuleSquelette3Unites.tsx` | 476 |
| Station 03 | `src/components/methodologie/ModuleStyloRouge.tsx` | 395 |
| Station 04 | `src/components/methodologie/ModuleTexteEtSchema.tsx` | 617 |
| Chaîne mécanismes | `src/components/methodologie/DefiChaineMecanismes.tsx` | 302 |
| Banque unités (UI) | `src/components/methodologie/BanqueUnitesPanel.tsx` | 173 |
| GPS copie | `src/components/methodologie/GpsCopieSheet.tsx` | 280 |
| Carnet de poche | `src/components/methodologie/CarnetPocheMethodo.tsx` | 340 |
| Sélecteur d'unités | `src/components/methodologie/ProgressUnitsPicker.tsx` | 162 |
| Kit UI stations | `src/components/methodologie/MethodoFeedback.tsx` | 305 |
| X-Ray consigne | `src/components/methodologie/XRayConsigneSheet.tsx` | 276 |
| Courbe interactive | `src/components/methodologie/CourbeInteractive.tsx` | 170 |
| Moteur de revanche | `src/components/methodologie/MethodoSessionEngine.ts` | 97 |
| Moteur station 02 | `src/components/methodologie/station02Engine.ts` | 227 |
| Notation stricte 0.25 | `src/utils/strictOnecScore.ts` | 80 |
| Méthode express (données) | `src/data/methodologie/methodeExpress.ts` | 264 |
| Kitfi 26 verbes (données) | `src/data/methodologie/kitfiMethodo.ts` | 678 |
| Chaînes (données) | `src/data/methodologie/chainesMecanismes.ts` | 191 |
| Banque (agrégateur) | `src/data/methodologie/banqueUnitesMethodo.ts` | 107 |
| Banque par unité | `src/data/methodologie/banque/u1.ts` … `u11.ts` | 11 fichiers |
| Défis 4 stations + GPS | `src/data/methodologie/academie8Min.ts` | 2877 |
| Rotation | `src/utils/methodoRotation.ts` | 137 |
| Unités apprises | `src/utils/learnedUnits.ts` | 147 |
| Store méthode | `src/utils/methodoStore.ts` | 548 |
| SRS erreurs | `src/components/methodologie/errorSrs.ts` | 231 |
| Journal d'erreurs | `src/utils/errorLog.ts` | 543 |
| Moteur Bac universel | `src/components/bac/MoteurBacUniversel.tsx` | 519 |
| Contrats ateliers / gestes | `src/components/bac/ateliers/types.ts` · `gestes/types.ts` | 152 · 113 |
| Ateliers Bac | `PlanSchemaBuilder.tsx` 338 · `ClozeBankGlobal.tsx` 221 · `HypothesisBuilder.tsx` 255 · `CauseEffectMatrix.tsx` 159 | 973 |
| Gestes Bac | `GesteCompleter.tsx` 165 · `GesteOrdonner.tsx` 171 · `GesteTrier.tsx` 129 | 465 |
| Grille 0.25 | `src/components/bac/GrilleCorrection025.tsx` | 346 |
| Divers Bac | `FigureBac.tsx` 108 · `MoteurBoussoleBac.tsx` 79 · `PiloteBoussole2026.tsx` 446 · `BacPacksManager.tsx` 92 · `PinnedFigureBar.tsx` 96 | 821 |
| Sujets universels | `src/data/bac/universel/index.ts` 32 · `u2023s1` 551 · `u2023s2` 504 · `u2024s1` 631 · `u2024s2` 591 · `u2025s1` 627 · `u2025s2` 646 · `u2026s1` 746 · `u2026s2` 632 | 4960 |

### 0.2 Compteurs de vérité (vérifiés sur les données)

- **Banque unités** : **99 défis** réels (et non 111). Répartition par unité : `u1:8, u2:9, u3:10, u4:8, u5:7, u6:7, u7:10, u8:10, u9:10, u10:10, u11:10`. Répartition par moteur : `stylo:30, squelette:31, poches:19, texte_schema:19` (les 19 `texte_schema` de la banque sont tous `type:'correcteur'`, `u6` n'en a aucun).
- **Matrice banque (stylo, squelette, poches, texte_schema)** : `u1 {2,3,1,2}`, `u2 {3,3,2,1}`, `u3 {3,3,2,2}`, `u4 {2,3,1,2}`, `u5 {2,2,1,2}`, `u6 {3,2,2,0}`, `u7 {3,3,2,2}`, `u8 {3,3,2,2}`, `u9 {3,3,2,2}`, `u10 {3,3,2,2}`, `u11 {3,3,2,2}`.
- **Pools hors banque** (`academie8Min.ts`) : `GRAPH_DEFIS` 3 (dont `g-p53a` u7, `g-curare-ppse` u5, `g-mais`), `ENQUETE_DEFIS` 3 (`enquete-tetracycline` u1, `enquete-ache` u5, `enquete-atv`), `DEFIS_TEXTE_SCHEMA_V2` 3 (`texte-albumine` u2, `schema-atrazin`, `correcteur-oxyfluorfen` u6), `DEFIS_POCHES_V2` 3 (`poches-amanitine` u1, `poches-botox` u5, `poches-ltc` u4).
- **Chaînes** : 11 (`chain-u1-proteine` … `chain-u11-moteur`), une par unité.
- **GPS** : 7 verbes × 5 documents = **35 cartes** théoriques, moins les combinaisons invalides (`hallil` et `sadiq` interdits avec `sans_doc`, soit 2 cartes en moins → 33 cartes réellement constructibles via `gpsDocEstValidePourVerbe`), tandis que l'UI annonce « 35 حالة ».
- **Carnet** : 26 verbes (`VERBES_ADAIYA_26`), 8 essentiels mis en avant, 4 règles codées en dur, 5 modèles `MOULES_BAC_5`.
- **Legacy non rendu mais compté** : `TOTAL_POCHES=10`, `TOTAL_SQUELETTE=3`, `TOTAL_STYLO_ROUGE=4`, `TOTAL_TEXTE_SCHEMA=4`, `TOTAL_ACADEMIE=21`.
- **Captures finales** : 10 PNG, tailles 32 330 → 84 953 octets, hachages SHA-256 vérifiés (§E).

### 0.3 Limites de l'audit

- Aucun test unitaire n'a été ajouté ni exécuté sur les modules méthodologie (interdiction d'écrire dans `src/`).
- Les 11 fichiers `src/data/methodologie/banque/u*.ts` n'ont pas été relus intégralement : leurs compteurs proviennent des sondes de données (lecture + agrégation) et des constantes du hub.
- Le rendu visuel a été contrôlé sur 390 px de large uniquement (cible mobile) ; le desktop n'a pas été capturé.

---

## (A) Flux de navigation et câblage

### A.1 `App.tsx` — trois interfaces « méthode » qui coexistent

`App.tsx` (2372 l.) définit six onglets applicatifs mais la barre du bas n'en expose que quatre :

```ts
// src/App.tsx l.155
type Onglet = 'principal' | 'masari' | 'tadarobati' | 'manhajia' | 'ana' | 'exercices' | 'methodo';

// l.187-192 — seuls 4 onglets sont rendus dans la navigation
const ONGLETS = [
  { id: 'principal',  label: 'اليوم',            icone: IcoMaison },
  { id: 'masari',     label: 'الوحدات',           icone: IcoRoute },
  { id: 'tadarobati', label: 'الباك والمنهجية',   icone: IcoMethodologieBoussole },
  { id: 'ana',        label: 'مستواي',            icone: IcoCarnet },
];

// l.195-198 — 'methodo' et 'manhajia' retombent sur l'onglet parent
function ongletParent(o: Onglet): Onglet {
  return o === 'methodo' || o === 'manhajia' ? 'tadarobati' : o;
}
```

**Conséquence structurelle n°1** : trois vues « méthode » coexistent dans `App.tsx` :

| Onglet interne | Composant rendu | Ligne | Accès depuis le menu ? |
|---|---|---|---:|
| `tadarobati` | `<Tadarobati …>` → sous-onglet « المنهجية » → `<MethodeExpressPanel>` → stations / chaîne / banque / GPS | 2114–2174 | Oui (3ᵉ onglet du bas) |
| `manhajia` | `<Methodologie modeInitial="niveaux" uniteInitiale enPagePrincipale …>` (ancienne UI) | 2175–2204 | Non (poussé par `onAller('methodo')` et `onOuvrirAteliersMethodo`) |
| `methodo` | `<Methodologie uniteInitiale onFermer={() => setOnglet(origineMethodo)} …>` (ancienne UI, sans `modeInitial`) | 2228–2250 | Non (poussé par `onOuvrirMethodo`) |

**État de `App.tsx` utile au flux méthode** :

| Élément | Ligne | Rôle |
|---|---:|---|
| `origineMethodo` (`useState<Onglet>('tadarobati')`) | 428 | Mémorise d'où l'on vient avant d'ouvrir `methodo` |
| `methodoCible` (`{piste?, vue?} \| null`) | 429 | Cible passée à l'ancienne UI `manhajia` |
| `stationMethodoActive` | 924 | État transmis à `Tadarobati` → `MethodeExpressPanel.moduleInitial` |
| `stationMethodoCible` | 925 | Station cible (poches/squelette/stylo/texte_schema) |
| `mouleSqueletteCible` | 926 | Moule initial de la station 02 |
| `consommerStationMethodo` | 927–930 | Remet `stationMethodoActive` à `null` après consommation |
| `enSessionActiveCoach` | 931–938 | Indicateur de session active (masque la nav ?) |

**Ouverture ciblée d'une station** (`ouvrirCibleBoussole`, l.954–971) :

```ts
// l.954-971 (extrait)
if (cible.kind === 'methodo') {
  saveLastResumeState({
    kind: 'station',
    label: `محطة · ${cible.station}`,
    stationKey: cible.station,
  });
  setStationMethodoCible(cible.station);
  setMouleSqueletteCible(cible.moule);
  setOnglet('tadarobati');
}
```

**Navigation `onAller`** (l.1425–1432) : `vers === 'methodo'` → `setOnglet('manhajia')` (donc l'ancienne UI, pas le hub actuel).
`setOnglet('manhajia')` apparaît aussi l. 1651, 1668, 1737, 2218.

**Rendu de l'onglet `tadarobati`** (l.2114–2174) — propriétés transmises à `Tadarobati` :

| Prop | Ligne | Comportement |
|---|---:|---|
| `etat` | 2115 | État global de l'apprenant |
| `onOuvrirUltimes` | 2116 | Ouvre l'écran des sujets |
| `onOuvrirSujetsBac` | 2117–2128 | Passe à l'écran sujets officiels |
| props legacy (non utilisées par `Tadarobati`) | 2129–2139 | `onOuvrirDefi90s`, `onOuvrirAnalyse60s`, `onOuvrirLaboRedaction`, `onOuvrirBaniTexte`, `onLancerAudioEtFakh`, `onOuvrirYoutubeCheck`, … |
| `onOuvrirSujetBacCible` | 2140–2150 | Écrit `sessionStorage['kunz_sujets_nav_v1'] = JSON { sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }` puis `ouvrirSujetsBacProtege(false)` |
| props legacy | 2151–2159 | `onResultatKafaa`, `onDemarrerRevueCroisee`, `onChoisirDefi`, `onAllerExercices`, `onOuvrirSalleExamen`, `onOuvrirReadiness`, … |
| `onOuvrirMethodo` | 2160–2163 | `setOrigineMethodo('tadarobati'); setOnglet('methodo')` → ancienne UI |
| `onOuvrirAteliersMethodo` | 2164–2167 | `setMethodoCible(cible); setOnglet('manhajia')` → ancienne UI |
| props legacy | 2168–2171 | `onOuvrirSyntheses`, `onOuvrirAteliersCartes`, `onOuvrirSchemas`, `onOuvrirLecon` |
| `stationMethodoInitiale={stationMethodoCible}` | ~2172 | Amorçage station |
| `mouleSqueletteInitial={mouleSqueletteCible}` | ~2172 | Moule station 02 |
| `onStationMethodoConsommee={consommerStationMethodo}` | ~2173 | Reset après amorçage |
| `onStationActiveChange` | ~2174 | Remonte l'activité d'une station pour masquer/geler la coquille |

**Rendu `manhajia`** (l.2175–2204) :

```tsx
<Methodologie
  key={`${methodoCible?.piste ?? 'all'}-${methodoCible?.vue ?? 'hub'}`}
  modeInitial="niveaux"
  uniteInitiale={uniteInitiale}
  enPagePrincipale
  pisteInitiale={methodoCible?.piste}
  vueInitiale={methodoCible?.vue}
  lancerSprintDirect={sprintDirectMethodo}
  onSprintConsomme={() => setSprintDirectMethodo(false)}
  onFermer={() => { setMethodoCible(null); setOnglet('tadarobati'); }}
  onOuvrirSujetBacCible={(sujetId, exoNum) => {
    /* écrit { sujetId, exoNum } puis ouvre les sujets Bac */
  }}
/>
```

**Rendu `methodo`** (l.2228–2250) : `<Methodologie uniteInitiale onFermer={() => setOnglet(origineMethodo)} … onOuvrirSujetBacCible={…}>` — même ancienne UI, sans `modeInitial`.

**Barre de navigation basse** : `parentActif` (l.2322–2328) vaut `origineExercices` si `onglet === 'exercices'`, `origineMethodo` si `onglet === 'methodo'`, sinon `ongletParent(onglet)`. Comme `origineMethodo` par défaut vaut `'tadarobati'`, un passage par `methodo` met en surbrillance l'onglet « الباك والمنهجية ».

**Synthèse du flux actuel** :

```
Nav bas (3e onglet)
  └─ onglet = 'tadarobati'
       └─ <Tadarobati>  (sous-onglet actif par défaut : 'methodologie')
            ├─ tab 'methodologie' → <MethodeExpressPanel>
            │     ├─ ProgressUnitsPicker (modale unités)
            │     ├─ 4 stations (lazy) : Module3Poches | ModuleSquelette3Unites | ModuleStyloRouge | ModuleTexteEtSchema
            │     ├─ DefiChaineMecanismes (early return, pas de portail)
            │     ├─ BanqueUnitesPanel (early return, pas de portail)
            │     ├─ GpsCopieSheet (portail, monté en permanence)
            │     └─ onOuvrirDictionnaire26 → CarnetPocheMethodo (portail, monté par Tadarobati)
            ├─ tab 'memoire' → SayadElFikhakhPortal | flashcards | SprintDrills5Portal
            └─ tab 'sujets'  → sujets Bac, quick exo, salle d'examen, readiness
  └─ onglet = 'manhajia' → <Methodologie modeInitial="niveaux"> (legacy)
  └─ onglet = 'methodo'  → <Methodologie> (legacy)
```

Le menu n'expose **jamais** `manhajia` ni `methodo` : ces deux vues ne sont atteignables que par des callbacks internes (`onAller('methodo')`, `onOuvrirMethodo`, `onOuvrirAteliersMethodo`). Le parcours utilisateur réel passe donc exclusivement par `Tadarobati` → `MethodeExpressPanel`.

### A.2 `Tadarobati.tsx` — l'onglet « الباك والمنهجية » et ses 3 sous-onglets

Fichier : `src/components/Tadarobati.tsx` (646 l.). Trois panneaux (`role="tabpanel"`) :

| Sous-onglet | `data-testid` onglet | `data-testid` panneau | Contenu |
|---|---|---|---|
| `methodologie` | `tab-bac-methodologie` | `panel-bac-methodologie` | `<MethodeExpressPanel>` |
| `memoire` | `tab-bac-memoire` | `panel-bac-memoire` | صيّاد الفخاخ · 90 ثانية, البطاقات الذكية, تحدّي 5 أسئلة سريعة |
| `sujets` | `tab-bac-sujets` | `panel-bac-sujets` | تمرين واحد في 15 د, مواضيع الباك 2023-2026, تحدّي وثيقة باك, صندوق الأدوات |

Conteneurs : `bac-studio-page` (l.191), `bac-studio-tabs` (l.203), `role="tablist"` / `aria-label="أقسام الباك والمنهجية"`.

**Interface `Props`** (l.38–75) : **31 membres**, dont **15 déclarés mais jamais utilisés** dans le composant :

`onResultatKafaa`, `onDemarrerRevueCroisee`, `onChoisirDefi`, `onAllerExercices`, `onOuvrirDefi90s`, `onOuvrirAnalyse60s`, `onOuvrirLaboRedaction`, `onOuvrirBaniTexte`, `onLancerAudioEtFakh`, `onOuvrirYoutubeCheck`, `onOuvrirMethodo`, `onOuvrirAteliersMethodo`, `onOuvrirSyntheses`, `onOuvrirAteliersCartes`, `onOuvrirSchemas`.

Les 16 props réellement déstructurées (l.79–96) : `etat`, `onOuvrirUltimes`, `onOuvrirSujetsBac`, `onOuvrirDefiDocumentBac`, `onOuvrirSalleExamen`, `onOuvrirReadiness`, `onOuvrirFlashcards`, `onOuvrirSujetBacCible`, `ouvertRappel3q`, `onTravailEffectue`, `onOuvrirLecon`, `passActif`, `stationMethodoInitiale` (défaut `null`), `mouleSqueletteInitial`, `onStationMethodoConsommee`, `onStationActiveChange`.

**État** (l.97–103) : `ongletActif` (`'methodologie'` par défaut), `carnetPocheOuvert`, `sayadOuvert`, `sprintDrillsOuvert`, `sprintDrillsTaille` (`5 | 10`), `passActif`, `episodesVersion`.

**Effets** (l.105–123) :
- l.105–109 : `if (stationMethodoInitiale) setOngletActif('methodologie')` — un amorçage de station force le retour sur le sous-onglet méthode.
- l.111–113 : synchronise `passProp`.
- l.115 : `abonnerPassBac`.
- l.117–123 : écoute `EVENT_BAC_EPISODES_MAJ` (incrémente `episodesVersion`).

**Ouverture d'un sujet Bac ciblé** (l.125–141) :

```ts
function ouvrirBacCible(sujetId: string, exoNum: 1 | 2 | 3) {
  if (onOuvrirSujetBacCible) { onOuvrirSujetBacCible(sujetId, exoNum); return; }
  const annee = Number(sujetId.slice(0, 4)) || 2026;
  sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({
    annee, sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole',
  }));
  if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
  else onOuvrirUltimes();
}
```

**Ouverture rapide en lecture** (l.143–155) : écrit `{ annee, sujetId, exoActif: 1, mode: 'lecture', filtreFigures: false }` puis ouvre les sujets.

**Valeurs dérivées** (l.157–180) : `dernierReadiness` (dernière entrée de `etat.examensReadiness`), `uniteActive = etat.onboarding?.uniteDepart`, `learnedUnitIds = getEffectiveLearnedUnits(etat)`, `dueSrsCount` (l.160–173) :

```ts
const dueSrsCount = useMemo(() => {
  try {
    const errorLog = chargerErrorLog();
    return construireSessionSrs({
      etat,
      errorLog,
      uniteActuelle: uniteActive ?? learnedUnitIds[learnedUnitIds.length - 1] ?? 'u1',
      jour: aujourdhui(),
      limite: 15,
    }).dues;
  } catch { return 0; }
}, [etat, uniteActive, learnedUnitIds]);
```

`sujetsAccesRapide = SUJETS_PUBLIES.slice(0, 4)` (l.175), `dernierSujetId = SUJETS_PUBLIES[0]?.id ?? '2026-1'` (l.176), `scoresEpisodes` (l.177–180, dépend de `episodesVersion`).

**Panneau `methodologie`** (l.242–258) :

```tsx
<MethodeExpressPanel
  onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
  onOuvrirSujetBacCible={ouvrirBacCible}
  onTravailEffectue={onTravailEffectue}
  moduleInitial={stationMethodoInitiale}
  mouleSqueletteInitial={mouleSqueletteInitial}
  onModuleInitialConsomme={onStationMethodoConsommee}
  onStationActiveChange={onStationActiveChange}
/>
```

**Panneau `memoire`** (l.261–395) :
- `btn-open-sayad-elfikhakh` → `setSayadOuvert(true)` ; rendu plus bas du portail `SayadElFikhakhPortal` (l.624–629).
- `btn-open-flashcards` → `onOuvrirFlashcards?.()` ; badge `flashcards-status-badge` : `${nb(dueSrsCount)} للمراجعة اليوم` si `dueSrsCount > 0`, sinon `'تصفّح حسب وحدتك'`.
- `card-sprint-drills` : boutons `btn-drills-size-5` / `btn-drills-size-10` (`aria-pressed`) et `btn-start-sprint-drills` → `setSprintDrillsOuvert(true)` ; portail `SprintDrills5Portal` (l.631–637) avec `learnedUnitIds` et `tailleInitiale`.

**Panneau `sujets`** (l.398–622) :
- `bac-quick-single-exo` avec `btn-quick-exo-1/2/3` → `ouvrirBacCible(dernierSujetId, exoNum)`.
- `card-sujets-bac-hero` : boutons d'accès rapide (`sujetsAccesRapide`) → `ouvrirSujetRapide(s.id, s.annee)`, badge verrou `Pass Bac` si `!peutOuvrirSujetBac(s.id, passActif)`, `btn-open-sujets-bac` → `onOuvrirSujetsBac(false)` ou `onOuvrirUltimes()`.
- `btn-open-defi-document-bac` (conditionnel à `onOuvrirDefiDocumentBac`) → `onOuvrirDefiDocumentBac(uniteActive)`.
- `tadarobati-boite-outils-titre` + `tadarobati-boite-outils` : `btn-open-simulation-papier` → `onOuvrirSalleExamen?.()`, `btn-open-readiness` → `onOuvrirReadiness(uniteActive)` sinon `onOuvrirSalleExamen?.()`.

**Portail carnet** (l.640–643) : `<CarnetPocheMethodo ouvert={carnetPocheOuvert} onFermer={() => setCarnetPocheOuvert(false)} />` — **sans `ongletInitial`** : le carnet s'ouvre donc toujours sur l'onglet `verbes`.

### A.3 `MethodeExpressPanel.tsx` — le hub « المنهجية »

Fichier : `src/components/methodologie/MethodeExpressPanel.tsx` (567 l.). Structure verticale (`space-y-4`, `data-testid="methode-express-panel"`) :

1. **Sélecteur d'unités** (`ProgressUnitsPicker`, l.301–306) : `onApplique={(ids) => { setLearnedIds(ids); setBatchTick(n => n + 1); }}`.
2. **Section « المحطّات الأربع (01 → 04) »** (`section-academie-8min`, l.310–386) : compteur global `academie-global-pct` (`{pct}%`), barre `role="progressbar"` (l.328–340), quatre boutons `btn-module-poches|squelette|stylo|texte_schema` (l.343–383). Chaque bouton affiche un numéro (ou la coche `studio-check-glyph` si `termine`), le titre, la durée, le compteur `{m.faits} / {m.total}` et la description.
3. **Deux cartes outils** (l.389–437) : `btn-open-chaine-mecanismes` (« رتّب الآلية (11 وحدة) », 1–2 د, « 4 خطوات + عنصر دخيل من وحداتك المفعّلة. ») et `btn-open-banque-unites` (« بنك التحدّيات حسب وحدتك (111 تحدّي) », « 10 تحدّيات لكل وحدة (111 تحدّي) — بنفس محرّكات المحطّات. »).
4. **Rangée d'outils de poche** (`methodo-hub-ref-row`, l.440–469) : `btn-open-gps-copie` (« بوصلة التمرين (35 حالة) ») et `btn-open-dictionnaire-26` (« قاموس الأفعال (26 فعلًا) »).
5. **`GpsCopieSheet`** (l.472–476) monté en permanence avec `ouvert={gpsOuvert}`.
6. **Stations lazy** (l.479–564) dans un `<Suspense fallback={<ChargementModule />}>` (overlay `fixed inset-0 z-[110]` « جاري فتح المحطّة... »).

**Logique de données** :

| Fonction | Lignes | Rôle |
|---|---:|---|
| `banqueDefis(engine)` | 41–47 | Aplatit `BANQUE_UNITES` pour un moteur : `{ ...defi, id: d.id, unitId: u.id }` |
| `poolForStation(station)` | 49–60 | Concatène pool legacy + défis de banque (poches → `DEFIS_POCHES_V2` + banque ; squelette → `GRAPH_DEFIS` + banque ; stylo → `ENQUETE_DEFIS` + banque ; texte_schema → `DEFIS_TEXTE_SCHEMA_V2` + banque) |
| `masteredIdsForStation(...)` | 62–77 | Union : `rotationMastered` + `banqueProg` + liste de réussite du store legacy (`pochesReussies`, `squeletteToursReussis`, `styloCopiesCorrigees`, `texteEtSchemaEtapes`) |
| `getBatch(station)` | 137–148 | `pickRotatedChallenges({ pool, learnedUnitIds: learnedIds, count: 3, history: chargerRotation()[station] ?? null })`, mémorisé par `batchTick` |
| `ouvrirStation(station)` | 150–155 | Invalide le cache (`{tick:-1, items:[]}`), incrémente `batchTick`, `setModuleActif(station)` |
| `noterRotationVue(station, masteredIdsNew)` | 157–171 | Applique `appliquerRotationResult` avec les ids affichés (ou `masteredIdsNew`), garde `rotationClosedRef` |
| `cloreStation(station, masteredIdsNew)` | 173–178 | Enregistre la rotation, recharge `etatMethodo` + `banqueProg`, ferme le module |
| `ouvrirBac2026(exoNum)` | 293–296 | `setModuleActif(null)` puis `onOuvrirSujetBacCible?.('2026-1', exoNum)` |

**Compteurs par station** (`stationStats`, l.205–270) :

```ts
const pool = poolForStation(m.id);
const inScope = pool.filter((d) => d.unitId !== undefined && learnedSet.has(d.unitId));
const masteredSet = masteredIdsForStation(m.id, etatMethodo, banqueProg, rotationState[m.id]?.masteredIds ?? []);
const maitrises = inScope.filter((d) => masteredSet.has(d.id)).length;
const pct = totalDispo > 0 ? Math.round((totalMaitrises / totalDispo) * 100) : 0;
```

Les défis legacy **sans `unitId`** (`CARTES_3_POCHES`, `QCM_PIEGES_CONSIGNES`, `MOULES_SQUELETTE_3_UNITES`, `COPIES_STYLO_ROUGE`) sortent de `inScope` : le compteur affiché est donc calculé sur les seuls défis typés par unité (pool legacy typé + banque), alors que `methodoStore` continue de compter sur les totaux legacy 10/3/4/4 (§A.6, §D).

**Early returns** (avant le JSX du hub) :
- `banqueOuverte` (l.272–282) → `<BanqueUnitesPanel onFermer={() => { setBanqueProg(lireProgressionBanque()); setRotationState(chargerRotation()); setBanqueOuverte(false); }} />`
- `chaineOuverte` (l.284–291) → `<DefiChaineMecanismes learnedUnitIds={learnedIds} onFermer={() => setChaineOuverte(false)} />` — `onTerminer` **n'est jamais branché**.

**Effets** (l.180–203) :
- `moduleInitial` → `setModuleActif(moduleInitial)`, `setMouleSqueletteActif(mouleSqueletteInitial)`, `onModuleInitialConsomme?.()`.
- `onStationActiveChange?.(moduleActif !== null || gpsOuvert || banqueOuverte || chaineOuverte)` + cleanup `false`.
- Écoute `EVENT_METHODO_V3_MAJ` → recharge `etatMethodo`, `banqueProg`, `rotationState`.

**Props des stations** (toutes identiques sur le principe) :

| Station | `customDefis` | `onModuleSuivant` | `onOuvrirBac2026` | Particularité |
|---|---|---|---|---|
| `poches` (l.481–501) | `getBatch('poches')` | `cloreStation('poches'); ouvrirStation('squelette')` | `() => ouvrirBac2026(2)` | — |
| `squelette` (l.502–523) | `getBatch('squelette')` | `cloreStation('squelette'); ouvrirStation('stylo')` | `() => ouvrirBac2026(2)` | `mouleInitial={mouleSqueletteActif}` |
| `stylo` (l.524–544) | `getBatch('stylo')` | `cloreStation('stylo'); ouvrirStation('texte_schema')` | `() => ouvrirBac2026(3)` | — |
| `texte_schema` (l.545–562) | `getBatch('texte_schema')` | absent | `() => ouvrirBac2026(1)` | `ongletInitial={ongletTexteSchemaInitial}` |

Chaque station reçoit aussi :
- `onQuitter` / `onExitCustom` → `cloreStation(st)`,
- `onTerminer={(mIds) => { noterRotationVue(st, mIds ?? []); onTravailEffectue?.(); }}`,
- `onOuvrirGps={() => { setModuleActif(null); setGpsOuvert(true); }}`,
- `onOuvrirCarnet={onOuvrirDictionnaire26}`,
- `onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(n) : undefined}`.

**Props du hub** (l.86–96) :

```ts
interface Props {
  onOuvrirDictionnaire26: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onTravailEffectue?: () => void;
  moduleInitial?: ModuleAcademieActif;          // 'poches' | 'squelette' | 'stylo' | 'texte_schema' | null
  mouleSqueletteInitial?: MouleSqueletteId;
  onModuleInitialConsomme?: () => void;
  onStationActiveChange?: (active: boolean) => void;
  ongletTexteSchemaInitial?: 'texte' | 'schema';
  ouvrirGpsInitial?: boolean;
}
```

### A.4 `ProgressUnitsPicker` et `learnedUnits`

**`src/components/methodologie/ProgressUnitsPicker.tsx`** (162 l.) : pastille `progress-units-pill` qui ouvre une modale `progress-units-sheet`. Elle n'est **pas** portée dans `document.body` (`fixed inset-0 z-[85]`, l.75) et n'a ni `Escape` ni `useOverlayBackGuard` ni clic sur le fond.

| Élément | Ligne | Détail |
|---|---:|---|
| `ouvrir()` | 33–41 | Charge l'override manuel sauvegardé et initialise la sélection |
| Grille des 11 unités | ~110–135 | `progress-unit-${unitId}`, `grid grid-cols-4` |
| Modes | ~ | `up_to` (jusqu'à l'unité `maxUnit` 1..11) ou `custom` (bascule `progress-custom-toggle`) |
| `progress-upto-toggle` | ~ | Bascule le mode « jusqu'à » |
| `appliquer()` | ~45–59 | Ne fait rien si `idsToSave.length === 0` ; sinon sauvegarde puis `onApplique?.(eff)` |
| `progress-save-btn` | ~149 | Désactivé si sélection vide |

**`src/utils/learnedUnits.ts`** (147 l.) :

```ts
export interface ClassProgressState { /* … */ }
export const CLE_CLASS_PROGRESS = 'boussole_class_progress_v1';
export const UNIT_ORDER = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'] as const;
export const DEFAULT_LEARNED_UNITS = ['u1', 'u2', 'u3'];
// sortUnitIds · unitsUpTo · chargerClassProgress · sauvegarderClassProgress
// unitesDepuisEtat · getEffectiveLearnedUnits · unitLabel · formatLearnedLabel
```

`getEffectiveLearnedUnits()` est l'unique source de `learnedIds` côté hub (`useState(() => getEffectiveLearnedUnits())`, l.130) ; `Tadarobati.tsx` utilise `getEffectiveLearnedUnits(etat)` (l.159) pour sa propre copie (Sayad, Sprint, badge flashcards).

### A.5 Rotation des défis (`src/utils/methodoRotation.ts`)

137 lignes, fonctions pures + persistance tolérante (`localStorage`, try/catch).

```ts
export interface RotationEntry { lastShownIds: string[]; seenIds: string[]; masteredIds: string[]; }
export type RotationMap = Record<string, RotationEntry>;
export const CLE_ROTATION = 'boussole_methodo_rotation_v1';
export const ROTATION_COUNT = 3;
export interface RotatableDefi { id: string; unitId?: string; }
export type RotatedDefi<T extends RotatableDefi> = T & { isMethodOnlyFallback: boolean };
```

Algorithme de `pickRotatedChallenges` (l.83–120) :
1. `inScope` = défis dont `unitId !== undefined && learned.has(unitId)`.
2. Quatre tranches : `tranche1` jamais vus ; `tranche2` vus non maîtrisés non affichés au dernier lot ; `tranche3` maîtrisés non affichés au dernier lot ; `tranche4` le reste.
3. `pickDiverse` (l.69–81) privilégie des `unitId` distincts dans chaque tranche.
4. `withFallback(picked)` (l.64–66) tamponne `isMethodOnlyFallback: false` — **toujours `false`**, y compris pour un défi qui n'appartient pas aux unités apprises.
5. Si `out.length < count`, complément par le pool entier avec `isMethodOnlyFallback: true` (l.110–118).

`appliquerRotationResult(map, stationId, pickedIds, masteredIdsNew)` : ajoute `pickedIds` à `seenIds`, `masteredIdsNew` à `masteredIds`, remplace `lastShownIds` par `pickedIds`, sauvegarde. Le hub l'appelle via `noterRotationVue` et lit l'historique via `chargerRotation()[station]`.

### A.6 Compteurs et persistance (`src/utils/methodoStore.ts`)

548 lignes. Clé `CLE_METHODO_V3 = 'kunz_methodo_v3'`, événement `EVENT_METHODO_V3_MAJ = 'kunz:methodo-v3-maj'`.

**Constantes (l.18–60)** :

| Constante | Valeur | Remarque |
|---|---|---|
| `TOTAL_POCHES` | 10 | `CARTES_3_POCHES` (8) + `QCM_PIEGES_CONSIGNES` (2) |
| `TOTAL_SQUELETTE` | 3 | `MOULES_SQUELETTE_3_UNITES` |
| `TOTAL_STYLO_ROUGE` | 4 | `COPIES_STYLO_ROUGE` |
| `TOTAL_TEXTE_SCHEMA` | 4 | — |
| `TOTAL_ACADEMIE` | 21 | 10 + 3 + 4 + 4 |
| `MAX_POINTS_PAR_STATION` | `{poches: 5.00, squelette: 3.00, stylo: 3.00, texte_schema: 3.0}` | — |
| `PREFIX_PAR_STATION` | `{poches:'poche:', squelette:'sq:', stylo:'stylo:', texte_schema:'ts:'}` | l.277–281 |

**Fonctions clés** :
- `enregistrerPointReel(...)`, `calculerRatioEssai(nbErreurs)` : 0 erreur → 1, 1 → 0.5, ≥ 2 → 0 ; `calculerPointsEssai(...)`.
- `compterFaitsStation` (l.283–288) : compte les entrées `pointsReels` par préfixe.
- `calculerScoreStationPct(etat, station)` (l.293–314) : somme des `pointsReels` du préfixe / `maxPts` si `nbMesures > 0`, sinon `faits / totalItems`.
- `cloreErreursSiStationReussie(station, scorePct)` (l.319–325) : si `scorePct < 80` → 0 ; sinon `cloreErreursParRemediation({ station })`.
- `verifierClotureStationApresMaj` (l.327–357), writers (l.359–398), `enregistrerUtilisationGps` (l.400–409).
- `enregistrerErreurMethodo` (l.411–427) → `enregistrerErreurBoucle({ ...params, sourceType: 'methodo' })`.
- `calculerProgressionAcademie` (l.447), `calculerStatsMethodoUnifiees` (l.512).

**Décalage documenté** : le hub (`stationStats`) et le store n'utilisent pas la même base. Le hub filtre sur `unitId` + unités apprises et intègre la banque (99 défis) ; le store agrège des tableaux legacy sans `unitId` et des totaux figés (10/3/4/4/21). Un même élève peut donc voir « 0 / 9 » sur la carte station 02 et « 0 % » ou un score partiel dans le store.

### A.7 Câblage des erreurs `errorSrs` / `errorLog`

**Deux systèmes distincts, non reliés entre eux** :

| Système | Fichier | Clé | Écrit par | Lu par |
|---|---|---|---|---|
| SRS interne méthode | `src/components/methodologie/errorSrs.ts` (231 l.) | `boussole_error_srs_v1` · `boussole_last_resume_v1` | `recordMistake` (stations, chaîne, banque), `saveLastResumeState`, `gradeMistakeRecall` | `DefiChaineMecanismes.saveLastResumeState`, `App.ouvrirCibleBoussole` |
| Journal d'erreurs ONEC | `src/utils/errorLog.ts` (543 l.) | `kunz_error_log_v1` | `enregistrerErreurBoucle` (via `enregistrerErreurMethodo` dans les 4 stations et `enregistrerErreurBoucle` dans `MoteurBacUniversel`), `marquerReussiteErreur`, `cloreErreursParRemediation` | `Tadarobati.dueSrsCount` (via `construireSessionSrs`), radar ONEC, `erreursActives`, `erreursDuesAujourdhui` |

**`errorSrs.ts` — types et constantes** :

```ts
export type ErrorSrsSource = 'station' | 'unit_bank' | 'doc_bac' | 'bac' | 'chaine';
export interface ErrorSrsItem {
  id: string; source: ErrorSrsSource; unitId?: string;
  titleAr: string; mistakeSummaryAr: string; correctRuleAr: string;
  questionPromptAr: string; options: [string, string]; correctIndex: 0 | 1;
  box: 1 | 2 | 3; nextDueAt: number; lastFailedAt: number;
}
export interface LastResumeState {
  kind: 'station' | 'bac' | 'chaine'; label: string; unitId?: string;
  bacSujetId?: string; bacExoNum?: 1 | 2 | 3; chainId?: string; stationKey?: string; openedAt: number;
}
export const ERROR_SRS_KEY = 'boussole_error_srs_v1';
export const LAST_RESUME_KEY = 'boussole_last_resume_v1';
export const ERROR_SRS_MAX = 150;
export const LAST_RESUME_TTL_MS = 48 * 60 * 60 * 1000;
export const BOX_DAYS = { 1: 2, 2: 7, 3: 21 } as const;
```

- `recordMistake` (l.133) : crée toujours en `box: 1` avec `nextDueAt = now + 2 jours`, upsert par `id`, tronque à 150 (`slice(-150)`).
- `getDueMistakes` (l.161) : `box <= 3 && nextDueAt <= now`, tri, `slice(0, limit)` (défaut 100).
- `gradeMistakeRecall` (l.169) : succès → `box` 2 puis 3, `nextDueAt` selon `BOX_DAYS` ; échec → retour `box: 1`.
- `saveLastResumeState` (l.197) / `getLastResumeState` (l.208, TTL 48 h) / `clearLastResumeState` (l.224).

**`errorLog.ts` — points d'accroche** :
- `CompetenceONEC = 'consigne' | 'documents' | 'demarche' | 'texte'` (l.72).
- `ErrorLogEntry` (l.74–98) avec `sourceType: 'bac' | 'unite' | 'methodo'`.
- `NouvelleErreurInput` (l.100–118), `CritereClotureErreur` (l.120, dont `station?`, `sourceId?`, `sourcePrefix?`), `construireIdErreur` (l.142), `chargerErrorLog` (l.153), `sauverErrorLog` (l.174), `upsertErrorLogPure` (l.184), `enregistrerErreurBoucle` (l.216), `marquerReussiteErreurPure` (l.228), `marquerReussiteErreur` (l.247), `cloreErreursParRemediationPure` (l.315), `cloreErreursParRemediation` (l.334), `supprimerErreurLog` (l.344), `erreursActives` (l.350), `erreursDuesAujourdhui` (l.355), `BarreRadarONEC` (l.369), `COMPETENCES_ONEC_META` (l.381), `calculerRadarONEC` (l.468), `conseilExpressCompetence` (l.524), `competenceDeVerbe` (l.537).
- Limites : `MAX_ENTREES = 80`, `DELAI_48H_MS`, `DELAI_7J_MS`.
- Événements : `EVENT_ERROR_LOG_MAJ`, `EVENT_REPRISE_BAC_MAJ` (clés `CLE_ERROR_LOG`, `CLE_REPRISE_BAC`).

**Ce que les stations écrivent réellement** : chaque station appelle `enregistrerErreurMethodo` (avec un `uniteId` souvent codé en dur — voir §D) quand une étape est ratée, puis `cloreErreursSiStationReussie` en fin de parcours. La chaîne appelle `recordMistake` (SRS) et `saveLastResumeState`, mais **aucune** erreur chaîne n'entre dans `errorLog`. Le GPS n'écrit aucune erreur : il appelle seulement `enregistrerUtilisationGps()` (compteur de consultation).


## (B) Fiches techniques des 8 mécanismes + comparaison Bac

### B.1 `Module3Poches.tsx` (station 01 — اقرأ التعليمة)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/Module3Poches.tsx` (536 l.) |
| Rôle | Station 01 « اقرأ التعليمة » : surlignage jetons (stabilo) + piège copie piégée + verdict /2 + X-Ray post-validation. |
| Dépendances clés | `academie8Min.ts` (`DEFIS_POCHES_V2`, `consigneContinue`, `evaluerDefiPoches`, `specStrictDeDefi`), `methodoStore.ts` (`calculerPointsEssai`, `cloreErreursSiStationReussie`, `enregistrerCartePoche`, `enregistrerErreurMethodo`), `MethodoSessionEngine.ts`, `XRayConsigneSheet.tsx`, `FocusShell`, `MethodoFeedback.tsx`, `errorSrs.recordMistake`, `xrayConsigneSegments.segmenterConsigneXRay`. |

**Geste élève (étape par étape, vérifié sur le code)**
1. **Écran zéro** (`intro && !modeBanque`, l.256) : `EcranZeroMethode` testid `poches-ecran-zero` / `poches-ecran-zero-start-btn` « فهمت الطريقة — ابدأ (3 تحدّيات) ». 3 lignes : (1) « اقرأ التعليمة ببطء، واضغط على الكلمات التي تطلب منك فعلاً. » (2) « تحذير: الورقة ستعرض عليك «خطة عمل» مقنعة… لكنها مضلّلة. دورك أن تكشف الفخّ! » (3) « اضغط «تحقّق» لترى نتيجتك فوراً ».
2. **Étape ①** (`poches-etape1`, l.291) : consigne continue (`consigneContinue(defi)`), jetons cliquables `poches-token-${ti}` + compteur `poches-compteur` « سطّرتَ N كلمة » / indice si 0. `poches-effacer-btn` remet sélection/étape2/verdict. `poches-confirmer-surlignage-btn` « تأكيد التسطير ← متابعة » désactivé si 0 jeton, pose `etape1Confirmee`.
3. **Étape ②** (`poches-etape2`, l.338) : visible après `etape1Confirmee`. Affiche `poches-copie-piegee` (« نسخة تلميذ مقنعة (خاطئة): ») puis `defi.questionPiege` et radios `poches-piege-${c.id}`. Sélection = `piegeChoisi`.
4. **Validation** : `poches-validate-btn` « تحقّق من خطّتي » désactivé tant que `!toutRempli` (`etape1Confirmee && piegeChoisi !== null`, l.78). `valider()` (l.114-154) évalue `evaluerDefiPoches(...)`, calcule `points = res.strict?.scoreTotal ?? res.score`, `maxTotal`, log `enregistrerCartePoche` + `trackBetaEvent('methodo_station_result', {station:'poches', defiId, score:res.score, max:2, statut, aides_utilisees:+aideUtilisee, nb_erreurs})` ; si échec : `recordMistake` (source `station`, unitId `defi.unitId ?? 'u1'`) + `enregistrerErreurMethodo` (**uniteId codé en dur `'u3'`**, competence `'consigne'`) ; si succès `marquerRevancheReussie` sinon `ajouterALaRevanche`.
5. **Verdict** : `poches-bareme` « سلم التنقيط الصارم · 0.25 ن » : détail ① (`poches-consigne-verdict`, jetons en vert/ambre pointillé « مفقود »/rose barré « −0.25 »), détail ② piège, total `النقطة المستحقّة: X ن / Y ن`. `poches-plan-post` « ✍️ خطّة ورقتك في الباك ». `poches-feedback-ambre` si échec. `CarteTransfert` « ✍️ هكذا تضمن فهم التعليمة في 30 ثانية ». `poches-xray-btn` seulement si `resultat` ; `XRayConsigneSheet` segmente `consigneContinue(defi)`.
6. **Revanche / modèle** : « أرني الصياغة الصحيحة (محاولة أخيرة) » si `!validee && enRevanche && essaisRates >= 2`. `forcerModele()` (l.156-168) incrémente la boucle **deux fois**, force triggers + bon piège, `validee=true`, `aideUtilisee=true`.
7. **Suite** : `poches-continue-btn`. `suivant()` (l.170-204) : revanche ratée → renvoie le défi en fin de file + `incrementerBoucleRevanche` ; si dernière carte et 100% → `cloreErreursSiStationReussie('poches', 100)` + `onTerminer?.(masteredIds)` puis `setTermine(true)` (ou quitte en mode banque) ; sinon avance.
8. **Écran fin** (`termine && !modeBanque`) : affiche `pointsSession / totalMaxDefis` + `poches-bac2026-btn` / `poches-next-module-btn` (boutons non gardés par `!modeBanque`, mais l'écran fin lui-même l'est).

**Scoring / anti-triche / revanche**
- Barème réel : **0.25 ن par groupe requis** (étape ①) + **0.25 ن** (piège ②) = `maxTotal` dynamique (`totalMaxDefis = Σ (groups*0.25 + 0.25)`, l.81-84). Le store legacy déclare pourtant `MAX_POINTS_PAR_STATION.poches = 5.00` pour 10 items.
- Moteur : `evaluerDefiPoches` (academie8Min.ts l.2822) dispatche vers `evaluerDefiPochesSurlignage` (l.2751) si mode segments/token, sinon chemin legacy jetons. Chemin strict : `specStrictDeDefi` (l.2738) puis `noterStrict` (0.25/groupe, `matchMode` `any`|all, −0.25 bruit non toléré, plancher 0) + piège 0.25.
- Anti-triche / guidage : tokens désactivés après verdict ; validation impossible sans étape 1 confirmée + choix piège ; X-Ray seulement après `resultat`.
- Revanche : `ajouterALaRevanche` sur échec ; carte ratée renvoyée en fin de file (max 2 boucles utiles) ; au-delà de 2 essais ratés, bouton modèle forcé ; `incrementerBoucleRevanche` appelé en double dans `forcerModele`.

**Types / interfaces (exacts)**

```ts
interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiPochesV2[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}
// Métier : DefiPochesV2, ConsigneSegment, ChoixPiegePoches, BlocPlanPoches, AmorcePoches,
// ChoixPoches, DetailPoches, ResultatPoches (academie8Min.ts) ; StrictSpec/RequiredGroupStrict/StrictScoreResult (strictOnecScore.ts)
```

**Réutilisabilité (حلّل/فسّر/برّر/بيّن/نصّ علمي)** : très bonne pour toute consigne à verbe d'action + distracteurs (patron « stabilo + piège copie » réutilisable tel quel). `specStrictDeDefi` dérive les groupes requis des segments `trigger`/obligatoires. Limite : seulement 19 défis poches en banque, pool legacy sans `unitId`.

**Défauts / limites** : D1, D2, D4, D5, D6, D14, D15.

---

### B.2 `ModuleSquelette3Unites.tsx` (station 02 — حلّل الوثيقة بيدك)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/ModuleSquelette3Unites.tsx` (476 l.) |
| Rôle | Lecture guidée graphe/barres/double barres → phrase d'analyse (① domaine ② tendance+valeurs+unité ③ conclusion) avec barème 1.00/1. |
| Dépendances clés | `GRAPH_DEFIS`, `DefiGraphe`, `station02Engine.ts` (`buildPhraseS02`, `CHOIX_VIDE_S02`, `etape2Complete`, `libelleTendance`, `validerStation02`), `CourbeInteractive.tsx`, `methodoStore`, `MethodoSessionEngine`, `MethodoFeedback`, `errorSrs.recordMistake`. |

**Geste élève**
1. **Écran zéro** (l.276-283) : « قبل أن تلمس القلم: حلّل الوثيقة بيدك في 3 خطوات » (3 lignes) + exemple P53A. Bouton `squelette-ecran-zero-start-btn`.
2. **Graphe interactif** : `CourbeInteractive` (l.299-310). Choix domaine → `majChoix({ domaineId })` + `setOuverte(2)`.
3. **Phrase live** `squelette-phrase-live` : `buildPhraseS02(defi, choix)` avec placeholders `[؟]`.
4. **Accordéon 3 étapes** (`ouverte` 1|2|3) : ① `squelette-domaine-${id}` ; ② `squelette-tendance-${id}` + valeurs selon `typeGraphe` (barres : depart/arrivee ; double : depart/min/arrivee ; courbe : stable→valeurStable sinon depart/arrivee) + unité `squelette-unite-${i}` ; ③ `squelette-conclusion-${i}` (visible seulement si `etape1Ok && etape2Ok`). Résumés `squelette-etape1/2-resume` + `[تعديل]`.
5. **Validation** : `squelette-validate-btn` désactivé si conclusion manquante. `valider()` (l.104-145) appelle `validerStation02`, log `enregistrerTourSquelette` + `trackBetaEvent` ; échec → `recordMistake` (unit `defi.unitId ?? 'u1'`) + `enregistrerErreurMethodo` (**uniteId dur `'u3'`**, competence `'documents'`).
6. **Verdict** : `squelette-bareme` « علامتك: X / 1.00 » + 3 lignes (① 0.25, ② 0.50, ③ 0.25) + erreurs + `CarteTransfert`. `IndiceDefi1` visible défi 1 hors revanche.
7. **Modèle / revanche** : « أرني الصيغة الصحيحة (محاولة أخيرة) » si `!validee && enRevanche`. `forcerModele()` (l.147-182) **recopie la logique d'attendu** puis valide ; double incrément de boucle.
8. **Suite** : `suivant()` (l.184-223) : revanche remet en file ; fin calcule le % puis `cloreErreursSiStationReussie` ; **deux gardes `if (modeBanque)` consécutives** (l.207 et 217, la 2ᵉ morte).

**Scoring / anti-triche / revanche**
- 1.00 = 0.25 (domaine) + 0.50 (tendance + valeurs + unité, via `memeNombre` normalisant virgule/point) + 0.25 (conclusion). `ok` si `score >= 1`.
- Anti-triche : étape ③ masquée tant que ①② incomplètes ; accordéon force la progression ; valeurs choisies dans des listes.
- Revanche : file + boucle, modèle forcé si boucle épuisée, double-incrément.

**Types**

```ts
interface Props {
  onQuitter: () => void; onTerminer?: (masteredIds?: string[]) => void; onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void; onOuvrirGps?: () => void; onOuvrirCarnet?: () => void;
  mouleInitial?: string; customDefis?: readonly DefiGraphe[]; skipIntro?: boolean;
  onExitCustom?: () => void; onCustomDefiComplete?: (defiId: string) => void;
}
// Métier : DefiGraphe, PointGraphe, DomaineGraphe, PointValeurGraphe, TendanceAnalyse (academie8Min.ts)
// Moteur : ChoixStation02, DetailPiece, ResultatStation02 (station02Engine.ts)
```

**Réutilisabilité** : excellente pour `حلّل منحنى/أعمدة/مزدوج`. Adaptable à `بيّن`. Pas adapté tel quel à `فسّر/برّر/نصّ علمي`.

**Défauts / limites** : D1, D2, D4, D5, D7, D8, D15.

---

### B.3 `ModuleStyloRouge.tsx` (station 03 — اربط واستدلّ)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/ModuleStyloRouge.tsx` (395 l.) |
| Rôle | Enquête 3 étapes (doc A → doc B dévoilé → lien/validation d'hypothèse), barème /2.00. |
| Dépendances | `ENQUETE_DEFIS`, `buildReasoningPreview`, `evaluateReasoningChallenge`, `methodoStore`, `MethodoSessionEngine`, `errorSrs`. |

**Geste élève**
1. **Écran zéro** `stylo-ecran-zero` : 3 règles + « فهمتُ طريقة التحقيق — ابدأ ».
2. **Bandeau problème** `stylo-probleme` + `IndiceDefi1` défi 1.
3. **Étape ①** : `stylo-doc-a` + question 0 + `stylo-choix-0-${i}`. Choisir → ouvre étape 2.
4. **Étape ②** : verrouillée tant que `choix[0]===null` (placeholder « 🔒 ستُفتح الوثيقة (ب) بعد إجابتك عن الخطوة ① ») ; affiche `stylo-doc-b` + `stylo-choix-1-${i}`.
5. **Étape ③** : résumés ①② (`stylo-etape1/2-resume` + `[تعديل]`) + `stylo-choix-2-${i}`.
6. **Aperçu** `stylo-preview` : `buildReasoningPreview` quand `toutChoisi`.
7. **Validation** `stylo-validate-fix-btn` « اختبر منطقي » → `tester()` : `evaluateReasoningChallenge`, log store/telemetry, erreur SRS + `enregistrerErreurMethodo` (**`u6` codé en dur**, compétence `demarche`) si échec.
8. **Verdict** : `stylo-bareme` « علامتك: X / 2.00 » (+0.50 / +0.75 / +0.75), `stylo-copy-complete`, `CarteTransfert`.
9. **Revanche/modèle** : « أرني الصياغة الكاملة (محاولة أخيرة) » si `!validee && enRevanche` ; `forcerModele()` force indices corrects et double-incrémente.
10. **Suite / fin** : `suivant()` gère revanche/file + clôture ; écran fin montre `pointsSession.toFixed(2) / 6.00` et boutons Bac/GPS/suivant non gardés par `modeBanque` (mais écran fin masqué en banque).

**Scoring** : 3 étapes, points `[0.5, 0.75, 0.75]` = 2.00 ; `ok` si `note >= 2`. Feedback par choix + diagnostic (`typeErreurEnquete`).

**Types**

```ts
interface Props {
  onQuitter: () => void; onTerminer?: (masteredIds?: string[]) => void; onModuleSuivant?: () => void;
  onOuvrirGps?: () => void; onOuvrirBac2026?: () => void; onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiEnquete[]; skipIntro?: boolean; onExitCustom?: () => void; onCustomDefiComplete?: (defiId: string) => void;
}
// Métier : DefiEnquete, EtapeEnquete, ChoixEnquete, TypeErreurEnquete, DetailEnquete, ResultatEnquete
```

**Réutilisabilité** : très bon pour `برّر/صادق/فسّر` (preuve A → preuve B → lien/hypothèse). Adaptable à `بيّن`. Moins direct pour `حلّل` pur ou `نصّ علمي`.

**Défauts / limites** : D1, D2, D4, D5, D9, D15.

---

### B.4 `ModuleTexteEtSchema.tsx` (station 04 — النصّ العلمي، المخطّط وعين المصحّح)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/ModuleTexteEtSchema.tsx` (617 l.) |
| Rôle | Deux sous-modes : (1) correcteur (`type === 'correcteur'`) = « عين المصحّح » (annoter segments + proposer une note /2) ; (2) texte/schéma = accordéon 3 étapes + aperçu + barème, puis bonus papier. |
| Dépendances | `DEFIS_TEXTE_SCHEMA_V2`, `buildApercuTexte`, `evaluerCorrecteur`, `evaluerDefiTexte`, `methodoStore`, `MethodoSessionEngine`, `errorSrs`. |

**Geste élève**
1. **Écran zéro** `ts-ecran-zero` : 3 lignes + « فهمتُ الطريقة — ابدأ (3 تحدّيات) ».
2. **Mode correcteur** : `ts-correcteur` / `ts-segments` / `ts-seg-${id}` (tap toggles, désactivé si `declareParfaite`), `ts-perfaite-btn` « الورقة سليمة تمامًا (2/2) », `ts-note-${n}`, `ts-compare-btn` (désactivé si `noteChoisie === null`). `valider()` évalue via `evaluerCorrecteur`, log `trackBetaEvent` + store + erreur SRS/errorMethodo (**uniteId dur `'u6'`**, competence `texte`).
3. **Mode texte/schéma** : `ts-requis` ; si `type==='schema'` affiche `SchemaApercu` (l.495-518, **diagramme atrazine codé en dur** indépendamment du défi). Accordéon 3 étapes `ts-etape${i+1}` avec `ts-choix-${i}-${ci}`, résumés + `[تعديل]`. `ts-preview` via `buildApercuTexte`. Bouton « تحقّق ». `valider()` (l.154-192) log SRS/`enregistrerErreurMethodo` (**uniteId dur `'u2'`**, `competence` fixée à `'texte'` même pour schéma car `defi.type === 'schema' ? 'texte' : 'texte'`, l.177) ; **pas de `trackBetaEvent`** sur ce chemin.
4. **Verdict** : `ts-bareme` / `ts-grade-result` + `ts-feedback-error` + `ts-copy-complete` + `ts-next-btn`. (`ts-copy-complete` dupliqué l.464 et l.472.)
5. **Bonus papier** (fin, non-banque) `ts-bonus-card` : 3 cases + « أرني شبكة التنقيط » + « إنهاء المحطّة » qui clôt à 100% (`cloreErreursSiStationReussie('texte_schema', 100)`) puis `setTermine(true)`.
6. **Modèle** : `forcerModele()` marque les bons choix/segments, met `noteChoisie = defi.notesProposees?.[0] ?? 1.0` côté correcteur, double-incrémente la revanche.
7. **Écran fin** : `ts-bac2026-btn` (si fourni) ou `ts-open-gps-btn` (seulement si pas de Bac et GPS fourni). Le bouton Bac de fin **n'est pas gardé** par `!modeBanque`.

**Scoring**
- Texte/schéma : somme des `etape.points` des étapes correctes (max = somme, typiquement 2.0) ; `ok` si `score >= max`.
- Correcteur : `noteReelle = max(0, 2 - Σcout)` ; réussite stricte `segmentsExact && noteExacte` ; `ok` = exact.
- Revanche : pile commune, `ajouterALaRevanche` sur échec, `forcerModele` possible.

**Types**

```ts
interface Props {
  onQuitter: () => void; onTerminer?: (masteredIds?: string[]) => void; onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void; onOuvrirCarnet?: () => void; ongletInitial?: 'texte' | 'schema';
  customDefis?: readonly DefiTexteSchemaV2[]; skipIntro?: boolean; onExitCustom?: () => void; onCustomDefiComplete?: (defiId: string) => void;
}
// Métier : DefiTexteSchemaV2, EtapeDefiTexte, ChoixDefiTexte, DetailDefiTexte, ResultatDefiTexte, ResultatCorrecteur
```

**Réutilisabilité** : bon pour `نصّ علمي` et « عين المصحّح » (segments pénalisés). `SchemaApercu` est figé (atrazine) — non générique. Le mode texte peut porter `برّر/بيّن/فسّر` si les étapes/choix sont rédigées en ce sens.

**Défauts / limites** : D1, D2, D3, D4, D5, D10, D11, D15.

---

### B.5 `DefiChaineMecanismes.tsx` (رتّب الآلية)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/DefiChaineMecanismes.tsx` (302 l.) |
| Rôle | Remise en ordre d'une chaîne mécanistique (4 étapes) + identification d'un intrus. 11 chaînes (1/unité). |
| Exports | `default`, `ScientificText`, `shuffleChainCards`. |

**Geste élève**
1. Écran inline (pas de portail/zéro/overlay) : titre « رتّب خطوات الآلية » + unité + question + consigne.
2. « الخطوات المتاحة » : 5 cartes mélangées (`shuffleChainCards`) ; tap = intrus ; « رتّب » ajoute à l'ordre (si pas intrus, pas déjà utilisé, ordre < 4). Cartes utilisées grisées/disabled.
3. « ترتيبك » : slots 1→4 ; flèches haut/bas (`move`) ; badge « #N » ; « إزالة من الترتيب ».
4. `canCheck = intrusPick !== null && order.length === correctOrder.length`. Bouton « تحقّق من الترتيب ← ».
5. `validate()` (l.156-182) : `setChecked(true)`, incrémente `essais`, `saveLastResumeState({kind:'chaine', label:'آلية · '+chain.unitLabel, unitId, chainId})`. Si faux : `recordMistake({id:'chain:'+chain.id, source:'chaine', ..., options:[steps[0] texte nu, steps[2] texte nu], correctIndex:0})` + `tapWarning()`. Si juste : `tapSuccess()`. **Appelle toujours** `onTerminer?.({ chainId: chain.id, ok: intrusOk && orderOk })` (même en échec).
6. Retour : cartes vertes/rouges/ambre, ordre numéroté ✓/✗ ; panneau résultat + idée bac + rappel « 🔄 ستعود هذه الآلية تلقائيًا ضمن المراجعة الذكية. ».
7. Actions : « أعد المحاولة » (réinitialise l'état local mais **conserve `essais`**) ; « تخطّي / آلية أخرى » visible seulement après `essais >= 1` ; fermer (X).

**Scoring / anti-triche / revanche** : aucun point/note. Binaire (intrus correct ET ordre exact). Pas de limite d'essais. « Revanche » = rappel SRS (`recordMistake`, box 1, due +2 j) + `saveLastResumeState`. Pas d'`errorLog`.

**Types**

```ts
interface Props {
  uniteInitiale?: string; chainIdInitiale?: string; learnedUnitIds?: string[];
  onTerminer?: (resultat: { chainId: string; ok: boolean }) => void; onFermer: () => void;
}
// Métier (chainesMecanismes.ts) : ChaineMecanismeStep {id,text}, ChaineMecanismeDefi {id,unitId,unitLabel,question,steps:[4],intrus,explicationIntrus,bacIdea}
```

**Réutilisabilité** : bon patron pour tout ordonnancement causal (فسّر/برّر par étapes). Réutilise `ScientificText`. Ne couvre pas analyse documentaire ni rédaction.

**Défauts / limites** : D12.

---

### B.6 `BanqueUnitesPanel.tsx` (بنك التحدّيات)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/BanqueUnitesPanel.tsx` (173 l.) |
| Rôle | Navigateur 3 domaines → 11 unités → défis banque, lancement inline du module station correspondant. |
| Données | `BANQUE_DOMAINES`, `BANQUE_UNITES`, `compterDefisReussis`, `lireProgressionBanque`, `marquerDefiBanqueReussi`. |

**Geste élève**
1. En-tête « تدرّب أكثر حسب وحدتك » / « مسار إضافي هادئ » + `banque-close-btn` « رجوع ».
2. Onglets domaine `banque-domain-${d.id}` (d1 البروتينات, d2 الطاقة, d3 التكتونية).
3. Grille d'unités `banque-unit-${u.id}` : compteur `faits/total` ou ✓.
4. Liste `banque-defis-list` : chaque `banque-defi-${d.id}` affiche `ENGINE_LABEL` (`poches→'اقرأ التعليمة'`, `squelette→'حلّل الوثيقة'`, `stylo→'اربط واستدلّ'`, `texte_schema→'عيّن المصحّح'`) + durée + titre. `ideeBac` visible seulement si réussi.
5. Clic → rend le module avec `customDefis={[defiActif.defi]} skipIntro onQuitter={fermerDefi} onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi}`. **Aucun `onModuleSuivant`/`onOuvrirBac2026`/`onOuvrirGps`/`onOuvrirCarnet` passé**.
6. `terminerDefi()` marque la réussite puis ferme le défi.

**Scoring / revanche** : délégués au module lancé. La banque ne stocke qu'un booléen de réussite par `defiId`.

**Types**

```ts
interface Props { onFermer: () => void; }
// BanqueEngine = 'poches'|'squelette'|'stylo'|'texte_schema' ; BanqueDefi (union discriminée) ; BanqueUnite ; BanqueDomaine
```

**Réutilisabilité** : coque générique pour catalogue d'exercices par unité ; couverture inégale (ex. u6 sans `texte_schema`).

**Défauts / limites** : D1, D13.

---

### B.7 `GpsCopieSheet.tsx` (بوصلة التمرين — 7 verbes × 5 documents = 35 cartes)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/GpsCopieSheet.tsx` (280 l.) |
| Rôle | Bottom-sheet (portail `document.body`) : 1 verbe + 1 type de document → carte bataille (poche, checklist 3 items pondérés, phrase de démarrage, piège rouge, pont Bac). |
| Données | `GPS_VERBES` (7), `GPS_DOCUMENTS` (5), `construireCarteGps`, `gpsDocEstValidePourVerbe`, `GPS_VERBES_EXIGEANT_DOC`. |

**Geste élève**
1. Sheet `gps-copie-sheet` (fixed inset-0 z-[95]). Fermeture : `gps-close-btn`, Échap, clic backdrop. `useOverlayBackGuard(ouvert, onFermer)`.
2. **Clic 1 — verbe** (`gps-verbe-${id}`) : 7 boutons. `choisirVerbe` reset `coches`, force doc à `deux_figures` pour `sadiq` si invalide, sinon à `courbe` si invalide ; appelle `enregistrerUtilisationGps()`.
3. **Clic 2 — document** (`gps-doc-${id}`) : 5 boutons. `hallil/sadiq + sans_doc` désactivés (`title="هذا الفعل يتطلّب وثيقة"`). `choisirDoc` refuse silencieusement une combo invalide, reset `coches`, appelle `enregistrerUtilisationGps()`.
4. **Carte bataille** `gps-battle-card` : verbe+doc+`gps-pocket-badge`, checklist 3 items `gps-check-${idx}` (toggle, coche, barre, points +0.25/+0.50 ن), `gps-starter-phrase`, `gps-red-trap`.
5. **Pont Bac** `gps-bac-bridge-btn` → `onFermer(); onOuvrirSujetBacCible(carte.cibleBac.sujetId, carte.cibleBac.exoNum)`.
6. Note : « الأداة لا تصحّح ولا تمنح نقاطًا — هي بوصلة ورقتك أثناء الفرض والسلسلة. »

**Scoring / anti-triche / revanche** : aucun. Trace uniquement `enregistrerUtilisationGps()` (compteur store) — appelé sur verbe ET doc (double comptage par combo).

**Types**

```ts
interface Props { ouvert: boolean; onFermer: () => void; onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void; }
// Métier : GpsVerbeId, GpsDocId, OptionGps<T>, EtapeChecklistGps {id,texte,points:'+0.25 ن'|'+0.50 ن'},
// CarteBatailleGps {verbeId,docId,poche,pocheLabel,checklist:[3],phraseDemarrage,piegeRouge,cibleBac:{sujetId,exoNum:1|2|3,label}}
```

**Réutilisabilité** : couvre directement `حلّل/فسّر/بيّن/نصّ علمي/مخطّط` + hypothèse + validation. Extension = enrichir `construireCarteGps`.

**Défauts / limites** : D1/D3 (35 annoncé vs 33 valides), D16.

---

### B.8 `CarnetPocheMethodo.tsx` (قاموس الأفعال — 26 verbes + 4 règles + 5 modèles)

| Champ | Valeur |
|---|---|
| Fichier | `src/components/methodologie/CarnetPocheMethodo.tsx` (340 l.) |
| Rôle | Sheet portail (z-[140]) de référence : 26 verbes (8 essentiels + 18 masquables), 4 règles d'or, 5 modèles avant/après. |
| Données | `VERBES_ADAIYA_26`, `filtrerVerbes26` (`kitfiMethodo.ts`) ; `MOULES_BAC_5` (`methodeExpress.ts`). |

**Geste élève**
1. Ouverture/fermeture : backdrop, `useOverlayBackGuard`, Échap (ferme recherche puis sheet), bouton ✕.
2. 3 onglets `carnet-tab-verbes|regles|exemples` (état local initialisé par `ongletInitial`, jamais resynchronisé à la réouverture). `Tadarobati` ne passe pas `ongletInitial` → toujours `verbes`.
3. **Onglet verbes** : 8 essentiels par défaut (`IDS_VERBES_ESSENTIELS_8`). Recherche `#poche-verbe-search` (`filtrerVerbes26('tous', q)`). `btn-toggle-all-verbes` affiche/masque les 18 autres. Chaque carte `carnet-verbe-${v.id}` : numéro, verbe, badge مركّبة/بسيطة, `roleExact`, formule ✓, verrou 🔒 si non premium — mais `estPremium` figé à `true` (l.108).
4. **Onglet règles** : 4 blocs `REGLES_POCHE` codés en dur (étapes analyse, الأداة/الفعل/الغاية, 3 dessins, interdit↔autorisé).
5. **Onglet exemples** : 5 `MOULES_BAC_5` (`carnet-exemple-${id}`) avec `avant025` vs `apres100` + `sourceBac`.

**Scoring / anti-triche / revanche** : aucun. Référence passive.

**Types**

```ts
export const IDS_VERBES_ESSENTIELS_8 = ['v06','v12','v07','v14','v17','v16','v19','v20'] as const;
type OngletCarnet = 'regles' | 'verbes' | 'exemples';
interface Props { ouvert: boolean; onFermer: () => void; ongletInitial?: OngletCarnet; }
```

**Réutilisabilité** : les 26 verbes couvrent toute la taxonomie Bac (dont حلّل/فسّر/برّر/بيّن/نصّ علمي). Référentiel consultatif.

**Défauts / limites** : D17.

---

### B.9 Comparaison avec `src/components/bac/` et `src/data/bac/universel/`

**Composants Bac (moteur universel + ateliers + gestes)**

| Côté Bac | Lignes | Rôle | Côté Méthodo le plus proche | Écart / synergie |
|---|---:|---|---|---|
| `MoteurBacUniversel.tsx` | 519 | Orchestrateur question→ateliers (`planSchema|hypothesis|causeEffect|clozeGlobal|trier|ordonner`) + pause mentale + grille 0.25 + bilan boussole. Source vérité = `ExerciceBacUniversel`. | `MethodeExpressPanel` + 4 modules | Bac = moteur d'examen ; Méthodo = entraînement par geste isolé. Erreurs : `sourceType 'bac'` vs `'methodo'`. |
| `ateliers/PlanSchemaBuilder.tsx` | 338 | Plan/schéma fonctionnel (noeuds/branches, flèches). | `ModuleSquelette3Unites` + `SchemaApercu` (figé) | Forte synergie : builder Bac générique piloté par config ; schéma Station 04 figé (atrazine). |
| `ateliers/HypothesisBuilder.tsx` | 255 | Choix d'hypothèse / justification. | `ModuleStyloRouge` | Chevauchement raisonnement hypothèse/preuve ; Bac = atelier par question, Méthodo = parcours A→B→lien. |
| `ateliers/CauseEffectMatrix.tsx` | 159 | Matrice cause→effet 4×4. | — (aucun équivalent) | **Trou** côté méthodo : aucune station n'entraîne la matrice cause/effet. |
| `ateliers/ClozeBankGlobal.tsx` | 221 | Banque de mots à placer (texte à trous). | `ModuleTexteEtSchema` (texte), `Module3Poches` (jetons) | Chevauchement partiel ; Cloze générique, Poches orienté « consigne/piège ». |
| `gestes/GesteTrier.tsx` | 129 | Tri d'items en 2 colonnes. | `Module3Poches` | Geste voisin (classer) mais UI différente ; Poches ne classe pas en colonnes. |
| `gestes/GesteOrdonner.tsx` | 171 | Ordonnancement d'items. | `DefiChaineMecanismes` | **Duplication fonctionnelle** : les deux font « remettre en ordre ». GesteOrdonner supporte `mode plan|chaine` + distractors ; DefiChaine ajoute l'intrus explicite mais sans score unifié. |
| `gestes/GesteCompleter.tsx` | 165 | Complétion (texte/légende/phrase). | `ModuleSquelette3Unites` (valeurs/unités) | Proches (compléter des cases) mais Station 02 spécialisée graphe. |
| `GrilleCorrection025.tsx` | 346 | Grille critériée 0.25, lecture seule, scores auto. | `strictOnecScore.ts` / verdicts stations | Même philosophie 0.25 ONEC ; implémentations séparées (Bac vs Méthodo). |
| `PiloteBoussole2026.tsx` / `MoteurBoussoleBac.tsx` | 446 / 79 | Pilote Bac 2026. | Hub méthode | Cibles distinctes (examen vs méthode). |
| `FigureBac.tsx` / `PinnedFigureBar.tsx` | 108 / 96 | Affichage figure. | `CourbeInteractive.tsx` | CourbeInteractive interactif (station 02) ; FigureBac affiche. |

**Données Bac** (`src/data/bac/universel/`, 8 sujets, 4960 l. au total) : `u2023s1.ts` (551) … `u2026s2.ts` (632) + `index.ts` (32). Elles alimentent le moteur universel via `ExerciceBacUniversel`/`SujetBacUniversel`. **Aucun recouvrement direct de contenu** avec `academie8Min.ts` / banque méthode (micro-gestes vs sujets officiels structurés). Synergie réelle : le GPS pointe déjà vers des cibles Bac (`cibleBac.sujetId/exoNum`) et les stations proposent `onOuvrirBac2026`.

**Duplications / points de fusion recommandés (factuels)**
1. **Ordonnancement** : `DefiChaineMecanismes` ≈ `GesteOrdonner` (deux implémentations du même geste).
2. **Barème 0.25** : `strictOnecScore` (méthodo) vs `evaluerQuestionAntitriche`/`GrilleCorrection025` (Bac).
3. **Tri/classement** : `Module3Poches` (surlignage) vs `GesteTrier` (colonnes).
4. **Schéma/plan** : `PlanSchemaBuilder` (générique) vs `SchemaApercu` figé + squelette station 02.
5. **Journal d'erreurs** : deux systèmes parallèles (`errorSrs` box 1/2/3 vs `errorLog` ONEC 48h/7j).
6. **Couches UI communes** : `FocusShell`, `MethodoFeedback`, `ScientificText`/`BdiLtr`, `useOverlayBackGuard`, `son*`, `tap*`.

## (C) Code et interfaces (verbatim)

> Les blocs ci-dessous sont des copies **verbatim** des fichiers/ranges demandés (lecture seule). Les 8 fichiers `u2023s1..u2026s2` ne sont **pas** recopiés (4960 l.) : seules les interfaces et l'orchestration du moteur sont citées.

### C.1 `MethodeExpressPanel.tsx` (567 l.) — verbatim

```tsx
// الشاشة الرئيسية المصفّاة لقسم «المنهجية»:
//   1) كبسولة اختيار الوحدات المفعّلة (ProgressUnitsPicker)
//   2) المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة + حفظ masteredIds في الدوران
//   3) بطاقتان: «رتّب الآلية (11 وحدة)» + «بنك التحدّيات حسب وحدتك (111 تحدّي)»
//   4) صفّ أدوات الجيب الوحيد: «بوصلة التمرين (35 حالة)» + «قاموس الأفعال (26 فعلًا)»

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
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
import { BANQUE_UNITES, lireProgressionBanque } from '../../data/methodologie/banqueUnitesMethodo';
import {
  EVENT_METHODO_V3_MAJ,
  chargerMethodoV3,
  type EtatMethodoV3,
} from '../../utils/methodoStore';
import { getEffectiveLearnedUnits } from '../../utils/learnedUnits';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
  type RotatedDefi,
} from '../../utils/methodoRotation';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GpsCopieSheet from './GpsCopieSheet';
import BanqueUnitesPanel from './BanqueUnitesPanel';
import DefiChaineMecanismes from './DefiChaineMecanismes';
import ProgressUnitsPicker from './ProgressUnitsPicker';

type StationId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

function banqueDefis(engine: StationId): Array<Record<string, unknown> & { id: string; unitId?: string }> {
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

function masteredIdsForStation(
  station: StationId,
  etatMethodo: EtatMethodoV3,
  banqueProg: Record<string, true>,
  rotationMastered: readonly string[],
): Set<string> {
  const out = new Set<string>(rotationMastered);
  for (const [id, done] of Object.entries(banqueProg)) {
    if (done) out.add(id);
  }
  if (station === 'poches') etatMethodo.pochesReussies.forEach((id) => out.add(id));
  else if (station === 'squelette') etatMethodo.squeletteToursReussis.forEach((id) => out.add(id));
  else if (station === 'stylo') etatMethodo.styloCopiesCorrigees.forEach((id) => out.add(id));
  else etatMethodo.texteEtSchemaEtapes.forEach((id) => out.add(id));
  return out;
}

const Module3Poches = lazy(() => import('./Module3Poches'));
const ModuleSquelette3Unites = lazy(() => import('./ModuleSquelette3Unites'));
const ModuleStyloRouge = lazy(() => import('./ModuleStyloRouge'));
const ModuleTexteEtSchema = lazy(() => import('./ModuleTexteEtSchema'));

export type ModuleAcademieActif = StationId | null;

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
      className="fixed inset-0 z-[110] grid place-items-center bg-[var(--studio-canvas)] text-sm font-bold text-[var(--studio-ink-muted)]"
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
  const [banqueProg, setBanqueProg] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [rotationState, setRotationState] = useState(() => chargerRotation());
  const [moduleActif, setModuleActif] = useState<ModuleAcademieActif>(moduleInitial);
  const [mouleSqueletteActif, setMouleSqueletteActif] = useState<MouleSqueletteId | undefined>(
    mouleSqueletteInitial,
  );
  const [gpsOuvert, setGpsOuvert] = useState(ouvrirGpsInitial);
  const [banqueOuverte, setBanqueOuverte] = useState(false);
  const [chaineOuverte, setChaineOuverte] = useState(false);
  const [learnedIds, setLearnedIds] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [batchTick, setBatchTick] = useState(0);
  const batchCacheRef = useRef<
    Record<string, { tick: number; items: RotatedDefi<{ id: string; unitId?: string }>[] }>
  >({});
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

  function noterRotationVue(station: StationId, masteredIdsNew: string[] = []) {
    if (rotationClosedRef.current && masteredIdsNew.length === 0) return;
    rotationClosedRef.current = true;
    const items = batchCacheRef.current[station]?.items ?? [];
    const shownIds = items.length > 0 ? items.map((d) => d.id) : masteredIdsNew;
    if (shownIds.length > 0 || masteredIdsNew.length > 0) {
      const updated = appliquerRotationResult(
        chargerRotation(),
        station,
        shownIds,
        masteredIdsNew,
      );
      setRotationState(updated);
    }
  }

  function cloreStation(station: StationId, masteredIdsNew: string[] = []) {
    noterRotationVue(station, masteredIdsNew);
    setEtatMethodo(chargerMethodoV3());
    setBanqueProg(lireProgressionBanque());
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
    onStationActiveChange?.(moduleActif !== null || gpsOuvert || banqueOuverte || chaineOuverte);
    return () => {
      onStationActiveChange?.(false);
    };
  }, [moduleActif, gpsOuvert, banqueOuverte, chaineOuverte, onStationActiveChange]);

  useEffect(() => {
    const rafraichir = () => {
      setEtatMethodo(chargerMethodoV3());
      setBanqueProg(lireProgressionBanque());
      setRotationState(chargerRotation());
    };
    window.addEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
    return () => window.removeEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
  }, []);

  const stationStats = useMemo(() => {
    const learnedSet = new Set(learnedIds);
    const meta: Array<{
      id: StationId;
      num: string;
      titre: string;
      duree: string;
      desc: string;
    }> = [
      {
        id: 'poches',
        num: '01',
        titre: 'اقرأ التعليمة',
        duree: '2 د',
        desc: 'الكلمات المفتاحية وهيكل ورقتك وجملة البداية',
      },
      {
        id: 'squelette',
        num: '02',
        titre: 'حلّل الوثيقة بيدك',
        duree: '2 د',
        desc: 'منحنى، أعمدة مقارنة بالشاهد، ومنحنى مزدوج + استنتاج',
      },
      {
        id: 'stylo',
        num: '03',
        titre: 'اربط واستدلّ',
        duree: '3 د',
        desc: 'استغلال (أ) ← استغلال (ب) ← الربط والمصادقة',
      },
      {
        id: 'texte_schema',
        num: '04',
        titre: 'النصّ العلمي، المخطّط وعين المصحّح',
        duree: '3 د',
        desc: 'مقدّمة بمشكل، مخطّط مقارن، وتنقيط /2',
      },
    ];

    let totalDispo = 0;
    let totalMaitrises = 0;

    const list = meta.map((m) => {
      const pool = poolForStation(m.id);
      const inScope = pool.filter((d) => d.unitId !== undefined && learnedSet.has(d.unitId));
      const masteredSet = masteredIdsForStation(
        m.id,
        etatMethodo,
        banqueProg,
        rotationState[m.id]?.masteredIds ?? [],
      );
      const maitrises = inScope.filter((d) => masteredSet.has(d.id)).length;
      const total = inScope.length;
      totalDispo += total;
      totalMaitrises += maitrises;
      return {
        ...m,
        faits: maitrises,
        total,
        termine: total > 0 && maitrises >= total,
      };
    });

    const pct = totalDispo > 0 ? Math.round((totalMaitrises / totalDispo) * 100) : 0;
    return { list, pct, totalDispo, totalMaitrises };
  }, [learnedIds, etatMethodo, banqueProg, rotationState]);

  if (banqueOuverte) {
    return (
      <BanqueUnitesPanel
        onFermer={() => {
          setBanqueProg(lireProgressionBanque());
          setRotationState(chargerRotation());
          setBanqueOuverte(false);
        }}
      />
    );
  }

  if (chaineOuverte) {
    return (
      <DefiChaineMecanismes
        learnedUnitIds={learnedIds}
        onFermer={() => setChaineOuverte(false)}
      />
    );
  }

  const ouvrirBac2026 = (exoNum: 1 | 2 | 3) => {
    setModuleActif(null);
    onOuvrirSujetBacCible?.('2026-1', exoNum);
  };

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

      {/* 1. المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة */}
      <section
        data-testid="section-academie-8min"
        aria-label="محطّات المنهجية الأربع"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            المحطّات الأربع (<BdiLtr>01 → 04</BdiLtr>)
          </h3>
          <span
            data-testid="academie-global-pct"
            className="tnum text-xs font-black text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${stationStats.pct}%`}</BdiLtr>
          </span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]"
          role="progressbar"
          aria-valuenow={stationStats.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم محطّات المنهجية"
        >
          <div
            className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${stationStats.pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {stationStats.list.map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`btn-module-${m.id}`}
              onClick={() => {
                sonClic();
                ouvrirStation(m.id);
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
              </div>

              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* 2. رتّب الآلية (11 وحدة) + بنك التحدّيات حسب وحدتك (111 تحدّي) */}
      <section
        className="studio-enter grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <button
          type="button"
          data-testid="btn-open-chaine-mecanismes"
          onClick={() => {
            sonClic();
            setChaineOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                رتّب الآلية (11 وحدة)
              </span>
              <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                1–2 د
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              4 خطوات + عنصر دخيل من وحداتك المفعّلة.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>

        <button
          type="button"
          data-testid="btn-open-banque-unites"
          onClick={() => {
            sonClic();
            setBanqueOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
              بنك التحدّيات حسب وحدتك (111 تحدّي)
            </p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              10 تحدّيات لكل وحدة (111 تحدّي) — بنفس محرّكات المحطّات.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </section>

      {/* 3. صفّ واحد لأدوات الجيب (مرجع واحد فقط لـ btn-open-gps-copie) */}
      <div
        className="studio-enter grid grid-cols-2 gap-2 pt-1"
        style={{ '--studio-stagger': 3 } as React.CSSProperties}
        data-testid="methodo-hub-ref-row"
      >
        <button
          type="button"
          data-testid="btn-open-gps-copie"
          onClick={() => {
            sonClic();
            setGpsOuvert(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">بوصلة التمرين (35 حالة)</span>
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

      {/* تحميل كسول للمحطّات الـ 4 */}
      {moduleActif && (
        <Suspense fallback={<ChargementModule />}>
          {moduleActif === 'poches' && (
            <Module3Poches
              customDefis={getBatch('poches') as unknown as DefiPochesV2[]}
              onExitCustom={() => cloreStation('poches')}
              onQuitter={() => cloreStation('poches')}
              onTerminer={(mIds) => {
                noterRotationVue('poches', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('poches');
                ouvrirStation('squelette');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'squelette' && (
            <ModuleSquelette3Unites
              customDefis={getBatch('squelette') as unknown as DefiGraphe[]}
              onExitCustom={() => cloreStation('squelette')}
              mouleInitial={mouleSqueletteActif}
              onQuitter={() => cloreStation('squelette')}
              onTerminer={(mIds) => {
                noterRotationVue('squelette', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('squelette');
                ouvrirStation('stylo');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'stylo' && (
            <ModuleStyloRouge
              customDefis={getBatch('stylo') as unknown as DefiEnquete[]}
              onExitCustom={() => cloreStation('stylo')}
              onQuitter={() => cloreStation('stylo')}
              onTerminer={(mIds) => {
                noterRotationVue('stylo', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('stylo');
                ouvrirStation('texte_schema');
              }}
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
              onTerminer={(mIds) => {
                noterRotationVue('texte_schema', mIds ?? []);
                onTravailEffectue?.();
              }}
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

### C.2 `Tadarobati.tsx` (646 l.) — verbatim

```tsx
// الباك والمنهجية — 3 تبويبات نظيفة:
//   • المنهجية        : المحطّات الأربع + رتّب الآلية + بنك التحدّيات (111) + أدوات الجيب
//   • الذاكرة والفخاخ : صيّاد الفخاخ (90 ث) + البطاقات الذكية (دائمة الظهور) + تحدّي 5 أسئلة سريعة
//   • مواضيع الباك    : اختصار «تمرين واحد في 15 د» + المواضيع الرسمية + تحدّي وثيقة باك

import { useEffect, useMemo, useState } from 'react';
import { Brain, FileText, LineChart, ShieldAlert, Timer, Zap } from 'lucide-react';
import {
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  calculerBilanEpisodesSujet,
} from '../data/bac/publies';
import type { Etat } from '../types';
import {
  EVENT_BAC_EPISODES_MAJ,
  chargerScoresEpisodesBac,
} from '../utils/bacEpisodes';
import { aujourdhui, nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import { chargerErrorLog } from '../utils/errorLog';
import { getEffectiveLearnedUnits } from '../utils/learnedUnits';
import {
  abonnerPassBac,
  estPassBacActif,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { sonClic } from '../utils/son';
import type { Qualite } from '../utils/srs';
import { construireSessionSrs } from '../utils/srsBridge';
import { BdiLtr } from './BdiLtr';
import RappelTroisQuestions from './RappelTroisQuestions';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import MethodeExpressPanel, { type ModuleAcademieActif } from './methodologie/MethodeExpressPanel';
import { SayadElFikhakhPortal } from './training/SayadElFikhakh';
import { SprintDrills5Portal } from './training/SprintDrills5';
import type { MouleSqueletteId } from '../data/methodologie/academie8Min';

interface Props {
  etat: Etat;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onDemarrerRevueCroisee?: () => void;
  onChoisirDefi?: (type: TypeDefi) => void;
  onAllerExercices?: () => void;
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirDefi90s?: (uniteId?: string) => void;
  onOuvrirAnalyse60s?: (uniteId?: string) => void;
  onOuvrirLaboRedaction?: () => void;
  onOuvrirSalleExamen?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: (cible?: { piste?: string; vue?: string }) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
  passActif?: boolean;
  stationMethodoInitiale?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onStationMethodoConsommee?: () => void;
  onStationActiveChange?: (active: boolean) => void;
}

type OngletStudioBac = 'methodologie' | 'memoire' | 'sujets';

export default function Tadarobati({
  etat,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirDefiDocumentBac,
  onOuvrirSalleExamen,
  onOuvrirReadiness,
  onOuvrirFlashcards,
  onOuvrirSujetBacCible,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
  passActif: passProp,
  stationMethodoInitiale = null,
  mouleSqueletteInitial,
  onStationMethodoConsommee,
  onStationActiveChange,
}: Props) {
  const [ongletActif, setOngletActif] = useState<OngletStudioBac>('methodologie');
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [sayadOuvert, setSayadOuvert] = useState(false);
  const [sprintDrillsOuvert, setSprintDrillsOuvert] = useState(false);
  const [sprintDrillsTaille, setSprintDrillsTaille] = useState<5 | 10>(5);
  const [passActif, setPassActif] = useState<boolean>(() => passProp ?? estPassBacActif());
  const [episodesVersion, setEpisodesVersion] = useState(0);

  useEffect(() => {
    if (stationMethodoInitiale) {
      setOngletActif('methodologie');
    }
  }, [stationMethodoInitiale]);

  useEffect(() => {
    if (passProp !== undefined) setPassActif(passProp);
  }, [passProp]);

  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  useEffect(() => {
    const majEp = () => setEpisodesVersion((v) => v + 1);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    return () => {
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    };
  }, []);

  function ouvrirBacCible(sujetId: string, exoNum: 1 | 2 | 3) {
    if (onOuvrirSujetBacCible) {
      onOuvrirSujetBacCible(sujetId, exoNum);
      return;
    }
    const annee = Number(sujetId.slice(0, 4)) || 2026;
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // ignore
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  function ouvrirSujetRapide(sujetId: string, annee: number) {
    sonClic();
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoActif: 1, mode: 'lecture', filtreFigures: false }),
      );
    } catch {
      // ignore
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const uniteActive = etat.onboarding?.uniteDepart;
  const learnedUnitIds = useMemo(() => getEffectiveLearnedUnits(etat), [etat]);
  const dueSrsCount = useMemo(() => {
    try {
      const errorLog = chargerErrorLog();
      return construireSessionSrs({
        etat,
        errorLog,
        uniteActuelle: uniteActive ?? learnedUnitIds[learnedUnitIds.length - 1] ?? 'u1',
        jour: aujourdhui(),
        limite: 15,
      }).dues;
    } catch {
      return 0;
    }
  }, [etat, uniteActive, learnedUnitIds]);

  const sujetsAccesRapide = SUJETS_PUBLIES.slice(0, 4);
  const dernierSujetId = SUJETS_PUBLIES[0]?.id ?? '2026-1';
  const scoresEpisodes = useMemo(() => {
    void episodesVersion;
    return chargerScoresEpisodesBac();
  }, [episodesVersion]);

  const tabItems: ReadonlyArray<{ id: OngletStudioBac; testId: string; label: string }> = [
    { id: 'methodologie', testId: 'tab-bac-methodologie', label: 'المنهجية' },
    { id: 'memoire', testId: 'tab-bac-memoire', label: 'الذاكرة والفخاخ' },
    { id: 'sujets', testId: 'tab-bac-sujets', label: 'مواضيع الباك' },
  ];

  return (
    <div
      dir="rtl"
      data-testid="bac-studio-page"
      className="studio-page mx-auto max-w-3xl space-y-5 px-4 pt-5 sm:px-5 sm:pt-6"
    >
      {/* ترويسة ثابتة «الباك والمنهجية» + 3 تبويبات نظيفة */}
      <header className="studio-enter space-y-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
          الباك والمنهجية
        </h1>

        <div
          role="tablist"
          aria-label="أقسام الباك والمنهجية"
          data-testid="bac-studio-tabs"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
        >
          {tabItems.map((tab) => {
            const actif = ongletActif === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-testid={tab.testId}
                aria-selected={actif}
                onClick={() => {
                  sonClic();
                  setOngletActif(tab.id);
                }}
                className={`min-h-[42px] whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
                  actif
                    ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
                    : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {ouvertRappel3q && (
        <RappelTroisQuestions
          etat={etat}
          ouvertInitial={ouvertRappel3q}
          onTravailEffectue={onTravailEffectue}
          onOuvrirLecon={onOuvrirLecon}
        />
      )}

      {/* التبويب 1: المنهجية */}
      {ongletActif === 'methodologie' && (
        <div
          role="tabpanel"
          aria-label="أستوديو المنهجية"
          data-testid="panel-bac-methodologie"
        >
          <MethodeExpressPanel
            onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
            onOuvrirSujetBacCible={ouvrirBacCible}
            onTravailEffectue={onTravailEffectue}
            moduleInitial={stationMethodoInitiale}
            mouleSqueletteInitial={mouleSqueletteInitial}
            onModuleInitialConsomme={onStationMethodoConsommee}
            onStationActiveChange={onStationActiveChange}
          />
        </div>
      )}

      {/* التبويب 2: الذاكرة والفخاخ (ظاهر دائمًا بلا أي قفل dueSrsCount > 0) */}
      {ongletActif === 'memoire' && (
        <div
          role="tabpanel"
          aria-label="الذاكرة والفخاخ"
          data-testid="panel-bac-memoire"
          className="space-y-3"
        >
          {/* 1. صيّاد الفخاخ · 90 ثانية */}
          <button
            type="button"
            data-testid="btn-open-sayad-elfikhakh"
            onClick={() => {
              sonClic();
              setSayadOuvert(true);
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
              aria-hidden="true"
            >
              <ShieldAlert className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  صيّاد الفخاخ · 90 ثانية
                </h2>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] font-black text-amber-800 dark:text-amber-300">
                  6 فخاخ سريعة
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                اصطد الفخاخ المتكرّرة في وحداتك المفعّلة مع تصحيح فوري وقاعدة الباك.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 2. البطاقات الذكية (مربوطة دائمًا بـ onOuvrirFlashcards) */}
          <button
            type="button"
            data-testid="btn-open-flashcards"
            onClick={() => {
              sonClic();
              onOuvrirFlashcards?.();
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
              aria-hidden="true"
            >
              <Brain className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  البطاقات الذكية
                </h2>
                <span
                  data-testid="flashcards-status-badge"
                  className="tnum rounded-full bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[10.5px] font-black text-[var(--studio-emerald)]"
                >
                  {dueSrsCount > 0 ? `${nb(dueSrsCount)} للمراجعة اليوم` : 'تصفّح حسب وحدتك'}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                استرجاع نشط بالقلب والتقييم السريع لتثبيت المفاهيم الأساسية.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 3. تحدّي 5 أسئلة سريعة (5 أو 10 أسئلة) */}
          <div
            data-testid="card-sprint-drills"
            className="studio-card space-y-3 p-4"
          >
            <div className="flex items-start gap-3.5">
              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                aria-hidden="true"
              >
                <Zap className="h-6 w-6" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  تحدّي 5 أسئلة سريعة
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  جولة قصيرة مركّزة من وحداتك المفعّلة مع تصحيح فوري وتسجيل الأخطاء.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {([5, 10] as const).map((n) => {
                const actif = sprintDrillsTaille === n;
                return (
                  <button
                    key={n}
                    type="button"
                    data-testid={`btn-drills-size-${n}`}
                    aria-pressed={actif}
                    onClick={() => {
                      sonClic();
                      setSprintDrillsTaille(n);
                    }}
                    className={`min-h-[42px] rounded-xl border px-3.5 text-xs font-black transition ${
                      actif
                        ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {n} أسئلة
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="btn-start-sprint-drills"
                onClick={() => {
                  sonClic();
                  setSprintDrillsOuvert(true);
                }}
                className="studio-cta-primary min-h-[42px] flex-1 px-4 text-xs sm:text-sm"
              >
                <span>ابدأ الجولة</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* التبويب 3: مواضيع الباك */}
      {ongletActif === 'sujets' && (
        <div
          role="tabpanel"
          aria-label="أرشيف مواضيع البكالوريا"
          data-testid="panel-bac-sujets"
          className="space-y-3.5"
        >
          {/* اختصار لطيف: تمرين واحد في 15 د */}
          <div
            data-testid="bac-quick-single-exo"
            className="studio-card flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
          >
            <span className="text-xs font-black text-[var(--studio-ink)]">
              تمرين واحد في 15 د:
            </span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((exoNum) => (
                <button
                  key={exoNum}
                  type="button"
                  data-testid={`btn-quick-exo-${exoNum}`}
                  onClick={() => {
                    sonClic();
                    ouvrirBacCible(dernierSujetId, exoNum);
                  }}
                  className="min-h-[36px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-[11px] font-black text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]"
                >
                  ت{exoNum}
                </button>
              ))}
            </div>
          </div>

          {/* 1. بطاقة البطل للمواضيع الرسمية */}
          <section
            data-testid="card-sujets-bac-hero"
            aria-label="مواضيع البكالوريا"
            className="studio-hero studio-enter p-4 sm:p-6"
            style={{ '--studio-stagger': 1 } as React.CSSProperties}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                    5 ن · 7 ن · 8 ن
                  </span>
                  <span className="tnum text-[11px] font-bold text-emerald-300/90">
                    {nb(Math.max(0, NOMBRE_SUJETS_PUBLIES - 2))} مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك
                  </span>
                </div>

                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  مواضيع الباك (<BdiLtr>2023-2026</BdiLtr>)
                </h2>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#9BB3A8]">
                  بنظام الحلقات (<BdiLtr>ت1 · ت2 · ت3</BdiLtr>) وتصحيح <BdiLtr>0.25</BdiLtr> ن يُجمع تلقائيًا على <BdiLtr>20</BdiLtr>.
                </p>
              </div>

              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-emerald-200/18 bg-emerald-400/12 text-emerald-200 sm:h-14 sm:w-14"
                aria-hidden="true"
              >
                <FileText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
              </div>
            </div>

            <div
              className="relative z-10 mt-3.5 grid grid-cols-2 gap-1.5"
              aria-label="وصول سريع لأحدث الدورات"
            >
              {sujetsAccesRapide.map((s) => {
                const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                const bilan = calculerBilanEpisodesSujet(s, scoresEpisodes);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => ouvrirSujetRapide(s.id, s.annee)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-emerald-200/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#E6F1EC] transition hover:bg-white/[0.12] active:scale-[0.97]"
                  >
                    <span className="tnum whitespace-nowrap">
                      باك {nb(s.annee)} · م{nb(s.numero)}
                    </span>
                    {bilan.episodesFaits > 0 && (
                      <span className="tnum rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-black text-emerald-200">
                        <BdiLtr>{`${bilan.totalNote}/20`}</BdiLtr>
                      </span>
                    )}
                    {verrouille && (
                      <span
                        className="studio-lock-glyph scale-75 text-[#E8CB73]"
                        aria-label="Pass Bac"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="btn-open-sujets-bac"
              onClick={() => {
                sonClic();
                if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
                else onOuvrirUltimes();
              }}
              className="studio-cta-primary relative z-10 mt-3.5 w-full px-5 text-sm"
            >
              <span>ابدأ حلّ موضوع</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>

          {/* 2. تحدّي وثيقة باك (5 د) */}
          {onOuvrirDefiDocumentBac && (
            <button
              type="button"
              data-testid="btn-open-defi-document-bac"
              onClick={() => {
                sonClic();
                onOuvrirDefiDocumentBac(uniteActive);
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
            >
              <div
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                    تحدّي وثيقة باك (5 د)
                  </h3>
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    وثيقة رسمية · 0.25 ن
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  منحنى أو جدول من دورات <BdiLtr>2023-2026</BdiLtr> بـ 3 أسئلة باللمس.
                </p>
              </div>
              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          )}

          <p
            data-testid="tadarobati-boite-outils-titre"
            className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]"
          >
            صندوق الأدوات · تدريبات إضافية
          </p>

          <div className="space-y-2.5" data-testid="tadarobati-boite-outils">
            <button
              type="button"
              data-testid="btn-open-simulation-papier"
              onClick={() => {
                sonClic();
                onOuvrirSalleExamen?.();
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2 } as React.CSSProperties}
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]"
                aria-hidden="true"
              >
                <Timer className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                  قاعة الامتحان
                </h3>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">
                  محاكاة امتحان حقيقي وتوقيت منظّم
                </p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="btn-open-readiness"
              onClick={() => {
                sonClic();
                if (onOuvrirReadiness) onOuvrirReadiness(uniteActive);
                else onOuvrirSalleExamen?.();
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2.2 } as React.CSSProperties}
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                    اختبار الجاهزية (<BdiLtr>/20</BdiLtr>)
                  </h3>
                  {dernierReadiness && (
                    <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[10px]">
                      <BdiLtr>{`${dernierReadiness.noteSur20.toFixed(1)}/20`}</BdiLtr>
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">
                  قيّس مستواك الحالي واكتشف نقاط الضعف
                </p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {sayadOuvert && (
        <SayadElFikhakhPortal
          learnedUnitIds={learnedUnitIds}
          onFermer={() => setSayadOuvert(false)}
        />
      )}

      {sprintDrillsOuvert && (
        <SprintDrills5Portal
          learnedUnitIds={learnedUnitIds}
          tailleInitiale={sprintDrillsTaille}
          onFermer={() => setSprintDrillsOuvert(false)}
        />
      )}

      {/* كراس الجيب الفوري لـ 26 فعلًا أدائيًا */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}

```

### C.3 Interfaces Props (4 stations + chaîne + GPS + Banque + Carnet + ProgressUnitsPicker)

```ts
// src/components/methodologie/Module3Poches.tsx (l.34-52)
interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiPochesV2[];
  /** Masque l'écran d'intro (mode plongée banque). */
  skipIntro?: boolean;
  /** Sortie explicite depuis le mode plongée banque. */
  onExitCustom?: () => void;
  /** Feedback immédiat par défi complété (banque). */
  onCustomDefiComplete?: (defiId: string) => void;
}

// src/components/methodologie/ModuleSquelette3Unites.tsx (l.34-47)
interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  mouleInitial?: string;
  customDefis?: readonly DefiGraphe[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

// src/components/methodologie/ModuleStyloRouge.tsx (l.31-42)
interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiEnquete[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

// src/components/methodologie/ModuleTexteEtSchema.tsx (l.33-46)
interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  ongletInitial?: 'texte' | 'schema';
  customDefis?: readonly DefiTexteSchemaV2[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

// src/components/methodologie/DefiChaineMecanismes.tsx (l.8-14)
interface Props {
  uniteInitiale?: string;
  chainIdInitiale?: string;
  learnedUnitIds?: string[];
  onTerminer?: (resultat: { chainId: string; ok: boolean }) => void;
  onFermer: () => void;
}

// src/components/methodologie/GpsCopieSheet.tsx (l.20-24)
interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

// src/components/methodologie/BanqueUnitesPanel.tsx (l.17-19)
interface Props {
  onFermer: () => void;
}

// src/components/methodologie/CarnetPocheMethodo.tsx (l.12-18)
type OngletCarnet = 'regles' | 'verbes' | 'exemples';
interface Props {
  ouvert: boolean;
  onFermer: () => void;
  ongletInitial?: OngletCarnet;
}

// src/components/methodologie/ProgressUnitsPicker.tsx (l.13-15)
interface Props {
  onApplique?: (learnedUnitIds: string[]) => void;
}
```

### C.4 Moteurs de scoring / rotation / revanche (verbatim)

#### `src/components/methodologie/station02Engine.ts` (227 l.)

```ts
import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export interface ChoixStation02 {
  domaineId: string | null;
  tendanceId: string | null;
  valeurStable: string;
  valeurDepart: string;
  valeurArrivee: string;
  valeurMin: string;
  unite: string;
  conclusionIdx: number | null;
}

export const CHOIX_VIDE_S02: ChoixStation02 = {
  domaineId: null,
  tendanceId: null,
  valeurStable: '',
  valeurDepart: '',
  valeurArrivee: '',
  valeurMin: '',
  unite: '',
  conclusionIdx: null,
};

export interface DetailPiece {
  piece: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatStation02 {
  score: number;
  ok: boolean;
  details: DetailPiece[];
  erreursPrecises: string[];
  phrase: string;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}

function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}

function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}

export function domaineAttendu(defi: DefiGraphe): string {
  if (defi.type === 'barres') return domaineTemoin(defi)?.id ?? '';
  if (defi.type === 'double') return domaineInflexion(defi)?.id ?? defi.domaines[0]?.id ?? '';
  const changeant = defi.domaines.find((d) => d.tendanceAttendue !== 'stable');
  return changeant?.id ?? defi.domaines[defi.domaines.length - 1]?.id ?? '';
}

export function tendanceAttendue(defi: DefiGraphe, domaineId: string | null): string {
  if (defi.type === 'barres') return defi.tendancesChoix?.find((t) => t.id === 'moins')?.id ?? defi.tendancesChoix?.[0]?.id ?? 'moins';
  if (defi.type === 'double') return defi.tendancesChoix?.find((t) => ['v','pic','montee_descente','hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v';
  const d = defi.domaines.find((x) => x.id === domaineId);
  return d?.tendanceAttendue ?? defi.domaines[0]?.tendanceAttendue ?? 'baisse';
}

export function libelleTendance(defi: DefiGraphe, tendanceId: string | null): string {
  if (!tendanceId) return '[؟]';
  if (defi.tendancesChoix) return defi.tendancesChoix.find((t) => t.id === tendanceId)?.label ?? tendanceId;
  if (tendanceId === 'stable') return 'ثبات →';
  if (tendanceId === 'baisse') return 'تناقص ↘';
  if (tendanceId === 'hausse') return 'تزايد ↗';
  return tendanceId;
}

function normaliserNombre(v: string): string {
  const t = v.trim().replace(',', '.');
  const n = Number(t);
  if (!Number.isFinite(n) || t === '') return t;
  return String(n);
}

function memeNombre(a: string, b: string): boolean {
  return normaliserNombre(a) === normaliserNombre(b);
}

export function buildPhraseS02(defi: DefiGraphe, choix: ChoixStation02): string {
  const d = defi.domaines.find((x) => x.id === choix.domaineId);
  const domaineTxt = d?.labelCourt ?? d?.label ?? '[؟]';
  const un = choix.unite || '[؟]';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.label ?? 'المقارن';
    return `✍️ جملتك الحالية (حلّل): مقارنة بـ${refLabel} — ${cmpLabel} ${libelleTendance(defi, choix.tendanceId)} (${refLabel} [${choix.valeurDepart || '؟'}] و${cmpLabel} [${choix.valeurArrivee || '؟'}] ${un}).`;
  }
  if (defi.type === 'double') {
    return `✍️ جملتك الحالية (حلّل): ${libelleTendance(defi, choix.tendanceId)} — البداية [${choix.valeurDepart || '؟'}] عند التحوّل [${choix.valeurMin || '؟'}] النهاية [${choix.valeurArrivee || '؟'}] ${un} (نقطة التحول: ${domaineTxt}).`;
  }
  if (choix.tendanceId === 'stable') {
    return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${choix.valeurStable || '؟'}] [${un}].`;
  }
  const verbe = choix.tendanceId === 'hausse' ? 'ترتفع' : choix.tendanceId === 'baisse' ? 'تنخفض' : '[؟]';
  return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] ${verbe} ${defi.sujetLabel} من [${choix.valeurDepart || '؟'}] إلى [${choix.valeurArrivee || '؟'}] [${un}].`;
}

export function etape2Complete(defi: DefiGraphe, choix: ChoixStation02): boolean {
  if (!choix.tendanceId || !choix.unite) return false;
  if (defi.type === 'barres') return Boolean(choix.valeurDepart && choix.valeurArrivee);
  if (defi.type === 'double') return Boolean(choix.valeurDepart && choix.valeurMin && choix.valeurArrivee);
  return choix.tendanceId === 'stable'
    ? Boolean(choix.valeurStable)
    : Boolean(choix.valeurDepart && choix.valeurArrivee);
}

export function validerStation02(defi: DefiGraphe, choix: ChoixStation02): ResultatStation02 {
  const details: DetailPiece[] = [];
  const erreursPrecises: string[] = [];
  const attenduDomaine = domaineAttendu(defi);
  const domaineOk = choix.domaineId === attenduDomaine;
  const labelDomaineAttendu = defi.domaines.find((d) => d.id === attenduDomaine)?.labelCourt ?? attenduDomaine;

  // ① التحديد / الشاهد (+0.25)
  let msg1 = `المجال المطلوب: ${labelDomaineAttendu}.`;
  if (!choix.domaineId) msg1 = 'اختر المجال أولًا (①).';
  else if (!domaineOk) {
    if (defi.type === 'barres') {
      const ref = domaineTemoin(defi);
      const refVal = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? '';
      msg1 = `الشاهد المرجعي هو ${ref?.label ?? 'الشاهد'} (${refVal}) — قارن به الحالة الأخرى.`;
    } else if (defi.type === 'double') {
      const inf = domaineInflexion(defi);
      msg1 = `نقطة التحوّل هي ${inf?.label ?? labelDomaineAttendu} (${inf?.valeurArriveeAttendue ?? inf?.valeurAttendue ?? ''})، لا البداية ولا النهاية.`;
    } else {
      msg1 = `المجال المطلوب في التعليمة: ${labelDomaineAttendu}.`;
    }
  }
  details.push({ piece: '① التحديد / الشاهد', points: domaineOk ? 0.25 : 0, max: 0.25, ok: domaineOk, message: msg1 });
  if (!domaineOk) erreursPrecises.push(msg1);

  // ② الأرقام والوحدة (+0.50)
  const tendAtt = tendanceAttendue(defi, choix.domaineId);
  const tendOk = choix.tendanceId === tendAtt;
  const unOk = choix.unite === defi.uniteAttendue;
  let valeursOk = false;
  let msgValeurs = '';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const depAtt = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue;
    const arrAtt = cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيمتان صحيحتان.' : `القيمتان المطلوبتان: ${ref?.label ?? 'الشاهد'} ${depAtt} و${cmp?.label ?? 'المقارن'} ${arrAtt}.`;
  } else if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? defi.domaines[0];
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
    const depAtt = d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue;
    const minAtt = d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? defi.valeurArriveeAttendue;
    const arrAtt = d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurMin, minAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيم الثلاث صحيحة.' : `القيم المطلوبة: البداية ${depAtt}، عند التحوّل ${minAtt}، النهاية ${arrAtt}.`;
  } else {
    const d = defi.domaines.find((x) => x.id === choix.domaineId) ?? defi.domaines.find((x) => x.id === attenduDomaine);
    const depAtt = d?.valeurDepartAttendue ?? d?.valeurAttendue ?? '';
    const arrAtt = d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? '';
    valeursOk = choix.tendanceId === 'stable'
      ? memeNombre(choix.valeurStable, depAtt)
      : memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk
      ? 'القيم صحيحة.'
      : choix.tendanceId === 'stable'
        ? `عند الثبات، القيمة الوحيدة المطلوبة هنا: ${depAtt} ${defi.uniteAttendue}.`
        : `القيمتان المطلوبتان هنا: من ${depAtt} إلى ${arrAtt} ${defi.uniteAttendue}.`;
  }

  const piece2Ok = tendOk && valeursOk && unOk;
  const msgsPiege: string[] = [];
  if (!tendOk) {
    if (defi.type === 'barres' && choix.tendanceId === 'temps') {
      msgsPiege.push('هذه أعمدة وليست زمنًا! قارن بالشاهد فقط — ممنوع «يتناقص تدريجيًا مع الزمن» مع الأعمدة.');
    } else if (defi.type === 'double' && choix.tendanceId === 'stable') {
      msgsPiege.push('المنحنى ليس ثابتًا: هناك تغيّر ثمّ عودة، فليس ثباتًا.');
    } else if (defi.type === 'double' && choix.tendanceId === 'baisseContinue') {
      msgsPiege.push('الانخفاض ليس مستمرًا حتى النهاية: المنحنى يعود للارتفاع في النهاية.');
    } else {
      msgsPiege.push(`اتّجاه التغيّر غير صحيح: المطلوب «${libelleTendance(defi, tendAtt)}».`);
    }
  }
  if (!valeursOk) msgsPiege.push(msgValeurs);
  if (!choix.unite) msgsPiege.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (!unOk) msgsPiege.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);
  if (defi.type === 'courbe' && choix.tendanceId === tendAtt && valeursOk && unOk) {
    msgsPiege.push('القراءة صحيحة بالأرقام والوحدة.');
  }
  details.push({
    piece: '② الأرقام والوحدة',
    points: piece2Ok ? 0.5 : 0,
    max: 0.5,
    ok: piece2Ok,
    message: msgsPiege.join(' ') || msgValeurs,
  });
  if (!piece2Ok) erreursPrecises.push(...msgsPiege);

  // ③ الاستنتاج (+0.25)
  const concl = defi.conclusions?.[choix.conclusionIdx ?? -1];
  const conclOk = Boolean(concl?.correct);
  details.push({
    piece: '③ الاستنتاج',
    points: conclOk ? 0.25 : 0,
    max: 0.25,
    ok: conclOk,
    message: conclOk
      ? 'استنتاج جديد من المعطيات — صحيح.'
      : concl?.feedback ?? 'اختر الاستنتاج الجديد، لا تكرار الأرقام ولا تفسيرًا خارج «حلّل».',
  });
  if (!conclOk && concl?.feedback) erreursPrecises.push(concl.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 1, details, erreursPrecises, phrase: buildPhraseS02(defi, choix) };
}

export function phraseModele(defi: DefiGraphe): string {
  const bonne = defi.conclusions?.find((c) => c.correct)?.texte ?? defi.regleOr;
  return bonne;
}

```

#### `src/utils/strictOnecScore.ts` (80 l.)

```ts
// Notation stricte ONEC au quart de point (0.25) — Station 01 « stabilo libre ».
// Fonctions pures : aucun arrondi généreux, jamais de score négatif, anti-spam total.

export interface RequiredGroupStrict {
  id: string;
  labelAr: string;
  planStepAr: string;
  tokenIds: readonly string[];
  matchMode?: 'all' | 'any';
}

export interface StrictSpec {
  requiredGroups: readonly RequiredGroupStrict[];
  toleratedTokenIds: readonly string[];
}

export interface StrictScoreResult {
  scoreEtape1: number;
  maxEtape1: number;
  scoreEtape2: number;
  maxEtape2: number;
  scoreTotal: number;
  maxTotal: number;
  isMastered: boolean;
  groupesValides: string[];
  groupesManques: string[];
  noiseTokenIds: string[];
  toleratedSelectionnes: string[];
}

export function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4;
}

function groupMatched(group: RequiredGroupStrict, sel: Set<string>): boolean {
  if (group.matchMode === 'any') return group.tokenIds.some((t) => sel.has(t));
  return group.tokenIds.length > 0 && group.tokenIds.every((t) => sel.has(t));
}

export function noterStrict(
  spec: StrictSpec,
  selectedTokenIds: readonly string[],
  etape2Correct: boolean,
): StrictScoreResult {
  const sel = new Set(selectedTokenIds);
  const requiredTokens = new Set(spec.requiredGroups.flatMap((g) => [...g.tokenIds]));
  const tolerated = new Set(spec.toleratedTokenIds);

  const groupesValides: string[] = [];
  const groupesManques: string[] = [];
  for (const g of spec.requiredGroups) {
    if (groupMatched(g, sel)) groupesValides.push(g.id);
    else groupesManques.push(g.id);
  }

  const noiseTokenIds = [...sel].filter((t) => !requiredTokens.has(t) && !tolerated.has(t));
  const toleratedSelectionnes = [...sel].filter((t) => tolerated.has(t));

  const maxEtape1 = roundQuarter(spec.requiredGroups.length * 0.25);
  const rawEtape1 = groupesValides.length * 0.25 - noiseTokenIds.length * 0.25;
  const scoreEtape1 = roundQuarter(Math.max(0, rawEtape1));
  const scoreEtape2 = etape2Correct ? 0.25 : 0;
  const maxEtape2 = 0.25;
  const scoreTotal = roundQuarter(scoreEtape1 + scoreEtape2);
  const maxTotal = roundQuarter(maxEtape1 + maxEtape2);

  return {
    scoreEtape1,
    maxEtape1,
    scoreEtape2,
    maxEtape2,
    scoreTotal,
    maxTotal,
    isMastered: scoreTotal === maxTotal,
    groupesValides,
    groupesManques,
    noiseTokenIds,
    toleratedSelectionnes,
  };
}

```

#### `src/components/methodologie/MethodoSessionEngine.ts` (97 l.)

```ts
// Moteur partagé anti-hasard & anti-stress des 4 stations المنهجية (v1).
// Règles invariables: échec doux (ambre), file de revanche, complétion seulement après revanche,
// max 2 boucles de revanche puis copie modèle au 3e essai.

export interface DefiRef {
  id: string;
}

export interface EtatRevanche {
  file: string[];
  loops: Record<string, number>;
  terminees: string[];
}

export function creerEtatRevanche(): EtatRevanche {
  return { file: [], loops: {}, terminees: [] };
}

export function ajouterALaRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  if (etat.file.includes(id)) return etat;
  return { ...etat, file: [...etat.file, id] };
}

export function incrementerBoucleRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  return { ...etat, loops: { ...etat.loops, [id]: (etat.loops[id] ?? 0) + 1 } };
}

export function bouclesDeRevanche(etat: EtatRevanche, id: string): number {
  return etat.loops[id] ?? 0;
}

export function doitMontrerModele(etat: EtatRevanche, id: string): boolean {
  return bouclesDeRevanche(etat, id) >= 3;
}

export function marquerRevancheReussie(etat: EtatRevanche, id: string): EtatRevanche {
  return {
    ...etat,
    file: etat.file.filter((x) => x !== id),
    terminees: etat.terminees.includes(id) ? etat.terminees : [...etat.terminees, id],
  };
}

export function fileRevancheVide(etat: EtatRevanche): boolean {
  return etat.file.length === 0;
}

export function titreEnTeteStation(nbDefis: number): string {
  return nbDefis <= 3 ? '3 دقائق · 3 تحدّيات · بلا كتابة' : '3 دقائق · 4 تحدّيات · بلا كتابة';
}

export type StatutStationHonnnete = 'متقَنة' | 'أُكملت — أعدها لاحقًا لتثبيتها';

export function statutStationHonnnete(reussiPremierCoupSansAide: boolean, avecAide: boolean): StatutStationHonnnete {
  return reussiPremierCoupSansAide && !avecAide ? 'متقَنة' : 'أُكملت — أعدها لاحقًا لتثبيتها';
}

export interface BlocPlanDefi {
  id: string;
  label: string;
  obligatoire: boolean;
}

export function blocsObligatoires(blocs: readonly BlocPlanDefi[]): string[] {
  return blocs.filter((b) => b.obligatoire).map((b) => b.id);
}

export function planEstValide(blocs: readonly BlocPlanDefi[], cocheChoisies: readonly string[]): boolean {
  const attendus = new Set(blocsObligatoires(blocs));
  const choisis = new Set(cocheChoisies);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function jetonsValides(jetonsAttendus: readonly string[], selection: readonly string[]): boolean {
  const attendus = new Set(jetonsAttendus);
  const choisis = new Set(selection);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function correspondanceJetons(
  jetons: readonly string[],
  attendus: readonly string[],
  selection: readonly string[],
): Array<{ jeton: string; etat: 'trouve' | 'oublie' | 'decoratif' | 'neutre' }> {
  const att = new Set(attendus);
  const sel = new Set(selection);
  return jetons.map((jeton) => {
    if (att.has(jeton) && sel.has(jeton)) return { jeton, etat: 'trouve' as const };
    if (att.has(jeton)) return { jeton, etat: 'oublie' as const };
    if (sel.has(jeton)) return { jeton, etat: 'decoratif' as const };
    return { jeton, etat: 'neutre' as const };
  });
}

```

#### `src/utils/methodoRotation.ts` (137 l.)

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

### C.5 Fragments `academie8Min.ts` (types + évaluation) — verbatim

#### GPS (l.866-932)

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

export interface OptionGps<T extends string> {
  id: T;
  label: string;
}

export const GPS_VERBES: readonly OptionGps<GpsVerbeId>[] = [
  { id: 'hallil', label: 'حلّل' },
  { id: 'fassir', label: 'فسّر' },
  { id: 'bayyin', label: 'بيّن' },
  { id: 'faradiya', label: 'اقترح فرضية' },
  { id: 'sadiq', label: 'صادق' },
  { id: 'nass', label: 'نص علمي' },
  { id: 'mokhattat', label: 'مخطّط' },
];

export const GPS_DOCUMENTS: readonly OptionGps<GpsDocId>[] = [
  { id: 'courbe', label: 'منحنى' },
  { id: 'barres_tableau', label: 'أعمدة / جدول' },
  { id: 'deux_figures', label: 'شكلين (أ + ب)' },
  { id: 'schema_structure', label: 'رسم / بنية' },
  { id: 'sans_doc', label: 'بلا وثيقة' },
];

/** الأفعال التي تستوجب وجود وثيقة ولا يصحّ معها خيار «بلا وثيقة». */
export const GPS_VERBES_EXIGEANT_DOC: ReadonlySet<GpsVerbeId> = new Set(['hallil', 'sadiq']);

export function gpsDocEstValidePourVerbe(verbeId: GpsVerbeId, docId: GpsDocId): boolean {
  if (docId === 'sans_doc' && GPS_VERBES_EXIGEANT_DOC.has(verbeId)) return false;
  return true;
}

export interface EtapeChecklistGps {
  id: string;
  texte: string;
  points: '+0.25 ن' | '+0.50 ن';
}

export interface CarteBatailleGps {
  verbeId: GpsVerbeId;
  docId: GpsDocId;
  poche: PocheId;
  pocheLabel: string;
  checklist: readonly [EtapeChecklistGps, EtapeChecklistGps, EtapeChecklistGps];
  phraseDemarrage: string;
  piegeRouge: string;
  cibleBac: {
    sujetId: string;
    exoNum: 1 | 2 | 3;
    label: string;
  };
}
```

#### Graphe / Station 02 data (l.1377-1434)

```ts
export type TendanceAnalyse = 'hausse' | 'stable' | 'baisse';

export interface PointGraphe {
  id: string;
  x: number;
  y: number;
  label: string;
  estRupture?: boolean;
  estTemoin?: boolean;
}

export interface DomaineGraphe {
  id: string;
  label: string;
  /** Libellé court du domaine affiché dans la phrase live, ex. «ز0–ز1». */
  labelCourt?: string;
  tendanceAttendue: TendanceAnalyse;
  valeurAttendue: string;
  valeurDepartAttendue?: string;
  valeurArriveeAttendue?: string;
}

export interface PointValeurGraphe {
  x: number; // % de la largeur du tracé
  val: number;
  etiquette?: string;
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
```

#### Enquête types (l.1918-1947)

```ts
export type TypeErreurEnquete =
  | 'correct'
  | 'trop_tot'
  | 'raccourci'
  | 'contradiction'
  | 'validation_incomplete'
  | 'mauvaise_cible'
  | 'incomplet';

export interface ChoixEnquete {
  texte: string;
  correct: boolean;
  typeErreur?: TypeErreurEnquete;
  feedback?: string;
}

export interface EtapeEnquete {
  question: string;
  choix: readonly [ChoixEnquete, ChoixEnquete, ChoixEnquete];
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
```

#### Enquête évaluation + preview (l.2166-2212)

```ts
export interface DetailEnquete {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  diagnostic: TypeErreurEnquete | 'correct';
  message: string;
}

export interface ResultatEnquete {
  note: number;
  ok: boolean;
  details: DetailEnquete[];
  erreursPrecises: string[];
}

const POINTS_ETAPES = [0.5, 0.75, 0.75] as const;
const NOMS_ETAPES = ['① استغلال الشكل (أ)', '② استغلال الشكل (ب)', '③ الربط / المصادقة'] as const;

export function evaluateReasoningChallenge(
  defi: DefiEnquete,
  choixIdx: readonly (number | null)[],
): ResultatEnquete {
  const details: DetailEnquete[] = [];
  const erreursPrecises: string[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = choixIdx[i] ?? null;
    const c = idx !== null ? defi.etapes[i].choix[idx] : undefined;
    const ok = Boolean(c?.correct);
    const diagnostic: TypeErreurEnquete = c?.typeErreur ?? (ok ? 'correct' : 'incomplet');
    const message = ok
      ? 'صحيح ومستغلّ من وثيقته.'
      : c?.feedback ?? 'اختر الصياغة المستندة إلى وثيقتها دون قفز.';
    details.push({ etape: NOMS_ETAPES[i], points: ok ? POINTS_ETAPES[i] : 0, max: POINTS_ETAPES[i], ok, diagnostic, message });
    if (!ok && idx !== null) erreursPrecises.push(message);
  }
  const note = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { note, ok: note >= 2, details, erreursPrecises };
}

export function buildReasoningPreview(defi: DefiEnquete, choixIdx: readonly (number | null)[]): string {
  const parts = defi.etapes.map((e, i) => {
    const idx = choixIdx[i] ?? null;
    return idx !== null ? e.choix[idx].texte : '[؟]';
  });
  return `✍️ جوابك الجاهز للمصحّح: ${parts.join(' ')}`;
}
```

#### Texte/Schéma/Correcteur types (l.2219-2242)

```ts
export interface ChoixDefiTexte {
  texte: string;
  correct: boolean;
  feedback?: string;
}

export interface EtapeDefiTexte {
  titre: string;
  points: number;
  question: string;
  choix: readonly ChoixDefiTexte[];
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

#### Texte/Schéma/Correcteur évaluation (l.2423-2497)

```ts
export interface DetailDefiTexte {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatDefiTexte {
  score: number;
  max: number;
  ok: boolean;
  details: DetailDefiTexte[];
  erreursPrecises: string[];
}

export function evaluerDefiTexte(defi: DefiTexteSchemaV2, choixIdx: readonly (number | null)[]): ResultatDefiTexte {
  const details: DetailDefiTexte[] = [];
  const erreursPrecises: string[] = [];
  for (let i = 0; i < defi.etapes.length; i++) {
    const etape = defi.etapes[i];
    const idx = choixIdx[i] ?? null;
    const c = idx !== null ? etape.choix[idx] : undefined;
    const ok = Boolean(c?.correct);
    const message = ok ? 'صحيح ومطابق لشبكة ONEC.' : c?.feedback ?? 'اختر الصياغة المطابقة للتعليمة.';
    details.push({ etape: etape.titre, points: ok ? etape.points : 0, max: etape.points, ok, message });
    if (!ok && c?.feedback) erreursPrecises.push(c.feedback);
  }
  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  const max = Number(defi.etapes.reduce((s, e) => s + e.points, 0).toFixed(2));
  return { score, max, ok: score >= max, details, erreursPrecises };
}

export interface ResultatCorrecteur {
  noteReelle: number;
  ok: boolean;
  segmentsExact: boolean;
  noteExacte: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

export function evaluerCorrecteur(
  defi: DefiTexteSchemaV2,
  segmentsChoisis: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteur {
  const segs = defi.segmentsCopie ?? [];
  const noteReelle = Math.max(0, Number((2 - segs.reduce((s, x) => s + x.cout, 0)).toFixed(2)));
  const fautifs = segs.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = declareParfaite ? [] : [...segmentsChoisis];
  const fauxPositifs = choisis.filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.includes(id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0;
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - noteReelle) < 1e-9;
  const explications: string[] = [
    `نقطة المصحّح الرسمي: ${noteReelle.toFixed(2)} / 2`,
    `نقطتك أنت: ${noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}`,
  ];
  for (const s of segs) if (s.cout > 0) explications.push(`−${s.cout.toFixed(2)} ن: ${s.explication}`);
  if (fauxPositifs.length > 0) explications.push('اخترتَ مقطعًا سليمًا: لا تخترع خطأً في نسخة مصحّحة جزئيًّا.');
  if (fautesManquees.length > 0) explications.push('فاتتك قطعة تُنقِص العلامة (انظر التفصيل أعلاه).');
  return { noteReelle, ok: segmentsExact && noteExacte, segmentsExact, noteExacte, fauxPositifs, fautesManquees, explications };
}

export function buildApercuTexte(defi: DefiTexteSchemaV2, choixIdx: readonly (number | null)[]): string {
  const parts = defi.etapes.map((e, i) => {
    const idx = choixIdx[i] ?? null;
    return idx !== null ? e.choix[idx].texte : '[؟]';
  });
  const titre = defi.type === 'texte' ? '✍️ نصّك العلمي الكامل' : '✍️ مخطّطك التحصيلي';
  return `${titre}: ${parts.join(' ')}`;
}
```

#### Poches types (l.2504-2550)

```ts
export interface BlocPlanPoches {
  id: string;
  label: string;
  obligatoire: boolean;
  feedback?: string;
}

export interface AmorcePoches {
  texte: string;
  correct: boolean;
  feedback?: string;
}

export type ConsigneSegmentType = 'plain' | 'trigger' | 'distractor';

export interface ConsigneSegment {
  id: string;
  texte: string;
  type: ConsigneSegmentType;
  plan?: string;
  optionnel?: boolean;
}

export interface ChoixPiegePoches {
  id: string;
  texte: string;
  correct: boolean;
  feedback?: string;
}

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
```

#### Poches évaluation + helpers (l.2683-2877)

```ts
export interface ChoixPoches {
  jetons: readonly string[];
  blocs: readonly string[];
  amorceIdx: number | null;
  /** Refonte: ids des segments surlignes (etape 1). */
  segmentsSurlignes?: readonly string[];
  /** Refonte: id du choix retenu pour le piege de la copie (etape 2). */
  choixPiegeId?: string | null;
}

export interface DetailPoches {
  etape: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatPoches {
  score: number;
  ok: boolean;
  details: DetailPoches[];
  erreursPrecises: string[];
  manquants: string[];
  decoratifs: string[];
  strict?: StrictScoreResult;
  maxScore?: number;
}

export function evaluerJetonsPoches(defi: DefiPochesV2, selection: readonly string[]): { ok: boolean; manquants: string[]; decoratifs: string[] } {
  const sel = new Set(selection);
  const manquants = defi.requiredTokens.filter((t) => !sel.has(t));
  const autorises = new Set([...defi.requiredTokens, ...defi.optionalContextTokens]);
  const decoratifs = [...sel].filter((t) => !autorises.has(t));
  return { ok: manquants.length === 0 && decoratifs.length === 0, manquants, decoratifs };
}

/** Lignes du plan live, dans l'ordre de la consigne, pour les triggers surlignes. */
export function lignesPlanSurlignage(defi: DefiPochesV2, segmentsSurlignes: readonly string[]): string[] {
  const sel = new Set(segmentsSurlignes);
  return (defi.segments ?? [])
    .filter((seg) => seg.type === 'trigger' && sel.has(seg.id) && seg.plan)
    .map((seg, i) => `${i + 1}) ${seg.plan}`);
}

export function buildApercuPlanSurlignage(defi: DefiPochesV2, segmentsSurlignes: readonly string[]): string {
  const lignes = lignesPlanSurlignage(defi, segmentsSurlignes);
  return lignes.length > 0 ? lignes.join(' ') : '[؟]';
}

export function consigneContinue(defi: DefiPochesV2): string {
  if (defi.segments?.length) return defi.segments.map((s) => s.texte).join('');
  return defi.consigneJetons.join(' ');
}

export function specStrictDeDefi(defi: DefiPochesV2): StrictSpec {
  if (defi.strict) return defi.strict;
  const groups = (defi.segments ?? [])
    .filter((s) => s.type === 'trigger' && !s.optionnel)
    .map((s) => ({
      id: s.id,
      labelAr: s.texte.trim(),
      planStepAr: s.plan ?? '',
      tokenIds: s.texte.trim().split(/\s+/).filter((w) => w.length > 0),
    }));
  return { requiredGroups: groups, toleratedTokenIds: [...defi.optionalContextTokens] };
}

export function evaluerDefiPochesSurlignage(defi: DefiPochesV2, choix: ChoixPoches): ResultatPoches {
  const selectionEstTokens = (choix.segmentsSurlignes ?? []).some((t) => defi.consigneJetons.includes(t));
  if (defi.strict || selectionEstTokens) {
    const specStrict = specStrictDeDefi(defi);
    const selTokens = [...(choix.segmentsSurlignes ?? [])];
    const choixPiegeS = (defi.choixPiege ?? []).find((c) => c.id === choix.choixPiegeId);
    const etape2OkS = Boolean(choixPiegeS?.correct);
    const strict = noterStrict(specStrict, selTokens, etape2OkS);
    const groupesById = new Map(specStrict.requiredGroups.map((g) => [g.id, g]));
    const manquantsS = strict.groupesManques.map((id) => groupesById.get(id)?.labelAr ?? id);
    const erreursS: string[] = [];
    if (strict.groupesManques.length > 0) {
      erreursS.push(`نسيتَ ${manquantsS.join('، ')} ← ضاع نصف السؤال!`);
    }
    if (strict.noiseTokenIds.length > 0) {
      erreursS.push(`سطّرتَ «${strict.noiseTokenIds.join('، ')}» وهو ليس خطوة مطلوبة في التعليمة.`);
    }
    if (!etape2OkS && choixPiegeS) erreursS.push(choixPiegeS.feedback ?? defi.feedbackPiege ?? '');
    const msg1S = erreursS.length > 0 ? erreursS.join(' ') : 'كلّ المتطلّبات مسطّرة وبلا زيادة.';
    const msg2S = etape2OkS
      ? 'كشفتَ الفخّ: الورقة مهما صحّت علميًا تخسر نقاطها إن خالفت شكل التعليمة.'
      : choixPiegeS?.feedback ?? defi.feedbackPiege ?? 'راجع ورقة التلميذ: ما المطلوب شكليًا في هذه التعليمة؟';
    return {
      score: strict.scoreTotal,
      maxScore: strict.maxTotal,
      ok: strict.isMastered,
      strict,
      details: [
        { etape: '① التسطير', points: strict.scoreEtape1, max: strict.maxEtape1, ok: strict.scoreEtape1 === strict.maxEtape1, message: msg1S },
        { etape: '② كشف فخّ الورقة', points: strict.scoreEtape2, max: strict.maxEtape2, ok: etape2OkS, message: msg2S },
      ],
      erreursPrecises: erreursS,
      manquants: manquantsS,
      decoratifs: strict.noiseTokenIds,
    };
  }
  const sel = new Set(choix.segmentsSurlignes ?? []);
  const segs = defi.segments ?? [];
  const manquantsSegs = segs.filter((s) => s.type === 'trigger' && !s.optionnel && !sel.has(s.id));
  const distracteursSegs = segs.filter((s) => s.type === 'distractor' && sel.has(s.id));
  const etape1Ok = manquantsSegs.length === 0 && distracteursSegs.length === 0;
  const erreursPrecises: string[] = [];
  let msg1 = 'كلّ المتطلّبات مسطّرة وبلا زيادة.';
  if (!etape1Ok) {
    const parties: string[] = [];
    for (const m of manquantsSegs) parties.push(`نسيتَ «${m.texte.trim()}» ← ضاع نصف السؤال!`);
    for (const d of distracteursSegs) parties.push(`سطّرتَ «${d.texte.trim()}» وهو ليس خطوة مطلوبة في التعليمة.`);
    msg1 = parties.join(' ');
    erreursPrecises.push(msg1);
  }
  const choixPiege = (defi.choixPiege ?? []).find((c) => c.id === choix.choixPiegeId);
  const etape2Ok = Boolean(choixPiege?.correct);
  const msg2 = etape2Ok
    ? 'كشفتَ الفخّ: الورقة مهما صحّت علميًا تخسر نقاطها إن خالفت شكل التعليمة.'
    : choixPiege?.feedback ?? defi.feedbackPiege ?? 'راجع ورقة التلميذ: ما المطلوب شكليًا في هذه التعليمة؟';
  if (!etape2Ok && choixPiege) erreursPrecises.push(msg2);
  const details: DetailPoches[] = [
    { etape: '① التسطير', points: etape1Ok ? 1.0 : 0, max: 1.0, ok: etape1Ok, message: msg1 },
    { etape: '② كشف فخّ الورقة', points: etape2Ok ? 1.0 : 0, max: 1.0, ok: etape2Ok, message: msg2 },
  ];
  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return {
    score,
    ok: score >= 2,
    details,
    erreursPrecises,
    manquants: manquantsSegs.map((s) => s.texte.trim()),
    decoratifs: distracteursSegs.map((s) => s.texte.trim()),
  };
}

export function evaluerDefiPoches(defi: DefiPochesV2, choix: ChoixPoches): ResultatPoches {
  if (defi.segments?.length && (choix.segmentsSurlignes !== undefined || choix.choixPiegeId !== undefined)) {
    return evaluerDefiPochesSurlignage(defi, choix);
  }
  const erreursPrecises: string[] = [];
  const details: DetailPoches[] = [];

  const jet = evaluerJetonsPoches(defi, choix.jetons);
  let msg1 = 'كلّ الكلمات المفتاحية موجودة بلا زينة.';
  if (!jet.ok) {
    const parties: string[] = [];
    for (const m of jet.manquants) {
      parties.push(m === 'باستغلال' ? 'نسيتَ كلمة «باستغلال» — هي التي تحوّل «اشرح» إلى مهمّة مركّبة!' : `نسيتَ كلمة «${m}» — هي مفتاح التعليمة!`);
    }
    if (jet.decoratifs.length > 0) parties.push(`زدتَ كلمة زينة («${jet.decoratifs.join('، ')}») لا تغيّر طريقة الجواب.`);
    msg1 = parties.join(' ');
    erreursPrecises.push(msg1);
  }
  details.push({ etape: '① الكلمات المفتاحية', points: jet.ok ? 0.5 : 0, max: 0.5, ok: jet.ok, message: msg1 });

  const coche = new Set(choix.blocs);
  const requis = defi.blocs.filter((b) => b.obligatoire);
  const horsConsigne = defi.blocs.filter((b) => !b.obligatoire && coche.has(b.id));
  const manquantBlocs = requis.filter((b) => !coche.has(b.id));
  const blocsOk = manquantBlocs.length === 0 && horsConsigne.length === 0;
  let msg2 = 'هيكل الورقة مضبوط: إلزامي كامل وبلا حشو.';
  if (!blocsOk) {
    const parties: string[] = [];
    for (const b of manquantBlocs) parties.push(`نسيتَ خطوة إلزامية: «${b.label}».`);
    for (const b of horsConsigne) parties.push(b.feedback ?? `بلوك خارج التعليمة: «${b.label}».`);
    msg2 = parties.join(' ');
    erreursPrecises.push(msg2);
  }
  details.push({ etape: '② هيكل الورقة', points: blocsOk ? 1.0 : 0, max: 1.0, ok: blocsOk, message: msg2 });

  const amorce = choix.amorceIdx !== null ? defi.amorces[choix.amorceIdx] : undefined;
  const amorceOk = Boolean(amorce?.correct);
  const msg3 = amorceOk
    ? 'جملة البداية صحيحة وتطابق التعليمة.'
    : amorce?.feedback ?? 'اختر جملة البداية المطابقة للتعليمة.';
  details.push({ etape: '③ جملة البداية', points: amorceOk ? 0.5 : 0, max: 0.5, ok: amorceOk, message: msg3 });
  if (!amorceOk && amorce?.feedback) erreursPrecises.push(amorce.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 2, details, erreursPrecises, manquants: jet.manquants, decoratifs: jet.decoratifs };
}

export function buildApercuPlan(defi: DefiPochesV2, choix: ChoixPoches): string {
  if (defi.segments?.length && choix.segmentsSurlignes !== undefined) {
    return `✍️ خطّة ورقتك في الباك: ${buildApercuPlanSurlignage(defi, choix.segmentsSurlignes)}`;
  }
  const blocsCoche = defi.blocs.filter((b) => choix.blocs.includes(b.id));
  const lignes = blocsCoche.length > 0 ? blocsCoche.map((b, i) => `${i + 1}) ${b.label}`).join(' ') : '[؟]';
  const amorce = choix.amorceIdx !== null ? defi.amorces[choix.amorceIdx]?.texte ?? '[؟]' : '[؟]';
  return `✍️ مخطّط ورقتك قبل القلم: هيكل الورقة: ${lignes} — البداية: «${amorce}»`;
}
```

### C.6 `MoteurBacUniversel.tsx` — types + orchestration (sans 8 fichiers sujets)

#### Props (l.41-61) et `SousPhase` (l.63)

```ts
interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  spec: ExerciceBacUniversel;
  grille025: Grille025Exercice;
  onScoreAutoChange?: (payload: {
    noteObtenue: number;
    bareme: number;
    plein: number;
    totalCriteres: number;
    parQuestion: Record<string, { obtenu: number; max: number }>;
  }) => void;
  declencheurCorrection?: number;
  declencheurRappelCours?: number;
  onEtapeChange?: (etapeIdx: number) => void;
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
  onReparerCibleBoussole?: (cible: CibleBoussole) => void;
  etat?: Etat;
}

type SousPhase = 'atelier' | 'pause' | 'bareme' | 'bilan';

```

#### Orchestration (l.80-346)

```ts
  const rappel20s = useMemo(() => obtenirRappelCours20s(spec.uniteId), [spec.uniteId]);

  const [qIdx, setQIdx] = useState(0);
  const [aIdx, setAIdx] = useState(0);
  const [sousPhase, setSousPhase] = useState<SousPhase>('atelier');
  const [indiceOuvert, setIndiceOuvert] = useState(false);
  const [tiroirCoursOuvert, setTiroirCoursOuvert] = useState(false);
  const [scoresAuto, setScoresAuto] = useState<Record<string, ScoreCritereAuto>>({});
  const scoresAutoRef = useRef<Record<string, ScoreCritereAuto>>({});
  const essaisQuestionRef = useRef<number[]>([]);

  const question = spec.questions[qIdx] ?? spec.questions[0];
  const atelier = question.ateliers[aIdx];
  const estDerniereQuestion = qIdx >= spec.questions.length - 1;

  // إعادة التهيئة عند تبديل الموضوع أو التمرين
  useEffect(() => {
    setQIdx(0);
    setAIdx(0);
    setSousPhase('atelier');
    setIndiceOuvert(false);
    setTiroirCoursOuvert(false);
    scoresAutoRef.current = {};
    setScoresAuto({});
    essaisQuestionRef.current = [];
    onEtapeChange?.(1);
  }, [sujet.id, exercice.numero]);

  // إغلاق التلميح والعودة للأعلى عند تبديل البطاقة
  useEffect(() => {
    setIndiceOuvert(false);
    const mainEl = document.querySelector('[data-testid="moteur-bac-universel"]')?.closest('main');
    if (mainEl) mainEl.scrollTop = 0;
  }, [qIdx, aIdx, sousPhase]);

  useEffect(() => {
    if (declencheurCorrection <= 0) return;
    setSousPhase('bilan');
    onEtapeChange?.(3);
  }, [declencheurCorrection]);

  useEffect(() => {
    if (declencheurRappelCours <= 0) return;
    setTiroirCoursOuvert(true);
  }, [declencheurRappelCours]);

  const grilleQuestionCourante = useMemo<Grille025Exercice | null>(() => {
    const sec = grille025.sections.find((s) => s.partieIndex === question.partieIndex);
    const q = sec?.questions.find((item) => item.consigneIndex === question.consigneIndex);
    if (!sec || !q) return null;
    return {
      sujetId: grille025.sujetId,
      exerciceNumero: grille025.exerciceNumero,
      bareme: q.pointsMax,
      sections: [{ partieIndex: sec.partieIndex, titre: sec.titre, questions: [q] }],
    };
  }, [grille025, question.partieIndex, question.consigneIndex]);

  function capturerErreur(payload: ErreurGestePayload) {
    enregistrerErreurBoucle({
      id: `bac:${sujet.id}:e${exercice.numero}:${payload.cleSuffixe}`,
      uniteId: spec.uniteId,
      competence: payload.competence,
      sourceType: 'bac',
      sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
      sujetId: sujet.id,
      subjectId: sujet.id,
      exoNum: exercice.numero,
      exerciseId: `e${exercice.numero}`,
      questionId: question.id,
      titre: payload.titre,
      detail: payload.detail,
      piege: payload.piege,
    });
  }

  function enregistrerScoreQuestion(essaisCumules: number[]) {
    const qGrille = grilleQuestionCourante?.sections[0]?.questions[0];
    if (!qGrille) return;

    const bilanQ = evaluerQuestionAntitriche(qGrille.cle, qGrille.criteres, essaisCumules);
    const compQuestion: CompetenceONEC =
      question.ateliers[0]?.competence ??
      (exercice.numero === 1 ? 'texte' : exercice.numero === 2 ? 'documents' : 'demarche');

    // تسجيل تلقائي في kunz_error_log_v1 لكلّ معيار استغرق 3 محاولات أو أكثر (0%)
    for (const crit of qGrille.criteres) {
      const sc = bilanQ.criteres[crit.id];
      if (sc && sc.essais >= 3) {
        enregistrerErreurBoucle({
          id: `bac-auto:${crit.id}`,
          uniteId: spec.uniteId,
          competence: compQuestion,
          sourceType: 'bac',
          sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
          sujetId: sujet.id,
          subjectId: sujet.id,
          exoNum: exercice.numero,
          exerciseId: `e${exercice.numero}`,
          questionId: question.id,
          titre: `${question.label} · معيار ضائع (${crit.points} ن)`,
          detail: crit.texte,
          piege: qGrille.piege,
        });
      }
    }

    const next = { ...scoresAutoRef.current, ...bilanQ.criteres };
    scoresAutoRef.current = next;
    setScoresAuto(next);

    const bilanEx = calculerScoreGrilleAntitriche(grille025, next);
    const totalCriteres = grille025.sections.reduce(
      (acc, sec) => acc + sec.questions.reduce((a, q) => a + q.criteres.length, 0),
      0,
    );
    const plein = Object.values(bilanEx.parQuestion).reduce((acc, item) => acc + item.plein, 0);
    const maxQuestion = qGrille.criteres.reduce((acc, c) => acc + c.points, 0);
    const obtenuQuestion = Object.values(bilanQ.criteres).reduce((acc, c) => acc + c.pointsObtenus, 0);
    const scorePctQuestion = maxQuestion > 0 ? Math.round((obtenuQuestion / maxQuestion) * 100) : 0;
    const attemptsQuestion = essaisCumules.length > 0 ? Math.max(1, ...essaisCumules) : 1;
    if (scorePctQuestion >= 80) {
      cloreErreursParRemediation({
        sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
        uniteId: spec.uniteId,
        competence: compQuestion,
        sourceType: 'bac',
      });
    }
    const scorePctEx =
      bilanEx.bareme > 0 ? Math.round((bilanEx.noteObtenue / bilanEx.bareme) * 100) : 0;
    if (estDerniereQuestion && scorePctEx >= 80) {
      cloreErreursParRemediation({
        sourcePrefix: `${sujet.id}:e${exercice.numero}`,
        uniteId: spec.uniteId,
        sourceType: 'bac',
      });
    }
    trackTelemetryEvent('bac_answer', {
      sujetId: sujet.id,
      exercice: exercice.numero,
      questionId: question.id,
      atelier: question.ateliers[0]?.kind ?? 'atelier',
      scorePct: scorePctQuestion,
      attempts: attemptsQuestion,
      competence: compQuestion,
    });

    onScoreAutoChange?.({
      noteObtenue: bilanEx.noteObtenue,
      bareme: bilanEx.bareme,
      plein,
      totalCriteres,
      parQuestion: Object.fromEntries(
        Object.entries(bilanEx.parQuestion).map(([k, v]) => [k, { obtenu: v.obtenu, max: v.max }]),
      ),
    });
  }

  function avancerApresAtelier(res?: ResultatAtelier) {
    sonClic();
    const steps = res?.essaisParElement ?? [1];
    essaisQuestionRef.current = [...essaisQuestionRef.current, ...steps];

    if (aIdx + 1 < question.ateliers.length) {
      setAIdx((v) => v + 1);
      onEtapeChange?.(2);
      return;
    }

    enregistrerScoreQuestion(essaisQuestionRef.current);
    essaisQuestionRef.current = [];

    if (question.pauseMentale) {
      setSousPhase('pause');
      onEtapeChange?.(2);
      return;
    }
    setSousPhase('bareme');
    onEtapeChange?.(estDerniereQuestion ? 3 : 2);
  }

  function allerQuestionSuivante() {
    sonClic();
    if (!estDerniereQuestion) {
      setQIdx((v) => v + 1);
      setAIdx(0);
      essaisQuestionRef.current = [];
      setSousPhase('atelier');
      onEtapeChange?.(2);
    } else {
      setSousPhase('bilan');
      onEtapeChange?.(3);
    }
  }

  const totalEtapesQuestion = question.ateliers.length + 1;
  const numEtapeQuestion = sousPhase === 'atelier' ? aIdx + 1 : totalEtapesQuestion;

  const tiroirCoursModal = tiroirCoursOuvert ? (
    <div
      data-testid="drawer-bridge-cours-20s"
      role="dialog"
      aria-modal="true"
      aria-label="تذكير سريع من الدرس"
      dir="rtl"
      className="studio-modal-backdrop fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setTiroirCoursOuvert(false);
      }}
    >
      <div className="studio-card max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-b-none rounded-t-3xl p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-3">
          <div>
            <p className="text-[11px] font-black text-[var(--studio-emerald)]">تذكير بالدرس · 20 ثانية</p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)]">{rappel20s.titre}</h2>
          </div>
          <button
            type="button"
            aria-label="إغلاق التذكير"
            onClick={() => setTiroirCoursOuvert(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]"
          >
            ×
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">1. الشرط</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.condition} /></p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">2. الآلية</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.mecanisme} /></p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">3. النتيجة</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.resultat} /></p>
          </div>
        </div>

        <button type="button" onClick={() => setTiroirCoursOuvert(false)} className="studio-cta-primary mt-4 w-full text-sm">
          العودة للتمرين ←
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      data-testid="moteur-bac-universel"
      data-sujet={sujet.id}
      data-exo={exercice.numero}
      data-question={question.id}
      data-phase={sousPhase}
      className="space-y-3"
    >
      {sousPhase === 'atelier' && atelier && (
        <section
          data-testid="universel-active-card"
          aria-label={`الخطوة ${nb(numEtapeQuestion)} من ${nb(totalEtapesQuestion)}`}
          className="studio-card space-y-3 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--studio-emerald)]">
              الخطوة <BdiLtr>{nb(numEtapeQuestion)}</BdiLtr> من <BdiLtr>{nb(totalEtapesQuestion)}</BdiLtr>
```

#### Rendu (structure, l.329-519)

```tsx
  return (
    <div
      data-testid="moteur-bac-universel"
      data-sujet={sujet.id}
      data-exo={exercice.numero}
      data-question={question.id}
      data-phase={sousPhase}
      className="space-y-3"
    >
      {sousPhase === 'atelier' && atelier && (
        <section
          data-testid="universel-active-card"
          aria-label={`الخطوة ${nb(numEtapeQuestion)} من ${nb(totalEtapesQuestion)}`}
          className="studio-card space-y-3 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--studio-emerald)]">
              الخطوة <BdiLtr>{nb(numEtapeQuestion)}</BdiLtr> من <BdiLtr>{nb(totalEtapesQuestion)}</BdiLtr>
            </span>
            <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px] font-black">
              <ScientificText text={question.label} />
            </span>
          </div>

          <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            <ScientificText text={atelier.titre} />
          </h2>

          <div className="space-y-1.5">
            <button
              type="button"
              data-testid="btn-hint-start"
              aria-expanded={indiceOuvert}
              onClick={() => {
                sonClic();
                setIndiceOuvert((v) => !v);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-3 py-1 text-[11.5px] font-black text-[#92400e] transition active:scale-[0.98] dark:border-amber-500/55 dark:bg-amber-950/60 dark:text-amber-200"
            >
              <span aria-hidden="true">💡</span>
              <span>من أين أبدأ؟</span>
            </button>
            {indiceOuvert && (
              <p
                role="note"
                data-testid="hint-start-body"
                className="rounded-xl border border-[#f59e0b]/60 bg-[#fef3c7]/75 px-3 py-2 text-xs font-bold leading-relaxed text-[#92400e] dark:border-amber-500/45 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <ScientificText text={atelier.indice} />
              </p>
            )}
          </div>

          {atelier.kind === 'planSchema' && (
            <PlanSchemaBuilder key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'hypothesis' && (
            <HypothesisBuilder key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'causeEffect' && (
            <CauseEffectMatrix key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'clozeGlobal' && (
            <ClozeBankGlobal key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'trier' && (
            <GesteTrier key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'ordonner' && (
            <GesteOrdonner key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
        </section>
      )}

      {sousPhase === 'pause' && (
        <section data-testid="universel-pause-mentale" className="studio-card space-y-4 p-5 text-center">
          <span className="studio-brass-tag inline-block px-2.5 py-0.5 text-[11px] font-black">
            <ScientificText text={question.label} />
          </span>
          <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)]">
            ركّب الجواب في ذهنك أو على ورقتك قبل كشف الحصيلة الرسمية
          </h2>
          <button
            type="button"
            data-testid="btn-reveal-rubric-pause"
            onClick={() => {
              sonClic();
              setSousPhase('bareme');
              onEtapeChange?.(estDerniereQuestion ? 3 : 2);
            }}
            className="studio-cta-primary w-full text-sm"
          >
            <span>اكشف حصيلتك الرسمية</span>
            <span aria-hidden="true">←</span>
          </button>
        </section>
      )}

      {sousPhase === 'bareme' && grilleQuestionCourante && (
        <GrilleCorrection025
          grille={grilleQuestionCourante}
          pointsCoches={{}}
          onBasculerCritere={() => {}}
          lectureSeule
          scoresAuto={scoresAuto}
          variante="microTache"
          nomEpisode={question.label}
          libelleSuivant={estDerniereQuestion ? 'عرض حصيلة التمرين' : 'السؤال التالي'}
          onExerciceSuivant={allerQuestionSuivante}
        />
      )}

      {sousPhase === 'bilan' && (() => {
        // حساب الخطأ الأكثر كلفة في الجلسة لعرض رابط إصلاح واحد ذكي فقط في شاشة الحصيلة النهائية
        const bilanEx = calculerScoreGrilleAntitriche(grille025, scoresAuto);
        let pirePerte = -1;
        let competencePire: CompetenceONEC | 'notion_unite' =
          exercice.numero === 1 ? 'texte' : exercice.numero === 2 ? 'documents' : 'demarche';

        for (const qSpec of spec.questions) {
          const sec = grille025.sections.find((s) => s.partieIndex === qSpec.partieIndex);
          const qG = sec?.questions.find((item) => item.consigneIndex === qSpec.consigneIndex);
          if (!qG) continue;
          const qScore = bilanEx.parQuestion[qG.cle];
          if (!qScore) continue;
          const perte = qScore.max - qScore.obtenu;
          if (perte > pirePerte && perte > 0) {
            pirePerte = perte;
            const compAtelier = qSpec.ateliers[0]?.competence;
            competencePire =
              compAtelier ??
              (exercice.numero === 1 && qSpec.partieIndex === 0 ? 'notion_unite' : competencePire);
          }
        }

        const lienReparation =
          onReparerCibleBoussole && bilanEx.noteObtenue < bilanEx.bareme
            ? reparationBilanEpisodeBac({
                uniteId: spec.uniteId,
                competenceDominante: competencePire,
                noteObtenue: bilanEx.noteObtenue,
                bareme: bilanEx.bareme,
                etat,
              })
            : null;

        return (
          <div className="space-y-3">
            <GrilleCorrection025
              grille={grille025}
              pointsCoches={{}}
              onBasculerCritere={() => {}}
              lectureSeule
              scoresAuto={scoresAuto}
              variante="microTache"
              nomEpisode={nomEpisode}
              onExerciceSuivant={onExerciceSuivant}
              onTerminerAujourdhui={onTerminerAujourdhui}
            />
            {lienReparation && onReparerCibleBoussole && (
              <BandeauBoussole
                variante="bilan"
                titre={lienReparation.titre}
                libelleCta={lienReparation.libelleCta}
                cible={lienReparation.cible}
                onLancerCible={onReparerCibleBoussole}
              />
            )}
            <div className="pt-1 text-center">
              <a
                href={buildSupportReportUrl({
                  screen: 'bac',
                  sujetId: sujet.id,
                  ex: exercice.numero,
                  supportCode: getSupportCode(),
                })}
                data-testid="bac-bilan-report-link"
                className="inline-flex min-h-[36px] items-center justify-center text-[11.5px] font-bold text-[var(--studio-ink-muted)] underline-offset-4 transition hover:text-[var(--studio-emerald)] hover:underline"
              >
                هل لاحظت خطأً علميًا؟ أبلغ عنه
              </a>
            </div>
          </div>
        );
      })()}

      {tiroirCoursModal &&
        (typeof document !== 'undefined' ? createPortal(tiroirCoursModal, document.body) : tiroirCoursModal)}
    </div>
  );
}
```

### C.7 Contrats partagés Bac (verbatim)

#### `src/components/bac/ateliers/types.ts` (152 l.)

```ts
// عقود محرّك الباك الشامل المضادّ للغشّ — 6 ورشات تفاعلية (المواضيع الـ 8: 2023–2026).
import type { CompetenceONEC } from '../../../utils/errorLog';
import type {
  ErreurGestePayload,
  GesteOrdonnerConfig,
  GesteTrierConfig,
} from '../gestes/types';

export type { ErreurGestePayload, GesteOrdonnerConfig, GesteTrierConfig };

export interface ResultatAtelier {
  /** عدد المحاولات لكلّ عنصر/فراغ/خلية مُنجَزة في الورشة (1 = من أول محاولة، 2 = ثانية، 3+ = أخفق) */
  essaisParElement: number[];
}

// ── A. PlanSchemaBuilder (مخطّط وظيفي / تحصيلي مقارن متعدّد الفروع) ───────────
export type TypeFlechePlan = '→' | '+' | '✕';

export interface PlanSchemaNoeud {
  id: string;
  /** نصّ ثابت معروض في الخانة (إن لم تكن فارغة) */
  fixe?: string;
  /** الإجابة الصحيحة (1–3 كلمات قصيرة) إذا كانت الخانة فارغة للملء */
  bonne?: string;
  /** مفتاح السهم الاختياري القابل للنقر قبل هذه العقدة (→ / + / ✕) */
  flecheAttendue?: TypeFlechePlan;
  flecheLabel?: string;
  /** تفعيل المسار المتقطّع الأحمر أسفل هذه العقدة عند تثبيت سهم التثبيط (✕) */
  coupeAval?: boolean;
}

export interface PlanSchemaBranche {
  id: string;
  titre: string;
  ton: 'emerald' | 'rose' | 'amber' | 'sky';
  noeuds: PlanSchemaNoeud[];
}

export interface PlanSchemaConfig {
  kind: 'planSchema';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  entete?: string;
  branches: PlanSchemaBranche[];
  /** 2 إلى 3 شظايا فخّ قصيرة (1–3 كلمات) مع تبرير علمي فوري */
  distracteurs: string[];
  whyAr: Record<string, string>;
  competence: CompetenceONEC;
}

// ── B. HypothesisBuilder (باني فرضية بالكلمات + تحدّي 5 فرضيات) ───────────────
export interface HypotheseDefiItem {
  id: string;
  texte: string;
  valide: boolean;
  whyAr: string;
}

export interface HypothesisConfig {
  kind: 'hypothesis';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  /** الكلمات القصيرة الصحيحة بالترتيب لبناء جملة الفرضية القابلة للاختبار */
  motsJustes: string[];
  /** 6 إلى 8 كلمات فخّ واقعية (مبهمة، خارج الموضوع أو عكسية) بحيث المجموع 16–20 كلمة */
  motsPieges: string[];
  whyPieges: Record<string, string>;
  /** وضع «تحدّي 5 فرضيات» الاختياري: 5 فرضيات متقاربة (1 صحيحة + 4 فخاخ ONEC) */
  defi5: HypotheseDefiItem[];
  competence: CompetenceONEC;
}

// ── C. CauseEffectMatrix (مصفوفة سبب × نتيجة 4×4 = 16 تركيبة) ────────────────
export interface MatrixOption {
  id: string;
  texte: string;
  whyAr?: string;
}

export interface CauseEffectConfig {
  kind: 'causeEffect';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  causes: [MatrixOption, MatrixOption, MatrixOption, MatrixOption];
  effets: [MatrixOption, MatrixOption, MatrixOption, MatrixOption];
  bonneCauseId: string;
  bonEffetId: string;
  whyComboAr?: string;
  competence: CompetenceONEC;
}

// ── D & F. ClozeBankGlobal (بنك مشترك 12–15 كلمة للنصّ العلمي أو تسمية المعالم 1←N) ─
export interface ClozeGlobalConfig {
  kind: 'clozeGlobal';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode: 'texte' | 'legende';
  /** لنصّ علمي: مقاطع النصّ حول الفراغات (length = bonnes.length + 1) */
  segments?: string[];
  /** لتسمية المعالم: قائمة المعالم المرقّمة (1 ← N) */
  reperes?: Array<{ numero: string; description: string }>;
  bonnes: string[];
  distracteurs: string[];
  whyAr: Record<string, string>;
  competence: CompetenceONEC;
}

export type AtelierConfig =
  | PlanSchemaConfig
  | HypothesisConfig
  | CauseEffectConfig
  | ClozeGlobalConfig
  | GesteTrierConfig
  | GesteOrdonnerConfig;

export type TypeQuestionMatrice =
  | 'schema'
  | 'hypothese'
  | 'justification'
  | 'texteScientifique'
  | 'demonstration'
  | 'restitution';

export interface QuestionBacUniversel {
  id: string;
  cle: string;
  partieIndex: number;
  consigneIndex: number;
  label: string;
  points: number;
  typeMatrice: TypeQuestionMatrice;
  pauseMentale: boolean;
  ateliers: AtelierConfig[];
  criteres: Array<{ texte: string; points: 0.25 | 0.5 | 0.75 }>;
  piege: string;
}

export interface ExerciceBacUniversel {
  numero: 1 | 2 | 3;
  uniteId: string;
  questions: QuestionBacUniversel[];
}

export type SujetBacUniversel = Record<1 | 2 | 3, ExerciceBacUniversel>;

```

#### `src/components/bac/gestes/types.ts` (113 l.)

```ts
// عقود محرّك البوصلة الخفيف (3 حركات تفاعلية فقط: فرز · ترتيب · إكمال) — موضوع 2026-1.
import type { CompetenceONEC } from '../../../utils/errorLog';

export interface ErreurGestePayload {
  cleSuffixe: string;
  competence: CompetenceONEC;
  titre: string;
  detail: string;
  piege?: string;
}

export interface GesteTrierItem {
  id: string;
  texte: string;
  colonne: 'a' | 'b';
  whyAr: string;
}

export interface GesteTrierConfig {
  kind: 'trier';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  colA: string;
  colB: string;
  items: GesteTrierItem[];
  competence: CompetenceONEC;
}

export interface GesteOrdonnerItem {
  id: string;
  texte: string;
  whyAr: string;
}

export interface GesteOrdonnerConfig {
  kind: 'ordonner';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode?: 'plan' | 'chaine';
  /** العناصر بالترتيب العلمي الصحيح (1 → N) وتُعرض مبعثرة حتميًّا */
  items: GesteOrdonnerItem[];
  /** شظايا فخّ قصيرة لا تُختار (تعرض whyAr فورًا عند اللمس) */
  distractors?: GesteOrdonnerItem[];
  competence: CompetenceONEC;
}

export interface GesteCompleterTrou {
  id: string;
  /** تسمية المعلم المرقّم على الوثيقة أو رقم الخانة (مثل: المعلم 1) */
  etiquette?: string;
  avant?: string;
  apres?: string;
  bonne: string;
  options: string[];
  /** تبرير علمي من سطر واحد لكلّ مشتّت عند الخطأ */
  whyAr: Record<string, string>;
  poids025?: boolean;
}

export interface GesteCompleterBanque {
  segments: string[];
  bonnes: string[];
  distracteurs: string[];
  whyAr: Record<string, string>;
}

export interface GesteCompleterConfig {
  kind: 'completer';
  id: string;
  titre: string;
  consigne: string;
  indice: string;
  mode: 'texte' | 'legende' | 'phrase';
  trous: GesteCompleterTrou[];
  /** وضع البنك المشترك متعدّد الفراغات في جملة واحدة قصيرة */
  banque?: GesteCompleterBanque;
  competence: CompetenceONEC;
}

export type GesteConfig = GesteTrierConfig | GesteOrdonnerConfig | GesteCompleterConfig;

export function melangerListe<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let h = 11;
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) % 997;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 31 + 17) % 997;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface QuestionPilote2026 {
  id: string;
  partieIndex: number;
  consigneIndex: number;
  label: string;
  points: number;
  /** بطاقة توقّف ذهني قبل كشف السلّم للأسئلة الثقيلة (>= 2 ن) */
  pauseMentale: boolean;
  gestes: GesteConfig[];
}

export interface ExercicePilote2026 {
  numero: 1 | 2 | 3;
  uniteId: string;
  questions: QuestionPilote2026[];
}

```

### C.8 Exemples JSON complets (1 par mécanisme)

> Extraits verbatim des objets de données réels (source : `academie8Min.ts` / `chainesMecanismes.ts` / générateur GPS). Clés : `poches`, `squelette`, `stylo`, `texte`, `correcteur`, `chaine`, `gps`.

#### `poches` (DefiPochesV2)

```json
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
}
```

#### `squelette` (DefiGraphe)

```json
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
}
```

#### `stylo` (DefiEnquete)

```json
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
}
```

#### `texte` (DefiTexteSchemaV2, type texte)

```json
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
}
```

#### `correcteur` (DefiTexteSchemaV2, type correcteur)

```json
{
  "id": "correcteur-oxyfluorfen",
  "unitId": "u6",
  "uniteLabel": "باك 2026 · الموضوع 2 · التمرين 1",
  "requis": "اقرأ هذه الإجابة بعين مصحّح الباك، ثمّ اضغط على أيّ مقطع خاطئ أو ناقص (أو اختر «الورقة سليمة 2/2») وقدّر النقطة.",
  "type": "correcteur",
  "regleOr": "المصحّح الرسمي: غياب سؤال المشكل (−0.50 ن) + خطأ علمي في آلية الأوكسيفلورفين (−0.50 ن).",
  "etapes": [],
  "segmentsCopie": [
    {
      "id": "seg1",
      "texte": "يسمح غشاء التيلاكويد بتركيب ATP، وسنشرح دوره وأثر مبيد الأوكسيفلورفين.",
      "cout": 0.5,
      "explication": "عدم طرح المشكل العلمي بصيغة سؤال (؟) في نهاية المقدّمة (−0.50 ن)"
    },
    {
      "id": "seg2",
      "texte": "تنتقل الإلكترونات عبر السلسلة ويضخّ الناقل T2 البروتونات نحو تجويف التيلاكويد فينشأ تدرّج H⁺.",
      "cout": 0,
      "explication": "مقطع سليم."
    },
    {
      "id": "seg3",
      "texte": "يعطّل مبيد الأوكسيفلورفين إنزيم ATP سنتاز مباشرةً فيمنع فسفرة ADP.",
      "cout": 0.5,
      "explication": "خطأ علمي: المبيد يخرّب الطبقة الفوسفوليبيدية فتتسرّب H⁺ ويزول التدرّج، ولا يثبّط ATP سنتاز مباشرةً (−0.50 ن)"
    },
    {
      "id": "seg4",
      "texte": "خلاصة: سلامة غشاء التيلاكويد شرط أساسي لتركيب ATP.",
      "cout": 0,
      "explication": "مقطع سليم."
    }
  ],
  "notesProposees": [
    0.5,
    1,
    1.5,
    2
  ]
}
```

#### `chaine` (ChaineMecanismeDefi)

```json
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
}
```

#### `gps` (CarteBatailleGps)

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

## (D) Défauts, incohérences et limites (numérotés, avec preuve)

| # | Sévérité | Fichier:ligne | Constat (preuve) |
|---:|---|---|---|
| D1 | Moyen | `MethodeExpressPanel.tsx` l.4, 429, 432 ; `BanqueUnitesPanel.tsx` l.80 ; `Tadarobati.tsx` l.2 | Le compteur affiché annonce **111 défis** (« بنك التحدّيات… (111 تحدّي) », « 10 تحدّيات لكل وحدة (111 تحدّي) ») alors que la banque réelle contient **99 défis** (u1:8,u2:9,u3:10,u4:8,u5:7,u6:7,u7:10,u8:10,u9:10,u10:10,u11:10). |
| D2 | Moyen | `methodoStore.ts` l.18-60, 277-314 ; `MethodeExpressPanel.tsx` l.205-270 | Double système de comptage incohérent : le hub calcule sur `inScope` (défis avec `unitId` ∈ unités apprises, legacy sans `unitId` exclus) + banque ; le store calcule sur totaux legacy figés (`TOTAL_POCHES=10, SQUELETTE=3, STYLO=4, TEXTE_SCHEMA=4, TOTAL_ACADEMIE=21`) et préfixes `poche:/sq:/stylo:/ts:`. Les % hub vs store peuvent diverger. |
| D3 | Moyen | `GpsCopieSheet.tsx` UI l.164 ; `academie8Min.ts` l.906-911 | GPS annonce « (35 حالة) » (7×5) mais `GPS_VERBES_EXIGEANT_DOC = {hallil,sadiq}` rend `sans_doc` invalide pour 2 verbes → 33 combinaisons réellement constructibles. |
| D4 | Élevé | `Module3Poches.tsx` l.138,146 ; `ModuleSquelette3Unites.tsx` l.129,137 ; `ModuleStyloRouge.tsx` l.113,121 ; `ModuleTexteEtSchema.tsx` l.135,143,176-177,184 | `uniteId` codé en dur dans `enregistrerErreurMethodo` : Station 01/02 → `'u3'` ; Station 03 → `'u6'` ; Station 04 correcteur → `'u6'`, texte/schéma → `'u2'` et `competence: defi.type === 'schema' ? 'texte' : 'texte'` (ternaire mort). Les erreurs sont rattachées à la mauvaise unité. |
| D5 | Élevé | `Module3Poches.tsx` l.157 ; `ModuleSquelette3Unites.tsx` l.148 ; `ModuleStyloRouge.tsx` l.132 ; `ModuleTexteEtSchema.tsx` l.195 | `forcerModele()` appelle `incrementerBoucleRevanche(incrementerBoucleRevanche(r, defi.id), defi.id)` (double incrément) dans les 4 stations → la boucle de revanche est consommée 2×. |
| D6 | Moyen | `Module3Poches.tsx` l.181,201,203,215-233 | Fermeture : `cloreErreursSiStationReussie('poches', 100)` appelé en dur (même si score session faible) aux deux branches de fin ; `onTerminer` appelé sans `masteredIds` au chemin non-revanche (l.203) mais avec au chemin revanche (l.183). Boutons finaux non gardés `!modeBanque` (l'écran fin, lui, l'est). |
| D7 | Moyen | `ModuleSquelette3Unites.tsx` l.196,207,217-223,232,270,286 | Double `if (modeBanque) { onTerminer?.(); onExitCustom?.(); return; }` (l.207 puis 217, le second mort) ; `onTerminer` en mode banque sans `masteredIds` ; progression/entête codés `total:3`/`nbDefis={3}` ; `mouleInitial` déclaré (l.41) mais non déstructuré. |
| D8 | Faible | `ModuleSquelette3Unites.tsx` l.147-182 | `forcerModele()` duplique la logique d'attendu (domaine/tendance/valeurs/unité) au lieu de réutiliser `validerStation02`/helpers — risque de dérive. |
| D9 | Moyen | `ModuleStyloRouge.tsx` l.154-179,184-205,227,246 | Garde redondante triple (`l.154,166,176`, la 3ᵉ morte) ; écran fin affiche `pointsSession / 6.00` alors que le max par défi est 2.00 (banque 1 défi → dénominateur faux) ; boutons finaux Bac/suivant non gardés `!modeBanque` ; entête « من 3 » codé en dur ; `FocusShell total: defis.length` (incohérent avec les autres). |
| D10 | Élevé | `ModuleTexteEtSchema.tsx` l.77-78,87,154-192,464-472,495-518 | `toutChoisi` contient `|| true` (l.77) rendant la condition toujours vraie côté correcteur (le vrai garde-fou est `peutValider = noteChoisie !== null`). `SchemaApercu` (l.495-518) est un diagramme atrazine **codé en dur** affiché pour tout défi `type==='schema'`. Le chemin texte/schéma (l.154-192) n'émet **pas** `trackBetaEvent` et ne clôt pas les erreurs (seul le bonus `ts-bonus-finish-btn` clôt à 100%). `ts-copy-complete` dupliqué (l.464 et 472). `setOuverte((i + 1) as 1|2|3)` possible hors bornes. |
| D11 | Moyen | `ModuleTexteEtSchema.tsx` l.39,73,247-269,295,348,361 | `ongletInitial` déclaré dans Props mais jamais déstructuré (prop morte). `modeBanque` calculé (l.73) mais inutilisé sauf écran fin. Progression/entête codés sur 3 même en banque (1 défi). `ts-bac2026-btn` de fin non gardé par `!modeBanque`. `ts-open-gps-btn` n'apparaît que si pas de `onOuvrirBac2026`. Bonus texte hard-codé sur « آلية تركيب البروتين » quel que soit le défi. |
| D12 | Moyen | `DefiChaineMecanismes.tsx` l.86-99,156-182,284-291,190 | `onTerminer` appelé à chaque validation (même échec) et jamais branché par `MethodeExpressPanel` (l.284-291) ; aucune persistance de score, seulement `saveLastResumeState` + `recordMistake` (SRS). Pas de `useOverlayBackGuard`/Escape (composant inline). `pickChain`/`nextChain` utilisent `Math.random()` (non déterministe). `reessayer` ne remet pas `essais` à zéro. Pas de testid. |
| D13 | Faible | `BanqueUnitesPanel.tsx` l.60-71,80,95-99,136-145 | Lancement d'un défi : ne transmet ni `onModuleSuivant`, ni `onOuvrirBac2026`, ni `onOuvrirGps`/Carnet → pas d'enchaînement Bac/GPS depuis la banque. `ideeBac` masquée avant réussite (choix produit). Compteur « 111 » faux (D1). |
| D14 | Faible | `ProgressUnitsPicker.tsx` l.75-153 | Modale non portée en portail (`fixed inset-0 z-[85]`), sans `useOverlayBackGuard`, sans fermeture Échap ni clic fond. `appliquer()` no-op si sélection vide (bouton déjà désactivé). `customIds` non resynchronisé à l'annulation/réouverture. |
| D15 | Moyen | `MethodeExpressPanel.tsx` l.150-178,205-270,293-296 ; `methodoRotation.ts` l.64-66,110-118 | `pickRotatedChallenges().withFallback` ne marque **jamais** `isMethodOnlyFallback: true` (seul le complément hors-scope le fait) → le flag fallback ne remonte pas par cette voie. Le hub affiche `maitrises/totalDispo` sur le scope appris, ce qui masque les défis legacy sans `unitId`. |
| D16 | Faible | `GpsCopieSheet.tsx` l.50-66,31-35 | `enregistrerUtilisationGps()` appelé à chaque changement de verbe (l.57) et de doc (l.65) → 2 incréments par combo. `choisirVerbe` force un doc par défaut (surprise). État `verbeId/docId/coches` conservé entre réouvertures. |
| D17 | Faible | `CarnetPocheMethodo.tsx` l.74-111,206-240,318-320 ; `Tadarobati.tsx` l.640-643 | `ongletInitial` jamais passé par `Tadarobati` → ouverture toujours sur `verbes`. L'état `onglet` non réinitialisé à la réouverture. Onglet « exemples » limité aux 5 `MOULES_BAC_5`. `estPremium` figé à `true` (l.108) → verrou 🔒 mort. Compteur « 18 autres verbes » codé en dur. |
| D18 | Moyen | `Tadarobati.tsx` l.38-75 ; `App.tsx` l.2116-2171 | `Tadarobati` déclare 31 props mais n'en utilise que 16 ; `App.tsx` continue de passer 15 props mortes (legacy) — dette d'interface. |
| D19 | Info | `App.tsx` l.954-971,1425-1432,1651,1668,1737,2114-2250 | Trois surfaces méthode coexistent (`tadarobati` → hub moderne, `manhajia`/`methodo` → ancienne `Methodologie`). Les routes legacy restent accessibles par callbacks internes et peuvent désorienter la maintenance ; la barre basse les masque mais `ongletParent` mappe vers `tadarobati`. |
| D20 | Info | `academie8Min.ts` (plusieurs symboles) | Code/données morts hors consommateurs : `DEFIS_TACHES_METHODO`, `QUIZ_SCHEMAS_3`, `TYPES_SCHEMAS_3`, `CARTES_ANALYSE_INTERPRETATION_60S`, `trouverMoulePourVerbe`, `construireDefiAnalyse60s`, `evaluerChoixTache` ; `MOULES_SQUELETTE_3_UNITES`/`COPIES_STYLO_ROUGE`/`CARTES_3_POCHES`/`QCM_PIEGES_CONSIGNES` non rendus (comptage store seulement). `MOULES_BAC_5` utilisé seulement par le carnet. |
| D21 | Info | `MethodoSessionEngine.ts` / `MethodoFeedback.tsx` | Helpers exportés mais non consommés : `doitMontrerModele`, `bouclesDeRevanche`, `fileRevancheVide`, `titreEnTeteStation` (0 usages) ; `IndiceDefi1` est un no-op (props préfixées `_`). |
| D22 | Faible | `DefiChaineMecanismes.tsx` l.91-99,144-154 | `uniteInitiale` est ignoré quand `chainIdInitiale`/`learnedUnitIds` ne correspondent pas (le hub ne passe que `learnedUnitIds`). `pickChain` filtre sur `learnedIds` mais sans garde vide autre que fallback `CHAINES_MECANISMES[0]`. |

## (E) Captures vérifiées (10 PNG) et statistiques du document

### E.1 Captures (390×844, RTL, `scrollWidth === 390`, 0 erreur console/page/image cassée)

| Nom | Taille (octets) | SHA-256[0:6] | scrollWidth | État capturé |
|---|---:|:---:|---:|---|
| `01-methodo-hub-light.png` | 84953 | `46f23e` | 390 | Hub Clair (onglet المنهجية : 4 stations 0/6, 0/9, 0/9, 0/6 + outils) |
| `02-station01-surlignage.png` | 32330 | `87ab58` | 390 | Station 01 étape 1 : 3 jetons surlignés + compteur « سطّرتَ 3 كلمة » |
| `03-station01-piege-feedback.png` | 51533 | `4cbc63` | 390 | Station 01 étape 2 : copie piégée + choix c1 sélectionné avant validation |
| `04-station02-graphe-accordeon.png` | 52346 | `d06415` | 390 | Station 02 : courbe + accordéon étape 2 ouverte (domaine/tendance choisis) |
| `05-station03-enquete-docs.png` | 57338 | `8142b8` | 390 | Station 03 : étape 1 résolue + doc (ب) affiché, étape 2 ouverte avec choix |
| `06-station04-texte-schema.png` | 74193 | `84a859` | 390 | Station 04 défi texte (texte-albumine) : étapes 1-2 résolues, étape 3 ouverte |
| `07-station04-oeil-correcteur.png` | 70124 | `0d33d5` | 390 | Mode عين المصحّح : seg2/seg4 sélectionnés, note 1/2, bouton مقارنة |
| `08-chaine-mecanismes.png` | 74090 | `41f60f` | 390 | Chaîne mécanismes : 5 cartes dont intrus marqué « دخيل », 2 cartes placées, bouton تحقّق |
| `09-banque-unites.png` | 75413 | `774ced` | 390 | Banque unités : domaines d1/d2/d3, unités u1..u11, défis de u1 |
| `10-gps-copie-sheet.png` | 70502 | `7d710a` | 390 | GPS : verbe « صادق » + doc « شكلين (أ + ب) », battle card + checklist + piège rouge |

*Note de cohérence* : le hub affiche `0/6, 0/9, 0/9, 0/6` (valeur observée sur la capture 01). Ces compteurs reflètent le scope `inScope` (défis avec `unitId` dans les unités apprises) et non les totaux legacy 10/3/4/4 ni le total banque 99.

### E.2 Statistiques du document

- **Taille** : 221768 octets (216.57 Ko)
- **Lignes** : 4731
- **Encodage** : UTF-8 (LF)
- **Arabe (plages U+0600–U+06FF)** : présent (extraits/code verbatim)
- **Fichiers sources modifiés** : aucun (`src/`, `public/`, `tools/`, `scripts/`, `package.json` intacts)
- **Captures** : 10 PNG dans `screenshots/audit-methodo-10/` (dossier ignoré par git)


