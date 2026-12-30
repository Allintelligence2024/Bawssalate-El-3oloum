// مصدر الحقيقة الموحّد للشعبة (علوم تجريبية · 500 دج مقابل رياضيات · 300 دج).
// صفر حذف للمحتوى، صفر تكرار لبيانات العلوم: مجرّد ترشيح نظيف لشعبة الرياضيات (3 وحدات فقط: و1 · و2 · و4).

import { DOMAINES, UNITES } from '../data/programme';

type Domaine = (typeof DOMAINES)[number];
type Unite = (typeof UNITES)[number];

export type FiliereBac = 'sciences' | 'math';

export const CLE_FILIERE = 'kunz_filiere_v1';
export const EVENEMENT_FILIERE = 'kunz:filiere-change';

export const UNITES_SCIENCES = [
  'u1',
  'u2',
  'u3',
  'u4',
  'u5',
  'u6',
  'u7',
  'u8',
  'u9',
  'u10',
  'u11',
] as const;

export const UNITES_MATH = ['u1', 'u2', 'u4'] as const;

export const UNITES_SCIENCES_SET: ReadonlySet<string> = new Set(UNITES_SCIENCES);
export const UNITES_MATH_SET: ReadonlySet<string> = new Set(UNITES_MATH);

export const PRIX_PASS_BAC_PAR_FILIERE: Readonly<Record<FiliereBac, 500 | 300>> = {
  sciences: 500,
  math: 300,
} as const;

export interface MetaExamenFiliere {
  coeff: number;
  dureeAr: string;
  structureAr: string;
}

export const META_EXAMEN_PAR_FILIERE: Readonly<Record<FiliereBac, MetaExamenFiliere>> = {
  sciences: {
    coeff: 6,
    dureeAr: '4 سا و30 د',
    structureAr: '3 تمارين (5 ن · 7 ن · 8 ن)',
  },
  math: {
    coeff: 2,
    dureeAr: 'ساعتان ونصف',
    structureAr: 'تمرينان (8 ن · 12 ن)',
  },
};

export const NOM_PAQUET_PAR_FILIERE: Readonly<Record<FiliereBac, string>> = {
  sciences: 'باقة العلوم التجريبية',
  math: 'باقة شعبة الرياضيات',
};

export const LIBELLE_FILIERE: Readonly<Record<FiliereBac, string>> = {
  sciences: 'شعبة علوم تجريبية',
  math: 'شعبة رياضيات',
};

export function normaliserFiliere(raw: unknown): FiliereBac {
  if (raw === 'math' || raw === 'maths' || raw === 'm') return 'math';
  return 'sciences';
}

export function getUnitesIdsPourFiliere(filiere: FiliereBac): readonly string[] {
  return filiere === 'math' ? UNITES_MATH : UNITES_SCIENCES;
}

export function getUnitesPourFiliere(filiere: FiliereBac): Unite[] {
  const ids = filiere === 'math' ? UNITES_MATH_SET : UNITES_SCIENCES_SET;
  return UNITES.filter((u) => ids.has(u.id));
}

export function estUniteDansFiliere(unitId: string, filiere: FiliereBac): boolean {
  if (!unitId) return false;
  return filiere === 'math' ? UNITES_MATH_SET.has(unitId) : UNITES_SCIENCES_SET.has(unitId);
}

export function getNumeroAfficheUnite(unitId: string, filiere: FiliereBac): number {
  if (filiere === 'math') {
    if (unitId === 'u1') return 1;
    if (unitId === 'u2') return 2;
    if (unitId === 'u4') return 3;
  }
  const found = UNITES.find((u) => u.id === unitId);
  if (found) return found.numero;
  const parsed = Number(unitId.replace(/^u/, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function getDomainesPourFiliere(filiere: FiliereBac): Domaine[] {
  if (filiere === 'math') {
    return DOMAINES.filter((d) => d.id === 'd1');
  }
  return [...DOMAINES];
}

export function getPrixPassBac(filiere: FiliereBac): 500 | 300 {
  return PRIX_PASS_BAC_PAR_FILIERE[filiere];
}

export function getMetaExamenFiliere(filiere: FiliereBac): MetaExamenFiliere {
  return META_EXAMEN_PAR_FILIERE[filiere];
}

export function recalerUnitePourFiliere(unitId: string | undefined, filiere: FiliereBac): string {
  if (unitId && estUniteDansFiliere(unitId, filiere)) return unitId;
  return 'u1';
}

export function chargerFiliere(): FiliereBac {
  try {
    if (typeof localStorage === 'undefined') return 'sciences';
    const raw = localStorage.getItem(CLE_FILIERE);
    if (raw) return normaliserFiliere(raw);
    // توافق خلفي مع المفتاح القديم boussole_student_profile_v1 أو boussole_filiere_bac_v1
    const legacyProfile = localStorage.getItem('boussole_student_profile_v1');
    if (legacyProfile) {
      const parsed = JSON.parse(legacyProfile) as { filiere?: unknown } | null;
      if (parsed?.filiere) return normaliserFiliere(parsed.filiere);
    }
    const legacyFiliere = localStorage.getItem('boussole_filiere_bac_v1');
    if (legacyFiliere) return normaliserFiliere(legacyFiliere);
    return 'sciences';
  } catch {
    return 'sciences';
  }
}

export function sauvegarderFiliere(filiere: FiliereBac): void {
  const safe = normaliserFiliere(filiere);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLE_FILIERE, safe);
      // مزامنة خفيفة مع المفاتيح القديمة للبقاء متوافقًا 100%
      localStorage.setItem('boussole_filiere_bac_v1', safe === 'math' ? 'math' : 'se');
      const legacyProfile = localStorage.getItem('boussole_student_profile_v1');
      if (legacyProfile) {
        try {
          const parsed = JSON.parse(legacyProfile) as Record<string, unknown> | null;
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            parsed.filiere = safe === 'math' ? 'maths' : 'sciences_exp';
            localStorage.setItem('boussole_student_profile_v1', JSON.stringify(parsed));
          }
        } catch {
          // تجاهل
        }
      }
    }
  } catch {
    // تجاهل
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<FiliereBac>(EVENEMENT_FILIERE, { detail: safe }));
  }
}

export function abonnerFiliere(cb: (filiere: FiliereBac) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onLocal = (e: Event) => {
    const custom = e as CustomEvent<FiliereBac>;
    cb(normaliserFiliere(custom.detail ?? chargerFiliere()));
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === CLE_FILIERE || e.key === null) {
      cb(chargerFiliere());
    }
  };
  window.addEventListener(EVENEMENT_FILIERE, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENEMENT_FILIERE, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}
