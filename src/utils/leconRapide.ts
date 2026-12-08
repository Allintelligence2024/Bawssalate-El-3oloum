// منطق المسار السريع للدرس (3 خطوات مباشرة · ~8 دقائق بأسلوب Duolingo BAC).
// دالّات نقية وقابلة للاختبار الوحدوي لتوليد بطاقات التثبيت، بطاقة جملة الباك،
// الملخّص العربي القصير البديل، وتوافق المراحل مع البنية المحفوظة في الحالة.

import type { LessonGoldSummary } from '../data/lessonGoldSummaries';
import type { QcmDeLecon } from '../data/qcmLecons';
import type { ProgressionLecon } from '../types';

export type CategorieCarte = 'mecanisme' | 'preuve' | 'piege';

export interface CarteExerciceRapide {
  id: string;
  categorie: CategorieCarte;
  badgeAr: string;
  question: string;
  options: string[];
  bonneReponse: string;
  explication: string;
}

export interface EtapeLeconMeta {
  index: 0 | 1 | 2;
  titreAr: string;
  dureeAr: string;
  sousTitreAr: string;
}

export const ETAPES_LECON: readonly EtapeLeconMeta[] = [
  { index: 0, titreAr: 'افهم الفكرة', dureeAr: '3 د', sousTitreAr: 'السؤال، الآلية والشكل الأساسي' },
  { index: 1, titreAr: 'ثبّت بالتمرين', dureeAr: '3 د', sousTitreAr: '3 بطاقات سريعة: آلية · دليل · فخّ الباك' },
  { index: 2, titreAr: 'جملة الباك والملخّص', dureeAr: '2 د', sousTitreAr: 'صياغة الباك · بطاقة الدرس · الملخّص الصوتي' },
] as const;

export const DUREE_LECON_RAPIDE_MIN = 8;

