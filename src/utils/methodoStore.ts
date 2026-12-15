// المخزن الموحّد الوحيد لوحدة «المنهجية» (`kunz_methodo_v3`)
// يجمع تقدّم المحطّات الـ 4 (سرّ الـ 3 جيوب · نفس القالب 3 وحدات · قلم المصحّح الأحمر · النصّ العلمي والمخطّط)
// مع باريم مضادّ للنقرات العشوائية (100% / 50% / 0%) وربط تلقائي بدفتر الأخطاء (`kunz_error_log_v1`).

import {
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from './errorLog';
import { trackTelemetryEvent } from './telemetry';

export const CLE_METHODO_V3 = 'kunz_methodo_v3';
export const EVENT_METHODO_V3_MAJ = 'boussole:methodo-v3-maj';

export const TOTAL_POCHES = 10; // 8 بطاقات تصنيف + 2 بطاقتي اختيار متعدّد بمجهول العدد
export const TOTAL_TOURS_OBJECTIF = 3;
export const TOTAL_COPIES_STYLO = 4;
export const TOTAL_TEXTE_SCHEMA = 4; // جزء أ (2) + جزء ب (2)
export const TOTAL_ACADEMIE =
  TOTAL_POCHES + TOTAL_TOURS_OBJECTIF + TOTAL_COPIES_STYLO + TOTAL_TEXTE_SCHEMA; // 21

/**
 * باريم مضادّ للنقرات العشوائية (Anti-mitraillage):
 * - المحاولة 1 (0 أخطاء سابقة) = 100%
 * - المحاولة 2 (خطأ 1 سابق) = 50%
 * - المحاولة 3 فأكثر (خطآن فأكثر) = 0%
 */
export function calculerRatioEssai(essaisAvantSucces: number): 1 | 0.5 | 0 {
  if (essaisAvantSucces <= 0) return 1;
  if (essaisAvantSucces === 1) return 0.5;
  return 0;
}

export function calculerPointsEssai(pointsMax: number, essaisAvantSucces: number): number {
  const ratio = calculerRatioEssai(essaisAvantSucces);
  return Number((pointsMax * ratio).toFixed(2));
}

export interface EtatMethodoV3 {
  version: 3;
  pochesReussies: string[];
  pochesMeilleurScore: number;
  squeletteToursReussis: string[];
  squeletteMoulesTermines: string[];
  styloCopiesCorrigees: string[];
  styloPointsSauves: number;
  texteEtSchemaEtapes: string[];
  /** النقاط الحقيقية المكتسبة وفق باريم المحاولة (100% / 50% / 0%) حسب معرّف كلّ خطوة */
  pointsReels: Record<string, number>;
  gpsUtilisations: number;
  updatedAt: number;
}

export interface ProgressionAcademie8Min {
  poches: { faits: number; total: number; pct: number; termine: boolean };
  squelette: { faits: number; total: number; toursTotalFaits: number; pct: number; termine: boolean };
  styloRouge: { faits: number; total: number; pct: number; termine: boolean };
  texteEtSchema: { faits: number; total: number; pct: number; termine: boolean };
  faits: number;
  total: number;
  pct: number;
  pointsReelsTotal: number;
}

export interface StatsMethodoUnifiees {
  faits: number;
  total: number;
  pct: number;
}

export function etatMethodoVierge(): EtatMethodoV3 {
  return {
    version: 3,
    pochesReussies: [],
    pochesMeilleurScore: 0,
    squeletteToursReussis: [],
    squeletteMoulesTermines: [],
    styloCopiesCorrigees: [],
    styloPointsSauves: 0,
    texteEtSchemaEtapes: [],
    pointsReels: {},
    gpsUtilisations: 0,
    updatedAt: 0,
  };
}

function uniquePush(liste: readonly string[], item: string): string[] {
  return liste.includes(item) ? [...liste] : [...liste, item];
}

function enregistrerPointReel(
  pointsReels: Record<string, number>,
  cle: string,
  points?: number,
): Record<string, number> {
  if (points === undefined || !Number.isFinite(points)) return { ...pointsReels };
  if (cle in pointsReels) return { ...pointsReels };
  return { ...pointsReels, [cle]: Number(Math.max(0, points).toFixed(2)) };
}

function storageDispo(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function emettreMaj(): void {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_METHODO_V3_MAJ));
    }
  } catch {
    // بيئة اختبار بدون نافذة
  }
}

