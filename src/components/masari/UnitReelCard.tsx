// src/components/masari/UnitReelCard.tsx
// بطاقة الوحدة التفاعلية بأسلوب Reels مع المسار المنحني S-Curve الديناميكي،
// ومجسّم الوحدة ثلاثي الأبعاد المستيقظ تدريجياً، والمستكشف الأخضر التفاعلي (SVG).

import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import {
  UNITE_PAR_ID,
  cleItem,
  titreItem,
  type ItemChemin,
} from '../../data/programme';
import {
  demanderPassBac,
  estPassBacActif,
  peutOuvrirItemProgramme,
} from '../../utils/passBac';
import {
  CITATIONS_MASCOTTE,
  MASARI_UNITES,
  calculerEtatNoeud,
  calculerGeometrieSCurve,
  calculerNiveauEveil,
  itemsUniteComplets,
  type MasariDomaineMeta,
  type NodeKind,
  type StatutNoeudMasari,
} from '../../data/masariReels';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import type { Etat } from '../../types';
import ExplorerMascotSvg from './ExplorerMascotSvg';
import LessonNodeSvg from './LessonNodeSvg';
import UnitArt3D from './UnitArt3D';

export interface SelectionNoeud {
  item: ItemChemin;
  uniteId: string;
  statut: StatutNoeudMasari;
}

interface Props {
  uniteId: string;
  domaineMeta: MasariDomaineMeta;
  etat: Etat;
  cleSuivantGlobal: string | null;
  estDerniereUnite: boolean;
  titreUniteSuivante?: string;
  popNodeCle: string | null;
  mascotMessageOverride?: string | null;
  cheering?: boolean;
  onSelectNoeud: (sel: SelectionNoeud) => void;
  onAllerUniteSuivante?: () => void;
  onAllerDomaineSuivant?: () => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  passActif?: boolean;
  cardRef?: (el: HTMLElement | null) => void;
}

function BloomItemSvg({
  kind,
  x,
  y,
  idx,
  delayMs,
}: {
  kind: NodeKind;
  x: number;
  y: number;
  idx: number;
  delayMs: number;
}) {
  if (kind === 'dna') {
    const colors = ['#4e9c2e', '#32b8b3', '#e8b02e', '#7fe055'];
    const col = colors[idx % colors.length];
    return (
      <g
        className="masari-bloom-item"
        style={{ transitionDelay: `${delayMs}ms` }}
        transform={`translate(${x}, ${y})`}
      >
        <path
          d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z"
          fill={col}
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <circle cx="7" cy="-6" r="2.2" fill="#FFF2A6" />
      </g>
    );
  }

  if (kind === 'leaf') {
    const petalColors = ['#f58ba3', '#f5c65c', '#fffef8', '#b794f4', '#f7a272'];
    const pCol = petalColors[idx % petalColors.length];
    return (
      <g
        className="masari-bloom-item"
        style={{ transitionDelay: `${delayMs}ms` }}
        transform={`translate(${x}, ${y})`}
      >
        <ellipse cx="-6" cy="5" rx="4.5" ry="2.3" transform="rotate(-25 -6 5)" fill="#4e9c2e" />
        <ellipse cx="6" cy="5" rx="4.5" ry="2.3" transform="rotate(25 6 5)" fill="#4e9c2e" />
        <circle cx="0" cy="-5" r="3.6" fill={pCol} />
        <circle cx="4.8" cy="-1.5" r="3.6" fill={pCol} />
        <circle cx="3" cy="4" r="3.6" fill={pCol} />
        <circle cx="-3" cy="4" r="3.6" fill={pCol} />
        <circle cx="-4.8" cy="-1.5" r="3.6" fill={pCol} />
        <circle cx="0" cy="0" r="2.7" fill="#b07d22" />
      </g>
    );
  }

  const gemColors = ['#2cbcc9', '#eab032', '#9d74e8', '#4e9c2e'];
  const gCol = gemColors[idx % gemColors.length];
  return (
    <g
      className="masari-bloom-item"
      style={{ transitionDelay: `${delayMs}ms` }}
      transform={`translate(${x}, ${y})`}
    >
      <polygon
        points="0,-10 6,-2 3,8 -3,8 -6,-2"
        fill={gCol}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <polyline points="0,-10 0,8" stroke="#FFFFFF" strokeWidth="1" opacity="0.65" />
      <polygon points="6,-4 10,1 7,7 4,5" fill={gCol} opacity="0.75" />
    </g>
  );
}

