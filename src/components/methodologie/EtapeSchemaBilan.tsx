// src/components/methodologie/EtapeSchemaBilan.tsx
// الخطوة 1 من 2 — «أكمل المخطّط التحصيلي» (2.00 ن):
//   - عرض ديناميكي لمخطّط بكالوريا كامل (8–10 خانات): متوازي (parallel) أو حجرتان (compartments)
//   - صفر تجاوز أفقي على 390px (min-w-0)
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ التحديد بلون أزرق هادئ (sky) فقط
//   - بعد «تحقّق»: كشف العنوان العلمي للمخطّط (0.50 ن) + التصحيح الدقيق لكلّ خانة

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import {
  SCHEMA_SLOT_IDS,
  TITRE_SLOT_IDS,
  construireDefiTitreSchema,
  getShuffledSchemaChips,
  type BrancheSchema,
  type DefiSynthese,
  type NoeudSchema,
  type ResultatSchemaBilan,
  type SchemaSlotId,
  type TitreSlotId,
} from './syntheseEngine';

export interface EtapeSchemaBilanProps {
  defi: DefiSynthese;
  placements: Record<SchemaSlotId, string | null>;
  onChangePlacements: (next: Record<SchemaSlotId, string | null>) => void;
  titrePlacements?: Record<TitreSlotId, string | null>;
  onChangeTitrePlacements?: (next: Record<TitreSlotId, string | null>) => void;
  resultat: ResultatSchemaBilan | null;
  /** وضع القراءة فقط (يُستعمل داخل «راجع المخطّط الذي بنيتَه» في الخطوة 2). */
  readOnly?: boolean;
}

const SLOT_NUM: Record<SchemaSlotId, string> = {
  s1: '①',
  s2: '②',
  s3: '③',
  s4: '④',
};

const TITRE_SLOT_LABELS: Record<TitreSlotId, { num: string; hint: string }> = {
  t1: { num: '①', hint: 'نوع الوثيقة' },
  t2: { num: '②', hint: 'الظاهرة والآلية' },
  t3: { num: '③', hint: 'الإطار أو الشرط' },
};

