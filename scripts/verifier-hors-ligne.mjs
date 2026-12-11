// Vérification automatisée hors-ligne (NIVEAU 1) — P0.7 / P1-1.
// Contrôle HTTP réel sur chaque entrée du manifeste de précache du build courant, plus la
// cohérence HTML ↔ manifeste ↔ worker (mêmes règles que l'install du worker dans sw.js).
// S'exécuter APRÈS `npm run build`. Le niveau 2 (appareil réel, mode avion) n'est jamais
// remplacé par ce script : cf. plans/preuves/hors-ligne.md §2.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { preview } from 'vite';


if (!existsSync('dist/precache-manifest.json')) {
  console.error('ABSENT : dist/precache-manifest.json — lancer « npm run build » d\'abord.');
  process.exit(1);
}

const manifeste = JSON.parse(readFileSync('dist/precache-manifest.json', 'utf8'));
const sw = readFileSync('dist/sw.js', 'utf8');
const html = readFileSync('dist/index.html', 'utf8');
const version = manifeste.version;
const problemes = [];
const DOSSIER_IMAGES = 'public/lecons/img';
const DOSSIER_SCHEMAS_HTML = 'public/lecons/schemas';
const DOSSIER_MINDMAP_IMAGES = 'public/mindmap/img';
const DOSSIER_AUDIO_LECONS = 'public/audio/lecons';
const DOSSIER_AUDIO_MOURCHID = 'public/audio/mourchid';
const DOSSIER_PROGRESS = 'public/assets/progress';

