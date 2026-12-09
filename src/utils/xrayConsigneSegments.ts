// محرّك تقطيع نصّ التعليمة لإبراز الأفعال الأدائية وعبارات الاستغلال قابلة للنقر (X-Ray Bottom Sheet)
// منطق نقي 100% — يستعمله SujetsOfficiels و EntraineurSujet لإظهار X-Ray فوري دون مغادرة ورقة الامتحان.

import { VERBES_ADAIYA_26, type VerbeAdaiya } from '../data/methodologie/kitfiMethodo';

export interface SegmentConsigneXRay {
  texte: string;
  estInteractif: boolean;
  /** معرّف الفعل إن وُجد أو 'cue_exploitation' لعبارات الاستغلال */
  verbeId?: string;
  estCueExploitation?: boolean;
  labelVerbe?: string;
}

interface MotifHighlight {
  verbeId: string;
  label: string;
  regex: RegExp;
  estCue?: boolean;
}

// أنماط مطابقة تحافظ على التشكيل العربي الاختياري داخل النصّ الأصلي
const D = '[\\u064B-\\u065F\\u0670]*';

function ar(mot: string): string {
  return mot
    .split('')
    .map((ch) => {
      if (ch === 'ا' || ch === 'أ' || ch === 'إ' || ch === 'آ') return `[اأإآ]${D}`;
      if (ch === 'ه' || ch === 'ة') return `[هة]${D}`;
      if (ch === 'ي' || ch === 'ى') return `[يى]${D}`;
      if (ch === ' ') return '\\s+';
      return `${ch}${D}`;
    })
    .join('');
}

const MOTIFS_XRAY_INLINE: MotifHighlight[] = [
  // عبارات الاستغلال المركّبة أولًا (أطول مطابقة)
  {
    verbeId: 'cue_exploitation',
    label: 'باستغلالك للوثيقة',
    estCue: true,
    regex: new RegExp(`(${ar('باستغلالك')}(?:\\s+${ar('لمعطيات')})?(?:\\s+${ar('الوثيقة')})?|${ar('باستغلال')}(?:\\s+${ar('الوثيقة')})?|${ar('انطلاقا من')}|${ar('اعتمادا على')}|${ar('مستغلا')})`, 'g'),
  },
  {
    verbeId: 'v08',
    label: 'حلّل تحليلًا مقارنًا',
    regex: new RegExp(`(${ar('حلل تحليلا مقارنا')}|${ar('تحليلا مقارنا')})`, 'g'),
  },
  {
    verbeId: 'v22',
    label: 'نصّ علمي',
    regex: new RegExp(`(${ar('نصا علميا')}|${ar('نص علمي')})`, 'g'),
  },
  {
    verbeId: 'v23',
    label: 'رسم/مخطّط وظيفي',
    regex: new RegExp(`(${ar('رسما تخطيطيا وظيفيا')}|${ar('مخططا وظيفيا')})`, 'g'),
  },
  {
    verbeId: 'v25',
    label: 'مخطّط تحصيلي',
    regex: new RegExp(`(${ar('مخططا تحصيليا')}|${ar('مخطط تحصيلي')})`, 'g'),
  },
  {
    verbeId: 'v20',
    label: 'صادق',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('صادق')}|${ar('ناقش صحة')}|${ar('تحقق من صحة')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v19',
    label: 'اقترح فرضية',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('اقترح فرضية')}|${ar('اقترح فرضيتين')}|${ar('اقترح فرضيات')}|${ar('اقترح')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v06',
    label: 'حلّل',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('حلل')}|${ar('قدم تحليلا')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v12',
    label: 'فسّر',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('فسر')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v07',
    label: 'قارن',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('قارن')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v14',
    label: 'استنتج',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('استنتج')}|${ar('استخلص')}|${ar('ماذا تستنتج')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v17',
    label: 'بيّن / وضّح',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('بين')}|${ar('وضح')}|${ar('ابرز')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v16',
    label: 'اشرح',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('اشرح')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v13',
    label: 'علّل / برّر',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('علل')}|${ar('برر')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v15',
    label: 'استدلّ / أثبت / برهن',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('استدل')}|${ar('برهن')}|${ar('اثبت')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v02',
    label: 'حدّد',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('حدد العلاقة')}|${ar('حدد')}|${ar('عين')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v03',
    label: 'استخرج',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('استخرج')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v01',
    label: 'سمِّ',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('سم')}|${ar('سمي')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v05',
    label: 'اذكر',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('اذكر')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v27',
    label: 'مثِّل',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('مثل')})(?=$|[\\s،.:)»])`, 'g'),
  },
  {
    verbeId: 'v28',
    label: 'تعرَّف',
    regex: new RegExp(`(?:^|(?<=[\\s،.:(«]))([وف]${D})?(${ar('تعرف')})(?=$|[\\s،.:)»])`, 'g'),
  },
];

interface MatchSpan {
  start: number;
  end: number;
  verbeId: string;
  label: string;
  estCue: boolean;
}

/** تقطّع نصّ التعليمة إلى مقاطع عادية ومقاطع أفعال/استغلال قابلة للنقر (دون تداخل). */
export function segmenterConsigneXRay(texte: string): SegmentConsigneXRay[] {
  if (!texte) return [];
  const spans: MatchSpan[] = [];

  for (const motif of MOTIFS_XRAY_INLINE) {
    motif.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = motif.regex.exec(texte)) !== null) {
      const start = m.index;
      const end = m.index + m[0].length;
      if (end <= start) break;
      const chevauche = spans.some((s) => !(end <= s.start || start >= s.end));
      if (!chevauche) {
        spans.push({
          start,
          end,
          verbeId: motif.verbeId,
          label: motif.label,
          estCue: Boolean(motif.estCue),
        });
      }
    }
  }

  if (spans.length === 0) {
    return [{ texte, estInteractif: false }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: SegmentConsigneXRay[] = [];
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) {
      segments.push({ texte: texte.slice(cursor, sp.start), estInteractif: false });
    }
    segments.push({
      texte: texte.slice(sp.start, sp.end),
      estInteractif: true,
      verbeId: sp.verbeId,
      estCueExploitation: sp.estCue,
      labelVerbe: sp.label,
    });
    cursor = sp.end;
  }
  if (cursor < texte.length) {
    segments.push({ texte: texte.slice(cursor), estInteractif: false });
  }

  return segments;
}

export function trouverFicheVerbeParId(verbeId?: string): VerbeAdaiya | undefined {
  if (!verbeId) return undefined;
  return VERBES_ADAIYA_26.find((v) => v.id === verbeId);
}
