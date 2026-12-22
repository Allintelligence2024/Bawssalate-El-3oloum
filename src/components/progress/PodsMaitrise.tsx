// بطاقات الجاهزية والمنهجية المدمجة + شريط آخر 7 أيام في سطر واحد + رادار ONEC السريع.
// خالية تمامًا من الجداول المقلقة («تفصيل حسب المصدر» أو 0/140).

import { useEffect, useState } from 'react';
import { Flame, Gauge, ShieldCheck } from 'lucide-react';
import type { Etat } from '../../types';
import type { ArbreAnalyseEleve } from '../../utils/arbreAnalyse';
import { nb } from '../../utils/dates';
import {
  calculerRadarONEC,
  type BarreRadarONEC,
  type ErrorLogEntry,
} from '../../utils/errorLog';
import type { EtatEleve } from '../../utils/etatEleve';
import { calculerProgressionAcademie, EVENT_METHODO_V3_MAJ } from '../../utils/methodoStore';
import { BdiLtr } from '../BdiLtr';

interface Props {
  arbre: ArbreAnalyseEleve;
  etat?: Etat;
  etatEleve?: EtatEleve;
  errorLog?: readonly ErrorLogEntry[];
  onOuvrirReadiness?: () => void;
  onOuvrirEntraineur?: () => void;
  onLancerActionRadarONEC?: (actionCible: BarreRadarONEC['actionCible']) => void;
}

