// src/utils/invitationMoustakchif.ts
// محرّك القرار الحتمي الموحّد (« بوصلة التوجيه »).
// يطبّق القواعد الصارمة الأربع في تمريرة واحدة دون أي ذكاء اصطناعي خارجي أو ضجيج:
//   1. بوابات الصمت الأربع (`return null`): FocusShell/جلسة نشطة، الليل (22h–07h)، هدنة 6 ساعات بعد «لاحقًا»، أو عمل نوعي مُنجَز اليوم.
//   2. التصعيد ضدّ الإزعاج: 3 تجاهلات لنفس الدافع → بطاقة إجراء مصغّر 60 ثانية؛ إخفاق رابع → تقاعد نهائي.
//   3. التوجيه الأولوي من أول خطأ حرج:
//        الأولوية 1: العودة بعد غياب ≥ يومين → قاعدة الدقيقتين (بطاقة استئناف واحدة).
//        الأولوية 2: أول خطأ مسجّل في `kunz_error_log_v1` → توجيه آلي نحو محطّة المنهجية (01..04) أو درس الوحدة الدقيق.
//        الأولوية 3: التقدّم الطبيعي (محطّات المنهجية < 100% ← المحطّة التالية؛ وإلا الوحدة الأعلى استعجالًا ← حلقة الباك المناسبة).

import { UNITES, UNITE_PAR_ID, titreLecon } from '../data/programme';
import { QCM_LECONS } from '../data/qcmLecons';
import {
  resoudreCibleCompetenceONEC,
  type CibleBoussole as CibleBoussoleBase,
} from '../engine/coach/routageCompetences';
import type { Etat } from '../types';
import {
  INDEX_EPISODES_BAC,
  type EtatEleve,
  type StationMethodoId,
} from './etatEleve';
import type { CompetenceONEC, ErrorLogEntry } from './errorLog';
import {
  chargerPrescriptions,
  estSousSilenceIgnore,
  etatEscaladeMotif,
  type MotifInvitation,
} from './prescriptions';
import type { StorageLike } from './profilErreurs';

export const HEURE_DEBUT_NUIT = 22;
export const HEURE_FIN_NUIT = 7;

export const META_STATIONS_METHODO: Record<
  StationMethodoId,
  { num: string; titre: string; duree: string; promesseCourte: string }
> = {
  poches: {
    num: '01',
    titre: 'اقرأ التعليمة',
    duree: '2 د',
    promesseCourte: 'فكّ أفعال التعليمة واختر حركة الكتابة الصحيحة.',
  },
  squelette: {
    num: '02',
    titre: 'حلّل المنحنى بيدك',
    duree: '2 د',
    promesseCourte: 'حدّد نقطة التحوّل واكتب جملة تحليل دقيقة بوحدتها.',
  },
  stylo: {
    num: '03',
    titre: 'اربط واستدلّ',
    duree: '3 د',
    promesseCourte: 'اقرأ (أ) ثمّ (ب) ثمّ اربط بينهما دون قفز.',
  },
  texte_schema: {
    num: '04',
    titre: 'النصّ العلمي، المخطّط وعين المصحّح',
    duree: '3 د',
    promesseCourte: 'ابنِ نصًّا علميًّا ومخطّطًا تحصيليًّا، ثمّ دقّق كالمصحّح.',
  },
};

export type CibleBoussole =
  | Extract<CibleBoussoleBase, { kind: 'methodo' }>
  | { kind: 'lecon'; lessonId: string; uniteId: string; titreLecon: string }
  | { kind: 'bac'; sujetId: string; exoNum: 1 | 2 | 3; uniteId: string; labelBac: string }
  | { kind: 'unite'; uniteId: string; titreUnite: string };

export interface RecommandationBoussole {
  motif: MotifInvitation;
  etapeEscalade: 1 | 2 | 3;
  microAction60s: boolean;
  /** شارة علوية قصيرة (مثل «الخطوة التالية» أو «بطاقة 60 ثانية»). */
  eyebrow: string;
  /** مدّة موجزة (مثل «دقيقتان» أو «60 ثا»). */
  badgeDuree: string;
  /** عنوان واضح موجز (≤ 8 كلمات). */
  titre: string;
  /** سبب واحد صريح ومقاس (≤ 14 كلمة). */
  corps: string;
  /** نصّ زرّ الإجراء الأخضر المباشر (≤ 5 كلمات). */
  libelleCta: string;
  /** مفتاح فريد للهدف لمنع تكرار التوصية. */
  cibleCle: string;
  /** الهدف الدقيق القابل للفتح بضغطة واحدة. */
  cible: CibleBoussole;
  /** خطأ مرتبط عند وجوده (للتتبّع والوضوح). */
  erreurId?: string;
}

