// Simulation du worker : aucune affirmation de compatibilité navigateur/appareil.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

type Handler = (event: any) => void;
function environnement() {
  const version = 'test';
  const manifest = {
    version,
    assets: ['/assets/main.js', '/assets/suite.js', '/assets/main.css'],
    statiques: ['/icon.svg'],
    contenu: ['/lecons/l1.html'],
    octets: 5000, octetsCoquille: 4000, octetsContenu: 1000,
  };
  const urls = new Map<string, Response>();
  const put = (url: string, body: string, type: string) => urls.set(url, new Response(body, { status: 200, headers: { 'content-type': type } }));
  put('/precache-manifest.json', JSON.stringify(manifest), 'application/json');
  put('/index.html', `<meta name="kunz-build-id" content="test"><script src="/assets/main.js"></script><link href="/assets/main.css">`, 'text/html');
  put('/assets/main.js', 'main', 'text/javascript');
  put('/assets/suite.js', 'suite', 'text/javascript');
  put('/assets/main.css', 'css', 'text/css');
  put('/icon.svg', 'svg', 'image/svg+xml');
  put('/lecons/l1.html', 'leçon', 'text/html');
  const cachesData = new Map<string, Map<string, Response>>();
  const key = (value: any) => new URL(typeof value === 'string' ? value : value.url, 'https://app.test').pathname;
  const caches = {
    open: async (nom: string) => {
      if (!cachesData.has(nom)) cachesData.set(nom, new Map());
      const data = cachesData.get(nom)!;
      return {
        match: async (url: any) => data.get(key(url))?.clone(),
        put: async (url: any, r: Response) => { data.set(key(url), r.clone()); },
        delete: async (url: any) => data.delete(key(url)),
        keys: async () => [...data.keys()].map((p) => ({ url: `https://app.test${p}` })),
      };
    },
    keys: async () => [...cachesData.keys()],
    delete: async (nom: string) => cachesData.delete(nom),
  };
  const handlers: Record<string, Handler> = {};
  const self = { location: { origin: 'https://app.test' }, clients: { claim: async () => {} }, addEventListener: (nom: string, cb: Handler) => { handlers[nom] = cb; } };
  let online = true, enVol = 0, maxEnVol = 0;
  let bloquee: string | undefined;
  const demandes: string[] = [];
  const fetch = async (url: any, options?: RequestInit) => {
    demandes.push(key(url));
    enVol++; maxEnVol = Math.max(maxEnVol, enVol);
    try {
      if (bloquee === key(url)) await new Promise((_, reject) => {
        options?.signal?.addEventListener('abort', () => reject(new Error('délai')), { once: true });
      });
      await Promise.resolve();
    } finally { enVol--; }
    const response = urls.get(key(url));
    if (!online) throw new Error('offline');
    return response?.clone() ?? new Response('missing', { status: 404 });
  };
  vm.runInNewContext(readFileSync('public/sw.js', 'utf8').replaceAll('__KUNZ_BUILD_ID__', version), { self, caches, fetch, URL, Response, Promise, Number, Error, AbortController, setTimeout, clearTimeout });
  async function lifecycle(nom: string) {
    let promise: Promise<void> | undefined;
    handlers[nom]({ waitUntil: (p: Promise<void>) => { promise = p; } });
    await promise;
  }
  async function message(type: string) {
    let promise: Promise<void> | undefined, reponse: any;
    handlers.message({ data: { type }, ports: [{ postMessage: (r: any) => { reponse = r; } }], waitUntil: (p: Promise<void>) => { promise = p; } });
    await promise;
    return reponse;
  }
  async function demande(path: string, mode = 'cors', range = false) {
    let promise: Promise<Response> | undefined;
    handlers.fetch({ request: { url: `https://app.test${path}`, method: 'GET', mode, headers: { has: () => range } }, respondWith: (p: Promise<Response>) => { promise = p; } });
    return promise;
  }
  return { demandes, bloquer: (url?: string) => { bloquee = url; }, manifest, urls, put, cachesData, lifecycle, message, demande, setOnline: (v: boolean) => { online = v; }, maxEnVol: () => maxEnVol };
}

