// Affichage « zéro texte IA » : l'image (WebP muet ou SVG vectoriel) reste intacte, et
// toutes les inscriptions pédagogiques sont posées par l'application.
//
// Lot E1-A — Deux modes complémentaires sans mur de défilement vertical :
//   1. `استكشف البيانات` (Spotlight) : schéma en haut + barre de pastilles 1..N +
//      UNE seule carte active à la fois (navigation `→ السابق` / `التالي ←`), plus
//      un toggle discret « عرض كلّ البيانات ».
//   2. `اختبر نفسك (بطاقات)` (Active Recall) : toute la légende masquée, seul le numéro
//      courant mis en évidence sur le schéma, révélation honnête (`اكشف الإجابة`), puis
//      auto-évaluation `✓ عرفتها` / `✕ ما عرفتهاش · سجّلها للمراجعة` reliée à `errorSrs`.

import { useCallback, useId, useMemo, useState } from 'react';
import type { AnnotationSchema, IllustrationLecon } from '../data/illustrationsLecons';
import { recordMistake } from '../utils/errorSrs';
import { urlIllustration } from '../utils/illustrations';

type Variante = 'lecture' | 'zoom';
type ModeSchema = 'explore' | 'quiz';

/** Numéro actif partagé entre le visuel et sa légende. */
export type AnnotationActive = (num: number | null) => void;

function pastilles(annotations: AnnotationSchema[]): AnnotationSchema[] {
  return [...annotations].sort((a, b) => a.num - b.num);
}

function extraireUniteFallback(illustration: IllustrationLecon): string {
  const match = illustration.id.match(/^(u\d+)/i) ?? illustration.fichier.match(/^(u\d+)/i);
  return match ? match[1].toLowerCase() : 'u1';
}

function construireDuelSrs(
  illustration: IllustrationLecon,
  item: AnnotationSchema,
  toutes: AnnotationSchema[],
  unitId?: string,
) {
  const cible = item.labelAr.trim();
  const vus = new Set<string>([cible]);
  const autresDistincts: string[] = [];
  for (const a of toutes) {
    const label = a.labelAr.trim();
    if (a.num !== item.num && label.length > 0 && !vus.has(label)) {
      vus.add(label);
      autresDistincts.push(label);
    }
  }

  let options: [string, string] | [string, string, string];
  let correctIndex: 0 | 1 | 2;

  if (autresDistincts.length >= 2) {
    const i1 = item.num % autresDistincts.length;
    const i2 = (i1 + 1 + (item.num % Math.max(1, autresDistincts.length - 1))) % autresDistincts.length;
    const d1 = autresDistincts[i1];
    const d2 = autresDistincts[i2 === i1 ? (i1 + 1) % autresDistincts.length : i2];
    const pos = item.num % 3;
    if (pos === 0) {
      options = [item.labelAr, d1, d2];
      correctIndex = 0;
    } else if (pos === 1) {
      options = [d1, item.labelAr, d2];
      correctIndex = 1;
    } else {
      options = [d1, d2, item.labelAr];
      correctIndex = 2;
    }
  } else {
    const distracteur = autresDistincts[0] ?? 'بنية أخرى في المخطّط';
    const correctEnPremier = item.num % 2 === 0;
    options = correctEnPremier ? [item.labelAr, distracteur] : [distracteur, item.labelAr];
    correctIndex = correctEnPremier ? 0 : 1;
  }

  return {
    id: `schema:${illustration.id}:item-${item.num}`,
    source: 'station' as const,
    unitId: unitId ?? extraireUniteFallback(illustration),
    titleAr: `مخطّط: ${illustration.titreAr} — البيان ${item.num}`,
    mistakeSummaryAr: `نسيان تسمية البيان رقم ${item.num} في مخطّط «${illustration.titreAr}»`,
    correctRuleAr: item.detailAr ? `${item.labelAr} — ${item.detailAr}` : item.labelAr,
    questionPromptAr: `في مخطّط «${illustration.titreAr}»، ماذا يمثّل البيان رقم ${item.num}؟`,
    options,
    correctIndex,
  };
}

