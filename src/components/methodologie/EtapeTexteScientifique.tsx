// src/components/methodologie/EtapeTexteScientifique.tsx
// الخطوة 2 من 2 — «حوّل المخطّط إلى نصّ علمي 5/5» (2.50 ن):
//   - زرّ مطويّ «👁️ راجع المخطّط الذي بنيتَه» لعرض مخطّط الخطوة 1 للقراءة فقط
//   - ① المقدّمة والمشكل العلمي (+0.50 ن) · ② العرض (فقرتان مطابقتان لمساري المخطّط) · ③ الخاتمة (+2.00 ن)
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ بعد التحقّق: أشعّة X للعلامات (+0.50 / +0.50) + نموذج 5/5 كامل

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import EtapeSchemaBilan from './EtapeSchemaBilan';
import {
  TEXTE_BLANK_IDS,
  getShuffledProblemes,
  getShuffledTexteChips,
  parseTemplateSegments,
  type DefiSynthese,
  type ResultatTexteScientifique,
  type SchemaSlotId,
  type TexteBlankId,
} from './syntheseEngine';

export interface EtapeTexteScientifiqueProps {
  defi: DefiSynthese;
  schemaPlacements: Record<SchemaSlotId, string | null>;
  problemeIdx: number | null;
  onChangeProblemeIdx: (idx: number) => void;
  placements: Record<TexteBlankId, string | null>;
  onChangePlacements: (next: Record<TexteBlankId, string | null>) => void;
  resultat: ResultatTexteScientifique | null;
}

const BLANK_NUM: Record<TexteBlankId, string> = {
  t1: '①',
  t2: '②',
  t3: '③',
  t4: '④',
};

