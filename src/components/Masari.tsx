// الوحدات — مكتبة المنهج العلمي التحريرية (Editorial SVT Curriculum Library):
//   1) شريط الوحدة الحالية في الليسي (مضغوط، مع زرّ هادئ «واصل الدراسة ←»)
//   2) المجالات الثلاثة الرسمية بنفس بانرات «مستواي» الزجاجية (domain-1/2/3) وعدادات <BdiLtr> وأكورديون CSS Grid سلس
//   3) صفوف وحدات نظيفة تفتح «أستوديو الوحدة» في 3 كتل مركّزة (الدروس والصوت · التصوّر العلمي · تطبيقات الوحدة)
// صفر SVG في الواجهة، صفر شخصيات متقافزة، صفر نوافذ XP.

import { useEffect, useMemo, useState } from 'react';
import {
  DOMAINES,
  UNITE_PAR_ID,
  type ItemChemin,
} from '../data/programme';
import { BANNIERES_DOMAINES } from '../data/progressAssets';
import { ICONES_STUDIO } from '../data/studioAssets';
import type { Etat } from '../types';
import { resumerUniteCourante } from '../utils/accueilSimplifie';
import { nb } from '../utils/dates';
import { assemblerEtatEleve, type EtatEleve } from '../utils/etatEleve';
import { EVENT_ERROR_LOG_MAJ } from '../utils/errorLog';
import { itemFait } from '../utils/moteur';
import { sonClic } from '../utils/son';
import { BdiLtr } from './BdiLtr';
import UnitStudioWorkspace from './masari/UnitStudioWorkspace';

interface Props {
  etat: Etat;
  onOuvrirItem: (item: ItemChemin) => void;
  onVoirUnite: (uniteId: string) => void;
  onMarquerNoeudOr?: (cle: string) => void;
  onOuvrirMindmap: () => void;
  onOuvrirLaboCuriosite?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirRecherche?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  uniteFocus?: string | null;
  passActif?: boolean;
  etatEleve?: EtatEleve;
}

const TITRES_COURTS_DOMAINES: Record<string, string> = {
  d1: 'التخصّص الوظيفي للبروتينات',
  d2: 'التحوّلات الطاقوية',
  d3: 'التكتونية العامة',
};

