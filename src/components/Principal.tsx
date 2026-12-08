// الرئيسية («اليوم») — شاشة هادئة ومباشرة لتلميذ البكالوريا (علوم تجريبية):
//   1) وحدتك الحالية + نقطتك الحقيقية على /20 (بلا إرباك 0/67 بنية ولا XP)
//   2) «واش راك دير درك؟» — 3 اختيارات عملية تغطّي احتياجك الحقيقي (بعد اليوتيوب · الورقة والمنهجية · فرض غدوة)
//   3) حصّة اليوم الموحّدة (تتكيّف مع طاقتك: عيان / لاباس / في الفورمة) + إيقاع الأسبوع الهادئ
//   * خطة الـ 30 يومًا ومواضيع الباك تبقى في طيّ اختياري هادئ في الأسفل دون ازدحام.

import { useState } from 'react';
import { UNITES, type ItemChemin } from '../data/programme';
import type { Etat } from '../types';
import type { VictoireBac } from '../utils/pointsBacProteges';
import { aujourdhui, formatJourAr, joursNb, nb, salue } from '../utils/dates';
import {
  planIntensif,
  positionClasse,
  prochaineAction,
  rythmeSemaine,
} from '../utils/moteur';
import { missionDuJour } from '../utils/planDuJour';
import { genererPlan30JoursScience } from '../utils/plan30Jours';
import {
  bouclierReposDisponibleSemaine,
  jourReposActifAujourdhui,
  joursConsecutifsAvecBouclier,
} from '../utils/xp';
import {
  resumerNoteBac,
  resumerUniteCourante,
  sessionJourSelonEnergie,
} from '../utils/accueilSimplifie';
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
  derniereVictoire?: VictoireBac | null;
  onFermerVictoire?: () => void;
  onDefi60?: () => void;
  onSprint3Min?: (zen?: boolean) => void;
  onActiverJourRepos?: () => void;
  onFakh?: () => void;
  onBriques?: () => void;
  onCreerCompte?: () => void;
  onMasquerInvitation?: () => void;
  onAllerExercices?: () => void;
}

const JOURS_COURTS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

