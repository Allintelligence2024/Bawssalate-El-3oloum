import { describe, expect, it } from 'vitest';
import { DEFIS_DOCUMENTS_BAC } from './defisDocuments';

function len(s: string) { return s.trim().length; }

describe('defisDocuments (nouveau format 3 étapes)', () => {
  it('contient 6 documents complets', () => {
    expect(DEFIS_DOCUMENTS_BAC).toHaveLength(6);
    const ids = new Set(DEFIS_DOCUMENTS_BAC.map((d) => d.id));
    expect(ids.size).toBe(6);
  });

  it('chaque document a des cibles ①, 3 trous équilibrés ②, un segment fautif ③, redactionModele+ideeBac', () => {
    for (const d of DEFIS_DOCUMENTS_BAC) {
      // step 1
      expect(d.etape1Pin.cibles.length).toBeGreaterThanOrEqual(1);
      expect(d.etape1Pin.cibles.length).toBeLessThanOrEqual(2);
      for (const c of d.etape1Pin.cibles) {
        expect(c.id).toBeTruthy();
        expect(c.labelAr).toBeTruthy();
        expect(c.valeurAr).toBeTruthy();
      }
      expect(d.etape1Pin.mission.length).toBeGreaterThan(10);
      expect(d.etape1Pin.bandeDonneesAr.length).toBeGreaterThan(10);

      // step 2
      expect(d.etape2Assemblage.trous).toHaveLength(3);
      for (const t of d.etape2Assemblage.trous) {
        expect(t.choix).toHaveLength(3);
        const correct = t.choix.filter((c) => c.correct);
        expect(correct).toHaveLength(1);
        // longueur équilibrée: aucune bonne option > 1.6x la moyenne des distracteurs
        const good = correct[0];
        const bads = t.choix.filter((c) => !c.correct);
        const avgBad = bads.reduce((a, b) => a + len(b.texte), 0) / bads.length;
        expect(len(good.texte)).toBeLessThanOrEqual(avgBad * 1.6 + 1);
        // aussi pas trop courte
        expect(len(good.texte)).toBeGreaterThanOrEqual(avgBad * 0.4);
      }

      // step 3
      const segs = d.etape3StyloRouge.lignes.flat();
      const fautifs = segs.filter((s) => s.estFautif);
      expect(fautifs).toHaveLength(1);
      expect(d.etape3StyloRouge.corrections).toHaveLength(2);
      expect(d.etape3StyloRouge.corrections.filter((c) => c.correct)).toHaveLength(1);

      // final
      expect(d.redactionModele.trim().length).toBeGreaterThan(20);
      expect(d.ideeBac.trim().length).toBeGreaterThan(10);
    }
  });

  it('zéro corruption Bidi / phrases interdites', () => {
    const all = JSON.stringify(DEFIS_DOCUMENTS_BAC);
    expect(all).not.toContain('βAnti-A');
    expect(all).toContain('Anti-Aβ');
    expect(all).not.toContain('ربّما');
    expect(all).not.toContain('هذا يدلّ');
    // "لأنّ" interdit dans phrase d'analyse ; on vérifie absence globale dans ce fichier de données
    expect(all).not.toContain('لأنّ');
  });
});
