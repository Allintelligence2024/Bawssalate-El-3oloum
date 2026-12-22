// src/engine/coach/routageCompetences.ts
// جدول التوجيه الموحّد (مصدر الحقيقة الوحيد) لكفاءات ONEC الأربع + مفاهيم الوحدات.
// مستورَد من طرف:
//   1) `src/utils/invitationMoustakchif.ts` (بوصلة الكوتش + إصلاح أخطاء الباك والمنهجية)
//   2) `src/App.tsx` و `ArbreAnalyse.tsx` (رادار ONEC + أزرار «أصلح هذا الخطأ الآن ←»)
// يضمن تطابقًا 100% بين الكوتش ورادار ONEC وسجلّ الأخطاء.

import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
import { leconsDeUnite, titreLecon, UNITE_PAR_ID } from '../../data/programme';
import type { Etat } from '../../types';
import type { CompetenceONEC, ErrorLogEntry } from '../../utils/errorLog';
import { calculerScoreStationPct, chargerMethodoV3 } from '../../utils/methodoStore';

export type StationMethodoRoutage = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

export type CibleBoussole =
  | {
      kind: 'methodo';
      station: StationMethodoRoutage;
      titreStation: string;
      mouleInitial?: MouleSqueletteId;
    }
  | { kind: 'lecon'; uniteId: string; lessonId: string; titreUnite: string; titreLecon: string }
  | { kind: 'unite'; uniteId: string; titreUnite: string }
  | { kind: 'bac'; sujetId: string; exoNum: 1 | 2 | 3; uniteId: string; labelBac: string };

export interface EntreeRoutageONEC {
  competence: CompetenceONEC;
  stationParDefaut: StationMethodoRoutage;
  titreStation: string;
  mouleInitial?: MouleSqueletteId;
  libelleCta: string;
  dureeLabel: string;
  actionRadar: 'corrige90s' | 'analyse60s' | 'bacEx1' | 'bacEx3';
}

/**
 * الجدول المرجعي الوحيد لربط كفاءات ONEC الأربع بمحطّات المنهجية والباك.
 *   - consigne   → المحطّة 01 `poches` (سرّ الـ 3 جيوب)
 *   - documents  → المحطّة 02 `squelette` (نفس القالب · 3 وحدات · قالب تحليل وثيقة)
 *   - demarche   → المحطّة 02 `squelette` (قالب مهمّة مركّبة / مصادقة)؛ وإذا أُتقنت >= 80% → باك 2026-1 ت3
 *                  (مع توجيه أخطاء الصياغة والكلمات الممنوعة إلى المحطّة 03 `stylo`)
 *   - texte      → المحطّة 04 `texte_schema` (سرّ النصّ العلمي والمخطّط)
 */
export const ROUTAGE_COMPETENCE_ONEC: Record<CompetenceONEC, EntreeRoutageONEC> = {
  consigne: {
    competence: 'consigne',
    stationParDefaut: 'poches',
    titreStation: 'سرّ الـ 3 جيوب',
    libelleCta: 'أصلح في سرّ الـ 3 جيوب',
    dureeLabel: 'دقيقتان',
    actionRadar: 'corrige90s',
  },
  documents: {
    competence: 'documents',
    stationParDefaut: 'squelette',
    titreStation: 'نفس القالب · 3 وحدات',
    mouleInitial: 'analyse_doc',
    libelleCta: 'تدرّب على نفس القالب',
    dureeLabel: '3 دقائق',
    actionRadar: 'analyse60s',
  },
  demarche: {
    competence: 'demarche',
    stationParDefaut: 'squelette',
    titreStation: 'نفس القالب · 3 وحدات',
    mouleInitial: 'complexe_validation',
    libelleCta: 'تدرّب على نفس القالب',
    dureeLabel: '3 دقائق',
    actionRadar: 'bacEx3',
  },
  texte: {
    competence: 'texte',
    stationParDefaut: 'texte_schema',
    titreStation: 'سرّ النصّ العلمي والمخطّط',
    libelleCta: 'أصلح النصّ والمخطّط',
    dureeLabel: '3 دقائق',
    actionRadar: 'bacEx1',
  },
};

export const RE_FORMULATION_INTERDITE =
  /كلمة ممنوعة|قلم المصحّح|صياغة|يصعد|ينزل|يرتفع المنحنى|ينخفض المنحنى|عبارة محظورة|جملة ممنوعة/;

export function estErreurFormulationStylo(err: {
  id?: string;
  sourceId?: string;
  titre?: string;
  detail?: string;
  piege?: string;
}): boolean {
  if (err.sourceId?.startsWith('stylo:') || err.id?.startsWith('methodo-stylo-')) {
    return true;
  }
  const texte = `${err.titre ?? ''} ${err.detail ?? ''} ${err.piege ?? ''}`;
  return RE_FORMULATION_INTERDITE.test(texte);
}

