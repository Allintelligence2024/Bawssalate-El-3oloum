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
}: EtapePreuveDocProps) {
  const [activeClaim, setActiveClaim] = useState<0 | 1 | 2>(0);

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

  function renderClauseList(docId: 'docA' | 'docB', clauses: readonly DocClauseSegment[]) {
    return (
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
          return (
            <button
              key={`${defi.id}-${docId}-c-${clause.index}`}
              type="button"
              data-testid={`preuve-${docId}-clause-${clause.index}`}
              aria-pressed={pickedByActive}
              onClick={() => handleClauseTap(docId, clause)}
              className={`font-naskh w-full rounded-lg border px-2.5 py-2 text-right text-[13px] leading-[1.75] transition ${
                pickedByActive
                  ? 'border-sky-600 bg-sky-500/18 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                  : pickedByOther
                    ? 'border-sky-500/35 bg-sky-500/8 font-bold text-[var(--studio-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] font-medium text-[var(--studio-ink)] hover:border-sky-500/40'
              }`}
            >
              {owners.length > 0 && (
                <span className="me-1.5 inline-flex items-center gap-0.5 text-[11px] font-black text-sky-700 dark:text-sky-300">
                  {owners.map((ci) => CLAIM_NUMS[ci]).join('')}
                </span>
              )}
              <ScientificText text={clause.text} />
            </button>
          );
        })}
      </div>
    );
  }

  const claim = defi.affirmations[activeClaim];
  const claimRep = reponses[activeClaim];
  const isUnprovenPicked = claimRep?.source === 'unproven';
  const filledCount = reponses.filter((r) => r !== null).length;
  const nextClaimIdx = activeClaim < 2 ? ((activeClaim + 1) as 0 | 1 | 2) : null;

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

      {/* بطاقة الادّعاء النشط (1 في كلّ لحظة — بدون تشتيت) */}
      {!resultat && (
        <section
          className="studio-card studio-enter space-y-2.5 p-3.5"
          data-testid="preuve-claim-card"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black text-[var(--studio-ink)]" data-testid="preuve-claim-counter">
              الادّعاء <BdiLtr>{`${activeClaim + 1}`}</BdiLtr> من <BdiLtr>3</BdiLtr>
            </p>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="الادّعاءات الثلاثة">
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
            </div>
          </div>

          <p className="text-[13.5px] font-extrabold leading-relaxed text-[var(--studio-ink)]">
            <span className="me-1 text-sky-700 dark:text-sky-300">{CLAIM_NUMS[activeClaim]}</span>
            <ScientificText text={claim.texteAr} />
          </p>

          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            اضغط على الجملة الدليل في (أ) أو (ب)، أو اختر:
          </p>

          <button
            type="button"
            data-testid="preuve-unproven-btn"
            aria-pressed={isUnprovenPicked}
            onClick={handleUnproven}
            className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              isUnprovenPicked
                ? 'border-sky-600 bg-sky-500/18 text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
            }`}
          >
            🚫 غير مُثبَت / يناقض الوثيقة
          </button>

          {claimRep !== null && nextClaimIdx !== null && (
            <button
              type="button"
              data-testid="preuve-next-claim-btn"
              onClick={() => {
                sonClic();
                setActiveClaim(nextClaimIdx);
              }}
              className="studio-cta-primary min-h-[44px] w-full px-4 text-xs"
            >
              <span>الادّعاء التالي (<BdiLtr>{`${nextClaimIdx + 1}/3`}</BdiLtr>)</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {filledCount === 3 && (
            <p className="text-center text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
              أجبتَ عن الادّعاءات الثلاثة — اضغط «تحقّق» أسفل الشاشة.
            </p>
          )}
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
