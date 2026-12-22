// تتبّع تقدّم المراجعة الذاتية للبطاقات البصرية في الخريطة الذهنية.
// مفتاح تخزين مستقلّ ومعزول تمامًا عن سجلات التخزين الأخرى: `boussole_visual_cards_v1`.

import type { InfographieMindmap } from '../data/mindmapInfographies';
import { titreLecon } from '../data/programme';

export const VISUAL_CARDS_STORAGE_KEY = 'boussole_visual_cards_v1';

export type StatutCarteVisuelle = 'mastered' | 'review';

export interface EntreeCarteVisuelle {
  status: StatutCarteVisuelle;
  updatedAt: number;
}

export type ProgressionCartesVisuelles = Record<string, EntreeCarteVisuelle>;

export interface GroupeLeconVisuelle {
  lessonId: string;
  items: InfographieMindmap[];
}

function obtenirStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** قراءة آمنة من localStorage متسامحة مع JSON التالف أو الحقول غير الصالحة. */
export function lireProgressionCartes(storage?: Storage): ProgressionCartesVisuelles {
  const store = obtenirStorage(storage);
  if (!store) return {};
  try {
    const brut = store.getItem(VISUAL_CARDS_STORAGE_KEY);
    if (!brut) return {};
    const parsed: unknown = JSON.parse(brut);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const propre: ProgressionCartesVisuelles = {};
    for (const [cardId, valeur] of Object.entries(parsed as Record<string, unknown>)) {
      if (!cardId || !valeur || typeof valeur !== 'object' || Array.isArray(valeur)) continue;
      const obj = valeur as Record<string, unknown>;
      if (obj.status !== 'mastered' && obj.status !== 'review') continue;
      const updatedAt =
        typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0;
      propre[cardId] = { status: obj.status, updatedAt };
    }
    return propre;
  } catch {
    return {};
  }
}

/** حفظ حالة بطاقة واحدة فورًا وإرجاع النسخة المحدّثة. */
export function enregistrerStatutCarte(
  cardId: string,
  status: StatutCarteVisuelle,
  storage?: Storage,
  now: number = Date.now(),
): ProgressionCartesVisuelles {
  const courante = lireProgressionCartes(storage);
  const suivante: ProgressionCartesVisuelles = {
    ...courante,
    [cardId]: { status, updatedAt: now },
  };
  const store = obtenirStorage(storage);
  if (store) {
    try {
      store.setItem(VISUAL_CARDS_STORAGE_KEY, JSON.stringify(suivante));
    } catch {
      // تجاوز صامت عند امتلاء التخزين أو رفضه في الوضع الخاص
    }
  }
  return suivante;
}

export function estMaitrisee(progression: ProgressionCartesVisuelles, cardId: string): boolean {
  return progression[cardId]?.status === 'mastered';
}

export function estARevoir(progression: ProgressionCartesVisuelles, cardId: string): boolean {
  return progression[cardId]?.status === 'review';
}

export function compterMaitrisees(
  progression: ProgressionCartesVisuelles,
  cartes: ReadonlyArray<{ id: string }>,
): number {
  let total = 0;
  for (const carte of cartes) {
    if (progression[carte.id]?.status === 'mastered') total += 1;
  }
  return total;
}

export function compterARevoir(
  progression: ProgressionCartesVisuelles,
  cartes: ReadonlyArray<{ id: string }>,
): number {
  let total = 0;
  for (const carte of cartes) {
    if (progression[carte.id]?.status === 'review') total += 1;
  }
  return total;
}

export function filtrerCartesARevoir(
  progression: ProgressionCartesVisuelles,
  cartes: InfographieMindmap[],
): InfographieMindmap[] {
  return cartes.filter((c) => progression[c.id]?.status === 'review');
}

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

/** تصفية فورية للبطاقات حسب العنوان، عنوان الدرس، الكلمات المفتاحية أو رقم الوحدة. */
export function filtrerCartesRecherche(
  cartes: InfographieMindmap[],
  requete: string,
  numeroUniteParId: Record<string, number>,
): InfographieMindmap[] {
  const q = normaliser(requete);
  if (!q) return cartes;

  // البحث برقم الوحدة: "1" أو "و1" أو "وحدة 1"
  const matchUnite = q.match(/^(?:و|وحده\s*)?(\d{1,2})$/);
  const numeroRecherche = matchUnite ? Number(matchUnite[1]) : null;

  return cartes.filter((carte) => {
    const numUnite = numeroUniteParId[carte.uniteId];
    if (numeroRecherche !== null) {
      return numUnite === numeroRecherche;
    }

    const champs = [
      carte.titreAr,
      carte.titreCourtAr,
      carte.sousTitreAr,
      carte.badgeTypeAr,
      carte.piegeBacAr,
      titreLecon(carte.lessonId),
      ...carte.pointsClesAr,
      carte.comparaison.etiquetteA,
      carte.comparaison.etiquetteB,
      ...carte.comparaison.pointsA,
      ...carte.comparaison.pointsB,
      numUnite !== undefined ? `و${numUnite}` : '',
      numUnite !== undefined ? `الوحدة ${numUnite}` : '',
    ];

    return champs.some((champ) => normaliser(champ).includes(q));
  });
}

/** تجميع البطاقات حسب الدرس لدعم الدروس التي قد تحوي أكثر من صورة/ملخص. */
export function regrouperCartesParLecon(cartes: InfographieMindmap[]): GroupeLeconVisuelle[] {
  const map = new Map<string, InfographieMindmap[]>();
  const ordre: string[] = [];
  for (const carte of cartes) {
    let groupe = map.get(carte.lessonId);
    if (!groupe) {
      groupe = [];
      map.set(carte.lessonId, groupe);
      ordre.push(carte.lessonId);
    }
    groupe.push(carte);
  }
  return ordre.map((lessonId) => ({ lessonId, items: map.get(lessonId)! }));
}
