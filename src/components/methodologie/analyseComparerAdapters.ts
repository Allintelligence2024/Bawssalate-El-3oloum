import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export type BucketTri = 'valide' | 'refuse';

export interface CarteTriAnalyse {
  id: string;
  texte: string;
  bucket: BucketTri;
  whyAr: string;
}

export interface ResultatTriAnalyse {
  ok: boolean;
  score: number;
  details: Array<{ id: string; ok: boolean; points: number; whyAr: string }>;
}

export interface SegmentCorrecteurAnalyse {
  id: string;
  texte: string;
  cout: 0 | 0.25;
  explication: string;
}

export interface CorrecteurAnalyse {
  segments: [SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse];
  noteReelle: number;
  notesProposees: readonly number[];
}

export interface ResultatCorrecteurAnalyse {
  ok: boolean;
  score: number;
  noteReelle: number;
  noteChoisie: number | null;
  segmentsExact: boolean;
  noteExacte: boolean;
  details: Array<{ id: string; ok: boolean; points: number; message: string }>;
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17; h >>>= 0;
    h ^= h << 5; h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}
function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}
function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}
function domaineAttendu(defi: DefiGraphe) {
  if (defi.type === 'barres') return domaineTemoin(defi);
  if (defi.type === 'double') return domaineInflexion(defi);
  return defi.domaines.find((d) => d.tendanceAttendue !== 'stable') ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
}
function tendanceLabel(defi: DefiGraphe, d: DefiGraphe['domaines'][number] | undefined): string {
  const t = d?.tendanceAttendue;
  if (defi.type === 'barres') return defi.tendancesChoix?.find((x) => x.id === 'moins')?.label ?? 'أقلّ';
  if (defi.type === 'double') return defi.tendancesChoix?.find((x) => ['v', 'pic', 'montee_descente', 'hausse_baisse'].includes(x.id))?.label ?? 'يتغيّر';
  if (t === 'hausse') return 'ترتفع';
  if (t === 'baisse') return 'تنخفض';
  return 'تبقى ثابتة';
}
function verbeTendance(t: string | undefined): string {
  if (t === 'hausse') return 'ترتفع';
  if (t === 'baisse') return 'تنخفض';
  return 'تبقى ثابتة';
}
function unite(defi: DefiGraphe): string {
  return defi.uniteAttendue || defi.choixUnites?.[0] || '';
}
function val(d: DefiGraphe['domaines'][number] | undefined, which: 'depart' | 'arrivee' | 'att'): string {
  if (!d) return '';
  if (which === 'depart') return d.valeurDepartAttendue ?? d.valeurAttendue ?? '';
  if (which === 'arrivee') return d.valeurArriveeAttendue ?? d.valeurAttendue ?? '';
  return d.valeurAttendue ?? d.valeurDepartAttendue ?? '';
}

function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export function buildLectureChiffree(defi: DefiGraphe): string {
  const u = unite(defi);
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.labelCourt ?? cmp?.label ?? 'المقارن';
    const refVal = val(ref, 'att') || val(ref, 'depart');
    const cmpVal = val(cmp, 'att') || val(cmp, 'arrivee');
    const tend = (cmp?.tendanceAttendue === 'hausse') ? 'أكبر' : (cmp?.tendanceAttendue === 'baisse') ? 'أقلّ' : 'مساوية تقريبًا';
    return clean(`مقارنةً بـ${refLabel} (${refVal} ${u})، تكون قيمة ${defi.sujetLabel} في ${cmpLabel} ${tend} (${cmpVal} ${u}).`);
  }
  if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? d0;
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? d1;
    const v0 = val(d0, 'depart') || val(d0, 'att');
    const v1 = val(d1, 'arrivee') || val(d1, 'att');
    const v2 = val(d2, 'arrivee') || val(d2, 'att');
    const l0 = d0?.labelCourt ?? d0?.label ?? 'البداية';
    const l1 = d1?.labelCourt ?? d1?.label ?? 'التحوّل';
    const l2 = d2?.labelCourt ?? d2?.label ?? 'النهاية';
    return clean(`تتغيّر قيمة ${defi.sujetLabel}: عند ${l0} تكون ${v0} ${u}، ثمّ عند ${l1} تصل إلى ${v1} ${u}، ثمّ عند ${l2} تعود إلى ${v2} ${u}.`);
  }
  // courbe
  const d = domaineAttendu(defi) ?? defi.domaines[0];
  const dep = val(d, 'depart') || val(d, 'att');
  const arr = val(d, 'arrivee') || val(d, 'att');
  const dom = d?.labelCourt ?? d?.label ?? 'المجال المدروس';
  const t = d?.tendanceAttendue;
  if (t === 'stable') {
    return clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep} ${u}.`);
  }
  const verbe = verbeTendance(t);
  return clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} إلى ${arr} ${u}.`);
}

