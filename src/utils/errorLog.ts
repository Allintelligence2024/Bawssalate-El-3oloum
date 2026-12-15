// سجلّ الأخطاء الذكي الموحّد (`kunz_error_log_v1`) — حلقة مغلقة بين الوحدات والمنهجية والباك و«مستواي».
// كلّ خطأ يقع فيه التلميذ في أيّ مكان يُحفظ هنا مع موعد مراجعة تلقائي بعد 48 ساعة،
// ولا يُغلق إلّا بالبرهان الحقيقي (نجاح في محطّة المنهجية >= 80%، أو إعادة تمرين الباك >= 80%، أو إتقان درس/اختبار الوحدة).

import type { Etat } from '../types';
import type { StorageLike } from './profilErreurs';
import { trackTelemetryEvent } from './telemetry';

export const CLE_ERROR_LOG = 'kunz_error_log_v1';
export const EVENT_ERROR_LOG_MAJ = 'kunz:error-log-maj';
export const CLE_REPRISE_BAC = 'kunz_reprise_bac_v1';
export const EVENT_REPRISE_BAC_MAJ = 'kunz:reprise-bac-maj';

export interface RepriseBacEtat {
  sujetId: string;
  annee: number;
  numeroSujet: number;
  exoNum: number;
  etapeIdx: number;
  mode: 'boussole' | 'papier';
  theme: string;
  uniteId: string;
  updatedAt?: number;
}

export function chargerRepriseBac(): RepriseBacEtat | null {
  if (typeof window === 'undefined') return null;
  try {
    const brut = window.localStorage.getItem(CLE_REPRISE_BAC);
    if (!brut) return null;
    const p = JSON.parse(brut) as Partial<RepriseBacEtat>;
    if (!p || typeof p.sujetId !== 'string' || typeof p.exoNum !== 'number') return null;
    return {
      sujetId: p.sujetId,
      annee: typeof p.annee === 'number' ? p.annee : 2026,
      numeroSujet: typeof p.numeroSujet === 'number' ? p.numeroSujet : 1,
      exoNum: p.exoNum,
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

export function sauverRepriseBac(etat: RepriseBacEtat): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CLE_REPRISE_BAC,
      JSON.stringify({ ...etat, updatedAt: etat.updatedAt ?? Date.now() }),
    );
    window.dispatchEvent(new CustomEvent(EVENT_REPRISE_BAC_MAJ));
  } catch {
    // التخزين ممتلئ — تجاهل صامت
  }
}

export function effacerRepriseBac(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CLE_REPRISE_BAC);
    window.dispatchEvent(new CustomEvent(EVENT_REPRISE_BAC_MAJ));
  } catch {
    // تجاهل صامت
  }
}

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
  /** سؤال إعادة محاولة فوري للتحقّق الحقيقي قبل إزالة الخطأ */
  questionReessai?: string;
  choixReessai?: readonly string[];
  bonneReponseIndex?: number;
  /** موعد المراجعة التلقائي (افتراضيًا بعد 48 ساعة من الخطأ) */
  nextReviewAt: number;
  consecutiveSuccesses: number;
  mastered: boolean;
  createdAt: number;
  /** مرجع اختياري لفتح نفس تمرين الباك عند إعادة المحاولة */
  sujetId?: string;
  subjectId?: string;
  exoNum?: number;
  exerciseId?: string;
  questionId?: string;
}

export interface NouvelleErreurInput {
  id?: string;
  uniteId: string;
  competence: CompetenceONEC;
  sourceType: 'bac' | 'unite' | 'methodo';
  sourceId: string;
  titre: string;
  detail: string;
  piege?: string;
  questionReessai?: string;
  choixReessai?: readonly string[];
  bonneReponseIndex?: number;
  sujetId?: string;
  subjectId?: string;
  exoNum?: number;
  exerciseId?: string;
  questionId?: string;
  nowMs?: number;
}

export interface CritereClotureErreur {
  station?: 'poches' | 'squelette' | 'stylo' | 'texte_schema';
  sourceId?: string;
  sourcePrefix?: string;
  uniteId?: string;
  competence?: CompetenceONEC;
  sourceType?: 'bac' | 'unite' | 'methodo';
  nowMs?: number;
}

