// محرّك منطق ورشات الخرائط الذهنية التفاعلية — منطق نقيّ قابل للاختبار الآلي (node:test).
// قواعده البيداغوجية:
// 1) نقرة واحدة تثبّت العقدة مباشرة في الخريطة البصرية.
// 2) لا إعادة خلط عقابية عند الخطأ: البطاقات تبقى ثابتة ويظهر تلميح المستكشف المحدّد.
// 3) البطاقات تُخلَط حتميًا في البداية بحيث لا تظهر أبدًا بالترتيب الصحيح الجاهز.
// 4) مسار ثابت ومتوقّع في 3 مراحل: ابنِ الخريطة ← اربط السبب بالنتيجة ← تثبيت سريع ← البطاقة المكتملة.

import type { AtelierCarteSpec } from '../data/ateliersCartes';

export type PhaseAtelierCarte = 'construire' | 'liens' | 'verifier' | 'finale';

export interface FeedbackLien {
  indexOption: number;
  juste: boolean;
  explication: string;
}

export interface EtatAtelierCarte {
  phase: PhaseAtelierCarte;
  /** ترتيب معرّفات البطاقات في مرحلة البناء — ثابت لا يقفز عند الخطأ */
  ordreCartes: string[];
  /** معرّفات العقد التي ثبّتها التلميذ بالترتيب */
  noeudsPlaces: string[];
  /** آخر بطاقة خاطئة نقر عليها التلميذ (للإشارة البصرية فقط) */
  dernierRefusId: string | null;
  /** تلميح المستكشف النشط عند الخطأ */
  indiceActif: string | null;
  /** عدد المحاولات الخاطئة في مرحلة البناء */
  erreursConstruction: number;
  /** مؤشّر الرابط الحالي في المرحلة 2 */
  indexLien: number;
  feedbackLien: FeedbackLien | null;
  liensReussis: number;
  /** مؤشّر سؤال التثبيت الحالي في المرحلة 3 */
  indexVerif: number;
  feedbackVerif: FeedbackLien | null;
  verifsReussies: number;
  /** العقدة المعروضة تفاصيلها عند النقر على الرسم في الخريطة */
  noeudInspecteId: string | null;
}

export interface ResultatChoixNoeud {
  etat: EtatAtelierCarte;
  juste: boolean;
  etapeTerminee: boolean;
}

/** خلط حتمي (Fisher-Yates) يضمن ألا يطابق الترتيب الناتج الترتيب الأصلي الصحيح أبدًا. */
export function melangerSansOrdreExact(ids: string[], graine = 7): string[] {
  if (ids.length <= 1) return [...ids];
  const copie = [...ids];
  let s = Math.abs(Math.floor(graine)) || 1;
  const prochain = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(prochain() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }

  // إن صادف الترتيب الترتيب الأصلي تمامًا، ندور العناصر خطوة واحدة
  const identique = copie.every((id, idx) => id === ids[idx]);
  if (identique) {
    const premier = copie.shift()!;
    copie.push(premier);
  }
  return copie;
}

function graineDepuisId(id: string): number {
  let h = 17;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) % 100000;
  }
  return h;
}

/** تهيئة حالة ورشة خريطة ذهنية جديدة. */
export function creerEtatAtelier(spec: AtelierCarteSpec, graine?: number): EtatAtelierCarte {
  const ids = spec.noeuds.map((n) => n.id);
  const ordreCartes = melangerSansOrdreExact(ids, graine ?? graineDepuisId(spec.id));
  return {
    phase: 'construire',
    ordreCartes,
    noeudsPlaces: [],
    dernierRefusId: null,
    indiceActif: null,
    erreursConstruction: 0,
    indexLien: 0,
    feedbackLien: null,
    liensReussis: 0,
    indexVerif: 0,
    feedbackVerif: null,
    verifsReussies: 0,
    noeudInspecteId: null,
  };
}

/** العقدة المستهدفة حاليًا في مرحلة البناء (أو null إن اكتملت كل العقد). */
export function noeudCourant(etat: EtatAtelierCarte, spec: AtelierCarteSpec) {
  return spec.noeuds[etat.noeudsPlaces.length] ?? null;
}

