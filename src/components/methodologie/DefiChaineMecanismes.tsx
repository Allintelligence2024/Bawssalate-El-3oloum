import { Fragment, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, RotateCcw, X } from 'lucide-react';
import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../../data/methodologie/chainesMecanismes';
import { UNITE_PAR_ID } from '../../data/programme';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';
import FocusShell from '../FocusShell';

interface Props {
  uniteInitiale?: string;
  chainIdInitiale?: string;
  learnedUnitIds?: string[];
  onTerminer?: (resultat: { chainId: string; ok: boolean }) => void;
  onFermer: () => void;
}

/** عرض آمن للنصّ العلمي (يدعم bdi/sub/sup/strong/b/em دون dangerouslySetInnerHTML). */
export function ScientificText({ text }: { text: string }) {
  const parts = text.split(/(<bdi\s+dir="ltr">|<\/bdi>|<\/?(?:sub|sup|strong|b|em)>)/gi);
  const nodes: React.ReactNode[] = [];
  let tag: string | null = null;
  parts.forEach((part, idx) => {
    if (/^<bdi\s+dir="ltr">$/i.test(part)) {
      tag = 'bdi';
      return;
    }
    if (/^<\/bdi>$/i.test(part)) {
      tag = null;
      return;
    }
    const open = part.match(/^<(sub|sup|strong|b|em)>$/i);
    if (open) {
      tag = open[1].toLowerCase();
      return;
    }
    const close = part.match(/^<\/(sub|sup|strong|b|em)>$/i);
    if (close) {
      tag = null;
      return;
    }
    if (!part) return;
    if (tag === 'bdi') nodes.push(<bdi key={idx} dir="ltr">{part}</bdi>);
    else if (tag === 'sub') nodes.push(<sub key={idx}>{part}</sub>);
    else if (tag === 'sup') nodes.push(<sup key={idx}>{part}</sup>);
    else if (tag === 'strong' || tag === 'b') nodes.push(<strong key={idx}>{part}</strong>);
    else if (tag === 'em') nodes.push(<em key={idx}>{part}</em>);
    else nodes.push(<Fragment key={idx}>{part}</Fragment>);
  });
  return <>{nodes}</>;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isIdentityDisplay(items: { id: string }[], chain: ChaineMecanismeDefi): boolean {
  const stepIds = new Set(chain.steps.map((s) => s.id));
  const shown = items.filter((it) => stepIds.has(it.id)).map((it) => it.id);
  const correct = chain.steps.map((s) => s.id);
  return shown.length === correct.length && shown.every((id, i) => id === correct[i]);
}

export function shuffleChainCards(chain: ChaineMecanismeDefi): { id: string; text: string }[] {
  const all = [...chain.steps, chain.intrus];
  for (let attempt = 0; attempt < 10; attempt++) {
    const shuffled = shuffle(all);
    if (!isIdentityDisplay(shuffled, chain)) return shuffled;
  }
  // Secours déterministe : échanger les deux premières cartes du tirage identité.
  const fallback = shuffle(all);
  if (isIdentityDisplay(fallback, chain) && fallback.length >= 2) {
    [fallback[0], fallback[1]] = [fallback[1], fallback[0]];
  }
  return fallback;
}

function pickChain(unitId?: string, learnedUnitIds?: string[]): ChaineMecanismeDefi {
  const scoped = learnedUnitIds && learnedUnitIds.length > 0
    ? CHAINES_MECANISMES.filter((c) => learnedUnitIds.includes(c.unitId))
    : CHAINES_MECANISMES;
  const base = scoped.length > 0 ? scoped : CHAINES_MECANISMES;
  const pool = unitId ? base.filter((c) => c.unitId === unitId) : [];
  const src = pool.length > 0 ? pool : base;
  return src[Math.floor(Math.random() * src.length)] ?? CHAINES_MECANISMES[0];
}

export default function DefiChaineMecanismes({ uniteInitiale, chainIdInitiale, learnedUnitIds, onTerminer, onFermer }: Props) {
  const [chain, setChain] = useState<ChaineMecanismeDefi>(() => {
    const byId = chainIdInitiale ? CHAINES_MECANISMES.find((c) => c.id === chainIdInitiale) : undefined;
    return byId ?? pickChain(uniteInitiale, learnedUnitIds);
  });
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const shuffled = useMemo(() => shuffleChainCards(chain), [chain]);

  function resetFor(next: ChaineMecanismeDefi) {
    setChain(next);
    setIntrusPick(null);
    setOrder([]);
    setChecked(false);
  }

  function reessayer() {
    tapLight();
    setChecked(false);
    setIntrusPick(null);
    setOrder([]);
  }

  function changerIntrus() {
    if (checked) return;
    tapLight();
    setIntrusPick(null);
    setOrder([]);
  }

  const correctOrder = chain.steps.map((s) => s.id);
  const itemById = useMemo(() => {
    const map = new Map<string, { id: string; text: string }>();
    for (const it of shuffled) map.set(it.id, it);
    return map;
  }, [shuffled]);
  const intrusItem = intrusPick ? itemById.get(intrusPick) ?? null : null;
  const remaining = shuffled.filter((it) => it.id !== intrusPick && !order.includes(it.id));
  const phase: 1 | 2 = intrusPick === null ? 1 : 2;

  function pickIntrus(id: string) {
    if (checked) return;
    tapLight();
    setIntrusPick(id);
    setOrder([]);
  }
  function addStep(id: string) {
    if (checked || id === intrusPick || order.includes(id)) return;
    tapLight();
    setOrder((o) => [...o, id]);
  }
  function removeStep(id: string) {
    if (checked) return;
    tapLight();
    setOrder((o) => o.filter((x) => x !== id));
  }

  const intrusOk = intrusPick === chain.intrus.id;
  const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
  const allOk = intrusOk && orderOk;
  const canCheck = intrusPick !== null && order.length === correctOrder.length;

  function validate() {
    if (!canCheck || checked) return;
    setChecked(true);
    try {
      saveLastResumeState({ kind: 'chaine', label: `آلية · ${chain.unitLabel}`, unitId: chain.unitId, chainId: chain.id });
      if (!(intrusOk && orderOk)) {
        recordMistake({
          id: `chain:${chain.id}`,
          source: 'chaine',
          unitId: chain.unitId,
          titleAr: `${chain.unitLabel} · آلية`,
          mistakeSummaryAr: !intrusOk ? 'اختيار الدخيل كان خاطئًا.' : 'ترتيب خطوات الآلية كان خاطئًا.',
          correctRuleAr: chain.bacIdea,
          questionPromptAr: `ما الخطوة الأولى الصحيحة: ${chain.question}`,
          options: [chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 72), chain.steps[2].text.replace(/<[^>]+>/g, '').slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.({ chainId: chain.id, ok: intrusOk && orderOk });
    } catch {
      // no-op
    }
  }

  function nextChain() {
    const scoped = learnedUnitIds && learnedUnitIds.length > 0
      ? CHAINES_MECANISMES.filter((c) => learnedUnitIds.includes(c.unitId))
      : CHAINES_MECANISMES;
    const base = scoped.length > 0 ? scoped : CHAINES_MECANISMES;
    const pool = base.filter((c) => c.id !== chain.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? base[0] ?? CHAINES_MECANISMES[0];
    resetFor(pick);
  }

  const unitTitle = UNITE_PAR_ID[chain.unitId]?.titre ?? chain.unitId;

  const footer = !checked ? (
    <button
      type="button"
      data-testid="chaine-validate-btn"
      disabled={!canCheck}
      onClick={validate}
      className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
    >
      <span>تحقّق من الترتيب ←</span>
    </button>
  ) : (
    <div className="space-y-1.5">
      <button
        type="button"
        data-testid="chaine-next-btn"
        onClick={nextChain}
        className="studio-cta-primary w-full px-4 text-sm inline-flex items-center justify-center gap-2"
      >
        <RotateCcw className="h-4 w-4" />
        <span>آلية أخرى ←</span>
      </button>
      <button
        type="button"
        data-testid="chaine-close-btn"
        onClick={onFermer}
        className="block w-full py-1 text-center text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
      >
        إغلاق
      </button>
    </div>
  );

  return (
    <FocusShell
      titre="رتّب الآلية"
      progression={{ actuel: phase, total: 2 }}
      onQuitter={onFermer}
      testId="defi-chaine-mecanismes"
      maxWidthClass="max-w-2xl"
      footerAction={footer}
    >
      <div className="space-y-3.5 pb-6 pt-1" dir="rtl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
            {chain.unitLabel} — {unitTitle}
          </span>
          <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            {phase === 1 ? 'الخطوة 1 من 2' : 'الخطوة 2 من 2'}
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-3.5">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{chain.question}</p>
        </div>

        {!checked && phase === 1 && (
          <section className="space-y-2.5" data-testid="chaine-step-1">
            <div className="space-y-1 px-0.5">
              <p className="text-xs font-black text-[var(--studio-ink)]">
                الخطوة 1 من 2: نحّي الجملة الغالطة (الدخيلة) هي اللّولة
              </p>
              <p className="text-[11.5px] font-bold text-[var(--studio-ink-muted)]">
                اضغط مباشرةً على الجملة اللي ما عندهاش علاقة بالآلية باش نبعّدوها.
              </p>
            </div>
            <div className="space-y-2">
              {shuffled.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  data-testid={`chaine-card-${it.id}`}
                  onClick={() => pickIntrus(it.id)}
                  className="flex min-h-[52px] w-full items-start gap-2.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 py-3 text-right text-[12.5px] font-bold leading-relaxed text-[var(--studio-ink)] transition hover:border-sky-500/50 active:scale-[0.99]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--studio-border-strong)] text-[10px] font-black text-[var(--studio-ink-muted)]"
                  >
                    ○
                  </span>
                  <span className="min-w-0 flex-1">
                    <ScientificText text={it.text} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {!checked && phase === 2 && (
          <section className="space-y-3" data-testid="chaine-step-2">
            {intrusItem && (
              <div
                data-testid="chaine-intrus-banner"
                className="flex items-start justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2.5"
              >
                <p className="min-w-0 flex-1 text-[11.5px] font-bold leading-relaxed text-[var(--studio-ink)]">
                  <span className="font-black text-sky-700 dark:text-sky-300">الدخيلة اللي نحّيتها: </span>
                  <ScientificText text={intrusItem.text} />
                </p>
                <button
                  type="button"
                  data-testid="chaine-change-intrus-btn"
                  onClick={changerIntrus}
                  className="shrink-0 rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2.5 py-1 text-[11px] font-black text-[var(--studio-ink)]"
                >
                  تغيير
                </button>
              </div>
            )}

            <div className="space-y-1 px-0.5">
              <p className="text-xs font-black text-[var(--studio-ink)]">
                الخطوة 2 من 2: بعدها رتّب الـ 4 خطوات الصحاح من 1 حتى 4
              </p>
              <p className="text-[11.5px] font-bold text-[var(--studio-ink-muted)]">
                اضغط عليهم بالترتيب من اللّولة للأخيرة (تقدر تنحّي أي خطوة بضغطة وحدة).
              </p>
            </div>

            {/* ترتيبك الحالي */}
            <div className="space-y-1.5 rounded-2xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/60 p-3" data-testid="chaine-current-order">
              <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">
                ترتيبك الحالي ({order.length} / {correctOrder.length})
              </p>
              {order.length === 0 ? (
                <p className="py-1 text-[11.5px] font-bold text-[var(--studio-ink-muted)]">
                  اضغط على أول خطوة من القائمة تحت.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {order.map((id, idx) => {
                    const it = itemById.get(id);
                    if (!it) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-testid={`chaine-placed-${id}`}
                        onClick={() => removeStep(id)}
                        className="flex min-h-[46px] w-full items-start gap-2.5 rounded-xl border border-sky-600/50 bg-sky-500/12 px-3 py-2.5 text-right text-[12px] font-extrabold leading-relaxed text-[var(--studio-ink)] transition active:scale-[0.99] dark:border-sky-400/50 dark:bg-sky-500/18"
                      >
                        <span className="mt-0.5 inline-flex h-5 min-w-[24px] shrink-0 items-center justify-center rounded-md bg-sky-600 px-1 text-[10px] font-black text-white dark:bg-sky-500">
                          #{idx + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <ScientificText text={it.text} />
                        </span>
                        <span
                          aria-label="إزالة"
                          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]"
                        >
                          <X className="h-3 w-3" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* الخطوات المتبقّية */}
            {remaining.length > 0 && (
              <div className="space-y-1.5" data-testid="chaine-remaining">
                <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">
                  الخطوات المتبقّية
                </p>
                <div className="space-y-1.5">
                  {remaining.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      data-testid={`chaine-remaining-${it.id}`}
                      onClick={() => addStep(it.id)}
                      className="flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 py-2.5 text-right text-[12px] font-bold leading-relaxed text-[var(--studio-ink)] transition hover:border-sky-500/50 active:scale-[0.99]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--studio-border-strong)] text-[10px] font-black text-[var(--studio-ink-muted)]"
                      >
                        +
                      </span>
                      <span className="min-w-0 flex-1">
                        <ScientificText text={it.text} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {checked && (
          <div
            data-testid="chaine-verdict"
            className={`rounded-2xl border p-4 ${allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}
          >
            <div className="flex items-center gap-2">
              {allOk ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">
                {allOk ? 'صحيح — آلية منطقية.' : 'تصحيح هادئ:'}
              </p>
            </div>
            <div className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-[var(--studio-ink)]">
              <p>
                <span className="font-bold">الدخيل: </span>
                {intrusOk ? 'صحيح ✓' : 'خطأ'} — <ScientificText text={chain.explicationIntrus} />
              </p>
              <p>
                <span className="font-bold">الترتيب: </span>
                {orderOk ? 'صحيح ✓' : 'هذا هو الترتيب الصحيح:'}
              </p>
              {!orderOk && (
                <ol className="mt-1 list-decimal space-y-1 pr-5">
                  {chain.steps.map((s) => (
                    <li key={s.id}><ScientificText text={s.text} /></li>
                  ))}
                </ol>
              )}
              <p className="mt-2 rounded-lg bg-white/50 px-2.5 py-2 font-bold dark:bg-black/10">
                فكرة الباك: <ScientificText text={chain.bacIdea} />
              </p>
            </div>
            {!allOk && (
              <button
                type="button"
                data-testid="chaine-optional-retry-btn"
                onClick={reessayer}
                className="studio-btn-quiet mt-3 min-h-[42px] w-full px-4 text-xs font-extrabold"
              >
                أعد المحاولة (اختياري)
              </button>
            )}
          </div>
        )}
      </div>
    </FocusShell>
  );
}
