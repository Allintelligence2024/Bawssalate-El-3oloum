// مخطّطات للتسمية (P1.6) — 6 مخطّطات ذات أولوية، مرسومة بـ SVG مبسّط داخل التطبيق (بلا صور، بلا شبكة).
// كلّ مخطّط: أشكال زخرفية + مناطق مرقّمة لها اسم. التلميذ ينقر المنطقة ثمّ ينقر البطاقة المناسبة.
// المحتوى مطابق لمصطلحات الملخّصات الذهبية؛ يُراجَع في تدفّق P0.5 (مطابقة الرسم للكتاب المدرسي).

export interface ZoneSchema {
  id: string;
  nom: string;
  /** موضع الرقم (إحداثيات viewBox) */
  x: number;
  y: number;
}

export interface FormeSchema {
  type: 'rect' | 'ellipse' | 'path' | 'line' | 'circle' | 'text';
  attrs: Record<string, string | number>;
  texte?: string;
}

export interface Schema {
  id: string;
  titre: string;
  unite: number;
  /** الدرس المرجعي لفتحه بعد التمرين */
  lessonHint: string;
  viewBox: string;
  formes: FormeSchema[];
  zones: ZoneSchema[];
}

const G = '#2f5d50';
const S = '#cfe3d6';
const O = '#d9b45b';
const C = '#c47a5a';