describe('service worker — simulation', () => {
  it('refuse une installation avec mauvaise version ou démarrage incomplet', async () => {
    const e = environnement();
    e.put('/precache-manifest.json', JSON.stringify({ ...e.manifest, version: 'autre' }), 'application/json');
    await expect(e.lifecycle('install')).rejects.toThrow();
    const f = environnement();
    f.urls.delete('/assets/main.js');
    await expect(f.lifecycle('install')).rejects.toThrow();
    expect(f.cachesData.has('kunz-hors-ligne-test')).toBe(false);
  });
  it('compte les ressources manquantes et reprend seulement celles-ci', async () => {
    const e = environnement();
    await e.lifecycle('install');
    // Coquille : 5 entrées. `install` ne télécharge que les assets cités dans le HTML de
    // démarrage, donc `suite.js` et `icon.svg` manquent encore — 2 manquants. Le contenu
    // lourd (`l1.html`) n'est volontairement pas compté à ce niveau.
    expect((await e.message('ETAT_HORS_LIGNE')).manquants).toBe(2);
    expect((await e.message('ETAT_HORS_LIGNE')).octets).toBe(4000);
    // La reprise ne retélécharge que ce qui manque : `suite.js` (404) et `icon.svg`.
    e.urls.delete('/assets/suite.js');
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(1);
    // Un téléchargement de contenu inclut la coquille : rien ne manque plus côté contenu.
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(1);
    e.put('/assets/suite.js', 'suite', 'text/javascript');
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(0);
    expect((await e.message('ETAT_HORS_LIGNE')).manquants).toBe(0);
    expect(e.maxEnVol()).toBeLessThanOrEqual(3);
    e.setOnline(false);
    expect(await (await e.demande('/lecons/l1.html', 'navigate'))!.text()).toBe('leçon');
    expect(await (await e.demande('/', 'navigate'))!.text()).toContain('kunz-build-id');
    const manque = await e.demande('/lecons/absente.html', 'navigate');
    expect(manque!.status).toBe(503);
    expect(await manque!.text()).not.toContain('kunz-build-id');
  });
  it('annule une ressource bloquée puis reprend sans retélécharger celles déjà présentes', async () => {
    vi.useFakeTimers();
    try {
      const e = environnement();
      await e.lifecycle('install');
      e.bloquer('/assets/suite.js');
      const essai = e.message('TELECHARGER_HORS_LIGNE');
      await vi.advanceTimersByTimeAsync(30_000);
      expect((await essai).manquants).toBe(1);
      expect(vi.getTimerCount()).toBe(0);
      e.bloquer();
      e.demandes.length = 0;
      expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(0);
      expect(e.demandes).toEqual(['/assets/suite.js']);
    } finally { vi.useRealTimers(); }
  });
  it('ne compte pas une réponse HTML 200 à la place d’un module', async () => {
    const e = environnement();
    await e.lifecycle('install');
    e.put('/assets/suite.js', '<html>erreur</html>', 'text/html');
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(1);
  });
  it('ne capture pas les requêtes API ou les vidéos en range ; nettoie seulement ses caches', async () => {
    const e = environnement();
    await e.lifecycle('install');
    e.cachesData.set('autre-application', new Map());
    e.cachesData.set('murajih-svt-v4', new Map());
    await e.lifecycle('activate');
    expect(e.cachesData.has('autre-application')).toBe(true);
    expect(e.cachesData.has('murajih-svt-v4')).toBe(false);
    expect(await e.demande('/api/eleve')).toBeUndefined();
    // Aucune vidéo n'est livrée depuis la v0.13 : la règle reste vérifiée sur un chemin
    // vidéo quelconque (le worker ne met en cache que assets/, lecons/ et la Boussole).
    expect(await e.demande('/medias/intro.mp4', 'cors', true)).toBeUndefined();
  });
});

describe('ressources de la Boussole dans le cache de la classe', () => {
  it('valide le type PDF, reprend le téléchargement puis sert la copie intégrale hors ligne (même avec Range)', async () => {
    const e = environnement();
    e.manifest.contenu.push('/boussole/index.html', '/boussole/memo.pdf', '/boussole/cahier-bac-2022.pdf');
    e.put('/precache-manifest.json', JSON.stringify(e.manifest), 'application/json');
    e.put('/boussole/index.html', 'labo', 'text/html'); e.put('/boussole/memo.pdf', '<html>non</html>', 'text/html'); e.put('/boussole/cahier-bac-2022.pdf', '%PDF-cahier', 'application/pdf');
    await e.lifecycle('install');
    // La coquille seule ne télécharge aucun contenu lourd.
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(0);
    expect(e.demandes).not.toContain('/boussole/cahier-bac-2022.pdf');
    // Le contenu complet, oui — et il reprend après le PDF au mauvais type.
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(1);
    e.put('/boussole/memo.pdf','%PDF-memo','application/pdf'); expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(0);
    e.setOnline(false); expect(await (await e.demande('/boussole/index.html','navigate'))!.text()).toBe('labo');
    expect(await (await e.demande('/boussole/memo.pdf','cors',true))!.text()).toBe('%PDF-memo');
    expect(await e.demande('/boussole/inconnu.pdf')).toBeUndefined();
  });
});

