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
  BoutonAideStation,
  CarteTransfert,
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
import DossierExerciceDrawer, { type DossierReponseItem } from './DossierExerciceDrawer';
import SanadContextCard from './SanadContextCard';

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
  const [stepScores, setStepScores] = useState<{ s1: number; s2: number }>({ s1: 0, s2: 0 });
  const pointsSession = useMemo(
    () => Number((stepScores.s1 + stepScores.s2).toFixed(2)),
    [stepScores],
  );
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

  const step2ReponsesValidees = useMemo<DossierReponseItem[]>(() => {
    if (step !== 2) return [];
    const chipMap = new Map(defi.schema.banqueEtiquettes.map((c) => [c.id, c.texteAr]));
    const slotNums: Record<SchemaSlotId, string> = { s1: '①', s2: '②', s3: '③', s4: '④' };
    const slotOrder: SchemaSlotId[] = ['s1', 's2', 's3', 's4'];
    const items: DossierReponseItem[] = [
      { titre: 'العنوان العلمي للمخطّط', texte: defi.schema.titreScientifique },
    ];
    for (const sid of slotOrder) {
      const expectedId = correctedSchemaPlacements[sid];
      const expectedLabel = expectedId ? (chipMap.get(expectedId) ?? expectedId) : '—';
      const userPlacedId = schemaPlacements[sid];
      const isCorrect = Boolean(expectedId && userPlacedId === expectedId);
      items.push({
        titre: `${slotNums[sid]} فكرة أساسية من المخطّط ${isCorrect ? '✓' : ''}`.trim(),
        texte: isCorrect ? expectedLabel : `الصحيح المعتمد: ${expectedLabel}`,
      });
    }
    return items;
  }, [step, defi, correctedSchemaPlacements, schemaPlacements]);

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
    setStepScores((s) => ({ ...s, s1: Math.min(2.5, res.score) }));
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
    setStepScores((s) => ({ ...s, s2: Math.min(2.5, res.score) }));
    const total = Number(((schemaRes?.score ?? 0) + res.score).toFixed(2));
    const estMaitrise = total >= 3.5 || (Boolean(schemaRes?.ok) && res.ok);
    if (estMaitrise) {
      enregistrerEtapeTexteSchema(defi.id, total);
    }
    try {
      appliquerRotationResult(
        chargerRotation(),
        'synthese',
        [defi.id],
        estMaitrise ? [defi.id] : [],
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
    onTerminer?.(pointsSession >= 3.5 || (schemaRes?.ok && texteRes?.ok) ? [defi.id] : []);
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
      <div className="space-y-3 pb-6 pt-1">
        {intro ? (
          <section data-testid="synthese-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              من المخطّط التحصيلي إلى النصّ العلمي <BdiLtr>5/5</BdiLtr>
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أكمل 4 خانات في مخطّط بكالوريا حقيقي وابنِ عنوانه العلمي (<BdiLtr>0.50</BdiLtr> ن).</li>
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
                  reponsesValidees={step2ReponsesValidees}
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
                <SanadContextCard
                  label="السند والتعليمة"
                  texte={defi.texte.introDebut}
                  consigne={defi.texte.consigneCourte}
                  defaultOpen={true}
                />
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
  const modeBanqueUnique = Boolean(customDefis && customDefis.length === 1);
  const defi = defis[index] ?? defis[0];
  const defiUnitId = defi.unitId ?? 'u1';
  const estCorrecteur = defi.type === 'correcteur';
  const isAtrazineSchema =
    defi.type === 'schema' &&
    (defi.id.includes('atraz') || defi.requis.includes('أترازين') || defi.requis.includes('QB'));
  const totalMaxLegacy = useMemo(
    () =>
      defis.reduce(
        (sum, d) => sum + (d.type === 'correcteur' ? 2.0 : d.etapes.reduce((s, e) => s + e.points, 0)),
        0,
      ),
    [defis],
  );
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
        ? 'فاتتك قطعة تُنقِص العلامة — أعد قراءة النسخة مقطعًا مقطعًا كمصحّح الباك.'
        : res.fauxPositifs.length > 0
          ? 'اخترتَ مقطعًا سليمًا: لا تخترع خطأً، والورقة فيها أخطاء محدّدة فقط.'
          : `علامتك ${noteChoisie.toFixed(2)} مقابل الرسمية ${res.noteReelle.toFixed(2)} — راجع التفصيل أدناه.`;
      setFeedbackErr(msg);
      enregistrerErreurMethodo({
        id: `methodo-correcteur-${defi.id}`,
        uniteId: defiUnitId,
        competence: 'documents',
        sourceId: `correcteur:${defi.id}`,
        titre: `صحّح ورقة تلميذ (${defi.uniteLabel})`,
        detail: res.explications.join(' '),
      });
      try {
        recordMistake({
          id: `station:texte_schema:${defi.id}`,
          source: 'station',
          unitId: defiUnitId,
          titleAr: `صحّح ورقة تلميذ (${defi.uniteLabel})`,
          mistakeSummaryAr: (res.explications[0] ?? msg).slice(0, 120),
          correctRuleAr: 'عيّن المصحّح يقرأ مقطعًا مقطعًا: خطأ محدّد فقط، بلا اختراع أخطاء.',
          questionPromptAr: 'كيف يتصرّف من يصحّح ورقة تلميذ مع مقطع سليم؟',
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
      const declareParf = faults.length === 0;
      const evalReelle = evaluerCorrecteur(defi, faults, 0, declareParf);
      const noteReelle = evalReelle.noteReelle;
      setDeclareParfaite(declareParf);
      setSegmentsChoisis(faults);
      setNoteChoisie(noteReelle);
      setResultatCorr(evaluerCorrecteur(defi, faults, noteReelle, declareParf));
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
    if (modeBanqueUnique) {
      const pct = totalMaxLegacy > 0 ? Math.round((pointsSession / totalMaxLegacy) * 100) : 0;
      cloreErreursSiStationReussie('texte_schema', pct);
      setTermine(true);
      onTerminer?.(masteredIds);
      onExitCustom?.();
      return;
    }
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
    setBonusOuvert(true);
    resetDefi();
  }

  if (termine) {
    return (
      <FocusShell titre="النصّ العلمي، المخطّط وصحّح ورقة تلميذ" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onExitCustom ?? onQuitter} testId="module-texte-schema-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت — راجع الأخطاء لتثبيتها' : statut}</p>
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
      <button type="button" data-testid="ts-bonus-finish-btn" onClick={() => { sonApplaudissement(); const pct = totalMaxLegacy > 0 ? Math.round((pointsSession / totalMaxLegacy) * 100) : 0; cloreErreursSiStationReussie('texte_schema', pct); setTermine(true); onTerminer?.(masteredIds); onExitCustom?.(); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>إنهاء المحطّة</span><span aria-hidden="true">←</span>
      </button>
    ) : (
      <button type="button" data-testid="ts-bonus-reveal-btn" onClick={() => { sonClic(); setBonusRevele(true); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>أرني شبكة التنقيط</span>
      </button>
    )
  ) : validee ? (
    <button type="button" data-testid="ts-next-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{modeBanqueUnique ? 'إنهاء المحطّة' : index < defis.length - 1 ? 'التالي' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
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
    <FocusShell titre="النصّ العلمي، المخطّط وصحّح ورقة تلميذ" progression={{ actuel: bonusOuvert ? defis.length : index + 1, total: defis.length }} onQuitter={onExitCustom ?? onQuitter} footerAction={intro ? null : footer} testId="module-texte-schema">
      <div className="space-y-3.5 pb-6 pt-1">
        {intro ? (
          <section data-testid="ts-ecran-zero" className="studio-card studio-enter space-y-3 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>1) النصّ العلمي (5 ن): مقدّمة تنتهي بسؤال مشكل (؟) ← عرض يوظّف معطيات التمرين ← خاتمة.</li>
              <li>2) المخطّط التحصيلي (2 ن): إطارات نصّية + أسهم سببية + عمودان (شاهد | حالة) + عنوان مؤطّر (بلا رسم تشريحي).</li>
              <li>3) صحّح ورقة تلميذ: تخيّل روحك مصحّح الباك وخرّج الأخطاء والمشكل الناقص.</li>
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
                <div className="flex shrink-0 items-center gap-1.5">
                  <DossierExerciceDrawer
                    defaultTab="sanad"
                    sanadText={defi.requis}
                    customVisualTitle={isAtrazineSchema ? 'المخطّط المرجعي' : undefined}
                    customVisualNode={isAtrazineSchema ? <SchemaApercu choix={choix} /> : undefined}
                    reponsesValidees={
                      !estCorrecteur
                        ? defi.etapes
                            .slice(0, 2)
                            .map((etape, i) => {
                              const picked = choix[i];
                              if (picked === null || picked === undefined) return null;
                              return {
                                titre: etape.titre,
                                texte: etape.choix[picked]?.texte ?? '',
                              };
                            })
                            .filter((x): x is DossierReponseItem => Boolean(x))
                        : []
                    }
                    reponsesTitre="الخطوات التي أنجزتها"
                  />
                  <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
                </div>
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

            <p data-testid="ts-requis" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
              المطلوب: <ScientificText text={defi.requis} />
            </p>

            {isAtrazineSchema && <SchemaApercu choix={choix} />}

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
                        validee={validee}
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

            {feedbackErr && !validee && (
              <div
                role="alert"
                data-testid="ts-feedback-error"
                className="space-y-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
              >
                <p className="font-black">قريب! راجع هذه النقطة لتضمن العلامة الكاملة</p>
                <p>{feedbackErr}</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    data-testid="ts-optional-retry-btn"
                    onClick={() => { sonClic(); resetDefi(); }}
                    className="studio-btn-quiet min-h-[42px] flex-1 px-4 text-xs font-extrabold"
                  >
                    أعد المحاولة (اختياري)
                  </button>
                  <button
                    type="button"
                    data-testid="ts-skip-next-btn"
                    onClick={suivant}
                    className="studio-btn-quiet min-h-[42px] flex-1 px-4 text-xs font-extrabold"
                  >
                    {modeBanqueUnique || index >= defis.length - 1 ? 'إنهاء المحطّة' : 'التالي'}
                  </button>
                </div>
              </div>
            )}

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

function LigneEtape({ testId, texte, onEdit, validee = false }: { testId: string; texte: string; onEdit: () => void; validee?: boolean }) {
  return (
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">{texte}</p>
      {!validee && (
        <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
      )}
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
      <p className="text-xs font-black text-[var(--studio-emerald)]">① صحّح ورقة تلميذ — المس كلّ مقطع خاطئ أو ناقص</p>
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
