// الحلقة التعلّمية المغلقة (Closed-Loop Pedagogical Engine):
//   1) سجلّ الأخطاء الذكي (`errorLog`) المشترك بين الصفحات الأربع:
//      تُغذّيه «الباك» و«الوحدات» و«المنهجية»، ويقرأه «مستواي» (رادار 4 كفاءات ONEC + دفتر الأخطاء القابل لإعادة المحاولة)
//      و«اليوم» (طابور التكرار المتباعد بعد 48 ساعة).
//   2) ذاكرة الاستئناف الدقيق (`repriseBac`) لبطاقة «واصل من حيث توقفت» بضغطة واحدة على «اليوم».

import { UNITES, UNITE_PAR_ID } from '../data/programme';
import type { Etat } from '../types';
import { chargerScoresEpisodesBac } from './bacEpisodes';
import { trackTelemetryEvent } from './telemetry';

export type CompetenceONEC = 'consigne' | 'documents' | 'demarche' | 'texte';

export interface ErrorLogEntry {
  id: string;
  uniteId: string;
  competence: CompetenceONEC;
  sourceType: 'bac' | 'unite' | 'methodo';
  sourceId: string;
  titre: string;
  detail: string;
  piege?: string;
  /** سؤال اختياري لإعادة المحاولة الفورية داخل «مستواي» أو «اليوم» */
  questionReessai?: string;
  choixReessai?: [string, string, string];
  bonneReponseIndex?: 0 | 1 | 2;
  /** وقت المراجعة المتباعدة التالي (مللي ثانية — افتراضيًّا بعد 48 ساعة) */
  nextReviewAt: number;
  /** عدد النجاحات المتتالية في الإعادة (يُتقن نهائيًّا عند 2 نجاحات متتالية أو إعادة مباشرة ناجحة) */
  consecutiveSuccesses: number;
  mastered: boolean;
  createdAt: number;
  /** وسم خاص يتيح للواجهة معرفة إن كان الخطأ جديدًا لم يُراجع بعد */
  sujetId?: string;
  exoNum?: 1 | 2 | 3;
  subjectId?: string;
  exerciseId?: string;
  questionId?: string;
}

export interface RepriseBacEtat {
  sujetId: string;
  annee: number;
  numeroSujet: 1 | 2;
  exoNum: 1 | 2 | 3;
  etapeIdx: number;
  mode: 'boussole' | 'papier';
  theme: string;
  uniteId: string;
  updatedAt: number;
}

export interface BarreRadarONEC {
  competence: CompetenceONEC;
  titre: string;
  sousTitre: string;
  scorePct: number;
  erreursActives: number;
  actionCible: 'corrige90s' | 'analyse60s' | 'bacEx1' | 'bacEx3';
}

export interface EstimationNoteUnite {
  uniteId: string;
  numero: number;
  titre: string;
  noteSur20: number;
  leconsPct: number;
  erreursActives: number;
}

export const CLE_ERROR_LOG = 'kunz_error_log_v1';
export const CLE_REPRISE_BAC = 'kunz_reprise_bac_v1';
export const EVENT_ERROR_LOG_MAJ = 'boussole:error-log-maj';
export const EVENT_REPRISE_BAC_MAJ = 'boussole:reprise-bac-maj';

const QUARANTE_HUIT_HEURES_MS = 48 * 60 * 60 * 1000;
const MAX_ERROR_LOG = 60;

export const COMPETENCES_ONEC_META: Record<
  CompetenceONEC,
  {
    titre: string;
    sousTitre: string;
    actionCible: 'corrige90s' | 'analyse60s' | 'bacEx1' | 'bacEx3';
  }
> = {
  consigne: {
    titre: 'فكّ التعليمة',
    sousTitre: 'ضبط الفعل الأدائي وعدم الخلط بين المهام',
    actionCible: 'corrige90s',
  },
  documents: {
    titre: 'استغلال الوثائق',
    sousTitre: 'الفصل بين التحليل والتفسير ثم الربط',
    actionCible: 'analyse60s',
  },
  demarche: {
    titre: 'المسعى العلمي',
    sousTitre: 'صياغة فرضية وجيهة والمصادقة عليها',
    actionCible: 'bacEx3',
  },
  texte: {
    titre: 'النص العلمي',
    sousTitre: 'مقدّمة ومشكل + عرض بالكلمات المفتاحية + خاتمة',
    actionCible: 'bacEx1',
  },
};

