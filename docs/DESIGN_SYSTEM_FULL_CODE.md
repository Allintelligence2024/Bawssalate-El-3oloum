# Export Code Complet du Design System — `بوصلة العلوم`

> **Généré en lecture seule** à partir du dépôt réel (zéro modification de `src/`, `index.html` ou `public/`).  
> **Captures associées :** `screenshots/design-system-audit/` (10 PNG `390×844` Dark & Light conservés intacts).  
> **Règle :** 100 % des fichiers CSS sont inclus **verbatim, sans aucune troncature**.


---

## 1. Configuration, Polices & Thème Global (Code Verbatim Complet)


### `index.html` (26 lignes)

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta name="kunz-build-id" content="__KUNZ_BUILD_ID__">
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#225342" />
    <!-- Thème clair par défaut : la barre système du téléphone suit le papier, pas le noir. -->
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="مراجعة مادة علوم الطبيعة والحياة لشهادة البكالوريا — علوم تجريبية — وفق بروتوكول المراجعة في 6 مراحل" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" href="/icons/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="icon" href="/icons/icon-192.webp" type="image/webp" sizes="192x192" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-180.png" sizes="180x180" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&display=swap" rel="stylesheet" />
    <link rel="mask-icon" href="/icons/favicon-32.png" color="#090F0F" />
    <title>بوصلة العلوم — علوم الطبيعة والحياة</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `vite.config.ts` (226 lignes)

```ts
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

// PWA يدوية: public/manifest.webmanifest + public/sw.js + src/utils/pwa.ts
// لا vite-plugin-pwa (تفادي تعارض الإصدارات)، لا d3/jspdf/motion (تطبيق خفيف 100%).

/** Manifeste versionné des chunks et ressources locales : taille approximative non compressée.
 *  Le worker et le HTML reçoivent le même identifiant après génération du bundle.
 *
 *  Deux niveaux, pour qu'une app « Lite » le reste sur un forfait mobile :
 *   - `statiques` : la COQUILLE. Interface, image de démarrage, icône. Toujours téléchargée.
 *   - `contenu`   : le CONTENU LOURD (leçons HTML pré-rendues, laboratoire Boussole, PDF).
 *                   Jamais téléchargé automatiquement : seulement par le bouton explicite
 *                   de téléchargement hors ligne, qui affiche son poids avant de commencer.
 *
 *  Le découpage est délibéré : sans lui le précache dépassait 8 Mio, dont ~4,2 Mio de
 *  contenu que beaucoup d'élèves n'ouvriront jamais. */
// Les icônes PNG de l'app installée font partie de la coquille : le manifeste les
// annonce, et l'écran d'accueil doit les afficher même hors ligne.
// Hors ligne, on ne garde que ce que l'écran d'accueil utilise vraiment :
// les deux icônes du manifeste. La maskable et l'icône iOS ne servent qu'à
// l'installation (en ligne) et pèseraient 37 ko de plus dans la coquille.
const COQUILLE = [
  'icons/favicon-32.png',
  'manifest.webmanifest',
  'privacy.html',
  'icons/icon-192.webp',
  'icons/icon-512.webp',
  'assets/brand/logo-mark.webp',
  'assets/studio/icons/icon-desk-study.webp',
  'assets/studio/icons/icon-exam-paper.webp',
  'assets/studio/icons/icon-method-compass.webp',
  'assets/studio/icons/icon-lab-flask.webp',
  'assets/studio/icons/icon-mindmap.webp',
  'assets/studio/icons/icon-timer.webp',
  'assets/studio/icons/icon-audio.webp',
  'assets/studio/icons/icon-rescue.webp',
  'assets/progress/domains/domain-1-proteines.webp',
  'assets/progress/domains/domain-2-energie.webp',
  'assets/progress/domains/domain-3-tectonique.webp',
  'assets/progress/icons/icon-compass.webp',
  'assets/progress/icons/icon-flame.webp',
  'assets/progress/icons/icon-shield.webp',
  'assets/progress/icons/icon-trophy.webp',
  'assets/progress/ranks/rank-1-debutant.webp',
  'assets/progress/ranks/rank-2-explorateur.webp',
  'assets/progress/ranks/rank-3-analyste.webp',
  'assets/progress/ranks/rank-4-expert.webp',
  'assets/progress/ranks/rank-5-champion.webp',
];
const CONTENU_FIXE: string[] = [];

function precacheManifest(): Plugin {
  let identifiant = '';
  return {
    name: 'kunz-precache-manifest',
    apply: 'build',
    generateBundle(_options, bundle) {
      // 100 % des chunks JS et CSS produits dans dist/assets/ sont inclus dans `manifeste.assets`
      // afin que l'ensemble des 4 onglets (اليوم، الوحدات، الباك والمنهجية، مستواي) et tous leurs
      // modules/registres React.lazy fonctionnent intégralement hors ligne dès la première visite.
      // Les gros fichiers MP3 (audio/*.mp3) et illustrations restent servis à la demande hors précache.
      const assets = Object.keys(bundle)
        .filter((f) => /^assets\/.+\.(js|css)$/.test(f))
        .sort()
        .map((f) => `/${f}`);
      const statiques = COQUILLE;
      // `public/lecons/img/*.{webp,svg}` reste volontairement hors de `statiques` et de `contenu` :
      // chargement lazy + cache à la volée par le Service Worker (voir public/sw.js).
      const contenuPublic = [...CONTENU_FIXE,
        ...readdirSync('public/lecons').filter(f => f.endsWith('.html')).sort().map(f => `lecons/${f}`)];
      const contenu = [...contenuPublic];
      const octetsDe = (liste: string[]) => liste.reduce((s, f) => s + statSync(join('public', f)).size, 0);
      const octetsDuBundle = (fichiers: Set<string>) => Object.entries(bundle)
        .filter(([f]) => fichiers.has(f)).reduce((s, [, item]) =>
          s + Buffer.byteLength(item.type === 'asset' ? item.source : item.code), 0);
      const inclus = new Set(assets.map((a) => a.replace(/^\//, '')));
      const octetsAssets = octetsDuBundle(inclus);
      const octetsCoquille = octetsDe(statiques) + octetsAssets;
      const octetsContenu = octetsDe(contenuPublic);

      const hash = createHash('sha256').update(assets.join('\n'))
        .update(readFileSync('public/sw.js')).update(readFileSync('index.html'));
      for (const f of [...statiques, ...contenuPublic]) hash.update(f).update(readFileSync(join('public', f)));
      // Phase 2/4 : les visuels (WebP et SVG) ne sont pas précachés, mais leur empreinte
      // participe à la version du cache et leur liste est publiée pour le pack optionnel.
      const images: string[] = [];
      const ajouterVisuels = (dossierPublic: string, prefixeUrl: string, exts: RegExp) => {
        const dir = join('public', dossierPublic);
        if (!existsSync(dir)) return;
        for (const f of readdirSync(dir).filter(x => exts.test(x)).sort()) {
          hash.update(`${dossierPublic}/${f}`).update(readFileSync(join(dir, f)));
          images.push(`${prefixeUrl}/${f}`);
        }
      };
      ajouterVisuels('lecons/img', '/lecons/img', /\.(webp|svg)$/);
      ajouterVisuels('lecons/schemas', '/lecons/schemas', /\.webp$/);
      ajouterVisuels('mindmap/img', '/mindmap/img', /\.(webp|svg)$/);
      ajouterVisuels('assets/units', '/assets/units', /\.webp$/);

      const audios: string[] = [];
      for (const sous of ['lecons', 'mourchid']) {
        const dir = join('public/audio', sous);
        if (!existsSync(dir)) continue;
        for (const f of readdirSync(dir).filter(x => /\.(mp3|opus|ogg|m4a)$/.test(x)).sort()) {
          audios.push(`/audio/${sous}/${f}`);
        }
      }
      const octetsPublicUrls = (urls: string[]) => urls.reduce((s, u) => s + statSync(join('public', u.slice(1))).size, 0);
      const octetsImages = octetsPublicUrls(images);
      const octetsAudio = octetsPublicUrls(audios);

      identifiant = hash.digest('hex').slice(0, 20);
      this.emitFile({ type: 'asset', fileName: 'precache-manifest.json',
        source: JSON.stringify({
          version: identifiant,
          assets,
          statiques: statiques.map(f => `/${f}`),
          contenu: contenu.map(f => `/${f}`),
          images,
          audios,
          octets: octetsCoquille + octetsContenu,
          octetsCoquille,
          octetsContenu,
          octetsImages,
          octetsAudio,
        }, null, 2) });
    },
    writeBundle(options) {
      const dir = options.dir ?? 'dist';
      for (const fichier of ['sw.js', 'index.html']) {
        const chemin = join(dir, fichier);
        writeFileSync(chemin, readFileSync(chemin, 'utf8').replaceAll('__KUNZ_BUILD_ID__', identifiant));
      }
    },
  };
}

function detecterVideosRangs(): Record<string, { mp4?: string; webm?: string }> {
  const dir = join(process.cwd(), 'public/assets/progress/ranks');
  const map: Record<string, { mp4?: string; webm?: string }> = {};
  if (!existsSync(dir)) return map;
  for (const fichier of readdirSync(dir)) {
    const match = /^(rank-\d+-[a-z0-9-]+)\.(mp4|webm)$/i.exec(fichier);
    if (!match) continue;
    const [, id, extRaw] = match;
    const ext = extRaw.toLowerCase() as 'mp4' | 'webm';
    map[id] = { ...(map[id] ?? {}), [ext]: `/assets/progress/ranks/${fichier}` };
  }
  return map;
}

function detecterIconesUnites3D(): Record<string, string> {
  const dir = join(process.cwd(), 'public/assets/units');
  const map: Record<string, string> = {};
  if (!existsSync(dir)) return map;
  for (const fichier of readdirSync(dir)) {
    const match = /^(u(?:[1-9]|1[01]))\.webp$/i.exec(fichier);
    if (!match) continue;
    map[match[1].toLowerCase()] = `/assets/units/${fichier}`;
  }
  return map;
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __PROGRESS_RANK_VIDEOS__: JSON.stringify(detecterVideosRangs()),
    __UNIT_3D_ICONS__: JSON.stringify(detecterIconesUnites3D()),
  },
  plugins: [react(), tailwindcss(), precacheManifest()],
  optimizeDeps: {
    entries: ['index.html'],
    // Pré-bundling en dev de toutes les dépendances utilisées par les écrans lazy
    // afin d'éviter une ré-optimisation en cours de session (504 Outdated Optimize Dep)
    // quand HMR est désactivé dans l'aperçu.
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'zod',
      '@capacitor/core',
      '@capacitor/filesystem',
      '@capacitor/share',
      '@noble/hashes/sha256',
      '@noble/hashes/pbkdf2',
    ],
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: {
      ignored: [
        '**/android/**',
        '**/dist/**',
        '**/public/audio/**',
        '**/public/lecons/**',
        '**/.playwright-cli/**',
        '**/plans/**',
      ],
    },
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Nom stable pour exclure la synchronisation du précache (voir HORS_PRECACHE).
        // Sans cela, le client Supabase sortait sous un nom opaque (`dist-*.js`).
        // Vite 8 (Rolldown) n'accepte que la forme fonction.
        manualChunks: (id: string) => (id.includes('node_modules/@supabase/') ? 'supabase' : undefined),
      },
    },
  },
});
```

### Gestion globale du thème (`kunz_theme` / `data-theme`) — extraits verbatim de `src/App.tsx`


#### Initialisation (`src/App.tsx:558-578`)

```tsx
  // s'ouvre uniquement sur demande (`demandeCompte`). `sessionOuverte` ne sert plus qu'à
  // savoir s'il faut demander le consentement de synchronisation.
  // السمة: داكن أو فاتح — يُحفظ في localStorage
  useEffect(() => {
    if (betaModeEnabled() && betaProfilOk) trackBetaEvent('screen_view', { onglet: onglet ?? '', mode: mode?.type ?? '' }, onglet);
  }, [onglet, mode, betaProfilOk]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    try { return localStorage.getItem('kunz_theme') === 'dark' ? 'dark' : 'light'; }
    catch { signalerEchecStockage(); return 'light'; }
  });

  // Écran de consentement sync (P0.2/P0.8) : après inscription, et aussi pour les comptes
  // existants qui n'ont jamais répondu (anciennes installations où l'envoi était actif par défaut).
  const [afficheConsentement, setAfficheConsentement] = useState<boolean>(
    () => sessionOuverte(etat.compte?.email) && doitDemanderConsentement(etat)
  );

  // اختبار التموضع (P2.1): يُعرض تلقائيًّا مرّة واحدة بعد شاشة الموافقة، قابل للرفض؛ ويُعاد من «أنا»
  const [afficheDiagnostic, setAfficheDiagnostic] = useState(false);
```

#### Application DOM & persistance (`src/App.tsx:750-766`)

```tsx

  // حجم الخط (P3.3): سمة على <html> تُحرّك rem كلّه، وتُنسخ إلى iframes الدروس عند تحميلها
  useEffect(() => {
    document.documentElement.dataset.taille = etat.tailleTexte ?? 'm';
  }, [etat.tailleTexte]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('kunz_theme', theme); } catch { signalerEchecStockage(); }
  }, [theme]);

  // ───────────── الحساب ─────────────

  function onCompteValide(compte: Compte) {
    const memeCompte = etat.compte?.email === compte.email && etat.compte?.jeton === compte.jeton;
    const suivant = memeCompte
      ? { ...etat, compte, modeInvite: false }
```

---

## 2. Tous les Fichiers CSS du Projet (100 % Verbatim, Zéro Troncature)

Fichiers détectés sous `src/` (4) : `src/components/flashcards3d/flashcards3d.css`, `src/index.css`, `src/styles/progress-motion.css`, `src/styles/studio-theme.css`.


### `src/components/flashcards3d/flashcards3d.css` (1681 lignes)

```css
/* ==========================================================================
   بوصلة العلوم — PRODUCTION FLASHCARDS 3D (DARK + LIGHT MODE)
   Port fidèle du moteur V8 validé, 100% scopé sous .fc3d-shell
   ========================================================================== */

.fc3d-shell {
  --fc3d-bg-top: #050b09;
  --fc3d-bg-mid: #081310;
  --fc3d-bg-bot: #0a1814;
  --fc3d-ink: #edf1f2;
  --fc3d-ink-muted: #a7b4b2;
  --fc3d-ink-subtle: rgba(182, 198, 194, 0.78);
  --fc3d-emerald: #10b981;
  --fc3d-emerald-soft: #34d399;
  --fc3d-emerald-dark: #064e3b;
  --fc3d-pill-bg: rgba(11, 22, 18, 0.78);
  --fc3d-pill-border: rgba(196, 209, 206, 0.24);
  --fc3d-panel-bg: linear-gradient(160deg, rgba(16, 30, 25, 0.88) 0%, rgba(8, 17, 14, 0.94) 100%);
  --fc3d-panel-border: rgba(196, 209, 206, 0.22);
  --fc3d-panel-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --fc3d-back-veil: #050b09;
  --fc3d-back-card-bg: #06100d;
  --fc3d-back-card-border: rgba(188, 204, 200, 0.34);
  --fc3d-back-card-top: rgba(167, 243, 208, 0.38);
  --fc3d-card-view-bg: linear-gradient(180deg, rgba(5, 11, 9, 0.98) 0%, rgba(8, 19, 16, 0.98) 52%, rgba(10, 24, 20, 0.99) 100%);
  --fc3d-arc-stroke: #dce7e4;
  --fc3d-arc-sub: #7fa398;
  --fc3d-arc-readout: #edf5f3;
  --fc3d-ring-drop-shadow: none;
  --fc3d-horizon-glow: rgba(16, 185, 129, 0.16);
  --fc3d-vignette: rgba(2, 6, 5, 0.72);
  --fc3d-ivory: #f6f2e7;
  --fc3d-ivory-deep: #ebe5d5;
  --fc3d-verso-bg: linear-gradient(180deg, #faf7ef 0%, #f6f2e7 55%, #ebe5d5 100%);
  --fc3d-verso-border: rgba(130, 148, 143, 0.72);
  --fc3d-verso-shadow: inset 0 0 0 1px rgba(6, 78, 59, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.92);
  --fc3d-eval-knew-bg: linear-gradient(180deg, rgba(16, 185, 129, 0.28) 0%, rgba(6, 78, 59, 0.56) 100%);
  --fc3d-eval-knew-border: rgba(52, 211, 153, 0.72);
  --fc3d-eval-knew-color: #e6fff5;
  --fc3d-eval-missed-bg: linear-gradient(180deg, rgba(245, 158, 11, 0.22) 0%, rgba(120, 53, 15, 0.48) 100%);
  --fc3d-eval-missed-border: rgba(251, 191, 36, 0.6);
  --fc3d-eval-missed-color: #fef3c7;

  /* Compass ring geometry (measured from compass-ring-v1.webp 1024x1024) */
  --fc3d-ring-size: 1000px;
  --fc3d-ring-tilt: 68deg;

  position: fixed;
  inset: 0;
  z-index: 95;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  display: flex;
  justify-content: center;
  background: linear-gradient(180deg, var(--fc3d-bg-top) 0%, var(--fc3d-bg-mid) 52%, var(--fc3d-bg-bot) 100%);
  color: var(--fc3d-ink);
  font-family: "Cairo", "Tajawal", var(--font-ui, "Segoe UI"), Tahoma, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}

/* ==========================================================================
   LIGHT MODE — Balanced Alabaster & Sage Mist (WCAG AA/AAA)
   ========================================================================== */
.fc3d-shell.is-light {
  --fc3d-bg-top: #f4f1e8;
  --fc3d-bg-mid: #edf2ee;
  --fc3d-bg-bot: #e6efea;
  --fc3d-ink: #0b221b;
  --fc3d-ink-muted: #3d574f;
  --fc3d-ink-subtle: #3d574f;
  --fc3d-pill-bg: rgba(255, 255, 255, 0.88);
  --fc3d-pill-border: rgba(16, 120, 86, 0.22);
  --fc3d-panel-bg: rgba(255, 255, 255, 0.86);
  --fc3d-panel-border: rgba(16, 120, 86, 0.2);
  --fc3d-panel-shadow: 0 18px 44px rgba(11, 34, 27, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.95);
  --fc3d-back-veil: #e8efea;
  --fc3d-back-card-bg: #0c261f;
  --fc3d-back-card-border: rgba(188, 206, 201, 0.48);
  --fc3d-back-card-top: rgba(226, 240, 236, 0.65);
  --fc3d-card-view-bg: linear-gradient(180deg, rgba(244, 241, 232, 0.98) 0%, rgba(235, 242, 238, 0.98) 54%, rgba(230, 239, 234, 0.99) 100%);
  --fc3d-arc-stroke: rgba(11, 34, 27, 0.45);
  --fc3d-arc-sub: rgba(11, 34, 27, 0.26);
  --fc3d-arc-readout: #0b221b;
  --fc3d-ring-drop-shadow: drop-shadow(0 28px 34px rgba(11, 34, 27, 0.26));
  --fc3d-horizon-glow: rgba(16, 185, 129, 0.09);
  --fc3d-vignette: rgba(11, 34, 27, 0.06);
  --fc3d-verso-bg: linear-gradient(180deg, #fffdf8 0%, #fcfaf3 60%, #f5efe2 100%);
  --fc3d-verso-border: rgba(11, 34, 27, 0.14);
  --fc3d-verso-shadow: 0 22px 46px rgba(11, 34, 27, 0.14), inset 0 0 0 1px rgba(6, 78, 59, 0.1), inset 0 1px 0 rgba(255, 255, 255, 1);
  --fc3d-eval-knew-bg: linear-gradient(180deg, #059669 0%, #047857 100%);
  --fc3d-eval-knew-border: #047857;
  --fc3d-eval-knew-color: #ffffff;
  --fc3d-eval-missed-bg: linear-gradient(180deg, #d97706 0%, #b45309 100%);
  --fc3d-eval-missed-border: #92400e;
  --fc3d-eval-missed-color: #ffffff;
}

.fc3d-app-frame {
  position: relative;
  width: 100%;
  max-width: 480px;
  height: 100%;
  overflow: hidden;
}

/* ---------------- Ambient Backdrop ---------------- */
.fc3d-ambient-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.fc3d-ambient-horizon {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 520px;
  height: 260px;
  transform: translate(-50%, -50%);
  background: radial-gradient(ellipse at center, var(--fc3d-horizon-glow) 0%, transparent 74%);
  filter: blur(18px);
}

.fc3d-ambient-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 45%, transparent 38%, var(--fc3d-vignette) 100%);
}

/* ---------------- Views ---------------- */
.fc3d-view {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.fc3d-view.is-active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.fc3d-view-setup {
  padding: 18px 18px 24px;
  justify-content: center;
  gap: 18px;
  overflow-y: auto;
  transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 140ms ease-out;
}

.fc3d-view-setup.is-leaving {
  opacity: 0 !important;
  transform: scale(0.97);
  pointer-events: none !important;
}

@keyframes fc3dRingFadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

.fc3d-view-ring.is-entering {
  animation: fc3dRingFadeIn 220ms ease-out both;
}

/* ---------------- Setup View ---------------- */
.fc3d-setup-topbar {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 10;
}

.fc3d-setup-brand {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-top: 28px;
}

.fc3d-brand-emblem {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  filter: drop-shadow(0 6px 18px rgba(16, 185, 129, 0.25));
}

.fc3d-brand-emblem svg {
  width: 100%;
  height: 100%;
}

.fc3d-setup-title {
  margin: 0;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.01em;
  background: linear-gradient(180deg, #ffffff 0%, #c8d3d1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.fc3d-shell.is-light .fc3d-setup-title {
  background: none;
  -webkit-text-fill-color: #0b221b;
  color: #0b221b;
}

.fc3d-setup-subtitle {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--fc3d-ink-muted);
}

.fc3d-setup-panel {
  background: var(--fc3d-panel-bg);
  border: 1px solid var(--fc3d-panel-border);
  border-radius: 22px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: var(--fc3d-panel-shadow);
  backdrop-filter: blur(12px);
}

.fc3d-setup-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fc3d-setup-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.fc3d-setup-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--fc3d-ink);
}

.fc3d-select-all-btn {
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(16, 185, 129, 0.45);
  background: rgba(16, 185, 129, 0.14);
  color: #a7f3d0;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.fc3d-shell.is-light .fc3d-select-all-btn {
  color: #065f46;
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(5, 150, 105, 0.35);
}

.fc3d-unit-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.fc3d-unit-chip {
  height: 40px;
  border-radius: 10px;
  border: 1px solid var(--fc3d-pill-border);
  background: rgba(5, 11, 9, 0.58);
  color: var(--fc3d-ink-muted);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  transition: all 160ms ease;
}

.fc3d-shell.is-light .fc3d-unit-chip {
  background: rgba(255, 255, 255, 0.9);
  color: #3d574f;
  border-color: rgba(11, 34, 27, 0.15);
}

.fc3d-unit-chip.is-selected {
  background: rgba(16, 185, 129, 0.18);
  border-color: rgba(16, 185, 129, 0.72);
  color: #e6fff5;
  box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.25) inset;
}

.fc3d-shell.is-light .fc3d-unit-chip.is-selected {
  background: #059669;
  border-color: #047857;
  color: #ffffff;
  box-shadow: none;
}

.fc3d-unit-chip.is-locked {
  opacity: 0.62;
  border-style: dashed;
}

.fc3d-pack-size-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.fc3d-size-chip {
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--fc3d-pill-border);
  background: rgba(5, 11, 9, 0.62);
  color: var(--fc3d-ink-muted);
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  transition: all 160ms ease;
}

.fc3d-shell.is-light .fc3d-size-chip {
  background: rgba(255, 255, 255, 0.9);
  color: #3d574f;
  border-color: rgba(11, 34, 27, 0.15);
}

.fc3d-size-chip.is-active {
  background: linear-gradient(180deg, rgba(16, 185, 129, 0.26), rgba(6, 78, 59, 0.45));
  border-color: var(--fc3d-emerald);
  color: #ffffff;
}

.fc3d-shell.is-light .fc3d-size-chip.is-active {
  background: #064e3b;
  border-color: #064e3b;
  color: #ffffff;
}

.fc3d-start-btn {
  width: 100%;
  height: 50px;
  border-radius: 14px;
  border: 1px solid rgba(110, 231, 183, 0.48);
  background: linear-gradient(180deg, #10b981 0%, #059669 100%);
  color: #03150e;
  font-family: inherit;
  font-size: 16px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(16, 185, 129, 0.28);
  transition: transform 140ms ease;
}

.fc3d-shell.is-light .fc3d-start-btn {
  color: #ffffff;
  border-color: #047857;
  box-shadow: 0 10px 24px rgba(5, 150, 105, 0.26);
}

.fc3d-start-btn:active {
  transform: scale(0.985);
}

.fc3d-secondary-btn {
  width: 100%;
  height: 44px;
  border-radius: 13px;
  border: 1px solid var(--fc3d-pill-border);
  background: var(--fc3d-pill-bg);
  color: var(--fc3d-ink);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
}

/* ---------------- Shared HUD ---------------- */
.fc3d-hud-top {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 14px 12px 6px;
  transition: opacity 120ms ease-out;
}

.fc3d-hud-left-group {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.fc3d-hud-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 9px;
  border-radius: 999px;
  background: var(--fc3d-pill-bg);
  border: 1px solid var(--fc3d-pill-border);
  color: var(--fc3d-ink);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  backdrop-filter: blur(10px);
}

.fc3d-hud-btn {
  cursor: pointer;
}

.fc3d-hud-btn:active {
  transform: scale(0.96);
}

.fc3d-hud-haptic-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  justify-content: center;
}

.fc3d-hud-haptic-btn.is-mechanical {
  color: #6ee7b7;
  border-color: rgba(16, 185, 129, 0.5);
  background: rgba(16, 185, 129, 0.14);
}

.fc3d-shell.is-light .fc3d-hud-haptic-btn.is-mechanical {
  color: #065f46;
  border-color: rgba(5, 150, 105, 0.4);
  background: rgba(16, 185, 129, 0.16);
}

.fc3d-hud-haptic-btn.is-silent {
  color: var(--fc3d-ink-muted);
  opacity: 0.78;
}

.fc3d-hud-center-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 11px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.45);
  color: #dffcf0;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.fc3d-shell.is-light .fc3d-hud-center-badge {
  color: #064e3b;
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(5, 150, 105, 0.35);
}

.fc3d-hud-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--fc3d-emerald-soft);
  box-shadow: 0 0 8px var(--fc3d-emerald);
}

.fc3d-hud-traps {
  border-color: rgba(245, 158, 11, 0.34);
  gap: 5px;
}

.fc3d-traps-label {
  color: var(--fc3d-ink-muted);
  font-size: 10.5px;
  font-weight: 700;
}

.fc3d-traps-num {
  color: #fcd34d;
  font-weight: 800;
  font-size: 12px;
}

.fc3d-shell.is-light .fc3d-traps-num {
  color: #b45309;
}

/* ---------------- Scene 1: Rotating 3D Compass Ring ---------------- */
.fc3d-view-ring {
  overflow: hidden;
  justify-content: space-between;
}

.fc3d-view-ring.is-preparing-open .fc3d-hud-top,
.fc3d-view-ring.is-preparing-open .fc3d-ring-brand-header,
.fc3d-view-ring.is-preparing-open .fc3d-ring-footer,
.fc3d-view-ring.is-preparing-open .fc3d-center-pointer {
  opacity: 0;
  transition: opacity 120ms ease-out;
}

.fc3d-view-ring.is-preparing-open .fc3d-ring-stage {
  opacity: 0.14;
  filter: blur(6px);
  transition: opacity 260ms ease-out, filter 260ms ease-out;
}

.fc3d-ring-brand-header {
  position: relative;
  z-index: 15;
  text-align: center;
  padding: 48px 16px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  transition: opacity 120ms ease-out;
}

.fc3d-ring-brand-title-row {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.fc3d-ring-brand-icon {
  width: 26px;
  height: 26px;
  filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.28));
}

.fc3d-ring-brand-name {
  font-size: 23px;
  font-weight: 800;
  letter-spacing: 0.015em;
  background: linear-gradient(180deg, #f5f9f8 0%, #c1cecb 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.fc3d-shell.is-light .fc3d-ring-brand-name {
  background: none;
  -webkit-text-fill-color: #0b221b;
  color: #0b221b;
}

.fc3d-ring-brand-sub {
  font-size: 13px;
  font-weight: 600;
  color: var(--fc3d-ink-subtle);
}

.fc3d-ring-stage {
  position: relative;
  flex: 1;
  width: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: pan-y;
  cursor: grab;
  user-select: none;
}

.fc3d-ring-stage:active {
  cursor: grabbing;
}

.fc3d-ring-glow-ellipse {
  position: absolute;
  left: 50%;
  top: 43%;
  width: 500px;
  height: 220px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.06) 48%, transparent 74%);
  filter: blur(20px);
  pointer-events: none;
}

.fc3d-shell.is-light .fc3d-ring-glow-ellipse {
  background: radial-gradient(ellipse at center, rgba(16, 185, 129, 0.14) 0%, transparent 72%);
}

.fc3d-ring-scene {
  position: relative;
  width: 100%;
  height: 100%;
  perspective: 1100px;
  perspective-origin: 50% 34%;
  transform-style: preserve-3d;
  overflow: visible;
}

.fc3d-ring-plane {
  position: absolute;
  left: 50%;
  top: 47%;
  width: var(--fc3d-ring-size);
  height: var(--fc3d-ring-size);
  margin-left: calc(var(--fc3d-ring-size) / -2);
  margin-top: calc(var(--fc3d-ring-size) / -2);
  transform-style: preserve-3d;
  transform: rotateX(var(--fc3d-ring-tilt));
}

.fc3d-ring-inner-mask {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 660px;
  height: 660px;
  margin-left: -330px;
  margin-top: -330px;
  border-radius: 50%;
  transform: translateZ(-1px);
  background: radial-gradient(circle at center, rgba(5, 11, 9, 0.82) 0%, rgba(5, 11, 9, 0.62) 44%, rgba(5, 11, 9, 0.16) 74%, rgba(5, 11, 9, 0) 98%);
  pointer-events: none;
}

.fc3d-shell.is-light .fc3d-ring-inner-mask {
  background: radial-gradient(
    circle at center,
    rgba(235, 241, 237, 0.78) 0%,
    rgba(235, 241, 237, 0.45) 48%,
    rgba(235, 241, 237, 0) 82%
  );
}

.fc3d-ring-image-rotator {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  transform-origin: 50% 50%;
  transform: translateZ(-2px);
  pointer-events: none;
}

.fc3d-ring-asset-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  filter: contrast(1.05) brightness(0.96) var(--fc3d-ring-drop-shadow);
}

