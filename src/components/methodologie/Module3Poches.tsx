// المحطّة 01 — سرّ الـ 3 جيوب (2 د · تحقّق مجمّع ومضادّ للحظّ):
// 8 تعليمات باك قصيرة (منها 4 أفعال متغيّرة حسب السياق) + بطاقتا اختيار متعدّد بمجهول العدد.
// صفر كشف فوري قبل زرّ «تحقّق»، باريم حقيقي (100% / 50% / 0%)، وتسجيل الأخطاء في kunz_error_log_v1.

import { useState } from 'react';
import {
  CARTES_3_POCHES,
  POCHES_META,
  QCM_PIEGES_CONSIGNES,
  type Carte3Poches,
  type CarteMultiPoches,
  type PocheId,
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

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
}

const ORDRE_POCHES: readonly PocheId[] = ['oeil', 'cerveau', 'avocat'];
const POINTS_PAR_CARTE = 0.5;

type ElementPoche =
  | { kind: 'tri'; carte: Carte3Poches }
  | { kind: 'multi'; carte: CarteMultiPoches };

const ELEMENTS_MODULE_01: readonly ElementPoche[] = [
  ...CARTES_3_POCHES.map((carte): ElementPoche => ({ kind: 'tri', carte })),
  ...QCM_PIEGES_CONSIGNES.map((carte): ElementPoche => ({ kind: 'multi', carte })),
];

function ConsigneAvecDeclencheur({
  consigne,
  declencheur,
  surligner,
}: {
  consigne: string;
  declencheur: string;
  surligner: boolean;
}) {
  if (!surligner || !declencheur) {
    return <ScientificText text={consigne} />;
  }
  const idx = consigne.indexOf(declencheur);
  if (idx < 0) {
    return <ScientificText text={consigne} />;
  }
  const avant = consigne.slice(0, idx);
  const cible = consigne.slice(idx, idx + declencheur.length);
  const apres = consigne.slice(idx + declencheur.length);
  return (
    <>
      <ScientificText text={avant} />
      <mark
        data-testid="poches-trigger-highlight"
        className="mx-0.5 rounded-md bg-[var(--studio-danger-bg)] px-1.5 py-0.5 font-black text-[var(--studio-danger-ink)] ring-1 ring-[var(--studio-danger-border)]"
      >
        <ScientificText text={cible} />
      </mark>
      <ScientificText text={apres} />
    </>
  );
}