export default function UnitReelCard({
  uniteId,
  domaineMeta,
  etat,
  cleSuivantGlobal,
  estDerniereUnite,
  titreUniteSuivante,
  popNodeCle,
  mascotMessageOverride,
  cheering = false,
  onSelectNoeud,
  onAllerUniteSuivante,
  onAllerDomaineSuivant,
  onOuvrirExamenDemain,
  passActif,
  cardRef,
}: Props) {
  const estPassActif = passActif ?? estPassBacActif();
  const unite = UNITE_PAR_ID[uniteId];
  const uniteMeta = MASARI_UNITES[uniteId];
  const items = useMemo(() => itemsUniteComplets(uniteId), [uniteId]);

  const [quoteIdx, setQuoteIdx] = useState<number | null>(null);
  const [localCheer, setLocalCheer] = useState(false);

  const cleFocal = useMemo(() => {
    const matchGlobal = items.find(
      (it) =>
        cleItem(it) === cleSuivantGlobal &&
        calculerEtatNoeud(etat, it, null).state === 'dead',
    );
    if (matchGlobal) return cleItem(matchGlobal);
    const firstDead = items.find((it) => calculerEtatNoeud(etat, it, null).state === 'dead');
    return firstDead ? cleItem(firstDead) : null;
  }, [etat, items, cleSuivantGlobal]);

  const statuts = useMemo(
    () => items.map((it) => calculerEtatNoeud(etat, it, cleFocal)),
    [etat, items, cleFocal],
  );

  const total = statuts.length;
  const vivants = statuts.filter((s) => s.state !== 'dead').length;
  const dores = statuts.filter((s) => s.state === 'golden').length;
  const pct = Math.round((vivants / Math.max(total, 1)) * 100);
  const toutVivant = vivants === total && total > 0;
  const toutOr = dores === total && total > 0;
  const awakeClass = calculerNiveauEveil(vivants, dores, total);

  const geom = useMemo(() => calculerGeometrieSCurve(total), [total]);
  const dashOffset = 100 - Math.round((vivants / Math.max(total, 1)) * 100);
  const activeStroke = toutOr ? '#e6a825' : domaineMeta.vineColor;

  const mascotMessage =
    mascotMessageOverride ||
    (quoteIdx !== null ? CITATIONS_MASCOTTE[quoteIdx % CITATIONS_MASCOTTE.length] : '');

  function handleMascotTap() {
    sonClic();
    setQuoteIdx((prev) => (prev === null ? (unite.numero - 1) % CITATIONS_MASCOTTE.length : prev + 1));
    setLocalCheer(true);
    window.setTimeout(() => setLocalCheer(false), 650);
  }

  return (
    <section
      ref={cardRef}
      data-unit-id={uniteId}
      aria-label={`الوحدة ${nb(unite.numero)}: ${unite.titre}`}
      className={`masari-reel-card ${awakeClass} studio-card relative overflow-hidden rounded-3xl p-3.5 sm:p-5`}
      style={{ '--masari-glow': domaineMeta.glowRgba } as React.CSSProperties}
    >
      {/* Bold Harmonized Unit Banner */}
      <div
        className="relative z-10 overflow-hidden rounded-2xl px-4 py-3 text-on-primary shadow-md"
        style={{
          background: uniteMeta.bannerBg,
          borderBottom: `4px solid ${uniteMeta.bannerLip}`,
        }}
      >
        <div
          className="pointer-events-none absolute -left-8 -top-10 h-28 w-28 rounded-full border border-white/15"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-white/18 px-2 py-0.5 text-[10.5px] font-extrabold">
                الوحدة {nb(unite.numero)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-300/20 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-100">
                <span>وزن الباك</span>
                <bdi dir="ltr" className="tnum inline-block whitespace-nowrap">{nb(unite.poidsBac)}/5</bdi>
                <span aria-hidden="true">★</span>
              </span>
              {toutOr && (
                <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10.5px] font-black text-amber-950">
                  👑 إتقان الباك
                </span>
              )}
            </div>
            <h3 className="truncate text-[17px] font-black leading-snug text-on-primary sm:text-[19px]">
              {unite.titre}
            </h3>
          </div>

          <div className="flex-none text-left">
            <div className="tnum text-[14px] font-black leading-none" dir="ltr">
              {nb(vivants)}/{nb(total)}
            </div>
            <div className="mt-1 text-[10px] font-extrabold text-on-primary/85">
              {toutOr ? 'ذهبي 🏆' : toutVivant ? 'مزهرة 🌸' : `${nb(pct)}%`}
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-2.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/25 p-[1.5px]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                toutOr
                  ? 'bg-gradient-to-l from-[#fff199] via-[#e8ae29] to-[#ffe066]'
                  : 'bg-gradient-to-l from-[#7ce350] to-[#b5f289]'
              }`}
              style={{ width: `${Math.max(vivants > 0 ? 6 : 0, pct)}%` }}
            />
          </div>
          {onOuvrirExamenDemain && (
            <button
              type="button"
              data-testid={`unit-survie-${uniteId}`}
              onClick={() => {
                sonClic();
                onOuvrirExamenDemain(uniteId);
              }}
              className="shrink-0 whitespace-nowrap rounded-lg border border-amber-200/45 bg-black/25 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-100 transition-colors hover:bg-black/40"
            >
              فرض قريبًا ⚡
            </button>
          )}
        </div>
      </div>

      {/* Dynamic S-Curve Adventure Stage */}
      <div
        className="relative z-10 my-2 w-full"
        style={{ height: `${geom.stageHeightPx}px` }}
      >
        {/* S-Curve Vine SVG + 8 Domain Bloom Items */}
        <svg
          className={`pointer-events-none absolute inset-0 z-0 h-full w-full ${
            toutVivant ? 'is-bloomed' : ''
          }`}
          viewBox={`0 0 ${geom.viewBoxW} ${geom.viewBoxH}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={geom.pathD}
            fill="none"
            stroke="var(--masari-vine-dead)"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray="3 16"
          />
          <path
            d={geom.pathD}
            fill="none"
            stroke="var(--masari-vine-dead)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            className="masari-vine-progress"
            pathLength={100}
            d={geom.pathD}
            fill="none"
            stroke={activeStroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={100}
            strokeDashoffset={dashOffset}
          />
          <g className="masari-bloom-layer">
            {geom.blooms.map((b, idx) => (
              <BloomItemSvg
                key={idx}
                kind={domaineMeta.nodeKind}
                x={b.x}
                y={b.y}
                idx={idx}
                delayMs={b.delayMs}
              />
            ))}
          </g>
        </svg>

        {/* Floating 3D Unit Artwork (Top-Left Open Bend) */}
        <div
          className="masari-art-wrap"
          style={{
            left: '10px',
            top: '24px',
            width: 'clamp(108px, 27vw, 154px)',
          }}
        >
          <UnitArt3D meta={uniteMeta} awakeClass={awakeClass} />
        </div>

        {/* Pure-SVG Explorer Mascot (Bottom-Right Open Bend) */}
        <button
          type="button"
          onClick={handleMascotTap}
          aria-label={`مستكشف بوصلة العلوم — ${unite.titre}`}
          className={`masari-mascot-wrap border-0 bg-transparent p-0 text-right ${
            cheering || localCheer ? 'is-cheering' : ''
          }`}
          style={{
            right: '6px',
            bottom: '18px',
            width: 'clamp(104px, 26vw, 146px)',
          }}
        >
          {mascotMessage && (
            <span className="masari-mascot-speech visible" role="status">
              {mascotMessage}
            </span>
          )}
          <span className="masari-mascot-bob block">
            <ExplorerMascotSvg />
          </span>
        </button>

        {/* Dynamic Standalone 3D Lesson & Bridge Nodes */}
        {items.map((item, idx) => {
          const pos = geom.points[idx];
          const statut = statuts[idx];
          const label = item.type === 'jalon' ? 'جسر الوحدة' : titreItem(item);
          const isPopped = popNodeCle === statut.cle;
          const verrouille = !peutOuvrirItemProgramme(item, estPassActif);

          return (
            <div
              key={statut.cle}
              className="absolute z-20 flex flex-col items-center"
              style={{
                left: `${pos.xPct}%`,
                top: `${pos.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {statut.estFocal && !verrouille && (
                <div className="masari-start-pill" aria-hidden="true">
                  {statut.enCours ? 'تابع' : 'ابدأ'}
                </div>
              )}

              <button
                type="button"
                data-testid={`masari-node-${statut.cle}`}
                data-node-state={verrouille ? 'locked' : statut.state}
                aria-label={`${label} — ${
                  verrouille
                    ? 'متاح ضمن Pass Bac'
                    : statut.state === 'golden'
                      ? 'باك ذهبي'
                      : statut.state === 'alive'
                        ? 'محطة مكتملة'
                        : statut.enCours
                          ? 'جاري الإنجاز'
                          : 'ابدأ المحطة'
                }`}
                onClick={() => {
                  sonClic();
                  if (verrouille) {
                    demanderPassBac('programme');
                    return;
                  }
                  onSelectNoeud({ item, uniteId, statut });
                }}
                className={`masari-node-btn ${isPopped ? 'masari-pop-bloom' : ''} ${
                  verrouille ? 'opacity-80' : ''
                }`}
              >
                {statut.state === 'golden' && !verrouille && (
                  <span className="masari-golden-aura" aria-hidden="true" />
                )}
                {statut.estFocal && !verrouille && (
                  <span
                    className="masari-current-ring"
                    style={{ '--masari-accent': domaineMeta.accent } as React.CSSProperties}
                    aria-hidden="true"
                  />
                )}
                <LessonNodeSvg
                  kind={domaineMeta.nodeKind}
                  state={statut.state}
                  estJalon={statut.estJalon}
                  enCours={statut.enCours}
                />
                {verrouille && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -left-1 grid h-6 w-6 place-items-center rounded-lg border border-honey-line bg-honey-soft text-honey-ink shadow-xs"
                  >
                    <Lock className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>

              <div className="mt-0.5 max-w-[144px] rounded-full border border-line bg-paper px-2.5 py-0.5 text-center shadow-xs sm:max-w-[176px]">
                <span
                  className={`inline-flex max-w-full items-center gap-1 truncate text-[10.5px] font-extrabold leading-tight sm:text-[11.5px] ${
                    verrouille
                      ? 'text-mute'
                      : statut.state === 'golden'
                        ? 'text-honey-ink'
                        : statut.state === 'alive'
                          ? 'text-forest'
                          : statut.estJalon
                            ? 'text-honey-ink'
                            : 'text-ink-soft'
                  }`}
                >
                  <span className="truncate">{statut.estJalon ? 'جسر الوحدة' : label}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Smooth Next-Unit / Next-Domain Cue */}
      <div className="relative z-10 flex justify-center pt-1">
        {!estDerniereUnite && titreUniteSuivante ? (
          <button
            type="button"
            onClick={() => {
              sonClic();
              onAllerUniteSuivante?.();
            }}
            className="masari-swipe-cue inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-bg px-4 py-1.5 text-[11.5px] font-extrabold text-ink-soft shadow-xs transition-colors hover:border-forest/45 hover:text-forest"
          >
            <span>الوحدة التالية: {titreUniteSuivante}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="text-leaf" aria-hidden="true">
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              sonClic();
              onAllerDomaineSuivant?.();
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[image:var(--gradient-primary)] px-4 py-1 text-[11.5px] font-extrabold text-on-primary shadow-sm transition-transform hover:scale-[1.02] active:scale-95"
          >
            <span>انتقل للمجال التالي</span>
            <span aria-hidden="true">←</span>
          </button>
        )}
      </div>
    </section>
  );
}
