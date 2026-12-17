// Station 01 — اقرأ التعليمة (2 د · 0/3): jetons aveugles + action réelle, puis «أقنِع زميلك».
import { useState } from 'react';
import {
  CARTES_3_POCHES,
  DEFI_ASSISTANT_STATION01,
  type Carte3Poches,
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
  correspondanceJetons,
  incrementerBoucleRevanche,
  jetonsValides,
  marquerRevancheReussie,
  statutStationHonnnete,
  type EtatRevanche,
} from './MethodoSessionEngine';
import { BandeauInstruction, BandeauRevanche, BoutonRappelRegle, CarteTransfert, EcranZeroMethode, EnTeteStation, EncartAmbreRevanche, IndiceDefi1, BoutonsOutilsStation } from './MethodoFeedback';

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
}

const POINTS = 0.5;
const CARTE1 = CARTES_3_POCHES.find((c) => c.id === 'poche-1')!;
const CARTE2 = CARTES_3_POCHES.find((c) => c.id === 'poche-3')!;

const ACTIONS: Record<string, readonly string[]> = {
  'poche-1': [
    'أكتب قيمًا ووحدات من المنحنى ثمّ استنتاجًا جديدًا بلا «لأنّ»',
    'أكتب السبب الجزيئي مباشرة من الدرس',
    'أصف شكل المنحنى بكلمات عامّة بلا أرقام',
  ],
  'poche-3': [
    'أستغلّ أرقام الوثيقة (1) أولًا ثمّ أربطها بالآلية من الدرس',
    'أشرح الآلية من الحفظ دون قراءة الوثيقة',
    'أكتفي بوصف الوثيقة دون أيّ ربط',
  ],
};

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <EcranZeroMethode
      titre="اقرأ التعليمة"
      lignes={[
        'حلّل / قارن = أرقام + وحدة + استنتاج بلا «لأنّ».',
        'فسّر / علّل = سبب من الدرس مباشرة.',
        'باستغلال الوثيقة + بيّن/أثبت = كلّ شكل ← ربط ← إجابة وحكم.',
      ]}
      exemple="«باستغلال الوثيقة (1)، اشرح...» — الوثيقة أولًا ثمّ الآلية، لا العكس."
      onStart={onStart}
    />
  );
}

