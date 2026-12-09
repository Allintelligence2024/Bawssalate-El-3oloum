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
}): SessionJourCerveau {
  const energie = normaliserEnergie(params.energie);
  const { uniteLycee, etat } = params;
  const topFuite =
    params.topFuiteReadiness !== undefined
      ? params.topFuiteReadiness
      : detecterTopFuiteReadiness(etat, uniteLycee.id);
  const ff = forcesFaiblesses(etat);
  const uniteLabel = `الوحدة ${nb(uniteLycee.numero)} · ${uniteLycee.titre}`;

  // 1) عيان — 3 دقائق، صفر كتابة، انتصار مضمون قبل النوم
  if (energie === 'fatigue') {
    return {
      energie,
      uniteId: uniteLycee.id,
      uniteLabel,
      badgeDuree: '3 دقائق · بلا كتابة',
      titre: `صوت المستكشف + 3 فخاخ · ${uniteLycee.titre}`,
      sousTitre: `استمع لملخّص «${uniteLycee.titre}» في الخلفية واصطد 3 فخاخ سريعة بنقرة واحدة لتحافظ على سلسلتك بلا إرهاق.`,
      libelleBouton: 'شغّل الكبسولة وابدأ 3 فخاخ (3 د) ←',
      raisonBadge: uniteLabel,
      action: { type: 'audio_et_fakh', uniteId: uniteLycee.id, limitePieges: 3 },
    };
  }

  // 2) لاباس — 8 دقائق، نشيط خفيف يستهدف أكبر نقطة تسرّب
  if (energie === 'normal') {
    const fuiteMethodo = topFuite && (topFuite.axe === 'ex2' || topFuite.axe === 'ex3');
    if (fuiteMethodo) {
      return {
        energie,
        uniteId: topFuite.uniteId,
        uniteLabel,
        badgeDuree: '8 دقائق · سدّ تسرّب النقاط',
        titre: `التجميع بالبطاقات · ${topFuite.uniteTitre}`,
        sousTitre: `رصد «مستواي» تسرّبًا في ${topFuite.libelleAr} — ورشة بطاقات سريعة بلا كتابة تثبّت لك بنية الإجابة النموذجية.`,
        libelleBouton: 'افتح ورشة التجميع بالبطاقات (8 د) ←',
        raisonBadge: `تسرّب مرصود · ${topFuite.uniteTitre}`,
        action: { type: 'briques', uniteId: topFuite.uniteId },
      };
    }

    const uniteCible = ff.plusFaible?.uniteId === uniteLycee.id ? uniteLycee : uniteLycee;
    return {
      energie,
      uniteId: uniteCible.id,
      uniteLabel,
      badgeDuree: '8 دقائق · نشيط خفيف',
      titre: `خريطة ذهنية تفاعلية · ${uniteCible.titre}`,
      sousTitre: topFuite
        ? `رتّب مفاهيم «${uniteCible.titre}» بصريًا لتقوية ${topFuite.libelleAr} دون تشتّت.`
        : `نظرة بانورامية على أفكار وعلاقات «${uniteCible.titre}» مع بطاقات مراجعة فورية.`,
      libelleBouton: 'افتح الخريطة الذهنية للوحدة (8 د) ←',
      raisonBadge: uniteLabel,
      action: { type: 'mindmap', uniteId: uniteCible.id },
    };
  }

  // 3) في الفورمة — 20 دقيقة، نمط الامتحان الرسمي
  const examensUnite = (etat.examensReadiness ?? []).filter((e) => e.uniteId === uniteLycee.id);
  const derniereNoteUnite = examensUnite.length > 0 ? examensUnite[examensUnite.length - 1].noteSur20 : null;
  const viserReadiness = derniereNoteUnite === null || derniereNoteUnite < 12;

  if (viserReadiness) {
    return {
      energie,
      uniteId: uniteLycee.id,
      uniteLabel,
      badgeDuree: '20 دقيقة · نمط الامتحان (/20)',
      titre: `اختبار جاهزية الباك · ${uniteLycee.titre}`,
      sousTitre:
        derniereNoteUnite !== null
          ? `آخر نتيجة في هذه الوحدة ${derniereNoteUnite.toFixed(2)}/20 — ارفع نقطتك الآن بسلّم 5 / 7 / 8 الرسمي.`
          : `قِس مستواك الحقيقي في «${uniteLycee.titre}» بسلّم البكالوريا الرسمي (5 / 7 / 8) مع تشخيص فوري للفجوات.`,
      libelleBouton: 'ابدأ اختبار الجاهزية (/20) ←',
      raisonBadge: uniteLabel,
      action: { type: 'readiness', uniteId: uniteLycee.id },
    };
  }

  return {
    energie,
    uniteId: uniteLycee.id,
    uniteLabel,
    badgeDuree: '20 دقيقة · تمرين باك رسمي',
    titre: `تمرين بكالوريا رسمي · ${uniteLycee.titre}`,
    sousTitre: `مستواك في «${uniteLycee.titre}» قوي — انتقل لموضوع باك رسمي كامل مع التصحيح الوزاري خطوة بخطوة.`,
    libelleBouton: 'افتح مواضيع الباك الرسمية (20 د) ←',
    raisonBadge: uniteLabel,
    action: { type: 'sujetsBac', uniteId: uniteLycee.id },
  };
}
