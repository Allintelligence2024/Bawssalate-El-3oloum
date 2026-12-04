// src/utils/youtubeCompanion.ts
// وضع «مرافق اليوتيوب (5 دقائق ضدّ وهم الفهم)»:
// يختار التلميذ الوحدة التي شاهدها للتوّ عند كتفي أو شاوش ← 5 أسئلة خاطفة
// (3 استرجاع دقيق من دروس الوحدة + 1 فخّ رسمي للوحدة + 1 فعل أدائي منهجي)
// ثمّ يخرج بحكم صادق: «فهم حقيقي ✓» أو «وهم الفهم تاع الفيديو — راجع هاد النقاط!».

import { QCM_LECONS } from '../data/qcmLecons';
import { UNITE_PAR_ID, UNITES } from '../data/programme';

export interface QuestionYoutubeCheck {
  id: string;
  type: 'rappel' | 'piege' | 'verbe';
  badgeAr: string;
  question: string;
  options: string[];
  correctIndex: number;
  explication: string;
}

export interface SessionYoutubeCheck {
  uniteId: string;
  uniteNumero: number;
  uniteTitre: string;
  questions: QuestionYoutubeCheck[];
}

export interface ResultatYoutubeCheck {
  score: number;
  total: number;
  verdict: 'solide' | 'illusion';
  titreAr: string;
  messageAr: string;
  pointsARevoir: string[];
}

const QUESTION_VERBE_PAR_DOMAINE: Record<string, Omit<QuestionYoutubeCheck, 'id' | 'type' | 'badgeAr'>> = {
  d1: {
    question:
      'في تمرين حول هذه الوحدة طُلب «فسّر نتائج الوثيقة 2». ما الإجراء المطلوب بالضبط على ورقة الباك؟',
    options: [
      'ربط الملاحظة الظاهرة في الوثيقة بالآلية الجزيئية المسبّبة لها (لأنّ… ممّا أدّى إلى…)',
      'الاكتفاء بقراءة الأرقام وتزايد أو تناقص المنحنى دون ذكر السبب',
      'كتابة ملخّص شامل للوحدة دون الإشارة إلى معطيات الوثيقة 2',
    ],
    correctIndex: 0,
    explication: 'التفسير يجيب دائمًا عن «لماذا حدثت هذه النتيجة؟» بربط الدليل بالآلية العلمية.',
  },
  d2: {
    question:
      'أمامك منحنى يتغيّر فيه تركيز O₂ وAPG عند قطع الضوء. طُلب منك «حلِّل المنحنى». ماذا تفعل؟',
    options: [
      'تعرّف بالوثيقة وتقسّمها إلى مجالات (في الضوء / في الظلام) بالقيم والاتجاهات ثمّ تختم باستنتاج مختصر',
      'تشرح تفاعلات حلقة كالفن كاملة قبل قراءة أرقام المنحنى',
      'تكتب المعادلة الإجمالية للتركيب الضوئي فقط',
    ],
    correctIndex: 0,
    explication: 'التحليل يبدأ بتعريف الوثيقة وقراءة تغيراتها الدقيقة قبل الخروج باستنتاج.',
  },
  d3: {
    question:
      'في تمرين جيولوجي طُلب «قارن بين بؤر الزلازل في المنطقة (أ) والمنطقة (ب)». كيف تضمن العلامة الكاملة؟',
    options: [
      'ذكر أوجه التشابه والاختلاف بين الحالتين بالأعماق والقيم ثمّ الخروج بدلالة جيولوجية (استنتاج)',
      'وصف المنطقة (أ) فقط وترك المنطقة (ب) للقارئ',
      'رسم خريطة العالم دون استغلال أرقام الوثيقة',
    ],
    correctIndex: 0,
    explication: 'المقارنة في العلوم تتطلّب تقابلًا واضحًا بين الحالتين متبوعًا باستنتاج علمي.',
  },
};

