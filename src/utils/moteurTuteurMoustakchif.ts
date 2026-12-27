// src/utils/moteurTuteurMoustakchif.ts
// محرّك المحادثة السقراطية المحلي غير المتّصل لـ «المستكشف» — 100% عربي فصيح في المخرجات،
// يفهم الدارجة والفرنسية في الإدخال، ويقرأ مباشرة من مصادر التطبيق الوحيدة:
//   - `LESSON_GOLD_SUMMARIES` (الملخّصات الذهبية)
//   - `UNITES` & `titreLecon` (`src/data/programme.ts`)
//   - `GLOSSAIRE` (`src/data/glossaire.ts`) & `glossaireMoustakchif.ts`
//   - `QUESTIONS` (`src/data/mourchid.ts` — 25 سؤالًا منهجيًّا)
//   - `QCM_LECONS` (`src/data/qcmLecons.ts`)
//   - `Etat` الحقيقي + `profilErreurs.ts` + `bilanRappelsCoach.ts`

import { chercherMotGlossaire, verdictEssai } from '../data/glossaireMoustakchif';
import { LESSON_GOLD_SUMMARIES } from '../data/lessonGoldSummaries';
import { QUESTIONS } from '../data/mourchid';
import { ERROR_TAXONOMY, GESTES_DIALOGUE } from '../data/moustakchifCoach';
import { UNITES, titreLecon, uniteDeLecon } from '../data/programme';
import type { Etat } from '../types';
import {
  etiquetteCorrespondanceAr,
  normalizeAr,
  qualifierCorrespondance,
  scoreCorrespondance,
  type QualiteCorrespondance,
} from './arabeNormalisation';
import { construireBilanRappels } from './bilanRappelsCoach';
import { nb } from './dates';
import { assemblerEtatEleve, libellePhaseAr } from './etatEleve';
import type { ActionMessageChat } from './historiqueChat';
import { tirerTroisQuestionsRappel } from './invitationMoustakchif';
import { capitalErreurs, chargerProfilErreurs, type StorageLike } from './profilErreurs';

export interface ReponseTuteurMoustakchif {
  texteAr: string;
  qualite?: QualiteCorrespondance;
  estSondeSocratique?: boolean;
  /** إذا طرحنا سؤالًا سقراطيًّا، نخزّن الموضوع المنتظر ليُكشف عند المحاولة أو زر «اشرح لي» */
  sujetEnAttente?: string;
  suggestionsAr: string[];
  actions?: ActionMessageChat[];
}

export interface ContexteReponseTuteur {
  etat: Etat;
  /** آخر موضوع طُرحت حوله سُبرة سقراطية في المحادثة */
  sujetEnAttente?: string;
  /** تخطّي السؤال السقراطي فورًا (عند نقر التلميذ على «اشرح لي») */
  forcerExplication?: boolean;
  storage?: StorageLike;
  maintenant?: Date;
}

export const MESSAGE_ACCUEIL_TUTEUR_AR =
  'مرحبًا بك في «بوصلة العلوم» — مساعدك الذكي للبكالوريا (يعمل بالكامل دون إنترنت). اسألني عن أي درس، أو مصطلح علمي بالعربية أو الفرنسية، أو فعل من أفعال التعليمة، وسأساعدك خطوة بخطوة بوضوح.';

export const SUGGESTIONS_INITIALES_TUTEUR: string[] = [
  'ما مهمّتي اليوم؟',
  'مراجعاتي',
  'تشخيص مستواي',
  'راجع أخطائي',
  'اشرح لي الاستنساخ',
  'الفرق بين التحليل والتفسير',
];

const AMORCES_QUESTION_RE =
  /^(?:اشرح\s+لي\s+درس|اشرح\s+لي|اشرح\s+درس|اشرح|فسر\s+لي\s+درس|فسر\s+لي|فسر\s+درس|فسر|وضح\s+لي\s+درس|وضح\s+لي|وضح|فهمني\s+درس|فهمني|لخص\s+لي\s+درس|لخص\s+لي|لخص|شرح\s+درس|ملخص\s+درس|ملخص|ما\s+هو\s+درس|ما\s+هي|ما\s+هو|اعطني\s+ملخص\s+درس|اعطني\s+ملخص|اعطني|حدثني\s+عن|درس)\s+/;

