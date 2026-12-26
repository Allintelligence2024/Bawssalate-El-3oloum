// Garde-fous du registre des illustrations (Phase 3) et des schémas créés (Lots 1 à 4).
//
// On ne vérifie pas seulement les objets TypeScript : on regarde le disque (les fichiers
// existent-ils, sont-ils seuls dans le dossier, respectent-ils le plafond ?) et le programme
// officiel (chaque `lessonId` est-il une vraie leçon, dans la bonne unité ?).
// `reviewed` reste la porte éditoriale : aucun test n'autorise `true`.
//
// Depuis le Lot 1, deux familles cohabitent :
//  - 21 WebP `webp_legacy` du manuel (u6, u7, u8, u9, u11) — jamais modifiées ;
//  - 48 schémas créés (u1 → u11) — 31 SVG écrits à la main, 17 WebP muettes annotées (Lots 1–4 + Lot A + Lot B).

import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ILLUSTRATIONS_LECONS,
  illustrationsParLecon,
  illustrationsParUnite,
  typeVisuelDe,
} from '../illustrationsLecons';
import { SCHEMAS_SVT } from '../schemasSvt';
import { TOUTES_LECONS, UNITES, uniteDeLecon } from '../programme';

const racine = fileURLToPath(new URL('../../..', import.meta.url));
const dossierImages = join(racine, 'public/lecons/img');
const PLAFOND_OCTETS = 150 * 1024;
const REPARTITION_LEGACY: Record<string, number> = {
  u1: 2, u2: 5, u3: 3, u4: 2, u6: 9, u7: 2, u8: 2, u9: 4, u11: 5,
};
const REPARTITION_SCHEMAS: Record<string, number> = { u1: 6, u2: 5, u3: 6, u4: 10, u5: 5, u6: 2, u7: 3, u8: 1, u9: 3, u10: 5, u11: 6 };

describe('registre des 34 illustrations documentaires (u1..u4, u6..u9, u11)', () => {
  const legacy = ILLUSTRATIONS_LECONS.filter((i) => typeVisuelDe(i) === 'webp_legacy');

  it('contient exactement 34 entrées réparties par unité', () => {
    expect(legacy).toHaveLength(34);
    const parUnite: Record<string, number> = {};
    for (const i of legacy) {
      expect(Object.keys(REPARTITION_LEGACY)).toContain(i.uniteId);
      parUnite[i.uniteId] = (parUnite[i.uniteId] ?? 0) + 1;
    }
    expect(parUnite).toEqual(REPARTITION_LEGACY);
    for (const uniteId of Object.keys(REPARTITION_LEGACY)) {
      const duManuel = illustrationsParUnite(uniteId).filter((i) => typeVisuelDe(i) === 'webp_legacy');
      expect(duManuel).toHaveLength(REPARTITION_LEGACY[uniteId]);
    }
    expect(new Set(legacy.map((i) => i.lessonId)).size).toBe(24);
  });
});

