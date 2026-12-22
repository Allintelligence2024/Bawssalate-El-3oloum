# PASS 1A — Audit Technique & Runtime (Lecture seule sur `src/` et `public/`)

> **Périmètre :** Scripts statiques (Bun 1.4.4) + tests runtime Playwright headless (Chromium, viewport mobile `390×844`, RTL) sur les **25 fichiers HTML** (`public/lecons/*.html`), les **46 entrées** de `LECONS_PASSIVES`, les **65 fichiers MP3** (`public/audio/lecons/` + `public/audio/mourchid/`) et les **86 illustrations WebP** (`public/lecons/img/`).
> **Règle respectée :** Aucun fichier de `src/` ni de `public/` n'a été modifié.

---

## 1. Synthèse chiffrée (PASS / FAIL)

| Contrôle | Cible | Résultat | Statut | Détail exact |
| --- | ---: | ---: | :---: | --- |
| Couverture `programme.ts` | 58 leçons | 55 `lessonIds` + 1 `prerequis` + 2 `enrichissement` | **INFO** | `TITRES_LECONS` = 58/58 (0 orphelin, 0 manquant) |
| Leçons avec HTML (`LECONS_PASSIVES`) | 58 | **46 / 58** | **INFO** | **12 leçons** sans HTML (voir section 3) |
| Leçons avec MP3 (`AUDIO_LECONS`) | 58 | **55 / 58** | **INFO** | **3 leçons** sans MP3 (1 prérequis + 2 enrichissements, voir section 3) |
| Requêtes HTTP `LECONS_PASSIVES` | 46 | **46 / 46** HTTP `200` | **PASS** | 0 statut ≠ `200` |
| Ancres `#chN` présentes dans le DOM | 46 | **46 / 46** | **PASS** | 0 ancre manquante (`lecon_representation` & `lecon_activite_structure` n'ont pas de `#chN` déclaré) |
| Isolation du 2e chapitre (`#chN`) | 46 | **46 / 46** | **PASS** | 0 cas où 2 chapitres `#chN` sont visibles simultanément dans le DOM |
| Débordement horizontal `scrollWidth > 390 px` | 46 | **0 / 46** | **PASS** | `scrollWidth === 390` sur les 46 vues testées |
| Erreurs JS runtime (`pageErrors`) | 46 | **0 / 46** | **PASS** | 0 exception JS non gérée |
| Erreurs console (`consoleErrors`) | 46 | **10 / 46** | **FAIL** | 5 images `/lecons/schemas/schema_synthese_*.webp` en **404** (impacte 10 entrées `LECONS_PASSIVES`) |
| Images cassées dans les HTML (`naturalWidth === 0`) | 10 `<img>` | **10 / 10** cassées (5 URLs uniques) | **FAIL** | Aucun fichier `*schema_synthese*` présent dans `public/` ou `src/` |
| Simulateurs interactifs (`onclick` hors QCM/nav) | 112 boutons cliqués | **112 OK / 0 KO** | **PASS** | 0 erreur JS, 100 % mutent effectivement le DOM après clic |
| Balises `<` cassées dans le texte HTML | 25 HTML | **2 occurrences** | **FAIL** | `phase16_chapitres_31_32.html:521` et `phase4_chapitres_7_8.html:532` |
| Audios MP3 (disque + existence + taille ≥ 15 Ko) | 65 | **65 / 65** | **PASS** | 55 `lecons` + 10 `mourchid`, 0 manquant, 0 `< 15 Ko`, 0 orphelin |
| Audios MP3 (Playwright HTTP `200`, `audio/mpeg`, `readyState >= 1`, `duration > 5 s`) | 65 | **65 / 65** | **PASS** | Écart max `|duration - dureeSecondes|` = **0,56 s** (0 alerte `> 15 s`, 0 alerte `> 2 s`) |
| Illustrations WebP (`public/lecons/img/`) | 86 | **86 / 86** | **PASS** | 34 legacy + 52 schémas SVT, 0 manquant, 0 orphelin, 86/86 HTTP `200` et `naturalWidth > 0` |
| Cohérence dimensions déclarées WebP | 86 | **0 / 86** exactes | **COHERENCE** | Tous les fichiers WebP réels sont redimensionnés à **780 px max** (ratio conservé, ex. `1200×655` → `780×426`) |
| Contraste clair/sombre (échantillon 5 HTML) | 5 × 2 modes | **Échecs critiques** | **FAIL** | Blocs noirs/vert foncé persistants en clair ; texte blanc sur fond beige (ratio `1.01`) et titre noir sur fond noir (ratio `1.10`) en sombre |

---

## 2. Table complète des 25 HTML (`public/lecons/*.html`)

> **Notes de lecture :**
> - `Débordement 2e chapitre ?` : mesuré au runtime Playwright (`visibleChIds.length > 1`). **Non** sur les 25 fichiers.
> - `Nb simulateurs OK/KO` : nombre de boutons interactifs visibles cliqués par Playwright hors QCM/navigation. Note : sur `phase11_chapitres_21_22.html`, `4` boutons `onclick` sont présents en statique (2 par chapitre), et `2` sont visibles/cliqués pour l'unique entrée référencée (`#ch21`).
> - `Sélecteur Nav interne` : tous les 25 fichiers possèdent `#sommaire.sommaire` (barre sticky `1-1 وضعية`, `1-2 تحليل`, etc.) ; certains possèdent en plus `.tabs-header` / `.tab-btn` / `.struct-tabs`.
> - `Sélecteur QCM` : `.quiz-badge` est présent dans les 25 fichiers.
> - `Sélecteur Texte scientifique` : la classe `.card / .section-title / .step-num` avec mention explicite `النص العلمي` n'apparaît que dans les 3 fichiers `lecon_*.html`.

| Fichier | Ancres | Débordement 2e chapitre ? | Nb simulateurs OK/KO | Overflow >390px | Balises `<` cassées | Img 404 | Sélecteur QCM | Sélecteur Nav interne | Sélecteur TexteSci |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- | --- | --- |
| `lecon_activite_structure.html` | *(aucune)* | Non | 0 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire`, `.tabs-header`, `.tab-btn` | `.card, .section-title, .step-num` |
| `lecon_representation.html` | *(aucune)* | Non | 0 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire`, `.tabs-header`, `.tab-btn` | `.card, .section-title, .step-num` |
| `lecon_transcription.html` | `ch3` | Non | 2 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire`, `.tabs-header`, `.tab-btn` | `.card, .section-title, .step-num` |
| `phase1_chapitres_1_2.html` | `ch1, ch2` | Non | 3 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase2_chapitres_3_4.html` | `ch3, ch4` | Non | 7 / 0 | Non (390) | 0 | **1** | `.quiz-badge` | `#sommaire.sommaire`, `.struct-tabs` | *(absent)* |
| `phase3_chapitres_5_6.html` | `ch5, ch6` | Non | 4 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase4_chapitres_7_8.html` | `ch7, ch8` | Non | 6 / 0 | Non (390) | **1** (L532) | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase5_chapitres_9_10.html` | `ch9, ch10` | Non | 5 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase6_chapitres_11_12.html` | `ch11, ch12` | Non | 6 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase7_chapitres_13_14.html` | `ch13, ch14` | Non | 5 / 0 | Non (390) | 0 | **1** | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase8_chapitres_15_16.html` | `ch15, ch16` | Non | 3 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase9_chapitres_17_18.html` | `ch17, ch18` | Non | 5 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase10_chapitres_19_20.html` | `ch19, ch20` | Non | 5 / 0 | Non (390) | 0 | **1** | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase11_chapitres_21_22.html` | `ch21, ch22` *(ch22 non lié)* | Non | 2 / 0 *(4 stat.)* | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase12_chapitres_23_24.html` | `ch23, ch24` | Non | 6 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase13_chapitres_25_26.html` | `ch25, ch26` | Non | 6 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase14_chapitres_27_28.html` | `ch27, ch28` | Non | 4 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase15_chapitres_29_30.html` | `ch29, ch30` | Non | 5 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase16_chapitres_31_32.html` | `ch31, ch32` | Non | 6 / 0 | Non (390) | **1** (L521) | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase17_chapitres_33_34.html` | `ch33, ch34` | Non | 6 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase18_chapitres_35_36.html` | `ch35, ch36` | Non | 4 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase19_chapitres_37_38.html` | `ch37, ch38` | Non | 5 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase20_chapitres_39_40.html` | `ch39, ch40` | Non | 6 / 0 | Non (390) | 0 | **1** | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase21_chapitres_41_42.html` | `ch41, ch42` | Non | 5 / 0 | Non (390) | 0 | 0 | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |
| `phase22_chapitres_43_44.html` | `ch43, ch44` | Non | 6 / 0 | Non (390) | 0 | **1** | `.quiz-badge` | `#sommaire.sommaire` | *(absent)* |

**Détail des 2 balises `<` non échappées dans le texte HTML :**
- `public/lecons/phase16_chapitres_31_32.html:521` : `سطحية قليلة العمق (< 30 كم)</strong> تتبع خسف الظهرة (`
- `public/lecons/phase4_chapitres_7_8.html:532` : `🔴 وسط حامضي قوي (pH < pH optimum)</button>`

**Détail des 5 images cassées (404) dans les HTML :**
- `public/lecons/phase2_chapitres_3_4.html:786` → `/lecons/schemas/schema_synthese_traduction_U1.webp`
- `public/lecons/phase7_chapitres_13_14.html:786` → `/lecons/schemas/schema_synthese_immunite_U4.webp`
- `public/lecons/phase10_chapitres_19_20.html:768` → `/lecons/schemas/schema_synthese_nerf_U5.webp`
- `public/lecons/phase20_chapitres_39_40.html:758` → `/lecons/schemas/schema_synthese_geologie_U10.webp`
- `public/lecons/phase22_chapitres_43_44.html:780` → `/lecons/schemas/schema_synthese_orogenese_U11.webp`

---

## 3. Les 12 leçons sans HTML, les 3 leçons sans MP3 et l'audit audio

### 3.1. Les 12 leçons sans fichier HTML dans `LECONS_PASSIVES`

| # | ID | Titre (arabe) | Unité | Type |
| ---: | --- | --- | --- | --- |
| 1 | `d1-u1-l1-expression-genique` | تقديم الوحدة: من المورثة إلى البروتين | `u1` (تركيب البروتين) | `lesson` |
| 2 | `amino_acid_behavior` | سلوك الأحماض الأمينية وهجرتها الكهربائية | `u2` (البنية والوظيفة) | `lesson` |
| 3 | `d1-u3-l1-enzyme` | تأثير تركيز الركيزة على سرعة التفاعل | `u3` (النشاط الإنزيمي) | `lesson` |
| 4 | `enzyme_inhibitors` | تثبيط الإنزيمات | `u3` (النشاط الإنزيمي) | `lesson` |
| 5 | `immunity_memory_response` | الاستجابة المناعية الذاكرة | `u4` (الدفاع عن الذات) | `lesson` |
| 6 | `immunity_hiv_aids` | اختيار نمط الاستجابة وفقدان المناعة المكتسبة | `u4` (الدفاع عن الذات) | `lesson` |
| 7 | `prerequis2AS_genetique` | متطلبات سابقة في علم الوراثة | `u4` (الدفاع عن الذات) | `prerequis` |
| 8 | `d2-u6-l1-hill-ruben` | تجربة هيل وروبن (1937 / 1941) | `u6` (التركيب الضوئي) | `lesson` |
| 9 | `d2-u6-l2-jagendorf` | تجربة جاغندورف (1966) | `u6` (التركيب الضوئي) | `lesson` |
| 10 | `d2-u6-l3-calvin` | تجربة كالفن | `u6` (التركيب الضوئي) | `lesson` |
| 11 | `d2-u7-l1-mitchell-racker` | تجربة ميتشل وراكر (1961 / 1974) | `u7` (التنفّس الخلوي وإنتاج ATP) | `lesson` |
| 12 | `d3-u11-l1-migmatite` | المغماتيت وشواهد التقلص | `u11` (البنيات الجيولوجية الناتجة عن النشاط التكتوني) | `lesson` |

### 3.2. Les 3 leçons sans MP3 dans `audioLecons.ts`

| # | ID | Titre (arabe) | Unité | Type |
| ---: | --- | --- | --- | --- |
| 1 | `prerequis2AS_genetique` | متطلبات سابقة في علم الوراثة | `u4` (الدفاع عن الذات) | `prerequis` |
| 2 | `phase22_chapitres_43_44` | دورة الصخور في الطبيعة | `u11` (البنيات الجيولوجية الناتجة عن النشاط التكتوني) | `enrichissement` |
| 3 | `phase22_chapitres_43_44_2` | الموارد الجيولوجية والطاقوية في الجزائر | `u11` (البنيات الجيولوجية الناتجة عن النشاط التكتوني) | `enrichissement` |

### 3.3. Anomalies audio (65 MP3 : 55 `audioLecons` + 10 `audioMourchid`)

- **Fichiers manquants :** `0`
- **Fichiers `< 15 Ko` :** `0`
- **Fichiers `.mp3` orphelins dans `public/audio/` :** `0`
- **Erreurs HTTP / MIME / `readyState` / durée `≤ 5 s` :** `0` (65/65 répondent `200`, `Content-Type: audio/mpeg`, `readyState >= 1`, `duration > 5 s`)
- **Écarts de durée `|realDuration - dureeSecondes| > 15 s` :** `0` (écart maximal observé sur les 65 pistes : **0,56 s** — aucune anomalie même au seuil de `2 s`)

---

## 4. Analyse complète de `src/utils/themeIframe.ts`

### 4.1. Code source intégral

```ts
// جسر توحيد نظام التصميم (Design System Bridge) للإطارات المضمّنة ذات الأصل نفسه (LecteurLecon و AideBoussole).
// يضمن تطابق الخط (Cairo)، الألوان، الوضع الليلي/النهاري، وحجم الخط مع التطبيق الرئيسي دون استثناء.

export interface TokensIframe {
  theme: 'light' | 'dark';
  taillePx: string;
  bg: string;
  paper: string;
  ink: string;
  inkSoft: string;
  mute: string;
  line: string;
  primary: string;
  sageSoft: string;
  honeySoft: string;
  honeyInk: string;
  fontSans: string;
}

const DEFAULTS_LIGHT: TokensIframe = {
  theme: 'light',
  taillePx: '16px',
  bg: '#f6f6ee',
  paper: '#fffef8',
  ink: '#183d31',
  inkSoft: '#4e6557',
  mute: '#5c7367',
  line: '#dfe5d7',
  primary: '#225342',
  sageSoft: '#f3f8ef',
  honeySoft: '#f9f2e3',
  honeyInk: '#79531f',
  fontSans: '"Cairo", "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif',
};

const DEFAULTS_DARK: TokensIframe = {
  theme: 'dark',
  taillePx: '16px',
  bg: '#0a0f0c',
  paper: '#131b16',
  ink: '#f8fafc',
  inkSoft: '#cbd5cd',
  mute: '#9aa39e',
  line: '#23322a',
  primary: '#7fb896',
  sageSoft: '#1a2e22',
  honeySoft: '#2a2418',
  honeyInk: '#f0dcb4',
  fontSans: '"Cairo", "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif',
};

export function construireCssIframe(tokens: TokensIframe): string {
  const estSombre = tokens.theme === 'dark';
  return `
    :root {
      --kunz-bg: ${tokens.bg};
      --kunz-paper: ${tokens.paper};
      --kunz-ink: ${tokens.ink};
      --kunz-ink-soft: ${tokens.inkSoft};
      --kunz-mute: ${tokens.mute};
      --kunz-line: ${tokens.line};
      --kunz-primary: ${tokens.primary};
      --kunz-sage-soft: ${tokens.sageSoft};
      --kunz-honey-soft: ${tokens.honeySoft};
      --kunz-honey-ink: ${tokens.honeyInk};
      --kunz-font: ${tokens.fontSans};
    }
    html {
      font-size: ${tokens.taillePx} !important;
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
    }
    body, button, input, select, textarea, h1, h2, h3, h4, p, li, td, th, span, a {
      font-family: var(--kunz-font) !important;
    }
    body {
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
      line-height: 1.75 !important;
    }
    ${
      estSombre
        ? `
      section, article, main, header, footer, .card, .box, .panel, .atlas-card, .atlas-head, table, blockquote {
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
      }
      p, li, td, th, dd, dt, label {
        color: var(--kunz-ink-soft) !important;
      }
      h1, h2, h3, h4, strong, b {
        color: var(--kunz-ink) !important;
      }
      a {
        color: var(--kunz-primary) !important;
      }
      img, svg {
        background-color: #fbfaf3;
        border-radius: 10px;
      }
    `
        : `
      .card, .box, .panel, .atlas-card {
        background-color: var(--kunz-paper) !important;
        border-color: var(--kunz-line) !important;
        border-radius: 16px !important;
      }
    `
    }
  `;
}

export function lireTokensActuels(): TokensIframe { /* ... */ }
export function synchroniserThemeIframe(doc: Document | null | undefined, cssExtra = ''): void { /* ... */ }
```

### 4.2. Pourquoi des blocs noirs / vert foncé restent illisibles (diagnostic runtime)

1. **En mode CLAIR (5/5 échantillons testés) :** `themeIframe.ts` ne surcharge que `.card, .box, .panel, .atlas-card`. Il laisse intactes les couleurs sombres codées en dur dans les HTML :
   - `#sommaire.sommaire` : `rgb(20, 61, 46)` (vert très foncé) avec texte `rgb(24, 61, 49)`
   - `a#link-ch*-step*` : `rgb(28, 25, 20)` (charbon/noir)
   - `.doc-visual` : `rgb(20, 61, 46)`
   - `.interactive-box` / `.sim-box` : `rgb(28, 25, 20)`
   - `.btn-exp` : `rgb(42, 47, 43)`
   - `.exp-detail-card` : `rgb(20, 61, 46)`
   - Sur `phase1_chapitres_1_2.html`, `strong` hérite `rgb(31, 92, 69)` sur fond `rgb(20, 61, 46)` → **contraste 1,54**.
   - Sur `lecon_transcription.html`, `span.step-num` a `fg == bg == rgb(31, 92, 69)` → **contraste 1,00** ; `#rnaStrand.rna-strand` a `rgb(31, 92, 69)` sur `rgb(28, 25, 20)` → **contraste 2,23**.
2. **En mode SOMBRE (5/5 échantillons testés) :**
   - **Conflit de spécificité sur l'en-tête `.lesson-header` :** Les HTML déclarent `.lesson-header { background: linear-gradient(...) !important; color: #1c1914 !important; }` et `.lesson-header *, .lesson-header h1, ... { color: #1c1914 !important; }` (ex. `phase1_chapitres_1_2.html:403-411`). La règle de `themeIframe.ts` (`header`, `h1`) a une spécificité inférieure (`0,0,1` vs `0,1,1`) → le fond passe à `#0a0f0c` / `#131b16` tandis que le texte reste `#1c1914` → **contraste 1,10 (illisible)**.
   - **Boîtes claires non surchargées :** `themeIframe.ts` force `h1..h4, strong, b { color: #f8fafc !important; }` et `p, li, td, th { color: #cbd5cd !important; }` **sans** réécrire les fonds clairs des conteneurs personnalisés (`.miftah-encadre`, boîtes beige/menthe `rgb(251, 248, 241)`, `rgb(235, 242, 237)`, `rgb(232, 240, 228)`, `rgb(243, 238, 228)`) → **contraste 1,01 à 1,30 (texte blanc sur fond crème)**.

### 4.3. Gestion actuelle de la hauteur et plan d'auto-hauteur sans double scroll

- **Constat :** `themeIframe.ts` ne gère **aucune** hauteur d'iframe. La hauteur est figée dans `src/components/LecteurLecon.tsx:128` via `className="h-[72vh] w-full bg-bg"`, ce qui crée un **double défilement** (page parente + iframe interne).
- **Correctif recommandé (auto-hauteur propre) :**
  1. Ajouter dans `synchroniserThemeIframe()` (ou un utilitaire dédié) une fonction `observerHauteurIframe(iframe)` qui attache un `ResizeObserver` + `MutationObserver` sur `iframe.contentDocument.body` (même origine — déjà autorisée par `sandbox="allow-scripts allow-same-origin"`).
  2. Mettre `iframe.style.height = Math.ceil(doc.documentElement.scrollHeight) + 'px'` et `scrolling="no"` + `overflow-y: hidden` sur le `html`/`body` injecté.
  3. Recalculer à chaque `click` (simulateurs, onglets, accordéons, quiz), `load` d'image, et changement de `data-taille` / `resize`.
  4. Côté thème, cibler explicitement `.lesson-header`, `.lesson-header *`, `.sommaire`, `.sommaire a`, `.doc-visual`, `.interactive-box`, `.sim-box`, `.exp-detail-card`, `.miftah-encadre` et neutraliser les `background: linear-gradient(...) !important` avec une spécificité supérieure (ou utiliser les CSS custom properties partagées dans les 25 HTML).

---

## 5. Liste normalisée des anomalies techniques

| ID | Sévérité | Fichier:ligne | Constat exact | Correctif recommandé |
| --- | --- | --- | --- | --- |
| `1A-01` | `BUG-TECH` | `public/lecons/phase2_chapitres_3_4.html:786` | Image cassée (HTTP `404`, `naturalWidth === 0`) : `/lecons/schemas/schema_synthese_traduction_U1.webp` (impacte `phase2_chapitres_3_4` et `phase2_chapitres_3_4_2`) | Restaurer le WebP manquant dans `public/lecons/schemas/` ou pointer vers l'illustration existante de `public/lecons/img/` |
| `1A-02` | `BUG-TECH` | `public/lecons/phase7_chapitres_13_14.html:786` | Image cassée (HTTP `404`, `naturalWidth === 0`) : `/lecons/schemas/schema_synthese_immunite_U4.webp` (impacte `phase7_chapitres_13_14` et `phase7_chapitres_13_14_2`) | Restaurer le WebP manquant ou mettre à jour la balise `<img>` |
| `1A-03` | `BUG-TECH` | `public/lecons/phase10_chapitres_19_20.html:768` | Image cassée (HTTP `404`, `naturalWidth === 0`) : `/lecons/schemas/schema_synthese_nerf_U5.webp` (impacte `phase10_chapitres_19_20` et `phase10_chapitres_19_20_2`) | Restaurer le WebP manquant ou mettre à jour la balise `<img>` |
| `1A-04` | `BUG-TECH` | `public/lecons/phase20_chapitres_39_40.html:758` | Image cassée (HTTP `404`, `naturalWidth === 0`) : `/lecons/schemas/schema_synthese_geologie_U10.webp` (impacte `phase20_chapitres_39_40` et `phase20_chapitres_39_40_2`) | Restaurer le WebP manquant ou mettre à jour la balise `<img>` |
| `1A-05` | `BUG-TECH` | `public/lecons/phase22_chapitres_43_44.html:780` | Image cassée (HTTP `404`, `naturalWidth === 0`) : `/lecons/schemas/schema_synthese_orogenese_U11.webp` (impacte `phase22_chapitres_43_44` et `phase22_chapitres_43_44_2`) | Restaurer le WebP manquant ou mettre à jour la balise `<img>` |
| `1A-06` | `BUG-TECH` | `public/lecons/phase16_chapitres_31_32.html:521` | Caractère `<` brut non échappé en texte HTML : `(< 30 كم)</strong>` | Remplacer `<` par `&lt;` |
| `1A-07` | `BUG-TECH` | `public/lecons/phase4_chapitres_7_8.html:532` | Caractère `<` brut non échappé en texte HTML : `(pH < pH optimum)</button>` | Remplacer `<` par `&lt;` |
| `1A-08` | `UX-CONTRASTE` | `src/utils/themeIframe.ts:52-104` + `public/lecons/phase1_chapitres_1_2.html:403-411` | Mode sombre : `.lesson-header h1` et `.lesson-breadcrumb` conservent `#1c1914` sur fond `#0a0f0c` (**contraste 1,10**) à cause d'une spécificité CSS supérieure (`0,1,1` vs `0,0,1`) | Rehausser la spécificité des sélecteurs injectés (`.lesson-header, .lesson-header *`) et retirer les `!important` figés dans les 25 HTML |
| `1A-09` | `UX-CONTRASTE` | `src/utils/themeIframe.ts:79-97` | Mode sombre : texte forcé en `#f8fafc` / `#cbd5cd` sur des conteneurs à fond clair non surchargés (`#fbf8f1`, `#ebf2ed`, `#e8f0e4`, `#f3eee4`) → **contraste 1,01 à 1,30** | Surcharger les fonds de toutes les boîtes internes (`.miftah-encadre`, `.conclusion-box`, `.analysis-box`, etc.) en mode sombre ou mapper vers des variables CSS |
| `1A-10` | `UX-CONTRASTE` | `src/utils/themeIframe.ts:98-103` | Mode clair : `#sommaire.sommaire`, `.sommaire a`, `.doc-visual`, `.interactive-box`, `.sim-box`, `.btn-exp`, `.exp-detail-card` restent en vert très foncé/noir (`#143d2e`, `#1c1914`, `#2a2f2b`), et `strong` / `#rnaStrand` chutent à **1,00–2,23** | Unifier la palette claire de ces blocs dans `themeIframe.ts` (ou supprimer leurs couleurs sombres codées en dur) |
| `1A-11` | `UX-CONTRASTE` | `src/components/LecteurLecon.tsx:128` + `src/utils/themeIframe.ts` | Hauteur d'iframe figée à `h-[72vh]` provoquant un double défilement sur mobile `390×844` | Implémenter un redimensionnement dynamique (`ResizeObserver` + `MutationObserver`) et `overflow-y: hidden` dans l'iframe |
| `1A-12` | `COHERENCE` | `src/data/leconsPassives.ts:36` | `phase11_chapitres_21_22_2` pointe vers `#ch21`, laissant `#ch22` présent dans `phase11_chapitres_21_22.html` sans entrée dédiée dans `LECONS_PASSIVES` | Vérifier si `#ch22` doit être relié à une leçon de `programme.ts` ou documenté comme non utilisé |
| `1A-13` | `COHERENCE` | `src/data/illustrationsLegacy.gen.ts` + `src/data/schemasSvt.ts` | Sur les **86/86 WebP**, les dimensions déclarées (`largeur`/`hauteur`, ex. `1200×655`) diffèrent des dimensions réelles sur disque (redimensionnés à **780 px max**, ex. `780×426`, ratio identique) | Mettre à jour `largeur`/`hauteur` depuis les fichiers réels pour éviter tout décalage de métadonnées |