const VERBES_SEULS = new Set([
  'اشرح',
  'وضح',
  'فسر',
  'حلل',
  'استنتج',
  'قارن',
  'برر',
  'علل',
  'بين',
  'صف',
  'عرف',
  'استخلص',
  'اقترح',
  'صادق',
  'انجز',
  'ارسم',
  'التحليل',
  'التفسير',
  'الاستنتاج',
  'المقارنة',
]);

function nettoyerAmorcesQuestion(requete: string): string {
  let courant = normalizeAr(requete);
  for (let i = 0; i < 3; i++) {
    const suivant = courant.replace(AMORCES_QUESTION_RE, '').trim();
    if (!suivant || suivant === courant) break;
    courant = suivant;
  }
  return courant;
}

function estQuestionExpliciteVerbe(norm: string): boolean {
  if (!norm) return false;
  if (
    norm.includes('عقد الفعل') ||
    norm.includes('معنى الفعل') ||
    norm.includes('ما الفعل') ||
    norm.includes('فعل التعليمه') ||
    norm.includes('افعال التعليمه') ||
    norm.includes('كيف اجيب على') ||
    norm.includes('كيف اتعامل مع') ||
    norm.includes('الفرق بين')
  ) {
    return true;
  }
  // كلمة واحدة فقط أو فعل متبوع بـ «؟» بدون اسم درس
  const propre = norm.replace(/[؟?!.،,:؛]/g, '').trim();
  if (VERBES_SEULS.has(propre)) return true;
  return false;
}

