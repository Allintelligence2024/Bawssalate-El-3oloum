// Station 01 — القلم الفسفوري + فخّ ورقة التلميذ : phrase continue → plan live → verdict /2 + X-Ray après تحقّق فقط.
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
import { BandeauRevanche, BoutonAideStation, CarteTransfert } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiPochesV2[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

const REGLE_OR_FIN = 'سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا';

function fmtStrict(n: number): string {
  return n.toFixed(2);
}

export default function Module3Poches({ onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet, customDefis, skipIntro, onExitCustom, onCustomDefiComplete }: Props) {
  const { selectionXRay: xraySel, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<'principal' | 'revanche'>('principal');
  const [index, setIndex] = useState(0);
  const [surlignes, setSurlignes] = useState<string[]>([]);
  const [etape1Confirmee, setEtape1Confirmee] = useState(false);
  const [piegeChoisi, setPiegeChoisi] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatPoches | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [revanche, setRevanche] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [termine, setTermine] = useState(false);

  const defis = customDefis?.length ? customDefis : DEFIS_POCHES_V2;
  const modeBanque = Boolean(customDefis?.length);
  const defi = defis[index] ?? defis[0];
  const enRevanche = phase === 'revanche';
  const segments = defi.segments ?? [];
  const tokens = defi.consigneJetons;
  const spec = useMemo(() => specStrictDeDefi(defi), [defi]);
  const toutRempli = etape1Confirmee && piegeChoisi !== null;
  const requiredTokenSet = useMemo(() => new Set(spec.requiredGroups.flatMap((g) => [...g.tokenIds])), [spec]);
  const toleratedSet = useMemo(() => new Set(spec.toleratedTokenIds), [spec]);
  const totalMaxDefis = useMemo(
    () => defis.reduce((acc, d) => acc + (specStrictDeDefi(d).requiredGroups.length * 0.25 + 0.25), 0),
    [defis],
  );
  const lignesPlanPostValide = useMemo(() => {
    if (!resultat?.strict) return [] as string[];
    const byId = new Map(spec.requiredGroups.map((g) => [g.id, g]));
    return resultat.strict.groupesValides
      .map((id) => byId.get(id)?.planStepAr)
      .filter((x): x is string => Boolean(x));
  }, [resultat, spec]);
  const apercu = useMemo(
    () => (lignesPlanPostValide.length > 0 ? lignesPlanPostValide.join(' ') : ''),
    [lignesPlanPostValide],
  );
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  function resetDefi() {
    setSurlignes([]);
    setEtape1Confirmee(false);
    setPiegeChoisi(null);
    setResultat(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function basculerToken(tok: string) {
    if (validee) return;
    sonClic();
    setSurlignes((p) => (p.includes(tok) ? p.filter((x) => x !== tok) : [...p, tok]));
    setResultat(null);
  }

  function valider() {
    if (validee || !toutRempli) return;
    const res = evaluerDefiPoches(defi, { jetons: [], blocs: [], amorceIdx: null, segmentsSurlignes: surlignes, choixPiegeId: piegeChoisi });
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const maxTotalRes = res.maxScore ?? res.strict?.maxTotal ?? 2;
      const pts = calculerPointsEssai(maxTotalRes, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      enregistrerCartePoche(defi.id, pts, maxTotalRes);
      onCustomDefiComplete?.(defi.id);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      trackBetaEvent('station_step_result', { stationId: 'poches', challengeId: defi.id, score: pts, maxScore: maxTotalRes, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'poches');
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, defi.id));
    enregistrerErreurMethodo({
      id: `methodo-poches-${defi.id}`,
      uniteId: 'u3',
      competence: 'consigne',
      sourceId: `poches:${defi.id}`,
      titre: `تفكيك التعليمة (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:poches:${defi.id}`, source: 'station', unitId: 'u3',
        titleAr: `تفكيك التعليمة (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'تفكيك التعليمة غير مكتمل.').slice(0, 120),
        correctRuleAr: 'فكّك التعليمة: فعل ← موضوع ← معيار، وحدّد البنية قبل الكتابة.',
        questionPromptAr: 'ما أول خطوة صحيحة لفكّ التعليمة؟',
        options: ['فعل ← موضوع ← معيار ثم البنية', 'أكتب مباشرة دون تفكيك التعليمة'], correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function forcerModele() {
    setRevanche((r) => incrementerBoucleRevanche(incrementerBoucleRevanche(r, defi.id), defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    const bonsTokens = spec.requiredGroups.flatMap((g) => [...g.tokenIds]);
    const bonChoix = defi.choixPiege?.find((c) => c.correct)?.id ?? null;
    setSurlignes(bonsTokens);
    setEtape1Confirmee(true);
    setPiegeChoisi(bonChoix);
    setResultat(evaluerDefiPoches(defi, { jetons: [], blocs: [], amorceIdx: null, segmentsSurlignes: bonsTokens, choixPiegeId: bonChoix }));
    setValidee(true);
    if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revanche.file;
      if (restants.length > 0) {
        const ni = defis.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      cloreErreursSiStationReussie('poches', 100);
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
    if (revanche.file.length > 0) {
      const ni = defis.findIndex((d) => d.id === revanche.file[0]);
      if (ni >= 0) setIndex(ni);
      setPhase('revanche');
      setEssaisRates(0);
      resetDefi();
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('poches', 100);
    setTermine(true);
    onTerminer?.();
  }

  function ouvrirXray() {
    sonClic();
    const consigne = consigneContinue(defi);
    const segs = segmenterConsigneXRay(consigne);
    const seg = segs.find((s) => s.estInteractif) ?? segs[0];
    const verbe = segments.find((s) => s.type === 'trigger')?.texte.trim() ?? defi.requiredTokens[0];
    if (seg) ouvrirXRay({ consigneTexte: consigne, verbeDeclencheur: verbe, segmentClique: seg });
  }

  if (termine) {
    return (
      <FocusShell titre="اقرأ التعليمة" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter} testId="module-3-poches-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut === 'متقَنة' ? 'متقَنة' : statut}</p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: {REGLE_OR_FIN}
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / ${totalMaxDefis.toFixed(2)}`}</BdiLtr> ن</p>
          {onOuvrirBac2026 && (
            <button type="button" data-testid="poches-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {onModuleSuivant && (
            <button type="button" data-testid="poches-next-module-btn" onClick={() => { sonClic(); onModuleSuivant(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              <span>المحطّة التالية</span><span aria-hidden="true">←</span>
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = validee ? (
    <button type="button" data-testid="poches-continue-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < defis.length - 1 ? 'التالي' : revanche.file.length > 0 ? 'ابدأ جولة الثأر' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="poches-validate-btn" disabled={!toutRempli} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell titre="اقرأ التعليمة" progression={{ actuel: index + 1, total: 3 }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-3-poches">
      <div className="space-y-3.5 pt-1">
        {intro ? (
          <section data-testid="poches-ecran-zero" className="studio-card studio-enter space-y-3 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① سطّر بقلمك الفسفوري كلّ متطلّب في التعليمة — وتُكشف خطّتك بعد التحقّق فقط.</li>
              <li>② اقرأ ورقة التلميذ: صحيحة علميًا… فهل تأخذ العلامة الكاملة؟ اكشف الفخّ.</li>
            </ul>
            <button type="button" onClick={() => { sonClic(); setIntro(false); }} data-testid="poches-ecran-zero-start-btn" className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
              <span>فهمت الطريقة — ابدأ (3 تحدّيات)</span><span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                تحدّي <BdiLtr>{index + 1}</BdiLtr> من <BdiLtr>3</BdiLtr>
              </p>
              <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
            </div>
            {index === 0 && !enRevanche && (
              <p data-testid="poches-ligne-guidage" className="px-1 text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                سطّر كلّ متطلّب في التعليمة، ثمّ اكشف فخّ الورقة.
              </p>
            )}
            {enRevanche && <BandeauRevanche restants={revanche.file.length} />}
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            {(defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة</p>
            )}

            {/* ① القلم الفسفوري */}
            {etape1Confirmee ? (
              <LigneEtape
                testId="poches-etape1-resume"
                texte={`① سطّرتَ ${surlignes.length} كلمة`}
                onEdit={() => { sonClic(); setEtape1Confirmee(false); setResultat(null); }}
              />
            ) : (
              <section data-testid="poches-etape1" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">① سطّر بقلمك الفسفوري</p>
                <div dir="rtl" data-testid="poches-consigne-continue" className="rounded-lg bg-white px-3 py-3 dark:bg-slate-900">
                  <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                    {tokens.map((tok, ti) => {
                      const actif = surlignes.includes(tok);
                      const estRequis = requiredTokenSet.has(tok);
                      const estTolere = toleratedSet.has(tok);
                      let cls = actif
                        ? 'rounded bg-amber-200/85 px-0.5 cursor-pointer dark:bg-amber-500/35'
                        : 'rounded px-0.5 cursor-pointer';
                      let suffix = '';
                      if (resultat?.strict && estRequis) {
                        const groupeOk = spec.requiredGroups.some(
                          (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                        );
                        if (groupeOk) { cls = 'rounded bg-emerald-200/70 px-0.5 cursor-pointer dark:bg-emerald-500/30'; suffix = ' ✓'; }
                        else { cls = 'rounded px-0.5 cursor-pointer ring-1 ring-dashed ring-amber-500'; suffix = ' مفقود'; }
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
                            onClick={() => basculerToken(tok)}
                            className={cls}
                          >
                            <ScientificText text={tok} />{suffix}
                          </button>
                          {ti < tokens.length - 1 ? ' ' : null}
                        </span>
                      );
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <p data-testid="poches-compteur" className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {surlignes.length > 0
                      ? `سطّرتَ ${surlignes.length} كلمة`
                      : 'انقر على الكلمات التي تحدّد طريقة الإجابة والمطلوب في الباك'}
                  </p>
                  {surlignes.length > 0 && (
                    <button
                      type="button"
                      data-testid="poches-effacer-btn"
                      onClick={() => { sonClic(); setSurlignes([]); setResultat(null); }}
                      className="text-[11px] font-bold text-[var(--studio-ink-muted)] underline underline-offset-2"
                    >
                      مسح التسطير
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  data-testid="poches-confirmer-surlignage-btn"
                  disabled={surlignes.length === 0}
                  onClick={() => { sonClic(); setEtape1Confirmee(true); }}
                  className="studio-cta-secondary inline-flex min-h-[44px] items-center gap-1.5 px-4 text-sm disabled:opacity-45"
                >
                  <span>تأكيد التسطير</span><span aria-hidden="true">←</span>
                </button>
              </section>
            )}

            {/* ② فخّ ورقة التلميذ */}
            {etape1Confirmee && (
              <section data-testid="poches-etape2" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">② فخّ ورقة التلميذ</p>
                <p data-testid="poches-copie-piegee" className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                  <ScientificText text={defi.copiePiegee ?? ''} />
                </p>
                <p className="text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">{defi.questionPiege}</p>
                <div className="space-y-1.5" role="radiogroup" aria-label="حكمك على ورقة التلميذ">
                  {(defi.choixPiege ?? []).map((c) => {
                    const sel = piegeChoisi === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        data-testid={`poches-piege-${c.id}`}
                        disabled={validee}
                        onClick={() => { sonClic(); setPiegeChoisi(c.id); setResultat(null); }}
                        className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                          sel ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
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
              <div dir="rtl" data-testid="poches-consigne-verdict" className="rounded-lg bg-white px-3 py-3 dark:bg-slate-900">
                <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                  {tokens.map((tok, ti) => {
                    const actif = surlignes.includes(tok);
                    const estRequis = requiredTokenSet.has(tok);
                    const estTolere = toleratedSet.has(tok);
                    let cls = 'rounded px-0.5';
                    let suffix = '';
                    if (estRequis) {
                      const groupeOk = spec.requiredGroups.some(
                        (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                      );
                      if (groupeOk) { cls = 'rounded bg-emerald-200/70 px-0.5'; suffix = ' ✓'; }
                      else { cls = 'rounded px-0.5 ring-1 ring-dashed ring-amber-500'; suffix = ' مفقود'; }
                    } else if (actif && !estTolere) {
                      cls = 'rounded bg-rose-200/70 px-0.5 line-through dark:bg-rose-500/25';
                      suffix = ' −0.25';
                    } else if (actif && estTolere) {
                      cls = 'rounded bg-amber-200/40 px-0.5 dark:bg-amber-500/20';
                    }
                    return (
                      <span key={`${tok}-${ti}`}>
                        <span className={cls}><ScientificText text={tok} />{suffix}</span>
                        {ti < tokens.length - 1 ? ' ' : null}
                      </span>
                    );
                  })}
                </p>
              </div>
            )}

            {resultat && (
              <section data-testid="poches-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                {resultat.strict ? (
                  <>
                    <p className="font-black">سلم التنقيط الصارم · 0.25 ن</p>
                    {spec.requiredGroups.map((g) => {
                      const okG = resultat.strict!.groupesValides.includes(g.id);
                      return (
                        <p key={g.id}>
                          {okG ? '✓' : '✗'} «{g.labelAr}»{okG ? '' : ' (منسيّ)'}:{' '}
                          <BdiLtr>{`${okG ? '+' : ''}${fmtStrict(okG ? 0.25 : 0)} ن`}</BdiLtr>
                        </p>
                      );
                    })}
                    {resultat.strict.noiseTokenIds.length > 0 && (
                      <p>
                        ✗ كلمات زائدة («{resultat.strict.noiseTokenIds.join('»، «')}»):{' '}
                        <BdiLtr>{`−${fmtStrict(resultat.strict.noiseTokenIds.length * 0.25)} ن`}</BdiLtr>
                      </p>
                    )}
                    <p>
                      {resultat.strict.scoreEtape2 > 0 ? '✓' : '✗'} كشف فخّ الورقة:{' '}
                      <BdiLtr>{`${resultat.strict.scoreEtape2 > 0 ? '+' : ''}${fmtStrict(resultat.strict.scoreEtape2)} ن`}</BdiLtr>
                    </p>
                    {resultat.strict.noiseTokenIds.length > 0 && (
                      <p className="text-[var(--studio-ink-muted)]">سطّرتَ كلمات سياق لا تغيّر طريقة الجواب — القلم الفسفوري للأفعال والقيود فقط.</p>
                    )}
                    <p className="font-black">
                      النقطة المستحقّة: <BdiLtr>{`${fmtStrict(resultat.strict.scoreTotal)} ن`}</BdiLtr> / <BdiLtr>{`${fmtStrict(resultat.strict.maxTotal)} ن`}</BdiLtr>
                    </p>
                    {lignesPlanPostValide.length > 0 && (
                      <div data-testid="poches-plan-post" className="mt-2 rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5">
                        <p className="font-black">✍️ خطّة ورقتك في الباك</p>
                        {lignesPlanPostValide.map((l, i) => <p key={l}>{`${i + 1}) ${l}`}</p>)}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <p className="font-black">نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr></p>
                    {resultat.details.map((d) => (
                      <p key={d.etape}>{d.etape} (<BdiLtr>{`+${d.points.toFixed(2)} ن`}</BdiLtr>): {d.message}</p>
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
                      <span key={m} className="mx-0.5 rounded bg-amber-200/80 px-1 dark:bg-amber-500/35">نسيتَ «{m}» ← ضاع نصف السؤال!</span>
                    ))}
                  </p>
                )}
                {resultat.decoratifs.length > 0 && (
                  <p>زدتَ تسطير «{resultat.decoratifs.join('، ')}» وهو ليس خطوة مطلوبة.</p>
                )}
                <p>{defi.feedbackPiege}</p>
                <p className="font-black">🔥 جولة الثأر — صحّح اللي فاتك في جولة قصيرة بعد هذه المحطّة.</p>
              </div>
            )}

            {validee && (
              <CarteTransfert
                titre="✍️ هكذا تضمن فهم التعليمة في 30 ثانية"
                copie={apercu.replace(/^✍️ خطّة ورقتك في الباك: /, '')}
                regleOr={REGLE_OR_FIN}
                action={
                  <p className="font-extrabold text-[var(--studio-success-ink)]">
                    ✓ <BdiLtr>{`${pointsActuel.toFixed(2)} / ${(resultat?.maxScore ?? resultat?.strict?.maxTotal ?? 2).toFixed(2)}`}</BdiLtr> ن
                  </p>
                }
              />
            )}

            {/* X-Ray: uniquement APRÈS le clic تحقّق (resultat non nul), jamais avant */}
            {resultat && (
              <button type="button" data-testid="poches-xray-btn" onClick={ouvrirXray} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
                تفصيل التعليمة (X-Ray)
              </button>
            )}

            {!validee && enRevanche && essaisRates >= 2 && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
                أرني الصياغة الصحيحة (محاولة أخيرة)
              </button>
            )}
          </>
        )}
        <XRayConsigneSheet selection={xraySel} onFermer={fermerXRay} />
      </div>
    </FocusShell>
  );
}

function LigneEtape({ testId, texte, onEdit }: { testId: string; texte: string; onEdit: () => void }) {
  return (
    <div data-testid={testId} className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-success-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[40px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}
