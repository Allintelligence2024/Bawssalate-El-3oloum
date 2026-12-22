// مخزن تقدّم «المنهجية في 10 دقائق» (النسخة المبسّطة والموحّدة — مضادّة للحظّ).
// مفتاح محلّي وحيد `kunz_methodo_v3` يربط 4 محطّات المنهجية مع دفتر الأخطاء و«مستواي» وXP.

import {
  CARTES_3_POCHES,
  COPIES_STYLO_ROUGE,
  MOULES_SQUELETTE_3_UNITES,
  QCM_PIEGES_CONSIGNES,
} from '../data/methodologie/academie8Min';
import {
  cloreErreursParRemediation,
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from './errorLog';
import type { StorageLike } from './profilErreurs';
import { trackTelemetryEvent } from './telemetry';

export const CLE_METHODO_V3 = 'kunz_methodo_v3';
export const EVENT_METHODO_V3_MAJ = 'kunz:methodo-v3-maj';

export type StationMethodoId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

/** المجموع الحقيقي لبطاقات المحطّة 01 (8 بطاقات جيوب + 2 بطاقات اختيار متعدّد بمجهول العدد) */
export const TOTAL_POCHES = CARTES_3_POCHES.length + QCM_PIEGES_CONSIGNES.length; // 10
export const TOTAL_SQUELETTE = MOULES_SQUELETTE_3_UNITES.length; // 3
export const TOTAL_STYLO_ROUGE = COPIES_STYLO_ROUGE.length; // 4
/** المحطّة 04: 4 خطوات مضادّة للحظّ (مقدّمة، عرض+فراغات، تمييز شكل المخطّط، مرآة وأسهم) */
export const TOTAL_TEXTE_SCHEMA = 4;
export const TOTAL_ACADEMIE =
  TOTAL_POCHES + TOTAL_SQUELETTE + TOTAL_STYLO_ROUGE + TOTAL_TEXTE_SCHEMA; // 21

/** النقاط القصوى الحقيقية لكلّ محطّة (تطابق تمامًا ما يُسجَّل في `pointsReels`) */
export const MAX_POINTS_PAR_STATION: Record<StationMethodoId, number> = {
  poches: TOTAL_POCHES * 0.5, // 10 × 0.5 = 5.00 ن
  squelette: TOTAL_SQUELETTE * 1.0, // 3 × 1.0 = 3.00 ن
  stylo: TOTAL_STYLO_ROUGE * 0.75, // 4 × 0.75 = 3.00 ن
  texte_schema: 3.0, // intro 0.5 + cloze 1.0 + format 0.5 + miroir 1.0 = 3.00 ن
};

export interface EtatMethodoV3 {
  /** معرّفات البطاقات الـ 10 المنجزة في المحطّة 01 (8 جيوب + 2 متعدّد) */
  pochesReussies: string[];
  /** أعلى سلسلة إجابات متتالية في المحطّة 01 */
  pochesRecordSerie: number;
  /** معرّفات جولات المحطّة 02 المنجزة */
  squeletteToursReussis: string[];
  /** معرّفات القوالب المكتملة في المحطّة 02 */
  squeletteMoulesComplets: string[];
  /** معرّفات الورقات الـ 4 المصحّحة في المحطّة 03 */
  styloCopiesCorrigees: string[];
  /** مجموع النقاط المنقذة في المحطّة 03 */
  styloPointsSauves: number;
  /** معرّفات الخطوات الـ 4 المنجزة في المحطّة 04 (النصّ العلمي والمخطّط) */
  texteEtSchemaEtapes: string[];
  /** عدد مرّات استعمال بوصلة التمرين GPS */
  gpsUtilisations: number;
  /** النقاط الحقيقية المكتسبة في كلّ عنصر (يُحتفظ بأعلى علامة عند إعادة المحاولة) */
  pointsReels: Record<string, number>;
  updatedAt: number;
}

export function etatMethodoVierge(): EtatMethodoV3 {
  return {
    pochesReussies: [],
    pochesRecordSerie: 0,
    squeletteToursReussis: [],
    squeletteMoulesComplets: [],
    styloCopiesCorrigees: [],
    styloPointsSauves: 0,
    texteEtSchemaEtapes: [],
    gpsUtilisations: 0,
    pointsReels: {},
    updatedAt: 0,
  };
}

function nettoyerListe(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(new Set(val.filter((x): x is string => typeof x === 'string' && x.length > 0)));
}

function nettoyerPoints(val: unknown): Record<string, number> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      out[k] = Number(v.toFixed(2));
    }
  }
  return out;
}

