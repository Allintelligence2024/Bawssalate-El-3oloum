// عرض وثائق الموضوع (رسوم أصلية عالية الدقّة وجداول رسمية) — يعمل 100% دون اتّصال ويدعم RTL.
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn } from 'lucide-react';
import type { Figure, SerieFigure } from '../data/figuresSujets';
import { nb } from '../utils/dates';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { ScientificText } from './BdiLtr';
import { renderSchemaBacOfficiel } from './SchemasBacOfficiels';

const COULEURS: Record<SerieFigure['couleur'], string> = {
  forest: '#2f5d47',
  gold: '#5e8f6f',
  clay: '#dc2626',
  sage: '#8fae82',
  ink: '#3a403b',
};

const L = 54;   // marge gauche (étiquettes de l'axe Y + titre pivoté)
const R = 10;   // marge droite
const T = 12;   // marge haute
const B = 34;   // marge basse (étiquettes de l'axe X + nom)
const W = 320;
const H = 200;
const AIRE_L = L;
const AIRE_R = W - R;
const AIRE_T = T;
const AIRE_B = H - B;
const PAD = 14;

const BX0 = AIRE_L + PAD;
const BX1 = AIRE_R - PAD;
const BY0 = AIRE_B - PAD;
const BY1 = AIRE_T + PAD;

function echelle(v: number, min: number, max: number, a: number, b: number): number {
  const part = (v - min) / (max - min || 1);
  return a + part * (b - a);
}

/** عزل الوحدات العلمية اللاتينية (mV، pH، µM...) داخل SVG حتى لا تنقلب في RTL. */
function estUniteLtr(unite?: string): boolean {
  return Boolean(unite && /[A-Za-zµ%²³⁺⁻°/]/.test(unite));
}

function SchemaSynapses() {
  const C = '#2f5d47';
  const C2 = '#dc2626';
  const S = '#5c6b60';

  return (
    <svg
      viewBox="0 0 320 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="عصبون محرّك يتلقّى مشبكًا تنبيهيًّا ومشبكًا تثبيطيًّا، مع راسمي اهتزاز (أ) و(ب)"
    >
      <circle cx="48" cy="34" r="17" fill="#eaf1e4" stroke={C} strokeWidth="2" />
      <text x="48" y="38" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">Ach</text>
      <path d="M48 51 V78" stroke={C} strokeWidth="2" />
      <path d="M48 78 l-5 -7 M48 78 l5 -7" stroke={C} strokeWidth="2" fill="none" />

      <circle cx="48" cy="150" r="17" fill="#fde8e8" stroke={C2} strokeWidth="2" />
      <text x="48" y="154" textAnchor="middle" fontSize="10" fill={C2} fontWeight="bold">GABA</text>
      <path d="M48 133 V106" stroke={C2} strokeWidth="2" />
      <path d="M48 106 l-5 7 M48 106 l5 7" stroke={C2} strokeWidth="2" fill="none" />

      <ellipse cx="128" cy="92" rx="42" ry="52" fill="#f8fafc" stroke={C} strokeWidth="2.5" />
      <text x="128" y="88" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">عصبون</text>
      <text x="128" y="103" textAnchor="middle" fontSize="11" fill={C} fontWeight="bold">محرّك</text>
      <path d="M170 92 H236" stroke={C} strokeWidth="3" fill="none" />

      <g>
        <rect x="246" y="8" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />
        <line x1="250" y1="28" x2="308" y2="28" stroke="#c9d4c9" strokeWidth="1" strokeDasharray="3 3" />
        <text x="279" y="5" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C}>(أ)</text>
        <path
          d="M250 28 h10 q4 0 5 6 q3 10 12 10 q9 0 12 -10 q1 -6 5 -6 h14"
          fill="none"
          stroke={C2}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text x="279" y="68" textAnchor="middle" fontSize="7.5" fill={C2} direction="rtl">
          <tspan direction="ltr" unicodeBidi="isolate">PPSI</tspan> · فرط استقطاب
        </text>
      </g>
      <g>
        <rect x="246" y="102" width="66" height="48" rx="6" fill="#fff" stroke="#e2e8e1" strokeWidth="1.5" />
        <line x1="250" y1="140" x2="308" y2="140" stroke="#c9d4c9" strokeWidth="1" strokeDasharray="3 3" />
        <text x="279" y="99" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C}>(ب)</text>
        <path
          d="M250 140 h10 q4 0 5 -6 q3 -12 12 -12 q9 0 12 12 q1 6 5 6 h14"
          fill="none"
          stroke={C}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text x="279" y="162" textAnchor="middle" fontSize="7.5" fill={C} direction="rtl">
          <tspan direction="ltr" unicodeBidi="isolate">PPSE</tspan> · زوال استقطاب
        </text>
      </g>
      <path d="M236 92 l-4 -6 M236 92 l-4 6" stroke={C} strokeWidth="2" fill="none" />
      <text x="150" y="196" textAnchor="middle" fontSize="9.5" fill={S}>
        دمج الكمونات بعد المشبكية على مستوى الجسم الخلوي
      </text>
    </svg>
  );
}