function nextEmptyBlank(
  placements: Record<TexteBlankId, string | null>,
  current: TexteBlankId,
): TexteBlankId | null {
  const curIdx = TEXTE_BLANK_IDS.indexOf(current);
  for (let offset = 1; offset <= TEXTE_BLANK_IDS.length; offset += 1) {
    const cand = TEXTE_BLANK_IDS[(curIdx + offset) % TEXTE_BLANK_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

export default function EtapeTexteScientifique({
  defi,
  schemaPlacements: _schemaPlacements,
  problemeIdx,
  onChangeProblemeIdx,
  placements,
  onChangePlacements,
  resultat,
}: EtapeTexteScientifiqueProps) {
  const [schemaOpen, setSchemaOpen] = useState(false);
  const [activeBlank, setActiveBlank] = useState<TexteBlankId>('t1');
  const [modeleOpen, setModeleOpen] = useState(false);

  const shuffledProb = useMemo(() => getShuffledProblemes(defi), [defi]);
  const words = useMemo(() => getShuffledTexteChips(defi), [defi]);
  const wordById = useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);
  const correctedSchemaPlacements = useMemo(() => {
    const out: Record<SchemaSlotId, string | null> = { s1: null, s2: null, s3: null, s4: null };
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') out[n.slotId] = n.expectedChipId;
      }
    }
    return out;
  }, [defi]);
  const usedIds = useMemo(
    () => new Set(Object.values(placements).filter((v): v is string => v !== null)),
    [placements],
  );

  function handleBlankClick(blankId: TexteBlankId) {
    if (resultat) return;
    sonClic();
    if (placements[blankId] !== null) {
      onChangePlacements({ ...placements, [blankId]: null });
    }
    setActiveBlank(blankId);
  }

  function handleWordClick(wordId: string) {
    if (resultat || usedIds.has(wordId)) return;
    sonClic();
    const target: TexteBlankId =
      placements[activeBlank] === null
        ? activeBlank
        : (nextEmptyBlank(placements, activeBlank) ?? activeBlank);
    const next = { ...placements, [target]: wordId };
    onChangePlacements(next);
    const nextEmpty = nextEmptyBlank(next, target);
    if (nextEmpty) setActiveBlank(nextEmpty);
  }

  function renderTemplate(templateAr: string) {
    const segs = parseTemplateSegments(templateAr);
    return (
      <p className="font-naskh text-[13.5px] leading-[2.05] text-[var(--studio-ink)]">
        {segs.map((seg, i) => {
          if (seg.kind === 'text') {
            return <ScientificText key={`txt-${i}`} text={seg.text} />;
          }
          const bid = seg.blankId;
          const placedId = placements[bid];
          const placedWord = placedId ? wordById.get(placedId) : undefined;
          const isActive = !resultat && activeBlank === bid;
          const det = resultat?.detailsBlanks.find((d) => d.blankId === bid);

          const style = !resultat
            ? placedWord
              ? 'border-sky-500/55 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/55 dark:bg-sky-400/22'
              : isActive
                ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
                : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
            : det?.ok
              ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)] dark:border-emerald-400/40 dark:bg-emerald-400/15'
              : 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)] dark:border-amber-400/45 dark:bg-amber-400/15';

          return (
            <span key={`blk-${bid}`} className="mx-0.5 inline-flex items-baseline gap-1">
              <button
                type="button"
                data-testid={`texte-blank-${bid}`}
                disabled={Boolean(resultat)}
                onClick={() => handleBlankClick(bid)}
                className={`inline-flex min-h-[28px] items-center rounded-md border px-2 py-0.5 text-[12px] font-extrabold leading-tight transition ${style}`}
              >
                <span className="me-0.5 text-[10px] font-black">{BLANK_NUM[bid]}</span>
                {placedWord ? <ScientificText text={placedWord.texteAr} /> : '؟'}
              </button>
              {resultat && det && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-black ${
                    det.ok
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <BdiLtr>{det.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                </span>
              )}
            </span>
          );
        })}
      </p>
    );
  }

  const filledBlanks = TEXTE_BLANK_IDS.filter((id) => placements[id] !== null).length;

  return (
    <div className="space-y-3" data-testid="texte-scientifique-stage">
      {/* تذكير مطويّ بالمخطّط */}
      <div>
        <button
          type="button"
          data-testid="texte-toggle-schema-btn"
          aria-expanded={schemaOpen}
          onClick={() => {
            sonClic();
            setSchemaOpen((v) => !v);
          }}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-sky-700 dark:text-sky-300"
        >
          <span aria-hidden="true">👁️</span>
          <span>راجع المخطّط الصحيح</span>
          <span aria-hidden="true">{schemaOpen ? '▲' : '▼'}</span>
        </button>
        {schemaOpen && (
          <div className="mt-2 space-y-2" data-testid="texte-schema-recall">
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-center dark:border-sky-400/30 dark:bg-sky-400/10">
              <p className="text-[10px] font-black text-sky-800 dark:text-sky-200">
                المخطّط التصحيحي الرسمي (<ScientificText text={defi.schema.titreScientifique} />)
              </p>
            </div>
            <EtapeSchemaBilan
              defi={defi}
              placements={correctedSchemaPlacements}
              onChangePlacements={() => {}}
              resultat={null}
              readOnly
            />
          </div>
        )}
      </div>

      {/* التعليمة */}
      <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
        <ScientificText text={defi.texte.consigneCourte} />
      </p>

      {/* ① المقدّمة والمشكل العلمي (0.50 ن) */}
      <section className="studio-card space-y-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">① المقدّمة والمشكل العلمي</p>
          {resultat ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                resultat.problemeOk
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
              }`}
            >
              <BdiLtr>{resultat.problemeOk ? '+0.50' : '0.00'}</BdiLtr> ن
            </span>
          ) : (
            <span className="text-[10.5px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>0.50</BdiLtr> ن
            </span>
          )}
        </div>

        <p className="font-naskh text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={defi.texte.introDebut} />
        </p>

        <div className="space-y-1.5" role="radiogroup" aria-label="اختر المشكل العلمي">
          {shuffledProb.options.map((opt, idx) => {
            const sel = problemeIdx === idx;
            const isCorrect = idx === shuffledProb.correctIndex;
            const style = !resultat
              ? sel
                ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
              : isCorrect
                ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)]'
                : sel
                  ? 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] opacity-60';

            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={sel}
                data-testid={`texte-probleme-${idx}`}
                disabled={Boolean(resultat)}
                onClick={() => {
                  sonClic();
                  onChangeProblemeIdx(idx);
                }}
                className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${style}`}
              >
                <ScientificText text={opt} />
              </button>
            );
          })}
        </div>

        {resultat && (
          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            {resultat.problemeFeedbackAr}
          </p>
        )}
      </section>

      {/* ② العرض (فقرتان مطابقتان لمساري المخطّط) + ③ الخاتمة */}
      <section className="studio-card space-y-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">② العرض والخاتمة</p>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${filledBlanks}/4`}</BdiLtr> · <BdiLtr>2.00</BdiLtr> ن
          </span>
        </div>

        {defi.texte.paragraphes.map((p, idx) => (
          <div
            key={p.etiquetteBrancheAr}
            className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2"
          >
            <span className="inline-flex rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-black text-sky-800 dark:text-sky-200">
              الفقرة {idx + 1} · {p.etiquetteBrancheAr}
            </span>
            {renderTemplate(p.templateAr)}
          </div>
        ))}

        <div className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2">
          <span className="inline-flex rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink)]">
            ③ الخاتمة
          </span>
          {renderTemplate(defi.texte.conclusionTemplateAr)}
        </div>
      </section>

      {/* بنك المصطلحات السبعة */}
      {!resultat && (
        <section className="studio-card space-y-2 p-3" data-testid="texte-chips-bank">
          <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            اختر مصطلحًا للفراغ{' '}
            <span className="font-black text-sky-700 dark:text-sky-300">{BLANK_NUM[activeBlank]}</span>{' '}
            (4 صحيحة + 3 فخاخ):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {words.map((w) => {
              const used = usedIds.has(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`texte-chip-${w.id}`}
                  disabled={used}
                  onClick={() => handleWordClick(w.id)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-[12px] font-extrabold leading-tight transition ${
                    used
                      ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                  }`}
                >
                  <ScientificText text={w.texteAr} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* أشعّة X للباريم الرسمي + النصّ النموذجي 5/5 */}
      {resultat && (
        <section
          data-testid="texte-verdict-xray"
          className="studio-card studio-enter space-y-2.5 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>

          <div className="space-y-1">
            <div
              data-testid="texte-verdict-probleme-row"
              className={`rounded-lg border px-2.5 py-1.5 ${
                resultat.problemeOk
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {resultat.problemeOk ? '✓ المشكل العلمي الدقيق' : '✗ المشكل العلمي'}
                </span>
                <span className="shrink-0 font-extrabold">
                  <BdiLtr>{resultat.problemeOk ? '+0.50' : '0.00'}</BdiLtr> ن
                </span>
              </div>
              {!resultat.problemeOk && (
                <p className="mt-0.5 text-[11px] font-bold">{resultat.problemeFeedbackAr}</p>
              )}
            </div>

            {resultat.detailsBlanks.map((d) => (
              <div
                key={d.blankId}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {BLANK_NUM[d.blankId]} <ScientificText text={d.expectedTexteAr} />
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                {!d.ok && <p className="mt-0.5 text-[11px] font-bold">{d.diagnosticAr}</p>}
              </div>
            ))}
          </div>

          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold">
            القاعدة الذهبية: {defi.regleOr}
          </p>

          {(resultat.ok || modeleOpen) ? (
            <div
              data-testid="texte-modele-5sur5"
              className="space-y-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 text-[12px] font-bold leading-relaxed dark:border-emerald-400/30 dark:bg-emerald-400/10"
            >
              <p className="text-[11px] font-black text-emerald-800 dark:text-emerald-200">
                📄 النصّ العلمي النموذجي (5/5)
              </p>
              <p><ScientificText text={resultat.texteCompletModele.introduction} /></p>
              <p><ScientificText text={resultat.texteCompletModele.paragraphe1} /></p>
              <p><ScientificText text={resultat.texteCompletModele.paragraphe2} /></p>
              <p><ScientificText text={resultat.texteCompletModele.conclusion} /></p>
            </div>
          ) : (
            <button
              type="button"
              data-testid="texte-show-modele-btn"
              onClick={() => {
                sonClic();
                setModeleOpen(true);
              }}
              className="studio-btn-quiet min-h-[40px] w-full text-[11.5px] font-extrabold"
            >
              📄 عرض النصّ العلمي النموذجي كاملًا (5/5)
            </button>
          )}
        </section>
      )}
    </div>
  );
}
