// حلقة دائرية هادئة لتمثيل الجاهزية على /20 (تُستخدم في «اليوم» و«مستواي»).

interface Props {
  noteSur20: number | null;
  taille?: number;
}

export default function AnneauNoteBac({ noteSur20, taille = 52 }: Props) {
  const rayon = (taille - 8) / 2;
  const circonference = 2 * Math.PI * rayon;
  const ratio =
    noteSur20 !== null && Number.isFinite(noteSur20)
      ? Math.max(0, Math.min(1, noteSur20 / 20))
      : 0;
  const offset = circonference * (1 - ratio);

  const couleurArc =
    noteSur20 === null
      ? 'var(--color-line)'
      : noteSur20 >= 14
        ? 'var(--color-forest)'
        : noteSur20 >= 10
          ? 'var(--color-honey)'
          : 'var(--color-clay)';

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: taille, height: taille }}
      aria-hidden="true"
    >
      <svg
        width={taille}
        height={taille}
        viewBox={`0 0 ${taille} ${taille}`}
        className="-rotate-90"
      >
        <circle
          cx={taille / 2}
          cy={taille / 2}
          r={rayon}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={4.5}
        />
        {noteSur20 !== null && (
          <circle
            cx={taille / 2}
            cy={taille / 2}
            r={rayon}
            fill="none"
            stroke={couleurArc}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeDasharray={circonference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        )}
      </svg>
      <span className="tnum absolute text-[11px] font-black text-ink">
        {noteSur20 !== null ? noteSur20.toFixed(1) : '—'}
      </span>
    </div>
  );
}
