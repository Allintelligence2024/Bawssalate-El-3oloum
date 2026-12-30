// بطاقات المجالات الـ 3 بالخلفيات العلمية الحقيقية (ADN · الطاقة · التكتونية)
// مع قناع RTL داكن يضمن تباينًا >= 7:1، ودون أي عدّادات تمارين مقلقة (0/76).

import { useState } from 'react';
import type { NoeudDomaineArbre, StatutNoeud } from '../../utils/arbreAnalyse';
import { nb } from '../../utils/dates';
import type { DiagnosticUnite } from '../../utils/etatEleve';
import { computeUnitCardVisual, type UnitCardVisual } from '../../utils/unitCardState';
import { BdiLtr } from '../BdiLtr';
import UnitScienceIcon from '../icons/UnitScienceIcon';
import { chargerFiliere, getNumeroAfficheUnite } from '../../utils/filiere';

interface Props {
  domaines: NoeudDomaineArbre[];
  diagnosticParUnite?: Record<string, DiagnosticUnite>;
  onOuvrirUnite: (uniteId: string) => void;
  onAllerExercices?: (uniteId?: string) => void;
  onDemarrerRevision?: (lessonIds: string[]) => void;
}

const DOMAIN_BG_BY_ID: Record<string, string> = {
  d1: '/assets/progress/domains/domain-1-proteines.webp',
  d2: '/assets/progress/domains/domain-2-energie.webp',
  d3: '/assets/progress/domains/domain-3-tectonique.webp',
};

function statutCompatDeVisuel(visuel: UnitCardVisual): StatutNoeud {
  if (visuel.status === 'maitrise') return 'solide';
  if (visuel.status === 'a_revoir') return 'fragile';
  if (visuel.status === 'en_cours') return 'en_cours';
  return 'vierge';
}

function classeBadgeVisuel(visuel: UnitCardVisual): string {
  if (visuel.tone === 'emerald') {
    return 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]';
  }
  if (visuel.tone === 'amber') {
    return 'border-[var(--studio-amber-border)] bg-[var(--studio-amber-bg)] text-[var(--studio-amber-ink)]';
  }
  if (visuel.tone === 'danger') {
    return 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]';
  }
  return 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]';
}

function pointStatutClass(s: StatutNoeud): string {
  if (s === 'solide') return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]';
  if (s === 'fragile') return 'bg-rose-500';
  if (s === 'en_cours') return 'bg-amber-500';
  return 'bg-[var(--studio-border-strong)]';
}

function barreUniteClass(s: StatutNoeud): string {
  if (s === 'solide') return 'bg-emerald-500';
  if (s === 'fragile') return 'bg-rose-500';
  if (s === 'en_cours') return 'bg-amber-500';
  return 'bg-[var(--studio-emerald)]/35';
}

