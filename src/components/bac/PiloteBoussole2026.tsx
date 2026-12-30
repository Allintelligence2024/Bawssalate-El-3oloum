// محرّك البوصلة الخفيف للموضوع الرائد 2026-1 فقط (3 حركات: فرز · ترتيب · إكمال + توقّف ذهني + سلّم 0.25 ن).
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { obtenirRappelCours20s } from '../../data/bac/boussoleEngine';
import type { Grille025Exercice, QuestionGrille025 } from '../../data/bac/microTachesBac';
import { PILOTE_2026_1 } from '../../data/bac/pilote2026s1';
import type { ExerciceOfficiel, SujetOfficiel } from '../../data/sujetsOfficiels';
import { nb } from '../../utils/dates';
import {
  cloreErreursParRemediation,
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from '../../utils/errorLog';
import { buildSupportReportUrl } from '../../config/support';
import { getSupportCode, trackTelemetryEvent } from '../../utils/telemetry';
import { sonClic } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import GrilleCorrection025 from './GrilleCorrection025';
import GesteCompleter from './gestes/GesteCompleter';
import GesteOrdonner from './gestes/GesteOrdonner';
import GesteTrier from './gestes/GesteTrier';
import type { ErreurGestePayload } from './gestes/types';

interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  grille025: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  onBasculerCritere: (critereId: string) => void;
  onCocherQuestionComplete?: (question: QuestionGrille025, toutCocher: boolean) => void;
  onEnregistrerManques?: (question: QuestionGrille025) => void;
  declencheurCorrection?: number;
  declencheurRappelCours?: number;
  onEtapeChange?: (etapeIdx: number) => void;
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
}

type SousPhase = 'geste' | 'pause' | 'bareme' | 'bilan';