/**
 * نقرة واحدة على بطاقة في مرحلة «ابنِ الخريطة».
 * - عند الصواب: تثبيت فوري في الخريطة وإزالة التلميح دون تغيير ترتيب باقي البطاقات.
 * - عند الخطأ: تلميح المستكشف المحدّد للخطوة الحالية دون إعادة خلط عقابية.
 */
export function choisirCarteNoeud(
  etat: EtatAtelierCarte,
  spec: AtelierCarteSpec,
  noeudId: string,
): ResultatChoixNoeud {
  if (etat.phase !== 'construire') {
    return { etat, juste: false, etapeTerminee: false };
  }
  const cible = noeudCourant(etat, spec);
  if (!cible) {
    return { etat, juste: false, etapeTerminee: true };
  }
  if (etat.noeudsPlaces.includes(noeudId)) {
    return { etat, juste: false, etapeTerminee: false };
  }

  if (noeudId === cible.id) {
    const suivants = [...etat.noeudsPlaces, noeudId];
    const termine = suivants.length >= spec.noeuds.length;
    return {
      juste: true,
      etapeTerminee: termine,
      etat: {
        ...etat,
        noeudsPlaces: suivants,
        dernierRefusId: null,
        indiceActif: null,
        noeudInspecteId: noeudId,
      },
    };
  }

  return {
    juste: false,
    etapeTerminee: false,
    etat: {
      ...etat,
      dernierRefusId: noeudId,
      indiceActif: cible.indice,
      erreursConstruction: etat.erreursConstruction + 1,
    },
  };
}

/** الانتقال من مرحلة البناء المكتملة إلى مرحلة الربط. */
export function passerAuxLiens(etat: EtatAtelierCarte, spec: AtelierCarteSpec): EtatAtelierCarte {
  if (etat.noeudsPlaces.length < spec.noeuds.length) return etat;
  return {
    ...etat,
    phase: 'liens',
    indexLien: 0,
    feedbackLien: null,
    dernierRefusId: null,
    indiceActif: null,
  };
}

/** الإجابة على رابط «سبب ← نتيجة» الحالي بنقرة واحدة. */
export function repondreLien(
  etat: EtatAtelierCarte,
  spec: AtelierCarteSpec,
  optionIndex: number,
): { etat: EtatAtelierCarte; juste: boolean } {
  if (etat.phase !== 'liens' || etat.feedbackLien) {
    return { etat, juste: false };
  }
  const lien = spec.liens[etat.indexLien];
  if (!lien) return { etat, juste: false };
  const juste = optionIndex === lien.bonneIndex;
  return {
    juste,
    etat: {
      ...etat,
      liensReussis: etat.liensReussis + (juste ? 1 : 0),
      feedbackLien: {
        indexOption: optionIndex,
        juste,
        explication: lien.explication,
      },
    },
  };
}

/** الانتقال للرابط التالي أو إلى مرحلة التثبيت السريع. */
export function suivantLien(etat: EtatAtelierCarte, spec: AtelierCarteSpec): EtatAtelierCarte {
  if (etat.phase !== 'liens' || !etat.feedbackLien) return etat;
  const prochain = etat.indexLien + 1;
  if (prochain < spec.liens.length) {
    return {
      ...etat,
      indexLien: prochain,
      feedbackLien: null,
    };
  }
  return {
    ...etat,
    phase: 'verifier',
    indexVerif: 0,
    feedbackVerif: null,
  };
}

/** الإجابة على سؤال التثبيت السريع الحالي بنقرة واحدة. */
export function repondreVerif(
  etat: EtatAtelierCarte,
  spec: AtelierCarteSpec,
  optionIndex: number,
): { etat: EtatAtelierCarte; juste: boolean } {
  if (etat.phase !== 'verifier' || etat.feedbackVerif) {
    return { etat, juste: false };
  }
  const q = spec.verification[etat.indexVerif];
  if (!q) return { etat, juste: false };
  const juste = optionIndex === q.bonneIndex;
  return {
    juste,
    etat: {
      ...etat,
      verifsReussies: etat.verifsReussies + (juste ? 1 : 0),
      feedbackVerif: {
        indexOption: optionIndex,
        juste,
        explication: q.explication,
      },
    },
  };
}

