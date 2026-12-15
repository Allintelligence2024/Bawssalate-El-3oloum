// بطاقات المجالات الـ 3 المصوّرة (3 مجالات ← 11 وحدة رسمية) — صفر SVG، صور PNG مخصّصة، أكورديون CSS Grid سلس.

import { useState } from 'react';
import { BANNIERES_DOMAINES } from '../../data/progressAssets';
import type { NoeudDomaineArbre, StatutNoeud } from '../../utils/arbreAnalyse';
import { nb } from '../../utils/dates';
import type { DiagnosticUnite, StatutUniteHonnete } from '../../utils/etatEleve';
import { BdiLtr } from '../BdiLtr';

interface Props {
  domaines: NoeudDomaineArbre[];
  diagnosticParUnite?: Record<string, DiagnosticUnite>;
  onOuvrirUnite: (uniteId: string) => void;
  onAllerExercices: (uniteId?: string) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
}

function classeBadgeHonnete(statut: StatutUniteHonnete): string {
  if (statut === 'maitrise') {
    return 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]';
  }
  if (statut === 'moyen') {
    return 'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]';
  }
  if (statut === 'faible') {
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
  onAllerExercices,
  onDemarrerRevision,
}: Props) {
  // المجالات مطوية افتراضيًّا لتبقى الشاشة هادئة وتُفتح بنقرة ناعمة
  const [domaineOuvert, setDomaineOuvert] = useState<string | null>(null);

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
            3 مجالات ← 11 وحدة رسمية
          </h3>
        </div>
        <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">اضغط على أيّ مجال لفتح وحداته</p>
      </div>

      <div className="space-y-3.5">
        {domaines.map((dom) => {
          const ouvert = domaineOuvert === dom.domaineId;
          const banniere = BANNIERES_DOMAINES[dom.domaineId];
          const estVierge = dom.statut === 'vierge';

          return (
            <article key={dom.domaineId} className="progress-domain-card">
              {/* ترويسة المجال المصوّرة مع حماية AAA لتباين النص وحدود تركيز دائرية نظيفة */}
              <button
                type="button"
                onClick={() => setDomaineOuvert(ouvert ? null : dom.domaineId)}
                aria-expanded={ouvert}
                data-testid={`domain-card-toggle-${dom.domaineId}`}
                className="group relative flex min-h-[104px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl p-4 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-inset sm:p-5"
              >
                {banniere && (
                  <img
                    src={banniere.image}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left opacity-95 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
                <div
                  className="progress-domain-scrim pointer-events-none absolute inset-0"
                  aria-hidden="true"
                />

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
                        ? `ابدأ الآن · ${nb(dom.unites.length)} وحدات`
                        : dom.libelleStatut}
                    </span>
                  </div>

                  {/* شريط تقدّم سائل + عدّاد بـ BdiLtr محمي من الانعكاس */}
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
                    <span className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-black/25 px-2 py-0.5 text-xs font-extrabold text-emerald-50 backdrop-blur-sm">
                      <BdiLtr className="inline-block whitespace-nowrap">
                        {`${nb(dom.terminees)}/${nb(dom.lecons)}`}
                      </BdiLtr>
                      <span>درس</span>
                    </span>
                  </div>
                </div>

                {/* سهم CSS خالص داخل دائرة زجاجية */}
                <span
                  className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 text-white backdrop-blur-sm transition-colors group-hover:bg-white/20"
                  aria-hidden="true"
                >
                  <span
                    className="progress-chevron"
                    data-open={ouvert ? 'true' : 'false'}
                  />
                </span>
              </button>

              {/* أكورديون CSS Grid سلس (0fr -> 1fr) */}
              <div
                className="progress-accordion-grid"
                data-open={ouvert ? 'true' : 'false'}
                aria-hidden={!ouvert}
              >
                <div className="progress-accordion-inner">
                  <ul className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-1 sm:px-5">
                    {dom.unites.map((u) => {
                      const pctUnite =
                        u.lecons > 0 ? Math.round((u.terminees / u.lecons) * 100) : 0;
                      return (
                        <li
                          key={u.uniteId}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${pointStatutClass(u.statut)}`}
                                aria-hidden="true"
                              />
                              <button
                                type="button"
                                tabIndex={ouvert ? 0 : -1}
                                data-testid={`arbre-unite-${u.uniteId}`}
                                onClick={() => onOuvrirUnite(u.uniteId)}
                                className="tnum text-start text-xs font-extrabold text-[var(--studio-ink)] underline-offset-2 transition-colors hover:text-[var(--studio-emerald)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-md sm:text-sm"
                              >
                                الوحدة {nb(u.numero)} · {u.titre}
                              </button>
                              {(() => {
                                const diag = diagnosticParUnite?.[u.uniteId];
                                const statut: StatutUniteHonnete = diag?.statut ?? 'non_commence';
                                const libelle = diag?.libelleStatut ?? 'لم يبدأ';
                                return (
                                  <span
                                    data-testid={`unite-statut-honnete-${u.uniteId}`}
                                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10.5px] font-black ${classeBadgeHonnete(statut)}`}
                                  >
                                    <span>{libelle}</span>
                                    {diag?.mesureReelle && diag.scoreReelPct !== null && (
                                      <BdiLtr className="tnum">{`${diag.scoreReelPct}%`}</BdiLtr>
                                    )}
                                  </span>
                                );
                              })()}
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 ps-4">
                              <div
                                className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--studio-border)]"
                                aria-hidden="true"
                              >
                                <div
                                  className={`h-full rounded-full ${barreUniteClass(u.statut)}`}
                                  style={{
                                    width: `${Math.max(u.terminees > 0 ? 12 : 0, pctUnite)}%`,
                                  }}
                                />
                              </div>
                              <div className="tnum flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                                <span className="inline-flex items-center gap-1">
                                  <span>دروس</span>
                                  <BdiLtr className="font-extrabold text-[var(--studio-ink)]">
                                    {`${nb(u.terminees)}/${nb(u.lecons)}`}
                                  </BdiLtr>
                                </span>
                                <span className="text-[var(--studio-border-strong)]" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <span>تمارين</span>
                                  <BdiLtr className="font-extrabold text-[var(--studio-ink)]">
                                    {`${nb(u.drillsFaits)}/${nb(u.drillsTotal)}`}
                                  </BdiLtr>
                                </span>
                                {u.derniereNoteReadiness !== null && (
                                  <>
                                    <span className="text-[var(--studio-border-strong)]" aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1">
                                      <span>جاهزية</span>
                                      <BdiLtr className="font-extrabold text-[var(--studio-emerald)]">
                                        {`${u.derniereNoteReadiness.toFixed(1)}/20`}
                                      </BdiLtr>
                                    </span>
                                  </>
                                )}
                                {u.fragiles.length > 0 && (
                                  <span className="font-extrabold text-[var(--studio-danger-ink)]">
                                    · {nb(u.fragiles.length)} هشّ
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {u.fragiles.length > 0 ? (
                            <button
                              type="button"
                              tabIndex={ouvert ? 0 : -1}
                              onClick={() => onDemarrerRevision(u.fragiles)}
                              className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 text-xs font-extrabold text-[var(--studio-danger-ink)] transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                            >
                              ثبّت الآن ←
                            </button>
                          ) : (
                            <button
                              type="button"
                              tabIndex={ouvert ? 0 : -1}
                              onClick={() => onAllerExercices(u.uniteId)}
                              className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3 text-xs font-extrabold text-[var(--studio-success-ink)] transition-all hover:border-[var(--studio-emerald)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                            >
                              تمارين ←
                            </button>
                          )}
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
