// اختبار التموضع (P2.1) — 22 سؤالًا، ≈ 12 دقيقة، قابل للرفض بلمسة واحدة.
// قياس لا تدريب: جواب واحد لكل سؤال، لا تصحيح فوري، لا كشف للجواب الصحيح (الاختبار قابل للإعادة لاحقًا).
// النتيجة بالكلمات (قوّة / متوسّط / للتثبيت) لكل وحدة — لا علامة، لا نسبة، لا مقارنة، ولا يفتح الطريق.

import { useEffect, useMemo, useRef, useState } from 'react';
import { UNITE_PAR_ID } from '../data/programme';
import {
  DUREE_DIAGNOSTIC_MIN,
  bilanDiagnostic,
  evaluerDiagnostic,
  type Diagnostic as ResultatDiagnostic,
} from '../utils/diagnostic';
import { questionsDiagnostic } from '../utils/diagnosticQuestions';
import { melange } from '../utils/melange';
import { nb } from '../utils/dates';

interface Props {
  /** إن وُجد نتيجة سابقة: نعرض البيان مباشرة مع إمكانية الإعادة */
  precedent?: ResultatDiagnostic;
  onTerminer: (d: ResultatDiagnostic) => void;
  onRefuser: () => void;
  onFermer: () => void;
  /** اعتماد أضعف وحدة كأولوية مباشرة في المسار والخطة */
  onAdopterUnitePrioritaire?: (uniteId: string) => void;
}

type Etape = { type: 'intro' } | { type: 'question'; i: number } | { type: 'bilan'; d: ResultatDiagnostic };

