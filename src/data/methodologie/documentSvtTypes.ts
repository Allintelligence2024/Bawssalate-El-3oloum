// src/data/methodologie/documentSvtTypes.ts
// أنواع TypeScript صارمة لمحرّك عرض الوثائق العلمية التفاعلية (SVG/HTML RTL) في المنهجية.
// 4 قوالب قابلة لإعادة الاستخدام في المحطّات 2–4، التحقيقات، وبنك الوحدات:
//   - courbe (منحنيات تجريبية، حركية إنزيمية، تسجيلات غشائية، سرعة الموجات الزلزالية)
//   - barres (أعمدة مقارنة رقمية)
//   - tableau (جداول تجريبية/مقارنة محاذية لـ 390px)
//   - couches_bandes (مقاطع جيولوجية عمودية أو شرائط مغناطيسية متناظرة)

export type CouleurSerieSvt = 'bleu' | 'ambre' | 'emeraude' | 'rose';

export interface AxeDocumentSvt {
  labelAr: string;
  unite?: string;
  min: number;
  max: number;
  ticks: readonly number[];
}

export interface SerieCourbeSvt {
  id: string;
  labelAr: string;
  couleur: CouleurSerieSvt;
  style?: 'plein' | 'pointille';
  /** نقاط [x, y] — تتوقّف السلسلة عند آخر نقطة دون ربط وهمي (مثلاً اختفاء S عند 2900 km). */
  points: readonly (readonly [number, number])[];
}

export interface MarqueurVerticalSvt {
  x: number;
  labelCourt: string;
  couleur?: 'ambre' | 'rose' | 'bleu';
}

export interface BaselineHorizontalSvt {
  y: number;
  labelCourt: string;
}

export interface DocumentCourbeSpec {
  kind: 'courbe';
  titreAr: string;
  sousTitreAr?: string;
  axeX: AxeDocumentSvt;
  axeY: AxeDocumentSvt;
  series: readonly SerieCourbeSvt[];
  marqueurs?: readonly MarqueurVerticalSvt[];
  baselineY?: BaselineHorizontalSvt;
  noteBasAr?: string;
}

export interface BarreItemSvt {
  labelAr: string;
  valeur: number;
  valeurAffichee?: string;
  couleur: CouleurSerieSvt;
}

export interface GroupeBarresSvt {
  labelAr: string;
  barres: readonly BarreItemSvt[];
}

export interface DocumentBarresSpec {
  kind: 'barres';
  titreAr: string;
  sousTitreAr?: string;
  uniteAr: string;
  maxY: number;
  groupes: readonly GroupeBarresSvt[];
  legende?: readonly { labelAr: string; couleur: CouleurSerieSvt }[];
  noteBasAr?: string;
}

export interface LigneTableauSvt {
  enteteAr: string;
  cellules: readonly string[];
  accent?: 'normal' | 'alerte';
}

export interface DocumentTableauSpec {
  kind: 'tableau';
  titreAr: string;
  sousTitreAr?: string;
  colonnes: readonly string[];
  lignes: readonly LigneTableauSvt[];
  noteBasAr?: string;
}

export interface CoucheVerticaleSvt {
  id: string;
  nomAr: string;
  detailCourtAr?: string;
  couleur: CouleurSerieSvt | 'slate' | 'violet';
  hauteurRel?: number;
}

export interface BandeMagnetiqueSvt {
  /** إشارة الشذوذ المغناطيسي (+1 موجب / −1 سالب) — تُعرض متناظرةً حول محور الظهرة. */
  signe: 1 | -1;
  largeurRel: number;
  ageLabelCourt?: string;
}

export interface DocumentCouchesVerticalSpec {
  kind: 'couches_bandes';
  orientation: 'vertical';
  titreAr: string;
  sousTitreAr?: string;
  flecheHautAr?: string;
  flecheBasAr?: string;
  couches: readonly CoucheVerticaleSvt[];
  noteBasAr?: string;
}

export interface DocumentCouchesSymetriqueSpec {
  kind: 'couches_bandes';
  orientation: 'symetrique';
  titreAr: string;
  sousTitreAr?: string;
  axeCentralAr: string;
  flecheDirectionAr?: string;
  /** إظهار علامات ووسيلة الشذوذ المغناطيسي (+/−) — الافتراضي true. */
  afficherLegendeMagnetique?: boolean;
  /** الشرائط من المحور نحو الخارج (تُنسَخ متناظرةً يمينًا ويسارًا تلقائيًا). */
  bandes: readonly BandeMagnetiqueSvt[];
  noteBasAr?: string;
}

export type DocumentSvtSpec =
  | DocumentCourbeSpec
  | DocumentBarresSpec
  | DocumentTableauSpec
  | DocumentCouchesVerticalSpec
  | DocumentCouchesSymetriqueSpec;
