// خرائط الفهم البصرية التفاعلية (SVG) — 8 مخطّطات تعليمية مخصّصة ومتوافقة مع الوضعين الفاتح والداكن.
// كل عقدة تُظهر حالتها بوضوح: (مقفلة بخط متقطّع / نشطة حاليًا / مثبّتة مضاءة قابلة للنقر لشرحها).

import type { ReactNode } from 'react';
import type { AtelierCarteSpec, NoeudCarte } from '../data/ateliersCartes';
import { nb } from '../utils/dates';

interface Props {
  spec: AtelierCarteSpec;
  noeudsPlaces: string[];
  indexActif: number | null;
  noeudInspecteId: string | null;
  onInspecterNoeud?: (id: string) => void;
}

type EtatNoeud = 'place' | 'actif' | 'attente';

function etatDeNoeud(
  noeud: NoeudCarte,
  index: number,
  places: Set<string>,
  indexActif: number | null,
): EtatNoeud {
  if (places.has(noeud.id)) return 'place';
  if (indexActif === index) return 'actif';
  return 'attente';
}

function stylesNoeud(etat: EtatNoeud, inspecte: boolean) {
  if (etat === 'place') {
    return {
      fill: inspecte ? 'var(--color-primary)' : 'var(--color-sage-soft)',
      stroke: 'var(--color-primary)',
      strokeWidth: inspecte ? 2.5 : 1.8,
      dash: undefined as string | undefined,
      titreColor: inspecte ? 'var(--color-bg)' : 'var(--color-ink)',
      sousColor: inspecte ? 'var(--color-bg)' : 'var(--color-forest)',
      badgeBg: inspecte ? 'var(--color-bg)' : 'var(--color-primary)',
      badgeText: inspecte ? 'var(--color-primary)' : 'var(--color-bg)',
    };
  }
  if (etat === 'actif') {
    return {
      fill: 'var(--color-honey-soft)',
      stroke: 'var(--color-honey)',
      strokeWidth: 2.4,
      dash: '6 4',
      titreColor: 'var(--color-honey-ink)',
      sousColor: 'var(--color-honey-ink)',
      badgeBg: 'var(--color-honey)',
      badgeText: '#ffffff',
    };
  }
  return {
    fill: 'var(--color-paper)',
    stroke: 'var(--color-line)',
    strokeWidth: 1.5,
    dash: '4 4',
    titreColor: 'var(--color-mute)',
    sousColor: 'var(--color-mute)',
    badgeBg: 'var(--color-line)',
    badgeText: 'var(--color-mute)',
  };
}

interface BoiteNoeudProps {
  cx: number;
  cy: number;
  w: number;
  h: number;
  index: number;
  noeud: NoeudCarte;
  etat: EtatNoeud;
  inspecte: boolean;
  onClick?: () => void;
  icone?: ReactNode;
}

function BoiteNoeud({
  cx,
  cy,
  w,
  h,
  index,
  noeud,
  etat,
  inspecte,
  onClick,
  icone,
}: BoiteNoeudProps) {
  const s = stylesNoeud(etat, inspecte);
  const x = cx - w / 2;
  const y = cy - h / 2;
  const cliquable = etat === 'place' && Boolean(onClick);
  const decaleY = icone ? 10 : 0;
  const compact = w <= 165;
  const tailleTitre = compact ? 13 : 14.5;
  const tailleSous = compact ? 11.2 : 12;

  return (
    <g
      onClick={cliquable ? onClick : undefined}
      role={cliquable ? 'button' : undefined}
      tabIndex={cliquable ? 0 : undefined}
      aria-label={etat === 'place' ? `${noeud.etiquetteSvg} — ${noeud.sousTagSvg}` : `الخطوة ${nb(index + 1)}`}
      onKeyDown={
        cliquable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      style={{ cursor: cliquable ? 'pointer' : 'default' }}
    >
      {/* هالة خفيفة حول العقدة المستهدفة حاليًا */}
      {etat === 'actif' && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={18}
          fill="none"
          stroke="var(--color-honey)"
          strokeWidth={1.5}
          opacity={0.35}
        />
      )}

      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        fill={s.fill}
        stroke={s.stroke}
        strokeWidth={s.strokeWidth}
        strokeDasharray={s.dash}
      />

      {/* شارة رقم الخطوة في الركن العلوي الأيمن */}
      <circle cx={x + w - 15} cy={y + 15} r={10} fill={s.badgeBg} />
      <text
        x={x + w - 15}
        y={y + 19}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={800}
        fill={s.badgeText}
      >
        {etat === 'place' ? '✓' : nb(index + 1)}
      </text>

      {icone && <g transform={`translate(${cx}, ${y + 18})`}>{icone}</g>}

      {etat === 'place' ? (
        <>
          <text
            x={cx - 7}
            y={cy - 3 + decaleY}
            textAnchor="middle"
            fontSize={tailleTitre}
            fontWeight={800}
            fill={s.titreColor}
          >
            {noeud.etiquetteSvg}
          </text>
          <text
            x={cx - 7}
            y={cy + 15 + decaleY}
            textAnchor="middle"
            fontSize={tailleSous}
            fontWeight={700}
            fill={s.sousColor}
            opacity={inspecte ? 0.92 : 0.85}
          >
            {noeud.sousTagSvg}
          </text>
        </>
      ) : etat === 'actif' ? (
        <>
          <text
            x={cx - 7}
            y={cy - 2 + decaleY}
            textAnchor="middle"
            fontSize={compact ? 13 : 14}
            fontWeight={800}
            fill={s.titreColor}
          >
            الخطوة {nb(index + 1)} هنا
          </text>
          <text
            x={cx - 7}
            y={cy + 15 + decaleY}
            textAnchor="middle"
            fontSize={11.2}
            fontWeight={700}
            fill={s.sousColor}
            opacity={0.9}
          >
            اختر من الأسفل
          </text>
        </>
      ) : (
        <text
          x={cx - 7}
          y={cy + 5 + decaleY}
          textAnchor="middle"
          fontSize={compact ? 13 : 14}
          fontWeight={700}
          fill={s.titreColor}
        >
          ؟ · الخطوة {nb(index + 1)}
        </text>
      )}
    </g>
  );
}

function FlecheDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <marker
        id={`${prefix}-arrow-active`}
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-primary)" />
      </marker>
      <marker
        id={`${prefix}-arrow-idle`}
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-line)" />
      </marker>
    </defs>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   1) مخطّط الحجرتين الخلويتين (النواة ← جسر ← الهيولى أو الهيولى ← غشاء ← الميتوكوندري)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgProteine({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const zoneDroite = spec.zonesSvg?.[0] ?? 'النواة (الاستنساخ)';
  const zoneMilieu = spec.zonesSvg?.[1] ?? 'الثقب النووي';
  const zoneGauche = spec.zonesSvg?.[2] ?? 'الهيولى (الترجمة والتخصّص)';

  return (
    <svg
      viewBox="0 0 680 304"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="prot" />

      {/* الحجرة اليمنى */}
      <rect
        x={430}
        y={16}
        width={236}
        height={272}
        rx={24}
        fill="var(--color-sage-soft)"
        fillOpacity={0.45}
        stroke="var(--color-primary)"
        strokeOpacity={0.45}
        strokeWidth={1.8}
        strokeDasharray="7 5"
      />
      <text x={548} y={39} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--color-forest)">
        {zoneDroite}
      </text>

      {/* الحجرة اليسرى */}
      <rect
        x={14}
        y={16}
        width={236}
        height={272}
        rx={24}
        fill="var(--color-bg)"
        stroke="var(--color-line)"
        strokeWidth={1.6}
      />
      <text x={132} y={39} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--color-ink-soft)">
        {zoneGauche}
      </text>

      {/* تسمية الجسر الوسطي */}
      <text x={340} y={84} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--color-mute)">
        {zoneMilieu}
      </text>

      {/* الأسهم الاتجاهية */}
      <line
        x1={548}
        y1={131}
        x2={548}
        y2={170}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#prot-arrow-active)' : 'url(#prot-arrow-idle)'}
      />
      <path
        d="M 446 212 C 425 212, 424 166, 412 162"
        fill="none"
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#prot-arrow-active)' : 'url(#prot-arrow-idle)'}
      />
      <path
        d="M 268 140 C 254 134, 250 96, 236 96"
        fill="none"
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#prot-arrow-active)' : 'url(#prot-arrow-idle)'}
      />
      <line
        x1={132}
        y1={131}
        x2={132}
        y2={170}
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#prot-arrow-active)' : 'url(#prot-arrow-idle)'}
      />

      {/* العقد الخمس */}
      <BoiteNoeud
        cx={548}
        cy={96}
        w={204}
        h={66}
        index={0}
        noeud={spec.noeuds[0]}
        etat={etatDeNoeud(spec.noeuds[0], 0, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[0].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[0].id)}
      />
      <BoiteNoeud
        cx={548}
        cy={212}
        w={204}
        h={66}
        index={1}
        noeud={spec.noeuds[1]}
        etat={etatDeNoeud(spec.noeuds[1], 1, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[1].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[1].id)}
      />
      <BoiteNoeud
        cx={340}
        cy={152}
        w={148}
        h={74}
        index={2}
        noeud={spec.noeuds[2]}
        etat={etatDeNoeud(spec.noeuds[2], 2, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[2].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[2].id)}
      />
      <BoiteNoeud
        cx={132}
        cy={96}
        w={204}
        h={66}
        index={3}
        noeud={spec.noeuds[3]}
        etat={etatDeNoeud(spec.noeuds[3], 3, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[3].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[3].id)}
      />
      <BoiteNoeud
        cx={132}
        cy={212}
        w={204}
        h={66}
        index={4}
        noeud={spec.noeuds[4]}
        etat={etatDeNoeud(spec.noeuds[4], 4, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[4].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[4].id)}
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2) مخطّط الشجرة المتفرّعة إلى مسارين (6 عقد: محور مشترك ← مسار أيمن + مسار أيسر)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgImmunite({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const brancheDroite = spec.zonesSvg?.[0] ?? 'المسلك الخلطي (LB)';
  const brancheGauche = spec.zonesSvg?.[1] ?? 'المسلك الخلوي (LT8)';

  return (
    <svg
      viewBox="0 0 680 376"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="imm" />

      {/* لوحة الفرع الأيمن */}
      <rect
        x={360}
        y={184}
        width={306}
        height={178}
        rx={20}
        fill="var(--color-sage-soft)"
        fillOpacity={0.42}
        stroke="var(--color-primary)"
        strokeOpacity={0.32}
        strokeWidth={1.5}
      />
      <text x={513} y={205} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--color-forest)">
        {brancheDroite}
      </text>

      {/* لوحة الفرع الأيسر */}
      <rect
        x={14}
        y={184}
        width={306}
        height={178}
        rx={20}
        fill="var(--color-honey-soft)"
        fillOpacity={0.48}
        stroke="var(--color-honey-line)"
        strokeWidth={1.5}
      />
      <text x={167} y={205} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--color-honey-ink)">
        {brancheGauche}
      </text>

      {/* أسهم المحور المركزي ثم التفرّع */}
      <line
        x1={340}
        y1={66}
        x2={340}
        y2={92}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#imm-arrow-active)' : 'url(#imm-arrow-idle)'}
      />
      <path
        d="M 412 151 C 474 152, 513 160, 513 181"
        fill="none"
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#imm-arrow-active)' : 'url(#imm-arrow-idle)'}
      />
      <path
        d="M 268 151 C 206 152, 167 160, 167 181"
        fill="none"
        stroke={p(1) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(4) ? 'url(#imm-arrow-active)' : 'url(#imm-arrow-idle)'}
      />
      <line
        x1={513}
        y1={272}
        x2={513}
        y2={297}
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#imm-arrow-active)' : 'url(#imm-arrow-idle)'}
      />
      <line
        x1={167}
        y1={272}
        x2={167}
        y2={297}
        stroke={p(4) && p(5) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(4) && p(5) ? 'url(#imm-arrow-active)' : 'url(#imm-arrow-idle)'}
      />

      {/* العقد الست */}
      <BoiteNoeud
        cx={340}
        cy={39}
        w={252}
        h={54}
        index={0}
        noeud={spec.noeuds[0]}
        etat={etatDeNoeud(spec.noeuds[0], 0, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[0].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[0].id)}
      />
      <BoiteNoeud
        cx={340}
        cy={124}
        w={264}
        h={54}
        index={1}
        noeud={spec.noeuds[1]}
        etat={etatDeNoeud(spec.noeuds[1], 1, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[1].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[1].id)}
      />
      <BoiteNoeud
        cx={513}
        cy={246}
        w={262}
        h={52}
        index={2}
        noeud={spec.noeuds[2]}
        etat={etatDeNoeud(spec.noeuds[2], 2, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[2].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[2].id)}
      />
      <BoiteNoeud
        cx={513}
        cy={326}
        w={262}
        h={52}
        index={3}
        noeud={spec.noeuds[3]}
        etat={etatDeNoeud(spec.noeuds[3], 3, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[3].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[3].id)}
      />
      <BoiteNoeud
        cx={167}
        cy={246}
        w={262}
        h={52}
        index={4}
        noeud={spec.noeuds[4]}
        etat={etatDeNoeud(spec.noeuds[4], 4, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[4].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[4].id)}
      />
      <BoiteNoeud
        cx={167}
        cy={326}
        w={262}
        h={52}
        index={5}
        noeud={spec.noeuds[5]}
        etat={etatDeNoeud(spec.noeuds[5], 5, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[5].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[5].id)}
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3) مخطّط التكتونية (مسار جيوديناميكي بـ 5 مراحل مع رموز جيولوجية)
   ═══════════════════════════════════════════════════════════════════════════ */
