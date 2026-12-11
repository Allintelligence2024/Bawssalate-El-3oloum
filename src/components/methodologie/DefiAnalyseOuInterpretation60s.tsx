// تحدّي «تحليل أم تفسير؟ (60 ثانية)» داخل <FocusShell>:
// صفر كتابة، 4 مقتطفات وثائق باك حقيقية باللمس فقط — كل خطأ يُسجَّل تلقائيًا في errorLog (documents).

import { useMemo, useState } from 'react';
import {
  construireDefiAnalyse60s,
  type CarteAnalyse60s,
  type CategorieEnonce60s,
} from '../../data/methodologie/methodeExpress';
import { ICONES_STUDIO } from '../../data/studioAssets';
import { nb } from '../../utils/dates';
import { enregistrerErreurBoucle } from '../../utils/errorLog';
import { sonFaux, sonJuste } from '../../utils/son';
import { noterReponse } from '../../utils/stats';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';

interface Props {
  uniteId?: string;
  onTerminer?: (resultat: { score: number; total: number }) => void;
  onQuitter: () => void;
}

const BOUTONS_CATEGORIES: readonly {
  id: CategorieEnonce60s;
  label: string;
  sousLabel: string;
}[] = [
  { id: 'analyse', label: 'تحليل', sousLabel: 'ماذا أرى + أرقام' },
  { id: 'interpretation', label: 'تفسير', sousLabel: 'لماذا (السبب العلمي)' },
  { id: 'conclusion', label: 'استنتاج', sousLabel: 'الخلاصة المباشرة' },
];

