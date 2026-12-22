// أنواع سجلّ البكالوريا الرسمي الموحّد (مصدر الحقيقة الوحيد) + نظام الحلقات (/20) + تحدّي الوثيقة (3 خطوات فعّالة).

export type {
  Consigne,
  ExerciceOfficiel,
  Fidelite,
  PartieExercice,
  SujetOfficiel,
  VerbeConsigne,
} from '../sujetsOfficiels';

export interface ScoreEpisodeBac {
  sujetId: string;
  exercice: 1 | 2 | 3;
  /** النقطة المحصّلة بمضاعفات 0.25 */
  note: number;
  /** السلّم الرسمي للتمرين: 5 أو 7 أو 8 */
  bareme: number;
  /** عدد مؤشّرات 0.25 ن المؤشّر عليها */
  coches: number;
  totalIndicateurs: number;
  majLe: string;
}

export interface BilanEpisodesSujet {
  sujetId: string;
  ex1: ScoreEpisodeBac | null;
  ex2: ScoreEpisodeBac | null;
  ex3: ScoreEpisodeBac | null;
  episodesFaits: number;
  totalNote: number;
  totalBareme: number;
}

/* ── تحدّي الوثيقة (المختبر الجديد: 3 خطوات فعّالة) ── */

export interface CibleDocumentBac {
  id: string;
  /** اسم السلسلة في الرسم (يطابق SerieFigure.nom) أو اسم المجموعة للأعمدة */
  serieNom?: string;
  /** قيمة X (للمنحنى/الأعمدة) */
  x?: number;
  /** قيمة Y المتوقعة */
  y?: number;
  /** مفتاح خلية للجدول/مخطط بديل: "row:col" */
  cellKey?: string;
  /** وصف قصير لما يمثّله الهدف (يظهر عند القفل) */
  labelAr: string;
  /** القيمة المعروضة في شريط الاستخراج */
  valeurAr: string;
}

export interface EtapePinBac {
  mission: string;
  /** 1 أو 2 أهداف يجب لمسها */
  cibles: [CibleDocumentBac] | [CibleDocumentBac, CibleDocumentBac];
  /** رسالة عند لمس نقطة غير مستهدفة (تُستعمل كنموذج؛ المكوّن يولّد التغذية حسب النقطة) */
  indiceNonCibleAr: string;
  /** شريط البيانات المستخرجة بعد القفل */
  bandeDonneesAr: string;
}

export interface ChoixTrouBac {
  texte: string;
  correct: boolean;
  explication: string; // لماذا صحيح/فخ (قصير ONEC)
}

export interface TrouBac {
  id: string;
  etiquette: string; // مثال: ① القراءة المقارنة
  choix: [ChoixTrouBac, ChoixTrouBac, ChoixTrouBac];
}

export interface EtapeAssemblageBac {
  instruction: string;
  /** أجزاء القالب حول الفجوات (طول = trous.length + 1) */
  templateAvant: string;
  templateMilieu: [string, string]; // بين 1-2 وبين 2-3
  templateApres: string;
  trous: [TrouBac, TrouBac, TrouBac];
}

export interface SegmentCopieBac {
  id: string;
  texte: string;
  estFautif: boolean;
  /** شرح الخطأ (يظهر بعد التصحيح) */
  explicationErreur?: string;
}

export interface CorrectionChoixBac {
  texte: string;
  correct: boolean;
  explication: string;
}

export interface EtapeStyloRougeBac {
  instruction: string;
  /** سطران (جملتان)؛ كل سطر مقطّع إلى مقاطع قابلة للنقر */
  lignes: [SegmentCopieBac[], SegmentCopieBac[]];
  /** اختيار التصحيح بعد رصد المقطع الخاطئ */
  correctionPrompt: string;
  corrections: [CorrectionChoixBac, CorrectionChoixBac];
}

export interface DefiDocumentBacItem {
  id: string;
  sujetId: string;
  annee: number;
  uniteId: string;
  figureCle: string;
  titre: string;
  contexteCourt: string;
  etape1Pin: EtapePinBac;
  etape2Assemblage: EtapeAssemblageBac;
  etape3StyloRouge: EtapeStyloRougeBac;
  /** الفقرة النموذجية الجاهزة للباك */
  redactionModele: string;
  /** فكرة الباك التي لا تُنسى (سطر واحد) */
  ideeBac: string;
}

/** @deprecated توافق قديم — لم يعد مستعملاً في الواجهة الجديدة */
export interface QuestionDefiDocument {
  id: string;
  etapeLabel: 'قراءة الوثيقة' | 'الاستنتاج العلمي' | 'فخّ المصحّح (0.25 ن)';
  question: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  explication: string;
}
