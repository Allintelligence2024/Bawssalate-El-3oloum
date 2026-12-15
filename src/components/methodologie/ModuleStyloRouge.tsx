// المحطّة 03 — قلم المصحّح الأحمر (2 د · تحقّق مجمّع على مرحلتين):
// 4 أوراق تلاميذ قصيرة (<= 3 أسطر) بحركة مزدوجة مضادّة للحظّ:
// 1) حدّد القطعتين الخاطئتين بحياد تامّ ثمّ اضغط «تحقّق من التحديد» (صفر كشف للقطعة السليمة قبل التحقّق).
// 2) اختر الصياغة الوزارية ONEC للخطأين معًا ثمّ اضغط «تحقّق وصحّح الورقة» فتُشطب الحمراء وترتفع النقطة حيًّا إلى 1.00 / 1.00 ن.

import { useState } from 'react';
import {
  COPIES_STYLO_ROUGE,
  type CopieStyloRouge,
  type SegmentCopie,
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

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onModuleSuivant?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
}

type PhaseStylo = 'detecter' | 'remplacer' | 'validee';

export default function ModuleStyloRouge({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirGps,
  onOuvrirBac2026,
}: Props) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<PhaseStylo>('detecter');
  const [selectionIds, setSelectionIds] = useState<string[]>([]);
  const [choixRemplacements, setChoixRemplacements] = useState<Record<string, 0 | 1 | 2>>({});
  const [essaisRates, setEssaisRates] = useState(0);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [pointsCopieActuelle, setPointsCopieActuelle] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [termine, setTermine] = useState(false);

  const total = COPIES_STYLO_ROUGE.length;
  const copie: CopieStyloRouge = COPIES_STYLO_ROUGE[index] ?? COPIES_STYLO_ROUGE[0];
  const fautifs = copie.segments.filter((s) => s.fautif);
  const nbFautifs = fautifs.length;
  const noteActuelle = phase === 'validee' ? '1.00' : phase === 'remplacer' ? '0.50' : '0.25';

  function toggleSegment(seg: SegmentCopie) {
    if (phase !== 'detecter') return;
    sonClic();
    setFeedbackErr(null);
    setSelectionIds((prev) => {
      if (prev.includes(seg.id)) return prev.filter((id) => id !== seg.id);
      if (prev.length >= nbFautifs) return prev;
      return [...prev, seg.id];
    });
  }

  function validerDetection() {
    if (phase !== 'detecter' || selectionIds.length !== nbFautifs) return;
    const exact = fautifs.every((f) => selectionIds.includes(f.id));
    if (exact) {
      sonJuste();
      setFeedbackErr(null);
      setPhase('remplacer');
      return;
    }

    sonFaux();
    setEssaisRates((n) => n + 1);
    const why =
      'ابحث عن الصياغات الممنوعة في البكالوريا (وصف بصري للمنحنى، موت الإنزيم، تفسير داخل التحليل، أو «ربما»).';
    setFeedbackErr(why);
    enregistrerErreurMethodo({
      id: `methodo-stylo-det-${copie.id}`,
      uniteId: copie.uniteId,
      competence: copie.competence,
      sourceId: `stylo:${copie.id}`,
      titre: `اصطياد الخطأين (${copie.uniteLabel})`,
      detail: why,
    });
  }

  function selectionnerOption(segId: string, optIdx: 0 | 1 | 2) {
    if (phase !== 'remplacer') return;
    sonClic();
    setFeedbackErr(null);
    setChoixRemplacements((prev) => ({ ...prev, [segId]: optIdx }));
  }

  function validerRemplacements() {
    if (phase !== 'remplacer') return;
    const tousChoisis = fautifs.every((f) => choixRemplacements[f.id] !== undefined);
    if (!tousChoisis) return;

    const premierFaux = fautifs.find((f) => choixRemplacements[f.id] !== f.bonneIndex);
    if (!premierFaux) {
      sonJuste();
      const pts = calculerPointsEssai(0.75, essaisRates);
      setPointsCopieActuelle(pts);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setFeedbackErr(null);
      setPhase('validee');
      enregistrerCopieStylo(copie.id, pts);
      return;
    }

    sonFaux();
    setEssaisRates((n) => n + 1);
    const why = premierFaux.whyAr ?? 'راجع دقّة الصياغتين الوزاريتين ثمّ أعد التحقّق.';
    setFeedbackErr(why);
    enregistrerErreurMethodo({
      id: `methodo-stylo-${copie.id}-${premierFaux.id}`,
      uniteId: copie.uniteId,
      competence: copie.competence,
      sourceId: `stylo:${copie.id}`,
      titre: `تصحيح عبارة «${premierFaux.texte}»`,
      detail: why,
      piege: premierFaux.options?.[choixRemplacements[premierFaux.id] ?? 0],
    });
  }

  function allerCopieSuivante() {
    sonClic();
    if (index + 1 >= total) {
      sonApplaudissement();
      const scoreSessionPct = Math.round((pointsSession / (total * 0.75)) * 100);
      cloreErreursSiStationReussie('stylo', scoreSessionPct);
      setTermine(true);
      onTerminer?.();
      return;
    }
    setIndex((i) => i + 1);
    setPhase('detecter');
    setSelectionIds([]);
    setChoixRemplacements({});
    setEssaisRates(0);
    setFeedbackErr(null);
    setPointsCopieActuelle(0);
  }

  if (termine) {
    return (
      <FocusShell
        titre="قلم المصحّح الأحمر"
        progression={{ actuel: total, total, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-stylo-rouge-done"
      >
        <section className="studio-card studio-enter space-y-5 p-5 sm:p-6">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
              أنهيت المحطّة 03 · أصبحتَ تقرأ بعين المصحّح!
            </p>
            <h2 className="font-naskh text-xl font-black text-[var(--studio-ink)]">
              النقاط المنقذة حقيقيًّا:{' '}
              <BdiLtr className="tnum text-[var(--studio-emerald)]">
                {`+${pointsSession.toFixed(2)} ن`}
              </BdiLtr>
            </h2>
            <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
              كلّ خطأ وقعت فيه سُجّل تلقائيًا في دفتر أخطائك لمراجعته في «مستواي».
            </p>
          </div>

          <div className="space-y-2.5">
            {onModuleSuivant && (
              <button
                type="button"
                data-testid="stylo-next-module-btn"
                onClick={() => {
                  sonClic();
                  onModuleSuivant();
                }}
                className="studio-cta-primary w-full px-4 text-sm"
              >
                <span>المحطّة التالية: النصّ العلمي والمخطّط</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
            {onOuvrirBac2026 && (
              <button
                type="button"
                data-testid="stylo-bac2026-btn"
                onClick={() => {
                  sonClic();
                  onOuvrirBac2026();
                }}
                className="studio-btn-quiet w-full min-h-[44px] px-4 text-xs"
              >
                طبّق الآن على باك <BdiLtr>2026</BdiLtr> ←
              </button>
            )}
            {!onModuleSuivant && onOuvrirGps && (
              <button
                type="button"
                data-testid="stylo-open-gps-btn"
                onClick={() => {
                  sonClic();
                  onOuvrirGps();
                }}
                className="studio-btn-quiet w-full min-h-[44px] px-4 text-xs"
              >
                افتح بوصلة تمرينك (GPS)
              </button>
            )}
          </div>
        </section>
      </FocusShell>
    );
  }

  const tousRemplacementsChoisis = fautifs.every((f) => choixRemplacements[f.id] !== undefined);

  const footer =
    phase === 'validee' ? (
      <button
        type="button"
        data-testid="stylo-next-copy-btn"
        onClick={allerCopieSuivante}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>{index + 1 >= total ? 'إنهاء وعرض النقاط المنقذة' : 'الورقة التالية'}</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : phase === 'remplacer' ? (
      <button
        type="button"
        data-testid="stylo-validate-fix-btn"
        disabled={!tousRemplacementsChoisis}
        onClick={validerRemplacements}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق وصحّح الورقة</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="stylo-validate-detect-btn"
        disabled={selectionIds.length !== nbFautifs}
        onClick={validerDetection}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق من التحديد</span>
      </button>
    );

  return (
    <FocusShell
      titre="قلم المصحّح الأحمر"
      progression={{ actuel: index + 1, total }}
      onQuitter={onQuitter}
      footerAction={footer}
      testId="module-stylo-rouge"
    >
      <div className="space-y-3.5">
        {/* ورقة التلميذ مع النقطة الحيّة في الأعلى */}
        <article
          data-testid="stylo-paper-card"
          className="studio-card studio-enter space-y-3 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
            <span className="text-xs font-bold text-[var(--studio-ink-muted)]">
              {copie.uniteLabel}
            </span>
            <span
              data-testid="stylo-live-score"
              data-state={phase === 'validee' ? 'success' : 'pending'}
              className={`tnum rounded-lg border px-2.5 py-1 text-xs font-black ${
                phase === 'validee'
                  ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                  : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
              }`}
            >
              <BdiLtr>{`${noteActuelle} / 1.00`}</BdiLtr> ن
            </span>
          </div>

          <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
            <ScientificText text={copie.consigne} />
          </p>

          {/* نصّ ورقة التلميذ */}
          <div
            data-testid="stylo-segments"
            className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3.5 leading-loose"
          >
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 text-sm font-semibold text-[var(--studio-ink)]">
              {copie.segments.map((seg) => {
                const estSelectionne = selectionIds.includes(seg.id);

                if (phase === 'validee' && seg.fautif && seg.options && seg.bonneIndex !== undefined) {
                  return (
                    <span
                      key={seg.id}
                      data-testid={`stylo-seg-fixed-${seg.id}`}
                      className="inline-flex flex-wrap items-baseline gap-1"
                    >
                      <span className="text-[var(--studio-danger-ink)] opacity-75 line-through decoration-2">
                        <ScientificText text={seg.texte} />
                      </span>
                      <span className="rounded-md bg-[var(--studio-success-bg)] px-1.5 py-0.5 font-extrabold text-[var(--studio-success-ink)]">
                        <ScientificText text={seg.options[seg.bonneIndex]} />
                      </span>
                    </span>
                  );
                }

                if (phase === 'remplacer') {
                  return (
                    <span
                      key={seg.id}
                      className={`rounded-lg px-1.5 py-0.5 ${
                        seg.fautif
                          ? 'bg-[var(--studio-danger-bg)] font-black text-[var(--studio-danger-ink)] ring-1 ring-[var(--studio-danger-border)]'
                          : ''
                      }`}
                    >
                      <ScientificText text={seg.texte} />
                    </span>
                  );
                }

                return (
                  <button
                    key={seg.id}
                    type="button"
                    data-testid={`stylo-seg-${seg.id}`}
                    data-faulty={seg.fautif ? 'true' : 'false'}
                    aria-pressed={estSelectionne}
                    onClick={() => toggleSegment(seg)}
                    className={`min-h-[36px] rounded-lg px-1.5 py-0.5 text-right transition active:scale-[0.98] ${
                      estSelectionne
                        ? 'bg-[var(--studio-brass-soft)] font-black text-[var(--studio-ink)] ring-2 ring-[var(--studio-brass)]'
                        : 'underline decoration-dotted decoration-[var(--studio-border-strong)] underline-offset-4 hover:bg-[var(--studio-surface)]'
                    }`}
                  >
                    <ScientificText text={seg.texte} />
                  </button>
                );
              })}
            </div>
          </div>

          {phase === 'detecter' && (
            <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              حدّد العبارتين الخاطئتين ثمّ اضغط «تحقّق» · المحدّد:{' '}
              <BdiLtr className="tnum font-black text-[var(--studio-ink)]">
                {`${selectionIds.length}/${nbFautifs}`}
              </BdiLtr>
            </p>
          )}
        </article>

        {/* المرحلة 2: اختيار الصياغة الوزارية ONEC للخطأين معًا قبل «تحقّق» */}
        {phase === 'remplacer' && (
          <div data-testid="stylo-options" className="space-y-3">
            {fautifs.map((seg, idxF) => (
              <section
                key={seg.id}
                aria-label={`تصحيح العبارة ${idxF + 1}`}
                className="studio-card studio-enter space-y-2 p-3.5"
              >
                <p className="text-xs font-black text-[var(--studio-danger-ink)]">
                  ✕ استبدل «<ScientificText text={seg.texte} />»:
                </p>
                <div className="space-y-1.5">
                  {seg.options?.map((opt, optIdx) => {
                    const estChoisi = choixRemplacements[seg.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        data-testid={`stylo-opt-${seg.id}-${optIdx}`}
                        data-correct={optIdx === seg.bonneIndex ? 'true' : 'false'}
                        aria-pressed={estChoisi}
                        onClick={() => selectionnerOption(seg.id, optIdx as 0 | 1 | 2)}
                        className={`min-h-[42px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition active:scale-[0.98] ${
                          estChoisi
                            ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)] ring-1 ring-[var(--studio-brass-border)]'
                            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
                        }`}
                      >
                        <ScientificText text={opt} />
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {feedbackErr && phase !== 'validee' && (
          <div
            role="alert"
            data-testid="stylo-feedback-error"
            className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-danger-ink)]"
          >
            ✕ <ScientificText text={feedbackErr} />
          </div>
        )}

        {phase === 'validee' && (
          <div
            role="status"
            data-testid="stylo-copy-complete"
            className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
          >
            ✓ العلامة الكاملة <BdiLtr>1.00 / 1.00</BdiLtr> ن · <BdiLtr>{`+${pointsCopieActuelle.toFixed(2)} ن`}</BdiLtr> منقذة
          </div>
        )}
      </div>
    </FocusShell>
  );
}
