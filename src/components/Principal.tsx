// الرئيسية — قمرة الطاقة الهادئة (5 / 12 / 20 د):
//   1) تحية شخصية بالاسم (أو «أهلًا بك») + سطر توجيه واحد من errorSrs و learnedUnits
//   2) 3 أزرار طاقة واضحة (تعبان 5 د · عادي 12 د · جاهز 20 د) مع معاينة سطر واحد حيّة
//   3) زرّ فعل رئيسي وحيد: «ابدأ جلستي الآن ←»
//   4) أسفل البطاقة: كبسولة «أكمل من حيث توقّفت» فقط إن وُجدت (مع زرّ إخفاء ×)
// صفر شخصية كرتونية، صفر «استكشف»، صفر جدار بطاقات أو أرقام مخيفة.

import { useEffect, useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import { dateBacEffective } from '../config/annee';
import type { ItemChemin } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui, differenceJours, nb } from '../utils/dates';
import {
  clearLastResumeState,
  getDueMistakes,
  getLastResumeState,
  saveLastResumeState,
  type LastResumeState,
} from '../utils/errorSrs';
import {
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  unitLabel,
} from '../utils/learnedUnits';
import { ENERGY_OPTIONS, type SessionEnergy } from '../utils/session5Min';
import { formatGreeting, resolveStudentName } from '../utils/studentProfile';
import { syncActive } from '../utils/sync';
import { tapLight } from '../utils/haptics';
import type { CibleBoussole, RecommandationBoussole } from '../utils/invitationMoustakchif';
import Session5MinRunner from './session/Session5MinRunner';
import DefiChaineMecanismes from './methodologie/DefiChaineMecanismes';
import BoussoleMark from './BoussoleMark';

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
  onSessionOpenChange?: (open: boolean) => void;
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
  passActif = false,
  onOuvrirFlashcards,
  onOuvrirSujetsBac,
  onOuvrirSujetBacCible,
  onOuvrirStationMethode,
  onCreerCompte,
  onMasquerInvitation,
  onSessionOpenChange,
}: Props) {
  const [energy, setEnergy] = useState<SessionEnergy>(12);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [chaineCibleId, setChaineCibleId] = useState<string | null>(null);
  const [lastResume, setLastResume] = useState<LastResumeState | null>(() => getLastResumeState());

  useEffect(() => {
    onSessionOpenChange?.(sessionOpen || chaineCibleId !== null);
  }, [sessionOpen, chaineCibleId, onSessionOpenChange]);

  const studentName = resolveStudentName(etat.nom);
  const greeting = formatGreeting(studentName);

  const auj = aujourdhui();
  const dateBacCible = dateBacEffective(etat.dateBac, auj);
  const joursRestantsBac = Math.max(1, differenceJours(auj, dateBacCible));

  const learnedUnitIds = useMemo(() => getEffectiveLearnedUnits(etat), [etat]);
  const dueMistakesCount = useMemo(() => {
    const due = getDueMistakes(Date.now(), 20);
    const learnedSet = new Set(learnedUnitIds);
    return due.filter((m) => !m.unitId || learnedSet.has(m.unitId)).length;
  }, [learnedUnitIds]);

  const latestUnit = learnedUnitIds[learnedUnitIds.length - 1] ?? 'u1';
  const orientationLine =
    dueMistakesCount > 0
      ? `خطأ قديم للمراجعة + جديد من \u2067${unitLabel(latestUnit)}\u2069`
      : `وحداتك المفعّلة: \u2067${formatLearnedLabel(learnedUnitIds)}\u2069`;

  const selectedEnergyMeta = ENERGY_OPTIONS.find((e) => e.id === energy) ?? ENERGY_OPTIONS[1];

  function ouvrirBacPrecision(sujetId: string, exoNum: number): void {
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
      onOuvrirSujetBacCible(sujetId, exoNum, 'boussole');
      return;
    }
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // ignore
    }
    onOuvrirSujetsBac?.(false);
  }

  function reprendreDerniereActivite(): void {
    const r = lastResume ?? getLastResumeState();
    if (!r) return;
    if (r.kind === 'bac' && r.bacSujetId && typeof r.bacExoNum === 'number') {
      ouvrirBacPrecision(r.bacSujetId, r.bacExoNum);
      return;
    }
    if (r.kind === 'chaine') {
      setChaineCibleId(r.chainId ?? '');
      return;
    }
    if (r.kind === 'station' && r.stationKey) {
      const sk = r.stationKey;
      if (sk === 'poches' || sk === 'squelette' || sk === 'stylo' || sk === 'texte_schema') {
        onOuvrirStationMethode?.(sk);
        return;
      }
    }
    setSessionOpen(true);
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
      className="studio-page studio-card-lg mx-auto flex max-w-xl flex-col gap-4 px-4 pt-5 sm:pt-8"
    >
      {sessionOpen && (
        <Session5MinRunner
          etat={etat}
          energy={energy}
          studentName={studentName}
          onClose={() => {
            setSessionOpen(false);
            setLastResume(getLastResumeState());
          }}
        />
      )}

      {chaineCibleId !== null && (
        <div className="fixed inset-0 z-[var(--z-challenge)] overflow-y-auto bg-[var(--studio-canvas)]" dir="rtl">
          <DefiChaineMecanismes
            chainIdInitiale={chaineCibleId || undefined}
            onFermer={() => {
              setChaineCibleId(null);
              setLastResume(getLastResumeState());
            }}
          />
        </div>
      )}

      {/* ترويسة هادئة: العدّ التنازلي للباك فقط */}
      <header className="studio-enter flex items-center justify-between gap-3">
        <p className="oeil">الرئيسية</p>
        <span
          data-testid="home-bac-countdown"
          className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1.5 text-xs font-bold text-[var(--studio-ink-muted)]"
        >
          باقي <strong className="mx-1 font-black text-[var(--studio-ink)]">{nb(joursRestantsBac)}</strong> يومًا للباك
        </span>
      </header>

      {/* بطاقة البطل الوحيدة: قمرة الطاقة الهادئة (5 / 12 / 20 د) */}
      <section
        data-testid="home-energy-hero"
        aria-label="حصة اليوم"
        className="studio-hero studio-enter p-5 sm:p-6"
      >
        <div className="relative z-10">
          <h1
            data-testid="home-greeting"
            className="font-naskh text-[26px] font-black leading-tight text-[#F3F6F4] sm:text-3xl"
          >
            {greeting}
          </h1>
          <p
            data-testid="home-orientation"
            className="mt-1.5 text-[13.5px] font-semibold leading-relaxed text-[#B7CCC2]"
          >
            {orientationLine}
          </p>
        </div>

        {/* 3 أزرار طاقة لمسية (>= 44px) */}
        <div
          className="relative z-10 mt-5 grid grid-cols-3 gap-2"
          role="group"
          aria-label="مدة وطاقة حصة اليوم"
        >
          {ENERGY_OPTIONS.map((opt) => {
            const actif = energy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`home-energy-${opt.id}`}
                data-active={actif ? 'true' : 'false'}
                aria-pressed={actif}
                onClick={() => {
                  tapLight();
                  setEnergy(opt.id);
                }}
                className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition ${
                  actif
                    ? 'border-emerald-300 bg-emerald-500/25 text-white shadow-sm'
                    : 'border-white/15 bg-white/8 text-[#C8DBD2] hover:bg-white/12'
                }`}
              >
                <span className="text-xs font-black whitespace-nowrap">
                  <span aria-hidden="true">{opt.emoji}</span> {opt.label}
                </span>
                <span className="tnum mt-0.5 text-xs font-bold opacity-90">
                  {opt.dureeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* معاينة سطر واحد حيّة */}
        <p
          data-testid="home-energy-preview"
          className="relative z-10 mt-4 rounded-xl border border-white/12 bg-black/15 px-3.5 py-2.5 text-center text-[13px] font-bold leading-relaxed text-[#EAF3EE]"
        >
          {selectedEnergyMeta.previewAr}
        </p>

        {/* زرّ فعل رئيسي وحيد (>= 48px) */}
        <button
          type="button"
          data-testid="home-start-session-btn"
          onClick={() => {
            tapLight();
            setSessionOpen(true);
          }}
          className="studio-cta-primary relative z-10 mt-4 min-h-[50px] w-full px-5 text-[15px]"
        >
          <span>ابدأ جلستي الآن</span>
          <span aria-hidden="true">←</span>
        </button>
      </section>

      {/* أسفل البطل: كبسولة استئناف خفيفة فقط إن وُجدت */}
      {lastResume && (
        <div
          data-testid="home-resume-pill"
          className="flex items-center gap-2 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5 py-2"
        >
          <button
            type="button"
            data-testid="home-resume-last-activity"
            onClick={reprendreDerniereActivite}
            className="min-h-[40px] min-w-0 flex-1 truncate text-right text-[12.5px] font-bold text-[var(--studio-ink)]"
          >
            أكمل من حيث توقّفت: <span className="text-[var(--studio-emerald)]">{lastResume.label}</span> ←
          </button>
          <button
            type="button"
            aria-label="إخفاء"
            data-testid="home-resume-last-activity-dismiss"
            onClick={() => {
              clearLastResumeState();
              setLastResume(null);
            }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)]"
          >
            ×
          </button>
        </div>
      )}

      {/* اختصاران عاليا القيمة أسفل بطاقة الطاقة */}
      <section
        aria-label="اختصارات سريعة"
        data-testid="home-quick-shortcuts"
        className="grid grid-cols-2 gap-3"
      >
        <button
          type="button"
          data-testid="home-shortcut-flashcards"
          onClick={() => {
            tapLight();
            onOuvrirFlashcards?.();
          }}
          className="studio-card studio-card-interactive flex min-h-[88px] flex-col items-start justify-between gap-2 p-3.5 text-right"
        >
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
            aria-hidden="true"
          >
            <BoussoleMark size={24} ariaLabel="" />
          </span>
          <span className="min-w-0">
            <span className="block font-naskh text-[13.5px] font-black leading-tight text-[var(--studio-ink)]">
              البطاقات 3D
            </span>
            <span className="tnum mt-0.5 block text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {dueMistakesCount > 0 ? `${nb(dueMistakesCount)} للمراجعة اليوم` : 'مراجعة بالحلقة'}
            </span>
          </span>
        </button>

        <button
          type="button"
          data-testid="home-shortcut-bac"
          onClick={() => {
            tapLight();
            onOuvrirSujetsBac?.(false);
          }}
          className="studio-card studio-card-interactive flex min-h-[88px] flex-col items-start justify-between gap-2 p-3.5 text-right"
        >
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]"
            aria-hidden="true"
          >
            <FileText className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block font-naskh text-[13.5px] font-black leading-tight text-[var(--studio-ink)]">
              {passActif ? 'مواضيع الباك' : 'موضوع باك مجاني'}
            </span>
            <span className="mt-0.5 block text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {passActif ? '6 مواضيع رسمية' : 'جرّب شبكة 0.25'}
            </span>
          </span>
        </button>
      </section>

      {/* دعوة هادئة لحفظ التقدّم بعد أول إنجاز فعلي فقط */}
      {invitation && (
        <section
          aria-label="حفظ تقدّمك"
          className="studio-card studio-enter flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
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
