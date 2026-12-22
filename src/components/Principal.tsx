// اليوم — مكتب المراجعة الهادئ (Calm Night Study Desk):
//   1) شريط سياق مدمج: زرّ تبديل وحدة الليسي مباشرةً + عدّ تنازلي هادئ للباك
//   2) بطاقة البطل الوحيدة «حصة اليوم» بأيقونة زجاجية زمردية ومبدّل طاقة هادئ وزرّ فعل أخضر وحيد
//   3) صفّ متوازن لبطاقتين أكاديميتين ثانويتين: «خطة إنقاذ الفرض» + «تثبيت سريع (3 د)»
// صفر SVG في الواجهة، صفر شخصيات متقافزة، صفر أشرطة XP أو شبكات كرات.

import { useEffect, useState } from 'react';
import { LineChart, ShieldAlert } from 'lucide-react';
import { dateBacEffective } from '../config/annee';
import { UNITE_PAR_ID, type ItemChemin } from '../data/programme';
import type { Energie, Etat } from '../types';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { aujourdhui, differenceJours, nb } from '../utils/dates';
import {
  chargerErrorLog,
  chargerRepriseBac,
  COMPETENCES_ONEC_META,
  erreursDuesAujourdhui,
  EVENT_ERROR_LOG_MAJ,
  EVENT_REPRISE_BAC_MAJ,
  marquerReussiteErreur,
  type ErrorLogEntry,
  type RepriseBacEtat,
} from '../utils/errorLog';
import { construireSessionSrs } from '../utils/srsBridge';
import { positionClasse, prochaineAction } from '../utils/moteur';
import { calculerSessionJour } from '../utils/moteurSessionJour';
import { missionDuJour } from '../utils/planDuJour';
import { syncActive } from '../utils/sync';
import {
  bouclierReposDisponibleSemaine,
  jourReposActifAujourdhui,
} from '../utils/xp';
import {
  ciblerReparationErreur,
  type CibleBoussole,
  type RecommandationBoussole,
} from '../utils/invitationMoustakchif';
import { BdiLtr } from './BdiLtr';
import BandeauBoussole from './BandeauBoussole';
import UnitScienceIcon from './icons/UnitScienceIcon';
import Session5MinRunner from './session/Session5MinRunner';
import DefiChaineMecanismes from './methodologie/DefiChaineMecanismes';
import { buildSession5Plan } from '../utils/session5Min';
import { clearLastResumeState, getLastResumeState, saveLastResumeState, type LastResumeState } from '../utils/errorSrs';

interface Props {
  etat: Etat;
  onOuvrirItem: (item: ItemChemin) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
  onVoirUnite: (uniteId: string) => void;
  onOuvrirLecon?: (lessonId: string) => void;
  onBasculerJourPlan30?: (cle: string) => void;
  onOuvrirUltimes?: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: number, modeAutonomie?: 'boussole' | 'papier') => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onOuvrirExamenDemain?: (uniteId?: string) => void;
  onRelancerOnboarding?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onActiverJourRepos?: () => void;
  onBriques?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string, limitePieges?: number) => void;
  onOuvrirMindmap?: () => void;
  onCreerCompte?: () => void;
  onMasquerInvitation?: () => void;
  onAllerExercices?: () => void;
  passActif?: boolean;
  onOuvrirFlashcards?: () => void;
  recommandationBoussole?: RecommandationBoussole | null;
  onLancerRecommandation?: (rec: RecommandationBoussole) => void;
  onIgnorerRecommandation?: () => void;
  onLancerCibleBoussole?: (cible: CibleBoussole) => void;
  onOuvrirStationMethode?: (station: 'poches' | 'squelette' | 'stylo' | 'texte_schema') => void;
}

const CHOIX_ENERGIE: {
  id: Energie;
  label: string;
  duree: string;
}[] = [
  { id: 'fatigue', label: 'عيّان', duree: '5 د' },
  { id: 'moyen', label: 'عادي', duree: '15 د' },
  { id: 'forme', label: 'تحضير فرض', duree: '30 د' },
];