function MiniIconeTectonique({ etape, couleur }: { etape: number; couleur: string }) {
  if (etape === 0) {
    return (
      <g stroke={couleur} strokeWidth={1.6} fill="none" strokeLinecap="round">
        <path d="M -22 2 L -5 2 L -1 8 L 3 2 L 22 2" />
        <path d="M -16 -5 L -24 -5 M 16 -5 L 24 -5" />
      </g>
    );
  }
  if (etape === 1) {
    return (
      <g stroke={couleur} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M -24 6 L -7 6 L 0 -3 L 7 6 L 24 6" />
        <path d="M 0 8 L 0 -1" />
      </g>
    );
  }
  if (etape === 2) {
    return (
      <g stroke={couleur} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M -24 0 L -2 0 L 14 10" />
        <path d="M 0 0 L 8 -6 L 24 -2" />
      </g>
    );
  }
  if (etape === 3) {
    return (
      <g stroke={couleur} strokeWidth={1.6} fill="none" strokeLinecap="round">
        <path d="M -24 2 L -4 2 L 0 -4 L 4 2 L 24 2" />
        <path d="M -20 -6 L -10 -6 M 20 -6 L 10 -6" />
      </g>
    );
  }
  return (
    <g stroke={couleur} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M -24 7 L -10 -5 L -2 2 L 8 -7 L 24 7" />
    </g>
  );
}

