// 3 كبسولات مهارات زجاجية + شريط زخم الأسبوع (7 كرات زجاجية متوهّجة) — صفر SVG بالكامل.

import { useEffect, useState } from 'react';
import { calculerResumeEpisodesGlobal } from '../../data/bac/publies';
import { ICONES_PROGRES } from '../../data/progressAssets';
import { useCountUp } from '../../hooks/useCountUp';
import type { Etat } from '../../types';
import type { ArbreAnalyseEleve } from '../../utils/arbreAnalyse';
import {
  EVENT_BAC_EPISODES_MAJ,
  chargerScoresEpisodesBac,
} from '../../utils/bacEpisodes';
import { nb } from '../../utils/dates';
import {
  calculerRadarONEC,
  type BarreRadarONEC,
  type ErrorLogEntry,
} from '../../utils/errorLog';
import { SOURCES } from '../../utils/stats';
import { BdiLtr } from '../BdiLtr';

interface Props {
  arbre: ArbreAnalyseEleve;
  etat?: Etat;
  errorLog?: readonly ErrorLogEntry[];
  onOuvrirReadiness?: () => void;
  onOuvrirEntraineur?: () => void;
  onLancerActionRadarONEC?: (actionCible: BarreRadarONEC['actionCible']) => void;
}

export default function PodsMaitrise({
  arbre,
  etat,
  errorLog = [],
  onOuvrirReadiness,
  onOuvrirEntraineur,
  onLancerActionRadarONEC,
}: Props) {
  const [detailSources, setDetailSources] = useState(false);
  const [resumeEpisodes, setResumeEpisodes] = useState(() =>
    calculerResumeEpisodesGlobal(chargerScoresEpisodesBac()),
  );

  useEffect(() => {
    const maj = () => setResumeEpisodes(calculerResumeEpisodesGlobal(chargerScoresEpisodesBac()));
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, maj);
    return () => window.removeEventListener(EVENT_BAC_EPISODES_MAJ, maj);
  }, []);

  const { competences, racine } = arbre;
  const noteReadiness = racine.derniereNoteReadiness;
  const notePct = noteReadiness !== null ? Math.min(100, Math.round((noteReadiness / 20) * 100)) : 0;

  const totalRepAnime = useCountUp(competences.reponsesTotal);
  const justesAnime = useCountUp(competences.reponsesJustes);
  const faussesAnime = useCountUp(competences.reponsesFausses);
  const ratioJustes =
    competences.reponsesTotal > 0
      ? Math.round((competences.reponsesJustes / competences.reponsesTotal) * 100)
      : 0;

  const joursActifsSemaine = racine.joursSemaine.filter((j) => j.actif).length;
  const radarONEC: BarreRadarONEC[] = etat ? calculerRadarONEC(errorLog, etat) : [];

  return (
    <section
      className="progress-enter grid grid-cols-1 gap-3.5 md:grid-cols-3 md:items-start"
      style={{ '--progress-stagger': 2 } as React.CSSProperties}
      aria-label="كبسولات الجاهزية والدقّة وزخم الأسبوع"
      data-testid="progress-mastery-pods"
    >
      {/* ── الكبسولة 1: جاهزية الباك (/20) ── */}
      <article className="progress-pod flex flex-col justify-between p-4" data-testid="pod-readiness">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src={ICONES_PROGRES.compass}
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                decoding="async"
                className="h-9 w-9 shrink-0 object-contain"
              />
              <div>
                <p className="text-[11px] font-extrabold text-forest">جاهزية الباك</p>
                <h3 className="font-naskh text-sm font-black text-ink">
                  التقدير <BdiLtr>(/20)</BdiLtr>
                </h3>
              </div>
            </div>
            {noteReadiness !== null && (
              <span className="tnum rounded-xl border border-forest/25 bg-sage-soft px-2.5 py-1 text-xs font-black text-forest-deep">
                <BdiLtr>{noteReadiness.toFixed(1)}/20</BdiLtr>
              </span>
            )}
          </div>

          {noteReadiness !== null ? (
            <div className="mt-3.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-line/70" aria-hidden="true">
                <div
                  className="progress-liquid-fill h-full rounded-full bg-gradient-to-l from-emerald-400 to-forest"
                  style={{ width: `${Math.max(8, notePct)}%` }}
                />
              </div>

              {competences.axesBac && (
                <div className="mt-3 space-y-1.5">
                  {competences.axesBac.map((axe) => {
                    const pctAxe = Math.min(100, Math.round((axe.note / axe.bareme) * 100));
                    const barColor =
                      axe.statut === 'solide'
                        ? 'bg-emerald-500'
                        : axe.statut === 'en_cours'
                          ? 'bg-amber-500'
                          : 'bg-clay';
                    return (
                      <div key={axe.code} className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate font-bold text-ink-soft">{axe.titre}</span>
                          <span className="tnum shrink-0 font-extrabold text-ink">
                            <BdiLtr>{`${axe.note.toFixed(1)}/${nb(axe.bareme)}`}</BdiLtr>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line/65" aria-hidden="true">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${Math.max(axe.note > 0 ? 10 : 0, pctAxe)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3.5 rounded-2xl border border-dashed border-forest/30 bg-sage-soft/45 p-3">
              <p className="text-xs font-extrabold text-ink">جاهز لأول قياس واقعي؟</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                اختبار سريع في 10 د يكشف تقديرك على <BdiLtr>20</BdiLtr> حسب سلّم <BdiLtr>5 / 7 / 8</BdiLtr>.
              </p>
            </div>
          )}
          {resumeEpisodes.episodesFaits > 0 && (
            <div
              data-testid="pod-bac-episodes-summary"
              className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-forest/20 bg-sage-soft/45 px-2.5 py-1.5 text-[11px]"
            >
              <span className="font-bold text-ink-soft">
                حلقات الباك ({nb(resumeEpisodes.episodesFaits)})
              </span>
              {resumeEpisodes.meilleureNote20 !== null && (
                <span className="tnum font-black text-forest-deep">
                  <BdiLtr>{`${resumeEpisodes.meilleureNote20} / 20`}</BdiLtr>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          {onOuvrirReadiness && (
            <button
              type="button"
              onClick={onOuvrirReadiness}
              className="min-h-[38px] flex-1 whitespace-nowrap rounded-xl border border-forest/35 bg-sage-soft px-3 text-xs font-extrabold text-forest-deep transition-all hover:border-forest hover:bg-sage active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              {noteReadiness !== null ? 'أعد القياس ←' : 'قِس مستواك الأول ←'}
            </button>
          )}
          {onOuvrirEntraineur && (
            <button
              type="button"
              onClick={onOuvrirEntraineur}
              className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-line bg-paper px-2.5 text-[11px] font-extrabold text-ink-soft transition-colors hover:border-forest hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              مواضيع الباك
            </button>
          )}
        </div>
      </article>

      {/* ── الكبسولة 2: رادار الكفاءات الأربع ONEC القابل للنقر + دقّة الإجابات ── */}
      <article className="progress-pod flex flex-col justify-between p-4" data-testid="pod-accuracy">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src={ICONES_PROGRES.shield}
                alt=""
                aria-hidden="true"
                width={32}
                height={32}
                decoding="async"
                className="h-8 w-8 shrink-0 object-contain"
              />
              <h3 className="font-naskh truncate text-sm font-black text-ink">
                رادار <BdiLtr>ONEC</BdiLtr>
              </h3>
            </div>
            <span className="tnum shrink-0 whitespace-nowrap rounded-xl bg-cream px-2 py-1 text-[10.5px] font-extrabold text-ink-soft">
              {nb(totalRepAnime)} محاولة
            </span>
          </div>
          <p className="mt-1 text-[11px] font-bold text-forest">
            اضغط أيّ كفاءة لعلاجها في 3 د
          </p>

          {/* 4 أشرطة كفاءات ONEC قابلة للنقر تطلق جلسة علاج فورية (3 د) */}
          {radarONEC.length > 0 && (
            <div
              className="mt-3 space-y-2"
              data-testid="onec-radar-4-bars"
              aria-label="رادار الكفاءات الأربع ONEC"
            >
              {radarONEC.map((barre) => {
                const couleur =
                  barre.scorePct >= 70
                    ? 'bg-emerald-500'
                    : barre.scorePct >= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <button
                    key={barre.competence}
                    type="button"
                    data-testid={`onec-radar-bar-${barre.competence}`}
                    onClick={() => onLancerActionRadarONEC?.(barre.actionCible)}
                    className="group w-full rounded-xl border border-line/80 bg-cream/65 px-2.5 py-2 text-right transition hover:border-forest/55 hover:bg-sage-soft/45 active:scale-[0.99]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-extrabold text-ink group-hover:text-forest">
                        {barre.titre}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {barre.erreursActives > 0 && (
                          <span className="tnum rounded bg-rose-500/15 px-1.5 py-0.5 text-[9.5px] font-black text-rose-600 dark:text-rose-300">
                            {nb(barre.erreursActives)} خطأ
                          </span>
                        )}
                        <span className="tnum font-black text-ink">
                          <BdiLtr>{nb(barre.scorePct)}%</BdiLtr>
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line/70" aria-hidden="true">
                      <div
                        className={`h-full rounded-full transition-all ${couleur}`}
                        style={{ width: `${Math.max(12, barre.scorePct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* ملخّص الدقّة السريع */}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-line/70 bg-cream/60 px-2.5 py-2 text-[11px]">
            <span className="tnum font-extrabold text-forest">
              {nb(justesAnime)} ✓ · <span className="text-clay">{nb(faussesAnime)} ✕</span>
            </span>
            <span className="tnum font-black text-ink-soft">
              الدقّة: <BdiLtr>{nb(ratioJustes)}%</BdiLtr>
            </span>
          </div>
        </div>

        <div className="mt-3 border-t border-line/70 pt-2.5">
          <button
            type="button"
            onClick={() => setDetailSources((v) => !v)}
            aria-expanded={detailSources}
            className="flex min-h-[34px] w-full items-center justify-between rounded-lg px-1 text-xs font-extrabold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
          >
            <span>تفصيل حسب المصدر</span>
            <span className="progress-chevron" data-open={detailSources ? 'true' : 'false'} aria-hidden="true" />
          </button>

          <div className="progress-accordion-grid" data-open={detailSources ? 'true' : 'false'}>
            <div className="progress-accordion-inner">
              <ul className="mt-2 space-y-1.5 border-t border-line/60 pt-2">
                {SOURCES.map((src) => {
                  const c = competences.parSourceUnifiee[src.id];
                  return (
                    <li key={src.id} className="flex items-center justify-between text-xs">
                      <span className="text-ink-soft">{src.label}</span>
                      <span className="tnum font-bold text-ink">
                        <BdiLtr>
                          {nb(c.justes)} ✓ · {nb(c.fausses)} ✕
                        </BdiLtr>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </article>

      {/* ── الكبسولة 3: زخم الأسبوع (7 كرات زجاجية مضيئة) ── */}
      <article className="progress-pod flex flex-col justify-between p-4" data-testid="pod-momentum">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src={ICONES_PROGRES.flame}
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                decoding="async"
                className="h-9 w-9 shrink-0 object-contain"
              />
              <div>
                <p className="text-[11px] font-extrabold text-honey-ink">زخم الأسبوع</p>
                <h3 className="font-naskh text-sm font-black text-ink">آخر 7 أيام</h3>
              </div>
            </div>
            <span className="tnum rounded-xl border border-honey-line bg-honey-soft px-2.5 py-1 text-[11px] font-black text-honey-ink">
              <BdiLtr>{nb(joursActifsSemaine)}/7</BdiLtr>
            </span>
          </div>

          {/* 7 كرات زجاجية بـ CSS خالص */}
          <div
            className="mt-4 grid grid-cols-7 gap-1.5"
            data-testid="week-momentum-orbs"
            role="list"
            aria-label="نشاط آخر سبعة أيام"
          >
            {racine.joursSemaine.map((jour) => (
              <div
                key={jour.iso}
                role="listitem"
                aria-label={`${jour.labelCourt}: ${
                  jour.actif ? 'يوم نشط' : jour.repos ? 'يوم راحة محمي' : 'لم يُسجَّل نشاط'
                }`}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="relative grid h-8 w-8 place-items-center">
                  {jour.estAujourdhui && (
                    <span
                      className="progress-orb-ring pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400/70"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative block h-6 w-6 rounded-full transition-transform ${
                      jour.actif
                        ? 'progress-orb-active'
                        : jour.repos
                          ? 'progress-orb-rest'
                          : 'progress-orb-idle'
                    }`}
                  >
                    {jour.actif && (
                      <span
                        className="absolute start-1 top-1 block h-1.5 w-1.5 rounded-full bg-white/85"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    jour.estAujourdhui ? 'text-forest font-black' : 'text-mute'
                  }`}
                >
                  {jour.labelCourt}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 border-t border-line/70 pt-3">
          <p className="text-xs font-bold leading-relaxed text-ink-soft">
            {joursActifsSemaine >= 5
              ? 'إيقاع ممتاز هذا الأسبوع — 5 دقائق اليوم تحفظ الزخم.'
              : joursActifsSemaine > 0
                ? 'بداية ثابتة — أشعِل كرة اليوم بحصّة سريعة قبل النوم.'
                : 'أول 5 دقائق الليلة تُشعل أول كرة مضيئة في أسبوعك.'}
          </p>
        </div>
      </article>
    </section>
  );
}
