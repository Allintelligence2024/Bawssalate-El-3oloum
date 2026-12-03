// src/utils/invitationMoustakchif.ts
// محرّك الدعوات السلوكية الهادئة لـ «المستكشف» (قوانين العادات الذرية الأربعة):
// بوابات صمت صارمة + أولويات واضحة + تصعيد ثلاثي يُصغّر الطلب بدل الإلحاح
// + محرّك اختيار «إحماء الأسئلة الثلاثة» مباشرة من بنك QCM_LECONS الحقيقي.

import { ERROR_TAXONOMY } from '../data/moustakchifCoach';
import { QCM_LECONS, type QcmLecon } from '../data/qcmLecons';
import { CHEMIN, titreLecon, uniteDeLecon } from '../data/programme';
import type { Etat } from '../types';
import { nb } from './dates';
import type { EtatEleve } from './etatEleve';
import {
  MAX_ECHECS_AVANT_RETRAIT,
  estSousSilenceIgnore,
  type MotifInvitation,
} from './prescriptions';
import type { StorageLike } from './profilErreurs';
import {
  doitDemanderSuiviRelais,
  peutProposerNouveauRelais,
} from './relaisMoustakchif';

export type ActionInvitation =
  | 'rappel_3_questions'
  | 'mission_jour'
  | 'tuteur_erreurs'
  | 'glossaire_rapide';

export interface InvitationMoustakchif {
  motif: MotifInvitation;
  etapeEscalade: 1 | 2 | 3;
  titreAr: string;
  messageAr: string;
  ctaAr: string;
  action: ActionInvitation;
}

export type DecisionRelais =
  | { type: 'suivi'; prenomProche: string }
  | { type: 'proposer' }
  | null;

export interface OptionsInvitation {
  enSessionActive: boolean;
  glossaireOuvert?: boolean;
  maintenantMs?: number;
  storage?: StorageLike;
}

/** هل نحن في ساعات الليل الهادئة (22:00 – 06:59)؟ */
export function estHeureNuit(heureLocale: number): boolean {
  return heureLocale >= 22 || heureLocale < 7;
}

/** قرار الجسر البشري (المحاولة الرابعة) — يأخذ الأسبقية على الدعوة التلقائية */
export function relaisDuMoment(
  etatEleve: EtatEleve,
  options: OptionsInvitation,
): DecisionRelais {
  if (options.enSessionActive || options.glossaireOuvert) return null;
  if (estHeureNuit(etatEleve.heureLocale)) return null;

  const maintenantMs = options.maintenantMs ?? Date.now();

  if (doitDemanderSuiviRelais(etatEleve.relais, maintenantMs) && etatEleve.relais?.prenomProche) {
    return { type: 'suivi', prenomProche: etatEleve.relais.prenomProche };
  }

  if (peutProposerNouveauRelais(etatEleve.relais, etatEleve.boucle.aUnMotifRetire, maintenantMs)) {
    return { type: 'proposer' };
  }

  return null;
}