export default function PodsMaitrise({
  arbre,
  etat,
  etatEleve,
  errorLog = [],
  onOuvrirReadiness,
  onLancerActionRadarONEC,
}: Props) {
  const [methodoTick, setMethodoTick] = useState(0);

  useEffect(() => {
    const maj = () => setMethodoTick((t) => t + 1);
    window.addEventListener(EVENT_METHODO_V3_MAJ, maj);
    window.addEventListener('storage', maj);
    return () => {
      window.removeEventListener(EVENT_METHODO_V3_MAJ, maj);
      window.removeEventListener('storage', maj);
    };
  }, []);

  void methodoTick;
  const progMethodo = etatEleve?.methodo.progression ?? calculerProgressionAcademie();

  // عدد المحطّات التي لها محاولة فعلية في kunz_methodo_v3
  const stationsMesurees = [
    progMethodo.poches.faits > 0,
    progMethodo.squelette.faits > 0,
    progMethodo.styloRouge.faits > 0,
    progMethodo.texteEtSchema.faits > 0,
  ].filter(Boolean).length;

  const { competences, racine } = arbre;
  const noteReadiness = racine.derniereNoteReadiness;

  const radarONEC: BarreRadarONEC[] = etat ? calculerRadarONEC(errorLog, etat) : [];
  const scoresRadarMesures = radarONEC
    .map((b) => b.scorePct)
    .filter((s): s is number => s !== null);
  const precisionMethodoPct: number | null =
    scoresRadarMesures.length > 0
      ? Math.round(scoresRadarMesures.reduce((a, b) => a + b, 0) / scoresRadarMesures.length)
      : competences.reponsesTotal > 0
        ? Math.round((competences.reponsesJustes / competences.reponsesTotal) * 100)
        : null;

  const joursActifsSemaine = racine.joursSemaine.filter((j) => j.actif).length;

  return (
    <section
      className="progress-enter space-y-3"
      style={{ '--progress-stagger': 2 } as React.CSSProperties}
      aria-label="تقدير الباك ودقّة المنهجية وآخر 7 أيام"
      data-testid="progress-mastery-pods"
    >
      {/* ── السطر 1: بطاقتان مدمجتان جنبًا إلى جنب (تقدير الباك | دقّة المنهجية) ── */}
      <div className="grid grid-cols-2 gap-3">
        {/* البطاقة A: تقدير الباك */}
        <article
          className="progress-pod flex flex-col justify-between p-3.5 sm:p-4"
          data-testid="pod-readiness"
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <Gauge className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <h3 className="font-naskh text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                تقدير الباك
              </h3>
            </div>

            <div className="mt-3">
              {noteReadiness !== null ? (
                <p className="tnum font-naskh text-xl font-black text-[var(--studio-emerald)] sm:text-2xl">
                  <BdiLtr>{`${noteReadiness.toFixed(1)} / 20`}</BdiLtr>
                </p>
              ) : (
                <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
                  لم يُقَس بعد
                </p>
              )}
              <p className="mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                {noteReadiness !== null ? 'آخر تقييم واقعي' : 'قياس سريع في 10 د'}
              </p>
            </div>
          </div>

          {onOuvrirReadiness && (
            <button
              type="button"
              onClick={onOuvrirReadiness}
              data-testid="btn-pod-measure-level"
              className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-2.5 text-xs font-extrabold text-[var(--studio-success-ink)] transition hover:border-[var(--studio-emerald)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              {noteReadiness !== null ? 'أعد القياس ←' : 'قس مستواك ←'}
            </button>
          )}
        </article>

        {/* البطاقة B: دقّة المنهجية */}
        <article
          className="progress-pod flex flex-col justify-between p-3.5 sm:p-4"
          data-testid="pod-accuracy"
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <h3 className="font-naskh text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                دقّة المنهجية
              </h3>
            </div>

            <div className="mt-3">
              {precisionMethodoPct !== null ? (
                <p className="tnum font-naskh text-xl font-black text-[var(--studio-emerald)] sm:text-2xl">
                  <BdiLtr>{`${nb(precisionMethodoPct)}%`}</BdiLtr>
                </p>
              ) : (
                <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
                  لم تُقَس بعد
                </p>
              )}
              <p className="tnum mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                <BdiLtr>{`${nb(stationsMesurees)} / 4`}</BdiLtr> محطّات مُقاسة
              </p>
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]" aria-hidden="true">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round((stationsMesurees / 4) * 100)}%` }}
            />
          </div>
        </article>
      </div>

      {/* ── رادار ONEC السريع (4 أزرار علاجية مدمجة 2×2 بلا جدول مصادر) ── */}
      {radarONEC.length > 0 && (
        <div
          className="progress-pod p-3.5"
          data-testid="onec-radar-4-bars"
          aria-label="رادار الكفاءات الأربع ONEC"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <p className="text-xs font-black text-[var(--studio-ink)]">
              رادار <BdiLtr>ONEC</BdiLtr>
            </p>
            <span className="text-[11px] font-bold text-[var(--studio-emerald)]">
              اضغط لعلاج الكفاءة في <BdiLtr>3</BdiLtr> د
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {radarONEC.map((barre) => {
              const estMesure = barre.scorePct !== null;
              const score = barre.scorePct ?? 0;
              const couleur = !estMesure
                ? 'bg-transparent'
                : score >= 70
                  ? 'bg-emerald-500'
                  : score >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500';
              return (
                <button
                  key={barre.competence}
                  type="button"
                  data-testid={`onec-radar-bar-${barre.competence}`}
                  onClick={() => onLancerActionRadarONEC?.(barre.actionCible)}
                  className="group flex w-full flex-col justify-between rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 py-2 text-right transition hover:border-[var(--studio-emerald)] hover:bg-[var(--studio-emerald-soft)] active:scale-[0.98]"
                >
                  <span className="line-clamp-1 text-[11px] font-extrabold text-[var(--studio-ink)] group-hover:text-[var(--studio-emerald)]">
                    {barre.titre}
                  </span>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--studio-border)]" aria-hidden="true">
                      <div
                        className={`h-full rounded-full transition-all ${couleur}`}
                        style={{ width: estMesure ? `${Math.max(12, score)}%` : '0%' }}
                      />
                    </div>
                    {estMesure ? (
                      <span className="tnum shrink-0 text-[10.5px] font-black text-[var(--studio-ink)]">
                        <BdiLtr>{`${nb(score)}%`}</BdiLtr>
                      </span>
                    ) : (
                      <span
                        data-testid={`onec-radar-unmeasured-${barre.competence}`}
                        className="shrink-0 text-[10px] font-bold text-[var(--studio-ink-muted)]"
                      >
                        لم يُقَس بعد
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── السطر 2: شريط أفقي رفيع «آخر 7 أيام» (7 كرات على سطر واحد) ── */}
      <article
        className="progress-pod px-3.5 py-3 sm:px-4"
        data-testid="pod-momentum"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 shrink-0 text-[var(--studio-brass)]" strokeWidth={2.2} aria-hidden="true" />
            <h3 className="font-naskh text-xs font-black text-[var(--studio-ink)]">آخر 7 أيام</h3>
          </div>
          <span className="tnum text-[11px] font-black text-[var(--studio-brass)]">
            <BdiLtr>{`${nb(joursActifsSemaine)} / 7`}</BdiLtr>
          </span>
        </div>

        <div
          className="mt-2.5 flex items-center justify-between gap-1"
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
              className="flex flex-col items-center gap-1"
            >
              <div className="relative grid h-7 w-7 place-items-center">
                {jour.estAujourdhui && (
                  <span
                    className="progress-orb-ring pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400/70"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative block h-5 w-5 rounded-full transition-transform ${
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
                  jour.estAujourdhui
                    ? 'font-black text-[var(--studio-emerald)]'
                    : 'text-[var(--studio-ink-muted)]'
                }`}
              >
                {jour.labelCourt}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-2 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
          {joursActifsSemaine >= 5
            ? 'إيقاع ممتاز — 5 دقائق اليوم تحفظ سلسلتك.'
            : joursActifsSemaine > 0
              ? 'بداية ثابتة — حصّة 5 د الليلة تشعل يومك.'
              : '5 دقائق الليلة تشعل أول يوم في سلسلتك.'}
        </p>
      </article>
    </section>
  );
}
