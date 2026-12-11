// ورقة البكالوريا الرسمية الكاملة داخل التطبيق (100% دون اتّصال):
// تعرض رأس الديوان الوطني، التمارين الثلاثة مع جميع الوثائق المرسومة والجداول بدون حرق،
// مع زرّ طباعة / حفظ بصيغة PDF وتبديل للتصحيح الوزاري (مقفل أثناء محاكاة 4 سا 30 د).

import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, Printer, X } from 'lucide-react';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import { figuresDe } from '../data/figuresSujets';
import { figuresPourExercice, figuresPourPartie } from '../utils/completudeSujetsBac';
import { cleConsigne, construireGrille } from '../utils/entrainement';
import { formaterNoteQuart } from '../utils/baremeBac';
import { nb } from '../utils/dates';
import { BdiLtr, ScientificText } from './BdiLtr';
import FigureSujet from './FigureSujet';

export interface FeuilleOfficielleModalProps {
  sujet: SujetOfficiel;
  simulationEnCours: boolean;
  onFermer: () => void;
}

const TITRES_EXERCICES: Record<number, string> = {
  1: 'التمرين الأوّل',
  2: 'التمرين الثاني',
  3: 'التمرين الثالث',
};

export default function FeuilleOfficielleModal({
  sujet,
  simulationEnCours,
  onFermer,
}: FeuilleOfficielleModalProps) {
  const [afficherCorrige, setAfficherCorrige] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onFermer]);

  const corrigeVisible = afficherCorrige && !simulationEnCours;
  const figures = figuresDe(sujet.id);
  const grille = construireGrille(sujet);
  const consignesParCle = new Map(grille.consignes.map((c) => [cleConsigne(c), c]));

  const titreFeuille = `الورقة الرسمية — بكالوريا ${nb(sujet.annee)}${
    sujet.session === 'استثنائية' ? ' (الدورة الاستثنائية)' : ''
  } · الموضوع ${nb(sujet.numero)}`;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[115] flex items-center justify-center bg-black/70 p-2 sm:p-4 print:static print:inset-auto print:block print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label={titreFeuille}
      data-testid="sujets-pdf-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className="flex h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl print:h-auto print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
        {/* شريط علوي ثابت: العنوان + تبديل التصحيح الوزاري + طباعة/PDF + إغلاق */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-paper px-3 py-2.5 print:hidden">
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-naskh text-sm font-black text-ink">{titreFeuille}</h2>
            <p className="truncate text-[11px] font-bold text-mute">
              جميع التمارين والوثائق الأصلية · جاهزة للطباعة أو الحفظ بصيغة <BdiLtr>PDF</BdiLtr>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-testid="sujets-pdf-corrige-toggle"
              disabled={simulationEnCours}
              onClick={() => setAfficherCorrige((v) => !v)}
              aria-pressed={corrigeVisible}
              title={
                simulationEnCours
                  ? 'التصحيح الوزاري مقفل أثناء محاكاة الامتحان'
                  : corrigeVisible
                    ? 'إخفاء التصحيح الوزاري'
                    : 'إظهار التصحيح الوزاري'
              }
              className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                corrigeVisible
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-cream text-ink-soft hover:border-forest/50 hover:text-forest-deep'
              }`}
            >
              {simulationEnCours ? (
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : corrigeVisible ? (
                <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">التصحيح</span>
            </button>

            <button
              type="button"
              data-testid="sujets-pdf-print"
              onClick={() => window.print()}
              aria-label="طباعة أو حفظ الورقة بصيغة PDF"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-forest/35 bg-sage-soft/60 px-2.5 text-xs font-extrabold text-forest-deep transition-colors hover:bg-sage-soft"
            >
              <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>طباعة / <BdiLtr>PDF</BdiLtr></span>
            </button>

            <button
              type="button"
              data-testid="sujets-pdf-close"
              onClick={onFermer}
              aria-label="إغلاق الورقة الرسمية"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-ink-soft hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* جسم ورقة الامتحان الرسمية */}
        <div className="flex-1 overflow-y-auto bg-bg/60 p-3 sm:p-5 print:overflow-visible print:bg-white print:p-0">
          <article className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-line bg-paper p-4 shadow-sm sm:p-6 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
            {/* ترويسة الديوان الوطني للامتحانات والمسابقات */}
            <header className="space-y-1.5 border-b-2 border-forest/30 pb-4 text-center">
              <p className="text-[11px] font-extrabold text-mute">
                الجمهورية الجزائرية الديمقراطية الشعبية
              </p>
              <p className="text-xs font-black text-ink">
                وزارة التربية الوطنية — الديوان الوطني للامتحانات والمسابقات
              </p>
              <p className="font-naskh text-base font-black text-forest-deep">
                امتحان بكالوريا التعليم الثانوي · دورة {nb(sujet.annee)}
                {sujet.session === 'استثنائية' ? ' (الدورة الاستثنائية)' : ''}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-xs font-bold text-ink-soft">
                <span>الشعبة: علوم تجريبية</span>
                <span>•</span>
                <span>المادة: علوم الطبيعة والحياة</span>
                <span>•</span>
                <span>
                  المدة: <BdiLtr className="tnum">04</BdiLtr> سا و <BdiLtr className="tnum">30</BdiLtr> د
                </span>
              </div>
              <div className="pt-2">
                <span className="inline-block rounded-lg border border-forest/35 bg-sage-soft/60 px-3 py-1 font-naskh text-sm font-black text-forest-deep">
                  {sujet.numero === 1 ? 'الموضوع الأوّل' : 'الموضوع الثاني'} (
                  <BdiLtr className="tnum">20</BdiLtr> نقطة)
                </span>
              </div>
            </header>

            {/* التمارين الثلاثة */}
            {sujet.exercices.map((ex) => {
              const exFigs = figuresPourExercice(figures, ex.numero);
              const figuresAffichees = new Set<string>();
              return (
                <section key={ex.numero} className="space-y-3 border-b border-line pb-5 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-cream/80 px-3 py-2">
                    <h3 className="font-naskh text-sm font-black text-forest-deep sm:text-base">
                      {TITRES_EXERCICES[ex.numero] ?? `التمرين ${nb(ex.numero)}`} (
                      <BdiLtr className="tnum">{nb(ex.bareme)}</BdiLtr> نقاط)
                    </h3>
                    <span className="text-xs font-bold text-ink-soft">
                      <ScientificText text={ex.theme} />
                    </span>
                  </div>

                  {ex.parties.map((partie, ip) => {
                    const partFigs = figuresPourPartie(figures, ex.numero, ip).filter((f) => {
                      if (figuresAffichees.has(f.cle)) return false;
                      figuresAffichees.add(f.cle);
                      return true;
                    });
                    // لو لم تُعرض وثائق التمرين بعد وكان هذا الجزء الأخير
                    const figsFinaux =
                      partFigs.length > 0
                        ? partFigs
                        : ip === 0
                          ? exFigs.filter((f) => {
                              if (figuresAffichees.has(f.cle)) return false;
                              figuresAffichees.add(f.cle);
                              return true;
                            })
                          : [];

                    return (
                      <div key={ip} className="space-y-2.5">
                        {partie.titre && (
                          <h4 className="text-xs font-black text-forest underline decoration-forest/30 underline-offset-4">
                            {partie.titre}
                          </h4>
                        )}

                        {partie.contexte && (
                          <p className="text-xs leading-relaxed text-ink sm:text-[13.5px]">
                            <ScientificText text={partie.contexte} />
                          </p>
                        )}

                        {figsFinaux.length > 0 && (
                          <div className="space-y-2.5">
                            {figsFinaux.map((fig) => (
                              <FigureSujet key={fig.cle} figure={fig} />
                            ))}
                          </div>
                        )}

                        <ol className="space-y-2 pr-1">
                          {partie.consignes.map((consigne, ic) => {
                            const cle = `e${ex.numero}p${ip}c${ic}`;
                            const info = consignesParCle.get(cle);
                            return (
                              <li
                                key={ic}
                                className="flex items-start justify-between gap-2 text-xs leading-relaxed text-ink sm:text-[13.5px]"
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="font-extrabold text-forest-deep">
                                    {nb(ic + 1)}.{' '}
                                  </span>
                                  <ScientificText text={consigne.texte} />
                                </span>
                                {info && info.points !== null && (
                                  <span className="tnum shrink-0 rounded-md bg-cream px-1.5 py-0.5 text-[11px] font-extrabold text-forest-deep">
                                    <BdiLtr>{formaterNoteQuart(info.points)}</BdiLtr> ن
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    );
                  })}
                </section>
              );
            })}

            {/* قسم التصحيح الوزاري وسلّم التنقيط الرسمي (يظهر عند التفعيل وخارج المحاكاة فقط) */}
            {corrigeVisible && (
              <section
                data-testid="sujets-pdf-corrige-section"
                className="space-y-4 rounded-2xl border-2 border-forest/30 bg-sage-soft/25 p-4"
              >
                <div className="flex items-center gap-2 border-b border-forest/20 pb-2">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-forest" aria-hidden="true" />
                  <h3 className="font-naskh text-sm font-black text-forest-deep sm:text-base">
                    الإجابة النموذجية وسلّم التنقيط الرسمي (الديوان الوطني)
                  </h3>
                </div>

                {sujet.exercices.map((ex) => {
                  const qs = grille.consignes.filter((c) => c.exercice === ex.numero);
                  return (
                    <div key={ex.numero} className="space-y-2">
                      <h4 className="text-xs font-black text-forest-deep">
                        {TITRES_EXERCICES[ex.numero] ?? `التمرين ${nb(ex.numero)}`} (
                        <BdiLtr className="tnum">{nb(ex.bareme)}</BdiLtr> نقاط)
                      </h4>
                      <div className="space-y-2">
                        {qs.map((q) => {
                          const cle = cleConsigne(q);
                          const titrePartie = ex.parties[q.partie]?.titre;
                          return (
                            <div
                              key={cle}
                              className="rounded-xl border border-line bg-paper p-2.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2 pb-1">
                                <span className="font-extrabold text-forest">
                                  {titrePartie ? `${titrePartie} · ` : ''}
                                  السؤال {nb(q.consigne + 1)} ({q.verbe})
                                </span>
                                {q.points !== null && (
                                  <span className="tnum rounded-md bg-sage-soft px-1.5 py-0.5 text-[11px] font-black text-forest-deep">
                                    <BdiLtr>{formaterNoteQuart(q.points)}</BdiLtr> ن
                                  </span>
                                )}
                              </div>
                              <ul className="space-y-1 pr-3 text-ink-soft">
                                {q.attendu.map((ligne, idx) => (
                                  <li key={idx} className="list-disc leading-relaxed">
                                    <ScientificText text={ligne} />
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
