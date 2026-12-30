// محرّك الباك الشامل المضادّ للغشّ (المواضيع الـ 8 المنشورة: 2023–2026) — بطاقة واحدة نشطة في كلّ شاشة.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { obtenirRappelCours20s } from '../../data/bac/boussoleEngine';
import type { Grille025Exercice } from '../../data/bac/microTachesBac';
import type { ExerciceOfficiel, SujetOfficiel } from '../../data/sujetsOfficiels';
import { nb } from '../../utils/dates';
import {
  cloreErreursParRemediation,
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from '../../utils/errorLog';
import {
  calculerScoreGrilleAntitriche,
  evaluerQuestionAntitriche,
  type ScoreCritereAuto,
} from '../../utils/scoreAntitricheBac';
import { sonClic } from '../../utils/son';
import type { Etat } from '../../types';
import {
  reparationBilanEpisodeBac,
  type CibleBoussole,
} from '../../utils/invitationMoustakchif';
import { buildSupportReportUrl } from '../../config/support';
import { getSupportCode, trackTelemetryEvent } from '../../utils/telemetry';
import { BdiLtr, ScientificText } from '../BdiLtr';
import BandeauBoussole from '../BandeauBoussole';
import GrilleCorrection025 from './GrilleCorrection025';
import CauseEffectMatrix from './ateliers/CauseEffectMatrix';
import ClozeBankGlobal from './ateliers/ClozeBankGlobal';
import HypothesisBuilder from './ateliers/HypothesisBuilder';
import PlanSchemaBuilder from './ateliers/PlanSchemaBuilder';
import type {
  ErreurGestePayload,
  ExerciceBacUniversel,
  ResultatAtelier,
} from './ateliers/types';
import GesteOrdonner from './gestes/GesteOrdonner';
import GesteTrier from './gestes/GesteTrier';

interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  spec: ExerciceBacUniversel;
  grille025: Grille025Exercice;
  onScoreAutoChange?: (payload: {
    noteObtenue: number;
    bareme: number;
    plein: number;
    totalCriteres: number;
    parQuestion: Record<string, { obtenu: number; max: number }>;
  }) => void;
  declencheurCorrection?: number;
  declencheurRappelCours?: number;
  onEtapeChange?: (etapeIdx: number) => void;
  nomEpisode?: string;
  onExerciceSuivant?: () => void;
  onTerminerAujourdhui?: () => void;
  onReparerCibleBoussole?: (cible: CibleBoussole) => void;
  etat?: Etat;
}

type SousPhase = 'atelier' | 'pause' | 'bareme' | 'bilan';

