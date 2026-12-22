// src/utils/moteurSessionJour.ts
// «العقل التكيّفي الموحّد» — يربط طاقة التلميذ (عيان / لاباس / في الفورمة)
// مع وحدته الحالية في الليسي وأكبر نقطة تسرّب مرصودة في «مستواي» (اختبار الجاهزية / الوحدات).

import { UNITE_PAR_ID } from '../data/programme';
import type { Etat, Unite } from '../types';
import { nb } from './dates';
import type { Mission } from './planDuJour';
import { forcesFaiblesses } from './statsUnite';

export type EnergieCerveau = 'fatigue' | 'normal' | 'forme';

export interface FuiteReadiness {
  uniteId: string;
  uniteTitre: string;
  axe: 'ex1' | 'ex2' | 'ex3';
  libelleAr: string;
  noteSur20: number;
}

export type ActionCerveau =
  | { type: 'audio_et_fakh'; uniteId: string; limitePieges: number }
  | { type: 'briques'; uniteId: string }
  | { type: 'mindmap'; uniteId: string }
  | { type: 'readiness'; uniteId: string }
  | { type: 'sujetsBac'; uniteId: string };

export interface SessionJourCerveau {
  energie: EnergieCerveau;
  uniteId: string;
  uniteLabel: string;
  badgeDuree: string;
  titre: string;
  sousTitre: string;
  libelleBouton: string;
  raisonBadge: string;
  action: ActionCerveau;
}

/** يحوّل قيمة الطاقة من الواجهة القديمة (`moyen`) إلى القيمة الموحّدة (`normal`). */
export function normaliserEnergie(e: 'fatigue' | 'moyen' | 'normal' | 'forme'): EnergieCerveau {
  return e === 'moyen' ? 'normal' : e;
}

/** يرصد أكبر تسرّب للنقاط من آخر اختبار جاهزية (للُوحدة الحالية أو عامًا) أو أضعف وحدة في مستواي. */
export function detecterTopFuiteReadiness(etat: Etat, uniteLyceeId: string): FuiteReadiness | null {
  const examens = etat.examensReadiness ?? [];
  if (examens.length === 0) return null;

  // أولوية لآخر اختبار جاهزية في وحدة الليسي، وإلا آخر اختبار مسجّل
  const deUnite = examens.filter((e) => e.uniteId === uniteLyceeId);
  const cible = deUnite.length > 0 ? deUnite[deUnite.length - 1] : examens[examens.length - 1];
  const uId = cible.uniteId ?? uniteLyceeId;
  const unite = UNITE_PAR_ID[uId] ?? UNITE_PAR_ID[uniteLyceeId];

  const r1 = cible.details.connaissance / 5;
  const r2 = cible.details.methodologie / 7;
  const r3 = cible.details.redaction / 8;

  let axe: 'ex1' | 'ex2' | 'ex3' = 'ex2';
  let libelleAr = 'استغلال الوثائق والمنهجية (التمرين 2)';
  if (r1 <= r2 && r1 <= r3) {
    axe = 'ex1';
    libelleAr = 'استرجاع المعارف والنص العلمي (التمرين 1)';
  } else if (r3 <= r1 && r3 <= r2) {
    axe = 'ex3';
    libelleAr = 'الاستدلال العلمي والتركيب (التمرين 3)';
  }

  return {
    uniteId: uId,
    uniteTitre: unite?.titre ?? cible.labelPortee,
    axe,
    libelleAr,
    noteSur20: cible.noteSur20,
  };
}

/**
 * يحسب «حصّة اليوم» التكيّفية وفق الثلاثية: (الطاقة × وحدة الليسي × أكبر تسرّب نقاط).
 *   - عيان (3 د، بلا كتابة): كبسولة المستكشف الصوتية + 3 فخاخ من صيّاد الفخاخ على وحدة الليسي.
 *   - لاباس (8 د، نشيط خفيف): ورشة التجميع بالبطاقات عند وجود تسرّب منهجي/استدلالي، وإلا الخريطة الذهنية التفاعلية.
 *   - في الفورمة (20 د، نمط الامتحان): اختبار جاهزية (/20) إن لم تُقَس الوحدة أو كانت دون 12، وإلا تمرين باك رسمي.
 */
