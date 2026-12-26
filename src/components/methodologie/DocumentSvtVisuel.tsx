// src/components/methodologie/DocumentSvtVisuel.tsx
// محرّك عرض علمي قابل لإعادة الاستخدام للمنهجية (4 قوالب: courbe / barres / tableau / couches_bandes).
// القاعدة الذهبية لـ RTL على 390px:
//   - العنوان، أسماء المحاور، والوسائل في HTML/Tailwind RTL مع <BdiLtr> للأرقام والوحدات.
//   - داخل <svg>: الهندسة، الشبكة، المنحنيات، والتدريجات الرقمية/الرموز القصيرة فقط.

import { Fragment } from 'react';
import { BdiLtr } from '../BdiLtr';
import type {
  CouleurSerieSvt,
  DocumentBarresSpec,
  DocumentCouchesSymetriqueSpec,
  DocumentCouchesVerticalSpec,
  DocumentCourbeSpec,
  DocumentSvtSpec,
  DocumentTableauSpec,
} from '../../data/methodologie/documentSvtTypes';

// يجمع الصيغ الكيميائية والرموز اللاتينية/اليونانية والوحدات الجيولوجية (مثل C¹⁸O₂, H₂¹⁸O, Anti-Aβ, ATV-Aβ, pH = 4, [S], N1 + N2, (U, Th, K), NADH,H⁺, µmol·L⁻¹)
// كوحدة واحدة غير قابلة للانقسام أو الانعكاس داخل نصوص RTL.
const LTR_TOKEN_RE =
  /((?:\[S\]|pH\s*=\s*\d+(?:[.,]\d+)?|NADP?H\s*,\s*H⁺|\([A-Za-z0-9]+(?:\s*,\s*[A-Za-z0-9]+)+\)|[A-Z][A-Za-z0-9]*\s*\+\s*[A-Z][A-Za-z0-9]*|°C|[\u00B5\u03BC][A-Za-z0-9\u0370-\u03FF\u2070-\u209F\u00B2\u00B3\u00B9*⁺⁻+\-–/·]*|[−\-]?\d+(?:[.,]\d+)?(?:\s*[–\-]\s*\d+(?:[.,]\d+)?)?\s*(?:[\u00B5\u03BC]mol·L⁻¹|[\u00B5\u03BC]g\/mL|mg\/L|g\/cm³|mW\/m²|cm\/an|km\/s|km|ms|min|mV|°C|Ma|ATP|%)|[A-Za-z\u0370-\u03FF\u00B5\u03BC\u2070-\u209F\u00B2\u00B3\u00B9][A-Za-z0-9\u0370-\u03FF\u00B5\u03BC\u2070-\u209F\u00B2\u00B3\u00B9*⁺⁻+\-–/·]*))/g;

export function renderTextWithLtrTokens(text: string) {
  if (!text) return null;
  const parts = text.split(LTR_TOKEN_RE);
  if (parts.length === 1) return text;
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <bdi
            key={idx}
            dir="ltr"
            style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
            className="inline-block whitespace-nowrap"
          >
            {part}
          </bdi>
        ) : part ? (
          <Fragment key={idx}>{part}</Fragment>
        ) : null,
      )}
    </>
  );
}

const STROKE_COLOR: Record<CouleurSerieSvt, string> = {
  bleu: '#0284c7',
  ambre: '#d97706',
  emeraude: '#059669',
  rose: '#e11d48',
};

const BG_BAR_CLASS: Record<CouleurSerieSvt, string> = {
  bleu: 'bg-sky-600 dark:bg-sky-400',
  ambre: 'bg-amber-500 dark:bg-amber-400',
  emeraude: 'bg-emerald-600 dark:bg-emerald-400',
  rose: 'bg-rose-600 dark:bg-rose-400',
};

const DOT_CLASS: Record<CouleurSerieSvt, string> = {
  bleu: 'bg-sky-600 dark:bg-sky-400',
  ambre: 'bg-amber-500 dark:bg-amber-400',
  emeraude: 'bg-emerald-600 dark:bg-emerald-400',
  rose: 'bg-rose-600 dark:bg-rose-400',
};

const LAYER_CLASS: Record<CouleurSerieSvt | 'slate' | 'violet', string> = {
  bleu: 'border-sky-500/45 bg-sky-500/15 text-sky-950 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-100',
  ambre: 'border-amber-500/45 bg-amber-500/18 text-amber-950 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-100',
  emeraude: 'border-emerald-500/45 bg-emerald-500/18 text-emerald-950 dark:border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-100',
  rose: 'border-rose-500/45 bg-rose-500/15 text-rose-950 dark:border-rose-400/40 dark:bg-rose-500/20 dark:text-rose-100',
  slate: 'border-slate-500/45 bg-slate-500/18 text-slate-900 dark:border-slate-400/40 dark:bg-slate-600/35 dark:text-slate-100',
  violet: 'border-violet-500/45 bg-violet-500/15 text-violet-950 dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-100',
};