export default function Diagnostic({
  precedent,
  onTerminer,
  onRefuser,
  onFermer,
  onAdopterUnitePrioritaire,
}: Props) {
  const questions = useMemo(() => questionsDiagnostic(), []);
  // ترتيب عرض الخيارات لكل سؤال (ثابت طوال الجلسة): مصفوفة فهارس البنك
  const ordres = useMemo(() => questions.map((q) => melange(q.options.map((_, k) => k))), [questions]);
  const [reponses, setReponses] = useState<Array<number | null>>(() => questions.map(() => null));
  const [etape, setEtape] = useState<Etape>(() => (precedent ? { type: 'bilan', d: precedent } : { type: 'intro' }));
  const [uniteAdoptee, setUniteAdoptee] = useState<string | null>(null);
  const conteneurRef = useRef<HTMLDivElement>(null);

  // إصلاح خطأ الهاتف: ضمان ظهور النافذة من الأعلى فور الفتح ومنع تمرير الخلفية تحتها
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onFermer]);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etape]);

  function repondre(i: number, indexBanque: number) {
    const suivantes = [...reponses];
    suivantes[i] = indexBanque;
    setReponses(suivantes);
    if (i + 1 < questions.length) {
      setEtape({ type: 'question', i: i + 1 });
    } else {
      const d = evaluerDiagnostic(questions, suivantes, new Date().toISOString());
      onTerminer(d);
      setEtape({ type: 'bilan', d });
    }
  }

  function passer(i: number) {
    repondreNull(i);
  }
  function repondreNull(i: number) {
    const suivantes = [...reponses];
    suivantes[i] = null;
    setReponses(suivantes);
    if (i + 1 < questions.length) setEtape({ type: 'question', i: i + 1 });
    else {
      const d = evaluerDiagnostic(questions, suivantes, new Date().toISOString());
      onTerminer(d);
      setEtape({ type: 'bilan', d });
    }
  }

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="اختبار التموضع"
      data-testid="diagnostic-modal"
      className="fixed inset-0 z-[95] overflow-y-auto bg-cream"
    >
      <div className="mx-auto w-full max-w-xl px-4 pb-16 pt-8">
        {etape.type === 'intro' && (
          <section className="card p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">اختبار التموضع</p>
              <button
                type="button"
                onClick={onFermer}
                className="min-h-[38px] rounded-xl px-2.5 text-xs font-extrabold text-mute hover:text-ink"
              >
                إغلاق ✕
              </button>
            </div>
            <h1 className="font-naskh mt-2 text-3xl font-black leading-tight">أين تقف اليوم؟</h1>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              {nb(questions.length)} سؤالًا، نحو {nb(DUREE_DIAGNOSTIC_MIN)} دقيقة. جواب واحد لكل سؤال، ولا تصحيح أثناءه —
              هذا قياس هادئ يكشف وحداتك المتينة والوحدات التي تحتاج تثبيتًا عاجلًا.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
              <li className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /><span>لا علامة ولا ترتيب — ولا يُقارن بأحد.</span></li>
              <li className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /><span>في النهاية يمكنك اعتماد أضعف وحدة كأولوية في خطتك ومسارك بنقرة واحدة.</span></li>
              <li className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /><span>يمكنك تأجيله وإعادته متى شئت من «مستواي».</span></li>
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <button type="button" className="btn btn-primary min-h-[46px] text-sm" onClick={() => setEtape({ type: 'question', i: 0 })}>
                أبدأ الآن
              </button>
              <button type="button" className="btn btn-ghost min-h-[44px] text-sm text-forest-deep" onClick={onRefuser}>
                لاحقًا
              </button>
            </div>
          </section>
        )}

        {etape.type === 'question' && (() => {
          const i = etape.i;
          const q = questions[i];
          const u = UNITE_PAR_ID[q.uniteId];
          return (
            <section className="card p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow">سؤال {nb(i + 1)} من {nb(questions.length)}</p>
                <button type="button" onClick={onFermer} className="min-h-[38px] px-2 text-xs font-bold text-mute hover:text-ink">
                  إيقاف
                </button>
              </div>
              <p className="mt-2 text-[11px] font-bold text-forest">الوحدة {nb(u?.numero ?? 0)} · {u?.titre}</p>
              <h2 className="font-naskh mt-3 text-xl font-bold leading-snug">{q.question}</h2>
              <div className="mt-4 flex flex-col gap-2">
                {ordres[i].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => repondre(i, k)}
                    className="min-h-[46px] rounded-2xl border border-line bg-paper px-4 py-3 text-right text-sm leading-relaxed transition-colors hover:border-forest"
                  >
                    {q.options[k]}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => passer(i)} className="mt-4 min-h-[38px] text-xs font-bold text-mute hover:text-ink">
                لا أعرف — التالي
              </button>
            </section>
          );
        })()}

        {etape.type === 'bilan' && (() => {
          const b = bilanDiagnostic(etape.d);
          const premiereFaible = b.fragiles[0] ?? b.moyennes[0] ?? null;
          const bloc = (titre: string, ids: string[], ton: string) =>
            ids.length ? (
              <div className={`mt-4 rounded-2xl border p-4 ${ton}`}>
                <p className="text-xs font-bold">{titre}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {ids.map((id) => (
                    <li key={id}>الوحدة {nb(UNITE_PAR_ID[id].numero)} · {UNITE_PAR_ID[id].titre}</li>
                  ))}
                </ul>
              </div>
            ) : null;
          return (
            <section className="card p-6">
              <p className="eyebrow">بيان التموضع</p>
              <h1 className="font-naskh mt-2 text-2xl font-black leading-tight">صورتك اليوم، بالكلمات</h1>
              <p className="mt-2 text-xs text-mute">
                {new Date(etape.d.date).toLocaleDateString('ar-DZ')} · يمكنك الإعادة متى شئت.
              </p>
              {bloc('متين عندك', b.fortes, 'border-sage bg-sage-soft/60 text-forest-deep')}
              {bloc('متوسّط — سيترسّخ في الطريق', b.moyennes, 'border-line bg-paper text-ink')}
              {bloc('يستحقّ تثبيتًا عاجلًا الآن', b.fragiles, 'border-gold-soft bg-gold-soft/50 text-forest-deep')}

              {premiereFaible && onAdopterUnitePrioritaire && (
                <div className="mt-4 rounded-2xl border border-forest/30 bg-sage-soft/35 p-4">
                  <p className="text-xs font-extrabold text-forest">
                    توجيه تلقائي لخطتك حسب نتيجتك:
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    يمكنك توجيه مهمّة اليوم وخطة 30 يومًا مباشرة نحو الوحدة{' '}
                    {nb(UNITE_PAR_ID[premiereFaible].numero)} ({UNITE_PAR_ID[premiereFaible].titre})
                    بدل البداية من الصفر.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onAdopterUnitePrioritaire(premiereFaible);
                      setUniteAdoptee(premiereFaible);
                    }}
                    className="btn btn-primary mt-3 min-h-[44px] w-full text-xs"
                  >
                    {uniteAdoptee === premiereFaible
                      ? 'تمّ اعتمادها كوحدة أولوية في مسارك ✓'
                      : `اعتمد الوحدة ${nb(UNITE_PAR_ID[premiereFaible].numero)} كأولوية الآن ←`}
                  </button>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3">
                <button type="button" className="btn btn-primary min-h-[46px] text-sm" onClick={onFermer}>
                  إلى طريقي
                </button>
                <button
                  type="button"
                  className="btn btn-ghost min-h-[44px] text-sm text-forest-deep"
                  onClick={() => {
                    setReponses(questions.map(() => null));
                    setUniteAdoptee(null);
                    setEtape({ type: 'question', i: 0 });
                  }}
                >
                  إعادة الاختبار
                </button>
              </div>
            </section>
          );
        })()}
      </div>
    </div>
  );
}
