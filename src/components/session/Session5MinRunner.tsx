import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Timer, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import type { Etat } from '../../types';
import {
  buildSessionPlan,
  type SessionEnergy,
  type SessionEnergyBlock,
} from '../../utils/session5Min';
import { getDueMistakes, gradeMistakeRecall, recordMistake } from '../../utils/errorSrs';
import { getEffectiveLearnedUnits } from '../../utils/learnedUnits';
import { shuffleChainCards } from '../methodologie/DefiChaineMecanismes';
import { appliquerRotationResult, chargerRotation } from '../../utils/methodoRotation';
import { formatClosingMessage, formatVocative, resolveStudentName } from '../../utils/studentProfile';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  etat: Etat;
  energy?: SessionEnergy;
  studentName?: string;
  onClose: () => void;
}

type Phase = 'answer' | 'feedback';

interface BlockOutcome {
  ok: boolean;
  securedCount: number;
  totalCount: number;
  keyIdea?: string;
  labelAr: string;
}

const BAC_PROOF_LABEL = 'سؤال يتكرّر في الباك · قيمة الخطأ: 0.25–0.50 ن';

function daysSince(ts: number, now: number): number {
  if (!Number.isFinite(ts) || ts <= 0) return 0;
  return Math.max(0, Math.floor((now - ts) / (24 * 60 * 60 * 1000)));
}

