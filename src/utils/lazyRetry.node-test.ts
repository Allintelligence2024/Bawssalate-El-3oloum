import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLE_RECHARGEMENT_CHUNK,
  construireUrlReessaiMemeOrigine,
  estErreurImportDynamique,
  importerAvecReessai,
  installerGardePrechargementVite,
  tenterRechargementUnique,
  type StockageSimple,
} from './lazyRetry';

function creerStockageMemoire(): StockageSimple {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}

test('estErreurImportDynamique reconnaît les erreurs de chargement de modules/chunks', () => {
  assert.equal(
    estErreurImportDynamique(
      new TypeError(
        'Failed to fetch dynamically imported module: https://example.run.app/src/components/Tadarobati.tsx',
      ),
    ),
    true,
  );
  assert.equal(estErreurImportDynamique(new TypeError('Importing a module script failed.')), true);
  assert.equal(
    estErreurImportDynamique(new Error('error loading dynamically imported module: /assets/Tadarobati-abc.js')),
    true,
  );
  const chunkErr = new Error('Loading chunk 12 failed');
  chunkErr.name = 'ChunkLoadError';
  assert.equal(estErreurImportDynamique(chunkErr), true);
  assert.equal(estErreurImportDynamique(new Error('504 Outdated Optimize Dep')), true);
});

test('estErreurImportDynamique ignore les erreurs applicatives ordinaires', () => {
  assert.equal(estErreurImportDynamique(new Error('Cannot read properties of undefined')), false);
  assert.equal(estErreurImportDynamique(new RangeError('Invalid date')), false);
  assert.equal(estErreurImportDynamique(null), false);
});

test('construireUrlReessaiMemeOrigine extrait uniquement les URLs same-origin avec cache-buster _retry', () => {
  const err = new TypeError(
    'Failed to fetch dynamically imported module: https://app.example.com/src/components/Tadarobati.tsx',
  );
  assert.equal(
    construireUrlReessaiMemeOrigine(err, 'https://app.example.com', '123-1'),
    'https://app.example.com/src/components/Tadarobati.tsx?_retry=123-1',
  );
  // Sécurité : refuse toute origine tierce
  assert.equal(construireUrlReessaiMemeOrigine(err, 'https://other.example.com', '123-1'), null);
});

test('importerAvecReessai contourne le cache ESM via URL same-origin cache-bustée sans recharger la page', async () => {
  let appelsFabrique = 0;
  const urlsReessayees: string[] = [];
  const res = await importerAvecReessai(
    async () => {
      appelsFabrique += 1;
      throw new TypeError(
        'Failed to fetch dynamically imported module: http://localhost:3000/src/components/Tadarobati.tsx',
      );
    },
    {
      maxEssais: 3,
      delaisMs: [10, 20],
      origineCourante: 'http://localhost:3000',
      maintenant: () => 999,
      attendre: async () => {},
      importerParUrl: async (url) => {
        urlsReessayees.push(url);
        return { default: 'TadarobatiOK' };
      },
      recharger: () => {
        assert.fail('ne doit pas recharger quand le réessai cache-busté réussit');
      },
    },
  );
  assert.equal(appelsFabrique, 1);
  assert.deepEqual(urlsReessayees, ['http://localhost:3000/src/components/Tadarobati.tsx?_retry=999-1']);
  assert.deepEqual(res, { default: 'TadarobatiOK' });
});

test('importerAvecReessai réussit après une erreur transitoire sans URL exploitable', async () => {
  let appels = 0;
  const pauses: number[] = [];
  const res = await importerAvecReessai(
    async () => {
      appels += 1;
      if (appels < 3) {
        throw new TypeError('Importing a module script failed.');
      }
      return { default: 'TadarobatiOK' };
    },
    {
      maxEssais: 3,
      delaisMs: [10, 20],
      attendre: async (ms) => {
        pauses.push(ms);
      },
      recharger: () => {
        assert.fail('ne doit pas recharger quand un réessai réussit');
      },
    },
  );
  assert.equal(appels, 3);
  assert.deepEqual(pauses, [10, 20]);
  assert.deepEqual(res, { default: 'TadarobatiOK' });
});

