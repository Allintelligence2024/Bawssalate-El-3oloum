// محرّك الباك الهادئ (خطوة واحدة في كلّ شاشة — بدون تكديس):
// الخطوة 1: افهم المطلوب · الخطوة 2: طبّق باللمس (بطاقة واحدة فقط) · الخطوة 3: صحّح إجابتك بالـ 0.25 ن
// + تلميح بشري غير مباشر من جملة واحدة («💡 من أين أبدأ؟») في كلّ خطوة
// + جسر «تذكير 20 ثانية» عبر بوابة قائمة الخيارات دون ازدحام الشاشة.

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  obtenirProfilBoussole,
  obtenirRappelCours20s,
  type ProfilEx1Boussole,
  type ProfilEx2Boussole,
  type ProfilEx3Boussole,
} from '../../data/bac/boussoleEngine';
import {
  construireMicroTache1Decodage,
  type Grille025Exercice,
  type QuestionGrille025,
} from '../../data/bac/microTachesBac';
import type { ExerciceOfficiel, SujetOfficiel } from '../../data/sujetsOfficiels';
import { nb } from '../../utils/dates';
import {
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from '../../utils/errorLog';
import { buildSupportReportUrl } from '../../config/support';
import { getSupportCode } from '../../utils/telemetry';
import type { Etat } from '../../types';
import type { CibleBoussole } from '../../utils/invitationMoustakchif';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { BAC_UNIVERSEL_8 } from '../../data/bac/universel';
import GrilleCorrection025 from './GrilleCorrection025';
import MoteurBacUniversel from './MoteurBacUniversel';
import PiloteBoussole2026 from './PiloteBoussole2026';

interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  grille025: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  onBasculerCritere: (critereId: string) => void;
  onCocherQuestionComplete?: (question: QuestionGrille025, toutCocher: boolean) => void;
  onEnregistrerManques?: (question: QuestionGrille025) => void;
  brouillon?: string;
  onBrouillon?: (texte: string) => void;
  /** يزداد عند اختيار «تخطّ إلى التصحيح» لفتح الخطوة 3 فورًا */
  declencheurCorrection?: number;
  /** يزداد عند اختيار «تذكير بالدرس» من قائمة الخيارات */
  declencheurRappelCours?: number;
  onPasserPapier: () => void;
  onEtapeChange?: (etapeIdx: number) => void;
  onScoreAutoChange?: (payload: {
    noteObtenue: number;
    bareme: number;
    plein: number;
    totalCriteres: number;
    parQuestion: Record<string, { obtenu: number; max: number }>;
  }) => void;
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
  onReparerCibleBoussole?: (cible: CibleBoussole) => void;
  etat?: Etat;
}

