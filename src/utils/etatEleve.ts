// src/utils/etatEleve.ts
// مصدر الحقيقة الوحيد في تمريرة واحدة (« بوصلة التوجيه »).
// يقرأ المخازن الحقيقية الأربعة في تمريرة واحدة دون اختلاق أرقام أو نسب:
//   1. تقدّم دروس «الوحدات» (`etat.progression` + جاهزية الفرض + `kunz_unite_controle10_v1`)
//   2. تقدّم محطّات المنهجية الـ 4 (`kunz_methodo_v3`)
//   3. نقاط حلقات الباك الحقيقية المضادّة للغش (`boussole_bac_episodes_scores_v1`)
//   4. سجلّ الأخطاء الموحّد (`kunz_error_log_v1`)
// ويحسب السلسلة النوعية (`serieux: boolean`) والتشخيص الصادق لكلّ وحدة (`لم يبدأ` عند غياب القياس).

import { UNITES } from '../data/programme';
import type { Etat } from '../types';
import { chargerScoresEpisodesBac } from './bacEpisodes';
import { aujourdhui, differenceJours } from './dates';
import {
  chargerErrorLog,
  erreursActives,
  type ErrorLogEntry,
} from './errorLog';
import {
  calculerProgressionAcademie,
  chargerMethodoV3,
  type ProgressionAcademie8Min,
} from './methodoStore';
import {
  bilanBoucle,
  chargerPrescriptions,
  type BilanBoucle,
} from './prescriptions';
import type { StorageLike } from './profilErreurs';

export type PhaseAnnee = 'debut' | 'croisiere' | 'creux' | 'sprint_bac';

export type StationMethodoId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

export type StatutUniteHonnete = 'non_commence' | 'faible' | 'moyen' | 'maitrise';

export const LIBELLE_STATUT_UNITE: Record<StatutUniteHonnete, string> = {
  non_commence: 'لم يبدأ',
  faible: 'ضعيف',
  moyen: 'متوسّط',
  maitrise: 'متمكّن',
};

/** وزن كلّ وحدة في مواضيع البكالوريا الرسمية لفضّ التعادل عند نفس مستوى الاستعجال. */
export const POIDS_BAC_UNITE: Record<string, number> = {
  u4: 20, // المناعة
  u1: 18, // تركيب البروتين
  u5: 16, // الاتصال العصبي
  u3: 15, // النشاط الإنزيمي
  u6: 14, // التركيب الضوئي
  u2: 12, // العلاقة بين بنية ووظيفة البروتين
  u7: 10, // التنفّس والتخمّر
  u8: 8,  // النشاط التكتوني للصفائح
  u9: 5,  // النشاط التكتوني والبنيات الجيولوجية
  u10: 4, // التحوّل وعلاقته بالتكتونية
  u11: 4, // الجيولوجيا التطبيقية
};

export interface IndexEpisodeBac {
  sujetId: string;
  annee: number;
  numero: 1 | 2;
  exoNum: 1 | 2 | 3;
  unites: readonly string[];
  label: string;
}

