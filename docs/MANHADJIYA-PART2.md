## src/components/methodologie/ModuleStyloRouge.tsx

```tsx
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
  const [pointsSession, setPointsSession] = useState(0);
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
      titre: `ادّعاء ${i + 1} (${aff.sourceAttendue === 'docA' ? 'الشكل أ' : aff.sourceAttendue === 'docB' ? 'الشكل ب' : 'غير مُثبَت'})`,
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
    if (validee || m1Reponses.some((r) => r === null)) return;
    const res = evaluerPreuveDoc(preuveDefi, m1Reponses);
    setM1Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(1.5, essaisRates) : res.score;
    setPointsSession((p) => Number((p + pts).toFixed(2)));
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
    setPointsSession((p) => Number((p + pts).toFixed(2)));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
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
    setPointsSession((p) => Number((p + pts).toFixed(2)));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
      setMasteredIds((prev) => (prev.includes(step2DefiSrc.id) ? prev : [...prev, step2DefiSrc.id]));
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: step2DefiSrc.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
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

  const m1Ready = m1Reponses.every((r) => r !== null);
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
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m1Ready}
      onClick={validerM1}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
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
      <div className="space-y-3 pb-28 pt-1">
        {intro ? (
          <section data-testid="stylo-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              اربط واستدلّ في 3 دقائق
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أثبتها من الوثيقة: ظلّل الدليل الدقيق داخل (أ) أو (ب) (من كلمة إلى 6 كلمات).</li>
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
                          : 'عَين المصحّح'
                    }`}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  open={dossierOpen}
                  onOpenChange={setDossierOpen}
                  defaultTab={dossierTab}
                  hasBadge={step1VerifiedAnswers.length > 0}
                  sanadText={stepKind === 'm1' ? preuveDefi.probleme : step2DefiSrc.probleme}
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
                <EtapePreuveDoc
                  defi={preuveDefi}
                  reponses={m1Reponses}
                  onChangeReponses={setM1Reponses}
                  resultat={m1Resultat}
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
            )}

            {stepKind === 'm2' && (
              <EtapeEquationRaisonnement
                eq={eq}
                picks={m2Picks}
                ouverte={m2Ouverte}
                onChangeOuverte={setM2Ouverte}
                onPick={(etape, idx) => {
                  setM2Picks((prev) => prev.map((c, i) => (i === etape ? idx : c)));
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
                  onChoisirNote={(n) => setM3Note(n)}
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
```

## src/components/methodologie/ModuleTexteEtSchema.tsx

```tsx
// Station 04 — المخطّط التحصيلي ⇄ النصّ العلمي 5/5 (Path B : 1 sujet · 2 étapes · 3 min)
//   - Parcours standard (!customDefis?.length) : Étape 1 = EtapeSchemaBilan (2.00 + 0.50 titre = 2.50 ن) → Étape 2 = EtapeTexteScientifique (2.50 ن) = 5.00 ن
//   - Mode banque (customDefis?.length) : conserve le moteur existant DefiTexteSchemaV2 (avec vrai unitId corrigé)
//   - Zéro revanche forcée bloquante : erreur journalisée discrètement dans errorSrs + errorLog, navigation toujours libre
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import {
  DEFIS_TEXTE_SCHEMA_V2,
  buildApercuTexte,
  evaluerCorrecteur,
  evaluerDefiTexte,
  type ResultatCorrecteur,
  type ResultatDefiTexte,
  type DefiTexteSchemaV2,
} from '../../data/methodologie/academie8Min';
import { DEFIS_SYNTHESE } from '../../data/methodologie/syntheseDefis';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerEtapeTexteSchema,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  statutStationHonnnete,
  type EtatRevanche,
} from './MethodoSessionEngine';
import {
  BandeauInstruction,
  BandeauRevanche,
  BoutonAideStation,
  CarteTransfert,
  EncartAmbreRevanche,
  IndiceDefi1,
} from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  evaluerSchemaBilan,
  evaluerTexteScientifique,
  type DefiSynthese,
  type ResultatSchemaBilan,
  type ResultatTexteScientifique,
  type SchemaSlotId,
  type TexteBlankId,
  type TitreSlotId,
} from './syntheseEngine';
import EtapeSchemaBilan from './EtapeSchemaBilan';
import EtapeTexteScientifique from './EtapeTexteScientifique';
import DossierExerciceDrawer from './DossierExerciceDrawer';

export interface ModuleTexteEtSchemaProps {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  ongletInitial?: 'texte' | 'schema';
  customDefis?: readonly DefiTexteSchemaV2[];
  learnedUnitIds?: readonly string[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

const EMPTY_SCHEMA_SLOTS: Record<SchemaSlotId, string | null> = {
  s1: null,
  s2: null,
  s3: null,
  s4: null,
};

const EMPTY_TITRE_SLOTS: Record<TitreSlotId, string | null> = {
  t1: null,
  t2: null,
  t3: null,
};

const EMPTY_TEXTE_BLANKS: Record<TexteBlankId, string | null> = {
  t1: null,
  t2: null,
  t3: null,
  t4: null,
};

export default function ModuleTexteEtSchema(props: ModuleTexteEtSchemaProps) {
  if (props.customDefis && props.customDefis.length > 0) {
    return <LegacyModuleTexteEtSchema {...props} />;
  }
  return <SynthesePathB {...props} />;
}

// ═══════════════════════════════════════════════════════════════════════════
// Parcours standard Path B — المخطّط التحصيلي (2.00 ن) → النصّ العلمي (3.00 ن) = 5.00 ن
// ═══════════════════════════════════════════════════════════════════════════

function SynthesePathB({
  onQuitter,
  onTerminer,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  learnedUnitIds,
  skipIntro,
}: ModuleTexteEtSchemaProps) {
  const [intro, setIntro] = useState(!skipIntro);

  const defi: DefiSynthese = useMemo(() => {
    const units = learnedUnitIds?.length
      ? [...learnedUnitIds]
      : ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];
    const picked = pickRotatedChallenges({
      pool: DEFIS_SYNTHESE.map((d) => ({ ...d, id: d.id, unitId: d.unitId })),
      learnedUnitIds: units,
      count: 1,
      history: chargerRotation().synthese ?? null,
    });
    return picked[0] ?? DEFIS_SYNTHESE[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [step, setStep] = useState<1 | 2>(1);
  const [schemaPlacements, setSchemaPlacements] =
    useState<Record<SchemaSlotId, string | null>>(EMPTY_SCHEMA_SLOTS);
  const [titrePlacements, setTitrePlacements] =
    useState<Record<TitreSlotId, string | null>>(EMPTY_TITRE_SLOTS);
  const [schemaRes, setSchemaRes] = useState<ResultatSchemaBilan | null>(null);

  const [problemeIdx, setProblemeIdx] = useState<number | null>(null);
  const [textePlacements, setTextePlacements] =
    useState<Record<TexteBlankId, string | null>>(EMPTY_TEXTE_BLANKS);
  const [texteRes, setTexteRes] = useState<ResultatTexteScientifique | null>(null);

  const [validee, setValidee] = useState(false);
  const [pointsSession, setPointsSession] = useState(0);
  const [hadError, setHadError] = useState(false);
  const [termine, setTermine] = useState(false);

  const correctedSchemaPlacements = useMemo(() => {
    const out: Record<SchemaSlotId, string | null> = { s1: null, s2: null, s3: null, s4: null };
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') out[n.slotId] = n.expectedChipId;
      }
    }
    return out;
  }, [defi]);

  function logErreur(suffix: string, titre: string, detail: string) {
    enregistrerErreurMethodo({
      id: `methodo-synthese-${suffix}-${defi.id}`,
      uniteId: defi.unitId,
      competence: 'texte',
      sourceId: `synthese:${suffix}:${defi.id}`,
      titre,
      detail,
    });
    try {
      recordMistake({
        id: `station:texte_schema:${suffix}:${defi.id}`,
        source: 'station',
        unitId: defi.unitId,
        titleAr: titre,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: defi.regleOr,
        questionPromptAr: 'ما ترتيب بنية النصّ العلمي 5/5 الصحيح؟',
        options: ['مقدّمة بمشكل ← عرض منظّم ← خاتمة', 'خاتمة ← عرض ← مقدّمة بلا مشكل'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function validerStep1() {
    if (validee) return;
    const res = evaluerSchemaBilan(defi, schemaPlacements, titrePlacements);
    setSchemaRes(res);
    setValidee(true);
    setPointsSession((p) => Number((p + res.score).toFixed(2)));
    if (res.ok) {
      sonJuste();
      trackBetaEvent(
        'station_step_result',
        { stationId: 'texte_schema', challengeId: `${defi.id}:schema`, score: res.score, maxScore: 2.5, passedFirstTry: true, wentToRevenge: false, durationSec: 0 },
        'texte_schema',
      );
    } else {
      sonFaux();
      setHadError(true);
      const errParts = res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr);
      if (res.titreResultat && !res.titreResultat.ok) errParts.push(res.titreResultat.diagnosticAr);
      logErreur(
        'schema',
        `مخطّط تحصيلي ناقص (${defi.uniteLabel})`,
        errParts.join(' '),
      );
    }
  }

  function validerStep2() {
    if (validee || problemeIdx === null) return;
    const res = evaluerTexteScientifique(defi, problemeIdx, textePlacements);
    setTexteRes(res);
    setValidee(true);
    setPointsSession((p) => Number((p + res.score).toFixed(2)));
    const total = Number(((schemaRes?.score ?? 0) + res.score).toFixed(2));
    enregistrerEtapeTexteSchema(defi.id, total);
    try {
      appliquerRotationResult(
        chargerRotation(),
        'synthese',
        [defi.id],
        res.ok && Boolean(schemaRes?.ok) ? [defi.id] : [],
      );
    } catch {
      /* rotation best-effort */
    }
    if (res.ok) {
      sonJuste();
      trackBetaEvent(
        'station_step_result',
        { stationId: 'texte_schema', challengeId: `${defi.id}:texte`, score: res.score, maxScore: 2.5, passedFirstTry: true, wentToRevenge: false, durationSec: 0 },
        'texte_schema',
      );
    } else {
      sonFaux();
      setHadError(true);
      logErreur(
        'texte',
        `نصّ علمي ناقص (${defi.uniteLabel})`,
        [res.problemeFeedbackAr, ...res.detailsBlanks.filter((d) => !d.ok).map((d) => d.diagnosticAr)].join(' '),
      );
    }
  }

  function suivant() {
    sonClic();
    if (step === 1) {
      setStep(2);
      setValidee(false);
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('texte_schema', Math.round((pointsSession / 5) * 100));
    setTermine(true);
    onTerminer?.(schemaRes?.ok && texteRes?.ok ? [defi.id] : []);
  }

  if (termine) {
    return (
      <FocusShell
        titre="النصّ العلمي والمخطّط"
        progression={{ actuel: 2, total: 2, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-texte-schema-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {hadError ? 'أُكملت — سُجّلت أخطاؤك للمراجعة الهادئة' : 'أُتقنت من المحاولة الأولى'}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            {defi.regleOr}
          </p>
          <p className="text-sm font-black text-[var(--studio-ink)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / 5.00`}</BdiLtr> ن
          </p>
          {onOuvrirBac2026 && (
            <button
              type="button"
              data-testid="ts-bac2026-btn"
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
          {!onOuvrirBac2026 && onOuvrirGps && (
            <button
              type="button"
              data-testid="ts-open-gps-btn"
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

  const schemaReady =
    Object.values(schemaPlacements).every((v) => v !== null) &&
    Object.values(titrePlacements).every((v) => v !== null);
  const texteReady = problemeIdx !== null && Object.values(textePlacements).every((v) => v !== null);

  const footer = validee ? (
    <button
      type="button"
      data-testid="synthese-next-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{step === 1 ? 'الخطوة التالية' : 'عرض النتيجة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : step === 1 ? (
    <button
      type="button"
      data-testid="synthese-validate-btn"
      disabled={!schemaReady}
      onClick={validerStep1}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="synthese-validate-btn"
      disabled={!texteReady}
      onClick={validerStep2}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell
      titre="النصّ العلمي والمخطّط"
      progression={{ actuel: step, total: 2 }}
      onQuitter={onQuitter}
      footerAction={intro ? null : footer}
      testId="module-texte-schema"
    >
      <div className="space-y-3 pb-28 pt-1">
        {intro ? (
          <section data-testid="synthese-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              من المخطّط التحصيلي إلى النصّ العلمي <BdiLtr>5/5</BdiLtr>
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أكمل 4 خانات مفتاحية في مخطّط بكالوريا حقيقي (مساران أو حجرتان).</li>
              <li>② حوّل نفس المخطّط مباشرةً إلى نصّ علمي <BdiLtr>5/5</BdiLtr> بوضع المشكل والمصطلحات المفتاحية.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="synthese-ecran-zero-start-btn"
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
                {step === 1 ? 'الخطوة 1 من 2 · المخطّط التحصيلي' : 'الخطوة 2 من 2 · النصّ العلمي 5/5'}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  defaultTab={step === 2 ? 'docs' : 'sanad'}
                  hasBadge={step === 2}
                  sanadText={`${defi.texte.introDebut}\n${defi.texte.consigneCourte}`}
                  customVisualTitle={step === 2 ? `المخطّط التصحيحي الرسمي (${defi.schema.titreScientifique})` : undefined}
                  customVisualNode={
                    step === 2 ? (
                      <EtapeSchemaBilan
                        defi={defi}
                        placements={correctedSchemaPlacements}
                        onChangePlacements={() => {}}
                        resultat={null}
                        readOnly
                      />
                    ) : undefined
                  }
                  reponsesValidees={
                    step === 2
                      ? [{ titre: 'العنوان العلمي للمخطّط', texte: defi.schema.titreScientifique }]
                      : []
                  }
                  reponsesTitre="مرجع الخطوة 1 الرسمي"
                />
                <BoutonAideStation
                  onOuvrirGps={onOuvrirGps}
                  onOuvrirCarnet={onOuvrirCarnet}
                  onRappelRegle={() => setIntro(true)}
                />
              </div>
            </div>

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
              {defi.uniteLabel}
            </span>

            {step === 1 ? (
              <>
                <EtapeSchemaBilan
                  defi={defi}
                  placements={schemaPlacements}
                  onChangePlacements={setSchemaPlacements}
                  titrePlacements={titrePlacements}
                  onChangeTitrePlacements={setTitrePlacements}
                  resultat={schemaRes}
                />
                {validee && schemaRes && !schemaRes.ok && (
                  <button
                    type="button"
                    data-testid="synthese-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setPointsSession((p) => Number(Math.max(0, p - schemaRes.score).toFixed(2)));
                      setSchemaRes(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            ) : (
              <>
                <EtapeTexteScientifique
                  defi={defi}
                  schemaPlacements={schemaPlacements}
                  problemeIdx={problemeIdx}
                  onChangeProblemeIdx={setProblemeIdx}
                  placements={textePlacements}
                  onChangePlacements={setTextePlacements}
                  resultat={texteRes}
                />
                {validee && texteRes && !texteRes.ok && (
                  <button
                    type="button"
                    data-testid="synthese-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setPointsSession((p) => Number(Math.max(0, p - texteRes.score).toFixed(2)));
                      setTexteRes(null);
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

// ═══════════════════════════════════════════════════════════════════════════
// Mode banque préservé (19 défis DefiTexteSchemaV2) + vrai unitId corrigé
// ═══════════════════════════════════════════════════════════════════════════

function LegacyModuleTexteEtSchema({
  onQuitter,
  onTerminer,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  customDefis,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: ModuleTexteEtSchemaProps) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [ouverte, setOuverte] = useState<1 | 2 | 3>(1);
  const [choix, setChoix] = useState<(number | null)[]>([null, null, null]);
  const [segmentsChoisis, setSegmentsChoisis] = useState<string[]>([]);
  const [declareParfaite, setDeclareParfaite] = useState(false);
  const [noteChoisie, setNoteChoisie] = useState<number | null>(null);
  const [resultat, setResultat] = useState<ResultatDefiTexte | null>(null);
  const [resultatCorr, setResultatCorr] = useState<ResultatCorrecteur | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [bonusOuvert, setBonusOuvert] = useState(false);
  const [bonusCases, setBonusCases] = useState<boolean[]>([false, false, false]);
  const [bonusRevele, setBonusRevele] = useState(false);
  const [termine, setTermine] = useState(false);

  const defis = customDefis?.length ? customDefis : DEFIS_TEXTE_SCHEMA_V2;
  const defi = defis[index] ?? defis[0];
  const defiUnitId = defi.unitId ?? 'u1';
  const estCorrecteur = defi.type === 'correcteur';
  const apercu = useMemo(() => buildApercuTexte(defi, choix), [defi, choix]);
  const toutChoisi = estCorrecteur ? noteChoisie !== null : choix.every((c) => c !== null);
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  function choisir(etape: number, idx: number) {
    sonClic();
    setChoix((prev) => prev.map((c, i) => (i === etape ? idx : c)));
    setResultat(null);
    setFeedbackErr(null);
    if (etape === 0) setOuverte(2);
    else if (etape === 1) setOuverte(3);
  }

  function resetDefi() {
    setChoix([null, null, null]);
    setSegmentsChoisis([]);
    setDeclareParfaite(false);
    setNoteChoisie(null);
    setOuverte(1);
    setResultat(null);
    setResultatCorr(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function valider() {
    if (validee) return;
    if (estCorrecteur) {
      if (noteChoisie === null) return;
      const res = evaluerCorrecteur(defi, segmentsChoisis, noteChoisie, declareParfaite);
      setResultatCorr(res);
      if (res.ok) {
        sonJuste();
        const pts = calculerPointsEssai(2.0, essaisRates);
        setPointsActuel(pts);
        if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
        setValidee(true);
        setFeedbackErr(null);
        enregistrerEtapeTexteSchema(defi.id, pts);
        setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
        onCustomDefiComplete?.(defi.id);
        trackBetaEvent('station_step_result', { stationId: 'texte_schema', challengeId: defi.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'texte_schema');
        if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
        return;
      }
      sonFaux();
      setEssaisRates((n) => n + 1);
      setAideUtilisee(true);
      if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
      const msg = res.fautesManquees.length > 0
        ? 'فاتتك قطعة تُنقِص العلامة — أعد قراءة النسخة مقطعًا مقطعًا بعين المصحّح.'
        : res.fauxPositifs.length > 0
          ? 'اخترتَ مقطعًا سليمًا: لا تخترع خطأً، والورقة فيها أخطاء محدّدة فقط.'
          : `علامتك ${noteChoisie.toFixed(2)} مقابل الرسمية ${res.noteReelle.toFixed(2)} — راجع التفصيل أدناه.`;
      setFeedbackErr(msg);
      enregistrerErreurMethodo({
        id: `methodo-correcteur-${defi.id}`,
        uniteId: defiUnitId,
        competence: 'documents',
        sourceId: `correcteur:${defi.id}`,
        titre: `عين المصحّح (${defi.uniteLabel})`,
        detail: res.explications.join(' '),
      });
      try {
        recordMistake({
          id: `station:texte_schema:${defi.id}`,
          source: 'station',
          unitId: defiUnitId,
          titleAr: `عين المصحّح (${defi.uniteLabel})`,
          mistakeSummaryAr: (res.explications[0] ?? msg).slice(0, 120),
          correctRuleAr: 'عيّن المصحّح يقرأ مقطعًا مقطعًا: خطأ محدّد فقط، بلا اختراع أخطاء.',
          questionPromptAr: 'كيف يتصرّف عين المصحّح مع مقطع سليم؟',
          options: ['لا يخترع خطأً غير موجود', 'يضيف خطأً لينقّص العلامة'],
          correctIndex: 0,
        });
      } catch { /* SRS best-effort */ }
      return;
    }

    const res = evaluerDefiTexte(defi, choix);
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(res.max, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerEtapeTexteSchema(defi.id, pts);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      onCustomDefiComplete?.(defi.id);
      if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(res.erreursPrecises[0] ?? 'راجع القطعة المضيّئة في ورقتك ثمّ أعد التحقّق.');
    enregistrerErreurMethodo({
      id: `methodo-texte-${defi.id}`,
      uniteId: defiUnitId,
      competence: 'texte',
      sourceId: `texte:${defi.id}`,
      titre: `نصّ علمي/مخطّط ناقص (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:texte_schema:${defi.id}`,
        source: 'station',
        unitId: defiUnitId,
        titleAr: `نصّ علمي/مخطّط ناقص (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'بنية النص العلمي ناقصة.').slice(0, 120),
        correctRuleAr: 'النص العلمي: مقدمة بمشكل ← عرض منظّم ← خاتمة تجيب عن المشكل.',
        questionPromptAr: 'ما ترتيب بنية النص العلمي الصحيح؟',
        options: ['مقدمة ← عرض ← خاتمة', 'خاتمة ← مقدمة ← عرض'],
        correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(r, defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    if (estCorrecteur) {
      const faults = (defi.segmentsCopie ?? []).filter((s) => s.cout > 0).map((s) => s.id);
      setDeclareParfaite(false);
      setSegmentsChoisis(faults);
      setNoteChoisie(1.0);
      setResultatCorr(evaluerCorrecteur(defi, faults, 1.0, false));
    } else {
      const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
      setChoix(bons);
      setResultat(evaluerDefiTexte(defi, bons));
    }
    setValidee(true);
    if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revancheEtat.file;
      if (restants.length > 0) {
        const ni = defis.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      setBonusOuvert(true);
      resetDefi();
      return;
    }
    if (index < defis.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (revancheEtat.file.length > 0) {
      const ni = defis.findIndex((d) => d.id === revancheEtat.file[0]);
      if (ni >= 0) setIndex(ni);
      setEnRevanche(true);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    setBonusOuvert(true);
    resetDefi();
  }

  if (termine) {
    return (
      <FocusShell titre="النصّ العلمي، المخطّط وعين المصحّح" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onExitCustom ?? onQuitter} testId="module-texte-schema-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut}</p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{pointsSession.toFixed(2)}</BdiLtr> ن</p>
          {onOuvrirBac2026 && (
            <button type="button" data-testid="ts-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {!onOuvrirBac2026 && onOuvrirGps && (
            <button type="button" data-testid="ts-open-gps-btn" onClick={() => { sonClic(); onOuvrirGps(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = bonusOuvert ? (
    bonusRevele ? (
      <button type="button" data-testid="ts-bonus-finish-btn" onClick={() => { sonApplaudissement(); cloreErreursSiStationReussie('texte_schema', 100); setTermine(true); onTerminer?.(masteredIds); onExitCustom?.(); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>إنهاء المحطّة</span><span aria-hidden="true">←</span>
      </button>
    ) : (
      <button type="button" data-testid="ts-bonus-reveal-btn" onClick={() => { sonClic(); setBonusRevele(true); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>أرني شبكة التنقيط</span>
      </button>
    )
  ) : validee ? (
    <button type="button" data-testid="ts-next-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < defis.length - 1 ? 'التحدّي التالي' : revancheEtat.file.length > 0 ? 'ابدأ جولة الثأر' : 'إلى تمرين الورقة والقلم'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="ts-compare-btn" disabled={!toutChoisi} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>{estCorrecteur ? 'قارن مع المصحّح الرسمي' : 'تحقّق'}</span>
    </button>
  );

  const instruction = defi.type === 'correcteur'
    ? '① المس المقاطع الخاطئة ثمّ قدّر النقطة واضغط «قارن مع المصحّح الرسمي»'
    : ouverte === 1
      ? `① ${defi.etapes[0].titre.replace('① ', '')}`
      : ouverte === 2
        ? `② ${defi.etapes[1].titre.replace('② ', '')}`
        : '③ اختر ثم اضغط تحقّق بعد قراءة ورقتك';

  return (
    <FocusShell titre="النصّ العلمي، المخطّط وعين المصحّح" progression={{ actuel: bonusOuvert ? defis.length : index + 1, total: defis.length }} onQuitter={onExitCustom ?? onQuitter} footerAction={intro ? null : footer} testId="module-texte-schema">
      <div className="space-y-3.5 pb-28 pt-1">
        {intro ? (
          <section data-testid="ts-ecran-zero" className="studio-card studio-enter space-y-3 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>1) النصّ العلمي (5 ن): مقدّمة تنتهي بسؤال مشكل (؟) ← عرض يوظّف معطيات التمرين ← خاتمة.</li>
              <li>2) المخطّط التحصيلي (2 ن): إطارات نصّية + أسهم سببية + عمودان (شاهد | حالة) + عنوان مؤطّر (بلا رسم تشريحي).</li>
              <li>3) عين المصحّح: راجع ورقتك بحثًا عن المعلومة العلمية الناقصة أو المشكل المفقود.</li>
            </ul>
            <button type="button" onClick={() => { sonClic(); setIntro(false); }} data-testid="ts-ecran-zero-start-btn" className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
              <span>فهمت الطريقة — ابدأ</span><span aria-hidden="true">←</span>
            </button>
          </section>
        ) : bonusOuvert ? (
          <section data-testid="ts-bonus-card" className="studio-card studio-enter space-y-3 p-4">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">✍️ تمرين الورقة والقلم (60 ثا)</p>
            <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">اكتب على ورقتك مقدّمة + مشكلًا علميًا لآلية تركيب البروتين في سطرين فقط، ثمّ افتح شبكة التنقيط.</p>
            <div className="space-y-1.5">
              {['تمهيد موجز من سطرين', 'سؤال مفتوح ينتهي بـ ؟', 'لم أكشف الإجابة داخل المقدّمة'].map((label, i) => {
                const checked = bonusCases[i];
                return (
                  <button
                    key={label}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    data-testid={`ts-bonus-case-${i}`}
                    onClick={() => { sonClic(); setBonusCases((p) => p.map((v, j) => (j === i ? !v : v))); }}
                    className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs font-extrabold ${
                      checked ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-1 ring-[var(--studio-emerald)]/25' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                    }`}
                  >
                    <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${checked ? 'border-[#047857] bg-[#047857] text-white' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'}`}>
                      {checked ? '✓' : ''}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {bonusRevele && (
              <CarteTransfert
                copie="مقدّمة من سطرين تنتهي بسؤال مشكل مفتوح (؟) دون كشف الإجابة ← عرض ← خاتمة."
                regleOr="المقدّمة: تمهيد + سؤال مشكل (؟) — لا تكشف الحلّ داخلها."
              />
            )}
          </section>
        ) : (
          <>
            <div className="space-y-2" data-testid="methodo-station-header">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                  تحدّي <BdiLtr>{`${index + 1} / ${defis.length}`}</BdiLtr> · خذ وقتك في التفكير
                </p>
                <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            <BandeauInstruction texte={instruction} />
            <IndiceDefi1
              visible={index === 0 && !enRevanche}
              texte="ابنِ النصّ العلمي جزءًا بجزء (مقدّمة ← عرض ← خاتمة)، ثمّ اقرأ نصّك كاملًا قبل الضغط على «تحقّق»."
            />
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            <p data-testid="ts-requis" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
              المطلوب: <ScientificText text={defi.requis} />
            </p>

            {defi.type === 'schema' && <SchemaApercu choix={choix} />}

            {estCorrecteur ? (
              <CorrecteurDefi
                defi={defi}
                segmentsChoisis={segmentsChoisis}
                setSegmentsChoisis={(v) => { setSegmentsChoisis(v); setDeclareParfaite(false); setResultatCorr(null); setFeedbackErr(null); }}
                declareParfaite={declareParfaite}
                setDeclareParfaite={(v) => { setDeclareParfaite(v); if (v) setSegmentsChoisis([]); setResultatCorr(null); setFeedbackErr(null); }}
                noteChoisie={noteChoisie}
                setNoteChoisie={(v) => { setNoteChoisie(v); setResultatCorr(null); setFeedbackErr(null); }}
                disabled={validee}
              />
            ) : (
              <>
                {defi.etapes.map((etape, i) => {
                  const done = choix[i] !== null;
                  const verrouillee = i > 0 && choix[i - 1] === null;
                  if (verrouillee) return null;
                  if (done && ouverte !== i + 1) {
                    return (
                      <LigneEtape
                        key={etape.titre}
                        testId={`ts-etape${i + 1}-resume`}
                        texte={`${etape.titre}: ${etape.choix[choix[i] ?? 0].texte}`}
                        onEdit={() => { sonClic(); setOuverte((i + 1) as 1 | 2 | 3); }}
                      />
                    );
                  }
                  return (
                    <section key={etape.titre} data-testid={`ts-etape${i + 1}`} className="studio-card studio-enter space-y-2.5 p-4">
                      <p className="text-xs font-black text-[var(--studio-emerald)]">{etape.titre} (<BdiLtr>{`+${etape.points.toFixed(2)}`}</BdiLtr> ن)</p>
                      <p className="text-xs font-extrabold text-[var(--studio-ink)]">{etape.question}</p>
                      <div className="space-y-1.5" role="radiogroup" aria-label={etape.titre}>
                        {etape.choix.map((c, ci) => {
                          const sel = choix[i] === ci;
                          return (
                            <button
                              key={c.texte}
                              type="button"
                              role="radio"
                              aria-checked={sel}
                              data-testid={`ts-choix-${i}-${ci}`}
                              disabled={validee}
                              onClick={() => choisir(i, ci)}
                              className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition active:scale-[0.99] ${
                                sel
                                  ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]'
                                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-brass)]'
                              }`}
                            >
                              <ScientificText text={c.texte} />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
                {toutChoisi && (
                  <p data-testid="ts-preview" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                    {apercu}
                  </p>
                )}
              </>
            )}

            {resultat && (
              <section data-testid="ts-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="font-black">نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.max.toFixed(2)}`}</BdiLtr></p>
                {resultat.details.map((d) => (
                  <p key={d.etape}>{d.etape} (<BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن): {d.message}</p>
                ))}
              </section>
            )}

            {resultatCorr && (
              <section data-testid="ts-grade-result" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span>نقطتك: <BdiLtr>{noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}</BdiLtr></span>
                  <span>الرسمية: <BdiLtr>{`${resultatCorr.noteReelle.toFixed(2)} / 2`}</BdiLtr></span>
                </p>
                {resultatCorr.explications.map((e, i) => <p key={i}>{e}</p>)}
                {resultatCorr.ok && <p className="font-extrabold text-[var(--studio-success-ink)]">✓ مطابقة للمصحّح الرسمي</p>}
              </section>
            )}

            {feedbackErr && !validee && <EncartAmbreRevanche texte={feedbackErr} testId="ts-feedback-error" onCompris={() => setFeedbackErr(null)} />}

            {validee && !estCorrecteur && (
              <CarteTransfert
                titre="✍️ هكذا تضمن العلامة الكاملة في ورقة الباك"
                copie={apercu.replace(/^✍️ [^:]+: /, '')}
                regleOr={defi.regleOr}
                action={<p data-testid="ts-copy-complete" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`${pointsActuel.toFixed(2)}`}</BdiLtr> ن</p>}
              />
            )}
            {validee && estCorrecteur && (
              <CarteTransfert
                titre="✍️ هكذا تضمن 2/2 في ورقة الباك"
                copie={defi.segmentsCopie?.map((s) => s.texte).join(' ') ?? ''}
                regleOr={defi.regleOr}
                action={<p data-testid="ts-copy-complete" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`${pointsActuel.toFixed(2)} / 2.00`}</BdiLtr> ن</p>}
              />
            )}

            {!validee && enRevanche && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">أرني الصياغة الكاملة (محاولة أخيرة)</button>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}

function LigneEtape({ testId, texte, onEdit }: { testId: string; texte: string; onEdit: () => void }) {
  return (
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}

function SchemaApercu({ choix }: { choix: (number | null)[] }) {
  return (
    <div data-testid="ts-schema-apercu" className="grid grid-cols-2 gap-2">
      <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 text-center">
        <p className="text-[11px] font-black text-[var(--studio-emerald)]">الشاهد</p>
        <BoiteSchema>ارتباط QB بـ D1</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>نقل e⁻ ← إنتاج <BdiLtr>ATP</BdiLtr> و<BdiLtr>NADPH, H⁺</BdiLtr></BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>استمرار حلقة كالفن والنموّ</BoiteSchema>
      </div>
      <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 text-center">
        <p className="text-[11px] font-black text-rose-700 dark:text-rose-300">مع الأترازين</p>
        <BoiteSchema>تثبّت الأترازين في موقع QB</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema fort>{choix[1] !== null ? '✓ أُكمل' : '[ ؟ ]'}</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>توقّف حلقة كالفن وموت العشب</BoiteSchema>
      </div>
    </div>
  );
}

function BoiteSchema({ children, fort }: { children: React.ReactNode; fort?: boolean }) {
  return (
    <div className={`rounded-lg border px-2 py-2 text-[11px] font-bold leading-relaxed ${fort ? 'border-dashed border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'}`}>
      {children}
    </div>
  );
}

function Fleche({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-sm font-black text-[var(--studio-ink-muted)]" aria-hidden="true">{children}</p>;
}

function CorrecteurDefi({
  defi,
  segmentsChoisis,
  setSegmentsChoisis,
  declareParfaite,
  setDeclareParfaite,
  noteChoisie,
  setNoteChoisie,
  disabled,
}: {
  defi: DefiTexteSchemaV2;
  segmentsChoisis: string[];
  setSegmentsChoisis: (v: string[]) => void;
  declareParfaite: boolean;
  setDeclareParfaite: (v: boolean) => void;
  noteChoisie: number | null;
  setNoteChoisie: (v: number) => void;
  disabled?: boolean;
}) {
  const segs = defi.segmentsCopie ?? [];
  const notes = defi.notesProposees ?? [0.5, 1.0, 1.5, 2.0];
  return (
    <section data-testid="ts-correcteur" className="studio-card studio-enter space-y-2.5 p-4">
      <p className="text-xs font-black text-[var(--studio-emerald)]">① افتح عين المصحّح — المس كلّ مقطع خاطئ أو ناقص</p>
      <div className="space-y-1.5" data-testid="ts-segments">
        {segs.map((seg) => {
          const sel = segmentsChoisis.includes(seg.id) && !declareParfaite;
          return (
            <button
              key={seg.id}
              type="button"
              role="checkbox"
              aria-checked={sel}
              data-testid={`ts-seg-${seg.id}`}
              disabled={disabled || declareParfaite}
              onClick={() => setSegmentsChoisis(sel ? segmentsChoisis.filter((x) => x !== seg.id) : [...segmentsChoisis, seg.id])}
              className={`min-h-[48px] w-full rounded-lg border px-3 py-2 text-right text-xs font-bold leading-relaxed transition active:scale-[0.99] ${
                sel
                  ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
              }`}
            >
              <ScientificText text={seg.texte} />
            </button>
          );
        })}
      </div>
      <button
        type="button"
        role="checkbox"
        aria-checked={declareParfaite}
        data-testid="ts-perfaite-btn"
        disabled={disabled}
        onClick={() => setDeclareParfaite(!declareParfaite)}
        className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold ${
          declareParfaite ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
        }`}
      >
        الورقة سليمة تمامًا (<BdiLtr>2/2</BdiLtr>)
      </button>

      <p className="pt-1 text-xs font-black text-[var(--studio-emerald)]">② قدّر نقطة المصحّح الرسمي</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="نقطة المصحّح">
        {notes.map((n) => {
          const sel = noteChoisie === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={sel}
              data-testid={`ts-note-${n}`}
              disabled={disabled}
              onClick={() => { sonClic(); setNoteChoisie(n); }}
              className={`min-h-[48px] min-w-[64px] rounded-full border px-3 text-sm font-black ${
                sel ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
              }`}
            >
              <BdiLtr>{`${n.toFixed(2)} / 2`}</BdiLtr>
            </button>
          );
        })}
      </div>
    </section>
  );
}
```

## src/components/methodologie/ProgressUnitsPicker.tsx

```tsx
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  chargerClassProgress,
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  sauvegarderClassProgress,
  sortUnitIds,
  unitLabel,
  UNIT_ORDER,
} from '../../utils/learnedUnits';

interface Props {
  onApplique?: (learnedUnitIds: string[]) => void;
}

export default function ProgressUnitsPicker({ onApplique }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [effective, setEffective] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [mode, setMode] = useState<'up_to' | 'custom'>('up_to');
  const [maxUnit, setMaxUnit] = useState<number>(() => {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride && saved.mode === 'up_to') return saved.maxUnitNumber;
    const eff = getEffectiveLearnedUnits();
    const nums = eff.map((u) => UNIT_ORDER.indexOf(u) + 1).filter((n) => n > 0);
    return nums.length > 0 ? Math.max(...nums) : 3;
  });
  const [customIds, setCustomIds] = useState<string[]>(() => getEffectiveLearnedUnits());

  const label = useMemo(() => formatLearnedLabel(effective), [effective]);
  const previewIds = mode === 'up_to' ? UNIT_ORDER.slice(0, maxUnit) : sortUnitIds(customIds);

  function ouvrir() {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride) {
      setMode(saved.mode);
      setMaxUnit(saved.maxUnitNumber);
      if (saved.customUnitIds) setCustomIds(saved.customUnitIds);
    }
    setOuvert(true);
  }

  function toggleCustom(unitId: string) {
    setCustomIds((prev) => (prev.includes(unitId) ? prev.filter((u) => u !== unitId) : sortUnitIds([...prev, unitId])));
  }

  function appliquer() {
    const idsToSave = mode === 'custom' ? sortUnitIds(customIds) : UNIT_ORDER.slice(0, maxUnit);
    if (idsToSave.length === 0) return;
    sauvegarderClassProgress({
      mode,
      maxUnitNumber: maxUnit,
      customUnitIds: mode === 'custom' ? idsToSave : undefined,
      hasManualOverride: true,
    });
    const eff = getEffectiveLearnedUnits();
    setEffective(eff);
    onApplique?.(eff);
    setOuvert(false);
  }

  return (
    <>
      <button
        type="button"
        data-testid="progress-units-pill"
        onClick={ouvrir}
        className="inline-flex min-h-[36px] max-w-full items-center gap-1.5 truncate rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1 text-[11px] font-extrabold text-[var(--studio-ink)]"
      >
        <span className="truncate">الوحدات المفعّلة: {label}</span>
        <span className="shrink-0 text-[var(--studio-emerald)]">· تعديل</span>
      </button>

      {ouvert && (
        <div className="fixed inset-0 z-[85] overflow-y-auto bg-black/45" dir="rtl" role="dialog" aria-modal="true" aria-label="أين وصلتَ في القسم؟">
          <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-end px-4 py-5 sm:justify-center">
            <div className="studio-card space-y-4 p-4 sm:p-5" data-testid="progress-units-sheet">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">أين وصلتَ في القسم؟</h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">
                    نختبرك فقط في الوحدات التي درستها (تُضاف وحدات مساري تلقائيًا).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOuvert(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="الوحدات">
                {UNIT_ORDER.map((unitId, idx) => {
                  const n = idx + 1;
                  const actif = previewIds.includes(unitId);
                  return (
                    <button
                      key={unitId}
                      type="button"
                      role={mode === 'up_to' ? 'radio' : 'checkbox'}
                      aria-checked={actif}
                      data-testid={`progress-unit-${unitId}`}
                      onClick={() => {
                        if (mode === 'up_to') setMaxUnit(n);
                        else toggleCustom(unitId);
                      }}
                      className={`min-h-[44px] rounded-xl border px-2 py-2 text-sm font-black transition ${
                        actif
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {unitLabel(unitId)}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {mode === 'up_to' ? `و1 ← و${maxUnit}` : formatLearnedLabel(previewIds)}
                </p>
                {mode === 'up_to' ? (
                  <button
                    type="button"
                    data-testid="progress-custom-toggle"
                    onClick={() => { setMode('custom'); setCustomIds(previewIds); }}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار يدوي لكلّ وحدة
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="progress-upto-toggle"
                    onClick={() => setMode('up_to')}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار «حتى الوحدة»
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="progress-save-btn"
                disabled={previewIds.length === 0}
                onClick={appliquer}
                className="min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white disabled:opacity-45 dark:bg-emerald-600"
              >
                حفظ وتطبيق ←
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

## src/components/methodologie/raisonnementEngine.ts

```ts
// src/components/methodologie/raisonnementEngine.ts
// محرّك نقي للمحطّة 03 «اربط واستدلّ» (Lot S3-A — بعد المراجعة وإعادة المحاذاة).
// يضمّ 3 محرّكات مضادّة للحظّ بلا أي React أو تخزين:
//   M1: «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة لكلّ ادّعاء + صمت تام قبل «تحقّق» (/1.50)
//   M2: «معادلة الاستدلال» (EquationRaisonnement) — 3 أقفال مستقلة 3×3×3 مع خلط حتمي (/2.00)
//   M3: «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) — ورقة تلميذ + تقدير النقطة (/2.00)

import type {
  DefiEnquete,
  EtapeEnquete,
  TypeErreurEnquete,
} from '../../data/methodologie/academie8Min';
import { roundQuarter } from '../../utils/strictOnecScore';
import {
  MAX_HIGHLIGHT_WORDS,
  evaluerSelectionMots,
  normalizeSanadWord,
  normalizeWordSelection,
  tokenizeSanad,
  type SanadToken,
} from './sanadEngine';

export { MAX_HIGHLIGHT_WORDS };

// ═══════════════════════════════════════════════════════════════════════════
// أدوات مساعدة مشتركة (حتمية ونقية)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
  // FNV-1a 32-bit hash for strong avalanche across similar seeds
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h >>>= 0;
    h ^= h << 5;
    h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const PREUVE_STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

function findUniqueSpanInDoc(
  tokens: readonly SanadToken[],
  spanText: string,
  label: string,
): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: spanText فارغ.`);
  }
  const matches: Array<[number, number]> = [];
  for (let i = 0; i <= tokens.length - needle.length; i += 1) {
    let ok = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (normalizeSanadWord(tokens[i + j].clean) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) matches.push([i, i + needle.length - 1]);
  }
  if (matches.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(
      `[buildDefiPreuveDoc] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`,
    );
  }
  return matches[0];
}

// ═══════════════════════════════════════════════════════════════════════════
// M1 — «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة + صمت تام قبل «تحقّق»
// ═══════════════════════════════════════════════════════════════════════════

export type SourcePreuveDoc = 'docA' | 'docB' | 'unproven';

export interface AffirmationPreuveDoc {
  id: string;
  /** Phrase courte d'élève (6–15 mots) à vérifier sur les deux documents bruts */
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : plage inclusive [start, end] dans docA ou docB pour l'effet Rayon X */
  span?: readonly [number, number];
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 indices de mots-noyaux acceptés dans ce span (zéro stopWord, zéro doublon) */
  acceptedWordIndexes?: readonly number[];
  /** Diagnostic ONEC en 1 ligne affiché après validation */
  feedbackAr: string;
}

export interface DefiPreuveDoc {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  probleme: string;
  docA: string; // 18–35 mots naturels
  docB: string; // 18–35 mots naturels
  affirmations: readonly [AffirmationPreuveDoc, AffirmationPreuveDoc, AffirmationPreuveDoc];
  regleOr: string;
  conseilTransfertAr: string;
  /** Path B : تحدّي الاستدلال الموحّد على نفس docA وdocB ليعمل M2 وM3 مباشرةً بلا قراءة مزدوجة. */
  enquete: DefiEnquete;
}

export interface AffirmationPreuveDocDraft {
  id: string;
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : extrait unique littéralement présent dans docA ou docB */
  spanText?: string;
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 mots-noyaux (non stopWords) présents dans spanText */
  acceptedWords?: readonly string[];
  feedbackAr: string;
}

export interface DefiPreuveDocDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  affirmations: readonly [
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
  ];
  regleOr: string;
  conseilTransfertAr: string;
  /** مراحل الاستدلال الثلاث المبنية على نفس docA وdocB (Path B). */
  enqueteEtapes: readonly [EtapeEnquete, EtapeEnquete, EtapeEnquete];
}

/** إيماءة واحدة قبل «تحقّق»: متوافقة مع EtapePreuveDoc الحالي وتدعم wordIndexes (1–6 كلمات). */
export type ReponsePreuveDoc =
  | { source: 'docA' | 'docB'; wordIndex: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

/** إدخال موسّع لمحرّك evaluerPreuveDoc يقبل wordIndex أو wordIndexes (1–6 كلمات). */
export type ReponsePreuveDocInput =
  | { source: 'docA' | 'docB'; wordIndex?: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

export interface SegmentXRayPreuve {
  start: number;
  end: number;
  kind: 'fluff' | 'proof';
  text: string;
  tokens: SanadToken[];
}

export interface DetailAffirmationPreuveDoc {
  id: string;
  ok: boolean;
  points: number;
  max: number;
  sourceAttendue: SourcePreuveDoc;
  diagnosticAr: string;
}

export interface ResultatPreuveDoc {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
  ];
  xrayDocA: SegmentXRayPreuve[];
  xrayDocB: SegmentXRayPreuve[];
}

/**
 * بناء DefiPreuveDoc تلقائيًا دون تخمين أي مؤشّر يدوي،
 * مع خلط حتمي للادّعاءات الثلاثة (seed = draft.id).
 */
export function buildDefiPreuveDoc(draft: DefiPreuveDocDraft): DefiPreuveDoc {
  const tokensA = tokenizeSanad(draft.docA);
  const tokensB = tokenizeSanad(draft.docB);

  if (tokensA.length < 18 || tokensA.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docA يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensA.length}).`,
    );
  }
  if (tokensB.length < 18 || tokensB.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docB يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensB.length}).`,
    );
  }

  const built: AffirmationPreuveDoc[] = draft.affirmations.map((a) => {
    const affTokens = tokenizeSanad(a.texteAr);
    if (affTokens.length < 6 || affTokens.length > 15) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: texteAr يجب أن يحتوي بين 6 و15 كلمة (الحالي: ${affTokens.length}).`,
      );
    }

    if (a.sourceAttendue === 'unproven') {
      if (a.spanText !== undefined || a.acceptedWords !== undefined) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: ادّعاء unproven لا يجب أن يحتوي spanText أو acceptedWords.`,
        );
      }
      return {
        id: a.id,
        texteAr: a.texteAr,
        sourceAttendue: 'unproven',
        feedbackAr: a.feedbackAr,
      };
    }

    if (!a.spanText) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: spanText إلزامي عندما يكون sourceAttendue = ${a.sourceAttendue}.`,
      );
    }
    if (!a.acceptedWords || a.acceptedWords.length < 2) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: يجب تحديد كلمتين محوريتين على الأقل في acceptedWords.`,
      );
    }

    const docTokens = a.sourceAttendue === 'docA' ? tokensA : tokensB;
    const span = findUniqueSpanInDoc(docTokens, a.spanText, `${draft.id}.${a.id}`);

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of a.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (PREUVE_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(docTokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: الكلمة "${rawWord}" غير موجودة (أو مكرّرة) داخل spanText "${a.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
    }

    return {
      id: a.id,
      texteAr: a.texteAr,
      sourceAttendue: a.sourceAttendue,
      span,
      acceptedWordIndexes,
      feedbackAr: a.feedbackAr,
    };
  });

  const shuffled = seededShuffle(built, draft.id);

  const enquete: DefiEnquete = {
    id: `${draft.id}-enq`,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    etapes: draft.enqueteEtapes,
  };

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    affirmations: [shuffled[0], shuffled[1], shuffled[2]],
    regleOr: draft.regleOr,
    conseilTransfertAr: draft.conseilTransfertAr,
    enquete,
  };
}

function buildXRayForDoc(
  docText: string,
  affirmations: readonly AffirmationPreuveDoc[],
  docId: 'docA' | 'docB',
): SegmentXRayPreuve[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isProof = new Array<boolean>(tokens.length).fill(false);
  for (const aff of affirmations) {
    if (aff.sourceAttendue !== docId || !aff.span) continue;
    const lo = Math.max(0, aff.span[0]);
    const hi = Math.min(tokens.length - 1, aff.span[1]);
    for (let i = lo; i <= hi; i += 1) isProof[i] = true;
  }

  const segments: SegmentXRayPreuve[] = [];
  let curStart = 0;
  let curProof = isProof[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (isProof[i] !== curProof) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        kind: curProof ? 'proof' : 'fluff',
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curProof = isProof[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    kind: curProof ? 'proof' : 'fluff',
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}

export interface DocClauseSegment {
  index: number;
  start: number;
  end: number;
  wordIndexes: number[];
  text: string;
}

/**
 * تقسيم آمن لنصّ الوثيقة (أ) أو (ب) إلى جمل/مقاطع قابلة للنقر بنقرة واحدة:
 * - يحمي الأرقام العشرية (مثل 13.7, 8.1, 0.5) والاختصارات (و.إ.) من التقطيع الخاطئ.
 * - إن بقي النصّ في جملة واحدة طويلة (> 18 كلمة)، يُقسَم أيضًا عند «،» أو «بينما/أمّا/في حين/بعد»
 *   حتى يقدّم كل مقطع معطى تجريبيًا واضحًا (2 إلى 4 مقاطع).
 */
export function splitDocIntoClauses(docText: string): DocClauseSegment[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isDecimalOrAbbrev = (tok: SanadToken): boolean => {
    // يحمي مثل 13.7 أو و.إ.
    if (/\d\.\d/.test(tok.raw)) return true;
    if (/و\.إ\.?/.test(tok.raw)) return true;
    return false;
  };

  const endsStrongPunct = (tok: SanadToken): boolean => {
    if (isDecimalOrAbbrev(tok)) return false;
    return /[.؛:\n]$/.test(tok.raw);
  };

  const buildFromRanges = (ranges: Array<[number, number]>): DocClauseSegment[] =>
    ranges
      .filter(([a, b]) => b >= a)
      .map(([start, end], index) => {
        const wordIndexes: number[] = [];
        for (let k = start; k <= end; k += 1) wordIndexes.push(k);
        return {
          index,
          start,
          end,
          wordIndexes,
          text: tokens.slice(start, end + 1).map((t) => t.raw).join(' '),
        };
      });

  // المرحلة 1: التقطيع على علامات الجمل القوية
  const strongRanges: Array<[number, number]> = [];
  let segStart = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    if (endsStrongPunct(tokens[i]) && i < tokens.length - 1) {
      strongRanges.push([segStart, i]);
      segStart = i + 1;
    }
  }
  strongRanges.push([segStart, tokens.length - 1]);

  // المرحلة 2: إن كانت فقرة واحدة طويلة (> 18 كلمة) نُفصِل عند الفواصل/أدوات المقارنة
  const splitLongRange = ([lo, hi]: [number, number]): Array<[number, number]> => {
    if (hi - lo + 1 <= 18) return [[lo, hi]];
    const sub: Array<[number, number]> = [];
    let s = lo;
    for (let i = lo; i < hi; i += 1) {
      const tok = tokens[i];
      const nextTok = tokens[i + 1];
      const endsComma = /،$/.test(tok.raw);
      const nextIsContrast =
        nextTok &&
        /^(?:بينما|أما|أمّا|في|بعد)$/.test(nextTok.clean) &&
        !(nextTok.clean === 'في' && tokens[i + 2]?.clean !== 'حين');
      if ((endsComma || nextIsContrast) && i - s + 1 >= 4 && hi - i >= 4) {
        sub.push([s, i]);
        s = i + 1;
      }
    }
    sub.push([s, hi]);
    return sub;
  };

  let finalRanges: Array<[number, number]> = [];
  for (const r of strongRanges) {
    finalRanges.push(...splitLongRange(r));
  }
  // ضمان ألا ينقسم إلى شظايا صغيرة جدًا (كلمة أو كلمتين فقط) إلا عند الضرورة
  if (finalRanges.length > 1) {
    const merged: Array<[number, number]> = [];
    for (const r of finalRanges) {
      const len = r[1] - r[0] + 1;
      if (merged.length > 0 && len <= 2) {
        merged[merged.length - 1] = [merged[merged.length - 1][0], r[1]];
      } else {
        merged.push(r);
      }
    }
    finalRanges = merged;
  }

  return buildFromRanges(finalRanges);
}

/**
 * تقييم دفعة واحدة بعد ضغط التلميذ على «تحقّق» (صمت تام قبل التحقّق).
 * السلّم الرسمي ONEC بالـ 0.25 ن: 0.50 ن لكلّ ادّعاء صحيح → الأقصى 1.50 ن (ok: score >= 1.5).
 */
export function evaluerPreuveDoc(
  defi: DefiPreuveDoc,
  reponses: readonly ReponsePreuveDocInput[],
): ResultatPreuveDoc {
  const details: DetailAffirmationPreuveDoc[] = [];
  const tokensA = tokenizeSanad(defi.docA);
  const tokensB = tokenizeSanad(defi.docB);

  for (let i = 0; i < 3; i += 1) {
    const aff = defi.affirmations[i];
    const rep = reponses[i] ?? null;
    const max = 0.5;

    if (aff.sourceAttendue === 'unproven') {
      const ok = rep !== null && rep.source === 'unproven';
      details.push({
        id: aff.id,
        ok,
        points: ok ? max : 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    // الادّعاء مثبَت في docA أو docB
    if (!rep || rep.source === 'unproven') {
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    if (rep.source !== aff.sourceAttendue) {
      const expectedAr = aff.sourceAttendue === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      const chosenAr = rep.source === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: `هذا المعطى صحيح لكنه يظهر في ${expectedAr} لا في ${chosenAr} — لا تستبق الوثيقة!`,
      });
      continue;
    }

    const docTokens = aff.sourceAttendue === 'docA' ? tokensA : tokensB;
    const selected = normalizeWordSelection(
      rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex,
    );
    const clausesCount = splitDocIntoClauses(
      aff.sourceAttendue === 'docA' ? defi.docA : defi.docB,
    ).length;
    const selRes = evaluerSelectionMots(
      docTokens,
      selected,
      aff.span ?? [0, 0],
      aff.acceptedWordIndexes ?? [],
      { unlimitedRange: true, maxRatio: clausesCount <= 1 ? 1 : 0.95 },
    );

    details.push({
      id: aff.id,
      ok: selRes.ok,
      points: selRes.ok ? max : 0,
      max,
      sourceAttendue: aff.sourceAttendue,
      diagnosticAr: selRes.ok
        ? aff.feedbackAr
        : (selRes.feedbackAr ?? 'اخترتَ الوثيقة الصحيحة لكنّ الدليل الدقيق مُضاء في العبارة المحدّدة.'),
    });
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 1.5;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
    xrayDocA: buildXRayForDoc(defi.docA, defi.affirmations, 'docA'),
    xrayDocB: buildXRayForDoc(defi.docB, defi.affirmations, 'docB'),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// M2 — «معادلة الاستدلال» (EquationRaisonnement) : 3 أقفال مستقلة 3 × 3 × 3
// ═══════════════════════════════════════════════════════════════════════════

export type SlotEquationId = 0 | 1 | 2;

export const EQUATION_STEP_TITLES: readonly [string, string, string] = [
  '① استغلال الشكل (أ)',
  '② استغلال الشكل (ب)',
  '③ الربط والجواب',
] as const;

export const EQUATION_STEP_POINTS: readonly [number, number, number] = [0.5, 0.75, 0.75] as const;

export const BADGE_PIEGE_BY_ERREUR: Record<Exclude<TypeErreurEnquete, 'correct'>, string> = {
  trop_tot: 'تسرّع من (ب)',
  raccourci: 'قفز فوق الآلية',
  contradiction: 'تناقض مع الوثيقة',
  validation_incomplete: 'مصادقة ناقصة',
  mauvaise_cible: 'هدف خاطئ',
  incomplet: 'تكرار بلا ربط',
};

export interface OptionEquationRaisonnement {
  texte: string;
  correct: boolean;
  typeErreur: TypeErreurEnquete;
  feedbackAr: string;
}

export interface EtapeEquationRaisonnement {
  index: SlotEquationId;
  titre: string;
  points: number;
  question: string;
  options: readonly [
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
  ];
  correctIndex: 0 | 1 | 2;
}

export interface EquationRaisonnement {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  etapes: readonly [
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
  ];
}

export interface DetailEtapeEquation {
  etape: SlotEquationId;
  titre: string;
  points: number;
  max: number;
  ok: boolean;
  /** عند الخطأ: وسم الفخّ فقط دون كشف الإجابة الصحيحة */
  badgePiegeAr?: string;
  /** عند الخطأ: تعليل الخطأ المختار فقط دون كشف نصّ الإجابة الصحيحة */
  diagnosticAr: string;
}

export interface ResultatEquationRaisonnement {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailEtapeEquation, DetailEtapeEquation, DetailEtapeEquation];
}

/**
 * بناء 3 أقفال مستقلة (3 × 3 × 3) من أي DefiEnquete (33/33)،
 * مع خلط حتمي للخيارات داخل كلّ قفل (seed = "${defi.id}:step:${i}") لكسر انحياز choix[0].
 */
export function buildEquationRaisonnement(defi: DefiEnquete): EquationRaisonnement {
  const etapes: EtapeEquationRaisonnement[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const rawEtape = defi.etapes[idx];
    const mapped: OptionEquationRaisonnement[] = rawEtape.choix.map((c) => ({
      texte: c.texte,
      correct: c.correct,
      typeErreur: c.correct ? 'correct' : (c.typeErreur ?? 'incomplet'),
      feedbackAr: c.correct
        ? 'صحيح ومستغلّ من وثيقته.'
        : (c.feedback ?? 'اختر الصياغة المستندة إلى وثيقتها دون قفز.'),
    }));

    const shuffled = seededShuffle(mapped, `${defi.id}#${i}#${rawEtape.question.length}`);
    const correctIndex = shuffled.findIndex((o) => o.correct) as 0 | 1 | 2;
    if (correctIndex < 0) {
      throw new Error(`[buildEquationRaisonnement] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
    }

    etapes.push({
      index: idx,
      titre: EQUATION_STEP_TITLES[idx],
      points: EQUATION_STEP_POINTS[idx],
      question: rawEtape.question,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      correctIndex,
    });
  }

  return {
    id: `eq-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    etapes: [etapes[0], etapes[1], etapes[2]],
  };
}

/**
 * تقييم الأقفال الثلاثة (/ 2.00، ok: score >= 2).
 * قاعدة مانعة للتسريب: عند الخطأ يُرجَع badgePiegeAr + feedback الخيار الخاطئ فقط،
 * ولا يُكشَف نصّ الإجابة الصحيحة أبدًا.
 */
export function evaluerEquationRaisonnement(
  eq: EquationRaisonnement,
  picks: readonly (number | null)[],
): ResultatEquationRaisonnement {
  const details: DetailEtapeEquation[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const etape = eq.etapes[idx];
    const pick = picks[i] ?? null;

    if (pick === null || pick < 0 || pick > 2) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR.incomplet,
        diagnosticAr: 'اختر إجابة لهذه المرحلة قبل التحقّق.',
      });
      continue;
    }

    const opt = etape.options[pick];
    if (opt.correct) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: etape.points,
        max: etape.points,
        ok: true,
        diagnosticAr: 'صحيح ومستغلّ من وثيقته.',
      });
    } else {
      const errKey: Exclude<TypeErreurEnquete, 'correct'> =
        opt.typeErreur === 'correct' ? 'incomplet' : opt.typeErreur;
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR[errKey],
        diagnosticAr: opt.feedbackAr,
      });
    }
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 2;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
  };
}

/** 3 جمل نموذجية نظيفة جاهزة للنسخ في ورقة البكالوريا. */
export function formatCopieBacModele(defi: DefiEnquete): readonly [string, string, string] {
  const bon0 = defi.etapes[0].choix.find((c) => c.correct)?.texte ?? '';
  const bon1 = defi.etapes[1].choix.find((c) => c.correct)?.texte ?? '';
  const bon2 = defi.etapes[2].choix.find((c) => c.correct)?.texte ?? '';
  return [`من الشكل (أ): ${bon0}`, `ومن الشكل (ب): ${bon1}`, `وبالربط: ${bon2}`];
}

// ═══════════════════════════════════════════════════════════════════════════
// M3 — «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) على 33/33 DefiEnquete
// ═══════════════════════════════════════════════════════════════════════════

export interface SegmentCorrecteurRaisonnement {
  id: string;
  etape: SlotEquationId;
  etapeLabel: string;
  texte: string;
  /** الخصم الرسمي إن كان المقطع خاطئًا (0 إذا سليم) */
  cout: number;
  typeErreur: TypeErreurEnquete;
  explicationAr: string;
}

export interface CorrecteurRaisonnementDefi {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  segments: readonly [
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
  ];
  noteReelle: number;
  notesProposees: readonly number[];
}

export interface ResultatCorrecteurRaisonnement {
  ok: boolean;
  score: number;
  maxScore: number;
  noteReelle: number;
  noteChoisie: number | null;
  segmentsExact: boolean;
  noteExacte: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

const NOTE_PROPOSITIONS_ALL: readonly number[] = [0.5, 0.75, 1.25, 1.5, 2] as const;

/**
 * محوّل نقي يحوّل أي DefiEnquete (33/33) إلى ورقة تلميذ جاهزة للتصحيح بالقلم الأحمر.
 * ينوّع حتميًا بين: ورقة سليمة (2.00/2)، خطأ واحد، وخطأين (أو وفق faultyMask إن مُرّر).
 */
export function buildCorrecteurFromEnquete(
  defi: DefiEnquete,
  faultyMask?: readonly [boolean, boolean, boolean],
): CorrecteurRaisonnementDefi {
  const seed = hashSeed(`cor-${defi.id}`);
  const isPerfect = hashSeed(`cor-ok:${defi.id}`) % 10 < 3;
  const subMode = hashSeed(`cor-sub:${defi.id}`) % 4;
  const mask: [boolean, boolean, boolean] = faultyMask
    ? [faultyMask[0], faultyMask[1], faultyMask[2]]
    : isPerfect
      ? [false, false, false]
      : subMode === 0
        ? [true, false, false]
        : subMode === 1
          ? [false, true, false]
          : subMode === 2
            ? [false, false, true]
            : [seed % 2 === 0, true, seed % 2 === 1];

  const segments: SegmentCorrecteurRaisonnement[] = [];
  for (let i = 0; i < 3; i += 1) {
    const etape = i as SlotEquationId;
    const e = defi.etapes[etape];
    if (!mask[etape]) {
      const bon = e.choix.find((c) => c.correct);
      if (!bon) throw new Error(`[buildCorrecteurFromEnquete] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: bon.texte,
        cout: 0,
        typeErreur: 'correct',
        explicationAr: 'مقطع سليم ومستغلّ من وثيقته.',
      });
    } else {
      const wrongs = e.choix.filter((c) => !c.correct);
      const picked = wrongs[(seed + i) % wrongs.length];
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: picked.texte,
        cout: EQUATION_STEP_POINTS[etape],
        typeErreur: picked.typeErreur ?? 'incomplet',
        explicationAr: picked.feedback ?? 'مقطع خاطئ يُفقد نقاط هذه المرحلة.',
      });
    }
  }

  const noteReelle = roundQuarter(
    Math.max(0, 2 - segments.reduce((s, seg) => s + seg.cout, 0)),
  );

  // دائمًا تتضمّن notesProposees القيمتين 2.00 وnoteReelle (ولا تتضمّن أبدًا 1.00 المستحيلة)
  const mandatory = new Set<number>([2, noteReelle]);
  const pool = NOTE_PROPOSITIONS_ALL.filter((n) => !mandatory.has(n));
  const needed = 4 - mandatory.size;
  const distractors = seededShuffle(pool, `notes-${defi.id}`).slice(0, needed);
  const notesProposees = [...mandatory, ...distractors].sort((a, b) => a - b);

  return {
    id: `cor-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    segments: [segments[0], segments[1], segments[2]],
    noteReelle,
    notesProposees,
  };
}

export const buildCorrecteurRaisonnement = buildCorrecteurFromEnquete;

/**
 * تقييم تصحيح التلميذ لورقة المحطّة 03 على سلّم /2.00:
 * - 2.00 ن (ok: true) إذا كانت المقاطع مطابقةً والنقطة المقدَّرة دقيقة.
 * - 1.00 ن (ok: false) إذا كانت المقاطع صحيحة لكن النقطة المقدَّرة غير مطابقة (تُفعّل الانتقام/المراجعة).
 * - 0.00 ن (ok: false) عند وجود خطأ مُهمَل أو إشارة كاذبة لمقطع سليم.
 */
export function evaluateCorrecteurRaisonnement(
  cor: CorrecteurRaisonnementDefi,
  selectedSegmentIds: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteurRaisonnement {
  const fautifs = cor.segments.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = declareParfaite ? [] : Array.from(new Set(selectedSegmentIds));
  const fauxPositifs = choisis.filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.includes(id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0;
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - cor.noteReelle) < 1e-9;

  const explications: string[] = [
    `نقطة المصحّح الرسمي: ${cor.noteReelle.toFixed(2)} / 2`,
    `تقديرك أنت: ${noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}`,
  ];

  for (const s of cor.segments) {
    if (s.cout > 0) explications.push(`−${s.cout.toFixed(2)} ن (${s.etapeLabel}): ${s.explicationAr}`);
  }
  if (cor.segments.every((s) => s.cout === 0) && segmentsExact && noteExacte) {
    explications.push('أحسنت: ورقة سليمة بالكامل (2.00 / 2) ولم تخترع خطأً غير موجود.');
  }
  if (fauxPositifs.length > 0) {
    explications.push('حدّدتَ مقطعًا سليمًا على أنّه خاطئ — تحقّق من كلّ وثيقة قبل الخصم.');
  }
  if (fautesManquees.length > 0) {
    explications.push('فاتك مقطع خاطئ يُنقِص العلامة الرسمية.');
  }

  const score = segmentsExact ? (noteExacte ? 2 : 1) : 0;
  return {
    ok: segmentsExact && noteExacte,
    score,
    maxScore: 2,
    noteReelle: cor.noteReelle,
    noteChoisie,
    segmentsExact,
    noteExacte,
    fauxPositifs,
    fautesManquees,
    explications,
  };
}
```

## src/components/methodologie/sanadEngine.ts

```ts
// src/components/methodologie/sanadEngine.ts
// محرّك نقي لقراءة السند العلمي بعين متفوّق («اقرأ السند» — Lot S1-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

export type CleSanadId = 'domaine' | 'facteur' | 'objectif';

export const CLE_SANAD_ORDER: readonly CleSanadId[] = ['domaine', 'facteur', 'objectif'] as const;

export interface CleSanadSpec {
  id: CleSanadId;
  /** سؤال قصير يُعرض تحت النصّ الخام، مثال: «أين تقع الظاهرة؟ (المجال / الوحدة)» */
  inviteAr: string;
  /** وسم قصير للعدسة: «① المجال»، «② المتدخّل»، «③ الهدف» */
  badgeAr: string;
  /** تلميح لطيف عند الضغط على «وجّهني» (دون كشف الكلمة حرفيًا) */
  indiceAr: string;
  /** مجال شامل [start, end] لمؤشّرات الكلمات (0-based داخل tokenizeSanad(texteBrut)) */
  span: readonly [number, number];
  /** مؤشّرات الكلمات النووية المقبولة داخل هذا المجال (صفر كلمات أداة فارغة) */
  acceptedWordIndexes: readonly number[];
  /** خلاصة قصيرة تُعرض في بطاقة التركيب بعد التثبيت */
  resumeAr: string;
}

export interface PiegeDecorSanad {
  /** مؤشّرات كلمات الديكور الجذابة (مثل: «أوراق الشاي»، «الباحثون») */
  wordIndexes: readonly number[];
  /** توضيح هادئ في سطر واحد إذا اختار التلميذ هذه الكلمة */
  feedbackAr: string;
}

export interface DeductionPostSanad {
  questionAr: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  /** تغذية راجعة قصيرة لكل خيار من الخيارات الثلاثة */
  feedbacks: readonly [string, string, string];
}

export interface DefiSanad {
  id: string;
  unitId: string; // 'u1' .. 'u11'
  uniteLabel: string;
  titreCourt: string;
  /** فقرة خام أصيلة من تمرين باك (35 إلى 60 كلمة، 3–4 جمل، بلا علامات بصرية) */
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadSpec>;
  piegesDecor: readonly PiegeDecorSanad[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

export interface SanadToken {
  index: number;
  raw: string;
  clean: string;
  leadingPunct: string;
  trailingPunct: string;
}

export type SanadTapStatus = 'correct' | 'decor' | 'other_key' | 'miss';

export interface SanadTapResult {
  status: SanadTapStatus;
  cleId: CleSanadId;
  wordIndex: number;
  otherCleId?: CleSanadId;
  feedbackAr: string;
}

export interface SanadDeductionResult {
  correct: boolean;
  chosenIndex: 0 | 1 | 2;
  correctIndex: 0 | 1 | 2;
  feedbackAr: string;
}

export interface SanadScoreResult {
  scoreCles: number;
  maxCles: number;
  scoreDeduction: number;
  maxDeduction: number;
  scoreTotal: number;
  maxTotal: number;
  isMastered: boolean;
  clesValidees: CleSanadId[];
  clesManquees: CleSanadId[];
}

export interface SanadXRaySegment {
  start: number;
  end: number;
  cleId: CleSanadId | null;
  text: string;
  tokens: SanadToken[];
}

const LEAD_PUNCT_RE = /^([«»"'()[\]{}،؛:.؟!,;]+)/;
const TRAIL_PUNCT_RE = /([«»"'()[\]{}،؛:.؟!,;]+)$/;

/**
 * تقطيع النصّ الخام إلى كلمات مفهرسة (0-based) مع عزل علامات الترقيم المحيطة
 * حتى يطابق كل مؤشّر wordIndex نفس ترتيب split(/\s+/) تمامًا.
 */
export function tokenizeSanad(texteBrut: string): SanadToken[] {
  const trimmed = texteBrut.trim();
  if (!trimmed) return [];
  const parts = trimmed.split(/\s+/);
  return parts.map((raw, index) => {
    const leadMatch = LEAD_PUNCT_RE.exec(raw);
    const leadingPunct = leadMatch ? leadMatch[1] : '';
    const withoutLead = raw.slice(leadingPunct.length);
    const trailMatch = TRAIL_PUNCT_RE.exec(withoutLead);
    const trailingPunct = trailMatch ? trailMatch[1] : '';
    const clean = withoutLead.slice(0, withoutLead.length - trailingPunct.length);
    return { index, raw, clean, leadingPunct, trailingPunct };
  });
}

/** تطبيع بسيط لمقارنة النصوص العربية عند الاختبارات/الفحوص. */
export function normalizeSanadWord(word: string): string {
  return word
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // حذف التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export interface CleSanadDraft {
  id: CleSanadId;
  inviteAr: string;
  badgeAr: string;
  indiceAr: string;
  /** سلسلة كلمات متجاورة موجودة حرفيًا مرة واحدة داخل texteBrut */
  spanText: string;
  /** على الأقل كلمتان محوريتان (غير كلمات أداة) داخل spanText */
  acceptedWords: readonly string[];
  resumeAr: string;
}

export interface PiegeDecorDraft {
  /** كلمات ديكور جذابة موجودة داخل texteBrut وخارج الكلمات المقبولة */
  words: readonly string[];
  feedbackAr: string;
}

export interface SanadDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  titreCourt: string;
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadDraft>;
  piegesDecor: readonly PiegeDecorDraft[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

const SANAD_STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

function findUniqueSpan(tokens: readonly SanadToken[], spanText: string, label: string): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiSanad] ${label}: spanText فارغ.`);
  }
  const matches: Array<[number, number]> = [];
  for (let i = 0; i <= tokens.length - needle.length; i += 1) {
    let ok = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (normalizeSanadWord(tokens[i + j].clean) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) matches.push([i, i + needle.length - 1]);
  }
  if (matches.length === 0) {
    throw new Error(`[buildDefiSanad] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(`[buildDefiSanad] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`);
  }
  return matches[0];
}

/**
 * بناء DefiSanad تلقائيًا دون حساب مؤشّرات يدوي:
 * يستخرج span وacceptedWordIndexes من النصّ العربي مباشرةً، ويرمي خطأ صريحًا عند أي خلل أو التباس.
 */
export function buildDefiSanad(draft: SanadDraft): DefiSanad {
  const tokens = tokenizeSanad(draft.texteBrut);
  if (tokens.length === 0) {
    throw new Error(`[buildDefiSanad] ${draft.id}: texteBrut فارغ.`);
  }

  const cles = {} as Record<CleSanadId, CleSanadSpec>;
  const spans: Array<{ id: CleSanadId; span: [number, number] }> = [];
  const acceptedAll = new Set<number>();

  for (const cleId of CLE_SANAD_ORDER) {
    const c = draft.cles[cleId];
    const span = findUniqueSpan(tokens, c.spanText, `${draft.id}.${cleId}`);
    spans.push({ id: cleId, span });

    if (c.acceptedWords.length < 2) {
      throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: يجب قبول كلمتين محوريتين على الأقل.`);
    }

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of c.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (SANAD_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.${cleId}: الكلمة "${rawWord}" غير موجودة داخل spanText "${c.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
      acceptedAll.add(foundIdx);
    }

    cles[cleId] = {
      id: cleId,
      inviteAr: c.inviteAr,
      badgeAr: c.badgeAr,
      indiceAr: c.indiceAr,
      span,
      acceptedWordIndexes,
      resumeAr: c.resumeAr,
    };
  }

  // منع تداخل أي نطاقين
  for (let i = 0; i < spans.length; i += 1) {
    for (let j = i + 1; j < spans.length; j += 1) {
      const [a0, a1] = spans[i].span;
      const [b0, b1] = spans[j].span;
      if (a0 <= b1 && b0 <= a1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}: تداخل بين ${spans[i].id} [${a0},${a1}] و${spans[j].id} [${b0},${b1}].`,
        );
      }
    }
  }

  // ① المجال يجب أن يسبق ③ الهدف دائمًا
  if (cles.domaine.span[1] >= cles.objectif.span[0]) {
    throw new Error(
      `[buildDefiSanad] ${draft.id}: domaine [${cles.domaine.span}] يجب أن يقع قبل objectif [${cles.objectif.span}].`,
    );
  }

  // تحويل فخاخ الديكور إلى مؤشّرات
  const piegesDecor: PiegeDecorSanad[] = draft.piegesDecor.map((p, pi) => {
    const wordIndexes: number[] = [];
    for (const rawWord of p.words) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      let foundIdx = -1;
      for (let i = 0; i < tokens.length; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !wordIndexes.includes(i) && !acceptedAll.has(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.piegesDecor[${pi}]: الكلمة "${rawWord}" غير موجودة أو تتداخل مع مفتاح صحيح.`,
        );
      }
      wordIndexes.push(foundIdx);
    }
    return { wordIndexes, feedbackAr: p.feedbackAr };
  });

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    titreCourt: draft.titreCourt,
    texteBrut: draft.texteBrut,
    cles,
    piegesDecor,
    deduction: draft.deduction,
    regleOr: draft.regleOr,
  };
}

export const MAX_HIGHLIGHT_WORDS = 6;
export const SANAD_MAX_RATIO = 0.65;
export type WordSelectionInput = number | readonly number[] | null | undefined;
export type SelectionMotsReason = 'empty' | 'too_long' | 'scattered' | 'too_broad' | 'miss' | 'ok';

export interface SelectionMotsOptions {
  /** وضع النطاق غير المحدود (Station 1): بلا سقف 6 كلمات، فقط مانع غش > maxRatio من النصّ. */
  unlimitedRange?: boolean;
  maxRatio?: number;
}

export interface SelectionMotsResult {
  ok: boolean;
  reason: SelectionMotsReason;
  selectedIndexes: number[];
  feedbackAr?: string;
}

export interface LectureSanadResult {
  tapResults: Record<CleSanadId, SanadTapResult>;
  deductionOk: boolean;
  deductionFeedbackAr: string;
  score: SanadScoreResult;
  errorsAr: string[];
}

/** تطبيع أي إدخال تحديد (كلمة واحدة أو مصفوفة كلمات أو null) إلى مصفوفة مرتّبة بلا تكرار. */
export function normalizeWordSelection(input: WordSelectionInput): number[] {
  if (input === null || input === undefined) return [];
  const rawList = typeof input === 'number' ? [input] : input;
  const seen = new Set<number>();
  for (const idx of rawList) {
    if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0) {
      seen.add(idx);
    }
  }
  return [...seen].sort((a, b) => a - b);
}

/** هل الكلمة أداة ربط/حرف جر غير دلالي؟ */
export function isSanadStopWord(word: string): boolean {
  return SANAD_STOP_WORDS.has(normalizeSanadWord(word));
}

/**
 * تقييم تحديد عبارة من 1 إلى 6 كلمات ضدّ مجال الدليل والكلمات النووية المقبولة.
 * قواعد مضادّة للغش: لا تشتّت، لا تحديد واسع خارج المجال (> 1 كلمة غير أداة)، و>= 1 كلمة نووية.
 */
export function evaluerSelectionMots(
  tokens: readonly SanadToken[],
  selectedInput: WordSelectionInput,
  span: readonly [number, number],
  acceptedWordIndexes: readonly number[],
  options?: SelectionMotsOptions,
): SelectionMotsResult {
  const selectedIndexes = normalizeWordSelection(selectedInput);

  if (selectedIndexes.length === 0) {
    return {
      ok: false,
      reason: 'empty',
      selectedIndexes,
      feedbackAr: 'حدّد كلمة أو عبارة من النصّ أولًا.',
    };
  }

  if (options?.unlimitedRange) {
    const ratio = selectedIndexes.length / Math.max(1, tokens.length);
    const maxRatio = options.maxRatio ?? SANAD_MAX_RATIO;
    if (ratio > maxRatio) {
      return {
        ok: false,
        reason: 'too_broad',
        selectedIndexes,
        feedbackAr: 'حدّدتَ معظم الفقرة — اختر الجملة أو العبارة المفتاحية فقط.',
      };
    }

    const acceptedSet = new Set(acceptedWordIndexes);
    const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
    if (!hitsCore) {
      return {
        ok: false,
        reason: 'miss',
        selectedIndexes,
      };
    }

    return {
      ok: true,
      reason: 'ok',
      selectedIndexes,
    };
  }

  if (selectedIndexes.length > MAX_HIGHLIGHT_WORDS) {
    return {
      ok: false,
      reason: 'too_long',
      selectedIndexes,
      feedbackAr: 'حدّدتَ أكثر من 6 كلمات — اختر عبارة دقيقة ومختصرة فقط.',
    };
  }

  if (selectedIndexes.length >= 2) {
    const minIdx = selectedIndexes[0];
    const maxIdx = selectedIndexes[selectedIndexes.length - 1];
    let hasBigGap = false;
    for (let k = 0; k < selectedIndexes.length - 1; k += 1) {
      if (selectedIndexes[k + 1] - selectedIndexes[k] > 3) {
        hasBigGap = true;
        break;
      }
    }
    if (maxIdx - minIdx + 1 > 8 || hasBigGap) {
      return {
        ok: false,
        reason: 'scattered',
        selectedIndexes,
        feedbackAr: 'اختر عبارة متّصلة (كلمات متجاورة) بدل كلمات متفرّقة في النص.',
      };
    }
  }

  const acceptedSet = new Set(acceptedWordIndexes);
  const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
  if (!hitsCore) {
    return {
      ok: false,
      reason: 'miss',
      selectedIndexes,
    };
  }

  let strayNonStopWords = 0;
  for (const idx of selectedIndexes) {
    const inSpan = idx >= span[0] && idx <= span[1];
    if (inSpan) continue;
    const tok = tokens[idx];
    if (!tok || !isSanadStopWord(tok.clean)) {
      strayNonStopWords += 1;
    }
  }

  if (strayNonStopWords > 1) {
    return {
      ok: false,
      reason: 'too_broad',
      selectedIndexes,
      feedbackAr: 'تظليلك يشمل كلمات خارج الدليل المطلوب — اجعله أدقّ حول العبارة المفتاحية.',
    };
  }

  return {
    ok: true,
    reason: 'ok',
    selectedIndexes,
  };
}

/** تقييم لمسة أو عبارة (1–6 كلمات) على السند بالنسبة للمفتاح النشط (متوافق مع الاستخدام القديم). */
export function evaluateSanadTap(
  defi: DefiSanad,
  cleId: CleSanadId,
  wordInput: WordSelectionInput,
): SanadTapResult {
  const cle = defi.cles[cleId];
  const tokens = tokenizeSanad(defi.texteBrut);
  const selected = normalizeWordSelection(wordInput);
  const wordIndex = selected[0] ?? -1;

  const selEval = evaluerSelectionMots(tokens, selected, cle.span, cle.acceptedWordIndexes, {
    unlimitedRange: true,
  });
  if (selEval.ok) {
    return {
      status: 'correct',
      cleId,
      wordIndex,
      feedbackAr: cle.resumeAr,
    };
  }

  if (selEval.reason === 'too_long' || selEval.reason === 'scattered' || selEval.reason === 'too_broad') {
    return {
      status: 'miss',
      cleId,
      wordIndex,
      feedbackAr: selEval.feedbackAr ?? cle.indiceAr,
    };
  }

  for (const piege of defi.piegesDecor) {
    if (selected.some((idx) => piege.wordIndexes.includes(idx))) {
      return {
        status: 'decor',
        cleId,
        wordIndex,
        feedbackAr: piege.feedbackAr,
      };
    }
  }

  for (const otherId of CLE_SANAD_ORDER) {
    if (otherId === cleId) continue;
    const other = defi.cles[otherId];
    if (selected.some((idx) => other.acceptedWordIndexes.includes(idx))) {
      return {
        status: 'other_key',
        cleId,
        wordIndex,
        otherCleId: otherId,
        feedbackAr: `هذه الكلمة تخصّ «${other.badgeAr}» وليس «${cle.badgeAr}».`,
      };
    }
  }

  return {
    status: 'miss',
    cleId,
    wordIndex,
    feedbackAr: cle.indiceAr,
  };
}

/** تقييم كامل لقراءة السند يدعم الكلمة الواحدة والعبارات من 1 إلى 6 كلمات لكلّ عدسة. */
export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: Record<CleSanadId, WordSelectionInput>,
  deductionIdx: 0 | 1 | 2,
): LectureSanadResult {
  const tapResults = {} as Record<CleSanadId, SanadTapResult>;
  const foundCles: CleSanadId[] = [];
  const errorsAr: string[] = [];

  for (const cleId of CLE_SANAD_ORDER) {
    const r = evaluateSanadTap(defi, cleId, picks[cleId]);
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

  const score = computeSanadScore({
    foundCles,
    wrongTaps: 0,
    deductionCorrect: ded.correct,
  });

  return {
    tapResults,
    deductionOk: ded.correct,
    deductionFeedbackAr: ded.feedbackAr,
    score,
    errorsAr,
  };
}

/** تقييم اختيار الاستنتاج القصير بعد استخراج المفاتيح الثلاثة. */
export function evaluateSanadDeduction(
  defi: DefiSanad,
  chosenIndex: 0 | 1 | 2,
): SanadDeductionResult {
  const correctIndex = defi.deduction.correctIndex;
  const correct = chosenIndex === correctIndex;
  return {
    correct,
    chosenIndex,
    correctIndex,
    feedbackAr: defi.deduction.feedbacks[chosenIndex],
  };
}

/**
 * حساب النقطة الرسمية بالـ 0.25 ن (أقصاها 1.00 ن = 0.75 للمفاتيح + 0.25 للاستنتاج).
 * صارم ضد النقر العشوائي: كل لمسة خاطئة تخصم 0.25 ن من رصيد المفاتيح (دون النزول تحت 0).
 */
export function computeSanadScore(params: {
  foundCles: readonly CleSanadId[];
  wrongTaps: number;
  deductionCorrect: boolean;
}): SanadScoreResult {
  const uniqueFound = new Set(params.foundCles);
  const clesValidees = CLE_SANAD_ORDER.filter((id) => uniqueFound.has(id));
  const clesManquees = CLE_SANAD_ORDER.filter((id) => !uniqueFound.has(id));
  const penaltyCount = Math.max(0, Math.floor(params.wrongTaps));

  const maxCles = 0.75;
  const scoreCles = roundQuarter(Math.max(0, clesValidees.length * 0.25 - penaltyCount * 0.25));
  const maxDeduction = 0.25;
  const scoreDeduction = params.deductionCorrect ? 0.25 : 0;
  const maxTotal = roundQuarter(maxCles + maxDeduction);
  const scoreTotal = roundQuarter(scoreCles + scoreDeduction);

  return {
    scoreCles,
    maxCles,
    scoreDeduction,
    maxDeduction,
    scoreTotal,
    maxTotal,
    isMastered: scoreTotal === maxTotal,
    clesValidees,
    clesManquees,
  };
}

/**
 * تقسيم السند إلى مقاطع متجاورة لتلوين نطاقات الأشعة السينية (Rayon X)
 * للمفاتيح المفعّلة فقط دون أي حقن HTML.
 */
export function buildSanadXRaySegments(
  defi: DefiSanad,
  activeCles: readonly CleSanadId[],
): SanadXRaySegment[] {
  const tokens = tokenizeSanad(defi.texteBrut);
  if (tokens.length === 0) return [];

  const activeSet = new Set(activeCles);
  const ownerByToken: Array<CleSanadId | null> = new Array(tokens.length).fill(null);

  for (const cleId of CLE_SANAD_ORDER) {
    if (!activeSet.has(cleId)) continue;
    const [start, end] = defi.cles[cleId].span;
    const lo = Math.max(0, start);
    const hi = Math.min(tokens.length - 1, end);
    for (let i = lo; i <= hi; i += 1) {
      if (ownerByToken[i] === null) ownerByToken[i] = cleId;
    }
  }

  const segments: SanadXRaySegment[] = [];
  let curStart = 0;
  let curOwner = ownerByToken[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (ownerByToken[i] !== curOwner) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        cleId: curOwner,
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curOwner = ownerByToken[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    cleId: curOwner,
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}
```

## src/components/methodologie/station02Engine.ts

```ts
import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export interface ChoixStation02 {
  domaineId: string | null;
  tendanceId: string | null;
  valeurStable: string;
  valeurDepart: string;
  valeurArrivee: string;
  valeurMin: string;
  unite: string;
  conclusionIdx: number | null;
}

export const CHOIX_VIDE_S02: ChoixStation02 = {
  domaineId: null,
  tendanceId: null,
  valeurStable: '',
  valeurDepart: '',
  valeurArrivee: '',
  valeurMin: '',
  unite: '',
  conclusionIdx: null,
};

export interface DetailPiece {
  piece: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatStation02 {
  score: number;
  ok: boolean;
  details: DetailPiece[];
  erreursPrecises: string[];
  phrase: string;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}

function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}

function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}

export function domaineAttendu(defi: DefiGraphe): string {
  if (defi.type === 'barres') return domaineTemoin(defi)?.id ?? '';
  if (defi.type === 'double') return domaineInflexion(defi)?.id ?? defi.domaines[0]?.id ?? '';
  const changeant = defi.domaines.find((d) => d.tendanceAttendue !== 'stable');
  return changeant?.id ?? defi.domaines[defi.domaines.length - 1]?.id ?? '';
}

export function tendanceAttendue(defi: DefiGraphe, domaineId: string | null): string {
  if (defi.type === 'barres') return defi.tendancesChoix?.find((t) => t.id === 'moins')?.id ?? defi.tendancesChoix?.[0]?.id ?? 'moins';
  if (defi.type === 'double') return defi.tendancesChoix?.find((t) => ['v','pic','montee_descente','hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v';
  const d = defi.domaines.find((x) => x.id === domaineId);
  return d?.tendanceAttendue ?? defi.domaines[0]?.tendanceAttendue ?? 'baisse';
}

export function libelleTendance(defi: DefiGraphe, tendanceId: string | null): string {
  if (!tendanceId) return '[؟]';
  if (defi.tendancesChoix) return defi.tendancesChoix.find((t) => t.id === tendanceId)?.label ?? tendanceId;
  if (tendanceId === 'stable') return 'ثبات →';
  if (tendanceId === 'baisse') return 'تناقص ↘';
  if (tendanceId === 'hausse') return 'تزايد ↗';
  return tendanceId;
}

function normaliserNombre(v: string): string {
  const t = v.trim().replace(',', '.');
  const n = Number(t);
  if (!Number.isFinite(n) || t === '') return t;
  return String(n);
}

function memeNombre(a: string, b: string): boolean {
  return normaliserNombre(a) === normaliserNombre(b);
}

export function buildPhraseS02(defi: DefiGraphe, choix: ChoixStation02): string {
  const d = defi.domaines.find((x) => x.id === choix.domaineId);
  const domaineTxt = d?.labelCourt ?? d?.label ?? '[؟]';
  const un = choix.unite || '[؟]';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.label ?? 'المقارن';
    return `✍️ جملتك الحالية (حلّل): مقارنة بـ${refLabel} — ${cmpLabel} ${libelleTendance(defi, choix.tendanceId)} (${refLabel} [${choix.valeurDepart || '؟'}] و${cmpLabel} [${choix.valeurArrivee || '؟'}] ${un}).`;
  }
  if (defi.type === 'double') {
    return `✍️ جملتك الحالية (حلّل): ${libelleTendance(defi, choix.tendanceId)} — البداية [${choix.valeurDepart || '؟'}] عند التحوّل [${choix.valeurMin || '؟'}] النهاية [${choix.valeurArrivee || '؟'}] ${un} (نقطة التحول: ${domaineTxt}).`;
  }
  if (choix.tendanceId === 'stable') {
    return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${choix.valeurStable || '؟'}] [${un}].`;
  }
  const verbe = choix.tendanceId === 'hausse' ? 'ترتفع' : choix.tendanceId === 'baisse' ? 'تنخفض' : '[؟]';
  return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] ${verbe} ${defi.sujetLabel} من [${choix.valeurDepart || '؟'}] إلى [${choix.valeurArrivee || '؟'}] [${un}].`;
}

export function etape2Complete(defi: DefiGraphe, choix: ChoixStation02): boolean {
  if (!choix.tendanceId || !choix.unite) return false;
  if (defi.type === 'barres') return Boolean(choix.valeurDepart && choix.valeurArrivee);
  if (defi.type === 'double') return Boolean(choix.valeurDepart && choix.valeurMin && choix.valeurArrivee);
  return choix.tendanceId === 'stable'
    ? Boolean(choix.valeurStable)
    : Boolean(choix.valeurDepart && choix.valeurArrivee);
}

export function validerStation02(defi: DefiGraphe, choix: ChoixStation02): ResultatStation02 {
  const details: DetailPiece[] = [];
  const erreursPrecises: string[] = [];
  const attenduDomaine = domaineAttendu(defi);
  const domaineOk = choix.domaineId === attenduDomaine;
  const labelDomaineAttendu = defi.domaines.find((d) => d.id === attenduDomaine)?.labelCourt ?? attenduDomaine;

  // ① التحديد / الشاهد (+0.25)
  let msg1 = `المجال المطلوب: ${labelDomaineAttendu}.`;
  if (!choix.domaineId) msg1 = 'اختر المجال أولًا (①).';
  else if (!domaineOk) {
    if (defi.type === 'barres') {
      const ref = domaineTemoin(defi);
      const refVal = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? '';
      msg1 = `الشاهد المرجعي هو ${ref?.label ?? 'الشاهد'} (${refVal}) — قارن به الحالة الأخرى.`;
    } else if (defi.type === 'double') {
      const inf = domaineInflexion(defi);
      msg1 = `نقطة التحوّل هي ${inf?.label ?? labelDomaineAttendu} (${inf?.valeurArriveeAttendue ?? inf?.valeurAttendue ?? ''})، لا البداية ولا النهاية.`;
    } else {
      msg1 = `المجال المطلوب في التعليمة: ${labelDomaineAttendu}.`;
    }
  }
  details.push({ piece: '① التحديد / الشاهد', points: domaineOk ? 0.25 : 0, max: 0.25, ok: domaineOk, message: msg1 });
  if (!domaineOk) erreursPrecises.push(msg1);

  // ② الأرقام والوحدة (+0.50)
  const tendAtt = tendanceAttendue(defi, choix.domaineId);
  const tendOk = choix.tendanceId === tendAtt;
  const unOk = choix.unite === defi.uniteAttendue;
  let valeursOk = false;
  let msgValeurs = '';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const depAtt = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue;
    const arrAtt = cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيمتان صحيحتان.' : `القيمتان المطلوبتان: ${ref?.label ?? 'الشاهد'} ${depAtt} و${cmp?.label ?? 'المقارن'} ${arrAtt}.`;
  } else if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? defi.domaines[0];
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
    const depAtt = d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue;
    const minAtt = d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? defi.valeurArriveeAttendue;
    const arrAtt = d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurMin, minAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيم الثلاث صحيحة.' : `القيم المطلوبة: البداية ${depAtt}، عند التحوّل ${minAtt}، النهاية ${arrAtt}.`;
  } else {
    const d = defi.domaines.find((x) => x.id === choix.domaineId) ?? defi.domaines.find((x) => x.id === attenduDomaine);
    const depAtt = d?.valeurDepartAttendue ?? d?.valeurAttendue ?? '';
    const arrAtt = d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? '';
    valeursOk = choix.tendanceId === 'stable'
      ? memeNombre(choix.valeurStable, depAtt)
      : memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk
      ? 'القيم صحيحة.'
      : choix.tendanceId === 'stable'
        ? `عند الثبات، القيمة الوحيدة المطلوبة هنا: ${depAtt} ${defi.uniteAttendue}.`
        : `القيمتان المطلوبتان هنا: من ${depAtt} إلى ${arrAtt} ${defi.uniteAttendue}.`;
  }

  const piece2Ok = tendOk && valeursOk && unOk;
  const msgsPiege: string[] = [];
  if (!tendOk) {
    if (defi.type === 'barres' && choix.tendanceId === 'temps') {
      msgsPiege.push('هذه أعمدة وليست زمنًا! قارن بالشاهد فقط — ممنوع «يتناقص تدريجيًا مع الزمن» مع الأعمدة.');
    } else if (defi.type === 'double' && choix.tendanceId === 'stable') {
      msgsPiege.push('المنحنى ليس ثابتًا: هناك تغيّر ثمّ عودة، فليس ثباتًا.');
    } else if (defi.type === 'double' && choix.tendanceId === 'baisseContinue') {
      msgsPiege.push('الانخفاض ليس مستمرًا حتى النهاية: المنحنى يعود للارتفاع في النهاية.');
    } else {
      msgsPiege.push(`اتّجاه التغيّر غير صحيح: المطلوب «${libelleTendance(defi, tendAtt)}».`);
    }
  }
  if (!valeursOk) msgsPiege.push(msgValeurs);
  if (!choix.unite) msgsPiege.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (!unOk) msgsPiege.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);
  if (defi.type === 'courbe' && choix.tendanceId === tendAtt && valeursOk && unOk) {
    msgsPiege.push('القراءة صحيحة بالأرقام والوحدة.');
  }
  details.push({
    piece: '② الأرقام والوحدة',
    points: piece2Ok ? 0.5 : 0,
    max: 0.5,
    ok: piece2Ok,
    message: msgsPiege.join(' ') || msgValeurs,
  });
  if (!piece2Ok) erreursPrecises.push(...msgsPiege);

  // ③ الاستنتاج (+0.25)
  const concl = defi.conclusions?.[choix.conclusionIdx ?? -1];
  const conclOk = Boolean(concl?.correct);
  details.push({
    piece: '③ الاستنتاج',
    points: conclOk ? 0.25 : 0,
    max: 0.25,
    ok: conclOk,
    message: conclOk
      ? 'استنتاج جديد من المعطيات — صحيح.'
      : concl?.feedback ?? 'اختر الاستنتاج الجديد، لا تكرار الأرقام ولا تفسيرًا خارج «حلّل».',
  });
  if (!conclOk && concl?.feedback) erreursPrecises.push(concl.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 1, details, erreursPrecises, phrase: buildPhraseS02(defi, choix) };
}

export function phraseModele(defi: DefiGraphe): string {
  const bonne = defi.conclusions?.find((c) => c.correct)?.texte ?? defi.regleOr;
  return bonne;
}
```

## src/components/methodologie/syntheseEngine.ts

```ts
// src/components/methodologie/syntheseEngine.ts
// محرّك نقي للمحطّة 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (Lot S4-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

// ═══════════════════════════════════════════════════════════════════════════
// أدوات تجزئة وخلط حتمية (FNV-1a 32-bit)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h >>>= 0;
    h ^= h << 5;
    h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ═══════════════════════════════════════════════════════════════════════════
// الأنواع الرسمية
// ═══════════════════════════════════════════════════════════════════════════

export type LayoutSchemaBilan = 'parallel' | 'compartments';
export type SchemaSlotId = 's1' | 's2' | 's3' | 's4';
export type TitreSlotId = 't1' | 't2' | 't3';
export type TexteBlankId = 't1' | 't2' | 't3' | 't4';

export const SCHEMA_SLOT_IDS: readonly SchemaSlotId[] = ['s1', 's2', 's3', 's4'] as const;
export const TITRE_SLOT_IDS: readonly TitreSlotId[] = ['t1', 't2', 't3'] as const;
export const TEXTE_BLANK_IDS: readonly TexteBlankId[] = ['t1', 't2', 't3', 't4'] as const;

export interface NoeudSchemaFixe {
  kind: 'fixed';
  texteAr: string; // court pour mobile 390px : <= 42 caractères
  flecheAvant?: string; // étiquette courte sur la flèche entrante (optionnel, <= 24 car.)
  blocage?: boolean; // true = flèche/symbole rouge ⊥ (inhibition / rupture)
}

export interface NoeudSchemaSlot {
  kind: 'slot';
  slotId: SchemaSlotId;
  expectedChipId: string;
  flecheAvant?: string;
  blocage?: boolean;
}

export type NoeudSchema = NoeudSchemaFixe | NoeudSchemaSlot;

export interface BrancheSchema {
  id: string;
  titreAr: string;
  ton: 'normal' | 'alerte' | 'compartimentA' | 'compartimentB';
  noeuds: readonly NoeudSchema[]; // 4 à 5 nœuds par branche → 8 à 10 boîtes au total
}

export interface EtiquetteBanque {
  id: string;
  texteAr: string; // 2 à 5 mots, <= 34 caractères pour tenir dans une case mobile 170px
  estPiege: boolean;
  /** Obligatoire si estPiege === true : explication calme en 1 phrase ONEC */
  feedbackPiegeAr?: string;
}

export interface SchemaBilanSpec {
  layout: LayoutSchemaBilan;
  titreScientifique: string;
  /** Optionnel en mode `parallel` : boîte commune en haut reliant les 2 colonnes */
  noeudCommun?: string;
  /** Optionnel en mode `compartments` : flèche d'échange entre Compartiment 1 et Compartiment 2 */
  lienEntreCompartiments?: string;
  branches: readonly [BrancheSchema, BrancheSchema];
  /** Exactement 7 étiquettes : 4 attendues (s1..s4) + 3 pièges crédibles */
  banqueEtiquettes: readonly EtiquetteBanque[];
}

export interface ParagrapheCorpsSpec {
  /** Étiquette liant explicitement ce paragraphe à sa branche/compartiment du schéma */
  etiquetteBrancheAr: string;
  /** Texte court (2–3 phrases) contenant des marqueurs {{t1}}..{{t4}} */
  templateAr: string;
}

export interface TexteScientifiqueSpec {
  consigneCourte: string;
  introDebut: string;
  /** 3 formulations de « المشكل العلمي » de longueurs équilibrées (maxLen/minLen <= 1.65) */
  problemes: readonly [string, string, string];
  correctProblemeIndex: 0 | 1 | 2;
  problemeFeedbacks: readonly [string, string, string];
  /** Exactement 2 paragraphes dans العرض : 1 par branche/compartiment du schéma */
  paragraphes: readonly [ParagrapheCorpsSpec, ParagrapheCorpsSpec];
  /** Conclusion courte (1–2 phrases) répondant au problème (peut contenir {{t4}}) */
  conclusionTemplateAr: string;
  /** Map exacte des 4 trous t1..t4 vers l'id du terme attendu dans banqueMots */
  expectedBlanks: Record<TexteBlankId, string>;
  /** Exactement 7 termes courts ONEC : 4 attendus + 3 pièges crédibles */
  banqueMots: readonly EtiquetteBanque[];
}

export interface DefiSynthese {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  titreCourt: string;
  schema: SchemaBilanSpec;
  texte: TexteScientifiqueSpec;
  regleOr: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// نتائج التقييم والخلط
// ═══════════════════════════════════════════════════════════════════════════

export interface ShuffledProblemes {
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  feedbacks: readonly [string, string, string];
}

export interface DetailSchemaSlot {
  slotId: SchemaSlotId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface DetailTitreSlot {
  slotId: TitreSlotId;
  ok: boolean;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface ResultatTitreSchema {
  ok: boolean;
  points: number;
  maxPoints: number;
  titreOfficiel: string;
  diagnosticAr: string;
  details: readonly [DetailTitreSlot, DetailTitreSlot, DetailTitreSlot];
}

export interface DefiTitreSchema {
  titreOfficiel: string;
  blocsAttendus: Record<TitreSlotId, string>;
  expectedChipIds: Record<TitreSlotId, string>;
  /** 6 puces mélangées de façon déterministe : 3 justes + 3 pièges ONEC. */
  banqueChips: readonly EtiquetteBanque[];
}

export interface ResultatSchemaBilan {
  score: number;
  scoreBoxes: number;
  maxScoreBoxes: number;
  scoreTitre: number;
  maxScoreTitre: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot];
  titreResultat?: ResultatTitreSchema;
}

export type TemplateSegment =
  | { kind: 'text'; text: string }
  | { kind: 'blank'; blankId: TexteBlankId };

export interface DetailTexteBlank {
  blankId: TexteBlankId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface TexteCompletModele {
  introduction: string;
  paragraphe1: string;
  paragraphe2: string;
  conclusion: string;
}

export interface ResultatTexteScientifique {
  scoreProbleme: number;
  maxProbleme: number;
  problemeOk: boolean;
  problemeFeedbackAr: string;
  scoreBlanks: number;
  maxBlanks: number;
  score: number;
  maxScore: number;
  ok: boolean;
  detailsBlanks: readonly [
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
  ];
  texteCompletModele: TexteCompletModele;
}

// ═══════════════════════════════════════════════════════════════════════════
// الدوال النقية المصدّرة
// ═══════════════════════════════════════════════════════════════════════════

export function getShuffledSchemaChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.schema.banqueEtiquettes, `${defi.id}:schema`);
}

export function getShuffledTexteChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.texte.banqueMots, `${defi.id}:texte`);
}

export function getShuffledProblemes(defi: DefiSynthese): ShuffledProblemes {
  const packed = [0, 1, 2].map((i) => ({
    option: defi.texte.problemes[i],
    feedback: defi.texte.problemeFeedbacks[i],
    correct: i === defi.texte.correctProblemeIndex,
  }));
  const shuffled = seededShuffle(packed, `${defi.id}:problemes`);
  const correctIndex = shuffled.findIndex((x) => x.correct) as 0 | 1 | 2;
  return {
    options: [shuffled[0].option, shuffled[1].option, shuffled[2].option],
    correctIndex,
    feedbacks: [shuffled[0].feedback, shuffled[1].feedback, shuffled[2].feedback],
  };
}

function collectSchemaSlots(defi: DefiSynthese): Record<SchemaSlotId, string> {
  const map = {} as Partial<Record<SchemaSlotId, string>>;
  for (const br of defi.schema.branches) {
    for (const n of br.noeuds) {
      if (n.kind === 'slot') {
        map[n.slotId] = n.expectedChipId;
      }
    }
  }
  return map as Record<SchemaSlotId, string>;
}

const TITRE_NATURE_PREFIX = 'مخطّط تحصيلي';

const TITRE_NATURE_TRAPS: readonly string[] = [
  'رسم تخطيطي تفسيري',
  'منحنى بياني تجريبي',
  'نصّ علمي ملخّص',
];

const TITRE_VAGUE_TRAPS: readonly string[] = [
  'يوضّح التجربة ونتائجها',
  'يشرح الدرس بصفة عامة',
  'يعرض معطيات الوثيقة فقط',
];

const TITRE_FALLBACK_HORS_SUJET: ReadonlyArray<{ unitId: string; texteAr: string }> = [
  { unitId: 'u1', texteAr: 'آلية التعبير المورّثي بين النواة والهيولى' },
  { unitId: 'u2', texteAr: 'البنية الفراغية وروابط الجذور R للبروتين' },
  { unitId: 'u3', texteAr: 'التخصّص النوعي للموقع الفعّال الإنزيمي' },
  { unitId: 'u4', texteAr: 'تكاثر وتمايز الخلايا اللمفاوية LTc وLB' },
  { unitId: 'u5', texteAr: 'إدماج الرسائل المشبكية على مستوى العصبون' },
  { unitId: 'u6', texteAr: 'التفاعلات الكيموضوئية وإنتاج NADPH,H⁺' },
  { unitId: 'u7', texteAr: 'الفسفرة التأكسدية وتدرّج البروتونات H⁺' },
  { unitId: 'u9', texteAr: 'تناظر الشرائط المغناطيسية حول الظهرة' },
  { unitId: 'u10', texteAr: 'انتشار الموجتين الزلزاليتين P وS في العمق' },
  { unitId: 'u11', texteAr: 'تشكّل الجذر القشري تحت السلسلة الجبلية' },
];

function hasBalancedParens(s: string): boolean {
  let depth = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '(') depth += 1;
    else if (s[i] === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

/**
 * découpe le reste du titre (après « مخطّط تحصيلي ») en 2 blocs propres sans casser
 * les mots, les parenthèses ni les expressions chimiques/numériques.
 */
function splitRestIntoTwoBalancedBlocks(rest: string): [string, string] {
  const cleaned = rest.trim().replace(/[.\u06D4]+$/g, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    const mid = Math.ceil(cleaned.length / 2);
    return [cleaned.slice(0, mid).trim(), cleaned.slice(mid).trim()];
  }

  // Calcul des indices de coupure valides (parenthèses équilibrées et pas juste après un opérateur/préfixe court)
  const totalLen = cleaned.length;
  const target = totalLen / 2;
  let bestSplit = -1;
  let bestDist = Number.POSITIVE_INFINITY;

  const isUnsafeJoiner = (w: string) =>
    w === '=' || w === '+' || w === '-' || w === '–' || w === 'لـ' || w === 'الـ' || w === 'و' || w === 'أو' || w === 'في' || w === 'من' || w === 'على' || w === 'إلى' || w === 'عند';

  let cursor = 0;
  for (let i = 0; i < words.length - 1; i += 1) {
    cursor += words[i].length + (i > 0 ? 1 : 0);
    const left = words.slice(0, i + 1).join(' ');
    const right = words.slice(i + 1).join(' ');
    if (left.length < 6 || right.length < 6) continue;
    if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
    const prevWord = words[i];
    const nextWord = words[i + 1];
    if (isUnsafeJoiner(prevWord) || nextWord === '=' || nextWord === '+' || /^[0-9]+$/.test(nextWord)) continue;
    const dist = Math.abs(cursor - target);
    if (dist < bestDist) {
      bestDist = dist;
      bestSplit = i + 1;
    }
  }

  if (bestSplit === -1) {
    // Secours: ignorer la préférence prépositionnelle mais garder les parenthèses équilibrées
    for (let i = 0; i < words.length - 1; i += 1) {
      const left = words.slice(0, i + 1).join(' ');
      const right = words.slice(i + 1).join(' ');
      if (left.length < 6 || right.length < 6) continue;
      if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
      const dist = Math.abs(left.length - target);
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = i + 1;
      }
    }
  }

  if (bestSplit === -1) {
    bestSplit = Math.max(1, Math.floor(words.length / 2));
  }

  return [
    words.slice(0, bestSplit).join(' ').trim(),
    words.slice(bestSplit).join(' ').trim(),
  ];
}

/**
 * بنّاء عنوان المخطّط التحصيلي الحتمي (FNV-1a) على 100% من تحدّيات المحطّة 04 دون تعديل ملفات البيانات.
 * ينتج 3 كتل صحيحة (t1..t3) + 3 فخاخ منهجية ONEC (6 بطاقات مخلوطة).
 */
export function construireDefiTitreSchema(
  defi: DefiSynthese,
  corpus?: readonly DefiSynthese[],
): DefiTitreSchema {
  const raw = defi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
  const hasPrefix = raw.startsWith(TITRE_NATURE_PREFIX);
  const t1 = hasPrefix ? TITRE_NATURE_PREFIX : (raw.split(/\s+/).slice(0, 2).join(' ') || TITRE_NATURE_PREFIX);
  const rest = hasPrefix ? raw.slice(TITRE_NATURE_PREFIX.length).trim() : raw.slice(t1.length).trim();
  const [t2, t3] = splitRestIntoTwoBalancedBlocks(rest);

  const seed = hashSeed(`${defi.id}:titre`);
  const natureTrap = TITRE_NATURE_TRAPS[seed % TITRE_NATURE_TRAPS.length];
  const vagueTrap = TITRE_VAGUE_TRAPS[(seed >>> 3) % TITRE_VAGUE_TRAPS.length];

  const existingTexts = new Set([t1, t2, t3, natureTrap, vagueTrap]);

  let horsSujetText = '';
  if (corpus && corpus.length > 0) {
    const others = corpus.filter((d) => d.unitId !== defi.unitId);
    if (others.length > 0) {
      for (let attempt = 0; attempt < others.length; attempt += 1) {
        const candDefi = others[(seed + attempt * 7) % others.length];
        const candRaw = candDefi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
        const candRest = candRaw.startsWith(TITRE_NATURE_PREFIX)
          ? candRaw.slice(TITRE_NATURE_PREFIX.length).trim()
          : candRaw;
        const [c2, c3] = splitRestIntoTwoBalancedBlocks(candRest);
        const pick = (attempt + (seed % 2)) % 2 === 0 ? c2 : c3;
        if (pick.length >= 6 && hasBalancedParens(pick) && !existingTexts.has(pick)) {
          horsSujetText = pick;
          break;
        }
      }
    }
  }
  if (!horsSujetText) {
    const fallbacks = TITRE_FALLBACK_HORS_SUJET.filter(
      (f) => f.unitId !== defi.unitId && !existingTexts.has(f.texteAr),
    );
    horsSujetText = (fallbacks[seed % Math.max(1, fallbacks.length)] ?? TITRE_FALLBACK_HORS_SUJET[0]).texteAr;
  }

  const chips: EtiquetteBanque[] = [
    { id: `${defi.id}:t1`, texteAr: t1, estPiege: false },
    { id: `${defi.id}:t2`, texteAr: t2, estPiege: false },
    { id: `${defi.id}:t3`, texteAr: t3, estPiege: false },
    {
      id: `${defi.id}:trap-nature`,
      texteAr: natureTrap,
      estPiege: true,
      feedbackPiegeAr:
        'في منهجية الباكالوريا ONEC، يُعنَوَن المخطّط الشامل بعبارة «مخطّط تحصيلي» وليس رسمًا أو منحنى أو نصًّا.',
    },
    {
      id: `${defi.id}:trap-vague`,
      texteAr: vagueTrap,
      estPiege: true,
      feedbackPiegeAr:
        'صياغة عامة غير علمية؛ يجب أن يسمّي عنوان المخطّط الظاهرة البيولوجية أو الجيولوجية بدقّة.',
    },
    {
      id: `${defi.id}:trap-hors`,
      texteAr: horsSujetText,
      estPiege: true,
      feedbackPiegeAr:
        'هذه العبارة تخصّ وحدةً أو ظاهرةً أخرى ولا تطابق معطيات المخطّط التحصيلي الحالي.',
    },
  ];

  return {
    titreOfficiel: `${t1} ${t2} ${t3}`,
    blocsAttendus: { t1, t2, t3 },
    expectedChipIds: {
      t1: `${defi.id}:t1`,
      t2: `${defi.id}:t2`,
      t3: `${defi.id}:t3`,
    },
    banqueChips: seededShuffle(chips, `${defi.id}:titre-chips`),
  };
}

/**
 * تقييم المخطّط التحصيلي (الخطوة 1):
 * +0.50 ن لكلّ خانة صحيحة (s1..s4) + 0.50 ن لعنوان المخطّط (t1..t3) → الأقصى 2.50 ن.
 */
export function evaluerSchemaBilan(
  defi: DefiSynthese,
  placements: Record<SchemaSlotId, string | null>,
  titrePlacements?: Record<TitreSlotId, string | null>,
): ResultatSchemaBilan {
  const chipById = new Map(defi.schema.banqueEtiquettes.map((c) => [c.id, c]));
  const expectedBySlot = collectSchemaSlots(defi);
  const details: DetailSchemaSlot[] = [];

  for (const slotId of SCHEMA_SLOT_IDS) {
    const expectedChipId = expectedBySlot[slotId];
    const expectedTexteAr = chipById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[slotId] ?? null;

    if (!placedChipId) {
      details.push({
        slotId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'خانة فارغة — اختر العبارة المناسبة من البنك.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      details.push({
        slotId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'صحيح ومطابق لموضعه في المخطّط.',
      });
      continue;
    }

    const chip = chipById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذه العبارة فخّ غير صحيح علميًا في هذا المخطّط.')
      : 'هذه العبارة صحيحة لكنها تنتمي إلى موضع آخر في المخطّط.';

    details.push({
      slotId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const scoreBoxes = roundQuarter(details.reduce((s, d) => s + d.points, 0));

  let titreResultat: ResultatTitreSchema | undefined;
  if (titrePlacements !== undefined) {
    const titreDefi = construireDefiTitreSchema(defi);
    const titreChipById = new Map(titreDefi.banqueChips.map((c) => [c.id, c]));
    const titreDetails: DetailTitreSlot[] = [];
    let firstTrapFeedback = '';

    for (const slotId of TITRE_SLOT_IDS) {
      const expectedChipId = titreDefi.expectedChipIds[slotId];
      const expectedTexteAr = titreDefi.blocsAttendus[slotId];
      const placedChipId = titrePlacements[slotId] ?? null;

      if (!placedChipId) {
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId: null,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'مقطع فارغ من العنوان.',
        });
      } else if (placedChipId === expectedChipId) {
        titreDetails.push({
          slotId,
          ok: true,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'صحيح وفي ترتيبه.',
        });
      } else {
        const chip = titreChipById.get(placedChipId);
        const fb = chip?.estPiege
          ? (chip.feedbackPiegeAr ?? 'هذا المقطع فخّ منهجي غير مناسب لعنوان المخطّط.')
          : 'مقطع صحيح لكنه في موضع آخر من ترتيب العنوان.';
        if (!firstTrapFeedback && chip?.estPiege) firstTrapFeedback = fb;
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: fb,
        });
      }
    }

    const titreOk = titreDetails.every((d) => d.ok);
    const diagnosticAr = titreOk
      ? 'عنوان علمي كامل ومطابق لمنهجية الباكالوريا.'
      : firstTrapFeedback || titreDetails.find((d) => !d.ok)?.diagnosticAr || 'أعد ترتيب مقاطع العنوان العلمي بدقّة.';

    titreResultat = {
      ok: titreOk,
      points: titreOk ? 0.5 : 0,
      maxPoints: 0.5,
      titreOfficiel: titreDefi.titreOfficiel,
      diagnosticAr,
      details: [titreDetails[0], titreDetails[1], titreDetails[2]],
    };
  }

  const scoreTitre = titreResultat?.points ?? 0;
  const maxScoreTitre = titreResultat ? 0.5 : 0;
  const maxScoreBoxes = 2;
  const maxScore = roundQuarter(maxScoreBoxes + maxScoreTitre);
  const score = roundQuarter(scoreBoxes + scoreTitre);

  return {
    score,
    scoreBoxes,
    maxScoreBoxes,
    scoreTitre,
    maxScoreTitre,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2], details[3]],
    titreResultat,
  };
}

const BLANK_MARKER_RE = /(\{\{t[1-4]\}\})/g;

/** تقطيع القالب النصّي إلى مقاطع نصّ وفراغات {{t1}}..{{t4}} بلا أي حقن HTML. */
export function parseTemplateSegments(templateAr: string): TemplateSegment[] {
  const parts = templateAr.split(BLANK_MARKER_RE);
  const segments: TemplateSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    const match = /^\{\{(t[1-4])\}\}$/.exec(part);
    if (match) {
      segments.push({ kind: 'blank', blankId: match[1] as TexteBlankId });
    } else {
      segments.push({ kind: 'text', text: part });
    }
  }
  return segments;
}

function fillTemplate(
  templateAr: string,
  expectedBlanks: Record<TexteBlankId, string>,
  wordById: Map<string, EtiquetteBanque>,
): string {
  return parseTemplateSegments(templateAr)
    .map((seg) =>
      seg.kind === 'text' ? seg.text : (wordById.get(expectedBlanks[seg.blankId])?.texteAr ?? ''),
    )
    .join('');
}

/**
 * تقييم النصّ العلمي (الخطوة 2):
 * +0.50 ن للمشكل العلمي الصحيح (مقارنة بـ getShuffledProblemes(defi).correctIndex)
 * +0.50 ن لكلّ مصطلح علمي صحيح (t1..t4) → الأقصى 2.50 ن.
 */
export function evaluerTexteScientifique(
  defi: DefiSynthese,
  problemeIdx: number | null,
  placements: Record<TexteBlankId, string | null>,
): ResultatTexteScientifique {
  const shuffledProb = getShuffledProblemes(defi);
  const problemeOk = problemeIdx !== null && problemeIdx === shuffledProb.correctIndex;
  const scoreProbleme = problemeOk ? 0.5 : 0;
  const problemeFeedbackAr =
    problemeIdx !== null && problemeIdx >= 0 && problemeIdx <= 2
      ? shuffledProb.feedbacks[problemeIdx]
      : 'اختر صياغة المشكل العلمي المناسبة قبل التحقّق.';

  const wordById = new Map(defi.texte.banqueMots.map((w) => [w.id, w]));
  const detailsBlanks: DetailTexteBlank[] = [];

  for (const blankId of TEXTE_BLANK_IDS) {
    const expectedChipId = defi.texte.expectedBlanks[blankId];
    const expectedTexteAr = wordById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[blankId] ?? null;

    if (!placedChipId) {
      detailsBlanks.push({
        blankId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'فراغ غير مملوء — اختر المصطلح العلمي المناسب.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      detailsBlanks.push({
        blankId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'مصطلح دقيق في موضعه العلمي.',
      });
      continue;
    }

    const chip = wordById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذا المصطلح فخّ غير مناسب علميًا في هذا الموضع.')
      : 'هذا المصطلح صحيح لكنه يخصّ فراغًا آخر في النصّ العلمي.';

    detailsBlanks.push({
      blankId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const scoreBlanks = roundQuarter(detailsBlanks.reduce((s, d) => s + d.points, 0));
  const score = roundQuarter(scoreProbleme + scoreBlanks);

  const texteCompletModele: TexteCompletModele = {
    introduction: `${defi.texte.introDebut} ${shuffledProb.options[shuffledProb.correctIndex]}`,
    paragraphe1: fillTemplate(defi.texte.paragraphes[0].templateAr, defi.texte.expectedBlanks, wordById),
    paragraphe2: fillTemplate(defi.texte.paragraphes[1].templateAr, defi.texte.expectedBlanks, wordById),
    conclusion: fillTemplate(defi.texte.conclusionTemplateAr, defi.texte.expectedBlanks, wordById),
  };

  return {
    scoreProbleme,
    maxProbleme: 0.5,
    problemeOk,
    problemeFeedbackAr,
    scoreBlanks,
    maxBlanks: 2,
    score,
    maxScore: 2.5,
    ok: score >= 2.5,
    detailsBlanks: [detailsBlanks[0], detailsBlanks[1], detailsBlanks[2], detailsBlanks[3]],
    texteCompletModele,
  };
}
```

## src/components/methodologie/XRayConsigneSheet.tsx

```tsx
// ورقة أشعّة التعليمة السياقية (Contextual X-Ray Bottom Sheet) + نصّ التعليمة القابل للنقر
// يُدمج داخل مواضيع البكالوريا (SujetsOfficiels و EntraineurSujet) لكشف خطّة الفعل الأدائي والفخّ رقم 1 بلمسة واحدة دون مغادرة الورقة.

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, X } from 'lucide-react';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import {
  segmenterConsigneXRay,
  trouverFicheVerbeParId,
  type SegmentConsigneXRay,
} from '../../utils/xrayConsigneSegments';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import {
  demanderPassBac,
  enregistrerUsageXRayAujourdhui,
  estPassBacActif,
  peutUtiliserXRay,
  usagesXRayAujourdhui,
} from '../../utils/passBac';
import { BdiLtr, ScientificText } from '../BdiLtr';

export interface SelectionXRayConsigne {
  consigneTexte: string;
  verbeDeclencheur: string;
  segmentClique: SegmentConsigneXRay;
}

export function ConsigneCliquableXRay({
  texte,
  verbeFallback,
  onOuvrirXRay,
  className = '',
}: {
  texte: string;
  verbeFallback: string;
  onOuvrirXRay: (sel: SelectionXRayConsigne) => void;
  className?: string;
}) {
  const segments = segmenterConsigneXRay(texte);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (!seg.estInteractif) {
          return <ScientificText key={i} text={seg.texte} />;
        }
        return (
          <button
            key={i}
            type="button"
            data-testid={`xray-verb-btn-${i}`}
            onClick={() => {
              sonClic();
              onOuvrirXRay({
                consigneTexte: texte,
                verbeDeclencheur: seg.labelVerbe ?? verbeFallback,
                segmentClique: seg,
              });
            }}
            title={`اضغط لكشف أشعّة «${seg.labelVerbe ?? seg.texte}»`}
            className={`inline cursor-pointer rounded px-0.5 font-extrabold underline decoration-dashed decoration-2 underline-offset-4 transition-colors ${
              seg.estCueExploitation
                ? 'text-honey-ink decoration-honey-ink/70 hover:bg-honey-soft/70'
                : 'text-forest decoration-forest/70 hover:bg-sage-soft/70'
            }`}
          >
            {seg.texte}
          </button>
        );
      })}
    </span>
  );
}

export function XRayConsigneSheet({
  selection,
  onFermer,
}: {
  selection: SelectionXRayConsigne | null;
  onFermer: () => void;
}) {
  useOverlayBackGuard(Boolean(selection), onFermer);
  if (!selection) return null;

  const guide = preparerBoussoleConsigne(selection.verbeDeclencheur, selection.consigneTexte);
  const ficheVerbe = trouverFicheVerbeParId(selection.segmentClique.verbeId);
  const estCue = Boolean(selection.segmentClique.estCueExploitation);

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="أشعّة التعليمة الفورية X-Ray"
      data-testid="xray-bottom-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="fixed inset-0 z-[96] flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4"
    >
      <div className="max-h-[78dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 pb-6 shadow-2xl sm:rounded-3xl sm:p-5">
        {/* مقبض السحب العلوي */}
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                أشعّة التعليمة الفورية · «{selection.segmentClique.labelVerbe ?? selection.segmentClique.texte}»
              </span>
            </p>
            <h2 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
              {guide.libelleTypeTache}
            </h2>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-xray-sheet"
            onClick={onFermer}
            aria-label="إغلاق أشعّة التعليمة"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft hover:border-forest hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-3.5 text-xs leading-relaxed">
          {/* 1. نوع المهمّة ودور الفعل + النطاق والوقت */}
          <div className="rounded-2xl border border-forest/25 bg-sage-soft/30 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-forest">
                {estCue
                  ? 'إشارة مهمّة مركّبة (استغلال وثيقة إلزامي)'
                  : `المطلوب بدقّة عند «${ficheVerbe?.verbe ?? guide.verbePrincipal}»`}
              </p>
              {guide.positionBacEstimee.tempsMax > 0 && (
                <span className="tnum rounded-md bg-paper px-2 py-0.5 text-[11px] font-black text-forest">
                  <BdiLtr>
                    {guide.positionBacEstimee.tempsMin}–{guide.positionBacEstimee.tempsMax}
                  </BdiLtr>{' '}
                  د
                </span>
              )}
            </div>
            <p className="mt-1 font-semibold text-ink">
              {estCue
                ? 'عبارة «باستغلالك للوثيقة / انطلاقًا من» تعني أنّ القفز للجواب المباشر من الحفظ يُسقط 70% من العلامة: ابدأ باستغلال كلّ شكل ثمّ استنتج ثمّ ركّب.'
                : ficheVerbe?.roleExact ?? guide.raisonTypeTache}
            </p>
            {(guide.figuresDetectees.length > 0 || guide.documentsDetectes.length > 0) && (
              <p className="mt-2 border-t border-forest/15 pt-2 text-[11px] font-extrabold text-forest-deep">
                السندات المطلوبة:{' '}
                {Array.from(new Set([...guide.figuresDetectees, ...guide.documentsDetectes])).join(
                  ' · ',
                )}
              </p>
            )}
          </div>

          {guide.alerteCameleon && (
            <div className="rounded-2xl border border-honey-line bg-honey-soft/55 px-3.5 py-2.5 font-bold text-honey-ink">
              {guide.alerteCameleon}
            </div>
          )}

          {guide.contraintesDetectees.length > 0 && (
            <div className="rounded-2xl border border-clay/30 bg-clay/8 px-3.5 py-2.5">
              <p className="font-black text-clay">قيد دقيق في التعليمة:</p>
              <p className="mt-0.5 font-semibold text-ink">
                {guide.contraintesDetectees[0].label} — {guide.contraintesDetectees[0].reglePapier}
              </p>
            </div>
          )}

          {/* 2. الخطوات المرتّبة على ورقة الإجابة مع توزيع 0.25 ن */}
          <div>
            <p className="font-black text-ink">
              الخطوات المرتّبة على ورقتك وتوزيع الـ <BdiLtr>0.25</BdiLtr> ن:
            </p>
            <ol className="mt-2 space-y-2">
              {guide.operationsCachees.length > 0
                ? guide.operationsCachees.slice(0, 4).map((op) => (
                    <li
                      key={op.ordre}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(op.ordre)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-black">{op.titre}</span>
                          <span className="tnum shrink-0 rounded bg-sage-soft px-1.5 py-0.5 text-[10px] font-black text-forest">
                            <BdiLtr>{op.baremeEstime}</BdiLtr> ن
                          </span>
                        </div>
                        <p className="mt-0.5 font-semibold text-ink-soft">{op.detail}</p>
                      </div>
                    </li>
                  ))
                : guide.planFeuilleExamen.slice(0, 4).map((etape, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(idx + 1)}
                      </span>
                      <span className="font-semibold">{etape}</span>
                    </li>
                  ))}
            </ol>
          </div>

          {/* 3. الفخّ رقم 1 الذي يضيّع العلامة */}
          <div className="rounded-2xl border border-clay/40 bg-clay/10 p-3.5">
            <p className="inline-flex items-center gap-1.5 font-black text-clay">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الفخّ رقم 1 الذي يُضيع العلامة:</span>
            </p>
            <p className="mt-1 font-semibold text-ink">
              {ficheVerbe?.formuleInterdite ?? guide.piegesAEviter[0]}
            </p>
          </div>

          {/* 4. صيغة مضمونة */}
          {(ficheVerbe?.formuleGarantie || guide.formulesGaranties[0]) && (
            <div className="rounded-2xl border border-forest/30 bg-paper p-3">
              <p className="inline-flex items-center gap-1.5 font-black text-forest">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>صيغة 20/20 جاهزة للورقة:</span>
              </p>
              <p className="mt-1 font-semibold text-ink-soft">
                {ficheVerbe?.formuleGarantie ?? guide.formulesGaranties[0]}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onFermer}
            className="btn btn-primary min-h-[44px] w-full text-xs font-extrabold"
          >
            فهمت — العودة لورقة الموضوع
          </button>
        </div>
      </div>
    </div>
  );
}

/** خطاف بسيط لإدارة فتح وإغلاق ورقة X-Ray داخل أيّ شاشة امتحان */
export function useXRayConsigneSheet() {
  const [selection, setSelection] = useState<SelectionXRayConsigne | null>(null);
  return {
    selectionXRay: selection,
    ouvrirXRay: (sel: SelectionXRayConsigne) => {
      const actif = estPassBacActif();
      if (!peutUtiliserXRay(usagesXRayAujourdhui(), actif)) {
        demanderPassBac('xray');
        return;
      }
      if (!actif) {
        enregistrerUsageXRayAujourdhui();
      }
      setSelection(sel);
    },
    fermerXRay: () => setSelection(null),
  };
}
```