function nextEmptyTitreSlot(
  placements: Record<TitreSlotId, string | null>,
  current: TitreSlotId,
): TitreSlotId | null {
  const curIdx = TITRE_SLOT_IDS.indexOf(current);
  for (let offset = 1; offset <= TITRE_SLOT_IDS.length; offset += 1) {
    const cand = TITRE_SLOT_IDS[(curIdx + offset) % TITRE_SLOT_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

function nextEmptySlot(
  placements: Record<SchemaSlotId, string | null>,
  current: SchemaSlotId,
): SchemaSlotId | null {
  const curIdx = SCHEMA_SLOT_IDS.indexOf(current);
  for (let offset = 1; offset <= SCHEMA_SLOT_IDS.length; offset += 1) {
    const cand = SCHEMA_SLOT_IDS[(curIdx + offset) % SCHEMA_SLOT_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

export default function EtapeSchemaBilan({
  defi,
  placements,
  onChangePlacements,
  titrePlacements,
  onChangeTitrePlacements,
  resultat,
  readOnly = false,
}: EtapeSchemaBilanProps) {
  const [activeSlot, setActiveSlot] = useState<SchemaSlotId>('s1');
  const [activeTitreSlot, setActiveTitreSlot] = useState<TitreSlotId>('t1');
  const chips = useMemo(() => getShuffledSchemaChips(defi), [defi]);
  const chipById = useMemo(() => new Map(chips.map((c) => [c.id, c])), [chips]);
  const usedChipIds = useMemo(
    () => new Set(Object.values(placements).filter((v): v is string => v !== null)),
    [placements],
  );
  const titreDefi = useMemo(() => construireDefiTitreSchema(defi), [defi]);
  const titreChipById = useMemo(
    () => new Map(titreDefi.banqueChips.map((c) => [c.id, c])),
    [titreDefi],
  );
  const usedTitreChipIds = useMemo(
    () =>
      new Set(
        titrePlacements
          ? Object.values(titrePlacements).filter((v): v is string => v !== null)
          : [],
      ),
    [titrePlacements],
  );
  const locked = readOnly || Boolean(resultat);

  function handleTitreSlotClick(slotId: TitreSlotId) {
    if (locked || !titrePlacements || !onChangeTitrePlacements) return;
    sonClic();
    if (titrePlacements[slotId] !== null) {
      onChangeTitrePlacements({ ...titrePlacements, [slotId]: null });
    }
    setActiveTitreSlot(slotId);
  }

  function handleTitreChipClick(chipId: string) {
    if (locked || !titrePlacements || !onChangeTitrePlacements || usedTitreChipIds.has(chipId)) return;
    sonClic();
    const target: TitreSlotId =
      titrePlacements[activeTitreSlot] === null
        ? activeTitreSlot
        : (nextEmptyTitreSlot(titrePlacements, activeTitreSlot) ?? activeTitreSlot);
    const next = { ...titrePlacements, [target]: chipId };
    onChangeTitrePlacements(next);
    const nextEmpty = nextEmptyTitreSlot(next, target);
    if (nextEmpty) setActiveTitreSlot(nextEmpty);
  }

  function handleSlotClick(slotId: SchemaSlotId) {
    if (locked) return;
    sonClic();
    if (placements[slotId] !== null) {
      onChangePlacements({ ...placements, [slotId]: null });
    }
    setActiveSlot(slotId);
  }

  function handleChipClick(chipId: string) {
    if (locked || usedChipIds.has(chipId)) return;
    sonClic();
    const target: SchemaSlotId =
      placements[activeSlot] === null
        ? activeSlot
        : (nextEmptySlot(placements, activeSlot) ?? activeSlot);
    const next = { ...placements, [target]: chipId };
    onChangePlacements(next);
    const nextEmpty = nextEmptySlot(next, target);
    if (nextEmpty) setActiveSlot(nextEmpty);
  }

  function renderNode(n: NoeudSchema, idx: number) {
    const arrow =
      idx > 0 ? (
        <div className="flex flex-col items-center py-0.5 text-center" aria-hidden="true">
          <span
            className={`text-[12px] font-black leading-none ${
              n.blocage ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--studio-ink-muted)]'
            }`}
          >
            {n.blocage ? '⊥' : '↓'}
          </span>
          {n.flecheAvant && (
            <span className="mt-0.5 max-w-full break-words text-[9.5px] font-bold leading-tight text-[var(--studio-ink-muted)]">
              <ScientificText text={n.flecheAvant} />
            </span>
          )}
        </div>
      ) : n.flecheAvant ? (
        <p className="pb-0.5 text-center text-[9.5px] font-bold leading-tight text-[var(--studio-ink-muted)]">
          <ScientificText text={n.flecheAvant} />
        </p>
      ) : null;

    if (n.kind === 'fixed') {
      return (
        <div key={`f-${idx}-${n.texteAr}`} className="min-w-0">
          {arrow}
          <div className="rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2 py-1.5 text-center text-[11px] font-bold leading-snug text-[var(--studio-ink)] break-words">
            <ScientificText text={n.texteAr} />
          </div>
        </div>
      );
    }

    const slotId = n.slotId;
    const placedId = placements[slotId];
    const placedChip = placedId ? chipById.get(placedId) : undefined;
    const isActive = !locked && activeSlot === slotId;
    const det = resultat?.details.find((d) => d.slotId === slotId);

    const slotClass = !resultat
      ? placedChip
        ? 'border-sky-500/55 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/55 dark:bg-sky-400/22'
        : isActive
          ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
          : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
      : det?.ok
        ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)] dark:border-emerald-400/40 dark:bg-emerald-400/15'
        : 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)] dark:border-amber-400/45 dark:bg-amber-400/15';

    return (
      <div key={`s-${slotId}`} className="min-w-0">
        {arrow}
        <button
          type="button"
          data-testid={`schema-slot-${slotId}`}
          aria-pressed={Boolean(placedChip)}
          disabled={locked}
          onClick={() => handleSlotClick(slotId)}
          className={`min-h-[42px] w-full rounded-lg border px-2 py-1.5 text-center text-[11px] font-extrabold leading-snug transition break-words ${slotClass}`}
        >
          <span className="me-0.5 text-[10px] font-black">{SLOT_NUM[slotId]}</span>{' '}
          {placedChip ? <ScientificText text={placedChip.texteAr} /> : '؟'}
        </button>
        {resultat && det && !det.ok && (
          <p className="mt-1 rounded-md bg-[var(--studio-surface)] px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight text-amber-800 dark:text-amber-200">
            الصحيح: <ScientificText text={det.expectedTexteAr} />
          </p>
        )}
      </div>
    );
  }

  function renderBranch(br: BrancheSchema) {
    const headerTone =
      br.ton === 'alerte'
        ? 'bg-amber-500/12 text-amber-900 dark:text-amber-200'
        : br.ton === 'compartimentB'
          ? 'bg-indigo-500/10 text-indigo-900 dark:text-indigo-200'
          : 'bg-sky-500/10 text-sky-900 dark:text-sky-200';

    return (
      <div
        key={br.id}
        className="min-w-0 space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2"
      >
        <p className={`rounded-lg px-2 py-1 text-center text-[10.5px] font-black leading-tight ${headerTone}`}>
          {br.titreAr}
        </p>
        <div className="space-y-0.5">{br.noeuds.map((n, i) => renderNode(n, i))}</div>
      </div>
    );
  }

  const filledCount = SCHEMA_SLOT_IDS.filter((id) => placements[id] !== null).length;
  const titreFilledCount = titrePlacements
    ? TITRE_SLOT_IDS.filter((id) => titrePlacements[id] !== null).length
    : 0;
  const hasTitleBuilder = Boolean(titrePlacements && onChangeTitrePlacements && !readOnly);

  return (
    <div className="space-y-3" data-testid="schema-bilan-stage">
      {/* العنوان العلمي (يُكشَف بعد التحقّق) */}
      {resultat && (
        <div
          data-testid="schema-title-reveal"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-center dark:border-emerald-400/35 dark:bg-emerald-400/12"
        >
          <p className="text-[10.5px] font-black text-emerald-800 dark:text-emerald-200">
            العنوان العلمي للمخطّط (<BdiLtr>0.50</BdiLtr> ن — لا تنسَه في الباك!)
          </p>
          <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={defi.schema.titreScientifique} />
          </p>
        </div>
      )}

      {/* المخطّط الرئيسي (parallel أو compartments) */}
      <section className="studio-card min-w-0 space-y-2 p-2.5">
        {!readOnly && !resultat && (
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-[11px] font-black text-[var(--studio-ink)]">
              أكمل الخانات الأربع في المخطّط التحصيلي
            </p>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${filledCount}/4`}</BdiLtr>
            </span>
          </div>
        )}

        {defi.schema.layout === 'parallel' ? (
          <div className="min-w-0 space-y-1.5">
            {defi.schema.noeudCommun && (
              <>
                <div className="mx-auto rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 py-1.5 text-center text-[11.5px] font-black leading-snug text-[var(--studio-ink)]">
                  <ScientificText text={defi.schema.noeudCommun} />
                </div>
                <div className="grid grid-cols-2 text-center text-[12px] font-black text-[var(--studio-ink-muted)]" aria-hidden="true">
                  <span>↘</span>
                  <span>↙</span>
                </div>
              </>
            )}
            <div className="grid min-w-0 grid-cols-2 gap-2">
              {renderBranch(defi.schema.branches[0])}
              {renderBranch(defi.schema.branches[1])}
            </div>
          </div>
        ) : (
          <div className="min-w-0 space-y-2">
            {renderBranch(defi.schema.branches[0])}
            {defi.schema.lienEntreCompartiments && (
              <div className="rounded-lg border border-dashed border-sky-500/40 bg-sky-500/8 px-2.5 py-1.5 text-center text-[11px] font-black text-sky-900 dark:text-sky-200">
                <span aria-hidden="true">↓ </span>
                <ScientificText text={defi.schema.lienEntreCompartiments} />
                <span aria-hidden="true"> ↓</span>
              </div>
            )}
            {renderBranch(defi.schema.branches[1])}
          </div>
        )}
      </section>

      {/* بنك العبارات الـ 7 */}
      {!locked && (
        <section className="studio-card space-y-2 p-3" data-testid="schema-chips-bank">
          <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            اختر عبارة للخانة <span className="font-black text-sky-700 dark:text-sky-300">{SLOT_NUM[activeSlot]}</span> (4 صحيحة + 3 فخاخ):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => {
              const used = usedChipIds.has(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  data-testid={`schema-chip-${chip.id}`}
                  disabled={used}
                  onClick={() => handleChipClick(chip.id)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-right text-[12px] font-extrabold leading-tight transition ${
                    used
                      ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                  }`}
                >
                  <ScientificText text={chip.texteAr} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* بنّاء عنوان المخطّط الصحيح (0.50 ن) */}
      {!locked && hasTitleBuilder && titrePlacements && (
        <section
          className={`studio-card space-y-2.5 p-3 transition dark:border-[#1F4A3D] dark:bg-[#122A23] ${
            filledCount === 4 ? 'ring-1 ring-sky-500/40' : ''
          }`}
          data-testid="schema-title-builder"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-black text-[var(--studio-ink)]">
              ② ابنِ عنوان المخطّط الصحيح (<BdiLtr>0.50</BdiLtr> ن)
            </p>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${titreFilledCount}/3`}</BdiLtr>
            </span>
          </div>

          {/* الخانات الثلاث للعنوان */}
          <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="ترتيب مقاطع العنوان">
            {TITRE_SLOT_IDS.map((tid) => {
              const placedId = titrePlacements[tid];
              const placedChip = placedId ? titreChipById.get(placedId) : undefined;
              const isActive = activeTitreSlot === tid;
              const meta = TITRE_SLOT_LABELS[tid];
              return (
                <button
                  key={tid}
                  type="button"
                  data-testid={`titre-slot-${tid}`}
                  aria-pressed={Boolean(placedChip)}
                  onClick={() => handleTitreSlotClick(tid)}
                  className={`min-h-[40px] w-full rounded-xl border px-3 py-1.5 text-right text-[12px] font-extrabold leading-snug transition ${
                    placedChip
                      ? 'border-sky-500/60 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/60 dark:bg-sky-400/20'
                      : isActive
                        ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
                        : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <span className="me-1.5 text-[11px] font-black">{meta.num}</span>
                  {placedChip ? (
                    <ScientificText text={placedChip.texteAr} />
                  ) : (
                    <span className="opacity-80">{meta.hint}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* بنك المقاطع الـ 6 (3 صحيحة + 3 فخاخ منهجية ONEC) */}
          <div className="space-y-1.5 pt-0.5" data-testid="titre-chips-bank">
            <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
              اختر مقطعًا للخانة{' '}
              <span className="font-black text-sky-700 dark:text-sky-300">
                {TITRE_SLOT_LABELS[activeTitreSlot].num}
              </span>{' '}
              (3 صحيحة + 3 فخاخ):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {titreDefi.banqueChips.map((chip) => {
                const used = usedTitreChipIds.has(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-testid={`titre-chip-${chip.id}`}
                    disabled={used}
                    onClick={() => handleTitreChipClick(chip.id)}
                    className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-right text-[11.5px] font-extrabold leading-tight transition ${
                      used
                        ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                    }`}
                  >
                    <ScientificText text={chip.texteAr} />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* حكم ONEC بعد التحقّق */}
      {resultat && !readOnly && (
        <section
          data-testid="schema-verdict"
          className="studio-card studio-enter space-y-2 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          <div className="space-y-1.5">
            {resultat.details.map((d) => (
              <div
                key={d.slotId}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {SLOT_NUM[d.slotId]} <ScientificText text={d.expectedTexteAr} />
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                {!d.ok && <p className="mt-0.5 text-[11px] font-bold">{d.diagnosticAr}</p>}
              </div>
            ))}

            {resultat.titreResultat && (
              <div
                data-testid="schema-verdict-titre-row"
                className={`rounded-lg border px-2.5 py-1.5 ${
                  resultat.titreResultat.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {resultat.titreResultat.ok ? '✓' : '✗'} عنوان المخطّط
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{resultat.titreResultat.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-bold">{resultat.titreResultat.diagnosticAr}</p>
                {!resultat.titreResultat.ok && (
                  <p className="mt-1 text-[11px] font-extrabold text-[var(--studio-ink)]">
                    الصحيح: <ScientificText text={resultat.titreResultat.titreOfficiel} />
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