function construireInvitation(
  motif: MotifInvitation,
  etape: 1 | 2 | 3,
  etatEleve: EtatEleve,
): InvitationMoustakchif {
  switch (motif) {
    case 'reprise_2_jours':
      if (etape === 1) {
        return {
          motif,
          etapeEscalade: 1,
          titreAr: 'عودة هادئة بلا ضغط',
          messageAr:
            'قاعدة الاستمرارية البسيطة: لا نُفوّت يومين متتاليين. ثلاث دقائق فقط تكفي لإعادة الإيقاع الآن.',
          ctaAr: 'ابدأ 3 أسئلة سريعة',
          action: 'rappel_3_questions',
        };
      }
      if (etape === 2) {
        return {
          motif,
          etapeEscalade: 2,
          titreAr: 'خطوة أصغر تكفي',
          messageAr:
            'إن كان وقتك ضيّقًا اليوم، يكفي أن نفتح مصطلحًا علميًّا واحدًا في دقيقة واحدة للحفاظ على الصلة.',
          ctaAr: 'افتح المعجم السريع',
          action: 'glossaire_rapide',
        };
      }
      return {
        motif,
        etapeEscalade: 3,
        titreAr: 'سؤال واحد فقط اليوم',
        messageAr:
          'نُقلّص الهدف إلى أدنى حدّ ممكن: نظرة خاطفة واحدة على مهمّة اليوم ثم تتوقّف متى شئت.',
        ctaAr: 'اعرض مهمّة اليوم',
        action: 'mission_jour',
      };

    case 'sprint_bac': {
      const j = Math.max(0, etatEleve.joursAvantBac ?? 0);
      if (etape === 1) {
        return {
          motif,
          etapeEscalade: 1,
          titreAr: `بقي ${nb(j)} يومًا للبكالوريا`,
          messageAr:
            'في المرحلة النهائية، الاسترجاع النشط القصير يثبّت النقاط أكثر من إعادة قراءة الدروس الطويلة.',
          ctaAr: 'إحماء 3 أسئلة (3 د)',
          action: 'rappel_3_questions',
        };
      }
      if (etape === 2) {
        return {
          motif,
          etapeEscalade: 2,
          titreAr: 'تثبيت فعل علمي واحد',
          messageAr:
            'دقيقة واحدة لمراجعة عقد فعل علمي في البكالوريا (حلّل / فسّر / استنتج) تحمي نقاطًا مضمونة.',
          ctaAr: 'راجع في المعجم',
          action: 'glossaire_rapide',
        };
      }
      return {
        motif,
        etapeEscalade: 3,
        titreAr: 'خطوة واحدة مركّزة',
        messageAr:
          'لا تشتّت نفسك — افتح مهمّة اليوم المحدّدة لك فقط، وخذ استراحة بعدها.',
        ctaAr: 'افتح مهمّة اليوم',
        action: 'mission_jour',
      };
    }

    case 'serie_soir':
      if (etape === 1) {
        return {
          motif,
          etapeEscalade: 1,
          titreAr: `حافظ على إيقاعك (${nb(etatEleve.serieJours)} أيام)`,
          messageAr:
            'قبل أن ينتهي المساء، ثلاث دقائق سريعة من الاسترجاع تحفظ سلسلتك الهادئة دون إرهاق.',
          ctaAr: 'ابدأ 3 أسئلة سريعة',
          action: 'rappel_3_questions',
        };
      }
      if (etape === 2) {
        return {
          motif,
          etapeEscalade: 2,
          titreAr: 'دقيقة واحدة قبل المساء',
          messageAr:
            'جرّب استرجاع مصطلح واحد في المعجم السريع — خطوة صغيرة تُبقي الذاكرة نشطة.',
          ctaAr: 'افتح المعجم السريع',
          action: 'glossaire_rapide',
        };
      }
      return {
        motif,
        etapeEscalade: 3,
        titreAr: 'خيار خفيف جدًّا',
        messageAr: 'اطّلع على مهمّة اليوم لدقيقة واحدة فقط، وإن كنت متعبًا فغدًا يوم جديد.',
        ctaAr: 'اعرض مهمّة اليوم',
        action: 'mission_jour',
      };

    case 'erreur_dominante': {
      const err = etatEleve.erreurDominante;
      const lib = err ? ERROR_TAXONOMY[err.code].labelAr : 'الخطأ الأكثر تكرارًا';
      if (etape === 1) {
        return {
          motif,
          etapeEscalade: 1,
          titreAr: 'فرصة لإغلاق خطأ متكرّر',
          messageAr: `لاحظت تكرار «${lib}». دقيقتان مع «المستكشف» كافيتان لتجاوزه في التمرين القادم.`,
          ctaAr: 'ناقشه مع المستكشف',
          action: 'tuteur_erreurs',
        };
      }
      return {
        motif,
        etapeEscalade: etape,
        titreAr: 'تذكير لطيف بنقطة واحدة',
        messageAr: `نقطة واحدة فقط تستحقّ الانتباه اليوم: «${lib}». هل نراجعها باختصار؟`,
        ctaAr: 'افتح التوجيه السريع',
        action: 'tuteur_erreurs',
      };
    }

    case 'regle_2_min':
      if (etape === 1) {
        return {
          motif,
          etapeEscalade: 1,
          titreAr: 'قاعدة الدقيقتين',
          messageAr:
            'أصعب جزء هو البداية فقط. ابدأ بإحماء اختياري من 3 أسئلة قصيرة — وبعدها لك كامل الحرية.',
          ctaAr: 'ابدأ 3 أسئلة سريعة',
          action: 'rappel_3_questions',
        };
      }
      if (etape === 2) {
        return {
          motif,
          etapeEscalade: 2,
          titreAr: 'مصطلح واحد يكفي للانطلاق',
          messageAr:
            'ابدأ بأخفّ خطوة ممكنة: اختبر نفسك في مصطلح علمي واحد عبر المعجم السقراطي السريع.',
          ctaAr: 'افتح المعجم السريع',
          action: 'glossaire_rapide',
        };
      }
      return {
        motif,
        etapeEscalade: 3,
        titreAr: 'خطوة واحدة فقط',
        messageAr: 'مهمّة واحدة واضحة تنتظرك في الشاشة الرئيسية متى كنت مستعدًّا.',
        ctaAr: 'افتح مهمّة اليوم',
        action: 'mission_jour',
      };
  }
}

