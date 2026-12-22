import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { Etat } from '../../types';
import { etatDepuisFichier, lireSauvegarde } from '../backup';
import { memoriserValeur, reinitialiserEtatPerime } from '../coherenceStockage';
import { effacerAlerteStockage } from '../echecsStockage';
import {
  autoriserRemplacementEtat,
  chargerEtat,
  paquetExportComplet,
  restaurationBloqueeAuChargement,
  restaurerEtatEtStats,
} from '../storage';
import { viderStats } from '../stats';
import { CLES_V2 } from '../storageRegistry';

const CLE_ETAT = 'murajih_svt_v1';
const CLE_STATS = 'kunz_stats_v1';
const CLE_JOURNAL = 'murajih_restauration_v1';

let store: Record<string, string>;

beforeEach(() => {
  store = {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  };
  reinitialiserEtatPerime();
  memoriserValeur(CLE_ETAT, null);
  memoriserValeur(CLE_STATS, null);
  effacerAlerteStockage();
  autoriserRemplacementEtat();
  viderStats();
});
afterEach(() => { (globalThis as any).localStorage = undefined; });

const etatMinimal = (): Etat => ({
  version: 2, progression: {}, jalons: {}, notes: [], carnet: [], journal: [], minutesTotales: 0, revisions: 0,
  nom: 'x', dateBac: '2027-06-10', seancesComptees: 0, ateliers: {}, consentementSync: false,
});

describe('AUD-003 restauration V2/V3', () => {
  it('restaure les cles V2 actives depuis une sauvegarde et retire les cles absentes du backup', () => {
    const [k1, k2] = CLES_V2;
    store[k1] = 'ancienne';
    store[k2] = 'a-supprimer';
    const ok = restaurerEtatEtStats(etatMinimal(), undefined, undefined, undefined, { [k1]: 'nouvelle' });
    expect(ok).toBe(true);
    expect(store[k1]).toBe('nouvelle');
    expect(store[k2]).toBeUndefined();
  });

  it('un ancien backup sans donneesV2 ne vide pas les cles V2 locales', () => {
    const [k1, k2] = CLES_V2;
    store[k1] = 'garder-1';
    store[k2] = 'garder-2';
    const ok = restaurerEtatEtStats(etatMinimal(), undefined, undefined, undefined, undefined);
    expect(ok).toBe(true);
    expect(store[k1]).toBe('garder-1');
    expect(store[k2]).toBe('garder-2');
  });

  it('le rejeu du journal restaure aussi les cles V2', () => {
    const [k1, k2] = CLES_V2;
    store[CLE_ETAT] = JSON.stringify(etatMinimal());
    store[k2] = 'ancien';
    store[CLE_JOURNAL] = JSON.stringify({
      etat: { ...etatMinimal(), nom: 'Rejoue' },
      stats: null,
      donneesV2: { [k1]: 'depuis-journal' },
    });
    const etat = chargerEtat();
    expect(etat.nom).toBe('Rejoue');
    expect(store[k1]).toBe('depuis-journal');
    expect(store[k2]).toBeUndefined();
    expect(store[CLE_JOURNAL]).toBeUndefined();
    expect(restaurationBloqueeAuChargement()).toBe(false);
  });

  it('export puis import preserve les cles V2 actives (Ana->App path data)', () => {
    const [k1] = CLES_V2;
    store[k1] = 'valeur-v2';
    store[CLE_ETAT] = JSON.stringify(etatMinimal());
    memoriserValeur(CLE_ETAT, store[CLE_ETAT]);
    const paquet = paquetExportComplet(chargerEtat());
    expect(paquet.donneesV2[k1]).toBe('valeur-v2');
    const lu = lireSauvegarde(JSON.parse(JSON.stringify(paquet)));
    expect(lu).not.toBeNull();
    expect(lu?.donneesV2?.[k1]).toBe('valeur-v2');
    // simulate import into fresh store
    store = {};
    (globalThis as any).localStorage.setItem(CLE_ETAT, JSON.stringify(etatMinimal()));
    memoriserValeur(CLE_ETAT, store[CLE_ETAT]);
    const ok = restaurerEtatEtStats(etatDepuisFichier(paquet)!, lu?.stats, lu?.carnetBoussole, undefined, lu?.donneesV2);
    expect(ok).toBe(true);
    expect(store[k1]).toBe('valeur-v2');
  });
});
