// src/components/methodologie/EtapePreuveDoc.tsx
// M1 — «أثبتها من الوثيقة» (Path B — تظليل عبارات 1 إلى 6 كلمات متّصلة، 1.50 ن):
//   - الشكل (أ) والشكل (ب) مضغوطان في الأعلى (صفر تمرير مرهق على 390×844)
//   - تظليل مستمرّ موحّد مع شارة واحدة فقط لكلّ عبارة (لا تكرار للرقم على كلّ كلمة)
//   - لا قفز تلقائي بين ① → ② → ③ (التنقّل بالبطاقات أو بزرّ «التالي ←»)
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ بعد التحقّق: أشعّة X + تنقيط ONEC

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { MAX_HIGHLIGHT_WORDS, normalizeWordSelection, tokenizeSanad } from './sanadEngine';
import { getVisuelPreuveDoc } from '../../data/methodologie/preuveDocDefis';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import type {
  DefiPreuveDoc,
  ReponsePreuveDocInput,
  ResultatPreuveDoc,
  SegmentXRayPreuve,
} from './raisonnementEngine';

export interface EtapePreuveDocProps {
  defi: DefiPreuveDoc;
  reponses: readonly [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput];
  onChangeReponses: (
    next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput],
  ) => void;
  resultat: ResultatPreuveDoc | null;
}

const CLAIM_NUMS = ['①', '②', '③'] as const;

function nextEmptyClaim(
  reponses: readonly [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput],
  current: 0 | 1 | 2,
): 0 | 1 | 2 | null {
  for (let offset = 1; offset <= 3; offset += 1) {
    const cand = ((current + offset) % 3) as 0 | 1 | 2;
    if (reponses[cand] === null) return cand;
  }
  return null;
}

function getIndexes(rep: ReponsePreuveDocInput, docId: 'docA' | 'docB'): number[] {
  if (!rep || rep.source !== docId) return [];
  return normalizeWordSelection(rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex);
}

function XRayDoc({
  testId,
  segments,
}: {
  testId: string;
  segments: readonly SegmentXRayPreuve[];
}) {
  return (
    <p
      data-testid={testId}
      className="font-naskh text-[13.5px] leading-[1.95] text-[var(--studio-ink)]"
    >
      {segments.map((seg, i) => {
        const isFluff = seg.kind === 'fluff';
        return (
          <span key={`${seg.start}-${seg.end}`}>
            <span
              data-xray-kind={seg.kind}
              className={
                isFluff
                  ? 'opacity-35 text-[var(--studio-ink-muted)] transition-opacity'
                  : 'opacity-100 rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:bg-sky-400/22 dark:ring-sky-400/45'
              }
            >
              <ScientificText text={seg.text} />
            </span>
            {i < segments.length - 1 ? ' ' : null}
          </span>
        );
      })}
    </p>
  );
}