export function chargerMethodoV3(
  storage?: Pick<Storage, 'getItem'> | null,
): EtatMethodoV3 {
  const st = storage ?? storageDispo();
  if (!st) return etatMethodoVierge();
  try {
    const brut = st.getItem(CLE_METHODO_V3);
    if (!brut) return etatMethodoVierge();
    const p = JSON.parse(brut) as Partial<EtatMethodoV3>;
    if (!p || typeof p !== 'object') return etatMethodoVierge();
    const pointsReels: Record<string, number> = {};
    if (p.pointsReels && typeof p.pointsReels === 'object') {
      for (const [k, v] of Object.entries(p.pointsReels)) {
        if (typeof v === 'number' && Number.isFinite(v)) pointsReels[k] = v;
      }
    }
    return {
      version: 3,
      pochesReussies: Array.isArray(p.pochesReussies) ? p.pochesReussies.filter((x) => typeof x === 'string') : [],
      pochesMeilleurScore: typeof p.pochesMeilleurScore === 'number' ? p.pochesMeilleurScore : 0,
      squeletteToursReussis: Array.isArray(p.squeletteToursReussis)
        ? p.squeletteToursReussis.filter((x) => typeof x === 'string')
        : [],
      squeletteMoulesTermines: Array.isArray(p.squeletteMoulesTermines)
        ? p.squeletteMoulesTermines.filter((x) => typeof x === 'string')
        : [],
      styloCopiesCorrigees: Array.isArray(p.styloCopiesCorrigees)
        ? p.styloCopiesCorrigees.filter((x) => typeof x === 'string')
        : [],
      styloPointsSauves: typeof p.styloPointsSauves === 'number' ? p.styloPointsSauves : 0,
      texteEtSchemaEtapes: Array.isArray(p.texteEtSchemaEtapes)
        ? p.texteEtSchemaEtapes.filter((x) => typeof x === 'string')
        : [],
      pointsReels,
      gpsUtilisations: typeof p.gpsUtilisations === 'number' ? p.gpsUtilisations : 0,
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : 0,
    };
  } catch {
    return etatMethodoVierge();
  }
}

export function sauvegarderMethodoV3(etat: EtatMethodoV3): void {
  const st = storageDispo();
  if (!st) return;
  try {
    st.setItem(CLE_METHODO_V3, JSON.stringify({ ...etat, updatedAt: Date.now() }));
    emettreMaj();
  } catch {
    // مساحة تخزين ممتلئة
  }
}

export function calculerProgressionAcademie(etat: EtatMethodoV3): ProgressionAcademie8Min {
  const pFaits = Math.min(TOTAL_POCHES, etat.pochesReussies.length);
  const sToursBruts = etat.squeletteToursReussis.length;
  const sFaits = Math.min(TOTAL_TOURS_OBJECTIF, sToursBruts);
  const srFaits = Math.min(TOTAL_COPIES_STYLO, etat.styloCopiesCorrigees.length);
  const tsFaits = Math.min(TOTAL_TEXTE_SCHEMA, etat.texteEtSchemaEtapes.length);

  const faits = pFaits + sFaits + srFaits + tsFaits;
  const pct = Math.min(100, Math.round((faits / TOTAL_ACADEMIE) * 100));
  const pointsReelsTotal = Number(
    Object.values(etat.pointsReels)
      .reduce((acc, v) => acc + v, 0)
      .toFixed(2),
  );

  return {
    poches: {
      faits: pFaits,
      total: TOTAL_POCHES,
      pct: Math.round((pFaits / TOTAL_POCHES) * 100),
      termine: pFaits >= TOTAL_POCHES,
    },
    squelette: {
      faits: sFaits,
      total: TOTAL_TOURS_OBJECTIF,
      toursTotalFaits: sToursBruts,
      pct: Math.round((sFaits / TOTAL_TOURS_OBJECTIF) * 100),
      termine: sFaits >= TOTAL_TOURS_OBJECTIF,
    },
    styloRouge: {
      faits: srFaits,
      total: TOTAL_COPIES_STYLO,
      pct: Math.round((srFaits / TOTAL_COPIES_STYLO) * 100),
      termine: srFaits >= TOTAL_COPIES_STYLO,
    },
    texteEtSchema: {
      faits: tsFaits,
      total: TOTAL_TEXTE_SCHEMA,
      pct: Math.round((tsFaits / TOTAL_TEXTE_SCHEMA) * 100),
      termine: tsFaits >= TOTAL_TEXTE_SCHEMA,
    },
    faits,
    total: TOTAL_ACADEMIE,
    pct,
    pointsReelsTotal,
  };
}

