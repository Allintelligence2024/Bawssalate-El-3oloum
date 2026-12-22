// src/utils/studentProfile.ts
// ملف الهوية البسيطة للتلميذ (الاسم/اللقب + الشعبة) متزامن مع murajih_svt_v1.nom
// مع معالجة آمنة للقيم الفارغة أو JSON التالف.

export type FiliereBac = 'sciences_exp' | 'maths';

export interface StudentProfile {
  firstName: string; // فارغ إذا لم يُدخل التلميذ اسمه أو كان الافتراضي «تلميذ»
  filiere: FiliereBac;
  updatedAt: number;
}

export const CLE_STUDENT_PROFILE = 'boussole_student_profile_v1';
const CLE_ETAT = 'murajih_svt_v1';
const NOM_DEFAUT_ETAT = 'تلميذ';
const MAX_NAME_LEN = 24;

export const FILIERES_BAC: ReadonlyArray<{ id: FiliereBac; label: string }> = [
  { id: 'sciences_exp', label: 'علوم تجريبية' },
  { id: 'maths', label: 'رياضيات' },
];

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function cleanStudentName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed === NOM_DEFAUT_ETAT) return '';
  return trimmed.slice(0, MAX_NAME_LEN);
}

export function normalizeFiliere(raw: unknown): FiliereBac {
  return raw === 'maths' ? 'maths' : 'sciences_exp';
}

export function loadStudentProfile(): StudentProfile {
  const st = storage();
  let firstName = '';
  let filiere: FiliereBac = 'sciences_exp';
  let updatedAt = 0;

  if (st) {
    try {
      const raw = st.getItem(CLE_STUDENT_PROFILE);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StudentProfile> | null;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          firstName = cleanStudentName(parsed.firstName);
          filiere = normalizeFiliere(parsed.filiere);
          updatedAt =
            typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
              ? parsed.updatedAt
              : 0;
        }
      }
    } catch {
      // JSON تالف — تجاهل آمن
    }

    // مزامنة احتياطية من مفتاح الحالة الرئيسي murajih_svt_v1.nom
    if (!firstName) {
      try {
        const rawEtat = st.getItem(CLE_ETAT);
        if (rawEtat) {
          const parsedEtat = JSON.parse(rawEtat) as { nom?: unknown } | null;
          if (parsedEtat && typeof parsedEtat === 'object') {
            firstName = cleanStudentName(parsedEtat.nom);
          }
        }
      } catch {
        // JSON تالف — تجاهل آمن
      }
    }
  }

  return { firstName, filiere, updatedAt };
}

export function saveStudentProfile(
  patch: Partial<Pick<StudentProfile, 'firstName' | 'filiere'>>,
  now: number = Date.now(),
): StudentProfile {
  const current = loadStudentProfile();
  const next: StudentProfile = {
    firstName: patch.firstName !== undefined ? cleanStudentName(patch.firstName) : current.firstName,
    filiere: patch.filiere !== undefined ? normalizeFiliere(patch.filiere) : current.filiere,
    updatedAt: now,
  };

  const st = storage();
  if (st) {
    try {
      st.setItem(CLE_STUDENT_PROFILE, JSON.stringify(next));
    } catch {
      // best-effort
    }

    // مزامنة الاسم داخل murajih_svt_v1 إن كان موجودًا
    if (patch.firstName !== undefined) {
      try {
        const rawEtat = st.getItem(CLE_ETAT);
        if (rawEtat) {
          const parsedEtat = JSON.parse(rawEtat) as Record<string, unknown> | null;
          if (parsedEtat && typeof parsedEtat === 'object' && !Array.isArray(parsedEtat)) {
            parsedEtat.nom = next.firstName || NOM_DEFAUT_ETAT;
            st.setItem(CLE_ETAT, JSON.stringify(parsedEtat));
          }
        }
      } catch {
        // best-effort
      }
    }
  }

  return next;
}

/** يرجع «أهلًا أمين» أو «أهلًا بك» عند الفراغ. */
export function formatGreeting(rawName?: string | null): string {
  const name = cleanStudentName(rawName);
  return name ? `أهلًا ${name}` : 'أهلًا بك';
}

/** يرجع «يا أمين» أو نصًّا فارغًا عند غياب الاسم (صفر «يا » يتيمة). */
export function formatVocative(rawName?: string | null): string {
  const name = cleanStudentName(rawName);
  return name ? `يا ${name}` : '';
}

/** يرجع صيغة ختام آمنة بدون فراغات مزدوجة أو «يا » يتيمة. */
export function formatClosingMessage(rawName?: string | null): string {
  const voc = formatVocative(rawName);
  return voc
    ? `أنهيتَ حصّة اليوم ${voc} — سكّر التطبيق وارتاح`
    : 'أنهيتَ حصّة اليوم — سكّر التطبيق وارتاح';
}

/** يستخرج الاسم الفعلي من Etat أو التخزين المحلي. */
export function resolveStudentName(etatNom?: string | null): string {
  const fromEtat = cleanStudentName(etatNom);
  if (fromEtat) return fromEtat;
  return loadStudentProfile().firstName;
}
