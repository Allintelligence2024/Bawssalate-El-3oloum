// شبكة التصحيح الرسمية بالـ 0.25 ن (ONEC Rubric Grader):
// - الوضع الموجّه (lectureSeule=true): عرض حصيلة آلية للقراءة فقط (أخضر/عنبر/أحمر) دون أي خانات اختيار يدوية.
// - وضع «ورقة وقلم» الحرّ (lectureSeule=false): خانات اختيار يدوية غير مفعّلة افتراضيًا مع تباين عالٍ.
import { useState } from 'react';
import {
  calculerScoreGrille025,
  type Grille025Exercice,
  type QuestionGrille025,
} from '../../data/bac/microTachesBac';
import { formaterNoteQuart } from '../../utils/baremeBac';
import { nb } from '../../utils/dates';
import {
  calculerScoreGrilleAntitriche,
  type ScoreCritereAuto,
} from '../../utils/scoreAntitricheBac';
import { sonClic, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  grille: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  onBasculerCritere: (critereId: string) => void;
  onCocherQuestionComplete?: (question: QuestionGrille025, toutCocher: boolean) => void;
  onEnregistrerManques?: (question: QuestionGrille025) => void;
  /** حفظ التقييم الذاتي في boussole_bac_autonote_v1 + إرسال حتى 3 معايير ناقصة إلى ErrorSRS */
  onSaveEvaluation?: () => number;
  /** في الوضع الموجّه المضادّ للغشّ: عرض قراءة فقط محسوب آليًا من الورشات */
  lectureSeule?: boolean;
  scoresAuto?: Record<string, ScoreCritereAuto>;
  variante: 'microTache' | 'papier';
  nomEpisode?: string;
  libelleSuivant?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
}

