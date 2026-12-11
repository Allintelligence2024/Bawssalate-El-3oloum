// تحدّي وثيقة باك (5 د) داخل <FocusShell>:
// وثيقة رسمية حقيقية من دورات 2023–2026 قابلة للتكبير (1× · 1.25× · 1.5×)
// + 3 أسئلة منهجية باللمس فقط (قراءة الوثيقة ← الاستنتاج العلمي ← فخّ 0.25 ن).

import { useMemo, useState } from 'react';
import {
  DEFIS_DOCUMENTS_BAC,
  choisirDefiDocumentInitial,
} from '../data/bac/defisDocuments';
import { figuresDe } from '../data/figuresSujets';
import { ICONES_STUDIO } from '../data/studioAssets';
import { nb } from '../utils/dates';
import { sonFaux, sonJuste } from '../utils/son';
import { BdiLtr, ScientificText } from './BdiLtr';
import FigureSujet from './FigureSujet';
import FocusShell from './FocusShell';

interface Props {
  uniteInitiale?: string;
  onTerminer?: (resultat: { defiId: string; score: number; total: number }) => void;
  onQuitter: () => void;
}

export default function DefiDocumentBac({
  uniteInitiale,
  onTerminer,
  onQuitter,
}: Props) {
  const [defiId, setDefiId] = useState<string>(
    () => choisirDefiDocumentInitial(uniteInitiale).id,
  );
  const [indexQ, setIndexQ] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [termine, setTermine] = useState(false);
  const [zoom, setZoom] = useState<1 | 1.25 | 1.5>(1);

  const defi = useMemo(
    () => DEFIS_DOCUMENTS_BAC.find((d) => d.id === defiId) ?? DEFIS_DOCUMENTS_BAC[0],
    [defiId],
  );

  const figure = useMemo(() => {
    const figs = figuresDe(defi.sujetId);
    return figs.find((f) => f.cle === defi.figureCle) ?? figs[0] ?? null;
  }, [defi]);

  const questionCourante = defi.questions[indexQ];
  const estJuste = choix !== null && choix === questionCourante.bonneIndex;

  function changerDefi(nouveauId: string): void {
    setDefiId(nouveauId);
    setIndexQ(0);
    setChoix(null);
    setScore(0);
    setTermine(false);
    setZoom(1);
  }

  function repondre(idx: number): void {
    if (choix !== null) return;
    setChoix(idx);
    if (idx === questionCourante.bonneIndex) {
      setScore((s) => s + 1);
      sonJuste();
    } else {
      sonFaux();
    }
  }

  function suivant(): void {
    if (indexQ + 1 < defi.questions.length) {
      setIndexQ((i) => i + 1);
      setChoix(null);
    } else {
      setTermine(true);
      onTerminer?.({
        defiId: defi.id,
        score,
        total: defi.questions.length,
      });
    }
  }

  function passerDocumentSuivant(): void {
    const idx = DEFIS_DOCUMENTS_BAC.findIndex((d) => d.id === defi.id);
    const next = DEFIS_DOCUMENTS_BAC[(idx + 1) % DEFIS_DOCUMENTS_BAC.length];
    changerDefi(next.id);
  }

  return (
    <FocusShell
      testId="defi-document-bac-shell"
      titre={`تحدّي وثيقة باك · ${nb(defi.annee)}`}
      progression={
        termine
          ? { actuel: defi.questions.length, total: defi.questions.length, pct: 100 }
          : { actuel: indexQ + 1, total: defi.questions.length }
      }
      onQuitter={onQuitter}
      labelQuitter="إغلاق تحدّي وثيقة الباك"
      maxWidthClass="max-w-3xl"
      footerAction={
        termine ? (
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="defi-doc-another"
              onClick={passerDocumentSuivant}
              className="studio-cta-primary flex-1 text-sm"
            >
              وثيقة باك أخرى (5 د) ←
            </button>
            <button
              type="button"
              data-testid="defi-doc-close"
              onClick={onQuitter}
              className="studio-btn-quiet px-4 text-xs font-extrabold"
            >
              رجوع
            </button>
          </div>
        ) : choix !== null ? (
          <button
            type="button"
            data-testid="defi-doc-next"
            onClick={suivant}
            className="studio-cta-primary w-full text-sm"
          >
            <span>
              {indexQ + 1 < defi.questions.length
                ? 'السؤال المنهجي التالي'
                : 'اعرض نتيجة الوثيقة'}
            </span>
            <span aria-hidden="true">←</span>
          </button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {/* شريط اختيار الوثيقة السريع */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="اختر وثيقة بكالوريا"
        >
          {DEFIS_DOCUMENTS_BAC.map((item) => {
            const actif = item.id === defi.id;
            const matchEx = /-e([123])-/.exec(item.figureCle);
            const exTag = matchEx ? ` · ت${nb(Number(matchEx[1]))}` : '';
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => changerDefi(item.id)}
                className={`tnum shrink-0 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  actif
                    ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                باك {nb(item.annee)} · {item.sujetId.endsWith('-1') ? 'م1' : 'م2'}{exTag}
              </button>
            );
          })}
        </div>

        {/* بطاقة الوثيقة العلمية الرسمية مع التكبير */}
        <section
          data-testid="defi-doc-figure-card"
          aria-label="وثيقة البكالوريا الرسمية"
          className="studio-card space-y-3 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
                {defi.contexteCourt}
              </p>
              <h1 className="font-naskh mt-1 text-base font-black text-[var(--studio-ink)] sm:text-lg">
                <ScientificText text={defi.titre} />
              </h1>
            </div>
            <div className="inline-flex items-center gap-1" role="group" aria-label="تكبير الوثيقة">
              {([1, 1.25, 1.5] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoom(z)}
                  aria-pressed={zoom === z}
                  className={`tnum min-h-[28px] rounded-lg border px-2 text-[11px] font-extrabold transition ${
                    zoom === z
                      ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <BdiLtr>{z}×</BdiLtr>
                </button>
              ))}
            </div>
          </div>

          {figure && (
            <div className="overflow-x-auto rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 p-2">
              <div
                style={{
                  width: zoom === 1 ? '100%' : `${Math.round(zoom * 100)}%`,
                  transition: 'width 200ms ease',
                }}
              >
                <FigureSujet figure={figure} />
              </div>
            </div>
          )}
        </section>

        {/* منطقة السؤال المنهجي أو النتيجة */}
        {!termine ? (
          <section
            data-testid="defi-doc-question-card"
            aria-label="سؤال استغلال الوثيقة"
            className="studio-card space-y-3.5 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="studio-brass-tag px-2.5 py-0.5 text-[11px]">
                {questionCourante.etapeLabel}
              </span>
              <span className="tnum text-xs font-bold text-[var(--studio-ink-muted)]">
                السؤال <BdiLtr>{nb(indexQ + 1)} / {nb(defi.questions.length)}</BdiLtr>
              </span>
            </div>

            <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)] sm:text-lg">
              <ScientificText text={questionCourante.question} />
            </h2>

            <div className="space-y-2.5">
              {questionCourante.options.map((opt, idx) => {
                const selectionne = choix === idx;
                const estBonne = idx === questionCourante.bonneIndex;
                let style =
                  'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50';
                if (choix !== null) {
                  if (estBonne) {
                    style =
                      'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                  } else if (selectionne) {
                    style =
                      'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
                  } else {
                    style =
                      'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 text-[var(--studio-ink-muted)] opacity-65';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`defi-doc-opt-${idx}`}
                    disabled={choix !== null}
                    onClick={() => repondre(idx)}
                    className={`w-full rounded-2xl border px-4 py-3 text-right text-xs font-bold leading-relaxed transition active:scale-[0.99] sm:text-sm ${style}`}
                  >
                    <ScientificText text={opt} />
                  </button>
                );
              })}
            </div>

            {choix !== null && (
              <div
                role="status"
                data-testid="defi-doc-feedback"
                className={`rounded-2xl border p-3.5 text-xs leading-relaxed sm:text-[13px] ${
                  estJuste
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                    : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
                }`}
              >
                <p className="font-black">
                  {estJuste ? 'استغلال دقيق للوثيقة (+0.25 ن محفوظة).' : 'انتبه لتصحيح المصحّح:'}
                </p>
                <p className="mt-1 text-[var(--studio-ink-muted)]">
                  <ScientificText text={questionCourante.explication} />
                </p>
              </div>
            )}
          </section>
        ) : (
          <section
            data-testid="defi-doc-summary"
            className="studio-hero space-y-4 p-6 text-center"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-emerald-300/20 bg-white/[0.06] p-2.5">
              <img
                src={ICONES_STUDIO.labFlask}
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <span className="studio-brass-tag tnum inline-block px-3 py-0.5 text-xs">
                <BdiLtr>{nb(score)} / {nb(defi.questions.length)}</BdiLtr>
              </span>
              <h2 className="font-naskh text-xl font-black text-[#F3F6F4]">
                أنهيت تحليل وثيقة باك {nb(defi.annee)} في 5 دقائق
              </h2>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-[#9BB3A8]">
                {score === defi.questions.length
                  ? 'تحكّم ممتاز في قراءة الوثيقة، الاستنتاج العلمي، وتفادي فخّ 0.25 ن.'
                  : 'تمّ كشف الفخّ المنهجي لهذه الوثيقة — جرّب وثيقة أخرى لترسيخ المنعكس.'}
              </p>
            </div>
          </section>
        )}
      </div>
    </FocusShell>
  );
}
