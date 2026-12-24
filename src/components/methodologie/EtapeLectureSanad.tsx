// src/components/methodologie/EtapeLectureSanad.tsx
// واجهة تفاعلية «اقرأ السند بعين متفوّق» (Lot S1-B):
// نصّ خام بلا أي تلميح بصري، 3 عدسات متتابعة تلقائيًا (①→②→③)، صمت كامل قبل «تحقّق»،
// ثمّ كشف بأشعّة X (إخفاء الديكور وإبراز المفاتيح الـ 3) وتنقيط ONEC بالـ 0.25 ن.

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import {
  CLE_SANAD_ORDER,
  buildSanadXRaySegments,
  computeSanadScore,
  evaluateSanadDeduction,
  evaluateSanadTap,
  type CleSanadId,
  type DefiSanad,
  type SanadScoreResult,
  type SanadTapResult,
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
  /** يُستعمل عند عرض المكوّن مستقلًا في الاختبارات؛ داخل Module3Poches يكون false لاستعمال زرّ FocusShell الواحد. */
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

/** تقييم كامل غير عشوائي لقراءة السند انطلاقًا من المحرّك النقي sanadEngine. */
export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: SanadPicks,
  deductionIdx: 0 | 1 | 2,
): SanadValidationPayload {
  const tapResults = {} as Record<CleSanadId, SanadTapResult>;
  const foundCles: CleSanadId[] = [];
  const errorsAr: string[] = [];

  for (const cleId of CLE_SANAD_ORDER) {
    const wi = picks[cleId] ?? -1;
    const r = evaluateSanadTap(defi, cleId, wi);
    tapResults[cleId] = r;
    if (r.status === 'correct') {
      foundCles.push(cleId);
    } else {
      errorsAr.push(`${defi.cles[cleId].badgeAr}: ${r.feedbackAr}`);
    }
  }

  const ded = evaluateSanadDeduction(defi, deductionIdx);
  if (!ded.correct) {
    errorsAr.push(`الاستنتاج: ${ded.feedbackAr}`);
  }

  // صرامة ONEC: كلّ مفتاح مفقود = 0 ن، وكلّ استنتاج خاطئ = 0 ن (لا خصم مزدوج عند وضع اختيار واحد لكل عدسة).
  const score = computeSanadScore({
    foundCles,
    wrongTaps: 0,
    deductionCorrect: ded.correct,
  });

  return {
    picks,
    deductionIdx,
    tapResults,
    deductionOk: ded.correct,
    deductionFeedbackAr: ded.feedbackAr,
    score,
    errorsAr,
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

function nextEmptyLens(picks: SanadPicks, current: CleSanadId): CleSanadId {
  const curIdx = CLE_SANAD_ORDER.indexOf(current);
  for (let offset = 1; offset <= CLE_SANAD_ORDER.length; offset += 1) {
    const cand = CLE_SANAD_ORDER[(curIdx + offset) % CLE_SANAD_ORDER.length];
    if (picks[cand] === null) return cand;
  }
  return current;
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
  const [hintOpen, setHintOpen] = useState(false);

  const tokens = useMemo(() => {
    const trimmed = defi.texteBrut.trim();
    if (!trimmed) return [];
    return trimmed.split(/\s+/).map((raw, index) => ({ index, raw }));
  }, [defi.texteBrut]);

  const ownerByIndex = useMemo(() => {
    const map = new Map<number, CleSanadId>();
    for (const id of CLE_SANAD_ORDER) {
      const idx = picks[id];
      if (idx !== null) map.set(idx, id);
    }
    return map;
  }, [picks]);

  const allLensesPlaced =
    picks.domaine !== null && picks.facteur !== null && picks.objectif !== null;

  const xraySegments = useMemo(
    () => (validation ? buildSanadXRaySegments(defi, CLE_SANAD_ORDER) : []),
    [defi, validation],
  );

  function handleWordTap(wordIndex: number) {
    if (validation) return;
    sonClic();

    const currentOwner = ownerByIndex.get(wordIndex);
    // إذا نقر التلميذ على الكلمة نفسها المحدّدة بالعدسة النشطة → إلغاء التحديد.
    if (currentOwner === activeLens) {
      onChangePicks({ ...picks, [activeLens]: null });
      return;
    }

    const next: SanadPicks = { ...picks };
    // نقل الكلمة بنظافة إن كانت محجوزة في عدسة أخرى.
    if (currentOwner) {
      next[currentOwner] = null;
    }
    next[activeLens] = wordIndex;
    onChangePicks(next);
    setActiveLens(nextEmptyLens(next, activeLens));
  }

  function handleSelectLens(lensId: CleSanadId) {
    if (validation) return;
    sonClic();
    setActiveLens(lensId);
    setHintOpen(false);
  }

  function handleStandaloneSubmit() {
    if (!isSanadReady(picks, deductionIdx) || deductionIdx === null || validation) return;
    const payload = evaluerLectureSanad(defi, picks, deductionIdx);
    onStandaloneValidate?.(payload);
  }

  return (
    <div className="space-y-3.5" data-testid="sanad-stage">
      {/* فقرة السند الخام (قبل التحقّق) أو كشف أشعّة X (بعد التحقّق) */}
      <section className="studio-card studio-enter space-y-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-[var(--studio-ink)]">
            {validation ? 'أشعّة X على السند: خلاصة الـ 3 مفاتيح' : 'اقرأ السند الخام والتقط 3 مفاتيح'}
          </p>
          {!validation && (
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${[picks.domaine, picks.facteur, picks.objectif].filter((x) => x !== null).length}/3`}</BdiLtr>
            </span>
          )}
        </div>

        {!validation ? (
          <div
            dir="rtl"
            data-testid="sanad-raw-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] text-[var(--studio-ink)] dark:bg-slate-900/90"
          >
            <p className="font-naskh">
              {tokens.map((tok, i) => {
                const owner = ownerByIndex.get(tok.index);
                const selectedClass = owner
                  ? 'inline rounded-md bg-sky-500/20 px-1 font-extrabold text-[var(--studio-ink)] dark:bg-sky-400/25'
                  : 'inline p-0 font-normal text-[var(--studio-ink)]';
                return (
                  <span key={`${defi.id}-${tok.index}`}>
                    <button
                      type="button"
                      data-testid={`sanad-word-${tok.index}`}
                      aria-pressed={Boolean(owner)}
                      onClick={() => handleWordTap(tok.index)}
                      className={`cursor-pointer border-0 bg-transparent text-right transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 ${selectedClass}`}
                    >
                      {owner && (
                        <span className="me-0.5 text-[11px] font-black text-sky-700 dark:text-sky-300">
                          {LENS_NUM[owner]}
                        </span>
                      )}
                      <ScientificText text={tok.raw} />
                    </button>
                    {i < tokens.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </p>
          </div>
        ) : (
          <div
            dir="rtl"
            data-testid="sanad-xray-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] dark:bg-slate-900/90"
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
                          ? 'opacity-35 text-[var(--studio-ink-muted)] transition-opacity'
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

        {/* 3 عدسات موجّهة (قبل التحقّق فقط) */}
        {!validation && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="عدسات قراءة السند">
              {CLE_SANAD_ORDER.map((id) => {
                const isActive = activeLens === id;
                const pickedIdx = picks[id];
                const pickedWord = pickedIdx !== null ? tokens[pickedIdx]?.raw : null;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`sanad-lens-${id}`}
                    onClick={() => handleSelectLens(id)}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-400/20'
                        : pickedWord
                          ? 'border-sky-500/40 bg-sky-500/8 text-[var(--studio-ink)] dark:border-sky-400/35'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <span className="text-[11px] font-black leading-tight">{defi.cles[id].badgeAr}</span>
                    <span className="mt-0.5 max-w-full truncate text-[10px] font-bold leading-tight text-[var(--studio-ink-muted)]">
                      {pickedWord ? pickedWord : 'لم يُحدَّد'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-start justify-between gap-2 rounded-lg bg-[var(--studio-surface-muted)] px-3 py-2">
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <span className="font-black text-sky-700 dark:text-sky-300">{LENS_NUM[activeLens]} </span>
                {defi.cles[activeLens].inviteAr}
              </p>
              <button
                type="button"
                data-testid="sanad-hint-btn"
                aria-expanded={hintOpen}
                onClick={() => {
                  sonClic();
                  setHintOpen((v) => !v);
                }}
                className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-extrabold text-sky-700 hover:bg-sky-500/10 dark:text-sky-300"
              >
                💡 وجّهني
              </button>
            </div>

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

      {/* الاستنتاج السريع قبل فتح الوثائق (يظهر بعد وضع العدسات الـ 3 وقبل التحقّق) */}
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

      {/* بطاقة الحكم والتصحيح الرسمي بعد التحقّق فقط */}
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
                      <BdiLtr>{ok ? '+0.25 ن' : '0.00 ن'}</BdiLtr>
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
                  <BdiLtr>{validation.deductionOk ? '+0.25 ن' : '0.00 ن'}</BdiLtr>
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
