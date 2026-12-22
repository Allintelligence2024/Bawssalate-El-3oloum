import { describe, expect, it } from 'vitest';
import { BANQUE_DOMAINES, BANQUE_UNITES, BANQUE_STORAGE_KEY, lireProgressionBanque, marquerDefiBanqueReussi } from './banqueUnitesMethodo';
import { DEFIS_POCHES_V2, DEFIS_TEXTE_SCHEMA_V2, ENQUETE_DEFIS, GRAPH_DEFIS } from './academie8Min';
import { UNITES, DOMAINES } from '../programme';
import { validerStation02, CHOIX_VIDE_S02 } from '../../components/methodologie/station02Engine';

describe('Banque unités méthodo — structure', () => {
  it('aligne 3 domaines et 11 unités sur les IDs réels du projet', () => {
    expect(BANQUE_DOMAINES.map((d) => d.id)).toEqual(['d1', 'd2', 'd3']);
    expect(BANQUE_DOMAINES.map((d) => d.label)).toEqual([
      'المجال 1 · البروتينات',
      'المجال 2 · الطاقة',
      'المجال 3 · التكتونية',
    ]);
    expect(BANQUE_UNITES.map((u) => u.id)).toEqual(UNITES.map((u) => u.id));
    expect(BANQUE_UNITES.map((u) => u.titre)).toEqual(UNITES.map((u) => u.titre));
    for (const dom of BANQUE_DOMAINES) {
      const src = DOMAINES.find((d) => d.id === dom.id);
      expect(src).toBeTruthy();
      expect(dom.unites).toEqual(src!.unites);
      for (const uid of dom.unites) {
        const u = BANQUE_UNITES.find((x) => x.id === uid);
        expect(u?.domaineId).toBe(dom.id);
      }
    }
  });

  it('chaque unité و1→و11 a >=2 défis (total banque >=22) et rapide=12 => 34 distincts', () => {
    for (const u of BANQUE_UNITES) {
      expect(u.defis.length, u.id).toBeGreaterThanOrEqual(2);
    }
    const bankIds = BANQUE_UNITES.flatMap((u) => u.defis.map((d) => d.id));
    const rapidIds = [
      ...DEFIS_POCHES_V2.map((d) => d.id),
      ...GRAPH_DEFIS.map((d) => d.id),
      ...ENQUETE_DEFIS.map((d) => d.id),
      ...DEFIS_TEXTE_SCHEMA_V2.map((d) => d.id),
    ];
    expect(bankIds.length).toBeGreaterThanOrEqual(22);
    expect(rapidIds.length).toBe(12);
    const all = [...bankIds, ...rapidIds];
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBeGreaterThanOrEqual(34);
  });

  it('0 violation ONEC globale (ربّما/هذا يدلّ على/لأنّ dans حلّل) + NADPH,H+ U6 / NADH,H+ FADH2 U7', () => {
    const u6 = JSON.stringify(BANQUE_UNITES.find(u=>u.id==='u6')?.defis ?? []);
    const u7 = JSON.stringify(BANQUE_UNITES.find(u=>u.id==='u7')?.defis ?? []);
    expect(u6).toContain('NADPH, H');
    expect(u6).not.toContain('NADH, H');
    expect(u7).toContain('NADH, H');
    expect(u7).toContain('FADH');
    const banned = ['ربّما', 'هذا يدلّ على'];
    for (const u of BANQUE_UNITES) {
      for (const d of u.defis) {
        const blob = JSON.stringify(d.defi);
        for (const b of banned) expect(blob, d.id + ' contient ' + b).not.toContain(b);
        if (d.engine === 'squelette') {
          expect(blob, d.id).not.toContain('لأنّ');
          expect(blob, d.id).not.toContain('بسبب');
        }
        if (u.id === 'u6') {
          expect(blob).not.toContain('NADH, H');
          expect(blob).not.toMatch(/\bNADPH\b(?!,\s*H)/); // no NADPH alone
        }
        if (u.id === 'u7') {
          expect(blob).not.toContain('NADPH');
          expect(blob).not.toMatch(/\bNADH\b(?!,\s*H)/); // no NADH alone
        }
      }
    }
  });
});

describe('Station 02 — validations C1+C2', () => {
  it('u3-temperature-vi (↗↘, 37°C) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u3')!.defis.find((d) => d.id === 'u3-temperature-vi')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'p37', tendanceId: 'pic', valeurDepart: '10', valeurMin: '100', valeurArrivee: '0', unite: 'و.إ', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });

  it('u6-co2-absence-o2 (barres 95/10) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u6')!.defis.find((d) => d.id === 'u6-co2-absence-o2')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'temoin', tendanceId: 'moins', valeurDepart: '95', valeurArrivee: '10', unite: 'و.إ', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });

  it('u7-levure-rendement (barres 0.60/0.02 غ) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u7')!.defis.find((d) => d.id === 'u7-levure-rendement')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'temoin', tendanceId: 'moins', valeurDepart: '0.60', valeurArrivee: '0.02', unite: 'غ', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });

  it('u8-lumiere-obscurite-o2 (pic ↗↘ 6→14→4 mg/L) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u8')!.defis.find((d) => d.id === 'u8-lumiere-obscurite-o2')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'p10', tendanceId: 'pic', valeurDepart: '6', valeurMin: '14', valeurArrivee: '4', unite: 'mg/L', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });

  it('u9-ondes-p-s-gutenberg (7→0 km/s) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u9')!.defis.find((d) => d.id === 'u9-ondes-p-s-gutenberg')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'apres', tendanceId: 'baisse', valeurDepart: '7', valeurArrivee: '0', unite: 'km/s', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });

  it('u10-benioff-seismes (100→700 km) = 1.00/1', () => {
    const defi = BANQUE_UNITES.find((u) => u.id === 'u10')!.defis.find((d) => d.id === 'u10-benioff-seismes')!;
    const res = validerStation02(defi.defi as any, { ...CHOIX_VIDE_S02, domaineId: 'apres', tendanceId: 'hausse', valeurDepart: '100', valeurArrivee: '700', unite: 'km', conclusionIdx: 0 });
    expect(res.score).toBe(1);
  });
});

describe('Persistance banque isolée', () => {
  it('sauvegarde dans methodo_unit_bank_v1 sans toucher kunz_methodo_v3', () => {
    const store = new Map<string, string>();
    const ls = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => store.clear(),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() { return store.size; },
    };
    Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true });
    store.set('kunz_methodo_v3', JSON.stringify({ v: 3, totalPochesCompletees: 7 }));
    const before = store.get('kunz_methodo_v3');
    const next = marquerDefiBanqueReussi('u3-temperature-vi');
    expect(next['u3-temperature-vi']).toBe(true);
    expect(lireProgressionBanque()['u3-temperature-vi']).toBe(true);
    expect(store.get(BANQUE_STORAGE_KEY)).toContain('u3-temperature-vi');
    expect(store.get('kunz_methodo_v3')).toBe(before);
  });
});
