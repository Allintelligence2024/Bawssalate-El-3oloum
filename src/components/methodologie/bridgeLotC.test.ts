// Tests de couverture & hygiène ONEC des 53 mini-السند du Lot C-ESSENTIEL.
import { describe, expect, it } from 'vitest';
import { DEFIS_POCHES_V2, GRAPH_DEFIS } from '../../data/methodologie/academie8Min';
import { DEFIS_PREUVE_DOC } from '../../data/methodologie/preuveDocDefis';
import { BANQUE_UNITES } from '../../data/methodologie/banqueUnitesMethodo';

const BANNED_ONEC = [
  'مختزل',
  'تقتل',
  'بقتل',
  'السيالة العصبية',
  'حشوة الميتوكوندري',
  'حمض اللاكتيك',
  'مباشرًة',
  'يموت الإنزيم',
  'حصريًا',
];

const S1_TARGET_IDS = [
  'poches-botox',
  'poches-ltc',
  'u2-uree-mercaptoethanol',
  'u4-reponse-secondaire-memoire',
  'u5-morphine-douleur',
  'u7-respiration-fermentation-comparaison',
  'u9-expansion-atlantique',
  'u11-flux-geothermique',
];

function checkHygiene(id: string, sanad: string) {
  for (const term of BANNED_ONEC) {
    expect(sanad, `${id} contient le terme banni "${term}"`).not.toContain(term);
  }
  expect(sanad, `${id} contient < nu`).not.toContain('<');
  expect(sanad, `${id} contient > nu`).not.toContain('>');
  expect(sanad, `${id} contient /20`).not.toContain('/20');
}

describe('Lot C-ESSENTIEL — couverture et hygiène ONEC des 53 السند', () => {
  it('S2 : 34/34 défis (3 GRAPH_DEFIS + 31 banque/squelette) ont un sanad >= 80 car. sans terme banni', () => {
    const banqueSquelette = BANQUE_UNITES.flatMap((u) =>
      u.defis.filter((d) => d.engine === 'squelette').map((d) => d.defi),
    );
    expect(GRAPH_DEFIS).toHaveLength(3);
    expect(banqueSquelette).toHaveLength(31);

    const allS2 = [...GRAPH_DEFIS, ...banqueSquelette];
    expect(allS2).toHaveLength(34);
    for (const d of allS2) {
      expect(d.sanad, `S2 ${d.id} sanad manquant`).toBeTruthy();
      expect(d.sanad!.trim().length, `S2 ${d.id} sanad trop court`).toBeGreaterThanOrEqual(80);
      checkHygiene(d.id, d.sanad!);
    }
  });

  it('S3 : 11/11 DEFIS_PREUVE_DOC ont un sanad >= 80 car. sans terme banni', () => {
    expect(DEFIS_PREUVE_DOC).toHaveLength(11);
    for (const d of DEFIS_PREUVE_DOC) {
      expect(d.sanad, `S3 ${d.id} sanad manquant`).toBeTruthy();
      expect(d.sanad!.trim().length, `S3 ${d.id} sanad trop court`).toBeGreaterThanOrEqual(80);
      checkHygiene(d.id, d.sanad!);
    }
  });

  it('S1 : 8/8 défis Consigne ciblés ont un sanad >= 70 car. sans terme banni', () => {
    const banquePoches = BANQUE_UNITES.flatMap((u) =>
      u.defis.filter((d) => d.engine === 'poches').map((d) => d.defi),
    );
    const pool = [...DEFIS_POCHES_V2, ...banquePoches];
    for (const id of S1_TARGET_IDS) {
      const found = pool.find((d) => d.id === id);
      expect(found, `S1 ${id} introuvable`).toBeDefined();
      expect(found!.sanad, `S1 ${id} sanad manquant`).toBeTruthy();
      expect(found!.sanad!.trim().length, `S1 ${id} sanad trop court`).toBeGreaterThanOrEqual(70);
      checkHygiene(id, found!.sanad!);
    }
  });
});