export const SCHEMAS: Schema[] = [
  {
    id: 'synapse',
    titre: 'المشبك الكيميائي',
    unite: 5,
    lessonHint: 'المشبك',
    viewBox: '0 0 320 220',
    formes: [
      { type: 'path', attrs: { d: 'M20 40 Q90 20 150 60 L150 150 Q90 190 20 170 Z', fill: S, stroke: G, 'stroke-width': 2 } },
      { type: 'path', attrs: { d: 'M190 55 L300 30 L300 190 L190 160 Z', fill: S, stroke: G, 'stroke-width': 2 } },
      { type: 'circle', attrs: { cx: 105, cy: 85, r: 11, fill: '#fff', stroke: G } },
      { type: 'circle', attrs: { cx: 125, cy: 115, r: 11, fill: '#fff', stroke: G } },
      { type: 'circle', attrs: { cx: 100, cy: 135, r: 11, fill: '#fff', stroke: G } },
      { type: 'circle', attrs: { cx: 165, cy: 95, r: 3, fill: G } },
      { type: 'circle', attrs: { cx: 172, cy: 120, r: 3, fill: G } },
      { type: 'circle', attrs: { cx: 160, cy: 130, r: 3, fill: G } },
      { type: 'rect', attrs: { x: 186, y: 85, width: 8, height: 14, fill: O, stroke: G } },
      { type: 'rect', attrs: { x: 186, y: 115, width: 8, height: 14, fill: O, stroke: G } },
      { type: 'rect', attrs: { x: 140, y: 70, width: 12, height: 10, fill: C, stroke: G } },
      { type: 'text', attrs: { x: 60, y: 200, 'font-size': 11, fill: G }, texte: 'قبل مشبكي' },
      { type: 'text', attrs: { x: 215, y: 205, 'font-size': 11, fill: G }, texte: 'بعد مشبكي' },
    ],
    zones: [
      { id: 'vesicule', nom: 'حويصلة مشبكية (مبلّغ عصبي)', x: 85, y: 85 },
      { id: 'fente', nom: 'الشقّ المشبكي', x: 170, y: 160 },
      { id: 'recepteur', nom: 'مستقبل قنوي بعد مشبكي', x: 215, y: 92 },
      { id: 'ca', nom: 'قناة Ca²⁺ فولطية', x: 146, y: 50 },
      { id: 'neuromediateur', nom: 'مبلّغ عصبي محرَّر', x: 166, y: 108 },
    ],
  },
  {
    id: 'chloroplaste',
    titre: 'الصانعة الخضراء والتيلاكويد',
    unite: 6,
    lessonHint: 'الصانعة',
    viewBox: '0 0 320 200',
    formes: [
      { type: 'ellipse', attrs: { cx: 160, cy: 100, rx: 145, ry: 80, fill: '#eef5ef', stroke: G, 'stroke-width': 2 } },
      { type: 'ellipse', attrs: { cx: 160, cy: 100, rx: 132, ry: 68, fill: '#f7fbf7', stroke: G, 'stroke-width': 1.5 } },
      { type: 'rect', attrs: { x: 70, y: 70, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 70, y: 84, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 70, y: 98, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 70, y: 112, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 190, y: 80, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 190, y: 94, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'rect', attrs: { x: 190, y: 108, width: 50, height: 10, rx: 4, fill: S, stroke: G } },
      { type: 'path', attrs: { d: 'M120 92 Q155 60 190 85', fill: 'none', stroke: G, 'stroke-width': 3 } },
    ],
    zones: [
      { id: 'enveloppe', nom: 'الغشاء المزدوج (الغلاف)', x: 160, y: 26 },
      { id: 'stroma', nom: 'الحشوة (Stroma) — حلقة كالفن', x: 160, y: 150 },
      { id: 'granum', nom: 'البذيرة (Granum) — رزمة تيلاكويدات', x: 95, y: 96 },
      { id: 'thylakoide', nom: 'تيلاكويد — المرحلة الكيميوضوئية', x: 215, y: 99 },
      { id: 'lamelle', nom: 'صفيحة حشوية (تيلاكويد رابط)', x: 155, y: 62 },
    ],
  },
  {
    id: 'mitochondrie',
    titre: 'الميتوكندري',
    unite: 7,
    lessonHint: 'الميتوكندري',
    viewBox: '0 0 320 200',
    formes: [
      { type: 'ellipse', attrs: { cx: 160, cy: 100, rx: 145, ry: 75, fill: '#f6efe6', stroke: C, 'stroke-width': 2 } },
      { type: 'path', attrs: { d: 'M30 100 Q36 48 75 48 L85 48 L85 115 Q85 130 100 130 Q115 130 115 115 L115 48 L145 48 L145 115 Q145 130 160 130 Q175 130 175 115 L175 48 L205 48 L205 115 Q205 130 220 130 Q235 130 235 115 L235 52 Q275 55 290 100 Q280 160 160 162 Q45 160 30 100 Z', fill: 'none', stroke: C, 'stroke-width': 2 } },
      { type: 'line', attrs: { x1: 115, y1: 85, x2: 121, y2: 85, stroke: G } },
      { type: 'circle', attrs: { cx: 125, cy: 85, r: 4, fill: O, stroke: G } },
      { type: 'line', attrs: { x1: 235, y1: 85, x2: 241, y2: 85, stroke: G } },
      { type: 'circle', attrs: { cx: 245, cy: 85, r: 4, fill: O, stroke: G } },
    ],
    zones: [
      { id: 'externe', nom: 'الغشاء الخارجي', x: 160, y: 24 },
      { id: 'interne', nom: 'الغشاء الداخلي (السلسلة التنفسية)', x: 100, y: 143 },
      { id: 'crete', nom: 'عرف (Crête) — زيادة السطح', x: 175, y: 100 },
      { id: 'matrice', nom: 'المادة الأساسية (Matrice) — حلقة كريبس', x: 262, y: 128 },
      { id: 'intermembranaire', nom: 'الفراغ بين الغشائين — تراكم H⁺', x: 48, y: 58 },
      { id: 'atpsynthase', nom: 'ATP synthase (كرية مذنّبة)', x: 125, y: 69 },
    ],
  },
  {
    id: 'subduction',
    titre: 'منطقة الغوص ومستوى بنيوف',
    unite: 11,
    lessonHint: 'الغوص',
    viewBox: '0 0 340 220',
    formes: [
      { type: 'rect', attrs: { x: 0, y: 0, width: 340, height: 220, fill: '#fbf7ef' } },
      { type: 'rect', attrs: { x: 0, y: 60, width: 170, height: 30, fill: '#cde0ea' } },
      { type: 'path', attrs: { d: 'M0 90 L150 90 L190 120 L230 170 L270 215 L240 220 L200 180 L160 125 L0 118 Z', fill: '#8fa89c', stroke: G, 'stroke-width': 1.5 } },
      { type: 'path', attrs: { d: 'M170 60 L340 40 L340 120 L200 120 L170 90 Z', fill: '#d8c7a4', stroke: G, 'stroke-width': 1.5 } },
      { type: 'path', attrs: { d: 'M190 120 L340 120 L340 220 L270 220 Z', fill: '#e9d9b8' } },
      { type: 'path', attrs: { d: 'M250 40 L262 10 L274 40 Z', fill: C, stroke: G } },
      { type: 'line', attrs: { x1: 262, y1: 118, x2: 262, y2: 40, stroke: C, 'stroke-width': 3 } },
      { type: 'circle', attrs: { cx: 185, cy: 105, r: 2.5, fill: '#000' } },
      { type: 'circle', attrs: { cx: 210, cy: 140, r: 2.5, fill: '#000' } },
      { type: 'circle', attrs: { cx: 235, cy: 175, r: 2.5, fill: '#000' } },
      { type: 'circle', attrs: { cx: 255, cy: 200, r: 2.5, fill: '#000' } },
    ],
    zones: [
      { id: 'plaque_oceanique', nom: 'صفيحة محيطية كثيفة', x: 60, y: 104 },
      { id: 'fosse', nom: 'الخندق المحيطي', x: 160, y: 75 },
      { id: 'plaque_sup', nom: 'صفيحة طافية (قارّية)', x: 300, y: 80 },
      { id: 'benioff', nom: 'مستوى بنيوف (بؤر زلزالية متعمّقة)', x: 215, y: 160 },
      { id: 'arc', nom: 'قوس بركاني (ماغما أنديزيتية)', x: 285, y: 22 },
      { id: 'slab', nom: 'اللوح الغائص (تجفاف → انصهار جزئي فوقه)', x: 245, y: 205 },
    ],
  },
  {
    id: 'enveloppes',
    titre: 'بنية الكرة الأرضية (الأغلفة والانقطاعات)',
    unite: 10,
    lessonHint: 'بنية',
    viewBox: '0 0 320 320',
    formes: [
      { type: 'circle', attrs: { cx: 160, cy: 160, r: 150, fill: '#d8c7a4', stroke: G, 'stroke-width': 2 } },
      { type: 'circle', attrs: { cx: 160, cy: 160, r: 142, fill: '#c7a56e', stroke: G } },
      { type: 'circle', attrs: { cx: 160, cy: 160, r: 112, fill: '#b58a52', stroke: G } },
      { type: 'circle', attrs: { cx: 160, cy: 160, r: 72, fill: '#d9b45b', stroke: G } },
      { type: 'circle', attrs: { cx: 160, cy: 160, r: 30, fill: '#f0e2a8', stroke: G } },
      { type: 'line', attrs: { x1: 160, y1: 160, x2: 310, y2: 160, stroke: '#333', 'stroke-dasharray': '3 3' } },
      { type: 'text', attrs: { x: 236, y: 156, 'font-size': 9, fill: '#333' }, texte: '≈2900 km' },
      { type: 'text', attrs: { x: 192, y: 156, 'font-size': 9, fill: '#333' }, texte: '≈5100 km' },
      { type: 'text', attrs: { x: 283, y: 175, 'font-size': 9, fill: '#333' }, texte: '≈30–70 km' },
    ],
    zones: [
      { id: 'croute', nom: 'القشرة', x: 160, y: 14 },
      { id: 'moho', nom: 'انقطاع موهو (≈7–10 كم محيطيًا / 30–70 كم قاريًا)', x: 300, y: 185 },
      { id: 'manteau', nom: 'الوشاح (بريدوتيت)', x: 160, y: 60 },
      { id: 'gutenberg', nom: 'انقطاع غوتنبرغ', x: 232, y: 145 },
      { id: 'noyau_ext', nom: 'النواة الخارجية السائلة (لا تعبرها S)', x: 160, y: 108 },
      { id: 'lehmann', nom: 'انقطاع ليمان', x: 190, y: 145 },
      { id: 'graine', nom: 'النواة الداخلية الصلبة (البذرة)', x: 160, y: 160 },
    ],
  },
  {
    id: 'codon',
    titre: 'الترجمة: الرامزة، ARNt والريبوزوم',
    unite: 1,
    lessonHint: 'الترجمة',
    viewBox: '0 0 340 220',
    formes: [
      { type: 'ellipse', attrs: { cx: 170, cy: 95, rx: 110, ry: 55, fill: S, stroke: G, 'stroke-width': 2 } },
      { type: 'ellipse', attrs: { cx: 170, cy: 165, rx: 125, ry: 30, fill: '#e3efe6', stroke: G, 'stroke-width': 2 } },
      { type: 'line', attrs: { x1: 10, y1: 150, x2: 330, y2: 150, stroke: G, 'stroke-width': 3 } },
      { type: 'text', attrs: { x: 134, y: 162, 'font-size': 12, fill: '#000', 'font-weight': 'bold', direction: 'ltr' }, texte: 'AUG' },
      { type: 'text', attrs: { x: 185, y: 162, 'font-size': 12, fill: '#000', 'font-weight': 'bold', direction: 'ltr' }, texte: 'GCU' },
      { type: 'text', attrs: { x: 238, y: 162, 'font-size': 12, fill: '#000', 'font-weight': 'bold', direction: 'ltr' }, texte: 'UAA' },
      { type: 'path', attrs: { d: 'M135 130 L135 80 Q150 60 165 80 L165 130', fill: 'none', stroke: C, 'stroke-width': 3 } },
      { type: 'path', attrs: { d: 'M185 130 L185 80 Q200 60 215 80 L215 130', fill: 'none', stroke: C, 'stroke-width': 3 } },
      { type: 'text', attrs: { x: 134, y: 142, 'font-size': 10, fill: C, direction: 'ltr' }, texte: 'UAC' },
      { type: 'text', attrs: { x: 185, y: 142, 'font-size': 10, fill: C, direction: 'ltr' }, texte: 'CGA' },
      { type: 'circle', attrs: { cx: 150, cy: 55, r: 9, fill: O, stroke: G } },
      { type: 'circle', attrs: { cx: 200, cy: 55, r: 9, fill: O, stroke: G } },
      { type: 'line', attrs: { x1: 159, y1: 55, x2: 191, y2: 55, stroke: G, 'stroke-width': 2 } },
      { type: 'line', attrs: { x1: 128, y1: 179, x2: 145, y2: 164, stroke: G } },
      { type: 'line', attrs: { x1: 260, y1: 179, x2: 249, y2: 164, stroke: G } },
      { type: 'text', attrs: { x: 36, y: 140, 'font-size': 10, fill: G }, texte: "5'" },
      { type: 'text', attrs: { x: 300, y: 140, 'font-size': 10, fill: G }, texte: "3'" },
    ],
    zones: [
      { id: 'arnm', nom: 'ARNm (يُقرأ من 5\' إلى 3\')', x: 60, y: 165 },
      { id: 'codon', nom: 'رامزة (ثلاثية) — AUG رامزة البدء', x: 122, y: 185 },
      { id: 'anticodon', nom: 'رامزة مضادّة على ARNt (3′ إلى 5′ أمام الرامزة)', x: 230, y: 135 },
      { id: 'arnt', nom: 'ARNt حامل لحمض أميني', x: 232, y: 85 },
      { id: 'aa', nom: 'حمض أميني (ميثيونين على AUG)', x: 128, y: 40 },
      { id: 'liaison', nom: 'رابطة ببتيدية قيد التشكّل', x: 175, y: 34 },
      { id: 'ribosome', nom: 'الريبوزوم (تحت وحدتان)', x: 300, y: 60 },
      { id: 'stop', nom: 'رامزة توقّف UAA — لا ARNt موافق', x: 267, y: 185 },
    ],
  },
  {
    id: 'enzyme_site_actif',
    titre: 'الموقع الفعّال ومعقّد الإنزيم-ركيزة (ES)',
    unite: 3,
    lessonHint: 'الموقع الفعّال',
    viewBox: '0 0 340 220',
    formes: [
      { type: 'rect', attrs: { x: 0, y: 0, width: 340, height: 220, fill: '#fbfaf6' } },
      // جسم الإنزيم الكروي بتجويف الموقع الفعّال
      {
        type: 'path',
        attrs: {
          d: 'M42 112 C42 50 96 26 166 26 C236 26 282 52 282 112 C282 168 236 188 166 188 C102 188 42 168 42 112 Z M118 82 L138 128 Q166 144 196 128 L216 82 L192 82 L182 112 Q166 122 150 112 L140 82 Z',
          fill: S,
          stroke: G,
          'stroke-width': 2.2,
          'fill-rule': 'evenodd',
        },
      },
      // منطقة التثبيت داخل الجيب (أحماض أمينية للتثبيت)
      { type: 'circle', attrs: { cx: 136, cy: 112, r: 7, fill: O, stroke: G, 'stroke-width': 1.5 } },
      { type: 'circle', attrs: { cx: 196, cy: 112, r: 7, fill: O, stroke: G, 'stroke-width': 1.5 } },
      // منطقة التحفيز في قعر الجيب
      { type: 'circle', attrs: { cx: 166, cy: 132, r: 8, fill: C, stroke: G, 'stroke-width': 1.5 } },
      // الركيزة المتكاملة فراغيًا (S)
      {
        type: 'path',
        attrs: {
          d: 'M130 42 L202 42 L192 86 Q166 102 140 86 Z',
          fill: '#f5e6c4',
          stroke: '#9a6b24',
          'stroke-width': 2,
        },
      },
      { type: 'text', attrs: { x: 166, y: 66, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold', fill: '#6e4914' }, texte: 'S' },
      // روابط انتقالية ضعيفة (هيدروجينية / شاردية) بين الركيزة وموقع التثبيت
      { type: 'line', attrs: { x1: 141, y1: 88, x2: 138, y2: 105, stroke: C, 'stroke-width': 2, 'stroke-dasharray': '3 2' } },
      { type: 'line', attrs: { x1: 191, y1: 88, x2: 194, y2: 105, stroke: C, 'stroke-width': 2, 'stroke-dasharray': '3 2' } },
      { type: 'text', attrs: { x: 102, y: 166, 'text-anchor': 'middle', 'font-size': 10, fill: G, 'font-weight': 'bold' }, texte: 'إنزيم (E)' },
      { type: 'text', attrs: { x: 170, y: 208, 'text-anchor': 'middle', 'font-size': 10, fill: G }, texte: 'تكامل بنيوي محفَّز → معقّد ES' },
    ],
    zones: [
      { id: 'enzyme', nom: 'الإنزيم (بروتين ذو بنية فراغية نوعية)', x: 64, y: 112 },
      { id: 'substrat', nom: 'الركيزة (مادة التفاعل S)', x: 224, y: 54 },
      { id: 'site_actif', nom: 'الموقع الفعّال (جيب مكوّن من أحماض أمينية محدّدة)', x: 264, y: 112 },
      { id: 'site_fixation', nom: 'موقع التثبيت (يربط الركيزة نوعيًّا)', x: 106, y: 132 },
      { id: 'site_catalyse', nom: 'موقع التحفيز (ينجز التفاعل الكيميائي)', x: 166, y: 164 },
      { id: 'liaisons', nom: 'روابط انتقالية ضعيفة (تثبّت الركيزة مؤقّتًا)', x: 114, y: 84 },
    ],
  },
  {
    id: 'enzyme_inhibition',
    titre: 'التثبيط الإنزيمي: التنافسي واللاتنافسي',
    unite: 3,
    lessonHint: 'التثبيط الإنزيمي',
    viewBox: '0 0 360 220',
    formes: [
      { type: 'rect', attrs: { x: 0, y: 0, width: 360, height: 220, fill: '#fbfaf6' } },
      // خط فاصل بين الحالتين
      { type: 'line', attrs: { x1: 180, y1: 14, x2: 180, y2: 206, stroke: '#cbd5cd', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' } },
      { type: 'text', attrs: { x: 90, y: 22, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 'bold', fill: G }, texte: 'تثبيط تنافسي' },
      { type: 'text', attrs: { x: 270, y: 22, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 'bold', fill: C }, texte: 'تثبيط لاتنافسي' },
      // يسار: إنزيم بتجويف طبيعي يشغله المثبط التنافسي
      { type: 'path', attrs: { d: 'M30 105 L66 105 L78 134 L102 134 L114 105 L150 105 L150 176 Q90 194 30 176 Z', fill: S, stroke: G, 'stroke-width': 2 } },
      // مثبط تنافسي داخل الموقع الفعال
      { type: 'path', attrs: { d: 'M68 88 L112 88 L101 132 L79 132 Z', fill: '#f3d0c4', stroke: C, 'stroke-width': 2 } },
      { type: 'text', attrs: { x: 90, y: 112, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: '#8a351b' }, texte: 'I' },
      // ركيزة ممنوعة من الدخول فوقه
      { type: 'path', attrs: { d: 'M68 38 L112 38 L102 64 L78 64 Z', fill: '#f5e6c4', stroke: '#9a6b24', 'stroke-width': 1.8 } },
      { type: 'text', attrs: { x: 90, y: 55, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: '#6e4914' }, texte: 'S' },
      // يمين: إنزيم تشوّه موقعه الفعّال بسبب مثبّط في موقع آخر
      { type: 'path', attrs: { d: 'M210 105 L246 105 L268 122 L292 114 L330 105 L330 176 Q270 194 210 176 Z', fill: S, stroke: G, 'stroke-width': 2 } },
      // مثبط لاتنافسي مرتبط بجانب/أسفل الإنزيم
      { type: 'rect', attrs: { x: 252, y: 170, width: 36, height: 22, rx: 6, fill: '#f3d0c4', stroke: C, 'stroke-width': 2 } },
      { type: 'text', attrs: { x: 270, y: 185, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: '#8a351b' }, texte: 'I' },
      // ركيزة عاجزة عن التكامل مع الموقع المشوّه
      { type: 'path', attrs: { d: 'M248 42 L292 42 L282 70 L258 70 Z', fill: '#f5e6c4', stroke: '#9a6b24', 'stroke-width': 1.8 } },
      { type: 'text', attrs: { x: 270, y: 60, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: '#6e4914' }, texte: 'S' },
    ],
    zones: [
      { id: 'substrat_bloque', nom: 'الركيزة (تُزاح بالمثبّط وتستعيد النشاط بزيادة [S])', x: 132, y: 52 },
      { id: 'inhib_comp', nom: 'مثبّط تنافسي (يشبه الركيزة ويشغل الموقع الفعّال)', x: 46, y: 92 },
      { id: 'site_normal', nom: 'موقع فعّال غير مشوَّه (Vmax تبقى ثابتة وKm يرتفع)', x: 90, y: 162 },
      { id: 'site_deforme', nom: 'موقع فعّال مشوَّه فراغيًّا (ينخفض Vmax)', x: 270, y: 96 },
      { id: 'inhib_non_comp', nom: 'مثبّط لاتنافسي (يرتبط بموقع آخر غير الموقع الفعّال)', x: 312, y: 182 },
      { id: 'substrat_rejete', nom: 'ركيزة عاجزة عن التثبّت رغم زيادة تركيزها', x: 314, y: 56 },
    ],
  },
  {
    id: 'immunite_cellulaire',
    titre: 'الاستجابة المناعية الخلوية (CMH I وLTc)',
    unite: 4,
    lessonHint: 'LTc',
    viewBox: '0 0 360 220',
    formes: [
      { type: 'rect', attrs: { x: 0, y: 0, width: 360, height: 220, fill: '#fbfaf6' } },
      // الخلية المصابة (الهدف) على اليسار
      { type: 'ellipse', attrs: { cx: 80, cy: 112, rx: 56, ry: 76, fill: '#f8e6df', stroke: C, 'stroke-width': 2.2 } },
      { type: 'circle', attrs: { cx: 68, cy: 112, r: 22, fill: '#efd2c7', stroke: C, 'stroke-width': 1.2 } },
      { type: 'text', attrs: { x: 68, y: 116, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: '#7a2e17' }, texte: 'خلية مصابة' },
      // جزيئة CMH I + البيبتيد المستضدي
      { type: 'rect', attrs: { x: 132, y: 84, width: 22, height: 14, rx: 3, fill: O, stroke: G, 'stroke-width': 1.5 } },
      { type: 'circle', attrs: { cx: 158, cy: 91, r: 5.5, fill: C, stroke: '#7a2e17', 'stroke-width': 1.2 } },
      // الخلية اللمفاوية LTc على اليمين
      { type: 'ellipse', attrs: { cx: 274, cy: 112, rx: 60, ry: 76, fill: S, stroke: G, 'stroke-width': 2.2 } },
      { type: 'circle', attrs: { cx: 286, cy: 112, r: 24, fill: '#b8d7c3', stroke: G, 'stroke-width': 1.2 } },
      { type: 'text', attrs: { x: 286, y: 116, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: G }, texte: 'LTc' },
      // مستقبل TCR (تعرّف مزدوج على المعقّد CMH I–ببتيد)
      { type: 'path', attrs: { d: 'M216 91 L166 91 M166 85 L176 91 L166 97', fill: 'none', stroke: G, 'stroke-width': 2.6 } },
      // مؤشّر CD8 المرتبط بـ CMH I
      { type: 'path', attrs: { d: 'M218 108 L146 108 L146 98', fill: 'none', stroke: '#3a6b8c', 'stroke-width': 2.4 } },
      // حويصلات البرفورين المفرَزة لتشكيل قنوات حلّ في غشاء الهدف
      { type: 'circle', attrs: { cx: 234, cy: 146, r: 8, fill: '#fff', stroke: G, 'stroke-width': 1.5 } },
      { type: 'circle', attrs: { cx: 196, cy: 148, r: 3.5, fill: G } },
      { type: 'circle', attrs: { cx: 180, cy: 152, r: 3.5, fill: G } },
      { type: 'circle', attrs: { cx: 164, cy: 148, r: 3.5, fill: G } },
      // قناة برفورين في غشاء الخلية المصابة
      { type: 'rect', attrs: { x: 124, y: 140, width: 18, height: 14, rx: 3, fill: '#2f5d50', stroke: '#fff', 'stroke-width': 1.5 } },
      { type: 'text', attrs: { x: 180, y: 206, 'text-anchor': 'middle', 'font-size': 10, fill: G }, texte: 'التعرّف المزدوج ثمّ إفراز البرفورين → انحلال أسموزي للخلية المصابة' },
    ],
    zones: [
      { id: 'cellule_cible', nom: 'خلية مصابة (أو سرطانية) مستهدَفة', x: 56, y: 54 },
      { id: 'cmh1_peptide', nom: 'معقّد CMH I + ببتيد مستضدي', x: 150, y: 62 },
      { id: 'tcr', nom: 'مستقبل غشائي TCR (تعرّف مزدوج نوعي)', x: 192, y: 74 },
      { id: 'cd8', nom: 'مؤشّر غشائي CD8 (يتكامل مع CMH I)', x: 188, y: 120 },
      { id: 'ltc', nom: 'لمفاوية تائية سامّة (LTc)', x: 302, y: 54 },
      { id: 'perforine', nom: 'جزيئات البرفورين (تشكّل قنوات حلّ بالصدمة الحلولية)', x: 178, y: 170 },
    ],
  },
  {
    id: 'immunite_humorale',
    titre: 'الاستجابة المناعية الخلطية (LB، البلازميات والمعقّد المناعي)',
    unite: 4,
    lessonHint: 'الأجسام المضادة',
    viewBox: '0 0 360 220',
    formes: [
      { type: 'rect', attrs: { x: 0, y: 0, width: 360, height: 220, fill: '#fbfaf6' } },
      // خلية LB بمستقبلات BCR
      { type: 'circle', attrs: { cx: 48, cy: 66, r: 24, fill: S, stroke: G, 'stroke-width': 2 } },
      { type: 'text', attrs: { x: 48, y: 70, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: G }, texte: 'LB' },
      // سهم تمايز نحو الخلية البلازمية
      { type: 'line', attrs: { x1: 76, y1: 66, x2: 112, y2: 66, stroke: G, 'stroke-width': 2 } },
      // خلية بلازمية مفرِزة للأجسام المضادة
      { type: 'ellipse', attrs: { cx: 152, cy: 66, rx: 34, ry: 26, fill: '#e6f0e8', stroke: G, 'stroke-width': 2 } },
      { type: 'circle', attrs: { cx: 138, cy: 66, r: 10, fill: '#b8d7c3', stroke: G, 'stroke-width': 1.2 } },
      { type: 'text', attrs: { x: 158, y: 104, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 'bold', fill: G }, texte: 'بلازمية (تفرز AC)' },
      // جسم مضاد على شكل Y (جزء متغيّر Fab + جزء ثابت Fc)
      { type: 'path', attrs: { d: 'M242 126 L242 94 L224 72 M242 94 L260 72', fill: 'none', stroke: G, 'stroke-width': 3.5, 'stroke-linecap': 'round' } },
      // مستضدات مثبتة على الموقع المتغيّر (معقّد مناعي)
      { type: 'circle', attrs: { cx: 220, cy: 66, r: 7, fill: C, stroke: '#7a2e17', 'stroke-width': 1.4 } },
      { type: 'circle', attrs: { cx: 264, cy: 66, r: 7, fill: C, stroke: '#7a2e17', 'stroke-width': 1.4 } },
      // بالعة كبيرة ترتبط بالجزء الثابت Fc للبلعمة
      { type: 'path', attrs: { d: 'M186 168 Q210 132 242 140 Q276 132 304 166 Q312 198 244 202 Q180 198 186 168 Z', fill: '#f3e7cf', stroke: '#8c6d2c', 'stroke-width': 2 } },
      { type: 'rect', attrs: { x: 236, y: 126, width: 12, height: 14, rx: 2, fill: O, stroke: G, 'stroke-width': 1.4 } },
      { type: 'text', attrs: { x: 244, y: 176, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 'bold', fill: '#6e4914' }, texte: 'بالعة كبيرة' },
      { type: 'text', attrs: { x: 76, y: 176, 'text-anchor': 'middle', 'font-size': 9.5, fill: G }, texte: 'إبطال مفعول المستضد → بلعمة' },
    ],
    zones: [
      { id: 'lb', nom: 'لمفاوية بائية (LB) تحمل مستقبل BCR', x: 48, y: 26 },
      { id: 'plasmocyte', nom: 'خلية بلازمية (ناتجة عن تمايز LB وتفرز الأجسام المضادة)', x: 152, y: 26 },
      { id: 'fab', nom: 'موقع التثبيت المتغيّر (Fab) — نوعي للمحدّد المستضدي', x: 286, y: 66 },
      { id: 'complexe_immun', nom: 'معقّد مناعي (جسم مضاد + مستضد)', x: 214, y: 42 },
      { id: 'fc', nom: 'الجزء الثابت (Fc) — يتثبّت على مستقبلات البالعة', x: 274, y: 126 },
      { id: 'macrophage', nom: 'بالعة كبيرة (تبلعم المعقّد المناعي وتهضمه)', x: 320, y: 174 },
    ],
  },
];

export function schemaParId(id: string): Schema | undefined {
  return SCHEMAS.find((s) => s.id === id);
}
