// الوحدات — مكتبة المنهج العلمي المدمجة (Compact Editorial SVT Units Hub):
//   1) ترويسة مدمجة: «الوحدات» + عدّاد <BdiLtr>X/11</BdiLtr>
//   2) شريط وصول سريع مثبّت (sticky <= 48px) بزرّين فقط: «بحث» (Recherche) و«الخريطة» (Mindmap)
//   3) شرائح المجالات (المجال 1 · المجال 2 · المجال 3 · الكل) لإلغاء التمرير الطويل
//   4) بطاقات وحدات أفقية مدمجة (76–90px) بأيقونات علمية SVG مخصّصة لكل وحدة (u1..u11) وحالة صادقة من etatEleve.

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Lock, Network, Search, ShieldAlert, Target, Zap } from 'lucide-react';
import {
  DOMAINES,
  UNITE_PAR_ID,
  type ItemChemin,
} from '../data/programme';
import type { Etat } from '../types';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { aujourdhui, nb } from '../utils/dates';
import {
  assemblerEtatEleve,
  type EtatEleve,
} from '../utils/etatEleve';
import {
  EVENT_ERROR_LOG_MAJ,
  chargerErrorLog,
} from '../utils/errorLog';
import {
  chargerFiliere,
  estUniteDansFiliere,
  getNumeroAfficheUnite,
  getUnitesPourFiliere,
  type FiliereBac,
} from '../utils/filiere';
import { getEffectiveLearnedUnits } from '../utils/learnedUnits';
import { itemFait } from '../utils/moteur';
import { sonClic } from '../utils/son';
import { construireSessionSrs } from '../utils/srsBridge';
import { computeUnitMastery, type IndicatorTone } from '../utils/unitMastery';
import {
  chargerPassBac,
  demanderPassBac,
  estUniteDebloquee,
  type DemandePassBac,
  type PassBacEtat,
} from '../utils/passBac';
import { BdiLtr } from './BdiLtr';
import BoussoleMark from './BoussoleMark';
import { countTrapsQueue } from './flashcards3d/deckBuilder';
import UnitScienceIcon from './icons/UnitScienceIcon';
import UniteRoomPanel from './masari/UniteRoomPanel';
import { SayadElFikhakhPortal } from './training/SayadElFikhakh';
import { SprintDrills5Portal } from './training/SprintDrills5';

interface Props {
  etat: Etat;
  onOuvrirItem: (item: ItemChemin) => void;
  onVoirUnite: (uniteId: string) => void;
  onMarquerNoeudOr?: (cle: string) => void;
  onOuvrirMindmap: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirRecherche?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onOuvrirFlashcards?: (uniteId?: string) => void;
  onOuvrirFlashcardsTraps?: (uniteId?: string, leconId?: string) => void;
  uniteFocus?: string | null;
  passActif?: boolean;
  passEtat?: PassBacEtat;
  filiere?: FiliereBac;
  onOuvrirPassBac?: (demande?: DemandePassBac) => void;
  onUniteRoomOpenChange?: (ouvert: boolean) => void;
  etatEleve?: EtatEleve;
}

type FiltreDomaine = 'd1' | 'd2' | 'd3' | 'all';

const TITRES_COURTS_DOMAINES: Record<string, string> = {
  d1: 'التخصّص الوظيفي للبروتينات',
  d2: 'التحوّلات الطاقوية',
  d3: 'التكتونية العامة',
};

const DOMAIN_BG_BY_ID: Record<string, string> = {
  d1: '/assets/progress/domains/domain-1-proteines.webp',
  d2: '/assets/progress/domains/domain-2-energie.webp',
  d3: '/assets/progress/domains/domain-3-tectonique.webp',
};

const ONGLETS_DOMAINES: { id: FiltreDomaine; label: string }[] = [
  { id: 'd1', label: 'المجال 1' },
  { id: 'd2', label: 'المجال 2' },
  { id: 'd3', label: 'المجال 3' },
  { id: 'all', label: 'الكل' },
];