/** دالة نقية لتسجيل تقدّم بطاقة من «سرّ الـ 3 جيوب». */
export function marquerCartePochePure(
  etat: EtatMethodoV3,
  carteId: string,
  scoreSession?: number,
  pointsReel?: number,
): EtatMethodoV3 {
  const pochesReussies = uniquePush(etat.pochesReussies, carteId);
  const pochesMeilleurScore =
    scoreSession !== undefined
      ? Math.max(etat.pochesMeilleurScore, scoreSession)
      : etat.pochesMeilleurScore;
  const pointsReels = enregistrerPointReel(etat.pointsReels, `poche:${carteId}`, pointsReel);
  return { ...etat, pochesReussies, pochesMeilleurScore, pointsReels, updatedAt: Date.now() };
}

function notifierCompletionStationSiNouvelle(
  moduleId: 'poches' | 'squelette' | 'styloRouge' | 'texteEtSchema',
  avant: EtatMethodoV3,
  apres: EtatMethodoV3,
): void {
  const progAvant = calculerProgressionAcademie(avant);
  const progApres = calculerProgressionAcademie(apres);
  if (progAvant[moduleId].termine || !progApres[moduleId].termine) return;

  const prefixes: Record<typeof moduleId, { prefix: string; maxPts: number }> = {
    poches: { prefix: 'poche:', maxPts: TOTAL_POCHES },
    squelette: { prefix: 'squelette:', maxPts: TOTAL_TOURS_OBJECTIF },
    styloRouge: { prefix: 'stylo:', maxPts: TOTAL_COPIES_STYLO * 0.75 },
    texteEtSchema: { prefix: 'ts:', maxPts: TOTAL_TEXTE_SCHEMA },
  };
  const meta = prefixes[moduleId];
  const ptsModule = Object.entries(apres.pointsReels)
    .filter(([k]) => k.startsWith(meta.prefix))
    .reduce((acc, [, v]) => acc + v, 0);
  const scorePct =
    meta.maxPts > 0
      ? Math.max(0, Math.min(100, Math.round((ptsModule / meta.maxPts) * 100)))
      : 100;
  const durationSec =
    avant.updatedAt > 0
      ? Math.max(0, Math.min(3600, Math.round((Date.now() - avant.updatedAt) / 1000)))
      : 0;
  trackTelemetryEvent('methodo_complete', { moduleId, scorePct, durationSec });
}

export function enregistrerCartePoche(
  carteId: string,
  scoreSession?: number,
  pointsReel?: number,
): EtatMethodoV3 {
  const avant = chargerMethodoV3();
  const maj = marquerCartePochePure(avant, carteId, scoreSession, pointsReel);
  sauvegarderMethodoV3(maj);
  notifierCompletionStationSiNouvelle('poches', avant, maj);
  return maj;
}

/** دالة نقية لتسجيل جولة ناجحة في «نفس القالب · 3 وحدات». */
export function marquerTourSquelettePure(
  etat: EtatMethodoV3,
  tourId: string,
  mouleId?: string,
  mouleTermine?: boolean,
  pointsReel?: number,
): EtatMethodoV3 {
  const squeletteToursReussis = uniquePush(etat.squeletteToursReussis, tourId);
  const squeletteMoulesTermines =
    mouleId && mouleTermine
      ? uniquePush(etat.squeletteMoulesTermines, mouleId)
      : [...etat.squeletteMoulesTermines];
  const pointsReels = enregistrerPointReel(etat.pointsReels, `squelette:${tourId}`, pointsReel);
  return {
    ...etat,
    squeletteToursReussis,
    squeletteMoulesTermines,
    pointsReels,
    updatedAt: Date.now(),
  };
}

