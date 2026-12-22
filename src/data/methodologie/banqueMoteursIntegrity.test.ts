import { describe, expect, it } from 'vitest';
import {
  DEFIS_POCHES_V2,
  GRAPH_DEFIS,
  ENQUETE_DEFIS,
  DEFIS_TEXTE_SCHEMA_V2,
  evaluerDefiTexte,
  evaluerCorrecteur,
  evaluateReasoningChallenge,
  type DefiGraphe,
  type DefiPochesV2,
  type DefiEnquete,
  type DefiTexteSchemaV2,
} from './academie8Min';
import { BANQUE_UNITES } from './banqueUnitesMethodo';
import { noterStrict } from '../../utils/strictOnecScore';
import {
  CHOIX_VIDE_S02,
  domaineAttendu,
  tendanceAttendue,
  validerStation02,
  type ChoixStation02,
} from '../../components/methodologie/station02Engine';

function banqueParEngine<T>(engine: string): T[] {
  return BANQUE_UNITES.flatMap((u) =>
    u.defis.filter((d) => d.engine === engine).map((d) => d.defi as unknown as T),
  );
}

const ALL_S01: DefiPochesV2[] = [...DEFIS_POCHES_V2, ...banqueParEngine<DefiPochesV2>('poches')];
const ALL_S02: DefiGraphe[] = [...GRAPH_DEFIS, ...banqueParEngine<DefiGraphe>('squelette')];
const ALL_S03: DefiEnquete[] = [...ENQUETE_DEFIS, ...banqueParEngine<DefiEnquete>('stylo')];
const ALL_S04: DefiTexteSchemaV2[] = [...DEFIS_TEXTE_SCHEMA_V2, ...banqueParEngine<DefiTexteSchemaV2>('texte_schema')];

function choixParfaitS02(defi: DefiGraphe): ChoixStation02 {
  const domaineId = domaineAttendu(defi);
  const base: ChoixStation02 = {
    ...CHOIX_VIDE_S02,
    domaineId,
    tendanceId: tendanceAttendue(defi, domaineId),
    unite: defi.uniteAttendue,
    conclusionIdx: (defi.conclusions ?? []).findIndex((c) => c.correct),
  };
  if (defi.type === 'barres') {
    const temoin = defi.domaines.find((d) => d.id === domaineId) ?? defi.domaines[0];
    const cmp = defi.domaines.find((d) => d.id !== domaineId) ?? defi.domaines[defi.domaines.length - 1];
    return {
      ...base,
      valeurDepart: temoin?.valeurAttendue ?? temoin?.valeurDepartAttendue ?? defi.valeurDepartAttendue,
      valeurArrivee: cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue,
    };
  }
  if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? d0;
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? d0;
    return {
      ...base,
      valeurDepart: d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue,
      valeurMin: d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? defi.valeurArriveeAttendue,
      valeurArrivee: d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurArriveeAttendue,
    };
  }
  const d = defi.domaines.find((x) => x.id === domaineId) ?? defi.domaines[0];
  if (d?.tendanceAttendue === 'stable') {
    return { ...base, valeurStable: d.valeurAttendue ?? defi.valeurDepartAttendue };
  }
  return {
    ...base,
    valeurDepart: d?.valeurDepartAttendue ?? d?.valeurAttendue ?? defi.valeurDepartAttendue,
    valeurArrivee: d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? defi.valeurArriveeAttendue,
  };
}

describe('Banque moteurs — intégrité universelle (academie + banque/u1..u11)', () => {
  it('S01 : parfait = maxTotal maîtrisé, 1 requis = 0.25, anti-spam 100 % = 0.00 à ①, quarts exacts', () => {
    expect(ALL_S01.length).toBeGreaterThan(0);
    for (const defi of ALL_S01) {
      const spec = defi.strict!;
      expect(spec, defi.id).toBeTruthy();
      const allRequired = spec.requiredGroups.flatMap((g) => [...g.tokenIds]);
      const parfait = noterStrict(spec, allRequired, true);
      expect(parfait.isMastered, defi.id).toBe(true);
      expect(parfait.scoreTotal, defi.id).toBe(parfait.maxTotal);

      const unSeul = noterStrict(spec, [...spec.requiredGroups[0].tokenIds], false);
      expect(unSeul.scoreTotal, defi.id).toBe(0.25);

      const spam = noterStrict(spec, [...defi.consigneJetons], false);
      expect(spam.scoreEtape1, defi.id).toBe(0);

      for (const v of [parfait.scoreTotal, unSeul.scoreTotal, spam.scoreTotal]) {
        expect(v * 4, defi.id).toBe(Math.round(v * 4));
      }
      for (const t of allRequired) expect(defi.consigneJetons, defi.id).toContain(t);
    }
  });

  it('S02 : la vraie réponse donne exactement 1.00/1 sur chaque défi (0 défi impossible)', () => {
    expect(ALL_S02.length).toBeGreaterThan(0);
    for (const defi of ALL_S02 as DefiGraphe[]) {
      const res = validerStation02(defi, choixParfaitS02(defi));
      expect(res.score, defi.id).toBe(1);
      expect(res.ok, defi.id).toBe(true);
    }
  });

  it('S03 : bonnes réponses = note parfaite ; chaque distracteur donne un feedback non vide et 0 pt à son étape', () => {
    expect(ALL_S03.length).toBeGreaterThan(0);
    for (const defi of ALL_S03) {
      const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
      const parfait = evaluateReasoningChallenge(defi, bons);
      expect(parfait.ok, defi.id).toBe(true);
      expect(parfait.note, defi.id).toBe(2);
      defi.etapes.forEach((etape, stepIdx) => {
        etape.choix.forEach((choix, choixIdx) => {
          if (choix.correct) return;
          const essai = [...bons];
          essai[stepIdx] = choixIdx;
          const res = evaluateReasoningChallenge(defi, essai);
          expect(res.details[stepIdx].points, `${defi.id} étape${stepIdx + 1} choix${choixIdx}`).toBe(0);
          const fb = (choix as { feedback?: string }).feedback ?? res.details[stepIdx].message ?? '';
          expect(String(fb).trim().length, `${defi.id} feedback ${stepIdx + 1}/${choixIdx}`).toBeGreaterThan(0);
        });
      });
    }
  });

  it('S04 : segments justifiés, barème en quarts, parfait atteignable (texte/schéma + correcteur)', () => {
    expect(ALL_S04.length).toBeGreaterThan(0);
    for (const defi of ALL_S04) {
      const total = defi.etapes.reduce((a, s) => a + s.points, 0);
      expect(total * 4, defi.id).toBe(Math.round(total * 4));
      for (const seg of defi.segmentsCopie ?? []) {
        if (seg.cout > 0) expect(String(seg.explication ?? '').trim().length, `${defi.id}/${seg.id}`).toBeGreaterThan(0);
      }
      if (defi.type === 'correcteur') {
        const fautifs = (defi.segmentsCopie ?? []).filter((s) => s.cout > 0).map((s) => s.id);
        const probe = evaluerCorrecteur(defi, fautifs, 0, false);
        const parfait = evaluerCorrecteur(defi, fautifs, probe.noteReelle, false);
        expect(parfait.ok, defi.id).toBe(true);
        expect(parfait.noteReelle, defi.id).toBe(probe.noteReelle);
      } else {
        const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
        const res = evaluerDefiTexte(defi, bons);
        expect(res.ok, defi.id).toBe(true);
        expect(res.score, defi.id).toBe(res.max);
      }
    }
  });
});
