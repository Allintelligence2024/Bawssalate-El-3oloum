// الميكرو-مهمّة 3: «صحّح بالـ 0.25 ن (20 ثانية — سلّم الوزارة)»
// شبكة تصحيح رسمية تفاعلية بمضاعفات 0.25 ن يساوي مجموعها بدقّة سلّم التمرين (5 / 7 / 8 ن)
// وتحدّث نقطة الحلقة والعلامة التراكمية على /20 فوريًّا.

import { useState } from 'react';
import {
  calculerScoreGrille025,
  type Grille025Exercice,
  type QuestionGrille025,
} from '../../data/bac/microTachesBac';
import { formaterNoteQuart } from '../../utils/baremeBac';
import { nb } from '../../utils/dates';
import { sonClic, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  grille: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  onBasculerCritere: (critereId: string) => void;
  onCocherQuestionComplete?: (question: QuestionGrille025, toutCocher: boolean) => void;
  onEnregistrerManques?: (question: QuestionGrille025) => void;
  /** هل يُعرض عنوان الميكرو-مهمّة 3 الكامل (في وضع تعلّم بالبوصلة) أم بعنوان التصحيح الرسمي (ورقة وقلم)؟ */
  variante?: 'microTache' | 'papier';
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
}

export default function GrilleCorrection025({
  grille,
  pointsCoches,
  onBasculerCritere,
  onCocherQuestionComplete,
  onEnregistrerManques,
  variante = 'microTache',
  nomEpisode,
  onExerciceSuivant,
  onTerminerAujourdhui,
}: Props) {
  const [enregistrees, setEnregistrees] = useState<Record<string, boolean>>({});
  const score = calculerScoreGrille025(grille, pointsCoches);
  const pourcent =
    score.bareme > 0 ? Math.min(100, Math.round((score.noteObtenue / score.bareme) * 100)) : 0;

  return (
    <section
      id="micro-task-3-correction"
      data-testid="micro-task-3-correction"
      aria-label="التصحيح الرسمي بسلّم 0.25 ن"
      className="studio-card space-y-4 border-emerald-500/35 p-4 sm:p-5"
    >
      {/* الرأس: العنوان + العلامة الحية للحلقة */}
      <div className="space-y-2.5 border-b border-[var(--studio-border)] pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-block text-[11px] font-black text-[var(--studio-emerald)]">
              {variante === 'microTache'
                ? 'الخطوة 3 من 3 · سلّم الوزارة'
                : 'التصحيح الرسمي · سلّم الديوان الوطني'}
            </span>
            <h3 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)] sm:text-lg">
              {variante === 'microTache'
                ? 'صحّح إجابتك بالـ 0.25 ن'
                : 'التصحيح الرسمي وشبكة التنقيط 0.25 ن'}
            </h3>
          </div>

          <div
            data-testid="grille-025-live-score"
            className={`tnum inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-black whitespace-nowrap ${
              score.coches > 0
                ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                : 'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
            }`}
          >
            <BdiLtr>{`${formaterNoteQuart(score.noteObtenue)}/${formaterNoteQuart(score.bareme)}`}</BdiLtr>
            <span className="text-xs font-extrabold">ن</span>
          </div>
        </div>

        {/* شريط تقدّم حيّ لنقطة التمرين */}
        <div className="space-y-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--studio-surface-muted)]">
            <div
              className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
              style={{ width: `${pourcent}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
            أشّر على كلّ عنصر أصبتَ فيه ليُحسب رصيدك بدقّة <BdiLtr>0.25</BdiLtr> ن ويُضاف تلقائيًّا إلى مجموعك على{' '}
            <BdiLtr>20</BdiLtr>.
          </p>
        </div>
      </div>

      {/* أقسام وأسئلة التمرين */}
      <div className="space-y-4">
        {grille.sections.map((sec) => (
          <div key={sec.partieIndex} className="space-y-3">
            {sec.titrePartie && (
              <p className="text-xs font-black text-[var(--studio-emerald)]">
                {sec.titrePartie}
              </p>
            )}

            {sec.questions.map((q) => {
              const qScore = score.parQuestion[q.cle] ?? {
                obtenu: 0,
                max: q.pointsMax,
                coches: 0,
                total: q.criteres.length,
              };
              const toutCoche = qScore.total > 0 && qScore.coches === qScore.total;
              const manqueExiste = qScore.coches < qScore.total;

              return (
                <div
                  key={q.cle}
                  data-testid={`onec-rubric-${q.partieIndex}-${q.consigneIndex}`}
                  className="space-y-2.5 rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)]/55 p-3.5"
                >
                  {/* رأس السؤال + نقطته الحية */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--studio-brass-border)] pb-2">
                    <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
                      <span className="tnum me-1.5 font-black text-[var(--studio-emerald)]">
                        س{nb(q.consigneIndex + 1)}:
                      </span>
                      <ScientificText text={q.texteConsigne} />
                    </p>
                    <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[11px] font-black whitespace-nowrap">
                      <BdiLtr>{`${formaterNoteQuart(qScore.obtenu)}/${formaterNoteQuart(qScore.max)}`}</BdiLtr>{' '}
                      ن
                    </span>
                  </div>

                  {/* قائمة مؤشّرات 0.25 ن التفاعلية */}
                  <ul className="space-y-2">
                    {q.criteres.map((crit, idx) => {
                      const legacyCle = `${q.cle}-pt-${idx}`;
                      const coche = Boolean(pointsCoches[crit.id] || pointsCoches[legacyCle]);
                      return (
                        <li key={crit.id}>
                          <label
                            data-testid={`critere-025-${q.partieIndex}-${q.consigneIndex}-${idx}`}
                            className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                              coche
                                ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={coche}
                              onChange={() => {
                                if (!coche) sonJuste();
                                else sonClic();
                                onBasculerCritere(crit.id);
                              }}
                              className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
                            />
                            <span
                              className={`min-w-0 flex-1 text-xs leading-relaxed ${
                                coche ? 'font-bold' : 'font-medium'
                              }`}
                            >
                              <ScientificText text={crit.texte} />
                            </span>
                            <span
                              className={`tnum shrink-0 rounded-lg px-2 py-0.5 text-[10.5px] font-black whitespace-nowrap ${
                                coche
                                  ? 'bg-[var(--studio-emerald)] text-white'
                                  : 'border border-[var(--studio-brass-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                              }`}
                            >
                              <BdiLtr>{`+${formaterNoteQuart(crit.points)}`}</BdiLtr> ن
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>

                  {/* أزرار سريعة لكل سؤال: الكل صحيح + تسجيل النقاط الضائعة */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {onCocherQuestionComplete && (
                      <button
                        type="button"
                        data-testid={`btn-check-all-q-${q.partieIndex}-${q.consigneIndex}`}
                        onClick={() => {
                          sonClic();
                          onCocherQuestionComplete(q, !toutCoche);
                        }}
                        className="min-h-[34px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--studio-ink-muted)] transition hover:border-emerald-500/50 hover:text-[var(--studio-ink)]"
                      >
                        {toutCoche ? 'إلغاء تأشير السؤال' : 'أصبت في كلّ بنود السؤال ✓'}
                      </button>
                    )}

                    {onEnregistrerManques && manqueExiste && (
                      <button
                        type="button"
                        data-testid={`btn-log-missed-rubric-${q.partieIndex}-${q.consigneIndex}`}
                        onClick={() => {
                          sonClic();
                          onEnregistrerManques(q);
                          setEnregistrees((prev) => ({ ...prev, [q.cle]: true }));
                        }}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                          enregistrees[q.cle]
                            ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                            : 'border-[var(--studio-brass-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-amber-500/60'
                        }`}
                      >
                        {enregistrees[q.cle]
                          ? '✓ أُضيفت للمراجعة (48 سا)'
                          : 'سجّل المؤشّرات غير المنجزة للمراجعة (48 سا)'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* بطاقة ختام الحلقة بعد التأشير على شبكة 0.25 ن */}
      {score.coches > 0 && (onExerciceSuivant || onTerminerAujourdhui) && (
        <div
          data-testid="episode-victory-card"
          className="space-y-3 rounded-2xl border border-emerald-500/40 bg-[var(--studio-emerald-soft)]/70 p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
              أنهيت {nomEpisode ?? 'هذا التمرين'} ·{' '}
              <BdiLtr className="text-[var(--studio-emerald)]">
                {`${formaterNoteQuart(score.noteObtenue)}/${formaterNoteQuart(score.bareme)}`}
              </BdiLtr>{' '}
              ن
            </p>
            <span className="tnum text-[11px] font-black text-[var(--studio-emerald)]">
              {nb(pourcent)}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {onExerciceSuivant && (
              <button
                type="button"
                data-testid="btn-episode-next"
                onClick={() => {
                  sonClic();
                  onExerciceSuivant();
                }}
                className="studio-cta-primary min-h-[40px] px-3 text-xs"
              >
                <span>التمرين التالي</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
            {onTerminerAujourdhui && (
              <button
                type="button"
                data-testid="btn-episode-done-today"
                onClick={() => {
                  sonClic();
                  onTerminerAujourdhui();
                }}
                className={`studio-btn-quiet min-h-[40px] justify-center px-3 text-xs font-extrabold ${
                  onExerciceSuivant ? '' : 'col-span-2'
                }`}
              >
                اكتفيت اليوم
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
