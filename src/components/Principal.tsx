// الرئيسية («اليوم») — شاشة «طريق واحد» بلا تمرير:
//   1) ترحيب هادئ + سلسلة الأيام فقط
//   2) بطاقة «حصّة اليوم» الموحّدة بمبدّل طاقة منزلق (عيان / لاباس / في الفورمة) وزر «ابدأ» واحد
//   3) شريط سفلي ببطاقتين سريعتين فقط: «عندي فرض غدًا» و«كملت فيديو يوتيوب؟»

import { useState } from 'react';
import { Flame, Lock, PlayCircle } from 'lucide-react';
import type { ItemChemin } from '../data/programme';
import type { Energie, Etat } from '../types';
import { aujourdhui, formatJourAr, joursNb, nb, salue } from '../utils/dates';
import { positionClasse, prochaineAction } from '../utils/moteur';
import { missionDuJour } from '../utils/planDuJour';
import {
  bouclierReposDisponibleSemaine,
  jourReposActifAujourdhui,
  joursConsecutifsAvecBouclier,
} from '../utils/xp';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { calculerSessionJour } from '../utils/moteurSessionJour';
import { syncActive } from '../utils/sync';
import {
  IcoBouclier,
  IcoBoussole,
  IcoEclair,
  IcoFlamme,
  IcoLune,
  IcoSoleil,
} from './Icones';

interface Props {
  etat: Etat;
  onOuvrirItem: (item: ItemChemin) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
  onVoirUnite: (uniteId: string) => void;
  onOuvrirLecon?: (lessonId: string) => void;
  onBasculerJourPlan30?: (cle: string) => void;
  onOuvrirUltimes?: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onOuvrirExamenDemain?: (uniteId?: string) => void;
  onRelancerOnboarding?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onDefi60?: () => void;
  onSprint3Min?: (zen?: boolean) => void;
  onActiverJourRepos?: () => void;
  onFakh?: (uniteId?: string, autoDemarrer?: boolean, limitePieges?: number) => void;
  onBriques?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string, limitePieges?: number) => void;
  onOuvrirMindmap?: () => void;
  onCreerCompte?: () => void;
  onMasquerInvitation?: () => void;
  onAllerExercices?: () => void;
  passActif?: boolean;
}