export function chargerMethodoV3(storage?: StorageLike | null): EtatMethodoV3 {
  const st =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : typeof localStorage !== 'undefined'
          ? localStorage
          : null;
  if (!st) return etatMethodoVierge();
  try {
    const brut = st.getItem(CLE_METHODO_V3);
    if (!brut) return etatMethodoVierge();
    const parsed = JSON.parse(brut) as Partial<EtatMethodoV3>;
    return {
      pochesReussies: nettoyerListe(parsed.pochesReussies),
      pochesRecordSerie:
        typeof parsed.pochesRecordSerie === 'number' && Number.isFinite(parsed.pochesRecordSerie)
          ? Math.max(0, Math.round(parsed.pochesRecordSerie))
          : 0,
      squeletteToursReussis: nettoyerListe(parsed.squeletteToursReussis),
      squeletteMoulesComplets: nettoyerListe(parsed.squeletteMoulesComplets),
      styloCopiesCorrigees: nettoyerListe(parsed.styloCopiesCorrigees),
      styloPointsSauves:
        typeof parsed.styloPointsSauves === 'number' && Number.isFinite(parsed.styloPointsSauves)
          ? Number(Math.max(0, parsed.styloPointsSauves).toFixed(2))
          : 0,
      texteEtSchemaEtapes: nettoyerListe(parsed.texteEtSchemaEtapes),
      gpsUtilisations:
        typeof parsed.gpsUtilisations === 'number' && Number.isFinite(parsed.gpsUtilisations)
          ? Math.max(0, Math.round(parsed.gpsUtilisations))
          : 0,
      pointsReels: nettoyerPoints(parsed.pointsReels),
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return etatMethodoVierge();
  }
}

export function sauverMethodoV3(etat: EtatMethodoV3): void {
  const st =
    typeof window !== 'undefined'
      ? window.localStorage
      : typeof localStorage !== 'undefined'
        ? localStorage
        : null;
  if (!st) return;
  try {
    st.setItem(CLE_METHODO_V3, JSON.stringify(etat));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(EVENT_METHODO_V3_MAJ));
    }
  } catch {
    // التخزين ممتلئ — تجاهل صامت
  }
}

/**
 * يسجّل النقطة الحقيقية لعنصر واحد، ويسمح برفعها عند إعادة المحاولة بنجاح
 * حتى يتمكّن التلميذ الذي أخطأ سابقًا من بلوغ عتبة >= 80% وإغلاق أخطائه فعليًّا.
 */
function enregistrerPointReel(
  pointsReels: Record<string, number>,
  cle: string,
  points?: number,
): Record<string, number> {
  if (typeof points !== 'number' || !Number.isFinite(points) || points < 0) {
    return pointsReels;
  }
  const arrondi = Number(points.toFixed(2));
  const prev = pointsReels[cle];
  if (typeof prev === 'number' && prev >= arrondi) {
    return pointsReels;
  }
  return { ...pointsReels, [cle]: arrondi };
}

/**
 * معامل العلامة حسب عدد المحاولات الخاطئة قبل النجاح (مضادّ للتخمين):
 *   - 0 أخطاء = 1.0 (100%)
 *   - خطأ واحد = 0.5 (50%)
 *   - خطآن فأكثر = 0.0 (0%)
 */
export function calculerRatioEssai(erreursAvantSucces: number): number {
  if (erreursAvantSucces <= 0) return 1;
  if (erreursAvantSucces === 1) return 0.5;
  return 0;
}

export function calculerPointsEssai(maxPoints: number, erreursAvantSucces: number): number {
  return Number((maxPoints * calculerRatioEssai(erreursAvantSucces)).toFixed(2));
}

