// المحطّة 02 — نفس القالب · 3 وحدات (3 د · تحقّق مجمّع ومضادّ للحظّ):
// النقل بالتنويع: 3 قوالب كبرى (تحليل وثيقة · مهمّة مركّبة / مصادقة · استدلال علمي) × 3 جولات (الإنزيمات ← المناعة ← التركيب الضوئي).
// التلميذ يضع أيّ 3 لبنات (بما فيها الفخاخ) بحياد تامّ دون كشف فوري، ثمّ يضغط «تحقّق من القالب».

import { useState } from 'react';
import {
  MOULES_SQUELETTE_3_UNITES,
  type BriqueSquelette,
  type MouleSqueletteId,
} from '../../data/methodologie/academie8Min';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerErreurMethodo,
  enregistrerTourSquelette,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  mouleInitial?: MouleSqueletteId;
}

const POINTS_PAR_TOUR = 1.0;

export default function ModuleSquelette3Unites({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirBac2026,
  mouleInitial = 'analyse_doc',
}: Props) {
  const [mouleId, setMouleId] = useState<MouleSqueletteId>(mouleInitial);
  const [tourIdx, setTourIdx] = useState<0 | 1 | 2>(0);
  const [slots, setSlots] = useState<
    [BriqueSquelette | null, BriqueSquelette | null, BriqueSquelette | null]
  >([null, null, null]);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [tourValide, setTourValide] = useState(false);
  const [essaisRates, setEssaisRates] = useState(0);
  const [pointsTourActuel, setPointsTourActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [mouleTermine, setMouleTermine] = useState(false);

  const moule =
    MOULES_SQUELETTE_3_UNITES.find((m) => m.id === mouleId) ?? MOULES_SQUELETTE_3_UNITES[0];
  const tour = moule.tours[tourIdx];
  const idsPlaces = new Set(slots.filter((s): s is BriqueSquelette => Boolean(s)).map((s) => s.id));
  const tousRemplis = slots[0] !== null && slots[1] !== null && slots[2] !== null;

  function changerMoule(nouveauId: MouleSqueletteId) {
    sonClic();
    setMouleId(nouveauId);
    setTourIdx(0);
    setSlots([null, null, null]);
    setFeedbackErr(null);
    setTourValide(false);
    setEssaisRates(0);
    setPointsTourActuel(0);
    setPointsSession(0);
    setMouleTermine(false);
  }

  function retirerSlot(pos: 0 | 1 | 2) {
    if (tourValide) return;
    sonClic();
    setSlots((prev) => {
      if (!prev[pos]) return prev;
      const next: [BriqueSquelette | null, BriqueSquelette | null, BriqueSquelette | null] = [
        ...prev,
      ];
      next[pos] = null;
      return next;
    });
    setFeedbackErr(null);
  }

  /** وضع محايد لأيّ لبنة (بما فيها لبنات الفخّ) دون كشف أخضر/أحمر قبل زرّ «تحقّق» */
  function toucherBrique(brique: BriqueSquelette) {
    if (tourValide) return;
    sonClic();
    setSlots((prev) => {
      if (prev.some((s) => s?.id === brique.id)) return prev;
      const nextEmpty = prev.findIndex((s) => s === null);
      if (nextEmpty < 0) return prev;
      const next: [BriqueSquelette | null, BriqueSquelette | null, BriqueSquelette | null] = [
        ...prev,
      ];
      next[nextEmpty as 0 | 1 | 2] = brique;
      return next;
    });
    setFeedbackErr(null);
  }

  /** تحقّق مجمّع واحد للخانات الـ 3 دون تلوين الخانة المخطئة بعينها */
  function validerTour() {
    if (tourValide || !tousRemplis) return;

    const placees = [slots[0]!, slots[1]!, slots[2]!];
    const piegePlace = placees.find((b) => b.slotCible === null);
    const mauvaisePos = placees.findIndex((b, idx) => b.slotCible !== idx);

    if (!piegePlace && mauvaisePos === -1) {
      sonJuste();
      const pts = calculerPointsEssai(POINTS_PAR_TOUR, essaisRates);
      setPointsTourActuel(pts);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setTourValide(true);
      setFeedbackErr(null);
      const estDernier = tourIdx === 2;
      enregistrerTourSquelette(tour.id, moule.id, estDernier, pts);
      return;
    }

    sonFaux();
    setEssaisRates((n) => n + 1);

    if (piegePlace) {
      setFeedbackErr(`${piegePlace.whyAr} (اضغط على أيّ خانة لتعديلها ثمّ أعد التحقّق).`);
      enregistrerErreurMethodo({
        id: `methodo-sq-${tour.id}-${piegePlace.id}`,
        uniteId: tour.uniteId,
        competence: moule.competence,
        sourceId: `squelette:${tour.id}`,
        titre: `فخّ في قالب «${moule.titre}»`,
        detail: piegePlace.whyAr,
        piege: piegePlace.texte,
      });
      return;
    }

    const bFausse = placees[mauvaisePos]!;
    setFeedbackErr(`الترتيب غير مضبوط: ${bFausse.whyAr} (اضغط على الخانة لتعديلها).`);
    enregistrerErreurMethodo({
      id: `methodo-sq-ord-${tour.id}`,
      uniteId: tour.uniteId,
      competence: moule.competence,
      sourceId: `squelette:${tour.id}`,
      titre: `ترتيب خطوات «${moule.titre}»`,
      detail: bFausse.whyAr,
    });
  }

  function allerTourSuivant() {
    sonClic();
    if (tourIdx < 2) {
      setTourIdx((tourIdx + 1) as 0 | 1 | 2);
      setSlots([null, null, null]);
      setFeedbackErr(null);
      setTourValide(false);
      setEssaisRates(0);
      setPointsTourActuel(0);
      return;
    }
    sonApplaudissement();
    const scoreSessionPct = Math.round((pointsSession / (3 * POINTS_PAR_TOUR)) * 100);
    cloreErreursSiStationReussie('squelette', scoreSessionPct);
    setMouleTermine(true);
    onTerminer?.();
  }

  if (mouleTermine) {
    return (
      <FocusShell
        titre="نفس القالب · 3 وحدات"
        progression={{ actuel: 3, total: 3, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-squelette-done"
      >
        <section className="studio-card studio-enter space-y-5 p-5 sm:p-6">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
              أصبحتَ تملك القالب لأيّ وحدة!
            </p>
            <h2 className="font-naskh text-xl font-black text-[var(--studio-ink)]">
              قالب «{moule.titre}» على 3 وحدات مختلفة
            </h2>
            <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
              نقطتك الحقيقية:{' '}
              <BdiLtr className="tnum font-black text-[var(--studio-emerald)]">
                {`${pointsSession.toFixed(2)} / 3.00`}
              </BdiLtr>{' '}
              <span className="font-black text-[var(--studio-emerald)]">ن</span>
            </p>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3.5">
            {moule.casesTitres.map((titreCase, idx) => (
              <div
                key={titreCase}
                className="flex items-center gap-2 text-xs font-extrabold text-[var(--studio-ink)]"
              >
                <span className="text-[var(--studio-emerald)]">✓</span>
                <span>{titreCase}</span>
                {idx < 2 && <span className="mr-auto text-[var(--studio-ink-muted)]">↓</span>}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              جرّب قالبًا آخر:
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {MOULES_SQUELETTE_3_UNITES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => changerMoule(m.id)}
                  className={`min-h-[40px] rounded-xl border px-2 text-[11px] font-extrabold transition ${
                    m.id === moule.id
                      ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  {m.titre}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {onModuleSuivant && (
              <button
                type="button"
                data-testid="squelette-next-module-btn"
                onClick={() => {
                  sonClic();
                  onModuleSuivant();
                }}
                className="studio-cta-primary w-full px-4 text-sm"
              >
                <span>المحطّة التالية: قلم المصحّح</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
            {onOuvrirBac2026 && (
              <button
                type="button"
                data-testid="squelette-bac2026-btn"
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

  return (
    <FocusShell
      titre="نفس القالب · 3 وحدات"
      progression={{ actuel: tour.numero, total: 3 }}
      onQuitter={onQuitter}
      footerAction={
        tourValide ? (
          <button
            type="button"
            data-testid="squelette-next-tour-btn"
            onClick={allerTourSuivant}
            className="studio-cta-primary w-full px-4 text-sm"
          >
            <span>{tourIdx < 2 ? 'الوحدة التالية بنفس القالب' : 'تثبيت القالب'}</span>
            <span aria-hidden="true">←</span>
          </button>
        ) : (
          <button
            type="button"
            data-testid="squelette-validate-btn"
            disabled={!tousRemplis}
            onClick={validerTour}
            className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>تحقّق من القالب</span>
          </button>
        )
      }
      testId="module-squelette-3-unites"
    >
      <div className="space-y-3.5">
        {/* مبدّل القوالب الـ 3 الكبرى */}
        <div
          role="tablist"
          aria-label="اختر القالب المنهجي"
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
        >
          {MOULES_SQUELETTE_3_UNITES.map((m) => {
            const actif = m.id === moule.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`squelette-mold-${m.id}`}
                onClick={() => changerMoule(m.id)}
                className={`min-h-[40px] rounded-lg px-2 text-[11px] font-extrabold transition ${
                  actif
                    ? 'bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm'
                    : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {m.titre}
              </button>
            );
          })}
        </div>

        {/* شريط الوحدة الحالية */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <span
            data-testid="squelette-unit-badge"
            className="font-black text-[var(--studio-emerald)]"
          >
            {tour.uniteBadge} · {tour.sujetCourt}
          </span>
          <span className="tnum font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${tour.numero} / 3`}</BdiLtr>
          </span>
        </div>

        {tour.numero === 2 && (
          <div
            data-testid="squelette-same-mold-banner"
            className="rounded-xl border border-emerald-500/30 bg-[var(--studio-emerald-soft)] px-3.5 py-2 text-center text-xs font-extrabold text-[var(--studio-emerald)]"
          >
            نفس القالب تمامًا — الوحدة فقط تغيّرت!
          </div>
        )}

        {tour.defiMemoire && (
          <div
            data-testid="squelette-memory-banner"
            className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3.5 py-2 text-center text-xs font-extrabold text-[var(--studio-brass)]"
          >
            تحدّي الذاكرة: العناوين مخفية — ركّب الترتيب من ذاكرتك!
          </div>
        )}

        {/* المنطقة العلوية الثابتة (الهيكل LEGO) — محايدة تمامًا حتى «تحقّق» */}
        <section
          data-testid="squelette-slots"
          aria-label="خانات القالب الثابت"
          className="studio-card space-y-2 p-3.5 sm:p-4"
        >
          {([0, 1, 2] as const).map((pos) => {
            const occupe = slots[pos];
            const titreSlot = tour.defiMemoire ? `الخطوة ${pos + 1} · ؟` : moule.casesTitres[pos];

            return (
              <div key={pos}>
                <button
                  type="button"
                  data-testid={`squelette-slot-${pos}`}
                  onClick={() => retirerSlot(pos)}
                  disabled={!occupe || tourValide}
                  aria-label={occupe ? `إزالة من الخانة ${pos + 1}` : `الخانة ${pos + 1}`}
                  className={`flex min-h-[50px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-right transition ${
                    tourValide
                      ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                      : occupe
                        ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
                        : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      data-testid={`squelette-slot-label-${pos}`}
                      className="text-[11px] font-black text-[var(--studio-ink-muted)]"
                    >
                      {titreSlot}
                    </div>
                    {occupe ? (
                      <div className="mt-0.5 text-xs font-extrabold text-[var(--studio-ink)] sm:text-sm">
                        <ScientificText text={occupe.texte} />
                      </div>
                    ) : (
                      <div className="mt-0.5 text-[11px] font-medium opacity-75">
                        المس لبنة من الأسفل لملء الخانة
                      </div>
                    )}
                  </div>
                  {occupe && !tourValide && (
                    <span className="shrink-0 text-xs font-black text-[var(--studio-ink-muted)]">
                      ✕
                    </span>
                  )}
                </button>
                {pos < 2 && (
                  <div
                    className="py-0.5 text-center text-xs font-black text-[var(--studio-emerald)]"
                    aria-hidden="true"
                  >
                    ↓
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* تشخيص سطر واحد بعد «تحقّق» دون كشف الخانة المخطئة */}
        {feedbackErr && !tourValide && (
          <div
            role="alert"
            data-testid="squelette-feedback-error"
            className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-danger-ink)]"
          >
            ✕ <ScientificText text={feedbackErr} />
          </div>
        )}

        {tourValide && (
          <div
            role="status"
            data-testid="squelette-feedback-ok"
            className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
          >
            ✓ مضبوط (<BdiLtr>{`+${pointsTourActuel.toFixed(2)} ن`}</BdiLtr>) — القالب ثابت على {tour.uniteBadge}.
          </div>
        )}

        {/* بنك اللبنات القصيرة (تشمل 2 فخاخ قابلة للوضع بحياد قبل «تحقّق») */}
        {!tourValide && (
          <section aria-label="بنك اللبنات" className="space-y-2">
            <p className="px-1 text-[11px] font-bold text-[var(--studio-ink-muted)]">
              املأ الخانات الـ 3 بالترتيب ثمّ اضغط «تحقّق» (احذر لبنتَين فخّ):
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {tour.briques.map((b) => {
                const placee = idsPlaces.has(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-testid={`squelette-brick-${b.id}`}
                    data-trap={b.slotCible === null ? 'true' : 'false'}
                    data-slot-target={b.slotCible === null ? 'trap' : String(b.slotCible)}
                    disabled={placee || tousRemplis}
                    onClick={() => toucherBrique(b)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-right text-xs font-extrabold transition active:scale-[0.98] ${
                      placee
                        ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-45'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)] disabled:opacity-60'
                    }`}
                  >
                    <ScientificText text={b.texte} />
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </FocusShell>
  );
}
