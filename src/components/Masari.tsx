// الوحدات — مكتبة المنهج العلمي المدمجة (Compact Editorial SVT Units Hub):
//   1) ترويسة مدمجة: «الوحدات» + عدّاد <BdiLtr>X/11</BdiLtr>
//   2) شريط وصول سريع مثبّت (sticky <= 48px) بزرّين فقط: «بحث» (Recherche) و«الخريطة» (Mindmap)
//   3) شرائح المجالات (المجال 1 · المجال 2 · المجال 3 · الكل) لإلغاء التمرير الطويل
//   4) بطاقات وحدات أفقية مدمجة (76–90px) بأيقونات علمية SVG مخصّصة لكل وحدة (u1..u11) وحالة صادقة من etatEleve.

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Network, Search } from 'lucide-react';
import {
  DOMAINES,
  UNITES,
  UNITE_PAR_ID,
  type ItemChemin,
} from '../data/programme';
import type { Etat } from '../types';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { nb } from '../utils/dates';
import {
  assemblerEtatEleve,
  type EtatEleve,
} from '../utils/etatEleve';
import {
  chargerErrorLog,
  erreursActives,
  EVENT_ERROR_LOG_MAJ,
} from '../utils/errorLog';
import { itemFait } from '../utils/moteur';
import { sonClic } from '../utils/son';
import { computeUnitCardVisual, type UnitCardVisual } from '../utils/unitCardState';
import { BdiLtr } from './BdiLtr';
import UnitScienceIcon from './icons/UnitScienceIcon';
import UnitStudioWorkspace from './masari/UnitStudioWorkspace';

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
  uniteFocus?: string | null;
  passActif?: boolean;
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