export function marquerCartePochePure(
  etat: EtatMethodoV3,
  carteId: string,
  serieActuelle = 0,
  points?: number,
): EtatMethodoV3 {
  const pochesReussies = etat.pochesReussies.includes(carteId)
    ? etat.pochesReussies
    : [...etat.pochesReussies, carteId];
  return {
    ...etat,
    pochesReussies,
    pochesRecordSerie: Math.max(etat.pochesRecordSerie, serieActuelle),
    pointsReels: enregistrerPointReel(etat.pointsReels, `poche:${carteId}`, points),
    updatedAt: Date.now(),
  };
}

export function marquerTourSquelettePure(
  etat: EtatMethodoV3,
  tourId: string,
  mouleId?: string,
  mouleComplet = false,
  points?: number,
): EtatMethodoV3 {
  const squeletteToursReussis = etat.squeletteToursReussis.includes(tourId)
    ? etat.squeletteToursReussis
    : [...etat.squeletteToursReussis, tourId];
  const squeletteMoulesComplets =
    mouleId && mouleComplet && !etat.squeletteMoulesComplets.includes(mouleId)
      ? [...etat.squeletteMoulesComplets, mouleId]
      : etat.squeletteMoulesComplets;
  return {
    ...etat,
    squeletteToursReussis,
    squeletteMoulesComplets,
    pointsReels: enregistrerPointReel(etat.pointsReels, `sq:${tourId}`, points),
    updatedAt: Date.now(),
  };
}

export function marquerCopieStyloPure(
  etat: EtatMethodoV3,
  copieId: string,
  points = 0.75,
): EtatMethodoV3 {
  const deja = etat.styloCopiesCorrigees.includes(copieId);
  const styloCopiesCorrigees = deja
    ? etat.styloCopiesCorrigees
    : [...etat.styloCopiesCorrigees, copieId];
  const pointsReels = enregistrerPointReel(etat.pointsReels, `stylo:${copieId}`, points);
  const styloPointsSauves = Number(
    Object.entries(pointsReels)
      .filter(([k]) => k.startsWith('stylo:'))
      .reduce((acc, [, v]) => acc + v, 0)
      .toFixed(2),
  );
  return {
    ...etat,
    styloCopiesCorrigees,
    styloPointsSauves: Math.max(etat.styloPointsSauves, styloPointsSauves),
    pointsReels,
    updatedAt: Date.now(),
  };
}

export function marquerEtapeTexteSchemaPure(
  etat: EtatMethodoV3,
  etapeId: string,
  points?: number,
): EtatMethodoV3 {
  const texteEtSchemaEtapes = etat.texteEtSchemaEtapes.includes(etapeId)
    ? etat.texteEtSchemaEtapes
    : [...etat.texteEtSchemaEtapes, etapeId];
  return {
    ...etat,
    texteEtSchemaEtapes,
    pointsReels: enregistrerPointReel(etat.pointsReels, `ts:${etapeId}`, points),
    updatedAt: Date.now(),
  };
}

const PREFIX_PAR_STATION: Record<StationMethodoId, string> = {
  poches: 'poche:',
  squelette: 'sq:',
  stylo: 'stylo:',
  texte_schema: 'ts:',
};

const TOTAL_PAR_STATION: Record<StationMethodoId, number> = {
  poches: TOTAL_POCHES,
  squelette: TOTAL_SQUELETTE,
  stylo: TOTAL_STYLO_ROUGE,
  texte_schema: TOTAL_TEXTE_SCHEMA,
};

function compterFaitsStation(etat: EtatMethodoV3, station: StationMethodoId): number {
  if (station === 'poches') return etat.pochesReussies.length;
  if (station === 'squelette') return etat.squeletteToursReussis.length;
  if (station === 'stylo') return etat.styloCopiesCorrigees.length;
  return etat.texteEtSchemaEtapes.length;
}

/**
 * يحسب النسبة المئوية الحقيقية لمحطّة منهجية (0..100)، أو `null` إذا لم تُجرَّب المحطّة بعد.
 */
export function calculerScoreStationPct(
  etat: EtatMethodoV3,
  station: StationMethodoId,
): number | null {
  const faits = compterFaitsStation(etat, station);
  if (faits <= 0) return null;
  const prefix = PREFIX_PAR_STATION[station];
  const maxPts = MAX_POINTS_PAR_STATION[station];
  const totalItems = TOTAL_PAR_STATION[station];
  let somme = 0;
  let nbMesures = 0;
  for (const [k, v] of Object.entries(etat.pointsReels)) {
    if (k.startsWith(prefix)) {
      somme += v;
      nbMesures += 1;
    }
  }
  if (nbMesures === 0) {
    return Math.min(100, Math.round((faits / Math.max(1, totalItems)) * 100));
  }
  return Math.max(0, Math.min(100, Math.round((somme / maxPts) * 100)));
}

