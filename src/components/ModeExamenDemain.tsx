// src/components/ModeExamenDemain.tsx
// وضع الإنقاذ «عندي فرض / اختبار قريبًا (خطّة 25 دقيقة جراحية)»:
// 4 خطوات موقّتة ومثبّتة في التخزين المحلّي:
//   1) الملخّص الصوتي للوحدة (3 د · يعمل في الخلفية عبر المشغّل الصوتي العام)
//   2) 5 فخاخ قاتلة للوحدة (6 د)
//   3) وثائق ومنحنيات SVG مرسومة للاستدلال (8 د)
//   4) هيكل النص العلمي السريع + ورقة نجاة الصباح + بطاقة انتصار قابلة للمشاركة (8 د)

import { useEffect, useMemo, useRef, useState } from 'react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import {
  CheckCircle2,
  Flame,
  Headphones,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { UNITES } from '../data/programme';
import { FIGURES_SUJETS, type Figure } from '../data/figuresSujets';
import type { Etat } from '../types';
import { useAudioGlobalOptional } from '../context/AudioGlobalContext';
import { formatDureeAudio, urlAudioMourchid } from '../utils/audioUrl';
import {
  analyserTexteScientifique,
  type RapportAnalyseTexte,
} from '../utils/analyseTexteScientifique';
import { nb } from '../utils/dates';
import {
  cleSessionSurvie,
  composerPlanExamenDemain,
  estimerPointsProteges,
  HORIZONS_SURVIE,
  lireProgressionSurvie,
  sauverProgressionSurvie,
  type EtapeSurvieId,
  type HorizonSurvie,
  type PlanExamenDemain,
} from '../utils/examenDemain';
import { melangerDeterministe } from '../utils/youtubeCompanion';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import { BdiLtr } from './BdiLtr';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import FigureSujet from './FigureSujet';
import { IcoRetour } from './Icones';
import SchemasUltimesSvg from './SchemasUltimesSvg';

const FIGURE_PAR_CLE: Record<string, Figure> = Object.fromEntries(
  Object.values(FIGURES_SUJETS)
    .flat()
    .map((f) => [f.cle, f]),
);

const ETAPES_SURVIE: { id: EtapeSurvieId; num: number; label: string; duree: string }[] = [
  { id: 'audio', num: 1, label: 'الصوت', duree: '3 د' },
  { id: 'pieges', num: 2, label: '5 فخاخ', duree: '6 د' },
  { id: 'documents', num: 3, label: 'الوثائق', duree: '8 د' },
  { id: 'texte', num: 4, label: 'النص العلمي', duree: '8 د' },
];

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onFermer: () => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
}

type EtapeCrunch = 'setup' | EtapeSurvieId | 'bilan';

function construireOrdres(p: PlanExamenDemain, seedVal: number): Record<string, number[]> {
  const mapOrdres: Record<string, number[]> = {};
  p.questionsPieges.forEach((q, i) => {
    mapOrdres[q.id] = melangerDeterministe(q.options.map((_, k) => k), seedVal * 11 + i);
  });
  p.questionsDocuments.forEach((q, i) => {
    mapOrdres[q.id] = melangerDeterministe(q.options.map((_, k) => k), seedVal * 17 + i);
  });
  return mapOrdres;
}