function stylesVisuelUnite(visuel: UnitCardVisual): { badgeClass: string; barClass: string } {
  if (visuel.tone === 'emerald') {
    return {
      badgeClass:
        'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]',
      barClass: 'bg-emerald-500',
    };
  }
  if (visuel.tone === 'danger') {
    return {
      badgeClass:
        'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]',
      barClass: 'bg-rose-500',
    };
  }
  if (visuel.tone === 'amber') {
    return {
      badgeClass:
        'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]',
      barClass: 'bg-amber-500',
    };
  }
  return {
    badgeClass:
      'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]',
    barClass: 'bg-[var(--studio-emerald)]/35',
  };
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
      <span className="tnum relative z-10 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-white/15 bg-black/35 px-2.5 py-1 text-xs font-extrabold text-[#f4fbf7] backdrop-blur-sm">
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
  uniteFocus,
  passActif = false,
  etatEleve: etatEleveProp,
}: Props) {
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

  const erreursActivesLog = useMemo(() => {
    void erreurTick;
    return erreursActives(chargerErrorLog());
  }, [erreurTick]);

  const etatEleve = useMemo(() => {
    void erreurTick;
    return etatEleveProp ?? assemblerEtatEleve(etat);
  }, [etatEleveProp, etat, erreurTick]);

  const unitePrioritaireId = etatEleve.unitePrioritaire?.uniteId ?? null;
  const uniteLycee = resumerUniteCourante(etat);
  const [uniteOuverte, setUniteOuverte] = useState<string | null>(uniteFocus ?? null);
  const [domaineActif, setDomaineActif] = useState<FiltreDomaine>(() => {
    const dom = uniteLycee.unite.domaineId;
    return dom === 'd1' || dom === 'd2' || dom === 'd3' ? dom : 'd1';
  });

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
      UNITES.map((u) => {
        const totalLecons = u.lessonIds.length;
        const terminees = u.lessonIds.filter((lid) =>
          itemFait(etat, { type: 'lecon', id: lid }),
        ).length;
        const diag = etatEleve.diagnosticParUnite[u.id];
        // مصدر وحيد حيّ من kunz_error_log_v1 للأخطاء المفتوحة الفعلية (صفر نصّ ثابت أو حالة قديمة)
        const erreursUniteReelles = erreursActivesLog.filter(
          (e) => e.uniteId === u.id && !e.mastered,
        );
        const erreursOuvertes = erreursUniteReelles.length;
        const meilleurScorePct = diag?.meilleurScoreReelPct ?? null;
        const visuel = computeUnitCardVisual({
          leconsTerminees: terminees,
          leconsTotal: totalLecons,
          erreursOuvertes,
          meilleurScorePct,
        });
        const terminee =
          visuel.status === 'maitrise' || (totalLecons > 0 && terminees >= totalLecons);
        const errBac = erreursUniteReelles.find((e) => e.sourceType === 'bac') ?? null;
        return {
          unite: u,
          totalLecons,
          terminees,
          visuel,
          terminee,
          errBac,
        };
      }),
    [etat, etatEleve.diagnosticParUnite, erreursActivesLog],
  );

  const unitesCompletes = useMemo(
    () => cartesUnites.filter((c) => c.terminee).length,
    [cartesUnites],
  );

  const sectionsDomaines = useMemo(() => {
    const ids = domaineActif === 'all' ? (['d1', 'd2', 'd3'] as const) : ([domaineActif] as const);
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
  }, [cartesUnites, domaineActif]);

  // عرض صفحة الوحدة المخصّصة
  if (uniteOuverte && UNITE_PAR_ID[uniteOuverte]) {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pt-5 sm:px-5 sm:pt-6">
        <UnitStudioWorkspace
          uniteId={uniteOuverte}
          etat={etat}
          passActif={passActif}
          estPrioritaire={uniteOuverte === unitePrioritaireId}
          erreursBacUnite={etatEleve.diagnosticParUnite[uniteOuverte]?.erreursBacUnite}
          onRetour={() => setUniteOuverte(null)}
          onSelectionnerUnite={ouvrirPageUnite}
          onOuvrirItem={onOuvrirItem}
          onVoirUnite={onVoirUnite}
          onMarquerNoeudOr={onMarquerNoeudOr}
          onOuvrirMindmap={onOuvrirMindmap}
          onOuvrirAteliersCartes={onOuvrirAteliersCartes}
          onOuvrirExamenDemain={onOuvrirExamenDemain}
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
      {/* 1. ترويسة مدمجة: الوحدات + عدّاد X/11 */}
      <header className="flex items-center justify-between gap-2">
        <h1 className="font-naskh text-xl font-black leading-tight text-[var(--studio-ink)] sm:text-2xl">
          الوحدات
        </h1>
        <span
          data-testid="masari-units-counter"
          className="tnum inline-flex shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-xs font-extrabold text-[var(--studio-emerald)]"
        >
          <BdiLtr>{`${nb(unitesCompletes)}/11`}</BdiLtr>
        </span>
      </header>

      {/* 2. شريط الوصول السريع المثبّت (<= 48px) بزرّين فقط: بحث · الخريطة */}
      <div
        data-testid="masari-sticky-quickbar"
        className="sticky top-14 z-20 -mx-1 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)]/92 p-1 backdrop-blur-md"
      >
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="btn-masari-recherche"
            onClick={() => {
              sonClic();
              onOuvrirRecherche?.();
            }}
            disabled={!onOuvrirRecherche}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:bg-[var(--studio-emerald-soft)] hover:text-[var(--studio-emerald)] active:scale-[0.98] disabled:opacity-50"
          >
            <Search className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" strokeWidth={2.2} aria-hidden="true" />
            <span className="whitespace-nowrap">بحث</span>
          </button>

          <button
            type="button"
            data-testid="btn-masari-mindmap"
            onClick={() => {
              sonClic();
              onOuvrirMindmap();
            }}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:bg-[var(--studio-emerald-soft)] hover:text-[var(--studio-emerald)] active:scale-[0.98]"
          >
            <Network className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" strokeWidth={2.2} aria-hidden="true" />
            <span className="whitespace-nowrap">الخريطة</span>
          </button>
        </div>
      </div>

      {/* 3. شرائح المجالات المدمجة لإلغاء التمرير الطويل */}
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
                  ? 'bg-[#047857] text-white shadow-xs'
                  : 'text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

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
              {section.cartes.map(({ unite, totalLecons, terminees, visuel, errBac }) => {
                const styles = stylesVisuelUnite(visuel);
                const estPrioritaire = unite.id === unitePrioritaireId;
                const largeurBarre =
                  visuel.percent > 0 ? Math.max(8, Math.min(100, visuel.percent)) : 0;

                return (
                  <li key={unite.id}>
                    <button
                      type="button"
                      data-testid={`masari-unit-row-${unite.id}`}
                      data-tone={visuel.tone}
                      onClick={() => {
                        sonClic();
                        ouvrirPageUnite(unite.id);
                      }}
                      className={`studio-card studio-card-interactive flex min-h-[76px] max-h-[90px] w-full items-center gap-3 !rounded-2xl px-3 py-2.5 text-right ${
                        estPrioritaire ? 'border-[var(--studio-brass-border)]' : ''
                      }`}
                    >
                      {/* يمين (RTL start): أيقونة علمية 3D-ready مع بديل SVG ثنائي اللون */}
                      <UnitScienceIcon uniteId={unite.id} size={48} />

                      {/* وسط/يسار: عنوان الوحدة + شارة الحالة الصادقة من computeUnitCardVisual + شريط التقدّم الرفيع */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-naskh line-clamp-1 text-[13.5px] font-black leading-snug text-[var(--studio-ink)] sm:text-sm">
                            و{nb(unite.numero)} · {unite.titre}
                          </h3>
                          <span
                            data-testid={`masari-unit-status-${unite.id}`}
                            data-tone={visuel.tone}
                            className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${styles.badgeClass}`}
                          >
                            {visuel.labelAr}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-2.5">
                          <div
                            className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--studio-border)]"
                            aria-hidden="true"
                          >
                            <div
                              data-testid={`masari-unit-bar-${unite.id}`}
                              data-tone={visuel.tone}
                              className={`h-full rounded-full transition-all duration-300 ${styles.barClass}`}
                              style={{ width: `${largeurBarre}%` }}
                            />
                          </div>

                          <span className="tnum shrink-0 whitespace-nowrap text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                            <BdiLtr>{`${nb(visuel.percent)}%`}</BdiLtr>
                          </span>
                        </div>

                        {errBac ? (
                          <p
                            data-testid={`masari-bac-error-hint-${unite.id}`}
                            className="mt-0.5 truncate text-[10.5px] font-bold text-[var(--studio-danger-ink)]"
                          >
                            تذكير باك: {errBac.titre}
                          </p>
                        ) : (
                          <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold text-[var(--studio-ink-muted)]">
                            <BdiLtr className="tnum">{`${nb(terminees)}/${nb(totalLecons)}`}</BdiLtr>
                            <span>دروس</span>
                            {estPrioritaire && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  data-testid="masari-priority-badge"
                                  className="font-extrabold text-[var(--studio-brass)]"
                                >
                                  الأولوية الآن
                                </span>
                              </>
                            )}
                          </p>
                        )}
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
    </div>
  );
}
