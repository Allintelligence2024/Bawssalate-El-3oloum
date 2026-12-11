// أنواع سجلّ البكالوريا الرسمي الموحّد (مصدر الحقيقة الوحيد) + نظام الحلقات (/20) + تحدّي الوثيقة (5 د).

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

export interface QuestionDefiDocument {
  id: string;
  /** نوع المهارة المستهدفة في سلّم التصحيح الوزاري */
  etapeLabel: 'قراءة الوثيقة' | 'الاستنتاج العلمي' | 'فخّ المصحّح (0.25 ن)';
  question: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  explication: string;
}

export interface DefiDocumentBacItem {
  id: string;
  sujetId: string;
  annee: number;
  uniteId: string;
  figureCle: string;
  titre: string;
  contexteCourt: string;
  questions: [QuestionDefiDocument, QuestionDefiDocument, QuestionDefiDocument];
}
