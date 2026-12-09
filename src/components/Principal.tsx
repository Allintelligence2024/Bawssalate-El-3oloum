// الرئيسية («اليوم») — شاشة هادئة ومباشرة لتلميذ البكالوريا (علوم تجريبية):
//   1) وحدتك الحالية + نقطتك الحقيقية على /20 (بلا إرباك 0/67 بنية ولا XP)
//   2) «واش راك دير درك؟» — 3 اختيارات عملية تغطّي احتياجك الحقيقي (بعد اليوتيوب · الورقة والمنهجية · فرض غدوة)
//   3) حصّة اليوم الموحّدة (تتكيّف مع طاقتك: عيان / لاباس / في الفورمة) + إيقاع الأسبوع الهادئ
//   * خطة الـ 30 يومًا ومواضيع الباك تبقى في طيّ اختياري هادئ في الأسفل دون ازدحام.

import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import type { ItemChemin } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui, formatJourAr, joursNb, nb, salue } from '../utils/dates';
import {
  planIntensif,
  positionClasse,
  prochaineAction,
  rythmeSemaine,
} from '../utils/moteur';
import { missionDuJour } from '../utils/planDuJour';
import {
  bouclierReposDisponibleSemaine,
  jourReposActifAujourdhui,
  joursConsecutifsAvecBouclier,
} from '../utils/xp';
import {
  resumerNoteBac,
  resumerUniteCourante,
} from '../utils/accueilSimplifie';
import { calculerSessionJour } from '../utils/moteurSessionJour';
import { syncActive } from '../utils/sync';
import type { Energie } from './GuideAccueil';
import CartePlan30Jours from './CartePlan30Jours';
import {
  IcoBouclier,
  IcoBoussole,
  IcoEclair,
  IcoFlamme,
  IcoLune,
  IcoSoleil,
  IcoVerifie,
} from './Icones';
import { BdiLtr } from './BdiLtr';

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

const JOURS_COURTS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

const CHOIX_ENERGIE: {
  id: Energie;
  label: string;
  duree: string;
}[] = [
  { id: 'fatigue', label: 'عيان', duree: '3 د' },
  { id: 'moyen', label: 'لاباس', duree: '8 د' },
  { id: 'forme', label: 'في الفورمة', duree: '20 د' },
];