export default function Masari({
  etat,
  onOuvrirItem,
  onVoirUnite,
  onMarquerNoeudOr,
  onOuvrirMindmap,
  onOuvrirLaboCuriosite,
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

  const etatEleve = useMemo(() => {
    void erreurTick;
    return etatEleveProp ?? assemblerEtatEleve(etat);
  }, [etatEleveProp, etat, erreurTick]);

  const unitePrioritaireId = etatEleve.unitePrioritaire?.uniteId ?? null;
  const uniteLycee = resumerUniteCourante(etat);
  const [uniteOuverte, setUniteOuverte] = useState<string | null>(uniteFocus ?? null);

  function ouvrirPageUnite(id: string) {
    setUniteOuverte(id);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  // نفتح تلقائيًا المجال الذي يحتوي على وحدة الليسي الحالية ومجال الوحدة ذات الأولوية
  const [domainesOuverts, setDomainesOuverts] = useState<Record<string, boolean>>(() => ({
    [uniteLycee.unite.domaineId]: true,
    ...(etatEleve.unitePrioritaire?.domaineId
      ? { [etatEleve.unitePrioritaire.domaineId]: true }
      : {}),
  }));

  useEffect(() => {
    if (!uniteFocus || !UNITE_PAR_ID[uniteFocus]) return;
    setUniteOuverte(uniteFocus);
    setDomainesOuverts((prev) => ({
      ...prev,
      [UNITE_PAR_ID[uniteFocus].domaineId]: true,
    }));
  }, [uniteFocus]);

  const statsDomaines = useMemo(
    () =>
      DOMAINES.map((dom) => {
        const unites = dom.unites.map((uid) => {
          const u = UNITE_PAR_ID[uid];
          const totalLecons = u.lessonIds.length;
          const terminees = u.lessonIds.filter((lid) =>
            itemFait(etat, { type: 'lecon', id: lid }),
          ).length;
          const jalonFait = itemFait(etat, { type: 'jalon', uniteId: u.id });
          const statut: 'solide' | 'en_cours' | 'vierge' =
            terminees >= totalLecons && totalLecons > 0
              ? 'solide'
              : terminees > 0 || jalonFait
                ? 'en_cours'
                : 'vierge';
          return {
            unite: u,
            totalLecons,
            terminees,
            jalonFait,
            statut,
          };
        });
        const totalLeconsDom = unites.reduce((acc, x) => acc + x.totalLecons, 0);
        const termineesDom = unites.reduce((acc, x) => acc + x.terminees, 0);
        const pct = totalLeconsDom > 0 ? Math.round((termineesDom / totalLeconsDom) * 100) : 0;
        return {
          domaine: dom,
          titreCourt: TITRES_COURTS_DOMAINES[dom.id] ?? dom.titre,
          unites,
          totalLeconsDom,
          termineesDom,
          pct,
        };
      }),
    [etat],
  );

  // عرض صفحة الوحدة المخصّصة (خريطة S-Curve + المجسّم ثلاثي الأبعاد المستيقظ بالألوان + الصوت والتطبيقات)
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
          onOuvrirLaboCuriosite={onOuvrirLaboCuriosite}
          onOuvrirAteliersCartes={onOuvrirAteliersCartes}
          onOuvrirExamenDemain={onOuvrirExamenDemain}
          onOuvrirSujetBacCible={onOuvrirSujetBacCible}
        />
      </div>
    );
  }

  function basculerDomaine(domId: string) {
    sonClic();
    setDomainesOuverts((prev) => ({ ...prev, [domId]: !prev[domId] }));
  }

  return (
    <div
      dir="rtl"
      data-testid="masari-curriculum-library"
      className="studio-page mx-auto max-w-3xl space-y-5 px-4 pt-5 sm:px-5 sm:pt-6"
    >
      {/* ترويسة تحريرية هادئة */}
      <header className="studio-enter flex items-center justify-between gap-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <div className="min-w-0">
          <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
            الوحدات الرسمية
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
            <BdiLtr>3</BdiLtr> مجالات · <BdiLtr>11</BdiLtr> وحدة علوم الطبيعة والحياة
          </p>
        </div>

        {onOuvrirRecherche && (
          <button
            type="button"
            onClick={() => {
              sonClic();
              onOuvrirRecherche();
            }}
            className="studio-btn-quiet px-3.5 py-2 text-xs"
          >
            بحث في الدروس
          </button>
        )}
      </header>

      {/* أدوات التصوّر العلمي السريعة (التجارب التفاعلية + خرائط الفهم) */}
      <section
        aria-label="التصوّر العلمي السريع"
        data-testid="masari-outils-conceptuels"
        className="studio-enter grid grid-cols-2 gap-3"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <button
          type="button"
          data-testid="btn-masari-labo-curiosite"
          onClick={() => {
            sonClic();
            if (onOuvrirLaboCuriosite) onOuvrirLaboCuriosite();
            else setUniteOuverte(uniteLycee.unite.id);
          }}
          className="studio-science-plate flex items-center gap-3 p-3.5 text-right"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-1.5">
            <img
              src={ICONES_STUDIO.labFlask}
              alt=""
              aria-hidden="true"
              width={28}
              height={28}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-naskh truncate text-xs font-black text-[var(--studio-ink)] sm:text-sm">
              تجارب تفاعلية
            </p>
            <p className="truncate text-[11px] font-medium text-[var(--studio-ink-muted)]">
              22 تجربة مخبرية
            </p>
          </div>
        </button>

        <button
          type="button"
          data-testid="btn-masari-cartes-30"
          onClick={() => {
            sonClic();
            if (onOuvrirAteliersCartes) onOuvrirAteliersCartes();
            else onOuvrirMindmap();
          }}
          className="studio-science-plate flex items-center gap-3 p-3.5 text-right"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-1.5">
            <img
              src={ICONES_STUDIO.mindmap}
              alt=""
              aria-hidden="true"
              width={28}
              height={28}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-naskh truncate text-xs font-black text-[var(--studio-ink)] sm:text-sm">
              خرائط الفهم
            </p>
            <p className="truncate text-[11px] font-medium text-[var(--studio-ink-muted)]">
              30 خريطة علمية
            </p>
          </div>
        </button>
      </section>

      {/* 2. المجالات الثلاثة الرسمية — التوأم البصري لـ «مستواي» */}
      <section
        aria-label="المجالات الثلاثة للبرنامج الرسمي"
        data-testid="masari-domain-sections"
        className="space-y-3.5"
      >
        {statsDomaines.map(({ domaine, titreCourt, unites, totalLeconsDom, termineesDom, pct }, idx) => {
          const ouvert = Boolean(domainesOuverts[domaine.id]);
          const banniere = BANNIERES_DOMAINES[domaine.id] ?? BANNIERES_DOMAINES.d1;

          return (
            <article
              key={domaine.id}
              data-testid={`masari-domain-${domaine.id}`}
              className="studio-card studio-enter overflow-hidden"
              style={{ '--studio-stagger': idx + 3 } as React.CSSProperties}
            >
              {/* رأس المجال بالبانر العلمي المدمج */}
              <button
                type="button"
                aria-expanded={ouvert}
                onClick={() => basculerDomaine(domaine.id)}
                className="group relative flex min-h-[112px] w-full items-center justify-between gap-3 overflow-hidden px-4 py-4 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 sm:min-h-[120px] sm:px-5"
              >
                <img
                  src={banniere.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#061812]/94 via-[#09241b]/84 to-[#0a2a20]/62"
                  aria-hidden="true"
                />

                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-emerald-300/90">
                      المجال {nb(idx + 1)} · {nb(unites.length)} وحدات
                    </span>
                  </div>
                  <h3 className="font-naskh mt-0.5 text-base font-black text-white sm:text-lg">
                    {titreCourt}
                  </h3>

                  {/* شريط التقدّم السائل + عدّاد بـ BdiLtr محمي من الانعكاس */}
                  <div className="mt-3 flex items-center gap-3">
                    <div
                      className="h-2 flex-1 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/10"
                      aria-hidden="true"
                    >
                      <div
                        className="progress-liquid-fill h-full rounded-full bg-gradient-to-l from-emerald-300 via-emerald-400 to-emerald-500"
                        style={{ width: `${Math.max(termineesDom > 0 ? 8 : 0, pct)}%` }}
                      />
                    </div>
                    <span className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-black/30 px-2.5 py-0.5 text-xs font-extrabold text-emerald-50 backdrop-blur-sm">
                      <BdiLtr className="inline-block whitespace-nowrap">
                        {nb(termineesDom)}/{nb(totalLeconsDom)}
                      </BdiLtr>
                      <span>درس</span>
                    </span>
                  </div>
                </div>

                {/* سهم CSS خالص */}
                <span
                  className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-colors group-hover:bg-white/20"
                  aria-hidden="true"
                >
                  <span className="studio-chevron" data-open={ouvert ? 'true' : 'false'} />
                </span>
              </button>

              {/* أكورديون CSS Grid سلس لصفوف الوحدات */}
              <div
                className="studio-accordion"
                data-open={ouvert ? 'true' : 'false'}
                aria-hidden={!ouvert}
              >
                <div className="studio-accordion-inner">
                  <ul className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)]">
                    {unites.map(({ unite, totalLecons, terminees, jalonFait, statut }) => {
                      const pointClass =
                        statut === 'solide'
                          ? 'bg-emerald-500'
                          : statut === 'en_cours'
                            ? 'bg-amber-400'
                            : 'bg-[var(--studio-border-strong)]';

                      return (
                        <li key={unite.id}>
                          <button
                            type="button"
                            data-testid={`masari-unit-row-${unite.id}`}
                            onClick={() => {
                              sonClic();
                              ouvrirPageUnite(unite.id);
                            }}
                            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-[var(--studio-surface-muted)]/70 active:scale-[0.99] sm:px-5"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <span
                                className={`h-2.5 w-2.5 shrink-0 rounded-full ${pointClass}`}
                                aria-hidden="true"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-naskh truncate text-sm font-black text-[var(--studio-ink)] sm:text-[15px]">
                                    الوحدة {nb(unite.numero)} · {unite.titre}
                                  </span>
                                  {unite.id === unitePrioritaireId && (
                                    <span
                                      data-testid="masari-priority-badge"
                                      className="studio-brass-tag shrink-0 px-2 py-0.5 text-[10px] font-black"
                                    >
                                      الأولوية الآن
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                    <BdiLtr className="inline-block whitespace-nowrap">
                                      {nb(terminees)}/{nb(totalLecons)}
                                    </BdiLtr>
                                    <span>درس</span>
                                  </span>
                                  <span className="mx-0.5 opacity-50">·</span>
                                  <span>{jalonFait ? 'تمارين الوحدة منجزة' : 'دروس + صوت + تمارين باك'}</span>
                                </p>
                                {(() => {
                                  const errBac = etatEleve.diagnosticParUnite[unite.id]?.erreursBacUnite[0];
                                  if (!errBac) return null;
                                  return (
                                    <p
                                      data-testid={`masari-bac-error-hint-${unite.id}`}
                                      className="mt-1 truncate text-[11px] font-bold text-rose-600 dark:text-rose-300"
                                    >
                                      تذكير من خطأ باك: {errBac.titre}
                                    </p>
                                  );
                                })()}
                              </div>
                            </div>

                            <span
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--studio-ink-muted)]"
                              aria-hidden="true"
                            >
                              <span className="studio-chevron-inline" />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