// ── 1. Cohérence statique du build (règles de valideManifeste + install dans sw.js) ──
if (sw.includes('__KUNZ_BUILD_ID__')) problemes.push('sw.js : identifiant de version non remplacé');
if (html.includes('__KUNZ_BUILD_ID__')) problemes.push('index.html : identifiant de version non remplacé');
if (!sw.includes(`'${version}'`)) problemes.push('sw.js : VERSION non remplacée par l\'identifiant du build');
if (!sw.includes('kunz-hors-ligne-')) problemes.push('sw.js : préfixe du cache de version absent');
if (!html.includes(`name="kunz-build-id" content="${version}"`)) problemes.push('index.html : meta kunz-build-id absente');
if (!Array.isArray(manifeste.assets) || !manifeste.assets.every((u) => /^\/assets\/[a-zA-Z0-9_.-]+\.(js|css)$/.test(u))) {
  problemes.push('manifeste : assets non conformes à la règle du worker');
}
// Coquille (statiques) et contenu lourd (contenu) ont chacun leur règle, comme dans sw.js.
// La liste blanche de la coquille vit dans sw.js : on la lit au lieu de la recopier,
// sinon trois fichiers (worker, vite.config, ce script) finissent par diverger.
const swSource = readFileSync('public/sw.js', 'utf8');
const blocCoquille = /const COQUILLE = \[([^\]]*)\]/.exec(swSource);
if (!blocCoquille) {
  console.error('impossible de lire COQUILLE dans public/sw.js');
  process.exit(1);
}
const COQUILLE = [...blocCoquille[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const coquilleOk = Array.isArray(manifeste.statiques) && manifeste.statiques.length > 0 &&
  manifeste.statiques.every((u) => COQUILLE.includes(u));
if (!coquilleOk) problemes.push('manifeste : entrées de coquille non conformes à la règle du worker');
const SCHEMA_CHUNK = /^\/assets\/schemasSvt-[a-zA-Z0-9_.-]+\.js$/;
const LEGACY_CHUNK = /^\/assets\/illustrationsLegacy(?:\.gen)?-[a-zA-Z0-9_.-]+\.js$/;
const AUDIO_CHUNK = /^\/assets\/audioMourchid-[a-zA-Z0-9_.-]+\.js$/;
const AUDIO_LECONS_CHUNK = /^\/assets\/audioLecons-[a-zA-Z0-9_.-]+\.js$/;
if (Array.isArray(manifeste.assets) && manifeste.assets.some((u) => SCHEMA_CHUNK.test(u))) {
  problemes.push('manifeste : schemasSvt-*.js ne doit jamais entrer dans la coquille (assets)');
}
if (Array.isArray(manifeste.assets) && manifeste.assets.some((u) => LEGACY_CHUNK.test(u))) {
  problemes.push('manifeste : illustrationsLegacy-*.js ne doit jamais entrer dans la coquille (assets)');
}
if (Array.isArray(manifeste.assets) && manifeste.assets.some((u) => AUDIO_CHUNK.test(u))) {
  problemes.push('manifeste : audioMourchid-*.js ne doit jamais entrer dans la coquille (assets)');
}
if (Array.isArray(manifeste.assets) && manifeste.assets.some((u) => AUDIO_LECONS_CHUNK.test(u))) {
  problemes.push('manifeste : audioLecons-*.js ne doit jamais entrer dans la coquille (assets)');
}
const contenu = Array.isArray(manifeste.contenu) ? manifeste.contenu : null;
if (!contenu) problemes.push('manifeste : liste « contenu » absente');
else {
  const contenuOk = contenu.every((u) => /^\/lecons\/[a-zA-Z0-9_.-]+\.html$/.test(u) ||
    SCHEMA_CHUNK.test(u) ||
    LEGACY_CHUNK.test(u) ||
    AUDIO_CHUNK.test(u) ||
    AUDIO_LECONS_CHUNK.test(u) ||
    ['/boussole/index.html', '/boussole/cahier-bac-2022.pdf', '/boussole/memo.pdf'].includes(u));
  if (!contenuOk) problemes.push('manifeste : entrées de contenu non conformes à la règle du worker');
  if (contenu.length === 0) problemes.push('manifeste : contenu lourd vide (le bouton de téléchargement ne servirait à rien)');
  if (!contenu.some((u) => SCHEMA_CHUNK.test(u))) {
    problemes.push('manifeste : schemasSvt-*.js absent du lot « contenu » (hors-ligne sur demande)');
  }
  if (!contenu.some((u) => AUDIO_CHUNK.test(u))) {
    problemes.push('manifeste : audioMourchid-*.js absent du lot « contenu » (hors-ligne sur demande)');
  }
  if (!contenu.some((u) => AUDIO_LECONS_CHUNK.test(u))) {
    problemes.push('manifeste : audioLecons-*.js absent du lot « contenu » (hors-ligne sur demande)');
  }
}
// Phase 2 & 5 : aucune illustration ni aucun fichier audio ne doit entrer dans le précache.
const precisementPrecache = [...manifeste.assets, ...manifeste.statiques, ...(contenu ?? [])];
for (const u of precisementPrecache) {
  if (u.startsWith('/lecons/img/') || u.startsWith('/lecons/schemas/') || u.startsWith('/mindmap/img/')) {
    problemes.push(`précache : ${u} est une illustration, elle doit être chargée à la volée ou en pack optionnel`);
  }
  if (u.startsWith('/audio/') || /\.(mp3|wav|ogg|opus|m4a)$/i.test(u)) {
    problemes.push(`précache : ${u} est un fichier audio, il doit rester servi à la demande hors précache`);
  }
}
for (const champ of ['octetsCoquille', 'octetsContenu', 'octets', 'octetsImages', 'octetsAudio']) {
  if (!Number.isFinite(manifeste[champ]) || manifeste[champ] < 0) problemes.push(`manifeste : ${champ} invalide`);
}
if (Number.isFinite(manifeste.octetsCoquille) && Number.isFinite(manifeste.octetsContenu) &&
    Number.isFinite(manifeste.octets) && manifeste.octets < manifeste.octetsCoquille + manifeste.octetsContenu) {
  problemes.push('manifeste : total inférieur à la somme coquille + contenu');
}
const demarrage = [...html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:js|css))"/g)].map((x) => x[1]);
if (!demarrage.length) problemes.push('index.html : aucun asset de démarrage');
for (const u of demarrage) if (!manifeste.assets.includes(u)) problemes.push(`asset de démarrage hors manifeste : ${u}`);

// ── 2. Serveur preview + requêtes HTTP réelles ──
const serveur = await preview({ preview: { port: 0, host: '127.0.0.1' } });
const BASE = `http://127.0.0.1:${serveur.httpServer.address().port}`;

const typeOk = (url, res) => {
  const t = (res.headers.get('content-type') || '').toLowerCase();
  if (url.endsWith('.pdf')) return t.includes('application/pdf');
  if (url.endsWith('.js')) return t.includes('javascript');
  if (url.endsWith('.css')) return t.includes('text/css');
  if (url.endsWith('.html') || url === '/') return t.includes('text/html');
  if (url.endsWith('.webp')) return t.includes('image/webp') || t.includes('application/octet-stream');
  if (url.endsWith('.png')) return t.includes('image/png') || t.includes('application/octet-stream');
  if (url.endsWith('.svg')) return t.includes('image/svg+xml') || t.includes('application/octet-stream');
  if (url.endsWith('.mp4')) return t.includes('video/mp4') || t.includes('application/octet-stream');
  if (url.endsWith('.webm')) return t.includes('video/webm') || t.includes('application/octet-stream');
  if (/\.(mp3|opus|ogg|m4a)$/.test(url)) return t.startsWith('audio/') || t.includes('application/octet-stream');
  return true;
};

const cibles = ['/', '/index.html', '/precache-manifest.json', ...manifeste.statiques, ...(contenu ?? []), ...manifeste.assets];
const images = [
  ...(existsSync(DOSSIER_IMAGES)
    ? readdirSync(DOSSIER_IMAGES).filter((f) => f.endsWith('.webp') || f.endsWith('.svg')).sort().map((f) => `/lecons/img/${f}`)
    : []),
  ...(existsSync(DOSSIER_SCHEMAS_HTML)
    ? readdirSync(DOSSIER_SCHEMAS_HTML).filter((f) => f.endsWith('.webp')).sort().map((f) => `/lecons/schemas/${f}`)
    : []),
  ...(existsSync(DOSSIER_MINDMAP_IMAGES)
    ? readdirSync(DOSSIER_MINDMAP_IMAGES).filter((f) => f.endsWith('.webp') || f.endsWith('.svg')).sort().map((f) => `/mindmap/img/${f}`)
    : []),
  ...(['ranks', 'domains', 'icons'].flatMap((sub) => {
    const dir = join(DOSSIER_PROGRESS, sub);
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
      .filter((f) => /\.(png|webp|mp4|webm)$/i.test(f))
      .sort()
      .map((f) => `/assets/progress/${sub}/${f}`);
  })),
];
const audiosLecons = existsSync(DOSSIER_AUDIO_LECONS)
  ? readdirSync(DOSSIER_AUDIO_LECONS).filter((f) => f.endsWith('.mp3')).sort().map((f) => `/audio/lecons/${f}`)
  : [];
const audiosMourchid = existsSync(DOSSIER_AUDIO_MOURCHID)
  ? readdirSync(DOSSIER_AUDIO_MOURCHID).filter((f) => f.endsWith('.mp3')).sort().map((f) => `/audio/mourchid/${f}`)
  : [];
const audios = [...audiosLecons, ...audiosMourchid];
let echecs = 0;
let octets = 0;
const lignesEchec = [];
for (const u of [...cibles, ...images]) {
  try {
    const r = await fetch(BASE + u);
    const corps = await r.arrayBuffer();
    octets += corps.byteLength;
    if (!r.ok || !typeOk(u, r)) {
      echecs++;
      lignesEchec.push(`${u} — HTTP ${r.status}, type « ${r.headers.get('content-type')} »`);
    }
  } catch (e) {
    echecs++;
    lignesEchec.push(`${u} — ${e.message}`);
  }
}
for (const u of audios) {
  try {
    const r = await fetch(BASE + u, { method: 'HEAD' });
    if (!r.ok || !typeOk(u, r)) {
      echecs++;
      lignesEchec.push(`${u} — HTTP ${r.status}, type « ${r.headers.get('content-type')} »`);
    }
  } catch (e) {
    echecs++;
    lignesEchec.push(`${u} — ${e.message}`);
  }
}
await serveur.close();

// ── 2 bis. Budget de poids : une app « Lite » qui grossit en silence n'est plus « Lite » ──
// Seuils volontairement atteignables : ils doivent échouer seulement sur une vraie régression,
// pas sur un build normal — sinon la CI sera désactivée au bout de trois commits.
const MIO = 1024 * 1024;
const BUDGET_COQUILLE = 2.25 * MIO;  // Phase 2 : plafond sacré, ~2,18 Mio mesurés avant pilote
const BUDGET_CONTENU = 5.0 * MIO;    // leçons + laboratoire + PDF, sur demande explicite
// Phase 3 : plafond d'acceptation ≤ 150 Ko par WebP de leçon. L'importeur garde une
// cible plus stricte de 100 Ko ; ce garde-fou est la porte de non-retour de la CI.
const BUDGET_ILLUSTRATION = 150 * 1024;
// Plan V2 §8.2 : une image de public/ au-delà de 150 ko est un accident, pas un choix.
// (Les anciens PNG faisaient 600 ko et 1 Mo : c'est exactement ce que ce seuil interdit.)
const BUDGET_FICHIER = 150 * 1024;
// Phase 3 / Lot 1 : le dossier des illustrations ne contient QUE des WebP ou des SVG ≤ 150 Ko,
// et ils n'apparaissent dans aucune liste du précache (vérifié en section 1).
// Les SVG sont écrits à la main (`scripts/generer-schemas-svt.mjs`) : pas de raster, pas de
// texte IA incrusté ; leurs libellés arabes viennent du registre TypeScript.
if (existsSync(DOSSIER_IMAGES)) {
  for (const f of readdirSync(DOSSIER_IMAGES)) {
    const chemin = join(DOSSIER_IMAGES, f);
    if (!statSync(chemin).isFile()) {
      problemes.push(`illustrations : ${f} est un dossier, pas un fichier`);
    } else if (!f.endsWith('.webp') && !f.endsWith('.svg')) {
      problemes.push(`illustrations : ${f} doit être un .webp (photo) ou un .svg (schéma vectoriel)`);
    } else if (statSync(chemin).size > BUDGET_ILLUSTRATION) {
      problemes.push(`illustrations : ${f} pèse ${Math.round(statSync(chemin).size / 1024)} ko > 150 ko`);
    } else if (f.endsWith('.svg')) {
      const source = readFileSync(chemin, 'utf8');
      if (!source.startsWith('<svg')) problemes.push(`illustrations : ${f} n'est pas un SVG autonome`);
      if (source.includes('base64') || /<image[\s>]/.test(source)) {
        problemes.push(`illustrations : ${f} embarque un raster (interdit : schéma vectoriel)`);
      }
      if (/[\u0600-\u06FF]/.test(source)) {
        problemes.push(`illustrations : ${f} contient du texte arabe incrusté (doit venir de l'app)`);
      }
    }
  }
}
if (existsSync(DOSSIER_SCHEMAS_HTML)) {
  for (const f of readdirSync(DOSSIER_SCHEMAS_HTML)) {
    const chemin = join(DOSSIER_SCHEMAS_HTML, f);
    if (!statSync(chemin).isFile()) {
      problemes.push(`schémas HTML : ${f} est un dossier, pas un fichier`);
    } else if (!f.endsWith('.webp')) {
      problemes.push(`schémas HTML : ${f} doit être un .webp`);
    } else if (statSync(chemin).size > BUDGET_ILLUSTRATION) {
      problemes.push(`schémas HTML : ${f} pèse ${Math.round(statSync(chemin).size / 1024)} ko > 150 ko`);
    }
  }
}
if (manifeste.octetsCoquille > BUDGET_COQUILLE) {
  problemes.push(`budget : coquille ${(manifeste.octetsCoquille / MIO).toFixed(2)} Mio > ${BUDGET_COQUILLE / MIO} Mio`);
}
if (manifeste.octetsContenu > BUDGET_CONTENU) {
  problemes.push(`budget : contenu ${(manifeste.octetsContenu / MIO).toFixed(2)} Mio > ${BUDGET_CONTENU / MIO} Mio`);
}
if (contenu) {
  for (const u of [...manifeste.statiques, ...contenu]) {
    if (/\.pdf$/.test(u) || u.startsWith('/boussole/')) continue;
    const taille = readFileSync(`dist${u}`).byteLength;
    if (taille > BUDGET_FICHIER) problemes.push(`budget : ${u} pèse ${Math.round(taille / 1024)} ko > ${BUDGET_FICHIER / 1024} ko`);
  }
}
// Plan V2 §8.2 + A-081 : `public/` entier est contrôlé.
// Les 65 MP3 intégrés vivent exclusivement dans `public/audio/lecons/` (≤ 500 Ko/piste)
// et `public/audio/mourchid/` (≤ 1024 Ko/capsule), toujours hors précache.
{
  const BUDGET_AUDIO_LECON = 500 * 1024;
  const BUDGET_AUDIO_MOURCHID = 1024 * 1024;
  const lourds = [];
  const audiosInterdits = [];
  const parcourir = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const chemin = join(dir, e.name);
      if (e.isDirectory()) { parcourir(chemin); continue; }
      const estAudio = /\.(mp3|wav|ogg|opus|m4a)$/i.test(e.name);
      if (estAudio) {
        const taille = statSync(chemin).size;
        if (chemin.startsWith(`${DOSSIER_AUDIO_LECONS}/`) && e.name.endsWith('.mp3')) {
          if (taille > BUDGET_AUDIO_LECON) {
            problemes.push(`audio : ${chemin} pèse ${(taille / 1024).toFixed(1)} ko > 500 ko`);
          }
          continue;
        }
        if (chemin.startsWith(`${DOSSIER_AUDIO_MOURCHID}/`) && e.name.endsWith('.mp3')) {
          if (taille > BUDGET_AUDIO_MOURCHID) {
            problemes.push(`audio : ${chemin} pèse ${(taille / 1024).toFixed(1)} ko > 1024 ko`);
          }
          continue;
        }
        audiosInterdits.push(chemin);
        continue;
      }
      if (/\.(pdf|mp4|webm)$/i.test(e.name)) {
        if (chemin.startsWith(`${DOSSIER_PROGRESS}/ranks/`) && /\.(mp4|webm)$/i.test(e.name)) {
          const tailleVid = statSync(chemin).size;
          if (tailleVid > 350 * 1024) {
            problemes.push(`vidéo progrès : ${chemin} pèse ${Math.round(tailleVid / 1024)} ko > 350 ko`);
          }
        }
        continue; // vidéo et PDF : exclus du plafond image 150 ko
      }
      if (chemin.includes('/boussole/') || chemin.includes('/aistudio/')) continue;
      const taille = statSync(chemin).size;
      if (
        (chemin.startsWith(`${DOSSIER_PROGRESS}/icons/`) || chemin.startsWith('public/assets/studio/icons/')) &&
        taille > 25 * 1024
      ) {
        problemes.push(`icône studio/progrès : ${chemin} pèse ${Math.round(taille / 1024)} ko > 25 ko`);
      } else if ((chemin.startsWith(`${DOSSIER_PROGRESS}/ranks/`) || chemin.startsWith(`${DOSSIER_PROGRESS}/domains/`)) && taille > 90 * 1024) {
        problemes.push(`visuel progrès : ${chemin} pèse ${Math.round(taille / 1024)} ko > 90 ko`);
      }
      if (taille > BUDGET_FICHIER) lourds.push(`${chemin.replace('public/', '/')} (${Math.round(taille / 1024)} ko)`);
    }
  };
  parcourir('public');
  if (audiosLecons.length !== 55) {
    problemes.push(`audio : attendu 55 MP3 dans ${DOSSIER_AUDIO_LECONS}, trouvé ${audiosLecons.length}`);
  }
  if (audiosMourchid.length !== 10) {
    problemes.push(`audio : attendu 10 MP3 dans ${DOSSIER_AUDIO_MOURCHID}, trouvé ${audiosMourchid.length}`);
  }
  for (const f of lourds) problemes.push(`budget : ${f} > ${BUDGET_FICHIER / 1024} ko — convertir ou redimensionner`);
  for (const f of audiosInterdits) problemes.push(`audio : ${f} hors dossier autorisé public/audio/{lecons,mourchid}/`);
}

