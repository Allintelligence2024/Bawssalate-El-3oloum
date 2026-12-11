// التمارين القصوى — مساحة تدريب بوثائق ومنحنيات أصلية (SVG) داخل FocusShell
// مع شريحة «كيفاش نجاوب؟» مطوية افتراضيًّا (بدون صندوق منهجية مفتوح فوق السؤال).

import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { EXERCICES_ULTIMES, type ExerciceUltime } from '../data/exercicesUltimes';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import { sonFaux, sonJuste } from '../utils/son';
import FocusShell from './FocusShell';
import SchemasUltimesSvg from './SchemasUltimesSvg';
import BoussoleAideSheet from './BoussoleAideSheet';
import { BdiLtr, ScientificText } from './BdiLtr';

interface Props {
  etat: Etat;
  onItemReussi: (id: string, erreurs?: number) => void;
  onFermer: () => void;
}

export default function ExercicesUltimes({ etat, onItemReussi, onFermer }: Props) {
  const [actifId, setActifId] = useState<string | null>(null);
  const faits = etat.drills ?? {};
  const nbReussis = EXERCICES_ULTIMES.filter((e) => Boolean(faits[e.id])).length;

  const exoActif = EXERCICES_ULTIMES.find((e) => e.id === actifId) ?? null;

  if (exoActif) {
    return (
      <AtelierExerciceUltime
        key={exoActif.id}
        exo={exoActif}
        dejaReussi={Boolean(faits[exoActif.id])}
        onReussi={(erreurs) => onItemReussi(exoActif.id, erreurs)}
        onRetourListe={() => setActifId(null)}
        onSuivant={() => {
          const idx = EXERCICES_ULTIMES.findIndex((x) => x.id === exoActif.id);
          const next = EXERCICES_ULTIMES[(idx + 1) % EXERCICES_ULTIMES.length];
          setActifId(next.id);
        }}
      />
    );
  }

  return (
    <FocusShell
      testId="exercices-ultimes-list"
      titre="التمارين القصوى"
      progression={{ actuel: nbReussis, total: EXERCICES_ULTIMES.length }}
      onQuitter={onFermer}
      maxWidthClass="max-w-3xl"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {EXERCICES_ULTIMES.map((exo, index) => {
          const fait = Boolean(faits[exo.id]);
          return (
            <article
              key={exo.id}
              className={`card flex flex-col justify-between p-4 transition-colors ${
                fait ? 'border-forest/40 bg-sage-soft/25' : 'border-line bg-paper'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-extrabold text-forest">
                    تمرين {nb(index + 1)} · {exo.domaine}
                  </span>
                  <span className="font-extrabold text-honey-ink">
                    {fait ? (
                      'مُنجز ✓'
                    ) : (
                      <span className="tnum">
                        ~<BdiLtr>{nb(exo.dureeMin)}</BdiLtr> د
                      </span>
                    )}
                  </span>
                </div>
                <h2 className="font-naskh mt-1.5 text-base font-extrabold leading-snug text-ink">
                  <ScientificText text={exo.titre} />
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  <ScientificText text={exo.accroche} />
                </p>
              </div>

              <button
                type="button"
                data-testid={`ultime-start-${exo.id}`}
                onClick={() => setActifId(exo.id)}
                className="btn btn-primary mt-3.5 min-h-[42px] w-full text-xs font-extrabold"
              >
                <span>{fait ? 'أعد التمرين' : 'ابدأ التمرين'}</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </FocusShell>
  );
}

function AtelierExerciceUltime({
  exo,
  dejaReussi,
  onReussi,
  onRetourListe,
  onSuivant,
}: {
  exo: ExerciceUltime;
  dejaReussi: boolean;
  onReussi: (erreurs: number) => void;
  onRetourListe: () => void;
  onSuivant: () => void;
}) {
  const [etapeIdx, setEtapeIdx] = useState(0);
  const [docActif, setDocActif] = useState<0 | 1>(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [valide, setValide] = useState(false);
  const [faux, setFaux] = useState<number | null>(null);
  const [erreurs, setErreurs] = useState(0);
  const [termine, setTermine] = useState(false);

  const etape = exo.etapes[etapeIdx];

  function verifier(): void {
    if (choix === null || valide) return;
    if (choix === etape.bonne) {
      sonJuste();
      setValide(true);
      setFaux(null);
      if (etapeIdx === exo.etapes.length - 1) {
        onReussi(erreurs);
      }
    } else {
      sonFaux();
      setFaux(choix);
      setErreurs((n) => n + 1);
      setChoix(null);
    }
  }

  function avancer(): void {
    if (etapeIdx < exo.etapes.length - 1) {
      setEtapeIdx((i) => i + 1);
      setChoix(null);
      setValide(false);
      setFaux(null);
      return;
    }
    setTermine(true);
  }

  const footerAction = !termine ? (
    !valide ? (
      <button
        type="button"
        disabled={choix === null}
        onClick={verifier}
        className="btn btn-primary min-h-[46px] w-full text-sm font-extrabold"
      >
        تحقّق من الإجابة
      </button>
    ) : (
      <button
        type="button"
        onClick={avancer}
        className="btn btn-primary flex min-h-[46px] w-full items-center justify-center gap-1.5 text-sm font-extrabold"
      >
        <span>
          {etapeIdx < exo.etapes.length - 1 ? 'الخطوة التالية' : 'اعرض الحلّ النموذجي'}
        </span>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    )
  ) : undefined;

  return (
    <FocusShell
      testId="exercice-ultime-shell"
      titre={exo.titre}
      progression={{
        actuel: termine ? exo.etapes.length : etapeIdx + 1,
        total: exo.etapes.length,
      }}
      onQuitter={onRetourListe}
      footerAction={footerAction}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-3">
        {/* السند المختصر */}
        <section className="rounded-2xl border border-line bg-paper p-3.5">
          <p className="text-[11px] font-extrabold text-forest">{exo.domaine}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            <ScientificText text={exo.contexte} />
          </p>
        </section>

        {/* الوثائق الأصلية (SVG) — بلا أي تعليق حارق تحت المنحنى */}
        <section aria-label="الوثائق التجريبية" className="rounded-2xl border border-line bg-paper p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold text-forest-deep">الوثائق</h2>
            <div className="flex gap-1 rounded-xl border border-line bg-bg p-0.5 lg:hidden" role="tablist">
              {exo.documents.map((doc, idx) => (
                <button
                  key={doc.id}
                  type="button"
                  role="tab"
                  aria-selected={docActif === idx}
                  onClick={() => setDocActif(idx as 0 | 1)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-extrabold whitespace-nowrap transition-colors ${
                    docActif === idx ? 'bg-forest text-paper' : 'text-ink-soft'
                  }`}
                >
                  {doc.numero}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {exo.documents.map((doc, idx) => (
              <figure
                key={doc.id}
                className={`space-y-1.5 ${idx === docActif ? 'block' : 'hidden lg:block'}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="shrink-0 whitespace-nowrap text-xs font-extrabold text-forest">
                    {doc.numero}
                  </span>
                  <span className="text-xs font-bold text-ink">
                    <ScientificText text={doc.titre} />
                  </span>
                </div>
                <SchemasUltimesSvg id={doc.id} />
              </figure>
            ))}
          </div>
        </section>

        {/* منطقة الاستدلال أو الحلّ النهائي */}
        {!termine ? (
          <section className="rounded-2xl border border-forest/25 bg-paper p-4" aria-label="السؤال الحالي">
            <p className="text-xs font-extrabold text-forest">
              الخطوة {nb(etapeIdx + 1)} · {etape.badge}
            </p>

            <h2 className="mt-2 text-[15px] font-bold leading-relaxed text-ink">
              <ScientificText text={etape.question} />
            </h2>

            {/* شريحة البوصلة المطوية افتراضيًّا (بدل الصندوق المفتوح الكبير) */}
            <div className="mt-3">
              <BoussoleAideSheet
                key={`${exo.id}-${etapeIdx}`}
                verbe={etape.verbe}
                texteConsigne={etape.question}
                testId="ultime-boussole-aide"
              />
            </div>

            <div className="mt-3.5 space-y-2">
              {etape.options.map((opt, idx) => {
                const estBonneAffichee = valide && idx === etape.bonne;
                const estFausse = faux === idx;
                const estSelectionnee = choix === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={valide}
                    onClick={() => {
                      setChoix(idx);
                      setFaux(null);
                    }}
                    className={`flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border p-3 text-right text-sm font-bold leading-relaxed transition-colors ${
                      estBonneAffichee
                        ? 'border-forest bg-sage-soft text-forest-deep'
                        : estFausse
                          ? 'border-clay bg-clay-soft text-clay'
                          : estSelectionnee
                            ? 'border-forest bg-sage-soft/50 text-ink'
                            : 'border-line bg-paper text-ink hover:border-forest/50'
                    }`}
                  >
                    <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-extrabold">
                      {nb(idx + 1)}
                    </span>
                    <span className="flex-1">
                      <ScientificText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            {faux !== null && !valide && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-clay/30 bg-clay-soft px-3 py-2 text-xs font-bold leading-relaxed text-clay"
              >
                راجع القيم في الوثيقة وأعد الاختيار.
              </p>
            )}

            {valide && (
              <div className="mt-3.5 rounded-xl border border-forest/30 bg-sage-soft/50 p-3.5">
                <p className="text-xs font-extrabold text-forest-deep">إجابة دقيقة ✓</p>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  <ScientificText text={etape.explication} />
                </p>
              </div>
            )}
          </section>
        ) : (
          <section className="rounded-2xl border border-forest bg-paper p-4 sm:p-5" aria-label="الحل النموذجي">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest text-paper">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-forest">
                  {dejaReussi ? 'مراجعة مثبّتة' : 'أتممت التمرين'}
                </p>
                <h2 className="font-naskh text-lg font-black text-ink">الحلّ النموذجي</h2>
              </div>
            </div>

            <div className="mt-3.5 space-y-2 rounded-xl border border-line bg-bg p-3.5">
              {exo.modeleComplet.map((ligne, i) => (
                <p key={i} className="text-sm leading-relaxed text-ink">
                  <ScientificText text={ligne} />
                </p>
              ))}
            </div>

            <div className="mt-3.5 rounded-xl border border-gold-soft bg-gold-soft/45 p-3.5">
              <p className="text-xs font-extrabold text-forest-deep">الخلاصة للحفظ</p>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink">
                <ScientificText text={exo.regleOr} />
              </p>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onSuivant}
                className="btn btn-primary min-h-[46px] w-full text-sm font-extrabold"
              >
                التمرين التالي ←
              </button>
              <button
                type="button"
                onClick={onRetourListe}
                className="btn btn-secondary min-h-[46px] w-full text-sm font-extrabold"
              >
                كلّ التمارين
              </button>
            </div>
          </section>
        )}
      </div>
    </FocusShell>
  );
}
