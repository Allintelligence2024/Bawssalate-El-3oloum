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
  'icon.svg',
  'manifest.webmanifest',
  'mascotte.webp',
  'guide-clair.webp',
  'guide-sombre.webp',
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
];
const CONTENU_FIXE = ['boussole/index.html', 'boussole/cahier-bac-2022.pdf', 'boussole/memo.pdf'];

function precacheManifest(): Plugin {
  let identifiant = '';
  return {
    name: 'kunz-precache-manifest',
    apply: 'build',
    generateBundle(_options, bundle) {
      // N'entrent dans le précache que les chunks réellement nécessaires hors ligne :
      //  - les assets de démarrage (ceux que le HTML charge) ;
      //  - les écrans lourds déjà chargés paresseusement, qui doivent s'ouvrir sans réseau.
      // Les données de sujets de bac (`SujetsOfficiels`) sont volontairement EXCLUES : c'est le
      // plus gros chunk (≈ 490 ko) et il reste consultable en ligne ; le mettre en cache coûtait
      // 20 % du poids pour un écran qui n'a pas à fonctionner hors connexion en priorité.
      //
      // v0.11 — la couche d'entraînement 1-2-3 suit la même règle (mesuré sur le build 0.11) :
      //   EcranBriques 14,9 ko · jeux de l'unité 1 5,4 ko · gabarit 2025-1 3,7 ko ·
      //   Défi 60 s 4,0 ko · Journée de réparation 3,9 ko · carte de leçon 1,9 ko ·
      //   tiroir de la Boussole 5,0 ko · table des verbes 4,7 ko · sujet complet guidé 14,4 ko.
      // Sans ces exclusions la coquille passe à 2,53 Mio (plafond 2,5). Rien n'est perdu pour
      // l'élève : le service worker met en cache `assets/*` au premier chargement (voir
      // `public/sw.js`, gestionnaire `fetch`), donc un écran ouvert une fois reste hors ligne.
      // v0.13 — deux exclusions de plus, mesurées sur le build 0.13 :
      //   NB — `sujetsCorriges` (370 ko) n'est PAS exclu : mesuré sur ce build, il est tiré
      //     par `entrainement`, donc présent dans les assets de démarrage ; l'exclure faisait
      //     échouer l'installation du service worker (asset de démarrage hors manifeste).
      //   supabase (214 ko, nommé `supabase-` par manualChunks) : la synchronisation exige le
      //     réseau par définition ; la précacher ne protégeait rien.
      //   Methodologie (139 ko) et ExamBlanc (13 ko) : écrans de consultation ponctuelle
      //     (lire la méthode, simuler un examen chronométré), hors boucle quotidienne.
      // Résultat : coquille ≈ 2,18 Mio au lieu de 2,5 Mio, sous le plafond de 2,2 Mio visé.
      // Aucun écran antérieur à la v0.11 n'entre dans cette liste : la coquille d'origine reste
      // intégralement précachée.
      const HORS_PRECACHE = [
        /^assets\/SujetsOfficiels-/,
        /^assets\/EcranBriques-/,
        /^assets\/u1-/,
        /^assets\/unites-/,
        /^assets\/sujet-2025-1-/,
        /^assets\/Defi60-/,
        /^assets\/Sprint3Min-/,
        /^assets\/Tadarobati-/,
        /^assets\/Confidentialite-/,
        /^assets\/JourneeReparation-/,
        /^assets\/CarteLecon-/,
        /^assets\/pointsCarteLecon-/,
        /^assets\/TiroirBoussole-/,
        /^assets\/attenduVerbes-/,
        /^assets\/supabase-/,
        /^assets\/Methodologie-/,
        /^assets\/ExamBlanc-/,
        // v0.14 — les schémas du programme (registre arabe) sont un `import()`
        // déclenché à l'ouverture d'une leçon : jamais dans la coquille de démarrage.
        // Ils entrent dans `contenu` (hors-ligne sur demande) et restent mis en cache
        // à la volée par le Service Worker dès la première ouverture.
        /^assets\/schemasSvt-/,
        /^assets\/illustrationsLegacy\.gen-/,
        /^assets\/illustrationsLegacy-/,
        // البطاقات البصرية للخريطة الذهنية تُحمّل عند فتح «الخريطة الذهنية» فقط ولا تثقل كاهل التشغيل الأول.
        /^assets\/Mindmap-/,
        // التحقّق من المزامنة يتطلّب الشبكة مثل عميل supabase، وبطاقة التلميذ للطباعة العرضية فقط.
        /^assets\/VerificationSync-/,
        /^assets\/FicheEleve-/,
        // Phase 3 — le registre « voix du المرشد » (10 capsules + transcriptions arabes)
        // et le registre des résumés audio de leçons (`audioLecons-*`) suivent la même
        // discipline : jamais dans la coquille de démarrage, servis dans `contenu`.
        /^assets\/audioMourchid-/,
        /^assets\/audioLecons-/,
        /^assets\/BacPasAPas-/,
        /^assets\/BaniTexteScientifique-/,
        /^assets\/ExamenReadiness-/,
        /^assets\/ModeYoutubeCompanion-/,
        /^assets\/ModeExamenDemain-/,
        /^assets\/OnboardingRapide-/,
        /^assets\/FigureSujet-/,
        /^assets\/analyseTexteScientifique-/,
        /^assets\/readinessEngine-/,
        /^assets\/textesScientifiques-/,
        /^assets\/youtubeCompanion-/,
      ];
      // On ne précache dans la coquille que les assets de démarrage réellement chargés
      // par index.html (entrée + imports statiques transitifs + CSS) ; tous les écrans
      // chargés paresseusement (`React.lazy`) restent mis en cache à la volée par `public/sw.js`
      // dès la première ouverture, garantissant le budget « Lite » (≤ 2,25 Mio).
      const startupAssets = new Set<string>();
      const visiterChunk = (fileName: string) => {
        if (startupAssets.has(fileName)) return;
        const item = bundle[fileName];
        if (!item) return;
        startupAssets.add(fileName);
        if (item.type === 'chunk') {
          for (const imp of item.imports) visiterChunk(imp);
          const meta = (item as { viteMetadata?: { importedCss?: Set<string> } }).viteMetadata;
          if (meta?.importedCss) {
            for (const css of meta.importedCss) startupAssets.add(css);
          }
        }
      };
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) visiterChunk(fileName);
      }
      const assets = [...startupAssets]
        .filter((f) => /^assets\/.+\.(js|css)$/.test(f))
        .filter((f) => !HORS_PRECACHE.some((r) => r.test(f)))
        .sort()
        .map((f) => `/${f}`);
      const assetsContenu = Object.keys(bundle)
        .filter((f) => /^assets\/(schemasSvt|illustrationsLegacy(?:\.gen)?|audioMourchid|audioLecons)-[a-zA-Z0-9_.-]+\.js$/.test(f))
        .sort();
      const statiques = COQUILLE;
      // `public/lecons/img/*.{webp,svg}` reste volontairement hors de `statiques` et de `contenu` :
      // chargement lazy + cache à la volée par le Service Worker (voir public/sw.js).
      const contenuPublic = [...CONTENU_FIXE,
        ...readdirSync('public/lecons').filter(f => f.endsWith('.html')).sort().map(f => `lecons/${f}`)];
      const contenu = [...contenuPublic, ...assetsContenu];
      const octetsDe = (liste: string[]) => liste.reduce((s, f) => s + statSync(join('public', f)).size, 0);
      const octetsDuBundle = (fichiers: Set<string>) => Object.entries(bundle)
        .filter(([f]) => fichiers.has(f)).reduce((s, [, item]) =>
          s + Buffer.byteLength(item.type === 'asset' ? item.source : item.code), 0);
      const inclus = new Set(assets.map((a) => a.replace(/^\//, '')));
      const octetsAssets = octetsDuBundle(inclus);
      const octetsAssetsContenu = octetsDuBundle(new Set(assetsContenu));
      const octetsCoquille = octetsDe(statiques) + octetsAssets;
      const octetsContenu = octetsDe(contenuPublic) + octetsAssetsContenu;

      const hash = createHash('sha256').update(assets.join('\n'))
        .update(readFileSync('public/sw.js')).update(readFileSync('index.html'));
      for (const f of [...statiques, ...contenuPublic]) hash.update(f).update(readFileSync(join('public', f)));
      for (const f of assetsContenu) {
        const item = bundle[f];
        if (item) hash.update(f).update(item.type === 'asset' ? item.source : item.code);
      }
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

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __PROGRESS_RANK_VIDEOS__: JSON.stringify(detecterVideosRangs()),
  },
  plugins: [react(), tailwindcss(), precacheManifest()],
  optimizeDeps: {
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
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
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