export type InvitationMoustakchif = RecommandationBoussole;

export interface OptionsInvitation {
  /** true داخل أي `<FocusShell>` (الباك، المنهجية، درس نشط، اختبار، إلخ) ← صمت تام. */
  enSessionActive: boolean;
  /** true عند فتح القاموس/نافذة حوارية. */
  glossaireOuvert?: boolean;
  maintenantMs?: number;
  storage?: StorageLike | null;
  /** تجاوز اختياري للتحقّق في الاختبارات (لا يُستخدم لتجاوز صمت الجلسة). */
  etatBrut?: Etat;
}

export function estHeureNuit(heureLocale: number): boolean {
  return heureLocale >= HEURE_DEBUT_NUIT || heureLocale < HEURE_FIN_NUIT;
}

export function cleCibleBoussole(cible: CibleBoussole): string {
  switch (cible.kind) {
    case 'methodo':
      return `methodo:${cible.station}`;
    case 'lecon':
      return `lecon:${cible.lessonId}`;
    case 'bac':
      return `bac:${cible.sujetId}:e${cible.exoNum}`;
    case 'unite':
      return `unite:${cible.uniteId}`;
  }
}

/**
 * يبحث عن أفضل حلقة باك رسمية تطابق وحدة معيّنة (يفضّل مواضيع 2026 المجانية أولًا).
 * يُعيد `null` للوحدات التي لا تملك حلقة باك مبرمجة (مثل وحدات الجيولوجيا u8..u11)
 * حتى لا يحدث أبدًا تحويل صامت نحو تمرين خارج الوحدة.
 */
export function trouverEpisodeBacPourUnite(uniteId: string): {
  sujetId: string;
  exoNum: 1 | 2 | 3;
  uniteId: string;
  labelBac: string;
} | null {
  const exact = INDEX_EPISODES_BAC.find((e) => e.unites.includes(uniteId));
  if (!exact) return null;
  return {
    sujetId: exact.sujetId,
    exoNum: exact.exoNum,
    uniteId,
    labelBac: exact.label,
  };
}

/**
 * يختار الدرس الدقيق داخل وحدة معيّنة (يعطي الأولوية للدرس غير المنجز أو الدرس المذكور في sourceId).
 */
function trouverLeconUnite(
  uniteId: string,
  sourceId?: string,
  etat?: Etat,
): { lessonId: string; uniteId: string; titreLecon: string } {
  if (sourceId) {
    const uniteContenant = UNITES.find((u) => u.lessonIds.includes(sourceId));
    if (uniteContenant) {
      return {
        lessonId: sourceId,
        uniteId: uniteContenant.id,
        titreLecon: titreLecon(sourceId),
      };
    }
  }
  const u = UNITE_PAR_ID[uniteId] ?? UNITE_PAR_ID.u1;
  const lessonId =
    (etat
      ? u.lessonIds.find((lid) => etat.progression[lid]?.statut !== 'terminee')
      : undefined) ??
    u.lessonIds[0] ??
    UNITES[0].lessonIds[0];
  return {
    lessonId,
    uniteId: u.id,
    titreLecon: titreLecon(lessonId),
  };
}

/**
 * يربط أي خطأ واحد في `kunz_error_log_v1` بهدفه الإصلاحي الدقيق عبر جدول التوجيه الموحّد `ROUTAGE_COMPETENCE_ONEC`:
 *   • خطأ مفهوم بيولوجي في وحدة (`sourceType === 'unite'`) → الدرس الدقيق للوحدة في «الوحدات».
 *   • `consigne` → المحطّة 01 (`سرّ الـ 3 جيوب`).
 *   • `documents` → المحطّة 02 (`نفس القالب · 3 وحدات` · قالب تحليل وثيقة).
 *   • `demarche` → المحطّة 02 (قالب مهمّة مركّبة / مصادقة) أو باك `2026-1 ت3` إذا كانت المحطّة 02 >= 80%
 *                  (وتوجيه أخطاء الصياغة والكلمات الممنوعة إلى المحطّة 03 `قلم المصحّح الأحمر`).
 *   • `texte` → المحطّة 04 (`سرّ النصّ العلمي والمخطّط`).
 */
