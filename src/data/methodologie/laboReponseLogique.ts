// منطق نقي وحتمي لـ«مختبر الإجابة» — قابل للاختبار المستقل عبر node:test
import {
  CAS_DOCUMENTS,
  COPIES_CORRECTEUR,
  DEFIS_VERBES,
  type BlancCloze,
  type CasDocument,
  type CopieCorrecteur,
} from './laboReponse';

export const CLE_PROGRES_LABO = 'kunz_labo_reponse_v1';

export interface ProgresLaboReponse {
  /** معرّفات تحديات الأفعال المُتقَنة */
  verbesReussis: string[];
  /** معرّفات حالات الوثائق المكتملة */
  documentsFaits: string[];
  /** معرّفات نسخ «عين المصحّح» المكتملة */
  copiesFaites: string[];
}

export const PROGRES_VIDE: ProgresLaboReponse = {
  verbesReussis: [],
  documentsFaits: [],
  copiesFaites: [],
};

/** خلط حتمي لـ 3 خيارات (الأول في المصدر هو الصحيح) دون تعديل المصفوفة الأصلية. */
export function melangerOptionsDeterministe(
  options: readonly [string, string, string],
  seed: number,
): { options: [string, string, string]; bonneIndex: number } {
  const decalage = ((seed % 3) + 3) % 3;
  // إذا كان الإزاحة 0 نُزحزح خطوة واحدة ليبتعد الصحيح عن التثبيت الدائم
  const shift = decalage;
  const resultat: [string, string, string] = [
    options[(0 + shift) % 3],
    options[(1 + shift) % 3],
    options[(2 + shift) % 3],
  ];
  const bonneIndex = (3 - shift) % 3;
  return { options: resultat, bonneIndex };
}

/** التحقق الفعلي من اختيار الدليل في الخطوة 1 (لا يُفتح الجواب إلا بالاختيار الصحيح). */
export function validerZoneDocument(
  cas: CasDocument,
  indexChoisi: number,
): { ok: boolean; feedback: string } {
  if (indexChoisi < 0 || indexChoisi >= cas.zones.length) {
    return { ok: false, feedback: 'اختر بطاقة دليل من الوثيقة أولًا.' };
  }
  if (indexChoisi === cas.correctZoneIndex) {
    return { ok: true, feedback: cas.preuveConfirmee };
  }
  const indice =
    cas.indicesErreur[indexChoisi] ??
    'أعد فحص الوثيقة بدقة؛ هذا العنصر لا يثبت المطلوب في التعليمة.';
  return { ok: false, feedback: indice };
}

/** التحقق من اختيار كلمة/قيمة في فراغ Cloze. */
export function validerBlancCloze(
  blanc: BlancCloze,
  optionChoisie: string,
): { ok: boolean; diagnostic: string } {
  if (optionChoisie === blanc.correct) {
    return { ok: true, diagnostic: '' };
  }
  if (optionChoisie === blanc.options[1]) {
    return { ok: false, diagnostic: blanc.diagnostics[0] };
  }
  if (optionChoisie === blanc.options[2]) {
    return { ok: false, diagnostic: blanc.diagnostics[1] };
  }
  return { ok: false, diagnostic: 'راجع معطيات الوثيقة واختر المصطلح العلمي الأدق.' };
}

/** تقييم نقرة المصحّح على عبارة في نسخة تلميذ. */
export function evaluerClauseCorrecteur(
  copie: CopieCorrecteur,
  clauseId: string,
  fautesTrouvees: readonly string[],
): {
  statut: 'deja' | 'faute_trouvee' | 'saine';
  fautesApres: string[];
  totalFautes: number;
  termine: boolean;
} {
  const totalFautes = copie.clauses.filter((c) => c.fautive).length;
  const clause = copie.clauses.find((c) => c.id === clauseId);
  if (!clause) {
    return {
      statut: 'deja',
      fautesApres: [...fautesTrouvees],
      totalFautes,
      termine: fautesTrouvees.length >= totalFautes,
    };
  }
  if (clause.fautive) {
    if (fautesTrouvees.includes(clauseId)) {
      return {
        statut: 'deja',
        fautesApres: [...fautesTrouvees],
        totalFautes,
        termine: fautesTrouvees.length >= totalFautes,
      };
    }
    const fautesApres = [...fautesTrouvees, clauseId];
    return {
      statut: 'faute_trouvee',
      fautesApres,
      totalFautes,
      termine: fautesApres.length >= totalFautes,
    };
  }
  return {
    statut: 'saine',
    fautesApres: [...fautesTrouvees],
    totalFautes,
    termine: fautesTrouvees.length >= totalFautes,
  };
}

/** حساب نسب الإنجاز الموحّدة لـ«مختبر الإجابة» (للمدخل والبطاقة في تدريباتي). */
export function calculerStatsLabo(progres: ProgresLaboReponse): {
  verbesFaits: number;
  verbesTotal: number;
  documentsFaits: number;
  documentsTotal: number;
  copiesFaites: number;
  copiesTotal: number;
  totalFaits: number;
  totalGlobal: number;
} {
  const idsVerbes = new Set(DEFIS_VERBES.map((v) => v.id));
  const idsDocs = new Set(CAS_DOCUMENTS.map((d) => d.id));
  const idsCopies = new Set(COPIES_CORRECTEUR.map((c) => c.id));

  const verbesFaits = progres.verbesReussis.filter((id) => idsVerbes.has(id)).length;
  const documentsFaits = progres.documentsFaits.filter((id) => idsDocs.has(id)).length;
  const copiesFaites = progres.copiesFaites.filter((id) => idsCopies.has(id)).length;

  const verbesTotal = DEFIS_VERBES.length;
  const documentsTotal = CAS_DOCUMENTS.length;
  const copiesTotal = COPIES_CORRECTEUR.length;

  return {
    verbesFaits,
    verbesTotal,
    documentsFaits,
    documentsTotal,
    copiesFaites,
    copiesTotal,
    totalFaits: verbesFaits + documentsFaits + copiesFaites,
    totalGlobal: verbesTotal + documentsTotal + copiesTotal,
  };
}

export function ajouterUnique(liste: readonly string[], id: string): string[] {
  return liste.includes(id) ? [...liste] : [...liste, id];
}

export function chargerProgresLabo(): ProgresLaboReponse {
  if (typeof window === 'undefined') return PROGRES_VIDE;
  try {
    const brut = window.localStorage.getItem(CLE_PROGRES_LABO);
    if (!brut) return PROGRES_VIDE;
    const obj = JSON.parse(brut) as Partial<ProgresLaboReponse>;
    return {
      verbesReussis: Array.isArray(obj.verbesReussis) ? obj.verbesReussis.filter((x) => typeof x === 'string') : [],
      documentsFaits: Array.isArray(obj.documentsFaits) ? obj.documentsFaits.filter((x) => typeof x === 'string') : [],
      copiesFaites: Array.isArray(obj.copiesFaites) ? obj.copiesFaites.filter((x) => typeof x === 'string') : [],
    };
  } catch {
    return PROGRES_VIDE;
  }
}

export function sauvegarderProgresLabo(progres: ProgresLaboReponse): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLE_PROGRES_LABO, JSON.stringify(progres));
  } catch {
    // تجاهل أخطاء التخزين الخاص بهدوء
  }
}
