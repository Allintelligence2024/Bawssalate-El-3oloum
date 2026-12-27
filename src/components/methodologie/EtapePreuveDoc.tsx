// src/components/methodologie/EtapePreuveDoc.tsx
// M1 — «أثبتها من الوثيقة» (النسخة الهادئة: ادّعاء واحد في كلّ لحظة + جمل/مقاطع قابلة للنقر بنقرة واحدة، 1.50 ن):
//   - تقسيم نظيف للشكل (أ) و(ب) إلى مقاطع تجريبية (splitDocIntoClauses) — صفر عدّ 1–6 كلمات!
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ التحديد بلون أزرق هادئ (sky) فقط
//   - بعد التحقّق: أشعّة X + تنقيط ONEC

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { getVisuelPreuveDoc, getVisuelPreuveDocB } from '../../data/methodologie/preuveDocDefis';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import {
  splitDocIntoClauses,
  type DefiPreuveDoc,
  type DocClauseSegment,
  type ReponsePreuveDocInput,
  type ResultatPreuveDoc,
  type SegmentXRayPreuve,
} from './raisonnementEngine';

export interface EtapePreuveDocProps {
  defi: DefiPreuveDoc;
  reponses: readonly [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput];
  onChangeReponses: (
    next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput],
  ) => void;
  resultat: ResultatPreuveDoc | null;
  activeClaim?: 0 | 1 | 2;
  onChangeActiveClaim?: (claim: 0 | 1 | 2) => void;
}

const CLAIM_NUMS = ['①', '②', '③'] as const;