function toneClasses(tone: IndicatorTone): { dot: string; text: string } {
  if (tone === 'emerald') return { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300' };
  if (tone === 'amber') return { dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' };
  if (tone === 'na') return { dot: 'bg-slate-400/60', text: 'text-[var(--studio-ink-muted)] opacity-70' };
  return { dot: 'bg-[var(--studio-border-strong)]', text: 'text-[var(--studio-ink-muted)]' };
}

function BanniereDomaineWebp({
  domaineId,
  titre,
  terminees,
  total,
}: {
  domaineId: string;
  titre: string;
  terminees: number;
  total: number;
}) {
  const bgImg = DOMAIN_BG_BY_ID[domaineId] ?? DOMAIN_BG_BY_ID.d1;
  return (
    <div
      data-testid={`masari-domain-banner-${domaineId}`}
      data-domain-bg={bgImg}
      className="relative flex h-[68px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#071c15] px-4 shadow-xs"
    >
      <img
        src={bgImg}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(270deg, rgba(7, 28, 21, 0.94) 0%, rgba(7, 28, 21, 0.78) 58%, rgba(7, 28, 21, 0.38) 100%)',
        }}
      />
      <h2 className="font-naskh relative z-10 min-w-0 flex-1 truncate text-[15px] font-black leading-tight text-[#f4fbf7] sm:text-base">
        {titre}
      </h2>
      <span className="tnum relative z-10 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-extrabold text-[#f4fbf7]">
        <BdiLtr>{`${nb(terminees)}/${nb(total)}`}</BdiLtr>
        <span>دروس</span>
      </span>
    </div>
  );
}