function pickConclusionCorrecte(defi: DefiGraphe): string {
  return defi.conclusions?.find((c) => c.correct)?.texte
    ?? clean(`يتغيّر ${defi.sujetLabel} وفق ما تُظهره المعطيات.`);
}

function pickPiegeInterpretation(defi: DefiGraphe): { texte: string; whyAr: string } {
  const interp = defi.conclusions?.find((c) => !c.correct && /تفسير|يعود|آلية|لأن|بسبب|نستنتج أن السبب/.test(c.feedback ?? c.texte ?? ''));
  if (interp) return { texte: interp.texte, whyAr: interp.feedback ?? 'هذا تفسير سببي خارج مهمة «حلّل».' };
  const anyWrong = defi.conclusions?.find((c) => !c.correct && c.feedback && !/تكرار|أرقام|وحدة/.test(c.feedback));
  if (anyWrong) return { texte: anyWrong.texte, whyAr: anyWrong.feedback ?? 'هذه صياغة مرفوضة في التحليل.' };
  return {
    texte: clean(`يرجع تغيّر ${defi.sujetLabel} إلى آلية خلوية لأنّ الوسط حفّز التفاعل.`),
    whyAr: 'هذا تفسير/تعليل («لأنّ/آلية») وهو ممنوع في مهمة «حلّل» التي تكتفي بالوصف والاستنتاج.',
  };
}

function pickPiegeForme(defi: DefiGraphe): { texte: string; whyAr: string } {
  if (defi.type === 'barres') {
    return {
      texte: clean(`يتناقص ${defi.sujetLabel} تدريجيًا مع مرور الزمن.`),
      whyAr: 'هذه أعمدة مقارنة بالشاهد وليست منحنى بدلالة الزمن، فلا نقول «تدريجيًا مع الزمن».',
    };
  }
  const repetition = defi.conclusions?.find((c) => !c.correct && /تكرار|أرقام|إعادة|نفس/.test(c.feedback ?? ''));
  if (repetition) return { texte: repetition.texte, whyAr: repetition.feedback ?? 'هذا يكرّر الأرقام دون استخلاص معنى جديد.' };
  return {
    texte: clean(`يتغيّر ${defi.sujetLabel} بوضوح نحو الأعلى أو الأسفل دون الحاجة لذكر الأرقام والوحدة.`),
    whyAr: 'التحليل بدون أرقام ووحدة ناقص (−0.25 ن): يجب ذكر القيم والوحدة.',
  };
}

export function buildTriAnalyse(defi: DefiGraphe): CarteTriAnalyse[] {
  const lecture = buildLectureChiffree(defi);
  const conclusion = pickConclusionCorrecte(defi);
  const interp = pickPiegeInterpretation(defi);
  const forme = pickPiegeForme(defi);
  const cards: CarteTriAnalyse[] = [
    { id: 'a', texte: lecture, bucket: 'valide', whyAr: 'قراءة كمية صحيحة: تذكر القيم والوحدة وتصف التغيّر بدقة.' },
    { id: 'b', texte: conclusion, bucket: 'valide', whyAr: 'استنتاج صحيح وجديد يُنهي التحليل (+0.25 ن).' },
    { id: 'c', texte: interp.texte, bucket: 'refuse', whyAr: interp.whyAr },
    { id: 'd', texte: forme.texte, bucket: 'refuse', whyAr: forme.whyAr },
  ];
  // ensure uniqueness of texte; if collision, tweak texte deterministically
  const seen = new Set<string>();
  for (const c of cards) {
    let t = c.texte;
    if (seen.has(t)) t = t + ' (ملاحظة)';
    seen.add(t);
    c.texte = t;
  }
  return seededShuffle(cards, defi.id);
}

