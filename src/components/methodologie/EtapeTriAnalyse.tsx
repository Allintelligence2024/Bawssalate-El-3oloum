import { useState } from 'react';
import type { DefiGraphe } from '../../data/methodologie/academie8Min';
import { BdiLtr } from '../BdiLtr';
import CourbeInteractive from './CourbeInteractive';
import type { BucketTri, CarteTriAnalyse, ResultatTriAnalyse } from './analyseComparerAdapters';

interface Props {
  defi: DefiGraphe;
  cartes: readonly CarteTriAnalyse[];
  reponses: Record<string, BucketTri | null>;
  resultat: ResultatTriAnalyse | null;
  onRepondre: (carteId: string, bucket: BucketTri) => void;
}

export default function EtapeTriAnalyse({ defi, cartes, reponses, resultat, onRepondre }: Props) {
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
          اقرا الوثيقة بعينيك برك: الأرقام والوحدة والاستنتاج مقبولين، أمّا «لأنّ/آلية» ولا تكرار الأرقام ممنوع في التحليل.
        </p>
      )}

      <p className="text-xs font-black text-[var(--studio-ink)]">① فرّق بين واش يتكتب في التحليل وواش ممنوع.</p>

      <div className="space-y-2.5" data-testid="squelette-tri-cards">
        {cartes.map((carte, idx) => {
          const rep = reponses[carte.id] ?? null;
          const detail = resultat?.details.find((d) => d.id === carte.id);
          const border = !validee
            ? rep
              ? 'border-sky-500/45 bg-sky-500/8 ring-1 ring-sky-500/20'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
            : detail?.ok
              ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]'
              : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]';
          return (
            <section
              key={carte.id}
              data-testid={`squelette-tri-card-${idx}`}
              className={`rounded-xl border p-3 ${border}`}
            >
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">{carte.texte}</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`تصنيف ${idx + 1}`}>
                <ChoiceBtn
                  testId={`squelette-tri-${idx}-valide`}
                  label="يُكتب في التحليل"
                  active={rep === 'valide'}
                  disabled={validee}
                  tone="neutral"
                  onClick={() => onRepondre(carte.id, 'valide')}
                />
                <ChoiceBtn
                  testId={`squelette-tri-${idx}-refuse`}
                  label="مرفوض هنا"
                  active={rep === 'refuse'}
                  disabled={validee}
                  tone="neutral"
                  onClick={() => onRepondre(carte.id, 'refuse')}
                />
              </div>
              {validee && detail && (
                <p className={`mt-2 text-[11px] font-bold leading-relaxed ${detail.ok ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-danger-ink)]'}`}>
                  <BdiLtr>{detail.ok ? '+0.25' : '0.00'}</BdiLtr> ن — {carte.whyAr}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {resultat && (
        <section data-testid="squelette-tri-bareme" className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold text-[var(--studio-ink)]">
          <p className="font-black">علامتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr></p>
          <p className="text-[11px] text-[var(--studio-ink-muted)]">كل بطاقة مصنّفة صحيحًا = <BdiLtr>0.25</BdiLtr> ن.</p>
        </section>
      )}
    </div>
  );
}

function ChoiceBtn({ testId, label, active, disabled, onClick }: {
  testId: string; label: string; active: boolean; disabled?: boolean; tone: 'neutral'; onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[40px] rounded-xl border px-3 py-2 text-[11px] font-extrabold transition active:scale-[0.98] ${
        active
          ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:border-sky-500/50'
      } ${disabled ? 'cursor-default opacity-90' : ''}`}
    >
      {label}
    </button>
  );
}