function SvgOrogenese({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const titreHaut = spec.zonesSvg?.[0] ?? 'مرحلة التباعد والانفتاح ← الغوص';
  const titreBas = spec.zonesSvg?.[1] ?? 'مرحلة التصادم وبروز السلسلة الجبلية';

  const couleurIcone = (i: number) => {
    const etat = etatDeNoeud(spec.noeuds[i], i, places, indexActif);
    if (etat === 'place') {
      return noeudInspecteId === spec.noeuds[i].id ? 'var(--color-bg)' : 'var(--color-primary)';
    }
    return etat === 'actif' ? 'var(--color-honey-ink)' : 'var(--color-mute)';
  };

  return (
    <svg
      viewBox="0 0 680 304"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="oro" />

      <text x={340} y={24} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--color-forest)">
        {titreHaut}
      </text>
      <text x={340} y={176} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--color-honey-ink)">
        {titreBas}
      </text>

      <line
        x1={458}
        y1={86}
        x2={440}
        y2={86}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#oro-arrow-active)' : 'url(#oro-arrow-idle)'}
      />
      <line
        x1={242}
        y1={86}
        x2={224}
        y2={86}
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#oro-arrow-active)' : 'url(#oro-arrow-idle)'}
      />
      <path
        d="M 124 132 C 124 166, 178 168, 198 190"
        fill="none"
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#oro-arrow-active)' : 'url(#oro-arrow-idle)'}
      />
      <line
        x1={328}
        y1={238}
        x2={352}
        y2={238}
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#oro-arrow-active)' : 'url(#oro-arrow-idle)'}
      />

      {[
        { i: 0, cx: 556 },
        { i: 1, cx: 340 },
        { i: 2, cx: 124 },
      ].map(({ i, cx }) => (
        <BoiteNoeud
          key={spec.noeuds[i].id}
          cx={cx}
          cy={86}
          w={194}
          h={90}
          index={i}
          noeud={spec.noeuds[i]}
          etat={etatDeNoeud(spec.noeuds[i], i, places, indexActif)}
          inspecte={noeudInspecteId === spec.noeuds[i].id}
          onClick={() => onInspecterNoeud?.(spec.noeuds[i].id)}
          icone={<MiniIconeTectonique etape={i} couleur={couleurIcone(i)} />}
        />
      ))}

      {[
        { i: 3, cx: 210 },
        { i: 4, cx: 470 },
      ].map(({ i, cx }) => (
        <BoiteNoeud
          key={spec.noeuds[i].id}
          cx={cx}
          cy={238}
          w={234}
          h={90}
          index={i}
          noeud={spec.noeuds[i]}
          etat={etatDeNoeud(spec.noeuds[i], i, places, indexActif)}
          inspecte={noeudInspecteId === spec.noeuds[i].id}
          onClick={() => onInspecterNoeud?.(spec.noeuds[i].id)}
          icone={<MiniIconeTectonique etape={i} couleur={couleurIcone(i)} />}
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4) مقطع الكرة الأرضية: 5 طبقات حقيقية من السطح إلى البذرة
   ═══════════════════════════════════════════════════════════════════════════ */
const COULEURS_COUCHES = [
  { fill: '#2f6d56', stroke: '#225342', label: '#f7fbf8' },
  { fill: '#c97a3a', stroke: '#9c5924', label: '#fffef8' },
  { fill: '#a94f2d', stroke: '#7f381d', label: '#fffef8' },
  { fill: '#d99a26', stroke: '#9e6d14', label: '#1f1606' },
  { fill: '#f2c15c', stroke: '#b07d22', label: '#1f1606' },
];

const POLYGONES_COUCHES = [
  'M 390 22 Q 524 6 658 22 L 642 66 Q 524 54 406 66 Z',
  'M 408 72 Q 524 60 640 72 L 622 122 Q 524 112 426 122 Z',
  'M 428 128 Q 524 118 620 128 L 598 186 Q 524 178 450 186 Z',
  'M 452 192 Q 524 184 596 192 L 570 250 Q 524 244 478 250 Z',
  'M 480 256 Q 524 250 568 256 L 524 322 Z',
];

const CENTRES_Y_TERRE = [46, 98, 158, 220, 284];

function SvgTerre({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);

  return (
    <svg
      viewBox="0 0 680 340"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <text x={524} y={336} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--color-mute)">
        مركز الأرض (6371 كم)
      </text>

      {spec.noeuds.map((noeud, i) => {
        const etat = etatDeNoeud(noeud, i, places, indexActif);
        const inspecte = noeudInspecteId === noeud.id;
        const c = COULEURS_COUCHES[i] ?? COULEURS_COUCHES[0];
        const y = CENTRES_Y_TERRE[i];
        const xBordDroit = 398 + i * 19;
        const cliquable = etat === 'place' && Boolean(onInspecterNoeud);

        const fillCouche =
          etat === 'place'
            ? c.fill
            : etat === 'actif'
              ? 'var(--color-honey-soft)'
              : 'var(--color-paper)';
        const strokeCouche =
          etat === 'place'
            ? inspecte
              ? 'var(--color-ink)'
              : c.stroke
            : etat === 'actif'
              ? 'var(--color-honey)'
              : 'var(--color-line)';

        return (
          <g key={noeud.id}>
            <path
              d={POLYGONES_COUCHES[i]}
              fill={fillCouche}
              stroke={strokeCouche}
              strokeWidth={etat === 'actif' || inspecte ? 2.4 : 1.5}
              strokeDasharray={etat === 'place' ? undefined : '5 4'}
              onClick={cliquable ? () => onInspecterNoeud?.(noeud.id) : undefined}
              style={{ cursor: cliquable ? 'pointer' : 'default' }}
            />

            <text
              x={524}
              y={y + (i === 4 ? -3 : 4)}
              textAnchor="middle"
              fontSize={etat === 'place' ? 12 : 12.5}
              fontWeight={800}
              fill={etat === 'place' ? c.label : etat === 'actif' ? 'var(--color-honey-ink)' : 'var(--color-mute)'}
              style={{ pointerEvents: 'none' }}
            >
              {etat === 'place' ? noeud.etiquetteSvg : `${nb(i + 1)} · ؟`}
            </text>

            <line
              x1={356}
              y1={y}
              x2={xBordDroit}
              y2={y}
              stroke={etat === 'place' ? 'var(--color-primary)' : etat === 'actif' ? 'var(--color-honey)' : 'var(--color-line)'}
              strokeWidth={1.6}
              strokeDasharray={etat === 'place' ? undefined : '3 3'}
            />
            <circle
              cx={xBordDroit}
              cy={y}
              r={3.5}
              fill={etat === 'place' ? 'var(--color-primary)' : etat === 'actif' ? 'var(--color-honey)' : 'var(--color-line)'}
            />

            <BoiteNoeud
              cx={188}
              cy={y}
              w={336}
              h={48}
              index={i}
              noeud={noeud}
              etat={etat}
              inspecte={inspecte}
              onClick={() => onInspecterNoeud?.(noeud.id)}
            />
          </g>
        );
      })}

      {places.has('manteau_inf') && places.has('noyau_ext') && (
        <text x={622} y={193} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--color-honey-ink)">
          غوتنبرغ
        </text>
      )}
      {places.has('noyau_ext') && places.has('noyau_int') && (
        <text x={600} y={256} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--color-honey-ink)">
          ليمان
        </text>
      )}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5) مخطّط السلسلة السببية المتدرّجة (5 عقد في شريطين: 1←2←3 ثم 4←5)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgChaine({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const bandeHaut = spec.zonesSvg?.[0] ?? 'المرحلة الأولى · الانطلاق والآلية';
  const bandeBas = spec.zonesSvg?.[1] ?? 'المرحلة الثانية · النتيجة والأثر';

  return (
    <svg
      viewBox="0 0 680 304"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="ch" />

      {/* الشريط العلوي: المراحل 1 ← 2 ← 3 */}
      <rect
        x={14}
        y={14}
        width={652}
        height={128}
        rx={20}
        fill="var(--color-sage-soft)"
        fillOpacity={0.38}
        stroke="var(--color-primary)"
        strokeOpacity={0.28}
        strokeWidth={1.5}
      />
      <text x={340} y={35} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--color-forest)">
        {bandeHaut}
      </text>

      {/* الشريط السفلي: المراحل 4 ← 5 */}
      <rect
        x={14}
        y={162}
        width={652}
        height={128}
        rx={20}
        fill="var(--color-honey-soft)"
        fillOpacity={0.44}
        stroke="var(--color-honey-line)"
        strokeWidth={1.5}
      />
      <text x={340} y={183} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--color-honey-ink)">
        {bandeBas}
      </text>

      {/* أسهم الربط */}
      <line
        x1={457}
        y1={88}
        x2={439}
        y2={88}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#ch-arrow-active)' : 'url(#ch-arrow-idle)'}
      />
      <line
        x1={243}
        y1={88}
        x2={225}
        y2={88}
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#ch-arrow-active)' : 'url(#ch-arrow-idle)'}
      />
      {/* انتقال نظيف من العقدة 3 نحو العقدة 4 دون تقاطع مع عنوان الشريط السفلي */}
      <line
        x1={126}
        y1={123}
        x2={126}
        y2={198}
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#ch-arrow-active)' : 'url(#ch-arrow-idle)'}
      />
      <line
        x1={322}
        y1={236}
        x2={356}
        y2={236}
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#ch-arrow-active)' : 'url(#ch-arrow-idle)'}
      />

      {/* الصف العلوي: 1، 2، 3 */}
      {[
        { i: 0, cx: 554 },
        { i: 1, cx: 340 },
        { i: 2, cx: 126 },
      ].map(({ i, cx }) => (
        <BoiteNoeud
          key={spec.noeuds[i].id}
          cx={cx}
          cy={88}
          w={194}
          h={68}
          index={i}
          noeud={spec.noeuds[i]}
          etat={etatDeNoeud(spec.noeuds[i], i, places, indexActif)}
          inspecte={noeudInspecteId === spec.noeuds[i].id}
          onClick={() => onInspecterNoeud?.(spec.noeuds[i].id)}
        />
      ))}

      {/* الصف السفلي: 4 ← 5 */}
      {[
        { i: 3, cx: 196 },
        { i: 4, cx: 484 },
      ].map(({ i, cx }) => (
        <BoiteNoeud
          key={spec.noeuds[i].id}
          cx={cx}
          cy={236}
          w={248}
          h={70}
          index={i}
          noeud={spec.noeuds[i]}
          etat={etatDeNoeud(spec.noeuds[i], i, places, indexActif)}
          inspecte={noeudInspecteId === spec.noeuds[i].id}
          onClick={() => onInspecterNoeud?.(spec.noeuds[i].id)}
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   6) مخطّط الحلقة العلمية (5 عقد في مسار دوري متكامل حول نواة مركزية)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgCycle({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const centreTitre = spec.zonesSvg?.[0] ?? 'حلقة علمية';
  const centreSous = spec.zonesSvg?.[1] ?? 'مسار متكامل';
  const complet = places.size >= spec.noeuds.length;

  return (
    <svg
      viewBox="0 0 680 352"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="cyc" />

      {/* الدائرة المركزية للحلقة */}
      <circle
        cx={340}
        cy={182}
        r={64}
        fill={complet ? 'var(--color-sage-soft)' : 'var(--color-bg)'}
        stroke={complet ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={1.8}
        strokeDasharray={complet ? undefined : '6 4'}
      />
      <circle
        cx={340}
        cy={182}
        r={54}
        fill="none"
        stroke="var(--color-primary)"
        strokeOpacity={0.22}
        strokeWidth={1}
      />
      <text x={340} y={177} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--color-forest)">
        {centreTitre}
      </text>
      <text x={340} y={196} textAnchor="middle" fontSize={10.2} fontWeight={700} fill="var(--color-mute)">
        {centreSous}
      </text>

      {/* الأسهم المنحنية التي تُغلق الدورة (1←2←3←4←5←1) */}
      <path
        d="M 446 52 Q 534 62 552 112"
        fill="none"
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#cyc-arrow-active)' : 'url(#cyc-arrow-idle)'}
      />
      <path
        d="M 564 176 Q 574 232 544 264"
        fill="none"
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#cyc-arrow-active)' : 'url(#cyc-arrow-idle)'}
      />
      <line
        x1={386}
        y1={296}
        x2={296}
        y2={296}
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#cyc-arrow-active)' : 'url(#cyc-arrow-idle)'}
      />
      <path
        d="M 136 264 Q 106 232 116 176"
        fill="none"
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#cyc-arrow-active)' : 'url(#cyc-arrow-idle)'}
      />
      <path
        d="M 128 112 Q 146 62 234 52"
        fill="none"
        stroke={p(4) && p(0) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        strokeDasharray={complet ? undefined : '4 4'}
        markerEnd={p(4) && p(0) ? 'url(#cyc-arrow-active)' : 'url(#cyc-arrow-idle)'}
      />

      {/* العقد الخمس حول الحلقة */}
      {[
        { i: 0, cx: 340, cy: 46, w: 208, h: 56 },
        { i: 1, cx: 554, cy: 146, w: 204, h: 58 },
        { i: 2, cx: 490, cy: 296, w: 206, h: 58 },
        { i: 3, cx: 190, cy: 296, w: 206, h: 58 },
        { i: 4, cx: 126, cy: 146, w: 204, h: 58 },
      ].map(({ i, cx, cy, w, h }) => (
        <BoiteNoeud
          key={spec.noeuds[i].id}
          cx={cx}
          cy={cy}
          w={w}
          h={h}
          index={i}
          noeud={spec.noeuds[i]}
          etat={etatDeNoeud(spec.noeuds[i], i, places, indexActif)}
          inspecte={noeudInspecteId === spec.noeuds[i].id}
          onClick={() => onInspecterNoeud?.(spec.noeuds[i].id)}
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   7) مخطّط المشبك الكيميائي (نهاية قبل مشبكية ← شقّ مشبكي ← غشاء بعد مشبكي)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgSynapse({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const zPre = spec.zonesSvg?.[0] ?? 'النهاية قبل المشبكية';
  const zFente = spec.zonesSvg?.[1] ?? 'الشق المشبكي';
  const zPost = spec.zonesSvg?.[2] ?? 'الغشاء بعد المشبكي';

  return (
    <svg
      viewBox="0 0 680 318"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="syn" />

      {/* الزرّ قبل المشبكي (يمين) */}
      <rect
        x={444}
        y={16}
        width={222}
        height={286}
        rx={28}
        fill="var(--color-sage-soft)"
        fillOpacity={0.44}
        stroke="var(--color-primary)"
        strokeOpacity={0.5}
        strokeWidth={2}
      />
      <text x={555} y={40} textAnchor="middle" fontSize={11.8} fontWeight={800} fill="var(--color-forest)">
        {zPre}
      </text>

      {/* الشق المشبكي المركزي مع تمثيل بصري خفيف لجزيئات المبلغ */}
      <line x1={434} y1={52} x2={434} y2={288} stroke="var(--color-line)" strokeWidth={1.4} strokeDasharray="4 4" />
      <line x1={246} y1={52} x2={246} y2={288} stroke="var(--color-line)" strokeWidth={1.4} strokeDasharray="4 4" />
      <text x={340} y={40} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--color-honey-ink)">
        {zFente}
      </text>
      {/* نقاط مبلغ كيميائي تزيينية خفيفة أسفل الشق */}
      {[316, 332, 348, 364].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={262 + (idx % 2 === 0 ? -5 : 5)}
          r={3.5}
          fill={p(2) ? 'var(--color-primary)' : 'var(--color-honey)'}
          opacity={p(2) ? 0.65 : 0.3}
        />
      ))}

      {/* الغشاء والخلية بعد المشبكية (يسار) */}
      <rect
        x={14}
        y={16}
        width={222}
        height={286}
        rx={24}
        fill="var(--color-honey-soft)"
        fillOpacity={0.36}
        stroke="var(--color-honey-line)"
        strokeWidth={1.8}
      />
      <text x={125} y={40} textAnchor="middle" fontSize={11.8} fontWeight={800} fill="var(--color-honey-ink)">
        {zPost}
      </text>

      {/* الأسهم الاتجاهية (قبل مشبكي ← شقّ ← بعد مشبكي) */}
      <line
        x1={555}
        y1={141}
        x2={555}
        y2={184}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#syn-arrow-active)' : 'url(#syn-arrow-idle)'}
      />
      <path
        d="M 456 222 C 436 222, 434 176, 421 172"
        fill="none"
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#syn-arrow-active)' : 'url(#syn-arrow-idle)'}
      />
      <path
        d="M 259 156 C 245 150, 243 106, 226 106"
        fill="none"
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#syn-arrow-active)' : 'url(#syn-arrow-idle)'}
      />
      <line
        x1={125}
        y1={141}
        x2={125}
        y2={184}
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#syn-arrow-active)' : 'url(#syn-arrow-idle)'}
      />

      {/* العقد الخمس */}
      <BoiteNoeud
        cx={555}
        cy={106}
        w={196}
        h={66}
        index={0}
        noeud={spec.noeuds[0]}
        etat={etatDeNoeud(spec.noeuds[0], 0, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[0].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[0].id)}
      />
      <BoiteNoeud
        cx={555}
        cy={222}
        w={196}
        h={66}
        index={1}
        noeud={spec.noeuds[1]}
        etat={etatDeNoeud(spec.noeuds[1], 1, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[1].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[1].id)}
      />
      <BoiteNoeud
        cx={340}
        cy={164}
        w={158}
        h={74}
        index={2}
        noeud={spec.noeuds[2]}
        etat={etatDeNoeud(spec.noeuds[2], 2, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[2].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[2].id)}
      />
      <BoiteNoeud
        cx={125}
        cy={106}
        w={196}
        h={66}
        index={3}
        noeud={spec.noeuds[3]}
        etat={etatDeNoeud(spec.noeuds[3], 3, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[3].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[3].id)}
      />
      <BoiteNoeud
        cx={125}
        cy={222}
        w={196}
        h={66}
        index={4}
        noeud={spec.noeuds[4]}
        etat={etatDeNoeud(spec.noeuds[4], 4, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[4].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[4].id)}
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   8) مخطّط الاقتران الطاقوي (أكسدة/ضوء ← تدرّج بروتونات ← ATP/NADPH, H⁺)
   ═══════════════════════════════════════════════════════════════════════════ */
function SvgEnergie({ spec, noeudsPlaces, indexActif, noeudInspecteId, onInspecterNoeud }: Props) {
  const places = new Set(noeudsPlaces);
  const p = (i: number) => places.has(spec.noeuds[i].id);
  const zSource = spec.zonesSvg?.[0] ?? 'أكسدة الماء والضوء';
  const zCouplage = spec.zonesSvg?.[1] ?? 'التدرّج والكرية المذنّبة';
  const zSortie = spec.zonesSvg?.[2] ?? 'نواتج الطاقة (ATP / NADPH, H⁺)';

  return (
    <svg
      viewBox="0 0 680 318"
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.titre}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <FlecheDefs prefix="eng" />

      {/* منطقة المصدر (يمين) */}
      <rect
        x={448}
        y={16}
        width={218}
        height={286}
        rx={22}
        fill="var(--color-sage-soft)"
        fillOpacity={0.46}
        stroke="var(--color-primary)"
        strokeOpacity={0.38}
        strokeWidth={1.6}
      />
      <text x={557} y={40} textAnchor="middle" fontSize={11.6} fontWeight={800} fill="var(--color-forest)">
        {zSource}
      </text>

      {/* جسر الاقتران الطاقوي الوسطي */}
      <rect
        x={250}
        y={46}
        width={180}
        height={226}
        rx={22}
        fill="var(--color-honey-soft)"
        fillOpacity={0.5}
        stroke="var(--color-honey)"
        strokeOpacity={0.55}
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />
      <text x={340} y={72} textAnchor="middle" fontSize={11.2} fontWeight={800} fill="var(--color-honey-ink)">
        {zCouplage}
      </text>
      {/* رمز طاقة خفيف أسفل الجسر */}
      <path
        d="M 343 226 L 333 242 L 340 242 L 336 256 L 348 238 L 341 238 Z"
        fill={p(2) ? 'var(--color-honey)' : 'var(--color-line)'}
        opacity={p(2) ? 0.85 : 0.45}
      />

      {/* منطقة النواتج والتكامل (يسار) */}
      <rect
        x={14}
        y={16}
        width={218}
        height={286}
        rx={22}
        fill="var(--color-bg)"
        stroke="var(--color-line)"
        strokeWidth={1.6}
      />
      <text x={123} y={40} textAnchor="middle" fontSize={11.6} fontWeight={800} fill="var(--color-ink-soft)">
        {zSortie}
      </text>

      {/* أسهم الاقتران */}
      <line
        x1={557}
        y1={141}
        x2={557}
        y2={184}
        stroke={p(0) && p(1) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(0) && p(1) ? 'url(#eng-arrow-active)' : 'url(#eng-arrow-idle)'}
      />
      <path
        d="M 460 222 C 440 222, 438 172, 422 168"
        fill="none"
        stroke={p(1) && p(2) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(1) && p(2) ? 'url(#eng-arrow-active)' : 'url(#eng-arrow-idle)'}
      />
      <path
        d="M 258 154 C 242 148, 238 106, 222 106"
        fill="none"
        stroke={p(2) && p(3) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(2) && p(3) ? 'url(#eng-arrow-active)' : 'url(#eng-arrow-idle)'}
      />
      <line
        x1={123}
        y1={141}
        x2={123}
        y2={184}
        stroke={p(3) && p(4) ? 'var(--color-primary)' : 'var(--color-line)'}
        strokeWidth={2.2}
        markerEnd={p(3) && p(4) ? 'url(#eng-arrow-active)' : 'url(#eng-arrow-idle)'}
      />

      {/* العقد الخمس */}
      <BoiteNoeud
        cx={557}
        cy={106}
        w={192}
        h={66}
        index={0}
        noeud={spec.noeuds[0]}
        etat={etatDeNoeud(spec.noeuds[0], 0, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[0].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[0].id)}
      />
      <BoiteNoeud
        cx={557}
        cy={222}
        w={192}
        h={66}
        index={1}
        noeud={spec.noeuds[1]}
        etat={etatDeNoeud(spec.noeuds[1], 1, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[1].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[1].id)}
      />
      <BoiteNoeud
        cx={340}
        cy={160}
        w={160}
        h={74}
        index={2}
        noeud={spec.noeuds[2]}
        etat={etatDeNoeud(spec.noeuds[2], 2, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[2].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[2].id)}
      />
      <BoiteNoeud
        cx={123}
        cy={106}
        w={192}
        h={66}
        index={3}
        noeud={spec.noeuds[3]}
        etat={etatDeNoeud(spec.noeuds[3], 3, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[3].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[3].id)}
      />
      <BoiteNoeud
        cx={123}
        cy={222}
        w={192}
        h={66}
        index={4}
        noeud={spec.noeuds[4]}
        etat={etatDeNoeud(spec.noeuds[4], 4, places, indexActif)}
        inspecte={noeudInspecteId === spec.noeuds[4].id}
        onClick={() => onInspecterNoeud?.(spec.noeuds[4].id)}
      />
    </svg>
  );
}

export default function CarteAtelierSvg(props: Props) {
  switch (props.spec.themeSvg) {
    case 'proteine':
      return <SvgProteine {...props} />;
    case 'immunite':
      return <SvgImmunite {...props} />;
    case 'orogenese':
      return <SvgOrogenese {...props} />;
    case 'terre':
      return <SvgTerre {...props} />;
    case 'chaine':
      return <SvgChaine {...props} />;
    case 'cycle':
      return <SvgCycle {...props} />;
    case 'synapse':
      return <SvgSynapse {...props} />;
    case 'energie':
      return <SvgEnergie {...props} />;
  }
}
