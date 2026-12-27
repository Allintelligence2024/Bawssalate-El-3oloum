// Station 03 — اربط واستدلّ (Path B : 1 seule histoire scientifique · 2 étapes · 3 min)
//   - Parcours standard : Step 1 = M1 PreuveDoc (1.50 ن) → Step 2 = M2 ou M3 sur le MÊME defi.enquete (2.00 ن) → total 3.50 ن
//   - Mode banque (1 défi) : ouvre directement M2 sans intro (2.00 ن)
//   - Zéro piège de revanche forcée : erreur journalisée discrètement dans errorSrs + errorLog, navigation toujours libre
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import { ENQUETE_DEFIS, type DefiEnquete } from '../../data/methodologie/academie8Min';
import { DEFIS_PREUVE_DOC, getVisuelPreuveDoc, getVisuelPreuveDocB } from '../../data/methodologie/preuveDocDefis';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerCopieStylo,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import FocusShell from '../FocusShell';
import { BoutonAideStation } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  buildCorrecteurFromEnquete,
  buildEquationRaisonnement,
  evaluerEquationRaisonnement,
  evaluerPreuveDoc,
  evaluateCorrecteurRaisonnement,
  formatCopieBacModele,
  type DefiPreuveDoc,
  type ReponsePreuveDocInput,
  type ResultatCorrecteurRaisonnement,
  type ResultatEquationRaisonnement,
  type ResultatPreuveDoc,
} from './raisonnementEngine';
import EtapePreuveDoc from './EtapePreuveDoc';
import EtapeEquationRaisonnement from './EtapeEquationRaisonnement';
import EtapeCorrecteurRaisonnement from './EtapeCorrecteurRaisonnement';
import DossierExerciceDrawer, { type DossierReponseItem, type DossierTabId } from './DossierExerciceDrawer';
import SanadContextCard from './SanadContextCard';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiEnquete[];
  learnedUnitIds?: readonly string[];
  /** Force M2 ou M3 à l'étape 2 (optionnel, utile pour les tests/captures). */
  step2ModeOverride?: 'm2' | 'm3';
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type StepKind = 'm1' | 'm2' | 'm3';