/* RTL-immune degree markers (V8 exact fix) */
.fc3d-degree-layer {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  pointer-events: none;
}

.fc3d-deg-marker {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 64px;
  height: 44px;
  margin-left: -32px;
  margin-top: -22px;
  transform-origin: 50% 50%;
  direction: ltr;
  will-change: transform, opacity;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.fc3d-deg-num {
  position: relative;
  display: inline-block;
  width: 100%;
  margin: 0;
  padding: 0;
  text-align: center;
  direction: ltr;
  unicode-bidi: isolate;
  font-variant-numeric: tabular-nums;
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
  color: #ecf3f1;
  letter-spacing: -0.02em;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9), 0 0 12px rgba(16, 185, 129, 0.25);
  white-space: nowrap;
}

.fc3d-deg-marker.is-active .fc3d-deg-num {
  color: #6ee7b7;
  font-size: 31px;
  text-shadow: 0 0 14px rgba(16, 185, 129, 0.85), 0 2px 6px rgba(0, 0, 0, 0.95);
}

.fc3d-deg-amber-dot {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 11px;
  height: 11px;
  margin-left: -5.5px;
  margin-top: -5.5px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fde68a 0%, #f59e0b 65%, #b45309 100%);
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.9);
  border: 1px solid rgba(255, 243, 199, 0.7);
}

/* Contact shadows */
.fc3d-shadow-layer {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  pointer-events: none;
}

.fc3d-orbit-contact-shadow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 162px;
  height: 44px;
  margin-left: -81px;
  margin-top: -22px;
  border-radius: 50%;
  background: radial-gradient(ellipse 46% 32% at 50% 50%, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.36) 45%, rgba(0, 0, 0, 0) 75%);
  will-change: transform, opacity;
  pointer-events: none;
}

/* Orbiting Cards */
.fc3d-card-orbit-layer {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  pointer-events: none;
}

.fc3d-orbit-card-anchor {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 108px;
  height: 150px;
  margin-left: -54px;
  margin-top: -150px;
  transform-origin: 50% 100%;
  transform-style: preserve-3d;
  pointer-events: none;
}

.fc3d-orbit-card {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background:
    radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.14) 0%, rgba(10, 22, 18, 0.99) 68%),
    linear-gradient(155deg, #10231c 0%, #070e0c 100%);
  border: 1.2px solid rgba(208, 220, 217, 0.62);
  border-bottom-color: rgba(16, 26, 23, 0.96);
  box-shadow:
    inset 0 0 0 1px rgba(16, 185, 129, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    inset 0 -10px 16px rgba(0, 0, 0, 0.52),
    0 12px 26px rgba(0, 0, 0, 0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  overflow: hidden;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}

.fc3d-orbit-card::before {
  content: "";
  position: absolute;
  inset: 7px;
  border-radius: 9px;
  border: 1px solid rgba(16, 185, 129, 0.34);
  pointer-events: none;
}

.fc3d-orbit-card::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, rgba(255, 255, 255, 0.11) 0%, transparent 40%, rgba(16, 185, 129, 0.08) 100%);
  pointer-events: none;
}

.fc3d-orbit-card.is-center {
  border-color: rgba(226, 236, 234, 0.85);
  border-bottom-color: rgba(12, 22, 19, 0.98);
  box-shadow:
    inset 0 0 0 1px rgba(16, 185, 129, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.36),
    inset 0 -12px 18px rgba(0, 0, 0, 0.58),
    0 16px 32px rgba(0, 0, 0, 0.85);
}

.fc3d-orbit-card.is-back {
  pointer-events: none;
  opacity: 1 !important;
  background: var(--fc3d-back-card-bg);
  border-color: var(--fc3d-back-card-border);
  border-top: 1px solid var(--fc3d-back-card-top);
  box-shadow:
    inset 0 1px 0 rgba(226, 236, 234, 0.32),
    inset 0 0 0 1px rgba(16, 185, 129, 0.12),
    0 8px 18px rgba(0, 0, 0, 0.65);
}

.fc3d-orbit-card.is-back::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--fc3d-back-veil);
  opacity: var(--veil-opacity, 0);
  pointer-events: none;
  border-radius: 13px;
}

.fc3d-orbit-card-emblem {
  width: 58px;
  height: 58px;
  opacity: 0.92;
  filter: drop-shadow(0 0 12px rgba(16, 185, 129, 0.25));
}

.fc3d-orbit-card.is-back .fc3d-orbit-card-emblem {
  filter: none;
}

.fc3d-orbit-card-emblem svg {
  width: 100%;
  height: 100%;
}

/* Central emerald pointer — cleared cleanly under active digit */
.fc3d-center-pointer {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 25;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  transition: opacity 120ms ease-out;
}

.fc3d-pointer-svg {
  width: 22px;
  height: 28px;
  filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.65));
}

.fc3d-ring-footer {
  position: relative;
  z-index: 20;
  padding: 6px 16px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: opacity 120ms ease-out;
}

.fc3d-ring-hint {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--fc3d-ink-subtle);
}

/* ---------------- Scene 2: Reading + 820ms Flip ---------------- */
.fc3d-view-card {
  padding-bottom: 18px;
  justify-content: space-between;
  background: var(--fc3d-card-view-bg);
}

@keyframes fc3dCardRiseIn {
  0% { opacity: 0; transform: translateY(30px) scale(0.9); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes fc3dArcHeaderIn {
  0% { opacity: 0; transform: translateY(-6px); }
  100% { opacity: 1; transform: translateY(0); }
}

.fc3d-view-card.is-entering .fc3d-card-3d-wrapper {
  animation: fc3dCardRiseIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.fc3d-view-card.is-entering .fc3d-card-top-arc {
  animation: fc3dArcHeaderIn 140ms ease-out 160ms both;
}

.fc3d-view-card.is-closing .fc3d-card-top-arc {
  opacity: 0;
  transition: opacity 120ms ease-out;
}

.fc3d-view-card.is-closing .fc3d-eval-bar {
  opacity: 0 !important;
  pointer-events: none !important;
  transform: translateY(10px);
  transition: opacity 120ms ease-out, transform 120ms ease-out;
}

.fc3d-view-card.is-closing .fc3d-card-3d-wrapper {
  transform: translateY(36px) scale(0.92);
  opacity: 0;
  transition: transform 240ms cubic-bezier(0.4, 0, 0.2, 1), opacity 240ms ease-out;
}

.fc3d-view-card.is-closing .fc3d-card-ground-shadow,
.fc3d-view-card.is-closing .fc3d-card-ring-echo {
  opacity: 0 !important;
  transition: opacity 200ms ease-out;
}

.fc3d-card-top-arc {
  position: relative;
  z-index: 15;
  padding: 0 0 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fc3d-mini-arc-shell {
  position: relative;
  width: 100%;
  height: 64px;
  overflow: hidden;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.fc3d-mini-arc-svg {
  width: 100%;
  height: 64px;
  display: block;
}

.fc3d-arc-deg-readout {
  position: absolute;
  left: 50%;
  top: 29px;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 800;
  color: var(--fc3d-arc-readout);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.fc3d-card-hud-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 14px;
}

.fc3d-progress-track-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.fc3d-progress-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(196, 209, 206, 0.22);
  overflow: hidden;
}

.fc3d-shell.is-light .fc3d-progress-track {
  background: rgba(11, 34, 27, 0.14);
}

.fc3d-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #059669, #34d399);
  border-radius: 999px;
  transition: width 320ms ease;
}

.fc3d-progress-label {
  font-size: 10.5px;
  color: var(--fc3d-ink-muted);
  font-weight: 700;
}

.fc3d-card-ring-echo {
  position: absolute;
  left: 50%;
  top: 56%;
  width: 620px;
  height: 620px;
  margin-left: -310px;
  margin-top: -310px;
  transform: perspective(1000px) rotateX(68deg);
  opacity: 0.14;
  filter: blur(6px) brightness(0.78);
  pointer-events: none;
  z-index: 1;
}

.fc3d-shell.is-light .fc3d-card-ring-echo {
  opacity: 0.1;
  filter: blur(8px);
}

.fc3d-card-ring-echo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.fc3d-card-stage {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 20px 8px;
  perspective: 1400px;
}

.fc3d-card-ground-shadow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 310px;
  height: 454px;
  margin-left: -155px;
  margin-top: -214px;
  border-radius: 26px;
  background: rgba(0, 0, 0, 0.84);
  filter: blur(22px);
  transform: translate3d(0, 24px, -60px) scale(0.95);
  pointer-events: none;
  will-change: transform, opacity, filter;
}

.fc3d-shell.is-light .fc3d-card-ground-shadow {
  background: rgba(11, 34, 27, 0.24);
}

.fc3d-card-3d-wrapper {
  position: relative;
  width: 324px;
  height: 468px;
  max-width: 100%;
  transform-style: preserve-3d;
  cursor: pointer;
  outline: none;
}

.fc3d-card-3d-body {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
}

.fc3d-card-thickness {
  position: absolute;
  inset: 1px;
  border-radius: 21px;
  pointer-events: none;
  backface-visibility: visible;
  background: linear-gradient(180deg, #cfdcd7 0%, #8aa59c 38%, #10b981 55%, #8aa59c 74%, #cfdcd7 100%);
}

.fc3d-card-thickness.l1 { transform: translateZ(2.4px); }
.fc3d-card-thickness.l2 { transform: translateZ(1.4px); }
.fc3d-card-thickness.l3 { transform: translateZ(0.5px); }
.fc3d-card-thickness.l4 { transform: translateZ(-0.5px); }
.fc3d-card-thickness.l5 { transform: translateZ(-1.4px); }
.fc3d-card-thickness.l6 { transform: translateZ(-2.4px); }

.fc3d-card-edge-sheen {
  position: absolute;
  inset: -1px;
  border-radius: 22px;
  transform: translateZ(0px);
  border: 2px solid rgba(236, 245, 243, 0);
  pointer-events: none;
}

.fc3d-card-face {
  position: absolute;
  inset: 0;
  border-radius: 22px;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.fc3d-face-engraving {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.fc3d-face-engraving img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.fc3d-face-sheen {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(118deg, transparent 20%, rgba(255, 255, 255, 0.24) 48%, rgba(167, 243, 208, 0.16) 54%, transparent 76%);
}

/* RECTO — Deep forest emerald signature in both dark & light mode */
.fc3d-card-front {
  transform: translateZ(4px);
  background: radial-gradient(circle at 50% 42%, #10241d 0%, #091410 56%, #050b09 100%);
  border: 1.5px solid rgba(212, 222, 220, 0.58);
  box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.24);
  padding: 22px 22px 20px;
}

.fc3d-shell.is-light .fc3d-card-front {
  background: radial-gradient(circle at 50% 42%, #113128 0%, #0d261f 56%, #091b16 100%);
  border-color: rgba(208, 222, 218, 0.52);
  box-shadow: 0 22px 44px rgba(11, 34, 27, 0.24), inset 0 0 0 1px rgba(52, 211, 153, 0.2);
}

.fc3d-front-inner-frame {
  position: absolute;
  inset: 9px;
  border-radius: 15px;
  border: 1px solid rgba(196, 212, 208, 0.28);
  pointer-events: none;
  z-index: 1;
}

.fc3d-front-inner-frame::before {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 12px;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.fc3d-front-engraving img {
  opacity: 0.28;
  filter: brightness(2.35) saturate(0.28) hue-rotate(95deg) contrast(1.08);
  mix-blend-mode: screen;
}

.fc3d-front-radial-mask {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 50%, rgba(8, 19, 15, 0.86) 0%, rgba(8, 19, 15, 0.56) 44%, rgba(8, 19, 15, 0.04) 84%, rgba(8, 19, 15, 0) 100%);
}

.fc3d-front-top-bar,
.fc3d-front-center-content,
.fc3d-front-bottom-action {
  position: relative;
  z-index: 2;
}

.fc3d-front-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.fc3d-front-unit-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.36);
  color: #a7f3d0;
  font-size: 11px;
  font-weight: 700;
}

.fc3d-front-error-badge {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.22);
  border: 1px solid rgba(251, 191, 36, 0.5);
  color: #fde68a;
  font-size: 10.5px;
  font-weight: 700;
}

.fc3d-front-center-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  text-align: center;
  padding: 12px 6px;
}

.fc3d-front-compass-ornament {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 68%;
  opacity: 0.85;
}

.fc3d-orn-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(16, 185, 129, 0.55), transparent);
}

.fc3d-card-question {
  margin: 0;
  font-size: 19px;
  line-height: 1.66;
  font-weight: 700;
  color: #f3f7f6;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.45);
  overflow-wrap: break-word;
}

.fc3d-bidi {
  unicode-bidi: isolate;
  direction: ltr;
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  font-weight: 700;
}

.fc3d-front-bottom-action {
  display: flex;
  justify-content: center;
}

.fc3d-flip-cue-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(208, 220, 217, 0.34);
  color: #edf1f2;
  font-size: 12.5px;
  font-weight: 700;
}

/* SETTLED 2D RAZOR-SHARP MODES (zero blur at rest) */
.fc3d-card-3d-wrapper.is-settled-front .fc3d-card-3d-body,
.fc3d-card-3d-wrapper.is-settled-back .fc3d-card-3d-body {
  transform-style: flat !important;
  transform: none !important;
}

.fc3d-card-3d-wrapper.is-settled-front .fc3d-card-thickness,
.fc3d-card-3d-wrapper.is-settled-front .fc3d-card-edge-sheen,
.fc3d-card-3d-wrapper.is-settled-back .fc3d-card-thickness,
.fc3d-card-3d-wrapper.is-settled-back .fc3d-card-edge-sheen {
  display: none !important;
}

.fc3d-card-3d-wrapper.is-settled-front .fc3d-card-front {
  transform: none !important;
  backface-visibility: visible !important;
  -webkit-backface-visibility: visible !important;
  display: flex;
}

.fc3d-card-3d-wrapper.is-settled-front .fc3d-card-back {
  display: none !important;
}

.fc3d-card-3d-wrapper.is-settled-back .fc3d-card-back {
  transform: none !important;
  backface-visibility: visible !important;
  -webkit-backface-visibility: visible !important;
  display: flex;
}

.fc3d-card-3d-wrapper.is-settled-back .fc3d-card-front {
  display: none !important;
}

/* VERSO — Scientific Ivory Paper */
.fc3d-card-back {
  transform: translateZ(-4px) rotateY(180deg);
  background: var(--fc3d-verso-bg);
  border: 1.5px solid var(--fc3d-verso-border);
  box-shadow: var(--fc3d-verso-shadow);
  color: #10201b;
}

.fc3d-back-inner-frame {
  position: absolute;
  inset: 9px;
  border-radius: 15px;
  border: 1px solid rgba(16, 110, 82, 0.25);
  pointer-events: none;
  z-index: 1;
}

.fc3d-back-inner-frame::before {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 12px;
  border: 1px solid rgba(180, 148, 86, 0.16);
}

.fc3d-back-engraving img {
  opacity: 0.24;
  mix-blend-mode: multiply;
  filter: sepia(0.32) saturate(0.88) contrast(1.12);
}

.fc3d-back-radial-mask {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 48%, rgba(255, 253, 248, 0.72) 0%, rgba(246, 242, 231, 0.34) 54%, rgba(246, 242, 231, 0) 100%);
}

.fc3d-back-header-band,
.fc3d-back-body,
.fc3d-back-footer-meta {
  position: relative;
  z-index: 2;
}

.fc3d-back-header-band {
  margin: 15px 16px 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #064e3b 0%, #09372b 100%);
  padding: 3px;
  box-shadow: 0 4px 14px rgba(6, 78, 59, 0.2);
}

.fc3d-back-band-inner {
  border-radius: 9px;
  border: 1px solid rgba(212, 224, 219, 0.34);
  padding: 9px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.fc3d-back-band-title {
  font-size: 10.5px;
  font-weight: 700;
  color: #6ee7b7;
}

.fc3d-back-band-term {
  font-size: 15.5px;
  font-weight: 800;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fc3d-back-body {
  flex: 1;
  padding: 12px 18px 8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  overflow-y: auto;
}

.fc3d-back-answer-block {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
}

.fc3d-card-answer {
  margin: 0;
  font-size: 16.5px;
  line-height: 1.66;
  font-weight: 700;
  color: #10201b;
}

.fc3d-card-bullets {
  margin: 0;
  padding: 0 18px 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
}

.fc3d-card-bullets li {
  position: relative;
  font-size: 13px;
  line-height: 1.52;
  font-weight: 600;
  color: #264137;
}

.fc3d-card-bullets li::before {
  content: "";
  position: absolute;
  right: -13px;
  top: 0.62em;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.22);
}

.fc3d-exam-trap-box {
  background: rgba(254, 243, 199, 0.72);
  border: 1px solid rgba(180, 83, 9, 0.34);
  border-right: 3px solid #b45309;
  border-radius: 10px;
  padding: 9px 12px;
}

.fc3d-trap-box-header {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 800;
  color: #9a3412;
  margin-bottom: 3px;
}

.fc3d-trap-box-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.52;
  color: #431407;
  font-weight: 600;
}

.fc3d-back-footer-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 18px 14px;
  font-size: 10.5px;
  color: #42554e;
  border-top: 1px solid rgba(6, 78, 59, 0.12);
  margin: 0 10px;
}

.fc3d-back-tap-hint {
  font-weight: 700;
  color: #065f46;
}

/* Evaluation feedback glows */
.fc3d-card-3d-wrapper.flash-knew .fc3d-card-face {
  box-shadow: 0 0 0 2.5px #10b981, 0 0 36px rgba(16, 185, 129, 0.62);
}

.fc3d-card-3d-wrapper.flash-missed .fc3d-card-face {
  box-shadow: 0 0 0 2.5px #f59e0b, 0 0 32px rgba(245, 158, 11, 0.55);
}

/* Evaluation Bar */
.fc3d-eval-bar {
  position: relative;
  z-index: 20;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 8px 20px 6px;
  opacity: 0;
  transform: translateY(10px);
  pointer-events: none;
  transition: opacity 220ms ease, transform 220ms ease;
}

.fc3d-eval-bar.is-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.fc3d-eval-btn {
  height: 48px;
  border-radius: 14px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 140ms ease;
}

.fc3d-eval-btn:active {
  transform: scale(0.97);
}

.fc3d-eval-knew {
  background: var(--fc3d-eval-knew-bg);
  border: 1px solid var(--fc3d-eval-knew-border);
  color: var(--fc3d-eval-knew-color);
  box-shadow: 0 8px 22px rgba(16, 185, 129, 0.22);
}

.fc3d-eval-missed {
  background: var(--fc3d-eval-missed-bg);
  border: 1px solid var(--fc3d-eval-missed-border);
  color: var(--fc3d-eval-missed-color);
  box-shadow: 0 8px 22px rgba(245, 158, 11, 0.18);
}

/* Completion / Empty Banner */
.fc3d-done-banner {
  position: absolute;
  inset: 0;
  z-index: 40;
  background: rgba(5, 11, 9, 0.86);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.fc3d-shell.is-light .fc3d-done-banner {
  background: rgba(244, 241, 232, 0.88);
}

.fc3d-done-card {
  width: 100%;
  max-width: 320px;
  background: var(--fc3d-panel-bg);
  border: 1px solid rgba(16, 185, 129, 0.42);
  border-radius: 22px;
  padding: 24px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  box-shadow: var(--fc3d-panel-shadow);
}

.fc3d-done-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.2);
  border: 1.5px solid #10b981;
  color: #6ee7b7;
  font-size: 24px;
  font-weight: 800;
  display: grid;
  place-items: center;
}

.fc3d-shell.is-light .fc3d-done-icon {
  color: #065f46;
}

.fc3d-done-card h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
  color: var(--fc3d-ink);
}

.fc3d-done-card p {
  margin: 0 0 6px;
  font-size: 13px;
  color: var(--fc3d-ink-muted);
}

.fc3d-done-stats {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 4px;
}

.fc3d-done-stat {
  border-radius: 12px;
  padding: 8px 10px;
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid var(--fc3d-pill-border);
  font-size: 12px;
  font-weight: 700;
  color: var(--fc3d-ink);
}
```

### `src/index.css` (2581 lignes)

```css
@import "tailwindcss";
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
@import "./styles/progress-motion.css";
@import "./styles/studio-theme.css";

/* ========================================================================
   بوصلة العلوم — نظام تصميم حديث، gamesified، نظيف ومنعش
   ======================================================================== */