function jourCourtSemaine(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return JOURS_COURTS_AR[d.getDay()] ?? '';
}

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
  onBasculerJourPlan30,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirBaniTexte,
  onOuvrirYoutubeCheck,
  onOuvrirReadiness,
  onOuvrirExamenDemain,
  onRelancerOnboarding,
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
  const rythme = rythmeSemaine(etat);
  const position = positionClasse(etat);
  const intensif = planIntensif(etat);
  const auj = aujourdhui();
  const joursRepos = etat.rythmeBienveillant?.joursRepos ?? [];
  const jours = joursConsecutifsAvecBouclier(etat.journal, joursRepos, auj);
  const bouclierReposDispo = bouclierReposDisponibleSemaine(joursRepos, auj);
  const jourReposActif = jourReposActifAujourdhui(joursRepos, auj);

  const uniteCourante = resumerUniteCourante(etat);
  const noteBac = resumerNoteBac(etat);
  const sessionJour = calculerSessionJour({
    energie,
    uniteLycee: uniteCourante.unite,
    etat,
    mission: planMission.mission,
  });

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
    if (act.type === 'briques') {
      if (onBriques) {
        onBriques(act.uniteId);
        return;
      }
    }
    if (act.type === 'mindmap') {
      if (onOuvrirMindmap) {
        onOuvrirMindmap();
        return;
      }
    }
    if (act.type === 'readiness') {
      if (onOuvrirReadiness) {
        onOuvrirReadiness(act.uniteId);
        return;
      }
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
      className="ecran-maquette mx-auto max-w-3xl space-y-4 px-4 pb-24 pt-4 lg:px-6 lg:pb-12"
    >
      {/* ═══ المنطقة 1: ترويسة مضغوطة (الترحيب + السلسلة + شريط وحدتك و /20) ═══ */}
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-naskh truncate text-xl font-black tracking-tight text-ink sm:text-2xl">
              {etat.nom && etat.nom !== 'تلميذ' ? `${salue()}، ${etat.nom}` : salue()}
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs font-semibold text-mute">
              <span>{formatJourAr(auj)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-bold text-honey-ink tnum">
                <span className="h-3.5 w-3.5" aria-hidden="true">
                  <IcoFlamme />
                </span>
                {jours > 0 ? joursNb(jours) : 'ابدأ سلسلتك اليوم'}
              </span>
            </p>
          </div>

          {onOuvrirReadiness && (
            <button
              type="button"
              data-testid="home-btn-readiness"
              onClick={() => onOuvrirReadiness(uniteCourante.unite.id)}
              className="btn btn-secondary min-h-[40px] shrink-0 whitespace-nowrap px-3 text-xs font-extrabold"
            >
              {noteBac.mesuree && noteBac.derniereNote !== null ? (
                <BdiLtr>{noteBac.derniereNote.toFixed(2)} / 20</BdiLtr>
              ) : (
                <>
                  قيس مستواك <BdiLtr>(/20)</BdiLtr>
                </>
              )}
            </button>
          )}
        </div>

        {/* شريط الوحدة الحالية بنقرة واحدة للتغيير */}
        <div
          aria-label="ملخّص وحدتك ومستواك"
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-3.5 py-2.5"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-naskh text-sm font-black text-ink">
              الوحدة {nb(uniteCourante.unite.numero)} · {uniteCourante.unite.titre}
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/80">
                <div
                  className="h-full rounded-full bg-forest transition-all duration-300"
                  style={{
                    width: `${Math.max(uniteCourante.leconsFaites > 0 ? 6 : 0, uniteCourante.pourcentage)}%`,
                  }}
                />
              </div>
              <span className="tnum shrink-0 text-[11px] font-bold text-mute">
                <BdiLtr>
                  {uniteCourante.leconsFaites} / {uniteCourante.leconsTotal}
                </BdiLtr>
              </span>
            </div>
          </div>

          {onRelancerOnboarding && (
            <button
              type="button"
              onClick={onRelancerOnboarding}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-forest transition hover:border-forest whitespace-nowrap"
            >
              <span>تغيير</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* ═══ المنطقة 2: بطاقة حصّة اليوم الوحيدة (زر أخضر رئيسي واحد = نقرة واحدة للسؤال 1) ═══ */}
      <section className="hero-quest" aria-label="حصّة اليوم">
        <div className="leaf-glow" aria-hidden="true" />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="kicker">
              <span className="ico" aria-hidden="true">
                <IcoBoussole />
              </span>
              حصّة اليوم · {sessionJour.badgeDuree}
            </p>
            <h2 className="mt-1 text-lg font-black leading-snug text-[#f7fbf8]">
              {sessionJour.titre}
            </h2>
          </div>
          <img
            src="/mascotte.webp"
            alt="مستكشف بوصلة العلوم"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-xl bg-white/10 p-1 object-contain"
          />
        </div>
        <p className="relative z-10 mt-1.5 text-[13px] font-semibold leading-relaxed text-[#dcebd6]">
          {sessionJour.sousTitre}
        </p>

        {/* مبدّل الطاقة المدمج */}
        <div
          className="relative z-10 mt-3.5 grid grid-cols-3 gap-1.5 rounded-xl bg-black/25 p-1"
          role="group"
          aria-label="كيف حالك اليوم"
        >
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
                className={`flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-1 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  actif
                    ? 'bg-[#f7fbf8] text-[#16352a] shadow-sm'
                    : 'text-[#eaf5e9]/90 hover:bg-white/10'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <Icone />
                  </span>
                  <span>{choix.label}</span>
                </span>
                <span className={`text-[10px] font-bold ${actif ? 'text-[#2b5a47]' : 'text-[#cde8b8]/85'}`}>
                  {choix.duree}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="home-btn-daily-session"
          className="btn-hero relative z-10 w-full justify-center"
          onClick={lancerSessionDuJour}
        >
          {sessionJour.libelleBouton}
        </button>

        {energie === 'fatigue' && onActiverJourRepos && (
          <div className="relative z-10 mt-2">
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

      {/* ═══ المنطقة 3: صفّان ثانويان فقط (عندي فرض غدًا | صيّاد الفخاخ) ═══ */}
      <section aria-label="وصول سريع" className="grid grid-cols-2 gap-2.5">
        {onOuvrirExamenDemain && (
          <button
            type="button"
            data-testid="home-btn-survie-top"
            onClick={() => onOuvrirExamenDemain(uniteCourante.unite.id)}
            className="carte-interactive flex min-h-[68px] flex-col justify-between rounded-2xl border border-honey-line bg-honey-soft/55 p-3 text-right hover:border-honey"
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span className="font-naskh text-sm font-black text-ink">عندي فرض غدًا</span>
              {!passActif && (
                <Lock className="h-3.5 w-3.5 shrink-0 text-honey-ink" aria-label="يتطلّب Pass Bac" />
              )}
            </div>
            <span className="text-[11px] font-semibold text-ink-soft">خطة إنقاذ 25 د</span>
          </button>
        )}

        {onFakh && (
          <button
            type="button"
            data-testid="home-btn-fakh-quick"
            onClick={() => onFakh(uniteCourante.unite.id, true)}
            className="carte-interactive flex min-h-[68px] flex-col justify-between rounded-2xl border border-line bg-paper p-3 text-right hover:border-forest/50 hover:bg-sage-soft/25"
          >
            <span className="font-naskh text-sm font-black text-ink">صيّاد الفخاخ</span>
            <span className="text-[11px] font-semibold text-ink-soft">3 دقائق · بلا كتابة</span>
          </button>
        )}
      </section>

      {/* دعوة اختيارية لطيفة بعد أول انتصار فقط (زر ثانوي لحفظ قاعدة الزر الرئيسي الوحيد) */}
      {invitation && (
        <section className="card border-gold-soft p-4" aria-label="حفظ التقدّم">
          <p className="text-sm font-black text-forest-deep">أوّل انتصار — نحفظوه؟</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            {syncActive()
              ? 'تقدّمك محفوظ على هذا الهاتف. حساب مجّاني يخلّيه يتبعك إذا بدّلت الجهاز.'
              : 'تقدّمك محفوظ محليًّا. سجّل اسمك وولايتك واحتفظ بنسخة JSON من إعداداتك.'}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="btn btn-secondary min-h-[42px] flex-1 text-xs font-extrabold"
              onClick={invitation.creer}
            >
              {syncActive() ? 'أنشئ حسابي' : 'سجّل اسمي وولايتي'}
            </button>
            <button
              type="button"
              className="btn btn-ghost min-h-[42px] px-3 text-xs"
              onClick={invitation.plusTard}
            >
              نكمّل هكذا
            </button>
          </div>
        </section>
      )}

      {/* المراجعة المكثّفة عند ≤ 60 يومًا فقط */}
      {intensif && (
        <section className="card p-4" aria-label="المراجعة المكثّفة">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-naskh text-base font-black text-ink">
              المراجعة المكثّفة · {intensif.phase}
            </h3>
            <span className="tnum text-xs font-extrabold text-honey-ink">
              {intensif.joursRestants !== null ? `باقي ${nb(intensif.joursRestants)} يومًا` : ''}
            </span>
          </div>
          {onOuvrirSujetsBac && !intensif.sujetFait && (
            <button
              type="button"
              className="btn btn-secondary mt-3 min-h-[44px] w-full text-xs font-extrabold"
              onClick={() => onOuvrirSujetsBac(true)}
            >
              ابدأ موضوع هذا الأسبوع بوضع الورقة والقلم ←
            </button>
          )}
        </section>
      )}

      {/* طيّ هادئ ومطوي افتراضيًّا: أدوات سريعة + إيقاع الأسبوع + خطة الـ 30 يومًا */}
      <details className="rounded-2xl border border-line bg-paper p-4">
        <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-ink">
          <span>المزيد: واش راك دير درك؟ · إيقاع الأسبوع · خطة 30 يومًا</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
        </summary>

        <div className="mt-4 space-y-4 border-t border-line pt-4">
          {/* واش راك دير درك؟ */}
          <section className="space-y-2.5" aria-label="واش راك دير درك؟">
            <h2 className="font-naskh text-sm font-black text-ink">واش راك دير درك؟</h2>

            {onOuvrirYoutubeCheck && (
              <button
                type="button"
                data-testid="home-btn-youtube"
                onClick={() => onOuvrirYoutubeCheck(uniteCourante.unite.id)}
                className="carte-interactive flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border border-line bg-bg/60 p-3.5 text-right hover:border-forest/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-naskh text-sm font-black text-ink">كملت فيديو في اليوتيوب؟</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    5 أسئلة في «{uniteCourante.unite.titre}» لكسر وهم الفهم.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-black text-forest">ابدأ ←</span>
              </button>
            )}

            {(onOuvrirBaniTexte || onOuvrirUltimes) && (
              <div className="grid gap-2 sm:grid-cols-2">
                {onOuvrirBaniTexte && (
                  <button
                    type="button"
                    data-testid="home-btn-bani"
                    onClick={() => onOuvrirBaniTexte(uniteCourante.unite.id)}
                    className="btn btn-secondary min-h-[44px] w-full text-xs font-extrabold whitespace-nowrap"
                  >
                    باني النص العلمي (<BdiLtr>5 ن</BdiLtr>)
                  </button>
                )}
                {onOuvrirUltimes && (
                  <button
                    type="button"
                    data-testid="home-btn-ultimes"
                    onClick={onOuvrirUltimes}
                    className="btn btn-secondary min-h-[44px] w-full text-xs font-extrabold whitespace-nowrap"
                  >
                    وثائق ومنحنيات الباك
                  </button>
                )}
              </div>
            )}
          </section>

          {/* إيقاع الأسبوع البسيط */}
          <section className="card rhythm" aria-label="إيقاع الأسبوع">
            <div className="head-row">
              <h3>إيقاع هذا الأسبوع</h3>
              <span className="tnum text-xs font-extrabold text-forest">
                {nb(rythme.jours)} من {nb(rythme.cible)} أيام
              </span>
            </div>
            <div className="week-dots">
              {rythme.sept.map((j) => (
                <div
                  key={j.iso}
                  className={`day ${j.actif ? 'done' : ''} ${j.aujourdhui ? 'today' : ''}`.trim()}
                >
                  <span className="bead" aria-hidden="true">
                    {j.actif ? (
                      <span className="block h-3 w-3">
                        <IcoVerifie />
                      </span>
                    ) : null}
                  </span>
                  <span>{j.aujourdhui ? 'اليوم' : jourCourtSemaine(j.iso)}</span>
                </div>
              ))}
            </div>
          </section>

          {onOuvrirSujetsBac && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-bg/60 p-3.5">
              <div>
                <p className="text-sm font-extrabold text-ink">
                  مواضيع البكالوريا الرسمية (<BdiLtr>2013–2026</BdiLtr>)
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  30 موضوعًا بالوثائق المرسومة ومحاكاة <BdiLtr>4 سا 30 د</BdiLtr>.
                </p>
              </div>
              <button
                type="button"
                data-testid="home-btn-sujets-bac"
                onClick={() => onOuvrirSujetsBac(false)}
                className="btn btn-secondary min-h-[42px] shrink-0 px-3.5 text-xs font-extrabold whitespace-nowrap"
              >
                افتح المواضيع ←
              </button>
            </div>
          )}

          <CartePlan30Jours
            etat={etat}
            onBasculerJourFait={(cle) => onBasculerJourPlan30?.(cle)}
            onOuvrirLecon={onOuvrirLecon}
            onDemarrerRevision={onDemarrerRevision}
            onOuvrirExamen={onOuvrirUltimes}
            onOuvrirFakh={onFakh}
          />
        </div>
      </details>
    </div>
  );
}