export default function Masari({
  etat,
  onOuvrirItem,
  onVoirUnite,
  onMarquerNoeudOr,
  onOuvrirMindmap,
  onOuvrirAteliersCartes,
  onOuvrirRecherche,
  onOuvrirExamenDemain,
  onOuvrirSujetBacCible,
  onOuvrirFlashcards,
  onOuvrirFlashcardsTraps,
  uniteFocus,
  passActif,
  passEtat: passEtatProp,
  filiere: filiereProp,
  onOuvrirPassBac,
  onUniteRoomOpenChange,
  etatEleve: etatEleveProp,
}: Props) {
  const filiereActive: FiliereBac = filiereProp ?? chargerFiliere();
  const estMath = filiereActive === 'math';
  const passEtatEffectif = useMemo<PassBacEtat>(() => {
    if (passEtatProp) return passEtatProp;
    const loaded = chargerPassBac();
    if (passActif !== undefined && passActif !== loaded.actif) {
      return { ...loaded, actif: passActif, statut: passActif ? 'active' : loaded.statut };
    }
    return loaded;
  }, [passEtatProp, passActif]);
  const passActifEffectif = passEtatEffectif.actif;
  const unitesFiliere = useMemo(() => getUnitesPourFiliere(filiereActive), [filiereActive]);
  const ouvrirPass = onOuvrirPassBac ?? ((demande: DemandePassBac = 'programme') => demanderPassBac(demande));
  const [erreurTick, setErreurTick] = useState(0);
  useEffect(() => {
    const onMaj = () => setErreurTick((t) => t + 1);
    window.addEventListener(EVENT_ERROR_LOG_MAJ, onMaj);
    window.addEventListener('storage', onMaj);
    return () => {
      window.removeEventListener(EVENT_ERROR_LOG_MAJ, onMaj);
      window.removeEventListener('storage', onMaj);
    };
  }, []);

  const etatEleve = useMemo(() => {
    void erreurTick;
    return etatEleveProp ?? assemblerEtatEleve(etat);
  }, [etatEleveProp, etat, erreurTick]);

  const unitePrioritaireId = etatEleve.unitePrioritaire?.uniteId ?? null;
  const uniteLycee = resumerUniteCourante(etat);
  const [vueMasari, setVueMasari] = useState<'units' | 'memory'>('units');
  const [sayadOuvert, setSayadOuvert] = useState(false);
  const [sprintDrillsOuvert, setSprintDrillsOuvert] = useState(false);
  const [sprintDrillsTaille, setSprintDrillsTaille] = useState<5 | 10>(5);
  const [uniteOuverte, setUniteOuverte] = useState<string | null>(uniteFocus ?? null);
  useEffect(() => {
    onUniteRoomOpenChange?.(Boolean(uniteOuverte && UNITE_PAR_ID[uniteOuverte]));
  }, [uniteOuverte, onUniteRoomOpenChange]);
  const [domaineActif, setDomaineActif] = useState<FiltreDomaine>(() => {
    const dom = uniteLycee.unite.domaineId;
    return dom === 'd1' || dom === 'd2' || dom === 'd3' ? dom : 'd1';
  });
  const learnedUnitIds = useMemo(
    () => getEffectiveLearnedUnits(etat).filter((id) => estUniteDansFiliere(id, filiereActive)),
    [etat, filiereActive],
  );
  const dueSrsCount = useMemo(() => {
    void erreurTick;
    try {
      const errorLog = chargerErrorLog();
      return construireSessionSrs({
        etat,
        errorLog,
        uniteActuelle: uniteLycee.unite.id ?? learnedUnitIds[learnedUnitIds.length - 1] ?? 'u1',
        filiere: filiereActive,
        jour: aujourdhui(),
        limite: 15,
      }).dues;
    } catch {
      return 0;
    }
  }, [etat, uniteLycee.unite.id, learnedUnitIds, filiereActive, erreurTick]);

  const trapsQueueCount = useMemo(() => {
    void erreurTick;
    return countTrapsQueue(Date.now(), filiereActive);
  }, [erreurTick, filiereActive]);

  function ouvrirPageUnite(id: string) {
    setUniteOuverte(id);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  useEffect(() => {
    if (!uniteFocus || !UNITE_PAR_ID[uniteFocus]) return;
    setUniteOuverte(uniteFocus);
    const dom = UNITE_PAR_ID[uniteFocus].domaineId;
    if (dom === 'd1' || dom === 'd2' || dom === 'd3') {
      setDomaineActif(dom);
    }
  }, [uniteFocus]);

  const cartesUnites = useMemo(
    () =>
      unitesFiliere.map((u) => {
        const totalLecons = u.lessonIds.length;
        const terminees = u.lessonIds.filter((lid) =>
          itemFait(etat, { type: 'lecon', id: lid }),
        ).length;
        const mastery = computeUnitMastery(u.id, etat);
        const terminee =
          mastery.lessons.tone === 'emerald' &&
          mastery.methodo.tone === 'emerald' &&
          (mastery.bac.tone === 'emerald' || mastery.bac.tone === 'na');
        return {
          unite: u,
          numeroAffiche: getNumeroAfficheUnite(u.id, filiereActive),
          totalLecons,
          terminees,
          mastery,
          terminee,
        };
      }),
    [unitesFiliere, filiereActive, etat, erreurTick], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const unitesCompletes = useMemo(
    () => cartesUnites.filter((c) => c.terminee).length,
    [cartesUnites],
  );

  const sectionsDomaines = useMemo(() => {
    const ids = estMath
      ? (['d1'] as const)
      : domaineActif === 'all'
        ? (['d1', 'd2', 'd3'] as const)
        : ([domaineActif] as const);
    return ids.map((domId) => {
      const dom = DOMAINES.find((d) => d.id === domId);
      const cartes = cartesUnites.filter((c) => c.unite.domaineId === domId);
      const total = cartes.reduce((acc, c) => acc + c.totalLecons, 0);
      const terminees = cartes.reduce((acc, c) => acc + c.terminees, 0);
      return {
        domaineId: domId,
        titre: TITRES_COURTS_DOMAINES[domId] ?? dom?.titre ?? '',
        terminees,
        total,
        cartes,
      };
    });
  }, [cartesUnites, domaineActif, estMath]);

  // عرض غرفة الوحدة ذات التبويبات الثلاثة
  if (uniteOuverte && UNITE_PAR_ID[uniteOuverte]) {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pt-5 sm:px-5 sm:pt-6">
        <UniteRoomPanel
          uniteId={uniteOuverte}
          etat={etat}
          passActif={passActifEffectif}
          onOuvrirPassBac={ouvrirPass}
          onRetour={() => setUniteOuverte(null)}
          onOuvrirItem={onOuvrirItem}
          onOuvrirFlashcards={onOuvrirFlashcards}
          onOuvrirSujetBacCible={onOuvrirSujetBacCible}
        />
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      data-testid="masari-curriculum-library"
      className="studio-page mx-auto max-w-3xl space-y-2.5 px-4 pt-3 sm:px-5 sm:pt-4"
    >
      {/* 1. ترويسة مدمجة: الوحدات + عدّاد X/11 + وصول سريع */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="font-naskh text-xl font-black leading-tight text-[var(--studio-ink)] sm:text-2xl">
            الوحدات
          </h1>
          <span
            data-testid="masari-units-counter"
            className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-xs font-extrabold text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${nb(unitesCompletes)}/${nb(unitesFiliere.length)}`}</BdiLtr>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" data-testid="btn-masari-recherche" onClick={() => { sonClic(); onOuvrirRecherche?.(); }} className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs" aria-label="بحث في الدروس">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">بحث</span>
          </button>
          <button type="button" data-testid="btn-masari-mindmap" onClick={() => { sonClic(); onOuvrirMindmap(); }} className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs" aria-label="الخريطة الذهنية">
            <Network className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">الخريطة</span>
          </button>
        </div>
      </header>

      {/* مبدّل علوي واضح: المسار والوحدات | الذاكرة والفخاخ (مع شارة الأخطاء المستحقة اليوم) */}
      <div
        role="tablist"
        aria-label="أقسام الوحدات"
        data-testid="masari-main-tabs"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={vueMasari === 'units'}
          data-testid="masari-tab-units"
          onClick={() => {
            sonClic();
            setVueMasari('units');
          }}
          className={`min-h-[44px] whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
            vueMasari === 'units'
              ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
              : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
          }`}
        >
          المسار والوحدات
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vueMasari === 'memory'}
          data-testid="masari-tab-memory"
          onClick={() => {
            sonClic();
            setVueMasari('memory');
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-black transition sm:text-[13px] ${
            vueMasari === 'memory'
              ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
              : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
          }`}
        >
          <span>الذاكرة والفخاخ</span>
          {dueSrsCount > 0 && (
            <span
              data-testid="masari-memory-due-badge"
              className="tnum inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400/20 px-1.5 text-[10px] font-black text-amber-800 dark:text-amber-300"
            >
              {nb(dueSrsCount)}
            </span>
          )}
        </button>
      </div>

      {vueMasari === 'memory' ? (
        <div
          role="tabpanel"
          aria-label="الذاكرة والفخاخ"
          data-testid="masari-panel-memory"
          className="space-y-3 pb-4"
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
              <Target className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  صيّاد الفخاخ · 90 ثانية
                </h2>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-black text-amber-800 dark:text-amber-300">
                  6 فخاخ سريعة
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                اصطد الفخاخ المتكرّرة في وحداتك المفعّلة مع تصحيح فوري وقاعدة الباك.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 2. البطاقات الذكية */}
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
              <BoussoleMark size={26} ariaLabel="" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  البطاقات الذكية 3D
                </h2>
                <span
                  data-testid="flashcards-status-badge"
                  className="tnum rounded-full bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[11px] font-black text-[var(--studio-emerald)]"
                >
                  {dueSrsCount > 0 ? `${nb(dueSrsCount)} للمراجعة اليوم` : 'تصفّح حسب وحدتك'}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                استرجاع نشط بالحلقة ثلاثية الأبعاد والقلب والتقييم السريع لتثبيت المفاهيم الأساسية.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* 2b. فخاخي مباشرة في الحلقة 3D */}
          {onOuvrirFlashcardsTraps && (
            <button
              type="button"
              data-testid="btn-open-flashcards-traps"
              onClick={() => {
                sonClic();
                onOuvrirFlashcardsTraps();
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
                    فخاخي في الحلقة 3D
                  </h2>
                  <span
                    data-testid="flashcards-traps-badge"
                    className="tnum rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-black text-amber-800 dark:text-amber-300"
                  >
                    {nb(trapsQueueCount)} فخاخ
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  افتح الحلقة مباشرة على الأخطاء والفخاخ المسجّلة دون المرور بالإعداد.
                </p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
          )}

          {/* 3. تحدّي 5 أسئلة سريعة */}
          <div data-testid="card-sprint-drills" className="studio-card space-y-3 p-4">
            <div className="flex items-start gap-3.5">
              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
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
                    className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-black transition ${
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
                className="studio-cta-primary min-h-[44px] flex-1 px-4 text-xs sm:text-sm"
              >
                <span>ابدأ الجولة</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* 2. وصول سريع في الترويسة (DS-2) */}

      {/* 3. شرائح المجالات المدمجة لإلغاء التمرير الطويل — تُخفى تمامًا في شعبة الرياضيات (مجال واحد فقط) */}
      {!estMath && (
        <div
          role="tablist"
          aria-label="تصفية الوحدات حسب المجال"
          data-testid="masari-domain-filter"
          className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-1"
        >
          {ONGLETS_DOMAINES.map((tab) => {
            const actif = domaineActif === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`masari-filter-${tab.id}`}
                onClick={() => {
                  sonClic();
                  setDomaineActif(tab.id);
                }}
                className={`min-h-[34px] whitespace-nowrap rounded-xl px-2 text-xs font-extrabold transition ${
                  actif
                    ? 'border border-[rgba(167,243,208,0.28)] bg-[#047857] text-white shadow-xs'
                    : 'text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 4. بانر المجال WebP الداكن (نمط مستواي) + قائمة بطاقات الوحدات النظيفة والقابلة للمسح */}
      <section
        aria-label="قائمة الوحدات الرسمية"
        data-testid="masari-domain-sections"
        className="space-y-3"
      >
        {sectionsDomaines.map((section) => (
          <div key={section.domaineId} className="space-y-2">
            <BanniereDomaineWebp
              domaineId={section.domaineId}
              titre={section.titre}
              terminees={section.terminees}
              total={section.total}
            />

            <ul className="space-y-2">
              {section.cartes.map(({ unite, numeroAffiche, mastery }) => {
                const estPrioritaire = unite.id === unitePrioritaireId;
                const estVerrouillee = !estUniteDebloquee(unite.id, passEtatEffectif);
                const indicators = [mastery.lessons, mastery.memory, mastery.methodo, mastery.bac];

                return (
                  <li key={unite.id}>
                    <button
                      type="button"
                      data-testid={`masari-unit-row-${unite.id}`}
                      onClick={() => {
                        sonClic();
                        if (estVerrouillee) {
                          ouvrirPass({
                            raison: 'programme',
                            uniteId: unite.id,
                            uniteTitre: `و${numeroAffiche} - ${unite.titre}`,
                          });
                          return;
                        }
                        ouvrirPageUnite(unite.id);
                      }}
                      className={`studio-card studio-card-interactive flex min-h-[84px] w-full items-center gap-3 !rounded-2xl px-3 py-2.5 text-right ${
                        estPrioritaire ? 'border-[var(--studio-brass-border)]' : ''
                      }`}
                    >
                      <UnitScienceIcon uniteId={unite.id} size={48} />

                      <div className="min-w-0 flex-1 space-y-2">
                        <h3 className="font-naskh text-[15px] font-black leading-snug text-[var(--studio-ink)]">
                          <span className="studio-ltr">{`و${nb(numeroAffiche)}`}</span>
                          <span className="mx-1 text-[var(--studio-ink-muted)]">-</span>
                          <span>{unite.titre}</span>
                        </h3>

                        {(estVerrouillee || estPrioritaire) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {estVerrouillee && (
                              <span
                                data-testid={`masari-unit-lock-${unite.id}`}
                                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-300"
                              >
                                <Lock className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                                <BdiLtr>Pass Bac</BdiLtr>
                              </span>
                            )}
                            {estPrioritaire && (
                              <span
                                data-testid="masari-priority-badge"
                                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--studio-emerald)]"
                              >
                                <span aria-hidden="true">★</span>
                                <span>الأولوية</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* المؤشّرات الأربعة الصادقة: دروس · حفظ · منهج · باك */}
                        <div
                          data-testid={`masari-unit-indicators-${unite.id}`}
                          className="grid grid-cols-4 gap-1.5"
                        >
                          {indicators.map((ind) => {
                            const tc = toneClasses(ind.tone);
                            const label =
                              ind.key === 'lessons'
                                ? 'دروس'
                                : ind.key === 'memory'
                                  ? 'حفظ'
                                  : ind.key === 'methodo'
                                    ? 'منهج'
                                    : 'باك';
                            return (
                              <span
                                key={ind.key}
                                data-tone={ind.tone}
                                title={ind.tone === 'na' ? 'غير متاح' : ind.detailAr}
                                className="flex flex-col justify-center gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 px-1.5 py-1"
                              >
                                <span className={`whitespace-nowrap text-[11px] font-extrabold leading-none ${tc.text}`}>
                                  {label}
                                </span>
                                <span className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--studio-border)]" aria-hidden="true">
                                  <span
                                    className={`block h-full w-full rounded-full ${tc.dot} ${
                                      ind.tone === 'emerald' || ind.tone === 'amber' ? 'opacity-100' : 'opacity-40'
                                    }`}
                                  />
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <ChevronLeft
                        className="h-4 w-4 shrink-0 text-[var(--studio-ink-muted)]"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
        </>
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
    </div>
  );
}
