// Station 01 — اقرأ التعليمة: jetons aveugles → هيكل الورقة → جملة البداية (accordéon, barème /2, X-Ray après تحقّق فقط).
import { useMemo, useState } from 'react';
import {
  DEFIS_POCHES_V2,
  buildApercuPlan,
  evaluerDefiPoches,
  type ResultatPoches,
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
import { BandeauInstruction, BandeauRevanche, BoutonRappelRegle, BoutonsOutilsStation, CarteTransfert, EncartAmbreRevanche, IndiceDefi1 } from './MethodoFeedback';

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
}

const POINTS_MAX = 2.0;

export default function Module3Poches({ onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet }: Props) {
  const { selectionXRay: xraySel, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const [intro, setIntro] = useState(true);
  const [phase, setPhase] = useState<'principal' | 'revanche'>('principal');
  const [index, setIndex] = useState(0);
  const [ouverte, setOuverte] = useState<1 | 2 | 3>(1);
  const [jetonsChoisis, setJetonsChoisis] = useState<string[]>([]);
  const [blocsCoches, setBlocsCoches] = useState<string[]>([]);
  const [amorceIdx, setAmorceIdx] = useState<number | null>(null);
  const [resultat, setResultat] = useState<ResultatPoches | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [revanche, setRevanche] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [termine, setTermine] = useState(false);

  const defi = DEFIS_POCHES_V2[index] ?? DEFIS_POCHES_V2[0];
  const enRevanche = phase === 'revanche';
  const etape1Ok = ouverte > 1 || jetonsChoisis.length > 0;
  const etape1Confirmee = jetonsChoisis.length > 0 && ouverte !== 1;
  const etape2Ok = blocsCoches.length > 0;
  const etape2Confirmee = etape2Ok && ouverte !== 2;
  const toutRempli = jetonsChoisis.length > 0 && blocsCoches.length > 0 && amorceIdx !== null;
  const apercu = useMemo(
    () => buildApercuPlan(defi, { jetons: jetonsChoisis, blocs: blocsCoches, amorceIdx }),
    [defi, jetonsChoisis, blocsCoches, amorceIdx],
  );
  const instruction = ouverte === 1
    ? '① اضغط على الكلمات المفتاحية في التعليمة ثم «تأكيد الكلمات»'
    : ouverte === 2
      ? '② ابنِ هيكل ورقتك — اختر الخطوات الضرورية فقط'
      : '③ اختر جملة البداية الصحيحة ثم اضغط تحقّق';
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  function resetDefi() {
    setJetonsChoisis([]);
    setBlocsCoches([]);
    setAmorceIdx(null);
    setOuverte(1);
    setResultat(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function valider() {
    if (validee || !toutRempli) return;
    const res = evaluerDefiPoches(defi, { jetons: jetonsChoisis, blocs: blocsCoches, amorceIdx });
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS_MAX, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerCartePoche(defi.id, pts, pts);
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(res.erreursPrecises[0] ?? 'راجع كلماتك وهيكل ورقتك ثمّ أعد التحقّق.');
    enregistrerErreurMethodo({
      id: `methodo-poches-${defi.id}`,
      uniteId: 'u3',
      competence: 'consigne',
      sourceId: `poches:${defi.id}`,
      titre: `تفكيك التعليمة (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
  }

  function forcerModele() {
    setRevanche((r) => incrementerBoucleRevanche(incrementerBoucleRevanche(r, defi.id), defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    const bonsBlocs = defi.blocs.filter((b) => b.obligatoire).map((b) => b.id);
    const bonneAmorce = defi.amorces.findIndex((a) => a.correct);
    setJetonsChoisis([...defi.requiredTokens]);
    setBlocsCoches(bonsBlocs);
    setAmorceIdx(bonneAmorce);
    setResultat(evaluerDefiPoches(defi, { jetons: [...defi.requiredTokens], blocs: bonsBlocs, amorceIdx: bonneAmorce }));
    setValidee(true);
    if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revanche.file;
      if (restants.length > 0) {
        const ni = DEFIS_POCHES_V2.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      cloreErreursSiStationReussie('poches', 100);
      setTermine(true);
      onTerminer?.();
      return;
    }
    if (index < DEFIS_POCHES_V2.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (revanche.file.length > 0) {
      const ni = DEFIS_POCHES_V2.findIndex((d) => d.id === revanche.file[0]);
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
    const consigne = defi.consigneJetons.join(' ');
    const segs = segmenterConsigneXRay(consigne);
    const seg = segs.find((s) => s.estInteractif) ?? segs[0];
    if (seg) ouvrirXRay({ consigneTexte: consigne, verbeDeclencheur: defi.requiredTokens[0], segmentClique: seg });
  }

  if (termine) {
    return (
      <FocusShell titre="اقرأ التعليمة" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onQuitter} testId="module-3-poches-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut}</p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: «حلّل» = أرقام + استنتاج بلا تفسير — والفعل يغيّر شكل الورقة كلّه.
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / 6.00`}</BdiLtr> ن</p>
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
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < DEFIS_POCHES_V2.length - 1 ? 'التالي' : revanche.file.length > 0 ? 'ابدأ جولة الثأر' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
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
              <li>1) التقط الكلمات المفتاحية: الفعل الأدائي + هل توجد «باستغلال الوثيقة / الشكلين»؟</li>
              <li>2) ابنِ هيكل ورقتك: «حلّل» = أرقام + استنتاج (بلا تفسير) · «باستغلال… اشرح/صادق» = كلّ شكل منفردًا ← ربط ← حكم.</li>
              <li>3) ابدأ الجملة الأولى صحّ: البداية الخاطئة تجرّك خارج التعليمة.</li>
            </ul>
            <button type="button" onClick={() => { sonClic(); setIntro(false); }} data-testid="poches-ecran-zero-start-btn" className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
              <span>فهمت الطريقة — ابدأ (3 تحدّيات)</span><span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="space-y-2" data-testid="methodo-station-header">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                  تحدّي <BdiLtr>{index + 1}</BdiLtr> من <BdiLtr>3</BdiLtr> · خذ وقتك في التفكير
                </p>
                <span className="flex shrink-0 items-center gap-1.5">
                  <BoutonsOutilsStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} />
                  <BoutonRappelRegle onClick={() => setIntro(true)} />
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--studio-surface-muted)]" aria-hidden="true">
                <div className="h-full rounded-full bg-[var(--studio-emerald)] transition-all" style={{ width: `${Math.round(((index + 1) / 3) * 100)}%` }} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            <BandeauInstruction texte={instruction} />
            <IndiceDefi1 visible={index === 0 && !enRevanche} texte="اضغط على الكلمات التي تغيّر طريقة الجواب أولًا، ثمّ اختر خطوات ورقتك وجملة البداية — خطوة بخطوة." />
            {enRevanche && <BandeauRevanche restants={revanche.file.length} />}

            {/* ① الكلمات المفتاحية */}
            {etape1Confirmee ? (
              <LigneEtape testId="poches-etape1-resume" texte={`① الكلمات: [${jetonsChoisis.join('، ')}]`} onEdit={() => { sonClic(); setOuverte(1); setResultat(null); }} />
            ) : (
              <section data-testid="poches-etape1" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">① التقط الكلمات المفتاحية</p>
                <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                  اخترتَ <BdiLtr>{jetonsChoisis.length}</BdiLtr> كلمات
                </p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="كلمات التعليمة">
                  {defi.consigneJetons.map((j, i) => {
                    const choisi = jetonsChoisis.includes(j);
                    const corr = resultat ? (defi.requiredTokens.includes(j) ? (choisi ? 'trouve' : 'oublie') : choisi ? 'decoratif' : 'neutre') : null;
                    const cls = corr === 'trouve'
                      ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] font-black text-[var(--studio-success-ink)]'
                      : corr === 'oublie'
                        ? 'border-amber-500/50 bg-amber-500/15 font-black underline decoration-amber-600 decoration-2 underline-offset-4'
                        : corr === 'decoratif'
                          ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] line-through opacity-70'
                          : choisi
                            ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]'
                            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]';
                    return (
                      <button
                        key={`${j}-${i}`}
                        type="button"
                        data-testid={`poches-jeton-${i}`}
                        aria-pressed={choisi}
                        disabled={validee}
                        onClick={() => { sonClic(); setJetonsChoisis((p) => (p.includes(j) ? p.filter((x) => x !== j) : [...p, j])); setResultat(null); setFeedbackErr(null); }}
                        className={`min-h-[48px] min-w-[48px] rounded-lg border px-2.5 py-1.5 text-sm font-bold transition active:scale-[0.98] ${cls}`}
                      >
                        <ScientificText text={j} />
                      </button>
                    );
                  })}
                </div>
                <button type="button" data-testid="poches-confirmer-jetons-btn" disabled={jetonsChoisis.length === 0} onClick={() => { sonClic(); setOuverte(2); }} className="studio-cta-secondary inline-flex min-h-[48px] items-center gap-1.5 px-4 text-sm disabled:opacity-45">
                  <span>تأكيد الكلمات</span><span aria-hidden="true">←</span>
                </button>
              </section>
            )}

            {/* ② هيكل الورقة */}
            {etape1Confirmee && (etape2Confirmee ? (
              <LigneEtape testId="poches-etape2-resume" texte={`② هيكل الورقة: ${blocsCoches.length} خطوات`} onEdit={() => { sonClic(); setOuverte(2); setResultat(null); }} />
            ) : (
              <section data-testid="poches-etape2" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">② ابنِ هيكل ورقتك — اختر الخطوات الضرورية فقط</p>
                <div className="space-y-1.5" role="group" aria-label="خطوات الورقة">
                  {defi.blocs.map((b) => {
                    const coche = blocsCoches.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="checkbox"
                        aria-checked={coche}
                        data-testid={`poches-bloc-${b.id}`}
                        disabled={validee}
                        onClick={() => { sonClic(); setBlocsCoches((p) => (p.includes(b.id) ? p.filter((x) => x !== b.id) : [...p, b.id])); setResultat(null); setFeedbackErr(null); }}
                        className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition ${
                          coche ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        }`}
                      >
                        <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${coche ? 'border-[#047857] bg-[#047857] text-white' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'}`}>
                          {coche ? '✓' : ''}
                        </span>
                        <span>{b.label}</span>
                      </button>
                    );
                  })}
                </div>
                <button type="button" data-testid="poches-confirmer-blocs-btn" disabled={blocsCoches.length === 0} onClick={() => { sonClic(); setOuverte(3); }} className="studio-cta-secondary inline-flex min-h-[48px] items-center gap-1.5 px-4 text-sm disabled:opacity-45">
                  <span>تأكيد الهيكل</span><span aria-hidden="true">←</span>
                </button>
              </section>
            ))}

            {/* ③ جملة البداية */}
            {etape1Confirmee && etape2Confirmee && (
              <section data-testid="poches-etape3" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">③ اختر جملة البداية الصحيحة على الورقة</p>
                <div className="space-y-1.5" role="radiogroup" aria-label="جملة البداية">
                  {defi.amorces.map((a, i) => {
                    const sel = amorceIdx === i;
                    return (
                      <button
                        key={a.texte}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        data-testid={`poches-amorce-${i}`}
                        disabled={validee}
                        onClick={() => { sonClic(); setAmorceIdx(i); setResultat(null); setFeedbackErr(null); }}
                        className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                          sel ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        }`}
                      >
                        <ScientificText text={a.texte} />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Pause de relecture */}
            {toutRempli && !validee && (
              <p data-testid="poches-apercu" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                {apercu}
              </p>
            )}

            {resultat && (
              <section data-testid="poches-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="font-black">نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr></p>
                {resultat.details.map((d) => (
                  <p key={d.etape}>{d.etape} (<BdiLtr>{`+${d.points.toFixed(2)} ن`}</BdiLtr>): {d.message}</p>
                ))}
              </section>
            )}

            {feedbackErr && !validee && <EncartAmbreRevanche texte={feedbackErr} testId="poches-feedback-error" onCompris={() => setFeedbackErr(null)} />}

            {validee && (
              <CarteTransfert
                titre="✍️ هكذا تضمن فهم التعليمة في 30 ثانية"
                copie={apercu.replace(/^✍️ مخطّط ورقتك قبل القلم: /, '')}
                regleOr={defi.regleOr}
                action={
                  <p className="font-extrabold text-[var(--studio-success-ink)]">
                    ✓ <BdiLtr>{`${pointsActuel.toFixed(2)} / 2.00`}</BdiLtr> ن
                  </p>
                }
              />
            )}

            {/* X-Ray: uniquement APRÈS le clic تحقّق (resultat non nul), jamais avant */}
            {resultat && (
              <button type="button" data-testid="poches-xray-btn" onClick={ouvrirXray} className="studio-btn-quiet min-h-[48px] w-full px-4 text-xs">
                تفصيل التعليمة (X-Ray)
              </button>
            )}

            {!validee && enRevanche && (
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
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-success-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}
