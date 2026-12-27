// src/components/methodologie/EtapeEquationRaisonnement.tsx
// M2 — «معادلة الاستدلال» (2.00 ن):
//   - 3 أقفال مستقلة (3×3×3) بأرقام خلط حتمي من buildEquationRaisonnement
//   - تقسيم نظيف للشكل (أ) عند وجود الفاصل "|" إلى سطرين مقروءين على الهاتف
//   - صفر لون أخضر قبل «تحقّق» (الأسطر الملخّصة بأزرق هادئ sky)
//   - مانع تسريب صارم في المحاولة الأولى الخاطئة: badgePiegeAr + feedback فقط

import { useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { ENQUETE_DEFIS } from '../../data/methodologie/academie8Min';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import type {
  EquationRaisonnement,
  ResultatEquationRaisonnement,
} from './raisonnementEngine';

export function formatDocLines(docText: string): string[] {
  return docText
    .split('|')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export interface DocConditionsCardProps {
  label: string;
  text: string;
  testId?: string;
}

export function DocConditionsCard({ label, text, testId }: DocConditionsCardProps) {
  const parts = formatDocLines(text);
  return (
    <div
      data-testid={testId}
      className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
    >
      <p className="mb-1 text-[10.5px] font-black text-sky-700 dark:text-sky-300">{label}</p>
      {parts.length > 1 ? (
        <ul className="space-y-1">
          {parts.map((part) => (
            <li key={part} className="rounded-md bg-[var(--studio-surface)] px-2.5 py-1">
              <ScientificText text={part} />
            </li>
          ))}
        </ul>
      ) : (
        <p><ScientificText text={text} /></p>
      )}
    </div>
  );
}

export interface EtapeEquationRaisonnementProps {
  eq: EquationRaisonnement & { visuel?: DocumentSvtSpec };
  visuelA?: DocumentSvtSpec;
  visuelB?: DocumentSvtSpec;
  picks: readonly (number | null)[];
  ouverte: 1 | 2 | 3;
  onChangeOuverte: (step: 1 | 2 | 3) => void;
  onPick: (etape: number, idx: number) => void;
  resultat: ResultatEquationRaisonnement | null;
  validee: boolean;
  copieModele: readonly [string, string, string];
  onRetry?: () => void;
}

export default function EtapeEquationRaisonnement({
  eq,
  visuelA,
  visuelB,
  picks,
  ouverte,
  onChangeOuverte,
  onPick,
  resultat,
  validee,
  copieModele,
  onRetry,
}: EtapeEquationRaisonnementProps) {
  const [aideOuverte, setAideOuverte] = useState(false);
  const resolvedVisuelA =
    visuelA ??
    eq.visuel ??
    ENQUETE_DEFIS.find((d) => d.id === eq.id || d.id === (eq as { sourceDefiId?: string }).sourceDefiId)?.visuel;

  const resume = (i: number) => {
    const idx = picks[i];
    return idx !== null ? eq.etapes[i].options[idx].texte : '';
  };

  return (
    <div className="space-y-2.5" data-testid="equation-raisonnement-stage">
      {/* المشكل العلمي */}
      <div
        data-testid="stylo-probleme"
        className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5"
      >
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={eq.probleme} />
        </p>
      </div>

      {/* منين نبدا؟ */}
      <div className="space-y-1.5">
        <button
          type="button"
          data-testid="equation-hint-btn"
          aria-expanded={aideOuverte}
          onClick={() => {
            sonClic();
            setAideOuverte((v) => !v);
          }}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)]"
        >
          <span aria-hidden="true">💡</span>
          <span>منين نبدا؟</span>
        </button>
        {aideOuverte && (
          <p className="rounded-xl border border-sky-500/30 bg-sky-500/8 px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
            استغلّ الشكل (أ) وحدو بلا ما تقفز لـ(ب)، بعدها خرّج الآلية من (ب)، وفي الأخير اربط بيناتهم باش تجاوب على المشكل.
          </p>
        )}
      </div>

      {/* ① استغلال الشكل (أ) */}
      {picks[0] !== null && ouverte !== 1 ? (
        <div
          data-testid="stylo-etape1-resume"
          className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2"
        >
          <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
            ① من الشكل (أ): <ScientificText text={resume(0)} />
          </p>
          {!validee && (
            <button
              type="button"
              onClick={() => {
                sonClic();
                onChangeOuverte(1);
              }}
              className="studio-btn-quiet min-h-[36px] shrink-0 px-2.5 text-[11px]"
            >
              [تعديل]
            </button>
          )}
        </div>
      ) : (
        <section data-testid="stylo-etape1" className="studio-card studio-enter space-y-2 p-3.5">
          {resolvedVisuelA && <DocumentSvtVisuel spec={resolvedVisuelA} />}
          <DocConditionsCard label="الشكل (أ)" text={eq.docA} testId="stylo-doc-a" />
          <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[0].question}</p>
          <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[0].titre}>
            {eq.etapes[0].options.map((o, i) => {
              const sel = picks[0] === i;
              return (
                <button
                  key={o.texte}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={validee}
                  data-testid={`stylo-choix-0-${i}`}
                  onClick={() => {
                    sonClic();
                    onPick(0, i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    sel
                      ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={o.texte} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ② استغلال الشكل (ب) */}
      {picks[0] !== null &&
        (picks[1] !== null && ouverte !== 2 ? (
          <div
            data-testid="stylo-etape2-resume"
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2"
          >
            <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
              ② من الشكل (ب): <ScientificText text={resume(1)} />
            </p>
            {!validee && (
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  onChangeOuverte(2);
                }}
                className="studio-btn-quiet min-h-[36px] shrink-0 px-2.5 text-[11px]"
              >
                [تعديل]
              </button>
            )}
          </div>
        ) : (
          <section data-testid="stylo-etape2" className="studio-card studio-enter space-y-2 p-3.5">
            {visuelB && <DocumentSvtVisuel spec={visuelB} />}
            <DocConditionsCard label="الشكل (ب)" text={eq.docB} testId="stylo-doc-b" />
            <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[1].question}</p>
            <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[1].titre}>
              {eq.etapes[1].options.map((o, i) => {
                const sel = picks[1] === i;
                return (
                  <button
                    key={o.texte}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={validee}
                    data-testid={`stylo-choix-1-${i}`}
                    onClick={() => {
                      sonClic();
                      onPick(1, i);
                    }}
                    className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                      sel
                        ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <ScientificText text={o.texte} />
                  </button>
                );
              })}
            </div>
          </section>
        ))}

      {/* ③ الربط والجواب */}
      {picks[0] !== null && picks[1] !== null && (
        <section data-testid="stylo-etape3" className="studio-card studio-enter space-y-2 p-3.5">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">③ الربط والجواب</p>
          <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[2].question}</p>
          <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[2].titre}>
            {eq.etapes[2].options.map((o, i) => {
              const sel = picks[2] === i;
              return (
                <button
                  key={o.texte}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={validee}
                  data-testid={`stylo-choix-2-${i}`}
                  onClick={() => {
                    sonClic();
                    onPick(2, i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    sel
                      ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={o.texte} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* النتيجة + مانع التسريب عند الخطأ */}
      {resultat && (
        <section
          data-testid="stylo-bareme"
          className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">علامتك:</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          {resultat.details.map((d) => (
            <div
              key={d.etape}
              className={`rounded-lg border px-3 py-2 ${
                d.ok
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {d.ok ? '✓' : '✗'} {d.titre}
                </span>
                <span className="font-extrabold">
                  <BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن
                </span>
              </div>
              {!d.ok && d.badgePiegeAr && (
                <p className="mt-1 inline-flex rounded-full bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-black text-amber-800 dark:text-amber-200">
                  {d.badgePiegeAr}
                </p>
              )}
              <p className="mt-1 text-[11px] font-bold">{d.diagnosticAr}</p>
            </div>
          ))}
          {!resultat.ok && onRetry && (
            <button
              type="button"
              data-testid="equation-retry-btn"
              onClick={() => {
                sonClic();
                onRetry();
              }}
              className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
            >
              أعد تعديل اختياري
            </button>
          )}
        </section>
      )}

      {/* بطاقة النقل بعد النجاح أو النموذج الكامل */}
      {validee && (
        <section
          data-testid="methodo-transfert-card"
          className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-emerald-400/30 dark:bg-emerald-400/10"
        >
          <p className="mb-1.5 font-black">✍️ هكذا تكتبها في ورقة الباك</p>
          <div className="space-y-1">
            {copieModele.map((line) => (
              <p key={line} className="rounded-lg bg-[var(--studio-surface)] px-2.5 py-1.5">
                <ScientificText text={line} />
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
