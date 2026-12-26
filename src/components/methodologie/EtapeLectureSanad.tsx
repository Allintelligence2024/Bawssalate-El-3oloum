// src/components/methodologie/EtapeLectureSanad.tsx
// واجهة تفاعلية «اقرأ السند بعين متفوّق» (تحديد نطاق متّصل بنقرتين — بلا سقف 6 كلمات):
// - النقرة 1 = بداية النطاق · النقرة 2 = نهاية النطاق ← شريط واحد متّصل مضمون
// - لا قفز تلقائي بين ① → ② → ③ (التلميذ يتنقّل بالضغط أو بزرّ «التالي ←»)
// - صفر لون أخضر أو أحمر قبل «تحقّق»، ثمّ كشف أشعّة X وتنقيط ONEC بالـ 0.25 ن

import { useEffect, useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import {
  CLE_SANAD_ORDER,
  buildSanadXRaySegments,
  evaluerLectureSanad as evaluerLectureSanadEngine,
  normalizeWordSelection,
  type CleSanadId,
  type DefiSanad,
  type SanadScoreResult,
  type SanadTapResult,
  type WordSelectionInput,
} from './sanadEngine';

export interface SanadPicks {
  domaine: number | null;
  facteur: number | null;
  objectif: number | null;
}

export interface SanadValidationPayload {
  picks: SanadPicks;
  deductionIdx: 0 | 1 | 2;
  tapResults: Record<CleSanadId, SanadTapResult>;
  deductionOk: boolean;
  deductionFeedbackAr: string;
  score: SanadScoreResult;
  errorsAr: string[];
}

export interface EtapeLectureSanadProps {
  defi: DefiSanad;
  picks: SanadPicks;
  onChangePicks: (next: SanadPicks) => void;
  deductionIdx: 0 | 1 | 2 | null;
  onChangeDeduction: (idx: 0 | 1 | 2) => void;
  validation: SanadValidationPayload | null;
  showStandaloneFooter?: boolean;
  onStandaloneValidate?: (payload: SanadValidationPayload) => void;
}

const LENS_NUM: Record<CleSanadId, string> = {
  domaine: '①',
  facteur: '②',
  objectif: '③',
};

const XRAY_KEY_STYLE: Record<CleSanadId, string> = {
  domaine:
    'rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:bg-sky-400/22 dark:ring-sky-400/45',
  facteur:
    'rounded-md bg-amber-500/20 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-amber-500/45 dark:bg-amber-400/22 dark:ring-amber-400/45',
  objectif:
    'rounded-md bg-emerald-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-emerald-500/40 dark:bg-emerald-400/22 dark:ring-emerald-400/45',
};

const XRAY_BADGE_STYLE: Record<CleSanadId, string> = {
  domaine: 'text-sky-700 dark:text-sky-300',
  facteur: 'text-amber-700 dark:text-amber-300',
  objectif: 'text-emerald-700 dark:text-emerald-300',
};

// ذاكرة خفيفة للعبارات متعدّدة الكلمات دون تغيير توقيع Module3Poches.tsx.
const multiWordCache = new WeakMap<DefiSanad, Record<CleSanadId, number[]>>();

export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: Record<CleSanadId, WordSelectionInput>,
  deductionIdx: 0 | 1 | 2,
): SanadValidationPayload {
  const cached = multiWordCache.get(defi);
  const resolved: Record<CleSanadId, WordSelectionInput> = {
    domaine:
      Array.isArray(picks.domaine)
        ? picks.domaine
        : (cached?.domaine?.length ? cached.domaine : picks.domaine),
    facteur:
      Array.isArray(picks.facteur)
        ? picks.facteur
        : (cached?.facteur?.length ? cached.facteur : picks.facteur),
    objectif:
      Array.isArray(picks.objectif)
        ? picks.objectif
        : (cached?.objectif?.length ? cached.objectif : picks.objectif),
  };

  const res = evaluerLectureSanadEngine(defi, resolved, deductionIdx);
  const normalizedPicks: SanadPicks = {
    domaine: normalizeWordSelection(resolved.domaine)[0] ?? null,
    facteur: normalizeWordSelection(resolved.facteur)[0] ?? null,
    objectif: normalizeWordSelection(resolved.objectif)[0] ?? null,
  };

  return {
    picks: normalizedPicks,
    deductionIdx,
    tapResults: res.tapResults,
    deductionOk: res.deductionOk,
    deductionFeedbackAr: res.deductionFeedbackAr,
    score: res.score,
    errorsAr: res.errorsAr,
  };
}