export function ciblerReparationErreur(
  err: Pick<ErrorLogEntry, 'uniteId' | 'competence' | 'sourceType' | 'sourceId' | 'titre' | 'detail' | 'piege'> & {
    id?: string;
  },
  etat?: Etat,
  scoreStation2Pct?: number | null,
): {
  cible: CibleBoussole;
  titre: string;
  corps: string;
  libelleCta: string;
  badgeDuree: string;
} {
  if (err.sourceType === 'unite') {
    const lecon = trouverLeconUnite(err.uniteId, err.sourceId, etat);
    const u = UNITE_PAR_ID[lecon.uniteId];
    return {
      cible: { kind: 'lecon', ...lecon },
      titre: `أصلح مفهوم ${u?.titre ?? lecon.titreLecon}`,
      corps: `ثبّت درس «${lecon.titreLecon}» لتجاوز الخطأ المسجّل.`,
      libelleCta: 'افتح الدرس الآن',
      badgeDuree: '5 د',
    };
  }

  const res = resoudreCibleCompetenceONEC({
    competence: err.competence,
    uniteId: err.uniteId,
    sourceType: err.sourceType,
    sourceId: err.sourceId,
    errorId: err.id,
    titre: err.titre,
    detail: err.detail,
    piege: err.piege,
    etat,
    scoreStation2Pct,
  });

  if (res.cible.kind === 'bac') {
    return {
      cible: res.cible,
      titre: 'طبّق الاستدلال في باك 2026 ت3',
      corps: 'أتممت المحطّة 02 بنجاح — ثبّت المسعى العلمي في التمرين 3.',
      libelleCta: res.libelleCta,
      badgeDuree: '5 د',
    };
  }

  if (res.cible.kind === 'methodo') {
    const meta = META_STATIONS_METHODO[res.cible.station];
    return {
      cible: res.cible,
      titre: `أصلح الخطأ في محطّة ${meta.num}`,
      corps: `${meta.titre}: ${meta.promesseCourte}`,
      libelleCta: `افتح محطّة ${meta.num}`,
      badgeDuree: meta.duree,
    };
  }

  const lecon = trouverLeconUnite(err.uniteId, err.sourceId, etat);
  return {
    cible: { kind: 'lecon', ...lecon },
    titre: `أصلح مفهوم ${lecon.titreLecon}`,
    corps: `ثبّت درس «${lecon.titreLecon}» لتجاوز الخطأ المسجّل.`,
    libelleCta: 'افتح الدرس الآن',
    badgeDuree: '5 د',
  };
}

/**
 * يختار رابط إصلاح واحد ذكي لشاشة حصيلة نهاية حلقة الباك (`sousPhase === 'bilan'`).
 * يُعيد `null` إن كانت العلامة كاملة بلا أخطاء.
 */
export function reparationBilanEpisodeBac(params: {
  uniteId: string;
  competenceDominante: CompetenceONEC | 'notion_unite';
  noteObtenue: number;
  bareme: number;
  etat?: Etat;
  scoreStation2Pct?: number | null;
}): {
  cible: CibleBoussole;
  titre: string;
  libelleCta: string;
} | null {
  const { uniteId, competenceDominante, noteObtenue, bareme, etat, scoreStation2Pct } = params;
  if (bareme > 0 && noteObtenue >= bareme) return null;

  if (competenceDominante === 'notion_unite') {
    const lecon = trouverLeconUnite(uniteId, undefined, etat);
    return {
      cible: { kind: 'lecon', ...lecon },
      titre: `أكثر نقطة كلّفتك في التمرين: مراجعة «${lecon.titreLecon}»`,
      libelleCta: 'راجع الدرس الآن',
    };
  }

  const res = resoudreCibleCompetenceONEC({
    competence: competenceDominante,
    uniteId,
    etat,
    scoreStation2Pct,
  });

  if (res.cible.kind === 'bac') {
    return {
      cible: res.cible,
      titre: `طبّق المسعى العلمي الآن في ${res.cible.labelBac}`,
      libelleCta: res.libelleCta,
    };
  }

  if (res.cible.kind === 'methodo') {
    const meta = META_STATIONS_METHODO[res.cible.station];
    return {
      cible: res.cible,
      titre: `أصلح الخطأ الأكبر في محطّة ${meta.num}: ${meta.titre}`,
      libelleCta: `تدرّب في محطّة ${meta.num}`,
    };
  }

  const lecon = trouverLeconUnite(uniteId, undefined, etat);
  return {
    cible: { kind: 'lecon', ...lecon },
    titre: `راجع «${lecon.titreLecon}»`,
    libelleCta: 'راجع الدرس الآن',
  };
}