/** تجزئة حتمية خفيفة بدون Math.random (نفس القيم في كلّ جهاز وجلسة). */
function hache(cle: string): number {
  let h = 2166136261;
  for (let i = 0; i < cle.length; i++) {
    h ^= cle.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** خلط حتمي للخيارات يضمن عدم ظهور الإجابة الصحيحة دائمًا في المرتبة الأولى. */
export function melangerOptions(options: string[], graine: string): string[] {
  const uniques = Array.from(new Set(options.map((o) => o.trim()).filter(Boolean)));
  const arr = [...uniques];
  let etat = hache(graine) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    etat = (Math.imul(etat, 1664525) + 1013904223) >>> 0;
    const j = etat % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * الدروس التي تمثّل مصفوفة `mechanismAr` فيها تسلسلًا زمنيًا/سببيًا حقيقيًا (خطوة ← خطوة تالية)
 * وليست تعريفات ثابتة أو مقارنات متوازية (مثل P مقابل S، أو مثبّط تنافسي مقابل لاتنافسي).
 */
export const LECONS_MECANISME_SEQUENTIEL = new Set<string>([
  'lecon_transcription',
  'phase2_chapitres_3_4',
  'd1-u3-l1-enzyme',
  'immunity_memory_response',
  'immunity_hiv_aids',
  'phase9_chapitres_17_18',
  'phase11_chapitres_21_22_2',
  'd2-u6-l2-jagendorf',
  'phase12_chapitres_23_24',
  'd2-u6-l3-calvin',
  'phase13_chapitres_25_26_2',
  'phase14_chapitres_27_28',
  'phase17_chapitres_33_34_2',
  'phase21_chapitres_41_42',
]);

/** عبارات استنتاجية أو تعريفية أو عناوين مقارنة لا تصلح كخطوة في سؤال «بعد خطوة...». */
const MOTIFS_NON_SEQUENTIELS =
  /^(?:الاستنتاج|الحلقة|الحصيلة|الشاهد|الفرق|المقارنة|الإنزيم|الانزيم|الموقع الفع|الموجات|حدود|التشوه|التخمر|المثبط|نواتج|يحدّ?ها|يتميّ?ز|تتميّ?ز|يتكوّ?ن|تتكوّ?ن|يضمّ?|تضمّ?|يشمل|تشمل|يدلّ?\s+ذلك|تُ?عدّ?|يُ?عدّ?|الحرارة المرتفعة|التبريد|البرودة|الـ?\s?pH|في الظلام|دورة\s)/;

export function estEtapeSequentielle(etape: string): boolean {
  const propre = etape.trim();
  if (propre.length < 14) return false;
  if (MOTIFS_NON_SEQUENTIELS.test(propre)) return false;
  return true;
}

/** يختار أفضل عبارة تفسيرية/تركيبية للردّ على سؤال الدرس (`missionAr`) في بطاقة الفهم. */
function choisirEnonceCle(lecon: LessonGoldSummary): string {
  const etapes = lecon.mechanismAr.map((s) => s.trim()).filter(Boolean);
  if (etapes.length === 0) return lecon.evidenceAr;
  const explicite = etapes.find((s) => s.startsWith('الاستنتاج') || s.includes('⟵') || s.includes('←'));
  if (explicite) return explicite;
  // تجنّب اختيار سطر «الشاهد» التمهيدي إذا وُجدت عبارة شارحة بعدها
  const nonTemoin = etapes.find((s) => !s.startsWith('الشاهد') && !s.startsWith('يقع مقر') && s.length >= 20);
  return nonTemoin ?? etapes[0];
}

/**
 * يبني 3 بطاقات تفاعلية سريعة للخطوة 2:
 *  1) تسلسل الآلية (حصريًا للدروس ذات الخطوات المتسلسلة زمنيًا) أو بطاقة فهم/تطبيق مستهدفة
 *  2) الدليل العلمي / الاسترجاع (من qcm.rappel أو evidenceAr)
 *  3) فخّ الباك (من qcm.pieges[0] أو commonErrorAr)
 */
export function construireCartesExercice(
  lessonId: string,
  lecon: LessonGoldSummary,
  qcm?: QcmDeLecon
): CarteExerciceRapide[] {
  const cartes: CarteExerciceRapide[] = [];

  // 1) بطاقة تسلسل الآلية — فقط للدروس المتسلسلة فعلًا وبخطوات غير استنتاجية/تعريفية
  const pairesSequentielles: number[] = [];
  if (LECONS_MECANISME_SEQUENTIEL.has(lessonId) && lecon.mechanismAr.length >= 3) {
    for (let i = 0; i < lecon.mechanismAr.length - 1; i++) {
      if (estEtapeSequentielle(lecon.mechanismAr[i]) && estEtapeSequentielle(lecon.mechanismAr[i + 1])) {
        pairesSequentielles.push(i);
      }
    }
  }

  if (pairesSequentielles.length > 0) {
    const idx = pairesSequentielles[hache(`${lessonId}:seq`) % pairesSequentielles.length];
    const precedente = lecon.mechanismAr[idx];
    const bonne = lecon.mechanismAr[idx + 1];
    const autres = lecon.mechanismAr.filter((s, j) => j !== idx && j !== idx + 1 && s !== bonne);
    const distracteurs = autres.slice(0, 2);
    if (distracteurs.length < 2 && lecon.commonErrorAr) {
      distracteurs.push(lecon.commonErrorAr);
    }
    cartes.push({
      id: `${lessonId}:mecanisme`,
      categorie: 'mecanisme',
      badgeAr: 'تسلسل الآلية',
      question: `بعد خطوة: «${precedente}»، ماذا يحدث مباشرةً في الآلية؟`,
      options: melangerOptions([bonne, ...distracteurs], `${lessonId}:seq-opt`),
      bonneReponse: bonne,
      explication: `التسلسل الصحيح: بعد «${precedente}» تأتي خطوة «${bonne}».`,
    });
  } else if (qcm?.pieges && qcm.pieges.length >= 2) {
    const piege2 = qcm.pieges[1];
    const bonne = piege2.options[0];
    cartes.push({
      id: `${lessonId}:mecanisme`,
      categorie: 'mecanisme',
      badgeAr: 'فهم وتطبيق',
      question: piege2.question,
      options: melangerOptions(piege2.options, `${lessonId}:concept-piege`),
      bonneReponse: bonne,
      explication: piege2.explication,
    });
  } else if (lecon.mechanismAr.length > 0) {
    const bonne = choisirEnonceCle(lecon);
    const dist1 = lecon.commonErrorAr;
    const termeCle = lecon.vocabulary[0] ?? 'المفهوم الأساسي';
    const dist2 = `الاكتفاء بوصف ظاهر الوثيقة دون ربطه بـ «${termeCle}» وتفسير العلاقة السببية.`;
    cartes.push({
      id: `${lessonId}:mecanisme`,
      categorie: 'mecanisme',
      badgeAr: 'فهم المفهوم',
      question: lecon.missionAr || 'أيّ عبارة تشرح بدقّة المفهوم الأساسي في هذا الدرس؟',
      options: melangerOptions([bonne, dist1, dist2], `${lessonId}:concept-opt`),
      bonneReponse: bonne,
      explication: `الإجابة الدقيقة: ${bonne}`,
    });
  } else if (qcm?.rappel) {
    const bonne = qcm.rappel.options[0];
    cartes.push({
      id: `${lessonId}:mecanisme`,
      categorie: 'mecanisme',
      badgeAr: 'فهم الآلية',
      question: qcm.rappel.question,
      options: melangerOptions(qcm.rappel.options, `${lessonId}:mec-opt`),
      bonneReponse: bonne,
      explication: qcm.rappel.explication,
    });
  }

  // 2) بطاقة الدليل العلمي / الاسترجاع الأساسي
  if (qcm?.rappel && cartes.every((c) => c.question !== qcm.rappel.question)) {
    const bonne = qcm.rappel.options[0];
    cartes.push({
      id: `${lessonId}:preuve`,
      categorie: 'preuve',
      badgeAr: 'الدليل العلمي',
      question: qcm.rappel.question,
      options: melangerOptions(qcm.rappel.options, `${lessonId}:preuve-opt`),
      bonneReponse: bonne,
      explication: qcm.rappel.explication,
    });
  } else {
    const bonne = lecon.evidenceAr;
    const dist1 = lecon.commonErrorAr;
    const dist2 =
      lecon.mechanismAr[0] && lecon.mechanismAr[0] !== bonne
        ? `مجرّد افتراض نظري دون سند تجريبي حول: ${lecon.vocabulary[0] ?? 'الظاهرة'}`
        : 'ملاحظة ظاهرية فقط لا تثبت الآلية العلمية للدرس';
    cartes.push({
      id: `${lessonId}:preuve`,
      categorie: 'preuve',
      badgeAr: 'الدليل العلمي',
      question: lecon.recallQuestionAr || 'أيّ دليل تجريبي أو وثائقي يثبت فكرة هذا الدرس في الباك؟',
      options: melangerOptions([bonne, dist1, dist2], `${lessonId}:preuve-fb`),
      bonneReponse: bonne,
      explication: `الدليل المعتمد في الباك: ${lecon.evidenceAr}`,
    });
  }

  // 3) بطاقة فخّ الباك
  const piegeCurate = qcm?.pieges?.[0];
  if (piegeCurate) {
    const bonne = piegeCurate.options[0];
    cartes.push({
      id: `${lessonId}:piege`,
      categorie: 'piege',
      badgeAr: 'فخّ الباك',
      question: piegeCurate.question,
      options: melangerOptions(piegeCurate.options, `${lessonId}:piege-opt`),
      bonneReponse: bonne,
      explication: piegeCurate.explication,
    });
  } else {
    const bonne =
      lecon.mechanismAr[lecon.mechanismAr.length - 1] ??
      lecon.evidenceAr;
    const erreur = lecon.commonErrorAr;
    const distracteur2 = `الاكتفاء بذكر المصطلح «${lecon.vocabulary[0] ?? 'الآلية'}» دون ربطه بالنتيجة التجريبية.`;
    cartes.push({
      id: `${lessonId}:piege`,
      categorie: 'piege',
      badgeAr: 'فخّ الباك',
      question: 'انتبه من الخطأ الشائع في مواضيع البكالوريا — أيّ عبارة صحيحة علميًّا؟',
      options: melangerOptions([bonne, erreur, distracteur2], `${lessonId}:piege-fb`),
      bonneReponse: bonne,
      explication: `الفخّ الذي يجب تفاديه: ${erreur}`,
    });
  }

  return cartes;
}

/**
 * بطاقة التحقّق من صياغة الباك في الخطوة 3 («جملة الباك»).
 */
export function construireCarteBac(
  lessonId: string,
  lecon: LessonGoldSummary,
  qcm?: QcmDeLecon
): CarteExerciceRapide {
  if (qcm?.synthese) {
    const bonne = qcm.synthese.options[0];
    return {
      id: `${lessonId}:bac`,
      categorie: 'preuve',
      badgeAr: 'جملة الباك',
      question: qcm.synthese.question,
      options: melangerOptions(qcm.synthese.options, `${lessonId}:bac-opt`),
      bonneReponse: bonne,
      explication: qcm.synthese.explication,
    };
  }
  const conclusion = lecon.mechanismAr[lecon.mechanismAr.length - 1] ?? lecon.evidenceAr;
  const dist1 = lecon.commonErrorAr;
  const dist2 = 'الظاهرة تحدث عشوائيًّا دون علاقة بالوثيقة أو شروط التجربة.';
  return {
    id: `${lessonId}:bac`,
    categorie: 'preuve',
    badgeAr: 'جملة الباك',
    question: 'أيّ خلاصة تُكتب بصياغة علمية سليمة في ورقة البكالوريا؟',
    options: melangerOptions([conclusion, dist1, dist2], `${lessonId}:bac-fb`),
    bonneReponse: conclusion,
    explication: `الصياغة السليمة: ${conclusion}`,
  };
}

/**
 * نصّ ملخّص عربي قصير (للقراءة الصوتية التلقائية عند عدم توفّر ملف MP3 مسجّل).
 */
export function construireResumeCourtAr(lecon: LessonGoldSummary, titre: string): string {
  const conclusion = lecon.mechanismAr[lecon.mechanismAr.length - 1] ?? '';
  return [
    `ملخّص درس ${titre}.`,
    `الفكرة الأساسية تجيب عن السؤال: ${lecon.missionAr}`,
    conclusion ? `الخلاصة العلمية: ${conclusion}.` : '',
    `الدليل في البكالوريا: ${lecon.evidenceAr}`,
    `انتبه من الفخّ الشائع: ${lecon.commonErrorAr}`,
  ]
    .filter(Boolean)
    .join(' ');
}

/** تحديد خطوة البداية عند العودة لدرس بدأه التلميذ سابقًا (متوافق مع phases 1..6). */
export function etapeInitialeDepuisProgression(progression?: ProgressionLecon): 0 | 1 | 2 {
  const n = progression?.phases?.length ?? 0;
  if (n >= 4) return 2;
  if (n >= 2) return 1;
  return 0;
}

/** تحويل الخطوة المنجزة (0، 1، 2) إلى مصفوفة المراحل المتوافقة مع الحالة وبطاقة الدرس. */
export function phasesPourEtape(etape: 0 | 1 | 2): number[] {
  if (etape === 0) return [1, 2];
  if (etape === 1) return [1, 2, 3, 4];
  return [1, 2, 3, 4, 5, 6];
}
