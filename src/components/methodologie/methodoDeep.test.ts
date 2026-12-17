import { describe, expect, it } from 'vitest';
import { GRAPH_DEFIS, RAISONNEMENT_DEFIS, COPIES_NOTE_OFFICIELLE } from '../../data/methodologie/academie8Min';
import { buildAnalysisSentence, gradeCopyChallenge, projectionY, simulateReasoning } from './methodoDeepEngines';
import { creerEtatRevanche, ajouterALaRevanche, marquerRevancheReussie, statutStationHonnnete } from './MethodoSessionEngine';

describe('projectionY SVG (Station 02) — 100 en haut, 0 en bas', () => {
  it('y100 < y0 strictement', () => {
    const opts = { yMin: 0, yMax: 100, plotTop: 16, plotHeight: 118 };
    const y100 = projectionY(100, opts);
    const y0 = projectionY(0, opts);
    const y75 = projectionY(75, opts);
    expect(y100).toBeLessThan(y0);
    expect(y100).toBeLessThan(y75);
    expect(y75).toBeLessThan(y0);
  });
});

describe('buildAnalysisSentence (Station 02, lecture guidée)', () => {
  const defi = GRAPH_DEFIS[0];

  it('mode ثبات: une seule valeur suffit (عند:) — pas de من/إلى', () => {
    const res = buildAnalysisSentence(defi, {
      domaineId: 'avant',
      tendance: 'stable',
      valeur: '100',
      unite: defi.uniteAttendue,
    });
    expect(res.ok).toBe(true);
    expect(res.phrase).toContain('من ز0 إلى ز1');
    expect(res.phrase).toContain('عند [100]');
    expect(res.phrase).not.toContain('إلى [');
  });

  it('mode baisse: من/إلى requis; signale unité manquante et mauvaise tendance', () => {
    const ok = buildAnalysisSentence(defi, {
      domaineId: 'apres',
      tendance: 'baisse',
      valeur: '',
      valeurDepart: '100',
      valeurArrivee: '0',
      unite: defi.uniteAttendue,
    });
    expect(ok.ok).toBe(true);
    expect(ok.phrase).toContain('من [100] إلى [0]');

    const sansUnite = buildAnalysisSentence(defi, {
      domaineId: 'avant',
      tendance: 'stable',
      valeur: '100',
      unite: '',
    });
    expect(sansUnite.ok).toBe(false);
    expect(sansUnite.erreurs.join(' ')).toContain('بلا وحدة');

    const mauvaiseTendance = buildAnalysisSentence(defi, {
      domaineId: 'apres',
      tendance: 'hausse',
      valeur: '',
      valeurDepart: '100',
      valeurArrivee: '0',
      unite: defi.uniteAttendue,
    });
    expect(mauvaiseTendance.ok).toBe(false);
    expect(mauvaiseTendance.erreurs.join(' ')).toContain('التغيّر');
  });
});

describe('simulateReasoning (Station 03)', () => {
  it('ok uniquement pour la chaîne valide, message précis sinon', () => {
    for (const defi of RAISONNEMENT_DEFIS) {
      const ok = simulateReasoning(defi, defi.connecteursAttendus);
      expect(ok.ok).toBe(true);
    }
    const def0 = RAISONNEMENT_DEFIS[0];
    const mauvais = simulateReasoning(def0, ['active', 'inhibe', 'inhibe']);
    expect(mauvais.ok).toBe(false);
    expect(mauvais.indexFaux).toBe(0);
    expect(mauvais.message).toContain('25');
    expect(mauvais.message).toContain('2');
  });
});

describe('gradeCopyChallenge (Station 04)', () => {
  it('gère 0 faute (2/2), 1 faute et 2 fautes, détecte les faux positifs', () => {
    const [c1, c2, c3] = COPIES_NOTE_OFFICIELLE;
    const r2 = gradeCopyChallenge(c2, { segmentsChoisis: [], noteChoisie: 2.0 });
    expect(r2.noteReelle).toBe(2);
    expect(r2.exact).toBe(true);

    const fauxPositif = gradeCopyChallenge(c2, { segmentsChoisis: ['n2'], noteChoisie: 1.25 });
    expect(fauxPositif.exact).toBe(false);
    expect(fauxPositif.fauxPositifs).toEqual(['n2']);

    const r1 = gradeCopyChallenge(c1, { segmentsChoisis: ['n1b'], noteChoisie: 1.25 });
    expect(r1.noteReelle).toBe(1.25);
    expect(r1.exact).toBe(true);

    const r3 = gradeCopyChallenge(c3, { segmentsChoisis: ['n3', 'n3b'], noteChoisie: 1.5 });
    expect(r3.noteReelle).toBe(1.5);
    expect(r3.delta).toBe(0);
    expect(r3.exact).toBe(true);
  });
});

describe('revanche + statut honnête', () => {
  it('cycle complet et statut', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'x');
    expect(etat.file).toEqual(['x']);
    etat = marquerRevancheReussie(etat, 'x');
    expect(etat.file).toEqual([]);
    expect(statutStationHonnnete(true, false)).toBe('متقَنة');
    expect(statutStationHonnnete(false, true)).toContain('أُكملت');
  });
});

describe('0 contradiction SVT', () => {
  it('pas de ربّما valide, هذا يدلّ على, NADPH sans H⁺', () => {
    const textes: string[] = [];
    for (const d of GRAPH_DEFIS) textes.push(d.consigne, d.regleOr);
    for (const d of RAISONNEMENT_DEFIS) textes.push(d.phraseModele, d.regleOr, ...Object.values(d.contradictions));
    for (const d of COPIES_NOTE_OFFICIELLE) textes.push(d.regleOr, ...d.segments.map((s) => s.explication));
    const tout = textes.join('\n');
    expect(tout).not.toContain('ربّما');
    expect(tout).not.toContain('هذا يدلّ على');
    for (const m of tout.matchAll(/NADPH.{0,3}/g)) expect(m[0]).toContain('H⁺');
  });
});