@theme {
  /* ── Palette unifiée « مستواي » / studio-* ──────────────────────────────────
     Remappage automatique des écrans legacy (LecteurLecon, ProtocoleRunner,
     GlossaireMoustakchif, ReglagesParcours, CarteHorsLigne) sans réécriture JSX. */
  --color-ink: #0d2b20;
  --color-ink-soft: #4b6157;
  --color-mute: #52685e;
  --color-canvas: #f6f5f0;
  --color-bg: #f6f5f0;
  --color-surface: #ffffff;
  --color-line: rgba(13, 43, 32, 0.1);
  /* Vert émeraude unifié (WCAG AA >= 5.4:1 avec texte blanc #ffffff) */
  --color-primary: #047857;
  --color-primary-hover: #065f46;
  --color-primary-soft: rgba(16, 185, 129, 0.1);
  /* Vert secondaire */
  --color-secondary: #0f6b4e;
  --color-secondary-hover: #065f46;
  --color-secondary-soft: #edf7f2;
  /* Surfaces douces */
  --color-beige: #edf7f2;
  --color-beige-soft: #f2f1eb;
  --color-success: #047857;
  --color-success-soft: rgba(16, 185, 129, 0.12);
  /* Logique : avertissement / erreur → ROUGE */
  --color-warning: #b91c1c;
  --color-warning-soft: #fdecec;
  --color-error: #dc2626;
  --color-error-soft: #fde8e8;
  /* Laiton / Miel académique (contraste AA >= 5.9:1 sur surface claire) */
  --color-gold: #9e7b1b;
  --color-gold-soft: rgba(212, 175, 55, 0.12);
  --color-honey: #9e7b1b;
  --color-honey-ink: #7c580f;
  --color-honey-soft: rgba(212, 175, 55, 0.12);
  --color-honey-line: rgba(180, 140, 32, 0.28);
  --color-cream: #f6f5f0;
  --color-paper: #ffffff;
  --color-on-primary: #ffffff;
  --color-sage: #dff1e8;
  --color-sage-soft: #f2f1eb;
  /* Feuille — accent vif pour jalons et rythme */
  --color-leaf: #10b981;
  --color-leaf-soft: rgba(16, 185, 129, 0.12);
  /* clay → ROUGE (sémantique faute / erreur / destructif) */
  --color-clay: #dc2626;
  --color-clay-soft: #fde8e8;
  --color-forest: #047857;
  --color-forest-deep: #065f46;
  --gradient-primary: linear-gradient(180deg, #047857 0%, #065f46 100%);
  --gradient-success: linear-gradient(180deg, #047857 0%, #065f46 100%);
  --gradient-secondary: linear-gradient(135deg, #0f6b4e 0%, #065f46 100%);
  --gradient-gold: linear-gradient(135deg, #b07d22 0%, #7c580f 100%);
  --gradient-surface: linear-gradient(180deg, #ffffff 0%, #f6f5f0 100%);
  --font-sans: "Cairo", "IBM Plex Sans Arabic", "Segoe UI", "Geeza Pro", Tahoma, sans-serif;
  --font-display: "Cairo", "IBM Plex Sans Arabic", "Segoe UI", "Geeza Pro", Tahoma, sans-serif;
}

[data-theme='dark'] {
  --color-ink: #f3f6f4;
  --color-ink-soft: #b8ccc2;
  --color-mute: #9bb3a8;
  --color-canvas: #081c15;
  --color-bg: #081c15;
  --color-surface: #0f261e;
  --color-line: rgba(127, 184, 150, 0.18);
  --color-primary: #34d399;
  --color-primary-hover: #10b981;
  --color-primary-soft: rgba(52, 211, 153, 0.12);
  --color-secondary: #34d399;
  --color-secondary-hover: #10b981;
  --color-secondary-soft: rgba(52, 211, 153, 0.1);
  --color-beige: #132f25;
  --color-beige-soft: #0b2019;
  --color-success: #34d399;
  --color-success-soft: rgba(16, 185, 129, 0.16);
  --color-warning: #fca5a5;
  --color-warning-soft: #7f1d1d;
  --color-error: #f87171;
  --color-error-soft: #7f1d1d;
  --color-gold: #d4af37;
  --color-gold-soft: rgba(212, 175, 55, 0.12);
  --color-honey: #d4af37;
  --color-honey-ink: #e8cb73;
  --color-honey-soft: rgba(212, 175, 55, 0.12);
  --color-honey-line: rgba(212, 175, 55, 0.28);
  --color-cream: #081c15;
  --color-paper: #0f261e;
  --color-on-primary: #ffffff;
  --color-sage: #5e8f6f;
  --color-sage-soft: #0b2019;
  --color-leaf: #34d399;
  --color-leaf-soft: rgba(52, 211, 153, 0.12);
  /* clay → ROUGE (sémantique faute / erreur / destructif) */
  --color-clay: #f87171;
  --color-clay-soft: #7f1d1d;
  --color-forest: #34d399;
  --color-forest-deep: #0b2019;
  --gradient-primary: linear-gradient(180deg, #047857 0%, #065f46 100%);
  --gradient-success: linear-gradient(180deg, #047857 0%, #065f46 100%);
  --gradient-secondary: linear-gradient(135deg, #0f6b4e 0%, #065f46 100%);
  --gradient-gold: linear-gradient(135deg, #d4af37 0%, #9e7b1b 100%);
  --gradient-surface: linear-gradient(180deg, #0f261e 0%, #081c15 100%);
}

/* En mode sombre : le token forest-deep reste sombre (fonds de pages plein écran),
   mais le TEXTE forest-deep doit rester lisible sur les panneaux sombres. */
[data-theme='dark'] .text-forest-deep { color: #a7f3d0; }

/* États « sélectionné / validé » (bg-sage) : en sombre le fond reste vert moyen
   (#5e8f6f) — un texte clair n'y atteint que 2.4:1. On force un texte foncé,
   comme en mode clair (règles hors-layer : elles priment sur les utilitaires). */
[data-theme='dark'] .bg-sage,
[data-theme='dark'] .bg-sage.text-forest-deep,
[data-theme='dark'] .bg-sage.text-forest,
[data-theme='dark'] .bg-sage .text-forest-deep,
[data-theme='dark'] .bg-sage .text-forest,
[data-theme='dark'] .hover\:bg-sage:hover { color: #081c15; }

/* Illustrations du manuel (WebP) : les schémas sont des recreations à traits noirs
   sur fond blanc. Même en thème sombre, on garde un fond neutre clair AUTOUR de
   l'image (object-contain laisse des bandes visibles) et sous la légende du zoom,
   sinon le texte et les axes du schéma se confondent avec l'arrière-plan sombre.
   Règle hors @layer : elle prime sur les utilitaires Tailwind, y compris en sombre. */
.fond-schema-clair {
  background-color: #fbfaf3;
  color: #183d31;
}
[data-theme='dark'] .fond-schema-clair {
  background-color: #e4ece7;
  color: #183d31;
}
[data-theme='dark'] .fond-schema-clair img {
  filter: brightness(0.92) contrast(1.03);
}

/* ── Maquette 1:1 · الرئيسية (sous .ecran-maquette) ── */
/* — hero « مهمّة اليوم » : dégradé vert, halo feuille, CTA or — */
.ecran-maquette .hero-quest {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  padding: 20px 18px 18px;
  background: linear-gradient(155deg, #0c3527 0%, #09261c 56%, #071e16 100%);
  color: #f3f6f4;
  box-shadow: 0 18px 38px rgba(4, 24, 17, 0.45);
}
[data-theme='dark'] .ecran-maquette .hero-quest {
  background: linear-gradient(155deg, #103226 0%, #0c251c 56%, #081a13 100%);
  color: #f3f6f4;
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.55);
}
.ecran-maquette .hero-quest .leaf-glow {
  position: absolute;
  top: -40px;
  left: -30px;
  width: 170px;
  height: 170px;
  pointer-events: none;
  background: radial-gradient(circle, rgba(126, 194, 74, 0.5), transparent 70%);
}
.ecran-maquette .hero-quest .kicker {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #cde8b8;
}
.ecran-maquette .hero-quest .kicker .ico {
  display: grid;
  place-items: center;
  width: 15px;
  height: 15px;
}
.ecran-maquette .hero-quest h2 {
  margin-top: 6px;
  font-family: var(--font-display);
  font-size: 1.38rem;
  font-weight: 800;
  color: inherit;
}
/* — CTA or du hero — aligné sur la grammaire tactile unifiée (.btn-gold) — */
.btn-hero {
  position: relative;
  z-index: 2;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  margin-top: 16px;
  padding: 12px 20px;
  border: 1.5px solid #d9a43d;
  border-bottom-width: 3.5px;
  border-bottom-color: #9e6d14;
  border-radius: 15px;
  background: linear-gradient(180deg, #f6cc70 0%, #eeb94a 100%);
  color: #2b1e07;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  transition:
    transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1),
    filter 180ms ease,
    box-shadow 180ms ease;
}
.btn-hero::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 255, 255, 0.34) 48%,
    transparent 76%
  );
  transform: translateX(120%);
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
}
.btn-hero:hover {
  filter: brightness(1.03);
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.55);
}
.btn-hero:hover::after {
  transform: translateX(-120%);
}
.btn-hero:active {
  transform: translateY(1.5px) scale(0.99);
  border-bottom-width: 2px;
}
.hero-statut {
  position: relative;
  z-index: 2;
  margin-top: 10px;
  width: 100%;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.14);
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: inherit;
}
/* — barre d'onglets façon maquette : pastille d'icône sur l'onglet actif — */
.onglet-ico {
  display: grid;
  place-items: center;
  width: 30px;
  height: 24px;
  border-radius: 10px;
  transition:
    background-color 200ms ease,
    transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.onglet:active .onglet-ico {
  transform: scale(0.9);
}
.onglet[aria-current='page'] .onglet-ico {
  background: color-mix(in srgb, var(--color-forest) 13%, transparent);
  animation: onglet-pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.onglet[aria-current='page'] .onglet-ico svg {
  width: 17px;
  height: 17px;
}

html, body, #root { min-height: 100%; margin: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-sans);
  color: var(--color-ink);
  background-color: var(--color-canvas);
  background-image:
    radial-gradient(1200px 700px at 100% -5%, rgba(4, 120, 87, 0.05), transparent 60%),
    radial-gradient(900px 600px at -10% 110%, rgba(13, 43, 32, 0.04), transparent 55%);
  background-size: auto, auto;
  background-attachment: fixed;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  overflow-x: clip;
}
[data-theme='dark'] body {
  background-color: var(--color-canvas);
  background-image:
    radial-gradient(1100px 650px at 100% -5%, rgba(16, 185, 129, 0.09), transparent 60%),
    radial-gradient(900px 600px at -10% 110%, rgba(6, 95, 70, 0.1), transparent 55%);
}
#root { position: relative; z-index: 1; min-height: 100dvh; }
h1, h2 { text-wrap: balance; }
::selection { background: var(--color-primary); color: #ffffff; }

/* ========================================================================
   أنماط UI مشتركة (Components) — الجزء الأول
   ======================================================================== */
@layer components {
  /* حقل إدخال مشترك (التسجيل، البحث، ساعة التذكير) — كان مستعملًا بلا تعريف */
  .field {
    width: 100%;
    border: 1px solid var(--color-line);
    border-radius: 14px;
    background: var(--color-paper, #fff);
    color: inherit;
    padding: 0.65rem 0.9rem;
    font: inherit;
    font-size: 0.95rem;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .field:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(47, 93, 71, 0.12);
  }
  [data-theme='dark'] .field {
    background: rgba(255, 255, 255, 0.04);
  }

  /* `.card` = la carte historique de l'app ; elle prend la peau de la maquette
     (même dessin que `.carte` : papier plein, filet 1,5 px, rayon 14 px) pour
     que les écrans profonds encore écrits avec cette classe s'accordent sans
     qu'on touche à 212 endroits. Le survol ne soulève plus la carte : le
     glissement de 2 px faisait « sauter » toute la page au passage de la souris. */
  .font-naskh {
    font-family: var(--font-display);
  }
  .card {
    background: var(--color-paper);
    border: 1.5px solid var(--color-line);
    border-radius: 16px;
    box-shadow: 0 2px 6px -2px rgba(24, 61, 49, 0.06);
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  .card:hover {
    box-shadow: 0 4px 14px -6px rgba(24, 61, 49, 0.14);
  }
  [data-theme='dark'] .card {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  }
  [data-theme='dark'] .card:hover {
    box-shadow: 0 4px 14px -6px rgba(0, 0, 0, 0.55);
  }

  .eyebrow,
  .oeil {
    font-size: 11px;
    font-weight: 800;
    /* pas de letter-spacing : l'application est en arabe et l'espacement
       des lettres casse les ligatures (الحروف المتصلة) */
    letter-spacing: 0;
    color: var(--color-mute);
    line-height: 1.35;
    display: block;
  }
  .eyebrow {
    margin-bottom: 0.35rem;
  }

  /* أرقام جدولية — تمنع اهتزاز الأرقام المتغيّرة (XP، الوقت، العدّادات) */
  .tnum { font-variant-numeric: tabular-nums; }

  .section-title {
    font-family: var(--font-display);
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: var(--color-ink);
    margin: 0 0 1.25rem 0;
    line-height: 1.25;
    text-wrap: balance;
  }

  /* شريحة اختيار / كلمة مفتاحية موحّدة (متاحة في كل الشاشات وليس في الرئيسية فقط) */
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: 12px;
    background: var(--color-paper);
    border: 1.5px solid var(--color-line);
    color: var(--color-ink-soft);
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
  }
  .chip:hover {
    border-color: var(--color-primary);
    color: var(--color-ink);
  }

  /* ── نظام الأزرار الموحّد (نفس الإحساس اللمسي والارتفاع عبر كل الشاشات) ── */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 44px;
    border-radius: 14px;
    padding: 0.7rem 1.35rem;
    font-family: inherit;
    font-weight: 800;
    font-size: 0.875rem;
    line-height: 1.3;
    border: 1.5px solid transparent;
    cursor: pointer;
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease,
      background-color 0.15s ease,
      color 0.15s ease,
      border-color 0.15s ease,
      opacity 0.15s ease;
    position: relative;
  }
  .btn:active:not(:disabled) { transform: translateY(1.5px); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .btn-primary,
  .btn--primaire,
  .btn-success {
    min-height: 46px;
    border-radius: 1rem;
    font-weight: 800;
    background: linear-gradient(180deg, #047857 0%, #065f46 100%);
    color: #ffffff;
    border: 1px solid rgba(167, 243, 208, 0.28);
    box-shadow:
      0 8px 20px -10px rgba(4, 120, 87, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
  }
  .btn-primary:hover:not(:disabled),
  .btn--primaire:hover:not(:disabled),
  .btn-success:hover:not(:disabled) {
    filter: brightness(1.06);
  }
  [data-theme='dark'] .btn-primary,
  [data-theme='dark'] .btn--primaire,
  [data-theme='dark'] .btn-success {
    background: linear-gradient(180deg, #047857 0%, #065f46 100%);
    color: #ffffff;
    border-color: rgba(167, 243, 208, 0.28);
    box-shadow:
      0 10px 24px -10px rgba(0, 0, 0, 0.6),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
  }
  .btn-primary:active:not(:disabled),
  .btn--primaire:active:not(:disabled),
  .btn-success:active:not(:disabled) {
    transform: scale(0.985);
    box-shadow: none;
  }
  .btn-primary:disabled,
  .btn--primaire:disabled,
  .btn-success:disabled {
    background: var(--color-bg);
    border-color: var(--color-line);
    color: var(--color-mute);
    box-shadow: none;
  }

  /* الزرّ الذهبي الموحّد (كان مفقودًا في 8 شاشات) */
  .btn-gold {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 44px;
    border-radius: 14px;
    padding: 0.7rem 1.35rem;
    font-family: inherit;
    font-weight: 800;
    font-size: 0.875rem;
    line-height: 1.3;
    cursor: pointer;
    background: var(--color-honey-soft);
    color: var(--color-honey-ink);
    border: 1.5px solid var(--color-honey-line);
    border-bottom-width: 3.5px;
    border-bottom-color: var(--color-honey);
    transition: transform 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
  }
  .btn-gold:hover:not(:disabled) {
    filter: brightness(0.97);
  }
  .btn-gold:active:not(:disabled) {
    transform: translateY(1.5px);
    border-bottom-width: 2px;
  }
  .btn-gold:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-secondary,
  .btn--secondaire {
    background: var(--color-paper);
    color: var(--color-ink);
    border: 1.5px solid var(--color-line);
    border-bottom-width: 3.5px;
    border-bottom-color: color-mix(in srgb, var(--color-line) 85%, var(--color-ink));
    border-radius: 14px;
    box-shadow: none;
  }
  .btn-secondary:hover:not(:disabled),
  .btn--secondaire:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: var(--color-sage-soft);
  }
  .btn-secondary:active:not(:disabled),
  .btn--secondaire:active:not(:disabled) {
    transform: translateY(1.5px);
    border-bottom-width: 2px;
  }

  .btn-ghost {
    background: transparent;
    color: var(--color-ink-soft);
    border: 1.5px solid var(--color-line);
  }
  .btn-ghost:hover:not(:disabled) {
    background: var(--color-sage-soft);
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border-radius: 10px;
    padding: 0.3rem 0.7rem;
    font-size: 11px;
    font-weight: 800;
  }
  .badge-success { background: var(--color-success-soft); color: var(--color-success); border: 1px solid color-mix(in srgb, var(--color-success) 25%, transparent); }
  .badge-primary { background: var(--color-primary-soft); color: var(--color-primary); border: 1px solid color-mix(in srgb, var(--color-primary) 25%, transparent); }
  .badge-gold { background: var(--color-honey-soft); color: var(--color-honey-ink); border: 1px solid var(--color-honey-line); }

  /* شريط التقدّم الموحّد (.progress-track و .jauge متطابقان تمامًا) */
  .progress-track,
  .jauge {
    width: 100%;
    height: 8px;
    background: var(--color-line);
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill,
  .jauge__r {
    height: 100%;
    background: var(--color-primary);
    border-radius: 999px;
    transition: width 0.4s ease;
  }
  .jauge--or .jauge__r {
    background: var(--color-honey);
  }

  .level-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--gradient-primary);
    color: #ffffff;
    border-radius: 12px;
    padding: 0.5rem 1rem;
    font-weight: 800;
    font-size: 13px;
    box-shadow: 0 4px 15px -4px rgba(47, 93, 71, 0.4);
  }

  .hover-lift {
    transition:
      transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
      box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .hover-lift:hover { transform: translateY(-4px) scale(1.01); }

  .text-gradient {
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .app-brand {
    font-family: var(--font-display);
    font-weight: 900;
    font-size: 1.5rem;
    letter-spacing: -0.03em;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  [data-theme='dark'] .app-brand,
  [data-theme='dark'] .text-gradient {
    background: linear-gradient(135deg, #bfe8d0 0%, #7fb896 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .pulse-soft { animation: pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
  @keyframes pulseSoft {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }

  * { scrollbar-width: thin; }
  *::-webkit-scrollbar { width: 6px; height: 6px; }
  *::-webkit-scrollbar-track { background: transparent; }
  *::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 999px;
  }
  [data-theme='dark'] *::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); }

  /* ══════════════════════════════════════════════════════════════════════════
     الطبقة الموحّدة الإضافية (تعمل بانسجام تام مع .card و .btn أعلاه)
     ══════════════════════════════════════════════════════════════════════════ */

  /* — Texte — */
  .titre-1 {
    font-family: var(--font-display);
    font-size: 27px;
    line-height: 1.25;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: var(--color-ink);
  }
  .petit { font-size: 13.5px; line-height: 1.65; color: var(--color-ink-soft); }
  .petit.doux { color: var(--color-mute); }

  /* — Carte (متطابقة تمامًا مع .card) — */
  .carte {
    border-radius: 16px;
    border: 1.5px solid var(--color-line);
    background: var(--color-paper);
    padding: 14px;
    box-shadow: 0 2px 6px -2px rgba(24, 61, 49, 0.06);
  }
  [data-theme='dark'] .carte {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  }
  .carte__tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .carte__titre {
    font-family: var(--font-display);
    font-size: 15.5px;
    font-weight: 800;
    color: var(--color-ink);
    line-height: 1.3;
  }
  .carte__ligne {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .carte__texte { min-width: 0; }

  /* — Badge — */
  .mention {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: none;
    padding: 3px 9px;
    border-radius: 10px;
    border: 1px solid var(--color-line);
    background: var(--color-sage-soft);
    color: var(--color-ink-soft);
    font-size: 11px;
    font-weight: 800;
    line-height: 1.4;
    white-space: nowrap;
  }
  .mention--or {
    border-color: var(--color-honey-line);
    background: var(--color-honey-soft);
    color: var(--color-honey-ink);
  }
  .mention--vert {
    border-color: var(--color-line);
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  /* — Rangée — */
  .rangee { display: flex; align-items: center; gap: 8px; }
  .rangee--entre { justify-content: space-between; }
  .rangee--centre { justify-content: center; }
  .rangee--galerie { flex-wrap: wrap; gap: 8px; }

  /* — Pastille d'état — */
  .puce {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: var(--color-bg);
    font-size: 11px;
    font-weight: 700;
    color: var(--color-mute);
  }

  /* — زرّ مصغّر موحّد مع نفس الإحساس اللمسي لـ .btn-secondary — */
  .btn-mini {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    min-height: 40px;
    padding: 0 14px;
    border-radius: 12px;
    border: 1.5px solid var(--color-line);
    border-bottom-width: 3px;
    background: var(--color-paper);
    color: var(--color-ink);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }
  .btn-mini:hover:not(:disabled) {
    background: var(--color-sage-soft);
    border-color: var(--color-primary);
    color: var(--color-primary);
  }
  .btn-mini:active:not(:disabled) { transform: translateY(1px); border-bottom-width: 2px; }
  .btn-mini:disabled { opacity: 0.5; cursor: not-allowed; }

  /* — Filet — */
  .filet { height: 1px; background: var(--color-line); border: 0; margin: 10px 0; }

  /* — Barre d'onglets (bas de l'écran) — alignée sur les surfaces مستواي — */
  .onglets {
    display: flex;
    align-items: stretch;
    border-top: 1px solid var(--color-line);
    background: rgba(255, 255, 255, 0.96);
    padding: 4px 4px calc(4px + env(safe-area-inset-bottom, 0px));
  }
  [data-theme='dark'] .onglets {
    background: rgba(15, 38, 30, 0.96);
    border-top-color: rgba(127, 184, 150, 0.18);
  }
  .onglet {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-height: 54px;
    padding: 4px 2px;
    border-radius: 12px;
    color: var(--color-mute);
    font-size: 10px;
    line-height: 1.2;
    text-align: center;
    font-weight: 700;
    position: relative;
    transition: color 160ms ease, background-color 160ms ease;
  }
  .onglet[aria-current='page'] {
    color: var(--color-primary);
    background: var(--color-primary-soft);
  }
  .onglet[aria-current='page']::before {
    content: '';
    position: absolute;
    inset-block-start: 0;
    inset-inline: 26%;
    height: 3px;
    border-radius: 999px;
    background: var(--color-gold);
  }
  .onglet:active { transform: scale(0.98); }

  /* — Fiche A4 imprimable (« ملفّي ») — */
  .fiche-a4 {
    width: 100%;
    border: 1px solid var(--color-line);
    border-radius: 4px;
  }

  /* — Focus accessible unifié — */
  :is(button, a, input, select, textarea, summary, [role='tab'], [role='button']):focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
  [tabindex='-1']:focus,
  [tabindex='-1']:focus-visible { outline: none; }
}

/* — Desktop (≥ 1024px) : rail latéral fixe façon Duolingo Web (hors @layer pour primer sur inset-x-0) — */
@media (min-width: 1024px) {
  .nav-portes {
    left: auto;
    right: auto;
    inset-inline-start: 0;
    inset-inline-end: auto;
    top: 3.5rem;
    bottom: 0;
    width: 14rem;
    border-inline-end: 1px solid var(--color-line);
    background: var(--color-paper);
  }
  .nav-portes__inner {
    max-width: none;
    height: 100%;
  }
  .nav-portes .onglets {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    height: 100%;
    border-top: 0;
    background: transparent;
    padding: 18px 12px;
  }
  .nav-portes .onglet {
    flex: 0 0 auto;
    flex-direction: row;
    justify-content: flex-start;
    gap: 12px;
    min-height: 48px;
    padding: 10px 14px;
    border-radius: 14px;
    font-size: 0.9rem;
    font-weight: 800;
    border: 1.5px solid transparent;
  }
  .nav-portes .onglet:hover:not([aria-current='page']) {
    background: var(--color-sage-soft);
    color: var(--color-ink);
  }
  .nav-portes .onglet[aria-current='page'] {
    border-color: color-mix(in srgb, var(--color-forest) 35%, transparent);
  }
  .nav-portes .onglet[aria-current='page']::before {
    inset-block: 22%;
    inset-inline-start: 0;
    inset-inline-end: auto;
    width: 4px;
    height: auto;
  }
  .nav-portes .onglet-ico {
    width: 30px;
    height: 30px;
  }
  .nav-portes .onglet[aria-current='page'] .onglet-ico svg,
  .nav-portes .onglet-ico svg {
    width: 19px;
    height: 19px;
  }
}

/* الطباعة: « ملفّي » ورقة A4 نظيفة — بلا قوائم ولا زرّ */
@media print {
  @page { size: A4; margin: 12mm; }
  html, body { background: #fff !important; }
  nav, .sans-impression { display: none !important; }
  .fiche-a4 {
    max-width: none !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  .fiche-a4 .carte {
    break-inside: avoid;
    box-shadow: none !important;
  }
}

/* حجم الخط (P3.3): rem كلّه يتبع <html data-taille>؛ تُنسخ السمة إلى iframes الدروس عند التحميل */
html[data-taille='s'] { font-size: 15px; }
html[data-taille='m'] { font-size: 16px; }
html[data-taille='l'] { font-size: 18.5px; }

/* تثبيت الشريط العلوي بوحدات px حتى لا يضيق أو ينقطع «بوصلة العلوم» في حجم الخط الكبير على 390px */
.app-top-header {
  height: 56px;
}
.app-top-header .app-brand {
  font-size: 14px;
}
@media (min-width: 640px) {
  .app-top-header .app-brand {
    font-size: 16px;
  }
}
html[data-taille='l'] .app-top-header .app-brand {
  font-size: 14px;
}
html[data-taille='l'] .app-top-header button {
  font-size: 12px;
}
html[data-taille='l'] main {
  padding-top: 56px;
}

/* ── مساري (Reels S-Curve) — حركات خفيفة ومرشّحات الاستيقاظ التدريجي ────────── */
:root {
  --masari-vine-dead: #cfd7cc;
}
[data-theme='dark'] {
  --masari-vine-dead: #23382d;
}

.masari-reel-card {
  content-visibility: auto;
  contain-intrinsic-size: auto 640px;
}

.masari-reel-card::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.65;
  z-index: 0;
  background:
    radial-gradient(circle at 18% 26%, var(--masari-glow, rgba(34, 83, 66, 0.12)), transparent 52%),
    radial-gradient(circle at 84% 78%, rgba(176, 125, 34, 0.09), transparent 50%);
}

.masari-node-btn {
  position: relative;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.masari-node-btn:hover {
  transform: translateY(-2px) scale(1.04);
}
.masari-node-btn:focus-visible {
  outline: 3px solid var(--color-forest);
  outline-offset: 4px;
  border-radius: 18px;
}
.masari-node-btn:active .masari-node-top {
  transform: translateY(5px);
}
.masari-node-top {
  transition: transform 0.08s ease-out;
}

@keyframes masariPopBloom {
  0% { transform: scale(0.82) rotate(-6deg); }
  45% { transform: scale(1.18) rotate(4deg); }
  74% { transform: scale(0.96) rotate(-2deg); }
  100% { transform: scale(1) rotate(0deg); }
}
.masari-pop-bloom {
  animation: masariPopBloom 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes masariMetallicSweep {
  0% { transform: translateX(-85px) skewX(-24deg); opacity: 0; }
  22% { opacity: 0.8; }
  56% { transform: translateX(95px) skewX(-24deg); opacity: 0.8; }
  66%, 100% { transform: translateX(95px) skewX(-24deg); opacity: 0; }
}
.masari-gold-shine {
  animation: masariMetallicSweep 2.8s ease-in-out infinite;
}

@keyframes masariGoldenHalo {
  0%, 100% { transform: scale(0.95); opacity: 0.5; }
  50% { transform: scale(1.12); opacity: 0.9; }
}
.masari-golden-aura {
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(245, 198, 92, 0.52) 0%, rgba(176, 125, 34, 0) 70%);
  pointer-events: none;
  animation: masariGoldenHalo 2.3s ease-in-out infinite;
}

@keyframes masariPulseRing {
  0% { transform: scale(0.92); opacity: 0.8; }
  78% { transform: scale(1.26); opacity: 0; }
  100% { transform: scale(1.26); opacity: 0; }
}
.masari-current-ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 3px solid var(--masari-accent, var(--color-leaf));
  pointer-events: none;
  animation: masariPulseRing 2s infinite ease-out;
}

@keyframes masariStartBounce {
  0%, 100% { transform: translate(-50%, 0); }
  50% { transform: translate(-50%, -6px); }
}
.masari-start-pill {
  position: absolute;
  top: -32px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-paper);
  color: var(--color-forest);
  border: 2px solid color-mix(in srgb, var(--color-forest) 35%, var(--color-line));
  border-bottom-width: 3.5px;
  font-weight: 900;
  font-size: 11px;
  padding: 2px 11px;
  border-radius: 12px;
  white-space: nowrap;
  box-shadow: 0 6px 14px rgba(15, 46, 34, 0.14);
  animation: masariStartBounce 1.7s ease-in-out infinite;
  z-index: 25;
  pointer-events: none;
}
.masari-start-pill::after {
  content: "";
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 9px;
  height: 9px;
  background: inherit;
  border-right: 2px solid color-mix(in srgb, var(--color-forest) 35%, var(--color-line));
  border-bottom: 2px solid color-mix(in srgb, var(--color-forest) 35%, var(--color-line));
}

@keyframes masariFloatSoft {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-6px) rotate(1deg); }
}
@keyframes masariSleepFloat {
  0% { transform: translate(0, 4px) scale(0.85); opacity: 0; }
  35% { opacity: 1; }
  100% { transform: translate(-10px, -18px) scale(1.12); opacity: 0; }
}
.masari-art-wrap {
  position: absolute;
  z-index: 8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: masariFloatSoft 4.8s ease-in-out infinite;
}
.masari-art-img {
  width: 100%;
  height: auto;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
  transition: filter 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.7s ease;
  filter: drop-shadow(0 12px 18px rgba(15, 45, 35, 0.18));
}
.awake-0 .masari-art-img {
  filter: grayscale(100%) brightness(0.92) contrast(0.95) drop-shadow(0 8px 12px rgba(15, 45, 35, 0.12));
  opacity: 0.72;
}
.awake-1 .masari-art-img {
  filter: grayscale(76%) saturate(0.45) brightness(0.96) drop-shadow(0 10px 14px rgba(15, 45, 35, 0.14));
  opacity: 0.82;
}
.awake-2 .masari-art-img {
  filter: grayscale(50%) saturate(0.75) drop-shadow(0 11px 16px rgba(15, 45, 35, 0.16));
  opacity: 0.9;
}
.awake-3 .masari-art-img {
  filter: grayscale(24%) saturate(0.95) drop-shadow(0 12px 17px rgba(15, 45, 35, 0.17));
  opacity: 0.96;
}
.awake-4 .masari-art-img {
  filter: grayscale(8%) saturate(1.06) drop-shadow(0 12px 18px rgba(15, 45, 35, 0.18));
  opacity: 0.99;
}
.awake-5 .masari-art-img {
  filter: grayscale(0%) saturate(1.16) drop-shadow(0 12px 20px rgba(78, 156, 46, 0.32));
  opacity: 1;
}
.awake-golden .masari-art-img {
  filter: grayscale(0%) saturate(1.2) drop-shadow(0 0 20px rgba(232, 174, 41, 0.55));
  opacity: 1;
}
.masari-zzz {
  position: absolute;
  top: -6px;
  right: 8px;
  font-size: 16px;
  font-weight: 900;
  pointer-events: none;
  animation: masariSleepFloat 2.4s ease-in-out infinite;
}

@keyframes masariMascotIdle {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}
@keyframes masariMascotCheer {
  0%, 100% { transform: scale(1) rotate(0deg); }
  25% { transform: scale(1.08) rotate(-5deg); }
  55% { transform: scale(1.1) rotate(5deg); }
  80% { transform: scale(0.97) rotate(-2deg); }
}
.masari-mascot-wrap {
  position: absolute;
  z-index: 12;
  cursor: pointer;
  user-select: none;
}
.masari-mascot-bob {
  animation: masariMascotIdle 4.2s ease-in-out infinite;
  transition: transform 0.2s ease;
}
.masari-mascot-wrap:hover .masari-mascot-bob {
  transform: scale(1.04);
}
.masari-mascot-wrap.is-cheering .masari-mascot-bob {
  animation: masariMascotCheer 0.62s ease-in-out !important;
}
.masari-mascot-speech {
  position: absolute;
  bottom: calc(100% + 4px);
  right: 4px;
  min-width: 138px;
  max-width: 190px;
  background: var(--color-paper);
  color: var(--color-ink);
  border: 1.5px solid var(--color-line);
  border-radius: 14px 14px 4px 14px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 800;
  line-height: 1.42;
  box-shadow: 0 8px 20px rgba(15, 46, 34, 0.14);
  pointer-events: none;
  z-index: 30;
}

.masari-vine-progress {
  transition: stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.5s ease;
}
.masari-bloom-item {
  transform-box: fill-box;
  transform-origin: center;
  transform: scale(0);
  opacity: 0;
  transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease;
}
.is-bloomed .masari-bloom-item {
  transform: scale(1);
  opacity: 1;
}

.masari-rail-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--color-line);
  border: none;
  padding: 0;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.masari-rail-dot.is-active {
  height: 24px;
  background: var(--color-forest);
}
.masari-rail-dot.is-alive {
  background: var(--color-leaf);
  box-shadow: 0 0 8px color-mix(in srgb, var(--color-leaf) 55%, transparent);
}
.masari-rail-dot.is-golden {
  background: var(--color-gold);
  box-shadow: 0 0 10px color-mix(in srgb, var(--color-gold) 70%, transparent);
}

.masari-btn-3d-emerald {
  background: linear-gradient(180deg, #047857 0%, #065f46 100%);
  border-bottom: 4px solid #054433;
  color: #ffffff;
  transition: transform 0.08s ease, border-bottom-width 0.08s ease;
}
.masari-btn-3d-emerald:active {
  transform: translateY(3px);
  border-bottom-width: 1px;
}

.masari-btn-3d-gold {
  background: linear-gradient(180deg, #f7d36c 0%, #c98c1e 100%);
  border-bottom: 4px solid #79531f;
  color: #3d2404;
  transition: transform 0.08s ease, border-bottom-width 0.08s ease;
}
.masari-btn-3d-gold:active {
  transform: translateY(3px);
  border-bottom-width: 1px;
}

@keyframes masariWrongShake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-6px); }
  40%, 80% { transform: translateX(6px); }
}
.masari-shake {
  animation: masariWrongShake 0.38s ease;
}

@keyframes masariSwipeCue {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}
.masari-swipe-cue {
  animation: masariSwipeCue 1.9s ease-in-out infinite;
}

@keyframes masariParticleExplode {
  0% { transform: translate(-50%, -50%) translate(0, 0) scale(0.35) rotate(0deg); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(-50%, -50%) translate(var(--tx), var(--ty)) scale(1.1) rotate(var(--rot)); opacity: 0; }
}
.masari-burst-particle {
  position: fixed;
  pointer-events: none;
  z-index: 120;
  animation: masariParticleExplode 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes masariXpRise {
  0% { transform: translate(-50%, 0) scale(0.7); opacity: 0; }
  22% { transform: translate(-50%, -18px) scale(1.1); opacity: 1; }
  100% { transform: translate(-50%, -56px) scale(0.95); opacity: 0; }
}
.masari-xp-popup {
  position: fixed;
  pointer-events: none;
  z-index: 125;
  font-weight: 900;
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 999px;
  white-space: nowrap;
  animation: masariXpRise 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* ═══════════════════════════════════════════════════════════════════════════
   البطاقات الذكية (.fc-*) — النسخة الهجينة + وضع المخيّم الليلي + القبطان المفرّغ
   ═══════════════════════════════════════════════════════════════════════════ */
.fc-shell {
  --fc-bg: #eef2e6;
  --fc-paper: #fffef8;
  --fc-ink: #183d31;
  --fc-mute: #5c7367;
  --fc-line: #dfe5d7;
  --fc-soft: #f3f8ef;
  --fc-chip-bg: #eaf3e5;
  --fc-ghost1: #fffef8;
  --fc-ghost2: #f1f5ea;
  --fc-front-hi: #0f6b4e;
  --fc-front-mid: #047857;
  --fc-front-lo: #065f46;
  --fc-front-text: #ffffff;
  --fc-back-1: #ffffff;
  --fc-back-2: #f6f5f0;
  --fc-back-ink: #0d2b20;
  --fc-back-line: rgba(13, 43, 32, 0.12);
  --fc-primary: #047857;
  --fc-accent-ink: #7c580f;
  --fc-lesson-link: #047857;
  --fc-stage-color: #35701d;
  --fc-shadow: 0 24px 48px -18px rgba(10, 30, 20, 0.48);
  --fc-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --fc-flip: cubic-bezier(0.34, 1.32, 0.4, 1);
  --fc-exit: cubic-bezier(0.32, 0.95, 0.45, 1);
  background:
    radial-gradient(960px 460px at 88% -8%, rgba(126, 194, 74, 0.22), transparent 60%),
    radial-gradient(760px 440px at 4% 110%, rgba(34, 83, 66, 0.16), transparent 55%),
    var(--fc-bg);
  color: var(--fc-ink);
  transition: background 0.45s ease, color 0.35s ease;
}

.fc-shell[data-night="true"] {
  --fc-bg: #0a1810;
  --fc-paper: #0e1e15;
  --fc-ink: #f3ead2;
  --fc-mute: #b8a378;
  --fc-line: #243623;
  --fc-soft: #142219;
  --fc-chip-bg: #172f20;
  --fc-ghost1: #1c281d;
  --fc-ghost2: #121c14;
  --fc-front-hi: #352310;
  --fc-front-mid: #241708;
  --fc-front-lo: #2f1f0e;
  --fc-front-text: #ffedc9;
  --fc-back-1: #33220f;
  --fc-back-2: #26180b;
  --fc-back-ink: #f3dfb6;
  --fc-back-line: rgba(255, 196, 107, 0.3);
  --fc-primary: #b07d22;
  --fc-accent-ink: #ffd98a;
  --fc-lesson-link: #f2c15c;
  --fc-stage-color: #b9ec8c;
  --fc-shadow: 0 26px 52px -18px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255, 196, 107, 0.14);
  background:
    radial-gradient(880px 420px at 14% 96%, rgba(255, 146, 52, 0.16), transparent 56%),
    radial-gradient(640px 380px at 88% 8%, rgba(255, 245, 200, 0.08), transparent 55%),
    var(--fc-bg);
}

.fc-header {
  background: color-mix(in srgb, var(--fc-paper) 92%, transparent);
  border-bottom: 1px solid var(--fc-line);
}

.fc-icon-btn {
  background: var(--fc-soft);
  color: var(--fc-mute);
}
.fc-icon-btn:hover {
  background: var(--fc-chip-bg);
  color: var(--fc-ink);
}

.fc-streak {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 900;
  color: #79531f;
  background: #f9f2e3;
  border: 1.5px solid #e3c98f;
  white-space: nowrap;
}
.fc-shell[data-night="true"] .fc-streak {
  color: #ffd98a;
  background: rgba(242, 193, 92, 0.13);
  border-color: rgba(242, 193, 92, 0.42);
}

.fc-night-toggle {
  border: 1.5px solid var(--fc-line);
  background: var(--fc-soft);
  color: var(--fc-mute);
  transition: transform 0.16s ease, border-color 0.2s, background 0.25s, color 0.25s, box-shadow 0.25s;
}
.fc-night-toggle:hover {
  border-color: #b07d22;
}
.fc-shell[data-night="true"] .fc-night-toggle {
  background: radial-gradient(circle at 50% 38%, rgba(255, 196, 107, 0.34), rgba(255, 196, 107, 0.08) 70%);
  border-color: rgba(255, 196, 107, 0.56);
  color: #ffd98a;
  box-shadow: 0 0 18px rgba(255, 180, 80, 0.32), inset 0 0 10px rgba(255, 196, 107, 0.22);
}

.fc-branch {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: var(--fc-soft);
  border: 1.5px solid var(--fc-line);
  border-radius: 999px;
  padding: 3px 10px;
}
.fc-bl-leaf {
  width: 15px;
  height: 15px;
  display: grid;
  place-items: center;
}
.fc-bl-leaf svg {
  width: 15px;
  height: 15px;
  display: block;
}
.fc-bl-on svg path {
  fill: #7ec24a;
  stroke: #35701d;
}
.fc-shell[data-night="true"] .fc-bl-on svg path {
  fill: #ffc46b;
  stroke: #8a5a1a;
}
.fc-bl-off svg path {
  fill: transparent;
  stroke: var(--fc-mute);
  opacity: 0.45;
}

.fc-filter-btn {
  background: var(--fc-soft);
  color: var(--fc-mute);
  border: 1px solid var(--fc-line);
}
.fc-filter-btn:hover {
  color: var(--fc-ink);
}
.fc-filter-active {
  background: var(--fc-primary);
  color: #fffef8 !important;
  border-color: transparent;
}
.fc-shell[data-night="true"] .fc-filter-active {
  background: #f2c15c;
  color: #241708 !important;
}

.fc-kbd {
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--fc-paper);
  border: 1px solid var(--fc-line);
  color: var(--fc-ink);
  box-shadow: 0 2px 0 var(--fc-line);
}

/* مشهد المخيّم الليلي */
.fc-scene-night {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.45s ease;
}
.fc-scene-night-on {
  opacity: 1;
}
.fc-night-stars {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 220px;
}
.fc-star {
  fill: #fff8d8;
  animation: fcTwinkle var(--t, 3s) ease-in-out var(--dl, 0s) infinite;
}
@keyframes fcTwinkle {
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
}
.fc-moon {
  position: absolute;
  top: 108px;
  right: 18px;
  width: 52px;
  height: 52px;
  opacity: 0.52;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 36%, #fffbe0 0%, #eadfa8 55%, #c9bd82 100%);
  box-shadow: 0 0 38px 10px rgba(255, 250, 214, 0.2);
}
.fc-moon::after {
  content: "";
  position: absolute;
  top: 16px;
  left: 16px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: rgba(180, 168, 110, 0.55);
  box-shadow: 18px 20px 0 -3px rgba(180, 168, 110, 0.5);
}
.fc-tree-line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120px;
  opacity: 0.92;
}
.fc-campfire {
  position: absolute;
  bottom: 8px;
  left: 12px;
  width: 124px;
  height: 134px;
  filter: drop-shadow(0 0 22px rgba(255, 150, 60, 0.35));
}
.fc-flame {
  transform-origin: 50% 100%;
  animation: fcFlick var(--t, 0.42s) ease-in-out var(--dl, 0s) infinite alternate;
}
@keyframes fcFlick {
  0% { transform: scaleY(0.9) skewX(-3.5deg); }
  100% { transform: scaleY(1.1) skewX(4.5deg); }
}
.fc-cmp-spark {
  position: absolute;
  bottom: 78px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #ffc46b;
  box-shadow: 0 0 6px 2px rgba(255, 180, 80, 0.8);
  animation: fcCmpSpark var(--t, 2.4s) linear var(--dl, 0s) infinite;
}
@keyframes fcCmpSpark {
  0% { transform: translate(0, 0); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translate(var(--dx, 10px), -72px); opacity: 0; }
}
.fc-firefly {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #c8ff7a;
  box-shadow: 0 0 8px 3px rgba(200, 255, 122, 0.7);
  animation: fcFirefly var(--t, 9s) ease-in-out var(--dl, 0s) infinite;
}
@keyframes fcFirefly {
  0%, 100% { transform: translate(0, 0); opacity: 0; }
  20% { opacity: 1; }
  45% { transform: translate(-24px, -26px); opacity: 0.85; }
  65% { transform: translate(10px, -44px); opacity: 0.25; }
  85% { opacity: 0.9; }
}

/* ساحة البطاقات والرزمة */
.fc-deck {
  position: relative;
  height: 396px;
  perspective: 1200px;
  transform-origin: 50% 0%;
}
@media (min-width: 640px) {
  .fc-deck {
    height: 416px;
  }
}

.fc-shell[data-night="true"] .fc-deck.fc-lantern-settle {
  animation: fcLanternSettle 0.48s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
@keyframes fcLanternSettle {
  0% { transform: rotate(0deg); }
  32% { transform: rotate(1.3deg); }
  68% { transform: rotate(-0.8deg); }
  100% { transform: rotate(0deg); }
}

.fc-ghost {
  position: absolute;
  inset: 0;
  border-radius: 26px;
  z-index: 0;
  background: linear-gradient(160deg, var(--fc-ghost1), var(--fc-ghost2));
  border: 1.5px solid var(--fc-line);
  box-shadow: 0 12px 26px -14px rgba(10, 30, 20, 0.32);
  pointer-events: none;
  will-change: transform, opacity;
  transition: transform 0.46s var(--fc-spring), opacity 0.36s ease;
}
.fc-g1 {
  transform: rotate(-4.5deg) translate(-8px, 8px) scale(0.97);
  opacity: 0.9;
}
.fc-g2 {
  transform: rotate(4.2deg) translate(9px, 13px) scale(0.94);
  opacity: 0.7;
}
.fc-gone {
  opacity: 0 !important;
  transform: translate(0, 20px) scale(0.86) !important;
}
.fc-deck.fc-advance .fc-g1:not(.fc-gone) {
  transform: rotate(0deg) translate(0, 0) scale(1);
  opacity: 1;
}
.fc-deck.fc-advance .fc-g2:not(.fc-gone) {
  transform: rotate(-4.5deg) translate(-8px, 8px) scale(0.97);
  opacity: 0.9;
}

.fc-card3d {
  position: absolute;
  inset: 0;
  z-index: 2;
  transform-style: preserve-3d;
  touch-action: pan-y;
  will-change: transform, opacity;
  transition: transform 0.36s var(--fc-exit), opacity 0.34s ease;
  -webkit-tap-highlight-color: transparent;
}
.fc-card-enter {
  animation: fcCardEnter 0.34s var(--fc-spring) both;
}
@keyframes fcCardEnter {
  from { opacity: 0.6; transform: translateY(10px) scale(0.955) rotate(-1.5deg); }
  to { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
}
.fc-exit-known {
  transform: translate3d(-132%, -14%, 0) rotate(-16deg) !important;
  opacity: 0 !important;
}
.fc-exit-unknown {
  transform: translate3d(132%, -14%, 0) rotate(16deg) !important;
  opacity: 0 !important;
}
.fc-shake {
  animation: fcCardShake 0.32s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
@keyframes fcCardShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px) rotate(-1deg); }
  45% { transform: translateX(6px) rotate(1deg); }
  70% { transform: translateX(-4px); }
  88% { transform: translateX(3px); }
}

.fc-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
  transition: transform 0.62s var(--fc-flip);
  cursor: pointer;
  outline: none;
  border-radius: 26px;
}
.fc-card3d.fc-flipped .fc-card-inner {
  transform: rotateY(180deg);
}
.fc-card-inner:focus-visible {
  outline: 3px solid #f2c15c;
  outline-offset: 4px;
}

.fc-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 26px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 18px 18px 14px;
}

/* الوجه الأمامي */
.fc-face-front {
  background:
    radial-gradient(360px 240px at 88% -10%, rgba(126, 194, 74, 0.34), transparent 62%),
    radial-gradient(300px 240px at -12% 110%, rgba(242, 193, 92, 0.14), transparent 60%),
    linear-gradient(155deg, var(--fc-front-hi) 0%, var(--fc-front-mid) 48%, var(--fc-front-lo) 100%);
  border: 1.5px solid rgba(126, 194, 74, 0.44);
  box-shadow: var(--fc-shadow), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  color: var(--fc-front-text);
  padding-top: 22px;
}
.fc-face-front::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: #7ec24a;
}
.fc-card3d[data-type="preuve"] .fc-face-front {
  border-color: rgba(242, 193, 92, 0.72);
}
.fc-card3d[data-type="preuve"] .fc-face-front::before {
  background: linear-gradient(90deg, #f7d774 0%, #f2c15c 45%, #b07d22 100%);
  box-shadow: 0 0 16px 2px rgba(242, 193, 92, 0.5);
}
.fc-card3d[data-type="rappel"] .fc-face-front {
  border-color: rgba(126, 194, 74, 0.6);
}
.fc-card3d[data-type="rappel"] .fc-face-front::before {
  background: linear-gradient(90deg, #88d154 0%, #4e9c2e 50%, #35701d 100%);
  box-shadow: 0 0 14px 2px rgba(126, 194, 74, 0.44);
}
.fc-card3d[data-type="piege"] .fc-face-front {
  border-color: rgba(255, 134, 108, 0.68);
}
.fc-card3d[data-type="piege"] .fc-face-front::before {
  background: linear-gradient(90deg, #ffb494 0%, #ff7a59 42%, #dc2626 100%);
  box-shadow: 0 0 16px 2px rgba(255, 114, 78, 0.5);
}

.fc-leaf-watermark {
  position: absolute;
  left: -46px;
  top: 64px;
  width: 248px;
  opacity: 0.14;
  pointer-events: none;
  transform: rotate(-16deg);
}

.fc-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  padding: 5px 13px;
  font-size: 12px;
  font-weight: 800;
  flex: none;
}
.fc-chip-honey {
  background: rgba(242, 193, 92, 0.22);
  color: #ffe094;
  border: 1px solid rgba(242, 193, 92, 0.58);
}
.fc-chip-leaf {
  background: rgba(126, 194, 74, 0.2);
  color: #c8f5a2;
  border: 1px solid rgba(126, 194, 74, 0.52);
}
.fc-chip-clay {
  background: rgba(255, 157, 138, 0.2);
  color: #ffcfc4;
  border: 1px solid rgba(255, 145, 122, 0.56);
}

.fc-unit-line {
  font-size: 11.5px;
  font-weight: 700;
  color: #c2e3b6;
  max-width: 62%;
}
.fc-shell[data-night="true"] .fc-unit-line {
  color: #d6bc88;
}

.fc-question {
  font-size: 1.32rem;
  font-weight: 900;
  line-height: 1.72;
  color: var(--fc-front-text);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  text-wrap: balance;
}
@media (max-width: 420px) {
  .fc-question {
    font-size: 1.16rem;
    line-height: 1.68;
  }
}

.fc-front-foot {
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

/* القبطان مفتاح واقف بحرّية كاملة بدون أي إطار أبيض */
.fc-mascot-stand {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-bottom: -6px;
}
.fc-mascot-img {
  height: 92px;
  width: auto;
  max-width: 82px;
  object-fit: contain;
  filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.42));
  pointer-events: none;
  user-select: none;
}
@media (min-width: 640px) {
  .fc-mascot-img {
    height: 100px;
    max-width: 90px;
  }
}

.fc-cap-name {
  color: #e4f7d7;
}
.fc-cap-motto {
  color: #b2d8a4;
}
.fc-shell[data-night="true"] .fc-cap-name {
  color: #ffe5b0;
}
.fc-shell[data-night="true"] .fc-cap-motto {
  color: #d5b882;
}

.fc-hint-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  font-weight: 800;
  color: #eaf6e0;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 999px;
  padding: 7px 12px;
  white-space: nowrap;
}
.fc-tapring {
  position: relative;
  width: 15px;
  height: 15px;
  flex: none;
}
.fc-tapring::before,
.fc-tapring::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.7px solid #ffd98a;
  animation: fcTap 2.1s ease-out infinite;
}
.fc-tapring::after {
  animation-delay: 1.05s;
}
@keyframes fcTap {
  0% { transform: scale(0.45); opacity: 0; }
  25% { opacity: 0.92; }
  100% { transform: scale(1.48); opacity: 0; }
}

/* الوجه الخلفي: دفتر الحقل */
.fc-face-back {
  transform: rotateY(180deg);
  background:
    radial-gradient(280px 190px at 108% 112%, rgba(78, 156, 46, 0.12), transparent 60%),
    linear-gradient(180deg, var(--fc-back-1) 0%, var(--fc-back-2) 100%);
  border: 1.5px solid var(--fc-back-line);
  box-shadow: var(--fc-shadow);
  color: var(--fc-back-ink);
  padding-top: 20px;
}
.fc-face-back::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, transparent, rgba(176, 125, 34, 0.58), transparent);
}
.fc-card3d[data-type="rappel"] .fc-face-back::before {
  background: linear-gradient(90deg, transparent, rgba(78, 156, 46, 0.6), transparent);
}
.fc-card3d[data-type="piege"] .fc-face-back::before {
  background: linear-gradient(90deg, transparent, rgba(220, 38, 38, 0.56), transparent);
}

.fc-back-title {
  border-bottom: 2px solid var(--fc-back-line);
}
.fc-seal {
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 38% 34%, #dcab54, #b07d22 72%);
  box-shadow: inset 0 -3px 5px rgba(0, 0, 0, 0.24), 0 3px 6px rgba(121, 83, 31, 0.35);
  border: 1.5px dashed rgba(121, 83, 31, 0.6);
  color: #2b1e07;
}
.fc-card3d[data-type="rappel"] .fc-seal {
  background: radial-gradient(circle at 38% 34%, #67b33e, #35701d 72%);
  border-color: rgba(28, 61, 14, 0.55);
  color: #f3fbef;
}
.fc-card3d[data-type="piege"] .fc-seal {
  background: radial-gradient(circle at 38% 34%, #e86b52, #dc2626 72%);
  border-color: rgba(87, 26, 12, 0.55);
  color: #fff3f0;
}

.fc-verso-list {
  list-style: none;
  margin: 12px 0 10px;
  padding: 0 0 0 2px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  overflow-y: auto;
  touch-action: pan-y;
  scrollbar-width: thin;
}
.fc-vn {
  flex: none;
  width: 21px;
  height: 21px;
  margin-top: 2px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 900;
  color: #fff;
  background: #3f7f68;
  border-radius: 6px 9px 6px 9px;
}
.fc-shell[data-night="true"] .fc-vn {
  background: #c98f2b;
  color: #241708;
}

.fc-whisper {
  background: #edf6e2;
  border: 1.5px dashed #b9dba0;
  border-radius: 15px;
  padding: 6px 10px;
  color: #355f1d;
}
.fc-shell[data-night="true"] .fc-whisper {
  background: rgba(255, 196, 107, 0.1);
  border-color: rgba(255, 196, 107, 0.36);
  color: #ffe0a8;
}

/* ختم مُثبَت السريع */
.fc-stamp {
  position: absolute;
  z-index: 8;
  left: 18px;
  bottom: 84px;
  width: 96px;
  height: 96px;
  border-radius: 47% 53% 52% 48% / 55% 46% 54% 45%;
  border: 3px double #b92b27;
  color: #b92b27;
  background: rgba(255, 254, 248, 0.78);
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 1.04rem;
  font-weight: 900;
  transform: rotate(-10deg);
  mix-blend-mode: multiply;
  pointer-events: none;
}
.fc-shell[data-night="true"] .fc-stamp {
  color: #ffd166;
  border-color: #ffd166;
  background: rgba(36, 23, 8, 0.8);
  mix-blend-mode: normal;
  box-shadow: 0 0 22px rgba(255, 209, 102, 0.3);
}
.fc-stamp small {
  font-size: 9px;
  font-weight: 800;
}
.fc-card3d.fc-known .fc-stamp {
  display: flex;
  animation: fcStampIn 0.25s cubic-bezier(0.25, 1.5, 0.35, 1) both;
}
@keyframes fcStampIn {
  0% { opacity: 0; transform: scale(2.2) rotate(-24deg); }
  62% { opacity: 1; transform: scale(0.9) rotate(-7deg); }
  100% { opacity: 0.96; transform: scale(1) rotate(-10deg); }
}

/* شارات السحب */
.fc-drag-pill {
  position: absolute;
  top: 18px;
  z-index: 12;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  color: #fff;
  pointer-events: none;
  will-change: opacity, transform;
  box-shadow: 0 10px 24px -6px rgba(0, 0, 0, 0.42);
}
.fc-drag-pill svg {
  width: 15px;
  height: 15px;
  flex: none;
}
.fc-pill-known {
  left: 14px;
  background: linear-gradient(155deg, #3e8a22, #2f6b1b);
  border: 2px solid #c8f5a6;
}
.fc-pill-unknown {
  right: 14px;
  background: linear-gradient(155deg, #e53935, #dc2626);
  border: 2px solid #ffc7c7;
}

.fc-burst-bit {
  position: absolute;
  left: 48%;
  top: 42%;
  z-index: 15;
  pointer-events: none;
  will-change: transform, opacity;
  animation: fcBurstFly var(--dur, 0.95s) ease-out var(--delay, 0s) forwards;
}
@keyframes fcBurstFly {
  0% { transform: translate(0, 0) rotate(0) scale(0.4); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(1.1); opacity: 0; }
}

/* أزرار التقييم */
.fc-actions-show {
  animation: fcRiseIn 0.3s var(--fc-spring) both;
}
@keyframes fcRiseIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}

.fc-btn-unknown {
  background: var(--fc-soft);
  color: var(--fc-mute);
  border: 1.5px solid var(--fc-line);
  transition: transform 0.12s, border-color 0.2s, color 0.2s;
}
.fc-btn-unknown:hover {
  border-color: #dc2626;
  color: #dc2626;
}
.fc-btn-unknown:active {
  transform: scale(0.97);
}

.fc-btn-known {
  color: #f3fbef;
  background: linear-gradient(160deg, #57ad34 0%, #3f8a24 55%, #2f6b1b 100%);
  box-shadow: 0 10px 20px -8px rgba(53, 112, 29, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.36);
  transition: transform 0.12s, filter 0.2s;
}
.fc-btn-known:hover {
  filter: brightness(1.06);
}
.fc-btn-known:active {
  transform: scale(0.97);
}
.fc-shell[data-night="true"] .fc-btn-known {
  color: #2b1503;
  background: linear-gradient(160deg, #ffd166 0%, #f2a63c 48%, #c96f1e 100%);
  box-shadow: 0 10px 22px -8px rgba(255, 170, 60, 0.42), inset 0 1px 0 #ffe9b8;
  border: 1px solid #7a4410;
}

/* بطاقة الحصيلة والحالة الفارغة */
.fc-summary-card,
.fc-empty-card {
  background: var(--fc-paper);
  border: 1.5px solid var(--fc-line);
  box-shadow: 0 22px 44px -22px rgba(10, 30, 20, 0.32);
}
.fc-stat-box {
  background: var(--fc-soft);
  border: 1.5px solid var(--fc-line);
}
.fc-stat-box b {
  color: #35701d;
}
.fc-shell[data-night="true"] .fc-stat-box b {
  color: #ffd98a;
}

.fc-tree-holder {
  filter: drop-shadow(0 12px 16px rgba(10, 30, 20, 0.28));
}
.fc-tree-stage {
  opacity: 0;
  transform: scale(0.55);
  transform-origin: 60px 92px;
  transition: opacity 0.42s ease, transform 0.55s var(--fc-spring);
}
.fc-tree-stage-show {
  opacity: 1;
  transform: scale(1);
}

/* درج الدرس السريع */
.fc-sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: rgba(12, 26, 20, 0.58);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.24s ease;
}
.fc-sheet-backdrop.fc-sheet-open {
  opacity: 1;
  pointer-events: auto;
}
.fc-lesson-sheet {
  position: fixed;
  left: 50%;
  bottom: 0;
  z-index: 45;
  width: 100%;
  max-width: 560px;
  max-height: 78dvh;
  display: flex;
  flex-direction: column;
  background: var(--fc-paper);
  color: var(--fc-ink);
  border-radius: 26px 26px 0 0;
  border-top: 1.5px solid var(--fc-line);
  box-shadow: 0 -18px 42px rgba(0, 0, 0, 0.35);
  transform: translate(-50%, 104%);
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}
.fc-lesson-sheet.fc-sheet-open {
  transform: translate(-50%, 0);
}
.fc-sheet-callout {
  background: #f9f2e3;
  border: 1.5px solid #e3c98f;
  color: #79531f;
}
.fc-lesson-sheet[data-night="true"] .fc-sheet-callout {
  background: rgba(255, 196, 107, 0.1);
  border-color: rgba(255, 196, 107, 0.36);
  color: #ffe0a3;
}

/* شريط اختيار الوحدات والخلط وطول الجلسة */
.fc-ctrl-btn {
  background: var(--fc-soft);
  color: var(--fc-ink);
  border: 1.5px solid var(--fc-line);
  transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
}
.fc-ctrl-btn:hover {
  border-color: var(--fc-primary);
}
.fc-ctrl-btn:active {
  transform: scale(0.97);
}
.fc-ctrl-primary {
  background: color-mix(in srgb, var(--fc-primary) 12%, var(--fc-paper));
  border-color: color-mix(in srgb, var(--fc-primary) 38%, var(--fc-line));
  color: var(--fc-primary);
}
.fc-shell[data-night="true"] .fc-ctrl-primary {
  background: rgba(242, 193, 92, 0.14);
  border-color: rgba(242, 193, 92, 0.45);
  color: #ffd98a;
}

.fc-size-btn {
  background: var(--fc-soft);
  color: var(--fc-mute);
  border: 1px solid var(--fc-line);
}
.fc-size-btn:hover {
  color: var(--fc-ink);
}
.fc-size-btn.fc-filter-active {
  background: var(--fc-primary);
  color: #fffef8;
  border-color: transparent;
}
.fc-shell[data-night="true"] .fc-size-btn.fc-filter-active {
  background: #f2c15c;
  color: #241708;
  border-color: transparent;
}

/* درج اختيار الوحدات */
.fc-unit-sheet {
  max-height: 86dvh;
}
.fc-unit-opt {
  background: var(--fc-soft);
  border: 1.5px solid var(--fc-line);
}
.fc-unit-opt:hover {
  border-color: color-mix(in srgb, var(--fc-primary) 45%, var(--fc-line));
}
.fc-unit-opt-on {
  background: color-mix(in srgb, var(--fc-primary) 10%, var(--fc-paper));
  border-color: var(--fc-primary);
}
.fc-lesson-sheet[data-night="true"] .fc-unit-opt-on {
  background: rgba(242, 193, 92, 0.12);
  border-color: rgba(242, 193, 92, 0.55);
}
.fc-unit-check {
  border: 1.5px solid var(--fc-line);
  background: var(--fc-paper);
  color: transparent;
}
.fc-unit-check-on {
  border-color: var(--fc-primary);
  background: var(--fc-primary);
  color: #fffef8;
}
.fc-lesson-sheet[data-night="true"] .fc-unit-check-on {
  border-color: #f2c15c;
  background: #f2c15c;
  color: #241708;
}

/* إشعار خفيف */
.fc-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translate(-50%, 18px);
  z-index: 50;
  background: #16352a;
  color: #f3fbef;
  font-size: 12px;
  font-weight: 800;
  padding: 9px 16px;
  border-radius: 999px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.32);
  transition: opacity 0.22s ease, transform 0.24s var(--fc-spring);
}
.fc-toast-show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.fc-shell[data-night="true"] .fc-toast {
  background: #2f2010;
  border: 1px solid rgba(255, 196, 107, 0.42);
  color: #ffe3b0;
}

/* ── Evolution UI/UX V6 : système de mouvement fluide 60fps (compositor-only, zéro dépendance) ── */
@keyframes vue-entree {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.992);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes stagger-rise {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.988);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes session-swap {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes question-enter-rtl {
  from {
    opacity: 0;
    transform: translateX(-14px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes feedback-reveal {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes onglet-pop {
  0% { transform: scale(0.84); }
  60% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

@keyframes hero-aura {
  0%, 100% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.72;
  }
  50% {
    transform: translate3d(10px, 8px, 0) scale(1.12);
    opacity: 0.96;
  }
}

@keyframes hero-mascot-float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

.vue-entree {
  animation: vue-entree 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.stagger-item {
  animation: stagger-rise 340ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.stagger-1 { animation-delay: 48ms; }
.stagger-2 { animation-delay: 96ms; }
.stagger-3 { animation-delay: 144ms; }
.stagger-4 { animation-delay: 192ms; }

.session-swap {
  animation: session-swap 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.question-enter {
  animation: question-enter-rtl 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.feedback-reveal {
  animation: feedback-reveal 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero-mascot-float {
  animation: hero-mascot-float 4.2s ease-in-out infinite;
  will-change: transform;
}

.ecran-maquette .hero-quest .leaf-glow {
  animation: hero-aura 7.5s ease-in-out infinite;
  will-change: transform, opacity;
}

/* Glisseur fluide pour le sélecteur d'énergie (3 colonnes en RTL) */
.energie-glider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  right: 4px;
  width: calc((100% - 8px) / 3);
  border-radius: 10px;
  background: #f7fbf8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  transition: transform 280ms cubic-bezier(0.34, 1.35, 0.64, 1);
  pointer-events: none;
  z-index: 0;
}
.energie-glider[data-index='0'] {
  transform: translateX(0%);
}
.energie-glider[data-index='1'] {
  transform: translateX(-100%);
}
.energie-glider[data-index='2'] {
  transform: translateX(-200%);
}

/* Accordéon fluide 60fps via CSS Grid (أدوات إضافية) */
.drawer-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  visibility: hidden;
  transition:
    grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease,
    visibility 0s linear 300ms;
}
.drawer-collapse[data-open='true'] {
  grid-template-rows: 1fr;
  opacity: 1;
  visibility: visible;
  transition:
    grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease,
    visibility 0s;
}
.drawer-collapse__inner {
  overflow: hidden;
  transform: translateY(-6px);
  transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
.drawer-collapse[data-open='true'] .drawer-collapse__inner {
  transform: translateY(0);
}

.carte-interactive {
  transition:
    transform 190ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 180ms ease,
    background-color 180ms ease,
    box-shadow 220ms ease;
}

.carte-interactive:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(22, 53, 42, 0.09);
}

[data-theme='dark'] .carte-interactive:hover {
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.38);
}

.carte-interactive:active {
  transform: translateY(0) scale(0.985);
}

.icon-tile {
  transition:
    transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
    background-color 180ms ease;
}
.carte-interactive:hover .icon-tile {
  transform: scale(1.06) rotate(-2deg);
}

.ecran-maquette .hero-quest::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.14;
  background-image: radial-gradient(rgba(255, 255, 255, 0.55) 1px, transparent 1px);
  background-size: 18px 18px;
}

.app-top-header {
  height: 56px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: rgba(255, 255, 255, 0.92);
  border-bottom-color: rgba(13, 43, 32, 0.1);
}
[data-theme='dark'] .app-top-header {
  background: rgba(15, 38, 30, 0.92);
  border-bottom-color: rgba(127, 184, 150, 0.18);
}

/* Verrouillage px sur l'en-tête en taille de police « كبير » (data-taille='l') pour éviter toute troncature sur 390px */
html[data-taille='l'] .app-top-header {
  height: 56px;
}
html[data-taille='l'] .app-top-header .app-brand {
  font-size: 15px;
  line-height: 1;
}
html[data-taille='l'] .app-top-header button {
  font-size: 12px;
}

.nav-portes .onglets {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* ── موجة صوتية بسيطة بـ 3 أشرطة (المُلخّص الصوتي) — صفر SVG، متوافقة مع reduced-motion ── */
/* Performance: skip layout/paint for long off-screen list items (Android WebView) */
.cv-auto {
  content-visibility: auto;
  contain-intrinsic-size: auto 120px;
}

@keyframes studioWavePulse {
  0%, 100% { transform: scaleY(0.35); opacity: 0.65; }
  50% { transform: scaleY(1); opacity: 1; }
}
.studio-audio-wave {
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2.5px;
  height: 16px;
  width: 18px;
}
.studio-audio-wave span {
  display: block;
  width: 3px;
  border-radius: 999px;
  background-color: currentColor;
  transform-origin: bottom center;
  transition: transform 200ms ease, opacity 200ms ease;
}
.studio-audio-wave span:nth-child(1) { height: 10px; }
.studio-audio-wave span:nth-child(2) { height: 16px; }
.studio-audio-wave span:nth-child(3) { height: 12px; }
.studio-audio-wave[data-playing='false'] span:nth-child(1) { transform: scaleY(0.55); opacity: 0.72; }
.studio-audio-wave[data-playing='false'] span:nth-child(2) { transform: scaleY(0.85); opacity: 0.9; }
.studio-audio-wave[data-playing='false'] span:nth-child(3) { transform: scaleY(0.65); opacity: 0.78; }
.studio-audio-wave[data-playing='true'] span:nth-child(1) { animation: studioWavePulse 0.9s ease-in-out infinite; }
.studio-audio-wave[data-playing='true'] span:nth-child(2) { animation: studioWavePulse 0.9s ease-in-out 0.18s infinite; }
.studio-audio-wave[data-playing='true'] span:nth-child(3) { animation: studioWavePulse 0.9s ease-in-out 0.34s infinite; }

/* ── Phase 3 · mouvement réduit ────────────────────────────────────────────────
   Quand le système demande moins d'animation, on ne supprime pas les écrans :
   on supprime le mouvement. Les transitions tombent à 0,01 ms (et non 0) pour que
   les `transitionend` / `animationend` continuent d'arriver aux composants qui écoutent.
   Les feux d'artifice et confettis de Fetes.tsx testent déjà `prefers-reduced-motion`. */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0ms !important;
    scroll-behavior: auto !important;
  }
}
```

### `src/styles/progress-motion.css` (347 lignes)

```css
/* ==========================================================================
   حركة وتأثيرات شاشة التقدّم «مستواي» (رحلة المستكشف نحو 20/20)
   • GPU-accelerated فقط (transform / opacity) لضمان 60fps على هواتف Android المتوسّطة
   • خاضعة بالكامل لقاعدة prefers-reduced-motion: no-preference
   • صفر عناصر SVG — أشكال زجاجية وعمق ضوئي بـ CSS خالص
   ========================================================================== */

/* ── 1. دخول متدرّج ناعم للبطاقات (420ms · تدرّج 60ms) ── */
@keyframes progress-fade-up {
  from {
    opacity: 0;
    transform: translate3d(0, 14px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* ── 2. طفو لطيف لصورة المستكشف الثابتة (عند غياب الفيديو أو توفير البيانات) ── */
@keyframes progress-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -5px, 0);
  }
}

/* ── 3. لمعان ضوئي جارٍ داخل شريط التقدّم السائل ── */
@keyframes progress-shimmer {
  0% {
    transform: translate3d(120%, 0, 0);
  }
  100% {
    transform: translate3d(-160%, 0, 0);
  }
}

/* ── 4. نبضة هالة خفيفة لكرة اليوم في زخم الأسبوع ── */
@keyframes progress-orb-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.65;
  }
  50% {
    transform: scale(1.24);
    opacity: 0.15;
  }
}

/* ── 5. وميض خفيف يمرّ على زرّ الخطوة القادمة المتوهّج ── */
@keyframes progress-cta-shine {
  0% {
    transform: translate3d(140%, 0, 0) skewX(-18deg);
  }
  35%,
  100% {
    transform: translate3d(-220%, 0, 0) skewX(-18deg);
  }
}

/* ── بطاقة البطل الزجاجية (متناسقة في الوضعين الفاتح والداكن) ── */
.progress-hero-card {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 12% 18%, rgba(52, 211, 153, 0.22), transparent 48%),
    radial-gradient(circle at 86% 84%, rgba(251, 191, 36, 0.16), transparent 44%),
    linear-gradient(145deg, #071c15 0%, #0d2b20 56%, #082018 100%);
  border: 1px solid rgba(110, 231, 183, 0.22);
  box-shadow:
    0 18px 40px -22px rgba(4, 18, 13, 0.68),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  color: #f4fbf7;
}

[data-theme='dark'] .progress-hero-card {
  border-color: rgba(110, 231, 183, 0.26);
  box-shadow:
    0 22px 46px -22px rgba(0, 0, 0, 0.85),
    inset 0 1px 0 rgba(167, 243, 208, 0.12);
}

/* ── منصة بورتريه / فيديو المستكشف ── */
.progress-rank-stage {
  position: relative;
  background: radial-gradient(circle at 50% 42%, #0e3326 0%, #081c15 78%);
  box-shadow:
    0 16px 32px -12px rgba(2, 10, 8, 0.85),
    inset 0 0 0 1px rgba(110, 231, 183, 0.22);
}

.progress-rank-pedestal {
  background: radial-gradient(ellipse at center, rgba(52, 211, 153, 0.42) 0%, rgba(16, 185, 129, 0.12) 48%, transparent 72%);
}

/* ── كبسولات المهارات الزجاجية (Pods) ── */
.progress-pod {
  position: relative;
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid var(--color-line);
  background: linear-gradient(180deg, var(--color-paper) 0%, var(--color-sage-soft) 100%);
  box-shadow: 0 10px 26px -20px rgba(16, 54, 41, 0.35);
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 240ms ease,
    box-shadow 240ms ease;
}

[data-theme='dark'] .progress-pod {
  background: linear-gradient(180deg, #0f261e 0%, #0b2019 100%);
  border-color: rgba(127, 184, 150, 0.18);
  box-shadow:
    0 14px 32px -20px rgba(0, 0, 0, 0.78),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.progress-pod:hover {
  border-color: rgba(52, 211, 153, 0.45);
  box-shadow: 0 14px 30px -18px rgba(16, 120, 82, 0.28);
}

/* ── بطاقة الخطوة القادمة المتألّقة ── */
.progress-spotlight-card {
  position: relative;
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid rgba(4, 120, 87, 0.22);
  background:
    radial-gradient(circle at 0% 0%, rgba(16, 185, 129, 0.1), transparent 52%),
    var(--color-paper);
  box-shadow: 0 12px 28px -22px rgba(13, 43, 32, 0.28);
}

[data-theme='dark'] .progress-spotlight-card {
  border-color: rgba(127, 184, 150, 0.22);
  background:
    radial-gradient(circle at 0% 0%, rgba(16, 185, 129, 0.14), transparent 55%),
    #0f261e;
  box-shadow:
    0 16px 34px -22px rgba(0, 0, 0, 0.8),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

/* ── زرّ الخطوة القادمة الرئيسي الموحّد (تباين WCAG AA >= 5.4:1) ── */
.progress-cta-emerald {
  position: relative;
  overflow: hidden;
  min-height: 46px;
  border-radius: 1rem;
  font-weight: 800;
  background: linear-gradient(180deg, #047857 0%, #065f46 100%);
  color: #ffffff;
  border: 1px solid rgba(167, 243, 208, 0.3);
  box-shadow:
    0 10px 24px -10px rgba(4, 120, 87, 0.58),
    inset 0 1px 0 rgba(255, 255, 255, 0.18);
  transition:
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 180ms ease,
    box-shadow 180ms ease;
}

.progress-cta-emerald:hover {
  filter: brightness(1.06);
  box-shadow:
    0 14px 28px -10px rgba(4, 120, 87, 0.64),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.progress-cta-emerald:active {
  transform: scale(0.98);
}

.progress-cta-shine {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 45%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.34) 50%,
    transparent 100%
  );
  transform: translate3d(160%, 0, 0) skewX(-18deg);
}

/* ── شريط التقدّم السائل ── */
.progress-liquid-fill {
  position: relative;
  overflow: hidden;
  transform-origin: right center;
  transition: width 600ms cubic-bezier(0.22, 1, 0.36, 1);
}

.progress-liquid-shimmer {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 55%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.45) 50%,
    transparent 100%
  );
}

/* ── أكورديون CSS Grid سلس (0fr -> 1fr) ── */
.progress-accordion-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.progress-accordion-grid[data-open='true'] {
  grid-template-rows: 1fr;
}

.progress-accordion-inner {
  overflow: hidden;
}

/* ── سهم CSS خالص (صفر SVG) — حدود فيزيائية ليشير للأسفل/الأعلى بدقّة في RTL ── */
.progress-chevron {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translateY(-2px) rotate(45deg);
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.progress-chevron[data-open='true'] {
  transform: translateY(2px) rotate(-135deg);
}

/* ── كرات زخم الأسبوع الزجاجية (صفر SVG) ── */
.progress-orb-active {
  background: radial-gradient(circle at 32% 28%, #a7f3d0 0%, #34d399 36%, #059669 78%, #047857 100%);
  box-shadow:
    0 6px 16px -4px rgba(16, 185, 129, 0.6),
    inset 0 2px 3px rgba(255, 255, 255, 0.55);
}

.progress-orb-rest {
  background: radial-gradient(circle at 35% 30%, rgba(253, 230, 138, 0.55), rgba(180, 125, 34, 0.25));
  border: 1.5px solid rgba(217, 155, 52, 0.7);
}

.progress-orb-idle {
  background: var(--color-line);
  opacity: 0.45;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.14);
}

[data-theme='dark'] .progress-orb-idle {
  background: rgba(148, 179, 161, 0.18);
  opacity: 1;
  border: 1px solid rgba(148, 179, 161, 0.18);
}

/* ── غلاف بطاقة المجال المصوّرة ── */
.progress-domain-card {
  border-radius: 1.5rem;
  border: 1px solid var(--color-line);
  background: var(--color-paper);
  overflow: hidden;
  box-shadow: 0 12px 28px -22px rgba(10, 42, 30, 0.36);
  transition:
    border-color 220ms ease,
    box-shadow 220ms ease;
}

[data-theme='dark'] .progress-domain-card {
  border-color: rgba(127, 184, 150, 0.2);
  box-shadow: 0 16px 34px -22px rgba(0, 0, 0, 0.85);
}

.progress-domain-card:hover {
  border-color: rgba(52, 211, 153, 0.45);
}

/* ── طبقة التدرّج الداكنة لحماية تباين النص العربي AAA فوق الصور ── */
.progress-domain-scrim {
  background: linear-gradient(
    270deg,
    rgba(6, 23, 17, 0.96) 0%,
    rgba(7, 27, 20, 0.88) 46%,
    rgba(7, 27, 20, 0.58) 74%,
    rgba(7, 27, 20, 0.24) 100%
  );
}

/* ── تفعيل الحركات المستمرة فقط عندما يسمح المستخدم بالحركة ── */
@media (prefers-reduced-motion: no-preference) {
  .progress-enter {
    animation: progress-fade-up 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(var(--progress-stagger, 0) * 60ms);
  }

  .progress-float {
    animation: progress-float 4.6s ease-in-out infinite;
    will-change: transform;
  }

  .progress-liquid-shimmer {
    animation: progress-shimmer 2.8s linear infinite;
    will-change: transform;
  }

  .progress-cta-shine {
    animation: progress-cta-shine 4.2s ease-in-out infinite;
    will-change: transform;
  }

  .progress-orb-ring {
    animation: progress-orb-pulse 2.2s ease-in-out infinite;
    will-change: transform, opacity;
  }

  .progress-pod:hover {
    transform: translate3d(0, -2px, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress-accordion-grid,
  .progress-chevron,
  .progress-liquid-fill,
  .progress-pod,
  .progress-cta-emerald {
    transition: none;
  }

  .progress-liquid-shimmer,
  .progress-cta-shine {
    display: none;
  }
}
```

### `src/styles/studio-theme.css` (443 lignes)

```css
/* ==========================================================================
   أستوديو المراجعة الجادّة — Serious Study Studio Design System
   هادئ، أكاديمي، خالٍ من التشتيت، متوازن بين الوضع الليلي (11 ليلاً) والنهاري الورقي.
   صفر SVG في الواجهة والبطاقات؛ حركات 60fps هادئة تحترم prefers-reduced-motion.
   ========================================================================== */

:root {
  --studio-canvas: #f6f5f0;
  --studio-surface: #ffffff;
  --studio-surface-muted: #f2f1eb;
  --studio-ink: #0d2b20;
  --studio-ink-muted: #4b6157;
  --studio-border: rgba(13, 43, 32, 0.1);
  --studio-border-strong: rgba(13, 43, 32, 0.18);
  --studio-shadow: 0 1px 2px rgba(13, 43, 32, 0.04), 0 8px 24px -12px rgba(13, 43, 32, 0.1);
  --studio-shadow-hover: 0 4px 14px -4px rgba(13, 43, 32, 0.12), 0 14px 28px -16px rgba(13, 43, 32, 0.14);
  --studio-emerald: #0f6b4e;
  --studio-emerald-bright: #10b981;
  --studio-emerald-soft: rgba(16, 185, 129, 0.1);
  --studio-brass: #7c580f;
  --studio-brass-bright: #d4af37;
  --studio-brass-soft: rgba(212, 175, 55, 0.12);
  --studio-brass-border: rgba(180, 140, 32, 0.28);
  --studio-hero-bg: linear-gradient(155deg, #0c3527 0%, #09261c 56%, #071e16 100%);
  --studio-hero-sheen: radial-gradient(75% 58% at 50% 0%, rgba(52, 211, 153, 0.16) 0%, rgba(16, 185, 129, 0) 70%);
  --studio-hero-border: rgba(167, 243, 208, 0.16);
  --studio-danger-ink: #9f1239;
  --studio-danger-bg: rgba(244, 63, 94, 0.1);
  --studio-danger-border: rgba(244, 63, 94, 0.42);
  --studio-success-ink: #065f46;
  --studio-success-bg: rgba(16, 185, 129, 0.12);
  --studio-success-border: rgba(16, 185, 129, 0.45);
}

[data-theme='dark'] {
  --studio-canvas: #081c15;
  --studio-surface: #0f261e;
  --studio-surface-muted: #0b2019;
  --studio-ink: #f3f6f4;
  --studio-ink-muted: #9bb3a8;
  --studio-border: rgba(127, 184, 150, 0.18);
  --studio-border-strong: rgba(127, 184, 150, 0.28);
  --studio-shadow: 0 2px 6px rgba(0, 0, 0, 0.28), 0 14px 32px -18px rgba(0, 0, 0, 0.55);
  --studio-shadow-hover: 0 6px 18px rgba(0, 0, 0, 0.36), 0 16px 36px -16px rgba(0, 0, 0, 0.65);
  --studio-emerald: #10b981;
  --studio-emerald-bright: #34d399;
  --studio-emerald-soft: rgba(52, 211, 153, 0.12);
  --studio-brass: #d4af37;
  --studio-brass-bright: #e6c667;
  --studio-brass-soft: rgba(212, 175, 55, 0.12);
  --studio-brass-border: rgba(212, 175, 55, 0.28);
  --studio-hero-bg: linear-gradient(155deg, #103226 0%, #0c251c 56%, #081a13 100%);
  --studio-hero-sheen: radial-gradient(75% 58% at 50% 0%, rgba(52, 211, 153, 0.15) 0%, rgba(16, 185, 129, 0) 72%);
  --studio-hero-border: rgba(167, 243, 208, 0.12);
  --studio-danger-ink: #fecdd3;
  --studio-danger-bg: rgba(244, 63, 94, 0.18);
  --studio-danger-border: rgba(251, 113, 133, 0.45);
  --studio-success-ink: #a7f3d0;
  --studio-success-bg: rgba(16, 185, 129, 0.16);
  --studio-success-border: rgba(52, 211, 153, 0.45);
}

/* خلفية شاشة الأستوديو */
.studio-page {
  color: var(--studio-ink);
}

/* بطاقة الأستوديو المرفوعة بهدوء (20px للبطاقات الداخلية والتمارين بلا إلهاء) */
.studio-card {
  position: relative;
  border-radius: 1.25rem;
  border: 1px solid var(--studio-border);
  background: var(--studio-surface);
  box-shadow: var(--studio-shadow);
  transition: border-color 180ms ease, box-shadow 220ms ease, transform 180ms ease;
}

[data-theme='dark'] .studio-card {
  background-image: linear-gradient(180deg, rgba(167, 243, 208, 0.03) 0%, rgba(15, 38, 30, 0) 42%);
  box-shadow: var(--studio-shadow), inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

/* توحيد البطاقات الرئيسية في الأبواب الأربعة (اليوم · الوحدات · الباك والمنهجية · مستواي) بـ 24px */
[data-testid='home-study-desk'] .studio-card,
[data-testid='masari-curriculum-library'] .studio-card,
[data-testid='masari-curriculum-library'] .studio-science-plate,
[data-testid='bac-studio-page'] .studio-card,
[data-testid='mostaway-unit-panel'],
[data-testid='ana-card-pass-bac'],
[data-testid='ana-support-privacy-card'] {
  border-radius: 1.5rem;
}

[data-theme='dark'] [data-testid='home-study-desk'] .studio-card,
[data-theme='dark'] [data-testid='masari-curriculum-library'] .studio-card,
[data-theme='dark'] [data-testid='masari-curriculum-library'] .studio-science-plate,
[data-theme='dark'] [data-testid='bac-studio-page'] .studio-card,
[data-theme='dark'] [data-testid='mostaway-unit-panel'],
[data-theme='dark'] [data-testid='ana-card-pass-bac'],
[data-theme='dark'] [data-testid='ana-support-privacy-card'] {
  box-shadow:
    0 14px 32px -20px rgba(0, 0, 0, 0.78),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.studio-card-interactive:hover {
  border-color: var(--studio-border-strong);
  box-shadow: var(--studio-shadow-hover);
}

.studio-card-interactive:active {
  transform: scale(0.985);
}

/* بطاقة البطل الزمردية الداكنة (حصة اليوم / تشخيص المنهجية / مواضيع الباك) */
.studio-hero {
  position: relative;
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid var(--studio-hero-border);
  background: var(--studio-hero-bg);
  color: #f3f6f4;
  box-shadow: 0 18px 40px -22px rgba(4, 24, 17, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.09);
}

.studio-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: var(--studio-hero-sheen);
}

/* زرّ الفعل الرئيسي الموحّد (تباين WCAG AA >= 5.4:1 في الوضعين الفاتح والداكن) */
.studio-cta-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 46px;
  border-radius: 1rem;
  background: linear-gradient(180deg, #047857 0%, #065f46 100%);
  color: #ffffff;
  font-weight: 800;
  letter-spacing: -0.005em;
  border: 1px solid rgba(167, 243, 208, 0.28);
  box-shadow: 0 10px 24px -10px rgba(4, 120, 87, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.18);
  transition: filter 160ms ease, transform 140ms ease, box-shadow 180ms ease;
}

.studio-cta-primary:hover {
  filter: brightness(1.06);
  box-shadow: 0 12px 26px -10px rgba(4, 120, 87, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.studio-cta-primary:active {
  transform: scale(0.98);
}

.studio-cta-primary:focus-visible {
  outline: 2px solid #34d399;
  outline-offset: 2px;
}

/* زرّ ثانوي هادئ */
.studio-btn-quiet {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 40px;
  border-radius: 0.75rem;
  border: 1px solid var(--studio-border);
  background: var(--studio-surface-muted);
  color: var(--studio-ink);
  font-weight: 700;
  transition: border-color 160ms ease, background-color 160ms ease, transform 140ms ease;
}

.studio-btn-quiet:hover {
  border-color: var(--studio-border-strong);
}

.studio-btn-quiet:active {
  transform: scale(0.98);
}

/* شارة نحاسية أكاديمية حصرية لبيانات الباك الرسمية (5 ن · 7 ن · 8 ن · Pass Bac) */
.studio-brass-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 0.625rem;
  border: 1px solid var(--studio-brass-border);
  background: var(--studio-brass-soft);
  color: var(--studio-brass);
  font-weight: 800;
}

.studio-hero .studio-brass-tag {
  border-color: rgba(212, 175, 55, 0.35);
  background: rgba(212, 175, 55, 0.14);
  color: #e8cb73;
}

/* شريط الاختيار الزجاجي المطفأ (طاقة اليوم) */
.studio-segment-bar {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 0.9rem;
  border: 1px solid rgba(167, 243, 208, 0.14);
  background: rgba(4, 18, 13, 0.42);
  backdrop-filter: blur(8px);
}

.studio-segment-btn {
  position: relative;
  z-index: 1;
  min-height: 42px;
  padding-inline: 0.35rem;
  border-radius: 0.68rem;
  font-size: 0.72rem;
  font-weight: 700;
  color: rgba(226, 241, 234, 0.78);
  transition: color 180ms ease, background-color 200ms ease, transform 140ms ease;
}

@media (min-width: 640px) {
  .studio-segment-btn {
    padding-inline: 0.5rem;
    font-size: 0.78rem;
  }
}

.studio-segment-btn:hover {
  color: #ffffff;
}

.studio-segment-btn[data-active='true'] {
  background: rgba(255, 255, 255, 0.13);
  color: #ffffff;
  font-weight: 800;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 2px 8px rgba(0, 0, 0, 0.22);
}

.studio-segment-btn:active {
  transform: scale(0.98);
}

/* شريط التبويب المزدوج المنزلق (المنهجية | مواضيع الباك) */
.studio-tabs-bar {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0.25rem;
  border-radius: 0.95rem;
  border: 1px solid var(--studio-border);
  background: var(--studio-surface-muted);
}

.studio-tabs-slider {
  position: absolute;
  top: 0.25rem;
  bottom: 0.25rem;
  width: calc(50% - 0.25rem);
  inset-inline-start: 0.25rem;
  border-radius: 0.72rem;
  background: var(--studio-surface);
  border: 1px solid var(--studio-border);
  box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.12);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

[dir='rtl'] .studio-tabs-slider[data-index='1'] {
  transform: translateX(-100%);
}

[dir='ltr'] .studio-tabs-slider[data-index='1'] {
  transform: translateX(100%);
}

.studio-tab-btn {
  position: relative;
  z-index: 1;
  min-height: 44px;
  border-radius: 0.72rem;
  font-size: 0.875rem;
  font-weight: 800;
  color: var(--studio-ink-muted);
  transition: color 180ms ease;
}

.studio-tab-btn[aria-selected='true'] {
  color: var(--studio-ink);
}

/* دخول هادئ للبطاقات (280ms · translateY(8px)) */
@keyframes studioCardEnter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.studio-enter {
  animation: studioCardEnter 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--studio-stagger, 0) * 45ms);
}

/* أكورديون CSS Grid سلس (0fr -> 1fr) */
.studio-accordion {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-accordion[data-open='true'] {
  grid-template-rows: 1fr;
}

.studio-accordion-inner {
  overflow: hidden;
  min-height: 0;
}

/* سهم CSS خالص (صفر SVG) — حدود فيزيائية مضمونة الاتجاه في RTL */
.studio-chevron {
  display: inline-block;
  width: 0.48rem;
  height: 0.48rem;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg) translateY(-1px);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.studio-chevron[data-open='true'] {
  transform: rotate(-135deg) translateY(-1px);
}

/* سهم التقدّم داخل صفوف RTL (يشير إلى اليسار <) */
.studio-chevron-inline {
  display: inline-block;
  width: 0.46rem;
  height: 0.46rem;
  border-left: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
  transition: transform 180ms ease;
}

/* قفل CSS مصغّر (صفر SVG) لحالة Pass Bac الهادئة */
.studio-lock-glyph {
  position: relative;
  display: inline-block;
  width: 0.72rem;
  height: 0.56rem;
  margin-top: 0.28rem;
  border-radius: 0.16rem;
  background: currentColor;
}

.studio-lock-glyph::before {
  content: '';
  position: absolute;
  top: -0.34rem;
  left: 50%;
  width: 0.46rem;
  height: 0.36rem;
  transform: translateX(-50%);
  border: 1.75px solid currentColor;
  border-bottom: 0;
  border-radius: 0.3rem 0.3rem 0 0;
}

/* علامة التحقّق CSS الخالصة (صفر SVG) */
.studio-check-glyph {
  display: inline-block;
  width: 0.45rem;
  height: 0.78rem;
  border-right: 2.2px solid currentColor;
  border-bottom: 2.2px solid currentColor;
  transform: rotate(42deg) translateY(-1px);
}

/* لوح علمي (التجارب التفاعلية / خرائط الفهم) */
.studio-science-plate {
  position: relative;
  overflow: hidden;
  border-radius: 1.15rem;
  border: 1px solid var(--studio-border);
  background: var(--studio-surface);
  box-shadow: var(--studio-shadow);
  transition: border-color 180ms ease, box-shadow 200ms ease, transform 160ms ease;
}

[data-theme='dark'] .studio-science-plate {
  background: linear-gradient(160deg, #122e24 0%, #0d231b 100%);
}

.studio-science-plate:hover {
  border-color: var(--studio-border-strong);
  box-shadow: var(--studio-shadow-hover);
}

.studio-science-plate:active {
  transform: scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .studio-enter {
    animation: none;
  }
  .studio-accordion,
  .studio-chevron,
  .studio-tabs-slider,
  .studio-card,
  .studio-cta-primary,
  .studio-segment-btn,
  .studio-science-plate {
    transition: none;
  }
}

/* خلفية معتمة كاملة للنوافذ المنبثقة تغطّي 100% من الشاشة بلا تسريب بطاقات تحتها */
.studio-modal-backdrop {
  background: rgba(13, 43, 32, 0.72);
  backdrop-filter: blur(10px);
}

[data-theme='dark'] .studio-modal-backdrop {
  background: rgba(4, 15, 11, 0.9);
  backdrop-filter: blur(12px);
}
```

---

## 3. Code TSX Réel des Composants UI Structurants


### 3.1 Shell principal, Header & Navigation basse 4 onglets (`src/App.tsx`)


#### Définition des onglets (`src/App.tsx:192-215`)

```tsx
const ONGLETS: { id: Onglet; label: string; icone: typeof IcoCible }[] = [
  { id: 'principal', label: 'اليوم', icone: IcoMaison },
  { id: 'masari', label: 'الوحدات', icone: IcoRoute },
  { id: 'tadarobati', label: 'الباك والمنهجية', icone: IcoMethodologieBoussole },
  { id: 'ana', label: 'مستواي', icone: IcoCarnet },
];

/** L'onglet réellement allumé : un sous-écran allume son parent. */
function ongletParent(o: Onglet): Onglet {
  if (o === 'methodo' || o === 'manhajia') return 'tadarobati';
  return o;
}

/** Barre de retour des écrans qui ne sont plus des onglets (تدريبات، المنهجية). */
function BarreRetour({ texte, onRetour }: { texte: string; onRetour: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4">
      <button type="button" className="btn-mini" onClick={onRetour}>
        <span aria-hidden="true">→</span> {texte}
      </button>
    </div>
  );
}
```

#### Rendu Shell, Header & Bottom Nav (`src/App.tsx:2100-2175`)

```tsx
        </Suspense>
      )}

      {/* اختبار التموضع (P2.1) — فوق كل شيء، قابل للرفض */}
      {afficheDiagnostic && !afficheConsentement && (
        <Suspense fallback={<ChargementEcran />}>
          <Diagnostic
            precedent={etat.diagnostic}
            onTerminer={onDiagnosticTermine}
            onRefuser={onDiagnosticRefuse}
            onFermer={() => setAfficheDiagnostic(false)}
            onAdopterUnitePrioritaire={(uniteId) => {
              changerUniteDepart(uniteId);
              setAfficheDiagnostic(false);
              setOnglet('principal');
            }}
          />
        </Suspense>
      )}

      {/* مؤشّر هادئ لحالة دون إنترنت */}
      <IndicateurHorsLigne />

      {/* إزاحة المحتوى أسفل الشريط العلوي الثابت (h-14) وفوق شريط الأبواب السفلي على الهاتف */}
      <main className="pt-14 pb-24 lg:pb-8 lg:ps-56">
      {afficherBandeauPassBac && (
        <PassBacTopBanner
          passActif={passActif}
          onActiver={() => ouvrirPassBac('general')}
        />
      )}
      <div key={onglet} className="vue-entree">
      {pret && onglet === 'principal' && (
        <Principal
          etat={etat}
          passActif={passActif}
          onOuvrirItem={ouvrirItem}
          onDemarrerRevision={(lessonIds) => setMode({ type: 'revision', lessonIds })}
          onVoirUnite={ouvrirJalonProtege}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
          onBasculerJourPlan30={(cle) =>
            setEtat((prev) => {
              const courant = prev.plan30Jours?.fait ?? [];
              const fait = courant.includes(cle)
                ? courant.filter((k) => k !== cle)
                : [...courant, cle];
              return { ...prev, plan30Jours: { fait } };
            })
          }
          onOuvrirUltimes={ouvrirUltimesProtege}
          onOuvrirSujetsBac={ouvrirSujetsBacProtege}
          onOuvrirSujetBacCible={(sujetId, exoNum, modeAutonomie = 'boussole') => {
            try {
              sessionStorage.setItem(
                'kunz_sujets_nav_v1',
                JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie }),
              );
            } catch {
              // تجاهل
            }
            ouvrirSujetsBacProtege(false);
          }}
          onOuvrirDefiDocumentBac={(uniteId) => setMode({ type: 'defiDocumentBac', uniteId })}
          onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
          onOuvrirYoutubeCheck={(uniteId) => setMode({ type: 'youtubeCheck', uniteId })}
          onOuvrirReadiness={ouvrirReadinessProtege}
          onOuvrirExamenDemain={ouvrirModeSurvieProtege}
          onOuvrirMindmap={() => setMode({ type: 'mindmap' })}
          onLancerAudioEtFakh={(uniteId) => lancerAudioEtFakh(uniteId)}
          onRelancerOnboarding={() => setOnboardingActif(true)}
          onChangerUniteDepart={changerUniteDepart}
          onActiverJourRepos={() => setEtat((prev) => activerJourReposEtat(prev))}
          onBriques={() => setMode({ type: 'briques' })}
          onCreerCompte={demanderCreationCompte}
          onMasquerInvitation={masquerInvitationCompte}
          onAllerExercices={() => ouvrirExercices('principal')}
```

#### Barre de navigation basse (`src/App.tsx:2415-2485`)

```tsx
          voletInitial={voletAna}
          onChangerVolet={changerVoletAna}
          onAllerUniteMasari={(uniteId) => {
            setUniteFocusMasari(uniteId);
            setOnglet('masari');
          }}
          etatEleve={coach.etatEleve}
          prioriteDirecte={coach.prioriteDirecte}
          onLancerCibleBoussole={ouvrirCibleBoussole}
        />
        </Suspense>
      )}
      </div>
      </main>

          {/* أربعة أبواب موحّدة: شريط سفلي على الهاتف، وشريط جانبي ثابت على الحاسوب (نمط دولينغو ويب). */}
          {pret && !sessionTunnelActif && <nav className="nav-portes fixed inset-x-0 bottom-0 z-40" aria-label="أبواب البوصلة">
            <div className="nav-portes__inner mx-auto max-w-5xl">
              <div className="onglets">
                {ONGLETS.map((o) => {
                  const Ico = o.icone;
                  const parentActif =
                    onglet === 'exercices'
                      ? origineExercices
                      : onglet === 'methodo'
                        ? origineMethodo
                        : ongletParent(onglet);
                  const actif = o.id === parentActif;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => naviguerVersOnglet(o.id)}
                      className="onglet"
                      aria-current={actif ? 'page' : undefined}
                    >
                      <span className="onglet-ico" aria-hidden="true">
                        <Ico />
                      </span>
                      <span>{o.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>}
      {pret && !enSessionActiveCoach && glossaireOuvert && (
        <Suspense fallback={null}>
          <GlossaireMoustakchif
            onFermer={() => setGlossaireOuvert(false)}
            onOuvrirLecon={(lessonId) => {
              setGlossaireOuvert(false);
              ouvrirLeconProtegee(lessonId);
            }}
          />
        </Suspense>
      )}
      {pret && parametresOuverts && (
        <Suspense fallback={<ChargementEcran />}>
          <EcranParametres
            passBac={passBac}
            theme={theme}
            onChangerTheme={setTheme}
            onOuvrirPassBac={() => ouvrirPassBac('general')}
            onFermer={() => setParametresOuverts(false)}
          />
        </Suspense>
      )}
      {pret && <MiniLecteurAudio enModePleinEcran={false} />}
      {pret && <BandeauMiseAJourPwa masque={Boolean(mode)} />}
      {toastSortieVisible && (
```

### 3.2 Composant partagé `src/components/BdiLtr.tsx` (50 lignes)

```tsx
import type { ReactNode } from 'react';

interface BdiLtrProps {
  children: ReactNode;
  className?: string;
}

/**
 * عزل اتّجاه الرموز العلمية، المعادلات، العلامات (/20)، والوحدات داخل سطر عربي RTL
 * لمنع انقلاب الإشارات مثل NAD⁺ → +NAD أو +3 XP → XP 3 + أو 7/20؟ → ؟7/20.
 */
export function BdiLtr({ children, className = '' }: BdiLtrProps) {
  return (
    <bdi
      dir="ltr"
      style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
      className={`inline-block whitespace-nowrap [direction:ltr] [unicode-bidi:isolate] ${className}`.trim()}
    >
      {children}
    </bdi>
  );
}

/**
 * تنسيق تلقائي للنصوص العلمية العربية المختلطة برموز كيميائية/وحدات/أسهم لاتينية
 * (مثل NAD⁺، Na⁺، Ca²⁺، ADP+Pi → ATP, H⁺، +30 mV، −70 mV، /20، ONEC)
 * بحيث تُعزل كلّ صيغة علمية داخل `<BdiLtr>` دون تغيير البيانات الخام.
 */
const SCIENTIFIC_TOKEN_RE =
  /((?:C[¹²³⁴⁵⁶⁷⁸⁹⁰]*¹⁸O₂|H₂¹⁸O|¹⁸O)|(?:\([A-Za-z0-9]+(?:\s*,\s*[A-Za-z0-9]+)+\))|(?:[A-Z][A-Za-z0-9]*\s*\+\s*[A-Z][A-Za-z0-9]*(?:\s*→\s*[A-Za-z0-9,+ ]+)?)|(?:pH\s*=\s*\d+(?:[.,]\d+)?)|(?:NADP?H\s*,\s*H[⁺+])|(?:[+\-−]?\d+(?:[.,]\d+)?\s*(?:[\u00B5\u03BC]mol·L[⁻\-]¹|[\u00B5\u03BC]g\/mL|[\u00B5\u03BC]mol\/L|[\u00B5\u03BC]mol\/m²|mV|ms|[\u00B5\u03BC]M|mM|Hz|pA|°C|%|mg\/L|g\/dL|nmol\/L))|(?:[\u00B5\u03BC]mol·L[⁻\-]¹|[\u00B5\u03BC]g\/mL)|(?:[A-Z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?(?:[–\-][A-Za-z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?)+)|(?:[A-Za-z]{2,4}\d+\s*→\s*[A-Za-z]{2,4}\d*)|(?:[ACGTU]{3}\s*→\s*[ACGTU]{3})|(?:ADP\s*\+\s*Pi\s*→\s*ATP(?:\s*,\s*H[⁺+])?)|(?:NADPH,\s*H[⁺+]|NADH,\s*H[⁺+]|NADP[⁺+]|NAD[⁺+]|2-DG|O₂⁻|H₂O₂|C₆H₁₂O₆|C₃H₄O₃|HCO₃⁻|HC\*O₃⁻|C\*O₂|Cu²⁺|Zn²⁺|Ca²⁺|Na⁺|K⁺|Cl⁻|H⁺|e⁻|•OH)|(?:[A-Za-z][A-Za-z0-9*]*(?:[²³⁺⁻₂₃₊₋]|[+\-])+)|(?:\b(?:NADPH,\s*H|NADH,\s*H|NADP|NAD|ATP|ADP|Pi|GTP|DNA|ADN|ARNm|ARNt|ARNr|ARNv|ADNv|ARN|CO₂|O₂|H₂O|PPSE|PPSI|ONEC|Vmax|SIRT1|P53A?|RSV|PSII|PSI|Atz|QB|QA|GST|GSH|ASIC1a|PcTx1|PcTx2|Anti-Aβ|ATV-Aβ|Anti-A|TfR|Aβ|CMH\s*I|CMH|LTc|LT4|LT8|LB|TCR|CD4|CD8|Ig|Fc|SPA|SOD|ROS|EDA|BZP|CA1P|RuDP|RudiP|APG|Rubisco|NAGA|GalNAc|ML901|TyrRS|DCMU|VIH|gp120|Scn1a|GABA|Ach|Mtb|A1R|Ado|RIP|XP|Cys\d+|Ala)\b(?:\s*→\s*[A-Za-z0-9*⁺⁻²³₂₃,+]+)*))/g;

export function ScientificText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const parts = text.split(SCIENTIFIC_TOKEN_RE);
  if (parts.length === 1) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <BdiLtr key={idx}>{part}</BdiLtr>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </span>
  );
}
```

### 3.2 Composant partagé `src/components/BoussoleMark.tsx` (112 lignes)

```tsx
// src/components/BoussoleMark.tsx
// الشعار المتّجهي الموحّد لتطبيق «بوصلة العلوم» — SVG نقي، خفيف، بلا خلفية مربعة ولا علامة مائية.
// يعمل بوضوح تام في الوضعين الداكن والفاتح.

import React from 'react';

export interface BoussoleMarkProps {
  size?: number;
  className?: string;
  withRingBg?: boolean;
  ariaLabel?: string;
}

export default function BoussoleMark({
  size = 36,
  className = '',
  withRingBg = false,
  ariaLabel = 'بوصلة العلوم',
}: BoussoleMarkProps) {
  const svgSize = withRingBg ? Math.round(size * 0.78) : size;

  const svg = (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel || undefined}
      aria-hidden={ariaLabel ? undefined : true}
      className={withRingBg ? 'shrink-0' : `shrink-0 ${className}`.trim()}
    >
      {/* Cadran circulaire extérieur */}
      <circle
        cx="32"
        cy="32"
        r="27"
        className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]"
        strokeWidth="1.6"
        strokeOpacity="0.9"
      />
      {/* Fines graduations périphériques (tick marks) */}
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeLinecap="round" strokeOpacity="0.45">
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(30 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(60 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(120 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(150 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(210 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(240 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(300 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(330 32 32)" />
      </g>
      {/* 4 repères cardinaux légèrement saillants (N / S / E / O) */}
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeWidth="1.9" strokeLinecap="round">
        <line x1="32" y1="3.5" x2="32" y2="10" />
        <line x1="32" y1="54" x2="32" y2="60.5" />
        <line x1="3.5" y1="32" x2="10" y2="32" />
        <line x1="54" y1="32" x2="60.5" y2="32" />
      </g>
      {/* Cercle intérieur discret + 4 courtes marques en croix */}
      <circle
        cx="32"
        cy="32"
        r="19"
        className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]"
        strokeWidth="0.9"
        strokeOpacity="0.28"
      />
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.35">
        <line x1="32" y1="13" x2="32" y2="16.5" />
        <line x1="32" y1="47.5" x2="32" y2="51" />
        <line x1="13" y1="32" x2="16.5" y2="32" />
        <line x1="47.5" y1="32" x2="51" y2="32" />
      </g>
      {/* Aiguille diagonale bicolore inclinée à 45° (Nord-Est / Sud-Ouest) */}
      <g transform="rotate(45 32 32)">
        {/* Pointe Nord-Est en vert émeraude (#10B981) avec facette (#059669) */}
        <polygon points="32,11 37.5,32 32,32" fill="#10B981" />
        <polygon points="32,11 26.5,32 32,32" fill="#059669" />
        {/* Pointe Sud-Ouest : claire bordée en sombre, ardoise en clair pour contraste net */}
        <polygon
          points="32,53 37.5,32 32,32"
          className="fill-[#64748B] stroke-[#475569] dark:fill-[#F8FAFC] dark:stroke-[#CBD5E1]"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
        <polygon
          points="32,53 26.5,32 32,32"
          className="fill-[#94A3B8] stroke-[#475569] dark:fill-[#E2E8F0] dark:stroke-[#CBD5E1]"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </g>
      {/* Pivot central doré avec centre sombre */}
      <circle cx="32" cy="32" r="4.2" fill="#D4AF37" />
      <circle cx="32" cy="32" r="1.9" fill="#0D211B" />
    </svg>
  );

  if (!withRingBg) return svg;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#0B1B16] ring-1 ring-[#1F4A3D] ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      {svg}
    </span>
  );
}
```

### 3.3 Modale `src/components/ModalPassBac.tsx` — Structure UI & styles (`lignes 220-340`)

```tsx
      aria-modal="true"
      aria-label="Pass Bac — 500 دج"
      data-testid="modal-pass-bac"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="studio-modal-backdrop fixed inset-0 z-[98] flex items-end justify-center sm:items-center sm:p-4"
    >
      <div className="studio-page max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 pb-7 shadow-2xl sm:rounded-3xl sm:p-6">
        {/* مقبض السحب للهاتف */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--studio-border-strong)] sm:hidden" aria-hidden="true" />

        {/* الترويسة */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-4">
          <div className="min-w-0">
            <p
              data-testid="pass-bac-season-badge"
              className="studio-brass-tag px-2.5 py-1 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>صالح حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}</span>
            </p>
            <h2 className="font-naskh mt-2 text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
              Pass Bac — <BdiLtr className="tnum">{PRIX_PASS_BAC_DA}</BdiLtr> دج فقط
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--studio-ink-muted)]">
              دفعة واحدة صالحة حتى 1 جويلية 2027 · بلا اشتراك شهري ولا تجديد تلقائي.
            </p>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-pass-bac"
            onClick={onFermer}
            aria-label="إغلاق نافذة Pass Bac"
            className="studio-btn-quiet flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* حالة التفعيل الناجح أو المفعّل مسبقًا */}
        {estActif ? (
          <div className="mt-4 space-y-4">
            <div
              data-testid="pass-bac-active-banner"
              className="rounded-2xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#047857] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-naskh text-base font-black text-[var(--studio-success-ink)]">
                    <BdiLtr>Pass Bac</BdiLtr> مُفعّل · صالح حتى 1 جويلية{' '}
                    <BdiLtr className="tnum">{expiryYear}</BdiLtr>
                    {typeof passEtat.serial === 'number' && (
                      <>
                        {' '}· رقم <BdiLtr className="tnum">#{passEtat.serial}</BdiLtr>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    كل الوحدات الـ 11، <BdiLtr>6</BdiLtr> مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى 1 جويلية <BdiLtr className="tnum">{expiryYear}</BdiLtr>، الورشات المنهجية، الـ 88 فخًّا، وضع «عندي فرض
                    غدًا»، والصوتيات الكاملة مفتوحة لك.
                  </p>
                  {(passEtat.codeSauvegarde || passEtat.codeMasque) && (
                    <div
                      data-testid="pass-bac-code-box"
                      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2"
                    >
                      <p className="text-[11.5px] font-bold text-[var(--studio-ink-muted)]">
                        رمز التفعيل:{' '}
                        <BdiLtr className="font-mono font-black text-[var(--studio-ink)]">
                          {afficherCodeComplet && passEtat.codeSauvegarde
                            ? passEtat.codeSauvegarde
                            : (passEtat.codeMasque ?? passEtat.codeSauvegarde)}
                        </BdiLtr>
                      </p>
                      <div className="flex items-center gap-1.5">
                        {passEtat.codeSauvegarde && (
                          <button
                            type="button"
                            onClick={() => setAfficherCodeComplet((v) => !v)}
                            aria-label={afficherCodeComplet ? 'إخفاء رمز التفعيل' : 'إظهار رمز التفعيل'}
                            className="studio-btn-quiet inline-flex min-h-[32px] items-center gap-1 px-2 text-[11px] font-bold"
                          >
                            {afficherCodeComplet ? (
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{afficherCodeComplet ? 'إخفاء' : 'إظهار'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="btn-copy-pass-code"
                          onClick={() =>
                            copierTexte(passEtat.codeSauvegarde ?? passEtat.codeMasque ?? '', setCodeCopie)
                          }
                          className="studio-btn-quiet inline-flex min-h-[32px] items-center gap-1 px-2.5 text-[11px] font-extrabold"
                        >
                          {codeCopie ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--studio-emerald)]" aria-hidden="true" />
                              <span>تمّ النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
```

### 3.4 Écran d'accueil `اليوم` — `src/components/Principal.tsx` (`lignes 180-320`)

```tsx
      dir="rtl"
      className="studio-page mx-auto flex max-w-xl flex-col gap-4 px-4 pt-5 sm:pt-8"
    >
      {sessionOpen && (
        <Session5MinRunner
          etat={etat}
          energy={energy}
          studentName={studentName}
          onClose={() => {
            setSessionOpen(false);
            setLastResume(getLastResumeState());
          }}
        />
      )}

      {chaineCibleId !== null && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-[var(--studio-canvas)]" dir="rtl">
          <DefiChaineMecanismes
            chainIdInitiale={chaineCibleId || undefined}
            onFermer={() => {
              setChaineCibleId(null);
              setLastResume(getLastResumeState());
            }}
          />
        </div>
      )}

      {/* ترويسة هادئة: العدّ التنازلي للباك فقط */}
      <header className="studio-enter flex items-center justify-between gap-3">
        <p className="oeil">الرئيسية</p>
        <span
          data-testid="home-bac-countdown"
          className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1.5 text-xs font-bold text-[var(--studio-ink-muted)]"
        >
          باقي <strong className="mx-1 font-black text-[var(--studio-ink)]">{nb(joursRestantsBac)}</strong> يومًا للباك
        </span>
      </header>

      {/* بطاقة البطل الوحيدة: قمرة الطاقة الهادئة (5 / 12 / 20 د) */}
      <section
        data-testid="home-energy-hero"
        aria-label="حصة اليوم"
        className="studio-hero studio-enter p-5 sm:p-6"
      >
        <div className="relative z-10">
          <h1
            data-testid="home-greeting"
            className="font-naskh text-[26px] font-black leading-tight text-[#F3F6F4] sm:text-3xl"
          >
            {greeting}
          </h1>
          <p
            data-testid="home-orientation"
            className="mt-1.5 text-[13.5px] font-semibold leading-relaxed text-[#B7CCC2]"
          >
            {orientationLine}
          </p>
        </div>

        {/* 3 أزرار طاقة لمسية (>= 44px) */}
        <div
          className="relative z-10 mt-5 grid grid-cols-3 gap-2"
          role="group"
          aria-label="مدة وطاقة حصة اليوم"
        >
          {ENERGY_OPTIONS.map((opt) => {
            const actif = energy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`home-energy-${opt.id}`}
                data-active={actif ? 'true' : 'false'}
                aria-pressed={actif}
                onClick={() => {
                  tapLight();
                  setEnergy(opt.id);
                }}
                className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition ${
                  actif
                    ? 'border-emerald-300 bg-emerald-500/25 text-white shadow-sm'
                    : 'border-white/15 bg-white/8 text-[#C8DBD2] hover:bg-white/12'
                }`}
              >
                <span className="text-xs font-black whitespace-nowrap">
                  <span aria-hidden="true">{opt.emoji}</span> {opt.label}
                </span>
                <span className="tnum mt-0.5 text-[11px] font-bold opacity-90">
                  {opt.dureeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* معاينة سطر واحد حيّة */}
        <p
          data-testid="home-energy-preview"
          className="relative z-10 mt-4 rounded-xl border border-white/12 bg-black/15 px-3.5 py-2.5 text-center text-[13px] font-bold leading-relaxed text-[#EAF3EE]"
        >
          {selectedEnergyMeta.previewAr}
        </p>

        {/* زرّ فعل رئيسي وحيد (>= 48px) */}
        <button
          type="button"
          data-testid="home-start-session-btn"
          onClick={() => {
            tapLight();
            setSessionOpen(true);
          }}
          className="studio-cta-primary relative z-10 mt-4 min-h-[50px] w-full px-5 text-[15px]"
        >
          <span>ابدأ جلستي الآن</span>
          <span aria-hidden="true">←</span>
        </button>
      </section>

      {/* أسفل البطل: كبسولة استئناف خفيفة فقط إن وُجدت */}
      {lastResume && (
        <div
          data-testid="home-resume-pill"
          className="flex items-center gap-2 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5 py-2"
        >
          <button
            type="button"
            data-testid="home-resume-last-activity"
            onClick={reprendreDerniereActivite}
            className="min-h-[40px] min-w-0 flex-1 truncate text-right text-[12.5px] font-bold text-[var(--studio-ink)]"
          >
            أكمل من حيث توقّفت: <span className="text-[var(--studio-emerald)]">{lastResume.label}</span> ←
          </button>
          <button
            type="button"
            aria-label="إخفاء"
            data-testid="home-resume-last-activity-dismiss"
            onClick={() => {
              clearLastResumeState();
              setLastResume(null);
            }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)]"
```

### 3.5 `Masari` (`المسار والوحدات` & `الذاكرة والفخاخ`) — `src/components/Masari.tsx` (`lignes 295-475`)

```tsx
      data-testid="masari-curriculum-library"
      className="studio-page mx-auto max-w-3xl space-y-2.5 px-4 pt-3 sm:px-5 sm:pt-4"
    >
      {/* 1. ترويسة مدمجة: الوحدات + عدّاد X/11 */}
      <header className="flex items-center justify-between gap-2">
        <h1 className="font-naskh text-xl font-black leading-tight text-[var(--studio-ink)] sm:text-2xl">
          الوحدات
        </h1>
        <span
          data-testid="masari-units-counter"
          className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-xs font-extrabold text-[var(--studio-emerald)]"
        >
          <BdiLtr>{`${nb(unitesCompletes)}/11`}</BdiLtr>
        </span>
      </header>

      {/* مبدّل علوي واضح: المسار والوحدات | الذاكرة والفخاخ (مع شارة الأخطاء المستحقة اليوم) */}
      <div
        role="tablist"
        aria-label="أقسام الوحدات"
        data-testid="masari-main-tabs"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={vueMasari === 'units'}
          data-testid="masari-tab-units"
          onClick={() => {
            sonClic();
            setVueMasari('units');
          }}
          className={`min-h-[42px] whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
            vueMasari === 'units'
              ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
              : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
          }`}
        >
          المسار والوحدات
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vueMasari === 'memory'}
          data-testid="masari-tab-memory"
          onClick={() => {
            sonClic();
            setVueMasari('memory');
          }}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
            vueMasari === 'memory'
              ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
              : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
          }`}
        >
          <span>الذاكرة والفخاخ</span>
          {dueSrsCount > 0 && (
            <span
              data-testid="masari-memory-due-badge"
              className="tnum inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400/20 px-1.5 text-[10px] font-black text-amber-800 dark:text-amber-300"
            >
              {nb(dueSrsCount)}
            </span>
          )}
        </button>
      </div>

      {vueMasari === 'memory' ? (
        <div
          role="tabpanel"
          aria-label="الذاكرة والفخاخ"
          data-testid="masari-panel-memory"
          className="space-y-3 pb-4"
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

          {/* 2. البطاقات الذكية */}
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
                  البطاقات الذكية 3D
                </h2>
                <span
                  data-testid="flashcards-status-badge"
                  className="tnum rounded-full bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[10.5px] font-black text-[var(--studio-emerald)]"
                >
                  {dueSrsCount > 0 ? `${nb(dueSrsCount)} للمراجعة اليوم` : 'تصفّح حسب وحدتك'}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                استرجاع نشط بالحلقة ثلاثية الأبعاد والقلب والتقييم السريع لتثبيت المفاهيم الأساسية.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 2b. مراجعة الفخاخ مباشرة في الحلقة 3D */}
          {onOuvrirFlashcardsTraps && (() => {
            const trapsQueueCount = countTrapsQueue();
            return (
              <button
                type="button"
                data-testid="btn-open-flashcards-traps"
                onClick={() => {
                  sonClic();
                  onOuvrirFlashcardsTraps();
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
                      ابدأ مراجعة الفخاخ في الحلقة 3D
                    </h2>
                    <span
                      data-testid="flashcards-traps-badge"
                      className="tnum rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] font-black text-amber-800 dark:text-amber-300"
                    >
                      {nb(trapsQueueCount)} فخاخ
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                    افتح الحلقة مباشرة على الأخطاء والفخاخ المسجّلة دون المرور بالإعداد.
                  </p>
                </div>
                <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
              </button>
            );
          })()}
```

### 3.6 `Flashcards3D` (Setup + HUD Bague + Recto/Verso + Bilan) — `src/components/flashcards3d/Flashcards3D.tsx` (`lignes 560-1492`)

```tsx
      };
    },
    [openCardChoreographed, renderRingFrame],
  );

  // Strict close state machine: keep ivory verso intact until cardView is completely hidden
  const closeCardAndReturn = useCallback(
    (onHiddenUpdate?: () => void) => {
      const s = animRef.current;
      if (s.isClosingCard) return;
      s.isClosingCard = true;
      cardViewRef.current?.classList.remove('is-entering');
      cardViewRef.current?.classList.add('is-closing');

      schedule(() => {
        cardViewRef.current?.classList.remove('is-active', 'is-closing');
        s.view = 'ring';
        setView('ring');

        if (onHiddenUpdate) onHiddenUpdate();
        resetFlipImmediate();

        if (s.deck.length === 0) {
          setShowDoneBanner(true);
          s.isClosingCard = false;
          return;
        }

        ringViewRef.current?.classList.remove('is-preparing-open');
        ringViewRef.current?.classList.add('is-active');
        renderRingFrame();
        s.isClosingCard = false;
      }, 250);
    },
    [renderRingFrame, resetFlipImmediate, schedule],
  );

  // Build DOM pools & horology ticks once + rAF loop with strict cleanup
  useEffect(() => {
    const orbitLayer = cardOrbitLayerRef.current;
    const shadowLayer = shadowLayerRef.current;
    const degreeLayer = degreeLayerRef.current;
    const ticksGroup = horologyTicksRef.current;
    const stageEl = ringStageRef.current;
    if (!orbitLayer || !shadowLayer || !degreeLayer) return;

    // 1. Horology arc ticks
    if (ticksGroup) {
      const ns = 'http://www.w3.org/2000/svg';
      ticksGroup.innerHTML = '';
      const p0 = { x: -8, y: 56 };
      const p1 = { x: 195, y: -8 };
      const p2 = { x: 398, y: 56 };
      for (let i = 1; i < 48; i++) {
        const t = i / 48;
        const u = 1 - t;
        const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
        const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
        const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
        const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const isMajor = i % 4 === 0;
        const tickLen = isMajor ? 8 : 4.2;
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', x.toFixed(1));
        line.setAttribute('y1', y.toFixed(1));
        line.setAttribute('x2', (x + nx * tickLen).toFixed(1));
        line.setAttribute('y2', (y + ny * tickLen).toFixed(1));
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-opacity', isMajor ? '0.68' : '0.38');
        line.setAttribute('stroke-width', isMajor ? '1.15' : '0.8');
        ticksGroup.appendChild(line);
      }
    }

    // 2. Virtualized card pools (3 front + 5 back)
    orbitLayer.innerHTML = '';
    shadowLayer.innerHTML = '';
    degreeLayer.innerHTML = '';
    const builtCards: typeof cardPoolRef.current = [];

    const addSlot = (role: 'front' | 'back', poolIdx: number) => {
      const anchor = document.createElement('div');
      anchor.className = 'fc3d-orbit-card-anchor';
      const card = document.createElement('div');
      card.className = `fc3d-orbit-card ${role === 'back' ? 'is-back' : ''}`;
      card.innerHTML = `<div class="fc3d-orbit-card-emblem">${COMPASS_EMBLEM_SVG}</div>`;
      if (role === 'front') {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          const s = animRef.current;
          if (s.dragMoved || s.brakeTween || s.view !== 'ring') return;
          const idx = Number(card.dataset.deckIdx);
          const pos = Number(card.dataset.targetPos);
          if (!Number.isNaN(idx) && !Number.isNaN(pos)) {
            startBrakeAndOpen(pos, idx);
          }
        });
      }
      anchor.appendChild(card);
      orbitLayer.appendChild(anchor);
      const shadow = document.createElement('div');
      shadow.className = 'fc3d-orbit-contact-shadow';
      shadowLayer.appendChild(shadow);
      builtCards.push({ anchor, card, shadow, role, poolIdx });
    };

    for (let i = 0; i < FRONT_POOL_SIZE; i++) addSlot('front', i);
    for (let i = 0; i < BACK_POOL_SIZE; i++) addSlot('back', i);
    cardPoolRef.current = builtCards;

    // 3. Degree marker pool (5 slots)
    const builtDegs: typeof degPoolRef.current = [];
    for (let i = 0; i < DEG_POOL_SIZE; i++) {
      const marker = document.createElement('div');
      marker.className = 'fc3d-deg-marker';
      const num = document.createElement('span');
      num.className = 'fc3d-deg-num';
      const dot = document.createElement('span');
      dot.className = 'fc3d-deg-amber-dot';
      dot.hidden = true;
      marker.appendChild(num);
      marker.appendChild(dot);
      degreeLayer.appendChild(marker);
      builtDegs.push({ marker, num, dot });
    }
    degPoolRef.current = builtDegs;

    renderRingFrame();

    // 4. Pointer interactions
    const onPointerDown = (e: PointerEvent) => {
      const s = animRef.current;
      if (s.view !== 'ring' || s.brakeTween || s.isOpeningCard) return;
      s.isDragging = true;
      s.dragMoved = false;
      s.lastPointerX = e.clientX;
      s.lastDragDegreeInt = Math.round(s.ringPos);
      s.ringVelocity = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      const s = animRef.current;
      if (!s.isDragging || s.view !== 'ring') return;
      const dx = e.clientX - s.lastPointerX;
      s.lastPointerX = e.clientX;
      if (Math.abs(dx) > 3) s.dragMoved = true;
      const deltaIdx = -dx / 92;
      s.ringPos += deltaIdx;
      s.ringVelocity = deltaIdx * 18;
      const curDegInt = Math.round(s.ringPos);
      if (curDegInt !== s.lastDragDegreeInt) {
        s.lastDragDegreeInt = curDegInt;
        hapticRef.current?.trigger('degree_tick', 10);
      }
      renderRingFrame();
    };
    const onPointerUp = () => {
      animRef.current.isDragging = false;
    };

    stageEl?.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // 5. Dev/test hooks
    window.__setFlipProgress = (t: number) => {
      animRef.current.flipAnim = null;
      animRef.current.flipTarget = t >= 0.5 ? 1 : 0;
      applyFlipProgress(t);
    };
    window.__openCardAtDegree = (deg: number) => {
      const m = animRef.current.deck.length;
      if (m === 0) return;
      const idx = mod(deg - 1, m);
      animRef.current.ringPos = idx;
      openCardImmediate(idx);
    };
    window.__setRingPos = (pos: number) => {
      animRef.current.ringPos = Number(pos);
      renderRingFrame();
    };
    window.__pauseDrift = (paused: boolean) => {
      animRef.current.autoDriftPaused = Boolean(paused);
    };
    window.__getHapticMode = () => hapticRef.current?.getMode() ?? 'mechanical';
    window.__clearHapticLog = () => hapticRef.current?.clearLog();
    window.__getState = () => {
      const s = animRef.current;
      const m = s.deck.length;
      return {
        view: s.view,
        deckLength: m,
        ringPos: s.ringPos,
        activeDegree: m > 0 ? mod(Math.round(s.ringPos), m) + 1 : 0,
        flipProgress: s.flipProgress,
        masteredCount: s.masteredCount,
        trapsCount: s.trapsCount,
        hapticMode: hapticRef.current?.getMode() ?? 'mechanical',
        theme: s.theme,
      };
    };

    // 6. 60fps rAF loop
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const s = animRef.current;

      if (s.view === 'ring' && s.deck.length > 0) {
        if (s.brakeTween) {
          const tw = s.brakeTween;
          const p = Math.min(1, (now - tw.startTime) / tw.duration);
          const eased = 1 - Math.pow(1 - p, 3);
          s.ringPos = tw.startPos + (tw.targetPos - tw.startPos) * eased;
          renderRingFrame();
          if (p >= 1) tw.onDone();
        } else if (!s.isDragging) {
          if (Math.abs(s.ringVelocity) > 0.02) {
            s.ringPos += s.ringVelocity * dt;
            s.ringVelocity *= Math.pow(0.08, dt);
          } else if (!s.autoDriftPaused) {
            s.ringVelocity = 0;
            s.ringPos -= AUTO_DRIFT_DEG_PER_SEC * dt;
          }
          renderRingFrame();
        }
      }

      if (s.flipAnim) {
        const fa = s.flipAnim;
        const p = Math.min(1, (now - fa.startTime) / fa.duration);
        applyFlipProgress(fa.from + (fa.to - fa.from) * p);
        if (p >= 1) {
          s.flipAnim = null;
          hapticRef.current?.trigger('flip_land', 14);
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      stageEl?.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      delete window.__setFlipProgress;
      delete window.__openCardAtDegree;
      delete window.__setRingPos;
      delete window.__pauseDrift;
      delete window.__getHapticMode;
      delete window.__clearHapticLog;
      delete window.__getState;
    };
  }, [applyFlipProgress, openCardImmediate, renderRingFrame, startBrakeAndOpen]);

  // Actions
  const handleToggleUnit = (num: number, unitId: string) => {
    if (!passActif && !estUniteGratuite(unitId)) {
      if (onOuvrirPassBac) onOuvrirPassBac('programme');
      else demanderPassBac('programme');
      return;
    }
    setSelectedUnits((prev) => {
      const next = new Set(prev);
      if (next.has(num)) {
        if (next.size > 1) next.delete(num);
      } else {
        next.add(num);
      }
      return next;
    });
  };

  const handleToggleAllUnlocked = () => {
    setSelectedUnits((prev) => {
      const allSelected = unlockedUnitNums.every((n) => prev.has(n));
      if (allSelected) return new Set([1]);
      return new Set(unlockedUnitNums);
    });
  };

  const launchDeck = useCallback(
    (nextDeck: Flashcard3DItem[]) => {
      const s = animRef.current;
      if (s.isLaunching) return;
      s.isLaunching = true;
      setShowDoneBanner(false);
      setIsTrapsEmpty(nextDeck.length === 0);

      if (s.view === 'setup') {
        setupViewRef.current?.classList.add('is-leaving');
      }

      schedule(() => {
        setupViewRef.current?.classList.remove('is-active', 'is-leaving');
        const liveTrapsCount = countTrapsQueue();
        setDeck(nextDeck);
        setInitialCount(nextDeck.length);
        setMasteredCount(0);
        setTrapsCount(liveTrapsCount);
        s.deck = nextDeck;
        s.masteredCount = 0;
        s.trapsCount = liveTrapsCount;
        // Start on a random degree in 1..M (unless explicit ?seedDegree= is set)
        s.ringPos = pickInitialRingIndex(nextDeck.length, readSeedDegreeParam());
        s.ringVelocity = 0;
        s.view = 'ring';
        setView('ring');
        ringViewRef.current?.classList.remove('is-preparing-open');
        ringViewRef.current?.classList.add('is-active', 'is-entering');
        renderRingFrame();
        schedule(() => {
          ringViewRef.current?.classList.remove('is-entering');
          s.isLaunching = false;
        }, 230);
      }, 145);
    },
    [renderRingFrame, schedule],
  );

  const handleStartSession = () => {
    const built = buildNormalDeck({ selectedUnits, packSize, etat, passActif });
    launchDeck(built);
  };

  const handleOpenSetup = () => {
    setShowDoneBanner(false);
    setIsTrapsEmpty(false);
    resetFlipImmediate();
    ringViewRef.current?.classList.remove('is-active', 'is-preparing-open');
    cardViewRef.current?.classList.remove('is-active', 'is-closing', 'is-entering');
    animRef.current.view = 'setup';
    setView('setup');
  };

  const handleToggleHaptic = () => {
    const next: HapticMode = hapticMode === 'mechanical' ? 'silent' : 'mechanical';
    hapticRef.current?.setMode(next);
    setHapticMode(next);
  };

  const handleToggleFlip = () => {
    const s = animRef.current;
    const target: 0 | 1 = s.flipTarget === 0 ? 1 : 0;
    s.flipTarget = target;
    s.flipAnim = {
      from: s.flipProgress,
      to: target,
      startTime: performance.now(),
      duration: 820,
    };
  };

  const persistSrs = (card: Flashcard3DItem, quality: 1 | 4) => {
    const jour = aujourdhui();
    const prev = etat.flashcards?.[card.id] as EtatCarteSrs | undefined;
    const next = appliquerRevueSrs(prev, quality, jour);
    onReponse(card.id, next);
    trackTelemetryEvent('srs_review', {
      uniteId: card.unitId,
      quality,
      fromErrorLog: card.isErrorCard,
      cardId: card.id,
    });
    if (card.errorSrsId) {
      try {
        gradeMistakeRecall(card.errorSrsId, quality >= 4);
      } catch {
        // ignore storage errors
      }
    } else if (estCarteErreur(card.id) && errorIdDepuisCarte(card.id)) {
      const log = chargerErrorLog();
      const updated = appliquerClotureErreurSrs(log, card.id, next, quality, Date.parse(`${jour}T00:00:00Z`));
      if (updated !== log) sauverErrorLog(updated);
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(EVENT_SRS_UPDATED));
    }
  };

  const handleGrade = (knew: boolean) => {
    const s = animRef.current;
    if (s.isClosingCard || s.deck.length === 0) return;
    const card = s.deck[s.activeDeckIndex];
    if (!card) return;

    flipTriggerRef.current?.classList.add(knew ? 'flash-knew' : 'flash-missed');
    schedule(() => {
      closeCardAndReturn(() => {
        persistSrs(card, knew ? 4 : 1);
        if (knew) {
          const nextDeck = [...s.deck];
          nextDeck.splice(s.activeDeckIndex, 1);
          s.deck = nextDeck;
          s.masteredCount += 1;
          setDeck(nextDeck);
          setMasteredCount(s.masteredCount);
          // Sync real SRS traps counter after mastering a trap/error card
          const updatedTraps = card.isErrorCard
            ? Math.max(0, countTrapsQueue())
            : card.missed
              ? Math.max(0, s.trapsCount - 1)
              : s.trapsCount;
          s.trapsCount = updatedTraps;
          setTrapsCount(updatedTraps);
          if (nextDeck.length > 0) {
            s.ringPos = Math.min(s.activeDeckIndex, nextDeck.length - 1);
          }
        } else {
          const wasMissedOrError = card.missed || card.isErrorCard;
          const nextDeck = s.deck.map((item, i) =>
            i === s.activeDeckIndex ? { ...item, missed: true } : item,
          );
          s.deck = nextDeck;
          if (!wasMissedOrError) {
            s.trapsCount += 1;
          } else {
            s.trapsCount = Math.max(s.trapsCount, countTrapsQueue());
          }
          setDeck(nextDeck);
          setTrapsCount(s.trapsCount);
          s.ringPos = s.activeDeckIndex;
        }
      });
    }, 180);
  };

  const handleReviewTrapsFromSummary = () => {
    const traps = deck.filter((c) => c.missed || c.isErrorCard);
    launchDeck(traps.length > 0 ? traps : buildTrapsDeck());
  };

  const activeCard = deck[activeCardIdx] ?? deck[0];
  const progressPct = initialCount > 0 ? Math.round((masteredCount / initialCount) * 100) : 0;
  const allUnlockedSelected = unlockedUnitNums.every((n) => selectedUnits.has(n));

  return (
    <div
      className={`fc3d-shell ${activeTheme === 'light' ? 'is-light' : 'is-dark'}`}
      dir="rtl"
      data-testid="flashcards-shell"
      data-theme={activeTheme}
    >
      <div className="fc3d-app-frame">
        <div className="fc3d-ambient-bg" aria-hidden="true">
          <div className="fc3d-ambient-horizon" />
          <div className="fc3d-ambient-vignette" />
        </div>

        {/* ===================== ÉTAT 0 : SETUP ===================== */}
        <section
          ref={setupViewRef}
          className={`fc3d-view fc3d-view-setup ${view === 'setup' ? 'is-active' : ''}`}
          aria-label="إعداد الجلسة"
          data-testid="fc3d-setup-view"
        >
          <div className="fc3d-setup-topbar">
            <button
              type="button"
              className="fc3d-hud-pill fc3d-hud-btn"
              onClick={onFermer}
              aria-label="العودة"
            >
              <span>رجوع</span>
            </button>
          </div>

          <header className="fc3d-setup-brand">
            <div className="fc3d-brand-emblem" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="27" stroke="#9AA8A5" strokeWidth="1.5" />
                <circle cx="32" cy="32" r="22.5" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="1.6 4.4" />
                <g transform="rotate(42 32 32)">
                  <path d="M32 10L38 32H26L32 10Z" fill="#10B981" />
                  <path d="M32 54L38 32H26L32 54Z" fill="#E5ECEA" />
                </g>
                <circle cx="32" cy="32" r="3.6" fill="#07120E" stroke="#E5ECEA" strokeWidth="1.2" />
              </svg>
            </div>
            <h1 className="fc3d-setup-title">بوصلة العلوم</h1>
            <p className="fc3d-setup-subtitle">البطاقات التعليمية · علوم الطبيعة والحياة</p>
          </header>

          <div className="fc3d-setup-panel">
            <div className="fc3d-setup-group">
              <div className="fc3d-setup-label-row">
                <span className="fc3d-setup-label">اختر الوحدات</span>
                <button
                  type="button"
                  data-testid="fc3d-toggle-all-units"
                  className="fc3d-select-all-btn"
                  onClick={handleToggleAllUnlocked}
                >
                  {allUnlockedSelected ? 'إلغاء' : 'الكل'}
                </button>
              </div>
              <div className="fc3d-unit-grid">
                {UNITES.map((u) => {
                  const locked = !passActif && !estUniteGratuite(u.id);
                  const selected = !locked && selectedUnits.has(u.numero);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      data-testid={`fc3d-unit-${u.id}`}
                      className={`fc3d-unit-chip ${selected ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                      onClick={() => handleToggleUnit(u.numero, u.id)}
                      aria-label={locked ? `الوحدة ${u.numero} مقفلة — Pass Bac` : `الوحدة ${u.numero}`}
                    >
                      <span>و<bdi dir="ltr">{u.numero}</bdi></span>
                      {locked && <Lock size={12} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fc3d-setup-group">
              <div className="fc3d-setup-label">حجم الحزمة</div>
              <div className="fc3d-pack-size-row">
                {PACK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    data-testid={`fc3d-size-${sz}`}
                    className={`fc3d-size-chip ${packSize === sz ? 'is-active' : ''}`}
                    onClick={() => setPackSize(sz)}
                  >
                    <bdi dir="ltr">{sz}</bdi>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="fc3d-start-btn"
              className="fc3d-start-btn"
              onClick={handleStartSession}
            >
              <span>ابدأ الجلسة</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </section>

        {/* ===================== ÉTAT 1 : BAGUE 3D ===================== */}
        <section
          ref={ringViewRef}
          className={`fc3d-view fc3d-view-ring ${view === 'ring' ? 'is-active' : ''}`}
          aria-label="حلقة البطاقات"
          data-testid="fc3d-ring-view"
        >
          <header className="fc3d-hud-top">
            <div className="fc3d-hud-left-group">
              <button
                type="button"
                data-testid="fc3d-back-setup-btn"
                className="fc3d-hud-pill fc3d-hud-btn"
                onClick={handleOpenSetup}
                aria-label="إعدادات الجلسة"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3m0 14v3M2 12h3m14 0h3" strokeLinecap="round" />
                </svg>
                <span>الوحدات</span>
              </button>

              <button
                type="button"
                data-testid="fc3d-haptic-toggle"
                className={`fc3d-hud-pill fc3d-hud-btn fc3d-hud-haptic-btn ${hapticMode === 'mechanical' ? 'is-mechanical' : 'is-silent'}`}
                onClick={handleToggleHaptic}
                aria-label={hapticMode === 'mechanical' ? 'اهتزاز ميكانيكي' : 'صامت'}
                aria-pressed={hapticMode === 'mechanical'}
                title={hapticMode === 'mechanical' ? 'اهتزاز ميكانيكي' : 'صامت'}
              >
                {hapticMode === 'mechanical' ? (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="4" width="8" height="16" rx="2" />
                    <path d="M4.5 9.5v5M2 11v2M19.5 9.5v5M22 11v2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="4" width="8" height="16" rx="2" />
                    <path d="M3 3l18 18" />
                  </svg>
                )}
              </button>
            </div>

            <div className="fc3d-hud-center-badge" data-testid="fc3d-remaining-badge">
              <span className="fc3d-hud-dot" />
              <span><bdi dir="ltr">{deck.length}</bdi> بطاقة</span>
            </div>

            <div className="fc3d-hud-pill fc3d-hud-traps" aria-label="الذاكرة والفخاخ">
              <span className="fc3d-traps-label">الذاكرة والفخاخ</span>
              <span className="fc3d-traps-num" data-testid="fc3d-traps-count"><bdi dir="ltr">{trapsCount}</bdi></span>
            </div>
          </header>

          <div className="fc3d-ring-brand-header">
            <div className="fc3d-ring-brand-title-row">
              <svg className="fc3d-ring-brand-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="13.5" stroke="#9AA8A5" strokeOpacity="0.72" strokeWidth="1.2" />
                <g transform="rotate(42 16 16)">
                  <path d="M16 5L19 16H13L16 5Z" fill="#10B981" />
                  <path d="M16 27L19 16H13L16 27Z" fill="#E5ECEA" />
                </g>
                <circle cx="16" cy="16" r="2" fill="#07120E" stroke="#E5ECEA" strokeWidth="0.9" />
              </svg>
              <span className="fc3d-ring-brand-name">بوصلة العلوم</span>
            </div>
            <div className="fc3d-ring-brand-sub">
              {initialMode === 'traps' ? 'مراجعة الذاكرة والفخاخ' : 'البطاقات التعليمية'}
            </div>
          </div>

          <div ref={ringStageRef} className="fc3d-ring-stage">
            <div className="fc3d-ring-glow-ellipse" aria-hidden="true" />
            <div className="fc3d-ring-scene">
              <div className="fc3d-ring-plane">
                <div ref={ringImageRotatorRef} className="fc3d-ring-image-rotator">
                  <img
                    className="fc3d-ring-asset-img"
                    src="/assets/flashcards/compass-ring-v1.webp"
                    alt="حلقة بوصلة العلوم"
                    draggable={false}
                  />
                </div>
                <div className="fc3d-ring-inner-mask" aria-hidden="true" />
                <div ref={degreeLayerRef} className="fc3d-degree-layer" aria-hidden="true" />
                <div ref={shadowLayerRef} className="fc3d-shadow-layer" aria-hidden="true" />
                <div ref={cardOrbitLayerRef} className="fc3d-card-orbit-layer" />
              </div>
            </div>

            <div className="fc3d-center-pointer" aria-hidden="true">
              <svg viewBox="0 0 24 30" className="fc3d-pointer-svg" fill="none">
                <path d="M12 1L18.5 16L12 13L5.5 16L12 1Z" fill="url(#fc3dPtrGrad)" stroke="#E8F0EE" strokeWidth="1" strokeLinejoin="round" />
                <line x1="12" y1="13" x2="12" y2="28" stroke="#D5E0DE" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="12" cy="14" r="1.8" fill="#07120E" stroke="#E5ECEA" strokeWidth="0.9" />
                <defs>
                  <linearGradient id="fc3dPtrGrad" x1="12" y1="1" x2="12" y2="16" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6EE7B7" />
                    <stop offset="0.6" stopColor="#10B981" />
                    <stop offset="1" stopColor="#065F46" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <footer className="fc3d-ring-footer">
            <p className="fc3d-ring-hint">←&nbsp;&nbsp;اسحب للتصفّح · انقر للكشف&nbsp;&nbsp;→</p>
          </footer>
        </section>

        {/* ===================== ÉTAT 2 : CARTE & FLIP 820ms ===================== */}
        <section
          ref={cardViewRef}
          className={`fc3d-view fc3d-view-card ${view === 'card' ? 'is-active' : ''}`}
          aria-label="عرض البطاقة"
          data-testid="fc3d-card-view"
        >
          <header className="fc3d-card-top-arc">
            <div className="fc3d-mini-arc-shell" aria-hidden="true">
              <svg viewBox="0 0 390 64" className="fc3d-mini-arc-svg" fill="none" style={{ color: 'var(--fc3d-arc-stroke)' }}>
                <path d="M -8 56 Q 195 -8 398 56" stroke="var(--fc3d-arc-stroke)" strokeWidth="1.3" />
                <path d="M -8 61 Q 195 -3 398 61" stroke="#10B981" strokeOpacity="0.4" strokeWidth="0.9" />
                <g ref={horologyTicksRef} />
                <path d="M195 25L190 15H200L195 25Z" fill="#059669" stroke="#E5ECEA" strokeWidth="0.9" strokeLinejoin="round" />
              </svg>
              <div ref={arcCurrDegRef} className="fc3d-arc-deg-readout" dir="ltr">
                {activeCardIdx + 1}°
              </div>
            </div>

            <div className="fc3d-card-hud-row">
              <button
                type="button"
                className="fc3d-hud-pill fc3d-hud-btn"
                onClick={() => closeCardAndReturn()}
                aria-label="العودة إلى الحلقة"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>الحلقة</span>
              </button>

              <div className="fc3d-progress-track-wrap">
                <div className="fc3d-progress-track">
                  <div className="fc3d-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
                <span className="fc3d-progress-label">
                  <bdi dir="ltr">{masteredCount}</bdi> من <bdi dir="ltr">{initialCount}</bdi>
                </span>
              </div>

              <div className="fc3d-hud-pill fc3d-hud-traps">
                <span className="fc3d-traps-label">الذاكرة والفخاخ</span>
                <span className="fc3d-traps-num"><bdi dir="ltr">{trapsCount}</bdi></span>
              </div>
            </div>
          </header>

          <div className="fc3d-card-ring-echo" aria-hidden="true">
            <img src="/assets/flashcards/compass-ring-v1.webp" alt="" draggable={false} />
          </div>

          <main className="fc3d-card-stage">
            <div ref={cardGroundShadowRef} className="fc3d-card-ground-shadow" aria-hidden="true" />

            <div
              ref={flipTriggerRef}
              data-testid="fc3d-flip-trigger"
              className="fc3d-card-3d-wrapper is-settled-front"
              role="button"
              tabIndex={0}
              aria-label="اقلب البطاقة"
              onClick={handleToggleFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleFlip();
                }
              }}
            >
              <div ref={card3dBodyRef} className="fc3d-card-3d-body">
                <div className="fc3d-card-thickness l1" aria-hidden="true" />
                <div className="fc3d-card-thickness l2" aria-hidden="true" />
                <div className="fc3d-card-thickness l3" aria-hidden="true" />
                <div className="fc3d-card-thickness l4" aria-hidden="true" />
                <div className="fc3d-card-thickness l5" aria-hidden="true" />
                <div className="fc3d-card-thickness l6" aria-hidden="true" />
                <div ref={cardEdgeSheenRef} className="fc3d-card-edge-sheen" aria-hidden="true" />

                {/* RECTO */}
                <article className="fc3d-card-face fc3d-card-front">
                  <div className="fc3d-face-engraving fc3d-front-engraving" aria-hidden="true">
                    <img src={getUnitBgSrc(activeCard?.unitId ?? 'u1')} alt="" draggable={false} />
                    <div className="fc3d-front-radial-mask" />
                  </div>
                  <div className="fc3d-front-inner-frame" aria-hidden="true" />
                  <div ref={frontSheenRef} className="fc3d-face-sheen" aria-hidden="true" />

                  <div className="fc3d-front-top-bar">
                    <span className="fc3d-front-unit-badge">{activeCard?.unitLabel}</span>
                    {activeCard?.isErrorCard && <span className="fc3d-front-error-badge">من أخطائي</span>}
                  </div>

                  <div className="fc3d-front-center-content">
                    <div className="fc3d-front-compass-ornament" aria-hidden="true">
                      <span className="fc3d-orn-line" />
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                        <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" stroke="#10B981" strokeWidth="1.3" fill="#10B981" fillOpacity="0.22" />
                      </svg>
                      <span className="fc3d-orn-line" />
                    </div>
                    <p className="fc3d-card-question">{activeCard ? renderScientificText(activeCard.question) : null}</p>
                  </div>

                  <div className="fc3d-front-bottom-action">
                    <span className="fc3d-flip-cue-btn">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" strokeLinecap="round" />
                        <path d="M21 3v5h-5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" strokeLinecap="round" />
                      </svg>
                      <span>اقلب البطاقة</span>
                    </span>
                  </div>
                </article>

                {/* VERSO */}
                <article className="fc3d-card-face fc3d-card-back">
                  <div className="fc3d-face-engraving fc3d-back-engraving" aria-hidden="true">
                    <img src={getUnitBgSrc(activeCard?.unitId ?? 'u1')} alt="" draggable={false} />
                    <div className="fc3d-back-radial-mask" />
                  </div>
                  <div className="fc3d-back-inner-frame" aria-hidden="true" />
                  <div ref={backSheenRef} className="fc3d-face-sheen" aria-hidden="true" />

                  <header className="fc3d-back-header-band">
                    <div className="fc3d-back-band-inner">
                      {activeCard?.keyTerm ? (
                        <>
                          <span className="fc3d-back-band-title">المصطلح المفتاحي</span>
                          <span className="fc3d-back-band-term">
                            {renderScientificText(activeCard.keyTerm)}
                          </span>
                        </>
                      ) : (
                        <span className="fc3d-back-band-term">الإجابة النموذجية</span>
                      )}
                    </div>
                  </header>

                  <div className="fc3d-back-body">
                    <div className="fc3d-back-answer-block">
                      <p className="fc3d-card-answer">{activeCard ? renderScientificText(activeCard.answer) : null}</p>
                      {activeCard && activeCard.bullets.length > 0 && (
                        <ul className="fc3d-card-bullets">
                          {activeCard.bullets.map((b, i) => (
                            <li key={i}>{renderScientificText(b)}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {activeCard?.trap && (
                      <div className="fc3d-exam-trap-box">
                        <div className="fc3d-trap-box-header">
                          <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
                            <path d="M10 2.5L18 16.5H2L10 2.5Z" stroke="#9A3412" strokeWidth="1.6" strokeLinejoin="round" />
                            <path d="M10 8v4M10 14.3h.01" stroke="#9A3412" strokeWidth="1.6" strokeLinecap="round" />
                          </svg>
                          <span>فخّ الامتحان</span>
                        </div>
                        <p className="fc3d-trap-box-text">{renderScientificText(activeCard.trap)}</p>
                      </div>
                    )}
                  </div>

                  <footer className="fc3d-back-footer-meta">
                    <span>{activeCard?.unitLabel}</span>
                    <span className="fc3d-back-tap-hint">اضغط للرجوع إلى السؤال</span>
                  </footer>
                </article>
              </div>
            </div>
          </main>

          <footer ref={evalBarRef} className="fc3d-eval-bar">
            <button
              type="button"
              data-testid="fc3d-btn-knew"
              className="fc3d-eval-btn fc3d-eval-knew"
              onClick={(e) => {
                e.stopPropagation();
                handleGrade(true);
              }}
            >
              <span>✓</span>
              <span>عرفتها</span>
            </button>
            <button
              type="button"
              data-testid="fc3d-btn-missed"
              className="fc3d-eval-btn fc3d-eval-missed"
              onClick={(e) => {
                e.stopPropagation();
                handleGrade(false);
              }}
            >
              <span>✕</span>
              <span>ما عرفتهاش</span>
            </button>
          </footer>
        </section>

        {/* ===================== ÉCRAN VIDE (TRAPS = 0) ===================== */}
        {isTrapsEmpty && view === 'ring' && (
          <div className="fc3d-done-banner" data-testid="fc3d-traps-empty">
            <div className="fc3d-done-card">
              <div className="fc3d-done-icon">✓</div>
              <h2>لا توجد فخاخ مسجّلة حاليًا</h2>
              <p>سجلّ الأخطاء والفخاخ نظيف تمامًا. يمكنك بدء جلسة مراجعة عادية الآن.</p>
              <button type="button" className="fc3d-start-btn" onClick={handleOpenSetup}>
                ابدأ جلسة عادية
              </button>
              <button type="button" className="fc3d-secondary-btn" onClick={onFermer}>
                العودة
              </button>
            </div>
          </div>
        )}

        {/* ===================== ÉCRAN BILAN DE FIN (M === 0) ===================== */}
        {showDoneBanner && (
          <div className="fc3d-done-banner" data-testid="fc3d-done-banner">
            <div className="fc3d-done-card">
              <div className="fc3d-done-icon">✓</div>
              <h2>أحسنت! اكتملت الحزمة</h2>
              <p>تم إنهاء مراجعة جميع بطاقات هذه الجلسة بنجاح.</p>
              <div className="fc3d-done-stats">
                <div className="fc3d-done-stat">المتقَنة: <bdi dir="ltr">{masteredCount}</bdi></div>
                <div className="fc3d-done-stat">الفخاخ: <bdi dir="ltr">{trapsCount}</bdi></div>
              </div>
              {trapsCount > 0 && (
                <button
                  type="button"
                  data-testid="fc3d-review-traps-btn"
                  className="fc3d-start-btn"
                  onClick={handleReviewTrapsFromSummary}
                >
                  راجع الفخاخ في الحلقة
                </button>
              )}
              <button
                type="button"
                data-testid="fc3d-new-session-btn"
                className={trapsCount > 0 ? 'fc3d-secondary-btn' : 'fc3d-start-btn'}
                onClick={handleOpenSetup}
              >
                جلسة جديدة
              </button>
              <button type="button" className="fc3d-secondary-btn" onClick={onFermer}>
                العودة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 4. Cartographie Exacte des Couleurs & Tailles Codées en Dur

### 4.1 Principales couleurs hex codées en dur dans `src/components/**/*.tsx` (hors tests)

#### Verts / Émeraudes

- **`#1f4a3d`** — ex. :
  - `src/components/AudioMourchidBloc.tsx:124` → `className={'rounded-xl border bg-paper px-3 py-2.5 transition-colors dark:border-[#1F4A3D] dark:bg-[#0D211B] ${`
  - `src/components/AudioMourchidBloc.tsx:163` → `className="shrink-0 rounded-lg border border-line bg-bg px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:border-emer…`
  - `src/components/AudioMourchidBloc.tsx:170` → `<p className="mt-2.5 border-t border-line/70 pt-2 text-xs leading-relaxed text-ink-soft dark:border-[#1F4A3D]">`
- **`#0d211b`** — ex. :
  - `src/components/AudioMourchidBloc.tsx:124` → `className={'rounded-xl border bg-paper px-3 py-2.5 transition-colors dark:border-[#1F4A3D] dark:bg-[#0D211B] ${`
  - `src/components/BibliothequeResumesLecons.tsx:114` → `className={'rounded-xl border bg-paper p-3 transition-colors dark:border-[#1F4A3D] dark:bg-[#0D211B] ${`
  - `src/components/BibliothequeResumesLecons.tsx:225` → `className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-mute focus:border-emerald-500/60 focus:…`
- **`#122a23`** — ex. :
  - `src/components/AudioMourchidBloc.tsx:126` → `? 'border-emerald-500/50 bg-sage-soft/25 dark:bg-[#122A23]'`
  - `src/components/AudioMourchidBloc.tsx:154` → `className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold tabular-nums text-mute dark:bg-[#122A23]"`
  - `src/components/AudioMourchidBloc.tsx:163` → `className="shrink-0 rounded-lg border border-line bg-bg px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:border-emer…`
- **`#0f4c3a`** — ex. :
  - `src/components/AudioMourchidBloc.tsx:140` → `enLecture ? 'bg-[#0B3A2C]' : 'bg-[#0F4C3A] hover:bg-[#136049]'`
  - `src/components/BibliothequeResumesLecons.tsx:131` → `: 'bg-[#0F4C3A] text-white hover:bg-[#136049]'`
  - `src/components/LeconStepperBar.tsx:93` → `? 'bg-[#0F4C3A] text-white ring-2 ring-emerald-500/35 dark:bg-emerald-600'`
- **`#136049`** — ex. :
  - `src/components/AudioMourchidBloc.tsx:140` → `enLecture ? 'bg-[#0B3A2C]' : 'bg-[#0F4C3A] hover:bg-[#136049]'`
  - `src/components/BibliothequeResumesLecons.tsx:131` → `: 'bg-[#0F4C3A] text-white hover:bg-[#136049]'`
  - `src/components/LeconStepperBar.tsx:172` → `className="min-h-[48px] flex-1 rounded-xl bg-[#0F4C3A] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#136049] dark:bg-e…`
- **`#10b981`** — ex. :
  - `src/components/BoussoleMark.tsx:78` → `{/* Pointe Nord-Est en vert émeraude (#10B981) avec facette (#059669) */}`
  - `src/components/BoussoleMark.tsx:79` → `<polygon points="32,11 37.5,32 32,32" fill="#10B981" />`
  - `src/components/FigureSujet.tsx:325` → `const ring = (selected || locked) ? <circle cx={cx} cy={cy} r="7" fill="none" stroke={locked ? '#10b981' : '#0ea5e9'} strokeWidth="2" /> : n…`
- **`#059669`** — ex. :
  - `src/components/BoussoleMark.tsx:78` → `{/* Pointe Nord-Est en vert émeraude (#10B981) avec facette (#059669) */}`
  - `src/components/BoussoleMark.tsx:80` → `<polygon points="32,11 26.5,32 32,32" fill="#059669" />`
  - `src/components/FigureSujet.tsx:326` → `if (s.marque === 'carre') return <g key={i} {...common}><rect x={cx - 3} y={cy - 3} width="6" height="6" fill={locked ? '#10b981' : '#fff'} …`
- **`#047857`** — ex. :
  - `src/components/ConsentementInitial.tsx:131` → `className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#047857]"`
  - `src/components/Masari.tsx:592` → `? 'bg-[#047857] text-white shadow-xs'`
  - `src/components/ModalPassBac.tsx:268` → `<span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#047857] text-white">`
- **`#2f5d47`** — ex. :
  - `src/components/FigureSujet.tsx:12` → `forest: '#2f5d47',`
  - `src/components/FigureSujet.tsx:47` → `const C = '#2f5d47';`
  - `src/components/FigureSujet.tsx:139` → `<rect x="8" y="92" width="404" height="54" rx="4" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.6" />`
- **`#c8dfd0`** — ex. :
  - `src/components/FigureSujet.tsx:123` → `<rect x="8" y="8" width="404" height="82" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficiels.tsx:63` → `<rect x="228" y="168" width="172" height="38" rx="6" fill="#ffffff" stroke="#c8dfd0" strokeWidth="1" />`
  - `src/components/SchemasBacOfficiels.tsx:133` → `<rect x="10" y="12" width="400" height="86" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />`
- **`#1e5a40`** — ex. :
  - `src/components/FigureSujet.tsx:124` → `<rect x="330" y="14" width="74" height="22" rx="6" fill="#1e5a40" />`
  - `src/components/FigureSujet.tsx:128` → `<text x="206" y="27" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e5a40">`
  - `src/components/FigureSujet.tsx:179` → `<rect x="136" y="88" width="44" height="62" rx="10" fill="#1e5a40" stroke="#143d2b" strokeWidth="1.5" />`
- **`#173c35`** — ex. :
  - `src/components/FigureSujet.tsx:141` → `<text x="379" y="139" textAnchor="middle" fontSize="8" fontWeight="800" fill="#173c35">`
  - `src/components/SchemasBacOfficielsSuite.tsx:33` → `<rect x="14" y="10" width="392" height="24" rx="6" fill="#173c35" />`
  - `src/components/SchemasBacOfficielsSuite.tsx:96` → `<rect x="12" y="10" width="396" height="24" rx="6" fill="#173c35" />`
- **`#0f766e`** — ex. :
  - `src/components/FigureSujet.tsx:160` → `<rect x="54" y="88" width="28" height="62" rx="6" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />`
  - `src/components/SchemasBacOfficiels.tsx:59` → `<circle cx="378" cy="118" r="14" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />`
  - `src/components/SchemasBacOfficiels.tsx:146` → `<text x="274" y="54" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">SIRT1</text>`
- **`#115e59`** — ex. :
  - `src/components/FigureSujet.tsx:160` → `<rect x="54" y="88" width="28" height="62" rx="6" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />`
  - `src/components/FigureSujet.tsx:161` → `<ellipse cx="68" cy="68" rx="33" ry="16" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" />`
  - `src/components/SchemasBacOfficiels.tsx:59` → `<circle cx="378" cy="118" r="14" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />`
- **`#0d9488`** — ex. :
  - `src/components/FigureSujet.tsx:161` → `<ellipse cx="68" cy="68" rx="33" ry="16" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" />`
  - `src/components/SchemasBacOfficiels.tsx:411` → `<rect x="46" y="42" width="54" height="22" rx="6" fill="#0d9488" stroke="#115e59" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:774` → `<path d="M262 66 L262 52 L274 44 L286 52 M262 52 L250 44" stroke="#0d9488" strokeWidth="2" fill="none" />`

#### Neutres / Fonds / Bordures

- **`#cbd5e1`** — ex. :
  - `src/components/BoussoleMark.tsx:39` → `className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]"`
  - `src/components/BoussoleMark.tsx:44` → `<g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeLinecap="round" strokeOpacity="0.45">`
  - `src/components/BoussoleMark.tsx:55` → `<g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeWidth="1.9" strokeLinecap="round">`
- **`#e2e8f0`** — ex. :
  - `src/components/BoussoleMark.tsx:90` → `className="fill-[#94A3B8] stroke-[#475569] dark:fill-[#E2E8F0] dark:stroke-[#CBD5E1]"`
  - `src/components/SchemasBacOfficiels.tsx:297` → `<circle cx="347" cy="124" r="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />`
  - `src/components/SchemasUltimesSvg.tsx:201` → `<line x1="56" y1={y} x2="388" y2={y} stroke="#e2e8f0" strokeWidth="1" />`
- **`#ffffff`** — ex. :
  - `src/components/CarteAtelierSvg.tsx:51` → `badgeText: '#ffffff',`
  - `src/components/FigureSujet.tsx:125` → `<text x="367" y="29" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">`
  - `src/components/FigureSujet.tsx:147` → `<text x="367" y="217" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">`
- **`#3a403b`** — ex. :
  - `src/components/FigureSujet.tsx:16` → `ink: '#3a403b',`
  - `src/components/FigureSujet.tsx:227` → `return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a403b" strokeWidth="1.4" />;`
  - `src/components/FigureSujet.tsx:269` → `<text key={'ty${v}'} x={BX0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#3a403b">`
- **`#fff`** — ex. :
  - `src/components/FigureSujet.tsx:75` → `<rect x="246" y="8" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />`
  - `src/components/FigureSujet.tsx:90` → `<rect x="246" y="102" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />`
  - `src/components/FigureSujet.tsx:326` → `if (s.marque === 'carre') return <g key={i} {...common}><rect x={cx - 3} y={cy - 3} width="6" height="6" fill={locked ? '#10b981' : '#fff'} …`
- **`#e2e8e1`** — ex. :
  - `src/components/FigureSujet.tsx:75` → `<rect x="246" y="8" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />`
  - `src/components/FigureSujet.tsx:90` → `<rect x="246" y="102" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />`
  - `src/components/FigureSujet.tsx:263` → `<line key={'g${v}'} x1={BX0} y1={py(v)} x2={BX1} y2={py(v)} stroke="#e2e8e1" strokeWidth="1" />`
- **`#fbfaf5`** — ex. :
  - `src/components/FigureSujet.tsx:121` → `<rect x="0" y="0" width="420" height="240" rx="10" fill="#fbfaf5" />`
  - `src/components/SchemasBacOfficiels.tsx:33` → `<rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />`
  - `src/components/SchemasBacOfficiels.tsx:130` → `<rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />`
- **`#eef6f0`** — ex. :
  - `src/components/FigureSujet.tsx:123` → `<rect x="8" y="8" width="404" height="82" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficiels.tsx:36` → `<rect x="218" y="10" width="192" height="206" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:133` → `<rect x="10" y="12" width="400" height="86" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />`
- **`#fef2f2`** — ex. :
  - `src/components/FigureSujet.tsx:214` → `<rect x="195" y="154" width="112" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />`
  - `src/components/SchemasBacOfficiels.tsx:75` → `<rect x="179" y="64" width="60" height="30" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:83` → `<rect x="10" y="10" width="172" height="206" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />`
- **`#f7f9f8`** — ex. :
  - `src/components/FigureSujet.tsx:540` → `<div className={'mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 dark:border-emerald-80…`
  - `src/components/FigureSujet.tsx:548` → `className={'mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 text-start transition-opaci…`
  - `src/components/FigureSujet.tsx:598` → `<div className="mt-3 touch-pinch-zoom overflow-auto rounded-xl border border-[var(--studio-border)] bg-[#F7F9F8] p-2 dark:border-emerald-800…`
- **`#e4ece7`** — ex. :
  - `src/components/FigureSujet.tsx:540` → `<div className={'mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 dark:border-emerald-80…`
  - `src/components/FigureSujet.tsx:548` → `className={'mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 text-start transition-opaci…`
  - `src/components/FigureSujet.tsx:598` → `<div className="mt-3 touch-pinch-zoom overflow-auto rounded-xl border border-[var(--studio-border)] bg-[#F7F9F8] p-2 dark:border-emerald-800…`
- **`#f3f6f4`** — ex. :
  - `src/components/Principal.tsx:227` → `className="font-naskh text-[26px] font-black leading-tight text-[#F3F6F4] sm:text-3xl"`
  - `src/components/SessionRapide23h.tsx:477` → `<h1 className="font-naskh text-2xl font-black leading-snug text-[#F3F6F4]">`
  - `src/components/SessionRapide23h.tsx:489` → `className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-emerald-300/20 bg-white/[0.06] px-3 py-2.5 text-[11p…`
- **`#e5ecea`** — ex. :
  - `src/components/flashcards3d/Flashcards3D.tsx:46` → `<path d="M32 54L37.5 32H26.5L32 54Z" fill="#E5ECEA" fill-opacity="0.9" stroke="#9AA8A5" stroke-width="0.8" stroke-linejoin="round" />`
  - `src/components/flashcards3d/Flashcards3D.tsx:48` → `<circle cx="32" cy="32" r="3.4" fill="#07120E" stroke="#E5ECEA" stroke-width="1.2" />`
  - `src/components/flashcards3d/Flashcards3D.tsx:1044` → `<path d="M32 54L38 32H26L32 54Z" fill="#E5ECEA" />`
- **`#081612`** — ex. :
  - `src/components/BibliothequeResumesLecons.tsx:274` → `className="overflow-hidden rounded-2xl border border-line bg-bg/50 dark:border-[#1F4A3D] dark:bg-[#081612]"`
  - `src/components/LecteurLecon.tsx:222` → `className={'mx-auto mt-3 grid max-w-3xl gap-1 rounded-2xl border border-line bg-cream p-1 dark:border-[#1F4A3D] dark:bg-[#081612] ${`
  - `src/components/Mourchid.tsx:425` → `className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-bg p-1 dark:border-[#1F4A3D] dark:bg-[#081612]"`
- **`#1b1406`** — ex. :
  - `src/components/EcranParametres.tsx:102` → `: 'bg-[#D4AF37] text-[#1b1406]'`
  - `src/components/EcranParametres.tsx:142` → `: 'border border-[#c89f3d] bg-[#D4AF37] text-[#1b1406] shadow-xs hover:brightness-95'`
  - `src/components/PassBacTopBanner.tsx:42` → `className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-xl border border-[#c89f3d] bg-[#D4AF37] px-3 text-[11px] fo…`

#### Autres (bleus, accents, etc.)

- **`#64748b`** — ex. :
  - `src/components/BoussoleMark.tsx:84` → `className="fill-[#64748B] stroke-[#475569] dark:fill-[#F8FAFC] dark:stroke-[#CBD5E1]"`
  - `src/components/SchemasBacOfficiels.tsx:176` → `<text x="349" y="172" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748b" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:227` → `<text x="378" y="109" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#64748b" direction="rtl">`
- **`#475569`** — ex. :
  - `src/components/BoussoleMark.tsx:84` → `className="fill-[#64748B] stroke-[#475569] dark:fill-[#F8FAFC] dark:stroke-[#CBD5E1]"`
  - `src/components/BoussoleMark.tsx:90` → `className="fill-[#94A3B8] stroke-[#475569] dark:fill-[#E2E8F0] dark:stroke-[#CBD5E1]"`
  - `src/components/FigureSujet.tsx:134` → `<g fontSize="8.5" fontWeight="700" fill="#475569">`
- **`#94a3b8`** — ex. :
  - `src/components/BoussoleMark.tsx:90` → `className="fill-[#94A3B8] stroke-[#475569] dark:fill-[#E2E8F0] dark:stroke-[#CBD5E1]"`
  - `src/components/SchemasBacOfficiels.tsx:226` → `<line x1="347" y1="88" x2="347" y2="122" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />`
  - `src/components/SchemasBacOfficiels.tsx:1303` → `<path d="M12 60 H164 L268 188 L234 206 L138 92 H12 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.6" />`
- **`#2563eb`** — ex. :
  - `src/components/FigureSujet.tsx:208` → `<path d="M298 110 L287 112 M261 112 L254 112 M228 112 L217 112 M191 112 L180 112" stroke="#2563eb" strokeWidth="2.2" />`
  - `src/components/FigureSujet.tsx:209` → `<path d="M168 88 Q180 54 198 34" fill="none" stroke="#2563eb" strokeWidth="1.8" />`
  - `src/components/FigureSujet.tsx:210` → `<polygon points="193,34 201,32 199,40" fill="#2563eb" />`
- **`#1d4ed8`** — ex. :
  - `src/components/FigureSujet.tsx:211` → `<text x="206" y="102" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1d4ed8">e⁻</text>`
  - `src/components/SchemasBacOfficiels.tsx:1135` → `<text x="90" y="29" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1d4ed8" direction="rtl">بحر (رواسب)</text>`
  - `src/components/SchemasBacOfficiels.tsx:1242` → `<text x="64" y="32" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1d4ed8">0 Km</text>`
- **`#d1e3db`** — ex. :
  - `src/components/LeconStepperBar.tsx:162` → `className="min-h-[48px] rounded-xl border border-line bg-paper px-4 text-xs font-extrabold text-ink-soft transition-colors hover:border-emer…`
  - `src/components/LecteurLecon.tsx:188` → `className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft dark:bg-[#…`
  - `src/components/LecteurLecon.tsx:292` → `<p className="rounded-xl border border-line/70 bg-bg/70 px-3 py-2 text-xs leading-relaxed text-ink-soft dark:border-[#1F4A3D] dark:bg-[#122A…`
- **`#fef3c7`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:53` → `<rect x="266" y="138" width="96" height="19" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />`
  - `src/components/SchemasBacOfficiels.tsx:244` → `<rect x="204" y="102" width="44" height="18" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:314` → `<rect x="160" y="42" width="100" height="36" rx="7" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />`
- **`#334155`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:67` → `<text x="314" y="198" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#334155" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:219` → `<text x="347" y="30" textAnchor="middle" fontSize="9" fontWeight="800" fill="#334155" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:293` → `<text x="347" y="58" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#334155">D1 · Ser264</text>`
- **`#fee2e2`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:102` → `<rect x="44" y="114" width="104" height="22" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficiels.tsx:186` → `<rect x="148" y="138" width="92" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.4" />`
  - `src/components/SchemasBacOfficiels.tsx:344` → `<rect x="44" y="112" width="58" height="22" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="3 2" />`
- **`#fde68a`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:263` → `<rect x="46" y="108" width="40" height="16" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:375` → `<rect x="334" y="76" width="26" height="20" rx="5" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficiels.tsx:391` → `<circle cx="195" cy="70" r="8" fill="#fde68a" />`
- **`#0284c7`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:591` → `<rect x="210" y="152" width="174" height="26" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficielsSuite.tsx:122` → `<rect x="358" y="54" width="50" height="58" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />`
  - `src/components/SchemasUltimesSvg.tsx:479` → `<path d="M242 132 L272 114" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="3 2" />`
- **`#0369a1`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:592` → `<text x="297" y="169" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0369a1">`
  - `src/components/SchemasBacOfficielsSuite.tsx:123` → `<text x="383" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0369a1">4</text>`
  - `src/components/SchemasUltimesSvg.tsx:480` → `<text x="234" y="114" textAnchor="end" fontSize="9.2" fontWeight="800" fill="#0369a1">تحرير H₂O (تجفيف)</text>`
- **`#dbeafe`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:1134` → `<rect x="30" y="14" width="360" height="22" fill="#dbeafe" stroke="#60a5fa" strokeWidth="1" />`
  - `src/components/SchemasBacOfficiels.tsx:1241` → `<rect x="14" y="12" width="392" height="44" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />`
  - `src/components/SchemasBacOfficiels.tsx:1293` → `<rect x="12" y="24" width="166" height="36" fill="#dbeafe" />`
- **`#5e3f0c`** — ex. :
  - `src/components/flashcards/GrowingTreeSvg.tsx:25` → `<ellipse cx="60" cy="96" rx="6.5" ry="4.6" fill="#5e3f0c" />`
  - `src/components/flashcards/GrowingTreeSvg.tsx:59` → `<path d="M60 100C59 80 58 62 60 42" stroke="#5e3f0c" strokeWidth="7" fill="none" strokeLinecap="round" />`
  - `src/components/flashcards/GrowingTreeSvg.tsx:60` → `<path d="M60 78C52 74 49 66 50 59M60 66C68 62 71 54 70 47" stroke="#5e3f0c" strokeWidth="3.6" fill="none" strokeLinecap="round" />`
- **`#f2cfa9`** — ex. :
  - `src/components/FigureSujet.tsx:145` → `<rect x="8" y="148" width="404" height="84" rx="8" fill="#fef3e8" stroke="#f2cfa9" strokeWidth="1.2" />`
  - `src/components/SchemasBacOfficiels.tsx:1104` → `<rect x="10" y="14" width="94" height="196" rx="8" fill="#fef3e8" stroke="#f2cfa9" strokeWidth="1.2" />`

#### Rouges / Ambres / Alertes

- **`#d4af37`** — ex. :
  - `src/components/BoussoleMark.tsx:96` → `<circle cx="32" cy="32" r="4.2" fill="#D4AF37" />`
  - `src/components/EcranParametres.tsx:102` → `: 'bg-[#D4AF37] text-[#1b1406]'`
  - `src/components/EcranParametres.tsx:142` → `: 'border border-[#c89f3d] bg-[#D4AF37] text-[#1b1406] shadow-xs hover:brightness-95'`
- **`#dc2626`** — ex. :
  - `src/components/FigureSujet.tsx:14` → `clay: '#dc2626',`
  - `src/components/FigureSujet.tsx:48` → `const C2 = '#dc2626';`
  - `src/components/FigureSujet.tsx:214` → `<rect x="195" y="154" width="112" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />`
- **`#9a3412`** — ex. :
  - `src/components/FigureSujet.tsx:146` → `<rect x="330" y="202" width="74" height="22" rx="6" fill="#9a3412" />`
  - `src/components/FigureSujet.tsx:150` → `<text x="242" y="202" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9a3412">`
  - `src/components/SchemasBacOfficiels.tsx:1105` → `<text x="57" y="32" textAnchor="middle" fontSize="9" fontWeight="900" fill="#9a3412" direction="rtl">`
- **`#b45309`** — ex. :
  - `src/components/FigureSujet.tsx:153` → `<g fontSize="9" fontWeight="800" fill="#b45309">`
  - `src/components/FigureSujet.tsx:169` → `<path d="M68 184 L68 154" stroke="#b45309" strokeWidth="2.4" />`
  - `src/components/FigureSujet.tsx:170` → `<polygon points="63,157 73,157 68,148" fill="#b45309" />`
- **`#d97706`** — ex. :
  - `src/components/FigureSujet.tsx:181` → `<path d="M140 50 L152 84" stroke="#d97706" strokeWidth="1.8" />`
  - `src/components/FigureSujet.tsx:182` → `<polygon points="148,82 155,80 154,88" fill="#d97706" />`
  - `src/components/FigureSujet.tsx:203` → `<path d="M304 50 L316 84" stroke="#d97706" strokeWidth="1.8" />`
- **`#b91c1c`** — ex. :
  - `src/components/FigureSujet.tsx:215` → `<text x="251" y="170" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#b91c1c" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:76` → `<text x="209" y="77" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">•OH</text>`
  - `src/components/SchemasBacOfficiels.tsx:77` → `<text x="209" y="89" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#b91c1c" direction="rtl">`
- **`#92400e`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:54` → `<text x="314" y="151" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#92400e" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:245` → `<text x="226" y="114" textAnchor="middle" fontSize="8" fontWeight="800" fill="#92400e">P53A</text>`
  - `src/components/SchemasBacOfficiels.tsx:315` → `<text x="210" y="57" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#92400e">Atz + GSH</text>`
- **`#fecaca`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:83` → `<rect x="10" y="10" width="172" height="206" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />`
  - `src/components/SchemasBacOfficiels.tsx:107` → `<rect x="20" y="150" width="152" height="56" rx="6" fill="#ffffff" stroke="#fecaca" strokeWidth="1" />`
  - `src/components/SchemasBacOfficiels.tsx:169` → `<rect x="10" y="110" width="400" height="88" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />`
- **`#991b1b`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:103` → `<text x="96" y="128" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#991b1b">`
  - `src/components/SchemasBacOfficiels.tsx:108` → `<text x="96" y="166" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#991b1b" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:187` → `<text x="194" y="158" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#991b1b" direction="rtl">`
- **`#7f1d1d`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:303` → `<text x="347" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7f1d1d" direction="rtl">`
  - `src/components/SchemasBacOfficiels.tsx:914` → `<text x="109" y="162" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#7f1d1d">`
  - `src/components/SchemasBacOfficiels.tsx:972` → `<rect x="292" y="66" width="84" height="78" rx="14" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.6" />`
- **`#f59e0b`** — ex. :
  - `src/components/SchemasUltimesSvg.tsx:408` → `<rect x="56" y="22" width="334" height="16" rx="4" fill="#fef3c7" stroke="#f59e0b" />`
  - `src/components/SchemasUltimesSvg.tsx:495` → `<circle key={idx} cx={cx} cy={cy} r="4" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />`
  - `src/components/bac/GrilleCorrection025.tsx:153` → `? 'border-[#f59e0b] bg-[#fef3c7]/80 text-[#92400e] dark:border-amber-500/50 dark:bg-amber-950/45 dark:text-amber-200'`
- **`#7c2d12`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:1163` → `<text x="396" y="138" textAnchor="end" fontSize="7.6" fontWeight="800" fill="#7c2d12">2900 Km</text>`
  - `src/components/SchemasBacOfficielsSuite.tsx:140` → `<text x="302" y="166" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#7c2d12" direction="rtl">`
  - `src/components/SchemasUltimesSvg.tsx:477` → `<text x="352" y="156" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c2d12">البرنس العلوي</text>`
- **`#f2c15c`** — ex. :
  - `src/components/CarteAtelierSvg.tsx:730` → `{ fill: '#f2c15c', stroke: '#b07d22', label: '#1f1606' },`
  - `src/components/flashcards/GrowingTreeSvg.tsx:66` → `<circle cx="50" cy="41" r="2.7" fill="#f2c15c" />`
  - `src/components/flashcards/GrowingTreeSvg.tsx:67` → `<circle cx="70" cy="39" r="2.7" fill="#f2c15c" />`
- **`#c89f3d`** — ex. :
  - `src/components/EcranParametres.tsx:142` → `: 'border border-[#c89f3d] bg-[#D4AF37] text-[#1b1406] shadow-xs hover:brightness-95'`
  - `src/components/PassBacTopBanner.tsx:42` → `className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-xl border border-[#c89f3d] bg-[#D4AF37] px-3 text-[11px] fo…`
  - `src/components/masari/UniteRoomPanel.tsx:414` → `className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#c89f3d] bg-[#e8c468] px-5 text-xs font-blac…`
- **`#78350f`** — ex. :
  - `src/components/SchemasBacOfficiels.tsx:264` → `<text x="66" y="119" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#78350f">P53A</text>`
  - `src/components/SchemasBacOfficiels.tsx:376` → `<text x="347" y="89" textAnchor="middle" fontSize="8" fontWeight="900" fill="#78350f">Ca²⁺</text>`
  - `src/components/SchemasBacOfficiels.tsx:1114` → `<text x="57" y="168" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#78350f">8</text>`

### 4.2 Micro-tailles de police (`text-[9.5px]`, `text-[10px]`, `text-[10.5px]`, `text-[11px]`) — 678 lignes repérées (échantillon représentatif de 50)

- `src/components/Ana.tsx:391` → `<span className="tnum text-[10.5px] font-black text-[var(--studio-emerald)]">`
- `src/components/Ana.tsx:471` → `<p className="mt-2 text-[11px] text-[var(--studio-ink-muted)] tnum">`
- `src/components/Ana.tsx:561` → `<p className="mt-1 text-[11px] text-[var(--studio-ink-muted)]">`
- `src/components/ArbreAnalyse.tsx:204` → `<p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">أولوية بوصلة التوجيه الآن</p>`
- `src/components/ArbreAnalyse.tsx:232` → `<p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">وحدتك الأقوى</p>`
- `src/components/ArbreAnalyse.tsx:258` → `<p className="text-[11px] font-extrabold text-[var(--studio-brass)]">`
- `src/components/ArbreAnalyse.tsx:384` → `<span className="rounded-md bg-[var(--studio-danger-bg)] px-2 py-0.5 text-[10.5px] font-black text-[var(--studio-danger-ink)]">`
- `src/components/ArbreAnalyse.tsx:388` → `<span className="text-[10.5px] font-bold text-[var(--studio-ink-muted)]">`
- `src/components/ArbreAnalyse.tsx:478` → `<p className="text-[11px] font-bold text-[var(--studio-danger-ink)]">`
- `src/components/ArbreAnalyse.tsx:482` → `<p className="mt-1 text-[10px] text-[var(--studio-ink-muted)]">`
- `src/components/ArbreAnalyse.tsx:506` → `<p className="mt-1 text-[10px] text-[var(--studio-ink-muted)]">`
- `src/components/AtelierCadre.tsx:32` → `className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-forest/25 bg-paper px-2.5 text-[11px] font-extrabold text-forest tr…`
- `src/components/AudioMourchidBloc.tsx:154` → `className="shrink-0 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold tabular-nums text-mute dark:bg-[#122A23]"`
- `src/components/AudioMourchidBloc.tsx:163` → `className="shrink-0 rounded-lg border border-line bg-bg px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:border-emer…`
- `src/components/BadgeRelecture.tsx:14` → `<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sage bg-sage-soft/60 px-3 py-1.5 text-[11px] text…`
- `src/components/BadgeRelecture.tsx:24` → `<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-1.5 text-[11px] text-mute">`
- `src/components/BaguetteXp.tsx:120` → `<span className="mt-1 hidden items-center gap-1 whitespace-nowrap text-[10px] font-bold leading-none text-mute sm:flex">`
- `src/components/BaguetteXp.tsx:144` → `<p className="truncate text-[11px] text-mute">`
- `src/components/BandeauBoussole.tsx:60` → `<p className="text-[11px] font-black text-[var(--studio-emerald)]">`
- `src/components/BandeauBoussole.tsx:105` → `<span className="text-[11px] font-black text-[var(--studio-emerald)]">`
- `src/components/BandeauBoussole.tsx:110` → `<span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">`
- `src/components/BaniTexteScientifique.tsx:182` → `className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-bg px-2.5 text-[11px] font-extrabold text-ink transition hove…`
- `src/components/BaniTexteScientifique.tsx:246` → `<p className="text-[11px] font-extrabold text-forest">`
- `src/components/BaniTexteScientifique.tsx:336` → `<p className="mt-2 text-[11px] font-bold text-clay">`
- `src/components/BaniTexteScientifique.tsx:356` → `<p className="text-[11px] font-extrabold text-forest">`
- `src/components/BaniTexteScientifique.tsx:418` → `<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">`
- `src/components/BibliothequeResumesLecons.tsx:138` → `<p className="truncate text-[11px] font-bold text-emerald-700 dark:text-emerald-300">`
- `src/components/BibliothequeResumesLecons.tsx:150` → `className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold tabular-nums text-mute dark:bg-[#122A23]"`
- `src/components/BibliothequeResumesLecons.tsx:165` → `className="text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-300"`
- `src/components/BibliothequeResumesLecons.tsx:286` → `<span className="ms-2 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-mute dark:bg-[#122A23]">`
- `src/components/BoussoleAideSheet.tsx:144` → `<span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px] font-black text-forest-…`
- `src/components/BoutonPartagerCarte.tsx:55` → `className={'min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${`
- `src/components/BoutonPartagerCarte.tsx:68` → `className={'min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${`
- `src/components/CarteHorsLigne.tsx:150` → `<p className="mt-0.5 text-[11px] text-mute">`
- `src/components/CarteHorsLigne.tsx:235` → `<p className="text-[11px] text-mute">`
- `src/components/CarteHorsLigne.tsx:239` → `<p className="text-[11px] font-semibold leading-relaxed text-amber-800">`
- `src/components/CarteHorsLigne.tsx:248` → `<p className="tnum text-[11px] text-mute">`
- `src/components/CarteHorsLigne.tsx:270` → `<p className="tnum text-[11px] text-mute">`
- `src/components/CarteLecon.tsx:40` → `<p className="text-[10px] font-extrabold tracking-wide text-forest">{libelles[i]}</p>`
- `src/components/CarteMindmapLecon.tsx:82` → `<span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-honey-ink">`
- `src/components/CarteMindmapLecon.tsx:86` → `<span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-extrabold text-forest-deep">`
- `src/components/CarteMindmapLecon.tsx:93` → `<span className="inline-flex items-center gap-1 rounded-full bg-line/70 px-2 py-0.5 text-[10px] font-bold text-mute">`
- `src/components/CarteMindmapLecon.tsx:100` → `<span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-forest">`
- `src/components/CarteMindmapLecon.tsx:129` → `<span className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] font-bold text-forest">`
- `src/components/CarteMindmapLecon.tsx:131` → `<span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-paper px-2 py-0.5 text-[10px] font-extrabold text-…`
- `src/components/CarteMindmapLecon.tsx:144` → `<p className="text-[10px] font-extrabold text-forest">السؤال المحوري</p>`
- `src/components/CarteMindmapLecon.tsx:175` → `<p className="text-[10px] font-extrabold text-forest">٣ نقاط سريعة للتذكّر</p>`
- `src/components/CarteMindmapLecon.tsx:182` → `<span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-[11px] font-black text-forest-deep">`
- `src/components/CarteMindmapLecon.tsx:192` → `<p className="text-[10px] font-extrabold text-honey-ink">فخّ البكالوريا</p>`
- `src/components/CarteMindmapLecon.tsx:236` → `<p className="text-[10px] font-semibold text-mute">`

### 4.3 Cibles tactiles inférieures à 44px (`min-h-[30px..40px]`) — 171 lignes repérées (échantillon représentatif de 40)

- `src/components/Ana.tsx:329` → `className="inline-flex min-h-[38px] max-w-full items-center gap-2 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-s…`
- `src/components/ArbreAnalyse.tsx:292` → `className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-[var(--studio-emerald)] transition-colors hover:bg-[var(--studio-emerald-so…`
- `src/components/ArbreAnalyse.tsx:302` → `className="studio-btn-quiet min-h-[36px] px-3 text-xs font-extrabold text-[var(--studio-ink-muted)] hover:text-[var(--studio-emerald)] focus…`
- `src/components/ArbreAnalyse.tsx:331` → `className="studio-btn-quiet min-h-[36px] px-2.5 text-xs"`
- `src/components/ArbreAnalyse.tsx:339` → `className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-[var(--studio-danger-ink)] hover:bg-[var(--studio-danger-bg)]"`
- `src/components/ArbreAnalyse.tsx:350` → `className="min-h-[36px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"`
- `src/components/ArbreAnalyse.tsx:448` → `className="progress-cta-emerald min-h-[38px] w-full rounded-xl px-3 text-xs font-black"`
- `src/components/ArbreAnalyse.tsx:463` → `className="min-h-[34px] rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3 text-xs font-black text…`
- `src/components/ArbreAnalyse.tsx:515` → `className="min-h-[36px] min-w-[36px] shrink-0 text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-danger-ink)]"`
- `src/components/BandeauBoussole.tsx:75` → `className="studio-cta-primary min-h-[40px] shrink-0 px-4 text-xs"`
- `src/components/BaniTexteScientifique.tsx:216` → `className={'min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${`
- `src/components/BaniTexteScientifique.tsx:233` → `className={'min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${`
- `src/components/BoussoleAideSheet.tsx:177` → `className={'inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${`
- `src/components/BoutonMoustakchif.tsx:27` → `compact ? 'min-h-[36px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'`
- `src/components/BoutonPartagerCarte.tsx:55` → `className={'min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${`
- `src/components/BoutonPartagerCarte.tsx:68` → `className={'min-h-[34px] rounded-lg px-2.5 text-[11px] font-extrabold transition-colors whitespace-nowrap ${`
- `src/components/ConsentementModal.tsx:80` → `className="min-h-[36px] text-xs font-extrabold text-[var(--studio-emerald)] underline underline-offset-4 transition hover:opacity-80"`
- `src/components/ConsentementModal.tsx:101` → `className="flex min-h-[40px] w-full items-center justify-center rounded-xl px-3 text-xs font-bold text-[var(--studio-ink-muted)] transition …`
- `src/components/DefiDocumentBac.tsx:189` → `<button type="button" data-testid="defi-doc-zoom-open" onClick={() => setZoomOpen(true)} className="inline-flex min-h-[36px] items-center ga…`
- `src/components/DefiDocumentBac.tsx:297` → `<button type="button" data-testid={'defi-step2-slot-${i}'} onClick={() => { if (!step2Checked) setActiveSlot(i); }} className={'mx-1 inline …`
- `src/components/DefiDocumentBac.tsx:418` → `<button type="button" data-testid="defi-doc-zoom-close" onClick={() => setZoomOpen(false)} className="min-h-[40px] rounded-lg border border-…`
- `src/components/Diagnostic.tsx:111` → `className="min-h-[38px] rounded-xl px-2.5 text-xs font-extrabold text-mute hover:text-ink"`
- `src/components/Diagnostic.tsx:145` → `<button type="button" onClick={onFermer} className="min-h-[38px] px-2 text-xs font-bold text-mute hover:text-ink">`
- `src/components/Diagnostic.tsx:163` → `<button type="button" onClick={() => passer(i)} className="mt-4 min-h-[38px] text-xs font-bold text-mute hover:text-ink">`
- `src/components/EcranParametres.tsx:139` → `className={'inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl px-4 text-xs font-black transition active:scale-[0.98] …`
- `src/components/EcranParametres.tsx:223` → `className="studio-btn-quiet inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-[11px] font-extrabold"`
- `src/components/ExamenReadiness.tsx:642` → `className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"`
- `src/components/ExamenReadiness.tsx:653` → `className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"`
- `src/components/ExamenReadiness.tsx:664` → `className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"`
- `src/components/Exercices.tsx:259` → `className={'min-h-[38px] rounded-xl px-2 text-xs font-extrabold transition-colors ${`
- `src/components/Exercices.tsx:370` → `className={'btn mt-4 min-h-[40px] w-full text-xs ${`
- `src/components/ExercicesUltimes.tsx:211` → `className={'min-h-[32px] rounded-lg px-2.5 text-xs font-extrabold whitespace-nowrap transition-colors ${`
- `src/components/GlossaireMoustakchif.tsx:160` → `className="btn btn-primary min-h-[38px] shrink-0 px-3 py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:199` → `className="btn btn-secondary mt-2.5 min-h-[36px] w-full py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:248` → `className="btn btn-primary min-h-[36px] flex-1 py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:255` → `className="btn btn-secondary min-h-[36px] px-3 py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:262` → `className="btn btn-ghost min-h-[36px] px-2.5 py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:360` → `className="btn btn-secondary min-h-[38px] flex-1 py-1.5 text-xs"`
- `src/components/GlossaireMoustakchif.tsx:367` → `className="btn btn-primary min-h-[38px] flex-1 py-1.5 text-xs"`
- `src/components/Inscription.tsx:122` → `className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-paper/20 bg-paper/10 px-3 text-xs font-bold text-paper tra…`

### 4.4 Couverture `safe-area-inset` (emplacements critiques)

- `src/index.css:773` → `padding: 4px 4px calc(4px + env(safe-area-inset-bottom, 0px));`

**Zones sans `safe-area-inset` à sécuriser lors de la refonte :**
- Header sticky principal dans `src/App.tsx` (`padding-top: env(safe-area-inset-top)`)
- Barre de navigation basse 4 onglets dans `src/App.tsx` (`padding-bottom: env(safe-area-inset-bottom)`)
- Overlay plein écran `src/components/flashcards3d/flashcards3d.css` (`.fc3d-hud-top` / `.fc3d-ring-footer` / `.fc3d-eval-bar`)
- Modale `src/components/ModalPassBac.tsx` (feuille basse mobile `items-end`)