/**
 * يتحقّق من نجاح محطّة منهجية (>= 80%) ويُغلق تلقائيًّا الأخطاء المفتوحة المطابقة لها في `kunz_error_log_v1`.
 */
export function cloreErreursSiStationReussie(
  station: StationMethodoId,
  scorePct: number,
): number {
  if (scorePct < 80) return 0;
  return cloreErreursParRemediation({ station });
}

function verifierClotureStationApresMaj(
  precedent: EtatMethodoV3,
  suivant: EtatMethodoV3,
  station: StationMethodoId,
): void {
  const total = TOTAL_PAR_STATION[station];
  const faitsAvant = compterFaitsStation(precedent, station);
  const faitsApres = compterFaitsStation(suivant, station);
  if (faitsApres < total) return;

  const scorePct = calculerScoreStationPct(suivant, station) ?? 0;

  if (faitsAvant < total) {
    const moduleTelemetry =
      station === 'stylo'
        ? 'styloRouge'
        : station === 'texte_schema'
          ? 'texteEtSchema'
          : station;
    trackTelemetryEvent('methodo_complete', {
      moduleId: moduleTelemetry,
      scorePct,
      durationSec: 0,
    });
  }

  // إغلاق تلقائي مبني على البرهان: نجاح >= 80% في المحطّة يُغلق أخطاءها المفتوحة
  if (scorePct >= 80) {
    cloreErreursParRemediation({ station });
  }
}

export function enregistrerCartePoche(
  carteId: string,
  serieActuelle = 0,
  points?: number,
): EtatMethodoV3 {
  const precedent = chargerMethodoV3();
  const suivant = marquerCartePochePure(precedent, carteId, serieActuelle, points);
  sauverMethodoV3(suivant);
  verifierClotureStationApresMaj(precedent, suivant, 'poches');
  return suivant;
}

export function enregistrerTourSquelette(
  tourId: string,
  mouleId?: string,
  mouleComplet = false,
  points?: number,
): EtatMethodoV3 {
  const precedent = chargerMethodoV3();
  const suivant = marquerTourSquelettePure(precedent, tourId, mouleId, mouleComplet, points);
  sauverMethodoV3(suivant);
  verifierClotureStationApresMaj(precedent, suivant, 'squelette');
  return suivant;
}

export function enregistrerCopieStylo(copieId: string, points = 0.75): EtatMethodoV3 {
  const precedent = chargerMethodoV3();
  const suivant = marquerCopieStyloPure(precedent, copieId, points);
  sauverMethodoV3(suivant);
  verifierClotureStationApresMaj(precedent, suivant, 'stylo');
  return suivant;
}

export function enregistrerEtapeTexteSchema(etapeId: string, points?: number): EtatMethodoV3 {
  const precedent = chargerMethodoV3();
  const suivant = marquerEtapeTexteSchemaPure(precedent, etapeId, points);
  sauverMethodoV3(suivant);
  verifierClotureStationApresMaj(precedent, suivant, 'texte_schema');
  return suivant;
}

export function enregistrerUtilisationGps(): EtatMethodoV3 {
  const precedent = chargerMethodoV3();
  const suivant: EtatMethodoV3 = {
    ...precedent,
    gpsUtilisations: precedent.gpsUtilisations + 1,
    updatedAt: Date.now(),
  };
  sauverMethodoV3(suivant);
  return suivant;
}

export function enregistrerErreurMethodo(params: {
  id: string;
  uniteId: string;
  competence: CompetenceONEC;
  sourceId: string;
  titre: string;
  detail: string;
  piege?: string;
  questionReessai?: string;
  choixReessai?: readonly string[];
  bonneReponseIndex?: number;
}): void {
  enregistrerErreurBoucle({
    ...params,
    sourceType: 'methodo',
  });
}

export interface ModuleAcademieProgress {
  faits: number;
  total: number;
  termine: boolean;
}