/** Pastille : cercle compact 18px (20px sur sm+) qui ne masque pas la structure biologique. */
function stylePastille(
  variante: Variante,
  surlignee: boolean,
  modeQuiz = false,
): string {
  const base =
    'flex items-center justify-center rounded-full border-[1.5px] font-bold leading-none shadow-sm transition-all duration-150';

  if (modeQuiz) {
    if (surlignee) {
      const tailleActive =
        variante === 'zoom'
          ? 'h-5 w-5 text-[11px] sm:h-[22px] sm:w-[22px] sm:text-xs'
          : 'h-[18px] w-[18px] text-[10px] sm:h-[20px] sm:w-[20px]';
      return `${base} ${tailleActive} scale-115 border-white bg-emerald-600 text-white ring-[3px] ring-amber-400/85`;
    }
    return `${base} h-[16px] w-[16px] text-[9px] border-white/75 bg-forest-deep/70 text-white/90 opacity-45`;
  }

  const taille =
    variante === 'zoom'
      ? 'h-5 w-5 text-[11px] sm:h-[22px] sm:w-[22px] sm:text-xs'
      : 'h-[18px] w-[18px] text-[10px] sm:h-[20px] sm:w-[20px]';

  return `${base} ${taille} border-white bg-forest-deep text-white ${
    surlignee ? 'scale-110 ring-2 ring-emerald-400/70' : ''
  }`;
}

interface VisuelProps {
  illustration: IllustrationLecon;
  variante?: Variante;
  /** Numéro mis en avant par la légende (survol/clic). */
  actif?: number | null;
  /** Signale un survol/clic sur une pastille. */
  onActif?: AnnotationActive;
  /** false = masque les pastilles. */
  numerosVisibles?: boolean;
  /** true = mode quiz actif (met seul le repère actif en évidence). */
  modeQuiz?: boolean;
}

/**
 * L'image seule et ses pastilles. `aria-hidden` sur le calque : un lecteur d'écran
 * annonce la liste ordonnée sous la figure, pas des numéros flottants.
 */
