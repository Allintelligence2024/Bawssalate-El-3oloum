// الباك والمنهجية — 3 تبويبات نظيفة:
//   • المنهجية        : المحطّات الأربع + رتّب الآلية + بنك التحدّيات (111) + أدوات الجيب
//   • الذاكرة والفخاخ : صيّاد الفخاخ (90 ث) + البطاقات الذكية (دائمة الظهور) + تحدّي 5 أسئلة سريعة
//   • مواضيع الباك    : اختصار «تمرين واحد في 15 د» + المواضيع الرسمية + تحدّي وثيقة باك

import { useEffect, useMemo, useState } from 'react';
import { Brain, FileText, LineChart, ShieldAlert, Timer, Zap } from 'lucide-react';
import {
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  calculerBilanEpisodesSujet,
} from '../data/bac/publies';
import type { Etat } from '../types';
import {
  EVENT_BAC_EPISODES_MAJ,
  chargerScoresEpisodesBac,
} from '../utils/bacEpisodes';
import { aujourdhui, nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import { chargerErrorLog } from '../utils/errorLog';
import { getEffectiveLearnedUnits } from '../utils/learnedUnits';
import {
  abonnerPassBac,
  estPassBacActif,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { sonClic } from '../utils/son';
import type { Qualite } from '../utils/srs';
import { construireSessionSrs } from '../utils/srsBridge';
import { BdiLtr } from './BdiLtr';
import RappelTroisQuestions from './RappelTroisQuestions';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import MethodeExpressPanel, { type ModuleAcademieActif } from './methodologie/MethodeExpressPanel';
import { SayadElFikhakhPortal } from './training/SayadElFikhakh';
import { SprintDrills5Portal } from './training/SprintDrills5';
import type { MouleSqueletteId } from '../data/methodologie/academie8Min';

interface Props {
  etat: Etat;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onDemarrerRevueCroisee?: () => void;
  onChoisirDefi?: (type: TypeDefi) => void;
  onAllerExercices?: () => void;
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirDefi90s?: (uniteId?: string) => void;
  onOuvrirAnalyse60s?: (uniteId?: string) => void;
  onOuvrirLaboRedaction?: () => void;
  onOuvrirSalleExamen?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: (cible?: { piste?: string; vue?: string }) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
  passActif?: boolean;
  stationMethodoInitiale?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onStationMethodoConsommee?: () => void;
  onStationActiveChange?: (active: boolean) => void;
}

type OngletStudioBac = 'methodologie' | 'memoire' | 'sujets';

export default function Tadarobati({
  etat,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirDefiDocumentBac,
  onOuvrirSalleExamen,
  onOuvrirReadiness,
  onOuvrirFlashcards,
  onOuvrirSujetBacCible,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
  passActif: passProp,
  stationMethodoInitiale = null,
  mouleSqueletteInitial,
  onStationMethodoConsommee,
  onStationActiveChange,
}: Props) {
  const [ongletActif, setOngletActif] = useState<OngletStudioBac>('methodologie');
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [sayadOuvert, setSayadOuvert] = useState(false);
  const [sprintDrillsOuvert, setSprintDrillsOuvert] = useState(false);
  const [sprintDrillsTaille, setSprintDrillsTaille] = useState<5 | 10>(5);
  const [passActif, setPassActif] = useState<boolean>(() => passProp ?? estPassBacActif());
  const [episodesVersion, setEpisodesVersion] = useState(0);

  useEffect(() => {
    if (stationMethodoInitiale) {
      setOngletActif('methodologie');
    }
  }, [stationMethodoInitiale]);

  useEffect(() => {
    if (passProp !== undefined) setPassActif(passProp);
  }, [passProp]);

  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  useEffect(() => {
    const majEp = () => setEpisodesVersion((v) => v + 1);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    return () => {
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    };
  }, []);

  function ouvrirBacCible(sujetId: string, exoNum: 1 | 2 | 3) {
    if (onOuvrirSujetBacCible) {
      onOuvrirSujetBacCible(sujetId, exoNum);
      return;
    }
    const annee = Number(sujetId.slice(0, 4)) || 2026;
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // ignore
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  function ouvrirSujetRapide(sujetId: string, annee: number) {
    sonClic();
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoActif: 1, mode: 'lecture', filtreFigures: false }),
      );
    } catch {
      // ignore
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const uniteActive = etat.onboarding?.uniteDepart;
  const learnedUnitIds = useMemo(() => getEffectiveLearnedUnits(etat), [etat]);
  const dueSrsCount = useMemo(() => {
    try {
      const errorLog = chargerErrorLog();
      return construireSessionSrs({
        etat,
        errorLog,
        uniteActuelle: uniteActive ?? learnedUnitIds[learnedUnitIds.length - 1] ?? 'u1',
        jour: aujourdhui(),
        limite: 15,
      }).dues;
    } catch {
      return 0;
    }
  }, [etat, uniteActive, learnedUnitIds]);

  const sujetsAccesRapide = SUJETS_PUBLIES.slice(0, 4);
  const dernierSujetId = SUJETS_PUBLIES[0]?.id ?? '2026-1';
  const scoresEpisodes = useMemo(() => {
    void episodesVersion;
    return chargerScoresEpisodesBac();
  }, [episodesVersion]);

  const tabItems: ReadonlyArray<{ id: OngletStudioBac; testId: string; label: string }> = [
    { id: 'methodologie', testId: 'tab-bac-methodologie', label: 'المنهجية' },
    { id: 'memoire', testId: 'tab-bac-memoire', label: 'الذاكرة والفخاخ' },
    { id: 'sujets', testId: 'tab-bac-sujets', label: 'مواضيع الباك' },
  ];

  return (
    <div
      dir="rtl"
      data-testid="bac-studio-page"
      className="studio-page mx-auto max-w-3xl space-y-5 px-4 pt-5 sm:px-5 sm:pt-6"
    >
      {/* ترويسة ثابتة «الباك والمنهجية» + 3 تبويبات نظيفة */}
      <header className="studio-enter space-y-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
          الباك والمنهجية
        </h1>

        <div
          role="tablist"
          aria-label="أقسام الباك والمنهجية"
          data-testid="bac-studio-tabs"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
        >
          {tabItems.map((tab) => {
            const actif = ongletActif === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-testid={tab.testId}
                aria-selected={actif}
                onClick={() => {
                  sonClic();
                  setOngletActif(tab.id);
                }}
                className={`min-h-[42px] whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
                  actif
                    ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
                    : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {ouvertRappel3q && (
        <RappelTroisQuestions
          etat={etat}
          ouvertInitial={ouvertRappel3q}
          onTravailEffectue={onTravailEffectue}
          onOuvrirLecon={onOuvrirLecon}
        />
      )}

      {/* التبويب 1: المنهجية */}
      {ongletActif === 'methodologie' && (
        <div
          role="tabpanel"
          aria-label="أستوديو المنهجية"
          data-testid="panel-bac-methodologie"
        >
          <MethodeExpressPanel
            onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
            onOuvrirSujetBacCible={ouvrirBacCible}
            onTravailEffectue={onTravailEffectue}
            moduleInitial={stationMethodoInitiale}
            mouleSqueletteInitial={mouleSqueletteInitial}
            onModuleInitialConsomme={onStationMethodoConsommee}
            onStationActiveChange={onStationActiveChange}
          />
        </div>
      )}

      {/* التبويب 2: الذاكرة والفخاخ (ظاهر دائمًا بلا أي قفل dueSrsCount > 0) */}
      {ongletActif === 'memoire' && (
        <div
          role="tabpanel"
          aria-label="الذاكرة والفخاخ"
          data-testid="panel-bac-memoire"
          className="space-y-3"
        >
          {/* 1. صيّاد الفخاخ · 90 ثانية */}
          <button
            type="button"
            data-testid="btn-open-sayad-elfikhakh"
            onClick={() => {
              sonClic();
              setSayadOuvert(true);
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
              aria-hidden="true"
            >
              <ShieldAlert className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  صيّاد الفخاخ · 90 ثانية
                </h2>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] font-black text-amber-800 dark:text-amber-300">
                  6 فخاخ سريعة
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                اصطد الفخاخ المتكرّرة في وحداتك المفعّلة مع تصحيح فوري وقاعدة الباك.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 2. البطاقات الذكية (مربوطة دائمًا بـ onOuvrirFlashcards) */}
          <button
            type="button"
            data-testid="btn-open-flashcards"
            onClick={() => {
              sonClic();
              onOuvrirFlashcards?.();
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
              aria-hidden="true"
            >
              <Brain className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  البطاقات الذكية
                </h2>
                <span
                  data-testid="flashcards-status-badge"
                  className="tnum rounded-full bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[10.5px] font-black text-[var(--studio-emerald)]"
                >
                  {dueSrsCount > 0 ? `${nb(dueSrsCount)} للمراجعة اليوم` : 'تصفّح حسب وحدتك'}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                استرجاع نشط بالقلب والتقييم السريع لتثبيت المفاهيم الأساسية.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 3. تحدّي 5 أسئلة سريعة (5 أو 10 أسئلة) */}
          <div
            data-testid="card-sprint-drills"
            className="studio-card space-y-3 p-4"
          >
            <div className="flex items-start gap-3.5">
              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300"
                aria-hidden="true"
              >
                <Zap className="h-6 w-6" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  تحدّي 5 أسئلة سريعة
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  جولة قصيرة مركّزة من وحداتك المفعّلة مع تصحيح فوري وتسجيل الأخطاء.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {([5, 10] as const).map((n) => {
                const actif = sprintDrillsTaille === n;
                return (
                  <button
                    key={n}
                    type="button"
                    data-testid={`btn-drills-size-${n}`}
                    aria-pressed={actif}
                    onClick={() => {
                      sonClic();
                      setSprintDrillsTaille(n);
                    }}
                    className={`min-h-[42px] rounded-xl border px-3.5 text-xs font-black transition ${
                      actif
                        ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {n} أسئلة
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="btn-start-sprint-drills"
                onClick={() => {
                  sonClic();
                  setSprintDrillsOuvert(true);
                }}
                className="studio-cta-primary min-h-[42px] flex-1 px-4 text-xs sm:text-sm"
              >
                <span>ابدأ الجولة</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* التبويب 3: مواضيع الباك */}
      {ongletActif === 'sujets' && (
        <div
          role="tabpanel"
          aria-label="أرشيف مواضيع البكالوريا"
          data-testid="panel-bac-sujets"
          className="space-y-3.5"
        >
          {/* اختصار لطيف: تمرين واحد في 15 د */}
          <div
            data-testid="bac-quick-single-exo"
            className="studio-card flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
          >
            <span className="text-xs font-black text-[var(--studio-ink)]">
              تمرين واحد في 15 د:
            </span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((exoNum) => (
                <button
                  key={exoNum}
                  type="button"
                  data-testid={`btn-quick-exo-${exoNum}`}
                  onClick={() => {
                    sonClic();
                    ouvrirBacCible(dernierSujetId, exoNum);
                  }}
                  className="min-h-[36px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-[11px] font-black text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]"
                >
                  ت{exoNum}
                </button>
              ))}
            </div>
          </div>

          {/* 1. بطاقة البطل للمواضيع الرسمية */}
          <section
            data-testid="card-sujets-bac-hero"
            aria-label="مواضيع البكالوريا"
            className="studio-hero studio-enter p-4 sm:p-6"
            style={{ '--studio-stagger': 1 } as React.CSSProperties}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                    5 ن · 7 ن · 8 ن
                  </span>
                  <span className="tnum text-[11px] font-bold text-emerald-300/90">
                    {nb(Math.max(0, NOMBRE_SUJETS_PUBLIES - 2))} مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك
                  </span>
                </div>

                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  مواضيع الباك (<BdiLtr>2023-2026</BdiLtr>)
                </h2>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#9BB3A8]">
                  بنظام الحلقات (<BdiLtr>ت1 · ت2 · ت3</BdiLtr>) وتصحيح <BdiLtr>0.25</BdiLtr> ن يُجمع تلقائيًا على <BdiLtr>20</BdiLtr>.
                </p>
              </div>

              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-emerald-200/18 bg-emerald-400/12 text-emerald-200 sm:h-14 sm:w-14"
                aria-hidden="true"
              >
                <FileText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
              </div>
            </div>

            <div
              className="relative z-10 mt-3.5 grid grid-cols-2 gap-1.5"
              aria-label="وصول سريع لأحدث الدورات"
            >
              {sujetsAccesRapide.map((s) => {
                const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                const bilan = calculerBilanEpisodesSujet(s, scoresEpisodes);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => ouvrirSujetRapide(s.id, s.annee)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-emerald-200/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#E6F1EC] transition hover:bg-white/[0.12] active:scale-[0.97]"
                  >
                    <span className="tnum whitespace-nowrap">
                      باك {nb(s.annee)} · م{nb(s.numero)}
                    </span>
                    {bilan.episodesFaits > 0 && (
                      <span className="tnum rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-black text-emerald-200">
                        <BdiLtr>{`${bilan.totalNote}/20`}</BdiLtr>
                      </span>
                    )}
                    {verrouille && (
                      <span
                        className="studio-lock-glyph scale-75 text-[#E8CB73]"
                        aria-label="Pass Bac"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="btn-open-sujets-bac"
              onClick={() => {
                sonClic();
                if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
                else onOuvrirUltimes();
              }}
              className="studio-cta-primary relative z-10 mt-3.5 w-full px-5 text-sm"
            >
              <span>ابدأ حلّ موضوع</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>

          {/* 2. تحدّي وثيقة باك (5 د) */}
          {onOuvrirDefiDocumentBac && (
            <button
              type="button"
              data-testid="btn-open-defi-document-bac"
              onClick={() => {
                sonClic();
                onOuvrirDefiDocumentBac(uniteActive);
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
            >
              <div
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                    تحدّي وثيقة باك (5 د)
                  </h3>
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    وثيقة رسمية · 0.25 ن
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  منحنى أو جدول من دورات <BdiLtr>2023-2026</BdiLtr> بـ 3 أسئلة باللمس.
                </p>
              </div>
              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          )}

          <p
            data-testid="tadarobati-boite-outils-titre"
            className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]"
          >
            صندوق الأدوات · تدريبات إضافية
          </p>

          <div className="space-y-2.5" data-testid="tadarobati-boite-outils">
            <button
              type="button"
              data-testid="btn-open-simulation-papier"
              onClick={() => {
                sonClic();
                onOuvrirSalleExamen?.();
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2 } as React.CSSProperties}
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]"
                aria-hidden="true"
              >
                <Timer className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                  قاعة الامتحان
                </h3>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">
                  محاكاة امتحان حقيقي وتوقيت منظّم
                </p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="btn-open-readiness"
              onClick={() => {
                sonClic();
                if (onOuvrirReadiness) onOuvrirReadiness(uniteActive);
                else onOuvrirSalleExamen?.();
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2.2 } as React.CSSProperties}
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                    اختبار الجاهزية (<BdiLtr>/20</BdiLtr>)
                  </h3>
                  {dernierReadiness && (
                    <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[10px]">
                      <BdiLtr>{`${dernierReadiness.noteSur20.toFixed(1)}/20`}</BdiLtr>
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">
                  قيّس مستواك الحالي واكتشف نقاط الضعف
                </p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {sayadOuvert && (
        <SayadElFikhakhPortal
          learnedUnitIds={learnedUnitIds}
          onFermer={() => setSayadOuvert(false)}
        />
      )}

      {sprintDrillsOuvert && (
        <SprintDrills5Portal
          learnedUnitIds={learnedUnitIds}
          tailleInitiale={sprintDrillsTaille}
          onFermer={() => setSprintDrillsOuvert(false)}
        />
      )}

      {/* كراس الجيب الفوري لـ 26 فعلًا أدائيًا */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}