const CHOIX_ENERGIE: {
  id: Energie;
  label: string;
  duree: string;
}[] = [
  { id: 'fatigue', label: 'عيان', duree: '3 د' },
  { id: 'moyen', label: 'لاباس', duree: '8 د' },
  { id: 'forme', label: 'في الفورمة', duree: '20 د' },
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
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirYoutubeCheck,
  onOuvrirReadiness,
  onOuvrirExamenDemain,
  onSprint3Min,
  onActiverJourRepos,
  onFakh,
  onBriques,
  onLancerAudioEtFakh,
  onOuvrirMindmap,
  onCreerCompte,
  onMasquerInvitation,
  onAllerExercices,
  passActif = false,
}: Props) {
  const [energie, setEnergie] = useState<Energie>('moyen');
  const [reposConfirme, setReposConfirme] = useState(false);

  const action = prochaineAction(etat);
  const planMission = missionDuJour(etat);
  const position = positionClasse(etat);
  const auj = aujourdhui();
  const joursRepos = etat.rythmeBienveillant?.joursRepos ?? [];
  const jours = joursConsecutifsAvecBouclier(etat.journal, joursRepos, auj);
  const bouclierReposDispo = bouclierReposDisponibleSemaine(joursRepos, auj);
  const jourReposActif = jourReposActifAujourdhui(joursRepos, auj);

  const uniteCourante = resumerUniteCourante(etat);
  const sessionJour = calculerSessionJour({
    energie,
    uniteLycee: uniteCourante.unite,
    etat,
    mission: planMission.mission,
  });

  const energieIndex = CHOIX_ENERGIE.findIndex((c) => c.id === energie);

  function lancerMissionMoteur(): void {
    if (action.type === 'reprise' || action.type === 'nouvelle') {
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
      if (onFakh) {
        onFakh(act.uniteId, true, act.limitePieges);
        return;
      }
      if (onSprint3Min) {
        onSprint3Min(true);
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
      dir="rtl"
      className="ecran-maquette mx-auto flex max-w-2xl flex-col gap-4 px-4 pb-24 pt-5 sm:gap-5 sm:pt-7 lg:pb-12"
    >
      {/* 1. ترويسة خفيفة: الترحيب وسلسلة الأيام فقط */}
      <header className="stagger-item flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-naskh truncate text-2xl font-black tracking-tight text-ink">
            {etat.nom && etat.nom !== 'تلميذ' ? `${salue()}، ${etat.nom}` : salue()}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-mute">{formatJourAr(auj)}</p>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-honey-line bg-honey-soft/65 px-3 py-2 text-xs font-black text-honey-ink tnum"
          aria-label="سلسلة أيامك"
        >
          <span className="h-4 w-4 shrink-0" aria-hidden="true">
            <IcoFlamme />
          </span>
          <span>{jours > 0 ? joursNb(jours) : 'اليوم الأول'}</span>
        </span>
      </header>

      {/* 2. قلب الشاشة: بطاقة واحدة فقط «حصّة اليوم» بزر تشغيل واحد */}
      <section
        data-testid="home-daily-session"
        className="hero-quest stagger-item stagger-1"
        aria-label="حصّة اليوم"
      >
        <div className="leaf-glow" aria-hidden="true" />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="kicker">
                <span className="ico" aria-hidden="true">
                  <IcoBoussole />
                </span>
                حصّة اليوم · {sessionJour.badgeDuree}
              </p>
              <span className="rounded-lg bg-white/12 px-2 py-0.5 text-[11px] font-bold text-[#e7f5e4]">
                الوحدة {nb(uniteCourante.unite.numero)}
              </span>
            </div>

            <div key={energie} className="session-swap">
              <h2 className="font-naskh mt-2 text-xl font-black leading-snug text-[#f7fbf8] sm:text-2xl">
                {sessionJour.titre}
              </h2>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-[#dcebd6] sm:text-sm">
                {sessionJour.sousTitre}
              </p>
            </div>
          </div>

          <img
            src="/mascotte.webp"
            alt="مستكشف بوصلة العلوم"
            width={60}
            height={60}
            className="hero-mascot-float h-14 w-14 shrink-0 rounded-2xl bg-white/12 p-1.5 object-contain sm:h-16 sm:w-16"
          />
        </div>

        {/* مبدّل الطاقة المنزلق (عيان / لاباس / في الفورمة) */}
        <div
          className="relative z-10 mt-5 grid grid-cols-3 rounded-xl bg-black/25 p-1"
          role="group"
          aria-label="كيف حالك اليوم"
        >
          <span
            className="energie-glider"
            data-index={energieIndex >= 0 ? energieIndex : 1}
            aria-hidden="true"
          />
          {CHOIX_ENERGIE.map((choix) => {
            const actif = energie === choix.id;
            const Icone =
              choix.id === 'fatigue' ? IcoLune : choix.id === 'moyen' ? IcoSoleil : IcoEclair;
            return (
              <button
                key={choix.id}
                type="button"
                data-testid={`home-energie-${choix.id}`}
                aria-pressed={actif}
                onClick={() => setEnergie(choix.id)}
                className={`relative z-10 flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  actif ? 'text-[#16352a]' : 'text-[#eaf5e9]/90 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <Icone />
                  </span>
                  <span>{choix.label}</span>
                </span>
                <span
                  className={`text-[10px] font-bold ${
                    actif ? 'text-[#2b5a47]' : 'text-[#cde8b8]/85'
                  }`}
                >
                  {choix.duree}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="home-btn-daily-session"
          className="btn-hero relative z-10 mt-4 w-full justify-center"
          onClick={lancerSessionDuJour}
        >
          {sessionJour.libelleBouton}
        </button>

        {energie === 'fatigue' && onActiverJourRepos && (
          <div className="relative z-10 mt-2.5 text-center">
            {jourReposActif ? (
              <p role="status" className="text-xs font-bold text-[#cde8b8]">
                يوم راحة محمي مفعّل لليوم — سلسلتك محفوظة.
              </p>
            ) : bouclierReposDispo ? (
              <button
                type="button"
                onClick={onActiverJourRepos}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[#cde8b8] underline underline-offset-4 hover:text-paper"
              >
                <span className="h-3.5 w-3.5" aria-hidden="true">
                  <IcoBouclier />
                </span>
                أو فعّل يوم راحة محمي (يحفظ السلسلة)
              </button>
            ) : null}
          </div>
        )}

        {reposConfirme && (
          <p className="hero-statut">
            يكفي اليوم — خذ استراحة، فالتثبيت يحدث أثناء الراحة.
          </p>
        )}
      </section>

      {/* 3. شريط سفلي ببطاقتين سريعتين فقط: فرض غدًا + بعد اليوتيوب */}
      {(onOuvrirExamenDemain || onOuvrirYoutubeCheck) && (
        <div
          data-testid="home-quick-strip"
          className="stagger-item stagger-2 grid grid-cols-2 gap-2.5 sm:gap-3"
        >
          {onOuvrirExamenDemain && (
            <button
              type="button"
              data-testid="home-btn-survie-top"
              onClick={() => onOuvrirExamenDemain(uniteCourante.unite.id)}
              className="carte-interactive group flex min-h-[72px] items-center gap-2.5 rounded-2xl border border-honey-line bg-honey-soft/55 px-2.5 py-3 text-right hover:border-honey hover:bg-honey-soft sm:gap-3 sm:px-3.5"
            >
              <span
                className="icon-tile grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-honey-ink text-paper sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Flame className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-naskh block text-[13px] font-black leading-tight text-ink sm:text-sm">
                  عندي فرض غدًا
                </span>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-honey-ink">
                  {!passActif && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span>إنقاذ 25 د</span>
                </span>
              </span>
            </button>
          )}

          {onOuvrirYoutubeCheck && (
            <button
              type="button"
              data-testid="home-btn-youtube"
              onClick={() => onOuvrirYoutubeCheck(uniteCourante.unite.id)}
              className="carte-interactive group flex min-h-[72px] items-center gap-2.5 rounded-2xl border border-line bg-paper px-2.5 py-3 text-right hover:border-forest/50 hover:bg-sage-soft/35 sm:gap-3 sm:px-3.5"
            >
              <span
                className="icon-tile grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <PlayCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-naskh block text-[13px] font-black leading-tight text-ink sm:text-sm">
                  كملت فيديو يوتيوب؟
                </span>
                <span className="mt-1 block text-[11px] font-bold text-forest">
                  تثبيت 5 أسئلة
                </span>
              </span>
            </button>
          )}
        </div>
      )}

      {/* دعوة خفيفة لحفظ التقدّم بعد أوّل انتصار فقط */}
      {invitation && (
        <section
          aria-label="حفظ تقدّمك"
          className="stagger-item stagger-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-paper px-4 py-3 text-xs"
        >
          <p className="font-semibold text-ink-soft">
            {syncActive()
              ? 'أوّل انتصار! احفظ تقدّمك بحساب مجاني لتكمل من أي جهاز.'
              : 'أوّل انتصار! أضف ملفّك المحلي ليظهر في ورقة المراجعة A4.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={invitation.creer}
              className="rounded-lg bg-forest px-3 py-1.5 font-extrabold text-paper"
            >
              {syncActive() ? 'أنشئ حسابي' : 'سجّل اسمي وولايتي'}
            </button>
            <button
              type="button"
              onClick={invitation.plusTard}
              className="rounded-lg px-2 py-1.5 font-bold text-mute hover:text-ink"
            >
              {syncActive() ? 'نكمّل بلا حساب' : 'نكمّل هكذا'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