export function evaluerTriAnalyse(cartes: readonly CarteTriAnalyse[], reponses: Record<string, BucketTri | null>): ResultatTriAnalyse {
  const details = cartes.map((c) => {
    const ok = reponses[c.id] === c.bucket;
    return { id: c.id, ok, points: ok ? 0.25 : 0, whyAr: c.whyAr };
  });
  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { ok: score >= 1, score, details };
}

function tendancePhrase(defi: DefiGraphe): { texte: string; mauvaiseSansUnite: string; mauvaiseInterprétation: string; conclusionRep: string; conclusionBonne: string } {
  const u = unite(defi);
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.labelCourt ?? cmp?.label ?? 'الحالة المعالَجة';
    const refVal = val(ref, 'att') || val(ref, 'depart');
    const cmpVal = val(cmp, 'att') || val(cmp, 'arrivee');
    const bon = clean(`عند مقارنة ${cmpLabel} بـ${refLabel}، نلاحظ أنّ قيمة ${defi.sujetLabel} كانت ${refVal} ${u} ثمّ أصبحت ${cmpVal} ${u}.`);
    const sansUnite = clean(`عند مقارنة ${cmpLabel} بـ${refLabel}، نلاحظ أنّ قيمة ${defi.sujetLabel} كانت ${refVal} ثمّ أصبحت ${cmpVal}.`);
    const interp = clean(`هذا يدلّ على أنّ المعالجة تفسّر الانخفاض لأنّ الآلية تعطّلت.`);
    const conclusionRep = clean(`إذن القيمة انتقلت من ${refVal} إلى ${cmpVal}.`);
    const conclusionBonne = pickConclusionCorrecte(defi);
    return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
  }
  if (defi.type === 'double') {
    const d0 = defi.domaines[0]; const d1 = defi.domaines[1] ?? d0; const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? d1;
    const v0 = val(d0, 'depart') || val(d0, 'att');
    const v1 = val(d1, 'arrivee') || val(d1, 'att');
    const v2 = val(d2, 'arrivee') || val(d2, 'att');
    const bon = clean(`تتغيّر قيمة ${defi.sujetLabel} من ${v0} ${u} إلى ${v1} ${u} ثمّ إلى ${v2} ${u}.`);
    const sansUnite = clean(`تتغيّر قيمة ${defi.sujetLabel} من ${v0} إلى ${v1} ثمّ إلى ${v2}.`);
    const interp = clean(`هذا يفسَّر بحدوث خلل ثمّ تعويض خلوي لأنّ العضوية تكيفت.`);
    const conclusionRep = clean(`إذن القيم هي ${v0} ثمّ ${v1} ثمّ ${v2}.`);
    const conclusionBonne = pickConclusionCorrecte(defi);
    return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
  }
  const d = domaineAttendu(defi) ?? defi.domaines[0];
  const dep = val(d, 'depart') || val(d, 'att');
  const arr = val(d, 'arrivee') || val(d, 'att');
  const dom = d?.labelCourt ?? d?.label ?? 'المجال المدروس';
  const t = d?.tendanceAttendue;
  const verbe = verbeTendance(t);
  const bon = t === 'stable'
    ? clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep} ${u}.`)
    : clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} ${u} إلى ${arr} ${u}.`);
  const sansUnite = t === 'stable'
    ? clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep}.`)
    : clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} إلى ${arr}.`);
  const piege = pickPiegeInterpretation(defi).texte;
  const interp = piege && !/إنزيم/.test(piege)
    ? piege
    : clean(`هذا يفسَّر بتغيّر الآلية الداخلية لأنّ ظروف الوسط أثّرت مباشرةً على ${defi.sujetLabel}.`);
  const conclusionRep = t === 'stable'
    ? clean(`إذن القيمة بقيت ${dep} ${u} كما هي.`)
    : clean(`إذن القيمة انتقلت من ${dep} ${u} إلى ${arr} ${u}.`);
  const conclusionBonne = pickConclusionCorrecte(defi);
  return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
}