export function VisuelAnnote({
  illustration,
  variante = 'lecture',
  actif = null,
  onActif,
  numerosVisibles = true,
  modeQuiz = false,
}: VisuelProps) {
  const annotations = pastilles(illustration.annotations ?? []);
  const zoom = variante === 'zoom';
  const interactif = typeof onActif === 'function' && !modeQuiz;

  return (
    <span className="relative inline-flex max-w-full">
      <img
        src={urlIllustration(illustration.fichier)}
        alt={illustration.altAr}
        width={illustration.largeur}
        height={illustration.hauteur}
        loading="lazy"
        decoding="async"
        className={
          zoom
            ? 'fond-schema-clair mx-auto block h-auto max-h-[54dvh] w-auto max-w-full object-contain'
            : 'fond-schema-clair block h-auto w-full object-contain'
        }
      />
      {annotations.length > 0 && numerosVisibles && (
        <span dir="ltr" aria-hidden="true" className="pointer-events-none absolute inset-0 block">
          {annotations.map((a) => {
            const surlignee = actif === a.num;
            return (
              <button
                key={a.num}
                type="button"
                tabIndex={-1}
                style={{ left: `${a.x}%`, top: `${a.y}%` }}
                className={`absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-0 bg-transparent p-0 ${
                  surlignee ? 'z-10' : 'z-0'
                } ${interactif ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
                onMouseEnter={interactif ? () => onActif!(a.num) : undefined}
                onMouseLeave={interactif ? () => onActif!(null) : undefined}
                onClick={
                  interactif
                    ? (e) => {
                        e.stopPropagation();
                        onActif!(a.num);
                      }
                    : undefined
                }
              >
                <span className={stylePastille(variante, surlignee, modeQuiz)}>
                  {a.num}
                </span>
              </button>
            );
          })}
        </span>
      )}
    </span>
  );
}

interface LegendeProps {
  illustration: IllustrationLecon;
  compacte?: boolean;
  actif?: number | null;
  onActif?: AnnotationActive;
}

/** Liste numérotée arabe (RTL) : le terme officiel, puis une précision facultative. */
export function LegendeAnnotations({
  illustration,
  compacte = false,
  actif = null,
  onActif,
}: LegendeProps) {
  const annotations = pastilles(illustration.annotations ?? []);
  const interactif = typeof onActif === 'function';
  if (annotations.length === 0) return null;
  return (
    <ol
      dir="rtl"
      aria-label="مفتاح المخطط"
      className={
        compacte
          ? 'mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2'
          : 'mt-2 grid gap-x-5 gap-y-1.5 sm:grid-cols-2'
      }
    >
      {annotations.map((a) => {
        const surlignee = actif === a.num;
        return (
          <li
            key={a.num}
            onMouseEnter={interactif ? () => onActif!(a.num) : undefined}
            onMouseLeave={interactif ? () => onActif!(null) : undefined}
            onClick={interactif ? () => onActif!(a.num) : undefined}
            className={`flex items-start gap-2 rounded-lg border border-line/70 bg-bg px-2 py-1 text-[12px] leading-relaxed text-ink-soft transition-colors dark:border-[#1F4A3D] dark:bg-[#122A23] dark:text-[#D1E3DB] ${
              interactif ? 'cursor-pointer' : ''
            } ${surlignee ? 'border-emerald-500/50 bg-sage-soft dark:bg-[#18382F]' : ''}`}
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                surlignee ? 'bg-[#0F4C3A] ring-2 ring-emerald-500/40' : 'bg-[#0F4C3A] dark:bg-emerald-700'
              }`}
            >
              {a.num}
            </span>
            <span>
              <span className="font-semibold text-ink">{a.labelAr}</span>
              {a.detailAr ? (
                <>
                  {' — '}
                  <span className="text-mute">{a.detailAr}</span>
                </>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

interface BlocProps {
  illustration: IllustrationLecon;
  compacte?: boolean;
  /** `zoom` = pastilles plus grandes et image plafonnée en hauteur (lightbox). */
  variante?: Variante;
  /** معرّف الوحدة لتسجيل الأخطاء في errorSrs */
  unitId?: string;
}

/**
 * Le bloc complet utilisé par le lecteur : image + pastilles, sélecteur 2 modes
 * (استكشف البيانات / اختبر نفسك بطاقات), carte Spotlight ou Flashcard active.
 */
export function SchemaAnnoteBloc({
  illustration,
  compacte = false,
  variante = 'lecture',
  unitId,
}: BlocProps) {
  const annotations = useMemo(
    () => pastilles(illustration.annotations ?? []),
    [illustration.annotations],
  );
  const [mode, setMode] = useState<ModeSchema>('explore');
  const [indexActif, setIndexActif] = useState(0);
  const [afficherTout, setAfficherTout] = useState(false);

  // État du mode Flashcard (`اختبر نفسك (بطاقات)`)
  const [deckNums, setDeckNums] = useState<number[]>(() => annotations.map((a) => a.num));
  const [quizIdx, setQuizIdx] = useState(0);
  const [reveler, setReveler] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [missedNums, setMissedNums] = useState<number[]>([]);
  const [quizTermine, setQuizTermine] = useState(false);

  const id = useId();

  const deck = useMemo(() => {
    const map = new Map(annotations.map((a) => [a.num, a]));
    const resolved = deckNums
      .map((num) => map.get(num))
      .filter((x): x is AnnotationSchema => Boolean(x));
    return resolved.length > 0 ? resolved : annotations;
  }, [annotations, deckNums]);

  const itemExplore = annotations[Math.min(indexActif, Math.max(0, annotations.length - 1))];
  const itemQuiz = deck[Math.min(quizIdx, Math.max(0, deck.length - 1))];
  const numActifVisuel =
    mode === 'quiz'
      ? quizTermine
        ? null
        : (itemQuiz?.num ?? null)
      : (itemExplore?.num ?? null);

  const surActif = useCallback<AnnotationActive>(
    (n) => {
      if (n === null || mode === 'quiz') return;
      const idx = annotations.findIndex((a) => a.num === n);
      if (idx !== -1) setIndexActif(idx);
    },
    [annotations, mode],
  );

  function lancerQuiz(nums: number[]) {
    setDeckNums(nums);
    setQuizIdx(0);
    setReveler(false);
    setKnownCount(0);
    setMissedNums([]);
    setQuizTermine(false);
    setMode('quiz');
  }

  function avancerQuiz(connu: boolean) {
    if (!itemQuiz) return;
    if (connu) {
      setKnownCount((k) => k + 1);
    } else {
      setMissedNums((prev) => (prev.includes(itemQuiz.num) ? prev : [...prev, itemQuiz.num]));
      try {
        recordMistake(construireDuelSrs(illustration, itemQuiz, annotations, unitId));
      } catch {
        // best-effort: ne bloque jamais le parcours de révision
      }
    }

    if (quizIdx + 1 >= deck.length) {
      setQuizTermine(true);
      setReveler(false);
    } else {
      setQuizIdx((i) => i + 1);
      setReveler(false);
    }
  }

  if (annotations.length === 0) {
    return <VisuelAnnote illustration={illustration} />;
  }

  const totalExplore = annotations.length;
  const totalQuiz = deck.length;
  const progressionQuiz = Math.round(((quizIdx + (quizTermine ? 1 : 0)) / Math.max(1, totalQuiz)) * 100);

  return (
    <div className="space-y-2.5">
      <div className="fond-schema-clair flex justify-center p-2 sm:p-3">
        <VisuelAnnote
          illustration={illustration}
          variante={variante}
          actif={numActifVisuel}
          onActif={mode === 'explore' ? surActif : undefined}
          numerosVisibles
          modeQuiz={mode === 'quiz'}
        />
      </div>

      <div dir="rtl" className="space-y-2.5 px-3 pb-3">
        {/* Sélecteur 2 modes : استكشف البيانات / اختبر نفسك (بطاقات) */}
        <div
          role="tablist"
          aria-label="وضع دراسة المخطّط"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-bg p-1 dark:border-[#1F4A3D] dark:bg-[#081612]"
        >
          <button
            type="button"
            role="tab"
            data-testid="schema-mode-explore"
            aria-selected={mode === 'explore'}
            onClick={() => setMode('explore')}
            className={`min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${
              mode === 'explore'
                ? 'border border-emerald-600/35 bg-emerald-700/10 text-forest-deep dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border border-transparent text-ink-soft hover:text-ink dark:text-[#9BB5AA]'
            }`}
          >
            استكشف البيانات
          </button>
          <button
            type="button"
            role="tab"
            data-testid="schema-mode-quiz"
            aria-selected={mode === 'quiz'}
            onClick={() => {
              if (mode !== 'quiz') {
                lancerQuiz(annotations.map((a) => a.num));
              }
            }}
            className={`min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${
              mode === 'quiz'
                ? 'border border-emerald-600/35 bg-emerald-700/10 text-forest-deep dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border border-transparent text-ink-soft hover:text-ink dark:text-[#9BB5AA]'
            }`}
          >
            اختبر نفسك (بطاقات)
          </button>
        </div>

        {/* Mode 1 — Spotlight zéro scroll */}
        {mode === 'explore' && itemExplore && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="أرقام بيانات المخطّط">
                {annotations.map((a, idx) => {
                  const estActif = idx === indexActif;
                  return (
                    <button
                      key={a.num}
                      type="button"
                      onClick={() => setIndexActif(idx)}
                      aria-pressed={estActif}
                      aria-label={`عرض البيان رقم ${a.num}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition-all ${
                        estActif
                          ? 'bg-[#0F4C3A] text-white ring-2 ring-emerald-500/40 dark:bg-emerald-600'
                          : 'border border-line bg-bg text-ink-soft hover:border-emerald-500/50 dark:border-[#1F4A3D] dark:bg-[#122A23] dark:text-[#D1E3DB]'
                      }`}
                    >
                      {a.num}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="schema-toggle-all"
                aria-expanded={afficherTout}
                onClick={() => setAfficherTout((v) => !v)}
                className="rounded-lg border border-line bg-bg px-2.5 py-1 text-[11px] font-bold text-forest transition-colors hover:bg-sage-soft dark:border-[#1F4A3D] dark:bg-[#122A23] dark:text-emerald-300"
              >
                {afficherTout ? 'إخفاء القائمة الكاملة' : 'عرض كلّ البيانات'}
              </button>
            </div>

            <div
              data-testid="schema-spotlight-card"
              className="rounded-2xl border border-emerald-500/35 bg-paper p-3.5 shadow-xs dark:border-[#1F4A3D] dark:bg-[#122A23]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  البيان {indexActif + 1} من {totalExplore}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F4C3A] text-xs font-bold text-white dark:bg-emerald-600"
                >
                  {itemExplore.num}
                </span>
              </div>

              <p className="mt-2 text-sm font-extrabold leading-snug text-ink">
                {itemExplore.labelAr}
              </p>
              {itemExplore.detailAr && (
                <p className="mt-1 text-xs leading-relaxed text-ink-soft dark:text-[#D1E3DB]">
                  {itemExplore.detailAr}
                </p>
              )}

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5 dark:border-[#1F4A3D]">
                <button
                  type="button"
                  onClick={() => setIndexActif((i) => (i > 0 ? i - 1 : totalExplore - 1))}
                  className="min-h-[36px] rounded-lg border border-line bg-bg px-3 text-xs font-bold text-ink-soft transition-colors hover:border-emerald-500/50 hover:text-ink dark:border-[#1F4A3D] dark:bg-[#0D211B] dark:text-[#D1E3DB]"
                >
                  → السابق
                </button>
                <button
                  type="button"
                  onClick={() => setIndexActif((i) => (i + 1 < totalExplore ? i + 1 : 0))}
                  className="min-h-[36px] rounded-lg bg-[#0F4C3A] px-3 text-xs font-bold text-white transition-colors hover:bg-[#136049] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  التالي ←
                </button>
              </div>
            </div>

            {afficherTout && (
              <LegendeAnnotations
                illustration={illustration}
                compacte={compacte}
                actif={itemExplore.num}
                onActif={surActif}
              />
            )}
          </div>
        )}

        {/* Mode 2 — Active Recall Flashcards → errorSrs */}
        {mode === 'quiz' && !quizTermine && itemQuiz && (
          <div
            data-testid="schema-flashcard"
            className="rounded-2xl border border-emerald-500/40 bg-paper p-3.5 shadow-xs dark:border-[#1F4A3D] dark:bg-[#122A23]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                البطاقة {quizIdx + 1} من {totalQuiz}
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-xs font-extrabold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                {itemQuiz.num}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg dark:bg-[#081612]"
            >
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-200 dark:bg-emerald-500"
                style={{ width: `${Math.max(6, progressionQuiz)}%` }}
              />
            </div>

            {!reveler ? (
              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-sm font-extrabold text-ink">
                    ما اسم البيان رقم {itemQuiz.num}؟
                  </p>
                  <p id={`${id}-guide`} className="mt-1 text-xs leading-relaxed text-mute">
                    جرّب تفكّر اسم البيان قبل ما تكشفه، بعدها اكشف الإجابة.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="schema-reveal-btn"
                  aria-describedby={`${id}-guide`}
                  onClick={() => setReveler(true)}
                  className="min-h-[48px] w-full rounded-xl bg-[#0F4C3A] px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#136049] dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  اكشف الإجابة
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="rounded-xl border border-emerald-500/30 bg-sage-soft/45 p-3 dark:border-emerald-500/30 dark:bg-[#0D211B]">
                  <p className="text-sm font-extrabold text-ink">{itemQuiz.labelAr}</p>
                  {itemQuiz.detailAr && (
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft dark:text-[#D1E3DB]">
                      {itemQuiz.detailAr}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="schema-know-btn"
                    onClick={() => avancerQuiz(true)}
                    className="min-h-[48px] rounded-xl border border-emerald-600/40 bg-emerald-700/12 px-2 text-xs font-extrabold text-forest-deep transition-colors hover:bg-emerald-700/20 dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    ✓ عرفتها
                  </button>
                  <button
                    type="button"
                    data-testid="schema-forgot-btn"
                    onClick={() => avancerQuiz(false)}
                    className="min-h-[48px] rounded-xl border border-amber-500/45 bg-amber-500/12 px-2 text-xs font-extrabold text-amber-900 transition-colors hover:bg-amber-500/20 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200"
                  >
                    ✕ ما عرفتهاش · سجّلها للمراجعة
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bilan de fin de schéma */}
        {mode === 'quiz' && quizTermine && (
          <div
            data-testid="schema-quiz-summary"
            className="space-y-3 rounded-2xl border border-emerald-500/35 bg-paper p-4 text-center dark:border-[#1F4A3D] dark:bg-[#122A23]"
          >
            <p className="text-sm font-extrabold text-ink">
              تعرّفت على {knownCount} من {totalQuiz} بيانات
            </p>

            {missedNums.length > 0 ? (
              <>
                <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-bold leading-relaxed text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
                  سُجّل {missedNums.length} في «الذاكرة والفخاخ» باش تراجعهم لاحقًا
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => lancerQuiz(missedNums)}
                    className="min-h-[44px] flex-1 rounded-xl bg-[#0F4C3A] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#136049] dark:bg-emerald-600"
                  >
                    أعد مراجعة البيانات اللي نسيتها ({missedNums.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => lancerQuiz(annotations.map((a) => a.num))}
                    className="min-h-[44px] rounded-xl border border-line bg-bg px-3 text-xs font-bold text-ink-soft hover:border-emerald-500/50 dark:border-[#1F4A3D] dark:bg-[#0D211B] dark:text-[#D1E3DB]"
                  >
                    إعادة كلّ البيانات
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  أحسنت! تمكّنت من كلّ بيانات هذا المخطّط.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('explore')}
                  className="min-h-[44px] w-full rounded-xl bg-[#0F4C3A] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#136049] dark:bg-emerald-600"
                >
                  العودة للاستكشاف
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
