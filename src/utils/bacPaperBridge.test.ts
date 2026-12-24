import { beforeEach, describe, expect, it } from 'vitest';
import {
  BAC_AUTONOTE_KEY,
  MAX_BAC_SRS_MISTAKES_PER_EXO,
  buildMicroReflexesForExercice,
  getBacAutoNote,
  loadBacAutoNotes,
  recordUncheckedCriteriaToErrorSrs,
  saveBacAutoNote,
} from './bacPaperBridge';
import { ERROR_SRS_KEY, loadErrorSrs } from './errorSrs';
import type { Grille025Exercice } from '../data/bac/microTachesBac';
import type { ExerciceOfficiel } from '../data/sujetsOfficiels';

const mockStorage = () => {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() {
      return map.size;
    },
  };
};

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage(),
    configurable: true,
    writable: true,
  });
});

function makeGrille(): Grille025Exercice {
  return {
    sujetId: '2026-1',
    exerciceNumero: 2,
    bareme: 7,
    sections: [
      {
        partieIndex: 0,
        titre: 'الجزء الأول',
        questions: [
          {
            cle: 'q1',
            partieIndex: 0,
            consigneIndex: 0,
            verbe: 'حلِّل',
            texteConsigne: 'حلِّل الشكل (أ)',
            pointsMax: 2,
            piege: 'الخلط بين التحليل والتفسير',
            criteres: [
              { id: 'c1', texte: 'عنوان المنحنى والوحدة', points: 0.5 },
              { id: 'c2', texte: 'تحديد المجال الأول وتغيّره بالقيم', points: 0.5 },
              { id: 'c3', texte: 'تحديد المجال الثاني عند الثبات', points: 0.5 },
              { id: 'c4', texte: 'الاستنتاج الدقيق المرتبط بالمشكل', points: 0.5 },
            ],
          },
        ],
      },
    ],
  };
}

describe('bacPaperBridge', () => {
  it('generates 2-3 contextual micro-reflexes from exercise verbs', () => {
    const exoAnalyse: ExerciceOfficiel = {
      numero: 2,
      bareme: 7,
      unites: ['u3'],
      theme: 'إنزيمات',
      parties: [
        {
          titre: 'الجزء الأول',
          consignes: [
            { verbe: 'حلِّل', texte: 'حلِّل منحنى النشاط الإنزيمي.' },
            { verbe: 'بيِّن', texte: 'بيِّن آلية تأثير المثبّط باستغلال الوثيقة.' },
          ],
        },
      ],
    };
    const r = buildMicroReflexesForExercice(exoAnalyse);
    expect(r.length).toBeGreaterThanOrEqual(2);
    expect(r.length).toBeLessThanOrEqual(3);
    expect(r.some((x) => x.id === 'analyse')).toBe(true);
    expect(r.some((x) => x.id === 'exploitation')).toBe(true);

    const exoTexte: ExerciceOfficiel = {
      numero: 1,
      bareme: 5,
      unites: ['u1'],
      theme: 'تركيب البروتين',
      parties: [
        {
          titre: '',
          consignes: [{ verbe: 'نصّ علمي', texte: 'اكتب نصّ علمي مهيكل.' }],
        },
      ],
    };
    const rTexte = buildMicroReflexesForExercice(exoTexte);
    expect(rTexte.some((x) => x.id === 'texte')).toBe(true);
    expect(rTexte.length).toBeGreaterThanOrEqual(2);
  });

  it('persists best auto-note (0.25 step) and tolerates corrupted JSON', () => {
    localStorage.setItem(BAC_AUTONOTE_KEY, '{corrupted json');
    expect(loadBacAutoNotes()).toEqual({});

    const first = saveBacAutoNote({
      sujetId: '2026-1',
      exoNum: 2,
      note: 3.7, // rounds to 3.75
      bareme: 7,
      coches: 5,
      total: 8,
    });
    expect(first.note).toBe(3.75);
    expect(getBacAutoNote('2026-1', 2)?.note).toBe(3.75);

    // lower retry keeps best note
    const lower = saveBacAutoNote({
      sujetId: '2026-1',
      exoNum: 2,
      note: 2.25,
      bareme: 7,
      coches: 3,
      total: 8,
    });
    expect(lower.note).toBe(3.75);

    // higher retry updates best note
    const higher = saveBacAutoNote({
      sujetId: '2026-1',
      exoNum: 2,
      note: 5.5,
      bareme: 7,
      coches: 7,
      total: 8,
    });
    expect(higher.note).toBe(5.5);
  });

  it('caps recordMistake calls at 3 per exercise and avoids duplicates', () => {
    const grille = makeGrille();
    const added1 = recordUncheckedCriteriaToErrorSrs({
      sujetId: '2026-1',
      annee: 2026,
      exoNum: 2,
      unitId: 'u3',
      grille,
      pointsCoches: {},
      now: 1000,
    });
    expect(added1).toBe(MAX_BAC_SRS_MISTAKES_PER_EXO);
    const srs1 = loadErrorSrs();
    expect(srs1.length).toBe(3);
    expect(srs1.every((x) => x.source === 'bac' && x.unitId === 'u3')).toBe(true);

    // Re-saving same exercise upserts without creating duplicates
    const added2 = recordUncheckedCriteriaToErrorSrs({
      sujetId: '2026-1',
      annee: 2026,
      exoNum: 2,
      unitId: 'u3',
      grille,
      pointsCoches: {},
      now: 2000,
    });
    expect(added2).toBe(3);
    expect(loadErrorSrs().length).toBe(3);
    expect(localStorage.getItem(ERROR_SRS_KEY)).toBeTruthy();
  });
});