/** شريحة تلميح بشري مطويّة بلمسة واحدة: تكشف جملة إرشادية واحدة فقط */
function IndiceDepartChip({
  indice,
  testId = 'btn-hint-start',
}: {
  indice: string;
  testId?: string;
}) {
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    setOuvert(false);
  }, [indice]);

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        data-testid={testId}
        aria-expanded={ouvert}
        onClick={() => {
          sonClic();
          setOuvert((v) => !v);
        }}
        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11.5px] font-extrabold transition active:scale-[0.98] ${
          ouvert
            ? 'border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200'
            : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 text-[var(--studio-ink-muted)] hover:border-emerald-500/45 hover:text-[var(--studio-ink)]'
        }`}
      >
        <span aria-hidden="true">💡</span>
        <span>من أين أبدأ؟</span>
      </button>

      {ouvert && (
        <p
          role="note"
          data-testid="hint-start-body"
          className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]"
        >
          {indice}
        </p>
      )}
    </div>
  );
}

/** يُرتّب الخيارات بترتيب حتميّ متغيّر حسب المعرّف حتى لا تكون الإجابة الصحيحة دائمًا في الخيار الأول */
function ordonnerDeterministe<T>(
  items: readonly T[],
  seed: string,
): { item: T; originalIdx: number }[] {
  const n = items.length;
  if (n <= 1) return items.map((item, originalIdx) => ({ item, originalIdx }));
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  const shift = (h % (n - 1)) + 1;
  return items.map((_, i) => {
    const originalIdx = (i + shift) % n;
    return { item: items[originalIdx], originalIdx };
  });
}

/** يختصر نصّ التعليمة إن تجاوز 14 كلمة للحفاظ على شاشة هادئة وسريعة القراءة */
function raccourcirConsigne(texte: string, maxMots = 14): string {
  const mots = texte.trim().split(/\s+/).filter(Boolean);
  if (mots.length <= maxMots) return texte.trim();
  return `${mots.slice(0, maxMots).join(' ')}…`;
}

/** يُظلّل الكلمات المفتاحية (0.25 ن) بالأخضر داخل النص النموذجي للتمرين 1 */
function TexteAvecMotsCles({
  texte,
  motsCles,
}: {
  texte: string;
  motsCles: string[];
}) {
  const actifs = motsCles.filter((m) => m.trim().length > 1);
  if (actifs.length === 0) return <ScientificText text={texte} />;
  const escaped = actifs
    .sort((a, b) => b.length - a.length)
    .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = texte.split(re);
  return (
    <span>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="mx-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-extrabold text-emerald-700 dark:text-emerald-200"
          >
            {part}
          </mark>
        ) : (
          <ScientificText key={idx} text={part} />
        ),
      )}
    </span>
  );
}

export default function MoteurBoussoleBac(props: Props) {
  const specSujet = BAC_UNIVERSEL_8[props.sujet.id];
  const specExo = specSujet?.[props.exercice.numero];
  if (specExo) {
    return (
      <MoteurBacUniversel
        sujet={props.sujet}
        exercice={props.exercice}
        spec={specExo}
        grille025={props.grille025}
        onScoreAutoChange={props.onScoreAutoChange}
        declencheurCorrection={props.declencheurCorrection}
        declencheurRappelCours={props.declencheurRappelCours}
        onEtapeChange={props.onEtapeChange}
        nomEpisode={props.nomEpisode}
        onExerciceSuivant={props.onExerciceSuivant}
        onTerminerAujourdhui={props.onTerminerAujourdhui}
        onReparerCibleBoussole={props.onReparerCibleBoussole}
        etat={props.etat}
      />
    );
  }
  if (props.sujet.id === '2026-1') {
    return (
      <PiloteBoussole2026
        sujet={props.sujet}
        exercice={props.exercice}
        grille025={props.grille025}
        pointsCoches={props.pointsCoches}
        onBasculerCritere={props.onBasculerCritere}
        onCocherQuestionComplete={props.onCocherQuestionComplete}
        onEnregistrerManques={props.onEnregistrerManques}
        declencheurCorrection={props.declencheurCorrection}
        declencheurRappelCours={props.declencheurRappelCours}
        onEtapeChange={props.onEtapeChange}
        nomEpisode={props.nomEpisode}
        onExerciceSuivant={props.onExerciceSuivant}
        onTerminerAujourdhui={props.onTerminerAujourdhui}
      />
    );
  }
  return <MoteurBoussoleBacClassique {...props} />;
}

function MoteurBoussoleBacClassique({
  sujet,
  exercice,
  grille025,
  pointsCoches,
  onBasculerCritere,
  onCocherQuestionComplete,
  onEnregistrerManques,
  brouillon,
  onBrouillon,
  declencheurCorrection = 0,
  declencheurRappelCours = 0,
  onPasserPapier,
  onEtapeChange,
  nomEpisode,
  onExerciceSuivant,
  onTerminerAujourdhui,
}: Props) {
  void brouillon;
  void onBrouillon;
  void onPasserPapier;

  const profil = useMemo(
    () => obtenirProfilBoussole(sujet, exercice),
    [sujet, exercice],
  );
  const etape1 = useMemo(
    () => construireMicroTache1Decodage(sujet.id, exercice),
    [sujet.id, exercice],
  );
  const rappel20s = useMemo(
    () => obtenirRappelCours20s(profil.uniteId),
    [profil.uniteId],
  );

  // خطوة واحدة نشطة فقط في كلّ شاشة: 1 (افهم المطلوب) → 2 (طبّق باللمس) → 3 (صحّح بالـ 0.25 ن)
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [mt1Choix, setMt1Choix] = useState<number | null>(null);
  const [tiroirCoursOuvert, setTiroirCoursOuvert] = useState(false);

  // إعادة التهيئة عند تبديل الموضوع أو التمرين
  useEffect(() => {
    setPhase(1);
    setMt1Choix(null);
    setTiroirCoursOuvert(false);
    onEtapeChange?.(1);
  }, [sujet.id, exercice.numero]);

  // استجابة فورية لخيار «تخطّ إلى التصحيح»
  useEffect(() => {
    if (declencheurCorrection <= 0) return;
    setPhase(3);
    onEtapeChange?.(3);
  }, [declencheurCorrection]);

  // استجابة فورية لخيار «تذكير بالدرس» من قائمة الخيارات
  useEffect(() => {
    if (declencheurRappelCours <= 0) return;
    setTiroirCoursOuvert(true);
  }, [declencheurRappelCours]);

  function ouvrirEtape3() {
    sonClic();
    setPhase(3);
    onEtapeChange?.(3);
  }

  function capturerErreur(params: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) {
    enregistrerErreurBoucle({
      id: `bac:${sujet.id}:e${exercice.numero}:${params.cleSuffixe}`,
      uniteId: profil.uniteId,
      competence: params.competence,
      sourceType: 'bac',
      sourceId: `${sujet.id}:e${exercice.numero}`,
      sujetId: sujet.id,
      exoNum: exercice.numero,
      titre: params.titre,
      detail: params.detail,
      piege: params.piege,
      questionReessai: params.questionReessai,
      choixReessai: params.choixReessai,
      bonneReponseIndex: params.bonneReponseIndex,
    });
  }

  function repondreEtape1(idx: number) {
    if (mt1Choix !== null) return;
    setMt1Choix(idx);
    const estBon = idx === etape1.bonneIndex;
    if (estBon) {
      sonJuste();
    } else {
      sonFaux();
      capturerErreur({
        cleSuffixe: 'mt1-decodage',
        competence: 'consigne',
        titre: `فهم المطلوب · التمرين ${nb(exercice.numero)}`,
        detail: etape1.feedbackErreur,
        piege: etape1.options[idx],
        questionReessai: etape1.question,
        choixReessai: etape1.options,
        bonneReponseIndex: etape1.bonneIndex,
      });
    }
  }

  const tiroirCoursModal = tiroirCoursOuvert ? (
    <div
      data-testid="drawer-bridge-cours-20s"
      role="dialog"
      aria-modal="true"
      aria-label="تذكير سريع من الدرس"
      dir="rtl"
      className="studio-modal-backdrop fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setTiroirCoursOuvert(false);
      }}
    >
      <div className="studio-card max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-b-none rounded-t-3xl p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-3">
          <div>
            <p className="text-[11px] font-black text-[var(--studio-emerald)]">
              تذكير بالدرس · 20 ثانية
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)]">
              {rappel20s.titre}
            </h2>
          </div>
          <button
            type="button"
            data-testid="btn-close-bridge-20s"
            aria-label="إغلاق التذكير"
            onClick={() => setTiroirCoursOuvert(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]"
          >
            ×
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">1. الشرط</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
              <ScientificText text={rappel20s.condition} />
            </p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">2. الآلية</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
              <ScientificText text={rappel20s.mecanisme} />
            </p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">3. النتيجة</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
              <ScientificText text={rappel20s.resultat} />
            </p>
          </div>
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-[11.5px] font-bold leading-relaxed text-rose-500 dark:text-rose-300">
            ⚠️ تجنّب: <ScientificText text={rappel20s.piegeExpress} />
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTiroirCoursOuvert(false)}
          className="studio-cta-primary mt-4 w-full text-sm"
        >
          العودة للتمرين ←
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      data-testid="moteur-boussole-bac"
      data-boussole-profil={profil.type}
      data-boussole-phase={phase}
      className="space-y-3"
    >
      {/* ═══ الخطوة 1 من 3 · افهم المطلوب (بطاقة واحدة هادئة فقط) ═══ */}
      {phase === 1 && (
        <section
          data-testid="micro-task-1-decode"
          aria-label="الخطوة 1 من 3: افهم المطلوب"
          className="studio-card space-y-3.5 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--studio-emerald)]">
              الخطوة <BdiLtr>1</BdiLtr> من <BdiLtr>3</BdiLtr> · افهم المطلوب
            </span>
            <span className="studio-brass-tag px-2 py-0.5 text-[10.5px] font-black">
              {etape1.tacheBadge}
            </span>
          </div>

          <h2 className="font-naskh text-base font-black text-[var(--studio-ink)] sm:text-lg">
            {etape1.question}
          </h2>

          <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/55 px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={raccourcirConsigne(etape1.consigneCible, 18)} />
          </p>

          <IndiceDepartChip indice={etape1.indiceDepart} testId="btn-hint-mt1" />

          <div className="space-y-2">
            {etape1.options.map((opt, idx) => {
              const sel = mt1Choix === idx;
              const estBon = idx === etape1.bonneIndex;
              let st =
                'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50';
              if (mt1Choix !== null) {
                if (estBon) {
                  st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                } else if (sel) {
                  st = 'border-rose-500/75 bg-rose-500/12 text-[var(--studio-ink)]';
                } else {
                  st =
                    'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 text-[var(--studio-ink-muted)] opacity-65';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`mt1-opt-${idx}`}
                  data-correct={estBon ? 'true' : 'false'}
                  disabled={mt1Choix !== null}
                  onClick={() => repondreEtape1(idx)}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition active:scale-[0.99] ${st}`}
                >
                  <span>
                    <ScientificText text={opt} />
                  </span>
                  {mt1Choix !== null && (estBon || sel) && (
                    <span className="shrink-0 text-xs font-black">
                      {estBon ? '✓' : '✕'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {mt1Choix !== null && (
            <div className="space-y-2.5 pt-1">
              <p
                role="status"
                data-testid={
                  mt1Choix === etape1.bonneIndex ? 'mt1-ok-feedback' : 'mt1-error-feedback'
                }
                className={`rounded-xl border px-3 py-2 text-xs font-bold leading-relaxed ${
                  mt1Choix === etape1.bonneIndex
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                    : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
                }`}
              >
                {mt1Choix === etape1.bonneIndex ? etape1.feedbackOk : etape1.feedbackErreur}
              </p>

              <button
                type="button"
                data-testid="btn-mt1-continue"
                onClick={() => {
                  sonClic();
                  setPhase(2);
                  onEtapeChange?.(2);
                }}
                className="studio-cta-primary w-full text-sm"
              >
                <span>التالي · طبّق باللمس</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* ═══ الخطوة 2 من 3 · طبّق باللمس (بطاقة واحدة نشطة فقط) ═══ */}
      {phase === 2 && (
        <>
          {profil.type === 'ex1' && (
            <VueProfilEx1
              key={`${sujet.id}-${exercice.numero}-ex1`}
              profil={profil}
              onErreur={capturerErreur}
              onOuvrirCorrection={ouvrirEtape3}
            />
          )}
          {profil.type === 'ex2' && (
            <VueProfilEx2
              key={`${sujet.id}-${exercice.numero}-ex2`}
              profil={profil}
              onErreur={capturerErreur}
              onOuvrirCorrection={ouvrirEtape3}
            />
          )}
          {profil.type === 'ex3' && (
            <VueProfilEx3
              key={`${sujet.id}-${exercice.numero}-ex3`}
              profil={profil}
              onErreur={capturerErreur}
              onOuvrirCorrection={ouvrirEtape3}
            />
          )}
        </>
      )}

      {/* ═══ الخطوة 3 من 3 · صحّح إجابتك بالـ 0.25 ن ═══ */}
      {phase === 3 && (
        <div className="space-y-3">
          <GrilleCorrection025
            grille={grille025}
            pointsCoches={pointsCoches}
            onBasculerCritere={onBasculerCritere}
            onCocherQuestionComplete={onCocherQuestionComplete}
            onEnregistrerManques={onEnregistrerManques}
            variante="microTache"
            nomEpisode={nomEpisode}
            onExerciceSuivant={onExerciceSuivant}
            onTerminerAujourdhui={onTerminerAujourdhui}
          />
          <div className="pt-1 text-center">
            <a
              href={buildSupportReportUrl({
                screen: 'bac',
                sujetId: sujet.id,
                ex: exercice.numero,
                supportCode: getSupportCode(),
              })}
              data-testid="bac-bilan-report-link"
              className="inline-flex min-h-[36px] items-center justify-center text-[11.5px] font-bold text-[var(--studio-ink-muted)] underline-offset-4 transition hover:text-[var(--studio-emerald)] hover:underline"
            >
              هل لاحظت خطأً علميًا؟ أبلغ عنه
            </a>
          </div>
        </div>
      )}

      {tiroirCoursModal &&
        (typeof document !== 'undefined'
          ? createPortal(tiroirCoursModal, document.body)
          : tiroirCoursModal)}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// التمرين الأوّل (5 ن) — بطاقة واحدة في كلّ شاشة: Q1 → كتلة واحدة من النص → النص النموذجي
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx1({
  profil,
  onErreur,
  onOuvrirCorrection,
}: {
  profil: ProfilEx1Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onOuvrirCorrection: () => void;
}) {
  const [etape, setEtape] = useState<'q1' | 'q2' | 'modele'>('q1');
  const [cochesQ1, setCochesQ1] = useState<Record<string, boolean>>({});
  const [q1Valide, setQ1Valide] = useState(false);
  const [q1ScoreOk, setQ1ScoreOk] = useState(false);

  const [blocIdx, setBlocIdx] = useState(0);
  const [choixBlocActif, setChoixBlocActif] = useState<number | null>(null);

  const blocCourant = profil.q2Blocs[blocIdx];

  function validerQ1() {
    sonClic();
    const obligatoires = profil.q1Elements.filter((e) => e.obligatoire);
    const fauxCoches = profil.q1Elements.filter((e) => !e.obligatoire && cochesQ1[e.id]);
    const manquants = obligatoires.filter((e) => !cochesQ1[e.id]);
    const parfait = fauxCoches.length === 0 && manquants.length === 0;
    setQ1Valide(true);
    setQ1ScoreOk(parfait);
    if (parfait) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex1-q1',
        competence: 'consigne',
        titre: profil.q1Titre,
        detail: profil.q1Explication,
        piege: manquants[0]?.label ?? fauxCoches[0]?.label,
      });
    }
  }

  function choisirOptionBloc(idx: number) {
    if (!blocCourant || choixBlocActif !== null) return;
    setChoixBlocActif(idx);
    if (idx === blocCourant.bonneIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: `ex1-q2-${blocCourant.id}`,
        competence: 'texte',
        titre: `النص العلمي · ${blocCourant.label}`,
        detail: `أخطأت في بناء «${blocCourant.label}» ضمن التمرين الأوّل.`,
        piege: blocCourant.options[blocCourant.bonneIndex],
        questionReessai: `اختر الصياغة الصحيحة لـ «${blocCourant.label}»:`,
        choixReessai: blocCourant.options,
        bonneReponseIndex: blocCourant.bonneIndex,
      });
    }
  }

  function passerBlocSuivant() {
    sonClic();
    if (blocIdx + 1 < profil.q2Blocs.length) {
      setBlocIdx((i) => i + 1);
      setChoixBlocActif(null);
    } else {
      setEtape('modele');
    }
  }

  if (etape === 'q1') {
    return (
      <section data-testid="ex1-q1-card" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · السؤال <BdiLtr>1</BdiLtr>
          </span>
          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">1.5 ن</span>
        </div>

        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          {profil.q1Titre}
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex1-q1"
          indice="اختر فقط العناصر العلمية الصحيحة المرتبطة بالوثيقة وتجاهل العبارة الدخيلة."
        />

        <div className="space-y-2">
          {profil.q1Elements.map((el) => {
            const actif = Boolean(cochesQ1[el.id]);
            let cls = actif
              ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink)]';
            if (q1Valide) {
              if (el.obligatoire && actif)
                cls = 'border-emerald-500 bg-emerald-500/15 text-[var(--studio-ink)]';
              else if (el.obligatoire && !actif)
                cls = 'border-amber-500/70 bg-amber-500/12 text-[var(--studio-ink)]';
              else if (!el.obligatoire && actif)
                cls = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
            }
            return (
              <button
                key={el.id}
                type="button"
                data-testid={`ex1-q1-chip-${el.id}`}
                disabled={q1Valide}
                onClick={() => setCochesQ1((prev) => ({ ...prev, [el.id]: !prev[el.id] }))}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs font-bold leading-relaxed transition ${cls}`}
              >
                <span>
                  <ScientificText text={el.label} />
                </span>
                <span className="shrink-0 text-[11px] font-black">
                  {q1Valide ? (el.obligatoire ? '✓ واجب' : '✕ دخيل') : actif ? '✓' : '○'}
                </span>
              </button>
            );
          })}
        </div>

        {!q1Valide ? (
          <button
            type="button"
            data-testid="btn-ex1-q1-validate"
            onClick={validerQ1}
            className="studio-cta-primary w-full text-sm"
          >
            تحقّق من اختيارك ←
          </button>
        ) : (
          <div className="space-y-2.5">
            <p
              role="status"
              className={`rounded-xl border px-3 py-2 text-xs font-bold leading-relaxed ${
                q1ScoreOk
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                  : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
              }`}
            >
              {q1ScoreOk ? '✓ ممتاز! استرجاع دقيق ومكتمل.' : profil.q1Explication}
            </p>
            <button
              type="button"
              data-testid="btn-ex1-to-q2"
              onClick={() => {
                sonClic();
                setEtape('q2');
              }}
              className="studio-cta-primary w-full text-sm"
            >
              <span>التالي · النصّ العلمي</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  if (etape === 'q2' && blocCourant) {
    const estBon = choixBlocActif === blocCourant.bonneIndex;
    return (
      <section data-testid="ex1-q2-builder" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · النصّ العلمي (
            <BdiLtr>{`${nb(blocIdx + 1)}/${nb(profil.q2Blocs.length)}`}</BdiLtr>)
          </span>
          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">3.5 ن</span>
        </div>

        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          {blocCourant.label}
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex1-q2"
          indice="اختر الصياغة العلمية المرتّبة التي تحتوي على الكلمات المفتاحية دون حشو."
        />

        <div className="space-y-2" data-testid={`ex1-bloc-${blocCourant.id}`}>
          {ordonnerDeterministe(blocCourant.options, `${profil.uniteId}:${blocCourant.id}`).map(
            ({ item: opt, originalIdx: idx }) => {
              const sel = choixBlocActif === idx;
              const bon = idx === blocCourant.bonneIndex;
              let st =
                'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
              if (choixBlocActif !== null) {
                if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                else if (sel) st = 'border-rose-500/75 bg-rose-500/12 text-[var(--studio-ink)]';
                else st = 'border-[var(--studio-border)] opacity-60';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`ex1-bloc-${blocCourant.id}-opt-${idx}`}
                  disabled={choixBlocActif !== null}
                  onClick={() => choisirOptionBloc(idx)}
                  className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                >
                  <ScientificText text={opt} />
                </button>
              );
            },
          )}
        </div>

        {choixBlocActif !== null && (
          <div className="space-y-2.5">
            <p
              role="status"
              className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                estBon
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                  : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
              }`}
            >
              {estBon
                ? '✓ اختيار دقيق — يحترم بنية النصّ العلمي.'
                : 'الإجابة المظلّلة بالأخضر هي الصياغة المطلوبة في سلّم الباك.'}
            </p>
            <button
              type="button"
              data-testid="btn-ex1-next-bloc"
              onClick={passerBlocSuivant}
              className="studio-cta-primary w-full text-sm"
            >
              <span>
                {blocIdx + 1 < profil.q2Blocs.length ? 'الفقرة التالية' : 'اعرض النصّ النموذجي'}
              </span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      data-testid="ex1-model-text-highlighted"
      className="studio-card space-y-3 border-emerald-500/40 p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-black text-[var(--studio-emerald)]">
          النصّ النموذجي (الكلمات المفتاحية بالأخضر)
        </p>
        <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
          {nb(profil.motsCles025.length)} كلمات
        </span>
      </div>
      <p className="text-xs leading-loose text-[var(--studio-ink)] sm:text-[13px]">
        <TexteAvecMotsCles texte={profil.texteModele} motsCles={profil.motsCles025} />
      </p>
      <button
        type="button"
        data-testid="btn-ex1-to-correction"
        onClick={onOuvrirCorrection}
        className="studio-cta-primary w-full text-sm"
      >
        <span>صحّح إجابتك بالـ 0.25 ن</span>
        <span aria-hidden="true">←</span>
      </button>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// التمرين الثاني (7 ن) — بطاقة واحدة في كلّ شاشة: معالم الوثيقة → التحليل → الاستنتاج → الربط
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx2({
  profil,
  onErreur,
  onOuvrirCorrection,
}: {
  profil: ProfilEx2Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onOuvrirCorrection: () => void;
}) {
  const [etape, setEtape] = useState<'reperes' | 'analyse' | 'deduction' | 'liaison'>('reperes');
  const [repereActif, setRepereActif] = useState<1 | 2 | 3>(1);
  const [choixAnalyse, setChoixAnalyse] = useState<string | null>(null);
  const [alerteExplication, setAlerteExplication] = useState<string | null>(null);
  const [choixDeduction, setChoixDeduction] = useState<number | null>(null);
  const [choixLiaison, setChoixLiaison] = useState<number | null>(null);

  const repereCourant = profil.reperes.find((r) => r.numero === repereActif) ?? profil.reperes[0];
  const analyseReussie =
    choixAnalyse !== null &&
    Boolean(profil.analyseOptions.find((o) => o.id === choixAnalyse)?.estAnalyse);

  function choisirAnalyse(opt: ProfilEx2Boussole['analyseOptions'][number]) {
    if (analyseReussie) return;
    setChoixAnalyse(opt.id);
    if (opt.estAnalyse) {
      sonJuste();
      setAlerteExplication(null);
    } else {
      sonFaux();
      setAlerteExplication(opt.feedback);
      const opts = profil.analyseOptions.map((o) => o.texte) as [string, string, string];
      const bonIdx = Math.max(0, profil.analyseOptions.findIndex((o) => o.estAnalyse)) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: 'ex2-analyse-vs-explication',
        competence: 'documents',
        titre: opt.estPiegeExplication
          ? 'خلط بين التحليل والتفسير (0.50 ن)'
          : 'قراءة ناقصة للوثيقة',
        detail: opt.feedback,
        piege: opt.texte,
        questionReessai: profil.analyseQuestion,
        choixReessai: opts,
        bonneReponseIndex: bonIdx,
      });
    }
  }

  function choisirDeduction(idx: number) {
    if (choixDeduction !== null) return;
    setChoixDeduction(idx);
    if (idx === profil.bonneDeductionIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex2-deduction',
        competence: 'documents',
        titre: 'الاستنتاج الجزئي للوثيقة',
        detail: 'الاستنتاج يترجم الدلالة المباشرة للتحليل دون مبالغة.',
        piege: profil.deductionOptions[profil.bonneDeductionIndex],
        questionReessai: profil.deductionQuestion,
        choixReessai: profil.deductionOptions,
        bonneReponseIndex: profil.bonneDeductionIndex,
      });
    }
  }

  function choisirLiaison(idx: number) {
    if (choixLiaison !== null) return;
    setChoixLiaison(idx);
    if (idx === profil.bonneLiaisonIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex2-liaison',
        competence: 'consigne',
        titre: 'سلسلة الربط (الشكل أ + الشكل ب)',
        detail: 'اربط استنتاج الشكل (أ) باستنتاج الشكل (ب) للإجابة المباشرة.',
        piege: profil.liaisonOptions[profil.bonneLiaisonIndex],
        questionReessai: profil.liaisonPrompt,
        choixReessai: profil.liaisonOptions,
        bonneReponseIndex: profil.bonneLiaisonIndex,
      });
    }
  }

  if (etape === 'reperes') {
    return (
      <section data-testid="ex2-loupe-card" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · قراءة المعالم
          </span>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">1 · 2 · 3</span>
        </div>

        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          تفقّد المناطق الحرجة في الوثيقة
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex2-reperes"
          indice="اضغط على المعلم 1 ثمّ 2 ثمّ 3 لملاحظة تغيّر القيم قبل البدء بالتحليل."
        />

        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="معالم الوثيقة الحرجة">
          {profil.reperes.map((r) => {
            const actif = r.numero === repereActif;
            return (
              <button
                key={r.numero}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`ex2-marker-${r.numero}`}
                onClick={() => {
                  sonClic();
                  setRepereActif(r.numero);
                }}
                className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition ${
                  actif
                    ? 'border-emerald-500 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink-muted)]'
                }`}
              >
                <span className="tnum grid h-6 w-6 place-items-center rounded-full bg-[var(--studio-emerald)] text-[11px] font-black text-white">
                  {nb(r.numero)}
                </span>
                <span className="mt-1 line-clamp-1 text-[10.5px] font-extrabold">{r.titre}</span>
              </button>
            );
          })}
        </div>

        <div
          data-testid="ex2-marker-detail"
          className="rounded-xl border border-emerald-500/30 bg-[var(--studio-surface-muted)]/55 p-3 text-xs"
        >
          <p className="font-black text-[var(--studio-emerald)]">
            المعلم {nb(repereCourant.numero)} · {repereCourant.zone}
          </p>
          <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={repereCourant.observation} />
          </p>
        </div>

        <button
          type="button"
          data-testid="btn-ex2-next-analyse"
          onClick={() => {
            sonClic();
            setEtape('analyse');
          }}
          className="studio-cta-primary w-full text-sm"
        >
          <span>التالي · التحليل</span>
          <span aria-hidden="true">←</span>
        </button>
      </section>
    );
  }

  if (etape === 'analyse') {
    return (
      <section data-testid="ex2-analyse-guard" className="studio-card space-y-3 p-4 sm:p-5">
        <span className="text-[11px] font-black text-[var(--studio-emerald)]">
          الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · التحليل
        </span>
        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          <ScientificText text={profil.analyseQuestion} />
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex2-analyse"
          indice="اختر الجملة التي تذكر القيم والأرقام فقط، وتجنّب أيّ جملة تشرح السبب (لأنّ / يعود إلى)."
        />

        <div className="space-y-2">
          {ordonnerDeterministe(profil.analyseOptions, `${profil.uniteId}:ex2:analyse`).map(
            ({ item: opt }) => {
              const sel = choixAnalyse === opt.id;
              let st =
                'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
              if (sel && opt.estAnalyse)
                st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (sel && !opt.estAnalyse)
                st = 'border-rose-500 bg-rose-500/15 text-[var(--studio-ink)]';
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`ex2-analyse-opt-${opt.id}`}
                  onClick={() => choisirAnalyse(opt)}
                  className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                >
                  <ScientificText text={opt.texte} />
                </button>
              );
            },
          )}
        </div>

        {alerteExplication && (
          <p
            role="alert"
            data-testid="ex2-explication-trap-alert"
            className="rounded-xl border border-rose-500/50 bg-rose-500/12 p-3 text-xs font-bold leading-relaxed text-rose-500 dark:text-rose-300"
          >
            <ScientificText text={alerteExplication} />
          </p>
        )}

        {analyseReussie && (
          <button
            type="button"
            data-testid="btn-ex2-to-deduction"
            onClick={() => {
              sonClic();
              setEtape('deduction');
            }}
            className="studio-cta-primary w-full text-sm"
          >
            <span>✓ تحليل سليم · انتقل للاستنتاج</span>
            <span aria-hidden="true">←</span>
          </button>
        )}
      </section>
    );
  }

  if (etape === 'deduction') {
    return (
      <section data-testid="ex2-deduction-card" className="studio-card space-y-3 p-4 sm:p-5">
        <span className="text-[11px] font-black text-[var(--studio-emerald)]">
          الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · الاستنتاج
        </span>
        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          <ScientificText text={profil.deductionQuestion} />
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex2-deduction"
          indice="اختر الخلاصة المباشرة التي تثبتها الوثيقة في جملة واحدة دون إعادة الأرقام."
        />

        <div className="space-y-2">
          {profil.deductionOptions.map((opt, idx) => {
            const sel = choixDeduction === idx;
            const bon = idx === profil.bonneDeductionIndex;
            let st =
              'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
            if (choixDeduction !== null) {
              if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
              else st = 'opacity-60 border-[var(--studio-border)]';
            }
            return (
              <button
                key={idx}
                type="button"
                data-testid={`ex2-deduction-opt-${idx}`}
                disabled={choixDeduction !== null}
                onClick={() => choisirDeduction(idx)}
                className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
              >
                <ScientificText text={opt} />
              </button>
            );
          })}
        </div>

        {choixDeduction !== null && (
          <button
            type="button"
            data-testid="btn-ex2-to-liaison"
            onClick={() => {
              sonClic();
              setEtape('liaison');
            }}
            className="studio-cta-primary w-full text-sm"
          >
            <span>التالي · الربط النهائي</span>
            <span aria-hidden="true">←</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section data-testid="ex2-liaison-card" className="studio-card space-y-3 p-4 sm:p-5">
      <span className="text-[11px] font-black text-[var(--studio-emerald)]">
        الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · الربط النهائي
      </span>
      <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
        <ScientificText text={profil.liaisonPrompt} />
      </h3>

      <IndiceDepartChip
        testId="btn-hint-ex2-liaison"
        indice="اجمع بين نتيجة الشكل (أ) ونتيجة الشكل (ب) في علاقة سبب ونتيجة واحدة."
      />

      <div className="space-y-2">
        {profil.liaisonOptions.map((opt, idx) => {
          const sel = choixLiaison === idx;
          const bon = idx === profil.bonneLiaisonIndex;
          let st =
            'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
          if (choixLiaison !== null) {
            if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
            else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
            else st = 'opacity-60 border-[var(--studio-border)]';
          }
          return (
            <button
              key={idx}
              type="button"
              data-testid={`ex2-liaison-opt-${idx}`}
              disabled={choixLiaison !== null}
              onClick={() => choisirLiaison(idx)}
              className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
            >
              <ScientificText text={opt} />
            </button>
          );
        })}
      </div>

      {choixLiaison !== null && (
        <button
          type="button"
          data-testid="btn-ex2-to-correction"
          onClick={onOuvrirCorrection}
          className="studio-cta-primary w-full text-sm"
        >
          <span>صحّح إجابتك بالـ 0.25 ن</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// التمرين الثالث (8 ن) — بطاقة واحدة في كلّ شاشة: الفرضية → المصادقة → خانة واحدة للتركيب
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx3({
  profil,
  onErreur,
  onOuvrirCorrection,
}: {
  profil: ProfilEx3Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onOuvrirCorrection: () => void;
}) {
  const [etape, setEtape] = useState<'hypo' | 'preuves' | 'slots'>('hypo');
  const [hypoChoix, setHypoChoix] = useState<string | null>(null);
  const [preuvesCoches, setPreuvesCoches] = useState<Record<string, boolean>>({});
  const [preuvesValidees, setPreuvesValidees] = useState(false);
  const [slotIdx, setSlotIdx] = useState(0);
  const [choixSlotActif, setChoixSlotActif] = useState<string | null>(null);

  const hypoChoisie = profil.hypotheses.find((h) => h.id === hypoChoix);
  const slotCourant = profil.syntheseSlots[slotIdx];

  function choisirHypothese(h: ProfilEx3Boussole['hypotheses'][number]) {
    setHypoChoix(h.id);
    if (h.statut === 'valide') {
      sonJuste();
    } else {
      sonFaux();
      const opts = profil.hypotheses.map((x) => x.texte) as [string, string, string];
      const bonIdx = Math.max(0, profil.hypotheses.findIndex((x) => x.statut === 'valide')) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: 'ex3-hypothese',
        competence: 'demarche',
        titre: 'اختيار الفرضية (التمرين 3)',
        detail: h.raisonOnec,
        piege: h.texte,
        questionReessai: 'أيّ فرضية وجيهة يقبلها مصحّح الباك؟',
        choixReessai: opts,
        bonneReponseIndex: bonIdx,
      });
    }
  }

  function validerPreuves() {
    sonClic();
    const ok = profil.preuves.every((p) => Boolean(preuvesCoches[p.id]) === p.estPreuveValide);
    setPreuvesValidees(true);
    if (ok) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex3-validation',
        competence: 'demarche',
        titre: 'المصادقة على الفرضية بالأدلّة',
        detail: profil.verdictValidation,
      });
    }
  }

  function choisirSlot(valeur: string) {
    if (!slotCourant || choixSlotActif !== null) return;
    setChoixSlotActif(valeur);
    if (valeur === slotCourant.bonneReponse) {
      sonJuste();
    } else {
      sonFaux();
      const bonIdx = Math.max(0, slotCourant.choix.indexOf(slotCourant.bonneReponse)) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: `ex3-slot-${slotIdx}`,
        competence: 'demarche',
        titre: `التركيب · ${slotCourant.slotLabel}`,
        detail: `الإجابة الدقيقة: ${slotCourant.bonneReponse}`,
        questionReessai: slotCourant.slotLabel,
        choixReessai: slotCourant.choix,
        bonneReponseIndex: bonIdx,
      });
    }
  }

  if (etape === 'hypo') {
    return (
      <section data-testid="ex3-hypothesis-lab" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · الفرضية
          </span>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 1</span>
        </div>

        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          اختر الفرضية الوجيهة القابلة للاختبار
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex3-hypo"
          indice="الفرضية المقبولة تفسّر الظاهرة بدقّة ولا تناقض معطيات الوثيقة 1."
        />

        <div className="space-y-2">
          {ordonnerDeterministe(profil.hypotheses, `${profil.uniteId}:ex3:hypo`).map(({ item: h }) => {
            const sel = hypoChoix === h.id;
            let st =
              'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
            if (sel && h.statut === 'valide')
              st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
            else if (sel && h.statut !== 'valide')
              st = 'border-rose-500 bg-rose-500/12 text-[var(--studio-ink)]';
            return (
              <button
                key={h.id}
                type="button"
                data-testid={`ex3-hypo-${h.id}`}
                onClick={() => choisirHypothese(h)}
                className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
              >
                <ScientificText text={h.texte} />
              </button>
            );
          })}
        </div>

        {hypoChoisie && (
          <div className="space-y-2.5">
            <p
              role="status"
              data-testid="ex3-hypo-feedback"
              className={`rounded-xl border p-3 text-xs font-bold leading-relaxed ${
                hypoChoisie.statut === 'valide'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                  : 'border-rose-500/45 bg-rose-500/10 text-rose-500 dark:text-rose-300'
              }`}
            >
              {hypoChoisie.statut === 'valide' ? '✓ ' : '✕ '}
              {hypoChoisie.raisonOnec}
            </p>
            {hypoChoisie.statut === 'valide' && (
              <button
                type="button"
                data-testid="btn-ex3-to-proofs"
                onClick={() => {
                  sonClic();
                  setEtape('preuves');
                }}
                className="studio-cta-primary w-full text-sm"
              >
                <span>التالي · المصادقة بالأدلّة</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
          </div>
        )}
      </section>
    );
  }

  if (etape === 'preuves') {
    return (
      <section data-testid="ex3-proof-verification" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · المصادقة بالأدلّة
          </span>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 2</span>
        </div>

        <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
          اختر الأدلّة التي تؤكّد الفرضية
        </h3>

        <IndiceDepartChip
          testId="btn-hint-ex3-proofs"
          indice="حدّد المعطيات التجريبية المأخوذة مباشرة من الوثيقة وتجاهل العبارة غير المثبتة."
        />

        <div className="space-y-2">
          {profil.preuves.map((p) => {
            const coche = Boolean(preuvesCoches[p.id]);
            let st = coche
              ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/45 text-[var(--studio-ink)]';
            if (preuvesValidees) {
              if (p.estPreuveValide)
                st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (coche) st = 'border-rose-500 bg-rose-500/12 text-[var(--studio-ink)]';
            }
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`ex3-proof-${p.id}`}
                disabled={preuvesValidees}
                onClick={() => setPreuvesCoches((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                className={`flex min-h-[48px] w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs transition ${st}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-black text-[var(--studio-emerald)]">{p.source}</p>
                  <p className="mt-0.5 font-bold leading-relaxed">
                    <ScientificText text={p.texte} />
                  </p>
                </div>
                <span className="mt-1 shrink-0 text-xs font-black">
                  {preuvesValidees ? (p.estPreuveValide ? '✓ دليل' : '✕ فخّ') : coche ? '✓' : '○'}
                </span>
              </button>
            );
          })}
        </div>

        {!preuvesValidees ? (
          <button
            type="button"
            data-testid="btn-ex3-validate-proofs"
            onClick={validerPreuves}
            className="studio-cta-primary w-full text-sm"
          >
            صادق على الفرضية ←
          </button>
        ) : (
          <div className="space-y-2.5">
            <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
              <ScientificText text={profil.verdictValidation} />
            </p>
            <button
              type="button"
              data-testid="btn-ex3-to-slots"
              onClick={() => {
                sonClic();
                setEtape('slots');
              }}
              className="studio-cta-primary w-full text-sm"
            >
              <span>التالي · التركيب النهائي</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section data-testid="ex3-synthesis-slots" className="studio-card space-y-3 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-black text-[var(--studio-emerald)]">
          الخطوة <BdiLtr>2</BdiLtr> من <BdiLtr>3</BdiLtr> · التركيب (
          <BdiLtr>{`${nb(slotIdx + 1)}/${nb(profil.syntheseSlots.length)}`}</BdiLtr>)
        </span>
        <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 3</span>
      </div>

      {slotCourant && (
        <>
          <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            {slotCourant.slotLabel}
          </h3>

          <IndiceDepartChip
            testId="btn-hint-ex3-slot"
            indice="تتبّع تسلسل السبب ← الآلية ← النتيجة لاختيار العبارة الدقيقة لهذه الخانة."
          />

          <div className="space-y-2">
            {slotCourant.choix.map((c, cIdx) => {
              const sel = choixSlotActif === c;
              const bon = c === slotCourant.bonneReponse;
              let st =
                'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
              if (choixSlotActif !== null) {
                if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                else if (sel) st = 'border-rose-500/75 bg-rose-500/12 text-[var(--studio-ink)]';
                else st = 'border-[var(--studio-border)] opacity-60';
              }
              return (
                <button
                  key={cIdx}
                  type="button"
                  data-testid={`ex3-slot-${slotIdx}-opt-${cIdx}`}
                  disabled={choixSlotActif !== null}
                  onClick={() => choisirSlot(c)}
                  className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                >
                  <ScientificText text={c} />
                </button>
              );
            })}
          </div>

          {choixSlotActif !== null && (
            <button
              type="button"
              data-testid="btn-ex3-next-slot"
              onClick={() => {
                sonClic();
                if (slotIdx + 1 < profil.syntheseSlots.length) {
                  setSlotIdx((i) => i + 1);
                  setChoixSlotActif(null);
                } else {
                  onOuvrirCorrection();
                }
              }}
              className="studio-cta-primary w-full text-sm"
            >
              <span>
                {slotIdx + 1 < profil.syntheseSlots.length
                  ? 'الخانة التالية'
                  : 'صحّح إجابتك بالـ 0.25 ن'}
              </span>
              <span aria-hidden="true">←</span>
            </button>
          )}
        </>
      )}
    </section>
  );
}