function SchemaThylakoide2026() {
  return (
    <svg
      viewBox="0 0 420 240"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="نموذج لجزء من غشاء التيلاكويد يفصل بين الوسط أ في الأعلى والوسط ب في الأسفل مع موضع تثبيط مبيد الأوكسيفلورفين"
    >
      <rect x="0" y="0" width="420" height="240" rx="10" fill="#fbfaf5" />

      <rect x="8" y="8" width="404" height="82" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <rect x="330" y="14" width="74" height="22" rx="6" fill="#1e5a40" />
      <text x="367" y="29" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        الوسط (أ)
      </text>
      <text x="206" y="27" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e5a40">
        NADP⁺ + 2H⁺ + 2e⁻ → NADPH,H⁺
      </text>
      <text x="76" y="27" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f5132">
        ADP + Pi → ATP
      </text>
      <g fontSize="8.5" fontWeight="700" fill="#475569">
        <text x="80" y="42" textAnchor="start" direction="ltr">[H⁺]</text>
        <text x="76" y="42" textAnchor="end">منخفض</text>
      </g>

      <rect x="8" y="92" width="404" height="54" rx="4" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.6" />
      <line x1="12" y1="119" x2="408" y2="119" stroke="#2f5d47" strokeWidth="0.8" strokeDasharray="4 3" opacity="0.55" />
      <text x="379" y="139" textAnchor="middle" fontSize="8" fontWeight="800" fill="#173c35">
        غشاء التيلاكويد
      </text>

      <rect x="8" y="148" width="404" height="84" rx="8" fill="#fef3e8" stroke="#f2cfa9" strokeWidth="1.2" />
      <rect x="330" y="202" width="74" height="22" rx="6" fill="#9a3412" />
      <text x="367" y="217" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        الوسط (ب)
      </text>
      <text x="242" y="202" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9a3412">
        2H₂O → O₂ + 4H⁺ + 4e⁻
      </text>
      <g fontSize="9" fontWeight="800" fill="#b45309">
        <text x="284" y="219" textAnchor="end">تراكم بروتونات</text>
        <text x="202" y="219" textAnchor="middle" direction="ltr">H⁺</text>
        <text x="190" y="219" textAnchor="end">(تركيز مرتفع)</text>
      </g>

      <g>
        <rect x="54" y="88" width="28" height="62" rx="6" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />
        <ellipse cx="68" cy="68" rx="33" ry="16" fill="#0d9488" stroke="#115e59" strokeWidth="1.5" />
        <g fontSize="8.5" fontWeight="800" fill="#ffffff">
          <text x="72" y="66" textAnchor="start" direction="ltr">ATP</text>
          <text x="69" y="66" textAnchor="end">سينتاز</text>
        </g>
        <text x="68" y="76" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#ecfdf5">
          (كرية مذنّبة)
        </text>
        <path d="M68 184 L68 154" stroke="#b45309" strokeWidth="2.4" />
        <polygon points="63,157 73,157 68,148" fill="#b45309" />
        <path d="M68 92 L68 52" stroke="#b45309" strokeWidth="2.2" strokeDasharray="3 2" />
        <polygon points="64,55 72,55 68,47" fill="#b45309" />
        <text x="41" y="176" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b45309">
          H⁺
        </text>
      </g>

      <g>
        <rect x="136" y="88" width="44" height="62" rx="10" fill="#1e5a40" stroke="#143d2b" strokeWidth="1.5" />
        <text x="158" y="123" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">PSI</text>
        <path d="M140 50 L152 84" stroke="#d97706" strokeWidth="1.8" />
        <polygon points="148,82 155,80 154,88" fill="#d97706" />
        <text x="135" y="47" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b45309">ضوء</text>
      </g>

      <g>
        <circle cx="204" cy="118" r="13" fill="#ffffff" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="204" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40">T3</text>

        <rect x="228" y="92" width="26" height="54" rx="7" fill="#3f7d5e" stroke="#1e5a40" strokeWidth="1.5" />
        <text x="241" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">T2</text>
        <path d="M241 62 L241 168" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="3 2" />
        <polygon points="237,165 245,165 241,173" fill="#c2410c" />
        <text x="255" y="74" textAnchor="start" fontSize="8.5" fontWeight="800" fill="#c2410c">H⁺</text>

        <circle cx="274" cy="118" r="13" fill="#ffffff" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="274" y="122" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40">T1</text>
      </g>

      <g>
        <rect x="298" y="88" width="46" height="62" rx="10" fill="#2f6f51" stroke="#143d2b" strokeWidth="1.5" />
        <text x="321" y="123" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">PSII</text>
        <path d="M304 50 L316 84" stroke="#d97706" strokeWidth="1.8" />
        <polygon points="312,82 319,80 318,88" fill="#d97706" />
        <text x="300" y="47" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b45309">ضوء</text>
      </g>

      <path d="M298 110 L287 112 M261 112 L254 112 M228 112 L217 112 M191 112 L180 112" stroke="#2563eb" strokeWidth="2.2" />
      <path d="M168 88 Q180 54 198 34" fill="none" stroke="#2563eb" strokeWidth="1.8" />
      <polygon points="193,34 201,32 199,40" fill="#2563eb" />
      <text x="206" y="102" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1d4ed8">e⁻</text>

      <g>
        <rect x="195" y="154" width="112" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
        <text x="251" y="170" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#b91c1c" direction="rtl">
          ✕ مبيد الأوكسيفلورفين
        </text>
        <path d="M241 154 L241 146" stroke="#dc2626" strokeWidth="1.6" />
        <circle cx="241" cy="144" r="7" fill="#dc2626" />
        <text x="241" y="147.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">✕</text>
      </g>
    </svg>
  );
}

