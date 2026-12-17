import { describe, expect, it } from 'vitest';
import {
  calculerScoreCritereAntitriche,
  calculerScoreGrilleAntitriche,
  evaluerQuestionAntitriche,
} from '../scoreAntitricheBac';
import type { Grille025Exercice } from '../../data/bac/microTachesBac';

describe('scoreAntitricheBac', () => {
  it('attribue 100% au 1er essai, 50% arrondi au 0.25 au 2e essai, 0% au 3e+ essai', () => {
    expect(calculerScoreCritereAntitriche(0.5, 1)).toEqual({ pointsObtenus: 0.5, statut: 'plein' });
    expect(calculerScoreCritereAntitriche(0.5, 2)).toEqual({ pointsObtenus: 0.25, statut: 'moitie' });
    expect(calculerScoreCritereAntitriche(0.5, 3)).toEqual({ pointsObtenus: 0, statut: 'manque' });

    expect(calculerScoreCritereAntitriche(0.75, 1)).toEqual({ pointsObtenus: 0.75, statut: 'plein' });
    expect(calculerScoreCritereAntitriche(0.75, 2)).toEqual({ pointsObtenus: 0.5, statut: 'moitie' });
    expect(calculerScoreCritereAntitriche(0.75, 4)).toEqual({ pointsObtenus: 0, statut: 'manque' });

    expect(calculerScoreCritereAntitriche(0.25, 1)).toEqual({ pointsObtenus: 0.25, statut: 'plein' });
    expect(calculerScoreCritereAntitriche(0.25, 2)).toEqual({ pointsObtenus: 0.25, statut: 'moitie' });
    expect(calculerScoreCritereAntitriche(0.25, 3)).toEqual({ pointsObtenus: 0, statut: 'manque' });
  });

  it('évalue une question complète à partir des essais réels des ateliers', () => {
    const criteres = [
      { id: 'q1:k0', texte: 'معيار 1', points: 0.5 },
      { id: 'q1:k1', texte: 'معيار 2', points: 0.5 },
      { id: 'q1:k2', texte: 'معيار 3', points: 0.5 },
    ];
    const bilan = evaluerQuestionAntitriche('q1', criteres, [1, 2, 3]);
    expect(bilan.obtenu).toBe(0.75);
    expect(bilan.max).toBe(1.5);
    expect(bilan.criteres['q1:k0'].statut).toBe('plein');
    expect(bilan.criteres['q1:k1'].statut).toBe('moitie');
    expect(bilan.criteres['q1:k2'].statut).toBe('manque');
  });

  it('calcule la note globale de la grille en mode lecture seule', () => {
    const grille: Grille025Exercice = {
      sujetId: '2026-1',
      exerciceNumero: 1,
      bareme: 5,
      sections: [
        {
          partieIndex: 0,
          titre: '',
          questions: [
            {
              cle: '2026-1-e1-p0-c0',
              partieIndex: 0,
              consigneIndex: 0,
              verbe: 'حدِّد',
              texteConsigne: 'سؤال 1',
              pointsMax: 1.5,
              piege: 'فخّ',
              criteres: [
                { id: 'c0', texte: 'أ', points: 0.75 },
                { id: 'c1', texte: 'ب', points: 0.75 },
              ],
            },
          ],
        },
      ],
    };
    const bq = evaluerQuestionAntitriche('2026-1-e1-p0-c0', grille.sections[0].questions[0].criteres, [1, 2]);
    const total = calculerScoreGrilleAntitriche(grille, bq.criteres);
    expect(total.noteObtenue).toBe(1.25);
    expect(total.parQuestion['2026-1-e1-p0-c0'].obtenu).toBe(1.25);
    expect(total.parQuestion['2026-1-e1-p0-c0'].plein).toBe(1);
  });
});