export default function ModuleStyloRouge({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  customDefis,
  learnedUnitIds,
  step2ModeOverride,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: Props) {
  const modeBanque = Boolean(customDefis && customDefis.length === 1);
  const [intro, setIntro] = useState(!(skipIntro || modeBanque));

  // Sélection d'une SEULE histoire scientifique (docA/docB lus une seule fois) + alternance M2/M3
  const { preuveDefi, step2Kind } = useMemo(() => {
    const rot = chargerRotation().preuve_doc ?? null;
    const seenCount = rot?.seenIds?.length ?? 0;
    const units = learnedUnitIds?.length
      ? [...learnedUnitIds]
      : ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];
    const picked = pickRotatedChallenges({
      pool: DEFIS_PREUVE_DOC.map((d) => ({ ...d, id: d.id, unitId: d.unitId })),
      learnedUnitIds: units,
      count: 1,
      history: rot,
    });
    const activeDoc: DefiPreuveDoc = picked[0] ?? DEFIS_PREUVE_DOC[0];
    const mode: 'm2' | 'm3' = step2ModeOverride ?? (seenCount % 2 === 0 ? 'm2' : 'm3');
    return { preuveDefi: activeDoc, step2Kind: mode };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps: readonly StepKind[] = modeBanque ? ['m2'] : ['m1', step2Kind];
  const totalMaxSession = modeBanque ? 2.0 : 3.5;

  const [stepIdx, setStepIdx] = useState(0);
  const stepKind: StepKind = steps[stepIdx] ?? steps[0];

  // Même DefiEnquete que PreuveDoc en parcours standard ; défi unique en mode banque
  const step2DefiSrc: DefiEnquete = modeBanque
    ? (customDefis?.[0] ?? ENQUETE_DEFIS[0])
    : preuveDefi.enquete;

  const eq = useMemo(() => {
    const base = buildEquationRaisonnement(step2DefiSrc);
    return step2DefiSrc.visuel ? { ...base, visuel: step2DefiSrc.visuel } : base;
  }, [step2DefiSrc]);
  const copieModele = useMemo(() => formatCopieBacModele(step2DefiSrc), [step2DefiSrc]);
  const cor = useMemo(() => buildCorrecteurFromEnquete(step2DefiSrc), [step2DefiSrc]);

  const activeId = stepKind === 'm1' ? preuveDefi.id : step2DefiSrc.id;
  const activeUnitId = stepKind === 'm1' ? preuveDefi.unitId : (step2DefiSrc.unitId ?? preuveDefi.unitId);
  const activeUnitLabel = stepKind === 'm1' ? preuveDefi.uniteLabel : step2DefiSrc.uniteLabel;

  // États M1
  const [m1Reponses, setM1Reponses] = useState<
    [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput]
  >([null, null, null]);
  const [m1ActiveClaim, setM1ActiveClaim] = useState<0 | 1 | 2>(0);
  const [m1Resultat, setM1Resultat] = useState<ResultatPreuveDoc | null>(null);

  // États M2
  const [m2Ouverte, setM2Ouverte] = useState<1 | 2 | 3>(1);
  const [m2Picks, setM2Picks] = useState<(number | null)[]>([null, null, null]);
  const [m2Resultat, setM2Resultat] = useState<ResultatEquationRaisonnement | null>(null);

  // États M3
  const [m3Segs, setM3Segs] = useState<string[]>([]);
  const [m3Note, setM3Note] = useState<number | null>(null);
  const [m3Parfaite, setM3Parfaite] = useState(false);
  const [m3Resultat, setM3Resultat] = useState<ResultatCorrecteurRaisonnement | null>(null);

  // Session
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [validee, setValidee] = useState(false);
  const [stepScores, setStepScores] = useState<{ m1: number; step2: number }>({ m1: 0, step2: 0 });
  const pointsSession = useMemo(
    () => Number((stepScores.m1 + stepScores.step2).toFixed(2)),
    [stepScores],
  );
  const [essaisRates, setEssaisRates] = useState(0);
  const [hadError, setHadError] = useState(false);
  const [termine, setTermine] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [dossierTab, setDossierTab] = useState<DossierTabId>('docs');

  const activeVisuel = useMemo(
    () => (modeBanque ? step2DefiSrc.visuel : (getVisuelPreuveDoc(preuveDefi.id) ?? step2DefiSrc.visuel)),
    [modeBanque, preuveDefi.id, step2DefiSrc.visuel],
  );
  const activeVisuelB = useMemo(
    () => (modeBanque ? undefined : getVisuelPreuveDocB(preuveDefi.id)),
    [modeBanque, preuveDefi.id],
  );

  const step1VerifiedAnswers = useMemo<DossierReponseItem[]>(() => {
    if (modeBanque || stepIdx === 0) return [];
    return preuveDefi.affirmations.map((aff, i) => ({
      titre: `المعلومة ${i + 1} (${aff.sourceAttendue === 'docA' ? 'الشكل أ' : aff.sourceAttendue === 'docB' ? 'الشكل ب' : 'ما ذكرتهاش الوثيقتين'})`,
      texte: `${aff.texteAr} — ${aff.feedbackAr}`,
    }));
  }, [modeBanque, stepIdx, preuveDefi]);

  function logErreur(titre: string, detail: string) {
    enregistrerErreurMethodo({
      id: `methodo-enquete-${activeId}`,
      uniteId: activeUnitId,
      competence: 'demarche',
      sourceId: `enquete:${activeId}`,
      titre,
      detail,
    });
    try {
      recordMistake({
        id: `station:stylo:${activeId}`,
        source: 'station',
        unitId: activeUnitId,
        titleAr: titre,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: 'اربط بسندٍ من الوثيقتين ثم استنتج بسلسلة منطقية كاملة.',
        questionPromptAr: 'ما أساس الاستدلال الصحيح في محطّة اربط واستدلّ؟',
        options: ['سند من الوثيقتين ← ربط ← استنتاج', 'رأي عام دون سند من الوثائق'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function resetCurrentStep(kind: StepKind) {
    if (kind === 'm1') {
      setM1Reponses([null, null, null]);
      setM1ActiveClaim(0);
      setM1Resultat(null);
    } else if (kind === 'm2') {
      setM2Picks([null, null, null]);
      setM2Ouverte(1);
      setM2Resultat(null);
    } else {
      setM3Segs([]);
      setM3Note(null);
      setM3Parfaite(false);
      setM3Resultat(null);
    }
    setValidee(false);
    setEssaisRates(0);
  }

  function validerM1() {
    if (validee || m1Reponses.every((r) => r === null)) return;
    const normalized = m1Reponses.map((r) => r ?? { source: 'unproven' as const }) as [
      ReponsePreuveDocInput,
      ReponsePreuveDocInput,
      ReponsePreuveDocInput,
    ];
    const res = evaluerPreuveDoc(preuveDefi, normalized);
    setM1Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(1.5, essaisRates) : res.score;
    setStepScores((s) => ({ ...s, m1: Math.min(1.5, pts) }));
    try {
      appliquerRotationResult(
        chargerRotation(),
        'preuve_doc',
        [preuveDefi.id],
        res.ok ? [preuveDefi.id] : [],
      );
    } catch {
      /* rotation best-effort */
    }
    if (res.ok) {
      sonJuste();
      setMasteredIds((prev) => (prev.includes(preuveDefi.id) ? prev : [...prev, preuveDefi.id]));
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: preuveDefi.id, score: pts, maxScore: 1.5, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setEssaisRates((n) => n + 1);
      setHadError(true);
      logErreur(
        `دليل ناقص (${preuveDefi.uniteLabel})`,
        res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr).join(' '),
      );
    }
  }

  function validerM2() {
    if (validee || m2Picks.some((p) => p === null)) return;
    const res = evaluerEquationRaisonnement(eq, m2Picks);
    setM2Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(2.0, essaisRates) : res.score;
    setStepScores((s) => ({ ...s, step2: Math.min(2.0, pts) }));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
      if (!modeBanque) {
        try {
          appliquerRotationResult(chargerRotation(), 'stylo', [step2DefiSrc.id], [step2DefiSrc.id]);
        } catch {
          /* rotation best-effort */
        }
      }
      setMasteredIds((prev) => (prev.includes(step2DefiSrc.id) ? prev : [...prev, step2DefiSrc.id]));
      onCustomDefiComplete?.(step2DefiSrc.id);
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: step2DefiSrc.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setEssaisRates((n) => n + 1);
      setHadError(true);
      logErreur(
        `استدلال ناقص (${step2DefiSrc.uniteLabel})`,
        res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr).join(' '),
      );
    }
  }

  function validerM3() {
    if (validee || m3Note === null) return;
    const res = evaluateCorrecteurRaisonnement(cor, m3Segs, m3Note, m3Parfaite);
    setM3Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(2.0, essaisRates) : res.score;
    setStepScores((s) => ({ ...s, step2: Math.min(2.0, pts) }));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
      if (!modeBanque) {
        try {
          appliquerRotationResult(chargerRotation(), 'stylo', [step2DefiSrc.id], [step2DefiSrc.id]);
        } catch {
          /* rotation best-effort */
        }
      }
      setMasteredIds((prev) => (prev.includes(step2DefiSrc.id) ? prev : [...prev, step2DefiSrc.id]));
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: step2DefiSrc.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setEssaisRates((n) => n + 1);
      setHadError(true);
      logErreur(
        `تصحيح استدلال ناقص (${step2DefiSrc.uniteLabel})`,
        res.explications.join(' '),
      );
    }
  }

  function suivant() {
    sonClic();
    if (modeBanque) {
      onTerminer?.(masteredIds);
      onExitCustom?.();
      return;
    }
    if (stepIdx < steps.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      resetCurrentStep(steps[nextIdx]);
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('stylo', Math.round((pointsSession / totalMaxSession) * 100));
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  const m1FilledCount = m1Reponses.filter((r) => r !== null).length;
  const m1Ready = m1FilledCount >= 1;

  if (termine) {
    return (
      <FocusShell
        titre="اربط واستدلّ"
        progression={{ actuel: steps.length, total: steps.length, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-stylo-rouge-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {hadError ? 'أُكملت — سُجّلت أخطاؤك للمراجعة الهادئة' : 'أُتقنت من المحاولة الأولى'}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: أثبت الدليل من (أ) أو (ب) ← اربطهما للإجابة عن المشكل
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / ${totalMaxSession.toFixed(2)}`}</BdiLtr> ن
          </p>
          {onOuvrirBac2026 && (
            <button
              type="button"
              data-testid="stylo-bac2026-btn"
              onClick={() => {
                sonClic();
                onOuvrirBac2026();
              }}
              className="studio-cta-primary w-full px-4 text-sm"
            >
              <span>طبّق الآن على باك 2026</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {onModuleSuivant && (
            <button
              type="button"
              data-testid="stylo-next-module-btn"
              onClick={() => {
                sonClic();
                onModuleSuivant();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              <span>المحطّة التالية</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {!onModuleSuivant && onOuvrirGps && (
            <button
              type="button"
              data-testid="stylo-open-gps-btn"
              onClick={() => {
                sonClic();
                onOuvrirGps();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const m2Ready = m2Picks.every((p) => p !== null);
  const m3Ready = m3Note !== null;

  const footer = validee ? (
    <button
      type="button"
      data-testid="stylo-next-copy-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{stepIdx < steps.length - 1 ? 'الخطوة التالية' : 'عرض النتيجة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : stepKind === 'm1' ? (
    <div className="space-y-1.5">
      {m1FilledCount >= 1 && m1FilledCount < 3 && (
        <p
          data-testid="preuve-partial-reminder"
          className="text-center text-[11px] font-bold leading-snug text-[var(--studio-ink-muted)]"
        >
          ربطتَ <BdiLtr>{`${m1FilledCount}`}</BdiLtr> من <BdiLtr>3</BdiLtr> — اللي خلّيتها فارغة تتّحسب «ما ذكرتهاش الوثيقتين».
        </p>
      )}
      <button
        type="button"
        data-testid="stylo-validate-fix-btn"
        disabled={!m1Ready}
        onClick={validerM1}
        className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
      >
        <span>تحقّق</span>
      </button>
    </div>
  ) : stepKind === 'm2' ? (
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m2Ready}
      onClick={validerM2}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m3Ready}
      onClick={validerM3}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>قارن مع المصحّح الرسمي</span>
    </button>
  );

  return (
    <FocusShell
      titre="اربط واستدلّ"
      progression={{ actuel: stepIdx + 1, total: steps.length }}
      onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
      footerAction={intro ? null : footer}
      testId="module-stylo-rouge"
    >
      <div className="space-y-3 pb-6 pt-1">
        {intro ? (
          <section data-testid="stylo-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              اربط واستدلّ في 3 دقائق
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أثبتها من الوثيقة: اضغط مباشرةً على الجملة اللي تثبت المعلومة في (أ) ولا (ب) — وإذا ما لقيتهاش، خلّيها فارغة.</li>
              <li>② ركّب أو صحّح الاستدلال على نفس الوثيقتين دون إعادة القراءة.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="stylo-ecran-zero-start-btn"
              className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm"
            >
              <span>ابدأ التمرين (خطوتان)</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                {modeBanque
                  ? 'تحدّي الوحدة · معادلة الاستدلال'
                  : `الخطوة ${stepIdx + 1} من ${steps.length} · ${
                      stepKind === 'm1'
                        ? 'أثبتها من الوثيقة'
                        : stepKind === 'm2'
                          ? 'معادلة الاستدلال'
                          : 'صحّح ورقة تلميذ'
                    }`}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  open={dossierOpen}
                  onOpenChange={setDossierOpen}
                  defaultTab={dossierTab}
                  hasBadge={step1VerifiedAnswers.length > 0}
                  sanadText={
                    stepKind === 'm1'
                      ? (preuveDefi.sanad ? `${preuveDefi.sanad}\n\nالمشكل العلمي: ${preuveDefi.probleme}` : preuveDefi.probleme)
                      : !modeBanque && preuveDefi.sanad
                        ? `${preuveDefi.sanad}\n\nالمشكل العلمي: ${step2DefiSrc.probleme}`
                        : step2DefiSrc.probleme
                  }
                  visuel={activeVisuel}
                  visuelB={activeVisuelB}
                  docA={stepKind === 'm1' ? preuveDefi.docA : step2DefiSrc.docA}
                  docB={stepKind === 'm1' ? preuveDefi.docB : step2DefiSrc.docB}
                  reponsesValidees={step1VerifiedAnswers}
                  reponsesTitre="الإثباتات المصحّحة من الخطوة 1"
                />
                <BoutonAideStation
                  onOuvrirGps={onOuvrirGps}
                  onOuvrirCarnet={onOuvrirCarnet}
                  onRappelRegle={() => setIntro(true)}
                />
              </div>
            </div>

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
              {activeUnitLabel}
            </span>

            {stepKind === 'm1' && (
              <>
                {preuveDefi.sanad && (
                  <SanadContextCard texte={preuveDefi.sanad} defaultOpen={true} />
                )}
                <EtapePreuveDoc
                  defi={preuveDefi}
                  reponses={m1Reponses}
                  onChangeReponses={setM1Reponses}
                  resultat={m1Resultat}
                  activeClaim={m1ActiveClaim}
                  onChangeActiveClaim={setM1ActiveClaim}
                />
                {validee && m1Resultat && !m1Resultat.ok && (
                  <button
                    type="button"
                    data-testid="stylo-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setM1Resultat(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            )}

            {!modeBanque && stepIdx === 1 && (
              <div className="space-y-2">
                {preuveDefi.sanad && (
                  <SanadContextCard texte={preuveDefi.sanad} defaultOpen={false} label="تذكير بالسند" />
                )}
                <button
                  type="button"
                  data-testid="stylo-step2-dossier-banner"
                  onClick={() => {
                    sonClic();
                    setDossierTab('docs');
                    setDossierOpen(true);
                  }}
                  className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-black text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-500/15"
                >
                  <span>📎 افتح ملفّ التمرين (الوثيقة + إجابات الخطوة 1)</span>
                  <span aria-hidden="true">←</span>
                </button>
              </div>
            )}

            {stepKind === 'm2' && (
              <EtapeEquationRaisonnement
                eq={eq}
                visuelA={activeVisuel}
                visuelB={activeVisuelB}
                picks={m2Picks}
                ouverte={m2Ouverte}
                onChangeOuverte={setM2Ouverte}
                onPick={(etape, idx) => {
                  setM2Picks((prev) => prev.map((c, i) => (i === etape ? idx : c)));
                  if (!m2Resultat?.ok) {
                    setValidee(false);
                  }
                  setM2Resultat(null);
                  if (etape === 0) setM2Ouverte(2);
                  else if (etape === 1) setM2Ouverte(3);
                }}
                resultat={m2Resultat}
                validee={validee && Boolean(m2Resultat?.ok)}
                copieModele={copieModele}
                onRetry={() => {
                  setM2Resultat(null);
                  setValidee(false);
                  setM2Ouverte(1);
                }}
              />
            )}

            {stepKind === 'm3' && (
              <>
                <EtapeCorrecteurRaisonnement
                  copie={cor}
                  visuelA={activeVisuel}
                  visuelB={activeVisuelB}
                  segmentsChoisis={m3Segs}
                  noteChoisie={m3Note}
                  declareParfaite={m3Parfaite}
                  resultat={m3Resultat}
                  onToggleSegment={(id) =>
                    setM3Segs((prev) =>
                      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
                    )
                  }
                  onToggleParfaite={() => {
                    setM3Parfaite((v) => {
                      const next = !v;
                      if (next) {
                        setM3Segs([]);
                        setM3Note(2);
                      }
                      return next;
                    });
                  }}
                  onChoisirNote={(n) => {
                    setM3Note(n);
                    if (n < 2) setM3Parfaite(false);
                  }}
                />
                {validee && m3Resultat && !m3Resultat.ok && (
                  <button
                    type="button"
                    data-testid="stylo-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setM3Resultat(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}
