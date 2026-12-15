// بطاقة بطل «مستواي» المنقّاة — حلقة تقدّم SVG نظيفة 72×72px (#10b981) بلا تميمة ولا زر ملفّي A4.

import { CheckCircle2, Flame, Trophy } from 'lucide-react';
import { calculerProgressionRang } from '../../data/progressAssets';
import { useCountUp } from '../../hooks/useCountUp';
import type { ArbreAnalyseEleve } from '../../utils/arbreAnalyse';
import { joursNb, nb } from '../../utils/dates';
import type { EtatEleve } from '../../utils/etatEleve';
import { BdiLtr } from '../BdiLtr';

interface Props {
  racine: ArbreAnalyseEleve['racine'];
  etatEleve?: EtatEleve;
}

export default function HeroProgression({ racine, etatEleve }: Props) {
  const methodoFaits = etatEleve?.methodo.progression.faits ?? 0;
  const bacEpisodes = etatEleve?.bacEpisodesEvalues ?? 0;
  const activitesSync = Math.max(racine.activitesTotal, methodoFaits + bacEpisodes);
  const xpSync = racine.xp;
  const joursSuiteSync = Math.max(racine.joursSuite, etatEleve?.serieQualitative ?? 0);

  const progRang = calculerProgressionRang(activitesSync, xpSync);
  const { rangActuel, rangSuivant, pctVersSuivant, objectifCourt } = progRang;
  const pctHonnete = activitesSync === 0 && xpSync === 0 ? 0 : pctVersSuivant;

  const xpAnime = useCountUp(xpSync);
  const actAnime = useCountUp(activitesSync);
  const pctAnime = useCountUp(pctHonnete);

  // حلقة تقدّم SVG نظيفة 72×72px مستوحاة من UnitStudioWorkspace
  const rayon = 29;
  const circonference = 2 * Math.PI * rayon;
  const pctClamp = Math.max(0, Math.min(100, pctHonnete));
  const dashOffset = circonference * (1 - pctClamp / 100);

  return (
    <section
      className="progress-hero-card progress-enter rounded-3xl p-5 sm:p-6"
      style={{ '--progress-stagger': 0 } as React.CSSProperties}
      aria-label="ملخّص تقدّم بوصلة العلوم"
      data-testid="progress-hero-card"
    >
      {/* الترويسة المدمجة: الرتبة الحالية + الأيام المتبقية للباك */}
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="truncate text-xs font-extrabold text-emerald-200">
          الرتبة <BdiLtr>{nb(rangActuel.numero)}/5</BdiLtr> · {rangActuel.compassLabelAr}
        </span>
        {racine.joursAvantBac !== null && racine.joursAvantBac > 0 && (
          <span className="tnum shrink-0 whitespace-nowrap text-xs font-extrabold text-emerald-100/90">
            باقي <BdiLtr>{nb(racine.joursAvantBac)}</BdiLtr> يومًا للباك
          </span>
        )}
      </div>

      {/* الجسم الرئيسي: حلقة SVG نظيفة 72×72 + الهوية وشريط التقدّم */}
      <div className="flex items-center gap-4 sm:gap-5">
        <div
          className="relative grid h-[72px] w-[72px] shrink-0 place-items-center"
          role="progressbar"
          aria-valuenow={pctClamp}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={
            rangSuivant
              ? `التقدّم نحو رتبة ${rangSuivant.nomAr}`
              : 'أعلى رتبة في بوصلة العلوم'
          }
          data-testid="hero-progress-ring"
        >
          <svg
            width={72}
            height={72}
            viewBox="0 0 72 72"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="36"
              cy="36"
              r={rayon}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="6"
            />
            <circle
              cx="36"
              cy="36"
              r={rayon}
              fill="none"
              stroke="#10b981"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circonference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>
          <span className="tnum absolute text-sm font-black text-white">
            <BdiLtr>{`${nb(pctAnime)}%`}</BdiLtr>
          </span>
        </div>

        <div className="min-w-0 flex-1 text-start">
          <h2 className="font-naskh truncate text-xl font-black tracking-tight text-white sm:text-2xl">
            {racine.nom}
          </h2>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-emerald-100/80">
            {objectifCourt}
          </p>

          {/* شريط التقدّم الرفيع نحو الرتبة التالية */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/12">
            <div
              className="progress-liquid-fill relative h-full rounded-full bg-gradient-to-l from-amber-300 via-emerald-400 to-emerald-500"
              style={{ width: `${pctClamp}%` }}
            >
              <span className="progress-liquid-shimmer" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* شريط المؤشّرات الهادئ (3 مؤشّرات متوازنة في صف واحد) */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div
          data-testid="hero-streak-chip"
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/8 px-2.5 py-2 backdrop-blur-sm"
        >
          <Flame className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={2.2} aria-hidden="true" />
          <span className="tnum truncate text-xs font-extrabold text-amber-200">
            {joursNb(joursSuiteSync)}
          </span>
        </div>

        <div
          data-testid="hero-xp-chip"
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/8 px-2.5 py-2 backdrop-blur-sm"
        >
          <Trophy className="h-4 w-4 shrink-0 text-amber-200" strokeWidth={2.2} aria-hidden="true" />
          <span className="tnum truncate text-xs font-extrabold text-white">
            <BdiLtr>{`${nb(xpAnime)} XP`}</BdiLtr>
          </span>
        </div>

        <div
          data-testid="hero-activities-chip"
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/8 px-2.5 py-2 backdrop-blur-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" strokeWidth={2.2} aria-hidden="true" />
          <span className="tnum truncate text-xs font-extrabold text-emerald-100">
            {nb(actAnime)} نشاط
          </span>
        </div>
      </div>
    </section>
  );
}
