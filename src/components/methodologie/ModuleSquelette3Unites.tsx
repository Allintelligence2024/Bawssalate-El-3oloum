// Station 02 — حلّل وقارن الوثائق: 3 mécaniques (صَفِّ الورقة → ابْنِ التحليل → عَين المصحّح).
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import { GRAPH_DEFIS, type DefiGraphe } from '../../data/methodologie/academie8Min';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerErreurMethodo,
  enregistrerTourSquelette,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import CourbeInteractive from './CourbeInteractive';
import {
  buildPhraseS02,
  CHOIX_VIDE_S02,
  etape2Complete,
  libelleTendance,
  tendanceAttendue,
  validerStation02,
  type ChoixStation02,
  type ResultatStation02,
} from './station02Engine';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  type EtatRevanche,
} from './MethodoSessionEngine';
import { BandeauInstruction, BandeauRevanche, BoutonAideStation, CarteTransfert, EcranZeroMethode, EnTeteStation, IndiceDefi1 } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  buildCorrecteurAnalyse,
  buildTriAnalyse,
  evaluerCorrecteurAnalyse,
  evaluerTriAnalyse,
  mecaniquePourIndex,
  type BucketTri,
  type CarteTriAnalyse,
  type CorrecteurAnalyse,
  type ResultatCorrecteurAnalyse,
  type ResultatTriAnalyse,
} from './analyseComparerAdapters';
import EtapeTriAnalyse from './EtapeTriAnalyse';
import EtapeCorrecteurAnalyse from './EtapeCorrecteurAnalyse';
import DossierExerciceDrawer, { type DossierReponseItem } from './DossierExerciceDrawer';
import SanadContextCard from './SanadContextCard';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  mouleInitial?: string;
  customDefis?: readonly DefiGraphe[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type EtapeOuverte = 1 | 2 | 3;
type Mecanique = 'tri' | 'construire' | 'correcteur';
const POINTS = 1.0;

export default function ModuleSquelette3Unites({
  onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet,
  customDefis, skipIntro, onExitCustom, onCustomDefiComplete,
}: Props) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  // M2 state
  const [choix, setChoix] = useState<ChoixStation02>(CHOIX_VIDE_S02);
  const [ouverte, setOuverte] = useState<EtapeOuverte>(1);
  const [resultat, setResultat] = useState<ResultatStation02 | null>(null);
  // M1 state
  const [triReponses, setTriReponses] = useState<Record<string, BucketTri | null>>({});
  const [triResultat, setTriResultat] = useState<ResultatTriAnalyse | null>(null);
  // M3 state
  const [corrSegments, setCorrSegments] = useState<string[]>([]);
  const [corrNote, setCorrNote] = useState<number | null>(null);
  const [corrParfaite, setCorrParfaite] = useState(false);
  const [corrResultat, setCorrResultat] = useState<ResultatCorrecteurAnalyse | null>(null);
  // shared
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [scoresParDefi, setScoresParDefi] = useState<Record<string, number>>({});
  const pointsSession = useMemo(
    () => Number(Object.values(scoresParDefi).reduce((sum, v) => sum + v, 0).toFixed(2)),
    [scoresParDefi],
  );
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [termine, setTermine] = useState(false);
  const [hintM2, setHintM2] = useState(false);

  const defis = customDefis?.length ? customDefis : GRAPH_DEFIS;
  const modeBanque = Boolean(customDefis && customDefis.length === 1);
  const defi = defis[index] ?? defis[0];
  const mecanique: Mecanique = mecaniquePourIndex(index, defis.length);
  const phraseLive = useMemo(() => buildPhraseS02(defi, choix), [defi, choix]);

  const cartesTri: readonly CarteTriAnalyse[] = useMemo(() => (mecanique === 'tri' ? buildTriAnalyse(defi) : []), [defi, mecanique]);
  const correcteur: CorrecteurAnalyse | null = useMemo(() => (mecanique === 'correcteur' ? buildCorrecteurAnalyse(defi) : null), [defi, mecanique]);

  const etape1Ok = choix.domaineId !== null;
  const etape2Ok = etape2Complete(defi, choix);
  const etape3Ok = choix.conclusionIdx !== null;
  const toutRempliM2 = etape1Ok && etape2Ok && etape3Ok;
  const toutRempliM1 = cartesTri.length > 0 && cartesTri.every((c) => triReponses[c.id] === 'valide' || triReponses[c.id] === 'refuse');

  const estSoumis = validee || (
    mecanique === 'tri' ? triResultat !== null
      : mecanique === 'correcteur' ? corrResultat !== null
        : resultat !== null
  );

  const peutValider = !estSoumis && (
    mecanique === 'tri' ? toutRempliM1
      : mecanique === 'correcteur' ? corrNote !== null
        : toutRempliM2
  );

  const instructionEtape1 = defi.type === 'barres'
    ? '① حدّد العمود المرجعي (الشاهد) للمقارنة، ثمّ أكمل القراءة أدناه'
    : defi.type === 'double'
      ? '① حدّد نقطة التحوّل (الذروة أو الانكسار) على المنحنى'
      : '① اختر المجال الزمني المطلوب على المنحنى';
  const instructionM2 = !etape1Ok
    ? instructionEtape1
    : !etape2Ok
      ? '② حدّد اتّجاه التغيّر والقيم والوحدة'
      : !etape3Ok
        ? '③ اختر الاستنتاج ثم اضغط تحقّق'
        : 'اضغط «تحقّق» لمعرفة علامتك على 1.00 / 1';
  const instructionActuelle = mecanique === 'tri'
    ? 'فرّق بين واش يتكتب في التحليل وواش ممنوع — بعدها اضغط «تحقّق».'
    : mecanique === 'correcteur'
      ? 'تخيّل روحك مصحّح الباك: اضغط على الجمل الغالطة، قدّر النقطة واضغط «قارن مع المصحّح الرسمي».'
      : instructionM2;

  function resetDefi() {
    setChoix(CHOIX_VIDE_S02);
    setOuverte(1);
    setResultat(null);
    setTriReponses({});
    setTriResultat(null);
    setCorrSegments([]);
    setCorrNote(null);
    setCorrParfaite(false);
    setCorrResultat(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
    setHintM2(false);
  }

  function marquerSucces(score: number) {
    sonJuste();
    const pts = calculerPointsEssai(score, essaisRates);
    setPointsActuel(pts);
    setScoresParDefi((prev) => ({
      ...prev,
      [defi.id]: Math.max(prev[defi.id] ?? 0, pts),
    }));
    setValidee(true);
    setFeedbackErr(null);
    enregistrerTourSquelette(defi.id, defi.id, index === defis.length - 1, pts);
    setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
    onCustomDefiComplete?.(defi.id);
    trackBetaEvent('station_step_result', { stationId: 'squelette', challengeId: defi.id, score: pts, maxScore: POINTS, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'squelette');
    if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
  }

  function marquerEchec(detail: string) {
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(detail);
    enregistrerErreurMethodo({
      id: `methodo-graphe-${defi.id}`,
      uniteId: defi.unitId ?? 'u1',
      competence: 'documents',
      sourceId: `graphe:${defi.id}`,
      titre: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
      detail,
    });
    try {
      recordMistake({
        id: `station:squelette:${defi.id}`, source: 'station', unitId: defi.unitId ?? 'u1',
        titleAr: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: 'حلّل الوثيقة: شاهد من الوثيقة ← قراءة قيم ووحدة ← استنتاج مرتبط بالسؤال (بلا تفسير).',
        questionPromptAr: 'ما الترتيب الصحيح لاستغلال الوثيقة؟',
        options: ['شاهد ← تحليل ← استنتاج', 'استنتاج مباشر دون شاهد من الوثيقة'], correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function valider() {
    if (validee) return;
    if (mecanique === 'tri') {
      if (!toutRempliM1) return;
      const res = evaluerTriAnalyse(cartesTri, triReponses);
      setTriResultat(res);
      setScoresParDefi((prev) => ({
        ...prev,
        [defi.id]: Math.max(prev[defi.id] ?? 0, res.score),
      }));
      setPointsActuel(res.score);
      if (res.ok) { marquerSucces(POINTS); return; }
      const faux = res.details.filter((d) => !d.ok).length;
      marquerEchec(`صنّفتَ ${faux} بطاقة/بطاقات تصنيفًا خاطئًا — راجع القاعدة ثمّ أعد المحاولة.`);
      return;
    }
    if (mecanique === 'correcteur') {
      if (corrNote === null || !correcteur) return;
      const res = evaluerCorrecteurAnalyse(correcteur, corrSegments, corrNote, corrParfaite);
      setCorrResultat(res);
      setScoresParDefi((prev) => ({
        ...prev,
        [defi.id]: Math.max(prev[defi.id] ?? 0, res.score),
      }));
      setPointsActuel(res.score);
      if (res.ok) { marquerSucces(POINTS); return; }
      const msg = !res.segmentsExact
        ? 'لم ترصد كل الأخطاء بدقة (أو حدّدت جملة سليمة).'
        : 'رصدتَ الأخطاء لكن تقدير النقطة غير دقيق.';
      marquerEchec(msg);
      return;
    }
    // M2
    if (!toutRempliM2) return;
    const res = validerStation02(defi, choix);
    setResultat(res);
    setScoresParDefi((prev) => ({
      ...prev,
      [defi.id]: Math.max(prev[defi.id] ?? 0, res.score),
    }));
    setPointsActuel(res.score);
    if (res.ok) { marquerSucces(POINTS); return; }
    marquerEchec(res.erreursPrecises[0] ?? 'راجع القطعة المضيّئة في جملتك ثمّ أعد التحقّق.');
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(r, defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    setValidee(true);
    if (mecanique === 'tri') {
      const rep: Record<string, BucketTri | null> = {};
      for (const c of cartesTri) rep[c.id] = c.bucket;
      setTriReponses(rep);
      setTriResultat(evaluerTriAnalyse(cartesTri, rep));
    } else if (mecanique === 'correcteur' && correcteur) {
      const fautifs = correcteur.segments.filter((s) => s.cout > 0).map((s) => s.id);
      setCorrSegments(fautifs);
      setCorrParfaite(fautifs.length === 0);
      setCorrNote(correcteur.noteReelle);
      setCorrResultat(evaluerCorrecteurAnalyse(correcteur, fautifs, correcteur.noteReelle, fautifs.length === 0));
    } else {
      const domaineId = defi.type === 'barres'
        ? (defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0])?.id ?? null
        : defi.type === 'double'
          ? (defi.domaines[1] ?? defi.domaines[0])?.id ?? null
          : (defi.domaines.find((d) => d.tendanceAttendue !== 'stable') ?? defi.domaines[defi.domaines.length - 1])?.id ?? null;
      const tendanceId = tendanceAttendue(defi, domaineId);
      const ref = defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
      const cmp = defi.domaines.find((d) => d.id !== ref?.id) ?? defi.domaines[1] ?? defi.domaines[0];
      const d0 = defi.domaines[0];
      const d1 = defi.domaines[1] ?? defi.domaines[0];
      const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
      const valeurDepart = defi.type === 'barres'
        ? (ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue)
        : defi.type === 'double'
          ? (d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue)
          : (defi.domaines.find((d) => d.id === domaineId)?.valeurDepartAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? '');
      const valeurArrivee = defi.type === 'barres'
        ? (cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue)
        : defi.type === 'double'
          ? (d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue)
          : (defi.domaines.find((d) => d.id === domaineId)?.valeurArriveeAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? '');
      const valeurStable = defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurDepartAttendue ?? '';
      const valeurMin = defi.type === 'double' ? (d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? '') : '';
      const conclusionIdx = defi.conclusions?.findIndex((c) => c.correct) ?? 0;
      const bonChoix = { ...choix, domaineId, tendanceId, valeurStable, valeurDepart, valeurArrivee, valeurMin, unite: defi.uniteAttendue, conclusionIdx };
      setChoix(bonChoix);
      setResultat(validerStation02(defi, bonChoix));
    }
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
      sonApplaudissement();
      cloreErreursSiStationReussie('squelette', Math.round((pointsSession / (defis.length * POINTS)) * 100));
      setTermine(true);
      onTerminer?.(masteredIds);
      return;
    }
    if (index < defis.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (modeBanque) { onTerminer?.(masteredIds); onExitCustom?.(); return; }
    sonApplaudissement();
    cloreErreursSiStationReussie('squelette', Math.round((pointsSession / (defis.length * POINTS)) * 100));
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  const statut = !aideUtilisee ? 'متقَنة من المحاولة الأولى' : 'أُكملت — راجع الأخطاء لتثبيتها';
  const tendances = defi.tendancesChoix ?? [
    { id: 'stable', label: 'ثبات →' },
    { id: 'baisse', label: 'تناقص ↘' },
    { id: 'hausse', label: 'تزايد ↗' },
  ];

  if (termine) {
    return (
      <FocusShell titre="حلّل وقارن الوثائق" progression={{ actuel: defis.length, total: defis.length, pct: 100 }} onQuitter={onQuitter} testId="module-squelette-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{statut}</p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / ${(defis.length * POINTS).toFixed(2)}`}</BdiLtr> ن</p>
          {!modeBanque && onOuvrirBac2026 && (
            <button type="button" data-testid="squelette-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {!modeBanque && onModuleSuivant && (
            <button type="button" data-testid="squelette-next-module-btn" onClick={() => { sonClic(); onModuleSuivant(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              <span>المحطّة التالية</span><span aria-hidden="true">←</span>
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = estSoumis ? (
    <button type="button" data-testid="squelette-next-tour-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{index < defis.length - 1 ? 'التحدّي التالي' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : mecanique === 'construire' ? (
    <div className="space-y-2">
      <div
        data-testid="squelette-phrase-live"
        className="max-h-[84px] overflow-y-auto rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11.5px] font-bold leading-relaxed text-[var(--studio-ink)]"
      >
        {phraseLive}
      </div>
      <button
        type="button"
        data-testid="squelette-validate-btn"
        disabled={!peutValider}
        onClick={valider}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق</span>
      </button>
    </div>
  ) : (
    <button type="button" data-testid="squelette-validate-btn" disabled={!peutValider} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>{mecanique === 'correcteur' ? 'قارن مع المصحّح الرسمي' : 'تحقّق'}</span>
    </button>
  );

  const resumeEtape2 = defi.type === 'barres'
    ? `${libelleTendance(defi, choix.tendanceId)} — الشاهد ${choix.valeurDepart || '?'} والمعالَج ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
    : defi.type === 'double'
      ? `${libelleTendance(defi, choix.tendanceId)} — البداية ${choix.valeurDepart || '?'} أدنى ${choix.valeurMin || '?'} النهاية ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
      : choix.tendanceId === 'stable'
        ? `ثبات عند ${choix.valeurStable || '?'} ${choix.unite || '?'}`
        : `${libelleTendance(defi, choix.tendanceId)} من ${choix.valeurDepart || '?'} إلى ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`;

  const dossierReponsesS2: DossierReponseItem[] = [];
  if (etape1Ok) {
    dossierReponsesS2.push({
      titre: '① المجال المحدّد',
      texte: defi.domaines.find((d) => d.id === choix.domaineId)?.label ?? String(choix.domaineId),
    });
  }
  if (etape2Ok) {
    dossierReponsesS2.push({
      titre: '② القراءة الكمّية',
      texte: resumeEtape2,
    });
  }

  return (
    <FocusShell titre="حلّل وقارن الوثائق" progression={{ actuel: index + 1, total: defis.length }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-squelette-3-unites">
      <div className="space-y-3.5 pt-1 pb-6">
        {intro ? (
          <EcranZeroMethode
            titre="حلّل وقارن الوثائق"
            lignes={[
              '① فرّق بين واش يتكتب في التحليل وواش ممنوع.',
              '② ابْنِ جملة التحليل: مجال ← تغيّر + قيم ووحدة ← استنتاج.',
              '③ صحّح ورقة تلميذ: تخيّل روحك مصحّح الباك وخرّج الأخطاء اللي تنقّص 0.25 ن.',
            ]}
            onStart={() => { sonClic(); setIntro(false); }}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <EnTeteStation nbDefis={defis.length} actuel={index + 1} total={defis.length} dureeEstimee="3 د" />
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  defaultTab="docs"
                  sanadText={defi.sanad ? `${defi.sanad}\n\nالتعليمة: ${defi.consigne}` : `${defi.uniteLabel}: ${defi.consigne}`}
                  customVisualTitle="الوثيقة (المنحنى / الأعمدة)"
                  customVisualNode={
                    <CourbeInteractive defi={defi} domaineChoisi={choix.domaineId} onPickDomaine={() => {}} disabled />
                  }
                  reponsesValidees={dossierReponsesS2}
                  reponsesTitre="القراءات المنجَزة في هذا التمرين"
                />
                <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            {(defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة</p>
            )}
            <BandeauInstruction texte={instructionActuelle} />
            {mecanique === 'construire' && <IndiceDefi1 visible={index === 0 && !enRevanche} texte="اختر المجال أولًا، ثمّ الأرقام والوحدة، ثمّ الاستنتاج — وستُبنى جملتك تلقائيًا." />}
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            {defi.sanad && <SanadContextCard texte={defi.sanad} defaultOpen={true} />}
            <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]"><ScientificText text={defi.consigne} /></p>

            {mecanique === 'tri' && (
              <EtapeTriAnalyse
                defi={defi}
                cartes={cartesTri}
                reponses={triReponses}
                resultat={triResultat}
                onRepondre={(carteId, bucket) => { if (validee) return; sonClic(); setTriReponses((r) => ({ ...r, [carteId]: bucket })); }}
              />
            )}

            {mecanique === 'correcteur' && correcteur && (
              <EtapeCorrecteurAnalyse
                defi={defi}
                corr={correcteur}
                segmentsChoisis={corrSegments}
                noteChoisie={corrNote}
                declareParfaite={corrParfaite}
                resultat={corrResultat}
                onToggleSegment={(id) => {
                  if (validee) return;
                  sonClic();
                  setCorrSegments((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
                }}
                onToggleParfaite={() => {
                  if (validee) return;
                  sonClic();
                  setCorrParfaite((v) => !v);
                  if (!corrParfaite) setCorrSegments([]);
                }}
                onChoisirNote={(n) => { if (validee) return; sonClic(); setCorrNote(n); }}
              />
            )}

            {mecanique === 'construire' && (
              <>
                <CourbeInteractive defi={defi} domaineChoisi={choix.domaineId} onPickDomaine={(id) => { sonClic(); majChoix(choix, { domaineId: id }, setChoix, setResultat, setFeedbackErr, () => setOuverte(2)); }} disabled={validee} />

                <button
                  type="button"
                  data-testid="squelette-hint-start-btn"
                  aria-expanded={hintM2}
                  onClick={() => { sonClic(); setHintM2((v) => !v); }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)] transition active:scale-[0.98]"
                >
                  <span aria-hidden="true">💡</span><span>منين نبدا؟</span>
                </button>
                {hintM2 && (
                  <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
                    ابدا بتحديد المجال ولا الشاهد (①)، بعدها جيب الأرقام والوحدة من الوثيقة (②)، وفي الأخير خيّر استنتاج جديد ما يكرّرش الأرقام (③).
                  </p>
                )}

                {etape1Ok && ouverte !== 1 ? (
                  <LigneEtape testId="squelette-etape1-resume" texte={`① المجال: ${defi.domaines.find((d) => d.id === choix.domaineId)?.labelCourt ?? choix.domaineId}`} onEdit={() => { sonClic(); setOuverte(1); }} validee={estSoumis} />
                ) : (
                  <section data-testid="squelette-etape1">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">{instructionEtape1}</p>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="المجال">
                      {defi.domaines.map((d) => (
                        <Pilule key={d.id} testId={`squelette-domaine-${d.id}`} actif={choix.domaineId === d.id} disabled={validee} onClick={() => { sonClic(); majChoix(choix, { domaineId: d.id }, setChoix, setResultat, setFeedbackErr, () => setOuverte(2)); }}>
                          {d.labelCourt ?? d.label}
                        </Pilule>
                      ))}
                    </div>
                  </section>
                )}

                {etape1Ok && (etape2Ok && ouverte !== 2 ? (
                  <LigneEtape testId="squelette-etape2-resume" texte={`② القراءة: ${resumeEtape2}`} onEdit={() => { sonClic(); setOuverte(2); }} validee={estSoumis} />
                ) : (
                  <section data-testid="squelette-etape2">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">② حدّد اتّجاه التغيّر والقيم والوحدة</p>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="الاتجاه">
                      {tendances.map((t) => (
                        <Pilule key={t.id} testId={`squelette-tendance-${t.id}`} actif={choix.tendanceId === t.id} disabled={validee} onClick={() => { sonClic(); majChoix(choix, { tendanceId: t.id }, setChoix, setResultat, setFeedbackErr); }}>
                          {t.label}
                        </Pilule>
                      ))}
                    </div>
                    {choix.tendanceId && defi.type === 'barres' && (
                      <div className="mt-2 space-y-2">
                        <RangeeValeurs label="الشاهد:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="المعالَج:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                      </div>
                    )}
                    {choix.tendanceId && defi.type === 'double' && (
                      <div className="mt-2 space-y-2">
                        <RangeeValeurs label="البداية:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="عند التحوّل:" valeurs={defi.choixValeurs} actuel={choix.valeurMin} prefix="squelette-valeur-min" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurMin: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="النهاية:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                      </div>
                    )}
                    {choix.tendanceId && defi.type === 'courbe' && (
                      <div className="mt-2 space-y-2">
                        {choix.tendanceId === 'stable' ? (
                          <RangeeValeurs label="عند:" valeurs={defi.choixValeurs} actuel={choix.valeurStable} prefix="squelette-valeur" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurStable: v }, setChoix, setResultat, setFeedbackErr); }} />
                        ) : (
                          <>
                            <RangeeValeurs label="من:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                            <RangeeValeurs label="إلى:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                          </>
                        )}
                      </div>
                    )}
                    {choix.tendanceId && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">الوحدة:</span>
                        {defi.choixUnites.map((u, i) => (
                          <Pilule key={u} testId={`squelette-unite-${i}`} actif={choix.unite === u} disabled={validee} onClick={() => {
                            sonClic();
                            const patch = { unite: u };
                            majChoix(choix, patch, setChoix, setResultat, setFeedbackErr);
                            if (etape2Complete(defi, { ...choix, ...patch })) setOuverte(3);
                          }}>
                            {u.includes('µmol') ? <BdiLtr>{u}</BdiLtr> : u}
                          </Pilule>
                        ))}
                      </div>
                    )}
                  </section>
                ))}

                {etape1Ok && etape2Ok && (
                  <section data-testid="squelette-etape3">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">③ الاستنتاج (جديد — لا تكرار أرقام ولا تفسير)</p>
                    <div className="space-y-1.5" role="radiogroup" aria-label="الاستنتاج">
                      {(defi.conclusions ?? []).map((c, i) => {
                        const sel = choix.conclusionIdx === i;
                        return (
                          <button
                            key={c.texte}
                            type="button"
                            role="radio"
                            aria-checked={sel}
                            data-testid={`squelette-conclusion-${i}`}
                            disabled={validee}
                            onClick={() => { sonClic(); majChoix(choix, { conclusionIdx: i }, setChoix, setResultat, setFeedbackErr); }}
                            className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed ${
                              sel ? 'border-sky-600/60 bg-sky-500/12 ring-1 ring-sky-500/25' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                            }`}
                          >
                            {c.texte}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {resultat && (
                  <section data-testid="squelette-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                    <p className="font-black">
                      علامتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr>
                    </p>
                    {resultat.details.map((d) => (
                      <p key={d.piece}>
                        {d.piece} (<BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن): {d.message}
                      </p>
                    ))}
                  </section>
                )}

                {validee && (
                  <CarteTransfert
                    titre="✍️ هكذا تضمن 1/1 في ورقة الباك"
                    copie={phraseLive}
                    regleOr={defi.regleOr}
                    action={<p data-testid="squelette-feedback-ok" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`+${pointsActuel.toFixed(2)}`}</BdiLtr> ن — <BdiLtr>1.00 / 1</BdiLtr></p>}
                  />
                )}
              </>
            )}

            {mecanique === 'tri' && triResultat && (
              <div className="space-y-2">
                <p data-testid="squelette-feedback-ok" className="sr-only">{triResultat.ok ? 'ok' : ''}</p>
              </div>
            )}

            {feedbackErr && !validee && (
              <div
                role="alert"
                data-testid="squelette-feedback-error"
                className="space-y-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
              >
                <p className="font-black">قريب! راجع هذه النقطة لتضمن العلامة الكاملة</p>
                <p>{feedbackErr}</p>
                <button
                  type="button"
                  data-testid="squelette-retry-btn"
                  onClick={() => { sonClic(); resetDefi(); }}
                  className="studio-btn-quiet min-h-[42px] w-full px-4 text-xs font-extrabold"
                >
                  أعد المحاولة (اختياري)
                </button>
              </div>
            )}

            {!validee && enRevanche && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">أرني الصيغة الصحيحة (محاولة أخيرة)</button>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}

function majChoix(
  _choix: ChoixStation02,
  patch: Partial<ChoixStation02>,
  setChoix: (v: (c: ChoixStation02) => ChoixStation02) => void,
  setResultat: (v: ResultatStation02 | null) => void,
  setFeedbackErr: (v: string | null) => void,
  after?: () => void,
) {
  setChoix((c) => ({ ...c, ...patch }));
  setResultat(null);
  setFeedbackErr(null);
  after?.();
}

function LigneEtape({ testId, texte, onEdit, validee }: { testId: string; texte: string; onEdit: () => void; validee: boolean }) {
  return (
    <div data-testid={testId} className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 ${validee ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]' : 'border-sky-500/35 bg-sky-500/8'}`}>
      <p className={`text-xs font-extrabold ${validee ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-ink)]'}`}>{texte}</p>
      {!validee && (
        <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
      )}
    </div>
  );
}

function RangeeValeurs({ label, valeurs, actuel, prefix, disabled, onPick }: { label: string; valeurs: readonly string[]; actuel: string; prefix: string; disabled?: boolean; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">{label}</span>
      {valeurs.map((v, i) => (
        <Pilule key={v} testId={`${prefix}-${i}`} actif={actuel === v} disabled={disabled} onClick={() => onPick(v)}>
          <BdiLtr>{v}</BdiLtr>
        </Pilule>
      ))}
    </div>
  );
}

function Pilule({ testId, actif, disabled, onClick, children }: { testId: string; actif: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={actif}
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[48px] min-w-[48px] rounded-full border px-3.5 text-sm font-extrabold transition active:scale-[0.97] ${
        actif
          ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-2 ring-sky-500/25 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-100'
          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-sky-500/40'
      }`}
    >
      {children}
    </button>
  );
}