export default function PiloteBoussole2026({
  sujet,
  exercice,
  grille025,
  pointsCoches,
  onBasculerCritere,
  onCocherQuestionComplete,
  onEnregistrerManques,
  declencheurCorrection = 0,
  declencheurRappelCours = 0,
  onEtapeChange,
  nomEpisode,
  onExerciceSuivant,
  onTerminerAujourdhui,
}: Props) {
  const spec = PILOTE_2026_1[exercice.numero];
  const rappel20s = useMemo(() => obtenirRappelCours20s(spec.uniteId), [spec.uniteId]);

  const [qIdx, setQIdx] = useState(0);
  const [gIdx, setGIdx] = useState(0);
  const [sousPhase, setSousPhase] = useState<SousPhase>('geste');
  const [indiceOuvert, setIndiceOuvert] = useState(false);
  const [tiroirCoursOuvert, setTiroirCoursOuvert] = useState(false);

  const question = spec.questions[qIdx] ?? spec.questions[0];
  const geste = question.gestes[gIdx];
  const estDerniereQuestion = qIdx >= spec.questions.length - 1;

  // إعادة التهيئة عند تبديل التمرين
  useEffect(() => {
    setQIdx(0);
    setGIdx(0);
    setSousPhase('geste');
    setIndiceOuvert(false);
    setTiroirCoursOuvert(false);
    onEtapeChange?.(1);
  }, [sujet.id, exercice.numero]);

  // إغلاق التلميح وإرجاع التمرير للأعلى تلقائيًا عند الانتقال لبطاقة جديدة
  useEffect(() => {
    setIndiceOuvert(false);
    const mainEl = document.querySelector('[data-testid="pilote-boussole-2026"]')?.closest('main');
    if (mainEl) mainEl.scrollTop = 0;
  }, [qIdx, gIdx, sousPhase]);

  // الاستجابة لـ «تخطّ إلى التصحيح» من قائمة الخيارات
  useEffect(() => {
    if (declencheurCorrection <= 0) return;
    setSousPhase('bilan');
    onEtapeChange?.(3);
  }, [declencheurCorrection]);

  // الاستجابة لـ «تذكير بالدرس» من قائمة الخيارات
  useEffect(() => {
    if (declencheurRappelCours <= 0) return;
    setTiroirCoursOuvert(true);
  }, [declencheurRappelCours]);

  // استخراج شبكة السؤال الحالي فقط لمرحلة «سلّم 0.25 ن» بعد كلّ سؤال
  const grilleQuestionCourante = useMemo<Grille025Exercice | null>(() => {
    const sec = grille025.sections.find((s) => s.partieIndex === question.partieIndex);
    const q = sec?.questions.find((item) => item.consigneIndex === question.consigneIndex);
    if (!sec || !q) return null;
    return {
      sujetId: grille025.sujetId,
      exerciceNumero: grille025.exerciceNumero,
      bareme: q.pointsMax,
      sections: [{ partieIndex: sec.partieIndex, titre: sec.titre, questions: [q] }],
    };
  }, [grille025, question.partieIndex, question.consigneIndex]);

  function capturerErreur(payload: ErreurGestePayload) {
    enregistrerErreurBoucle({
      id: `bac:${sujet.id}:e${exercice.numero}:${payload.cleSuffixe}`,
      uniteId: spec.uniteId,
      competence: payload.competence,
      sourceType: 'bac',
      sourceId: `${sujet.id}:e${exercice.numero}`,
      sujetId: sujet.id,
      exoNum: exercice.numero,
      titre: payload.titre,
      detail: payload.detail,
      piege: payload.piege,
    });
  }

  function avancerApresGeste() {
    sonClic();
    if (gIdx + 1 < question.gestes.length) {
      setGIdx((v) => v + 1);
      onEtapeChange?.(2);
      return;
    }
    if (question.pauseMentale) {
      setSousPhase('pause');
      onEtapeChange?.(2);
      return;
    }
    setSousPhase('bareme');
    onEtapeChange?.(estDerniereQuestion ? 3 : 2);
  }

  function ouvrirBaremeQuestion() {
    sonClic();
    setSousPhase('bareme');
    onEtapeChange?.(estDerniereQuestion ? 3 : 2);
  }

  function enregistrerManquesAuto(grilleCible: Grille025Exercice | null) {
    if (!onEnregistrerManques || !grilleCible) return;
    for (const sec of grilleCible.sections) {
      for (const q of sec.questions) {
        const aManque = q.criteres.some((crit, idx) => {
          const legacyCle = `${q.cle}-pt-${idx}`;
          return !pointsCoches[crit.id] && !pointsCoches[legacyCle];
        });
        if (aManque) onEnregistrerManques(q);
      }
    }
  }

  function allerQuestionSuivante() {
    sonClic();
    enregistrerManquesAuto(grilleQuestionCourante);
    const qG = grilleQuestionCourante?.sections[0]?.questions[0];
    if (qG) {
      const totalPts = qG.criteres.reduce((a, c) => a + c.points, 0);
      const obtenuPts = qG.criteres.reduce((a, c, idx) => {
        const legacyCle = `${qG.cle}-pt-${idx}`;
        return a + (pointsCoches[c.id] || pointsCoches[legacyCle] ? c.points : 0);
      }, 0);
      const scorePct = totalPts > 0 ? Math.round((obtenuPts / totalPts) * 100) : 0;
      const compQ: CompetenceONEC =
        exercice.numero === 1 ? 'texte' : exercice.numero === 2 ? 'documents' : 'demarche';
      trackTelemetryEvent('bac_answer', {
        sujetId: sujet.id,
        exercice: exercice.numero,
        questionId: question.id,
        atelier: question.gestes[0]?.kind ?? 'geste',
        scorePct,
        attempts: 1,
        competence: compQ,
      });
      if (scorePct >= 80) {
        cloreErreursParRemediation({
          sourceId: `${sujet.id}:e${exercice.numero}`,
          uniteId: spec.uniteId,
          competence: compQ,
          sourceType: 'bac',
        });
      }
    }
    if (!estDerniereQuestion) {
      setQIdx((v) => v + 1);
      setGIdx(0);
      setSousPhase('geste');
      onEtapeChange?.(2);
    } else {
      setSousPhase('bilan');
      onEtapeChange?.(3);
    }
  }

  function quitterBilanVersSuivant() {
    enregistrerManquesAuto(grille025);
    onExerciceSuivant?.();
  }

  function quitterBilanAujourdhui() {
    enregistrerManquesAuto(grille025);
    onTerminerAujourdhui?.();
  }

  // حساب الخطوات الكلّية للسؤال الحالي (الحركات + سلّم 0.25 ن) بصياغة طبيعية
  const totalEtapesQuestion = question.gestes.length + 1;
  const numEtapeQuestion = sousPhase === 'geste' ? gIdx + 1 : totalEtapesQuestion;

  const tiroirCoursModal = tiroirCoursOuvert ? (
    <div
      data-testid="drawer-bridge-cours-20s"
      role="dialog"
      aria-modal="true"
      aria-label="تذكير سريع من الدرس"
      dir="rtl"
      className="studio-modal-backdrop fixed inset-0 z-[var(--z-challenge)] flex items-end justify-center p-0 sm:items-center sm:p-4"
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
      data-testid="pilote-boussole-2026"
      data-pilote-exo={exercice.numero}
      data-pilote-question={question.id}
      data-pilote-phase={sousPhase}
      className="space-y-3"
    >
      {/* ═══ بطاقة نشطة واحدة: حركة تفاعلية (فرز · ترتيب · إكمال) ═══ */}
      {sousPhase === 'geste' && geste && (
        <section
          data-testid="pilote-active-card"
          aria-label={`الخطوة ${nb(numEtapeQuestion)} من ${nb(totalEtapesQuestion)}`}
          className="studio-card space-y-3 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--studio-emerald)]">
              الخطوة <BdiLtr>{nb(numEtapeQuestion)}</BdiLtr> من{' '}
              <BdiLtr>{nb(totalEtapesQuestion)}</BdiLtr>
            </span>
            <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px] font-black">
              {question.label}
            </span>
          </div>

          <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            <ScientificText text={geste.titre} />
          </h2>

          {/* تلميح غير مباشر من جملة واحدة */}
          <div className="space-y-1.5">
            <button
              type="button"
              data-testid="btn-hint-start"
              aria-expanded={indiceOuvert}
              onClick={() => {
                sonClic();
                setIndiceOuvert((v) => !v);
              }}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11.5px] font-extrabold transition active:scale-[0.98] ${
                indiceOuvert
                  ? 'border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 text-[var(--studio-ink-muted)] hover:border-emerald-500/45 hover:text-[var(--studio-ink)]'
              }`}
            >
              <span aria-hidden="true">💡</span>
              <span>من أين أبدأ؟</span>
            </button>
            {indiceOuvert && (
              <p
                role="note"
                data-testid="hint-start-body"
                className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]"
              >
                <ScientificText text={geste.indice} />
              </p>
            )}
          </div>

          {geste.kind === 'trier' && (
            <GesteTrier
              key={geste.id}
              config={geste}
              onErreur={capturerErreur}
              onTermine={avancerApresGeste}
            />
          )}
          {geste.kind === 'ordonner' && (
            <GesteOrdonner
              key={geste.id}
              config={geste}
              onErreur={capturerErreur}
              onTermine={avancerApresGeste}
            />
          )}
          {geste.kind === 'completer' && (
            <GesteCompleter
              key={geste.id}
              config={geste}
              onErreur={capturerErreur}
              onTermine={avancerApresGeste}
            />
          )}
        </section>
      )}

      {/* ═══ بطاقة التوقّف الذهني الاختيارية للأسئلة الثقيلة (>= 2 ن) ═══ */}
      {sousPhase === 'pause' && (
        <section
          data-testid="pilote-pause-mentale"
          className="studio-card space-y-4 p-5 text-center"
        >
          <span className="studio-brass-tag inline-block px-2.5 py-0.5 text-[11px] font-black">
            {question.label}
          </span>
          <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)]">
            ركّب الجواب في ذهنك أو على ورقتك قبل كشف السلّم
          </h2>
          <button
            type="button"
            data-testid="btn-reveal-rubric-pause"
            onClick={ouvrirBaremeQuestion}
            className="studio-cta-primary w-full text-sm"
          >
            <span>اكشف السلّم</span>
            <span aria-hidden="true">←</span>
          </button>
        </section>
      )}

      {/* ═══ سلّم 0.25 ن للسؤال الحالي ═══ */}
      {sousPhase === 'bareme' && grilleQuestionCourante && (
        <GrilleCorrection025
          grille={grilleQuestionCourante}
          pointsCoches={pointsCoches}
          onBasculerCritere={onBasculerCritere}
          onCocherQuestionComplete={onCocherQuestionComplete}
          onEnregistrerManques={onEnregistrerManques}
          variante="microTache"
          nomEpisode={question.label}
          libelleSuivant={estDerniereQuestion ? 'عرض حصيلة التمرين' : 'السؤال التالي'}
          onExerciceSuivant={allerQuestionSuivante}
        />
      )}

      {/* ═══ الحصيلة الكاملة للتمرين (سلّم 0.25 ن الكامل: 5 / 7 / 8 ن) ═══ */}
      {sousPhase === 'bilan' && (
        <div className="space-y-3">
          <GrilleCorrection025
            grille={grille025}
            pointsCoches={pointsCoches}
            onBasculerCritere={onBasculerCritere}
            onCocherQuestionComplete={onCocherQuestionComplete}
            onEnregistrerManques={onEnregistrerManques}
            variante="microTache"
            nomEpisode={nomEpisode}
            onExerciceSuivant={onExerciceSuivant ? quitterBilanVersSuivant : undefined}
            onTerminerAujourdhui={onTerminerAujourdhui ? quitterBilanAujourdhui : undefined}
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