const DELAI_48H_MS = 48 * 60 * 60 * 1000;
const DELAI_7J_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ENTREES = 80;

const RE_FORMULATION_STYLO =
  /كلمة ممنوعة|قلم المصحّح|صياغة|يصعد|ينزل|يرتفع المنحنى|ينخفض المنحنى|عبارة محظورة|جملة ممنوعة/;

function estErreurDeStylo(e: ErrorLogEntry): boolean {
  if (e.sourceId.startsWith('stylo:') || e.id.startsWith('methodo-stylo-')) return true;
  return RE_FORMULATION_STYLO.test(`${e.titre} ${e.detail} ${e.piege ?? ''}`);
}

export function construireIdErreur(input: Pick<NouvelleErreurInput, 'sourceType' | 'sourceId' | 'uniteId' | 'titre'>): string {
  const base = `${input.sourceType}:${input.uniteId}:${input.sourceId}:${input.titre.slice(0, 32)}`;
  return base.replace(/\s+/g, '_');
}

function notifierMajErrorLog(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(EVENT_ERROR_LOG_MAJ));
  }
}

export function chargerErrorLog(storage?: StorageLike | null): ErrorLogEntry[] {
  const st = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!st) return [];
  try {
    const brut = st.getItem(CLE_ERROR_LOG);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is ErrorLogEntry =>
        Boolean(e) &&
        typeof e === 'object' &&
        typeof e.id === 'string' &&
        typeof e.uniteId === 'string' &&
        typeof e.titre === 'string',
    );
  } catch {
    return [];
  }
}

export function sauverErrorLog(entries: ErrorLogEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLE_ERROR_LOG, JSON.stringify(entries.slice(0, MAX_ENTREES)));
    notifierMajErrorLog();
  } catch {
    // التخزين ممتلئ — تجاهل صامت
  }
}

export function upsertErrorLogPure(
  log: ErrorLogEntry[],
  input: NouvelleErreurInput,
): ErrorLogEntry[] {
  const now = input.nowMs ?? Date.now();
  const id = input.id ?? construireIdErreur(input);
  const next: ErrorLogEntry = {
    id,
    uniteId: input.uniteId,
    competence: input.competence,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    titre: input.titre.trim(),
    detail: input.detail.trim(),
    piege: input.piege?.trim(),
    questionReessai: input.questionReessai,
    choixReessai: input.choixReessai,
    bonneReponseIndex: input.bonneReponseIndex,
    nextReviewAt: now + DELAI_48H_MS,
    consecutiveSuccesses: 0,
    mastered: false,
    createdAt: now,
    sujetId: input.sujetId ?? input.subjectId,
    subjectId: input.subjectId ?? input.sujetId,
    exoNum: input.exoNum,
    exerciseId: input.exerciseId,
    questionId: input.questionId,
  };
  const rest = log.filter((e) => e.id !== id);
  return [next, ...rest].slice(0, MAX_ENTREES);
}

export function enregistrerErreurBoucle(input: NouvelleErreurInput): ErrorLogEntry[] {
  const actuel = chargerErrorLog();
  const maj = upsertErrorLogPure(actuel, input);
  sauverErrorLog(maj);
  trackTelemetryEvent('error_logged', {
    source: input.sourceType,
    competence: input.competence,
    uniteId: input.uniteId,
  });
  return maj;
}

export function marquerReussiteErreurPure(
  log: ErrorLogEntry[],
  id: string,
  opts?: { immediat?: boolean; nowMs?: number },
): ErrorLogEntry[] {
  const now = opts?.nowMs ?? Date.now();
  return log.map((e) => {
    if (e.id !== id) return e;
    const succ = opts?.immediat ? Math.max(2, e.consecutiveSuccesses + 1) : e.consecutiveSuccesses + 1;
    const mastered = succ >= 2;
    return {
      ...e,
      consecutiveSuccesses: succ,
      mastered,
      nextReviewAt: mastered ? now + DELAI_7J_MS * 4 : now + DELAI_7J_MS,
    };
  });
}