export function composerYoutubeCheck(uniteId: string): SessionYoutubeCheck {
  const unite = UNITE_PAR_ID[uniteId] ?? UNITES[0];
  const lecons = [...(unite.prerequis ?? []), ...unite.lessonIds];
  const questions: QuestionYoutubeCheck[] = [];

  // 1) 3 أسئلة استرجاع نشط من الوحدة المختارة
  for (const lid of lecons) {
    const qcm = QCM_LECONS[lid];
    if (!qcm) continue;
    if (questions.length < 3) {
      questions.push({
        id: `yt-r-${lid}`,
        type: 'rappel',
        badgeAr: 'استرجاع نشط بعد الفيديو',
        question: qcm.rappel.question,
        options: qcm.rappel.options,
        correctIndex: 0,
        explication: qcm.rappel.explication,
      });
    }
    if (questions.length < 3 && qcm.synthese) {
      questions.push({
        id: `yt-s-${lid}`,
        type: 'rappel',
        badgeAr: 'فهم الآلية',
        question: qcm.synthese.question,
        options: qcm.synthese.options,
        correctIndex: 0,
        explication: qcm.synthese.explication,
      });
    }
    if (questions.length >= 3) break;
  }

  // 2) سؤال فخّ رسمي للوحدة (تجنّب الخطأ القاتل)
  const piege = unite.piegesAr[0] ?? 'الخلط بين الملاحظة الوثائقية والتفسير العلمي.';
  questions.push({
    id: `yt-p-${unite.id}`,
    type: 'piege',
    badgeAr: 'فخّ شائع في الامتحان',
    question: `أيّ عبارة تُعدّ فخًّا قاتلًا يجب تجنّبه في وحدة «${unite.titre}»؟`,
    options: [
      piege,
      'الالتزام بالمصطلحات العلمية الدقيقة واستغلال الأرقام من السند قبل الاستنتاج',
      'ربط البنية الجزيئية بالوظيفة الحيوية وفق معطيات التمرين',
    ],
    correctIndex: 0,
    explication: `هذا أحد الفخاخ الرسمية المتكرّرة في ${unite.titre}: ${piege}`,
  });

  // 3) سؤال فعل أدائي منهجي مرتبط بمجال الوحدة
  const verbeQ = QUESTION_VERBE_PAR_DOMAINE[unite.domaineId] ?? QUESTION_VERBE_PAR_DOMAINE.d1;
  questions.push({
    id: `yt-v-${unite.id}`,
    type: 'verbe',
    badgeAr: 'منهجية الورقة',
    ...verbeQ,
  });

  return {
    uniteId: unite.id,
    uniteNumero: unite.numero,
    uniteTitre: unite.titre,
    questions,
  };
}

export function evaluerYoutubeCheck(
  session: SessionYoutubeCheck,
  reponses: Record<string, number>,
): ResultatYoutubeCheck {
  let score = 0;
  const pointsARevoir: string[] = [];

  for (const q of session.questions) {
    if (reponses[q.id] === q.correctIndex) {
      score += 1;
    } else {
      pointsARevoir.push(`${q.badgeAr}: ${q.explication}`);
    }
  }

  const total = session.questions.length;
  const solide = score >= Math.max(4, total - 1);

  return {
    score,
    total,
    verdict: solide ? 'solide' : 'illusion',
    titreAr: solide
      ? 'فهم حقيقي ✓ — ماشي وهم فيديو!'
      : 'انتبه: هذا «وهم الفهم» تاع اليوتيوب!',
    messageAr: solide
      ? `ضبطت ${score} من ${total} في «${session.uniteTitre}» بعد الفيديو. الآن ثبّتها بتمرين وثائق أو نصّ علمي باش تضمن العلامة الكاملة.`
      : `شفت الفيديو وفهمت الشرح، بصح ضاعت منك ${total - score} نقاط من ${total} عند التطبيق المباشر. راجع النقاط بالأسفل قبل الانتقال لفيديو آخر.`,
    pointsARevoir,
  };
}