describe('schémas créés — règle « zéro texte IA » (Lots 1 à 4 + Lot A + Lot B)', () => {
  it('couvre u1 → u11 avec 52 schémas sur les leçons, prérequis et enrichissements', () => {
    expect(SCHEMAS_SVT).toHaveLength(52);
    const parUnite: Record<string, number> = {};
    for (const i of SCHEMAS_SVT) {
      expect(Object.keys(REPARTITION_SCHEMAS)).toContain(i.uniteId);
      parUnite[i.uniteId] = (parUnite[i.uniteId] ?? 0) + 1;
    }
    expect(parUnite).toEqual(REPARTITION_SCHEMAS);
    // Transition SVG → WebP achevée : 0 SVG restant + 52 WebP muettes annotées.
    expect(SCHEMAS_SVT.filter((i) => typeVisuelDe(i) === 'svg_vectoriel')).toHaveLength(0);
    expect(SCHEMAS_SVT.filter((i) => typeVisuelDe(i) === 'webp_annote')).toHaveLength(52);

    const lecons = SCHEMAS_SVT.map((i) => i.lessonId);
    expect(new Set(lecons).size).toBe(46);
    const parLecon = new Map<string, number>();
    for (const l of lecons) parLecon.set(l, (parLecon.get(l) ?? 0) + 1);
    expect(Math.max(...parLecon.values())).toBeLessThanOrEqual(2);
    for (const id of [
      'phase2_chapitres_3_4',
      'phase6_chapitres_11_12_2',
      'phase7_chapitres_13_14',
      'immunity_hiv_aids',
      'phase10_chapitres_19_20',
      'phase14_chapitres_27_28',
      'phase16_chapitres_31_32_2',
      'phase20_chapitres_39_40',
      'phase17_chapitres_33_34_2',
    ]) {
      expect(illustrationsParLecon(id).length, id).toBeLessThanOrEqual(2);
    }
    expect(lecons).toContain('prerequis2AS_genetique');
    expect(lecons).toContain('phase22_chapitres_43_44');
    expect(lecons).toContain('phase22_chapitres_43_44_2');
  });

  it('type visuel cohérent avec l’extension et le mode d’annotation', () => {
    for (const i of SCHEMAS_SVT) {
      const type = typeVisuelDe(i);
      expect(['svg_vectoriel', 'webp_annote']).toContain(type);
      expect(i.fichier.endsWith(type === 'svg_vectoriel' ? '.svg' : '.webp'), i.fichier).toBe(true);
      // Les deux familles portent des pastilles : le visuel lui-même est muet.
      expect(i.annotations && i.annotations.length, i.id).toBeGreaterThanOrEqual(4);
      expect(i.legendeAr && i.legendeAr.length).toBeGreaterThan(0);
    }
  });

  it('pastilles numérotées 1..n, dans l’image, avec libellé arabe et détail ≤ 90 caractères', () => {
    for (const i of SCHEMAS_SVT) {
      const nums = (i.annotations ?? []).map((a) => a.num);
      expect(nums, i.id).toEqual(nums.map((_, k) => k + 1));
      for (const a of i.annotations ?? []) {
        // Bornes du prompt : une pastille collée au bord est illisible sur mobile.
        expect(a.x, `${i.id} #${a.num}`).toBeGreaterThanOrEqual(5);
        expect(a.x, `${i.id} #${a.num}`).toBeLessThanOrEqual(95);
        expect(a.y, `${i.id} #${a.num}`).toBeGreaterThanOrEqual(5);
        expect(a.y, `${i.id} #${a.num}`).toBeLessThanOrEqual(95);
        expect(a.labelAr.trim().length, `${i.id} #${a.num}`).toBeGreaterThan(0);
        if (a.detailAr !== undefined) {
          expect(a.detailAr.trim().length, `${i.id} #${a.num} : ${a.detailAr}`).toBeLessThanOrEqual(90);
        }
        // Le libellé est arabe : au moins un caractère de la plage arabe.
        expect(/[\u0600-\u06FF]/.test(a.labelAr), `${i.id} #${a.num}`).toBe(true);
      }
    }
  });

  it('les SVG sont vectoriels, autonomes et sans texte arabe incrusté', () => {
    for (const i of SCHEMAS_SVT.filter((s) => typeVisuelDe(s) === 'svg_vectoriel')) {
      const source = readFileSync(join(dossierImages, i.fichier), 'utf8');
      expect(source.startsWith('<svg'), i.fichier).toBe(true);
      expect(source).not.toContain('base64');
      expect(source).not.toMatch(/<image[\s>]/);
      // Aucun texte arabe dans les pixels : les libellés arabes viennent de l'application.
      expect(/[\u0600-\u06FF]/.test(source), i.fichier).toBe(false);
    }
  });

  it('les WebP annotées sont muettes côté fichier (pas de bitmap dans les SVG, tailles bornées)', () => {
    for (const i of SCHEMAS_SVT.filter((s) => typeVisuelDe(s) === 'webp_annote')) {
      const chemin = join(dossierImages, i.fichier);
      expect(existsSync(chemin), i.fichier).toBe(true);
      expect(statSync(chemin).size, i.fichier).toBeLessThanOrEqual(PLAFOND_OCTETS);
      expect(i.largeur).toBeLessThanOrEqual(1200);
      expect(i.hauteur).toBeLessThanOrEqual(1200);
    }
  });
});

