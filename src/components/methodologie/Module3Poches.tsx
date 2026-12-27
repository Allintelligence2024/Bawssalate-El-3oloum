// Station 01 — اقرأ السند والتعليمة (Lot S1-B):
// جولة قياسية من 3 تحدّيات: 2 × «مفاتيح السند بأشعّة X» + 1 × «مفاتيح التعليمة».
// وضع البنك (تحدّي وحيد customDefis.length === 1): يفتح مباشرةً تحدّي «مفاتيح التعليمة».

import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import {
  DEFIS_POCHES_V2,
  consigneContinue,
  evaluerDefiPoches,
  specStrictDeDefi,
  type ResultatPoches,
  type DefiPochesV2,
} from '../../data/methodologie/academie8Min';
import {
  DEFIS_SANAD,
} from '../../data/methodologie/sanadDefis';
import { normalizeWordSelection, type DefiSanad } from './sanadEngine';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerCartePoche,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import { XRayConsigneSheet, useXRayConsigneSheet } from './XRayConsigneSheet';
import { segmenterConsigneXRay } from '../../utils/xrayConsigneSegments';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  statutStationHonnnete,
  type EtatRevanche,
} from './MethodoSessionEngine';
import { BandeauRevanche, BoutonAideStation } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import EtapeLectureSanad, {
  evaluerLectureSanad,
  isSanadReady,
  type SanadPicks,
  type SanadValidationPayload,
} from './EtapeLectureSanad';
import SanadContextCard from './SanadContextCard';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiPochesV2[];
  learnedUnitIds?: readonly string[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type SessionItem =
  | { kind: 'sanad'; id: string; unitId: string; defi: DefiSanad }
  | { kind: 'consigne'; id: string; unitId: string; defi: DefiPochesV2 };

const REGLE_OR_FIN = 'اقرأ السند بـ 3 مفاتيح ثمّ سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا';
const EMPTY_PICKS: SanadPicks = { domaine: null, facteur: null, objectif: null };

function fmtStrict(n: number): string {
  return n.toFixed(2);
}

/** مطابقة عدد الكلمات بالعربية السليمة: كلمة واحدة / كلمتان / 3..10 كلمات / >=11 كلمة. */
export function formatCompteurMots(n: number): string {
  if (n <= 0) return '0 كلمة';
  if (n === 1) return 'كلمة واحدة';
  if (n === 2) return 'كلمتان';
  if (n >= 3 && n <= 10) return `${n} كلمات`;
  return `${n} كلمة`;
}

function getPocheUnitId(defi: DefiPochesV2): string {
  const maybeUnit = (defi as { unitId?: string; uniteId?: string }).unitId
    ?? (defi as { unitId?: string; uniteId?: string }).uniteId;
  return maybeUnit && /^u\d+$/.test(maybeUnit) ? maybeUnit : 'u1';
}

function selectSanadPair(learnedUnitIds?: readonly string[]): [DefiSanad, DefiSanad] {
  const picked = pickRotatedChallenges({
    pool: DEFIS_SANAD,
    learnedUnitIds: learnedUnitIds ?? [],
    count: 2,
    history: chargerRotation().sanad,
  });
  return [picked[0], picked[1]];
}

export default function Module3Poches({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirBac2026,
  onOuvrirGps,
  onOuvrirCarnet,
  customDefis,
  learnedUnitIds,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: Props) {
  const { selectionXRay: xraySel, ouvrirXRay, fermerXRay } = useXRayConsigneSheet({ freeMode: true });
  const modeBanque = Boolean(customDefis && customDefis.length === 1);

  // تثبيت الزوج المختار طوال الجلسة حتى لا يُعاد الترتيب عند تحديث localStorage أثناء الحلّ.
  const [sanadPair] = useState<[DefiSanad, DefiSanad]>(() => selectSanadPair(learnedUnitIds));

  const sessionItems = useMemo<SessionItem[]>(() => {
    if (modeBanque && customDefis?.[0]) {
      const d = customDefis[0];
      return [{ kind: 'consigne', id: d.id, unitId: getPocheUnitId(d), defi: d }];
    }
    const [s1, s2] = sanadPair;
    const consigneDefi = customDefis?.[0] ?? DEFIS_POCHES_V2[0];
    return [
      { kind: 'sanad', id: s1.id, unitId: s1.unitId, defi: s1 },
      { kind: 'sanad', id: s2.id, unitId: s2.unitId, defi: s2 },
      { kind: 'consigne', id: consigneDefi.id, unitId: getPocheUnitId(consigneDefi), defi: consigneDefi },
    ];
  }, [modeBanque, customDefis, sanadPair]);

  const totalMaxDefis = useMemo(
    () =>
      sessionItems.reduce(
        (acc, item) =>
          acc +
          (item.kind === 'sanad'
            ? 1
            : specStrictDeDefi(item.defi).requiredGroups.length * 0.25 + 0.25),
        0,
      ),
    [sessionItems],
  );

  const [intro, setIntro] = useState(!(skipIntro || modeBanque));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<'principal' | 'revanche'>('principal');
  const [index, setIndex] = useState(0);

  // حالة تحدّي السند (Sanad)
  const [sanadPicks, setSanadPicks] = useState<SanadPicks>(EMPTY_PICKS);
  const [sanadDeductionIdx, setSanadDeductionIdx] = useState<0 | 1 | 2 | null>(null);
  const [sanadValidation, setSanadValidation] = useState<SanadValidationPayload | null>(null);

  // حالة تحدّي التعليمة (Consigne) — نخزّن الفهارس لتفادي تظليل الكلمات المكرّرة معًا
  const [surlignesIndices, setSurlignesIndices] = useState<number[]>([]);
  const [etape1Confirmee, setEtape1Confirmee] = useState(false);
  const [piegeChoisi, setPiegeChoisi] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatPoches | null>(null);

  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [scoresParDefi, setScoresParDefi] = useState<Record<string, number>>({});
  const pointsSession = useMemo(
    () => Number(Object.values(scoresParDefi).reduce((sum, v) => sum + v, 0).toFixed(2)),
    [scoresParDefi],
  );
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [revanche, setRevanche] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [termine, setTermine] = useState(false);

  const item = sessionItems[index] ?? sessionItems[0];
  const enRevanche = phase === 'revanche';
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  // متغيرات خاصة بتحدّي التعليمة عند نشوئه
  const consigneDefi = item.kind === 'consigne' ? item.defi : DEFIS_POCHES_V2[0];
  const segments = consigneDefi.segments ?? [];
  const tokens = consigneDefi.consigneJetons;
  const spec = useMemo(() => specStrictDeDefi(consigneDefi), [consigneDefi]);
  const requiredTokenSet = useMemo(() => new Set(spec.requiredGroups.flatMap((g) => [...g.tokenIds])), [spec]);
  const toleratedSet = useMemo(() => new Set(spec.toleratedTokenIds), [spec]);
  const toutRempliConsigne = etape1Confirmee && piegeChoisi !== null;
  const sanadAllLensesPlaced =
    normalizeWordSelection(sanadPicks.domaine).length > 0 &&
    normalizeWordSelection(sanadPicks.facteur).length > 0 &&
    normalizeWordSelection(sanadPicks.objectif).length > 0;
  const sanadPret = isSanadReady(sanadPicks, sanadDeductionIdx);
  const surlignesTokensUniques = useMemo(
    () => [...new Set(surlignesIndices.map((idx) => tokens[idx]).filter((t): t is string => Boolean(t)))],
    [surlignesIndices, tokens],
  );

  const lignesPlanPostValide = useMemo(() => {
    if (!resultat?.strict) return [] as string[];
    const byId = new Map(spec.requiredGroups.map((g) => [g.id, g]));
    return resultat.strict.groupesValides
      .map((id) => byId.get(id)?.planStepAr)
      .filter((x): x is string => Boolean(x));
  }, [resultat, spec]);

  const estSoumis = validee || (item.kind === 'consigne' && resultat !== null);

  function computeSessionPct(pts: number): number {
    if (totalMaxDefis <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((pts / totalMaxDefis) * 100)));
  }

  function resetDefi() {
    setSanadPicks(EMPTY_PICKS);
    setSanadDeductionIdx(null);
    setSanadValidation(null);
    setSurlignesIndices([]);
    setEtape1Confirmee(false);
    setPiegeChoisi(null);
    setResultat(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function basculerToken(tokIndex: number) {
    if (validee) return;
    sonClic();
    setSurlignesIndices((p) => (p.includes(tokIndex) ? p.filter((x) => x !== tokIndex) : [...p, tokIndex]));
    setResultat(null);
  }

  function validerSanad() {
    if (item.kind !== 'sanad' || validee || !sanadPret || sanadDeductionIdx === null) return;
    const payload = evaluerLectureSanad(item.defi, sanadPicks, sanadDeductionIdx);
    setSanadValidation(payload);
    appliquerRotationResult(
      chargerRotation(),
      'sanad',
      [item.id],
      payload.score.isMastered ? [item.id] : [],
    );

    if (payload.score.isMastered) {
      sonJuste();
      const pts = calculerPointsEssai(payload.score.maxTotal, essaisRates);
      setPointsActuel(pts);
      setScoresParDefi((prev) => ({
        ...prev,
        [item.id]: Math.max(prev[item.id] ?? 0, pts),
      }));
      setValidee(true);
      enregistrerCartePoche(item.id, pts, payload.score.maxTotal);
      onCustomDefiComplete?.(item.id);
      setMasteredIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      trackBetaEvent(
        'station_step_result',
        {
          stationId: 'poches',
          challengeId: item.id,
          score: pts,
          maxScore: payload.score.maxTotal,
          passedFirstTry: essaisRates === 0,
          wentToRevenge: enRevanche,
          durationSec: 0,
        },
        'poches',
      );
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, item.id));
      return;
    }

    sonFaux();
    const pts = payload.score.scoreTotal;
    setPointsActuel(pts);
    setScoresParDefi((prev) => ({
      ...prev,
      [item.id]: Math.max(prev[item.id] ?? 0, pts),
    }));
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    setValidee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, item.id));

    const realUnitId = item.defi.unitId || 'u1';
    enregistrerErreurMethodo({
      id: `methodo-poches-${item.id}`,
      uniteId: realUnitId,
      competence: 'consigne',
      sourceId: `poches:${item.id}`,
      titre: `قراءة السند (${item.defi.uniteLabel})`,
      detail: payload.errorsAr.join(' '),
    });
    try {
      recordMistake({
        id: `station:poches:${item.id}`,
        source: 'station',
        unitId: realUnitId,
        titleAr: `قراءة السند (${item.defi.uniteLabel})`,
        mistakeSummaryAr: (payload.errorsAr[0] ?? 'التقاط مفاتيح السند غير مكتمل.').slice(0, 120),
        correctRuleAr: item.defi.regleOr,
        questionPromptAr: 'ما الترتيب الصحيح لالتقاط مفاتيح السند قبل الوثائق؟',
        options: ['① المجال ← ② المتدخّل ← ③ الهدف', 'البدء مباشرة بحلّ الوثائق دون قراءة السند'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function validerConsigne() {
    if (item.kind !== 'consigne' || validee || !toutRempliConsigne) return;
    const defi = item.defi;
    const res = evaluerDefiPoches(defi, {
      jetons: [],
      blocs: [],
      amorceIdx: null,
      segmentsSurlignes: surlignesTokensUniques,
      choixPiegeId: piegeChoisi,
    });
    setResultat(res);
    const realUnitId = item.unitId;
    const maxTotalRes = res.maxScore ?? res.strict?.maxTotal ?? 2;
    const scorePartiel = res.strict?.scoreTotal ?? res.score ?? 0;

    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(maxTotalRes, essaisRates);
      setPointsActuel(pts);
      setScoresParDefi((prev) => ({
        ...prev,
        [defi.id]: Math.max(prev[defi.id] ?? 0, pts),
      }));
      setValidee(true);
      enregistrerCartePoche(defi.id, pts, maxTotalRes);
      onCustomDefiComplete?.(defi.id);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      trackBetaEvent(
        'station_step_result',
        {
          stationId: 'poches',
          challengeId: defi.id,
          score: pts,
          maxScore: maxTotalRes,
          passedFirstTry: essaisRates === 0,
          wentToRevenge: enRevanche,
          durationSec: 0,
        },
        'poches',
      );
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
      return;
    }

    sonFaux();
    setPointsActuel(scorePartiel);
    setScoresParDefi((prev) => ({
      ...prev,
      [defi.id]: Math.max(prev[defi.id] ?? 0, scorePartiel),
    }));
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, defi.id));
    enregistrerErreurMethodo({
      id: `methodo-poches-${defi.id}`,
      uniteId: realUnitId,
      competence: 'consigne',
      sourceId: `poches:${defi.id}`,
      titre: `تفكيك التعليمة (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:poches:${defi.id}`,
        source: 'station',
        unitId: realUnitId,
        titleAr: `تفكيك التعليمة (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'تفكيك التعليمة غير مكتمل.').slice(0, 120),
        correctRuleAr: 'فكّك التعليمة: فعل ← موضوع ← معيار، وحدّد البنية قبل الكتابة.',
        questionPromptAr: 'ما أول خطوة صحيحة لفكّ التعليمة؟',
        options: ['فعل ← موضوع ← معيار ثم البنية', 'أكتب مباشرة دون تفكيك التعليمة'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function forcerModele() {
    if (item.kind !== 'consigne') return;
    // إصلاح D5: استدعاء واحد فقط لـ incrementerBoucleRevanche.
    setRevanche((r) => incrementerBoucleRevanche(r, item.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    const bonsTokens = spec.requiredGroups.flatMap((g) => [...g.tokenIds]);
    const bonsIndices = tokens
      .map((t, idx) => (bonsTokens.includes(t) ? idx : -1))
      .filter((idx) => idx >= 0);
    const bonChoix = item.defi.choixPiege?.find((c) => c.correct)?.id ?? null;
    setSurlignesIndices(bonsIndices);
    setEtape1Confirmee(true);
    setPiegeChoisi(bonChoix);
    setResultat(
      evaluerDefiPoches(item.defi, {
        jetons: [],
        blocs: [],
        amorceIdx: null,
        segmentsSurlignes: bonsTokens,
        choixPiegeId: bonChoix,
      }),
    );
    setValidee(true);
    if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, item.id));
  }

  function suivant() {
    sonClic();
    const scorePct = computeSessionPct(pointsSession);
    if (enRevanche) {
      const restants = revanche.file;
      if (restants.length > 0) {
        const ni = sessionItems.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      cloreErreursSiStationReussie('poches', scorePct);
      setTermine(true);
      onTerminer?.(masteredIds);
      return;
    }
    if (index < sessionItems.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('poches', scorePct);
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  function ouvrirXray() {
    if (item.kind !== 'consigne') return;
    sonClic();
    const consigne = consigneContinue(item.defi);
    const segs = segmenterConsigneXRay(consigne);
    const seg = segs.find((s) => s.estInteractif) ?? segs[0];
    const verbe = segments.find((s) => s.type === 'trigger')?.texte.trim() ?? item.defi.requiredTokens[0];
    if (seg) ouvrirXRay({ consigneTexte: consigne, verbeDeclencheur: verbe, segmentClique: seg });
  }

  const totalCount = sessionItems.length;

  if (termine) {
    return (
      <FocusShell
        titre="اقرأ السند والتعليمة"
        progression={{ actuel: totalCount, total: totalCount, pct: 100 }}
        onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
        testId="module-3-poches-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {aideUtilisee ? 'أُكملت — راجع الأخطاء لتثبيتها' : 'متقَنة من المحاولة الأولى'}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: {REGLE_OR_FIN}
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / ${totalMaxDefis.toFixed(2)}`}</BdiLtr> ن
          </p>
          {onOuvrirBac2026 && (
            <button
              type="button"
              data-testid="poches-bac2026-btn"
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
              data-testid="poches-next-module-btn"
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
        </section>
      </FocusShell>
    );
  }

  // زرّ إجراءات سفلي وحيد (لا زرّين متنافسين أبدًا — صفر revanche forcée)
  const footer = estSoumis ? (
    <button
      type="button"
      data-testid="poches-continue-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{index < totalCount - 1 ? 'التالي' : 'إنهاء المحطّة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : item.kind === 'sanad' ? (
    sanadAllLensesPlaced && sanadDeductionIdx === null ? (
      <button
        type="button"
        data-testid="sanad-scroll-deduction-btn"
        onClick={() => {
          sonClic();
          document.getElementById('sanad-deduction-card')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>أكمل سؤال التحقّق ↓</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="sanad-validate-btn"
        disabled={!sanadPret}
        onClick={validerSanad}
        className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
      >
        <span>تحقّق</span>
      </button>
    )
  ) : !etape1Confirmee ? (
    <button
      type="button"
      data-testid="poches-confirmer-surlignage-btn"
      disabled={surlignesIndices.length === 0}
      onClick={() => {
        sonClic();
        setEtape1Confirmee(true);
      }}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تأكيد التسطير</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="poches-validate-btn"
      disabled={!toutRempliConsigne}
      onClick={validerConsigne}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell
      titre="اقرأ السند والتعليمة"
      progression={{ actuel: index + 1, total: totalCount }}
      onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
      footerAction={intro ? null : footer}
      testId="module-3-poches"
    >
      <div className="space-y-3.5 pb-6 pt-1">
        {intro ? (
          <section data-testid="poches-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
              الطريقة في 10 ثوانٍ
            </p>
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              اقرأ السند والتعليمة بعين متفوّق
            </h2>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① التقط 3 مفاتيح من السند الخام (المجال · المتدخّل · الهدف) قبل رؤية الوثائق.</li>
              <li>② شاهد السند بأشعّة X كيف يتلخّص في 3 عبارات فقط.</li>
              <li>③ فكّك أفعال التعليمة وتجنّب فخّ الورقة.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="poches-ecran-zero-start-btn"
              className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm"
            >
              <span>ابدأ الجولة (3 تحدّيات)</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                تحدّي <BdiLtr>{index + 1}</BdiLtr> من <BdiLtr>{totalCount}</BdiLtr>
              </p>
              <BoutonAideStation
                onOuvrirGps={onOuvrirGps}
                onOuvrirCarnet={onOuvrirCarnet}
                onRappelRegle={() => setIntro(true)}
              />
            </div>

            {enRevanche && <BandeauRevanche restants={revanche.file.length} />}

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-300">
              {item.defi.uniteLabel}
            </span>

            {item.kind === 'sanad' ? (
              <EtapeLectureSanad
                key={item.id}
                defi={item.defi}
                picks={sanadPicks}
                onChangePicks={setSanadPicks}
                deductionIdx={sanadDeductionIdx}
                onChangeDeduction={setSanadDeductionIdx}
                validation={sanadValidation}
              />
            ) : (
              <>
                {index === 0 && !enRevanche && (
                  <p
                    data-testid="poches-ligne-guidage"
                    className="px-1 text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]"
                  >
                    سطّر كلّ متطلّب في التعليمة، ثمّ اكشف فخّ الورقة.
                  </p>
                )}

                {(item.defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
                  <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة
                  </p>
                )}

                {/* سياق التمرين (السند) للتعليمات التي تشير إلى وثيقة أو جدول */}
                {item.defi.sanad && (
                  <SanadContextCard
                    texte={item.defi.sanad}
                    defaultOpen={true}
                    label="سياق التمرين (السند)"
                  />
                )}

                {/* ① القلم الفسفوري */}
                {etape1Confirmee ? (
                  <LigneEtape
                    testId="poches-etape1-resume"
                    texte={`① سطّرتَ ${formatCompteurMots(surlignesIndices.length)}`}
                    estSoumis={estSoumis}
                    onEdit={() => {
                      sonClic();
                      setEtape1Confirmee(false);
                      setResultat(null);
                    }}
                  />
                ) : (
                  <section data-testid="poches-etape1" className="studio-card studio-enter space-y-2.5 p-4">
                    <p className="text-xs font-black text-[var(--studio-ink)]">① سطّر بقلمك الفسفوري</p>
                    <div
                      dir="rtl"
                      data-testid="poches-consigne-continue"
                      className="rounded-lg bg-white px-3 py-3 dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
                    >
                      <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                        {tokens.map((tok, ti) => {
                          const actif = surlignesIndices.includes(ti);
                          const estRequis = requiredTokenSet.has(tok);
                          const estTolere = toleratedSet.has(tok);
                          let cls = actif
                            ? 'rounded bg-sky-500/20 px-1 font-extrabold cursor-pointer dark:bg-sky-400/25'
                            : 'rounded px-0.5 cursor-pointer';
                          let suffix = '';
                          if (resultat?.strict && estRequis) {
                            const groupeOk = spec.requiredGroups.some(
                              (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                            );
                            if (groupeOk) {
                              cls = 'rounded bg-emerald-200/70 px-0.5 cursor-pointer dark:bg-emerald-500/30';
                              suffix = ' ✓';
                            } else {
                              cls = 'rounded px-0.5 cursor-pointer ring-1 ring-dashed ring-amber-500';
                              suffix = ' مفقود';
                            }
                          } else if (resultat?.strict && actif && !estRequis && !estTolere) {
                            cls = 'rounded bg-rose-200/70 px-0.5 cursor-pointer line-through dark:bg-rose-500/25';
                            suffix = ' −0.25';
                          } else if (resultat?.strict && actif && estTolere) {
                            cls = 'rounded bg-amber-200/40 px-0.5 cursor-pointer dark:bg-amber-500/20';
                          }
                          return (
                            <span key={`${tok}-${ti}`}>
                              <button
                                type="button"
                                data-testid={`poches-token-${ti}`}
                                aria-pressed={actif}
                                disabled={validee || Boolean(resultat)}
                                onClick={() => basculerToken(ti)}
                                className={cls}
                              >
                                <ScientificText text={tok} />
                                {suffix}
                              </button>
                              {ti < tokens.length - 1 ? ' ' : null}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p data-testid="poches-compteur" className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                        {surlignesIndices.length > 0
                          ? `سطّرتَ ${formatCompteurMots(surlignesIndices.length)}`
                          : 'انقر على الكلمات التي تحدّد طريقة الإجابة والمطلوب في الباك'}
                      </p>
                      {surlignesIndices.length > 0 && (
                        <button
                          type="button"
                          data-testid="poches-effacer-btn"
                          onClick={() => {
                            sonClic();
                            setSurlignesIndices([]);
                            setResultat(null);
                          }}
                          className="text-[11px] font-bold text-[var(--studio-ink-muted)] underline underline-offset-2"
                        >
                          مسح التسطير
                        </button>
                      )}
                    </div>
                  </section>
                )}

                {/* ② فخّ ورقة التلميذ */}
                {etape1Confirmee && (
                  <section data-testid="poches-etape2" className="studio-card studio-enter space-y-2.5 p-4">
                    <p className="text-xs font-black text-[var(--studio-ink)]">② فخّ ورقة التلميذ</p>
                    <p
                      data-testid="poches-copie-piegee"
                      className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
                    >
                      <ScientificText text={item.defi.copiePiegee ?? ''} />
                    </p>
                    <p className="text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
                      {item.defi.questionPiege}
                    </p>
                    <div className="space-y-1.5" role="radiogroup" aria-label="حكمك على ورقة التلميذ">
                      {(item.defi.choixPiege ?? []).map((c) => {
                        const sel = piegeChoisi === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            role="radio"
                            aria-checked={sel}
                            data-testid={`poches-piege-${c.id}`}
                            disabled={validee}
                            onClick={() => {
                              sonClic();
                              setPiegeChoisi(c.id);
                              setResultat(null);
                            }}
                            className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                              sel
                                ? 'border-sky-600 bg-sky-500/15 ring-1 ring-sky-500/40 dark:border-sky-400 dark:bg-sky-400/20'
                                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                            }`}
                          >
                            {c.texte}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {resultat?.strict && (
                  <div
                    dir="rtl"
                    data-testid="poches-consigne-verdict"
                    className="rounded-lg bg-white px-3 py-3 dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
                  >
                    <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                      {tokens.map((tok, ti) => {
                        const actif = surlignesIndices.includes(ti);
                        const estRequis = requiredTokenSet.has(tok);
                        const estTolere = toleratedSet.has(tok);
                        let cls = 'rounded px-0.5';
                        let suffix = '';
                        if (estRequis) {
                          const groupeOk = spec.requiredGroups.some(
                            (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                          );
                          if (groupeOk) {
                            cls = 'rounded bg-emerald-200/70 px-0.5 dark:bg-emerald-500/30';
                            suffix = ' ✓';
                          } else {
                            cls = 'rounded px-0.5 ring-1 ring-dashed ring-amber-500';
                            suffix = ' مفقود';
                          }
                        } else if (actif && !estTolere) {
                          cls = 'rounded bg-rose-200/70 px-0.5 line-through dark:bg-rose-500/25';
                          suffix = ' −0.25';
                        } else if (actif && estTolere) {
                          cls = 'rounded bg-amber-200/40 px-0.5 dark:bg-amber-500/20';
                        }
                        return (
                          <span key={`${tok}-${ti}`}>
                            <span className={cls}>
                              <ScientificText text={tok} />
                              {suffix}
                            </span>
                            {ti < tokens.length - 1 ? ' ' : null}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                )}

                {resultat && (
                  <section
                    data-testid="poches-bareme"
                    className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
                  >
                    {resultat.strict ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black">سلم التنقيط الصارم</p>
                          <p className="font-black">
                            <BdiLtr>{`${fmtStrict(resultat.strict.scoreTotal)} / ${fmtStrict(resultat.strict.maxTotal)}`}</BdiLtr> ن
                          </p>
                        </div>
                        {spec.requiredGroups.map((g) => {
                          const okG = resultat.strict!.groupesValides.includes(g.id);
                          return (
                            <p key={g.id}>
                              {okG ? '✓' : '✗'} «{g.labelAr}»{okG ? '' : ' (منسيّ)'}:{' '}
                              <BdiLtr>{`${okG ? '+' : ''}${fmtStrict(okG ? 0.25 : 0)}`}</BdiLtr> ن
                            </p>
                          );
                        })}
                        {resultat.strict.noiseTokenIds.length > 0 && (
                          <p>
                            ✗ كلمات زائدة («{resultat.strict.noiseTokenIds.join('»، «')}»):{' '}
                            <BdiLtr>{`−${fmtStrict(resultat.strict.noiseTokenIds.length * 0.25)}`}</BdiLtr> ن
                          </p>
                        )}
                        <p>
                          {resultat.strict.scoreEtape2 > 0 ? '✓' : '✗'} كشف فخّ الورقة:{' '}
                          <BdiLtr>{`${resultat.strict.scoreEtape2 > 0 ? '+' : ''}${fmtStrict(resultat.strict.scoreEtape2)}`}</BdiLtr> ن
                        </p>
                        {resultat.strict.noiseTokenIds.length > 0 && (
                          <p className="text-[var(--studio-ink-muted)]">
                            سطّرتَ كلمات سياق لا تغيّر طريقة الجواب — القلم الفسفوري للأفعال والقيود فقط.
                          </p>
                        )}
                        {lignesPlanPostValide.length > 0 && (
                          <div
                            data-testid="poches-plan-post"
                            className="mt-2 space-y-1 rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 dark:border-emerald-800/60 dark:bg-[#122A23]"
                          >
                            <p className="font-black">✍️ خطّة ورقتك في الباك</p>
                            {lignesPlanPostValide.map((l, i) => (
                              <p key={l}>{`${i + 1}) ${l}`}</p>
                            ))}
                            <p className="pt-1 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                              القاعدة الذهبية: {REGLE_OR_FIN}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="font-black">
                          نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr>
                        </p>
                        {resultat.details.map((d) => (
                          <p key={d.etape}>
                            {d.etape} (<BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن): {d.message}
                          </p>
                        ))}
                      </>
                    )}
                  </section>
                )}

                {resultat && !resultat.ok && (
                  <div
                    role="alert"
                    data-testid="poches-feedback-ambre"
                    className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
                  >
                    {resultat.manquants.length > 0 && (
                      <p>
                        {resultat.manquants.map((m) => (
                          <span key={m} className="mx-0.5 rounded bg-amber-200/80 px-1 dark:bg-amber-500/35">
                            نسيتَ «{m}» ← ضاع نصف السؤال!
                          </span>
                        ))}
                      </p>
                    )}
                    {resultat.decoratifs.length > 0 && (
                      <p>زدتَ تسطير «{resultat.decoratifs.join('، ')}» وهو ليس خطوة مطلوبة.</p>
                    )}
                    <p>{item.defi.feedbackPiege}</p>
                    <button
                      type="button"
                      data-testid="poches-retry-btn"
                      onClick={() => {
                        sonClic();
                        resetDefi();
                      }}
                      className="studio-btn-quiet mt-1 min-h-[40px] w-full px-3 text-xs font-extrabold"
                    >
                      أعد المحاولة (اختياري)
                    </button>
                  </div>
                )}

                {resultat && (
                  <button
                    type="button"
                    data-testid="poches-xray-btn"
                    onClick={ouvrirXray}
                    className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
                  >
                    تفصيل التعليمة (X-Ray)
                  </button>
                )}

                {!validee && enRevanche && essaisRates >= 2 && (
                  <button
                    type="button"
                    onClick={forcerModele}
                    className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
                  >
                    أرني الصياغة الصحيحة (محاولة أخيرة)
                  </button>
                )}
              </>
            )}
          </>
        )}
        <XRayConsigneSheet selection={xraySel} onFermer={fermerXRay} />
      </div>
    </FocusShell>
  );
}

/** ملخّص المرحلة 1 بلون محايد/أزرق هادئ — صفر أخضر قبل «تحقّق». */
function LigneEtape({ testId, texte, onEdit, estSoumis = false }: { testId: string; texte: string; onEdit: () => void; estSoumis?: boolean }) {
  return (
    <div
      data-testid={testId}
      className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2 dark:border-sky-400/30 dark:bg-sky-400/10"
    >
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
        {texte}
      </p>
      {!estSoumis && (
        <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[40px] shrink-0 px-3 text-[11px]">
          [تعديل]
        </button>
      )}
    </div>
  );
}
