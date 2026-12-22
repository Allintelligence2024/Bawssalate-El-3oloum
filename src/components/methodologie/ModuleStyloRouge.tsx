// Station 03 — اربط واستدلّ: enquête progressive (doc أ seul → doc ب dévoilé → ربط), pause relecture, barème /2.
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import {
  ENQUETE_DEFIS,
  buildReasoningPreview,
  evaluateReasoningChallenge,
  type ResultatEnquete,
  type DefiEnquete,
} from '../../data/methodologie/academie8Min';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerCopieStylo,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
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
import { BandeauRevanche, BoutonAideStation, CarteTransfert, EncartAmbreRevanche } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiEnquete[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

const POINTS_MAX = 2.0;

export default function ModuleStyloRouge({ onQuitter, onTerminer, onModuleSuivant, onOuvrirGps, onOuvrirBac2026, onOuvrirCarnet, customDefis, skipIntro, onExitCustom, onCustomDefiComplete }: Props) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [ouverte, setOuverte] = useState<1 | 2 | 3>(1);
  const [choix, setChoix] = useState<(number | null)[]>([null, null, null]);
  const [resultat, setResultat] = useState<ResultatEnquete | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [termine, setTermine] = useState(false);

  const defis = customDefis?.length ? customDefis : ENQUETE_DEFIS;
  const modeBanque = Boolean(customDefis?.length);
  const defi = defis[index] ?? defis[0];
  const preview = useMemo(() => buildReasoningPreview(defi, choix), [defi, choix]);
  const toutChoisi = choix.every((c) => c !== null);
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
    setOuverte(1);
    setResultat(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function tester() {
    if (validee || !toutChoisi) return;
    const res = evaluateReasoningChallenge(defi, choix);
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS_MAX, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerCopieStylo(defi.id, pts);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      onCustomDefiComplete?.(defi.id);
      trackBetaEvent('station_step_result', { stationId: 'stylo', challengeId: defi.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'stylo');
      if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(res.erreursPrecises[0] ?? 'راجع ربطك بالوثيقتين ثمّ أعد الاختبار.');
    enregistrerErreurMethodo({
      id: `methodo-enquete-${defi.id}`,
      uniteId: 'u6',
      competence: 'demarche',
      sourceId: `enquete:${defi.id}`,
      titre: `استدلال ناقص (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:stylo:${defi.id}`, source: 'station', unitId: 'u6',
        titleAr: `استدلال ناقص (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'سلسلة الاستدلال ناقصة.').slice(0, 120),
        correctRuleAr: 'اربط بسندٍ من الوثيقتين ثم استنتج بسلسلة منطقية كاملة.',
        questionPromptAr: 'ما أساس الاستدلال الصحيح في تحدي القلم الأحمر؟',
        options: ['سند من الوثيقتين ← ربط ← استنتاج', 'رأي عام دون سند من الوثائق'], correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(incrementerBoucleRevanche(r, defi.id), defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
    setChoix(bons);
    setResultat(evaluateReasoningChallenge(defi, bons));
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
      sonApplaudissement();
      if (modeBanque) { onTerminer?.(); onExitCustom?.(); return; }
      cloreErreursSiStationReussie('stylo', Math.round((pointsSession / (defis.length * POINTS_MAX)) * 100));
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
    cloreErreursSiStationReussie('stylo', Math.round((pointsSession / (defis.length * POINTS_MAX)) * 100));
    setTermine(true);
    onTerminer?.();
  }

  if (termine) {
    return (
      <FocusShell titre="اربط واستدلّ" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter} testId="module-stylo-rouge-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut}</p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: اقرأ (أ) ← اقرأ (ب) ← اربط بينهما دون قفز
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / 6.00`}</BdiLtr> ن</p>
          {onOuvrirBac2026 && (
            <button type="button" data-testid="stylo-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {onModuleSuivant && (
            <button type="button" data-testid="stylo-next-module-btn" onClick={() => { sonClic(); onModuleSuivant(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              <span>المحطّة التالية</span><span aria-hidden="true">←</span>
            </button>
          )}
          {!onModuleSuivant && onOuvrirGps && (
            <button type="button" data-testid="stylo-open-gps-btn" onClick={() => { sonClic(); onOuvrirGps(); }} className="studio-btn-quiet w-full min-h-[44px] px-4 text-xs">
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = validee ? (
    <button type="button" data-testid="stylo-next-copy-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < defis.length - 1 ? 'التحدّي التالي' : revancheEtat.file.length > 0 ? 'ابدأ جولة الثأر' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="stylo-validate-fix-btn" disabled={!toutChoisi} onClick={tester} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>اختبر منطقي</span>
    </button>
  );

  const resume = (i: number) => {
    const idx = choix[i];
    return idx !== null ? defi.etapes[i].choix[idx].texte : '';
  };

  return (
    <FocusShell titre="اربط واستدلّ" progression={{ actuel: index + 1, total: defis.length }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-stylo-rouge">
      <div className="space-y-3.5 pt-1">
        {intro ? (
          <section data-testid="stylo-ecran-zero" className="studio-card studio-enter space-y-3 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>1) اقرأ الشكل (أ) وحده ← استخرج منه فكرة واحدة فقط.</li>
              <li>2) اقرأ الشكل (ب) وحده ← استخرج الآلية الجزيئية.</li>
              <li>3) اربط (أ + ب) ← أجب عن المشكل (ومع الفرضيات: أكّد الصحيحة وانفِ الخاطئة).</li>
            </ul>
            <button type="button" onClick={() => { sonClic(); setIntro(false); }} data-testid="stylo-ecran-zero-start-btn" className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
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
                <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            {(defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة</p>
            )}
            {index === 0 && !enRevanche && (
              <p data-testid="methodo-indice-defi1" className="text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                تلميح الطريقة: اقرأ الشكل (أ) أولًا، ولن يظهر الشكل (ب) حتى تختار فكرة (أ) — خذ وقتك في كلّ خطوة.
              </p>
            )}
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            {/* bandeau المشكل fixe */}
            <div data-testid="stylo-probleme" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5">
              <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">المشكل العلمي</p>
              <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]"><ScientificText text={defi.probleme} /></p>
            </div>

            {/* ① الشكل أ */}
            {choix[0] !== null && ouverte !== 1 ? (
              <LigneEtape testId="stylo-etape1-resume" texte={`① من الشكل أ: ${resume(0)}`} onEdit={() => { sonClic(); setOuverte(1); }} />
            ) : (
              <section data-testid="stylo-etape1" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">① الشكل (أ)</p>
                <p data-testid="stylo-doc-a" className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-bold leading-relaxed">
                  <ScientificText text={defi.docA} />
                </p>
                <p className="text-xs font-extrabold text-[var(--studio-ink)]">{defi.etapes[0].question}</p>
                <ChoixGroupe etape={0} defi={defi} choix={choix} disabled={validee} onChoisir={choisir} />
              </section>
            )}

            {/* ② الشكل ب (dévoilé seulement après ①) */}
            {choix[0] !== null &&
              (choix[1] !== null && ouverte !== 2 ? (
                <LigneEtape testId="stylo-etape2-resume" texte={`② من الشكل ب: ${resume(1)}`} onEdit={() => { sonClic(); setOuverte(2); }} />
              ) : (
                <section data-testid="stylo-etape2" className="studio-card studio-enter space-y-2.5 p-4">
                  <p className="text-xs font-black text-[var(--studio-emerald)]">② الشكل (ب)</p>
                  <p data-testid="stylo-doc-b" className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-bold leading-relaxed">
                    <ScientificText text={defi.docB} />
                  </p>
                  <p className="text-xs font-extrabold text-[var(--studio-ink)]">{defi.etapes[1].question}</p>
                  <ChoixGroupe etape={1} defi={defi} choix={choix} disabled={validee} onChoisir={choisir} />
                </section>
              ))}

            {/* ③ الربط */}
            {choix[0] !== null && choix[1] !== null && (
              <section data-testid="stylo-etape3" className="studio-card studio-enter space-y-2.5 p-4">
                <p className="text-xs font-black text-[var(--studio-emerald)]">③ اربط ① + ②</p>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  <p className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed">① {resume(0)}</p>
                  <p className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed">② {resume(1)}</p>
                </div>
                <p className="text-xs font-extrabold text-[var(--studio-ink)]">{defi.etapes[2].question}</p>
                <ChoixGroupe etape={2} defi={defi} choix={choix} disabled={validee} onChoisir={choisir} />
              </section>
            )}

            {/* Pause de relecture */}
            {toutChoisi && (
              <section data-testid="stylo-preview" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                {preview}
              </section>
            )}

            {resultat && (
              <section data-testid="stylo-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="font-black">علامتك: <BdiLtr>{`${resultat.note.toFixed(2)} / 2.00`}</BdiLtr></p>
                {resultat.details.map((d) => (
                  <p key={d.etape}>{d.etape} (<BdiLtr>{`+${d.points.toFixed(2)} ن`}</BdiLtr>): {d.message}</p>
                ))}
              </section>
            )}

            {feedbackErr && !validee && <EncartAmbreRevanche texte={feedbackErr} testId="stylo-feedback-error" onCompris={() => setFeedbackErr(null)} />}

            {validee && (
              <CarteTransfert
                titre="✍️ هكذا تضمن 2/2 في ورقة الباك"
                copie={preview.replace('✍️ جوابك الجاهز للمصحّح: ', '')}
                action={<p data-testid="stylo-copy-complete" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`${pointsActuel.toFixed(2)} / 2.00`}</BdiLtr> ن</p>}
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
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-success-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}

function ChoixGroupe({
  etape,
  defi,
  choix,
  disabled,
  onChoisir,
}: {
  etape: number;
  defi: (typeof ENQUETE_DEFIS)[number];
  choix: (number | null)[];
  disabled?: boolean;
  onChoisir: (etape: number, idx: number) => void;
}) {
  return (
    <div className="space-y-1.5" role="radiogroup" aria-label={`اختيار المرحلة ${etape + 1}`}>
      {defi.etapes[etape].choix.map((c, i) => {
        const sel = choix[etape] === i;
        return (
          <button
            key={c.texte}
            type="button"
            role="radio"
            aria-checked={sel}
            data-testid={`stylo-choix-${etape}-${i}`}
            disabled={disabled}
            onClick={() => onChoisir(etape, i)}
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
  );
}