/** الانتقال للسؤال التالي أو فتح بطاقة الخريطة المكتملة. */
export function suivantVerif(etat: EtatAtelierCarte, spec: AtelierCarteSpec): EtatAtelierCarte {
  if (etat.phase !== 'verifier' || !etat.feedbackVerif) return etat;
  const prochain = etat.indexVerif + 1;
  if (prochain < spec.verification.length) {
    return {
      ...etat,
      indexVerif: prochain,
      feedbackVerif: null,
    };
  }
  return {
    ...etat,
    phase: 'finale',
    feedbackVerif: null,
    noeudInspecteId: spec.noeuds[0]?.id ?? null,
  };
}

/** حساب التقدّم الإجمالي للورشة لشريط التقدّم العلوي الموحّد (0..100). */
export function progressionAtelier(
  etat: EtatAtelierCarte,
  spec: AtelierCarteSpec,
): { etapeNumero: 1 | 2 | 3; pourcentage: number } {
  const totalActions = spec.noeuds.length + spec.liens.length + spec.verification.length;
  if (etat.phase === 'finale') {
    return { etapeNumero: 3, pourcentage: 100 };
  }
  const faitsNoeuds = etat.noeudsPlaces.length;
  const faitsLiens =
    etat.phase === 'construire'
      ? 0
      : etat.phase === 'liens'
        ? etat.indexLien + (etat.feedbackLien ? 1 : 0)
        : spec.liens.length;
  const faitsVerifs =
    etat.phase === 'verifier' ? etat.indexVerif + (etat.feedbackVerif ? 1 : 0) : 0;

  const faits = faitsNoeuds + faitsLiens + faitsVerifs;
  const pourcentage = totalActions > 0 ? Math.min(100, Math.round((faits / totalActions) * 100)) : 0;
  const etapeNumero: 1 | 2 | 3 =
    etat.phase === 'construire' ? 1 : etat.phase === 'liens' ? 2 : 3;

  return { etapeNumero, pourcentage };
}

const TERMES_INTERDITS = ['اللاهوائية', 'المانتو', 'غلّافتين', 'الموجات الجيبية'];

/** فحص سلامة بيانات الورشة (خلوّها من الأخطاء المصطلحية والروابط المكسورة). */
export function validerIntegriteSpec(spec: AtelierCarteSpec): string[] {
  const erreurs: string[] = [];
  if (spec.noeuds.length < 4) {
    erreurs.push(`${spec.id}: عدد العقد أقل من 4`);
  }
  const ids = new Set(spec.noeuds.map((n) => n.id));
  if (ids.size !== spec.noeuds.length) {
    erreurs.push(`${spec.id}: معرّفات العقد مكرّرة`);
  }
  for (const n of spec.noeuds) {
    if (!n.questionGuide.trim()) erreurs.push(`${spec.id}/${n.id}: سؤال موجّه فارغ`);
    if (!n.indice.trim()) erreurs.push(`${spec.id}/${n.id}: تلميح فارغ`);
  }
  if (spec.liens.length < 2) {
    erreurs.push(`${spec.id}: عدد روابط السبب والنتيجة أقل من 2`);
  }
  for (const l of spec.liens) {
    if (l.bonneIndex < 0 || l.bonneIndex >= l.options.length) {
      erreurs.push(`${spec.id}/${l.id}: bonneIndex غير صالح`);
    }
  }
  if (spec.verification.length < 2) {
    erreurs.push(`${spec.id}: عدد أسئلة التثبيت أقل من 2`);
  }
  for (const q of spec.verification) {
    if (q.bonneIndex < 0 || q.bonneIndex >= q.options.length) {
      erreurs.push(`${spec.id}/${q.id}: bonneIndex غير صالح`);
    }
  }
  if (!spec.audioResume.trim()) {
    erreurs.push(`${spec.id}: الملخّص الصوتي فارغ`);
  }
  const toutTexte = JSON.stringify(spec);
  for (const terme of TERMES_INTERDITS) {
    if (toutTexte.includes(terme)) {
      erreurs.push(`${spec.id}: يحتوي على مصطلح خاطئ (${terme})`);
    }
  }
  // في ورشة بنية الأرض، لا يجوز كشف العمق بالكيلومتر داخل بطاقات الاختيار قبل التثبيت
  if (spec.id === 'structure') {
    for (const n of spec.noeuds) {
      if (/\d+\s*(km|كم)/i.test(n.titreCarte)) {
        erreurs.push(`${spec.id}/${n.id}: بطاقة الاختيار تكشف العمق مسبقًا`);
      }
    }
  }
  return erreurs;
}