describe('registre complet — disque et programme', () => {
  it('rattache chaque lessonId à une leçon existante de programme.ts et couvre 55/55 leçons officielles', () => {
    for (const i of ILLUSTRATIONS_LECONS) {
      expect(TOUTES_LECONS, `lessonId absent du programme : ${i.lessonId}`).toContain(i.lessonId);
      expect(uniteDeLecon(i.lessonId)?.id, `unité incohérente pour ${i.lessonId}`).toBe(i.uniteId);
    }
    const leconsCouvertes = new Set(ILLUSTRATIONS_LECONS.map((i) => i.lessonId));
    expect(leconsCouvertes.size).toBe(58);
    const leconsOfficielles = UNITES.flatMap((u) => u.lessonIds);
    expect(leconsOfficielles).toHaveLength(55);
    const manquantes = leconsOfficielles.filter((id) => !leconsCouvertes.has(id));
    expect(manquantes, `leçons officielles sans visuel : ${manquantes.join(', ')}`).toEqual([]);
  });

  it('ne référence que des fichiers réellement présents sur disque, ≤ 150 Ko', () => {
    const fichiers = new Set<string>();
    const ids = new Set<string>();
    for (const i of ILLUSTRATIONS_LECONS) {
      expect(i.fichier).toMatch(/^[a-zA-Z0-9._-]+\.(webp|svg)$/);
      expect(fichiers.has(i.fichier), `fichier dupliqué : ${i.fichier}`).toBe(false);
      expect(ids.has(i.id), `id dupliqué : ${i.id}`).toBe(false);
      fichiers.add(i.fichier);
      ids.add(i.id);

      const chemin = join(dossierImages, i.fichier);
      expect(existsSync(chemin), `fichier absent du disque : ${i.fichier}`).toBe(true);
      const taille = statSync(chemin).size;
      expect(taille, `${i.fichier} pèse ${taille} octets > 150 Ko`).toBeLessThanOrEqual(PLAFOND_OCTETS);
      expect(i.largeur).toBeGreaterThan(0);
      expect(i.largeur).toBeLessThanOrEqual(1200);
      expect(i.hauteur).toBeGreaterThan(0);
      expect(i.hauteur).toBeLessThanOrEqual(1200);
      expect(i.altAr.length).toBeGreaterThan(0);
      expect(i.titreAr.length).toBeGreaterThan(0);
    }

    const surDisque = readdirSync(dossierImages).sort();
    expect(surDisque, 'aucun JPEG/PNG brut ni fichier étranger dans public/lecons/img/').toHaveLength(86);
    expect(surDisque.every((f) => f.endsWith('.webp'))).toBe(true);
    expect(surDisque).toEqual([...fichiers].sort());
  });

  it('garde 0 reviewed: true et 86 statuts a_valider_enseignant', () => {
    expect(ILLUSTRATIONS_LECONS).toHaveLength(86);
    expect(ILLUSTRATIONS_LECONS.filter((i) => i.reviewed === true)).toHaveLength(0);
    expect(ILLUSTRATIONS_LECONS.every((i) => i.reviewed === false)).toBe(true);
    expect(ILLUSTRATIONS_LECONS.every((i) => i.statut === 'a_valider_enseignant')).toBe(true);
    // Garde-fou sur les sources : une validation non signée ne doit pas passer.
    for (const fichier of ['src/data/illustrationsLecons.ts', 'src/data/schemasSvt.ts']) {
      const source = readFileSync(join(racine, fichier), 'utf8');
      expect(source, fichier).not.toContain('reviewed: true');
      expect(source, fichier).not.toContain("statut: 'actif'");
    }
  });

  it('expose des helpers cohérents par leçon et par unité', () => {
    const lecon = 'phase10_chapitres_19_20_2';
    const parLecon = illustrationsParLecon(lecon);
    expect(parLecon.length).toBeGreaterThan(0);
    expect(parLecon.every((i) => i.lessonId === lecon)).toBe(true);
    expect(illustrationsParLecon('lecon-inexistante')).toEqual([]);
    expect(illustrationsParUnite('u12')).toEqual([]);
    // u6, u7 et u8 portent à la fois des WebP du manuel et des schémas créés : on déduplique.
    const unites = new Set([...Object.keys(REPARTITION_LEGACY), ...Object.keys(REPARTITION_SCHEMAS)]);
    const somme = [...unites].reduce((s, u) => s + illustrationsParUnite(u).length, 0);
    expect(somme).toBe(ILLUSTRATIONS_LECONS.length);
  });
});
