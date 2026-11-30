// src/components/masari/LessonNodeSvg.tsx
// أزرار محطات المسار ثلاثية الأبعاد لكل مجال (Pure SVG بدون أي دوائر محيطة):
//   - المجال 1 (dna): لولب ADN مزدوج ثلاثي الأبعاد
//   - المجال 2 (leaf): ورقة نباتية ثلاثية الأبعاد مع قطرة ندى
//   - المجال 3 (earth): كرة أرضية منحوتة ثلاثية الأبعاد
// مع الحالات الثلاث: رمادي مشقّق (dead) · حيّ نابض (alive) · تاج الباك الذهبي (golden) + شارة «جسر الوحدة».

import { useId } from 'react';
import type { NodeKind, NodeVisualState } from '../../data/masariReels';

interface Props {
  kind: NodeKind;
  state: NodeVisualState;
  estJalon?: boolean;
  enCours?: boolean;
}

function CrownSvg({ idPrefix, x = 0, y = 0 }: { idPrefix: string; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d="M26 17 L30 5 L38 11.5 L43 2 L48 11.5 L56 5 L60 17 Z"
        fill={`url(#crownGold-${idPrefix})`}
        stroke="#8A5404"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect x="26" y="16" width="34" height="4.8" rx="2.2" fill="#E8A925" stroke="#8A5404" strokeWidth="1.6" />
      <path d="M30 8 L37 13 L43 5" stroke="#FFF9D6" strokeWidth="1.4" strokeLinecap="round" opacity="0.78" />
      <circle cx="43" cy="11" r="2.4" fill="#4e9c2e" stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="33.5" cy="12.5" r="1.5" fill="#FFF7CC" />
      <circle cx="52.5" cy="12.5" r="1.5" fill="#FFF7CC" />
    </g>
  );
}