export interface ProgressionAcademie8Min {
  poches: ModuleAcademieProgress;
  squelette: ModuleAcademieProgress;
  styloRouge: ModuleAcademieProgress;
  texteEtSchema: ModuleAcademieProgress;
  faits: number;
  total: number;
  pct: number;
  /** مجموع النقاط الحقيقية المكتسبة عبر المحطّات الأربع */
  pointsReelsTotal: number;
}

export function calculerProgressionAcademie(
  etat: EtatMethodoV3 = chargerMethodoV3(),
): ProgressionAcademie8Min {
  const pochesFaits = Math.min(etat.pochesReussies.length, TOTAL_POCHES);
  const squeletteFaits = Math.min(etat.squeletteToursReussis.length, TOTAL_SQUELETTE);
  const styloFaits = Math.min(etat.styloCopiesCorrigees.length, TOTAL_STYLO_ROUGE);
  const texteSchemaFaits = Math.min(etat.texteEtSchemaEtapes.length, TOTAL_TEXTE_SCHEMA);

  const faits = pochesFaits + squeletteFaits + styloFaits + texteSchemaFaits;
  const total = TOTAL_ACADEMIE;
  const pct = total > 0 ? Math.round((faits / total) * 100) : 0;

  const pointsReelsTotal = Number(
    Object.values(etat.pointsReels)
      .reduce((acc, v) => acc + v, 0)
      .toFixed(2),
  );

  return {
    poches: {
      faits: pochesFaits,
      total: TOTAL_POCHES,
      termine: pochesFaits >= TOTAL_POCHES,
    },
    squelette: {
      faits: squeletteFaits,
      total: TOTAL_SQUELETTE,
      termine: squeletteFaits >= TOTAL_SQUELETTE,
    },
    styloRouge: {
      faits: styloFaits,
      total: TOTAL_STYLO_ROUGE,
      termine: styloFaits >= TOTAL_STYLO_ROUGE,
    },
    texteEtSchema: {
      faits: texteSchemaFaits,
      total: TOTAL_TEXTE_SCHEMA,
      termine: texteSchemaFaits >= TOTAL_TEXTE_SCHEMA,
    },
    faits,
    total,
    pct,
    pointsReelsTotal,
  };
}

export interface StatsMethodoUnifiees {
  faits: number;
  total: number;
  pct: number;
  pointsReelsTotal: number;
  stationsTerminees: number;
  /** عدد الخطوات المحسوبة صحيحة بناءً على النقاط الحقيقية (>= 50% من نقطة العنصر) */
  justesReels: number;
  /** عدد الخطوات التي أُنهيت بـ 0 ن بعد أخطاء متعدّدة (لا تُحسب 100% صحيحة) */
  faussesReels: number;
}

const MAX_PAR_PREFIX: Record<string, number> = {
  'poche:': 0.5,
  'sq:': 1.0,
  'stylo:': 0.75,
  'ts:': 0.5,
};

export function calculerStatsMethodoUnifiees(
  etat: EtatMethodoV3 = chargerMethodoV3(),
): StatsMethodoUnifiees {
  const prog = calculerProgressionAcademie(etat);
  const stationsTerminees =
    (prog.poches.termine ? 1 : 0) +
    (prog.squelette.termine ? 1 : 0) +
    (prog.styloRouge.termine ? 1 : 0) +
    (prog.texteEtSchema.termine ? 1 : 0);

  const entriesPoints = Object.entries(etat.pointsReels);
  let justesReels = 0;
  let faussesReels = 0;
  if (entriesPoints.length > 0) {
    for (const [cle, pts] of entriesPoints) {
      const prefix = Object.keys(MAX_PAR_PREFIX).find((p) => cle.startsWith(p));
      const maxItem = prefix ? MAX_PAR_PREFIX[prefix] : 0.5;
      if (pts >= maxItem * 0.5) {
        justesReels += 1;
      } else {
        faussesReels += 1;
      }
    }
  } else {
    justesReels = prog.faits;
  }

  return {
    faits: prog.faits,
    total: prog.total,
    pct: prog.pct,
    pointsReelsTotal: prog.pointsReelsTotal,
    stationsTerminees,
    justesReels,
    faussesReels,
  };
}