export function isSanadReady(picks: SanadPicks, deductionIdx: 0 | 1 | 2 | null): boolean {
  return (
    picks.domaine !== null &&
    picks.facteur !== null &&
    picks.objectif !== null &&
    deductionIdx !== null
  );
}

function nextEmptyLens(multi: Record<CleSanadId, number[]>, current: CleSanadId): CleSanadId | null {
  const curIdx = CLE_SANAD_ORDER.indexOf(current);
  for (let offset = 1; offset <= CLE_SANAD_ORDER.length; offset += 1) {
    const cand = CLE_SANAD_ORDER[(curIdx + offset) % CLE_SANAD_ORDER.length];
    if (multi[cand].length === 0) return cand;
  }
  return null;
}

export default function EtapeLectureSanad({
  defi,
  picks,
  onChangePicks,
  deductionIdx,
  onChangeDeduction,
  validation,
  showStandaloneFooter = false,
  onStandaloneValidate,
}: EtapeLectureSanadProps) {
  const [activeLens, setActiveLens] = useState<CleSanadId>('domaine');
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [multi, setMulti] = useState<Record<CleSanadId, number[]>>(() => {
    const init: Record<CleSanadId, number[]> = {
      domaine: normalizeWordSelection(picks.domaine),
      facteur: normalizeWordSelection(picks.facteur),
      objectif: normalizeWordSelection(picks.objectif),
    };
    multiWordCache.set(defi, init);
    return init;
  });

  // إعادة التهيئة عند تبديل السند أو تصفير الاختيارات من المكوّن الأب
  useEffect(() => {
    if (picks.domaine === null && picks.facteur === null && picks.objectif === null) {
      const empty: Record<CleSanadId, number[]> = { domaine: [], facteur: [], objectif: [] };
      multiWordCache.set(defi, empty);
      setMulti(empty);
      setActiveLens('domaine');
      setRangeStart(null);
      setHintOpen(false);
    }
  }, [defi, picks.domaine, picks.facteur, picks.objectif]);

  const tokens = useMemo(() => {
    const trimmed = defi.texteBrut.trim();
    if (!trimmed) return [];
    return trimmed.split(/\s+/).map((raw, index) => ({ index, raw }));
  }, [defi.texteBrut]);

  const ownerByIndex = useMemo(() => {
    const map = new Map<number, CleSanadId>();
    for (const id of CLE_SANAD_ORDER) {
      for (const idx of multi[id]) map.set(idx, id);
    }
    return map;
  }, [multi]);

  const filledCount = CLE_SANAD_ORDER.filter((id) => multi[id].length > 0).length;
  const allLensesPlaced = filledCount === 3;
  const nextLens = nextEmptyLens(multi, activeLens);

  const xraySegments = useMemo(
    () => (validation ? buildSanadXRaySegments(defi, CLE_SANAD_ORDER) : []),
    [defi, validation],
  );

  // تقسيم النصّ الخام إلى مقاطع متجاورة لتلوين مستمرّ موحّد (شارة واحدة فقط لكلّ عبارة)
  const rawRuns = useMemo(() => {
    if (tokens.length === 0) return [];
    const runs: Array<{ owner: CleSanadId | null; items: typeof tokens }> = [];
    for (const tok of tokens) {
      const owner = ownerByIndex.get(tok.index) ?? null;
      const last = runs[runs.length - 1];
      if (last && last.owner === owner && owner !== null) {
        last.items.push(tok);
      } else {
        runs.push({ owner, items: [tok] });
      }
    }
    return runs;
  }, [tokens, ownerByIndex]);

  function commitMulti(next: Record<CleSanadId, number[]>) {
    multiWordCache.set(defi, next);
    setMulti(next);
    onChangePicks({
      domaine: next.domaine[0] ?? null,
      facteur: next.facteur[0] ?? null,
      objectif: next.objectif[0] ?? null,
    });
  }

  function handleWordTap(wordIndex: number) {
    if (validation) return;
    sonClic();

    const next: Record<CleSanadId, number[]> = {
      domaine: [...multi.domaine],
      facteur: [...multi.facteur],
      objectif: [...multi.objectif],
    };

    // النقرة 1: تثبيت بداية النطاق (كلمة واحدة مبدئيًا)
    if (rangeStart === null) {
      if (multi[activeLens].includes(wordIndex) && multi[activeLens].length > 0) {
        // إعادة الضغط على نطاق مكتمل ← مسح العدسة لإعادة التحديد بسرعة
        next[activeLens] = [];
        setRangeStart(null);
        commitMulti(next);
        return;
      }
      for (const id of CLE_SANAD_ORDER) {
        if (id !== activeLens) next[id] = next[id].filter((x) => x !== wordIndex);
      }
      next[activeLens] = [wordIndex];
      setRangeStart(wordIndex);
      commitMulti(next);
      return;
    }

    // إعادة الضغط على نفس كلمة البداية ← مسح
    if (rangeStart === wordIndex) {
      next[activeLens] = [];
      setRangeStart(null);
      commitMulti(next);
      return;
    }

    // النقرة 2: بناء نطاق متّصل مضمون [min..max] بلا سقف 6 كلمات
    const lo = Math.min(rangeStart, wordIndex);
    const hi = Math.max(rangeStart, wordIndex);
    const spanIndexes: number[] = [];
    for (let idx = lo; idx <= hi; idx += 1) spanIndexes.push(idx);
    const spanSet = new Set(spanIndexes);
    for (const id of CLE_SANAD_ORDER) {
      if (id !== activeLens) next[id] = next[id].filter((x) => !spanSet.has(x));
    }
    next[activeLens] = spanIndexes;
    setRangeStart(null);
    commitMulti(next);
  }

  function handleClearLens(lensId: CleSanadId) {
    if (validation) return;
    sonClic();
    if (lensId === activeLens) setRangeStart(null);
    commitMulti({ ...multi, [lensId]: [] });
  }

  function handleSelectLens(lensId: CleSanadId) {
    if (validation) return;
    sonClic();
    setActiveLens(lensId);
    setRangeStart(null);
    setHintOpen(false);
  }

  function handleStandaloneSubmit() {
    if (!isSanadReady(picks, deductionIdx) || deductionIdx === null || validation) return;
    const payload = evaluerLectureSanad(defi, multi, deductionIdx);
    onStandaloneValidate?.(payload);
  }

  function snippetForLens(lensId: CleSanadId): string | null {
    const idxs = multi[lensId];
    if (idxs.length === 0) return null;
    const words = idxs.map((i) => tokens[i]?.raw ?? '').filter(Boolean);
    return words.length > 2 ? `${words.slice(0, 2).join(' ')}…` : words.join(' ');
  }

  return (
    <div className="space-y-3.5" data-testid="sanad-stage">
      <section className="studio-card studio-enter space-y-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-[var(--studio-ink)]">
            {validation ? 'أشعّة X على السند: خلاصة الـ 3 مفاتيح' : 'اضغط على بداية العبارة ثم نهايتها (بلا حدّ للكلمات)'}
          </p>
          {!validation && (
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${filledCount}/3`}</BdiLtr>
            </span>
          )}
        </div>

        {!validation ? (
          <div
            dir="rtl"
            data-testid="sanad-raw-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] text-[var(--studio-ink)] dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
          >
            <p className="font-naskh">
              {rawRuns.map((run, rIdx) => {
                if (!run.owner) {
                  const tok = run.items[0];
                  return (
                    <span key={`${defi.id}-u-${tok.index}`}>
                      <button
                        type="button"
                        data-testid={`sanad-word-${tok.index}`}
                        aria-pressed={false}
                        onClick={() => handleWordTap(tok.index)}
                        className="inline cursor-pointer border-0 bg-transparent p-0 font-normal text-right text-[var(--studio-ink)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                      >
                        <ScientificText text={tok.raw} />
                      </button>
                      {rIdx < rawRuns.length - 1 ? ' ' : null}
                    </span>
                  );
                }

                // مقطع متّصل مظلّل تحت عدسة واحدة — شارة واحدة فقط في البداية
                const owner = run.owner;
                return (
                  <span key={`${defi.id}-m-${owner}-${run.items[0].index}`}>
                    <span
                      data-testid={`sanad-run-${owner}-${run.items[0].index}`}
                      className="inline rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] dark:bg-sky-400/24"
                    >
                      <span
                        data-testid={`sanad-run-badge-${owner}`}
                        className="me-1 text-[11px] font-black text-sky-700 dark:text-sky-300"
                      >
                        {LENS_NUM[owner]}
                      </span>
                      {run.items.map((tok, ti) => (
                        <span key={tok.index}>
                          <button
                            type="button"
                            data-testid={`sanad-word-${tok.index}`}
                            aria-pressed={true}
                            onClick={() => handleWordTap(tok.index)}
                            className="inline cursor-pointer border-0 bg-transparent p-0 font-extrabold text-right text-[var(--studio-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                          >
                            <ScientificText text={tok.raw} />
                          </button>
                          {ti < run.items.length - 1 ? ' ' : null}
                        </span>
                      ))}
                    </span>
                    {rIdx < rawRuns.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </p>
          </div>
        ) : (
          <div
            dir="rtl"
            data-testid="sanad-xray-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
          >
            <p className="font-naskh">
              {xraySegments.map((seg, i) => {
                const isFluff = seg.cleId === null;
                return (
                  <span key={`${seg.start}-${seg.end}`}>
                    <span
                      data-xray-kind={isFluff ? 'fluff' : seg.cleId}
                      className={
                        isFluff
                          ? 'opacity-75 text-slate-600 transition-opacity dark:text-emerald-50/85'
                          : `opacity-100 transition-opacity ${XRAY_KEY_STYLE[seg.cleId!]}`
                      }
                    >
                      {!isFluff && (
                        <span className={`me-1 text-[11px] font-black ${XRAY_BADGE_STYLE[seg.cleId!]}`}>
                          {LENS_NUM[seg.cleId!]}
                        </span>
                      )}
                      <ScientificText text={seg.text} />
                    </span>
                    {i < xraySegments.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </p>
          </div>
        )}

        {!validation && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="عدسات قراءة السند">
              {CLE_SANAD_ORDER.map((id) => {
                const isActive = activeLens === id;
                const snippet = snippetForLens(id);
                return (
                  <div
                    key={id}
                    className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-center transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-400/20'
                        : snippet
                          ? 'border-sky-500/40 bg-sky-500/8 text-[var(--studio-ink)] dark:border-sky-400/35'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`sanad-lens-${id}`}
                      onClick={() => handleSelectLens(id)}
                      className="flex w-full flex-col items-center justify-center border-0 bg-transparent p-0"
                    >
                      <span className="text-[11px] font-black leading-tight">{defi.cles[id].badgeAr}</span>
                      <span className="mt-0.5 max-w-[92%] truncate text-[10px] font-bold leading-tight text-[var(--studio-ink-muted)]">
                        {snippet ?? 'لم يُحدَّد'}
                      </span>
                    </button>
                    {snippet && (
                      <button
                        type="button"
                        aria-label={`مسح ${defi.cles[id].badgeAr}`}
                        data-testid={`sanad-clear-${id}`}
                        onClick={() => handleClearLens(id)}
                        className="absolute start-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/20 text-[10px] font-black text-sky-800 dark:text-sky-200"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-start justify-between gap-2 rounded-lg bg-[var(--studio-surface-muted)] px-3 py-2">
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <span className="font-black text-sky-700 dark:text-sky-300">{LENS_NUM[activeLens]} </span>
                {defi.cles[activeLens].inviteAr}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                {!allLensesPlaced && nextLens && (
                  <button
                    type="button"
                    data-testid="sanad-next-lens-btn"
                    disabled={multi[activeLens].length === 0}
                    onClick={() => handleSelectLens(nextLens)}
                    className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-black text-white disabled:opacity-35"
                  >
                    التالي ←
                  </button>
                )}
                <button
                  type="button"
                  data-testid="sanad-hint-btn"
                  aria-expanded={hintOpen}
                  onClick={() => {
                    sonClic();
                    setHintOpen((v) => !v);
                  }}
                  className="rounded-lg px-2 py-1 text-[11px] font-extrabold text-sky-700 hover:bg-sky-500/10 dark:text-sky-300"
                >
                  💡 وجّهني
                </button>
              </div>
            </div>

            {rangeStart !== null && (
              <p
                data-testid="sanad-range-hint"
                className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-400/12"
              >
                اضغط على الكلمة الأخيرة لإكمال التحديد، أو أعد الضغط للمسح.
              </p>
            )}

            {hintOpen && (
              <p
                data-testid="sanad-hint-text"
                className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)] dark:border-sky-400/30 dark:bg-sky-400/10"
              >
                {defi.cles[activeLens].indiceAr}
              </p>
            )}
          </div>
        )}
      </section>

      {!validation && allLensesPlaced && (
        <section
          data-testid="sanad-deduction-card"
          className="studio-card studio-enter space-y-2.5 p-4"
        >
          <p className="text-xs font-black text-[var(--studio-ink)]">
            قبل فتح الوثائق: تأكّد من فهمك للسند
          </p>
          <p className="text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
            {defi.deduction.questionAr}
          </p>
          <div className="space-y-1.5" role="radiogroup" aria-label={defi.deduction.questionAr}>
            {defi.deduction.options.map((opt, idx) => {
              const i = idx as 0 | 1 | 2;
              const selected = deductionIdx === i;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`sanad-deduction-${i}`}
                  onClick={() => {
                    sonClic();
                    onChangeDeduction(i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    selected
                      ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:border-sky-400 dark:bg-sky-400/20'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={opt} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {validation && (
        <section
          data-testid="sanad-verdict"
          className="studio-card studio-enter space-y-2.5 p-4 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black text-[var(--studio-ink)]">
              <BdiLtr>{`${validation.score.scoreTotal.toFixed(2)} / 1.00`}</BdiLtr> ن
            </p>
          </div>

          <div className="space-y-1.5">
            {CLE_SANAD_ORDER.map((id) => {
              const res = validation.tapResults[id];
              const ok = res.status === 'correct';
              return (
                <div
                  key={id}
                  className={`rounded-lg border px-3 py-2 ${
                    ok
                      ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                      : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black">
                      {ok ? '✓' : '✗'} {defi.cles[id].badgeAr}
                    </span>
                    <span className="font-extrabold">
                      <BdiLtr>{ok ? '+0.25' : '0.00'}</BdiLtr> ن
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                    {res.feedbackAr}
                  </p>
                </div>
              );
            })}

            <div
              className={`rounded-lg border px-3 py-2 ${
                validation.deductionOk
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {validation.deductionOk ? '✓' : '✗'} الاستنتاج قبل الوثائق
                </span>
                <span className="font-extrabold">
                  <BdiLtr>{validation.deductionOk ? '+0.25' : '0.00'}</BdiLtr> ن
                </span>
              </div>
              <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                {validation.deductionFeedbackAr}
              </p>
            </div>
          </div>

          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold text-[var(--studio-ink)]">
            القاعدة الذهبية: {defi.regleOr}
          </p>
        </section>
      )}

      {showStandaloneFooter && !validation && (
        <button
          type="button"
          data-testid="sanad-validate-btn"
          disabled={!isSanadReady(picks, deductionIdx)}
          onClick={handleStandaloneSubmit}
          className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
        >
          <span>تحقّق</span>
        </button>
      )}
    </div>
  );
}