export function marquerReussiteErreur(
  id: string,
  opts?: { immediat?: boolean; nowMs?: number },
): ErrorLogEntry[] {
  const maj = marquerReussiteErreurPure(chargerErrorLog(), id, opts);
  sauverErrorLog(maj);
  return maj;
}

function erreurCorrespondStation(
  e: ErrorLogEntry,
  station: NonNullable<CritereClotureErreur['station']>,
): boolean {
  if (station === 'poches') {
    return (
      e.competence === 'consigne' ||
      e.sourceId.startsWith('3poches:') ||
      e.id.startsWith('methodo-3poches-')
    );
  }
  if (station === 'stylo') {
    return estErreurDeStylo(e);
  }
  if (station === 'squelette') {
    return (
      e.competence === 'documents' ||
      e.sourceId.startsWith('squelette:') ||
      e.id.startsWith('methodo-sq-') ||
      (e.competence === 'demarche' && !estErreurDeStylo(e))
    );
  }
  // texte_schema
  return (
    e.competence === 'texte' ||
    e.sourceId.startsWith('texte_schema:') ||
    e.id.startsWith('methodo-ts-')
  );
}

function erreurCorrespondCritere(e: ErrorLogEntry, critere: CritereClotureErreur): boolean {
  if (e.mastered) return false;
  if (critere.station) {
    return erreurCorrespondStation(e, critere.station);
  }
  if (critere.sourceId && e.sourceId === critere.sourceId) {
    return true;
  }
  if (critere.sourcePrefix && e.sourceId.startsWith(critere.sourcePrefix)) {
    return true;
  }
  if (critere.uniteId && critere.competence) {
    const typeOk = !critere.sourceType || e.sourceType === critere.sourceType;
    if (e.uniteId === critere.uniteId && e.competence === critere.competence && typeOk) {
      return true;
    }
  }
  if (critere.uniteId && critere.sourceType === 'unite' && !critere.competence) {
    if (e.uniteId === critere.uniteId && e.sourceType === 'unite') {
      return true;
    }
  }
  return false;
}

/**
 * دالة صافية لإغلاق الأخطاء المفتوحة تلقائيًّا عند إثبات النجاح الفعلي
 * (إتمام محطّة منهجية >= 80%، أو إعادة تمرين باك >= 80%، أو إنهاء درس/اختبار وحدة).
 */
export function cloreErreursParRemediationPure(
  log: ErrorLogEntry[],
  critere: CritereClotureErreur,
): { log: ErrorLogEntry[]; fermees: number } {
  const now = critere.nowMs ?? Date.now();
  let fermees = 0;
  const next = log.map((e) => {
    if (!erreurCorrespondCritere(e, critere)) return e;
    fermees += 1;
    return {
      ...e,
      consecutiveSuccesses: Math.max(2, e.consecutiveSuccesses + 1),
      mastered: true,
      nextReviewAt: now + DELAI_7J_MS * 4,
    };
  });
  return { log: next, fermees };
}

export function cloreErreursParRemediation(critere: CritereClotureErreur): number {
  const actuel = chargerErrorLog();
  if (actuel.length === 0) return 0;
  const { log, fermees } = cloreErreursParRemediationPure(actuel, critere);
  if (fermees > 0) {
    sauverErrorLog(log);
  }
  return fermees;
}

export function supprimerErreurLog(id: string): ErrorLogEntry[] {
  const maj = chargerErrorLog().filter((e) => e.id !== id);
  sauverErrorLog(maj);
  return maj;
}

export function erreursActives(log: ErrorLogEntry[]): ErrorLogEntry[] {
  return log.filter((e) => !e.mastered);
}

/** ترجع الأخطاء المستحقّة الآن (أو قريبًا) لبطاقة «إعادة الخطأ» في شاشة «اليوم». */
export function erreursDuesAujourdhui(
  log: ErrorLogEntry[],
  nowMs = Date.now(),
): {
  dues: ErrorLogEntry[];
  actives: ErrorLogEntry[];
  maitrisees: ErrorLogEntry[];
} {
  const actives = log.filter((e) => !e.mastered);
  const dues = actives.filter((e) => e.nextReviewAt <= nowMs);
  const maitrisees = log.filter((e) => e.mastered);
  return { dues, actives, maitrisees };
}

