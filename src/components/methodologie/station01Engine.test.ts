import { describe, expect, it } from 'vitest';
import {
  DEFIS_POCHES_V2,
  buildApercuPlan,
  buildApercuPlanSurlignage,
  consigneContinue,
  evaluerDefiPoches,
  evaluerJetonsPoches,
  lignesPlanSurlignage,
} from '../../data/methodologie/academie8Min';
import { creerEtatRevanche, ajouterALaRevanche, marquerRevancheReussie } from './MethodoSessionEngine';

describe('Station 01 refonte — segments continus', () => {
  it('3 defis distincts, consigne continue sans separateur bouton', () => {
    expect(DEFIS_POCHES_V2.length).toBe(3);
    expect(new Set(DEFIS_POCHES_V2.map((d) => d.id)).size).toBe(3);
    for (const defi of DEFIS_POCHES_V2) {
      expect(defi.segments?.length).toBeGreaterThan(0);
      const texte = consigneContinue(defi);
      expect(texte).toContain(defi.segments![0].texte);
      expect(defi.segments!.filter((s) => s.type === 'trigger').length).toBeGreaterThanOrEqual(2);
      expect(defi.choixPiege?.length).toBe(3);
      expect(defi.choixPiege?.filter((c) => c.correct).length).toBe(1);
      expect(defi.copiePiegee?.length).toBeGreaterThan(20);
    }
    expect(consigneContinue(DEFIS_POCHES_V2[0])).toContain('α-أمانيتين');
    expect(consigneContinue(DEFIS_POCHES_V2[1])).toContain('البوتوكس');
    expect(consigneContinue(DEFIS_POCHES_V2[2])).toContain('الخلايا السرطانية');
  });

  it('chaque trigger surligne ajoute sa ligne au plan live, dans l ordre de la consigne', () => {
    const defi = DEFIS_POCHES_V2[1];
    const triggers = defi.segments!.filter((s) => s.type === 'trigger');
    expect(lignesPlanSurlignage(defi, [])).toEqual([]);
    expect(lignesPlanSurlignage(defi, [triggers[0].id])).toEqual([`1) ${triggers[0].plan}`]);
    expect(lignesPlanSurlignage(defi, [triggers[2].id, triggers[0].id])).toEqual([
      `1) ${triggers[0].plan}`,
      `2) ${triggers[2].plan}`,
    ]);
    expect(buildApercuPlanSurlignage(defi, [triggers[0].id])).toContain('استغلال أرقام الوثيقة');
  });
});

describe('Station 01 refonte — score strict ONEC 0.25 (stabilo libre + piege)', () => {
  const bons = (i: number) => ({
    jetons: [] as string[],
    blocs: [] as string[],
    amorceIdx: null as number | null,
    segmentsSurlignes: DEFIS_POCHES_V2[i].strict!.requiredGroups.flatMap((g) => [...g.tokenIds]),
    choixPiegeId: DEFIS_POCHES_V2[i].choixPiege!.find((c) => c.correct)!.id,
  });

  it('chaîne complète stricte = maxTotal (0.75 / 1.00 / 0.75), details [maxEtape1, 0.25]', () => {
    const attendus = [0.75, 1.0, 0.75];
    for (let i = 0; i < 3; i++) {
      const res = evaluerDefiPoches(DEFIS_POCHES_V2[i], bons(i));
      expect(res.score).toBe(attendus[i]);
      expect(res.maxScore).toBe(attendus[i]);
      expect(res.strict?.isMastered).toBe(true);
      expect(res.ok).toBe(true);
      expect(res.details.map((d) => d.points)).toEqual([attendus[i] - 0.25, 0.25]);
      expect(res.details.map((d) => d.etape)).toEqual(['① التسطير', '② كشف فخّ الورقة']);
    }
  });

  it('exigence oubliee → −0.25 sur ① (score partiel strict), libelle nomme', () => {
    const defi = DEFIS_POCHES_V2[1];
    const res = evaluerDefiPoches(defi, { ...bons(1), segmentsSurlignes: bons(1).segmentsSurlignes.slice(0, 2) });
    expect(res.details[0].points).toBe(0.5);
    expect(res.score).toBe(0.75);
    expect(res.ok).toBe(false);
    expect(res.manquants).toEqual(['الفعل الإجرائي «اقترح»']);
    expect(res.erreursPrecises.join(' ')).toContain('اقترح');
    expect(res.erreursPrecises.join(' ')).toContain('ضاع نصف السؤال');
  });

  it('mot noise surligne → penalite −0.25 sur ①', () => {
    const defi = DEFIS_POCHES_V2[0];
    const res = evaluerDefiPoches(defi, { ...bons(0), segmentsSurlignes: [...bons(0).segmentsSurlignes, 'الخلية'] });
    expect(res.details[0].ok).toBe(false);
    expect(res.details[0].points).toBe(0.25);
    expect(res.decoratifs).toEqual(['الخلية']);
    expect(res.strict?.noiseTokenIds).toEqual(['الخلية']);
  });

  it('mauvais choix piege → 0 sur ② avec feedback de la copie', () => {
    const defi = DEFIS_POCHES_V2[2];
    const mauvais = defi.choixPiege!.find((c) => !c.correct)!;
    const res = evaluerDefiPoches(defi, { ...bons(2), choixPiegeId: mauvais.id });
    expect(res.details[1].points).toBe(0);
    expect(res.score).toBe(0.5);
    expect(res.erreursPrecises.join(' ')).toContain(mauvais.feedback!.slice(0, 20));
  });
});