export function calculerSessionJour(params: {
  energie: 'fatigue' | 'moyen' | 'normal' | 'forme';
  uniteLycee: Unite;
  etat: Etat;
  mission?: Mission;
  topFuiteReadiness?: FuiteReadiness | null;
  nbErreursActives?: number;
  prefererDefiDocument?: boolean;
}): SessionJourCerveau {
  const energie = normaliserEnergie(params.energie);
  const { uniteLycee, etat, nbErreursActives = 0, prefererDefiDocument = false } = params;
  const topFuite =
    params.topFuiteReadiness !== undefined
      ? params.topFuiteReadiness
      : detecterTopFuiteReadiness(etat, uniteLycee.id);
  const ff = forcesFaiblesses(etat);
  const uniteLabel = `الوحدة ${nb(uniteLycee.numero)} · ${uniteLycee.titre}`;

  // 1) عيّان — 5 دقائق في السرير، صفر كتابة، أخطاء السجل + فخاخ وحدة الليسي + آلية واحدة
  if (energie === 'fatigue') {
    return {
      energie,
      uniteId: uniteLycee.id,
      uniteLabel,
      badgeDuree: '5 د · السرير بلا كتابة',
      titre: `طقس 5 د الليلي · ${uniteLycee.titre}`,
      sousTitre:
        nbErreursActives > 0
          ? `${nb(nbErreursActives)} أخطاء من سجلّك + 3 بطاقات باللمس وترتيب آلية قبل النوم.`
          : `3 بطاقات فخّ باللمس + ترتيب آلية واحدة قبل النوم.`,
      libelleBouton: 'ابدأ جلسة 5 د ←',
      raisonBadge: uniteLabel,
      action: { type: 'audio_et_fakh', uniteId: uniteLycee.id, limitePieges: 3 },
    };
  }

  // 2) عادي — 15 دقيقة بعد الليسي: تحدّي وثيقة باك أو تجميع/خريطة على وحدة الليسي
  if (energie === 'normal') {
    const fuiteMethodo = topFuite && (topFuite.axe === 'ex2' || topFuite.axe === 'ex3');
    if (fuiteMethodo) {
      return {
        energie,
        uniteId: topFuite.uniteId,
        uniteLabel,
        badgeDuree: '15 د · بعد الليسي',
        titre: `تجميع الإجابة · ${topFuite.uniteTitre}`,
        sousTitre: `ثبّت طريقة الإجابة في ${topFuite.libelleAr} باللمس.`,
        libelleBouton: 'ابدأ التجميع (15 د) ←',
        raisonBadge: topFuite.uniteTitre,
        action: { type: 'briques', uniteId: topFuite.uniteId },
      };
    }

    const uniteCible = ff.plusFaible?.uniteId === uniteLycee.id ? uniteLycee : uniteLycee;
    if (prefererDefiDocument) {
      return {
        energie,
        uniteId: uniteCible.id,
        uniteLabel,
        badgeDuree: '15 د · بعد الليسي',
        titre: `تحدّي وثيقة باك · ${uniteCible.titre}`,
        sousTitre: `استغلال وثيقة رسمية خطوة بخطوة + ملخّص صوتي لوحدة الليسي.`,
        libelleBouton: 'ابدأ تحدّي الوثيقة (15 د) ←',
        raisonBadge: uniteLabel,
        action: { type: 'sujetsBac', uniteId: uniteCible.id },
      };
    }

    return {
      energie,
      uniteId: uniteCible.id,
      uniteLabel,
      badgeDuree: '15 د · مراجعة بصرية',
      titre: `خريطة ذهنية · ${uniteCible.titre}`,
      sousTitre: topFuite
        ? `رتّب أفكار «${uniteCible.titre}» بصريًا في دقائق.`
        : `ملخّص بصري لأهمّ أفكار وعلاقات «${uniteCible.titre}».`,
      libelleBouton: 'افتح الخريطة (15 د) ←',
      raisonBadge: uniteLabel,
      action: { type: 'mindmap', uniteId: uniteCible.id },
    };
  }

  // 3) تحضير فرض — 30 دقيقة (أسبوع الاختبار): اختبار جاهزية (/20) أو تمرين باك بالبوصلة
  const examensUnite = (etat.examensReadiness ?? []).filter((e) => e.uniteId === uniteLycee.id);
  const derniereNoteUnite = examensUnite.length > 0 ? examensUnite[examensUnite.length - 1].noteSur20 : null;
  const viserReadiness = derniereNoteUnite === null || derniereNoteUnite < 12;

  if (viserReadiness) {
    return {
      energie,
      uniteId: uniteLycee.id,
      uniteLabel,
      badgeDuree: '30 د · تحضير فرض',
      titre: `اختبار الجاهزية · ${uniteLycee.titre}`,
      sousTitre:
        derniereNoteUnite !== null
          ? `آخر نتيجة ${derniereNoteUnite.toFixed(2)}/20 — ارفع نقطتك قبل الفرض.`
          : `اعرف نقطتك الحقيقية على 20 (سلّم 5-7-8) قبل الفرض.`,
      libelleBouton: 'ابدأ الاختبار (/20) ←',
      raisonBadge: uniteLabel,
      action: { type: 'readiness', uniteId: uniteLycee.id },
    };
  }

  return {
    energie,
    uniteId: uniteLycee.id,
    uniteLabel,
    badgeDuree: '30 د · تمرين باك',
    titre: `تمرين باك بالبوصلة · ${uniteLycee.titre}`,
    sousTitre: `استغلال وثائق كامل بالبوصلة والتصحيح الوزاري 0.25 ن.`,
    libelleBouton: 'افتح تمرين الباك ←',
    raisonBadge: uniteLabel,
    action: { type: 'sujetsBac', uniteId: uniteLycee.id },
  };
}