export function choisirLeconPrioritaireUnite(
  uniteId: string,
  etat?: Etat,
): { uniteId: string; lessonId: string; titreUnite: string; titreLecon: string } | null {
  const unite = UNITE_PAR_ID[uniteId];
  if (!unite) return null;
  const lecons = leconsDeUnite(unite);
  if (lecons.length === 0) return null;
  const nonTerminee = etat
    ? lecons.find((id) => etat.progression[id]?.statut !== 'terminee')
    : undefined;
  const lessonId = nonTerminee ?? lecons[0];
  return {
    uniteId: unite.id,
    lessonId,
    titreUnite: unite.titre,
    titreLecon: titreLecon(lessonId),
  };
}

export interface ResolutionRoutageONEC {
  cible: CibleBoussole;
  libelleCta: string;
  dureeLabel: string;
}

export interface ParamsRoutageONEC {
  competence: CompetenceONEC | 'notion_unite';
  uniteId?: string;
  sourceType?: 'bac' | 'unite' | 'methodo';
  sourceId?: string;
  errorId?: string;
  titre?: string;
  detail?: string;
  piege?: string;
  etat?: Etat;
  /** نقطة المحطّة 02 بالنسبة المئوية (اختياري للاختبارات؛ افتراضيًّا تُقرأ من kunz_methodo_v3) */
  scoreStation2Pct?: number | null;
}

/**
 * الدالة الوحيدة لتحديد هدف العلاج الدقيق انطلاقًا من كفاءة ONEC أو مفهوم وحدة.
 */
export function resoudreCibleCompetenceONEC(params: ParamsRoutageONEC): ResolutionRoutageONEC {
  const { competence, uniteId, sourceType, sourceId, errorId, titre, detail, piege, etat } = params;

  // 1) خطأ مفهوم علمي في وحدة → الدرس المستهدف داخل «الوحدات»
  if (competence === 'notion_unite' || sourceType === 'unite') {
    const uId = uniteId ?? 'u1';
    const lecon = choisirLeconPrioritaireUnite(uId, etat);
    if (lecon) {
      return {
        cible: {
          kind: 'lecon',
          uniteId: lecon.uniteId,
          lessonId: lecon.lessonId,
          titreUnite: lecon.titreUnite,
          titreLecon: lecon.titreLecon,
        },
        libelleCta: 'راجع درس الوحدة',
        dureeLabel: '5 دقائق',
      };
    }
    const titreUnite = UNITE_PAR_ID[uId]?.titre ?? 'الوحدة';
    return {
      cible: { kind: 'unite', uniteId: uId, titreUnite },
      libelleCta: 'افتح الوحدة',
      dureeLabel: '5 دقائق',
    };
  }

  // 2) أخطاء الصياغة والكلمات الممنوعة (بما فيها أخطاء قلم المصحّح الأحمر) → المحطّة 03 `stylo`
  if (estErreurFormulationStylo({ id: errorId, sourceId, titre, detail, piege })) {
    return {
      cible: {
        kind: 'methodo',
        station: 'stylo',
        titreStation: 'قلم المصحّح الأحمر',
      },
      libelleCta: 'أصلح في قلم المصحّح',
      dureeLabel: 'دقيقتان',
    };
  }

  // 3) الكفاءة `demarche` : المحطّة 02 (مهمّة مركّبة / مصادقة)؛ وإذا أُتقنت >= 80% → باك 2026-1 ت3
  if (competence === 'demarche') {
    const scoreS2 =
      params.scoreStation2Pct !== undefined
        ? params.scoreStation2Pct
        : calculerScoreStationPct(chargerMethodoV3(), 'squelette');
    if (scoreS2 !== null && scoreS2 >= 80) {
      return {
        cible: {
          kind: 'bac',
          sujetId: '2026-1',
          exoNum: 3,
          uniteId: 'u6',
          labelBac: 'باك 2026 · م1 · التمرين 3',
        },
        libelleCta: 'طبّق في باك 2026 ت3',
        dureeLabel: '5 دقائق',
      };
    }
    const entree = ROUTAGE_COMPETENCE_ONEC.demarche;
    return {
      cible: {
        kind: 'methodo',
        station: entree.stationParDefaut,
        titreStation: entree.titreStation,
        mouleInitial: entree.mouleInitial,
      },
      libelleCta: entree.libelleCta,
      dureeLabel: entree.dureeLabel,
    };
  }

  // 4) باقي الكفاءات (consigne / documents / texte) من الجدول الموحّد مباشرةً
  const entree = ROUTAGE_COMPETENCE_ONEC[competence];
  const cible: CibleBoussole = entree.mouleInitial
    ? {
        kind: 'methodo',
        station: entree.stationParDefaut,
        titreStation: entree.titreStation,
        mouleInitial: entree.mouleInitial,
      }
    : {
        kind: 'methodo',
        station: entree.stationParDefaut,
        titreStation: entree.titreStation,
      };
  return {
    cible,
    libelleCta: entree.libelleCta,
    dureeLabel: entree.dureeLabel,
  };
}

/**
 * مساعد مباشر من سجلّ خطأ واحد في `kunz_error_log_v1` نحو هدف العلاج الموحّد.
 */
export function resoudreCibleErreur(
  err: ErrorLogEntry,
  etat?: Etat,
  scoreStation2Pct?: number | null,
): ResolutionRoutageONEC {
  return resoudreCibleCompetenceONEC({
    competence: err.sourceType === 'unite' ? 'notion_unite' : err.competence,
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
}