function StatusBadgeSvg({
  state,
  enCours,
  estJalon,
  tx,
  ty,
}: {
  state: NodeVisualState;
  enCours?: boolean;
  estJalon?: boolean;
  tx: number;
  ty: number;
}) {
  if (state === 'golden') {
    return (
      <g transform={`translate(${tx}, ${ty})`}>
        <circle cx="11.5" cy="12.5" r="11.5" fill="#8f5c06" />
        <circle cx="11.5" cy="10.2" r="10.8" fill="#f5c65c" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M6.8 10.4 L10.1 13.6 L16.2 7.2" stroke="#5E3600" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (state === 'alive') {
    return (
      <g transform={`translate(${tx}, ${ty})`}>
        <circle cx="11.5" cy="12.5" r="11.5" fill="#16352a" />
        <circle cx="11.5" cy="10.2" r="10.8" fill="#4e9c2e" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M6.8 10.4 L10.1 13.6 L16.2 7.2" stroke="#FFFFFF" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (estJalon) {
    return (
      <g transform={`translate(${tx}, ${ty})`}>
        <circle cx="11" cy="12" r="10.5" fill="#79531f" />
        <circle cx="11" cy="10" r="10" fill="#f9f2e3" stroke="#b07d22" strokeWidth="2.2" />
        <path d="M6 12.5 Q11 6.5 16 12.5 M7.5 12.5 V14.5 M14.5 12.5 V14.5" stroke="#79531f" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    );
  }
  if (enCours) {
    return (
      <g transform={`translate(${tx}, ${ty})`}>
        <circle cx="10.5" cy="11.5" r="9.8" fill="#79531f" />
        <circle cx="10.5" cy="9.8" r="9.2" fill="#f5c65c" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="10.5" cy="9.8" r="3" fill="#5e3600" />
      </g>
    );
  }
  return (
    <g transform={`translate(${tx}, ${ty})`}>
      <circle cx="10.5" cy="11.5" r="9.5" fill="#6f7a72" />
      <circle cx="10.5" cy="9.8" r="9" fill="#e2e7e2" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M10.5 6.3 V13.1 M7.6 9.8 C7.6 7.5 10.5 6.8 10.5 6.8 C10.5 6.8 13.4 7.5 13.4 9.8" stroke="#626f66" strokeWidth="1.7" strokeLinecap="round" />
    </g>
  );
}

export default function LessonNodeSvg({ kind, state, estJalon = false, enCours = false }: Props) {
  const uid = useId().replace(/:/g, '');
  const isDead = state === 'dead';
  const isAlive = state === 'alive';
  const isGolden = state === 'golden';

  const crownGradient = (
    <linearGradient id={`crownGold-${uid}`} x1="26" y1="2" x2="60" y2="20" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#FFF5BE" />
      <stop offset="52%" stopColor="#EBB02C" />
      <stop offset="100%" stopColor="#9C6509" />
    </linearGradient>
  );

  // ── DOMAIN 1: Standalone 3D DNA Double Helix Button ──────────────────────
  if (kind === 'dna') {
    const depthCol = isGolden ? '#8c5a06' : isAlive ? '#16352a' : '#737d76';
    const depthCol2 = isGolden ? '#744804' : isAlive ? '#124c54' : '#657069';
    const rungCol1 = isGolden ? '#58c754' : isAlive ? '#8ce868' : '#b7c0b9';
    const rungCol2 = isGolden ? '#73e2b2' : isAlive ? '#67dcd6' : '#a8b1aa';
    const rungDepth = isGolden ? '#1a6b33' : isAlive ? '#195a46' : '#727c75';

    const strandRightToLeft = 'M67 16 C67 37, 23 41, 23 55 C23 69, 67 73, 67 92';
    const strandLeftToRight = 'M23 16 C23 37, 67 41, 67 55 C67 69, 23 73, 23 92';

    return (
      <svg width="78" height="92" viewBox="0 0 90 106" fill="none" className="overflow-visible" aria-hidden="true">
        <defs>
          {crownGradient}
          <linearGradient id={`dnaEmerald-${uid}`} x1="20" y1="14" x2="70" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7ee354" />
            <stop offset="52%" stopColor="#3c9e47" />
            <stop offset="100%" stopColor="#225342" />
          </linearGradient>
          <linearGradient id={`dnaTeal-${uid}`} x1="70" y1="14" x2="20" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#58ded8" />
            <stop offset="52%" stopColor="#269e9c" />
            <stop offset="100%" stopColor="#165c63" />
          </linearGradient>
          <linearGradient id={`dnaStoneA-${uid}`} x1="20" y1="14" x2="70" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dee3de" />
            <stop offset="55%" stopColor="#bcc5be" />
            <stop offset="100%" stopColor="#97a29a" />
          </linearGradient>
          <linearGradient id={`dnaStoneB-${uid}`} x1="70" y1="14" x2="20" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cfd7d1" />
            <stop offset="55%" stopColor="#acb6af" />
            <stop offset="100%" stopColor="#8b958e" />
          </linearGradient>
          <linearGradient id={`dnaGoldA-${uid}`} x1="20" y1="14" x2="70" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF5BE" />
            <stop offset="48%" stopColor="#f0b635" />
            <stop offset="100%" stopColor="#a36b0b" />
          </linearGradient>
          <linearGradient id={`dnaGoldB-${uid}`} x1="70" y1="14" x2="20" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE488" />
            <stop offset="52%" stopColor="#d99719" />
            <stop offset="100%" stopColor="#8c5806" />
          </linearGradient>
          <clipPath id={`dnaSilClip-${uid}`}>
            <rect x="18" y="14" width="54" height="80" rx="18" />
          </clipPath>
        </defs>

        <ellipse cx="45" cy="100" rx="28" ry="5.8" fill="rgba(16, 42, 32, 0.19)" />

        {/* Stationary 3D extruded base */}
        <g transform="translate(0, 7)">
          <line x1="25" y1="22" x2="65" y2="22" stroke={rungDepth} strokeWidth="7.5" strokeLinecap="round" />
          <line x1="30" y1="35" x2="60" y2="35" stroke={rungDepth} strokeWidth="7.5" strokeLinecap="round" />
          <line x1="30" y1="73" x2="60" y2="73" stroke={rungDepth} strokeWidth="7.5" strokeLinecap="round" />
          <line x1="25" y1="86" x2="65" y2="86" stroke={rungDepth} strokeWidth="7.5" strokeLinecap="round" />
          <path d={strandRightToLeft} stroke={depthCol2} strokeWidth="15.5" strokeLinecap="round" />
          <path d={strandLeftToRight} stroke={depthCol} strokeWidth="16" strokeLinecap="round" />
        </g>

        {/* Tactile pressable top layer */}
        <g className="masari-node-top">
          <g>
            <line x1="25" y1="22" x2="45" y2="22" stroke={rungCol1} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="45" y1="22" x2="65" y2="22" stroke={rungCol2} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="31" y1="35" x2="45" y2="35" stroke={rungCol2} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="45" y1="35" x2="59" y2="35" stroke={rungCol1} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="31" y1="73" x2="45" y2="73" stroke={rungCol1} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="45" y1="73" x2="59" y2="73" stroke={rungCol2} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="25" y1="86" x2="45" y2="86" stroke={rungCol2} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="45" y1="86" x2="65" y2="86" stroke={rungCol1} strokeWidth="6.8" strokeLinecap="round" />
            {!isDead && (
              <>
                <line x1="29" y1="20.2" x2="41" y2="20.2" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" opacity="0.72" />
                <line x1="35" y1="33.2" x2="54" y2="33.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
                <line x1="35" y1="71.2" x2="54" y2="71.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
                <line x1="29" y1="84.2" x2="41" y2="84.2" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" opacity="0.72" />
              </>
            )}
          </g>

          <path d={strandRightToLeft} stroke={isGolden ? '#FFF5BE' : isAlive ? '#DCF9F5' : '#ECEFED'} strokeWidth="17.5" strokeLinecap="round" />
          <path
            d={strandRightToLeft}
            stroke={isGolden ? `url(#dnaGoldB-${uid})` : isAlive ? `url(#dnaTeal-${uid})` : `url(#dnaStoneB-${uid})`}
            strokeWidth="13.5"
            strokeLinecap="round"
          />
          <path d="M64 17 C64 29, 44 36, 33 43 M25 60 C27 70, 52 75, 64 89" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity={isDead ? 0.26 : 0.62} />

          <path d="M35 44 C43 49, 49 52, 57 57" stroke="rgba(10,36,24,0.28)" strokeWidth="13" strokeLinecap="round" />

          <path d={strandLeftToRight} stroke={isGolden ? '#FFF7CC' : isAlive ? '#E2FAD8' : '#F0F3F1'} strokeWidth="17.8" strokeLinecap="round" />
          <path
            d={strandLeftToRight}
            stroke={isGolden ? `url(#dnaGoldA-${uid})` : isAlive ? `url(#dnaEmerald-${uid})` : `url(#dnaStoneA-${uid})`}
            strokeWidth="13.8"
            strokeLinecap="round"
          />
          <path d="M21 17 C21 31, 46 37, 61 48 M65 59 C63 70, 35 74, 22 89" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity={isDead ? 0.28 : 0.7} />

          {isDead && (
            <path
              d="M20 26 L26 29 L23 33 M64 26 L70 29 M61 52 L68 55 L64 59 M21 79 L28 82 L25 86 M42 20 L46 24"
              stroke="#6C756F"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {isGolden && (
            <>
              <g clipPath={`url(#dnaSilClip-${uid})`}>
                <rect className="masari-gold-shine" x="22" y="10" width="18" height="90" fill="#FFFFFF" opacity="0.58" />
              </g>
              <CrownSvg idPrefix={uid} x={2} y={-7} />
            </>
          )}

          <StatusBadgeSvg state={state} enCours={enCours} estJalon={estJalon} tx={60} ty={72} />
        </g>
      </svg>
    );
  }

  // ── DOMAIN 2: Standalone 3D Botanical Tree Leaf Button ───────────────────
  if (kind === 'leaf') {
    const lipCol = isGolden ? '#8f5c06' : isAlive ? '#1d5e24' : '#7f8a82';
    const borderCol = isGolden ? '#FFF5BE' : isAlive ? '#e1f8d5' : '#e7ece8';
    const midribCol = isGolden ? '#4e9c2e' : isAlive ? '#e9ffe0' : '#7f8982';
    const leafBlade = 'M45 11 C63 18, 76 35, 72 56 C69 70, 58 78, 45 79 C32 78, 21 70, 18 56 C14 35, 27 18, 45 11 Z';
    const rightHalfShade = 'M45 11 C63 18, 76 35, 72 56 C69 70, 58 78, 45 79 Z';

    return (
      <svg width="78" height="88" viewBox="0 0 90 100" fill="none" className="overflow-visible" aria-hidden="true">
        <defs>
          {crownGradient}
          <linearGradient id={`leafMain-${uid}`} x1="18" y1="12" x2="72" y2="79" gradientUnits="userSpaceOnUse">
            {isGolden ? (
              <>
                <stop offset="0%" stopColor="#FFF2A8" />
                <stop offset="50%" stopColor="#efb32b" />
                <stop offset="100%" stopColor="#b07509" />
              </>
            ) : isAlive ? (
              <>
                <stop offset="0%" stopColor="#8fe356" />
                <stop offset="52%" stopColor="#4e9c2e" />
                <stop offset="100%" stopColor="#26632a" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#e6ebe6" />
                <stop offset="55%" stopColor="#cbd3cc" />
                <stop offset="100%" stopColor="#adb7af" />
              </>
            )}
          </linearGradient>
          <clipPath id={`leafClip-${uid}`}>
            <path d={leafBlade} />
          </clipPath>
        </defs>

        <ellipse cx="45" cy="93" rx="25" ry="5.5" fill="rgba(16, 42, 32, 0.19)" />

        <g transform="translate(0, 7)">
          <path d="M45 77 Q45 86 38 89" stroke={lipCol} strokeWidth="5.6" strokeLinecap="round" />
          <path d={leafBlade} fill={lipCol} />
        </g>

        <g className="masari-node-top">
          <path d="M45 76 Q45 85 38 88" stroke={isGolden ? '#c98810' : isAlive ? '#2c772e' : '#929d95'} strokeWidth="5.2" strokeLinecap="round" />
          <path d={leafBlade} fill={`url(#leafMain-${uid})`} stroke={borderCol} strokeWidth="3" strokeLinejoin="round" />
          <path d={rightHalfShade} fill={isGolden ? '#965c04' : isAlive ? '#175422' : '#707b74'} opacity="0.14" />
          <path d="M26 43 C25 29, 34 19, 43 15" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" opacity={isDead ? 0.26 : 0.56} />

          <path d="M45 17 V77" stroke={midribCol} strokeWidth={isGolden ? 3.2 : 2.5} strokeLinecap="round" opacity={isGolden ? 0.92 : 0.72} />
          <path d="M45 64 L28 54 M45 64 L62 54 M45 49 L26 39 M45 49 L64 39 M45 34 L31 26 M45 34 L59 26" stroke={midribCol} strokeWidth="2" strokeLinecap="round" opacity={isGolden ? 0.8 : 0.55} />

          {isDead && (
            <path d="M19 48 L27 46 L23 52 M71 44 L64 46 L67 51 M30 67 L35 63" stroke="#737c75" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {isAlive && (
            <>
              <ellipse cx="31" cy="51" rx="4.8" ry="6.4" transform="rotate(-18 31 51)" fill="rgba(225,255,250,0.8)" stroke="#FFFFFF" strokeWidth="1.3" />
              <circle cx="29.5" cy="48.5" r="1.5" fill="#FFFFFF" />
            </>
          )}

          {isGolden && (
            <>
              <g clipPath={`url(#leafClip-${uid})`}>
                <rect className="masari-gold-shine" x="22" y="8" width="18" height="78" fill="#FFFFFF" opacity="0.58" />
              </g>
              <CrownSvg idPrefix={uid} x={2} y={-5} />
            </>
          )}

          <StatusBadgeSvg state={state} enCours={enCours} estJalon={estJalon} tx={58} ty={64} />
        </g>
      </svg>
    );
  }

  // ── DOMAIN 3: Sculpted 3D Planet Earth Globe Button ──────────────────────
  const lipEarth = isGolden ? '#8c5a06' : isAlive ? '#124663' : '#65706a';
  const rimEarth = isGolden ? '#FFF5BE' : isAlive ? '#c7f1f8' : '#e2e7e4';

  return (
    <svg width="80" height="86" viewBox="0 0 92 98" fill="none" className="overflow-visible" aria-hidden="true">
      <defs>
        {crownGradient}
        <radialGradient id={`oceanGrad-${uid}`} cx="34%" cy="28%" r="72%">
          {isGolden ? (
            <>
              <stop offset="0%" stopColor="#26a99a" />
              <stop offset="48%" stopColor="#126673" />
              <stop offset="100%" stopColor="#0a394a" />
            </>
          ) : isAlive ? (
            <>
              <stop offset="0%" stopColor="#63dff0" />
              <stop offset="46%" stopColor="#239cc2" />
              <stop offset="84%" stopColor="#16678f" />
              <stop offset="100%" stopColor="#0e4869" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#dce2df" />
              <stop offset="52%" stopColor="#b8c1bc" />
              <stop offset="100%" stopColor="#8b9590" />
            </>
          )}
        </radialGradient>
        <linearGradient id={`goldCont-${uid}`} x1="16" y1="20" x2="76" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5B3" />
          <stop offset="50%" stopColor="#f0b635" />
          <stop offset="100%" stopColor="#b0730a" />
        </linearGradient>
        <linearGradient id={`greenCont-${uid}`} x1="16" y1="20" x2="76" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8ce454" />
          <stop offset="55%" stopColor="#4e9c2e" />
          <stop offset="100%" stopColor="#225342" />
        </linearGradient>
        <clipPath id={`earthClip-${uid}`}>
          <circle cx="46" cy="49" r="34.5" />
        </clipPath>
      </defs>

      <ellipse cx="46" cy="91" rx="29" ry="6" fill="rgba(16, 42, 32, 0.2)" />
      <circle cx="46" cy="56" r="35.5" fill={lipEarth} />

      <g className="masari-node-top">
        <circle cx="46" cy="49" r="35.5" fill={`url(#oceanGrad-${uid})`} stroke={rimEarth} strokeWidth="3.2" />

        <g clipPath={`url(#earthClip-${uid})`}>
          <g transform="translate(0, 2.2)" opacity="0.28">
            <path d="M40 20 C52 17, 68 23, 73 34 C76 41, 69 47, 62 47 C58 53, 60 66, 51 74 C44 74, 41 64, 43 56 C38 51, 35 44, 38 36 C35 31, 35 23, 40 20 Z" fill="#062B3A" />
            <path d="M10 34 C19 31, 29 36, 30 46 C31 53, 25 60, 27 70 C20 72, 12 63, 10 52 Z" fill="#062B3A" />
          </g>

          <path
            d="M40 19 C52 16, 68 22, 73 33 C76 40, 69 46, 62 46 C58 52, 60 65, 51 73 C44 73, 41 63, 43 55 C38 50, 35 43, 38 35 C35 30, 35 22, 40 19 Z"
            fill={isGolden ? `url(#goldCont-${uid})` : isAlive ? `url(#greenCont-${uid})` : '#9ea8a3'}
            stroke={isGolden ? '#FFF8CC' : isAlive ? '#1d6630' : '#757e79'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          <path
            d="M44 35 C49 33, 55 34, 58 37 C54 40, 47 40, 44 35 Z"
            fill={isGolden ? '#126b78' : isAlive ? '#24a5c9' : '#b7c0bc'}
          />

          <path
            d="M9 33 C19 30, 29 35, 30 45 C31 52, 25 59, 27 69 C20 71, 11 62, 9 51 Z"
            fill={isGolden ? `url(#goldCont-${uid})` : isAlive ? `url(#greenCont-${uid})` : '#95a09a'}
            stroke={isGolden ? '#FFF8CC' : isAlive ? '#1d6630' : '#757e79'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          <path
            d="M29 16 C35 14, 42 15, 44 19 C38 22, 31 21, 29 16 Z"
            fill={isGolden ? '#FFF5B3' : isAlive ? '#e6f9fd' : '#c7cfca'}
            opacity="0.88"
          />

          {isDead && (
            <>
              <path d="M26 42 L36 46 L46 39 L59 45 L72 39 M44 21 L49 33 L45 54 L52 72" stroke="#66716b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="20" cy="49" r="3.2" fill="#828C86" opacity="0.7" />
              <circle cx="53" cy="56" r="2.6" fill="#828C86" opacity="0.7" />
              <circle cx="62" cy="30" r="2.2" fill="#828C86" opacity="0.65" />
            </>
          )}

          {isAlive && (
            <g opacity="0.82">
              <rect x="21" y="34" width="18" height="5.5" rx="2.75" fill="#FFFFFF" />
              <circle cx="27" cy="33.5" r="3.2" fill="#FFFFFF" />
              <rect x="49" y="53" width="17" height="5" rx="2.5" fill="#FFFFFF" />
              <circle cx="58" cy="52.5" r="3" fill="#FFFFFF" />
            </g>
          )}

          {isGolden && (
            <>
              <path d="M14 47 Q35 42 46 51 T78 45 M45 16 Q50 38 43 56 T51 82" stroke="#eb931c" strokeWidth="3.4" strokeLinecap="round" opacity="0.78" />
              <path d="M14 47 Q35 42 46 51 T78 45 M45 16 Q50 38 43 56 T51 82" stroke="#FFF9CC" strokeWidth="1.5" strokeLinecap="round" />
              <rect className="masari-gold-shine" x="22" y="10" width="18" height="82" fill="#FFFFFF" opacity="0.58" />
            </>
          )}

          <path d="M14 58 C24 80, 68 80, 78 58 C72 78, 20 78, 14 58 Z" fill="#042230" opacity="0.24" />
        </g>

        <path d="M21 32 C28 19, 54 16, 66 27" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" opacity={isDead ? 0.28 : 0.56} />
        <circle cx="19" cy="40" r="2.2" fill="#FFFFFF" opacity={isDead ? 0.22 : 0.55} />

        {isGolden && <CrownSvg idPrefix={uid} x={3} y={-3} />}
        <StatusBadgeSvg state={state} enCours={enCours} estJalon={estJalon} tx={62} ty={64} />
      </g>
    </svg>
  );
}