function construireExplicationPourSujet(
  requete: string,
  etat: Etat,
): ReponseTuteurMoustakchif | null {
  const reqNormBrute = normalizeAr(requete);
  const expliciteVerbe = estQuestionExpliciteVerbe(reqNormBrute);
  const reqNettoyee = expliciteVerbe ? reqNormBrute : nettoyerAmorcesQuestion(requete);
  const reqEff = reqNettoyee || reqNormBrute;

  // 1) فقط إذا كان السؤال صريحًا حول عقد فعل علمي أو مصطلح غير ممتحن فيه
  const entreeGlBrute = chercherMotGlossaire(reqEff);
  if (entreeGlBrute && entreeGlBrute.type === 'hors_programme') {
    const lignes: string[] = [];
    lignes.push(`«${entreeGlBrute.termeAr}»${entreeGlBrute.termeFr ? ` (${entreeGlBrute.termeFr})` : ''} — غير ممتحن فيه`);
    lignes.push(entreeGlBrute.definitionAr);
    if (entreeGlBrute.horsProgrammeNoteAr) lignes.push(`تنبيه المنهاج: ${entreeGlBrute.horsProgrammeNoteAr}`);
    return {
      texteAr: lignes.join('\n'),
      qualite: 'forte',
      suggestionsAr: ['الفرق بين التحليل والتفسير', 'ما عقد الفعل استنتج؟', 'اختبار قصير'],
      actions: [{ labelAr: 'تدرّب في ورشات المنهجية', cible: { type: 'ecran', vers: 'methodo' } }],
    };
  }
  if (expliciteVerbe) {
    const entreeVerbe = chercherMotGlossaire(reqNormBrute);
    if (entreeVerbe && entreeVerbe.type === 'verbe') {
      const lignes: string[] = [];
      lignes.push(`عقد الفعل العلمي «${entreeVerbe.termeAr}» في البكالوريا:`);
      if (entreeVerbe.exigeAr) lignes.push(`• يُطلب منك: ${entreeVerbe.exigeAr}`);
      if (entreeVerbe.interditAr) lignes.push(`• يُمنع: ${entreeVerbe.interditAr}`);
      return {
        texteAr: lignes.join('\n'),
        qualite: 'forte',
        suggestionsAr: ['الفرق بين التحليل والتفسير', 'ما عقد الفعل استنتج؟', 'اختبار قصير'],
        actions: [{ labelAr: 'تدرّب في ورشات المنهجية', cible: { type: 'ecran', vers: 'methodo' } }],
      };
    }
  }

  // 2) البحث في أسئلة المنهجية الـ 25 المراجَعة (`mourchid.ts`)
  let meilleureQ: { q: (typeof QUESTIONS)[number]; score: number } | null = null;
  for (const q of QUESTIONS) {
    const s = scoreCorrespondance(expliciteVerbe ? reqNormBrute : reqEff, `${q.question} ${q.reponse.join(' ')}`);
    if (s >= 0.48 && (!meilleureQ || s > meilleureQ.score)) {
      meilleureQ = { q, score: s };
    }
  }

  // 3) البحث في الملخّصات الذهبية للدروس (`lessonGoldSummaries.ts`) مع أولوية للعنوان والمصطلحات المفتاحية
  let meilleureLecon: { lessonId: string; score: number } | null = null;
  const reqNorm = reqEff;
  for (const [lessonId, summary] of Object.entries(LESSON_GOLD_SUMMARIES)) {
    const titre = titreLecon(lessonId);
    const unite = uniteDeLecon(lessonId);
    const scoreTitre = scoreCorrespondance(reqEff, titre);
    const scoreVocab = summary.vocabulary.reduce((best, v) => {
      const vn = normalizeAr(v);
      if (vn === reqNorm) return 1;
      return Math.max(best, scoreCorrespondance(reqEff, v));
    }, 0);
    const scoreCorps = scoreCorrespondance(
      reqEff,
      `${unite?.titre ?? ''} ${summary.missionAr} ${summary.mechanismAr.join(' ')}`,
    );
    const s = Math.min(1.5, scoreTitre * 0.95 + scoreVocab * 0.55 + scoreCorps * 0.35);
    if (s >= 0.35 && (!meilleureLecon || s > meilleureLecon.score)) {
      meilleureLecon = { lessonId, score: s };
    }
  }

  // تفضيل سؤال المنهجية إذا كانت مطابقته أعلى بوضوح (أو إذا كان سؤال منهجية صريحًا)
  if (meilleureQ && (expliciteVerbe || !meilleureLecon || meilleureQ.score >= meilleureLecon.score + 0.08)) {
    const qualite = qualifierCorrespondance(meilleureQ.score);
    return {
      texteAr: [
        `${meilleureQ.q.question} (${etiquetteCorrespondanceAr(qualite)}):`,
        ...meilleureQ.q.reponse,
      ].join('\n\n'),
      qualite,
      suggestionsAr: ['كيف أقرأ وثيقة علمية؟', 'مراجعاتي', 'تشخيص مستواي'],
      actions: meilleureQ.q.lien
        ? [{ labelAr: meilleureQ.q.lien.libelle, cible: { type: 'ecran', vers: meilleureQ.q.lien.vers } }]
        : undefined,
    };
  }

  if (meilleureLecon) {
    const summary = LESSON_GOLD_SUMMARIES[meilleureLecon.lessonId];
    const titre = titreLecon(meilleureLecon.lessonId);
    const unite = uniteDeLecon(meilleureLecon.lessonId);
    const qualite = qualifierCorrespondance(meilleureLecon.score);
    const lignes = [
      `${titre}${unite ? ` · الوحدة ${nb(unite.numero)}: ${unite.titre}` : ''} (${etiquetteCorrespondanceAr(qualite)})`,
      `الإشكالية: ${summary.missionAr}`,
      '',
      'الخطوات السببية الأساسية:',
      ...summary.mechanismAr.slice(0, 4).map((e, i) => `${nb(i + 1)}. ${e}`),
    ];
    if (summary.evidenceAr) {
      lignes.push('', `الدليل الوثائقي: ${summary.evidenceAr}`);
    }
    if (summary.commonErrorAr) {
      lignes.push(`خطأ يجب تجنّبه: ${summary.commonErrorAr}`);
    }
    return {
      texteAr: lignes.join('\n'),
      qualite,
      suggestionsAr: ['اختبار قصير', 'مراجعاتي', 'ما مهمّتي اليوم؟'],
      actions: [{ labelAr: `افتح درس «${titre}» للقراءة`, cible: { type: 'lecon', lessonId: meilleureLecon.lessonId } }],
    };
  }

  // 4) مطابقة مصطلح من المسرد الثنائي عربي ↔ فرنسي حتى لو لم يُربَط بدرس واحد
  if (entreeGlBrute) {
    const lignes = [
      `المصطلح: «${entreeGlBrute.termeAr}»${entreeGlBrute.termeFr ? ` (بالفرنسية: ${entreeGlBrute.termeFr})` : ''}`,
      entreeGlBrute.definitionAr,
    ];
    return {
      texteAr: lignes.join('\n\n'),
      qualite: 'moyenne',
      suggestionsAr: ['اختبار قصير', 'ما مهمّتي اليوم؟', 'مراجعاتي'],
      actions: entreeGlBrute.lessonId
        ? [{ labelAr: `افتح درس «${entreeGlBrute.lessonTitreAr}»`, cible: { type: 'lecon', lessonId: entreeGlBrute.lessonId } }]
        : undefined,
    };
  }

  // 5) بحث في أسماء الوحدات الـ 11
  for (const u of UNITES) {
    const s = scoreCorrespondance(
      reqEff,
      `${u.titre} ${u.competence} ${u.questionAr} ${u.piegesAr.join(' ')}`,
    );
    if (s >= 0.42) {
      const faits = u.lessonIds.filter((id) => etat.progression?.[id]?.statut === 'terminee').length;
      return {
        texteAr: [
          `الوحدة ${nb(u.numero)}: ${u.titre} (وزن الباك: ${nb(u.poidsBac)}/5 · أنجزتَ ${nb(faits)} من ${nb(u.lessonIds.length)} دروس)`,
          u.questionAr || u.competence,
          u.piegesAr.length > 0 ? `أبرز فخّ في هذه الوحدة: ${u.piegesAr[0]}` : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
        qualite: qualifierCorrespondance(s),
        suggestionsAr: ['ما مهمّتي اليوم؟', 'اختبار قصير', 'مراجعاتي'],
        actions: u.lessonIds[0]
          ? [{ labelAr: `ابدأ أوّل درس: ${titreLecon(u.lessonIds[0])}`, cible: { type: 'lecon', lessonId: u.lessonIds[0] } }]
          : undefined,
      };
    }
  }

  return null;
}

/**
 * المعالج الرئيسي لرسالة التلميذ داخل «المستكشف» — حتمي 100%، محلي بلا إنترنت، فصيح 100%.
 */
export function repondreTuteurMoustakchif(
  messageBrut: string,
  ctx: ContexteReponseTuteur,
): ReponseTuteurMoustakchif {
  const texte = messageBrut.trim();
  const norm = normalizeAr(texte);

  if (!texte) {
    return {
      texteAr: 'اكتب سؤالك أو اسم الدرس أو الفعل العلمي الذي يشغلك، وسأجيبك فورًا بخطوات واضحة.',
      suggestionsAr: SUGGESTIONS_INITIALES_TUTEUR.slice(0, 4),
    };
  }

  // 0) إذا كان هناك موضوع سقراطي ينتظر جواب التلميذ:
  if (ctx.sujetEnAttente) {
    const veutExplicationDirecte =
      ctx.forcerExplication ||
      norm === 'اشرح لي' ||
      norm === 'اعطني الشرح' ||
      norm === 'لا اعرف' ||
      norm === 'نسيت' ||
      norm === 'ماعرفتش';

    const entreeAttendue = chercherMotGlossaire(ctx.sujetEnAttente);
    const explication = construireExplicationPourSujet(ctx.sujetEnAttente, ctx.etat);

    if (explication && (veutExplicationDirecte || texte.split(/\s+/).length <= 30)) {
      // إذا كان النص الجديد أمرًا صريحًا مختلفًا (مثل «مراجعاتي») نخرج من السبرة ونتعامل معه
      const estCommandeDirecte =
        norm.includes('مراجعاتي') ||
        norm.includes('تشخيص') ||
        norm.includes('مهمتي') ||
        norm.includes('اخطائي') ||
        norm.includes('اختبار قصير');

      if (!estCommandeDirecte) {
        const verdict =
          entreeAttendue && !ctx.forcerExplication
            ? verdictEssai(entreeAttendue, texte).messageAr
            : 'إليك الشرح الواضح والمختصر كما طلبت:';
        return {
          ...explication,
          texteAr: `${verdict}\n\n${explication.texteAr}`,
          estSondeSocratique: false,
          sujetEnAttente: undefined,
        };
      }
    }
  }

  // 1) الأوامر الذكية السريعة (مراجعاتي، تشخيص مستواي، مهمّة اليوم، راجع أخطائي، اختبار قصير)
  if (norm.includes('مراجعاتي') || norm.includes('جدول المراجعه') || norm.includes('sm 2')) {
    const bilan = construireBilanRappels(ctx.etat);
    return {
      texteAr: bilan.resumeAr,
      qualite: 'forte',
      suggestionsAr: ['ما مهمّتي اليوم؟', 'اختبار قصير', 'راجع أخطائي'],
      actions:
        bilan.dusAujourdhui.length > 0
          ? [
              {
                labelAr: `افتح الدرس المستحقّ: ${bilan.dusAujourdhui[0].titre}`,
                cible: { type: 'lecon', lessonId: bilan.dusAujourdhui[0].id },
              },
            ]
          : [{ labelAr: 'افتح مهمّة اليوم', cible: { type: 'ecran', vers: 'aujourdhui' } }],
    };
  }

  if (norm.includes('تشخيص') || norm.includes('مستواي') || norm.includes('اين وصلت')) {
    const etatEleve = assemblerEtatEleve(ctx.etat, {
      maintenant: ctx.maintenant,
      storage: ctx.storage,
    });
    const lignes = [
      `قراءة سريعة لوضعك الحالي — ${libellePhaseAr(etatEleve.phase)}:`,
      `• الدروس المنجزة: ${nb(etatEleve.leconsTerminees)} من أصل ${nb(etatEleve.leconsTotal)} درسًا.`,
      `• محطّات المنهجية: ${nb(etatEleve.methodo.stationsTerminees)} من ${nb(etatEleve.methodo.totalStations)}.`,
      `• السلسلة النوعية: ${nb(etatEleve.serieQualitative)} ${etatEleve.serieQualitative === 1 ? 'يوم' : 'أيام'}.`,
      etatEleve.joursAvantBac !== null && etatEleve.joursAvantBac >= 0
        ? `• الباقي للبكالوريا: ${nb(etatEleve.joursAvantBac)} يومًا.`
        : '',
      etatEleve.erreursActivesLog[0]
        ? `• أول خطأ مفتوح للإصلاح: ${etatEleve.erreursActivesLog[0].titre}.`
        : '• لا توجد أخطاء مفتوحة في سجلّك حاليًّا.',
    ].filter(Boolean);

    return {
      texteAr: lignes.join('\n'),
      qualite: 'forte',
      suggestionsAr: ['ما مهمّتي اليوم؟', 'مراجعاتي', 'راجع أخطائي'],
      actions: [{ labelAr: 'انتقل إلى مهمّة اليوم', cible: { type: 'ecran', vers: 'aujourdhui' } }],
    };
  }

  if (norm.includes('مهمتي') || norm.includes('مهمه اليوم') || norm.includes('ماذا افعل اليوم')) {
    const bilan = construireBilanRappels(ctx.etat);
    const etatEleve = assemblerEtatEleve(ctx.etat, {
      maintenant: ctx.maintenant,
      storage: ctx.storage,
    });
    const conseil =
      bilan.dusAujourdhui.length > 0
        ? `أولويتك اليوم هي استرجاع «${bilan.dusAujourdhui[0].titre}» (لديك ${nb(bilan.dusAujourdhui.length)} مراجعة مستحقّة) ثم التقدّم بخطوة واحدة في مسارك.`
        : etatEleve.leconsTerminees === 0
          ? 'ابدأ بأوّل درس في الوحدة الأولى (التعبير المورثي) لمدة 10 دقائق فقط؛ البداية الهادئة هي الأهمّ.'
          : 'لا توجد مراجعات متأخرة اليوم — افتح محطّتك التالية في «مساري» أو أنجز إحماء الأسئلة الثلاثة في «تدريباتي».';
    return {
      texteAr: `خطة اليوم المقترحة:\n${conseil}`,
      qualite: 'forte',
      suggestionsAr: ['مراجعاتي', 'اختبار قصير', 'تشخيص مستواي'],
      actions: [{ labelAr: 'افتح الشاشة الرئيسية (مهمّة اليوم)', cible: { type: 'ecran', vers: 'aujourdhui' } }],
    };
  }

  if (norm.includes('اخطائي') || norm.includes('راجع اخطائي') || norm.includes('نقاط ضعفي')) {
    const profil = chargerProfilErreurs(ctx.storage);
    const liste = capitalErreurs(profil);
    if (liste.length === 0) {
      return {
        texteAr:
          'سجلّ أخطائك المعلَنة نظيف حاليًّا. عند استخدام «إحماء الأسئلة الثلاثة» في «تدريباتي»، سأسألك عن سبب أي خطأ يقع لتشكيل خريطة دقيقة لنقاط التثبيت.',
        qualite: 'forte',
        suggestionsAr: ['اختبار قصير', 'ما مهمّتي اليوم؟', 'مراجعاتي'],
        actions: [{ labelAr: 'انتقل إلى تدريباتي', cible: { type: 'ecran', vers: 'exercices' } }],
      };
    }
    const lignes = ['سجلّ أخطائك المعلَنة (من الأكثر تكرارًا):'];
    for (const e of liste.slice(0, 4)) {
      const meta = ERROR_TAXONOMY[e.code];
      const etatTxt = e.fermee ? '✓ مغلق' : `مفتوح (${nb(e.compte)}×)`;
      lignes.push(`• ${meta.labelAr} — ${etatTxt}`);
      if (!e.fermee) lignes.push(`  نصيحة فورية: ${meta.conseilAr}`);
    }
    return {
      texteAr: lignes.join('\n'),
      qualite: 'forte',
      suggestionsAr: ['الفرق بين التحليل والتفسير', 'اختبار قصير', 'مراجعاتي'],
      actions: [{ labelAr: 'افتح ورشات المنهجية', cible: { type: 'ecran', vers: 'methodo' } }],
    };
  }

  if (norm.includes('اختبار قصير') || norm.includes('اسالني') || norm.includes('سؤال سريع')) {
    const questions = tirerTroisQuestionsRappel(ctx.etat);
    const q = questions[0];
    if (q) {
      return {
        texteAr: [
          `سؤال استرجاع سريع من درس «${q.titreLeconAr}»:`,
          q.question,
          '',
          ...q.options.map((opt, idx) => `${nb(idx + 1)}) ${opt}`),
          '',
          'اكتب إجابتك أو اضغط «اشرح لي» لمراجعة التعليل العلمي مباشرة.',
        ].join('\n'),
        qualite: 'forte',
        estSondeSocratique: true,
        sujetEnAttente: q.titreLeconAr,
        suggestionsAr: ['اشرح لي', 'مراجعاتي'],
      };
    }
  }

  // 2) إيماءات الحوار الإنساني والدارجة الجزائرية → ردّ فصيح 100%
  for (const geste of GESTES_DIALOGUE) {
    if (geste.motifs.some((m) => norm.includes(normalizeAr(m)))) {
      return {
        texteAr: geste.reponseAr,
        qualite: 'forte',
        suggestionsAr: geste.suggestionsAr,
      };
    }
  }

  // 3) هل يطلب التلميذ شرحًا مباشرًا دون تمهيد أم يستفيد من سؤال سقراطي أولًا؟
  const reqNettoyee = nettoyerAmorcesQuestion(texte);
  const entreeGl = chercherMotGlossaire(reqNettoyee || texte);
  const demandeExplicationDirecte =
    ctx.forcerExplication ||
    estQuestionExpliciteVerbe(norm) ||
    norm.startsWith('اشرح') ||
    norm.startsWith('فسر') ||
    norm.startsWith('فهمني') ||
    norm.startsWith('لخص') ||
    norm.startsWith('وضح') ||
    norm.startsWith('عرف') ||
    norm.startsWith('ما الفرق') ||
    norm.startsWith('الفرق بين') ||
    norm.startsWith('كيف');

  // إذا وجدنا مصطلحًا أو فعلًا ولم يطلب التلميذ تخطّي التمهيد: نطرح سؤالًا سقراطيًّا واحدًا أوّلًا
  if (entreeGl && !demandeExplicationDirecte) {
    return {
      texteAr: `${entreeGl.questionSocratiqueAr}\n\nأجب بجملة قصيرة من ذاكرتك أوّلًا — وإن أردت الشرح فورًا اضغط «اشرح لي».`,
      qualite: 'forte',
      estSondeSocratique: true,
      sujetEnAttente: texte,
      suggestionsAr: ['اشرح لي', 'لا أعرف'],
    };
  }

  // 4) الشرح المباشر من مصادر التطبيق الحقيقية
  const explication = construireExplicationPourSujet(texte, ctx.etat);
  if (explication) return explication;

  // 5) احتياط صادق وبنّاء عند عدم وجود مطابقة
  return {
    texteAr:
      'لم أجد مطابقة واضحة لهذا السؤال في دروس المقرّر الحالي. جرّب كتابة اسم الدرس (مثل: الاستنساخ، الإنزيم، المشبك، المناعة الخلوية) أو فعل التعليمة (حلّل، فسّر، استنتج)، أو افتح البحث الشامل.',
    qualite: 'faible',
    suggestionsAr: ['الاستنساخ', 'الفرق بين التحليل والتفسير', 'مراجعاتي', 'تشخيص مستواي'],
    actions: [{ labelAr: 'افتح البحث الشامل في الدروس', cible: { type: 'ecran', vers: 'recherche' } }],
  };
}