export default function DefiAnalyseOuInterpretation60s({
  uniteId,
  onTerminer,
  onQuitter,
}: Props) {
  const [tour, setTour] = useState(0);
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<CategorieEnonce60s | null>(null);
  const [score, setScore] = useState(0);
  const [termine, setTermine] = useState(false);

  const cartes: CarteAnalyse60s[] = useMemo(
    () => construireDefiAnalyse60s({ uniteId, tour }),
    [uniteId, tour],
  );

  const carte = cartes[index] ?? cartes[0];
  const estJuste = choix !== null && carte && choix === carte.bonneCategorie;

  function repondre(cat: CategorieEnonce60s): void {
    if (choix !== null || !carte) return;
    setChoix(cat);
    const juste = cat === carte.bonneCategorie;
    noterReponse('atelier', juste);
    if (juste) {
      setScore((s) => s + 1);
      sonJuste();
    } else {
      sonFaux();
      enregistrerErreurBoucle({
        id: `methodo-60s:${carte.id}`,
        uniteId: carte.uniteId,
        competence: 'documents',
        sourceType: 'methodo',
        sourceId: carte.id,
        titre: 'تحليل أم تفسير؟ · تمييز منهجية الوثائق',
        detail: carte.phraseEleve,
        piege: carte.piege,
      });
    }
  }

  function suivant(): void {
    if (index + 1 < cartes.length) {
      setIndex((i) => i + 1);
      setChoix(null);
    } else {
      setTermine(true);
      onTerminer?.({ score, total: cartes.length });
    }
  }

  function nouvelleSerie(): void {
    setTour((t) => t + 1);
    setIndex(0);
    setChoix(null);
    setScore(0);
    setTermine(false);
  }

  if (!carte) return null;

  return (
    <FocusShell
      testId="defi-analyse-60s-shell"
      titre="تحليل أم تفسير؟ · 60 ثا"
      progression={
        termine
          ? { actuel: cartes.length, total: cartes.length, pct: 100 }
          : { actuel: index + 1, total: cartes.length }
      }
      onQuitter={onQuitter}
      labelQuitter="العودة إلى المنهجية"
      maxWidthClass="max-w-2xl"
      footerAction={
        termine ? (
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="btn-60s-new-round"
              onClick={nouvelleSerie}
              className="studio-cta-primary flex-1 text-sm"
            >
              <span>جولة جديدة (4 بطاقات)</span>
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              data-testid="btn-60s-exit"
              onClick={onQuitter}
              className="studio-btn-quiet px-4 text-xs font-extrabold"
            >
              رجوع
            </button>
          </div>
        ) : choix !== null ? (
          <button
            type="button"
            data-testid="btn-60s-next"
            onClick={suivant}
            className="studio-cta-primary w-full text-sm"
          >
            <span>
              {index + 1 < cartes.length ? 'البطاقة التالية' : 'اعرض خلاصة الـ 60 ثانية'}
            </span>
            <span aria-hidden="true">←</span>
          </button>
        ) : undefined
      }
    >
      {termine ? (
        <section
          data-testid="defi-60s-summary"
          className="studio-hero space-y-5 p-6 text-center sm:p-7"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-emerald-300/20 bg-white/[0.06] p-3">
            <img
              src={ICONES_STUDIO.methodCompass}
              alt=""
              aria-hidden="true"
              width={44}
              height={44}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="space-y-2">
            <span className="studio-brass-tag inline-block px-3 py-0.5 text-[11px]">
              منعكس استغلال الوثائق
            </span>
            <h1 className="font-naskh text-2xl font-black text-[#F3F6F4]">
              نتيجتك:{' '}
              <BdiLtr className="text-emerald-300">
                {nb(score)} / {nb(cartes.length)}
              </BdiLtr>
            </h1>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#9BB3A8] sm:text-sm">
              {score === cartes.length
                ? 'تميّز فوري بين التحليل والتفسير والاستنتاج — لن تقع في فخّ الخلط بينها يوم الباك.'
                : 'كلّ جملة أخطأت في تصنيفها سُجّلت تلقائيًا في سجلّ الأخطاء لتثبيتها خلال 48 ساعة.'}
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-4 py-2" data-testid="defi-60s-card">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-[var(--studio-emerald)]">
              {carte.sourceDoc}
            </span>
            <span className="tnum rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 font-bold text-[var(--studio-ink-muted)]">
              البطاقة <BdiLtr>{nb(index + 1)} / {nb(cartes.length)}</BdiLtr>
            </span>
          </div>

          {/* مقتطف الوثيقة الرقمية */}
          <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-4 py-3">
            <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">
              معطيات الوثيقة:
            </p>
            <p className="mt-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)] sm:text-[13px]">
              <ScientificText text={carte.donneesExtrait} />
            </p>
          </div>

          {/* جملة التلميذ المطلوب تصنيفها */}
          <article className="studio-card p-4 sm:p-5">
            <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              صنّف هذه الجملة بلمسة واحدة:
            </p>
            <p
              data-testid="defi-60s-statement"
              className="font-naskh mt-2 text-base font-black leading-relaxed text-[var(--studio-ink)] sm:text-lg"
            >
              «<ScientificText text={carte.phraseEleve} />»
            </p>
          </article>

          {/* 3 أزرار لمس مباشرة */}
          <div className="grid grid-cols-3 gap-2.5">
            {BOUTONS_CATEGORIES.map((btn) => {
              const sel = choix === btn.id;
              const estVrai = btn.id === carte.bonneCategorie;
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-testid={`btn-60s-cat-${btn.id}`}
                  disabled={choix !== null}
                  onClick={() => repondre(btn.id)}
                  className={`flex min-h-[68px] flex-col items-center justify-center rounded-2xl border px-2 py-2.5 text-center transition active:scale-[0.98] ${
                    choix !== null && estVrai
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                      : sel && !estVrai
                        ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/60 disabled:opacity-60'
                  }`}
                >
                  <span className="font-naskh text-sm font-black sm:text-base">{btn.label}</span>
                  <span className="mt-0.5 text-[10px] font-bold opacity-80">{btn.sousLabel}</span>
                </button>
              );
            })}
          </div>

          {choix !== null && (
            <div
              role="status"
              data-testid="defi-60s-feedback"
              className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-[13px] ${
                estJuste
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-[var(--studio-ink)]'
                  : 'border-rose-500/40 bg-rose-500/10 text-[var(--studio-ink)]'
              }`}
            >
              <p className="font-black">
                {estJuste
                  ? 'تصنيف دقيق 100% ✓'
                  : 'حذارِ! سُجّل هذا الفخّ في سجلّ أخطائك لمراجعته خلال 48 ساعة.'}
              </p>
              <p className="mt-1.5 font-medium text-[var(--studio-ink)]/90">
                {carte.explication}
              </p>
              <p className="mt-1.5 border-t border-[var(--studio-border)] pt-1.5 text-[11px] font-extrabold text-[var(--studio-emerald)]">
                القاعدة الذهبية: {carte.piege}
              </p>
            </div>
          )}
        </div>
      )}
    </FocusShell>
  );
}