function construireRecommandation(
  etatEleve: EtatEleve,
  motif: MotifInvitation,
  etapeEscalade: 1 | 2 | 3,
  microAction60s: boolean,
  etatBrut?: Etat,
): RecommandationBoussole | null {
  const eyebrow = microAction60s ? 'إجراء 60 ثانية' : 'الخطوة التالية';

  // الأولوية 1 — العودة بعد غياب ≥ يومين: قاعدة الدقيقتين (بطاقة استئناف واحدة فقط)
  if (motif === 'reprise_2_jours') {
    const station = etatEleve.methodo.prochaineStation;
    const cible: CibleBoussole = station
      ? {
          kind: 'methodo',
          station,
          titreStation: META_STATIONS_METHODO[station].titre,
        }
      : {
          kind: 'lecon',
          ...trouverLeconUnite(etatEleve.unitePrioritaire.uniteId, undefined, etatBrut),
        };
    return {
      motif,
      etapeEscalade,
      microAction60s,
      eyebrow,
      badgeDuree: microAction60s ? '60 ثا' : 'دقيقتان',
      titre: microAction60s ? 'بطاقة واحدة للعودة في 60 ثانية' : 'عودة خفيفة بدقيقتين فقط',
      corps:
        cible.kind === 'methodo'
          ? `افتح محطّة ${META_STATIONS_METHODO[cible.station].num} «${cible.titreStation}» لكسر التوقّف.`
          : `ابدأ بخطوة قصيرة في درس «${cible.titreLecon}».`,
      libelleCta: microAction60s ? 'بطاقة 60 ثانية' : 'ابدأ الدقيقتين',
      cibleCle: cleCibleBoussole(cible),
      cible,
    };
  }

  // الأولوية 2 — أول خطأ حرج مسجّل في `kunz_error_log_v1`
  if (motif === 'fuite_erreur') {
    const err = etatEleve.erreursActivesLog[0];
    if (!err) return null;
    const rep = ciblerReparationErreur(err, etatBrut);
    return {
      motif,
      etapeEscalade,
      microAction60s,
      eyebrow,
      badgeDuree: microAction60s ? '60 ثا' : rep.badgeDuree,
      titre: microAction60s ? 'أصلح الخطأ المسجّل في 60 ثانية' : rep.titre,
      corps: microAction60s
        ? `خطوة سريعة لإغلاق الخطأ: ${err.titre}.`
        : rep.corps,
      libelleCta: microAction60s ? 'أصلحه الآن' : rep.libelleCta,
      cibleCle: cleCibleBoussole(rep.cible),
      cible: rep.cible,
      erreurId: err.id,
    };
  }

  // الأولوية 3أ — محطّات المنهجية < 100% ← المحطّة التالية غير المكتملة
  if (motif === 'station_methodo') {
    const station = etatEleve.methodo.prochaineStation;
    if (!station) return null;
    const meta = META_STATIONS_METHODO[station];
    const cible: CibleBoussole = {
      kind: 'methodo',
      station,
      titreStation: meta.titre,
    };
    return {
      motif,
      etapeEscalade,
      microAction60s,
      eyebrow,
      badgeDuree: microAction60s ? '60 ثا' : meta.duree,
      titre: microAction60s
        ? `دقيقة واحدة في محطّة ${meta.num}`
        : `محطّة ${meta.num} · ${meta.titre}`,
      corps: microAction60s
        ? `جرّب بطاقة واحدة فقط من «${meta.titre}».`
        : meta.promesseCourte,
      libelleCta: `ابدأ محطّة ${meta.num}`,
      cibleCle: cleCibleBoussole(cible),
      cible,
    };
  }

  // الأولوية 3ب — المنهجية مكتملة ← حلقة الباك الموافقة للوحدة الأعلى استعجالًا
  // إن لم تملك الوحدة حلقة باك (مثل الجيولوجيا u8..u11)، يوجّه مباشرةً إلى درس/اختبار نفس الوحدة في «الوحدات».
  if (motif === 'epreuve_bac') {
    const uPrio = etatEleve.unitePrioritaire;
    const ep = trouverEpisodeBacPourUnite(uPrio.uniteId);
    if (!ep) {
      const lecon = trouverLeconUnite(uPrio.uniteId, undefined, etatBrut);
      const cible: CibleBoussole = { kind: 'lecon', ...lecon };
      return {
        motif: 'unite_prioritaire',
        etapeEscalade,
        microAction60s,
        eyebrow,
        badgeDuree: microAction60s ? '60 ثا' : '5 د',
        titre: `أولويتك الآن · ${uPrio.titre}`,
        corps: `ابدأ بدرس «${lecon.titreLecon}» لتثبيت هذه الوحدة.`,
        libelleCta: 'افتح الدرس الآن',
        cibleCle: cleCibleBoussole(cible),
        cible,
      };
    }
    const cible: CibleBoussole = { kind: 'bac', ...ep };
    return {
      motif,
      etapeEscalade,
      microAction60s,
      eyebrow,
      badgeDuree: microAction60s ? '60 ثا' : '5 د',
      titre: microAction60s
        ? `تمرين سريع في ${uPrio.titre}`
        : `تطبيق باك · ${uPrio.titre}`,
      corps: `الأولوية الآن (${uPrio.libelleStatut}): ${ep.labelBac}.`,
      libelleCta: 'افتح تمرين الباك',
      cibleCle: cleCibleBoussole(cible),
      cible,
    };
  }

  // احتياط منظّم — فتح الدرس الأول غير المكتمل للوحدة ذات الأولوية
  const uPrio = etatEleve.unitePrioritaire;
  const lecon = trouverLeconUnite(uPrio.uniteId, undefined, etatBrut);
  const cible: CibleBoussole = { kind: 'lecon', ...lecon };
  return {
    motif: 'unite_prioritaire',
    etapeEscalade,
    microAction60s,
    eyebrow,
    badgeDuree: microAction60s ? '60 ثا' : '5 د',
    titre: `أولويتك الآن · ${uPrio.titre}`,
    corps: `ابدأ بدرس «${lecon.titreLecon}» لرفع جاهزية الوحدة.`,
    libelleCta: 'افتح الدرس الآن',
    cibleCle: cleCibleBoussole(cible),
    cible,
  };
}