// ── 3. Rapport ──
console.log('── vérification hors-ligne (niveau 1) ──');
console.log(`version du build      : ${version}`);
console.log(`assets JS/CSS         : ${manifeste.assets.length} — ${demarrage.length} au démarrage, tous dans le manifeste`);
console.log(`coquille (toujours)   : ${manifeste.statiques.length} entrées — ${(manifeste.octetsCoquille / MIO).toFixed(2)} Mio`);
console.log(`contenu (sur demande) : ${(contenu ?? []).length} entrées — ${(manifeste.octetsContenu / MIO).toFixed(2)} Mio`);
const poidsMaxImage = existsSync(DOSSIER_IMAGES)
  ? Math.max(
      0,
      ...readdirSync(DOSSIER_IMAGES)
        .filter((f) => f.endsWith('.webp') || f.endsWith('.svg'))
        .map((f) => statSync(join(DOSSIER_IMAGES, f)).size),
    )
  : 0;
console.log(`illustrations         : ${images.length} fichiers (WebP + SVG) — max ${(poidsMaxImage / 1024).toFixed(1)} Ko / plafond 150 Ko — servies à la volée, hors précache`);
console.log(`audios intégrés       : ${audiosLecons.length} leçons + ${audiosMourchid.length} capsules المُرشد — servis à la demande, hors précache`);
console.log(`fichiers interrogés   : ${cibles.length + images.length + audios.length} — ${octets} octets non compressés vus par HTTP`);
console.log(`manifeste (déclaré)   : ${manifeste.octets} octets non compressés`);
console.log(`problèmes de cohérence: ${problemes.length}`);
for (const p of problemes) console.log(`  ✗ ${p}`);
console.log(`échecs HTTP/type      : ${echecs}`);
for (const l of lignesEchec) console.log(`  ✗ ${l}`);

if (problemes.length || echecs) {
  console.log('RÉSULTAT : ÉCHEC');
  process.exit(1);
}
console.log('RÉSULTAT : OK — tout le contenu annoncé par le worker est servi réellement par le build.');