const CHOIX_ENERGIE: {
  id: Energie;
  label: string;
  duree: string;
}[] = [
  { id: 'fatigue', label: 'عيان', duree: '2 د' },
  { id: 'moyen', label: 'لاباس', duree: '3 د' },
  { id: 'forme', label: 'في الفورمة', duree: '8 د' },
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
  onChangerUniteDepart,
  derniereVictoire,
  onFermerVictoire,
  onSprint3Min,
  onActiverJourRepos,
  onFakh,
  onCreerCompte,
  onMasquerInvitation,
  onAllerExercices,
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
  const plan30Auj = genererPlan30JoursScience(etat, auj).aujourdhui;
  const sessionJour = sessionJourSelonEnergie(energie, planMission.mission, uniteCourante.unite);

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
    if (sessionJour.cible === 'sprint') {
      if (onSprint3Min) {
        onSprint3Min(true);
        return;
      }
      if (onFakh) {
        onFakh();
        return;
      }
    }
    if (sessionJour.cible === 'ultimes' && onOuvrirUltimes) {
      onOuvrirUltimes();
      return;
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
    <div id="home-hero" dir="rtl" className="ecran-maquette mx-auto max-w-5xl space-y-5 px-4 pb-24 pt-5 lg:px-6 lg:pb-12">
      {/* 1. الترحيب + شريط وحدتك الحالية ومستواك على /20 */}
      <header className="space-y-3">
        <div>
          <h1 className="font-naskh text-2xl font-black tracking-tight text-ink">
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

        {/* شريط احتفاء هادئ من سطر واحد عند العودة من نشاط منجز (نقاط باك محميّة) */}
        {derniereVictoire && (
          <div
            role="status"
            data-testid="home-victory-banner"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/35 bg-sage-soft/55 px-4 py-3 text-xs"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-black text-paper">
                {derniereVictoire.pointsTexte}
              </span>
              <span className="font-extrabold text-ink">{derniereVictoire.message}</span>
              <span className="tnum text-[11px] font-bold text-ink-soft">
                ({derniereVictoire.detail})
              </span>
            </div>
            {onFermerVictoire && (
              <button
                type="button"
                onClick={onFermerVictoire}
                aria-label="إخفاء رسالة الإنجاز"
                className="min-h-[36px] min-w-[36px] shrink-0 rounded-lg px-2 text-xs font-extrabold text-forest-deep hover:bg-forest/10"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* شريط حالتك الحقيقية: الوحدة الحالية + نقطتك على /20 */}
        <section
          aria-label="ملخّص وحدتك ومستواك"
          className="grid gap-3 rounded-2xl border border-line bg-paper p-4 sm:grid-cols-2"
        >
          <div className="flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="home-unit-select" className="text-xs font-bold text-mute">
                وحدتك الحالية في الليسي
              </label>
              {!onChangerUniteDepart && onRelancerOnboarding && (
                <button
                  type="button"
                  onClick={onRelancerOnboarding}
                  className="text-xs font-extrabold text-forest underline-offset-4 hover:underline whitespace-nowrap"
                >
                  تغيير
                </button>
              )}
            </div>
            {onChangerUniteDepart ? (
              <select
                id="home-unit-select"
                data-testid="home-unit-select"
                value={uniteCourante.unite.id}
                onChange={(e) => onChangerUniteDepart(e.target.value)}
                className="font-naskh min-h-[42px] w-full rounded-xl border border-line bg-bg px-2.5 py-1.5 text-sm font-black text-ink transition-colors hover:border-forest/50 focus:border-forest focus:outline-none"
              >
                {UNITES.map((u) => (
                  <option key={u.id} value={u.id}>
                    الوحدة {nb(u.numero)} · {u.titre}
                  </option>
                ))}
              </select>
            ) : (
              <p className="font-naskh text-base font-black text-ink">
                الوحدة {nb(uniteCourante.unite.numero)} · {uniteCourante.unite.titre}
              </p>
            )}
            <div className="mt-1 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-forest transition-all"
                  style={{ width: `${uniteCourante.pourcentage}%` }}
                />
              </div>
              <span className="tnum shrink-0 text-xs font-bold text-mute">
                {nb(uniteCourante.leconsFaites)} / {nb(uniteCourante.leconsTotal)} دروس
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line pt-3 sm:border-t-0 sm:border-s sm:ps-4 sm:pt-0">
            <div className="min-w-0">
              <p className="text-xs font-bold text-mute">مستواك الحقيقي (سلّم الباك)</p>
              <p className="font-naskh tnum mt-0.5 text-lg font-black text-ink">
                {noteBac.mesuree && noteBac.derniereNote !== null
                  ? `${noteBac.derniereNote.toFixed(2)} / 20`
                  : 'غير مقاس بعد'}
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {noteBac.delta !== null
                  ? `التطوّر منذ أول اختبار: ${noteBac.delta >= 0 ? `+${noteBac.delta.toFixed(2)}` : noteBac.delta.toFixed(2)} ن`
                  : 'اعرف نقطتك الحقيقية بدل التخمين.'}
              </p>
            </div>
            {onOuvrirReadiness && (
              <button
                type="button"
                data-testid="home-btn-readiness"
                onClick={() => onOuvrirReadiness(uniteCourante.unite.id)}
                className="btn btn-secondary min-h-[44px] shrink-0 whitespace-nowrap px-3.5 text-xs font-extrabold"
              >
                قيس مستواك (/20)
              </button>
            )}
          </div>
        </section>
      </header>

      {/* الشبكة الرئيسية على الحاسوب (عمودان متوازنان) وعمود واحد مريح على الهاتف */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* العمود الأساسي: «واش راك دير درك؟» — 3 مداخل فقط بلا حشو */}
        <section className="space-y-3 lg:col-span-7" aria-label="واش راك دير درك؟">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-naskh text-lg font-black text-ink">واش راك دير درك؟</h2>
            <span className="text-xs font-semibold text-mute">اختر حاجة واحدة وابدا</span>
          </div>

          <div className="space-y-2.5">
            {/* 1. كملت فيديو يوتيوب؟ */}
            {onOuvrirYoutubeCheck && (
              <button
                type="button"
                data-testid="home-btn-youtube"
                onClick={() => onOuvrirYoutubeCheck(uniteCourante.unite.id)}
                className="group flex min-h-[82px] w-full items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-4 text-right transition-colors hover:border-forest/50 hover:bg-sage-soft/30"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-forest">5 دقائق · كسر وهم الفهم</p>
                  <h3 className="font-naskh mt-0.5 text-base font-black text-ink">
                    كملت فيديو في اليوتيوب؟
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    5 أسئلة متجدّدة في «{uniteCourante.unite.titre}» تتأكّد بيها فهمت الصح ولا غير حسّيت روحك فهمت.
                  </p>
                </div>
                <span className="shrink-0 text-sm font-black text-forest transition-transform group-hover:-translate-x-0.5">
                  ابدأ ←
                </span>
              </button>
            )}

            {/* 2. تدرّب على الورقة (النص العلمي + الوثائق = 15/20 نقطة في الباك) */}
            {(onOuvrirBaniTexte || onOuvrirUltimes) && (
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-xs font-bold text-forest">
                  تطبيق ورقة الباك · 15 من 20 نقطة في التحرير والوثائق
                </p>
                <h3 className="font-naskh mt-0.5 text-base font-black text-ink">
                  تدرّب على الورقة (وثائق + نص علمي)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  الفهم وحدو يخليك في 7/20 — هنا تكتب نصّك العلمي وتحلّل منحنيات حقيقية وتقارن بالتصحيح الرسمي.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {onOuvrirBaniTexte && (
                    <button
                      type="button"
                      data-testid="home-btn-bani"
                      onClick={() => onOuvrirBaniTexte(uniteCourante.unite.id)}
                      className="btn btn-secondary min-h-[44px] w-full border-forest/35 text-xs font-extrabold text-forest-deep whitespace-nowrap hover:bg-sage-soft/60"
                    >
                      باني النص العلمي (5 ن) ←
                    </button>
                  )}
                  {onOuvrirUltimes && (
                    <button
                      type="button"
                      data-testid="home-btn-ultimes"
                      onClick={onOuvrirUltimes}
                      className="btn btn-secondary min-h-[44px] w-full text-xs font-extrabold whitespace-nowrap"
                    >
                      وثائق ومنحنيات الباك ←
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 3. عندي فرض / اختبار غدوة */}
            {onOuvrirExamenDemain && (
              <button
                type="button"
                data-testid="home-btn-examen-demain"
                onClick={() => onOuvrirExamenDemain(uniteCourante.unite.id)}
                className="group flex min-h-[82px] w-full items-center justify-between gap-4 rounded-2xl border border-honey-line bg-honey-soft/55 p-4 text-right transition-colors hover:border-honey hover:bg-honey-soft/80"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-honey-ink">
                    45 دقيقة إنقاذ · ليلة الامتحان
                  </p>
                  <h3 className="font-naskh mt-0.5 text-base font-black text-ink">
                    عندي فرض / اختبار غدوة
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    5 فخاخ رسمية + 3 وثائق مرسومة + نص علمي + ورقة نجاة الصباح لوحدتك الحالية.
                  </p>
                </div>
                <span className="shrink-0 text-sm font-black text-honey-ink transition-transform group-hover:-translate-x-0.5">
                  أنقذني ←
                </span>
              </button>
            )}
          </div>
        </section>

        {/* العمود الثاني (أوّلًا على الهاتف ليظهر الزر الرئيسي فوق الطيّ): حصّة اليوم + إيقاع الأسبوع */}
        <div className="order-first space-y-4 lg:order-none lg:col-span-5">
          {/* حصّة اليوم الواحدة — تتكيّف مع حالتك بلا أي تعارض */}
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
                <h2 className="mt-1.5 text-lg font-black leading-snug text-[#f7fbf8]">
                  {sessionJour.titre}
                </h2>
              </div>
              <img
                src="/mascotte.webp"
                alt="مستكشف بوصلة العلوم"
                width={52}
                height={52}
                className="h-13 w-13 shrink-0 rounded-xl bg-white/10 p-1 object-contain"
              />
            </div>
            <p className="relative z-10 mt-2 text-[13px] font-semibold leading-relaxed text-[#dcebd6]">
              {sessionJour.sousTitre}
            </p>

            {/* مبدّل الطاقة المدمج مباشرة داخل حصّة اليوم */}
            <div
              className="relative z-10 mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-black/25 p-1"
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
                    aria-pressed={actif}
                    onClick={() => setEnergie(choix.id)}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                      actif
                        ? 'bg-[#f7fbf8] text-[#16352a] shadow-sm'
                        : 'text-[#eaf5e9]/90 hover:bg-white/10'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <Icone />
                    </span>
                    <span>{choix.label}</span>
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

            {onActiverJourRepos && (jourReposActif || bouclierReposDispo) && (
              <div className="relative z-10 mt-2.5">
                {jourReposActif ? (
                  <p role="status" data-testid="home-rest-day-active" className="text-xs font-bold text-[#cde8b8]">
                    يوم راحة محمي مفعّل لليوم — سلسلتك محفوظة.
                  </p>
                ) : (
                  <button
                    type="button"
                    data-testid="home-btn-rest-day"
                    onClick={onActiverJourRepos}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[#cde8b8] underline underline-offset-4 hover:text-paper"
                  >
                    <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <IcoBouclier />
                    </span>
                    تحتاج راحة اليوم؟ فعّل يوم راحة محمي (يحفظ السلسلة)
                  </button>
                )}
              </div>
            )}

            {reposConfirme && (
              <p className="hero-statut">
                يكفي اليوم — خذ استراحة، فالتثبيت يحدث أثناء الراحة.
              </p>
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

          {/* دعوة اختيارية لطيفة بعد أول انتصار فقط */}
          {invitation && (
            <section className="card border-gold-soft p-4" aria-label="حفظ التقدّم">
              <p className="text-sm font-black text-forest-deep">أوّل انتصار — نحفظوه؟</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                تقدّمك محفوظ على هذا الهاتف. حساب مجّاني يخلّيه يتبعك إذا بدّلت الجهاز — بلا إرسال لبريدك.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary min-h-[42px] flex-1 text-xs font-extrabold"
                  onClick={invitation.creer}
                >
                  أنشئ حسابي
                </button>
                <button
                  type="button"
                  className="btn btn-ghost min-h-[42px] px-3 text-xs"
                  onClick={invitation.plusTard}
                >
                  نكمّل بلا حساب
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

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

      {/* طيّ اختياري هادئ: خطة الـ 30 يومًا للمراجعة (مخفية افتراضيًّا لراحة الشاشة) */}
      <details className="rounded-2xl border border-line bg-paper p-4" data-testid="home-plan30-details">
        <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-ink">
          <span className="min-w-0 truncate">
            <span>اليوم في خطة 30 يومًا: </span>
            <span className="font-bold text-ink-soft">{plan30Auj.titre}</span>
          </span>
          <span className="shrink-0 text-xs font-bold text-forest whitespace-nowrap">عرض الخطة ▾</span>
        </summary>
        <div className="mt-4 border-t border-line pt-4">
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