/**
 * المحرّك الرئيسي للدعوة التلقائية:
 * يحترم جميع بوابات الصمت (جلسة نشطة، المعجم مفتوح، الليل 22h–7h،
 * أنجز عملًا اليوم، تجاهلها قبل أقل من 6 ساعات، أو سبب متقاعد بعد 3 إخفاقات).
 */
export function invitationDuMoment(
  etatEleve: EtatEleve,
  options: OptionsInvitation,
): InvitationMoustakchif | null {
  if (options.enSessionActive || options.glossaireOuvert) return null;
  if (estHeureNuit(etatEleve.heureLocale)) return null;
  if (etatEleve.aTravailleAujourdhui) return null;

  const maintenantMs = options.maintenantMs ?? Date.now();
  if (estSousSilenceIgnore(maintenantMs, options.storage)) return null;

  // قائمة الأسباب المرشّحة حسب الأولوية الصارمة
  const candidats: MotifInvitation[] = [];

  // 1) لا تفوّت يومين متتاليين
  if (
    etatEleve.leconsTerminees > 0 &&
    Number.isFinite(etatEleve.joursSansTravail) &&
    etatEleve.joursSansTravail >= 2
  ) {
    candidats.push('reprise_2_jours');
  }
  // 2) المرحلة النهائية قبل البكالوريا (≤ 30 يومًا)
  if (etatEleve.joursAvantBac !== null && etatEleve.joursAvantBac >= 0 && etatEleve.joursAvantBac <= 30) {
    candidats.push('sprint_bac');
  }
  // 3) حماية السلسلة في المساء (≥ 17:00)
  if (etatEleve.serieJours >= 2 && etatEleve.heureLocale >= 17) {
    candidats.push('serie_soir');
  }
  // 4) معالجة الخطأ المتكرّر المعلَن
  if (etatEleve.erreurDominante && etatEleve.erreurDominante.compte >= 2) {
    candidats.push('erreur_dominante');
  }
  // 5) قاعدة الدقيقتين للانطلاق الهادئ
  candidats.push('regle_2_min');

  for (const motif of candidats) {
    const echecs = etatEleve.echecsParMotif[motif] ?? 0;
    if (echecs >= MAX_ECHECS_AVANT_RETRAIT) {
      // السبب متقاعد صامتًا بعد 3 إخفاقات متتالية
      continue;
    }
    const etape = Math.min(3, echecs + 1) as 1 | 2 | 3;
    return construireInvitation(motif, etape, etatEleve);
  }

  return null;
}

// ── محرّك «إحماء الأسئلة الثلاثة» (يقرأ مباشرة من QCM_LECONS + الدروس المستحقّة) ──

export interface QuestionRappelRapide {
  id: string;
  lessonId: string;
  titreLeconAr: string;
  uniteTitreAr: string;
  question: string;
  options: string[];
  /** فهرس الإجابة الصحيحة بعد التوزيع الحتمي للخيارات */
  indexCorrect: number;
  explication: string;
}