describe('illustrations WebP de leçon (Phase 2)', () => {
  it('ne précache pas les WebP mais les mémorise à la première ouverture', async () => {
    const e = environnement();
    e.put('/lecons/img/figure.webp', 'webp', 'image/webp');
    await e.lifecycle('install');
    // Jamais dans l'installation : la coquille de démarrage reste inchangée.
    expect(e.demandes).not.toContain('/lecons/img/figure.webp');
    const premier = await e.demande('/lecons/img/figure.webp');
    expect(await premier!.text()).toBe('webp');
    expect(e.cachesData.get('kunz-hors-ligne-test')?.has('/lecons/img/figure.webp')).toBe(true);
    e.setOnline(false);
    const horsLigne = await e.demande('/lecons/img/figure.webp');
    expect(await horsLigne!.text()).toBe('webp');
    // Un fichier arbitraire sous /lecons/ ne passe plus la règle d'origine.
    expect(await e.demande('/lecons/autre.bin')).toBeUndefined();
  });

  it('ne précache pas les WebP de /mindmap/img/ mais les mémorise à la première ouverture', async () => {
    const e = environnement();
    e.put('/mindmap/img/u1-transcription-adn-arnm.webp', 'webp-mindmap', 'image/webp');
    await e.lifecycle('install');
    expect(e.demandes).not.toContain('/mindmap/img/u1-transcription-adn-arnm.webp');
    const premier = await e.demande('/mindmap/img/u1-transcription-adn-arnm.webp');
    expect(await premier!.text()).toBe('webp-mindmap');
    expect(e.cachesData.get('kunz-hors-ligne-test')?.has('/mindmap/img/u1-transcription-adn-arnm.webp')).toBe(true);
    e.setOnline(false);
    const horsLigne = await e.demande('/mindmap/img/u1-transcription-adn-arnm.webp');
    expect(await horsLigne!.text()).toBe('webp-mindmap');
    expect(await e.demande('/mindmap/img/inconnu.png')).toBeUndefined();
  });

  it('place schemasSvt-*.js dans le lot contenu (hors coquille) et le sert hors ligne après téléchargement', async () => {
    const e = environnement();
    e.manifest.contenu.push('/assets/schemasSvt-abc123.js');
    e.put('/precache-manifest.json', JSON.stringify(e.manifest), 'application/json');
    e.put('/assets/schemasSvt-abc123.js', 'export const SCHEMAS_SVT = [];', 'text/javascript');
    await e.lifecycle('install');
    // Jamais dans la coquille de démarrage.
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(0);
    expect(e.demandes).not.toContain('/assets/schemasSvt-abc123.js');
    // Téléchargé dans le lot « contenu » sur demande explicite.
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(0);
    expect(e.demandes).toContain('/assets/schemasSvt-abc123.js');
    e.setOnline(false);
    const chunk = await e.demande('/assets/schemasSvt-abc123.js');
    expect(await chunk!.text()).toContain('SCHEMAS_SVT');
  });

  it('place audioMourchid-*.js dans le lot contenu (hors coquille) et le sert hors ligne après téléchargement', async () => {
    const e = environnement();
    e.manifest.contenu.push('/assets/audioMourchid-def456.js');
    e.put('/precache-manifest.json', JSON.stringify(e.manifest), 'application/json');
    e.put('/assets/audioMourchid-def456.js', 'export const AUDIO_MOURCHID = [];', 'text/javascript');
    await e.lifecycle('install');
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(0);
    expect(e.demandes).not.toContain('/assets/audioMourchid-def456.js');
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(0);
    expect(e.demandes).toContain('/assets/audioMourchid-def456.js');
    e.setOnline(false);
    const chunk = await e.demande('/assets/audioMourchid-def456.js');
    expect(await chunk!.text()).toContain('AUDIO_MOURCHID');
  });

  it('place audioLecons-*.js dans le lot contenu (hors coquille) et le sert hors ligne après téléchargement', async () => {
    const e = environnement();
    e.manifest.contenu.push('/assets/audioLecons-u1pilot.js');
    e.put('/precache-manifest.json', JSON.stringify(e.manifest), 'application/json');
    e.put('/assets/audioLecons-u1pilot.js', 'export const AUDIO_LECONS = [];', 'text/javascript');
    await e.lifecycle('install');
    expect((await e.message('TELECHARGER_HORS_LIGNE')).manquants).toBe(0);
    expect(e.demandes).not.toContain('/assets/audioLecons-u1pilot.js');
    expect((await e.message('TELECHARGER_CONTENU')).manquants).toBe(0);
    expect(e.demandes).toContain('/assets/audioLecons-u1pilot.js');
    e.setOnline(false);
    const chunk = await e.demande('/assets/audioLecons-u1pilot.js');
    expect(await chunk!.text()).toContain('AUDIO_LECONS');
  });

  it('ne précache jamais les MP3 /audio/, les mémorise à la première lecture et les sert hors ligne (y compris avec Range)', async () => {
    const e = environnement();
    e.put('/audio/lecons/d1-u1-l1-expression-genique.mp3', 'ID3-mp3-lecon', 'audio/mpeg');
    e.put('/audio/mourchid/mourchid-u1.mp3', 'ID3-mp3-mourchid', 'audio/mpeg');
    await e.lifecycle('install');
    expect(e.demandes).not.toContain('/audio/lecons/d1-u1-l1-expression-genique.mp3');
    expect(e.demandes).not.toContain('/audio/mourchid/mourchid-u1.mp3');

    const first = await e.demande('/audio/lecons/d1-u1-l1-expression-genique.mp3');
    expect(await first!.text()).toBe('ID3-mp3-lecon');
    expect(e.cachesData.get('kunz-hors-ligne-test')?.has('/audio/lecons/d1-u1-l1-expression-genique.mp3')).toBe(true);

    const capsule = await e.demande('/audio/mourchid/mourchid-u1.mp3');
    expect(await capsule!.text()).toBe('ID3-mp3-mourchid');

    e.setOnline(false);
    const offlineRange = await e.demande('/audio/lecons/d1-u1-l1-expression-genique.mp3', 'cors', true);
    expect(await offlineRange!.text()).toBe('ID3-mp3-lecon');
    const offlineMourchid = await e.demande('/audio/mourchid/mourchid-u1.mp3', 'cors', true);
    expect(await offlineMourchid!.text()).toBe('ID3-mp3-mourchid');
    expect(await e.demande('/audio/autre/inconnu.mp3')).toBeUndefined();
  });
});

