// Rendu SVG propre Station 02: projection Y explicite, titres à leur place, BiDi isolé, zones cliquables.
import { GRAPH_DEFIS } from '../../data/methodologie/academie8Min';
import { projectionY } from './methodoDeepEngines';
import { BdiLtr } from '../BdiLtr';

type Defi = (typeof GRAPH_DEFIS)[number];

export default function CourbeInteractive({
  defi,
  domaineChoisi,
  onPickDomaine,
  disabled,
}: {
  defi: Defi;
  domaineChoisi: string | null;
  onPickDomaine: (id: string) => void;
  disabled?: boolean;
}) {
  const yMin = defi.yMin ?? 0;
  const yMax = defi.yMax ?? 100;
  const grads = defi.graduationsY ?? [yMin, yMax];
  const PAD_LEFT = 64; // >= 48
  const PAD_TOP = 56; // >= 32, extra room so top-point labels don't collide with yMax graduation
  const PLOT_W = 440;
  const PLOT_H = 150;
  const X = (x: number) => PAD_LEFT + (x / 100) * PLOT_W;
  const Y = (v: number) => projectionY(v, { yMin, yMax, plotTop: PAD_TOP, plotHeight: PLOT_H });
  const valeurs = defi.courbeValeurs ?? [];
  const pts = valeurs.map((p) => `${X(p.x).toFixed(1)},${Y(p.val).toFixed(1)}`).join(' ');
  const xRupture = defi.etiquettesX?.[1]?.x ?? 38;
  const zones = defi.domaines.map((d, i) => {
    const x1 = i === 0 ? PAD_LEFT : X(xRupture);
    const x2 = i === 0 && defi.domaines.length > 1 ? X(xRupture) : PAD_LEFT + PLOT_W;
    return { d, x1, x2 };
  });
  const etiquettes = valeurs.filter((p) => p.etiquette);
  const decalage = (p: { x: number; val: number }, idx: number) => {
    const nearTop = p.val >= yMax - (yMax - yMin) * 0.18;
    const nearLeft = p.x <= 12;
    const nearRight = p.x >= 88;
    if (idx === 0) return { dx: nearLeft ? 14 : 16, dy: nearTop ? 18 : -10 };
    if (p.val === yMin) return { dx: 10, dy: -8 };
    if (nearTop) return { dx: nearRight ? -28 : 10, dy: 18 }; // push below point to avoid yMax collision
    if (nearLeft) return { dx: 14, dy: -10 };
    return { dx: 8, dy: -10 };
  };

  return (
    <div data-testid="squelette-graphe" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
      {/* Titre axe Y: en haut à gauche au-dessus de l'axe */}
      <p className="pb-1 text-[11px] font-extrabold text-[var(--studio-ink-muted)]" style={{ textAlign: 'left', unicodeBidi: 'isolate' }}>
        <BdiLtr>{defi.axeYLabel}</BdiLtr>
      </p>
      <div className="relative">
        <svg viewBox="0 0 560 280" className="w-full max-w-[520px] mx-auto block" role="img" aria-label={`${defi.axeYLabel} بدلالة ${defi.axeXLabel}`}>
          {/* zones de domaine cliquables (courbe/barres) */}
          {defi.type !== 'double' &&
            zones.map(({ d, x1, x2 }) => (
              <g key={d.id}>
                <rect x={x1} y={PAD_TOP} width={Math.max(0, x2 - x1)} height={PLOT_H} fill={domaineChoisi === d.id ? 'var(--studio-emerald-soft)' : 'transparent'} opacity={domaineChoisi === d.id ? 0.55 : 0} stroke={domaineChoisi === d.id ? 'var(--studio-emerald)' : 'transparent'} strokeWidth="2" rx="6" />
                <rect x={x1} y={PAD_TOP} width={Math.max(0, x2 - x1)} height={PLOT_H} fill="transparent" style={{ cursor: disabled ? 'default' : 'pointer' }} onClick={disabled ? undefined : () => onPickDomaine(d.id)}>
                  <title>{d.label}</title>
                </rect>
              </g>
            ))}
          {/* ligne témoin discrète (défi double) */}
          {defi.type === 'double' && (
            <line x1={PAD_LEFT} y1={Y(15)} x2={PAD_LEFT + PLOT_W} y2={Y(15)} stroke="var(--studio-ink-muted)" strokeWidth="1.5" strokeDasharray="6 5" opacity="0.7" />
          )}
          {/* axes */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 4} x2={PAD_LEFT} y2={PAD_TOP + PLOT_H} stroke="var(--studio-ink-muted)" strokeWidth="2" />
          <line x1={PAD_LEFT} y1={PAD_TOP + PLOT_H} x2={PAD_LEFT + PLOT_W} y2={PAD_TOP + PLOT_H} stroke="var(--studio-ink-muted)" strokeWidth="2" />
          {/* graduations Y */}
          {grads.map((g) => (
            <g key={g}>
              <line x1={PAD_LEFT} y1={Y(g)} x2={PAD_LEFT + PLOT_W} y2={Y(g)} stroke="var(--studio-border)" strokeWidth="1.2" strokeDasharray="5 5" />
              <text x={PAD_LEFT - 8} y={Y(g) + 5} fontSize="15" fontWeight="700" fill="var(--studio-ink-muted)" textAnchor="end">
                {g}
              </text>
            </g>
          ))}
          {/* tracé — barres 100 % pilotées par courbeValeurs, étiquettes centrées */}
          {defi.type === 'barres' ? (
            <>
              {valeurs.map((p, i) => {
                const barW = 64;
                const barX = X(p.x) - barW / 2;
                const barY = Y(p.val);
                const baseY = Y(Math.max(0, yMin));
                const nearTop = barY < PAD_TOP + 24;
                const labelY = nearTop ? barY + 22 : barY - 8;
                return (
                  <g key={`${p.x}-${i}`}>
                    <rect
                      x={barX}
                      y={barY}
                      width={barW}
                      height={Math.max(3, baseY - barY)}
                      rx="4"
                      fill={i === 0 ? 'var(--studio-emerald)' : 'var(--studio-danger-ink)'}
                      opacity="0.85"
                    />
                    <text
                      x={barX + barW / 2}
                      y={labelY}
                      fontSize="16"
                      fontWeight="800"
                      fill={nearTop ? 'var(--studio-ink)' : 'var(--studio-emerald)'}
                      textAnchor="middle"
                    >
                      <tspan direction="ltr" unicodeBidi="isolate">{p.etiquette ?? p.val}</tspan>
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            <polyline points={pts} fill="none" stroke="var(--studio-emerald)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
          )}
          {/* valeurs clés décalées anti-collision (courbes uniquement) */}
          {defi.type !== 'barres' &&
            etiquettes.map((p, i) => {
              const { dx, dy } = decalage(p, i);
              return (
                <text key={i} x={X(p.x) + dx} y={Y(p.val) + dy} fontSize="16" fontWeight="800" fill="var(--studio-emerald)">
                  {p.etiquette}
                </text>
              );
            })}
          {/* repères X — formules latines isolées en tspan LTR */}
          {(defi.etiquettesX ?? []).map((e, i) =>
            i === 1 && defi.id === 'g-p53a' ? (
              <text key={i} x={X(e.x)} y={PAD_TOP + PLOT_H + 24} fontSize="15" fontWeight="800" fill="var(--studio-ink)" textAnchor="middle" style={{ direction: 'rtl', unicodeBidi: 'isolate' }}>
                ز1 · إضافة{' '}
                <tspan direction="ltr" unicodeBidi="isolate">
                  NAD⁺
                </tspan>
              </text>
            ) : (
              <text key={i} x={X(e.x)} y={PAD_TOP + PLOT_H + 24} fontSize="15" fontWeight="800" fill="var(--studio-ink)" textAnchor="middle" style={{ direction: 'rtl', unicodeBidi: 'isolate' }}>
                {e.label}
              </text>
            ),
          )}
        </svg>
        {/* pastilles cliquables >=44px pour le point d'inflexion (défi double) */}
        {defi.type === 'double' &&
          defi.domaines.map((d) => {
            const p = valeurs.find((v) => v.x === defi.etiquettesX?.find((e) => e.label === d.label)?.x) ?? valeurs[d.id === 'p20' ? 1 : d.id === 'p50' ? 2 : 0];
            if (!p) return null;
            const sel = domaineChoisi === d.id;
            return (
              <button
                key={d.id}
                type="button"
                data-testid={`squelette-point-${d.id}`}
                aria-pressed={sel}
                aria-label={d.label}
                disabled={disabled}
                onClick={() => onPickDomaine(d.id)}
                className={`absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[10px] font-black ${
                  sel ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-2 ring-[var(--studio-emerald)]/30' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-emerald)]'
                }`}
                style={{ left: `${((PAD_LEFT + (p.x / 100) * PLOT_W) / 560) * 100}%`, top: `${(Y(p.val) / 280) * 100}%` }}
              >
                {d.labelCourt}
              </button>
            );
          })}
      </div>
      {/* Titre axe X centré sous l'axe */}
      <p className="pt-1 text-center text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        <BdiLtr>{defi.axeXLabel}</BdiLtr>
      </p>
    </div>
  );
}