function melangerDeterministe(options: string[], seed: number): { options: string[]; indexCorrect: number } {
  const avecOrigine = options.map((texte, idx) => ({ texte, estCorrect: idx === 0 }));
  // تدوير بسيط حتمي يعتمد على البذرة كي لا تكون الإجابة الصحيحة دائمًا الأولى
  const copie = [...avecOrigine];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.abs((seed * (i + 7) + 13) % (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return {
    options: copie.map((c) => c.texte),
    indexCorrect: copie.findIndex((c) => c.estCorrect),
  };
}

/**
 * سحب 3 أسئلة حقيقية من `QCM_LECONS`:
 * الأولوية للدروس المستحقّة في SM-2، ثم الدروس الهشّة، ثم الدروس المنجزة،
 * ثم أوّل دروس البرنامج (للمبتدئ) — بلا أي بنك أسئلة مكرّر.
 */
export function tirerTroisQuestionsRappel(
  etat: Etat,
  dateJour: string = new Date().toISOString().slice(0, 10),
  seedOffset = 0,
): QuestionRappelRapide[] {
  const idsDisponibles = Object.keys(QCM_LECONS);
  if (idsDisponibles.length === 0) return [];

  const dus: string[] = [];
  const fragiles: string[] = [];
  const termines: string[] = [];
  const enCours: string[] = [];

  for (const id of idsDisponibles) {
    const p = etat.progression?.[id];
    if (!p) continue;
    if (p.statut === 'terminee') {
      if (p.prochaineRevision && p.prochaineRevision <= dateJour) dus.push(id);
      else if (p.fragile) fragiles.push(id);
      else termines.push(id);
    } else if (p.statut === 'en_cours') {
      enCours.push(id);
    }
  }

  // ترتيب البرنامج الرسمي كاحتياط منظم
  const ordreProgramme = CHEMIN.filter((i) => i.type === 'lecon')
    .map((i) => i.id)
    .filter((id) => Boolean(QCM_LECONS[id]));

  const pool = Array.from(new Set([...dus, ...fragiles, ...enCours, ...termines, ...ordreProgramme]));
  const jourSeed =
    dateJour.split('-').reduce((acc, part) => acc + Number(part || 0), 0) + seedOffset * 17;

  const selection: QuestionRappelRapide[] = [];
  for (let idx = 0; idx < pool.length && selection.length < 3; idx++) {
    const pickIdx = (idx + seedOffset) % pool.length;
    const lessonId = pool[pickIdx];
    const pack = QCM_LECONS[lessonId];
    if (!pack) continue;
    // نختار سؤال استرجاع أو فخّ تشخيصي إذا وُجد
    const source: QcmLecon =
      selection.length === 1 && pack.pieges && pack.pieges.length > 0
        ? pack.pieges[jourSeed % pack.pieges.length]
        : selection.length === 2
          ? pack.synthese
          : pack.rappel;

    const { options, indexCorrect } = melangerDeterministe(source.options, jourSeed + idx * 31);
    const unite = uniteDeLecon(lessonId);
    selection.push({
      id: `r3q_${lessonId}_${selection.length}`,
      lessonId,
      titreLeconAr: titreLecon(lessonId),
      uniteTitreAr: unite ? `الوحدة ${nb(unite.numero)}: ${unite.titre}` : 'علوم الطبيعة والحياة',
      question: source.question,
      options,
      indexCorrect,
      explication: source.explication,
    });
  }

  return selection;
}

export function bilanDuRappelAr(bonnes: number, total: number): { titreAr: string; messageAr: string } {
  if (total <= 0) {
    return {
      titreAr: 'انتهى الإحماء',
      messageAr: 'أحسنت على هذه الخطوة السريعة — يمكنك الآن متابعة درسك أو تمرينك بهدوء.',
    };
  }
  if (bonnes === total) {
    return {
      titreAr: `إتقان تام (${nb(bonnes)} من ${nb(total)})`,
      messageAr: 'ذاكرتك جاهزة تمامًا اليوم! استثمر هذا النشاط في التقدّم بدرس جديد أو تمرين بالوثائق.',
    };
  }
  if (bonnes >= Math.ceil(total / 2)) {
    return {
      titreAr: `انطلاقة جيّدة (${nb(bonnes)} من ${nb(total)})`,
      messageAr: 'استرجاع موفّق؛ الفكرة التي توقّفت عندها أصبحت الآن أوضح في ذهنك وجاهزة للتثبيت.',
    };
  }
  return {
    titreAr: `تنشيط مفيد للذاكرة (${nb(bonnes)} من ${nb(total)})`,
    messageAr:
      'الخطأ أثناء الإحماء هو بالضبط ما يوقظ الذاكرة قبل الامتحان. راجع الملخّص الذهبي للدرس الذي أخطأت فيه لدقيقتين.',
  };
}