/**
 * محرّك القرار الحتمي الموحّد لبطاقة «اليوم».
 * يُعيد `null` فورًا عند تفعيل أي بوابة من بوابات الصمت الأربع.
 */
export function invitationDuMoment(
  etatEleve: EtatEleve,
  options: OptionsInvitation,
): RecommandationBoussole | null {
  const maintenantMs = options.maintenantMs ?? Date.now();

  // ── بوابات الصمت الأربع (صمت مطلق) ──
  // 1) داخل جلسة `<FocusShell>` أو نافذة نشطة
  if (options.enSessionActive || options.glossaireOuvert) return null;
  // 2) ساعات الليل (22h → 07h)
  if (estHeureNuit(etatEleve.heureLocale)) return null;
  // 3) هدنة 6 ساعات بعد إغلاق يدوي («لاحقًا»)
  if (estSousSilenceIgnore(maintenantMs, options.storage)) return null;
  // 4) عمل نوعي مُقاس أُنجز اليوم فعلًا (`serieux === true`)
  if (etatEleve.aTravailleAujourdhui || etatEleve.serieux) return null;

  const reg = chargerPrescriptions(maintenantMs, options.storage);

  // ترتيب الأولويات الصارم
  const candidats: MotifInvitation[] = [];

  // الأولوية 1: عودة بعد غياب ≥ يومين (بشرط وجود نشاط سابق)
  if (etatEleve.joursSansTravail >= 2) {
    candidats.push('reprise_2_jours');
  }

  // الأولوية 2: أول خطأ مسجّل في `kunz_error_log_v1` (من الخطأ رقم 1 دون انتظار تكرار)
  if (etatEleve.erreursActivesLog.length >= 1) {
    candidats.push('fuite_erreur');
  }

  // الأولوية 3: التقدّم الطبيعي
  if (etatEleve.methodo.pct < 100 && etatEleve.methodo.prochaineStation) {
    candidats.push('station_methodo');
  } else {
    candidats.push('epreuve_bac');
    candidats.push('unite_prioritaire');
  }

  for (const motif of candidats) {
    const esc = etatEscaladeMotif(reg, motif);
    if (esc.retire) continue; // تقاعد نهائي بعد الإخفاق الرابع
    const rec = construireRecommandation(
      etatEleve,
      motif,
      esc.etapeEscalade,
      esc.microAction60s,
      options.etatBrut,
    );
    if (rec) return rec;
  }

  return null;
}

