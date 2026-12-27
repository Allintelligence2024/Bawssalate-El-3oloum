// src/components/methodologie/EtapeCorrecteurRaisonnement.tsx
// M3 — «عين المصحّح : الاستدلال» (2.00 ن):
//   - نفس بساطة EtapeCorrecteurAnalyse.tsx
//   - 3 مقاطع قابلة للنقر + زر «الاستدلال سليم تمامًا (2/2)» + 4 أزرار نقاط (تشمل دائمًا 2.00)
//   - صفر لون أخضر أو أحمر قبل «قارن مع المصحّح الرسمي»

import { useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import { DocConditionsCard } from './EtapeEquationRaisonnement';
import {
  BADGE_PIEGE_BY_ERREUR,
  type CorrecteurRaisonnementDefi,
  type ResultatCorrecteurRaisonnement,
} from './raisonnementEngine';

export interface EtapeCorrecteurRaisonnementProps {
  copie: CorrecteurRaisonnementDefi;
  visuelA?: DocumentSvtSpec;
  visuelB?: DocumentSvtSpec;
  segmentsChoisis: readonly string[];
  noteChoisie: number | null;
  declareParfaite: boolean;
  resultat: ResultatCorrecteurRaisonnement | null;
  onToggleSegment: (id: string) => void;
  onToggleParfaite: () => void;
  onChoisirNote: (n: number) => void;
}

export default function EtapeCorrecteurRaisonnement({
  copie,
  visuelA,
  visuelB,
  segmentsChoisis,
  noteChoisie,
  declareParfaite,
  resultat,
  onToggleSegment,
  onToggleParfaite,
  onChoisirNote,
}: EtapeCorrecteurRaisonnementProps) {
  const [docsOuverts, setDocsOuverts] = useState(true);
  const validee = Boolean(resultat);

  return (
    <div className="space-y-2.5" data-testid="correcteur-raisonnement-stage">
      {/* المشكل العلمي */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5">
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={copie.probleme} />
        </p>
      </div>

      {/* بطاقة مصغّرة قابلة للطيّ للوثيقتين */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2">
        <button
          type="button"
          data-testid="stylo-corr-docs-toggle"
          aria-expanded={docsOuverts}
          onClick={() => {
            sonClic();
            setDocsOuverts((v) => !v);
          }}
          className="flex w-full items-center justify-between text-[11.5px] font-black text-sky-700 dark:text-sky-300"
        >
          <span>الشكل (أ) والشكل (ب)</span>
          <span aria-hidden="true">{docsOuverts ? '▲' : '▼'}</span>
        </button>
        {docsOuverts && (
          <div className="mt-2 space-y-1.5">
            {visuelA && <DocumentSvtVisuel spec={visuelA} />}
            <DocConditionsCard label="الشكل (أ)" text={copie.docA} />
            {visuelB && <DocumentSvtVisuel spec={visuelB} />}
            <DocConditionsCard label="الشكل (ب)" text={copie.docB} />
          </div>
        )}
      </div>

      {/* نسخة التلميذ — 3 مقاطع */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          صحّح ورقة تلميذ (تخيّل روحك مصحّح الباك وخرّج الأخطاء): اضغط على المقطع الغالط وقدّر النقطة على 2:
        </p>
        <div className="space-y-2" data-testid="stylo-corr-segments">
          {copie.segments.map((seg, i) => {
            const choisi = !declareParfaite && segmentsChoisis.includes(seg.id);
            const isFautif = seg.cout > 0;
            const segStyle = !validee
              ? choisi
                ? 'border-amber-500/55 bg-amber-500/10 ring-1 ring-amber-500/20'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
              : isFautif
                ? choisi
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
                : choisi
                  ? 'border-rose-500/40 bg-rose-500/10'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]';

            return (
              <button
                key={seg.id}
                type="button"
                data-testid={`stylo-corr-seg-${i}`}
                aria-pressed={choisi}
                disabled={validee || declareParfaite}
                onClick={() => {
                  sonClic();
                  onToggleSegment(seg.id);
                }}
                className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold leading-relaxed text-[var(--studio-ink)] transition ${segStyle} ${
                  declareParfaite && !validee ? 'opacity-50' : ''
                }`}
              >
                <span className="mb-0.5 block text-[10.5px] font-black text-sky-700 dark:text-sky-300">
                  {seg.etapeLabel}
                </span>
                <ScientificText text={seg.texte} />
                {validee && isFautif && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-200">
                    {seg.typeErreur !== 'correct' ? BADGE_PIEGE_BY_ERREUR[seg.typeErreur] : ''}{' '}
                    <BdiLtr>{`−${seg.cout.toFixed(2)}`}</BdiLtr> ن
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="stylo-corr-perfect-btn"
          aria-pressed={declareParfaite}
          disabled={validee}
          onClick={() => {
            sonClic();
            onToggleParfaite();
          }}
          className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
            declareParfaite
              ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
          }`}
        >
          الاستدلال سليم تمامًا (<BdiLtr>2/2</BdiLtr>)
        </button>
      </div>

      {/* تقدير النقطة */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          قدّر النقطة النهائية:
        </p>
        <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="تقدير النقطة">
          {copie.notesProposees.map((n) => {
            const actif = noteChoisie !== null && Math.abs(noteChoisie - n) < 1e-9;
            return (
              <button
                key={n}
                type="button"
                data-testid={`stylo-corr-note-${String(n).replace('.', '_')}`}
                role="radio"
                aria-checked={actif}
                disabled={validee}
                onClick={() => {
                  sonClic();
                  onChoisirNote(n);
                }}
                className={`min-h-[40px] rounded-xl border px-1.5 py-2 text-[11px] font-extrabold transition ${
                  actif
                    ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
                    : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                }`}
              >
                <BdiLtr>{`${n.toFixed(2)} / 2`}</BdiLtr>
              </button>
            );
          })}
        </div>
      </div>

      {/* الحكم الرسمي */}
      {resultat && (
        <section
          data-testid="stylo-corr-bareme"
          className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <p className="font-black">
            نقطة المصحّح الرسمي: <BdiLtr>{`${resultat.noteReelle.toFixed(2)} / 2.00`}</BdiLtr>
            {' · '}تقديرك:{' '}
            <BdiLtr>{resultat.noteChoisie !== null ? `${resultat.noteChoisie.toFixed(2)} / 2.00` : '—'}</BdiLtr>
          </p>
          {resultat.explications.slice(2).map((line) => (
            <p key={line} className="text-[11px] font-bold">
              {line}
            </p>
          ))}
          <p className="font-black">
            النتيجة: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr> {resultat.ok ? '✓' : '— أعِد المحاولة'}
          </p>
        </section>
      )}
    </div>
  );
}