export default function GrilleCorrection025({
  grille,
  pointsCoches,
  onBasculerCritere,
  onCocherQuestionComplete,
  onEnregistrerManques,
  onSaveEvaluation,
  lectureSeule = false,
  scoresAuto,
  variante,
  nomEpisode,
  libelleSuivant,
  onExerciceSuivant,
  onTerminerAujourdhui,
}: Props) {
  const scoreManuel = calculerScoreGrille025(grille, pointsCoches);
  const scoreAuto = lectureSeule
    ? calculerScoreGrilleAntitriche(grille, scoresAuto ?? {})
    : null;
  const noteAffichee = scoreAuto ? scoreAuto.noteObtenue : scoreManuel.noteObtenue;
  const baremeAffiche = scoreAuto ? scoreAuto.bareme : scoreManuel.bareme;

  const [enregistres, setEnregistres] = useState<Record<string, boolean>>({});
  const [saveConfirm, setSaveConfirm] = useState<{ note: string; max: string; added: number } | null>(null);

  return (
    <section
      data-testid="grille-correction-025"
      data-variante={variante}
      data-lecture-seule={lectureSeule ? 'true' : 'false'}
      aria-label="شبكة التصحيح الرسمية 0.25 ن"
      className="studio-card scroll-mt-4 space-y-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-3">
        <div>
          <p className="text-[11px] font-black text-[var(--studio-emerald)]">
            التصحيح الرسمي · سلّم <BdiLtr>0.25</BdiLtr> ن
          </p>
          <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            {nomEpisode ?? `التمرين ${nb(grille.exerciceNumero)}`}
          </h2>
          {lectureSeule && (
            <p
              data-testid="grille-antitriche-badge"
              className="mt-0.5 text-[10.5px] font-bold text-[var(--studio-ink-muted)]"
            >
              تنقيط آلي من أدائك الفعلي في الورشات (100% أول محاولة · 50% ثانية · 0% ثالثة+)
            </p>
          )}
        </div>

        <div
          data-testid="grille-025-total"
          className="rounded-xl border border-emerald-500/40 bg-[var(--studio-emerald-soft)] px-3 py-1.5 text-center"
        >
          <p className="text-[10px] font-bold text-[var(--studio-ink-muted)]">نقطتك المحسوبة</p>
          <p className="tnum inline-flex items-center justify-center gap-1 text-sm font-black text-[var(--studio-ink)]">
            <span dir="ltr" className="inline-flex flex-row items-center gap-0.5 [direction:ltr]">
              <span>{formaterNoteQuart(noteAffichee)}</span>
              <span>/</span>
              <span>{formaterNoteQuart(baremeAffiche)}</span>
            </span>
            <span>ن</span>
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {grille.sections.map((sec) => (
          <div key={sec.partieIndex} className="space-y-3">
            {sec.titre && (
              <h3 className="text-xs font-black text-[var(--studio-emerald)]">{sec.titre}</h3>
            )}

            {sec.questions.map((q) => {
              const qAuto = scoreAuto?.parQuestion[q.cle];
              const qMan = scoreManuel.parQuestion[q.cle] ?? {
                obtenu: 0,
                max: q.pointsMax,
                coches: 0,
                total: q.criteres.length,
              };
              const qObtenu = qAuto ? qAuto.obtenu : qMan.obtenu;
              const toutCoche = !lectureSeule && qMan.total > 0 && qMan.coches === qMan.total;

              return (
                <div
                  key={q.cle}
                  data-testid={`rubric-question-${q.cle}`}
                  className="space-y-2.5 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
                      <span className="me-1.5 text-[var(--studio-emerald)]">{q.verbe}:</span>
                      <ScientificText text={q.texteConsigne} />
                    </p>
                    <span className="studio-brass-tag tnum inline-flex shrink-0 items-center gap-1 px-2 py-0.5 text-[10.5px] font-black">
                      <span dir="ltr" className="inline-flex flex-row items-center gap-0.5 [direction:ltr]">
                        <span>{formaterNoteQuart(qObtenu)}</span>
                        <span>/</span>
                        <span>{formaterNoteQuart(q.pointsMax)}</span>
                      </span>
                      <span>ن</span>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {q.criteres.map((crit, idx) => {
                      if (lectureSeule && scoreAuto) {
                        const res = scoreAuto.parCritere[crit.id];
                        const statut = res?.statut ?? 'manque';
                        const ptsObtenus = res?.pointsObtenus ?? 0;
                        const styleRow =
                          statut === 'plein'
                            ? 'border-emerald-500/60 bg-emerald-500/12 text-[var(--studio-ink)]'
                            : statut === 'moitie'
                              ? 'border-[#f59e0b] bg-[#fef3c7]/80 text-[#92400e] dark:border-amber-500/50 dark:bg-amber-950/45 dark:text-amber-200'
                              : 'border-rose-500/45 bg-rose-500/10 text-[var(--studio-ink)]';
                        const badgeIcon = statut === 'plein' ? '✓' : statut === 'moitie' ? '½' : '✕';
                        const badgeStyle =
                          statut === 'plein'
                            ? 'border-emerald-500 bg-emerald-600 text-white'
                            : statut === 'moitie'
                              ? 'border-[#f59e0b] bg-[#f59e0b] text-white'
                              : 'border-rose-500 bg-rose-600 text-white';

                        return (
                          <div
                            key={crit.id}
                            data-testid={`rubric-crit-ro-${crit.id}`}
                            data-statut={statut}
                            className={`flex min-h-[42px] w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs ${styleRow}`}
                          >
                            <span className="flex items-start gap-2 text-right leading-relaxed">
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10.5px] font-black ${badgeStyle}`}
                              >
                                {badgeIcon}
                              </span>
                              <span className="font-semibold">
                                <ScientificText text={crit.texte} />
                              </span>
                            </span>

                            <span className="tnum inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--studio-surface)]/85 px-1.5 py-0.5 text-[10.5px] font-black text-[var(--studio-ink)]">
                              <span dir="ltr" className="inline-flex flex-row items-center gap-0.5 [direction:ltr]">
                                <span>{formaterNoteQuart(ptsObtenus)}</span>
                                <span>/</span>
                                <span>{formaterNoteQuart(crit.points)}</span>
                              </span>
                              <span>ن</span>
                            </span>
                          </div>
                        );
                      }

                      const legacyCle = `${q.cle}-pt-${idx}`;
                      const coche = Boolean(pointsCoches[crit.id] || pointsCoches[legacyCle]);
                      return (
                        <button
                          key={crit.id}
                          type="button"
                          role="checkbox"
                          aria-checked={coche}
                          data-testid={`rubric-crit-${crit.id}`}
                          onClick={() => {
                            if (!coche) sonJuste();
                            else sonClic();
                            onBasculerCritere(crit.id);
                          }}
                          className={`flex min-h-[44px] w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs transition active:scale-[0.99] ${
                            coche
                              ? 'border-emerald-500/60 bg-emerald-500/12 text-[var(--studio-ink)]'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/40'
                          }`}
                        >
                          <span className="flex items-start gap-2 text-right leading-relaxed">
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-black ${
                                coche
                                  ? 'border-emerald-500 bg-emerald-600 text-white'
                                  : 'border-[var(--studio-border-strong)] bg-transparent text-transparent'
                              }`}
                            >
                              ✓
                            </span>
                            <span className="font-semibold">
                              <ScientificText text={crit.texte} />
                            </span>
                          </span>

                          <span className="tnum shrink-0 rounded-md bg-[var(--studio-surface-muted)] px-1.5 py-0.5 text-[10.5px] font-black text-[var(--studio-emerald)]">
                            <BdiLtr>{`+${formaterNoteQuart(crit.points)}`}</BdiLtr> ن
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/8 px-3 py-2 text-[11px] font-bold leading-relaxed text-rose-600 dark:text-rose-300">
                    ⚠️ فخّ المصحّح: <ScientificText text={q.piege} />
                  </p>

                  {!lectureSeule && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      {onCocherQuestionComplete && (
                        <button
                          type="button"
                          data-testid={`rubric-toggle-all-${q.cle}`}
                          onClick={() => {
                            sonClic();
                            onCocherQuestionComplete(q, !toutCoche);
                          }}
                          className="min-h-[36px] rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 text-[11px] font-extrabold text-[var(--studio-ink)] hover:border-emerald-500/45"
                        >
                          {toutCoche ? 'إلغاء تحديد السؤال' : 'تحديد كلّ مؤشّرات الورقة'}
                        </button>
                      )}

                      {onEnregistrerManques && qMan.coches < qMan.total && (
                        <button
                          type="button"
                          data-testid={`rubric-save-misses-${q.cle}`}
                          disabled={Boolean(enregistres[q.cle])}
                          onClick={() => {
                            sonClic();
                            onEnregistrerManques(q);
                            setEnregistres((prev) => ({ ...prev, [q.cle]: true }));
                          }}
                          className="min-h-[36px] rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-3 text-[11px] font-black text-[#92400e] disabled:opacity-60 dark:border-amber-500/50 dark:bg-amber-950/60 dark:text-amber-200"
                        >
                          {enregistres[q.cle] ? 'حُفظت في المراجعة ✓' : 'احفظ النقاط الناقصة للمراجعة'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {!lectureSeule && onSaveEvaluation && (
        <div className="space-y-2 border-t border-[var(--studio-border)] pt-3">
          <button
            type="button"
            data-testid="btn-rubric-save-evaluation"
            onClick={() => {
              sonJuste();
              const added = onSaveEvaluation();
              setSaveConfirm({
                note: formaterNoteQuart(noteAffichee),
                max: formaterNoteQuart(baremeAffiche),
                added,
              });
            }}
            className="studio-cta-primary w-full px-4 text-sm"
          >
            <span>حفظ تقييمي وتثبيت النقاط الناقصة</span>
            <span aria-hidden="true">←</span>
          </button>
          {saveConfirm && (
            <p
              role="status"
              data-testid="rubric-save-confirmation"
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-center text-xs font-extrabold text-[var(--studio-ink)]"
            >
              تمّ حفظ تقييمك ({saveConfirm.note}/{saveConfirm.max}) — أضفنا {nb(saveConfirm.added)} نقطة ناقصة لمراجعتك القادمة.
            </p>
          )}
        </div>
      )}

      {(onExerciceSuivant || onTerminerAujourdhui) && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--studio-border)] pt-3">
          {onExerciceSuivant && (
            <button
              type="button"
              data-testid="btn-rubric-next-exo"
              onClick={() => {
                sonClic();
                onExerciceSuivant();
              }}
              className="studio-cta-primary flex-1 text-sm"
            >
              <span>{libelleSuivant ?? 'التمرين التالي'}</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {onTerminerAujourdhui && (
            <button
              type="button"
              data-testid="btn-rubric-finish-today"
              onClick={() => {
                sonClic();
                onTerminerAujourdhui();
              }}
              className="min-h-[44px] rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-4 text-xs font-extrabold text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]"
            >
              اكتفيت اليوم
            </button>
          )}
        </div>
      )}
    </section>
  );
}