export default function CartesDomaines({
  domaines,
  diagnosticParUnite,
  onOuvrirUnite,
}: Props) {
  const [domaineOuvert, setDomaineOuvert] = useState<string | null>(null);
  const filiere = chargerFiliere();
  const estMath = filiere === 'math';
  const domainesFiltres = estMath
    ? domaines
        .filter((d) => d.domaineId === 'd1')
        .map((d) => ({
          ...d,
          unites: d.unites.filter((u) => ['u1', 'u2', 'u4'].includes(u.uniteId)),
        }))
    : domaines;
  void getNumeroAfficheUnite;

  return (
    <section
      className="progress-enter space-y-3"
      style={{ '--progress-stagger': 3 } as React.CSSProperties}
      aria-label="مجالات ووحدات برنامج العلوم"
      data-testid="progress-domains-section"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <div>
          <p className="text-xs font-extrabold text-[var(--studio-emerald)]">مسار البرنامج العلمي</p>
          <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
            {estMath ? 'مجال واحد ← 3 وحدات رسمية' : '3 مجالات ← 11 وحدة رسمية'}
          </h3>
        </div>
        <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">اضغط على أيّ مجال لفتح وحداته</p>
      </div>

      <div className="space-y-3.5">
        {domainesFiltres.map((dom) => {
          const ouvert = domaineOuvert === dom.domaineId;
          const estVierge = dom.statut === 'vierge';
          const bgImg = DOMAIN_BG_BY_ID[dom.domaineId] ?? DOMAIN_BG_BY_ID.d1;

          return (
            <article key={dom.domaineId} className="progress-domain-card">
              {/* ترويسة المجال بالخلفية العلمية وقناع RTL داكن >= 7:1 */}
              <button
                type="button"
                onClick={() => setDomaineOuvert(ouvert ? null : dom.domaineId)}
                aria-expanded={ouvert}
                data-testid={`domain-card-toggle-${dom.domaineId}`}
                data-domain-bg={bgImg}
                style={{
                  ['--domain-bg-img' as string]: `url('${bgImg}')`,
                  backgroundImage: `linear-gradient(270deg, rgba(7, 28, 21, 0.94) 0%, rgba(7, 28, 21, 0.78) 58%, rgba(7, 28, 21, 0.38) 100%), url('${bgImg}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'left center',
                }}
                className="group relative flex min-h-[104px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl p-4 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-inset sm:p-5"
              >
                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-naskh text-base font-black text-white sm:text-lg">
                      {dom.titreCourt}
                    </h4>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur-sm ${
                        dom.statut === 'solide'
                          ? 'border border-emerald-300/40 bg-emerald-400/20 text-emerald-100'
                          : dom.statut === 'fragile'
                            ? 'border border-red-300/40 bg-red-500/25 text-red-100'
                            : dom.statut === 'en_cours'
                              ? 'border border-amber-300/40 bg-amber-400/20 text-amber-100'
                              : 'border border-white/20 bg-white/12 text-emerald-100'
                      }`}
                    >
                      {estVierge
                        ? `${nb(dom.unites.length)} وحدات`
                        : dom.libelleStatut}
                    </span>
                  </div>

                  {/* شريط تقدّم سائل + عدّاد الدروس فقط */}
                  <div className="mt-3 flex items-center gap-3">
                    <div
                      className="h-2 flex-1 overflow-hidden rounded-full bg-white/16 ring-1 ring-white/10"
                      aria-hidden="true"
                    >
                      <div
                        className="progress-liquid-fill h-full rounded-full bg-gradient-to-l from-amber-300 via-emerald-400 to-emerald-500"
                        style={{
                          width: `${Math.max(dom.terminees > 0 ? 10 : 0, dom.pourcentage)}%`,
                        }}
                      />
                    </div>
                    <span className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-black/35 px-2 py-0.5 text-xs font-extrabold text-emerald-50 backdrop-blur-sm">
                      <BdiLtr className="inline-block whitespace-nowrap">
                        {`${nb(dom.terminees)}/${nb(dom.lecons)}`}
                      </BdiLtr>
                      <span>دروس</span>
                    </span>
                  </div>
                </div>

                {/* سهم CSS داخل دائرة زجاجية */}
                <span
                  className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-sm transition-colors group-hover:bg-black/45"
                  aria-hidden="true"
                >
                  <span
                    className="progress-chevron"
                    data-open={ouvert ? 'true' : 'false'}
                  />
                </span>
              </button>

              {/* أكورديون الوحدات النظيف (دون عدّادات تمارين 0/76) */}
              <div
                className="progress-accordion-grid"
                data-open={ouvert ? 'true' : 'false'}
                aria-hidden={!ouvert}
              >
                <div className="progress-accordion-inner">
                  <ul className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-1 sm:px-5">
                    {dom.unites.map((u) => {
                      const diag = diagnosticParUnite?.[u.uniteId];
                      const meilleurScorePct =
                        diag && diag.meilleurScoreReelPct != null
                          ? diag.meilleurScoreReelPct
                          : diag?.mesureReelle && (diag.erreursActivesCount ?? 0) === 0
                            ? diag.scoreReelPct
                            : null;
                      const visuel = computeUnitCardVisual({
                        leconsTerminees: u.terminees,
                        leconsTotal: u.lecons,
                        erreursOuvertes: diag?.erreursActivesCount ?? 0,
                        meilleurScorePct,
                      });
                      const statutVisuel = statutCompatDeVisuel(visuel);
                      const largeurBarre =
                        visuel.percent > 0 ? Math.max(10, Math.min(100, visuel.percent)) : 0;

                      return (
                        <li
                          key={u.uniteId}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <UnitScienceIcon uniteId={u.uniteId} size={40} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                data-testid={`unite-dot-statut-${u.uniteId}`}
                                data-statut={statutVisuel}
                                className={`h-2 w-2 shrink-0 rounded-full ${pointStatutClass(statutVisuel)}`}
                                aria-hidden="true"
                              />
                              <button
                                type="button"
                                tabIndex={ouvert ? 0 : -1}
                                data-testid={`arbre-unite-${u.uniteId}`}
                                onClick={() => onOuvrirUnite(u.uniteId)}
                                className="tnum truncate text-start text-xs font-extrabold text-[var(--studio-ink)] underline-offset-2 transition-colors hover:text-[var(--studio-emerald)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-md sm:text-sm"
                              >
                                الوحدة {nb(u.numero)} · {u.titre}
                              </button>
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <div
                                className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--studio-border)]"
                                aria-hidden="true"
                              >
                                <div
                                  data-testid={`unite-bar-statut-${u.uniteId}`}
                                  data-statut={statutVisuel}
                                  className={`h-full rounded-full ${barreUniteClass(statutVisuel)}`}
                                  style={{ width: `${largeurBarre}%` }}
                                />
                              </div>
                              <span className="tnum inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                                <BdiLtr className="font-extrabold text-[var(--studio-ink)]">
                                  {`${nb(u.terminees)}/${nb(u.lecons)}`}
                                </BdiLtr>
                                <span>دروس</span>
                              </span>
                              <span
                                data-testid={`unite-statut-honnete-${u.uniteId}`}
                                data-statut={statutVisuel}
                                className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-black ${classeBadgeVisuel(visuel)}`}
                              >
                                {visuel.labelAr}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            tabIndex={ouvert ? 0 : -1}
                            onClick={() => onOuvrirUnite(u.uniteId)}
                            className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3 text-xs font-extrabold text-[var(--studio-success-ink)] transition-all hover:border-[var(--studio-emerald)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                          >
                            افتح ←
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
      </div>
    </section>
  );
}
