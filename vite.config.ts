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
  'fonts/cairo-arabic.woff2',
  'fonts/cairo-latin-ext.woff2',
  'fonts/cairo-latin.woff2',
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
  'assets/units/u1.webp',
  'assets/units/u2.webp',
  'assets/units/u3.webp',
  'assets/units/u4.webp',
  'assets/units/u5.webp',
  'assets/units/u6.webp',
  'assets/units/u7.webp',
  'assets/units/u8.webp',
  'assets/units/u9.webp',
  'assets/units/u10.webp',
  'assets/units/u11.webp',
  'assets/flashcards/compass-ring-v1.webp',
  'assets/flashcards/u1.webp',
  'assets/flashcards/u2.webp',
  'assets/flashcards/u3.webp',
  'assets/flashcards/u4.webp',
  'assets/flashcards/u5.webp',
  'assets/flashcards/u6.webp',
  'assets/flashcards/u7.webp',
  'assets/flashcards/u8.webp',
  'assets/flashcards/u9.webp',
  'assets/flashcards/u10.webp',
  'assets/flashcards/u11.webp',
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
      ajouterVisuels('assets/flashcards', '/assets/flashcards', /\.webp$/);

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