function Axe({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a403b" strokeWidth="1.4" />;
}

function LabelAxe({ nom, unite }: { nom: string; unite?: string }) {
  return (
    <>
      {nom}
      {unite ? (
        <>
          {' ('}
          {estUniteLtr(unite) ? (
            <tspan direction="ltr" unicodeBidi="isolate">{unite}</tspan>
          ) : (
            unite
          )}
          {')'}
        </>
      ) : null}
    </>
  );
}

function FigureCourbe({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget, onMissTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void; }) {
  const ax = figure.axeX!;
  const ay = figure.axeY!;
  const px = (v: number) => echelle(v, ax.min, ax.max, BX0, BX1);
  const py = (v: number) => echelle(v, ay.min, ay.max, BY0, BY1);

  const ticksX: number[] = [];
  for (let v = ax.min; v <= ax.max + 1e-9; v += ax.pas) ticksX.push(Math.round(v * 100) / 100);
  const ticksY: number[] = [];
  for (let v = ay.min; v <= ay.max + 1e-9; v += ay.pas) ticksY.push(Math.round(v * 100) / 100);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }} role="img" aria-label={figure.titre}>
      {ticksY.map((v) => (
        <line key={`g${v}`} x1={BX0} y1={py(v)} x2={BX1} y2={py(v)} stroke="#e2e8e1" strokeWidth="1" />
      ))}
      <Axe x1={BX0} y1={BY1} x2={BX0} y2={BY0} />
      <Axe x1={BX0} y1={BY0} x2={BX1} y2={BY0} />

      {ticksY.map((v) => (
        <text key={`ty${v}`} x={BX0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#3a403b">
          {nb(v)}
        </text>
      ))}
      {ticksX.map((v) => (
        <text key={`tx${v}`} x={px(v)} y={BY0 + 12} textAnchor="middle" fontSize="8.5" fill="#3a403b">
          {nb(v)}
        </text>
      ))}

      <text x={(BX0 + BX1) / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="#3a403b" direction="rtl">
        <LabelAxe nom={ax.nom} unite={ax.unite} />
      </text>
      <text
        x={11}
        y={(AIRE_T + AIRE_B) / 2}
        textAnchor="middle"
        fontSize="9"
        fill="#3a403b"
        direction="rtl"
        transform={`rotate(-90 11 ${(AIRE_T + AIRE_B) / 2})`}
      >
        <LabelAxe nom={ay.nom} unite={ay.unite} />
      </text>

      {figure.series!.map((s) => {
        const d = s.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(' ');
        const col = COULEURS[s.couleur];
        return (
          <g key={s.nom}>
            <path
              d={d}
              fill="none"
              stroke={col}
              strokeWidth="2.2"
              strokeDasharray={s.pointille ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {s.points.map(([x, y], i) => {
              const cx = px(x);
              const cy = py(y);
              const target = interactiveTargets?.find((t) => t.serieNom === s.nom && t.x === x && t.y === y);
              const locked = target ? (lockedTargetIds ?? []).includes(target.id) : false;
              const selected = target ? (selectedTargetIds ?? []).includes(target.id) : false;
              const testId = interactiveTargets?.length ? { 'data-testid': target ? `figure-target-${target.id}` : `figure-point-${s.nom}-${x}-${y}` } : {};
              const common = target ? {
                onClick: (e: React.MouseEvent) => { e.stopPropagation(); if (locked) return; onSelectTarget?.(target.id, { serieNom: s.nom, x, y }); },
                style: { cursor: 'pointer' } as React.CSSProperties,
                ...testId,
              } : (interactiveTargets?.length ? {
                onClick: (e: React.MouseEvent) => { e.stopPropagation(); onMissTarget?.({ serieNom: s.nom, x, y }); },
                style: { cursor: 'pointer' } as React.CSSProperties,
                ...testId,
              } : {});
              const hit = interactiveTargets?.length ? <circle cx={cx} cy={cy} r="14" fill="transparent" /> : null;
              const ring = (selected || locked) ? <circle cx={cx} cy={cy} r="7" fill="none" stroke={locked ? '#10b981' : '#0ea5e9'} strokeWidth="2" /> : null;
              if (s.marque === 'carre') return <g key={i} {...common}><rect x={cx - 3} y={cy - 3} width="6" height="6" fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
              if (s.marque === 'triangle') return <g key={i} {...common}><path d={`M${cx} ${cy - 4} L${cx + 4} ${cy + 3} L${cx - 4} ${cy + 3} Z`} fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
              return <g key={i} {...common}><circle cx={cx} cy={cy} r="3.2" fill={locked ? '#10b981' : '#fff'} stroke={locked ? '#059669' : col} strokeWidth="1.8" />{hit}{ring}</g>;
            })}
          </g>
        );
      })}
    </svg>
  );
}

function FigureColonnes({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget, onMissTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void; }) {
  const ax = figure.axeX!;
  const ay = figure.axeY!;
  const px = (v: number) => echelle(v, ax.min, ax.max, BX0, BX1);
  const py = (v: number) => echelle(v, ay.min, ay.max, BY0, BY1);
  const nbSeries = figure.series!.length;
  const largeurTotale = 30;
  const largeur = largeurTotale / nbSeries;

  const ticksX: number[] = [];
  for (let v = ax.min; v <= ax.max + 1e-9; v += ax.pas) ticksX.push(Math.round(v * 100) / 100);
  const ticksY: number[] = [];
  for (let v = ay.min; v <= ay.max + 1e-9; v += ay.pas) ticksY.push(Math.round(v * 100) / 100);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: 'ltr' }} role="img" aria-label={figure.titre}>
      {ticksY.map((v) => (
        <line key={`g${v}`} x1={BX0} y1={py(v)} x2={BX1} y2={py(v)} stroke="#e2e8e1" strokeWidth="1" />
      ))}
      <Axe x1={BX0} y1={BY1} x2={BX0} y2={BY0} />
      <Axe x1={BX0} y1={BY0} x2={BX1} y2={BY0} />

      {ticksY.map((v) => (
        <text key={`ty${v}`} x={BX0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#3a403b">{nb(v)}</text>
      ))}
      {ticksX.map((v) => (
        <text key={`tx${v}`} x={px(v)} y={BY0 + 12} textAnchor="middle" fontSize="8.5" fill="#3a403b">{nb(v)}</text>
      ))}

      <text x={(BX0 + BX1) / 2} y={H - 4} textAnchor="middle" fontSize="9" fill="#3a403b" direction="rtl">
        <LabelAxe nom={ax.nom} unite={ax.unite} />
      </text>
      <text
        x={11}
        y={(AIRE_T + AIRE_B) / 2}
        textAnchor="middle"
        fontSize="9"
        fill="#3a403b"
        direction="rtl"
        transform={`rotate(-90 11 ${(AIRE_T + AIRE_B) / 2})`}
      >
        <LabelAxe nom={ay.nom} unite={ay.unite} />
      </text>

      {figure.series!.map((s, si) => (
        <g key={s.nom}>
          {s.points.map(([x, y], i) => {
            const cx = px(x) - largeurTotale / 2 + si * largeur;
            const h = Math.max(0, BY0 - py(y));
            const target = interactiveTargets?.find((t) => t.serieNom === s.nom && t.x === x && t.y === y);
            const locked = target ? (lockedTargetIds ?? []).includes(target.id) : false;
            const selected = target ? (selectedTargetIds ?? []).includes(target.id) : false;
            const interactive = !!(target || interactiveTargets?.length);
            return (
              <g key={i} onClick={interactive ? (e) => { e.stopPropagation(); if (locked) return; if (target) onSelectTarget?.(target.id, { serieNom: s.nom, x, y }); else onMissTarget?.({ serieNom: s.nom, x, y }); } : undefined} style={interactive ? { cursor: 'pointer' } : undefined}>
                <rect x={cx} y={py(y)} width={largeur - 1.5} height={h} fill={COULEURS[s.couleur]} opacity={locked ? 1 : selected ? 0.95 : 0.85} rx="1" stroke={locked ? '#10b981' : selected ? '#0ea5e9' : 'none'} strokeWidth={locked || selected ? 2 : 0} />
                {interactive && <rect x={cx - 4} y={py(y) - 4} width={largeur + 6.5} height={h + 8} fill="transparent" />}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function FigureTableau({ figure, interactiveTargets, selectedTargetIds, lockedTargetIds, onSelectTarget }: { figure: Figure; interactiveTargets?: readonly FigureInteractiveTarget[]; selectedTargetIds?: readonly string[]; lockedTargetIds?: readonly string[]; onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void; }) {
  const colonnes = figure.colonnes ?? [];
  const lignes = figure.lignes ?? [];
  return (
    <div dir="rtl" className="w-full overflow-x-auto rounded-lg border border-line bg-paper">
      <table className="w-full border-collapse text-right text-xs">
        <caption className="sr-only">{figure.titre}</caption>
        <thead>
          <tr className="bg-sage-soft/55 text-forest-deep">
            {colonnes.map((col, idx) => (
              <th
                key={idx}
                scope="col"
                className="border-b border-line px-2.5 py-2 font-extrabold leading-snug"
              >
                <ScientificText text={col} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((ligne, ri) => (
            <tr key={ri} className={ri % 2 === 1 ? 'bg-cream/55' : 'bg-paper'}>
              {ligne.map((cell, ci) => (
                <td
                  key={ci}
                  className={`border-b border-line/70 px-2.5 py-2 leading-snug text-ink ${
                    ci === 0 ? 'font-bold text-forest-deep' : 'tnum font-semibold'
                  }`}
                >
                  <ScientificText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Legende({ figure }: { figure: Figure }) {
  if (figure.type === 'schema' || figure.type === 'tableau' || !figure.series) return null;
  return (
    <ul className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-soft">
      {figure.series.map((s) => (
        <li key={s.nom} className="flex items-center gap-1.5">
          <svg width="16" height="8" aria-hidden="true">
            <line
              x1="0"
              y1="4"
              x2="16"
              y2="4"
              stroke={COULEURS[s.couleur]}
              strokeWidth="2.4"
              strokeDasharray={s.pointille ? '4 3' : undefined}
            />
          </svg>
          <ScientificText text={s.nom} />
        </li>
      ))}
    </ul>
  );
}

/** بطاقة الوثيقة: عنوان + معاينة مدمجة (≤165px) وزرّ واحد «تكبير الوثيقة» لملء الشاشة. */
export interface FigureInteractiveTarget {
  id: string;
  serieNom?: string;
  x?: number;
  y?: number;
  cellKey?: string;
  labelAr: string;
  valeurAr: string;
}

export default function FigureSujet({
  figure,
  compact = false,
  interactiveTargets,
  selectedTargetIds,
  lockedTargetIds,
  onSelectTarget,
  onMissTarget,
}: {
  figure: Figure;
  compact?: boolean;
  interactiveTargets?: readonly FigureInteractiveTarget[];
  selectedTargetIds?: readonly string[];
  lockedTargetIds?: readonly string[];
  onSelectTarget?: (targetId: string, info: { serieNom: string; x: number; y: number }) => void;
  onMissTarget?: (info: { serieNom: string; x: number; y: number }) => void;
}) {
  const [zoomOuvert, setZoomOuvert] = useState(false);

  const fermerZoom = useCallback(() => setZoomOuvert(false), []);
  useOverlayBackGuard(zoomOuvert, fermerZoom);

  useEffect(() => {
    if (!zoomOuvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermerZoom();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOuvert, fermerZoom]);

  const schemaOfficiel = renderSchemaBacOfficiel(figure.schema);
  const schemaEl =
    schemaOfficiel ??
    (figure.schema === 'thylakoide-2026-2' ? (
      <SchemaThylakoide2026 />
    ) : (
      <SchemaSynapses />
    ));

  const dessin =
    figure.type === 'tableau' ? (
      <FigureTableau figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} />
    ) : figure.type === 'schema' ? (
      schemaEl
    ) : figure.type === 'colonnes' ? (
      <FigureColonnes figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} onMissTarget={onMissTarget} />
    ) : (
      <FigureCourbe figure={figure} interactiveTargets={interactiveTargets} selectedTargetIds={selectedTargetIds} lockedTargetIds={lockedTargetIds} onSelectTarget={onSelectTarget} onMissTarget={onMissTarget} />
    );

  return (
    <figure
      data-testid={`bac-figure-${figure.cle}`}
      className={`rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] dark:border-[#1F4A3D] dark:bg-[#122A23] ${compact ? 'p-2' : 'p-3'}`}
    >
      <figcaption className="line-clamp-2 text-[11.5px] font-bold leading-snug text-[var(--studio-ink)]">
        <ScientificText text={figure.titre} />
      </figcaption>

      {interactiveTargets?.length ? (
        <div className={`mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 dark:border-emerald-800/60 dark:bg-[#E4ECE7] [&_svg]:dark:brightness-[0.90] [&_svg]:dark:contrast-[1.04] ${compact ? 'max-h-[165px] [&_svg]:mx-auto [&_svg]:max-h-[155px] [&_svg]:w-auto' : ''}`}>
          {dessin}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setZoomOuvert(true)}
          aria-label={`تكبير الوثيقة: ${figure.titre}`}
          className={`mt-1.5 block w-full overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[#F7F9F8] p-1 text-start transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[var(--studio-emerald)] dark:border-emerald-800/60 dark:bg-[#E4ECE7] [&_svg]:dark:brightness-[0.90] [&_svg]:dark:contrast-[1.04] ${
            compact ? 'max-h-[165px] [&_svg]:mx-auto [&_svg]:max-h-[155px] [&_svg]:w-auto' : ''
          }`}
        >
          {dessin}
        </button>
      )}

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Legende figure={figure} />
        </div>
        <button
          type="button"
          data-testid={`bac-figure-zoom-${figure.cle}`}
          onClick={() => setZoomOuvert(true)}
          aria-label="تكبير الوثيقة"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 text-[11px] font-bold text-[var(--studio-ink)] transition-colors hover:border-[var(--studio-emerald)]/40 hover:text-[var(--studio-emerald)] dark:border-[#1F4A3D] dark:bg-[#0D211B]"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تكبير الوثيقة</span>
        </button>
      </div>

      {zoomOuvert && typeof document !== 'undefined' && createPortal(
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label={figure.titre}
          data-testid="bac-figure-zoom-modal"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermerZoom();
          }}
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-auto rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 shadow-2xl dark:border-[#1F4A3D] dark:bg-[#0D211B]">
            <div className="flex items-start justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5 dark:border-[#1F4A3D]">
              <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
                <ScientificText text={figure.titre} />
              </p>
              <button
                type="button"
                onClick={fermerZoom}
                aria-label="إغلاق التكبير"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 touch-pinch-zoom overflow-auto rounded-xl border border-[var(--studio-border)] bg-[#F7F9F8] p-2 dark:border-emerald-800/60 dark:bg-[#E4ECE7] [&_svg]:dark:brightness-[0.90] [&_svg]:dark:contrast-[1.04]">
              {dessin}
            </div>
            <Legende figure={figure} />
          </div>
        </div>,
        document.body,
      )}
    </figure>
  );
}