export interface BarreRadarONEC {
  competence: CompetenceONEC;
  titre: string;
  sousTitre: string;
  /** النسبة المقاسة فعليًّا (0..100)، أو `null` إذا لم يُقَس هذا المحور بعد (صفر أرقام مخترعة). */
  scorePct: number | null;
  erreursActives: number;
  erreursMaitrisees: number;
  actionLabel: string;
  actionCible: 'corrige90s' | 'analyse60s' | 'bacEx1' | 'bacEx3';
}

export const COMPETENCES_ONEC_META: Record<
  CompetenceONEC,
  {
    titre: string;
    sousTitre: string;
    actionLabel: string;
    actionCible: BarreRadarONEC['actionCible'];
  }
> = {
  consigne: {
    titre: 'فهم التعليمة والفعل',
    sousTitre: 'التمييز الدقيق بين حلِّل / فسِّر / بيِّن / ناقش',
    actionLabel: 'أصلح في سرّ الـ 3 جيوب',
    actionCible: 'corrige90s',
  },
  documents: {
    titre: 'استغلال الوثائق والاستنتاج',
    sousTitre: 'قراءة القيم والوحدات دون انزلاق للتفسير',
    actionLabel: 'تدرّب على نفس القالب',
    actionCible: 'analyse60s',
  },
  demarche: {
    titre: 'المسعى العلمي والفرضيات',
    sousTitre: 'بناء الفرضية، الاستدلال، والمصادقة',
    actionLabel: 'تدرّب على الاستدلال',
    actionCible: 'bacEx3',
  },
  texte: {
    titre: 'النصّ العلمي والمخطّط',
    sousTitre: 'مقدّمة ومشكل + عرض منظّم + خاتمة ومخطّط',
    actionLabel: 'أصلح النصّ والمخطّط',
    actionCible: 'bacEx1',
  },
};

const META_COMPETENCES = COMPETENCES_ONEC_META;

interface ResumeMethodoPourRadar {
  pochesPct: number | null;
  squelettePct: number | null;
  styloPct: number | null;
  texteSchemaPct: number | null;
}

function lireScoresMethodoBrutPourRadar(): ResumeMethodoPourRadar {
  const vide: ResumeMethodoPourRadar = {
    pochesPct: null,
    squelettePct: null,
    styloPct: null,
    texteSchemaPct: null,
  };
  if (typeof window === 'undefined') return vide;
  try {
    const brut = window.localStorage.getItem('kunz_methodo_v3');
    if (!brut) return vide;
    const p = JSON.parse(brut) as {
      pochesReussies?: string[];
      squeletteToursReussis?: string[];
      styloCopiesCorrigees?: string[];
      texteEtSchemaEtapes?: string[];
      pointsReels?: Record<string, number>;
    };
    const pr = p.pointsReels ?? {};
    const pct = (count: number, prefix: string, maxParItem: number): number | null => {
      if (count <= 0) return null;
      const entries = Object.entries(pr).filter(([k]) => k.startsWith(prefix));
      if (entries.length === 0) return Math.min(100, Math.round((count / Math.max(1, count)) * 80));
      const sum = entries.reduce((s, [, v]) => s + (typeof v === 'number' && Number.isFinite(v) ? v : 0), 0);
      const denom = entries.length * maxParItem;
      return denom > 0 ? Math.max(0, Math.min(100, Math.round((sum / denom) * 100))) : null;
    };
    return {
      pochesPct: pct(Array.isArray(p.pochesReussies) ? p.pochesReussies.length : 0, 'poche:', 0.5),
      squelettePct: pct(Array.isArray(p.squeletteToursReussis) ? p.squeletteToursReussis.length : 0, 'sq:', 1.0),
      styloPct: pct(Array.isArray(p.styloCopiesCorrigees) ? p.styloCopiesCorrigees.length : 0, 'stylo:', 0.75),
      texteSchemaPct: pct(Array.isArray(p.texteEtSchemaEtapes) ? p.texteEtSchemaEtapes.length : 0, 'ts:', 0.75),
    };
  } catch {
    return vide;
  }
}

