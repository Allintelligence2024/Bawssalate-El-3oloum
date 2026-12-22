// إعدادات شعبة البكالوريا (علوم تجريبية / رياضيات) المستخدمة في إعدادات المسار فقط.

/** قيمة الإعداد التاريخية (توافق مع الإصدارات القديمة). */
export type FiliereBac = 'se' | 'math';
/** القيمة القانونية الموحدة للأصول/الحزم/المانيفست. */
export type FiliereBacAsset = 'se' | 'm';

export interface ConfigFiliereBac {
  id: FiliereBac;
  label: string;
  coefficient: number;
  dureeTotale: string;
  exercices: { numero: string; type: string; points: string; temps: string }[];
  regleOrSalle: string;
}

export const CLE_STOCKAGE_FILIERE = 'boussole_filiere_bac_v1';

export const FILIERES_BAC: Record<FiliereBac, ConfigFiliereBac> = {
  se: {
    id: 'se',
    label: 'علوم تجريبية',
    coefficient: 6,
    dureeTotale: '4 سا و30 د',
    exercices: [
      { numero: 'ت1', type: 'استرجاع وهيكلة', points: '5ن', temps: '45 د' },
      { numero: 'ت2', type: 'استدلال علمي', points: '7ن', temps: '1 سا 15 د' },
      { numero: 'ت3', type: 'مسعى علمي', points: '8ن', temps: '1 سا 45 د' },
    ],
    regleOrSalle:
      'توزيع مقترح: 20 د لاختيار الموضوع + 45 د ت1 + 1 سا 15 د ت2 + 1 سا 45 د ت3 + 25 د مراجعة نهائية.',
  },
  math: {
    id: 'math',
    label: 'رياضيات',
    coefficient: 2,
    dureeTotale: '3 سا و30 د',
    exercices: [
      { numero: 'ت1', type: 'استرجاع وهيكلة', points: '8ن', temps: '1 سا 10 د' },
      { numero: 'ت2', type: 'مسعى علمي', points: '12ن', temps: '1 سا 45 د' },
    ],
    regleOrSalle:
      'توزيع مقترح لشعبة رياضيات: 20 د اختيار الموضوع + 1 سا 10 د ت1 + 1 سا 45 د ت2 + 15 د مراجعة.',
  },
};

/** يطبع القيم القديمة ('m') والجديدة ('math') إلى قيمة الإعداد القانونية. */
export function normaliserFiliereBac(raw: unknown): FiliereBac {
  if (raw === 'math' || raw === 'm') return 'math';
  return 'se';
}

/** تحويل موحّد نحو تمثيل الأصول/الحزم/المانيفست ('se' | 'm'). */
export function toBacAssetFiliere(f: FiliereBac | FiliereBacAsset | string | null | undefined): FiliereBacAsset {
  if (f === 'math' || f === 'm') return 'm';
  return 'se';
}

/** تحويل تمثيل الأصول ('m') إلى قيمة الإعداد ('math') عند الحاجة. */
export function fromBacAssetFiliere(f: FiliereBacAsset | string | null | undefined): FiliereBac {
  return normaliserFiliereBac(f);
}

export function chargerFiliereBac(): FiliereBac {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'se';
    return normaliserFiliereBac(window.localStorage.getItem(CLE_STOCKAGE_FILIERE));
  } catch {
    return 'se';
  }
}

export function sauvegarderFiliereBac(f: FiliereBac): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CLE_STOCKAGE_FILIERE, f);
  } catch {
    // تجاهل
  }
}
