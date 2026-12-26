import { Fragment, useMemo, useState } from 'react';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { ArrowDown, ArrowUp, CheckCircle2, AlertCircle, RotateCcw, X } from 'lucide-react';
import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../../data/methodologie/chainesMecanismes';
import { UNITE_PAR_ID } from '../../data/programme';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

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
  useOverlayBackGuard(true, onFermer);
  const [chain, setChain] = useState<ChaineMecanismeDefi>(() => {
    const byId = chainIdInitiale ? CHAINES_MECANISMES.find((c) => c.id === chainIdInitiale) : undefined;
    return byId ?? pickChain(uniteInitiale, learnedUnitIds);
  });
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [essais, setEssais] = useState(0);

  const shuffled = useMemo(() => shuffleChainCards(chain), [chain]);

  function resetFor(next: ChaineMecanismeDefi) {
    setChain(next);
    setIntrusPick(null);
    setOrder([]);
    setChecked(false);
    setEssais(0);
  }

  function reessayer() {
    tapLight();
    setChecked(false);
    setIntrusPick(null);
    setOrder([]);
  }

  // Ensure order/intrus are clean if chain identity changes (useMemo shuffle is per chain)
  // when chain changes, we reset via resetFor.

  const correctOrder = chain.steps.map((s) => s.id);
  const remaining = shuffled.filter((it) => it.id !== intrusPick && !order.includes(it.id));

  function pickIntrus(id: string) {
    if (checked) return;
    tapLight();
    setIntrusPick((prev) => (prev === id ? null : id));
    setOrder((o) => o.filter((x) => x !== id));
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
  function move(id: string, dir: -1 | 1) {
    if (checked) return;
    const idx = order.indexOf(id);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= order.length) return;
    tapLight();
    const copy = order.slice();
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setOrder(copy);
  }

  const intrusOk = intrusPick === chain.intrus.id;
  const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
  const allOk = intrusOk && orderOk;
  const canCheck = intrusPick !== null && order.length === correctOrder.length;

  function validate() {
    if (!canCheck || checked) return;
    setChecked(true);
    setEssais((n) => n + 1);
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">C2 · فهم آلية / وثيقة</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">رتّب الآلية</h2>
          <p className="mt-0.5 text-[12px] text-[var(--studio-ink-muted)]">{chain.unitLabel} — {unitTitle}</p>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{chain.question}</p>
          <p className="mt-2 text-[11px] text-[var(--studio-ink-muted)]">اختر العنصر الدخيل (1)، ثم رتّب الخطوات الأربع بالترتيب الصحيح.</p>
        </div>

        <div className="space-y-2">
          {shuffled.map((it) => {
            const isIntrus = intrusPick === it.id;
            const inOrder = order.includes(it.id);
            const pos = order.indexOf(it.id);
            const isActualIntrus = it.id === chain.intrus.id;
            let border = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (!checked && (isIntrus || inOrder)) border = 'border-[var(--studio-ink)]/45 bg-[var(--studio-surface-muted)]';
            if (checked && isActualIntrus) border = 'border-rose-400/60 bg-rose-500/10';
            if (checked && !isActualIntrus && inOrder) border = pos === correctOrder.indexOf(it.id) ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-400/60 bg-amber-500/5';
            return (
              <div key={it.id} className={`rounded-xl border px-3 py-2 ${border}`}>
                <div className="flex items-start gap-2">
                  <div className="flex shrink-0 flex-col gap-1">
                    <button type="button" disabled={checked} onClick={() => pickIntrus(it.id)} className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${isIntrus ? 'bg-[var(--studio-ink)] text-white' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>دخيل</button>
                    {!isIntrus && !inOrder && (
                      <button type="button" disabled={checked} onClick={() => addStep(it.id)} className="min-h-[32px] rounded-lg bg-[var(--studio-surface-muted)] px-2 text-[10px] font-black text-[var(--studio-ink-muted)]">رتّب</button>
                    )}
                    {inOrder && !checked && (
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(it.id, -1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => move(it.id, 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowDown className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {inOrder && <span className="mb-1 inline-flex rounded-md bg-[var(--studio-ink)] px-1.5 py-0.5 text-[10px] font-black text-white">#{pos + 1}</span>}
                    <p className="text-[12px] leading-relaxed text-[var(--studio-ink)]"><ScientificText text={it.text} /></p>
                    {inOrder && !checked && (
                      <button type="button" onClick={() => removeStep(it.id)} className="mt-1 text-[10px] font-bold text-[var(--studio-ink-muted)] underline">إزالة من الترتيب</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={!canCheck} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${canCheck ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق من الترتيب ←
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {allOk ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{allOk ? 'صحيح — آلية منطقية.' : 'تصحيح صادق:'}</p>
            </div>
            <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-[var(--studio-ink)]">
              <p><span className="font-bold">الدخيل: </span>{intrusOk ? 'صحيح ✓' : 'خطأ'} — <ScientificText text={chain.explicationIntrus} /></p>
              <p><span className="font-bold">الترتيب: </span>{orderOk ? 'صحيح ✓' : 'إعادة ترتيب مطلوبة'}</p>
              {!orderOk && (
                <ol className="mt-1 list-decimal space-y-1 pr-5">
                  {chain.steps.map((s) => <li key={s.id}><ScientificText text={s.text} /></li>)}
                </ol>
              )}
              <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 font-bold dark:bg-black/10">فكرة الباك: <ScientificText text={chain.bacIdea} /></p>
            </div>
            {!allOk ? (
              <div className="mt-3 space-y-2">
                <button type="button" onClick={reessayer} className="min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-white">
                  🔥 أعد الترتيب
                </button>
                {essais >= 1 && (
                  <div className="flex gap-2">
                    <button type="button" onClick={nextChain} className="min-h-[40px] flex-1 rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                      تخطّي / آلية أخرى
                    </button>
                    <button type="button" onClick={onFermer} className="min-h-[40px] rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">إغلاق</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={nextChain} className="min-h-[44px] flex-1 rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600 inline-flex items-center justify-center gap-2">
                  <RotateCcw className="h-4 w-4" /> آلية أخرى
                </button>
                <button type="button" onClick={onFermer} className="min-h-[44px] rounded-xl border border-[var(--studio-border)] px-4 py-2 text-sm font-bold text-[var(--studio-ink)]">إغلاق</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