function storageDisponible(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function emettre(nom: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(nom));
    }
  } catch {
    // بيئة اختبار بدون نافذة
  }
}

export function chargerErrorLog(
  storage?: Pick<Storage, 'getItem'> | null,
): ErrorLogEntry[] {
  const st = storage ?? storageDisponible();
  if (!st) return [];
  try {
    const brut = st.getItem(CLE_ERROR_LOG);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is ErrorLogEntry =>
        Boolean(x) &&
        typeof x === 'object' &&
        typeof x.id === 'string' &&
        typeof x.uniteId === 'string' &&
        typeof x.competence === 'string',
    );
  } catch {
    return [];
  }
}

export function sauvegarderErrorLog(entries: ErrorLogEntry[]): void {
  const st = storageDisponible();
  if (!st) return;
  try {
    st.setItem(CLE_ERROR_LOG, JSON.stringify(entries.slice(0, MAX_ERROR_LOG)));
    emettre(EVENT_ERROR_LOG_MAJ);
  } catch {
    // مساحة تخزين ممتلئة
  }
}

export interface NouvelleErreurInput {
  id: string;
  uniteId: string;
  competence: CompetenceONEC;
  sourceType: 'bac' | 'unite' | 'methodo';
  sourceId: string;
  titre: string;
  detail: string;
  piege?: string;
  questionReessai?: string;
  choixReessai?: [string, string, string];
  bonneReponseIndex?: 0 | 1 | 2;
  sujetId?: string;
  exoNum?: 1 | 2 | 3;
  subjectId?: string;
  exerciseId?: string;
  questionId?: string;
  nowMs?: number;
}

/** دالة نقية لإضافة/تحديث خطأ في سجلّ الأخطاء الذكي وجدولته للمراجعة بعد 48 ساعة. */
export function upsertErrorLogPure(
  log: readonly ErrorLogEntry[],
  input: NouvelleErreurInput,
): ErrorLogEntry[] {
  const now = input.nowMs ?? Date.now();
  const nextReviewAt = now + QUARANTE_HUIT_HEURES_MS;
  const existantIdx = log.findIndex((e) => e.id === input.id);
  const entree: ErrorLogEntry = {
    id: input.id,
    uniteId: input.uniteId || 'u1',
    competence: input.competence,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    titre: input.titre,
    detail: input.detail,
    piege: input.piege,
    questionReessai: input.questionReessai,
    choixReessai: input.choixReessai,
    bonneReponseIndex: input.bonneReponseIndex,
    sujetId: input.sujetId ?? input.subjectId,
    exoNum: input.exoNum,
    subjectId: input.subjectId ?? input.sujetId,
    exerciseId: input.exerciseId,
    questionId: input.questionId,
    nextReviewAt,
    consecutiveSuccesses: 0,
    mastered: false,
    createdAt: existantIdx >= 0 ? log[existantIdx].createdAt : now,
  };
  const restants = log.filter((e) => e.id !== input.id);
  return [entree, ...restants].slice(0, MAX_ERROR_LOG);
}

/** دالة نقية لتسجيل نجاح في إعادة محاولة خطأ: يتقنه بعد نجاحين متتاليين (أو فورًا عند طلب الإتقان المباشر). */
export function marquerReussiteErreurPure(
  log: readonly ErrorLogEntry[],
  id: string,
  options?: { immediat?: boolean; nowMs?: number },
): ErrorLogEntry[] {
  const now = options?.nowMs ?? Date.now();
  return log.map((e) => {
    if (e.id !== id) return e;
    const nextCount = options?.immediat ? 2 : e.consecutiveSuccesses + 1;
    const mastered = nextCount >= 2;
    return {
      ...e,
      consecutiveSuccesses: nextCount,
      mastered,
      nextReviewAt: mastered ? now + 30 * 24 * 60 * 60 * 1000 : now + QUARANTE_HUIT_HEURES_MS,
    };
  });
}