export default function EtapePreuveDoc({
  defi,
  reponses,
  onChangeReponses,
  resultat,
}: EtapePreuveDocProps) {
  const [activeClaim, setActiveClaim] = useState<0 | 1 | 2>(0);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  const tokensA = useMemo(() => tokenizeSanad(defi.docA), [defi.docA]);
  const tokensB = useMemo(() => tokenizeSanad(defi.docB), [defi.docB]);
  const visuel = useMemo(() => getVisuelPreuveDoc(defi.id), [defi.id]);

  function buildOwnerMap(docId: 'docA' | 'docB') {
    const map = new Map<number, number>();
    reponses.forEach((r, ci) => {
      for (const wi of getIndexes(r, docId)) {
        map.set(wi, ci);
      }
    });
    return map;
  }

  const ownerMapA = useMemo(() => buildOwnerMap('docA'), [reponses]);
  const ownerMapB = useMemo(() => buildOwnerMap('docB'), [reponses]);

  function handleWordTap(docId: 'docA' | 'docB', wordIndex: number) {
    if (resultat) return;
    sonClic();
    setLimitNotice(null);

    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];

    const currentRep = next[activeClaim];
    const sameDoc = currentRep && currentRep.source === docId;
    const currentIdxs = sameDoc ? getIndexes(currentRep, docId) : [];

    // النقر على كلمة ضمن الادّعاء النشط ← إزالتها
    if (currentIdxs.includes(wordIndex)) {
      const updated = currentIdxs.filter((x) => x !== wordIndex);
      next[activeClaim] = updated.length > 0 ? { source: docId, wordIndexes: updated } : null;
      onChangeReponses(next);
      return;
    }

    if (currentIdxs.length >= MAX_HIGHLIGHT_WORDS) {
      setLimitNotice(`الحدّ الأقصى ${MAX_HIGHLIGHT_WORDS} كلمات — اختر عبارة مختصرة.`);
      return;
    }

    // إزالة الكلمة إن كانت مملوكة لادّعاء آخر في نفس الوثيقة
    for (let ci = 0; ci < 3; ci += 1) {
      if (ci === activeClaim) continue;
      const other = next[ci];
      if (other && other.source === docId) {
        const filtered = getIndexes(other, docId).filter((x) => x !== wordIndex);
        next[ci] = filtered.length > 0 ? { source: docId, wordIndexes: filtered } : null;
      }
    }

    // إذا انتقل التلميذ من وثيقة إلى أخرى لنفس الادّعاء ← إعادة تعيين العبارة على الوثيقة الجديدة
    const merged = [...currentIdxs, wordIndex].sort((a, b) => a - b);
    next[activeClaim] = { source: docId, wordIndexes: merged };
    onChangeReponses(next);
    // لا قفز تلقائي! التلميذ ينتقل بالبطاقات أو بزرّ «التالي ←».
  }

  function handleUnproven() {
    if (resultat) return;
    sonClic();
    setLimitNotice(null);
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    next[activeClaim] = { source: 'unproven' };
    onChangeReponses(next);
  }

  function handleClearClaim(idx: 0 | 1 | 2) {
    if (resultat) return;
    sonClic();
    setLimitNotice(null);
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    next[idx] = null;
    onChangeReponses(next);
  }

  function renderRawDoc(
    docId: 'docA' | 'docB',
    tokens: ReturnType<typeof tokenizeSanad>,
    ownerMap: Map<number, number>,
  ) {
    const runs: Array<{ owner: number | null; items: typeof tokens }> = [];
    for (const tok of tokens) {
      const owner = ownerMap.get(tok.index) ?? null;
      const last = runs[runs.length - 1];
      if (last && last.owner === owner && owner !== null) {
        last.items.push(tok);
      } else {
        runs.push({ owner, items: [tok] });
      }
    }

    return (
      <p
        data-testid={docId === 'docA' ? 'preuve-doc-a' : 'preuve-doc-b'}
        className="font-naskh text-[13.5px] leading-[1.95] text-[var(--studio-ink)]"
      >
        {runs.map((run, rIdx) => {
          if (run.owner === null) {
            const tok = run.items[0];
            return (
              <span key={`${defi.id}-${docId}-u-${tok.index}`}>
                <button
                  type="button"
                  data-testid={`preuve-${docId}-word-${tok.index}`}
                  aria-pressed={false}
                  onClick={() => handleWordTap(docId, tok.index)}
                  className="inline cursor-pointer border-0 bg-transparent p-0 font-normal text-right text-[var(--studio-ink)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  <ScientificText text={tok.raw} />
                </button>
                {rIdx < runs.length - 1 ? ' ' : null}
              </span>
            );
          }

          const ci = run.owner;
          return (
            <span key={`${defi.id}-${docId}-m-${ci}-${run.items[0].index}`}>
              <span
                data-testid={`preuve-${docId}-run-${ci}-${run.items[0].index}`}
                className="inline rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] dark:bg-sky-400/24"
              >
                <span
                  data-testid={`preuve-run-badge-${ci}`}
                  className="me-1 text-[10px] font-black text-sky-700 dark:text-sky-300"
                >
                  {CLAIM_NUMS[ci]}
                </span>
                {run.items.map((tok, ti) => (
                  <span key={tok.index}>
                    <button
                      type="button"
                      data-testid={`preuve-${docId}-word-${tok.index}`}
                      aria-pressed={true}
                      onClick={() => handleWordTap(docId, tok.index)}
                      className="inline cursor-pointer border-0 bg-transparent p-0 font-extrabold text-right text-[var(--studio-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                    >
                      <ScientificText text={tok.raw} />
                    </button>
                    {ti < run.items.length - 1 ? ' ' : null}
                  </span>
                ))}
              </span>
              {rIdx < runs.length - 1 ? ' ' : null}
            </span>
          );
        })}
      </p>
    );
  }

  function pillSnippet(i: 0 | 1 | 2): string {
    const r = reponses[i];
    if (!r) return '·';
    if (r.source === 'unproven') return '🚫';
    const toks = r.source === 'docA' ? tokensA : tokensB;
    const idxs = getIndexes(r, r.source);
    const words = idxs.map((idx) => toks[idx]?.raw ?? '').filter(Boolean);
    const label = r.source === 'docA' ? 'أ' : 'ب';
    const text = words.length > 2 ? `${words.slice(0, 2).join(' ')}…` : words.join(' ');
    return `${label}: ${text}`;
  }

  const claim = defi.affirmations[activeClaim];
  const claimRep = reponses[activeClaim];
  const isUnprovenPicked = claimRep?.source === 'unproven';
  const filledCount = reponses.filter((r) => r !== null).length;
  const nextClaim = nextEmptyClaim(reponses, activeClaim);

  return (
    <div className="space-y-3" data-testid="preuve-doc-stage">
      {/* المشكل العلمي */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2">
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={defi.probleme} />
        </p>
      </div>

      {/* الوثيقة العلمية البصرية (4 قوالب: courbe / barres / tableau / couches_bandes) */}
      {visuel && <DocumentSvtVisuel spec={visuel} />}

      {/* الشكل (أ) والشكل (ب) مضغوطان في الأعلى */}
      <div className="space-y-2">
        <section className="rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:bg-slate-900/90">
          <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (أ)</p>
          {resultat ? (
            <XRayDoc testId="preuve-xray-docA" segments={resultat.xrayDocA} />
          ) : (
            renderRawDoc('docA', tokensA, ownerMapA)
          )}
        </section>

        <section className="rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:bg-slate-900/90">
          <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (ب)</p>
          {resultat ? (
            <XRayDoc testId="preuve-xray-docB" segments={resultat.xrayDocB} />
          ) : (
            renderRawDoc('docB', tokensB, ownerMapB)
          )}
        </section>
      </div>

      {/* بطاقة واحدة نشطة في كلّ لحظة */}
      {!resultat ? (
        <section
          className="studio-card studio-enter space-y-2.5 p-3.5"
          data-testid="preuve-claim-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="الادّعاءات الثلاثة">
              {([0, 1, 2] as const).map((i) => {
                const rep = reponses[i];
                const isActive = activeClaim === i;
                const filled = rep !== null;
                return (
                  <div
                    key={i}
                    className={`flex min-h-[34px] items-center gap-1 rounded-lg border px-2 text-[11px] font-black transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-400/20'
                        : filled
                          ? 'border-sky-500/35 bg-sky-500/8 text-[var(--studio-ink)]'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`preuve-tab-${i}`}
                      onClick={() => {
                        sonClic();
                        setActiveClaim(i);
                        setLimitNotice(null);
                      }}
                      className="max-w-[110px] truncate border-0 bg-transparent p-0 text-[11px] font-black"
                    >
                      {CLAIM_NUMS[i]} {pillSnippet(i)}
                    </button>
                    {filled && (
                      <button
                        type="button"
                        aria-label={`مسح الادّعاء ${i + 1}`}
                        data-testid={`preuve-clear-${i}`}
                        onClick={() => handleClearClaim(i)}
                        className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/20 text-[10px] font-black text-sky-800 dark:text-sky-200"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <span className="shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${filledCount}/3`}</BdiLtr>
            </span>
          </div>

          <p className="text-[13px] font-extrabold leading-relaxed text-[var(--studio-ink)]">
            <span className="me-1 text-sky-700 dark:text-sky-300">{CLAIM_NUMS[activeClaim]}</span>
            <ScientificText text={claim.texteAr} />
          </p>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              ظلّل العبارة الدليل (1–6 كلمات) في (أ) أو (ب)، أو اختر:
            </p>
            {filledCount < 3 && nextClaim !== null && (
              <button
                type="button"
                data-testid="preuve-next-claim-btn"
                disabled={claimRep === null}
                onClick={() => {
                  sonClic();
                  setActiveClaim(nextClaim);
                  setLimitNotice(null);
                }}
                className="shrink-0 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-black text-white disabled:opacity-35"
              >
                التالي ←
              </button>
            )}
          </div>

          {limitNotice && (
            <p
              data-testid="preuve-limit-notice"
              className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)]"
            >
              {limitNotice}
            </p>
          )}

          <button
            type="button"
            data-testid="preuve-unproven-btn"
            aria-pressed={isUnprovenPicked}
            onClick={handleUnproven}
            className={`min-h-[42px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              isUnprovenPicked
                ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-400/20'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
            }`}
          >
            🚫 غير مُثبَت / يناقض الوثيقة
          </button>
        </section>
      ) : (
        <section
          data-testid="preuve-verdict"
          className="studio-card studio-enter space-y-2 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          <div className="space-y-1.5">
            {resultat.details.map((d, i) => (
              <div
                key={d.id}
                className={`rounded-lg border px-3 py-2 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {CLAIM_NUMS[i]} {defi.affirmations[i].texteAr}
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? `+${d.points.toFixed(2)}` : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                  {d.diagnosticAr}
                </p>
              </div>
            ))}
          </div>
          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold">
            القاعدة الذهبية: {defi.regleOr}
          </p>
        </section>
      )}
    </div>
  );
}