function RecallBlock({
  block,
  studentName,
  onDone,
}: {
  block: Extract<SessionEnergyBlock, { kind: 'recall' }>;
  studentName: string;
  onDone: (outcome: BlockOutcome) => void;
}) {
  const [phase, setPhase] = useState<Phase>('answer');
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(45);
  const [daysAgo] = useState(() => daysSince(block.mistake.lastFailedAt, Date.now()));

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
    if (ok) tapSuccess();
    else tapWarning();
    setPhase('feedback');
  }

  const ok = picked === block.mistake.correctIndex;
  const voc = formatVocative(studentName);
  const beforeAfterMsg =
    daysAgo >= 1
      ? voc
        ? `قبل ${daysAgo} أيام أخطأتَ هنا — اليوم ضبطتها ${voc} ✓`
        : `قبل ${daysAgo} أيام أخطأتَ هنا — اليوم ضبطتها ✓`
      : 'أخطأتَ هنا سابقًا — اليوم ضبطتها ✓';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-800 dark:text-amber-300">
          إصلاح خطأ قديم
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            left <= 10 && phase === 'answer'
              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
          }`}
        >
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tnum">{left} ث</span>
        </span>
      </div>

      <p
        data-testid="session-bac-proof"
        className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)]"
      >
        {BAC_PROOF_LABEL}
      </p>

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
          if (phase === 'feedback' && isCorrect) {
            cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
          }
          if (phase === 'feedback' && isPicked && !isCorrect) {
            cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
          }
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
        <div className="space-y-3">
          {ok && (
            <div
              data-testid="session-before-after-banner"
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3.5 py-2.5 text-sm font-black text-emerald-900 dark:text-emerald-200"
            >
              {beforeAfterMsg}
            </div>
          )}

          <div
            className={`rounded-2xl border p-4 ${
              ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'
            }`}
          >
            <div className="flex items-center gap-2">
              {ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
              <p className="text-sm font-black text-[var(--studio-ink)]">
                {ok ? 'تمّ تثبيت النقطة بنجاح.' : 'لا بأس — ثبّت هذه القاعدة:'}
              </p>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--studio-ink)]">
              <span className="font-bold">القاعدة: </span>
              {block.mistake.correctRuleAr}
            </p>
            {!ok && (
              <p className="mt-1 text-[12px] leading-relaxed text-[var(--studio-ink-muted)]">
                <span className="font-bold">خطؤك كان: </span>
                {block.mistake.mistakeSummaryAr}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                tapLight();
                onDone({
                  ok,
                  securedCount: ok ? 1 : 0,
                  totalCount: 1,
                  keyIdea: block.mistake.correctRuleAr,
                  labelAr: `استرجاع خطأ: ${block.mistake.titleAr}`,
                });
              }}
              className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
            >
              <span>التالي</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FlashcardsBlock({
  block,
  onDone,
}: {
  block: Extract<SessionEnergyBlock, { kind: 'flashcards' }>;
  onDone: (outcome: BlockOutcome) => void;
}) {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);

  const card = block.cards[cardIdx];
  const total = block.cards.length;

  if (!card) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm font-bold text-[var(--studio-ink-muted)]">لا توجد بطاقات متاحة حاليًا.</p>
        <button
          type="button"
          onClick={() => onDone({ ok: true, securedCount: 0, totalCount: 0, labelAr: 'بطاقات سريعة' })}
          className="studio-cta-primary min-h-[48px] w-full text-sm"
        >
          التالي ←
        </button>
      </div>
    );
  }

  function answer(knewIt: boolean) {
    const nextKnown = knownCount + (knewIt ? 1 : 0);
    if (knewIt) tapSuccess();
    else tapLight();

    if (cardIdx + 1 >= total) {
      onDone({
        ok: nextKnown >= Math.ceil(total / 2),
        securedCount: nextKnown,
        totalCount: total,
        keyIdea: card.verso[0],
        labelAr: block.focusPiege
          ? `بطاقات فخاخ (${nextKnown}/${total})`
          : `بطاقات سريعة (${nextKnown}/${total})`,
      });
      return;
    }

    setKnownCount(nextKnown);
    setCardIdx((i) => i + 1);
    setFlipped(false);
  }

  return (
    <div className="space-y-4" data-testid="session-flashcards-block">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[var(--studio-emerald-soft)] px-3 py-1 text-[11px] font-black text-[var(--studio-emerald)]">
          {block.focusPiege ? 'بطاقات فخاخ الباك' : 'بطاقات سريعة'}
        </span>
        <span className="tnum text-xs font-extrabold text-[var(--studio-ink-muted)]">
          بطاقة {cardIdx + 1} من {total}
        </span>
      </div>

      {block.focusPiege && (
        <p
          data-testid="session-bac-proof"
          className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)]"
        >
          {BAC_PROOF_LABEL}
        </p>
      )}

      <button
        type="button"
        data-testid="session-flashcard-surface"
        onClick={() => {
          tapLight();
          setFlipped((f) => !f);
        }}
        className="flex min-h-[210px] w-full flex-col justify-between rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-5 text-right transition active:scale-[0.99]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            {flipped ? 'الإجابة الصحيحة' : 'السؤال'}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--studio-emerald)]">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{flipped ? 'اقلب' : 'أظهر الإجابة'}</span>
          </span>
        </div>

        <div className="my-4">
          {!flipped ? (
            <p className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)] sm:text-[17px]">
              {card.recto}
            </p>
          ) : (
            <div className="space-y-2">
              {card.verso.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'text-sm font-black leading-relaxed text-[var(--studio-emerald)] sm:text-[15px]'
                      : 'text-[12.5px] leading-relaxed text-[var(--studio-ink)]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          )}
        </div>

        <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
          {flipped ? 'قيّم نفسك بصراحة لتثبيت المعلومة.' : 'اضغط على البطاقة لإظهار الإجابة'}
        </p>
      </button>

      {flipped ? (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="session-flashcard-review"
            onClick={() => answer(false)}
            className="min-h-[48px] rounded-xl border border-amber-500/45 bg-amber-500/12 px-4 py-3 text-sm font-black text-amber-900 dark:text-amber-200"
          >
            أراجعها
          </button>
          <button
            type="button"
            data-testid="session-flashcard-knew"
            onClick={() => answer(true)}
            className="studio-cta-primary min-h-[48px] px-4 text-sm"
          >
            عرفتها ✓
          </button>
        </div>
      ) : (
        <button
          type="button"
          data-testid="session-flashcard-reveal"
          onClick={() => {
            tapLight();
            setFlipped(true);
          }}
          className="studio-cta-primary min-h-[48px] w-full text-sm"
        >
          أظهر الإجابة
        </button>
      )}
    </div>
  );
}

function ChaineBlock({
  block,
  onDone,
}: {
  block: Extract<SessionEnergyBlock, { kind: 'chaine' }>;
  onDone: (outcome: BlockOutcome) => void;
}) {
  const items = useMemo(() => shuffleChainCards(block.chain), [block.chain]);
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>('answer');
  const [essais, setEssais] = useState(0);

  const correctOrder = block.chain.steps.map((s) => s.id);

  function togglePickIntrus(id: string) {
    if (phase !== 'answer') return;
    tapLight();
    setIntrusPick((prev) => (prev === id ? null : id));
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
    const intrusOk = intrusPick === block.chain.intrus.id;
    const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
    const ok = intrusOk && orderOk;

    try {
      appliquerRotationResult(chargerRotation(), 'chaines', [block.chain.id], ok ? [block.chain.id] : []);
    } catch {
      // best-effort
    }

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
        options: [
          block.chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 70),
          block.chain.steps[2].text.replace(/<[^>]+>/g, '').slice(0, 70),
        ],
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
    <div className="space-y-4" data-testid="session-chaine-block">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-black text-sky-800 dark:text-sky-300">
          رتّب الآلية · {block.chain.unitLabel}
        </span>
        <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">دخيل واحد + 4 خطوات</span>
      </div>

      <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
        <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{block.chain.question}</p>
      </div>

      <div className="grid gap-2">
        {items.map((it) => {
          const isIntrus = intrusPick === it.id;
          const inOrder = order.includes(it.id);
          const orderNum = order.indexOf(it.id);
          const isActuallyIntrus = it.id === block.chain.intrus.id;
          let border = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
          if (phase === 'answer' && isIntrus) border = 'border-[var(--studio-ink)]/45 bg-[var(--studio-surface-muted)]';
          if (phase === 'feedback' && isActuallyIntrus) border = 'border-rose-400/60 bg-rose-500/10';
          if (phase === 'feedback' && !isActuallyIntrus && inOrder) {
            border =
              order[orderNum] === correctOrder[orderNum]
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-amber-400/50 bg-amber-500/5';
          }
          return (
            <div key={it.id} className={`rounded-xl border px-3 py-2 ${border}`}>
              <div className="flex items-start gap-2">
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    disabled={phase !== 'answer'}
                    onClick={() => togglePickIntrus(it.id)}
                    className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${
                      isIntrus
                        ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600'
                        : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    دخيل
                  </button>
                  {!isIntrus && (
                    <button
                      type="button"
                      disabled={phase !== 'answer'}
                      onClick={() => addToOrder(it.id)}
                      className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${
                        inOrder
                          ? 'bg-[var(--studio-emerald)] text-white'
                          : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {inOrder ? `#${orderNum + 1}` : 'رتّب'}
                    </button>
                  )}
                </div>
                <p
                  className="min-w-0 flex-1 text-[12px] leading-relaxed text-[var(--studio-ink)]"
                  dangerouslySetInnerHTML={{ __html: it.text }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {phase === 'answer' && (
        <button
          type="button"
          data-testid="session-chaine-validate"
          disabled={!canValidate}
          onClick={validate}
          className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black transition ${
            canValidate
              ? 'studio-cta-primary'
              : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
          }`}
        >
          تحقّق من الترتيب ←
        </button>
      )}

      {phase === 'feedback' && (
        <div
          className={`rounded-2xl border p-4 ${
            allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center gap-2">
            {allOk ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            )}
            <p className="text-sm font-black text-[var(--studio-ink)]">
              {allOk ? 'آلية صحيحة. هذا منطق الباك.' : 'تصحيح صادق:'}
            </p>
          </div>
          <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-[var(--studio-ink)]">
            <p>
              <span className="font-bold">الدخيل: </span>
              {intrusOk ? 'صحيح ✓' : 'خطأ'} — {block.chain.explicationIntrus}
            </p>
            <p className="mt-2 rounded-lg bg-[var(--studio-surface)]/80 px-2.5 py-2 font-bold">
              فكرة الباك: {block.chain.bacIdea}
            </p>
          </div>
          {!allOk ? (
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={reessayer}
                className="min-h-[48px] w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-black text-white"
              >
                أعد الترتيب
              </button>
              {essais >= 1 && (
                <button
                  type="button"
                  onClick={() => {
                    tapLight();
                    onDone({
                      ok: false,
                      securedCount: 0,
                      totalCount: 1,
                      keyIdea: block.chain.bacIdea,
                      labelAr: `آلية: ${block.chain.unitLabel}`,
                    });
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]"
                >
                  التالي
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                tapLight();
                onDone({
                  ok: true,
                  securedCount: 1,
                  totalCount: 1,
                  keyIdea: block.chain.bacIdea,
                  labelAr: `آلية: ${block.chain.unitLabel}`,
                });
              }}
              className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
            >
              <span>التالي</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function StationBlock({
  block,
  onDone,
}: {
  block: Extract<SessionEnergyBlock, { kind: 'station' }>;
  onDone: (outcome: BlockOutcome) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('answer');

  const d = block.defi;
  let promptAr = d.titre;
  let contextAr = '';
  let choices: Array<{ label: string; correct: boolean; feedback?: string }> = [];
  let ruleAr = d.ideeBac;

  if (d.engine === 'stylo') {
    const etape = d.defi.etapes[0];
    contextAr = d.defi.docA;
    promptAr = etape?.question ?? d.defi.probleme;
    choices = (etape?.choix ?? []).map((c) => ({
      label: c.texte,
      correct: c.correct,
      feedback: c.feedback,
    }));
  } else if (d.engine === 'texte_schema') {
    const etape = d.defi.etapes[0];
    contextAr = d.defi.requis;
    promptAr = etape?.question ?? d.titre;
    choices = (etape?.choix ?? []).map((c) => ({
      label: c.texte,
      correct: c.correct,
      feedback: c.feedback,
    }));
    ruleAr = d.defi.regleOr || d.ideeBac;
  } else if (d.engine === 'poches') {
    contextAr = d.defi.copiePiegee ?? d.defi.consigneJetons.join(' ');
    promptAr = d.defi.questionPiege ?? 'ما الخطة الصحيحة للإجابة دون خسارة النقاط؟';
    if (d.defi.choixPiege && d.defi.choixPiege.length > 0) {
      choices = d.defi.choixPiege.map((c) => ({
        label: c.texte,
        correct: c.correct,
        feedback: d.defi.feedbackPiege,
      }));
    } else {
      choices = d.defi.blocs.map((b) => ({
        label: b.label,
        correct: b.obligatoire,
        feedback: b.feedback,
      }));
    }
    ruleAr = d.defi.regleOr || d.ideeBac;
  } else {
    contextAr = d.defi.consigne;
    promptAr = 'ما الاستنتاج الصحيح انطلاقًا من معطيات المنحنى؟';
    if (d.defi.conclusions && d.defi.conclusions.length > 0) {
      choices = d.defi.conclusions.map((c) => ({
        label: c.texte,
        correct: c.correct,
        feedback: c.feedback,
      }));
    } else {
      choices = [
        { label: `يتغيّر ${d.defi.sujetLabel} وفق اتجاه واضح بالأرقام والوحدة (${d.defi.uniteAttendue})`, correct: true },
        { label: 'نفسّر الظاهرة مباشرةً دون قراءة القيم والوحدة', correct: false },
      ];
    }
    ruleAr = d.defi.regleOr || d.ideeBac;
  }

  function choose(idx: number) {
    if (phase !== 'answer') return;
    setPicked(idx);
    const ok = choices[idx]?.correct === true;
    try {
      appliquerRotationResult(chargerRotation(), 'session_station', [d.id], ok ? [d.id] : []);
    } catch {
      // best-effort
    }
    if (ok) tapSuccess();
    else tapWarning();
    setPhase('feedback');
  }

  const ok = picked !== null && choices[picked]?.correct === true;

  return (
    <div className="space-y-4" data-testid="session-station-block">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-black text-indigo-800 dark:text-indigo-300">
          تحدّي منهجية · {d.titre}
        </span>
      </div>

      <p
        data-testid="session-bac-proof"
        className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)]"
      >
        {BAC_PROOF_LABEL}
      </p>

      <div className="space-y-2 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
        {contextAr && (
          <p className="text-[12px] leading-relaxed text-[var(--studio-ink-muted)]">{contextAr}</p>
        )}
        <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{promptAr}</p>
      </div>

      <div className="grid gap-2">
        {choices.map((ch, idx) => {
          const isPicked = picked === idx;
          let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
          if (phase === 'feedback' && ch.correct) {
            cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
          }
          if (phase === 'feedback' && isPicked && !ch.correct) {
            cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={phase === 'feedback'}
              onClick={() => choose(idx)}
              className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] font-bold leading-relaxed transition ${cls}`}
            >
              {ch.label}
            </button>
          );
        })}
      </div>

      {phase === 'feedback' && (
        <div
          className={`rounded-2xl border p-4 ${
            ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'
          }`}
        >
          <p className="text-sm font-black text-[var(--studio-ink)]">
            {ok ? 'إجابة منهجية سليمة ✓' : 'احفظ هذه القاعدة المنهجية:'}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--studio-ink)]">{ruleAr}</p>
          <button
            type="button"
            onClick={() => {
              tapLight();
              onDone({
                ok,
                securedCount: ok ? 1 : 0,
                totalCount: 1,
                keyIdea: ruleAr,
                labelAr: `منهجية: ${d.titre}`,
              });
            }}
            className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
          >
            <span>التالي</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      )}
    </div>
  );
}

function DrillsBlock({
  block,
  onDone,
}: {
  block: Extract<SessionEnergyBlock, { kind: 'drills' }>;
  onDone: (outcome: BlockOutcome) => void;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const q = block.questions[qIdx];
  const total = block.questions.length;

  const shuffledOpts = useMemo(() => {
    if (!q) return [];
    const list = q.o.map((text, idx) => ({ text, isCorrect: idx === 0 }));
    for (let i = list.length - 1; i > 0; i--) {
      const j = (q.id.charCodeAt(q.id.length - 1) + i * 7) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [q]);

  if (!q) {
    return (
      <button
        type="button"
        onClick={() => onDone({ ok: true, securedCount: 0, totalCount: 0, labelAr: 'أسئلة سريعة' })}
        className="studio-cta-primary min-h-[48px] w-full text-sm"
      >
        التالي ←
      </button>
    );
  }

  function choose(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    const isOk = shuffledOpts[idx]?.isCorrect === true;
    if (isOk) {
      setCorrectCount((c) => c + 1);
      tapSuccess();
    } else {
      tapWarning();
    }
  }

  function nextQuestion() {
    tapLight();
    if (qIdx + 1 >= total) {
      onDone({
        ok: correctCount >= Math.ceil(total / 2),
        securedCount: correctCount,
        totalCount: total,
        keyIdea: q.e,
        labelAr: `أسئلة سريعة (${correctCount}/${total})`,
      });
      return;
    }
    setQIdx((i) => i + 1);
    setPicked(null);
  }

  return (
    <div className="space-y-4" data-testid="session-drills-block">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-black text-emerald-800 dark:text-emerald-300">
          5 أسئلة سريعة
        </span>
        <span className="tnum text-xs font-extrabold text-[var(--studio-ink-muted)]">
          سؤال {qIdx + 1} من {total}
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
        <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{q.q}</p>
      </div>

      <div className="grid gap-2">
        {shuffledOpts.map((opt, idx) => {
          const isPicked = picked === idx;
          let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
          if (picked !== null && opt.isCorrect) {
            cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
          }
          if (picked !== null && isPicked && !opt.isCorrect) {
            cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(idx)}
              className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] font-bold leading-relaxed transition ${cls}`}
            >
              {opt.text}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">{q.e}</p>
          <button
            type="button"
            onClick={nextQuestion}
            className="studio-cta-primary mt-3 min-h-[48px] w-full text-sm"
          >
            <span>{qIdx + 1 >= total ? 'إنهاء الحصّة' : 'السؤال التالي'}</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function Session5MinRunner({
  etat,
  energy = 5,
  studentName,
  onClose,
}: Props) {
  const effectiveName = resolveStudentName(studentName ?? etat.nom);
  const plan = useMemo(() => {
    const learnedUnitIds = getEffectiveLearnedUnits(etat);
    const dueMistakes = getDueMistakes(Date.now(), 5);
    return buildSessionPlan({ energy, learnedUnitIds, dueMistakes });
  }, [etat, energy]);

  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<BlockOutcome[]>([]);
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [index, done]);

  const block = plan.blocks[index];
  const total = plan.blocks.length;
  const progress = total === 0 ? 1 : Math.min(1, (index + (done ? 1 : 0)) / total);

  function handleDone(outcome: BlockOutcome) {
    setOutcomes((prev) => [...prev, outcome]);
    if (index + 1 >= total) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  const keyIdea =
    outcomes.find((o) => o.keyIdea && o.keyIdea.trim().length > 0)?.keyIdea ??
    'الاسترجاع النشط اليوم يوفّر عليك ساعات من الحفظ قبل الباك.';

  const overlay = (
    <div
      ref={overlayRef}
      data-testid="session-tunnel-overlay"
      className="fixed inset-0 z-[var(--z-challenge)] overflow-y-auto bg-[var(--studio-canvas)]"
      dir="rtl"
    >
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 py-5">
        {/* شريط نفق هادئ: الخطوة X من Y + زرّ خروج وحيد */}
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p
              data-testid="session-step-counter"
              className="tnum text-xs font-extrabold text-[var(--studio-ink-muted)]"
            >
              {done ? `اكتملت الحصّة · ${energy} د` : `الخطوة ${index + 1} من ${total}`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]">
              <div
                className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="session-close-btn"
            onClick={() => {
              tapLight();
              onClose();
            }}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
            aria-label="إغلاق الجلسة"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <section className="studio-card p-4 sm:p-5">
          {!done && block && block.kind === 'recall' && (
            <RecallBlock
              key={`r-${index}-${block.mistake.id}`}
              block={block}
              studentName={effectiveName}
              onDone={handleDone}
            />
          )}
          {!done && block && block.kind === 'flashcards' && (
            <FlashcardsBlock key={`f-${index}`} block={block} onDone={handleDone} />
          )}
          {!done && block && block.kind === 'chaine' && (
            <ChaineBlock key={`c-${index}-${block.chain.id}`} block={block} onDone={handleDone} />
          )}
          {!done && block && block.kind === 'station' && (
            <StationBlock key={`s-${index}-${block.defi.id}`} block={block} onDone={handleDone} />
          )}
          {!done && block && block.kind === 'drills' && (
            <DrillsBlock key={`d-${index}`} block={block} onDone={handleDone} />
          )}

          {done && (
            <div data-testid="session-honest-closure" className="space-y-4 py-2 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>

              <div>
                <h2 className="font-naskh text-xl font-black leading-snug text-[var(--studio-ink)] sm:text-2xl">
                  {formatClosingMessage(effectiveName)}
                </h2>
                <p className="mt-1.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  هذا ما ثبّتَّه فعلًا في هذه الجلسة (بلا نقاط وهمية):
                </p>
              </div>

              <div className="grid gap-2 text-right">
                {outcomes.map((o, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/55 px-3.5 py-2.5 text-xs"
                  >
                    <span className="min-w-0 flex-1 truncate font-bold text-[var(--studio-ink)]">
                      {o.labelAr}
                    </span>
                    <span
                      className={`shrink-0 font-black ${
                        o.ok ? 'text-[var(--studio-emerald)]' : 'text-amber-600'
                      }`}
                    >
                      {o.ok ? '✓' : '↺'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3.5 text-right">
                <p className="text-[11px] font-extrabold text-[var(--studio-brass)]">
                  فكرة تبقى في راسك
                </p>
                <p className="mt-1 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
                  {keyIdea}
                </p>
              </div>

              <button
                type="button"
                data-testid="session-return-home-btn"
                onClick={() => {
                  tapLight();
                  onClose();
                }}
                className="studio-cta-primary min-h-[48px] w-full text-sm"
              >
                عودة للرئيسية
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
}