export function enregistrerErreurBoucle(input: NouvelleErreurInput): ErrorLogEntry[] {
  const maj = upsertErrorLogPure(chargerErrorLog(), input);
  sauvegarderErrorLog(maj);
  trackTelemetryEvent('error_logged', {
    source: input.sourceType,
    competence: input.competence,
    uniteId: input.uniteId || 'u1',
  });
  return maj;
}

export function marquerReussiteErreur(
  id: string,
  options?: { immediat?: boolean; nowMs?: number },
): ErrorLogEntry[] {
  const maj = marquerReussiteErreurPure(chargerErrorLog(), id, options);
  sauvegarderErrorLog(maj);
  return maj;
}

export function erreursActives(log: readonly ErrorLogEntry[]): ErrorLogEntry[] {
  return log.filter((e) => !e.mastered);
}

/**
 * طابور التكرار المتباعد لصفحة «اليوم»:
 * يُعيد الأخطاء التي حان موعد مراجعتها (`nextReviewAt <= now`),
 * أو إن لم يمرّ 48 ساعة بعد فبإمكان «اليوم» عرض الأخطاء النشطة الحديثة للمراجعة الاستباقية.
 */
export function erreursDuesAujourdhui(
  log: readonly ErrorLogEntry[],
  nowMs: number = Date.now(),
): { dues: ErrorLogEntry[]; actives: ErrorLogEntry[] } {
  const actives = erreursActives(log);
  const dues = actives.filter((e) => e.nextReviewAt <= nowMs);
  return { dues, actives };
}

/** يحسب رادار الكفاءات الأربع ONEC القابلة للنقر في «مستواي». */
export function calculerRadarONEC(
  log: readonly ErrorLogEntry[],
  etat: Etat,
): BarreRadarONEC[] {
  const actives = erreursActives(log);
  const maitrisees = log.filter((e) => e.mastered);
  const competencesOrdre: CompetenceONEC[] = [
    'consigne',
    'documents',
    'demarche',
    'texte',
  ];

  // أساس معقول من نتائج اختبار الجاهزية أو الإنجازات المسجّلة
  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const baseParComp: Record<CompetenceONEC, number> = {
    consigne: dernierReadiness ? Math.round((dernierReadiness.details.methodologie / 7) * 100) : 65,
    documents: dernierReadiness ? Math.round((dernierReadiness.details.methodologie / 7) * 100) : 60,
    demarche: dernierReadiness ? Math.round((dernierReadiness.details.redaction / 8) * 100) : 58,
    texte: dernierReadiness ? Math.round((dernierReadiness.details.connaissance / 5) * 100) : 62,
  };

  return competencesOrdre.map((comp) => {
    const nbErr = actives.filter((e) => e.competence === comp).length;
    const nbMastered = maitrisees.filter((e) => e.competence === comp).length;
    const score = Math.max(
      18,
      Math.min(100, baseParComp[comp] - nbErr * 14 + nbMastered * 8),
    );
    const meta = COMPETENCES_ONEC_META[comp];
    return {
      competence: comp,
      titre: meta.titre,
      sousTitre: meta.sousTitre,
      scorePct: score,
      erreursActives: nbErr,
      actionCible: meta.actionCible,
    };
  });
}