function CourbeView({ spec }: { spec: DocumentCourbeSpec }) {
  const W = 340;
  const H = 196;
  const PAD_L = 44;
  const PAD_R = 18;
  const PAD_T = 26;
  const PAD_B = 28;
  const PW = W - PAD_L - PAD_R;
  const PH = H - PAD_T - PAD_B;

  const spanX = Math.max(1e-6, spec.axeX.max - spec.axeX.min);
  const spanY = Math.max(1e-6, spec.axeY.max - spec.axeY.min);
  const mapX = (x: number) => PAD_L + ((x - spec.axeX.min) / spanX) * PW;
  const mapY = (y: number) => PAD_T + PH - ((y - spec.axeY.min) / spanY) * PH;

  return (
    <div className="space-y-2">
      {/* مفتاح السلاسل */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--studio-ink)]">
        {spec.series.map((s) => (
          <span key={s.id} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`inline-block h-1 w-4 rounded-full ${DOT_CLASS[s.couleur]} ${
                s.style === 'pointille' ? 'border-t-2 border-dashed border-current bg-transparent' : ''
              }`}
              style={s.style === 'pointille' ? { borderColor: STROKE_COLOR[s.couleur] } : undefined}
            />
            {renderTextWithLtrTokens(s.labelAr)}
          </span>
        ))}
      </div>

      {/* اسم المحور Y */}
      <p className="text-left text-[11px] font-extrabold text-[var(--studio-ink-muted)]" dir="rtl">
        {renderTextWithLtrTokens(spec.axeY.labelAr)}
        {spec.axeY.unite ? (
          <>
            {' '}
            (<BdiLtr>{spec.axeY.unite}</BdiLtr>)
          </>
        ) : null}
      </p>

      <div dir="ltr" className="overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          className="block w-full h-auto"
          role="img"
          aria-label={spec.titreAr}
        >
          {/* شبكة وتدريجات Y */}
          {spec.axeY.ticks.map((t) => {
            const yy = mapY(t);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PAD_L}
                  y1={yy}
                  x2={W - PAD_R}
                  y2={yy}
                  stroke="currentColor"
                  className="text-slate-300/70 dark:text-slate-700"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={PAD_L - 6}
                  y={yy + 3.5}
                  textAnchor="end"
                  style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* تدريجات X */}
          {spec.axeX.ticks.map((t) => {
            const xx = mapX(t);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={xx}
                  y1={PAD_T + PH}
                  x2={xx}
                  y2={PAD_T + PH + 4}
                  stroke="currentColor"
                  className="text-slate-400 dark:text-slate-500"
                  strokeWidth="1.2"
                />
                <text
                  x={xx}
                  y={PAD_T + PH + 16}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* خط مرجعي أفقي (baselineY) */}
          {spec.baselineY && (
            <g>
              <line
                x1={PAD_L}
                y1={mapY(spec.baselineY.y)}
                x2={W - PAD_R}
                y2={mapY(spec.baselineY.y)}
                stroke="#64748b"
                strokeWidth="1.1"
                strokeDasharray="5 4"
              />
              <text
                x={W - PAD_R - 4}
                y={mapY(spec.baselineY.y) - 5}
                textAnchor="end"
                style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                fontSize="8.5"
                fontWeight="700"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {spec.baselineY.labelCourt}
              </text>
            </g>
          )}

          {/* علامات عمودية (مثل +GABA, +DCMU, 2900 km) */}
          {spec.marqueurs?.map((m, idx) => {
            const mx = mapX(m.x);
            const col = m.couleur ? STROKE_COLOR[m.couleur] : '#e11d48';
            return (
              <g key={`m-${idx}`}>
                <line
                  x1={mx}
                  y1={PAD_T - 4}
                  x2={mx}
                  y2={PAD_T + PH}
                  stroke={col}
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text
                  x={mx}
                  y={PAD_T - 9}
                  textAnchor="middle"
                  style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                  fontSize="9.5"
                  fontWeight="800"
                  fill={col}
                >
                  {m.labelCourt}
                </text>
              </g>
            );
          })}

          {/* المحوران الرئيسيان */}
          <line
            x1={PAD_L}
            y1={PAD_T}
            x2={PAD_L}
            y2={PAD_T + PH}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            strokeWidth="1.6"
          />
          <line
            x1={PAD_L}
            y1={PAD_T + PH}
            x2={W - PAD_R}
            y2={PAD_T + PH}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            strokeWidth="1.6"
          />

          {/* السلاسل / المنحنيات */}
          {spec.series.map((s) => {
            const d = s.points
              .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)}`)
              .join(' ');
            return (
              <g key={s.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={STROKE_COLOR[s.couleur]}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.style === 'pointille' ? '5 4' : undefined}
                />
                {s.points.length <= 12 &&
                  s.points.map(([x, y], pi) => (
                    <circle
                      key={pi}
                      cx={mapX(x)}
                      cy={mapY(y)}
                      r="2.4"
                      fill={STROKE_COLOR[s.couleur]}
                    />
                  ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* اسم المحور X */}
      <p className="text-center text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        {renderTextWithLtrTokens(spec.axeX.labelAr)}
        {spec.axeX.unite ? (
          <>
            {' '}
            (<BdiLtr>{spec.axeX.unite}</BdiLtr>)
          </>
        ) : null}
      </p>
    </div>
  );
}

function BarresView({ spec }: { spec: DocumentBarresSpec }) {
  const safeMax = Math.max(1e-6, spec.maxY);

  return (
    <div className="space-y-2.5">
      {spec.legende && spec.legende.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--studio-ink)]">
          {spec.legende.map((leg) => (
            <span key={leg.labelAr} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-sm ${DOT_CLASS[leg.couleur]}`} />
              {renderTextWithLtrTokens(leg.labelAr)}
            </span>
          ))}
        </div>
      )}

      <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 pb-2.5 pt-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          الوحدة: <BdiLtr>{spec.uniteAr}</BdiLtr>
        </p>
        <div className="flex items-end justify-around gap-3 border-b border-[var(--studio-border-strong)] pb-1">
          {spec.groupes.map((g) => (
            <div key={g.labelAr} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <div className="flex h-[126px] w-full items-end justify-center gap-2">
                {g.barres.map((b) => {
                  const pct = Math.max(4, Math.min(100, (b.valeur / safeMax) * 100));
                  return (
                    <div key={`${g.labelAr}-${b.labelAr}`} className="flex h-full flex-col items-center justify-end gap-1">
                      <span className="text-[11px] font-black leading-none text-[var(--studio-ink)]">
                        <BdiLtr>{b.valeurAffichee ?? String(b.valeur)}</BdiLtr>
                      </span>
                      <div
                        role="img"
                        className={`w-8 rounded-t-md transition-all ${BG_BAR_CLASS[b.couleur]}`}
                        style={{ height: `${pct}%` }}
                        aria-label={`${b.labelAr}: ${b.valeurAffichee ?? b.valeur}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex items-start justify-around gap-3 text-center">
          {spec.groupes.map((g) => (
            <p key={`lbl-${g.labelAr}`} className="min-w-0 flex-1 text-[11px] font-extrabold leading-snug text-[var(--studio-ink)]">
              {renderTextWithLtrTokens(g.labelAr)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function TableauView({ spec }: { spec: DocumentTableauSpec }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)]">
      <table className="w-full table-fixed border-collapse text-right text-[11px]">
        <thead>
          <tr className="border-b border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]">
            <th className="w-[30%] px-2 py-2 font-black text-[var(--studio-ink-muted)]">المعيار</th>
            {spec.colonnes.map((col) => (
              <th key={col} className="px-2 py-2 font-black text-[var(--studio-ink)]">
                {renderTextWithLtrTokens(col)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spec.lignes.map((row) => (
            <tr
              key={row.enteteAr}
              className={`border-b border-[var(--studio-border)] last:border-b-0 ${
                row.accent === 'alerte' ? 'bg-amber-500/8 dark:bg-amber-400/10' : ''
              }`}
            >
              <th scope="row" className="px-2 py-2 align-top font-black text-[var(--studio-ink)]">
                {renderTextWithLtrTokens(row.enteteAr)}
              </th>
              {row.cellules.map((cell, ci) => (
                <td key={ci} className="px-2 py-2 align-top font-bold leading-snug text-[var(--studio-ink)]">
                  {renderTextWithLtrTokens(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CouchesVerticalView({ spec }: { spec: DocumentCouchesVerticalSpec }) {
  return (
    <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
      <div className="flex items-stretch gap-2.5">
        {/* عمود الطبقات الجيولوجية من الأعلى إلى الأسفل */}
        <div className="min-w-0 flex-1 space-y-1">
          {spec.couches.map((c) => {
            const minH = c.hauteurRel ? Math.round(30 + c.hauteurRel * 16) : 38;
            return (
              <div
                key={c.id}
                style={{ minHeight: `${minH}px` }}
                className={`flex flex-col justify-center rounded-md border px-2.5 py-1.5 text-center ${LAYER_CLASS[c.couleur]}`}
              >
                <p className="text-[11.5px] font-black leading-tight">
                  {renderTextWithLtrTokens(c.nomAr)}
                </p>
                {c.detailCourtAr && (
                  <p className="mt-0.5 text-[11px] font-bold leading-tight opacity-85">
                    {renderTextWithLtrTokens(c.detailCourtAr)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* مؤشّر العمق/الارتفاع */}
        {(spec.flecheHautAr || spec.flecheBasAr) && (
          <div className="flex w-11 shrink-0 flex-col items-center justify-between py-1 text-center text-[11px] font-black text-[var(--studio-ink-muted)]">
            <span>{spec.flecheHautAr ?? '↑'}</span>
            <div className="my-1 w-0.5 flex-1 bg-slate-400/70 dark:bg-slate-500" aria-hidden="true" />
            <span>{spec.flecheBasAr ?? '↓'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CouchesSymetriqueView({ spec }: { spec: DocumentCouchesSymetriqueSpec }) {
  const leftBands = [...spec.bandes].reverse();
  const rightBands = [...spec.bandes];
  const showMag = spec.afficherLegendeMagnetique ?? true;

  return (
    <div className="space-y-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
      <div className="flex items-center justify-between gap-1 text-[11px] font-black text-[var(--studio-ink-muted)]">
        <span>← {spec.flecheDirectionAr ?? 'تزايد العمر'}</span>
        <span className="shrink-0 text-sky-700 dark:text-sky-300">{spec.axeCentralAr}</span>
        <span>{spec.flecheDirectionAr ?? 'تزايد العمر'} →</span>
      </div>

      {/* شرائط متناظرة حول محور الظهرة */}
      <div className="flex h-[68px] w-full items-stretch gap-0.5 overflow-hidden rounded-md border border-[var(--studio-border-strong)]">
        {leftBands.map((b, i) => (
          <div
            key={`l-${i}`}
            style={{ flexGrow: b.largeurRel }}
            className={`flex flex-col items-center justify-center text-[11px] font-black ${
              b.signe === 1
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950'
                : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
            }`}
          >
            {showMag && <span>{b.signe === 1 ? '+' : '−'}</span>}
            {b.ageLabelCourt && <span className="text-[11px] font-bold leading-none opacity-90">{b.ageLabelCourt}</span>}
          </div>
        ))}

        {/* محور الظهرة المركزي */}
        <div
          className="flex w-2 shrink-0 items-center justify-center bg-rose-600 dark:bg-rose-400"
          aria-label={spec.axeCentralAr}
        />

        {rightBands.map((b, i) => (
          <div
            key={`r-${i}`}
            style={{ flexGrow: b.largeurRel }}
            className={`flex flex-col items-center justify-center text-[11px] font-black ${
              b.signe === 1
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950'
                : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
            }`}
          >
            {showMag && <span>{b.signe === 1 ? '+' : '−'}</span>}
            {b.ageLabelCourt && <span className="text-[11px] font-bold leading-none opacity-90">{b.ageLabelCourt}</span>}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        {showMag && (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-600 dark:bg-sky-400" aria-hidden="true" />
              شذوذ موجب (+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
              شذوذ سالب (−)
            </span>
          </>
        )}
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-1.5 rounded-sm bg-rose-600 dark:bg-rose-400" aria-hidden="true" />
          {spec.axeCentralAr}
        </span>
      </div>
    </div>
  );
}

export interface DocumentSvtVisuelProps {
  spec: DocumentSvtSpec;
  className?: string;
}

export default function DocumentSvtVisuel({ spec, className = '' }: DocumentSvtVisuelProps) {
  return (
    <figure
      dir="rtl"
      data-testid="document-svt-visuel"
      data-visuel-kind={spec.kind}
      className={`min-w-0 space-y-2 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] p-2.5 ${className}`.trim()}
    >
      <figcaption className="space-y-0.5 px-0.5">
        <p className="text-[11px] font-black leading-snug text-[var(--studio-ink)]">
          {renderTextWithLtrTokens(spec.titreAr)}
        </p>
        {spec.sousTitreAr && (
          <p className="text-[11px] font-bold leading-snug text-[var(--studio-ink-muted)]">
            {renderTextWithLtrTokens(spec.sousTitreAr)}
          </p>
        )}
      </figcaption>

      {spec.kind === 'courbe' && <CourbeView spec={spec} />}
      {spec.kind === 'barres' && <BarresView spec={spec} />}
      {spec.kind === 'tableau' && <TableauView spec={spec} />}
      {spec.kind === 'couches_bandes' && spec.orientation === 'vertical' && (
        <CouchesVerticalView spec={spec} />
      )}
      {spec.kind === 'couches_bandes' && spec.orientation === 'symetrique' && (
        <CouchesSymetriqueView spec={spec} />
      )}

      {spec.noteBasAr && (
        <p className="px-0.5 text-[11px] font-bold leading-snug text-[var(--studio-ink-muted)]">
          {renderTextWithLtrTokens(spec.noteBasAr)}
        </p>
      )}
    </figure>
  );
}
