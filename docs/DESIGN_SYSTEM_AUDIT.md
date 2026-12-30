# Audit Complet du Design System — `بوصلة العلوم`

> **Date de l’audit :** 2026-12-28  
> **Cible mobile :** `390×844` (Android / PWA, `dir="rtl"`, `lang="ar"`)  
> **Périmètre analysé (lecture seule) :** [index.html](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/index.html), [src/index.css](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/src/index.css), [src/styles/studio-theme.css](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/src/styles/studio-theme.css), [src/styles/progress-motion.css](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/src/styles/progress-motion.css), [src/components/flashcards3d/flashcards3d.css](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/src/components/flashcards3d/flashcards3d.css), et composants React dans `src/components/`.  
> **Captures de référence :** [screenshots/design-system-audit/](file:///c:/Users/pc/Desktop/Bawssalate-El-3oloum-main/screenshots/design-system-audit/) (5 écrans clés × Dark & Light = 10 PNG `390×844`).

---

## 1. Palette & Tokens de Couleurs (Dark vs Light)

L’application fonctionne avec **Tailwind CSS v4** (`@import "tailwindcss"`) et un basculement de thème piloté par l’attribut **`data-theme="light" | "dark"`** sur `<html>` (`@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`), persisté dans `localStorage` sous la clé `kunz_theme` (défaut : `'light'`).

On observe **trois espaces de tokens coexistants** :
1. **`--color-*`** (`@theme` dans `src/index.css`) — tokens globaux / héritage legacy.
2. **`--studio-*`** (`src/styles/studio-theme.css`) — nouveau Design System « Serious Study Studio ».
3. **`--fc3d-*`** (`src/components/flashcards3d/flashcards3d.css`) — thème autonome scopé pour les Flashcards 3D.

### 1.1 Fonds, surfaces, bordures et textes

| Rôle sémantique | Token(s) | Mode Clair (`light`) | Mode Sombre (`dark`) |
|---|---|---|---|
| Fond global (canvas) | `--color-canvas` / `--studio-canvas` | `#f6f5f0` | `#081c15` |
| Fond secondaire / muted | `--studio-surface-muted` / `--color-beige-soft` | `#f2f1eb` | `#0b2019` |
| Surface carte / feuille | `--color-surface` / `--studio-surface` | `#ffffff` | `#0f261e` |
| Surface douce teintée | `--color-beige` / `--color-secondary-soft` | `#edf7f2` | `#132f25` |
| Texte principal | `--color-ink` / `--studio-ink` | `#0d2b20` | `#f3f6f4` |
| Texte secondaire / muted | `--color-ink-soft` / `--studio-ink-muted` | `#4b6157` | `#b8ccc2` / `#9bb3a8` |
| Texte discret | `--color-mute` | `#52685e` | `#9bb3a8` |
| Bordure standard | `--color-line` / `--studio-border` | `rgba(13, 43, 32, 0.10)` | `rgba(127, 184, 150, 0.18)` |
| Bordure renforcée | `--studio-border-strong` | `rgba(13, 43, 32, 0.18)` | `rgba(127, 184, 150, 0.28)` |
| Voile modale | `.studio-modal-backdrop` | `rgba(13, 43, 32, 0.72)` | `rgba(4, 15, 11, 0.90)` |
| Fond schémas manuels | `.fond-schema-clair` | `#fbfaf3` (encre `#183d31`) | `#e4ece7` (img `brightness(0.92)`) |

### 1.2 Accents émeraude, sémantique d’erreur/pièges, or / Pass Bac

| Rôle | Token(s) | Mode Clair | Mode Sombre |
|---|---|---|---|
| Accent primaire (CTA) | `--color-primary` / `--gradient-primary` | `#047857` → `#065f46` | `#34d399` (texte) / `#047857`→`#065f46` (bouton) |
| Accent émeraude Studio | `--studio-emerald` / `--studio-emerald-bright` | `#0f6b4e` / `#10b981` | `#10b981` / `#34d399` |
| Soft émeraude | `--color-primary-soft` / `--studio-emerald-soft` | `rgba(16, 185, 129, 0.10)` | `rgba(52, 211, 153, 0.12)` |
| Succès | `--color-success` / `--studio-success-*` | `#047857` / `#065f46` (bg `rgba(16,185,129,0.12)`) | `#34d399` / `#a7f3d0` (bg `rgba(16,185,129,0.16)`) |
| Erreur / Danger (`clay`) | `--color-error` / `--color-clay` | `#dc2626` (bg `#fde8e8`) | `#f87171` (bg `#7f1d1d`) |
| Avertissement | `--color-warning` | `#b91c1c` (bg `#fdecec`) | `#fca5a5` (bg `#7f1d1d`) |
| Danger Studio | `--studio-danger-ink` / `--studio-danger-bg` | `#9f1239` / `rgba(244,63,94,0.10)` | `#fecdd3` / `rgba(244,63,94,0.18)` |
| Laiton / Or / Pass Bac | `--color-gold` / `--color-honey` / `--studio-brass` | `#9e7b1b` / `#7c580f` (bg `rgba(212,175,55,0.12)`) | `#d4af37` / `#e8cb73` (bg `rgba(212,175,55,0.12)`) |
| Hero émeraude sombre | `--studio-hero-bg` | `#0c3527 → #09261c → #071e16` | `#103226 → #0c251c → #081a13` |
| Flashcards 3D fond | `--fc3d-bg-top → --fc3d-bg-bot` | `#f4f1e8 → #e6efea` (albâtre/sauge) | `#050b09 → #0a1814` (obsidienne) |
| Flashcards 3D verso | `--fc3d-verso-bg` | `#fffdf8 → #f5efe2` (ivoire pur) | `#faf7ef → #ebe5d5` (ivoire chaud `#f6f2e7`) |
| Flashcards 3D « Piège / Raté » | `--fc3d-eval-missed-*` | `#d97706 → #b45309` (texte `#fff`) | ambre translucide (texte `#fef3c7`) |

---

## 2. Typographie & Règles RTL / BiDi

- **Police principale chargée (`index.html`) :** `Cairo` via Google Fonts (`500`, `600`, `700`, `800`, `900`).
- **Pile de repli CSS :** `"Cairo", "IBM Plex Sans Arabic", "Segoe UI", "Geeza Pro", Tahoma, sans-serif`.
- **Note `flashcards3d` :** déclare `"Cairo", "Tajawal", var(--font-ui, "Segoe UI"), Tahoma, Arial, sans-serif` (or `Tajawal` n’est **pas** chargé dans `index.html`).
- **Règle RTL stricte :**
  - `<html lang="ar" dir="rtl">` globalement.
  - **Interdiction du `letter-spacing`** positif sur l’arabe (commentaire explicite dans `.eyebrow/.oeil` : casse les ligatures `الحروف المتصلة`).
  - **`tabular-nums` (`.tnum`)** sur les compteurs, XP, minutes, dates, notes et degrés.
- **Isolation BiDi (arabe + termes latins/formules) :**
  - Composant partagé `<BdiLtr>` (`src/components/BdiLtr.tsx`).
  - Renderer scientifique `renderScientificText()` dans `flashcards3d/deckBuilder.tsx` isolant automatiquement `ARNm`, `ADN`, `ARN`, `ATP`, `CO₂`, `H₂O`, `O₂`, `5'→3'`, `Ca2+`, `Cl-`, `pH`, `S-S`, `CMH`, etc. dans `<bdi dir="ltr" class="fc3d-bidi">`.
- **Échelle réelle des tailles repérées dans `src/components/` :**
  - **Titres de section (`.section-title`) :** `1.5rem` (`24px`), `font-weight: 800`, `line-height: 1.25`, `text-wrap: balance`.
  - **Hero `h1`/`h2` :** `26px–30px` (`text-[26px]` / `sm:text-3xl`), `font-weight: 900`.
  - **Corps / cartes :** `13.5px–15px` (`line-height: 1.55–1.7`).
  - **Micro-tailles arbitraires (très fréquentes) :**
    - `text-[11px]` : **505** occurrences
    - `text-[10px]` : **94** occurrences
    - `text-[11.5px]` : **53** occurrences
    - `text-[10.5px]` : **49** occurrences
    - `text-[13px]` : **43** occurrences
    - `text-[12px]` : **28** occurrences
    - `text-[15px]` : **22** occurrences
    - `text-[9.5px]` : **10** occurrences

---

## 3. Surfaces, Rayons, Bordures & Profondeur

### 3.1 Distribution des `border-radius` dans les composants

| Classe / Rayon | Valeur | Occurrences | Usage principal |
|---|---:|---:|---|
| `rounded-xl` | `12px` | **550** | Petites cartes, champs, puces, icônes encadrées |
| `rounded-2xl` | `16px` | **212** | Cartes standard, boutons principaux, bannières |
| `rounded-full` | `9999px` | **194** | Badges, pills, indicateurs, barres de progression |
| `rounded-lg` | `8px` | **155** | Micro-éléments, tags internes, sous-boutons |
| `rounded-3xl` | `24px` | **23** | Héros et modales majeures |
| `.studio-card` (standard) | `1.25rem` (`20px`) | — | Cartes internes et exercices |
| `.studio-card` (4 onglets) | `1.5rem` (`24px`) | — | Unification sur `اليوم`, `الوحدات`, `الباك والمنهجية`, `مستواي` |
| `.fc3d-card-face` | `22px` | — | Cartes 3D recto obsidienne / verso ivoire |

### 3.2 Élévation (`box-shadow` & `backdrop-filter`)

- **Niveau 0 (plat) :** `background: var(--studio-surface-muted)`, filet `1px solid var(--studio-border)`.
- **Niveau 1 (`.studio-card` clair) :** `0 1px 2px rgba(13,43,32,0.04), 0 8px 24px -12px rgba(13,43,32,0.10)`.
- **Niveau 1 (`.studio-card` sombre) :** `0 14px 32px -20px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.04)`.
- **Niveau 2 (`.studio-hero`) :** `0 18px 40px -22px rgba(4,24,17,0.65), inset 0 1px 0 rgba(255,255,255,0.09)` + halo radial supérieur `--studio-hero-sheen`.
- **Niveau 3 (Modales & Glassmorphism) :** `backdrop-filter: blur(10px)` (clair) / `blur(12px)` (sombre) sur `.studio-modal-backdrop`, `blur(8px)` sur `.studio-segment-bar`, `blur(10px)` sur `.fc3d-hud-pill`.

---

## 4. Espacements, Layout Mobile & Navigation

- **Largeur de référence mobile :** `390×844` (`max-w-xl` sur l’accueil, `max-w-3xl` sur les vues d’étude, `max-width: 480px` pour la scène `flashcards3d`).
- **Padding latéral standard :** `px-4` (`16px`), espacement vertical entre blocs `gap-4` / `space-y-3`.
- **Navigation basse (4 onglets principaux dans `App.tsx`) :** `اليوم` (`principal`), `الوحدات` (`masari`), `الباك والمنهجية` (`tadarobati`), `مستواي` (`ana`).
- **Zones tactiles (`min-height` mesurées dans `src/components/`) :**
  - `min-h-[44px]` : **129** occurrences (conforme WCAG / Apple HIG)
  - `min-h-[48px]` : **82** occurrences
  - `min-h-[40px]` : **62** occurrences
  - `min-h-[36px]` : **34** occurrences
  - `min-h-[34px]` : **30** occurrences
  - `min-h-[42px]` : **29** occurrences
  - `min-h-[46px]` : **28** occurrences
  - `min-h-[38px]` : **26** occurrences
  - `min-h-[32px]` : **11** occurrences
- **Safe-area (`env(safe-area-inset-*)`) :** seulement **2 occurrences** dans tout `src/` — très faible couverture pour les téléphones Android à encoche / barre de gestes (hors `viewport-fit=cover` dans `index.html`).

---

## 5. Inventaire des Composants UI Récurrents

- **Boutons :**
  - Primaire unifié : `.studio-cta-primary` / `.btn-primary` / `.progress-cta-emerald` (dégradé `#047857 → #065f46`, `min-height: 46px`, `border-radius: 1rem`, texte `#ffffff`, contraste AA `>= 5.4:1`).
  - Secondaire : `.studio-btn-quiet` / `.btn-secondary` (surface muted ou papier + bordure basse tactile `3.5px` en legacy).
  - Or / Pass Bac : `.btn-gold` / `.btn-hero` (laiton/miel).
  - Ghost : `.btn-ghost`.
  - Pills HUD (`flashcards3d`) : `.fc3d-hud-pill` (`height: 32px`, `rounded-full`).
- **Badges & compteurs :**
  - `.badge`, `.badge-success`, `.badge-primary`, `.badge-gold`, `.studio-brass-tag` (exclusif aux données Bac officielles / Pass Bac).
  - Badges numériques `.tnum` (ex. `masari-memory-due-badge`, `flashcards-traps-badge`).
- **Barres de progression :** `.progress-track` / `.jauge` (`height: 8px`, `rounded-full`), `.progress-liquid-fill` (avec shimmer GPU), `.fc3d-progress-track` (`height: 4px`).
- **Onglets :** `.studio-tabs-bar` (slider animé `240ms` RTL-aware) et onglets segmentés `Masari` (`المسار والوحدات` | `الذاكرة والفخاخ`).
- **Modales & alertes :** `.studio-modal-backdrop` (`z-[98]` pour `ModalPassBac`), boîtes d’alerte `فخّ الامتحان` (ambre chaud), états vides / écrans bilan (`.fc3d-done-card`).
- **Iconographie :** mélange de **`lucide-react`**, d’icônes SVG maison (`UnitScienceIcon`, `Icones.tsx`, `BoussoleMark`) et de glyphes CSS purs (`.studio-chevron`, `.studio-lock-glyph`, `.studio-check-glyph`).

---

## 6. Animations & Micro-interactions

- **Courbe signature :** `cubic-bezier(0.22, 1, 0.36, 1)` (décélération douce studio) et `cubic-bezier(0.34, 1.56, 0.64, 1)` (rebond tactile boutons/onglets).
- **Entrées de cartes :** `studioCardEnter` (`280ms`, `translateY(8px) → 0`, stagger `45ms`) et `progress-fade-up` (`420ms`, stagger `60ms`).
- **Accordéons :** CSS Grid `0fr → 1fr` (`280ms` / `320ms`).
- **Micro-mouvements « مستواي » :** `progress-float` (`4.6s`), `progress-shimmer` (`2.8s`), `progress-cta-shine` (`4.2s`), `progress-orb-pulse` (`2.2s`). Tous désactivés sous `@media (prefers-reduced-motion: reduce)`.
- **Moteur `flashcards3d` (60 fps GPU) :**
  - Rotation orbitale continue (`requestAnimationFrame`), freinage `320ms` (`card_lock`).
  - Perspective cylindrique locale `perspective(650px) rotateY(clamp(-theta * 1.9, -48deg, +48deg))`.
  - Flip « main invisible » `820ms` avec tranche 3D unie (`6` calques `translateZ`), ombre indépendante et bascule 2D nette au repos (`.is-settled-front` / `.is-settled-back`).
  - Chorégraphies séquencées : Setup → Bague (`140ms` + `220ms`), Ouverture carte (`120ms` + `260ms` + `140ms`), Fermeture ivoire sans flash obsidienne (`180ms` glow + `240ms` descente).
  - Haptique hybride (`mechanical` / `silent`) : auto-drift `0 ms`, drag `10 ms` throttlé `>= 50 ms`, `card_lock` & `flip_land` `14 ms`.

---

## 7. Diagnostic Critique — Incohérences & Dettes Visuelles

1. **Fragmentation chromatique majeure (`1 197` hex codés en dur) :**
   - On relève **1 197 occurrences hex** directement dans `src/components/*.tsx`, dont plusieurs verts concurrents (`#1e5a40` ×124, `#1f4a3d` ×80, `#0f766e` ×52, `#173c35` ×24, `#10b981` ×17) et rouges/ambres multiples (`#b91c1c`, `#dc2626`, `#92400e`, `#b45309`, `#d97706`).
   - **Action recommandée :** consolider vers un jeu unique de tokens sémantiques (`--studio-*`) et éliminer les alias redondants (`--color-*` vs `--studio-*`).
2. **Trois systèmes de boutons superposés :**
   - `.btn-primary` / `.btn-secondary` (legacy tactile avec `border-bottom-width: 3.5px`), `.studio-cta-primary` / `.studio-btn-quiet` (moderne plat), et `.progress-cta-emerald` (quasi identique à `.studio-cta-primary`).
   - **Action recommandée :** fusionner `.progress-cta-emerald` et `.btn-primary` sur `.studio-cta-primary`.
3. **Micro-typographie trop petite et arbitraire :**
   - **505** usages de `text-[11px]`, **94** de `text-[10px]`, **49** de `text-[10.5px]` et **10** de `text-[9.5px]` — en dessous du seuil confortable mobile arabe (`12px` minimum recommandé).
   - **Action recommandée :** introduire une échelle typographique typée (`text-xs` min `12px` pour le texte lisible, `11px` strictement réservé aux badges).
4. **Cibles tactiles inférieures à `44px` :**
   - Plus de **190 occurrences** de `min-h-[32px..40px]` dans `src/components/` alors que le standard mobile Android/iOS recommande `>= 44px`.
5. **Couverture `safe-area-inset` très faible (`2` occurrences) :**
   - Risque de chevauchement avec la barre de gestes Android / encoche sur écrans bord-à-bord malgré `viewport-fit=cover`.
6. **Décalage de polices déclarées :**
   - `flashcards3d.css` référence `"Tajawal"` et `src/index.css` référence `"IBM Plex Sans Arabic"`, mais seule **`Cairo`** est réellement chargée dans `index.html`.
7. **Sémantique d’erreur vs avertissement incohérente :**
   - Dans `src/index.css`, `--color-warning` est mappé sur du **rouge** (`#b91c1c`), tandis que les pièges/erreurs `Masari` et `flashcards3d` utilisent de l’**ambre** (`#f59e0b` / `#b45309`).
8. **Respect `prefers-reduced-motion` non généralisé à `flashcards3d` :**
   - `studio-theme.css` et `progress-motion.css` gèrent proprement `prefers-reduced-motion`, mais `flashcards3d.css` n’inclut pas encore de règle dédiée pour réduire la dérive automatique ou les transitions.