export function enregistrerTourSquelette(
  tourId: string,
  mouleId?: string,
  mouleTermine?: boolean,
  pointsReel?: number,
): EtatMethodoV3 {
  const avant = chargerMethodoV3();
  const maj = marquerTourSquelettePure(avant, tourId, mouleId, mouleTermine, pointsReel);
  sauvegarderMethodoV3(maj);
  notifierCompletionStationSiNouvelle('squelette', avant, maj);
  return maj;
}

/** دالة نقية لتسجيل نسخة مُصحَّحة في «قلم المصحّح الأحمر». */
export function marquerCopieStyloPure(
  etat: EtatMethodoV3,
  copieId: string,
  pointsAjoutes = 0.75,
): EtatMethodoV3 {
  const deja = etat.styloCopiesCorrigees.includes(copieId);
  const styloCopiesCorrigees = uniquePush(etat.styloCopiesCorrigees, copieId);
  const styloPointsSauves = deja
    ? etat.styloPointsSauves
    : Number((etat.styloPointsSauves + pointsAjoutes).toFixed(2));
  const pointsReels = enregistrerPointReel(etat.pointsReels, `stylo:${copieId}`, pointsAjoutes);
  return {
    ...etat,
    styloCopiesCorrigees,
    styloPointsSauves,
    pointsReels,
    updatedAt: Date.now(),
  };
}

export function enregistrerCopieStylo(copieId: string, pointsAjoutes = 0.75): EtatMethodoV3 {
  const avant = chargerMethodoV3();
  const maj = marquerCopieStyloPure(avant, copieId, pointsAjoutes);
  sauvegarderMethodoV3(maj);
  notifierCompletionStationSiNouvelle('styloRouge', avant, maj);
  return maj;
}

/** دالة نقية لتسجيل خطوة مكتملة في «سرّ النصّ العلمي والمخطّط». */
export function marquerEtapeTexteSchemaPure(
  etat: EtatMethodoV3,
  etapeId: string,
  pointsReel?: number,
): EtatMethodoV3 {
  const texteEtSchemaEtapes = uniquePush(etat.texteEtSchemaEtapes, etapeId);
  const pointsReels = enregistrerPointReel(etat.pointsReels, `ts:${etapeId}`, pointsReel);
  return {
    ...etat,
    texteEtSchemaEtapes,
    pointsReels,
    updatedAt: Date.now(),
  };
}

export function enregistrerEtapeTexteSchema(etapeId: string, pointsReel?: number): EtatMethodoV3 {
  const avant = chargerMethodoV3();
  const maj = marquerEtapeTexteSchemaPure(avant, etapeId, pointsReel);
  sauvegarderMethodoV3(maj);
  notifierCompletionStationSiNouvelle('texteEtSchema', avant, maj);
  return maj;
}

export function enregistrerUtilisationGps(): EtatMethodoV3 {
  const cur = chargerMethodoV3();
  const maj: EtatMethodoV3 = {
    ...cur,
    gpsUtilisations: cur.gpsUtilisations + 1,
    updatedAt: Date.now(),
  };
  sauvegarderMethodoV3(maj);
  return maj;
}

/** جسر موحّد لتسجيل أخطاء المنهجية داخل `kunz_error_log_v1` لتظهر في «مستواي» و«اليوم». */
export function enregistrerErreurMethodo(params: {
  id: string;
  uniteId: string;
  competence: CompetenceONEC;
  sourceId: string;
  titre: string;
  detail: string;
  piege?: string;
}): void {
  enregistrerErreurBoucle({
    id: params.id,
    uniteId: params.uniteId,
    competence: params.competence,
    sourceType: 'methodo',
    sourceId: params.sourceId,
    titre: params.titre,
    detail: params.detail,
    piege: params.piege,
  });
}

/** واجهة متوافقة مع «ملفّي» و«شجرة التحليل» تقرأ مباشرةً من `kunz_methodo_v3`. */
export function calculerStatsMethodoUnifiees(): StatsMethodoUnifiees {
  const prog = calculerProgressionAcademie(chargerMethodoV3());
  return {
    faits: prog.faits,
    total: prog.total,
    pct: prog.pct,
  };
}