test('importerAvecReessai propage immédiatement une erreur non liée aux chunks sans réessayer ni recharger', async () => {
  let appels = 0;
  let recharge = 0;
  await assert.rejects(
    () =>
      importerAvecReessai(
        async () => {
          appels += 1;
          throw new Error('Bug applicatif interne');
        },
        {
          maxEssais: 3,
          attendre: async () => {},
          recharger: () => {
            recharge += 1;
          },
        },
      ),
    /Bug applicatif interne/,
  );
  assert.equal(appels, 1);
  assert.equal(recharge, 0);
});

test('tenterRechargementUnique recharge une fois puis bloque pendant la fenêtre de cooldown', () => {
  const stockage = creerStockageMemoire();
  let maintenant = 100_000;
  let rechargements = 0;
  const opts = {
    stockage,
    maintenant: () => maintenant,
    delaiCooldownMs: 15_000,
    recharger: () => {
      rechargements += 1;
    },
  };

  assert.equal(tenterRechargementUnique(opts), true);
  assert.equal(rechargements, 1);
  assert.equal(stockage.getItem(CLE_RECHARGEMENT_CHUNK), '100000');

  // Pendant la fenêtre de cooldown (5 s plus tard) : aucun rechargement en boucle
  maintenant = 105_000;
  assert.equal(tenterRechargementUnique(opts), false);
  assert.equal(rechargements, 1);

  // Après la fenêtre de cooldown (20 s plus tard) : rechargement de nouveau autorisé
  maintenant = 120_000;
  assert.equal(tenterRechargementUnique(opts), true);
  assert.equal(rechargements, 2);
});

test('importerAvecReessai déclenche un unique rechargement puis remonte l’erreur si le cooldown est actif', async () => {
  const stockage = creerStockageMemoire();
  let rechargements = 0;
  const now = () => 50_000;

  // Premier échec persistant : déclenche le rechargement unique
  await assert.rejects(
    () =>
      importerAvecReessai(
        async () => {
          throw new TypeError('Failed to fetch dynamically imported module: .../Tadarobati.tsx');
        },
        {
          maxEssais: 2,
          stockage,
          maintenant: now,
          delaisMs: [0],
          delaiSecoursApresRechargementMs: 0,
          attendre: async () => {},
          recharger: () => {
            rechargements += 1;
          },
        },
      ),
    /Failed to fetch dynamically imported module/,
  );
  assert.equal(rechargements, 1);

  // Deuxième échec juste après (cooldown actif) : ne boucle pas, remonte directement à ErrorBoundary
  await assert.rejects(
    () =>
      importerAvecReessai(
        async () => {
          throw new TypeError('Failed to fetch dynamically imported module: .../Tadarobati.tsx');
        },
        {
          maxEssais: 2,
          stockage,
          maintenant: now,
          delaisMs: [0],
          delaiSecoursApresRechargementMs: 0,
          attendre: async () => {},
          recharger: () => {
            rechargements += 1;
          },
        },
      ),
    /Failed to fetch dynamically imported module/,
  );
  assert.equal(rechargements, 1);
});

test('installerGardePrechargementVite intercepte vite:preloadError avec preventDefault lors du premier rechargement', () => {
  const stockage = creerStockageMemoire();
  let handler: ((ev: Event) => void) | null = null;
  let rechargements = 0;

  installerGardePrechargementVite(
    {
      addEventListener: (nom: string, fn: EventListenerOrEventListenerObject) => {
        if (nom === 'vite:preloadError' && typeof fn === 'function') {
          handler = fn as (ev: Event) => void;
        }
      },
    } as Pick<Window, 'addEventListener'>,
    {
      stockage,
      maintenant: () => 200_000,
      recharger: () => {
        rechargements += 1;
      },
    },
  );

  assert.ok(handler);
  let prevented1 = false;
  (handler as (ev: Event) => void)({ preventDefault: () => { prevented1 = true; } } as Event);
  assert.equal(prevented1, true);
  assert.equal(rechargements, 1);

  // Cooldown actif : ne recharge plus et ne masque plus l'événement
  let prevented2 = false;
  (handler as (ev: Event) => void)({ preventDefault: () => { prevented2 = true; } } as Event);
  assert.equal(prevented2, false);
  assert.equal(rechargements, 1);
});