export default function Module3Poches({ onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet }: Props) {
  const { selectionXRay: xraySel, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const [intro, setIntro] = useState(true);
  const [phase, setPhase] = useState<'principal' | 'revanche'>('principal');
  const [index, setIndex] = useState(0); // 0,1 = cartes; 2 = assistant
  const [jetonsChoisis, setJetonsChoisis] = useState<string[]>([]);
  const [resultJetons, setResultJetons] = useState<ReturnType<typeof correspondanceJetons> | null>(null);
  const [actionChoisie, setActionChoisie] = useState<number | null>(null);
  const [vueAction, setVueAction] = useState(false);
  const [assistantChoix, setAssistantChoix] = useState<'confiance' | 'piege' | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [revanche, setRevanche] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [termine, setTermine] = useState(false);

  const estAssistant = index === 2;
  const carte: Carte3Poches | undefined = index === 0 ? CARTE1 : index === 1 ? CARTE2 : undefined;
  const jetons = carte?.jetons ?? [];
  const attendus = carte?.declencheursAttendus ?? [];
  const actions = carte ? (ACTIONS[carte.id] ?? []) : [];
  const bonneActionIdx = 0;
  const enRevanche = phase === 'revanche';

  function resetDefi() {
    setJetonsChoisis([]);
    setResultJetons(null);
    setActionChoisie(null);
    setVueAction(false);
    setAssistantChoix(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function validerJetons() {
    if (!carte || resultJetons || jetonsChoisis.length === 0) return;
    const corr = correspondanceJetons(jetons, attendus, jetonsChoisis);
    setResultJetons(corr);
    if (jetonsValides(attendus, jetonsChoisis)) {
      sonJuste();
      setVueAction(true);
      setFeedbackErr(null);
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    setRevanche((r) => ajouterALaRevanche(r, carte.id));
    setFeedbackErr('بعض الكلمات المفتاحية مازالت ناقصة أو زدتَ كلمة زينة. أعد الضغط على ما يغيّر طريقة الجواب فقط.');
    enregistrerErreurMethodo({
      id: `methodo-poche-${carte.id}`,
      uniteId: carte.uniteId,
      competence: carte.competence,
      sourceId: `3poches:${carte.id}`,
      titre: `تفكيك التعليمة (${carte.uniteLabel})`,
      detail: carte.whyAr,
    });
  }

  function validerAction() {
    if (!carte || actionChoisie === null || validee) return;
    if (actionChoisie === bonneActionIdx) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS, essaisRates);
      setPointsActuel(pts);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerCartePoche(carte.id, pts, pts);
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, carte.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    setRevanche((r) => ajouterALaRevanche(r, carte.id));
    setFeedbackErr('هذه الحركة لا تطابق فعل التعليمة: أعد قراءة الكلمات التي لمستَها واختر ما ستكتبه فعلًا في ورقتك.');
    enregistrerErreurMethodo({
      id: `methodo-poche-${carte.id}`,
      uniteId: carte.uniteId,
      competence: carte.competence,
      sourceId: `3poches:${carte.id}`,
      titre: `حركة الكتابة الخاطئة (${carte.uniteLabel})`,
      detail: carte.whyAr,
    });
  }

  function validerAssistant() {
    if (!estAssistant || !assistantChoix || validee) return;
    if (assistantChoix === DEFI_ASSISTANT_STATION01.bonneReponse) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS, essaisRates);
      setPointsActuel(pts);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerCartePoche(DEFI_ASSISTANT_STATION01.id, pts, pts);
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, DEFI_ASSISTANT_STATION01.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    setRevanche((r) => ajouterALaRevanche(r, DEFI_ASSISTANT_STATION01.id));
    setFeedbackErr(DEFI_ASSISTANT_STATION01.raisonExacte);
    enregistrerErreurMethodo({
      id: `methodo-poche-${DEFI_ASSISTANT_STATION01.id}`,
      uniteId: 'u3',
      competence: 'documents',
      sourceId: `3poches:${DEFI_ASSISTANT_STATION01.id}`,
      titre: 'حجّة زميل مقنعة لكن خاطئة',
      detail: DEFI_ASSISTANT_STATION01.raisonExacte,
    });
  }

  function forcerModele() {
    const id = estAssistant ? DEFI_ASSISTANT_STATION01.id : carte?.id;
    if (!id) return;
    setRevanche((r) => incrementerBoucleRevanche(incrementerBoucleRevanche(r, id), id));
    setAideUtilisee(true);
    setPointsActuel(0);
    setValidee(true);
    if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revanche.file;
      if (restants.length > 0) {
        const nextId = restants[0];
        setIndex(nextId === DEFI_ASSISTANT_STATION01.id ? 2 : nextId === CARTE2.id ? 1 : 0);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      cloreErreursSiStationReussie('poches', 100);
      setTermine(true);
      onTerminer?.();
      return;
    }
    if (index < 2) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (revanche.file.length > 0) {
      const first = revanche.file[0];
      setIndex(first === DEFI_ASSISTANT_STATION01.id ? 2 : first === CARTE2.id ? 1 : 0);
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

  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  if (termine) {
    return (
      <FocusShell titre="اقرأ التعليمة" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onQuitter} testId="module-3-poches-done">
        <section className="studio-card studio-enter space-y-4 p-5">
          <p className="text-center text-sm font-black text-[var(--studio-emerald)]">{statut}</p>
          <p className="text-center text-xs font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / 1.50`}</BdiLtr> ن
          </p>
          <div className="space-y-2">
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
          </div>
        </section>
      </FocusShell>
    );
  }

  const footer = validee ? (
    <button type="button" data-testid="poches-continue-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < 2 ? 'التالي' : revanche.file.length > 0 ? 'ابدأ جولة الثأر' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : estAssistant ? (
    <button type="button" data-testid="poches-validate-btn" disabled={!assistantChoix} onClick={validerAssistant} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>تحقّق</span>
    </button>
  ) : !vueAction ? (
    <button type="button" data-testid="poches-validate-btn" disabled={jetonsChoisis.length === 0} onClick={validerJetons} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>تحقّق</span>
    </button>
  ) : (
    <button type="button" data-testid="poches-validate-plan-btn" disabled={actionChoisie === null} onClick={validerAction} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell titre="اقرأ التعليمة" progression={{ actuel: index + 1, total: 3 }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-3-poches">
      <div className="space-y-3.5 pt-1">
        {intro ? (
          <Intro onStart={() => { sonClic(); setIntro(false); }} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <EnTeteStation nbDefis={3} actuel={index + 1} total={3} dureeEstimee="2 د" />
              <BandeauInstruction texte={estAssistant ? '① اقرأ حجّة زميلك ثمّ اختر رأيك واضغط تحقّق' : !vueAction ? '① اضغط على الكلمات المفتاحية في التعليمة' : '② اختر طريقة الإجابة ثم اضغط تحقّق'} />
              <IndiceDefi1 visible={index === 0 && !enRevanche} texte="المس الكلمات التي تغيّر طريقة الجواب فقط، ثمّ اضغط تحقّق." />
              <BoutonsOutilsStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} />
              <BoutonRappelRegle onClick={() => setIntro(true)} />
            </div>
            {enRevanche && <BandeauRevanche restants={revanche.file.length} />}

            {estAssistant ? (
              <article data-testid="poches-assistant-card" className="studio-card studio-enter space-y-3 p-4">
                <p className="text-xs font-bold text-[var(--studio-ink-muted)]">{DEFI_ASSISTANT_STATION01.consigne}</p>
                <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                  <span className="font-black">زميلك يقول: </span>
                  <ScientificText text={DEFI_ASSISTANT_STATION01.bulleEleve} />
                </div>
                <p className="text-sm font-extrabold text-[var(--studio-ink)]">أقنِع زميلك — ما رأيك؟</p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="رأيك في حجّة الزميل">
                  {([
                    { v: 'confiance' as const, label: 'معه حق' },
                    { v: 'piege' as const, label: 'راح يضيّع نقاط' },
                  ]).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      role="radio"
                      aria-checked={assistantChoix === o.v}
                      data-testid={`poches-assistant-${o.v}`}
                      disabled={validee}
                      onClick={() => { sonClic(); setAssistantChoix(o.v); setFeedbackErr(null); }}
                      className={`min-h-[48px] rounded-xl border px-3 text-sm font-extrabold ${
                        assistantChoix === o.v
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-2 ring-[var(--studio-emerald)]/25'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </article>
            ) : (
              carte && (
                <article data-testid="poches-card" className="studio-card studio-enter space-y-3 p-4">
                  <p className="text-sm font-extrabold text-[var(--studio-ink)]">اضغط على الكلمات التي تغيّر طريقة الجواب</p>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="كلمات التعليمة">
                    {jetons.map((j, i) => {
                      const corr = resultJetons?.find((c) => c.jeton === j);
                      const choisi = jetonsChoisis.includes(j);
                      const cls = corr
                        ? corr.etat === 'trouve'
                          ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] font-black'
                          : corr.etat === 'oublie'
                            ? 'border-amber-500/50 bg-amber-500/15 font-black underline decoration-amber-600 decoration-2 underline-offset-4'
                            : corr.etat === 'decoratif'
                              ? 'line-through opacity-70'
                              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        : choisi
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] font-black ring-2 ring-[var(--studio-emerald)]/25'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]';
                      return (
                        <button
                          key={`${j}-${i}`}
                          type="button"
                          data-testid={`poches-jeton-${i}`}
                          aria-pressed={choisi}
                          disabled={Boolean(resultJetons) || validee}
                          onClick={() => { sonClic(); setJetonsChoisis((p) => (p.includes(j) ? p.filter((x) => x !== j) : [...p, j])); }}
                          className={`min-h-[44px] min-w-[44px] rounded-lg border px-2.5 py-1.5 text-sm font-bold transition active:scale-[0.98] ${cls}`}
                        >
                          <ScientificText text={j} />
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                    اخترتَ <BdiLtr>{jetonsChoisis.length}</BdiLtr> — ثمّ اختر حركة الكتابة الحقيقية بعد «تحقّق».
                  </p>

                  {vueAction && (
                    <div className="space-y-2 border-t border-[var(--studio-border)] pt-3">
                      <p className="text-sm font-extrabold text-[var(--studio-ink)]">ماذا ستكتب في ورقتك فعلًا؟</p>
                      <div className="space-y-1.5" role="radiogroup" aria-label="حركة الكتابة">
                        {actions.map((a, i) => {
                          const sel = actionChoisie === i;
                          return (
                            <button
                              key={a}
                              type="button"
                              role="radio"
                              aria-checked={sel}
                              data-testid={`poches-action-${i}`}
                              disabled={validee}
                              onClick={() => { sonClic(); setActionChoisie(i); setFeedbackErr(null); }}
                              className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed ${
                                sel
                                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-1 ring-[var(--studio-emerald)]/25'
                                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                              }`}
                            >
                              {a}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              )
            )}

            {resultJetons && !vueAction && !validee && (
              <button type="button" data-testid="poches-retry-jetons-btn" onClick={() => { setResultJetons(null); setFeedbackErr(null); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
                أعد اختيار الكلمات
              </button>
            )}

            {feedbackErr && !validee && (
              <EncartAmbreRevanche
                texte={feedbackErr}
                testId="poches-feedback-error"
                onCompris={() => { setFeedbackErr(null); if (!estAssistant && resultJetons && !vueAction) setResultJetons(null); }}
              />
            )}

            {validee && (
              <>
                <CarteTransfert
                  copie={
                    estAssistant
                      ? DEFI_ASSISTANT_STATION01.raisonExacte
                      : (carte?.copieExacte ?? '')
                  }
                  regleOr={estAssistant ? DEFI_ASSISTANT_STATION01.regleOr : carte?.regleOr}
                  action={
                    <p className="font-extrabold text-[var(--studio-success-ink)]">
                      ✓ <BdiLtr>{`+${pointsActuel.toFixed(2)} ن`}</BdiLtr>
                    </p>
                  }
                />
                {/* X-Ray disponible uniquement APRÈS تحقّق réussi (jamais avant: il révélerait les déclencheurs) */}
                {!estAssistant && carte && (
                  <button
                    type="button"
                    data-testid="poches-xray-btn"
                    onClick={() => {
                      sonClic();
                      const seg = segmenterConsigneXRay(carte.consigne).find((s) => s.estInteractif) ?? segmenterConsigneXRay(carte.consigne)[0];
                      if (seg) ouvrirXRay({ consigneTexte: carte.consigne, verbeDeclencheur: carte.declencheur, segmentClique: seg });
                    }}
                    className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
                  >
                    راجع التعليمة بالأشعة (X-Ray)
                  </button>
                )}
              </>
            )}

            {!validee && enRevanche && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
                أرني الصيغة الصحيحة (محاولة أخيرة)
              </button>
            )}
          </>
        )}
        <XRayConsigneSheet selection={xraySel} onFermer={fermerXRay} />
      </div>
    </FocusShell>
  );
}