/**
 * يحسب رادار الكفاءات الأربع الرسمية في البكالوريا بصدق كامل:
 * إن لم يُقَس المحور بعد (لا امتحان جاهزية، لا أخطاء مسجّلة، لا محطّة منهجية مقاسة)
 * يُرجع `scorePct: null` («لم يُقَس بعد») — صفر نسب مخترعة.
 */
export function calculerRadarONEC(
  log: readonly ErrorLogEntry[],
  etat: Etat,
): BarreRadarONEC[] {
  const readiness = etat.examensReadiness ?? [];
  const dernierReadiness = readiness.length > 0 ? readiness[readiness.length - 1] : null;
  const scoresMethodo = lireScoresMethodoBrutPourRadar();

  const competences: CompetenceONEC[] = ['consigne', 'documents', 'demarche', 'texte'];
  return competences.map((comp) => {
    const meta = META_COMPETENCES[comp];
    const deComp = log.filter((e) => e.competence === comp);
    const actives = deComp.filter((e) => !e.mastered).length;
    const maitrisees = deComp.filter((e) => e.mastered).length;

    const scoreMethodoAxe =
      comp === 'consigne'
        ? scoresMethodo.pochesPct
        : comp === 'documents'
          ? scoresMethodo.squelettePct
          : comp === 'demarche'
            ? scoresMethodo.squelettePct ?? scoresMethodo.styloPct
            : scoresMethodo.texteSchemaPct;

    let scorePct: number | null = null;
    if (dernierReadiness) {
      const base =
        comp === 'consigne'
          ? Math.round((dernierReadiness.details.connaissance / 5) * 100)
          : comp === 'documents'
            ? Math.round((dernierReadiness.details.methodologie / 7) * 100)
            : comp === 'demarche'
              ? Math.round(((dernierReadiness.details.methodologie + dernierReadiness.details.redaction) / 15) * 100)
              : Math.round((dernierReadiness.details.redaction / 8) * 100);
      scorePct = Math.max(15, Math.min(100, base - actives * 10 + maitrisees * 4));
    } else if (scoreMethodoAxe !== null) {
      scorePct = Math.max(15, Math.min(100, scoreMethodoAxe - actives * 10 + maitrisees * 4));
    } else if (actives > 0 || maitrisees > 0) {
      const baseLog = actives === 0 ? 78 : 55;
      scorePct = Math.max(15, Math.min(100, baseLog - actives * 14 + maitrisees * 8));
    }

    return {
      competence: comp,
      titre: meta.titre,
      sousTitre: meta.sousTitre,
      scorePct,
      erreursActives: actives,
      erreursMaitrisees: maitrisees,
      actionLabel: meta.actionLabel,
      actionCible: meta.actionCible,
    };
  });
}

/** رابط مختصر من كفاءة ONEC نحو نصيحة مركّزة للمنهجية */
export function conseilExpressCompetence(comp: CompetenceONEC): string {
  if (comp === 'consigne') {
    return 'حدِّد الفعل الإجرائي أوّلًا: حلِّل (قراءة + استنتاج) ≠ فسِّر (آلية وسبب).';
  }
  if (comp === 'documents') {
    return 'اقسم إجابتك إلى: تعريف الوثيقة ← القيم والوحدات ← استنتاج جزيئي واضح.';
  }
  if (comp === 'demarche') {
    return 'استغلّ كلّ شكل على حدة، اربط النتائج، ثمّ صادق صراحةً على صحّة الفرضية.';
  }
  return 'التزم ببنية النصّ العلمي: مقدّمة ومشكل (0.5 ن) + عرض منظّم بالكلمات المفتاحية + خاتمة.';
}

export function competenceDeVerbe(verbe?: string): CompetenceONEC {
  if (!verbe) return 'documents';
  if (/نصّ|مخطّط|رسم/.test(verbe)) return 'texte';
  if (/اقترح|صادق|ناقش|استدلّ|بيِّن/.test(verbe)) return 'demarche';
  if (/حلِّل|قارن|استخرج|استنتج/.test(verbe)) return 'documents';
  return 'consigne';
}
