import { describe, expect, it } from 'vitest';
import {
  DATA_TEXTE_ET_SCHEMA,
  DUELS_STYLO_125_2,
  MOULES_SQUELETTE_3_UNITES,
  defisStation01Blind,
} from './academie8Min';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  doitMontrerModele,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
} from '../../components/methodologie/MethodoSessionEngine';

const PREFIXES_TRICHEURS = ['معطى:', 'آلية:', 'نتيجة:', 'الشكل أ:', 'الشكل ب:', 'الربط:', 'نستنتج:'];

describe('Station 02 — 0 brique avec préfixe tricheur', () => {
  it('aucune brique ne commence par un préfixe souffleur', () => {
    for (const moule of MOULES_SQUELETTE_3_UNITES) {
      for (const tour of moule.tours) {
        for (const b of tour.briques) {
          for (const p of PREFIXES_TRICHEURS) {
            expect(b.texte.startsWith(p), `${b.id} commence par ${p}`).toBe(false);
          }
        }
      }
    }
  });

  it('3 défis obligatoires par défaut (tour 0 de chaque moule)', () => {
    expect(MOULES_SQUELETTE_3_UNITES).toHaveLength(3);
    for (const moule of MOULES_SQUELETTE_3_UNITES) {
      expect(moule.tours).toHaveLength(3);
      expect(moule.tours[0].briques.filter((b) => b.slotCible !== null)).toHaveLength(3);
    }
  });
});

describe('Station 01 — défis aveugles', () => {
  it('chaque défi a des jetons non vides, >=2 déclencheurs et des blocs cohérents', () => {
    const defis = defisStation01Blind();
    expect(defis).toHaveLength(4);
    for (const d of defis) {
      expect(d.jetons && d.jetons.length).toBeGreaterThan(0);
      expect(d.declencheursAttendus && d.declencheursAttendus.length).toBeGreaterThanOrEqual(2);
      expect(d.blocsPlan && d.blocsPlan.length).toBeGreaterThanOrEqual(4);
      expect(d.blocsPlan?.some((b) => b.obligatoire)).toBe(true);
      expect(d.copieExacte && d.copieExacte.length).toBeGreaterThan(10);
      expect(d.regleOr && d.regleOr.length).toBeGreaterThan(5);
    }
  });
});

describe('Station 03 — duels 1.25 vs 2/2', () => {
  it('4 duels, copies <=45 mots, segment fautif exact, diagnostic valide', () => {
    expect(DUELS_STYLO_125_2).toHaveLength(4);
    for (const duel of DUELS_STYLO_125_2) {
      const mots = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
      expect(mots(duel.copieBonne)).toBeLessThanOrEqual(45);
      const faible = duel.segmentsFaibles.map((s) => s.texte).join(' ');
      expect(mots(faible)).toBeLessThanOrEqual(45);
      expect(duel.segmentsFaibles.some((s) => s.id === duel.segmentFautifId)).toBe(true);
      expect(duel.diagnostics).toHaveLength(3);
      expect(duel.diagnostics[duel.bonneDiagnosticIndex]).toBeTruthy();
      expect(duel.copieBonne).not.toBe(faible);
    }
  });
});

describe('Station 04 — données serrées', () => {
  it('aucune brique ne commence par « خاتمة: » et whyAr pièges remplis', () => {
    for (const b of DATA_TEXTE_ET_SCHEMA.texte.devBriques) {
      expect(b.texte.startsWith('خاتمة:')).toBe(false);
      expect(b.whyAr.length).toBeGreaterThan(10);
    }
    for (const d of DATA_TEXTE_ET_SCHEMA.texte.clozeDistracteurs) {
      expect(DATA_TEXTE_ET_SCHEMA.texte.whyAr[d]).toBeTruthy();
    }
  });
});

describe('Cycle جولة الثأر complet', () => {
  it('échec -> file revanche -> réussite en revanche -> file vide', () => {
    let etat = creerEtatRevanche();
    etat = ajouterALaRevanche(etat, 'poche-1');
    expect(etat.file).toEqual(['poche-1']);
    etat = marquerRevancheReussie(etat, 'poche-1');
    expect(etat.file).toEqual([]);
    expect(etat.terminees).toEqual(['poche-1']);
  });

  it('3e boucle => copie modèle autorisée', () => {
    let etat = creerEtatRevanche();
    etat = incrementerBoucleRevanche(etat, 'x');
    etat = incrementerBoucleRevanche(etat, 'x');
    expect(doitMontrerModele(etat, 'x')).toBe(false);
    etat = incrementerBoucleRevanche(etat, 'x');
    expect(doitMontrerModele(etat, 'x')).toBe(true);
  });
});

describe('Zéro contradiction SVT dans les nouvelles données', () => {
  it('pas de « ربّما » valide, pas de « هذا يدلّ على » valide, NADPH toujours avec H⁺', () => {
    const textes: string[] = [];
    for (const d of defisStation01Blind()) {
      textes.push(d.copieExacte ?? '', d.regleOr ?? '');
    }
    for (const duel of DUELS_STYLO_125_2) {
      textes.push(duel.copieBonne, duel.whyAr, ...duel.segmentsFaibles.map((s) => s.texte));
    }
    for (const moule of MOULES_SQUELETTE_3_UNITES) {
      for (const tour of moule.tours) {
        for (const b of tour.briques) if (b.slotCible !== null) textes.push(b.texte);
      }
    }
    const tout = textes.join('\n');
    expect(tout).not.toContain('ربّما');
    expect(tout).not.toContain('هذا يدلّ على');
    for (const match of tout.matchAll(/NADPH/g)) {
      void match;
    }
    // Toute occurrence de NADPH dans les phrases valides doit être suivie de H⁺ (avec ponctuation tolérée).
    const nadphSnippets = [...tout.matchAll(/NADPH.{0,3}/g)].map((m) => m[0]);
    for (const snip of nadphSnippets) {
      expect(snip).toContain('H⁺');
    }
  });
});
