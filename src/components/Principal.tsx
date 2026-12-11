// اليوم — مكتب المراجعة الهادئ (Calm Night Study Desk):
//   1) شريط سياق مدمج: زرّ تبديل وحدة الليسي مباشرةً + عدّ تنازلي هادئ للباك
//   2) بطاقة البطل الوحيدة «حصة اليوم» بأيقونة زجاجية زمردية ومبدّل طاقة هادئ وزرّ فعل أخضر وحيد
//   3) صفّ متوازن لبطاقتين أكاديميتين ثانويتين: «خطة إنقاذ الفرض» + «تثبيت سريع (3 د)»
// صفر SVG في الواجهة، صفر شخصيات متقافزة، صفر أشرطة XP أو شبكات كرات.

import { useState } from 'react';
import { dateBacEffective } from '../config/annee';
import type { ItemChemin } from '../data/programme';
import { ICONES_STUDIO } from '../data/studioAssets';
import type { Energie, Etat } from '../types';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { aujourdhui, differenceJours, nb } from '../utils/dates';
import { positionClasse, prochaineAction } from '../utils/moteur';
import { calculerSessionJour } from '../utils/moteurSessionJour';
import { missionDuJour } from '../utils/planDuJour';
import { syncActive } from '../utils/sync';
import {
  bouclierReposDisponibleSemaine,
  jourReposActifAujourdhui,
} from '../utils/xp';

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
  const dateBacCible = dateBacEffective(etat.dateBac, auj);
  const joursRestantsBac = Math.max(1, differenceJours(auj, dateBacCible));

  const joursRepos = etat.rythmeBienveillant?.joursRepos ?? [];
  const bouclierReposDispo = bouclierReposDisponibleSemaine(joursRepos, auj);
  const jourReposActif = jourReposActifAujourdhui(joursRepos, auj);

  const uniteCourante = resumerUniteCourante(etat);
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

  function lancerConsolidationRapide(): void {
    if (onSprint3Min) {
      onSprint3Min(false);
      return;
    }
    if (onFakh) {
      onFakh(uniteCourante.unite.id, true, 5);
      return;
    }
    lancerSessionDuJour();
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
      {/* 1. شريط السياق العلوي المدمج (عدّ تنازلي هادئ للباك بلا مبدّل وحدات) */}
      <header className="studio-enter relative" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[var(--studio-ink-muted)] sm:text-[13px]">
            مكتب المراجعة
          </span>

          <span
            data-testid="home-bac-countdown"
            className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]"
          >
            باقي <strong className="mx-1 font-black text-[var(--studio-ink)]">{nb(joursRestantsBac)}</strong> يومًا للباك
          </span>
        </div>
      </header>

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

            <h1 className="font-naskh mt-2.5 text-xl font-black leading-snug text-[#F3F6F4] sm:text-2xl">
              {sessionJour.titre}
            </h1>
            <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#9BB3A8] sm:text-sm">
              {sessionJour.sousTitre}
            </p>
          </div>

          <div
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-emerald-200/12 bg-white/[0.04] p-2 sm:h-16 sm:w-16"
            aria-hidden="true"
          >
            <img
              src={ICONES_STUDIO.deskStudy}
              alt=""
              width={48}
              height={48}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* مبدّل الطاقة الزجاجي المطفأ */}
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
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-2"
              aria-hidden="true"
            >
              <img
                src={ICONES_STUDIO.rescue}
                alt=""
                width={36}
                height={36}
                decoding="async"
                className="h-full w-full object-contain"
              />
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
          onClick={lancerConsolidationRapide}
          className="studio-card studio-card-interactive flex min-h-[84px] items-center gap-3.5 p-4 text-right"
        >
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-2"
            aria-hidden="true"
          >
            <img
              src={ICONES_STUDIO.timer}
              alt=""
              width={36}
              height={36}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-naskh truncate text-[15px] font-black text-[var(--studio-ink)]">
              تثبيت سريع (3 د)
            </h2>
            <p className="mt-1 line-clamp-1 text-xs font-medium text-[var(--studio-ink-muted)]">
              أهم الفخاخ والأفعال الأدائية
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
