import { useEffect, useMemo, useState } from 'react';
import { X, Timer, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import type { Etat } from '../../types';
import { buildSession5Plan, type Session5Block } from '../../utils/session5Min';
import { gradeMistakeRecall, recordMistake } from '../../utils/errorSrs';
import { shuffleChainCards } from '../methodologie/DefiChaineMecanismes';
import { appliquerRotationResult, chargerRotation } from '../../utils/methodoRotation';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  etat: Etat;
  onClose: () => void;
}

type Phase = 'answer' | 'feedback';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function RecallBlock({
  block,
  onDone,
}: {
  block: Extract<Session5Block, { kind: 'recall' }>;
  onDone: (ok: boolean) => void;
}) {
  const [phase, setPhase] = useState<Phase>('answer');
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(45);

  useEffect(() => {
    if (phase !== 'answer') return;
    if (left <= 0) {
      setPhase('feedback');
      tapWarning();
      gradeMistakeRecall(block.mistake.id, false);
      return;
    }
    const t = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, phase, block.mistake.id]);

  function choose(idx: number) {
    if (phase !== 'answer') return;
    setPicked(idx);
    const ok = idx === block.mistake.correctIndex;
    gradeMistakeRecall(block.mistake.id, ok);
    if (ok) tapSuccess(); else tapWarning();
    setPhase('feedback');
  }

  const ok = picked === block.mistake.correctIndex;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-700 dark:text-amber-300">
          استرجاع خطأ سابق
        </span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${left <= 10 && phase === 'answer' ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
          <Timer className="h-3.5 w-3.5" />
          <span className="tnum">{left} ث</span>
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
        <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">{block.mistake.titleAr}</p>
        <p className="mt-2 text-sm font-black leading-relaxed text-[var(--studio-ink)]">
          {block.mistake.questionPromptAr}
        </p>
      </div>

      <div className="grid gap-2">
        {block.mistake.options.map((opt, idx) => {
          const isPicked = picked === idx;
          const isCorrect = idx === block.mistake.correctIndex;
          let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
          if (phase === 'feedback' && isCorrect) cls = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200';
          if (phase === 'feedback' && isPicked && !isCorrect) cls = 'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200';
          return (
            <button
              key={idx}
              type="button"
              disabled={phase === 'feedback'}
              onClick={() => choose(idx)}
              className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-sm font-bold transition ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {phase === 'feedback' && (
        <div className={`rounded-2xl border p-4 ${ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
          <div className="flex items-center gap-2">
            {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
            <p className="text-sm font-black text-[var(--studio-ink)]">{ok ? 'تذكّر صحيح. أحسنت.' : 'لا بأس — هذا ما يجب أن يثبت:'}</p>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--studio-ink)]">
            <span className="font-bold">القاعدة: </span>{block.mistake.correctRuleAr}
          </p>
          {!ok && (
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--studio-ink-muted)]">
              <span className="font-bold">خطؤك كان: </span>{block.mistake.mistakeSummaryAr}
            </p>
          )}
          <button
            type="button"
            onClick={() => { tapLight(); onDone(ok); }}
            className="mt-3 min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white dark:bg-emerald-600"
          >
            التالي
          </button>
        </div>
      )}
    </div>
  );
}

function ChaineBlock({
  block,
  onDone,
}: {
  block: Extract<Session5Block, { kind: 'chaine' }>;
  onDone: (ok: boolean) => void;
}) {
  const items = useMemo(() => shuffleChainCards(block.chain), [block.chain]);
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]); // ids of steps in chosen order
  const [phase, setPhase] = useState<Phase>('answer');
  const [essais, setEssais] = useState(0);

  const remaining = items.filter((it) => it.id !== intrusPick && !order.includes(it.id));
  const correctOrder = block.chain.steps.map((s) => s.id);

  function togglePickIntrus(id: string) {
    if (phase !== 'answer') return;
    tapLight();
    setIntrusPick((prev) => (prev === id ? null : id));
    // if this was in order, remove it
    setOrder((o) => o.filter((x) => x !== id));
  }

  function addToOrder(id: string) {
    if (phase !== 'answer') return;
    if (intrusPick === id) return;
    if (order.includes(id)) {
      setOrder((o) => o.filter((x) => x !== id));
      tapLight();
      return;
    }
    tapLight();
    setOrder((o) => [...o, id]);
  }

  function reessayer() {
    tapLight();
    setPhase('answer');
    setIntrusPick(null);
    setOrder([]);
  }

  function validate() {
    if (phase !== 'answer') return;
    setEssais((n) => n + 1);
    try {
      const okPre = intrusPick === block.chain.intrus.id && order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
      appliquerRotationResult(chargerRotation(), 'chaines', [block.chain.id], okPre ? [block.chain.id] : []);
    } catch { /* rotation best-effort */ }
    const intrusOk = intrusPick === block.chain.intrus.id;
    const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
    const ok = intrusOk && orderOk;
    // record mistake if failed
    if (!ok) {
      const why = !intrusOk
        ? `اخترت دخيلًا خاطئًا في «${block.chain.unitLabel}».`
        : 'رتّبت خطوات الآلية بترتيب غير صحيح.';
      recordMistake({
        id: `chain:${block.chain.id}`,
        source: 'chaine',
        unitId: block.chain.unitId,
        titleAr: `${block.chain.unitLabel} · آلية`,
        mistakeSummaryAr: why,
        correctRuleAr: block.chain.bacIdea,
        questionPromptAr: `ما الخطوة الأولى الصحيحة في: ${block.chain.question}`,
        options: [block.chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 70), block.chain.steps[2].text.replace(/<[^>]+>/g, '').slice(0, 70)],
        correctIndex: 0,
      });
      tapWarning();
    } else {
      tapSuccess();
    }
    setPhase('feedback');
  }

  const intrusOk = intrusPick === block.chain.intrus.id;
  const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
  const allOk = intrusOk && orderOk;
  const canValidate = intrusPick !== null && order.length === correctOrder.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-black text-sky-700 dark:text-sky-300">
          رتّب الآلية · {block.chain.unitLabel}
        </span>
        <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">اختر الدخيل ثم رتّب 4 خطوات</span>
      </div>

      <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
        <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{block.chain.question}</p>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">1) اضغط «دخيل» على العنصر الذي لا ينتمي (عنصر واحد):</p>
        <div className="grid gap-2">
          {items.map((it) => {
            const isIntrus = intrusPick === it.id;
            const inOrder = order.includes(it.id);
            const orderNum = order.indexOf(it.id);
            const isActuallyIntrus = it.id === block.chain.intrus.id;
            let border = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (phase === 'answer' && isIntrus) border = 'border-[var(--studio-ink)]/45 bg-[var(--studio-surface-muted)]';
            if (phase === 'feedback' && isActuallyIntrus) border = 'border-rose-400/60 bg-rose-500/10';
            if (phase === 'feedback' && !isActuallyIntrus && inOrder) border = order[orderNum] === correctOrder[orderNum] ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-400/50 bg-amber-500/5';
            return (
              <div key={it.id} className={`rounded-xl border px-3 py-2 ${border}`}>
                <div className="flex items-start gap-2">
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      disabled={phase !== 'answer'}
                      onClick={() => togglePickIntrus(it.id)}
                      className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${isIntrus ? 'bg-[var(--studio-ink)] text-white' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}
                    >
                      دخيل
                    </button>
                    {!isIntrus && (
                      <button
                        type="button"
                        disabled={phase !== 'answer'}
                        onClick={() => addToOrder(it.id)}
                        className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${inOrder ? 'bg-[var(--studio-ink)] text-white' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}
                      >
                        {inOrder ? `#${orderNum + 1}` : 'رتّب'}
                      </button>
                    )}
                  </div>
                  <p className="min-w-0 flex-1 text-[12px] leading-relaxed text-[var(--studio-ink)]" dangerouslySetInnerHTML={{ __html: it.text }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 p-3">
        <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">ترتيبك الحالي:</p>
        <p className="mt-1 text-[12px] text-[var(--studio-ink)]">
          {order.length === 0 ? '— اضغط «رتّب» على الخطوات بالترتيب الصحيح.' : order.map((id, i) => `${i + 1}`).join(' ← ') + ` (${order.length}/4)`}
        </p>
        {phase === 'answer' && order.length > 0 && (
          <button type="button" onClick={() => { tapLight(); setOrder([]); }} className="mt-2 text-[11px] font-bold text-[var(--studio-ink-muted)] underline underline-offset-2">مسح الترتيب</button>
        )}
      </div>

      {phase === 'answer' && (
        <button
          type="button"
          disabled={!canValidate}
          onClick={validate}
          className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black transition ${canValidate ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}
        >
          تحقّق من الترتيب ←
        </button>
      )}

      {phase === 'feedback' && (
        <div className={`rounded-2xl border p-4 ${allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
          <div className="flex items-center gap-2">
            {allOk ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
            <p className="text-sm font-black text-[var(--studio-ink)]">
              {allOk ? 'آلية صحيحة. هذا منطق الباك.' : 'تصحيح صادق:'}
            </p>
          </div>
          <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-[var(--studio-ink)]">
            <p><span className="font-bold">الدخيل: </span>{intrusOk ? 'صحيح ✅' : 'خطأ ❌'} — {block.chain.explicationIntrus}</p>
            <p><span className="font-bold">الترتيب: </span>{orderOk ? 'صحيح ✅' : 'فيه خلل ❌'}</p>
            {!orderOk && (
              <ol className="mt-1 list-decimal space-y-1 pr-5">
                {block.chain.steps.map((s) => (
                  <li key={s.id} dangerouslySetInnerHTML={{ __html: s.text }} />
                ))}
              </ol>
            )}
            <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 font-bold dark:bg-black/10">
              فكرة الباك: {block.chain.bacIdea}
            </p>
          </div>
          {!allOk ? (
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={reessayer}
                className="min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-white"
              >
                🔥 أعد الترتيب
              </button>
              {essais >= 1 && (
                <button
                  type="button"
                  onClick={() => { tapLight(); onDone(false); }}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]"
                >
                  تخطّي / التالي
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => { tapLight(); onDone(allOk); }}
              className="mt-3 min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white dark:bg-emerald-600"
            >
              التالي
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Session5MinRunner({ etat, onClose }: Props) {
  const plan = useMemo(() => buildSession5Plan(etat, Date.now()), [etat]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  const block = plan.blocks[index];
  const total = plan.blocks.length;
  const progress = total === 0 ? 1 : Math.min(1, (index + (done ? 1 : 0)) / total);

  function handleDone(ok: boolean) {
    const nextResults = [...results, ok];
    setResults(nextResults);
    const nextIndex = index + 1;
    if (nextIndex >= total) {
      setDone(true);
    } else {
      setIndex(nextIndex);
    }
  }

  const correctCount = results.filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--studio-page,#0f1a17)]/60 backdrop-blur-sm" dir="rtl">
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-emerald-200/90">جلسة 5 دقائق الآن</p>
            <h2 className="mt-1 font-naskh text-xl font-black text-white">{done ? 'الحصيلة' : 'تمرين سريع'}</h2>
            <p className="mt-0.5 text-[12px] text-emerald-100/75">{plan.subtitleAr}</p>
          </div>
          <button
            type="button"
            onClick={() => { tapLight(); onClose(); }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${progress * 100}%` }} />
        </div>

        <div className="rounded-3xl border border-[var(--studio-border)] bg-[var(--studio-surface,#fbfaf6)] p-4 shadow-xl sm:p-5">
          {!done && block && block.kind === 'recall' && (
            <RecallBlock key={`r-${index}-${block.mistake.id}`} block={block} onDone={handleDone} />
          )}
          {!done && block && block.kind === 'chaine' && (
            <ChaineBlock key={`c-${index}-${block.chain.id}`} block={block} onDone={handleDone} />
          )}

          {done && (
            <div className="space-y-4 text-center">
              <div className={`mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl ${correctCount === total ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                {correctCount === total ? <CheckCircle2 className="h-7 w-7" /> : <AlertCircle className="h-7 w-7" />}
              </div>
              <div>
                <p className="font-naskh text-2xl font-black text-[var(--studio-ink)]">
                  {correctCount}/{total}
                </p>
                <p className="mt-1 text-sm font-bold text-[var(--studio-ink)]">
                  {correctCount === total
                    ? 'عمل نظيف. التثبيت حصل.'
                    : correctCount > 0
                      ? 'تقدّم حقيقي. الأخطاء التي ظهرت ستعود في موعدها للتثبيت.'
                      : 'بداية صادقة. الأفضل أن نرى الخطأ الآن من أن يخسرك نقاطًا في الباك.'}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-[var(--studio-ink-muted)]">
                  الهدف ليس الكمال، بل تثبيت آلية واحدة أكثر من أمس.
                </p>
              </div>

              <div className="grid gap-2 text-right">
                {plan.blocks.map((b, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 px-3 py-2 text-[12px]">
                    <span className="min-w-0 flex-1 truncate font-bold text-[var(--studio-ink)]">
                      {b.kind === 'recall' ? `استرجاع: ${b.mistake.titleAr}` : `آلية: ${b.chain.unitLabel} — ${b.chain.question.slice(0, 42)}…`}
                    </span>
                    <span className={`mr-2 shrink-0 font-black ${results[i] ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {results[i] ? '✓' : '↺'}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => { tapLight(); onClose(); }}
                className="min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white dark:bg-emerald-600"
              >
                العودة للرئيسية
              </button>
            </div>
          )}
        </div>

        {!done && (
          <button
            type="button"
            onClick={() => { tapLight(); onClose(); }}
            className="mt-4 inline-flex items-center justify-center gap-2 self-center text-[12px] font-bold text-emerald-100/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>الخروج</span>
          </button>
        )}
      </div>
    </div>
  );
}
