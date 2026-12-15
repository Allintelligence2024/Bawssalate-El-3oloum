// بطاقة بطل «رحلة المستكشف نحو 20/20» — صفر SVG، صورة/فيديو الرتبة + شريط سائل + أهداف مصغّرة قابلة للفوز.

import { useEffect, useState } from 'react';
import {
  calculerProgressionRang,
  estModeEconomieData,
  ICONES_PROGRES,
  sourcesVideoRang,
} from '../../data/progressAssets';
import { useCountUp } from '../../hooks/useCountUp';
import type { ArbreAnalyseEleve } from '../../utils/arbreAnalyse';
import { joursNb, nb } from '../../utils/dates';
import type { EtatEleve } from '../../utils/etatEleve';
import { BdiLtr } from '../BdiLtr';

interface Props {
  racine: ArbreAnalyseEleve['racine'];
  etatEleve?: EtatEleve;
  onOuvrirFiche?: () => void;
}

function prefereReductionMouvement(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

export default function HeroProgression({ racine, etatEleve, onOuvrirFiche }: Props) {
  const methodoFaits = etatEleve?.methodo.progression.faits ?? 0;
  const methodoPoints = etatEleve?.methodo.progression.pointsReelsTotal ?? 0;
  const bacEpisodes = etatEleve?.bacEpisodesEvalues ?? 0;
  const activitesSync = Math.max(racine.activitesTotal, methodoFaits + bacEpisodes);
  const xpSync = Math.max(
    racine.xp,
    Math.max(methodoFaits * 15, Math.round(methodoPoints * 20)) + bacEpisodes * 35,
  );
  const joursSuiteSync = Math.max(racine.joursSuite, etatEleve?.serieQualitative ?? 0);

  const progRang = calculerProgressionRang(activitesSync, xpSync);
  const { rangActuel, rangSuivant, pctVersSuivant, objectifCourt } = progRang;

  const sourcesVideo = sourcesVideoRang(rangActuel.id);
  const [videoErreur, setVideoErreur] = useState(false);
  const [reduitMouvement, setReduitMouvement] = useState<boolean>(prefereReductionMouvement);

  useEffect(() => {
    setVideoErreur(false);
  }, [rangActuel.id]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const maj = () => setReduitMouvement(mq.matches);
    mq.addEventListener?.('change', maj);
    return () => mq.removeEventListener?.('change', maj);
  }, []);

  const utiliserVideo =
    Boolean(sourcesVideo) && !videoErreur && !reduitMouvement && !estModeEconomieData();

  const xpAnime = useCountUp(xpSync);
  const actAnime = useCountUp(activitesSync);
  const pctAnime = useCountUp(pctVersSuivant);

  return (
    <section
      className="progress-hero-card progress-enter rounded-3xl p-5 sm:p-6"
      style={{ '--progress-stagger': 0 } as React.CSSProperties}
      aria-label="ملخّص تقدّم بوصلة العلوم"
      data-testid="progress-hero-card"
    >
      {/* الشريط العلوي: الرتبة الحالية + زرّ ملفي A4 */}
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
            aria-hidden="true"
          />
          <span className="truncate text-xs font-extrabold text-emerald-200">
            {rangActuel.compassLabelAr} · رتبة {rangActuel.nomAr}
          </span>
        </div>
        {onOuvrirFiche && (
          <button
            type="button"
            onClick={onOuvrirFiche}
            className="min-h-[36px] shrink-0 whitespace-nowrap rounded-xl border border-white/18 bg-white/10 px-3 text-xs font-extrabold text-white backdrop-blur-sm transition-colors hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70"
          >
            ملفّي <BdiLtr>A4</BdiLtr>
          </button>
        )}
      </div>

      {/* الجسم الرئيسي: البوصلة العلمية المتطوّرة + الهوية وشريط التقدّم السائل */}
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        {/* منصة البوصلة المتطوّرة */}
        <div className="relative flex shrink-0 flex-col items-center">
          <div className="progress-rank-stage relative h-28 w-28 overflow-hidden rounded-3xl bg-[#0A1E17] sm:h-36 sm:w-36">
            {utiliserVideo && sourcesVideo ? (
              <video
                key={rangActuel.id}
                autoPlay
                loop
                muted
                playsInline
                poster={rangActuel.image}
                onError={() => setVideoErreur(true)}
                aria-label={rangActuel.alt}
                className="h-full w-full object-cover"
              >
                {sourcesVideo.webm && <source src={sourcesVideo.webm} type="video/webm" />}
                {sourcesVideo.mp4 && <source src={sourcesVideo.mp4} type="video/mp4" />}
              </video>
            ) : (
              <img
                src={rangActuel.image}
                alt={rangActuel.alt}
                width={144}
                height={144}
                decoding="async"
                referrerPolicy="no-referrer"
                className="progress-float h-full w-full object-cover"
              />
            )}
            {/* هالة زجاجية خفيفة عند الحافة */}
            <div
              className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-emerald-300/20"
              aria-hidden="true"
            />
          </div>
          {/* ظلّ القاعدة المضيء */}
          <div
            className="progress-rank-pedestal -mt-2 h-3.5 w-24 rounded-full blur-sm sm:w-28"
            aria-hidden="true"
          />
          <span className="mt-1 rounded-full border border-amber-300/35 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
            الرتبة <BdiLtr>{nb(rangActuel.numero)}/5</BdiLtr> · {rangActuel.nomAr}
          </span>
        </div>

        {/* الهوية + شريط التقدّم السائل نحو الرتبة التالية */}
        <div className="w-full min-w-0 flex-1 text-center sm:text-start">
          <h2 className="font-naskh text-2xl font-black tracking-tight text-white">
            {racine.nom}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-emerald-100/85">
            {racine.resumeGlobal}
          </p>

          {/* شريط التقدّم السائل بـ CSS خالص */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-emerald-200">{objectifCourt}</span>
              <span className="tnum shrink-0 font-black text-amber-200">
                <BdiLtr>{nb(pctAnime)}%</BdiLtr>
              </span>
            </div>
            <div
              className="relative h-3 w-full overflow-hidden rounded-full bg-white/12 p-0.5 ring-1 ring-white/10"
              role="progressbar"
              aria-valuenow={pctVersSuivant}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={
                rangSuivant
                  ? `التقدّم نحو رتبة ${rangSuivant.nomAr}`
                  : 'أعلى رتبة في بوصلة العلوم'
              }
            >
              <div
                className="progress-liquid-fill relative flex h-full items-center justify-end rounded-full bg-gradient-to-l from-amber-300 via-emerald-400 to-emerald-500"
                style={{ width: `${pctVersSuivant}%` }}
              >
                <span className="progress-liquid-shimmer" aria-hidden="true" />
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-white shadow-[0_0_10px_#fef3c7]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* شريط المؤشّرات المصغّر بأيقونات PNG ثلاثية الأبعاد */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <div
              data-testid="hero-streak-chip"
              className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/8 px-3 py-2 backdrop-blur-sm"
            >
              <img
                src={ICONES_PROGRES.flame}
                alt=""
                aria-hidden="true"
                width={22}
                height={22}
                decoding="async"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="tnum truncate text-xs font-extrabold text-amber-200">
                {joursNb(joursSuiteSync)}
              </span>
            </div>

            <div
              data-testid="hero-xp-chip"
              className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/8 px-3 py-2 backdrop-blur-sm"
            >
              <img
                src={ICONES_PROGRES.trophy}
                alt=""
                aria-hidden="true"
                width={22}
                height={22}
                decoding="async"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="tnum truncate text-xs font-extrabold text-white">
                <BdiLtr>{nb(xpAnime)} XP</BdiLtr>
              </span>
            </div>

            <div
              data-testid="hero-activities-chip"
              className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/8 px-3 py-2 backdrop-blur-sm"
            >
              <img
                src={ICONES_PROGRES.compass}
                alt=""
                aria-hidden="true"
                width={22}
                height={22}
                decoding="async"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <span className="tnum truncate text-xs font-extrabold text-emerald-100">
                {nb(actAnime)} نشاط
              </span>
            </div>

            {racine.joursAvantBac !== null && racine.joursAvantBac > 0 && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-300/25 bg-emerald-400/12 px-3 py-2 backdrop-blur-sm">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-emerald-300"
                  aria-hidden="true"
                />
                <span className="tnum truncate text-xs font-extrabold text-emerald-100">
                  باقي {nb(racine.joursAvantBac)} يومًا للباك
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
