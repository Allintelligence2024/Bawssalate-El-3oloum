import { useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';

export interface CritereBacExercice {
  id: string;
  critere: 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
  titre: string;
  consigne: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explication: string;
  regleBac: string;
}

export const EXERCICES_CRITERES_BAC: CritereBacExercice[] = [
  {
    id: 'crit-c1-def',
    critere: 'C1',
    titre: 'C1 — استرجاع دقيق',
    consigne: 'اختر التعريف الأدقّ (مصطلح bac).',
    question: 'ما التعريف الأدق لـ "الاستنساخ"؟',
    options: [
      'تركيب ARNm انطلاقًا من إحدى سلسلتي ADN في النواة بفضل ARN بوليميراز.',
      'تركيب بروتين انطلاقًا من ARNm على مستوى الريبوزوم.',
      'مضاعفة جزيئة ADN بالكامل قبل الانقسام الخلوي.',
    ],
    correctIndex: 0,
    explication: 'الاستنساخ = ADN → ARNm (في النواة). الترجمة = ARNm → بروتين. التضخّم = نسخ ADN نفسه.',
    regleBac: 'C1: مصطلح = تعريف دقيق + مكان + آلية (لا تخلط الاستنساخ بالترجمة).',
  },
  {
    id: 'crit-c2-doc',
    critere: 'C2',
    titre: 'C2 — استغلال وثيقة',
    consigne: 'ما الاستغلال الصحيح لمؤشّر من الوثيقة؟',
    question: 'الوثيقة تُظهر: "بعد حقن الإشعاع، ظهرت الإشعاعية أولًا في النواة ثم في الهيولى". ماذا تستنتج؟',
    options: [
      'الـ ARNm يُصنَّع في النواة ثم ينتقل إلى الهيولى، إذًا هو الناقل الوسيط للمعلومة.',
      'البروتين يُصنَّع في النواة ثم ينتقل إلى الهيولى.',
      'الـ ADN ينتقل من النواة إلى الهيولى لتركيب البروتين.',
    ],
    correctIndex: 0,
    explication: 'المؤشّر (نواة ثم هيولى) + المعارف = ARNm رسول ينتقل. الـ ADN لا يغادر النواة.',
    regleBac: 'C2: استغلال = مؤشّر مأخوذ من الوثيقة + معرفة توظَّف + استنتاج.',
  },
  {
    id: 'crit-c3-meca',
    critere: 'C3',
    titre: 'C3 — تفسير آلية',
    consigne: 'اختر التفسير الآليّ المنطقي (سبب → نتيجة).',
    question: 'لماذا يؤدي تثبّت ACh على مستقبلاته بعد المشبكية إلى زوال استقطاب الغشاء؟',
    options: [
      'لأن ذلك يفتح قنوات Na⁺ الكيميائية فيدخل Na⁺ فيتولّد PPSE (زوال استقطاب).',
      'لأن ACh يدخل إلى داخل العصبون بعد المشبكي عبر الشق المشبكي.',
      'لأن دخول Ca²⁺ إلى النهاية قبل المشبكية يفتح قنوات Na⁺ بعد المشبكية مباشرةً.',
    ],
    correctIndex: 0,
    explication: 'الأوسيط لا يدخل؛ هو يثبّت على مستقبل قنوي فيفتح قناة Na⁺. Ca²⁺ دوره في قبل المشبكي فقط.',
    regleBac: 'C3: التفسير = آلية خطوة بخطوة (مسبّب → تغيير → نتيجة) بمصطلحات دقيقة.',
  },
  {
    id: 'crit-c6-com',
    critere: 'C6',
    titre: 'C6 — تواصل علمي نظيف',
    consigne: 'أيّ إجابة تلتزم بالتواصل العلمي (مصطلح + تنظيم)؟',
    question: 'سؤال: "حدّد مقرّ الفسفرة التأكسدية." أيّ جواب أفضل؟',
    options: [
      'مقرّ الفسفرة التأكسدية هو الغشاء الداخلي للميتوكوندري (الكرات المذنّبة/ATP سنتاز).',
      'تحدث في الميتوكوندري وتُعطي طاقة للخلية.',
      'في الهيولى والميتوكوندري معًا لأن التنفس هناك.',
    ],
    correctIndex: 0,
    explication: 'الجواب الأفضل يحدّد بدقة (الغشاء الداخلي / الكرات المذنّبة) بدل تعميم "الميتوكوندري".',
    regleBac: 'C6: دقة المصطلح + مقرّ محدّد + لا تعميم. كلمة ناقصة = نقطة ناقصة.',
  },
];

interface Props {
  exercice: CritereBacExercice;
  onFermer: () => void;
  onTerminer?: (ok: boolean) => void;
}

export default function BacEntrainementCritere({ exercice, onFermer, onTerminer }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const ok = picked === exercice.correctIndex;

  function choose(i: number) {
    if (checked) return;
    tapLight();
    setPicked(i);
  }

  function validate() {
    if (picked === null || checked) return;
    setChecked(true);
    const success = picked === exercice.correctIndex;
    try {
      saveLastResumeState({ kind: 'chaine', label: `معيار ${exercice.critere}`, chainId: exercice.id });
      if (!success) {
        recordMistake({
          id: `critere:${exercice.id}`,
          source: 'bac',
          titleAr: exercice.titre,
          mistakeSummaryAr: 'اختيار غير مطابق لمعيار التصحيح.',
          correctRuleAr: exercice.regleBac,
          questionPromptAr: exercice.question,
          options: [exercice.options[exercice.correctIndex].slice(0, 72), exercice.options[(exercice.correctIndex + 1) % 3].slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.(success);
    } catch {
      // no-op
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">تدريب معيار باك</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">{exercice.titre}</h2>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <p className="text-[12px] font-bold text-[var(--studio-ink-muted)]">{exercice.consigne}</p>
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{exercice.question}</p>
        </div>

        <div className="grid gap-2">
          {exercice.options.map((opt, i) => {
            let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (checked && i === exercice.correctIndex) cls = 'border-emerald-500/50 bg-emerald-500/10';
            if (checked && picked === i && i !== exercice.correctIndex) cls = 'border-rose-500/50 bg-rose-500/10';
            if (!checked && picked === i) cls = 'border-sky-400/60 bg-sky-500/10';
            return (
              <button key={i} type="button" onClick={() => choose(i)} disabled={checked} className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] leading-relaxed text-[var(--studio-ink)] ${cls}`}>
                {opt}
              </button>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={picked === null} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${picked !== null ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{ok ? 'مطابق لمعيار الباك.' : 'ليس مطابقًا تمامًا.'}</p>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--studio-ink)]">{exercice.explication}</p>
            <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 text-[12px] font-bold text-[var(--studio-ink)] dark:bg-black/10">{exercice.regleBac}</p>
            <button type="button" onClick={onFermer} className="mt-3 min-h-[44px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600">إغلاق</button>
          </div>
        )}
      </div>
    </div>
  );
}
