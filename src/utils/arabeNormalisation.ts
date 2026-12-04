// src/utils/arabeNormalisation.ts
// تطبيع النصّ العربي (التشكيل، الهمزات، التاء المربوطة، الألف المقصورة)
// + كشف النفي القريب + كشف حشو الكلمات + وسم جودة المطابقة الصادق (بلا نسب مئوية مصطنعة).

export type QualiteCorrespondance = 'forte' | 'moyenne' | 'faible';

const STOPWORDS_AR = new Set([
  'في', 'من', 'الى', 'على', 'عن', 'مع', 'او', 'ثم', 'ان', 'أن', 'كان', 'كانت',
  'هو', 'هي', 'هم', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'الذين', 'ما',
  'كيف', 'لماذا', 'متى', 'اين', 'هل', 'لا', 'لم', 'لن', 'ليس', 'غير', 'كل',
  'بعض', 'عند', 'بين', 'بعد', 'قبل', 'حول', 'ضد', 'نحو', 'منذ', 'حتى', 'فقط',
  'جدا', 'يا', 'لي', 'لنا', 'لك', 'له', 'لها', 'بها', 'به', 'فيها', 'فيه',
  'اريد', 'ابغى', 'ممكن', 'ساعدني', 'اشرح', 'وضح', 'فسر', 'تعريف', 'ماهو',
  'ماهي', 'وش', 'واش', 'شنو', 'علاش', 'كيفاش',
]);

const NEGATIONS_AR = new Set([
  'لا', 'لم', 'لن', 'ليس', 'ليست', 'غير', 'بدون', 'دون', 'ماشي', 'مو', 'مش', 'بلا',
]);

/** تطبيع نص عربي أو فرنسي للمقارنة الآمنة */
export function normalizeAr(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // accents latins
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** تفكيك النص إلى رموز مطبّعة (مع خيار إزالة كلمات الربط) */
export function tokenizeAr(input: string, sansStopwords = true): string[] {
  const norm = normalizeAr(input);
  if (!norm) return [];
  const raw = norm.split(' ').filter((t) => t.length >= 2);
  if (!sansStopwords) return raw;
  return raw.filter((t) => !STOPWORDS_AR.has(t));
}

/** إزالة أداة التعريف «ال» في البداية للمطابقة المرنة */
export function sansAl(token: string): string {
  const t = normalizeAr(token);
  if (t.length > 3 && t.startsWith('ال')) return t.slice(2);
  return t;
}

/** هل ورد الرمز مثبَتًا في الجملة (غير مسبوق بنفي في الكلمتين السابقتين)؟ */
export function tokenAffirme(phrase: string, cible: string): boolean {
  const mots = tokenizeAr(phrase, false);
  const cibleNorm = sansAl(cible);
  if (!cibleNorm || mots.length === 0) return false;
  for (let i = 0; i < mots.length; i++) {
    const m = sansAl(mots[i]);
    if (m === cibleNorm || m.includes(cibleNorm) || cibleNorm.includes(m)) {
      const prev1 = i > 0 ? mots[i - 1] : '';
      const prev2 = i > 1 ? mots[i - 2] : '';
      if (NEGATIONS_AR.has(prev1) || NEGATIONS_AR.has(prev2)) {
        return false;
      }
      return true;
    }
  }
  return false;
}

/** كشف حشو الكلمات (نص طويل بلا رابط سببي أو تكرار غير طبيعي) */
export function detecterStuffing(texte: string): boolean {
  const mots = tokenizeAr(texte, false);
  if (mots.length < 10) return false;
  const uniques = new Set(mots);
  // تكرار مفرط للكلمات نفسها
  if (uniques.size / mots.length < 0.42) return true;
  // سرد كثيف من الكلمات المفصولة بفواصل بلا جمل متماسكة (متوسط ≤ 3.5 كلمات بين كل فاصلتين)
  const virgules = (texte.match(/[,،;؛]/g) || []).length;
  if (virgules >= 5 && mots.length >= 12 && mots.length / (virgules + 1) <= 3.5) return true;
  return false;
}

/** تحويل درجة مطابقة (0..1) إلى وسم صادق بالعربية الفصحى — بلا نسب مئوية مصطنعة */
export function qualifierCorrespondance(score: number): QualiteCorrespondance {
  if (score >= 0.62) return 'forte';
  if (score >= 0.32) return 'moyenne';
  return 'faible';
}

export function etiquetteCorrespondanceAr(q: QualiteCorrespondance): string {
  switch (q) {
    case 'forte':
      return 'مطابقة قوية';
    case 'moyenne':
      return 'مطابقة متوسطة';
    case 'faible':
      return 'مطابقة ضعيفة';
  }
}

/** حساب درجة التشابه الدلالي المعجمي بين استعلام ونص مرجعي */
export function scoreCorrespondance(requete: string, cible: string): number {
  const reqNorm = normalizeAr(requete);
  const cibNorm = normalizeAr(cible);
  if (!reqNorm || !cibNorm) return 0;
  if (reqNorm === cibNorm) return 1;
  if (cibNorm.includes(reqNorm) && reqNorm.length >= 3) return 0.92;
  if (reqNorm.includes(cibNorm) && cibNorm.length >= 3) return 0.84;

  const reqTokens = tokenizeAr(reqNorm, true).map(sansAl);
  const cibTokens = new Set(tokenizeAr(cibNorm, true).map(sansAl));
  if (reqTokens.length === 0 || cibTokens.size === 0) return 0;

  let hits = 0;
  for (const rt of reqTokens) {
    if (cibTokens.has(rt)) {
      hits += 1;
      continue;
    }
    for (const ct of cibTokens) {
      if (rt.length >= 4 && ct.length >= 4 && (ct.includes(rt) || rt.includes(ct))) {
        hits += 0.72;
        break;
      }
    }
  }
  return Math.min(1, hits / reqTokens.length);
}