export default function MoteurBacUniversel({
  sujet,
  exercice,
  spec,
  grille025,
  onScoreAutoChange,
  declencheurCorrection = 0,
  declencheurRappelCours = 0,
  onEtapeChange,
  nomEpisode,
  onExerciceSuivant,
  onTerminerAujourdhui,
  onReparerCibleBoussole,
  etat,
}: Props) {
  const rappel20s = useMemo(() => obtenirRappelCours20s(spec.uniteId), [spec.uniteId]);

  const [qIdx, setQIdx] = useState(0);
  const [aIdx, setAIdx] = useState(0);
  const [sousPhase, setSousPhase] = useState<SousPhase>('atelier');
  const [indiceOuvert, setIndiceOuvert] = useState(false);
  const [tiroirCoursOuvert, setTiroirCoursOuvert] = useState(false);
  const [scoresAuto, setScoresAuto] = useState<Record<string, ScoreCritereAuto>>({});
  const scoresAutoRef = useRef<Record<string, ScoreCritereAuto>>({});
  const essaisQuestionRef = useRef<number[]>([]);

  const question = spec.questions[qIdx] ?? spec.questions[0];
  const atelier = question.ateliers[aIdx];
  const estDerniereQuestion = qIdx >= spec.questions.length - 1;

  // إعادة التهيئة عند تبديل الموضوع أو التمرين
  useEffect(() => {
    setQIdx(0);
    setAIdx(0);
    setSousPhase('atelier');
    setIndiceOuvert(false);
    setTiroirCoursOuvert(false);
    scoresAutoRef.current = {};
    setScoresAuto({});
    essaisQuestionRef.current = [];
    onEtapeChange?.(1);
  }, [sujet.id, exercice.numero]);

  // إغلاق التلميح والعودة للأعلى عند تبديل البطاقة
  useEffect(() => {
    setIndiceOuvert(false);
    const mainEl = document.querySelector('[data-testid="moteur-bac-universel"]')?.closest('main');
    if (mainEl) mainEl.scrollTop = 0;
  }, [qIdx, aIdx, sousPhase]);

  useEffect(() => {
    if (declencheurCorrection <= 0) return;
    setSousPhase('bilan');
    onEtapeChange?.(3);
  }, [declencheurCorrection]);

  useEffect(() => {
    if (declencheurRappelCours <= 0) return;
    setTiroirCoursOuvert(true);
  }, [declencheurRappelCours]);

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
      sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
      sujetId: sujet.id,
      subjectId: sujet.id,
      exoNum: exercice.numero,
      exerciseId: `e${exercice.numero}`,
      questionId: question.id,
      titre: payload.titre,
      detail: payload.detail,
      piege: payload.piege,
    });
  }

  function enregistrerScoreQuestion(essaisCumules: number[]) {
    const qGrille = grilleQuestionCourante?.sections[0]?.questions[0];
    if (!qGrille) return;

    const bilanQ = evaluerQuestionAntitriche(qGrille.cle, qGrille.criteres, essaisCumules);
    const compQuestion: CompetenceONEC =
      question.ateliers[0]?.competence ??
      (exercice.numero === 1 ? 'texte' : exercice.numero === 2 ? 'documents' : 'demarche');

    // تسجيل تلقائي في kunz_error_log_v1 لكلّ معيار استغرق 3 محاولات أو أكثر (0%)
    for (const crit of qGrille.criteres) {
      const sc = bilanQ.criteres[crit.id];
      if (sc && sc.essais >= 3) {
        enregistrerErreurBoucle({
          id: `bac-auto:${crit.id}`,
          uniteId: spec.uniteId,
          competence: compQuestion,
          sourceType: 'bac',
          sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
          sujetId: sujet.id,
          subjectId: sujet.id,
          exoNum: exercice.numero,
          exerciseId: `e${exercice.numero}`,
          questionId: question.id,
          titre: `${question.label} · معيار ضائع (${crit.points} ن)`,
          detail: crit.texte,
          piege: qGrille.piege,
        });
      }
    }

    const next = { ...scoresAutoRef.current, ...bilanQ.criteres };
    scoresAutoRef.current = next;
    setScoresAuto(next);

    const bilanEx = calculerScoreGrilleAntitriche(grille025, next);
    const totalCriteres = grille025.sections.reduce(
      (acc, sec) => acc + sec.questions.reduce((a, q) => a + q.criteres.length, 0),
      0,
    );
    const plein = Object.values(bilanEx.parQuestion).reduce((acc, item) => acc + item.plein, 0);
    const maxQuestion = qGrille.criteres.reduce((acc, c) => acc + c.points, 0);
    const obtenuQuestion = Object.values(bilanQ.criteres).reduce((acc, c) => acc + c.pointsObtenus, 0);
    const scorePctQuestion = maxQuestion > 0 ? Math.round((obtenuQuestion / maxQuestion) * 100) : 0;
    const attemptsQuestion = essaisCumules.length > 0 ? Math.max(1, ...essaisCumules) : 1;
    if (scorePctQuestion >= 80) {
      cloreErreursParRemediation({
        sourceId: `${sujet.id}:e${exercice.numero}:${question.id}`,
        uniteId: spec.uniteId,
        competence: compQuestion,
        sourceType: 'bac',
      });
    }
    const scorePctEx =
      bilanEx.bareme > 0 ? Math.round((bilanEx.noteObtenue / bilanEx.bareme) * 100) : 0;
    if (estDerniereQuestion && scorePctEx >= 80) {
      cloreErreursParRemediation({
        sourcePrefix: `${sujet.id}:e${exercice.numero}`,
        uniteId: spec.uniteId,
        sourceType: 'bac',
      });
    }
    trackTelemetryEvent('bac_answer', {
      sujetId: sujet.id,
      exercice: exercice.numero,
      questionId: question.id,
      atelier: question.ateliers[0]?.kind ?? 'atelier',
      scorePct: scorePctQuestion,
      attempts: attemptsQuestion,
      competence: compQuestion,
    });

    onScoreAutoChange?.({
      noteObtenue: bilanEx.noteObtenue,
      bareme: bilanEx.bareme,
      plein,
      totalCriteres,
      parQuestion: Object.fromEntries(
        Object.entries(bilanEx.parQuestion).map(([k, v]) => [k, { obtenu: v.obtenu, max: v.max }]),
      ),
    });
  }

  function avancerApresAtelier(res?: ResultatAtelier) {
    sonClic();
    const steps = res?.essaisParElement ?? [1];
    essaisQuestionRef.current = [...essaisQuestionRef.current, ...steps];

    if (aIdx + 1 < question.ateliers.length) {
      setAIdx((v) => v + 1);
      onEtapeChange?.(2);
      return;
    }

    enregistrerScoreQuestion(essaisQuestionRef.current);
    essaisQuestionRef.current = [];

    if (question.pauseMentale) {
      setSousPhase('pause');
      onEtapeChange?.(2);
      return;
    }
    setSousPhase('bareme');
    onEtapeChange?.(estDerniereQuestion ? 3 : 2);
  }

  function allerQuestionSuivante() {
    sonClic();
    if (!estDerniereQuestion) {
      setQIdx((v) => v + 1);
      setAIdx(0);
      essaisQuestionRef.current = [];
      setSousPhase('atelier');
      onEtapeChange?.(2);
    } else {
      setSousPhase('bilan');
      onEtapeChange?.(3);
    }
  }

  const totalEtapesQuestion = question.ateliers.length + 1;
  const numEtapeQuestion = sousPhase === 'atelier' ? aIdx + 1 : totalEtapesQuestion;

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
            <p className="text-[11px] font-black text-[var(--studio-emerald)]">تذكير بالدرس · 20 ثانية</p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)]">{rappel20s.titre}</h2>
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
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.condition} /></p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">2. الآلية</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.mecanisme} /></p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="font-black text-[var(--studio-emerald)]">3. النتيجة</p>
            <p className="mt-1 leading-relaxed text-[var(--studio-ink)]"><ScientificText text={rappel20s.resultat} /></p>
          </div>
        </div>

        <button type="button" onClick={() => setTiroirCoursOuvert(false)} className="studio-cta-primary mt-4 w-full text-sm">
          العودة للتمرين ←
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      data-testid="moteur-bac-universel"
      data-sujet={sujet.id}
      data-exo={exercice.numero}
      data-question={question.id}
      data-phase={sousPhase}
      className="space-y-3"
    >
      {sousPhase === 'atelier' && atelier && (
        <section
          data-testid="universel-active-card"
          aria-label={`الخطوة ${nb(numEtapeQuestion)} من ${nb(totalEtapesQuestion)}`}
          className="studio-card space-y-3 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--studio-emerald)]">
              الخطوة <BdiLtr>{nb(numEtapeQuestion)}</BdiLtr> من <BdiLtr>{nb(totalEtapesQuestion)}</BdiLtr>
            </span>
            <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px] font-black">
              <ScientificText text={question.label} />
            </span>
          </div>

          <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            <ScientificText text={atelier.titre} />
          </h2>

          <div className="space-y-1.5">
            <button
              type="button"
              data-testid="btn-hint-start"
              aria-expanded={indiceOuvert}
              onClick={() => {
                sonClic();
                setIndiceOuvert((v) => !v);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-3 py-1 text-[11.5px] font-black text-[#92400e] transition active:scale-[0.98] dark:border-amber-500/55 dark:bg-amber-950/60 dark:text-amber-200"
            >
              <span aria-hidden="true">💡</span>
              <span>من أين أبدأ؟</span>
            </button>
            {indiceOuvert && (
              <p
                role="note"
                data-testid="hint-start-body"
                className="rounded-xl border border-[#f59e0b]/60 bg-[#fef3c7]/75 px-3 py-2 text-xs font-bold leading-relaxed text-[#92400e] dark:border-amber-500/45 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <ScientificText text={atelier.indice} />
              </p>
            )}
          </div>

          {atelier.kind === 'planSchema' && (
            <PlanSchemaBuilder key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'hypothesis' && (
            <HypothesisBuilder key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'causeEffect' && (
            <CauseEffectMatrix key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'clozeGlobal' && (
            <ClozeBankGlobal key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'trier' && (
            <GesteTrier key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
          {atelier.kind === 'ordonner' && (
            <GesteOrdonner key={atelier.id} config={atelier} onErreur={capturerErreur} onTermine={avancerApresAtelier} />
          )}
        </section>
      )}

      {sousPhase === 'pause' && (
        <section data-testid="universel-pause-mentale" className="studio-card space-y-4 p-5 text-center">
          <span className="studio-brass-tag inline-block px-2.5 py-0.5 text-[11px] font-black">
            <ScientificText text={question.label} />
          </span>
          <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)]">
            ركّب الجواب في ذهنك أو على ورقتك قبل كشف الحصيلة الرسمية
          </h2>
          <button
            type="button"
            data-testid="btn-reveal-rubric-pause"
            onClick={() => {
              sonClic();
              setSousPhase('bareme');
              onEtapeChange?.(estDerniereQuestion ? 3 : 2);
            }}
            className="studio-cta-primary w-full text-sm"
          >
            <span>اكشف حصيلتك الرسمية</span>
            <span aria-hidden="true">←</span>
          </button>
        </section>
      )}

      {sousPhase === 'bareme' && grilleQuestionCourante && (
        <GrilleCorrection025
          grille={grilleQuestionCourante}
          pointsCoches={{}}
          onBasculerCritere={() => {}}
          lectureSeule
          scoresAuto={scoresAuto}
          variante="microTache"
          nomEpisode={question.label}
          libelleSuivant={estDerniereQuestion ? 'عرض حصيلة التمرين' : 'السؤال التالي'}
          onExerciceSuivant={allerQuestionSuivante}
        />
      )}

      {sousPhase === 'bilan' && (() => {
        // حساب الخطأ الأكثر كلفة في الجلسة لعرض رابط إصلاح واحد ذكي فقط في شاشة الحصيلة النهائية
        const bilanEx = calculerScoreGrilleAntitriche(grille025, scoresAuto);
        let pirePerte = -1;
        let competencePire: CompetenceONEC | 'notion_unite' =
          exercice.numero === 1 ? 'texte' : exercice.numero === 2 ? 'documents' : 'demarche';

        for (const qSpec of spec.questions) {
          const sec = grille025.sections.find((s) => s.partieIndex === qSpec.partieIndex);
          const qG = sec?.questions.find((item) => item.consigneIndex === qSpec.consigneIndex);
          if (!qG) continue;
          const qScore = bilanEx.parQuestion[qG.cle];
          if (!qScore) continue;
          const perte = qScore.max - qScore.obtenu;
          if (perte > pirePerte && perte > 0) {
            pirePerte = perte;
            const compAtelier = qSpec.ateliers[0]?.competence;
            competencePire =
              compAtelier ??
              (exercice.numero === 1 && qSpec.partieIndex === 0 ? 'notion_unite' : competencePire);
          }
        }

        const lienReparation =
          onReparerCibleBoussole && bilanEx.noteObtenue < bilanEx.bareme
            ? reparationBilanEpisodeBac({
                uniteId: spec.uniteId,
                competenceDominante: competencePire,
                noteObtenue: bilanEx.noteObtenue,
                bareme: bilanEx.bareme,
                etat,
              })
            : null;

        return (
          <div className="space-y-3">
            <GrilleCorrection025
              grille={grille025}
              pointsCoches={{}}
              onBasculerCritere={() => {}}
              lectureSeule
              scoresAuto={scoresAuto}
              variante="microTache"
              nomEpisode={nomEpisode}
              onExerciceSuivant={onExerciceSuivant}
              onTerminerAujourdhui={onTerminerAujourdhui}
            />
            {lienReparation && onReparerCibleBoussole && (
              <BandeauBoussole
                variante="bilan"
                titre={lienReparation.titre}
                libelleCta={lienReparation.libelleCta}
                cible={lienReparation.cible}
                onLancerCible={onReparerCibleBoussole}
              />
            )}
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
        );
      })()}

      {tiroirCoursModal &&
        (typeof document !== 'undefined' ? createPortal(tiroirCoursModal, document.body) : tiroirCoursModal)}
    </div>
  );
}