/**
 * يُعيد الأولوية رقم 1 مباشرةً لزرّ «أصلح نقطة الضعف الآن ←» في شاشة «مستواي»
 * (عندما يضغط التلميذ طوعًا، دون التقيّد ببوابات الصمت التلقائية).
 */
export function recommandationPrioritaireDirecte(
  etatEleve: EtatEleve,
  etatBrut?: Etat,
): RecommandationBoussole {
  if (etatEleve.erreursActivesLog.length >= 1) {
    const rec = construireRecommandation(etatEleve, 'fuite_erreur', 1, false, etatBrut);
    if (rec) return rec;
  }
  if (etatEleve.methodo.pct < 100 && etatEleve.methodo.prochaineStation) {
    const rec = construireRecommandation(etatEleve, 'station_methodo', 1, false, etatBrut);
    if (rec) return rec;
  }
  return (
    construireRecommandation(etatEleve, 'epreuve_bac', 1, false, etatBrut) ??
    construireRecommandation(etatEleve, 'unite_prioritaire', 1, false, etatBrut)!
  );
}

// ───────────── أسئلة التذكّر الثلاثة (تبقى متاحة عند طلبها الصريح في المنهجية) ─────────────

export interface QuestionRappelTrois {
  lessonId: string;
  titreLeconAr: string;
  question: string;
  options: string[];
  indexCorrect: number;
  explication: string;
}

export function tirerTroisQuestionsRappel(
  etat: Etat,
  dateJour = new Date().toISOString().slice(0, 10),
  seed = 0,
): QuestionRappelTrois[] {
  const toutesLeconsIds = UNITES.flatMap((u) => u.lessonIds);
  const candidats: { lessonId: string; priorite: number }[] = [];

  for (const lid of toutesLeconsIds) {
    const p = etat.progression[lid];
    const qcm = QCM_LECONS[lid];
    if (!qcm?.rappel) continue;
    if (p?.statut === 'terminee') {
      const due = Boolean(p.prochaineRevision && p.prochaineRevision <= dateJour);
      candidats.push({ lessonId: lid, priorite: due ? 0 : 1 });
    } else if (p) {
      candidats.push({ lessonId: lid, priorite: 2 });
    }
  }
  if (candidats.length < 3) {
    for (const lid of toutesLeconsIds) {
      if (candidats.some((c) => c.lessonId === lid)) continue;
      if (QCM_LECONS[lid]?.rappel) {
        candidats.push({ lessonId: lid, priorite: 3 });
      }
      if (candidats.length >= 6) break;
    }
  }

  candidats.sort((a, b) => a.priorite - b.priorite);
  const baseSeed =
    dateJour.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + seed * 17;
  const resultat: QuestionRappelTrois[] = [];

  for (let i = 0; i < candidats.length && resultat.length < 3; i++) {
    const c = candidats[(i + seed) % candidats.length];
    if (resultat.some((r) => r.lessonId === c.lessonId)) continue;
    const bloc = QCM_LECONS[c.lessonId];
    if (!bloc?.rappel) continue;
    const item = (baseSeed + i) % 2 === 0 ? bloc.rappel : bloc.synthese ?? bloc.rappel;
    const n = item.options.length;
    if (n === 0) continue;
    const shift = n > 1 ? ((baseSeed + i) % (n - 1)) + 1 : 0;
    const options = item.options.map((_, idx) => item.options[(idx + shift) % n]);
    const indexCorrect = (n - shift) % n;
    resultat.push({
      lessonId: c.lessonId,
      titreLeconAr: titreLecon(c.lessonId),
      question: item.question,
      options,
      indexCorrect,
      explication: item.explication,
    });
  }

  return resultat;
}

export function bilanDuRappelAr(bonnes: number, total: number): {
  titreAr: string;
  messageAr: string;
} {
  if (bonnes === total) {
    return {
      titreAr: `${bonnes} من ${total} — ذاكرة حاضرة`,
      messageAr: 'إحماء ناجح، يمكنك الانتقال مباشرة إلى التدريب.',
    };
  }
  if (bonnes >= 1) {
    return {
      titreAr: `${bonnes} من ${total} — نقطة تحتاج تثبيتًا`,
      messageAr: 'الخطأ في التذكّر يكشف الفجوة قبل يوم الامتحان.',
    };
  }
  return {
    titreAr: `0 من ${total} — مراجعة سريعة تكفي`,
    messageAr: 'عودة لدقيقتين إلى الدرس تُعيد المعلومة فورًا.',
  };
}
