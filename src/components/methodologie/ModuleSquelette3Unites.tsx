// Station 02 — حلّل الوثيقة بيدك: accordéon intelligent ①②③ + phrase live + barème ONEC 1.00/1.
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
import { BandeauInstruction, BandeauRevanche, BoutonAideStation, CarteTransfert, EcranZeroMethode, EnTeteStation, EncartAmbreRevanche, IndiceDefi1 } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';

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
const POINTS = 1.0;

export default function ModuleSquelette3Unites({ onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet, customDefis, skipIntro, onExitCustom, onCustomDefiComplete }: Props) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [choix, setChoix] = useState<ChoixStation02>(CHOIX_VIDE_S02);
  const [ouverte, setOuverte] = useState<EtapeOuverte>(1);
  const [resultat, setResultat] = useState<ResultatStation02 | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [termine, setTermine] = useState(false);

  const defis = customDefis?.length ? customDefis : GRAPH_DEFIS;
  const modeBanque = Boolean(customDefis?.length);
  const defi = defis[index] ?? defis[0];
  const phraseLive = useMemo(() => buildPhraseS02(defi, choix), [defi, choix]);
  const etape1Ok = choix.domaineId !== null;
  const etape2Ok = etape2Complete(defi, choix);
  const etape3Ok = choix.conclusionIdx !== null;
  const toutRempli = etape1Ok && etape2Ok && etape3Ok;
  const instructionEtape1 = defi.type === 'barres'
    ? '① حدّد العمود المرجعي (الشاهد) للمقارنة، ثمّ أكمل القراءة أدناه'
    : defi.type === 'double'
      ? '① حدّد نقطة التحوّل (الذروة أو الانكسار) على المنحنى'
      : '① اختر المجال الزمني المطلوب على المنحنى';
  const instructionActuelle = !etape1Ok
    ? instructionEtape1
    : !etape2Ok
      ? '② حدّد اتّجاه التغيّر والقيم والوحدة'
      : !etape3Ok
        ? '③ اختر الاستنتاج ثم اضغط تحقّق'
        : 'اضغط «تحقّق» لمعرفة علامتك على 1.00 / 1';

  function majChoix(patch: Partial<ChoixStation02>) {
    setChoix((c) => ({ ...c, ...patch }));
    setResultat(null);
    setFeedbackErr(null);
  }

  function resetDefi() {
    setChoix(CHOIX_VIDE_S02);
    setOuverte(1);
    setResultat(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function valider() {
    if (validee || !toutRempli) return;
    const res = validerStation02(defi, choix);
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerTourSquelette(defi.id, defi.id, index === defis.length - 1, pts);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      onCustomDefiComplete?.(defi.id);
      trackBetaEvent('station_step_result', { stationId: 'squelette', challengeId: defi.id, score: pts, maxScore: POINTS, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'squelette');
      if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(res.erreursPrecises[0] ?? 'راجع القطعة المضيّئة في جملتك ثمّ أعد التحقّق.');
    enregistrerErreurMethodo({
      id: `methodo-graphe-${defi.id}`,
      uniteId: 'u3',
      competence: 'documents',
      sourceId: `graphe:${defi.id}`,
      titre: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:squelette:${defi.id}`, source: 'station', unitId: 'u3',
        titleAr: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'قراءة الوثيقة ناقصة.').slice(0, 120),
        correctRuleAr: 'حلّل الوثيقة: شاهد من الوثيقة ← تحليل ← استنتاج مرتبط بالسؤال.',
        questionPromptAr: 'ما الترتيب الصحيح لاستغلال الوثيقة؟',
        options: ['شاهد ← تحليل ← استنتاج', 'استنتاج مباشر دون شاهد من الوثيقة'], correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(incrementerBoucleRevanche(r, defi.id), defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    setValidee(true);
    const domaineId = defi.type === 'barres'
      ? (defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0])?.id ?? null
      : defi.type === 'double'
        ? (defi.domaines[1] ?? defi.domaines[0])?.id ?? null
        : (defi.domaines.find((d) => d.tendanceAttendue !== 'stable') ?? defi.domaines[defi.domaines.length - 1])?.id ?? null;
    const tendanceId = defi.type === 'barres'
      ? (defi.tendancesChoix?.find((t) => t.id === 'moins')?.id ?? 'moins')
      : defi.type === 'double'
        ? (defi.tendancesChoix?.find((t) => ['v','pic','montee_descente','hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v')
        : (defi.domaines.find((d) => d.id === domaineId)?.tendanceAttendue ?? 'baisse');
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
    setResultat(validerStation02(defi, { ...choix, domaineId, tendanceId, valeurStable, valeurDepart, valeurArrivee, valeurMin, unite: defi.uniteAttendue, conclusionIdx }));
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
    if (modeBanque) { onTerminer?.(); onExitCustom?.(); return; }
    if (revancheEtat.file.length > 0) {
      const ni = defis.findIndex((d) => d.id === revancheEtat.file[0]);
      if (ni >= 0) setIndex(ni);
      setEnRevanche(true);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    sonApplaudissement();
    if (modeBanque) { onTerminer?.(); onExitCustom?.(); return; }
    cloreErreursSiStationReussie('squelette', Math.round((pointsSession / (defis.length * POINTS)) * 100));
    setTermine(true);
    onTerminer?.();
  }

  const statut = !aideUtilisee ? 'متقَنة' : 'أُكملت بعد جولة الثأر';
  const tendances = defi.tendancesChoix ?? [
    { id: 'stable', label: 'ثبات →' },
    { id: 'baisse', label: 'تناقص ↘' },
    { id: 'hausse', label: 'تزايد ↗' },
  ];

  if (termine) {
    return (
      <FocusShell titre="حلّل الوثيقة بيدك" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onQuitter} testId="module-squelette-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{statut}</p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / 3.00`}</BdiLtr> ن</p>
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

  const footer = validee ? (
    <button type="button" data-testid="squelette-next-tour-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < defis.length - 1 ? 'التحدّي التالي' : revancheEtat.file.length > 0 ? 'ابدأ جولة الثأر' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="squelette-validate-btn" disabled={!toutRempli} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>تحقّق</span>
    </button>
  );

  const resumeEtape2 = defi.type === 'barres'
    ? `${libelleTendance(defi, choix.tendanceId)} — الشاهد ${choix.valeurDepart || '?'} والمعالَج ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
    : defi.type === 'double'
      ? `${libelleTendance(defi, choix.tendanceId)} — البداية ${choix.valeurDepart || '?'} أدنى ${choix.valeurMin || '?'} النهاية ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
      : choix.tendanceId === 'stable'
        ? `ثبات عند ${choix.valeurStable || '?'} ${choix.unite || '?'}`
        : `${libelleTendance(defi, choix.tendanceId)} من ${choix.valeurDepart || '?'} إلى ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`;

  return (
    <FocusShell titre="حلّل الوثيقة بيدك" progression={{ actuel: index + 1, total: 3 }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-squelette-3-unites">
      <div className="space-y-3.5 pt-1">
        {intro ? (
          <EcranZeroMethode
            titre="حلّل الوثيقة بيدك"
            lignes={[
              'اقرأ المحورين أولًا ثمّ اختر المجال (①).',
              'حدّد الاتّجاه والقيم والوحدة (②) — الجملة تتكوّن حيًّا.',
              'اختر الاستنتاج الجديد (③) ثمّ اضغط تحقّق.',
            ]}
            exemple="من ز0 إلى ز1 تبقى P53A ثابتة عند 100 و.إ، ثمّ تنخفض إلى 0."
            onStart={() => { sonClic(); setIntro(false); }}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <EnTeteStation nbDefis={3} actuel={index + 1} total={3} dureeEstimee="2–3 د" />
              <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            {(defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة</p>
            )}
            <BandeauInstruction texte={instructionActuelle} />
            <IndiceDefi1 visible={index === 0 && !enRevanche} texte="اختر المجال أولًا، ثمّ الأرقام والوحدة، ثمّ الاستنتاج — وستُبنى جملتك تلقائيًا." />
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            <p className="text-xs font-bold text-[var(--studio-ink)]"><ScientificText text={defi.consigne} /></p>

            <CourbeInteractive defi={defi} domaineChoisi={choix.domaineId} onPickDomaine={(id) => { sonClic(); majChoix({ domaineId: id }); setOuverte(2); }} disabled={validee} />

            <div data-testid="squelette-phrase-live" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
              {phraseLive}
            </div>

            {/* Accordéon ① */}
            {etape1Ok && ouverte !== 1 ? (
              <LigneEtape testId="squelette-etape1-resume" texte={`① المجال: ${defi.domaines.find((d) => d.id === choix.domaineId)?.labelCourt ?? choix.domaineId}`} onEdit={() => { sonClic(); setOuverte(1); }} />
            ) : (
              <section data-testid="squelette-etape1">
                <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">{instructionEtape1}</p>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="المجال">
                  {defi.domaines.map((d) => (
                    <Pilule key={d.id} testId={`squelette-domaine-${d.id}`} actif={choix.domaineId === d.id} disabled={validee} onClick={() => { sonClic(); majChoix({ domaineId: d.id }); setOuverte(2); }}>
                      {d.labelCourt ?? d.label}
                    </Pilule>
                  ))}
                </div>
              </section>
            )}

            {/* Accordéon ② */}
            {etape1Ok && (etape2Ok && ouverte !== 2 ? (
              <LigneEtape testId="squelette-etape2-resume" texte={`② القراءة: ${resumeEtape2}`} onEdit={() => { sonClic(); setOuverte(2); }} />
            ) : (
              <section data-testid="squelette-etape2">
                <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">② حدّد اتّجاه التغيّر والقيم والوحدة</p>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="الاتجاه">
                  {tendances.map((t) => (
                    <Pilule key={t.id} testId={`squelette-tendance-${t.id}`} actif={choix.tendanceId === t.id} disabled={validee} onClick={() => { sonClic(); majChoix({ tendanceId: t.id }); }}>
                      {t.label}
                    </Pilule>
                  ))}
                </div>
                {choix.tendanceId && defi.type === 'barres' && (
                  <div className="mt-2 space-y-2">
                    <RangeeValeurs label="الشاهد:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurDepart: v }); }} />
                    <RangeeValeurs label="المعالَج:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurArrivee: v }); }} />
                  </div>
                )}
                {choix.tendanceId && defi.type === 'double' && (
                  <div className="mt-2 space-y-2">
                    <RangeeValeurs label="البداية:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurDepart: v }); }} />
                    <RangeeValeurs label="عند التحوّل:" valeurs={defi.choixValeurs} actuel={choix.valeurMin} prefix="squelette-valeur-min" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurMin: v }); }} />
                    <RangeeValeurs label="النهاية:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurArrivee: v }); }} />
                  </div>
                )}
                {choix.tendanceId && defi.type === 'courbe' && (
                  <div className="mt-2 space-y-2">
                    {choix.tendanceId === 'stable' ? (
                      <RangeeValeurs label="عند:" valeurs={defi.choixValeurs} actuel={choix.valeurStable} prefix="squelette-valeur" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurStable: v }); }} />
                    ) : (
                      <>
                        <RangeeValeurs label="من:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurDepart: v }); }} />
                        <RangeeValeurs label="إلى:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix({ valeurArrivee: v }); }} />
                      </>
                    )}
                  </div>
                )}
                {choix.tendanceId && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">الوحدة:</span>
                    {defi.choixUnites.map((u, i) => (
                      <Pilule key={u} testId={`squelette-unite-${i}`} actif={choix.unite === u} disabled={validee} onClick={() => { sonClic(); majChoix({ unite: u }); if (etape2Complete(defi, { ...choix, unite: u })) setOuverte(3); }}>
                        {u.includes('µmol') ? <BdiLtr>{u}</BdiLtr> : u}
                      </Pilule>
                    ))}
                  </div>
                )}
              </section>
            ))}

            {/* Accordéon ③ */}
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
                        onClick={() => { sonClic(); majChoix({ conclusionIdx: i }); }}
                        className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed ${
                          sel ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-1 ring-[var(--studio-emerald)]/25' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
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
                    {d.piece} (<BdiLtr>{`+${d.points.toFixed(2)} ن`}</BdiLtr>): {d.message}
                  </p>
                ))}
              </section>
            )}

            {feedbackErr && !validee && <EncartAmbreRevanche texte={feedbackErr} testId="squelette-feedback-error" onCompris={() => setFeedbackErr(null)} />}

            {validee && (
              <CarteTransfert
                titre="✍️ هكذا تضمن 1/1 في ورقة الباك"
                copie={phraseLive}
                regleOr={defi.regleOr}
                action={<p data-testid="squelette-feedback-ok" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`+${pointsActuel.toFixed(2)} ن`}</BdiLtr> — <BdiLtr>1.00 / 1</BdiLtr></p>}
              />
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

function LigneEtape({ testId, texte, onEdit }: { testId: string; texte: string; onEdit: () => void }) {
  return (
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2">
      <p className="text-xs font-extrabold text-[var(--studio-success-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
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
          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)] ring-2 ring-[var(--studio-emerald)]/25'
          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
      }`}
    >
      {children}
    </button>
  );
}