export default function Module3Poches({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirBac2026,
}: Props) {
  const [index, setIndex] = useState(0);
  const [selectionPoche, setSelectionPoche] = useState<PocheId | null>(null);
  const [selectionMulti, setSelectionMulti] = useState<string[]>([]);
  const [essaisRates, setEssaisRates] = useState(0);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsCarteActuelle, setPointsCarteActuelle] = useState<number>(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [termine, setTermine] = useState(false);

  const total = ELEMENTS_MODULE_01.length; // 10
  const pointsMaxSession = Number((total * POINTS_PAR_CARTE).toFixed(2)); // 5.00
  const item = ELEMENTS_MODULE_01[index] ?? ELEMENTS_MODULE_01[0];

  function toggleOptionMulti(optId: string) {
    if (validee || termine) return;
    sonClic();
    setFeedbackErr(null);
    setSelectionMulti((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId],
    );
  }

  function validerCarte() {
    if (validee || termine) return;

    if (item.kind === 'tri') {
      if (!selectionPoche) return;
      const carte = item.carte;
      if (selectionPoche === carte.poche) {
        sonJuste();
        const pts = calculerPointsEssai(POINTS_PAR_CARTE, essaisRates);
        const totalPts = Number((pointsSession + pts).toFixed(2));
        setPointsCarteActuelle(pts);
        setPointsSession(totalPts);
        setValidee(true);
        setFeedbackErr(null);
        enregistrerCartePoche(carte.id, totalPts, pts);
        return;
      }

      sonFaux();
      const nextEssais = essaisRates + 1;
      setEssaisRates(nextEssais);
      const diagnostic =
        nextEssais >= 3
          ? carte.whyAr
          : carte.whyWrongByPoche[selectionPoche] ??
            'هذا الجيب لا يطابق المطلوب في التعليمة — أعد اختيار الجيب الأنسب.';
      setFeedbackErr(diagnostic);
      enregistrerErreurMethodo({
        id: `methodo-poche-${carte.id}`,
        uniteId: carte.uniteId,
        competence: carte.competence,
        sourceId: `3poches:${carte.id}`,
        titre: `خلط الجيوب الثلاثة (${carte.declencheur})`,
        detail: carte.whyAr,
        piege: `اخترت «${POCHES_META[selectionPoche].titre}» بدل «${POCHES_META[carte.poche].titre}».`,
      });
      return;
    }

    // بطاقة اختيار متعدّد بمجهول العدد
    if (selectionMulti.length === 0) return;
    const qcm = item.carte;
    const attendues = qcm.options.filter((o) => o.valide).map((o) => o.id);
    const exact =
      selectionMulti.length === attendues.length &&
      attendues.every((id) => selectionMulti.includes(id));

    if (exact) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS_PAR_CARTE, essaisRates);
      const totalPts = Number((pointsSession + pts).toFixed(2));
      setPointsCarteActuelle(pts);
      setPointsSession(totalPts);
      setValidee(true);
      setFeedbackErr(null);
      enregistrerCartePoche(qcm.id, totalPts, pts);
      return;
    }

    sonFaux();
    setEssaisRates((n) => n + 1);
    setFeedbackErr(qcm.whyAr);
    enregistrerErreurMethodo({
      id: `methodo-poche-${qcm.id}`,
      uniteId: qcm.uniteId,
      competence: qcm.competence,
      sourceId: `3poches:${qcm.id}`,
      titre: `اختيار متعدّد · ${qcm.uniteLabel}`,
      detail: qcm.whyAr,
    });
  }

  function passerSuivante() {
    sonClic();
    if (index + 1 >= total) {
      sonApplaudissement();
      const scoreSessionPct =
        pointsMaxSession > 0 ? Math.round((pointsSession / pointsMaxSession) * 100) : 0;
      cloreErreursSiStationReussie('poches', scoreSessionPct);
      setTermine(true);
      onTerminer?.();
      return;
    }
    setIndex((i) => i + 1);
    setSelectionPoche(null);
    setSelectionMulti([]);
    setEssaisRates(0);
    setFeedbackErr(null);
    setValidee(false);
    setPointsCarteActuelle(0);
  }

  if (termine) {
    return (
      <FocusShell
        titre="سرّ الـ 3 جيوب"
        progression={{ actuel: total, total, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-3-poches-done"
      >
        <section className="studio-card studio-enter space-y-5 p-5 sm:p-6">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
              أنهيت المحطّة 01
            </p>
            <h2 className="font-naskh text-xl font-black text-[var(--studio-ink)]">
              نقطتك الحقيقية:{' '}
              <BdiLtr className="tnum text-[var(--studio-emerald)]">
                {`${pointsSession.toFixed(2)} / ${pointsMaxSession.toFixed(2)}`}
              </BdiLtr>{' '}
              <span className="text-[var(--studio-emerald)]">ن</span>
            </h2>
            <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
              المحاولة الأولى <BdiLtr>100%</BdiLtr> · الثانية <BdiLtr>50%</BdiLtr> · الثالثة <BdiLtr>0%</BdiLtr>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {ORDRE_POCHES.map((pid) => {
              const meta = POCHES_META[pid];
              return (
                <div
                  key={pid}
                  className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3"
                >
                  <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                    {meta.titre} · {meta.actionCourte}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--studio-ink-muted)]">
                    {meta.regle}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-1">
            {onModuleSuivant && (
              <button
                type="button"
                data-testid="poches-next-module-btn"
                onClick={() => {
                  sonClic();
                  onModuleSuivant();
                }}
                className="studio-cta-primary w-full px-4 text-sm"
              >
                <span>المحطّة التالية: نفس القالب</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
            {onOuvrirBac2026 && (
              <button
                type="button"
                data-testid="poches-bac2026-btn"
                onClick={() => {
                  sonClic();
                  onOuvrirBac2026();
                }}
                className="studio-btn-quiet w-full min-h-[44px] px-4 text-xs"
              >
                طبّق الآن على باك <BdiLtr>2026</BdiLtr> ←
              </button>
            )}
          </div>
        </section>
      </FocusShell>
    );
  }

  const peutValider =
    item.kind === 'tri' ? selectionPoche !== null : selectionMulti.length > 0;

  const footer = validee ? (
    <button
      type="button"
      data-testid="poches-continue-btn"
      onClick={passerSuivante}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{index + 1 >= total ? 'عرض نتيجتك' : 'البطاقة التالية'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="poches-validate-btn"
      disabled={!peutValider}
      onClick={validerCarte}
      className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell
      titre="سرّ الـ 3 جيوب"
      progression={{ actuel: index + 1, total }}
      onQuitter={onQuitter}
      footerAction={footer}
      testId="module-3-poches"
    >
      <div className="space-y-3.5 pt-1">
        {item.kind === 'tri' ? (
          <>
            <article
              data-testid="poches-card"
              className="studio-card studio-enter space-y-3.5 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                <span>{item.carte.uniteLabel}</span>
                {item.carte.estCameleon && (
                  <span className="text-[11px] font-extrabold text-[var(--studio-brass)]">
                    انتبه للسياق
                  </span>
                )}
              </div>

              <h2 className="font-naskh text-lg font-black leading-relaxed text-[var(--studio-ink)] sm:text-xl">
                <ConsigneAvecDeclencheur
                  consigne={item.carte.consigne}
                  declencheur={item.carte.declencheur}
                  surligner={essaisRates > 0 || validee}
                />
              </h2>

              <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
                اختر الجيب المناسب ثمّ اضغط «تحقّق»:
              </p>
            </article>

            {/* 3 أزرار لمسية — اختيار محايد دون كشف أخضر/أحمر قبل «تحقّق» */}
            <div
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              role="radiogroup"
              aria-label="اختر الجيب المناسب"
            >
              {ORDRE_POCHES.map((pid) => {
                const meta = POCHES_META[pid];
                const estSelectionne = selectionPoche === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    role="radio"
                    aria-checked={estSelectionne}
                    disabled={validee}
                    data-testid={`poches-choice-${pid}`}
                    onClick={() => {
                      sonClic();
                      setSelectionPoche(pid);
                      setFeedbackErr(null);
                    }}
                    className={`min-h-[54px] rounded-xl border px-3.5 py-2.5 text-right transition active:scale-[0.98] ${
                      validee && pid === item.carte.poche
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : estSelectionne
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)] ring-2 ring-[var(--studio-brass-border)]'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
                    }`}
                  >
                    <div className="font-naskh text-sm font-black">
                      {meta.titre} · {meta.actionCourte}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                      {meta.regle}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* بطاقة اختيار متعدّد بمجهول العدد (اختر كلّ الإجابات الصحيحة) */
          <>
            <article
              data-testid="poches-multi-card"
              className="studio-card studio-enter space-y-3 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                <span>{item.carte.uniteLabel}</span>
                <span className="text-[11px] font-extrabold text-[var(--studio-brass)]">
                  اختر كلّ الإجابات الصحيحة
                </span>
              </div>

              <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)] sm:text-lg">
                <ScientificText text={item.carte.question} />
              </h2>
            </article>

            <div
              className="space-y-2"
              role="group"
              aria-label="اختر كلّ الإجابات الصحيحة"
            >
              {item.carte.options.map((opt) => {
                const cochee = selectionMulti.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={cochee}
                    disabled={validee}
                    data-testid={`poches-multi-opt-${opt.id}`}
                    data-valid={opt.valide ? 'true' : 'false'}
                    onClick={() => toggleOptionMulti(opt.id)}
                    className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right text-xs font-extrabold transition active:scale-[0.98] ${
                      validee && opt.valide
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : cochee
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)] ring-1 ring-[var(--studio-brass-border)]'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${
                        cochee
                          ? 'border-[#047857] bg-[#047857] text-white'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
                      }`}
                    >
                      {cochee ? '✓' : ''}
                    </span>
                    <span className="min-w-0 flex-1 leading-relaxed">
                      <ScientificText text={opt.texte} />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {feedbackErr && !validee && (
          <div
            role="alert"
            data-testid="poches-feedback-error"
            className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-danger-ink)]"
          >
            <span className="ml-1 font-black">✕ تشخيص علمي:</span>
            <ScientificText text={feedbackErr} />
          </div>
        )}

        {validee && (
          <div
            role="status"
            data-testid="poches-feedback-ok"
            className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-success-ink)]"
          >
            <span className="ml-1 font-black">
              ✓ <BdiLtr>{`+${pointsCarteActuelle.toFixed(2)} ن`}</BdiLtr> ·
            </span>{' '}
            <ScientificText
              text={item.kind === 'tri' ? item.carte.whyAr : item.carte.whyAr}
            />
          </div>
        )}
      </div>
    </FocusShell>
  );
}