/** تقدير واقعي على 20 لكل وحدة انطلاقًا من الدروس + اختبارات الجاهزية + حلقات الباك + الأخطاء النشطة. */
export function estimerNotesParUnite(
  etat: Etat,
  log: readonly ErrorLogEntry[],
): {
  parUnite: EstimationNoteUnite[];
  plusForte: EstimationNoteUnite;
  priorite: EstimationNoteUnite;
} {
  const actives = erreursActives(log);
  const episodes = chargerScoresEpisodesBac();
  const uniteLyceeId = etat.onboarding?.uniteDepart ?? 'u1';

  const parUnite: EstimationNoteUnite[] = UNITES.map((u) => {
    const totalLecons = Math.max(1, u.lessonIds.length);
    const faites = u.lessonIds.filter(
      (lid) => etat.progression[lid]?.statut === 'terminee',
    ).length;
    const leconsPct = Math.round((faites / totalLecons) * 100);
    const errUnite = actives.filter((e) => e.uniteId === u.id).length;

    const readinessUnite = (etat.examensReadiness ?? []).filter(
      (r) => r.uniteId === u.id,
    );
    const derniereReadiness =
      readinessUnite.length > 0
        ? readinessUnite[readinessUnite.length - 1].noteSur20
        : null;

    // مساهمة حلقات الباك إن وُجدت
    const notesEp = Object.values(episodes);
    const bonusEp = notesEp.length > 0 ? Math.min(2, notesEp.length * 0.5) : 0;

    let note =
      derniereReadiness !== null
        ? derniereReadiness
        : 7.5 + (leconsPct / 100) * 10.5 + bonusEp;
    note = Math.max(4, Math.min(20, Math.round((note - errUnite * 1.25) * 2) / 2));

    return {
      uniteId: u.id,
      numero: u.numero,
      titre: u.titre,
      noteSur20: note,
      leconsPct,
      erreursActives: errUnite,
    };
  });

  const triesHaut = [...parUnite].sort(
    (a, b) => b.noteSur20 - a.noteSur20 || b.leconsPct - a.leconsPct,
  );
  const plusForte = triesHaut[0] ?? {
    uniteId: 'u1',
    numero: 1,
    titre: UNITE_PAR_ID.u1?.titre ?? 'تركيب البروتين',
    noteSur20: 10,
    leconsPct: 0,
    erreursActives: 0,
  };

  // الأولوية قبل الفرض: نُفضّل الوحدة ذات الأخطاء النشطة أو أضعف وحدة ضمن وحدات التقدّم/الليسي
  const avecErreurs = parUnite
    .filter((x) => x.erreursActives > 0)
    .sort((a, b) => b.erreursActives - a.erreursActives || a.noteSur20 - b.noteSur20);
  const priorite =
    avecErreurs[0] ??
    parUnite.find((x) => x.uniteId === uniteLyceeId && x.uniteId !== plusForte.uniteId) ??
    [...parUnite]
      .filter((x) => x.uniteId !== plusForte.uniteId)
      .sort((a, b) => a.noteSur20 - b.noteSur20)[0] ??
    parUnite[1] ??
    plusForte;

  return { parUnite, plusForte, priorite };
}

// ───────────────────────────────────────────────────────────────────────────
// ذاكرة «واصل من حيث توقفت» الدقيقة لتمارين الباك
// ───────────────────────────────────────────────────────────────────────────

export function chargerRepriseBac(): RepriseBacEtat | null {
  const st = storageDisponible();
  if (!st) return null;
  try {
    const brut = st.getItem(CLE_REPRISE_BAC);
    if (!brut) return null;
    const p = JSON.parse(brut) as Partial<RepriseBacEtat>;
    if (!p || typeof p.sujetId !== 'string' || typeof p.exoNum !== 'number') return null;
    return {
      sujetId: p.sujetId,
      annee: typeof p.annee === 'number' ? p.annee : 2026,
      numeroSujet: p.numeroSujet === 2 ? 2 : 1,
      exoNum: p.exoNum === 2 ? 2 : p.exoNum === 3 ? 3 : 1,
      etapeIdx: typeof p.etapeIdx === 'number' ? p.etapeIdx : 0,
      mode: p.mode === 'papier' ? 'papier' : 'boussole',
      theme: typeof p.theme === 'string' ? p.theme : '',
      uniteId: typeof p.uniteId === 'string' ? p.uniteId : 'u1',
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function sauverRepriseBac(etat: Omit<RepriseBacEtat, 'updatedAt'>): void {
  const st = storageDisponible();
  if (!st) return;
  try {
    const payload: RepriseBacEtat = { ...etat, updatedAt: Date.now() };
    st.setItem(CLE_REPRISE_BAC, JSON.stringify(payload));
    emettre(EVENT_REPRISE_BAC_MAJ);
  } catch {
    // تجاهل
  }
}