export function buildCorrecteurAnalyse(defi: DefiGraphe): CorrecteurAnalyse {
  const p = tendancePhrase(defi);
  const variant = hashSeed(defi.id) % 4; // 0=A 0.50 (2 fautes), 1=B 0.75 (interp), 2=C 0.75 (repetition), 3=D 1.00
  let segs: SegmentCorrecteurAnalyse[];
  if (variant === 0) {
    // A: oubli unité (-0.25) + interprétation (-0.25)
    segs = [
      { id: 's1', texte: p.mauvaiseSansUnite, cout: 0.25, explication: 'ذكر القيم دون وحدة (−0.25 ن): يجب كتابة الوحدة مع كل قيمة.' },
      { id: 's2', texte: p.mauvaiseInterprétation, cout: 0.25, explication: 'تفسير/تعليل ممنوع في «حلّل» (−0.25 ن): المطلوب وصف واستنتاج فقط.' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح ومناسب.' },
      { id: 's4', texte: clean(`القراءة اعتمدت على معطيات الوثيقة فقط.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else if (variant === 1) {
    // B: interprétation only
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: p.mauvaiseInterprétation, cout: 0.25, explication: 'تفسير/تعليل ممنوع في «حلّل» (−0.25 ن).' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح وجديد.' },
      { id: 's4', texte: clean(`القراءة اعتمدت على معطيات الوثيقة فقط.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else if (variant === 2) {
    // C: répétition conclusion
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: clean(`المقارنة أو الوصف ارتكز على الشاهد/المجال المحدّد في الوثيقة.`), cout: 0, explication: 'تحديد صحيح.' },
      { id: 's3', texte: p.conclusionRep, cout: 0.25, explication: 'الخاتمة تكرّر الأرقام بدل استخلاص معنى جديد (−0.25 ن).' },
      { id: 's4', texte: clean(`تمّ احترام منهجية التحليل خطوة بخطوة.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else {
    // D: perfect
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: clean(`المقارنة أو الوصف ارتكز على الشاهد/المجال المحدّد في الوثيقة.`), cout: 0, explication: 'تحديد صحيح.' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح وجديد.' },
      { id: 's4', texte: clean(`لم يُدرج أي تفسير سببي («لأنّ/آلية»).`), cout: 0, explication: 'احترام مهمة «حلّل».' },
    ];
  }
  // deterministic shuffle of segments would hide pattern but the spec says "copie d'élève de 4 segments" - keep order stable (more readable), the variant gives variety.
  const noteReelle = Number((1 - segs.reduce((s, x) => s + x.cout, 0)).toFixed(2));
  return { segments: segs as CorrecteurAnalyse['segments'], noteReelle, notesProposees: [0.25, 0.5, 0.75, 1] as const };
}

export function evaluerCorrecteurAnalyse(
  corr: CorrecteurAnalyse,
  segmentsChoisis: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteurAnalyse {
  const fautifs = corr.segments.filter((s) => s.cout > 0);
  const choisis = declareParfaite ? [] : segmentsChoisis;
  const fauxPositifs = corr.segments.filter((s) => s.cout === 0 && choisis.includes(s.id));
  const fautesManquees = fautifs.filter((s) => !choisis.includes(s.id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0 && (declareParfaite ? fautifs.length === 0 : true);
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - corr.noteReelle) < 1e-9;
  const ok = segmentsExact && noteExacte;
  let score = 0;
  if (segmentsExact) score += 0.5;
  if (noteExacte) score += 0.5;
  // bonus realism: if segments exact but note off by 0.25 give 0.75? spec says "barème 1.00 ن (ou 0.50 ن si segments exacts mais note estimée décalée, mais revanche déclenchée tant que !ok)"
  if (segmentsExact && !noteExacte) score = 0.5;
  if (!segmentsExact && noteExacte) score = 0.25;
  score = Number(Math.min(1, Math.max(0, score)).toFixed(2));
  const details = corr.segments.map((s) => {
    const choisi = choisis.includes(s.id);
    const shouldPick = s.cout > 0;
    const segOk = shouldPick ? choisi : !choisi;
    const prefix = shouldPick ? (choisi ? '✓ أحسنتَ: رصدتَ الخطأ' : '✗ فاتك هذا الخطأ') : (choisi ? '✗ ليست خطأ' : '✓ سليم');
    return { id: s.id, ok: segOk, points: segOk ? 0.25 : 0, message: `${prefix} — ${s.explication}` };
  });
  return { ok, score: ok ? 1 : score, noteReelle: corr.noteReelle, noteChoisie, segmentsExact, noteExacte, details };
}

export function mecaniquePourIndex(index: number, total: number): 'tri' | 'construire' | 'correcteur' {
  if (total <= 1) return 'construire';
  const cycle: Array<'tri' | 'construire' | 'correcteur'> = ['tri', 'construire', 'correcteur'];
  return cycle[index % 3];
}