describe('compat legacy (jetons/blocs/amorce)', () => {
  const defi = DEFIS_POCHES_V2[0];

  it('requiredTokens seuls → valide', () => {
    expect(evaluerJetonsPoches(defi, [...defi.requiredTokens]).ok).toBe(true);
  });

  it('mot requis manquant → invalide, manquant nommé', () => {
    const res = evaluerJetonsPoches(defi, ['حلّل']);
    expect(res.ok).toBe(false);
    expect(res.manquants).toEqual(['ثمّ استنتج']);
  });

  it('buildApercuPlan legacy inchange sans segmentsSurlignes', () => {
    const apercu = buildApercuPlan(defi, {
      jetons: [...defi.requiredTokens],
      blocs: defi.blocs.filter((b) => b.obligatoire).map((b) => b.id),
      amorceIdx: 0,
    });
    expect(apercu).toContain('مخطّط ورقتك قبل القلم');
    expect(apercu).toContain('1)');
    expect(apercu).toContain('البداية:');
  });
});

describe('aperçu + revanche + conformité', () => {
  it('buildApercuPlan nouveau chemin = خطّة ورقتك في الباك', () => {
    const defi = DEFIS_POCHES_V2[2];
    const apercu = buildApercuPlan(defi, {
      jetons: [],
      blocs: [],
      amorceIdx: null,
      segmentsSurlignes: defi.segments!.filter((s) => s.type === 'trigger').map((s) => s.id),
    });
    expect(apercu).toContain('خطّة ورقتك في الباك');
    expect(apercu).toContain('1)');
    expect(apercu).toContain('2)');
  });

  it('0 mention جيوب/محامي/العين/المخّ dans les libellés défi', () => {
    const tout = DEFIS_POCHES_V2.map((d) =>
      [
        d.consigneJetons.join(' '),
        (d.segments ?? []).map((s) => s.texte).join(' '),
        (d.choixPiege ?? []).map((c) => c.texte).join(' '),
        d.copiePiegee ?? '',
        ...d.blocs.map((b) => b.label),
        ...d.amorces.map((a) => a.texte),
        d.regleOr,
      ].join('\n'),
    ).join('\n');
    expect(tout).not.toContain('جيوب');
    expect(tout).not.toContain('محامي');
    expect(tout).not.toContain('العين');
    expect(tout).not.toContain('المخّ');
  });

  it('cycle revanche complet', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'poches-amanitine');
    etat = marquerRevancheReussie(etat, 'poches-amanitine');
    expect(etat.file).toEqual([]);
    expect(etat.terminees).toEqual(['poches-amanitine']);
  });
});