function aUneMicroVictoire(etat: Etat): boolean {
  if (Object.values(etat.progression).some((p) => p.statut === 'terminee')) return true;
  if (Object.keys(etat.drills ?? {}).length > 0) return true;
  if (Object.values(etat.jalons ?? {}).some((j) => j.fait)) return true;
  if (Object.keys(etat.fakh ?? {}).length > 0) return true;
  if (Object.keys(etat.bacExercices ?? {}).length > 0) return true;
  if (Object.values(etat.ateliers ?? {}).some((a) => a.fait)) return true;
  if ((etat.examensReadiness?.length ?? 0) > 0) return true;
  if ((etat.youtubeChecks?.length ?? 0) > 0) return true;
  return false;
}

export default function Principal({
  etat,
  onOuvrirItem,
  onDemarrerRevision,
  onVoirUnite,
  onOuvrirLecon,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirSujetBacCible,
  onOuvrirDefiDocumentBac,
  onOuvrirReadiness,
  onOuvrirExamenDemain,
  onActiverJourRepos,
  onBriques,
  onLancerAudioEtFakh,
  onOuvrirMindmap,
  onCreerCompte,
  onMasquerInvitation,
  onAllerExercices,
  passActif = false,
  onOuvrirFlashcards,
  recommandationBoussole = null,
  onLancerRecommandation,
  onIgnorerRecommandation,
  onLancerCibleBoussole,
  onOuvrirStationMethode,
}: Props) {
  const [energie, setEnergie] = useState<Energie>('moyen');
  const [reposConfirme, setReposConfirme] = useState(false);
  const [repriseBac, setRepriseBac] = useState<RepriseBacEtat | null>(() => chargerRepriseBac());
  const [errorLog, setErrorLog] = useState<ErrorLogEntry[]>(() => chargerErrorLog());
  const [erreurOuverteId, setErreurOuverteId] = useState<string | null>(null);
  const [choixReessaiHomeIdx, setChoixReessaiHomeIdx] = useState<number | null>(null);
  const [showSession5, setShowSession5] = useState(false);
  const [chaineCibleId, setChaineCibleId] = useState<string | null>(null);
  const [lastResume, setLastResume] = useState<LastResumeState | null>(() => getLastResumeState());

  useEffect(() => {
    const majErreurs = () => setErrorLog(chargerErrorLog());
    const majReprise = () => setRepriseBac(chargerRepriseBac());
    window.addEventListener(EVENT_ERROR_LOG_MAJ, majErreurs);
    window.addEventListener(EVENT_REPRISE_BAC_MAJ, majReprise);
    window.addEventListener('storage', majErreurs);
    window.addEventListener('storage', majReprise);
    return () => {
      window.removeEventListener(EVENT_ERROR_LOG_MAJ, majErreurs);
      window.removeEventListener(EVENT_REPRISE_BAC_MAJ, majReprise);
      window.removeEventListener('storage', majErreurs);
      window.removeEventListener('storage', majReprise);
    };
  }, []);

  const action = prochaineAction(etat);
  const planMission = missionDuJour(etat);
  const position = positionClasse(etat);
  const auj = aujourdhui();
  const dateBacCible = dateBacEffective(etat.dateBac, auj);
  const joursRestantsBac = Math.max(1, differenceJours(auj, dateBacCible));

  const joursRepos = etat.rythmeBienveillant?.joursRepos ?? [];
  const bouclierReposDispo = bouclierReposDisponibleSemaine(joursRepos, auj);
  const jourReposActif = jourReposActifAujourdhui(joursRepos, auj);

  const { dues: erreursDues, actives: erreursEnCours } = erreursDuesAujourdhui(errorLog);
  const fileErreursJour = erreursDues.length > 0 ? erreursDues : erreursEnCours;
  const premiereErreur = fileErreursJour[0] ?? null;

  const uniteCourante = resumerUniteCourante(etat);
  const dueSrs = construireSessionSrs({ etat, errorLog, uniteActuelle: uniteCourante.unite.id, jour: aujourdhui(), limite: 15 });
  const dueSrsCount = dueSrs.dues;
  const sessionJour = calculerSessionJour({
    energie,
    uniteLycee: uniteCourante.unite,
    etat,
    mission: planMission.mission,
    nbErreursActives: fileErreursJour.length,
    prefererDefiDocument: Boolean(onOuvrirDefiDocumentBac),
  });

  const session5Plan = buildSession5Plan(etat);
  const session5Subtitle = session5Plan.subtitleAr;

  function ouvrirBacPrecision(sujetId: string, exoNum: number, modeAutonomie: 'boussole' | 'papier' = 'boussole'): void {
    try {
      saveLastResumeState({
        kind: 'bac',
        label: `باك · ${sujetId} · التمرين ${nb(exoNum)}`,
        bacSujetId: sujetId,
        bacExoNum: exoNum,
      });
      setLastResume(getLastResumeState());
    } catch {
      // no-op
    }
    if (onOuvrirSujetBacCible) {
      onOuvrirSujetBacCible(sujetId, exoNum, modeAutonomie);
      return;
    }
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie }),
      );
    } catch {
      // تجاهل
    }
    onOuvrirSujetsBac?.(false);
  }

  function lancerMissionMoteur(): void {
    if (action.type === 'reprise' || action.type === 'nouvelle') {
      try {
        const item = action.item;
        const label = item.type === 'jalon'
          ? `محطة جالون · ${(UNITE_PAR_ID[item.uniteId]?.titre ?? item.uniteId)}`
          : `درس · ${item.id}`;
        const stationKey = item.type === 'jalon' ? `jalon:${item.uniteId}` : item.id;
        const unitId = item.type === 'jalon' ? item.uniteId : undefined;
        saveLastResumeState({ kind: 'station', label, unitId, stationKey });
        setLastResume(getLastResumeState());
      } catch {
        // no-op
      }
      onOuvrirItem(action.item);
      return;
    }
    if (action.type === 'rappel') {
      const ids = planMission.mission.lessonIds?.length ? planMission.mission.lessonIds : action.lessonIds;
      onDemarrerRevision(ids);
      return;
    }
    if (action.type === 'repos') {
      if (action.bonusDispo && action.prochaineItem) {
        onOuvrirItem(action.prochaineItem);
      } else {
        setReposConfirme(true);
      }
      return;
    }
    if (action.type === 'fini') {
      if (planMission.mission.type === 'entrainement_sujet' && onAllerExercices) {
        onAllerExercices();
      } else if (onOuvrirUltimes) {
        onOuvrirUltimes();
      } else if (position.uniteId) {
        onVoirUnite(position.uniteId);
      } else {
        setReposConfirme(true);
      }
    }
  }

  function lancerSessionDuJour(): void {
    const act = sessionJour.action;
    if (act.type === 'audio_et_fakh') {
      if (onLancerAudioEtFakh) {
        onLancerAudioEtFakh(act.uniteId, act.limitePieges);
        return;
      }
    }
    if (act.type === 'briques' && onBriques) {
      onBriques(act.uniteId);
      return;
    }
    if (act.type === 'mindmap' && onOuvrirMindmap) {
      onOuvrirMindmap();
      return;
    }
    if (act.type === 'readiness' && onOuvrirReadiness) {
      onOuvrirReadiness(act.uniteId);
      return;
    }
    if (act.type === 'sujetsBac') {
      if (energie === 'moyen' && onOuvrirDefiDocumentBac) {
        onOuvrirDefiDocumentBac(act.uniteId);
        return;
      }
      if (onOuvrirSujetsBac) {
        onOuvrirSujetsBac(false);
        return;
      }
      if (onOuvrirUltimes) {
        onOuvrirUltimes();
        return;
      }
    }
    lancerMissionMoteur();
  }

  function lancerDefiDocumentRapide(): void {
    if (onOuvrirDefiDocumentBac) {
      try {
        saveLastResumeState({
          kind: 'chaine',
          label: `تحدّي الوثيقة · ${uniteCourante.unite.titre}`,
          unitId: uniteCourante.unite.id,
        });
        setLastResume(getLastResumeState());
      } catch {
        // no-op
      }
      onOuvrirDefiDocumentBac(uniteCourante.unite.id);
      return;
    }
    if (onOuvrirSujetsBac) {
      onOuvrirSujetsBac(false);
      return;
    }
    lancerSessionDuJour();
  }

  function reprendreDerniereActivite(): void {
    const r = lastResume ?? getLastResumeState();
    if (!r) return;
    if (r.kind === 'bac' && r.bacSujetId && typeof r.bacExoNum === 'number') {
      ouvrirBacPrecision(r.bacSujetId, r.bacExoNum, 'boussole');
      return;
    }
    if (r.kind === 'chaine') {
      setChaineCibleId(r.chainId ?? null);
      return;
    }
    if (r.kind === 'station' && r.stationKey) {
      const sk = r.stationKey;
      if (sk === 'poches' || sk === 'squelette' || sk === 'stylo' || sk === 'texte_schema') {
        if (onOuvrirStationMethode) {
          onOuvrirStationMethode(sk);
          return;
        }
      }
    }
    // station sans cible précise / fallback
    lancerSessionDuJour();
  }

  function validerCorrectionErreur(id: string): void {
    const maj = marquerReussiteErreur(id, { immediat: true });
    setErrorLog(maj);
    setErreurOuverteId(null);
  }

  const invitation =
    aUneMicroVictoire(etat) &&
    !etat.compte &&
    !etat.invitationCompteVue &&
    onCreerCompte &&
    onMasquerInvitation
      ? { creer: onCreerCompte, plusTard: onMasquerInvitation }
      : undefined;

  return (
    <div
      id="home-hero"
      data-testid="home-study-desk"
      dir="rtl"
      className="studio-page mx-auto flex max-w-2xl flex-col gap-4 px-4 pt-5 sm:gap-5 sm:pt-7"
    >
      {showSession5 && (
        <Session5MinRunner
          etat={etat}
          onClose={() => {
            setShowSession5(false);
            setLastResume(getLastResumeState());
          }}
        />
      )}

      {chaineCibleId !== null && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--studio-page,#0f1a17)]/60" dir="rtl">
          <DefiChaineMecanismes
            chainIdInitiale={chaineCibleId || undefined}
            onFermer={() => {
              setChaineCibleId(null);
              setLastResume(getLastResumeState());
            }}
          />
        </div>
      )}

      {/* 1. ترويسة «اليوم» المهيكلة (عنوان فرعي + عنوان رئيسي 2xl) مع العدّ التنازلي للباك */}
      <header className="studio-enter relative flex items-end justify-between gap-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <div className="min-w-0">
          <p className="oeil">مكتب المراجعة</p>
          <h1 className="font-naskh mt-1 text-2xl font-black leading-tight text-[var(--studio-ink)]">
            اليوم
          </h1>
        </div>

        <span
          data-testid="home-bac-countdown"
          className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]"
        >
          باقي <strong className="mx-1 font-black text-[var(--studio-ink)]">{nb(joursRestantsBac)}</strong> يومًا للباك
        </span>
      </header>

      {/* Jalon 2 — جلسة 5 دقائق الآن (مدخل واحد سريع) */}
      <section
        data-testid="home-session5-card"
        aria-label="جلسة 5 دقائق الآن"
        className="studio-card studio-enter border-[var(--studio-brass-border)] p-4 sm:p-5"
        style={{ '--studio-stagger': 0.4 } as React.CSSProperties}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-brass)]">
              جلسة 5 دقائق الآن
            </p>
            <p className="mt-1 text-sm font-black leading-relaxed text-[var(--studio-ink)] sm:text-[15px]">
              {session5Subtitle}
            </p>
            <p className="mt-1 text-[11.5px] text-[var(--studio-ink-muted)]">
              تمرينان قصيران · تصحيح فوري · بلا ضغط.
            </p>
          </div>
          <button
            type="button"
            data-testid="home-session5-start-btn"
            onClick={() => {
              setShowSession5(true);
            }}
            className="studio-cta-primary min-h-[48px] shrink-0 px-4 text-sm"
          >
            <span>ابدأ الآن</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>

        {lastResume && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2">
            <button
              type="button"
              data-testid="home-resume-last-activity"
              onClick={reprendreDerniereActivite}
              className="min-h-[36px] min-w-0 flex-1 truncate text-right text-[12px] font-bold text-[var(--studio-ink)]"
            >
              أكمل من حيث توقّفت: <span className="text-[var(--studio-emerald)]">{lastResume.label}</span> ←
            </button>
            <button
              type="button"
              aria-label="إخفاء"
              data-testid="home-resume-last-activity-dismiss"
              onClick={() => { clearLastResumeState(); setLastResume(null); }}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)]"
            >
              ×
            </button>
          </div>
        )}
      </section>

      {/* بطاقة الاستئناف الهادئة: واصل من حيث توقفت (بضغطة واحدة لآخر تمرين باك) */}
      {repriseBac && (
        <section
          data-testid="home-resume-bac-card"
          aria-label="واصل من حيث توقفت"
          className="studio-card studio-enter flex items-center justify-between gap-3 border-[var(--studio-brass-border)] px-4 py-3"
          style={{ '--studio-stagger': 0.5 } as React.CSSProperties}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold text-[var(--studio-brass)]">
              واصل من حيث توقفت
            </p>
            <p className="truncate text-xs font-black text-[var(--studio-ink)] sm:text-[13px]">
              باك <BdiLtr>{nb(repriseBac.annee)}</BdiLtr> · م{nb(repriseBac.numeroSujet)} · التمرين {nb(repriseBac.exoNum)} ({repriseBac.theme})
            </p>
          </div>
          <button
            type="button"
            data-testid="home-resume-bac-btn"
            onClick={() =>
              ouvrirBacPrecision(repriseBac.sujetId, repriseBac.exoNum, repriseBac.mode)
            }
            className="studio-btn-quiet shrink-0 border-[var(--studio-brass-border)] px-3 py-1.5 text-xs font-black text-[var(--studio-ink)]"
          >
            واصل ←
          </button>
        </section>
      )}

      {/* 2. بطاقة البطل الأكاديمية الوحيدة — «حصة اليوم» */}
      <section
        data-testid="home-daily-session"
        aria-label="حصة اليوم"
        className="studio-hero studio-enter p-5 sm:p-6"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold tracking-wide text-emerald-300/95">
                حصة اليوم
              </span>
              <span className="studio-brass-tag tnum px-2.5 py-0.5 text-[11px]">
                {sessionJour.badgeDuree}
              </span>
            </div>

            {(() => {
              const [titreAction, titreUniteCible] = sessionJour.titre.split(' · ');
              return (
                <h2 className="font-naskh mt-2.5 text-xl font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  <span className="block">{titreAction}</span>
                  {titreUniteCible && (
                    <span className="mt-0.5 block text-base font-extrabold text-emerald-200/95 sm:text-lg">
                      {titreUniteCible}
                    </span>
                  )}
                </h2>
              );
            })()}
            <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#9BB3A8] sm:text-sm">
              {sessionJour.sousTitre}
            </p>
          </div>

          <UnitScienceIcon
            uniteId={uniteCourante.unite.id}
            size="lg"
            variant="hero"
          />
        </div>

        {/* مبدّل الطاقة الزجاجي المطفأ: 5 د / 15 د / 30 د */}
        <div
          className="studio-segment-bar relative z-10 mt-5"
          role="group"
          aria-label="مدة وطاقة حصة اليوم"
        >
          {CHOIX_ENERGIE.map((choix) => {
            const actif = energie === choix.id;
            return (
              <button
                key={choix.id}
                type="button"
                data-testid={`home-energie-${choix.id}`}
                data-active={actif ? 'true' : 'false'}
                aria-pressed={actif}
                onClick={() => setEnergie(choix.id)}
                className="studio-segment-btn flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <span>{choix.label}</span>
                <span className="opacity-60">·</span>
                <span className="tnum opacity-90">{choix.duree}</span>
              </button>
            );
          })}
        </div>

        {/* زرّ الفعل الرئيسي الوحيد في الشاشة */}
        <button
          type="button"
          data-testid="home-btn-daily-session"
          onClick={lancerSessionDuJour}
          className="studio-cta-primary relative z-10 mt-4 w-full px-5 text-[15px]"
        >
          <span>ابدأ الحصة الآن</span>
          <span aria-hidden="true">←</span>
        </button>

        {energie === 'fatigue' && onActiverJourRepos && (
          <div className="relative z-10 mt-3 text-center">
            {jourReposActif ? (
              <p role="status" className="text-xs font-semibold text-emerald-200/85">
                تم تفعيل يوم راحة محفوظ لليوم.
              </p>
            ) : bouclierReposDispo ? (
              <button
                type="button"
                onClick={onActiverJourRepos}
                className="min-h-[34px] text-xs font-semibold text-[#9BB3A8] underline underline-offset-4 transition hover:text-[#F3F6F4]"
              >
                أو فعّل يوم راحة محفوظ لليوم
              </button>
            ) : null}
          </div>
        )}

        {reposConfirme && (
          <p role="status" className="relative z-10 mt-3 text-center text-xs font-semibold text-emerald-200/90">
            تمّت مراجعة اليوم — التثبيت العميق يحدث أثناء الراحة.
          </p>
        )}
      </section>

      {/* بوصلة التوجيه الحتمية — صوت واحد فقط («الخطوة التالية») */}
      {recommandationBoussole && onLancerRecommandation && onIgnorerRecommandation && (
        <BandeauBoussole
          recommandation={recommandationBoussole}
          onLancer={onLancerRecommandation}
          onReporter={onIgnorerRecommandation}
        />
      )}

      {/* SRS flashcards — يظهر فقط عند وجود بطاقات مستحقة */}
      {dueSrsCount > 0 && onOuvrirFlashcards && (
        <button
          type="button"
          onClick={onOuvrirFlashcards}
          data-testid="home-srs-card"
          className="studio-card studio-enter flex w-full items-center justify-between gap-3 border-[var(--studio-border)] p-4 text-right"
          style={{ '--studio-stagger': 1.45 } as React.CSSProperties}
        >
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">تثبيت سريع</p>
            <p className="mt-1 text-sm font-black text-[var(--studio-ink)]">
              مراجعة سريعة بالبطاقات (<BdiLtr>{nb(dueSrsCount)}</BdiLtr>)
            </p>
            <p className="mt-1 text-[11.5px] text-[var(--studio-ink-muted)]">ثبّت أخطاءك والمفاهيم الأهم قبل أن تتراكم.</p>
          </div>
          <span className="studio-pill shrink-0 px-3 py-2 text-[11px] font-bold text-[var(--studio-ink)]">ابدأ</span>
        </button>
      )}

      {/* طابور التكرار المتباعد يظهر فقط إن لم تكن بوصلة التوجيه نشطة (ضمان صوت واحد وحيد) */}
      {!recommandationBoussole && !onLancerRecommandation && premiereErreur && (
        <section
          data-testid="home-error-queue-card"
          aria-label="أخطاء لازم تتصلّح اليوم"
          className="studio-card studio-enter space-y-3 border-rose-500/35 p-4"
          style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
              <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                أخطاء لازم تتصلّح اليوم
              </h2>
            </div>
            <span className="tnum rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-black text-rose-700 dark:text-rose-300">
              <BdiLtr>{nb(fileErreursJour.length)}</BdiLtr> للمراجعة
            </span>
          </div>

          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-extrabold">
              <span className="rounded-md bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[var(--studio-emerald)]">
                {COMPETENCES_ONEC_META[premiereErreur.competence].titre}
              </span>
              {UNITE_PAR_ID[premiereErreur.uniteId] && (
                <span className="text-[var(--studio-ink-muted)]">
                  · {UNITE_PAR_ID[premiereErreur.uniteId].titre}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
              {premiereErreur.titre}
            </p>
            <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              {premiereErreur.detail}
            </p>

            {erreurOuverteId === premiereErreur.id ? (
              <div
                data-testid="home-error-inline-fix"
                className="mt-3 space-y-2.5 border-t border-[var(--studio-border)] pt-2.5"
              >
                {premiereErreur.piege && (
                  <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11.5px] font-bold leading-relaxed text-[var(--studio-ink)]">
                    قاعدة المصحّح: {premiereErreur.piege}
                  </p>
                )}
                {premiereErreur.questionReessai && premiereErreur.choixReessai ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-extrabold text-[var(--studio-ink)]">
                      {premiereErreur.questionReessai}
                    </p>
                    {premiereErreur.choixReessai.map((ch, idx) => {
                      const estBon = idx === premiereErreur.bonneReponseIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setChoixReessaiHomeIdx(idx);
                            if (estBon) {
                              validerCorrectionErreur(premiereErreur.id);
                              setChoixReessaiHomeIdx(null);
                            }
                          }}
                          className={`w-full rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                            choixReessaiHomeIdx === idx && !estBon
                              ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
                          }`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="home-error-remediate-btn"
                      onClick={() => {
                        const rep = ciblerReparationErreur(premiereErreur, etat);
                        setErreurOuverteId(null);
                        if (onLancerCibleBoussole) {
                          onLancerCibleBoussole(rep.cible);
                        } else if (rep.cible.kind === 'bac') {
                          ouvrirBacPrecision(rep.cible.sujetId, rep.cible.exoNum, 'boussole');
                        } else if (rep.cible.kind === 'lecon' && onOuvrirLecon) {
                          onOuvrirLecon(rep.cible.lessonId);
                        } else if (premiereErreur.sujetId && premiereErreur.exoNum) {
                          ouvrirBacPrecision(premiereErreur.sujetId, premiereErreur.exoNum, 'boussole');
                        }
                      }}
                      className="studio-cta-primary min-h-[38px] flex-1 px-3 text-xs"
                    >
                      أصلح هذا الخطأ الآن ←
                    </button>
                    {premiereErreur.sujetId && premiereErreur.exoNum && (
                      <button
                        type="button"
                        onClick={() =>
                          ouvrirBacPrecision(premiereErreur.sujetId!, premiereErreur.exoNum!, 'boussole')
                        }
                        className="studio-btn-quiet min-h-[38px] px-3 text-xs font-extrabold"
                      >
                        افتح تمرين الباك ←
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="home-error-fix-btn"
                  onClick={() => setErreurOuverteId(premiereErreur.id)}
                  className="studio-btn-quiet border-rose-500/35 px-3 py-1.5 text-xs font-black text-[var(--studio-ink)]"
                >
                  صحّح هذا الخطأ الآن (20 ثا) ←
                </button>
                {premiereErreur.sujetId && premiereErreur.exoNum && (
                  <button
                    type="button"
                    onClick={() =>
                      ouvrirBacPrecision(premiereErreur.sujetId!, premiereErreur.exoNum!, 'boussole')
                    }
                    className="px-2 py-1.5 text-[11px] font-extrabold text-[var(--studio-emerald)] hover:underline"
                  >
                    أعد التمرين في الباك
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. بطاقتان أكاديميتان ثانويتان متوازنتان أسفل البطل */}
      <section
        data-testid="home-quick-strip"
        aria-label="أدوات المراجعة المركّزة"
        className="studio-enter grid grid-cols-1 gap-3 sm:grid-cols-2"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        {onOuvrirExamenDemain && (
          <button
            type="button"
            data-testid="home-btn-survie-top"
            onClick={() => onOuvrirExamenDemain(uniteCourante.unite.id)}
            className="studio-card studio-card-interactive flex min-h-[84px] items-center gap-3.5 p-4 text-right border-[var(--studio-brass-border)]"
          >
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]"
              aria-hidden="true"
            >
              <ShieldAlert className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-naskh truncate text-[15px] font-black text-[var(--studio-ink)]">
                  خطة إنقاذ الفرض
                </h2>
                {!passActif && (
                  <span
                    className="studio-lock-glyph shrink-0 text-[var(--studio-brass)]"
                    aria-label="Pass Bac"
                  />
                )}
              </div>
              <p className="mt-1 line-clamp-1 text-xs font-medium text-[var(--studio-ink-muted)]">
                مراجعة مركّزة 25 د لوحدتك الحالية
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          data-testid="home-btn-quick-fix"
          onClick={lancerDefiDocumentRapide}
          className="studio-card studio-card-interactive flex min-h-[84px] items-center gap-3.5 p-4 text-right"
        >
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
            aria-hidden="true"
          >
            <LineChart className="h-6 w-6" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-naskh truncate text-[15px] font-black text-[var(--studio-ink)]">
              تحدّي وثيقة باك (5 د)
            </h2>
            <p className="mt-1 line-clamp-1 text-xs font-medium text-[var(--studio-ink-muted)]">
              منحنى أو جدول حقيقي باللمس
            </p>
          </div>
        </button>
      </section>

      {/* دعوة هادئة لحفظ التقدّم بعد أول إنجاز فعلي فقط */}
      {invitation && (
        <section
          aria-label="حفظ تقدّمك"
          className="studio-card studio-enter flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
          style={{ '--studio-stagger': 3 } as React.CSSProperties}
        >
          <p className="font-semibold text-[var(--studio-ink-muted)]">
            {syncActive()
              ? 'احفظ تقدّمك بحساب مجاني لتواصل المراجعة من أي جهاز.'
              : 'أضف اسمك وولايتك ليظهر في ورقة المراجعة القابلة للطباعة.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={invitation.creer}
              className="studio-btn-quiet px-3 py-1.5 text-xs font-extrabold"
            >
              {syncActive() ? 'حفظ التقدّم' : 'إضافة الاسم'}
            </button>
            <button
              type="button"
              onClick={invitation.plusTard}
              className="px-2 py-1.5 text-xs font-semibold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
            >
              لاحقًا
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
