import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import {
  chargerClassProgress,
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  sauvegarderClassProgress,
  sortUnitIds,
  unitLabel,
  UNIT_ORDER,
} from '../../utils/learnedUnits';

interface Props {
  onApplique?: (learnedUnitIds: string[]) => void;
}

export default function ProgressUnitsPicker({ onApplique }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [effective, setEffective] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [mode, setMode] = useState<'up_to' | 'custom'>('up_to');
  const [maxUnit, setMaxUnit] = useState<number>(() => {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride && saved.mode === 'up_to') return saved.maxUnitNumber;
    const eff = getEffectiveLearnedUnits();
    const nums = eff.map((u) => UNIT_ORDER.indexOf(u) + 1).filter((n) => n > 0);
    return nums.length > 0 ? Math.max(...nums) : 3;
  });
  const [customIds, setCustomIds] = useState<string[]>(() => getEffectiveLearnedUnits());

  const fermer = useCallback(() => setOuvert(false), []);
  useOverlayBackGuard(ouvert, fermer);

  useEffect(() => {
    if (!ouvert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, fermer]);

  const label = useMemo(() => formatLearnedLabel(effective), [effective]);
  const previewIds = mode === 'up_to' ? UNIT_ORDER.slice(0, maxUnit) : sortUnitIds(customIds);

  function ouvrir() {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride) {
      setMode(saved.mode);
      setMaxUnit(saved.maxUnitNumber);
      if (saved.customUnitIds) setCustomIds(saved.customUnitIds);
    }
    setOuvert(true);
  }

  function toggleCustom(unitId: string) {
    setCustomIds((prev) => (prev.includes(unitId) ? prev.filter((u) => u !== unitId) : sortUnitIds([...prev, unitId])));
  }

  function appliquer() {
    const idsToSave = mode === 'custom' ? sortUnitIds(customIds) : UNIT_ORDER.slice(0, maxUnit);
    if (idsToSave.length === 0) return;
    sauvegarderClassProgress({
      mode,
      maxUnitNumber: maxUnit,
      customUnitIds: mode === 'custom' ? idsToSave : undefined,
      hasManualOverride: true,
    });
    const eff = getEffectiveLearnedUnits();
    setEffective(eff);
    onApplique?.(eff);
    setOuvert(false);
  }

  return (
    <>
      <button
        type="button"
        data-testid="progress-units-pill"
        onClick={ouvrir}
        className="inline-flex min-h-[36px] max-w-full items-center gap-1.5 truncate rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1 text-[11px] font-extrabold text-[var(--studio-ink)]"
      >
        <span className="truncate">الوحدات المفعّلة: {label}</span>
        <span className="shrink-0 text-[var(--studio-emerald)]">· تعديل</span>
      </button>

      {ouvert && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[var(--z-toast)] overflow-y-auto bg-black/50 backdrop-blur-[1px]"
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="أين وصلتَ في القسم؟"
          data-testid="progress-units-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermer();
          }}
        >
          <div
            className="mx-auto flex min-h-dvh max-w-md flex-col justify-end px-4 py-5 sm:justify-center"
            onClick={(e) => {
              if (e.target === e.currentTarget) fermer();
            }}
          >
            <div className="studio-card space-y-4 p-4 sm:p-5" data-testid="progress-units-sheet">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">أين وصلتَ في القسم؟</h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">
                    نختبرك فقط في الوحدات التي درستها (تُضاف وحدات مساري تلقائيًا).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fermer}
                  aria-label="إغلاق"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="الوحدات">
                {UNIT_ORDER.map((unitId, idx) => {
                  const n = idx + 1;
                  const actif = previewIds.includes(unitId);
                  return (
                    <button
                      key={unitId}
                      type="button"
                      role={mode === 'up_to' ? 'radio' : 'checkbox'}
                      aria-checked={actif}
                      data-testid={`progress-unit-${unitId}`}
                      onClick={() => {
                        if (mode === 'up_to') setMaxUnit(n);
                        else toggleCustom(unitId);
                      }}
                      className={`min-h-[44px] rounded-xl border px-2 py-2 text-sm font-black transition ${
                        actif
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {unitLabel(unitId)}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {mode === 'up_to' ? `و1 ← و${maxUnit}` : formatLearnedLabel(previewIds)}
                </p>
                {mode === 'up_to' ? (
                  <button
                    type="button"
                    data-testid="progress-custom-toggle"
                    onClick={() => { setMode('custom'); setCustomIds(previewIds); }}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار يدوي لكلّ وحدة
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="progress-upto-toggle"
                    onClick={() => setMode('up_to')}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار «حتى الوحدة»
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="progress-save-btn"
                disabled={previewIds.length === 0}
                onClick={appliquer}
                className="min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white disabled:opacity-45 dark:bg-emerald-600"
              >
                حفظ وتطبيق ←
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