function clauseMatchesRep(clause: DocClauseSegment, rep: ReponsePreuveDocInput, docId: 'docA' | 'docB'): boolean {
  if (!rep || rep.source !== docId) return false;
  const idxs = rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex !== undefined ? [rep.wordIndex] : [];
  if (idxs.length === 0) return false;
  return idxs.some((i) => i >= clause.start && i <= clause.end);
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
                  ? 'opacity-75 text-slate-600 transition-opacity dark:text-emerald-50/85'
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
  activeClaim: controlledActiveClaim,
  onChangeActiveClaim,
}: EtapePreuveDocProps) {
  const [internalActiveClaim, setInternalActiveClaim] = useState<0 | 1 | 2>(0);
  const activeClaim = controlledActiveClaim ?? internalActiveClaim;
  const setActiveClaim = (next: 0 | 1 | 2) => {
    if (controlledActiveClaim === undefined) setInternalActiveClaim(next);
    onChangeActiveClaim?.(next);
  };

  const clausesA = useMemo(() => splitDocIntoClauses(defi.docA), [defi.docA]);
  const clausesB = useMemo(() => splitDocIntoClauses(defi.docB), [defi.docB]);
  const visuel = useMemo(() => getVisuelPreuveDoc(defi.id), [defi.id]);
  const visuelB = useMemo(() => getVisuelPreuveDocB(defi.id), [defi.id]);

  function handleClauseTap(docId: 'docA' | 'docB', clause: DocClauseSegment) {
    if (resultat) return;
    sonClic();
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    // إعادة النقر على نفس المقطع ← مسح اختيار الادّعاء الحالي
    if (clauseMatchesRep(clause, next[activeClaim], docId)) {
      next[activeClaim] = null;
    } else {
      next[activeClaim] = { source: docId, wordIndexes: clause.wordIndexes };
    }
    onChangeReponses(next);
  }

  function handleUnproven() {
    if (resultat) return;
    sonClic();
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    next[activeClaim] = next[activeClaim]?.source === 'unproven' ? null : { source: 'unproven' };
    onChangeReponses(next);
  }

  function handleClearClaim() {
    if (resultat) return;
    sonClic();
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    next[activeClaim] = null;
    onChangeReponses(next);
  }

  function renderClauseList(docId: 'docA' | 'docB', clauses: readonly DocClauseSegment[]) {
    return (
      <div className="space-y-1.5">
        <p className="text-[10.5px] font-extrabold text-[var(--studio-ink-muted)]">
          اضغط على الجملة الدليل:
        </p>
        <div
          data-testid={docId === 'docA' ? 'preuve-doc-a' : 'preuve-doc-b'}
          className="space-y-1.5"
        >
          {clauses.map((clause) => {
            const owners: number[] = [];
            reponses.forEach((rep, ci) => {
              if (clauseMatchesRep(clause, rep, docId)) owners.push(ci);
            });
            const pickedByActive = owners.includes(activeClaim);
            const pickedByOther = owners.some((ci) => ci !== activeClaim);
            const isSelected = owners.length > 0;
            return (
              <button
                key={`${defi.id}-${docId}-c-${clause.index}`}
                type="button"
                data-testid={`preuve-${docId}-clause-${clause.index}`}
                aria-pressed={pickedByActive}
                onClick={() => handleClauseTap(docId, clause)}
                className={`font-naskh flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-right text-[13px] leading-[1.75] transition active:scale-[0.99] ${
                  pickedByActive
                    ? 'border-sky-600 bg-sky-500/18 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                    : pickedByOther
                      ? 'border-sky-500/40 bg-sky-500/10 font-bold text-[var(--studio-ink)]'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/60 font-medium text-[var(--studio-ink)] hover:border-sky-500/50 hover:bg-sky-500/5'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-black transition ${
                    isSelected
                      ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  {isSelected ? '✓' : '○'}
                </span>
                <span className="min-w-0 flex-1">
                  {owners.length > 0 && (
                    <span className="me-1.5 inline-flex items-center gap-0.5 text-[11px] font-black text-sky-700 dark:text-sky-300">
                      {owners.map((ci) => CLAIM_NUMS[ci]).join('')}
                    </span>
                  )}
                  <ScientificText text={clause.text} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const claim = defi.affirmations[activeClaim];
  const claimRep = reponses[activeClaim];
  const isUnprovenPicked = claimRep?.source === 'unproven';
  const filledCount = reponses.filter((r) => r !== null).length;

  return (
    <div className="space-y-3" data-testid="preuve-doc-stage">
      {/* المشكل العلمي */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2">
        <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={defi.probleme} />
        </p>
      </div>

      {/* بطاقة الادّعاء النشط — مثبّتة أعلى التمرير (sticky) لمنع الصعود والنزول المتكرّر */}
      {!resultat && (
        <section
          className="sticky top-0 z-20 space-y-2 rounded-2xl border border-sky-500/35 bg-[var(--studio-surface)]/95 p-3 shadow-sm backdrop-blur-sm dark:border-sky-400/30 dark:bg-[#0D211B]/95"
          data-testid="preuve-claim-card"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black text-[var(--studio-ink)]" data-testid="preuve-claim-counter">
              المعلومة <BdiLtr>{`${activeClaim + 1}`}</BdiLtr> من <BdiLtr>3</BdiLtr>
            </p>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="المعلومات الثلاث">
              {([0, 1, 2] as const).map((i) => {
                const isActive = activeClaim === i;
                const filled = reponses[i] !== null;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`preuve-tab-${i}`}
                    onClick={() => {
                      sonClic();
                      setActiveClaim(i);
                    }}
                    className={`flex h-7 min-w-[28px] items-center justify-center rounded-full border px-2 text-[11px] font-black transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/20 text-[var(--studio-ink)] dark:border-sky-400 dark:text-sky-100'
                        : filled
                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {CLAIM_NUMS[i]}
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="preuve-next-claim-btn"
                onClick={() => {
                  sonClic();
                  setActiveClaim(((activeClaim + 1) % 3) as 0 | 1 | 2);
                }}
                className="min-h-[28px] shrink-0 rounded-full border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-2.5 text-[10.5px] font-black text-[var(--studio-ink)] transition hover:border-sky-500/45"
              >
                المعلومة التالية ←
              </button>
            </div>
          </div>

          <p className="text-[13px] font-extrabold leading-snug text-[var(--studio-ink)]">
            <span className="me-1 text-sky-700 dark:text-sky-300">{CLAIM_NUMS[activeClaim]}</span>
            <ScientificText text={claim.texteAr} />
          </p>

          <p className="text-[10.5px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
            {filledCount === 3
              ? 'ربطتَ الـ 3 معلومات — اضغط «تحقّق».'
              : 'اضغط على الجملة اللي تثبتها في (أ) ولا (ب) — وإذا ما لقيتهاش، خلّيها فارغة'}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {claimRep !== null && (
              <button
                type="button"
                data-testid="preuve-clear-claim-btn"
                onClick={handleClearClaim}
                className="min-h-[32px] shrink-0 rounded-xl border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-extrabold text-rose-700 transition hover:bg-rose-500/15 dark:border-rose-400/35 dark:text-rose-200"
              >
                × إلغاء
              </button>
            )}
            <button
              type="button"
              data-testid="preuve-unproven-btn"
              aria-pressed={isUnprovenPicked}
              onClick={handleUnproven}
              className={`min-h-[32px] shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
                isUnprovenPicked
                  ? 'border-sky-600 bg-sky-500/18 text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
              }`}
            >
              ما ذكرتهاش الوثيقتين
            </button>
          </div>
        </section>
      )}

      {/* الشكل (أ) والشكل (ب) — جمل/مقاطع قابلة للنقر بنقرة واحدة مع الوثيقتين البصريتين */}
      <div className="space-y-2.5">
        <section className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
          <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (أ)</p>
          {visuel && <DocumentSvtVisuel spec={visuel} />}
          {resultat ? (
            <XRayDoc testId="preuve-xray-docA" segments={resultat.xrayDocA} />
          ) : (
            renderClauseList('docA', clausesA)
          )}
        </section>

        <section className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
          <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (ب)</p>
          {visuelB && <DocumentSvtVisuel spec={visuelB} />}
          {resultat ? (
            <XRayDoc testId="preuve-xray-docB" segments={resultat.xrayDocB} />
          ) : (
            renderClauseList('docB', clausesB)
          )}
        </section>
      </div>

      {/* النتيجة بعد تحقّق */}
      {resultat && (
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