export default function ModeExamenDemain({
  etat,
  uniteInitiale,
  onFermer,
  onOuvrirReadiness,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const defaut = uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u3';
  const audioGlobal = useAudioGlobalOptional();

  const [unitesChoisies, setUnitesChoisies] = useState<string[]>([defaut]);
  const [horizon, setHorizon] = useState<HorizonSurvie>('ce_soir');
  const [etape, setEtape] = useState<EtapeCrunch>('setup');
  const [plan, setPlan] = useState<PlanExamenDemain | null>(null);
  const [ordres, setOrdres] = useState<Record<string, number[]>>({});
  const [etapesFaites, setEtapesFaites] = useState<Partial<Record<EtapeSurvieId, boolean>>>({});
  const [repPieges, setRepPieges] = useState<Record<string, number>>({});
  const [repDocs, setRepDocs] = useState<Record<string, number>>({});
  const [texte, setTexte] = useState<string>('');
  const [rapportTexte, setRapportTexte] = useState<RapportAnalyseTexte | null>(null);
  const [seed, setSeed] = useState<number>(1);
  const conteneurRef = useRef<HTMLDivElement>(null);

  const progressionSauvee = useMemo(
    () => lireProgressionSurvie(unitesChoisies),
    [unitesChoisies],
  );

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etape]);

  // حفظ تقدّم خطة الإنقاذ تلقائيًّا في التخزين المحلّي (يُصمد لإعادة التحميل ويدخل في النسخة الاحتياطية)
  useEffect(() => {
    if (!plan || etape === 'setup') return;
    sauverProgressionSurvie({
      cle: cleSessionSurvie(plan.uniteIds),
      uniteIds: plan.uniteIds,
      horizon: plan.horizon,
      seed,
      etapeCourante: etape,
      etapesFaites,
      repPieges,
      repDocs,
      texte,
      noteTexteSur5: rapportTexte?.noteEstimeeSur5,
      misAJourLe: new Date().toISOString(),
    });
  }, [plan, etape, seed, etapesFaites, repPieges, repDocs, texte, rapportTexte]);

  function basculerUnite(uid: string) {
    sonClic();
    setUnitesChoisies((prev) => {
      if (prev.includes(uid)) {
        return prev.length > 1 ? prev.filter((x) => x !== uid) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], uid];
      }
      return [...prev, uid];
    });
  }

  function demarrerPlan(nouveau = true) {
    sonClic();
    if (!nouveau && progressionSauvee) {
      const p = composerPlanExamenDemain(
        progressionSauvee.uniteIds,
        progressionSauvee.seed,
        progressionSauvee.horizon,
      );
      setPlan(p);
      setSeed(progressionSauvee.seed);
      setHorizon(progressionSauvee.horizon);
      setOrdres(construireOrdres(p, progressionSauvee.seed));
      setEtapesFaites(progressionSauvee.etapesFaites ?? {});
      setRepPieges(progressionSauvee.repPieges ?? {});
      setRepDocs(progressionSauvee.repDocs ?? {});
      setTexte(progressionSauvee.texte ?? '');
      if (progressionSauvee.texte) {
        setRapportTexte(
          analyserTexteScientifique(progressionSauvee.texte, p.sujetTexte.concepts, {
            exigerStructureComplete: true,
          }),
        );
      } else {
        setRapportTexte(null);
      }
      setEtape(progressionSauvee.etapeCourante === 'bilan' ? 'bilan' : progressionSauvee.etapeCourante);
      return;
    }

    const nextSeed = seed + 3;
    setSeed(nextSeed);
    const p = composerPlanExamenDemain(unitesChoisies, nextSeed, horizon);
    setPlan(p);
    setOrdres(construireOrdres(p, nextSeed));
    setEtapesFaites({});
    setRepPieges({});
    setRepDocs({});
    setTexte('');
    setRapportTexte(null);
    setEtape('audio');
  }

  function marquerEtapeFaite(id: EtapeSurvieId) {
    setEtapesFaites((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }

  function lancerAudioUnite() {
    if (!plan?.audioUnite) return;
    sonClic();
    marquerEtapeFaite('audio');
    const url = urlAudioMourchid(plan.audioUnite.fichier);
    if (audioGlobal && url) {
      if (audioGlobal.piste?.id === plan.audioUnite.id) {
        audioGlobal.basculerLecture();
      } else {
        audioGlobal.chargerEtLire({
          id: plan.audioUnite.id,
          url,
          titreAr: plan.audioUnite.titreAr,
          sousTitreAr: `${plan.titreAr} · ${formatDureeAudio(plan.audioUnite.dureeSecondes)}`,
          dureeEstimee: plan.audioUnite.dureeSecondes,
          texteFallbackAr: plan.audioUnite.texteAr,
        });
      }
    }
  }

  const audioUniteEnLecture = Boolean(
    plan?.audioUnite &&
      audioGlobal?.piste?.id === plan.audioUnite.id &&
      audioGlobal.enLecture,
  );

  const scoreGlobal = useMemo(() => {
    if (!plan) {
      return {
        okPieges: 0,
        okDocs: 0,
        noteTexte: 0,
        pourcent: 0,
        pointsProteges: 0,
        nbEtapesFaites: 0,
      };
    }
    const okPieges = plan.questionsPieges.filter((q) => repPieges[q.id] === q.correctIndex).length;
    const okDocs = plan.questionsDocuments.filter((q) => repDocs[q.id] === q.correctIndex).length;
    const noteTexte = rapportTexte?.noteEstimeeSur5 ?? 0;
    const audioFait = Boolean(etapesFaites.audio);
    const nbEtapesFaites = ETAPES_SURVIE.filter((e) => Boolean(etapesFaites[e.id])).length;
    const total =
      (audioFait ? 15 : 0) +
      (okPieges / Math.max(1, plan.questionsPieges.length)) * 35 +
      (okDocs / Math.max(1, plan.questionsDocuments.length)) * 30 +
      (noteTexte / 5) * 20;
    const pointsProteges = estimerPointsProteges({
      audioFait,
      okPieges,
      okDocs,
      noteTexteSur5: noteTexte,
    });
    return {
      okPieges,
      okDocs,
      noteTexte,
      pourcent: Math.min(100, Math.round(total)),
      pointsProteges,
      nbEtapesFaites,
    };
  }, [plan, repPieges, repDocs, rapportTexte, etapesFaites]);

  const infoHorizonActuel =
    HORIZONS_SURVIE.find((h) => h.id === (plan?.horizon ?? horizon)) ?? HORIZONS_SURVIE[0];

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      className="fixed inset-0 z-[var(--z-overlay)] overflow-y-auto bg-cream"
      data-testid="mode-examen-demain"
    >
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="crunch-close-btn"
            onClick={onFermer}
            className="btn-mini min-h-[44px] px-3"
          >
            <span className="block h-4 w-4">
              <IcoRetour />
            </span>
            <span>رجوع</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-honey-ink">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>
              وضع الإنقاذ · <BdiLtr>{nb(infoHorizonActuel.dureeMin)}</BdiLtr> د
            </span>
          </span>
        </div>

        {/* 1) شاشة الإعداد: اختيار وحدة أو وحدتين + الأفق الزمني */}
        {etape === 'setup' && (
          <section className="space-y-4">
            <header>
              <p className="oeil">تحضير جراحي سريع قبل الفرض أو الاختبار · بلا تضييع وقت</p>
              <h1 className="titre-1 mt-0.5">عندي فرض / اختبار قريبًا!</h1>
              <p className="petit doux mt-1">
                اختر وحدة أو وحدتين وموعد فرضك — نجهّز لك خطّة إنقاذ من 4 خطوات موقّتة ومثبّتة:
                ملخّص صوتي (3 د) ← 5 فخاخ ← وثائق مرسومة ← هيكل النص العلمي + ورقة نجاة الصباح.
              </p>
            </header>

            <div className="carte p-4 sm:p-5">
              {/* الأفق الزمني */}
              <div>
                <p className="text-xs font-extrabold text-ink">متى موعد الفرض أو الاختبار؟</p>
                <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="موعد الفرض">
                  {HORIZONS_SURVIE.map((h) => {
                    const actif = horizon === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        data-testid={`crunch-horizon-${h.id}`}
                        aria-pressed={actif}
                        onClick={() => {
                          sonClic();
                          setHorizon(h.id);
                        }}
                        className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                          actif
                            ? 'border-honey-ink bg-honey-soft font-extrabold text-honey-ink'
                            : 'border-line bg-paper text-ink hover:border-forest/45'
                        }`}
                      >
                        <span className="text-xs font-black">{h.labelAr}</span>
                        <span className="mt-0.5 text-[10px] font-semibold opacity-85">
                          {h.sousLabelAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* اختيار الوحدات */}
              <div className="mt-4 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-ink">اختر وحدة أو وحدتين (بحدّ أقصى 2):</p>
                  <span className="tnum text-[11px] font-bold text-forest">
                    <BdiLtr>{nb(unitesChoisies.length)} / 2</BdiLtr> مختارة
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {UNITES.map((u) => {
                    const actif = unitesChoisies.includes(u.id);
                    return (
                      <button
                        key={u.id}
                        type="button"
                        data-testid={`crunch-unit-${u.id}`}
                        aria-pressed={actif}
                        onClick={() => basculerUnite(u.id)}
                        className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-right text-xs font-bold transition-colors ${
                          actif
                            ? 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep'
                            : 'border-line bg-paper text-ink hover:border-forest/45'
                        }`}
                      >
                        الوحدة {nb(u.numero)} · {u.titre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* معاينة الخطوات الأربع */}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-bg p-2.5">
                  <p className="font-extrabold text-forest">1. صوتي (3 د)</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">ملخّص البوصلة للوحدة</p>
                </div>
                <div className="rounded-xl bg-bg p-2.5">
                  <p className="font-extrabold text-forest">2. 5 فخاخ (6 د)</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">أخطر فخاخ الامتحان</p>
                </div>
                <div className="rounded-xl bg-bg p-2.5">
                  <p className="font-extrabold text-forest">3. الوثائق (8 د)</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">منحنيات وأعمدة مرسومة</p>
                </div>
                <div className="rounded-xl bg-bg p-2.5">
                  <p className="font-extrabold text-forest">4. نصّ علمي (8 د)</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">هيكل + ورقة نجاة الصباح</p>
                </div>
              </div>

              {progressionSauvee && (
                <div
                  data-testid="crunch-resume-banner"
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest/35 bg-sage-soft/40 p-3 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-forest-deep">لديك جلسة إنقاذ محفوظة لهذه الوحدة</p>
                    <p className="mt-0.5 text-[11px] text-ink-soft">
                      أنجزت{' '}
                      <BdiLtr>
                        {nb(
                          ETAPES_SURVIE.filter((e) => Boolean(progressionSauvee.etapesFaites?.[e.id]))
                            .length,
                        )}{' '}
                        / 4
                      </BdiLtr>{' '}
                      خطوات — واصل من حيث توقفت دون إعادة.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="crunch-resume-btn"
                    onClick={() => demarrerPlan(false)}
                    className="btn btn-primary min-h-[42px] px-3.5 text-xs font-extrabold"
                  >
                    استكمال الجلسة ←
                  </button>
                </div>
              )}

              <button
                type="button"
                data-testid="crunch-start-btn"
                onClick={() => demarrerPlan(true)}
                className="btn-gold mt-4 min-h-[48px] w-full text-sm font-extrabold"
              >
                ابدأ خطّة الإنقاذ (<BdiLtr>{nb(infoHorizonActuel.dureeMin)}</BdiLtr> دقيقة) ←
              </button>
            </div>
          </section>
        )}

        {/* شريط التقدّم التفاعلي للخطوات الأربع + النقاط المحمية */}
        {etape !== 'setup' && etape !== 'bilan' && plan && (
          <div className="mb-4 rounded-2xl border border-forest/25 bg-paper p-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
              <span className="text-forest-deep">{plan.titreAr}</span>
              <span
                data-testid="crunch-points-proteges"
                className="tnum rounded-lg bg-sage-soft/70 px-2.5 py-0.5 text-[11px] font-black text-forest"
              >
                <BdiLtr>+{scoreGlobal.pointsProteges.toFixed(2)}</BdiLtr> ن محمية
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-1.5" role="tablist" aria-label="خطوات الإنقاذ">
              {ETAPES_SURVIE.map((step) => {
                const actif = etape === step.id;
                const fait = Boolean(etapesFaites[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={actif}
                    data-testid={`crunch-step-${step.id}`}
                    onClick={() => {
                      sonClic();
                      setEtape(step.id);
                    }}
                    className={`flex min-h-[42px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-colors ${
                      actif
                        ? 'border-forest bg-forest text-paper'
                        : fait
                          ? 'border-forest/40 bg-sage-soft/55 text-forest-deep'
                          : 'border-line bg-bg text-ink-soft hover:border-forest/35'
                    }`}
                  >
                    <span className="text-[11px] font-extrabold leading-tight">
                      {fait && !actif ? '✓ ' : `${nb(step.num)}. `}
                      {step.label}
                    </span>
                    <span className={`text-[9.5px] font-semibold ${actif ? 'text-paper/85' : 'text-mute'}`}>
                      {step.duree}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div
                className="h-full rounded-full bg-forest transition-all duration-300"
                style={{
                  width: `${Math.max(12, Math.round((scoreGlobal.nbEtapesFaites / 4) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* الخطوة 1: الملخّص الصوتي للوحدة (3 دقائق) */}
        {etape === 'audio' && plan && (
          <section className="space-y-4" data-testid="crunch-stage-audio">
            <h2 className="font-naskh text-xl font-black text-ink">
              1. استمع لملخّص الوحدة (3 دقائق)
            </h2>
            <article className="carte p-4 sm:p-5">
              <p className="text-xs font-extrabold text-forest">
                يبقى الصوت شغّالًا في الخلفية حتى وأنت تنتقل للخطوة التالية
              </p>

              {plan.audioUnite && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/30 bg-sage-soft/35 p-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-forest">
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        كبسولة البوصلة الصوتية ·{' '}
                        <BdiLtr>{formatDureeAudio(plan.audioUnite.dureeSecondes)}</BdiLtr>
                      </span>
                    </p>
                    <h3 className="font-naskh mt-1 text-base font-black text-ink">
                      {plan.audioUnite.titreAr}
                    </h3>
                  </div>
                  <button
                    type="button"
                    data-testid="crunch-play-audio"
                    onClick={lancerAudioUnite}
                    className="btn btn-primary inline-flex min-h-[44px] shrink-0 items-center gap-1.5 px-4 text-xs font-extrabold"
                  >
                    {audioUniteEnLecture ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>إيقاف مؤقّت</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>شغّل الملخّص الصوتي</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="mt-4 space-y-2 rounded-xl border border-line bg-bg p-3.5">
                <p className="text-xs font-extrabold text-ink">
                  النقاط الجوهرية (تُقرأ في 45 ثانية أو مع الصوت):
                </p>
                <ul className="space-y-2 text-xs leading-relaxed text-ink-soft">
                  {plan.resumeClefs.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                data-testid="crunch-next-pieges"
                onClick={() => {
                  sonClic();
                  marquerEtapeFaite('audio');
                  setEtape('pieges');
                }}
                className="btn btn-primary mt-4 min-h-[48px] w-full text-sm font-extrabold"
              >
                التالي: الخطوة 2 (5 فخاخ قاتلة) ←
              </button>
            </article>
          </section>
        )}

        {/* الخطوة 2: صيد 5 فخاخ قاتلة */}
        {etape === 'pieges' && plan && (
          <section className="space-y-3" data-testid="crunch-stage-pieges">
            <h2 className="font-naskh text-xl font-black text-ink">
              2. صيد 5 فخاخ قاتلة قبل الاختبار
            </h2>
            {plan.questionsPieges.map((q, idx) => {
              const ordre = ordres[q.id] ?? q.options.map((_, i) => i);
              const choisie = repPieges[q.id];
              const aRepondu = choisie !== undefined;
              return (
                <article key={q.id} className="carte p-4">
                  <p className="text-[11px] font-extrabold text-honey-ink">
                    {nb(idx + 1)}. {q.badgeAr}
                  </p>
                  <h3 className="font-naskh mt-1.5 text-base font-extrabold leading-snug text-ink">
                    {q.question}
                  </h3>
                  <div className="mt-3 space-y-2">
                    {ordre.map((origIdx) => {
                      const estChoisie = choisie === origIdx;
                      const estBonne = origIdx === q.correctIndex;
                      let style = 'border-line bg-paper text-ink hover:border-forest/50';
                      if (aRepondu) {
                        if (estBonne) style = 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep';
                        else if (estChoisie) style = 'border-clay bg-clay/10 font-bold text-clay';
                        else style = 'border-line bg-paper/60 text-mute';
                      }
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          disabled={aRepondu}
                          onClick={() => {
                            const next = { ...repPieges, [q.id]: origIdx };
                            setRepPieges(next);
                            if (Object.keys(next).length >= Math.min(3, plan.questionsPieges.length)) {
                              marquerEtapeFaite('pieges');
                            }
                            if (origIdx === q.correctIndex) sonJuste();
                            else sonFaux();
                          }}
                          className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-semibold leading-relaxed transition-colors ${style}`}
                        >
                          {q.options[origIdx]}
                        </button>
                      );
                    })}
                  </div>
                  {aRepondu && (
                    <p className="mt-2.5 rounded-lg bg-bg p-2.5 text-xs leading-relaxed text-ink-soft">
                      {q.explication}
                    </p>
                  )}
                </article>
              );
            })}
            <button
              type="button"
              data-testid="crunch-next-docs"
              onClick={() => {
                sonClic();
                marquerEtapeFaite('pieges');
                setEtape('documents');
              }}
              className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold"
            >
              التالي: الخطوة 3 (وثائق ومنحنيات مرسومة) ←
            </button>
          </section>
        )}

        {/* الخطوة 3: استغلال الوثائق المرسومة */}
        {etape === 'documents' && plan && (
          <section className="space-y-3" data-testid="crunch-stage-documents">
            <h2 className="font-naskh text-xl font-black text-ink">
              3. استغلال الوثائق والمنحنيات المفتاحية
            </h2>
            {plan.questionsDocuments.map((q, idx) => {
              const ordre = ordres[q.id] ?? q.options.map((_, i) => i);
              const choisie = repDocs[q.id];
              const aRepondu = choisie !== undefined;
              const fig = q.figureCle ? FIGURE_PAR_CLE[q.figureCle] : undefined;
              return (
                <article key={q.id} className="carte p-4">
                  <p className="text-[11px] font-extrabold text-forest">
                    {nb(idx + 1)}. {q.tagAr}
                  </p>
                  {q.schemaId && (
                    <div className="mt-2">
                      <SchemasUltimesSvg id={q.schemaId} />
                    </div>
                  )}
                  {!q.schemaId && fig && (
                    <div className="mt-2">
                      <FigureSujet figure={fig} />
                    </div>
                  )}
                  <h3 className="font-naskh mt-2 text-base font-extrabold leading-snug text-ink">
                    {q.question}
                  </h3>
                  <div className="mt-3 space-y-2">
                    {ordre.map((origIdx) => {
                      const estChoisie = choisie === origIdx;
                      const estBonne = origIdx === q.correctIndex;
                      let style = 'border-line bg-paper text-ink hover:border-forest/50';
                      if (aRepondu) {
                        if (estBonne) style = 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep';
                        else if (estChoisie) style = 'border-clay bg-clay/10 font-bold text-clay';
                        else style = 'border-line bg-paper/60 text-mute';
                      }
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          disabled={aRepondu}
                          onClick={() => {
                            const next = { ...repDocs, [q.id]: origIdx };
                            setRepDocs(next);
                            if (Object.keys(next).length >= Math.min(2, plan.questionsDocuments.length)) {
                              marquerEtapeFaite('documents');
                            }
                            if (origIdx === q.correctIndex) sonJuste();
                            else sonFaux();
                          }}
                          className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-semibold leading-relaxed transition-colors ${style}`}
                        >
                          {q.options[origIdx]}
                        </button>
                      );
                    })}
                  </div>
                  {aRepondu && (
                    <p className="mt-2.5 rounded-lg bg-bg p-2.5 text-xs leading-relaxed text-ink-soft">
                      {q.explication}
                    </p>
                  )}
                </article>
              );
            })}
            <button
              type="button"
              data-testid="crunch-next-texte"
              onClick={() => {
                sonClic();
                marquerEtapeFaite('documents');
                setEtape('texte');
              }}
              className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold"
            >
              التالي: الخطوة 4 (هيكل النص العلمي السريع) ←
            </button>
          </section>
        )}

        {/* الخطوة 4: هيكل النص العلمي السريع */}
        {etape === 'texte' && plan && (
          <section className="space-y-4" data-testid="crunch-stage-texte">
            <h2 className="font-naskh text-xl font-black text-ink">
              4. هيكل النص العلمي السريع (اضمن التمرين الأول)
            </h2>
            <article className="carte p-4 sm:p-5">
              <p className="oeil">الوحدة {nb(plan.sujetTexte.uniteNumero)} · 5 نقاط</p>
              <h3 className="font-naskh mt-1 text-lg font-black text-ink">{plan.sujetTexte.titre}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{plan.sujetTexte.consigne}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="crunch-insert-plan"
                  onClick={() => {
                    sonClic();
                    setTexte(
                      `${plan.sujetTexte.guidePlan.intro}\n${plan.sujetTexte.guidePlan.probleme}\n\nأوّلًا، …\n\nخلاصة: `,
                    );
                  }}
                  className="btn-mini text-xs font-bold text-forest"
                >
                  أدرج هيكل المقدّمة والمشكل ←
                </button>
              </div>
              <textarea
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                rows={7}
                dir="rtl"
                spellCheck={false}
                placeholder="اكتب نصًّا مختصرًا: مقدّمة + سؤال المشكل (؟) + الآلية بالكلمات المفتاحية + خلاصة…"
                className="mt-3 w-full rounded-xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
              />
              <button
                type="button"
                data-testid="crunch-finish-btn"
                onClick={() => {
                  sonClic();
                  const r = analyserTexteScientifique(texte, plan.sujetTexte.concepts, {
                    exigerStructureComplete: true,
                  });
                  setRapportTexte(r);
                  marquerEtapeFaite('texte');
                  if (r.noteEstimeeSur5 >= 3) sonApplaudissement();
                  setEtape('bilan');
                }}
                className="btn-gold mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 text-sm font-extrabold"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>أنهِ جلسة الإنقاذ واعرض ورقة النجاة ←</span>
              </button>
            </article>
          </section>
        )}

        {/* الحصيلة: ورقة النجاة لصباح الاختبار + بطاقة انتصار للمشاركة */}
        {etape === 'bilan' && plan && (
          <section className="space-y-4" data-testid="crunch-bilan">
            <div className="carte border-forest/35 bg-paper p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="oeil">جاهزية الفرض · {plan.titreAr}</p>
                  <h2 className="font-naskh mt-1 text-2xl font-black text-ink">
                    {scoreGlobal.pourcent >= 65
                      ? 'خطّة الإنقاذ اكتملت — أنت مستعد للورقة ✓'
                      : 'أنقذت نقاطًا حاسمة الآن بدل أن تضيع غدًا!'}
                  </h2>
                </div>
                <span className="tnum rounded-2xl border border-forest/30 bg-sage-soft/50 px-4 py-2 text-xl font-black text-forest">
                  <BdiLtr>+{scoreGlobal.pointsProteges.toFixed(2)}</BdiLtr> ن محمية
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">الملخّص الصوتي</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    {etapesFaites.audio ? 'مكتمل ✓' : 'متاح'}
                  </p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">الفخاخ القاتلة</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    <BdiLtr>
                      {nb(scoreGlobal.okPieges)} / {nb(plan.questionsPieges.length)}
                    </BdiLtr>
                  </p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">الوثائق المرسومة</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    <BdiLtr>
                      {nb(scoreGlobal.okDocs)} / {nb(plan.questionsDocuments.length)}
                    </BdiLtr>
                  </p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">النص العلمي</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    <BdiLtr>{scoreGlobal.noteTexte.toFixed(2)} / 5</BdiLtr>
                  </p>
                </div>
              </div>

              {rapportTexte && rapportTexte.manquants.length > 0 && (
                <div className="mt-4 rounded-xl border border-clay/30 bg-clay/8 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-extrabold text-clay">
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>كلمات مفتاحية ناقصة في نصّك العلمي:</span>
                  </p>
                  <p className="mt-1 font-bold text-ink">
                    {rapportTexte.manquants.map((m) => m.labelAr).join(' · ')}
                  </p>
                </div>
              )}

              {/* ورقة النجاة لصباح الامتحان */}
              <div className="mt-4 rounded-xl border border-honey-line bg-honey-soft/50 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-extrabold text-honey-ink">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>ورقة النجاة (اقرأها في 60 ثانية صباح الاختبار):</span>
                </p>
                <ul className="mt-2 space-y-1.5 text-ink">
                  {plan.piegesARelireMatin.map((p, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                      <span>انتبه من هذا الفخّ: {p}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                    <span>في التحليل: تعريف بالوثيقة + مجالات بالأرقام والوحدات + مقارنة بالشاهد + استنتاج.</span>
                  </li>
                </ul>
              </div>

              {/* بطاقة انتصار بلا إحراج قابلة للمشاركة */}
              <div className="mt-4">
                <BoutonPartagerCarte
                  donnees={{
                    variante: 'victoire',
                    badgeAr: 'خطة إنقاذ الفرض · 25 دقيقة',
                    titreAr: 'حميت نقاطي قبل الامتحان!',
                    scorePrincipal: `+${scoreGlobal.pointsProteges.toFixed(2)} ن محمية`,
                    sousTitreAr: plan.titreAr,
                    detailsAr: [
                      `${nb(scoreGlobal.nbEtapesFaites)} / 4 خطوات إنقاذ مكتملة`,
                      `${nb(scoreGlobal.okPieges)} فخاخ مُكتشفة · ${nb(scoreGlobal.okDocs)} وثائق محلّلة`,
                    ],
                    accent: 'honey',
                  }}
                  nomFichier="boussole-survie-victoire.png"
                  label="شارك بطاقة إنجازك (PNG)"
                />
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {onOuvrirReadiness && (
                  <button
                    type="button"
                    onClick={() => {
                      onFermer();
                      onOuvrirReadiness(plan.uniteIds[0]);
                    }}
                    className="btn btn-primary min-h-[44px] text-xs"
                  >
                    اختبر نفسك الآن على <BdiLtr>20 (/20)</BdiLtr> ←
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEtape('setup')}
                  className="btn btn-secondary min-h-[44px] text-xs"
                >
                  جلسة إنقاذ لوحدة أخرى ↻
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
