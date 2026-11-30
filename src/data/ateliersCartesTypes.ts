// أنواع بيانات ورشات الخرائط الذهنية التفاعلية (30 ورشة تغطّي كل المجالات والوحدات الـ 11).

export type DomaineAtelierId = 'd1' | 'd2' | 'd3';

export type CategorieAtelier = 'mecanisme' | 'cas';

export type ThemeSvgAtelier =
  | 'proteine'
  | 'immunite'
  | 'orogenese'
  | 'terre'
  | 'chaine'
  | 'cycle'
  | 'synapse'
  | 'energie';

export interface NoeudCarte {
  id: string;
  /** تسمية مختصرة واضحة داخل الرسم التفاعلي SVG */
  etiquetteSvg: string;
  /** سطر ثانوي صغير يظهر داخل الرسم بعد تثبيت العقدة (المكان أو العمق أو النتيجة) */
  sousTagSvg: string;
  /** نص بطاقة الاختيار التي ينقر عليها التلميذ */
  titreCarte: string;
  /** شرح علمي مركّز يظهر عند النقر على العقدة في الخريطة المكتملة */
  detail: string;
  /** سؤال موجّه قصير يزيل كل غموض قبل الاختيار */
  questionGuide: string;
  /** تلميح بيداغوجي محدّد من المستكشف عند الخطأ */
  indice: string;
}

export interface LienCauseEffet {
  id: string;
  cause: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  explication: string;
}

export interface QuestionVerifCarte {
  id: string;
  question: string;
  options: [string, string, string];
  bonneIndex: 0 | 1 | 2;
  explication: string;
}

export interface AtelierCarteSpec {
  id: string;
  domaineId: DomaineAtelierId;
  uniteId: string;
  uniteNumero: number;
  categorie: CategorieAtelier;
  surtitre: string;
  titre: string;
  resumeCourt: string;
  duree: string;
  lessonId: string;
  themeSvg: ThemeSvgAtelier;
  /** تسميات اختيارية لمناطق الرسم التفاعلي حتى يتخصّص كل مخطّط لحالته العلمية بدقّة */
  zonesSvg?: string[];
  noeuds: NoeudCarte[];
  liens: LienCauseEffet[];
  verification: QuestionVerifCarte[];
  pointsCles: string[];
  audioResume: string;
}
