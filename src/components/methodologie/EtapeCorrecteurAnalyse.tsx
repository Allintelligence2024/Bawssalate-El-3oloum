import { useState } from 'react';
import type { DefiGraphe } from '../../data/methodologie/academie8Min';
import { BdiLtr } from '../BdiLtr';
import CourbeInteractive from './CourbeInteractive';
import type { CorrecteurAnalyse, ResultatCorrecteurAnalyse } from './analyseComparerAdapters';

interface Props {
  defi: DefiGraphe;
  corr: CorrecteurAnalyse;
  segmentsChoisis: readonly string[];
  noteChoisie: number | null;
  declareParfaite: boolean;
  resultat: ResultatCorrecteurAnalyse | null;
  onToggleSegment: (id: string) => void;
  onToggleParfaite: () => void;
  onChoisirNote: (n: number) => void;
}

const NOTES = [0.25, 0.5, 0.75, 1] as const;

export default function EtapeCorrecteurAnalyse({
  defi, corr, segmentsChoisis, noteChoisie, declareParfaite, resultat,
  onToggleSegment, onToggleParfaite, onChoisirNote,
}: Props) {
  const [aide, setAide] = useState(false);
  const validee = Boolean(resultat);

  return (
    <div className="space-y-3">
      <CourbeInteractive defi={defi} domaineChoisi={null} onPickDomaine={() => {}} disabled />

      <button
        type="button"
        data-testid="squelette-hint-start-btn"
        aria-expanded={aide}
        onClick={() => setAide((v) => !v)}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)] transition active:scale-[0.98]"
      >
        <span aria-hidden="true">💡</span>
        <span>منين نبدا؟</span>
      </button>
      {aide && (
        <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
          فتّش على 3 حوايج يطيّحو النقطة: رقم بلا وحدة، تفسير بـ«لأنّ/آلية» داخل التحليل، ولا خاتمة تكرّر نفس الأرقام.
        </p>
      )}

      <div className="space-y-0.5">
        <p className="text-xs font-black text-[var(--studio-ink)]">③ صحّح ورقة تلميذ: اكتشف الأخطاء التي تُنقص 0.25 ن وقدّر النقطة.</p>
        <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تخيّل روحك مصحّح الباك وخرّج الأخطاء</p>
      </div>

      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">نسخة تلميذ (اضغط على الجملة الخاطئة):</p>
        <div className="space-y-2" data-testid="squelette-corr-segments">
          {corr.segments.map((seg, i) => {
            const choisi = !declareParfaite && segmentsChoisis.includes(seg.id);
            const det = resultat?.details.find((d) => d.id === seg.id);
            const border = !validee
              ? choisi
                ? 'border-amber-500/55 bg-amber-500/10 ring-1 ring-amber-500/20'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
              : det?.ok
                ? (seg.cout > 0 ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]')
                : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]';
            return (
              <button
                key={seg.id}
                type="button"
                data-testid={`squelette-corr-seg-${i}`}
                aria-pressed={choisi}
                disabled={validee || declareParfaite}
                onClick={() => onToggleSegment(seg.id)}
                className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold leading-relaxed text-[var(--studio-ink)] transition ${border} ${declareParfaite && !validee ? 'opacity-50' : ''}`}
              >
                {seg.texte}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="squelette-corr-perfect-btn"
          aria-pressed={declareParfaite}
          disabled={validee}
          onClick={onToggleParfaite}
          className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
            declareParfaite
              ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
          }`}
        >
          الورقة سليمة تمامًا (1/1)
        </button>
      </div>

      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">قدّر النقطة النهائية:</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="تقدير النقطة">
          {NOTES.map((n) => {
            const actif = noteChoisie !== null && Math.abs(noteChoisie - n) < 1e-9;
            return (
              <button
                key={n}
                type="button"
                data-testid={`squelette-corr-note-${String(n).replace('.', '_')}`}
                role="radio"
                aria-checked={actif}
                disabled={validee}
                onClick={() => onChoisirNote(n)}
                className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  actif
                    ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
                    : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                }`}
              >
                <BdiLtr>{`${n.toFixed(2)} / 1`}</BdiLtr>
              </button>
            );
          })}
        </div>
      </div>

      {resultat && (
        <section data-testid="squelette-corr-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
          <p className="font-black">
            نقطة المصحّح الرسمي: <BdiLtr>{`${resultat.noteReelle.toFixed(2)} / 1.00`}</BdiLtr>
            {' · '}تقديرك: <BdiLtr>{resultat.noteChoisie !== null ? `${resultat.noteChoisie.toFixed(2)} / 1.00` : '—'}</BdiLtr>
          </p>
          {resultat.details.map((d) => (
            <p key={d.id} className={d.ok ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-danger-ink)]'}>{d.message}</p>
          ))}
          <p className="font-black text-[var(--studio-ink)]">
            النتيجة: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr> {resultat.ok ? '✓' : '— أعِد المحاولة'}
          </p>
        </section>
      )}
    </div>
  );
}
