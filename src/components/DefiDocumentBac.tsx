// مختبر تشريح الوثيقة — 3 خطوات فعّالة (0 QCM): لمس الدليل ← تركيب الفقرة ← قلم المصحّح الأحمر.
import { useMemo, useState } from 'react';
import { FlaskConical, Search, PenLine, CheckCircle2, RotateCcw } from 'lucide-react';
import { DEFIS_DOCUMENTS_BAC, choisirDefiDocumentInitial } from '../data/bac/defisDocuments';
import type { DefiDocumentBacItem } from '../data/bac/types';
import { figuresDe } from '../data/figuresSujets';
import { nb } from '../utils/dates';
import { sonFaux, sonJuste } from '../utils/son';
import { trackBetaEvent } from '../utils/betaTelemetry';
import { BdiLtr, ScientificText } from './BdiLtr';
import FigureSujet from './FigureSujet';
import FocusShell from './FocusShell';

interface Props {
  uniteInitiale?: string;
  onTerminer?: (resultat: { defiId: string; score: number; total: number }) => void;
  onQuitter: () => void;
}

type Step = 1 | 2 | 3;
type StepState = 'pending' | 'ok' | 'bad';

function clamp(n: number, a: number, b: number) { return Math.max(a, Math.min(b, n)); }

export default function DefiDocumentBac({ uniteInitiale, onTerminer, onQuitter }: Props) {
  const [defiId, setDefiId] = useState<string>(() => choisirDefiDocumentInitial(uniteInitiale).id);
  const [step, setStep] = useState<Step>(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  // step 1
  const [lockedTargets, setLockedTargets] = useState<string[]>([]);
  const [missMsg, setMissMsg] = useState<string | null>(null);
  const [step1Done, setStep1Done] = useState(false);

  // step 2
  const [slotChoices, setSlotChoices] = useState<(number | null)[]>([null, null, null]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [step2Checked, setStep2Checked] = useState(false);

  // step 3
  const [pickedSegment, setPickedSegment] = useState<string | null>(null);
  const [correctionChoice, setCorrectionChoice] = useState<number | null>(null);
  const [step3Checked, setStep3Checked] = useState(false);

  // results / retry
  const [stepStates, setStepStates] = useState<Record<Step, StepState>>({ 1: 'pending', 2: 'pending', 3: 'pending' });
  const [repairMode, setRepairMode] = useState<Step | null>(null);
  const [repairCount, setRepairCount] = useState(0);
  const [finalized, setFinalized] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);

  const defi = useMemo(() => DEFIS_DOCUMENTS_BAC.find((d) => d.id === defiId) ?? DEFIS_DOCUMENTS_BAC[0], [defiId]);
  const figure = useMemo(() => {
    const figs = figuresDe(defi.sujetId);
    return figs.find((f) => f.cle === defi.figureCle) ?? figs[0] ?? null;
  }, [defi]);

  function resetForDefi(nextId: string) {
    setDefiId(nextId); setStep(1); setZoomOpen(false);
    setLockedTargets([]); setMissMsg(null); setStep1Done(false);
    setSlotChoices([null, null, null]); setActiveSlot(0); setStep2Checked(false);
    setPickedSegment(null); setCorrectionChoice(null); setStep3Checked(false);
    setStepStates({ 1: 'pending', 2: 'pending', 3: 'pending' }); setRepairMode(null); setRepairCount(0); setFinalized(false);
  }

  function changerDefi(nouveauId: string) { resetForDefi(nouveauId); }

  function passerDocumentSuivant() {
    const idx = DEFIS_DOCUMENTS_BAC.findIndex((d) => d.id === defi.id);
    const next = DEFIS_DOCUMENTS_BAC[(idx + 1) % DEFIS_DOCUMENTS_BAC.length];
    resetForDefi(next.id);
  }

  const targetIds = defi.etape1Pin.cibles.map((c) => c.id);
  const allLocked = targetIds.every((id) => lockedTargets.includes(id));

  function onSelectTarget(targetId: string) {
    if (step1Done) return;
    if (!lockedTargets.includes(targetId)) {
      const next = [...lockedTargets, targetId];
      setLockedTargets(next);
      setMissMsg(null);
      sonJuste();
      if (targetIds.every((id) => next.includes(id))) {
        // all targets found
      }
    }
  }
  function onMissTarget(info: { serieNom: string; x: number; y: number }) {
    if (step1Done) return;
    sonFaux();
    setMissMsg(`نقرتَ على (${fmtNum(info.x)} ، ${fmtNum(info.y)}) في «${info.serieNom}» — ليست النقطة المطلوبة. ${defi.etape1Pin.indiceNonCibleAr}`);
  }

  function fmtNum(v: number) {
    const s = String(v);
    return s.replace('-', '−').replace('.', ',');
  }

  function confirmerStep1() {
    if (!allLocked) return;
    setStep1Done(true);
    setStepStates((p) => ({ ...p, 1: 'ok' }));
    setStep(2);
  }

  function choisirBrique(trouIndex: number, choixIndex: number) {
    if (step2Checked) return;
    setSlotChoices((prev) => {
      const next = [...prev];
      next[trouIndex] = choixIndex;
      return next;
    });
    const nextEmpty = [0,1,2].find((i) => (i === trouIndex ? true : slotChoices[i] === null) && (i !== trouIndex ? slotChoices[i] === null : false));
    // advance to next empty slot
    const after = slotChoices.map((v, i) => i === trouIndex ? choixIndex : v);
    const nextSlot = [0,1,2].find((i) => after[i] === null);
    if (nextSlot !== undefined) setActiveSlot(nextSlot);
  }

  function corrigerStep2() {
    if (slotChoices.some((v) => v === null)) return;
    setStep2Checked(true);
    const ok = defi.etape2Assemblage.trous.every((t, i) => t.choix[slotChoices[i] as number]?.correct);
    setStepStates((p) => ({ ...p, 2: ok ? 'ok' : 'bad' }));
    if (ok) sonJuste(); else sonFaux();
  }

  const faultSegmentId = useMemo(() => {
    for (const line of defi.etape3StyloRouge.lignes) for (const seg of line) if (seg.estFautif) return seg.id;
    return null;
  }, [defi]);

  function pickSegment(id: string) {
    if (step3Checked) return;
    setPickedSegment(id);
  }

  function corrigerStep3() {
    if (!pickedSegment || correctionChoice === null) return;
    setStep3Checked(true);
    const segOk = pickedSegment === faultSegmentId;
    const corrOk = defi.etape3StyloRouge.corrections[correctionChoice]?.correct === true;
    const ok = segOk && corrOk;
    setStepStates((p) => ({ ...p, 3: ok ? 'ok' : 'bad' }));
    if (ok) sonJuste(); else sonFaux();
  }

  const step2Ok = step2Checked && defi.etape2Assemblage.trous.every((t, i) => t.choix[slotChoices[i] as number]?.correct);
  const step3Ok = step3Checked && pickedSegment === faultSegmentId && defi.etape3StyloRouge.corrections[correctionChoice ?? 0]?.correct === true;
  const allChecked = step1Done && step2Checked && step3Checked;

  function computeScore(states: Record<Step, StepState>) {
    return [states[1], states[2], states[3]].filter((s) => s === 'ok').length;
  }

  function finaliser() {
    const score = computeScore(stepStates);
    setFinalized(true);
    if (score === 3) setMasteredCount((n) => n + 1);
    trackBetaEvent('bac_action', { action: 'defi_doc_complete', defiId: defi.id, score, total: 3 }, 'bac');
    onTerminer?.({ defiId: defi.id, score, total: 3 });
  }

  function relancerErreur() {
    // repair only failed steps, max 2 loops
    if (repairCount >= 2) { finaliser(); return; }
    const failed = ([1,2,3] as Step[]).find((s) => stepStates[s] === 'bad');
    if (!failed) { finaliser(); return; }
    setRepairCount((n) => n + 1);
    setRepairMode(failed);
    setFinalized(false);
    if (failed === 1) { setLockedTargets([]); setMissMsg(null); setStep1Done(false); setStepStates((p) => ({...p,1:'pending'})); setStep(1); }
    if (failed === 2) { setSlotChoices([null,null,null]); setActiveSlot(0); setStep2Checked(false); setStepStates((p) => ({...p,2:'pending'})); setStep(2); }
    if (failed === 3) { setPickedSegment(null); setCorrectionChoice(null); setStep3Checked(false); setStepStates((p) => ({...p,3:'pending'})); setStep(3); }
  }

  const score = computeScore(stepStates);
  const canFinalizeNow = allChecked && !finalized && repairMode === null;

  // figure card (shared)
  const figureCard = figure ? (
    <section data-testid="defi-doc-figure-card" aria-label="وثيقة البكالوريا الرسمية" className="rounded-2xl border border-[var(--studio-border)] bg-white p-3 sm:p-4 space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">{defi.contexteCourt}</p>
          <h1 className="font-naskh mt-1 text-base font-black text-[#1f2a24] sm:text-lg"><ScientificText text={defi.titre} /></h1>
        </div>
        <button type="button" data-testid="defi-doc-zoom-open" onClick={() => setZoomOpen(true)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-[11px] font-extrabold text-[var(--studio-ink)]">تكبير 🔍</button>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-1">
        <FigureSujet figure={figure} interactiveTargets={step === 1 ? defi.etape1Pin.cibles : undefined} selectedTargetIds={step === 1 ? lockedTargets : undefined} lockedTargetIds={step === 1 ? lockedTargets : undefined} onSelectTarget={(id) => onSelectTarget(id)} onMissTarget={onMissTarget} />
      </div>
      {step === 1 && (
        <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">اضغط مباشرة على النقطة المطلوبة في الرسم (منطقة لمس واسعة).</p>
      )}
    </section>
  ) : null;

  const stepLabel = finalized ? `النتيجة ${nb(score)}/3` : `الخطوة ${nb(step)} من 3`;

  return (
    <FocusShell
      testId="defi-document-bac-shell"
      titre={`مختبر تشريح الوثيقة · ${nb(defi.annee)}`}
      progression={{ actuel: finalized ? 3 : step, total: 3, pct: finalized ? 100 : Math.round(((step - 1) / 3) * 100) }}
      onQuitter={onQuitter}
      labelQuitter="إغلاق مختبر الوثيقة"
      maxWidthClass="max-w-3xl"
      footerAction={
        finalized ? (
          <div className="flex gap-2">
            <button type="button" data-testid="defi-doc-another" onClick={passerDocumentSuivant} className="studio-cta-primary flex-1 text-sm">الوثيقة الموالية ←</button>
            <button type="button" data-testid="defi-doc-close" onClick={onQuitter} className="studio-btn-quiet px-4 text-xs font-extrabold">خروج</button>
          </div>
        ) : step === 1 && !step1Done ? (
          <button type="button" data-testid="defi-doc-confirm-step1" onClick={confirmerStep1} disabled={!allLocked} className="studio-cta-primary w-full text-sm disabled:opacity-50">تأكيد القراءة ←</button>
        ) : step === 2 && !step2Checked ? (
          <button type="button" data-testid="defi-doc-check-step2" onClick={corrigerStep2} disabled={slotChoices.some((v) => v === null)} className="studio-cta-primary w-full text-sm disabled:opacity-50">صحّح ورقتي ←</button>
        ) : step === 2 && step2Checked ? (
          <button type="button" data-testid="defi-doc-next-step3" onClick={() => setStep(3)} className="studio-cta-primary w-full text-sm">إلى قلم المصحّح ←</button>
        ) : step === 3 && !step3Checked ? (
          <button type="button" data-testid="defi-doc-check-step3" onClick={corrigerStep3} disabled={!pickedSegment || correctionChoice === null} className="studio-cta-primary w-full text-sm disabled:opacity-50">تأكيد التصحيح</button>
        ) : step === 3 && step3Checked && !finalized ? (
          <button type="button" data-testid="defi-doc-finalize" onClick={finaliser} className="studio-cta-primary w-full text-sm">عرض النتيجة النهائية ←</button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {/* compact selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="اختيار وثيقة بكالوريا">
          {DEFIS_DOCUMENTS_BAC.map((item) => {
            const actif = item.id === defi.id;
            const exTag = item.figureCle.match(/-e([123])-/)?.[1] ? ` · ت${nb(Number(item.figureCle.match(/-e([123])-/)?.[1]))}` : '';
            return (
              <button key={item.id} type="button" role="tab" aria-selected={actif} onClick={() => changerDefi(item.id)} className={`tnum shrink-0 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${actif ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'}`}>
                {nb(item.annee)} · م{nb(Number(item.sujetId.split('-')[1]))}{exTag}
              </button>
            );
          })}
        </div>

        {/* badge */}
        <div className="flex items-center justify-between gap-2">
          <span className="studio-brass-tag px-2.5 py-0.5 text-[11px]">{stepLabel}</span>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">الوثائق المتقَنة: <BdiLtr>{nb(masteredCount)}/6</BdiLtr></span>
        </div>

        {!finalized && figureCard}

        {/* STEP 1 */}
        {!finalized && step === 1 && (
          <section data-testid="defi-step1" className="studio-card space-y-3 p-4">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/12 text-emerald-700"><Search className="h-4 w-4" /></div>
              <div>
                <p className="text-[11px] font-black text-[var(--studio-emerald)]">الخطوة ① — المسّ الدليل على الوثيقة</p>
                <p className="text-xs font-bold text-[var(--studio-ink)]">{defi.etape1Pin.mission}</p>
              </div>
            </div>
            {missMsg && <div data-testid="defi-step1-miss" className="rounded-xl border border-amber-400/50 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">{missMsg}</div>}
            <div className="flex flex-wrap gap-2">
              {defi.etape1Pin.cibles.map((c) => {
                const ok = lockedTargets.includes(c.id);
                return <span key={c.id} className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold ${ok ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>{ok ? '✓' : '○'} <ScientificText text={c.labelAr} /></span>;
              })}
            </div>
            {allLocked && (
              <div data-testid="defi-step1-extract" className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-[var(--studio-ink)]">
                <span className="text-emerald-700">البيانات المستخرجة: </span><ScientificText text={defi.etape1Pin.bandeDonneesAr} />
              </div>
            )}
          </section>
        )}

        {/* STEP 2 */}
        {!finalized && step === 2 && (
          <section data-testid="defi-step2" className="studio-card space-y-3 p-4">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-sky-500/12 text-sky-700"><PenLine className="h-4 w-4" /></div>
              <div>
                <p className="text-[11px] font-black text-[var(--studio-emerald)]">الخطوة ② — ركّب فقرة ورقتك في الباك</p>
                <p className="text-xs font-bold text-[var(--studio-ink)]">{defi.etape2Assemblage.instruction}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-white p-4 text-sm leading-8 text-[#1f2a24]">
              <p className="mb-2 text-[11px] font-black text-slate-500">✍️ ورقة إجابتك</p>
              <div className="space-y-2">
                <span><ScientificText text={defi.etape2Assemblage.templateAvant} /></span>
                {defi.etape2Assemblage.trous.map((trou, i) => {
                  const val = slotChoices[i];
                  const checked = step2Checked;
                  const chosen = val !== null ? trou.choix[val] : null;
                  const ok = chosen?.correct === true;
                  return (
                    <span key={trou.id} className="inline">
                      <button type="button" data-testid={`defi-step2-slot-${i}`} onClick={() => { if (!step2Checked) setActiveSlot(i); }} className={`mx-1 inline min-h-[36px] rounded-lg border px-2 py-1 text-xs font-extrabold transition ${checked ? (ok ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-amber-500 bg-amber-50 text-amber-900') : (activeSlot===i ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-dashed border-slate-400 bg-slate-50 text-slate-600')}`}>
                        {chosen ? <ScientificText text={chosen.texte} /> : `[ ${trou.etiquette} ]`}
                      </button>
                      <span><ScientificText text={i === 0 ? defi.etape2Assemblage.templateMilieu[0] : i === 1 ? defi.etape2Assemblage.templateMilieu[1] : defi.etape2Assemblage.templateApres} /></span>
                    </span>
                  );
                })}
              </div>
            </div>
            {!step2Checked && (
              <div className="space-y-2" data-testid="defi-step2-choices">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">اختر brick للمكان: <span className="font-black text-sky-700">{defi.etape2Assemblage.trous[activeSlot]?.etiquette}</span></p>
                {defi.etape2Assemblage.trous[activeSlot]?.choix.map((c, idx) => (
                  <button key={idx} type="button" data-testid={`defi-step2-choice-${activeSlot}-${idx}`} onClick={() => choisirBrique(activeSlot, idx)} className={`w-full rounded-xl border px-3 py-2.5 text-right text-xs font-semibold leading-relaxed ${slotChoices[activeSlot]===idx ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-[var(--studio-border)] bg-white text-[var(--studio-ink)] hover:border-sky-300'}`}>
                    <ScientificText text={c.texte} />
                  </button>
                ))}
              </div>
            )}
            {step2Checked && (
              <div className="space-y-2" data-testid="defi-step2-verdict">
                {defi.etape2Assemblage.trous.map((trou, i) => {
                  const chosen = trou.choix[slotChoices[i] as number];
                  const ok = chosen?.correct === true;
                  return (
                    <div key={trou.id} className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${ok ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-amber-400 bg-amber-50 text-amber-900'}`}>
                      <p className="font-black">{ok ? '✓' : '⚠'} {trou.etiquette}</p>
                      <p>{chosen?.explication}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* STEP 3 */}
        {!finalized && step === 3 && (
          <section data-testid="defi-step3" className="studio-card space-y-3 p-4">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-rose-500/12 text-rose-700"><CheckCircle2 className="h-4 w-4" /></div>
              <div>
                <p className="text-[11px] font-black text-[var(--studio-emerald)]">الخطوة ③ — قلم المصحّح الأحمر: اصطد خطأ الـ 0.25 ن</p>
                <p className="text-xs font-bold text-[var(--studio-ink)]">{defi.etape3StyloRouge.instruction}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-white p-4 text-sm leading-8 text-[#1f2a24]" data-testid="defi-step3-copy">
              {defi.etape3StyloRouge.lignes.map((line, li) => (
                <p key={li} className="mb-2 last:mb-0">
                  {line.map((seg) => {
                    const picked = pickedSegment === seg.id;
                    const showStrike = picked && (step3Checked ? true : true);
                    const isFault = seg.estFautif;
                    const strike = picked && (step3Checked ? isFault : true);
                    return (
                      <button key={seg.id} type="button" data-testid={`defi-step3-seg-${seg.id}`} onClick={() => pickSegment(seg.id)} className={`inline rounded px-0.5 text-right ${strike ? 'bg-red-50 text-red-800 line-through decoration-red-500 decoration-2 dark:bg-red-950/30 dark:text-red-200' : 'hover:bg-slate-100'} ${picked && !strike ? 'ring-1 ring-slate-300' : ''}`}>
                        <ScientificText text={seg.texte} />
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>
            {pickedSegment && (
              <div className="space-y-2" data-testid="defi-step3-corrections">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">{defi.etape3StyloRouge.correctionPrompt}</p>
                {defi.etape3StyloRouge.corrections.map((c, idx) => (
                  <button key={idx} type="button" data-testid={`defi-step3-corr-${idx}`} onClick={() => { if (!step3Checked) setCorrectionChoice(idx); }} className={`w-full rounded-xl border px-3 py-2.5 text-right text-xs font-semibold leading-relaxed ${correctionChoice===idx ? (step3Checked ? (c.correct ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-amber-500 bg-amber-50 text-amber-900') : 'border-rose-400 bg-rose-50 text-rose-900') : 'border-[var(--studio-border)] bg-white text-[var(--studio-ink)] hover:border-rose-300'}`}>
                    <ScientificText text={c.texte} />
                  </button>
                ))}
              </div>
            )}
            {step3Checked && (
              <div data-testid="defi-step3-verdict" className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${step3Ok ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-amber-400 bg-amber-50 text-amber-900'}`}>
                <p className="font-black">{step3Ok ? '✓ تصحيح دقيق.' : '⚠ التصحيح غير كامل.'}</p>
                <p>{pickedSegment === faultSegmentId ? (defi.etape3StyloRouge.lignes.flat().find(s=>s.id===faultSegmentId)?.explicationErreur) : 'لم تحدّد المقطع الخاطئ بدقة.'} {correctionChoice !== null ? ` — ${defi.etape3StyloRouge.corrections[correctionChoice]?.explication}` : ''}</p>
              </div>
            )}
          </section>
        )}

        {/* FINAL */}
        {finalized && (
          <section data-testid="defi-doc-summary" className={`rounded-2xl border p-5 space-y-4 ${score===3 ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-400/45 bg-amber-50'}`}>
            <div className="text-center space-y-1.5">
              <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-black ${score===3 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`} data-testid="defi-doc-score"><BdiLtr>{nb(score)}/3</BdiLtr></span>
              {score === 3 ? (
                <h2 className="font-naskh text-lg font-black text-emerald-900">أحسنت — الوثيقة مُتقَنة</h2>
              ) : (
                <>
                  <h2 className="font-naskh text-lg font-black text-amber-900" data-testid="defi-doc-honest">نتيجتك: <BdiLtr>{nb(score)}/3</BdiLtr> — بقيت نقطة واحدة لترسيخ المنعكس</h2>
                  <p className="text-xs text-amber-900/90">الخطوة التي تحتاج تثبيتًا: {[1,2,3].filter((s)=>stepStates[s as Step] !== 'ok').map((s)=>s===1?'① المسّ الدليل':s===2?'② تركيب الفقرة':'③ قلم المصحّح').join(' ، ')}</p>
                  {repairCount < 2 && (
                    <button type="button" data-testid="defi-doc-repair" onClick={relancerErreur} className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-black text-white"><RotateCcw className="h-4 w-4" />🔥 أعد إصلاح الخطأ الآن</button>
                  )}
                </>
              )}
            </div>

            {(score === 3 || repairCount >= 2) && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--studio-border)] bg-white p-4">
                  <p className="mb-2 text-[11px] font-black text-emerald-700">📄 ورقتك النموذجية الجاهزة للباك</p>
                  <p className="text-sm leading-7 text-[#1f2a24]"><ScientificText text={defi.redactionModele} /></p>
                </div>
                <div className="rounded-xl border border-amber-300/50 bg-amber-50 p-3">
                  <p className="text-[11px] font-black text-amber-800">💡 فكرة الباك التي لا تُنسى</p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-amber-950"><ScientificText text={defi.ideeBac} /></p>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* zoom modal */}
      {zoomOpen && figure && (
        <div className="fixed inset-0 z-[130] flex flex-col bg-black/70 p-3" role="dialog" aria-modal="true" dir="rtl" data-testid="defi-doc-zoom-modal" onClick={(e) => { if (e.target === e.currentTarget) setZoomOpen(false); }}>
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 rounded-t-2xl bg-[rgba(20,24,22,0.96)] px-3 py-2">
            <p className="truncate text-xs font-bold text-white"><ScientificText text={figure.titre} /></p>
            <button type="button" data-testid="defi-doc-zoom-close" onClick={() => setZoomOpen(false)} className="min-h-[40px] rounded-lg border border-white/20 bg-white/10 px-3 text-[11px] font-bold text-white">إغلاق ✕</button>
          </div>
          <div className="mx-auto min-h-0 w-full max-w-3xl flex-1 overflow-auto rounded-b-2xl bg-white p-3">
            <FigureSujet figure={figure} />
          </div>
        </div>
      )}
    </FocusShell>
  );
}