/** فهرس خفيف (~1 ك.ب) يربط المواضيع الـ 8 الرسمية بوحداتها دون استيراد نصوص المواضيع في حزمة القالب. */
export const INDEX_EPISODES_BAC: readonly IndexEpisodeBac[] = [
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 1, unites: ['u2', 'u1'], label: 'باك 2026 · م1 · التمرين 1' },
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 2, unites: ['u3', 'u2'], label: 'باك 2026 · م1 · التمرين 2' },
  { sujetId: '2026-1', annee: 2026, numero: 1, exoNum: 3, unites: ['u6'], label: 'باك 2026 · م1 · التمرين 3' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 1, unites: ['u6'], label: 'باك 2026 · م2 · التمرين 1' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 2, unites: ['u5', 'u2'], label: 'باك 2026 · م2 · التمرين 2' },
  { sujetId: '2026-2', annee: 2026, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2026 · م2 · التمرين 3' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 1, unites: ['u1'], label: 'باك 2025 · م1 · التمرين 1' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 2, unites: ['u6'], label: 'باك 2025 · م1 · التمرين 2' },
  { sujetId: '2025-1', annee: 2025, numero: 1, exoNum: 3, unites: ['u5'], label: 'باك 2025 · م1 · التمرين 3' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 1, unites: ['u7'], label: 'باك 2025 · م2 · التمرين 1' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 2, unites: ['u3', 'u2'], label: 'باك 2025 · م2 · التمرين 2' },
  { sujetId: '2025-2', annee: 2025, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2025 · م2 · التمرين 3' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 1, unites: ['u4', 'u1'], label: 'باك 2024 · م1 · التمرين 1' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 2, unites: ['u5'], label: 'باك 2024 · م1 · التمرين 2' },
  { sujetId: '2024-1', annee: 2024, numero: 1, exoNum: 3, unites: ['u2', 'u1'], label: 'باك 2024 · م1 · التمرين 3' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 1, unites: ['u1'], label: 'باك 2024 · م2 · التمرين 1' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 2, unites: ['u6', 'u3'], label: 'باك 2024 · م2 · التمرين 2' },
  { sujetId: '2024-2', annee: 2024, numero: 2, exoNum: 3, unites: ['u4'], label: 'باك 2024 · م2 · التمرين 3' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 1, unites: ['u5'], label: 'باك 2023 · م1 · التمرين 1' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 2, unites: ['u1', 'u3'], label: 'باك 2023 · م1 · التمرين 2' },
  { sujetId: '2023-1', annee: 2023, numero: 1, exoNum: 3, unites: ['u3', 'u2'], label: 'باك 2023 · م1 · التمرين 3' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 1, unites: ['u4'], label: 'باك 2023 · م2 · التمرين 1' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 2, unites: ['u6'], label: 'باك 2023 · م2 · التمرين 2' },
  { sujetId: '2023-2', annee: 2023, numero: 2, exoNum: 3, unites: ['u2', 'u3'], label: 'باك 2023 · م2 · التمرين 3' },
];

const EPISODE_MAP = new Map<string, IndexEpisodeBac>(
  INDEX_EPISODES_BAC.map((e) => [`${e.sujetId}:e${e.exoNum}`, e]),
);

const CLE_SCORES_CONTROLE10 = 'kunz_unite_controle10_v1';

export interface EtatMethodoResume {
  pct: number;
  stationsTerminees: number;
  totalStations: 4;
  stations: Record<StationMethodoId, boolean>;
  prochaineStation: StationMethodoId | null;
  updatedAt: number;
  progression: ProgressionAcademie8Min;
}

export interface DiagnosticUnite {
  uniteId: string;
  numero: number;
  titre: string;
  domaineId: string;
  poidsBac: number;
  mesureReelle: boolean;
  statut: StatutUniteHonnete;
  libelleStatut: string;
  scoreReelPct: number | null;
  noteReelleSur20: number | null;
  leconsTerminees: number;
  leconsTotal: number;
  bacEpisodesCount: number;
  bacScorePct: number | null;
  erreursActivesCount: number;
  erreursBacUnite: ErrorLogEntry[];
  prochaineLeconId: string;
}

export interface ResumeSerieQualitative {
  /** true فقط إذا أُنجز عمل فعلي مُقاس اليوم (محطّة منهجية / تمرين باك / درس فعّال). */
  serieux: boolean;
  /** عدد الأيّام المتتالية التي شهدت عملًا فعليًّا مُقاسًا. */
  serieQualitative: number;
  /** قائمة التواريخ (YYYY-MM-DD) المؤكّدة بعمل فعلي. */
  joursQualitatifs: string[];
  dernierJourQualitatif: string | null;
  joursSansTravail: number;
}

export interface EtatEleve {
  dateJour: string;
  heureLocale: number;
  phase: PhaseAnnee;
  joursAvantBac: number | null;
  /** true فقط عند وجود عمل نوعي مُقاس اليوم (نفس قيمة `serieux`). */
  aTravailleAujourdhui: boolean;
  serieux: boolean;
  serieQualitative: number;
  joursSansTravail: number;
  dernierJourTravail: string | null;
  leconsTerminees: number;
  leconsTotal: number;
  prochaineLeconId: string | null;
  /** محطّات المنهجية الـ 4 من `kunz_methodo_v3`. */
  methodo: EtatMethodoResume;
  /** عدد حلقات الباك المُقيَّمة بصدق من `boussole_bac_episodes_scores_v1`. */
  bacEpisodesEvalues: number;
  /** الأخطاء النشطة من `kunz_error_log_v1` مرتّبة من الأحدث. */
  erreursActivesLog: ErrorLogEntry[];
  /** التشخيص الصادق لكلّ وحدة (11 وحدة) بالترتيب الرسمي. */
  diagnosticUnites: DiagnosticUnite[];
  /** الوحدات مرتّبة حسب الاستعجال: ضعيف > متوسّط > لم يبدأ > متمكّن ثمّ بوزن الباك. */
  diagnosticUnitesTries: DiagnosticUnite[];
  /** الوحدة المصنّفة رقم 1 في الاستعجال. */
  unitePrioritaire: DiagnosticUnite;
  /** خريطة سريعة لتشخيص الوحدة بالمعرّف. */
  diagnosticParUnite: Record<string, DiagnosticUnite>;
  bilanPrescriptions: BilanBoucle;
}

export interface OptionsEtatEleve {
  maintenant?: Date;
  storage?: StorageLike | null;
}

function dateIsoLocale(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${j}`;
}

function dateIsoDepuisMs(ms: number): string | null {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  return dateIsoLocale(new Date(ms));
}

function lireScoresControle10(
  storage?: Pick<Storage, 'getItem'> | null,
): Record<string, number> {
  try {
    const st = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!st) return {};
    const brut = st.getItem(CLE_SCORES_CONTROLE10);
    if (!brut) return {};
    const obj = JSON.parse(brut) as Record<string, unknown>;
    if (!obj || typeof obj !== 'object') return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function deduirePhase(params: {
  leconsTerminees: number;
  leconsTotal: number;
  joursSansTravail: number;
  joursAvantBac: number | null;
}): PhaseAnnee {
  const { leconsTerminees, joursSansTravail, joursAvantBac } = params;
  if (joursAvantBac !== null && joursAvantBac >= 0 && joursAvantBac <= 30) {
    return 'sprint_bac';
  }
  if (joursSansTravail >= 3 && leconsTerminees > 0) return 'creux';
  if (leconsTerminees < 3) return 'debut';
  return 'croisiere';
}

export function libellePhaseAr(phase: PhaseAnnee): string {
  switch (phase) {
    case 'debut':
      return 'بداية المسار';
    case 'croisiere':
      return 'إيقاع ثابت';
    case 'creux':
      return 'عودة بعد انقطاع';
    case 'sprint_bac':
      return 'المرحلة الأخيرة قبل البكالوريا';
  }
}

/**
 * يحسب السلسلة النوعية (`serieux: boolean`) بشكل حتمي وصادق:
 * لا يُحسب اليوم إلا إذا وُجد عمل فعلي مُقاس في أحد المصادر الحقيقية:
 *   • محطّة منهجية مكتملة (`kunz_methodo_v3`)
 *   • تمرين/حلقة باك مُقيَّمة (`boussole_bac_episodes_scores_v1`)
 *   • درس فعّال أو جاهزية أو تدريب مُسجّل في `etat`
 *   • توصية أُغلقت كـ `suivie` (عمل فعلي فقط — `acceptee` لا تُحتسب أبدًا).
 */
export function calculerSerieQualitative(params: {
  dateJour: string;
  etat: Etat;
  stationsTerminees: number;
  methodoUpdatedAt: number;
  bacEpisodes: ReturnType<typeof chargerScoresEpisodesBac>;
  datesSuivies: string[];
}): ResumeSerieQualitative {
  const { dateJour, etat, stationsTerminees, methodoUpdatedAt, bacEpisodes, datesSuivies } = params;
  const datesSet = new Set<string>();

  // 1) محطّة منهجية مكتملة فعلًا (updatedAt مع ≥ 1 محطّة مكتملة)
  if (stationsTerminees > 0 && methodoUpdatedAt > 0) {
    const dMethodo = dateIsoDepuisMs(methodoUpdatedAt);
    if (dMethodo) datesSet.add(dMethodo);
  }

  // 2) حلقات الباك المُقيَّمة (نقاط مضادّة للغش مع مؤشّرات حقيقية)
  let nbBacValides = 0;
  for (const ep of Object.values(bacEpisodes)) {
    if (!ep || ep.totalIndicateurs <= 0) continue;
    nbBacValides++;
    if (typeof ep.majLe === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ep.majLe)) {
      datesSet.add(ep.majLe);
    }
  }

  // 3) توصيات متّبعة بعمل فعلي فقط (suivie — وليس acceptee)
  for (const ds of datesSuivies) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(ds)) datesSet.add(ds);
  }

  // 4) سجلّ الجلسات `etat.journal` — لا يُعتمد إلا عند ثبوت أثر حقيقي في الدروس أو التقييمات
  const leconsTerminees = Object.values(etat.progression).filter(
    (p) => p?.statut === 'terminee',
  ).length;
  const aTravailReelDansEtat =
    leconsTerminees > 0 ||
    (etat.examensReadiness?.length ?? 0) > 0 ||
    (etat.examensBlancs?.length ?? 0) > 0 ||
    Object.keys(etat.textesScientifiques ?? {}).length > 0 ||
    Object.keys(etat.drills ?? {}).length > 0 ||
    etat.revisions > 0 ||
    Object.values(etat.jalons ?? {}).some((j) => j?.fait);

  if (aTravailReelDansEtat) {
    for (const j of etat.journal ?? []) {
      if (typeof j === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(j)) {
        datesSet.add(j);
      }
    }
  }

  // احتساب تواريخ اختبارات الجاهزية الحقيقية
  for (const r of etat.examensReadiness ?? []) {
    if (typeof r?.date === 'string' && r.date.length >= 10) {
      datesSet.add(r.date.slice(0, 10));
    }
  }

  const joursQualitatifs = [...datesSet].filter((d) => d <= dateJour).sort();
  const serieux = datesSet.has(dateJour);
  const dernierJourQualitatif =
    joursQualitatifs.length > 0 ? joursQualitatifs[joursQualitatifs.length - 1] : null;
  const joursSansTravail = dernierJourQualitatif
    ? Math.max(0, differenceJours(dernierJourQualitatif, dateJour))
    : 0;

  // حساب عدد الأيّام المتتالية (تبدأ من اليوم إن أُنجز، أو من أمس إن لم ينقطع بعد)
  let serieQualitative = 0;
  if (joursQualitatifs.length > 0) {
    const presence = new Set(joursQualitatifs);
    let curseur = dateJour;
    if (!presence.has(curseur)) {
      // نفحص إن كان أمس مُنجزًا (السلسلة ما زالت حيّة خلال اليوم)
      const [y, m, d] = dateJour.split('-').map(Number);
      const hier = new Date(y, m - 1, d - 1);
      const hierIso = dateIsoLocale(hier);
      if (presence.has(hierIso)) {
        curseur = hierIso;
      } else {
        curseur = '';
      }
    }
    while (curseur && presence.has(curseur)) {
      serieQualitative++;
      const [y, m, d] = curseur.split('-').map(Number);
      curseur = dateIsoLocale(new Date(y, m - 1, d - 1));
    }
  }

  void nbBacValides;
  return {
    serieux,
    serieQualitative,
    joursQualitatifs,
    dernierJourQualitatif,
    joursSansTravail,
  };
}

const RANG_STATUT_URGENCE: Record<StatutUniteHonnete, number> = {
  faible: 0,
  moyen: 1,
  non_commence: 2,
  maitrise: 3,
};

/**
 * يجمع حالة التلميذ في تمريرة واحدة من المخازن الحقيقية الأربعة.
 */
export function assemblerEtatEleve(etat: Etat, options: OptionsEtatEleve = {}): EtatEleve {
  const maintenant = options.maintenant ?? new Date();
  const maintenantMs = maintenant.getTime();
  const dateJour = options.maintenant ? dateIsoLocale(maintenant) : aujourdhui();
  const heureLocale = maintenant.getHours();
  const storage = options.storage;

  // ── 1. قراءة المخازن الحقيقية الأربعة + التوصيات في تمريرة واحدة ──
  const methodoBrut = chargerMethodoV3(storage);
  const progMethodo = calculerProgressionAcademie(methodoBrut);
  const stations: Record<StationMethodoId, boolean> = {
    poches: progMethodo.poches.termine,
    squelette: progMethodo.squelette.termine,
    stylo: progMethodo.styloRouge.termine,
    texte_schema: progMethodo.texteEtSchema.termine,
  };
  const ordreStations: readonly StationMethodoId[] = ['poches', 'squelette', 'stylo', 'texte_schema'];
  const stationsTerminees = ordreStations.filter((s) => stations[s]).length;
  const prochaineStation = ordreStations.find((s) => !stations[s]) ?? null;

  const bacEpisodes = chargerScoresEpisodesBac(storage);
  const errorLogBrut = chargerErrorLog(storage);
  const activesLog = erreursActives(errorLogBrut).sort((a, b) => b.createdAt - a.createdAt);
  const scoresControle10 = lireScoresControle10(storage);

  const regPrescriptions = chargerPrescriptions(maintenantMs, storage);
  const bilanRx = bilanBoucle(regPrescriptions);
  const datesSuivies = regPrescriptions.liste
    .filter((p) => p.statut === 'suivie' && typeof p.resolueLe === 'number')
    .map((p) => dateIsoDepuisMs(p.resolueLe!))
    .filter((x): x is string => Boolean(x));

  // ── 2. السلسلة النوعية الصادقة (`serieux: boolean`) ──
  const serieInfo = calculerSerieQualitative({
    dateJour,
    etat,
    stationsTerminees,
    methodoUpdatedAt: methodoBrut.updatedAt,
    bacEpisodes,
    datesSuivies,
  });

  // ── 3. فهرسة حلقات الباك حسب الوحدة ──
  const bacParUnite = new Map<string, { sommeRatio: number; count: number }>();
  let bacEpisodesEvalues = 0;
  for (const ep of Object.values(bacEpisodes)) {
    if (!ep || ep.bareme <= 0 || ep.totalIndicateurs <= 0) continue;
    bacEpisodesEvalues++;
    const ratio = Math.max(0, Math.min(1, ep.note / ep.bareme));
    const meta = EPISODE_MAP.get(`${ep.sujetId}:e${ep.exercice}`);
    const unitesEp = meta?.unites ?? [];
    for (const uid of unitesEp) {
      const prev = bacParUnite.get(uid) ?? { sommeRatio: 0, count: 0 };
      bacParUnite.set(uid, { sommeRatio: prev.sommeRatio + ratio, count: prev.count + 1 });
    }
  }

  // ── 4. التشخيص الصادق لكلّ وحدة (`لم يبدأ` عند غياب أي قياس حقيقي) ──
  const diagnosticUnites: DiagnosticUnite[] = UNITES.map((u) => {
    const leconsTotal = u.lessonIds.length;
    const leconsTermineesU = u.lessonIds.filter(
      (lid) => etat.progression[lid]?.statut === 'terminee',
    ).length;
    const prochaineLeconId =
      u.lessonIds.find((lid) => etat.progression[lid]?.statut !== 'terminee') ??
      u.lessonIds[0] ??
      '';

    const bacInfo = bacParUnite.get(u.id);
    const bacEpisodesCount = bacInfo?.count ?? 0;
    const bacScorePct =
      bacInfo && bacInfo.count > 0
        ? Math.round((bacInfo.sommeRatio / bacInfo.count) * 100)
        : null;

    const readinessUnite = (etat.examensReadiness ?? []).filter((r) => r.uniteId === u.id);
    const derniereReadiness =
      readinessUnite.length > 0
        ? readinessUnite[readinessUnite.length - 1].noteSur20
        : null;

    const ctrl10 = typeof scoresControle10[u.id] === 'number' ? scoresControle10[u.id] : null;
    const errUnite = activesLog.filter((e) => e.uniteId === u.id);
    const erreursBacUnite = errUnite.filter((e) => e.sourceType === 'bac');

    const mesureReelle =
      leconsTermineesU > 0 ||
      bacEpisodesCount > 0 ||
      derniereReadiness !== null ||
      ctrl10 !== null ||
      errUnite.length > 0;

    let scoreReelPct: number | null = null;
    let noteReelleSur20: number | null = null;
    let statut: StatutUniteHonnete = 'non_commence';

    if (mesureReelle) {
      let poidsTotal = 0;
      let sommePonderee = 0;

      if (bacScorePct !== null) {
        sommePonderee += bacScorePct * 0.45;
        poidsTotal += 0.45;
      }
      if (derniereReadiness !== null) {
        sommePonderee += Math.max(0, Math.min(100, (derniereReadiness / 20) * 100)) * 0.35;
        poidsTotal += 0.35;
      }
      if (ctrl10 !== null) {
        sommePonderee += Math.max(0, Math.min(100, (ctrl10 / 10) * 100)) * 0.25;
        poidsTotal += 0.25;
      }
      if (leconsTermineesU > 0 && leconsTotal > 0) {
        const pctLecons = Math.round((leconsTermineesU / leconsTotal) * 100);
        sommePonderee += pctLecons * 0.3;
        poidsTotal += 0.3;
      }

      const base =
        poidsTotal > 0
          ? sommePonderee / poidsTotal
          : Math.max(15, 45 - errUnite.length * 10);
      const penaliteErreurs = Math.min(35, errUnite.length * 10);
      scoreReelPct = Math.max(0, Math.min(100, Math.round(base - penaliteErreurs)));
      noteReelleSur20 = Math.round(((scoreReelPct / 100) * 20) * 2) / 2;

      if (scoreReelPct < 50 || (errUnite.length >= 2 && scoreReelPct < 60)) {
        statut = 'faible';
      } else if (scoreReelPct < 75 || errUnite.length >= 1) {
        statut = 'moyen';
      } else {
        statut = 'maitrise';
      }
    }

    return {
      uniteId: u.id,
      numero: u.numero,
      titre: u.titre,
      domaineId: u.domaineId,
      poidsBac: POIDS_BAC_UNITE[u.id] ?? 5,
      mesureReelle,
      statut,
      libelleStatut: LIBELLE_STATUT_UNITE[statut],
      scoreReelPct,
      noteReelleSur20,
      leconsTerminees: leconsTermineesU,
      leconsTotal,
      bacEpisodesCount,
      bacScorePct,
      erreursActivesCount: errUnite.length,
      erreursBacUnite,
      prochaineLeconId,
    };
  });

  // الترتيب حسب الاستعجال: ضعيف > متوسّط > لم يبدأ > متمكّن (ويُفضّ التعادل بوزن الباك)
  const diagnosticUnitesTries = [...diagnosticUnites].sort((a, b) => {
    const diffStatut = RANG_STATUT_URGENCE[a.statut] - RANG_STATUT_URGENCE[b.statut];
    if (diffStatut !== 0) return diffStatut;
    if (b.poidsBac !== a.poidsBac) return b.poidsBac - a.poidsBac;
    return a.numero - b.numero;
  });

  const unitePrioritaire = diagnosticUnitesTries[0] ?? diagnosticUnites[0];
  const diagnosticParUnite: Record<string, DiagnosticUnite> = {};
  for (const d of diagnosticUnites) diagnosticParUnite[d.uniteId] = d;

  // ── 5. إجماليات الدروس والعدّ التنازلي للباك ──
  const toutesLeconsIds = UNITES.flatMap((u) => u.lessonIds);
  const leconsTotal = toutesLeconsIds.length;
  const leconsTerminees = toutesLeconsIds.filter(
    (lid) => etat.progression[lid]?.statut === 'terminee',
  ).length;
  const prochaineLeconId =
    toutesLeconsIds.find((lid) => etat.progression[lid]?.statut !== 'terminee') ?? null;
  const joursAvantBac = etat.dateBac ? differenceJours(dateJour, etat.dateBac) : null;

  const phase = deduirePhase({
    leconsTerminees,
    leconsTotal,
    joursSansTravail: serieInfo.joursSansTravail,
    joursAvantBac,
  });

  return {
    dateJour,
    heureLocale,
    phase,
    joursAvantBac,
    aTravailleAujourdhui: serieInfo.serieux,
    serieux: serieInfo.serieux,
    serieQualitative: serieInfo.serieQualitative,
    joursSansTravail: serieInfo.joursSansTravail,
    dernierJourTravail: serieInfo.dernierJourQualitatif,
    leconsTerminees,
    leconsTotal,
    prochaineLeconId,
    methodo: {
      pct: progMethodo.pct,
      stationsTerminees,
      totalStations: 4,
      stations,
      prochaineStation,
      updatedAt: methodoBrut.updatedAt,
      progression: progMethodo,
    },
    bacEpisodesEvalues,
    erreursActivesLog: activesLog,
    diagnosticUnites,
    diagnosticUnitesTries,
    unitePrioritaire,
    diagnosticParUnite,
    bilanPrescriptions: bilanRx,
  };
}