describe('lots médias explicites (pack images + pack audio)', () => {
  it('télécharge les images et les audios uniquement sur demande explicite, sans toucher au précache initial, puis permet de les vider', async () => {
    const e = environnement();
    (e.manifest as any).images = [
      '/lecons/img/u1-traduction.webp',
      '/lecons/schemas/schema_synthese_traduction_u1.webp',
      '/mindmap/img/u1-transcription-adn-arnm.webp',
    ];
    (e.manifest as any).audios = [
      '/audio/lecons/d1-u1-l1-expression-genique.mp3',
      '/audio/mourchid/mourchid-u1.mp3',
    ];
    (e.manifest as any).octetsImages = 1234;
    (e.manifest as any).octetsAudio = 5678;
    e.put('/precache-manifest.json', JSON.stringify(e.manifest), 'application/json');
    e.put('/lecons/img/u1-traduction.webp', 'webp1', 'image/webp');
    e.put('/lecons/schemas/schema_synthese_traduction_u1.webp', 'webp2', 'image/webp');
    e.put('/mindmap/img/u1-transcription-adn-arnm.webp', 'webp3', 'image/webp');
    e.put('/audio/lecons/d1-u1-l1-expression-genique.mp3', 'mp3-lecon', 'audio/mpeg');
    e.put('/audio/mourchid/mourchid-u1.mp3', 'mp3-mourchid', 'audio/mpeg');

    await e.lifecycle('install');
    await e.message('TELECHARGER_CONTENU');
    // Ni install ni TELECHARGER_CONTENU ne téléchargent les médias lourds.
    expect(e.demandes).not.toContain('/lecons/img/u1-traduction.webp');
    expect(e.demandes).not.toContain('/lecons/schemas/schema_synthese_traduction_u1.webp');
    expect(e.demandes).not.toContain('/audio/lecons/d1-u1-l1-expression-genique.mp3');

    const etatAvant = await e.message('ETAT_MEDIAS');
    expect(etatAvant).toMatchObject({
      ok: true,
      imagesTotal: 3,
      imagesPresents: 0,
      audiosTotal: 2,
      audiosPresents: 0,
    });

    const apresImages = await e.message('TELECHARGER_IMAGES');
    expect(apresImages).toMatchObject({ ok: true, imagesTotal: 3, imagesPresents: 3, audiosPresents: 0 });

    const apresAudio = await e.message('TELECHARGER_AUDIO');
    expect(apresAudio).toMatchObject({ ok: true, imagesTotal: 3, imagesPresents: 3, audiosTotal: 2, audiosPresents: 2 });

    e.setOnline(false);
    expect(await (await e.demande('/lecons/schemas/schema_synthese_traduction_u1.webp'))!.text()).toBe('webp2');
    expect(await (await e.demande('/audio/mourchid/mourchid-u1.mp3', 'cors', true))!.text()).toBe('mp3-mourchid');
    e.setOnline(true);

    const apresVider = await e.message('SUPPRIMER_MEDIAS');
    expect(apresVider).toMatchObject({ ok: true, imagesTotal: 3, imagesPresents: 0, audiosTotal: 2, audiosPresents: 0 });
    // La coquille et les leçons HTML restent intactes.
    expect((await e.message('ETAT_HORS_LIGNE')).manquants).toBe(0);
  });
});
