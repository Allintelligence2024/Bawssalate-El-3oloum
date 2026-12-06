// درج اختيار الوحدات داخل شاشة البطاقات الذكية — يعرض كل الوحدات الـ 11 مع عدد البطاقات الحقيقي لكل وحدة.

import { useEffect, useMemo } from 'react';
import { Check, Layers, X } from 'lucide-react';
import { groupesUnitesParDomaine, toutesLesCartesBanque } from '../../utils/flashcardsBank';
import { nb } from '../../utils/dates';

interface Props {
  ouvert: boolean;
  night: boolean;
  /** قائمة فارغة = كل الوحدات */
  uniteIds: string[];
  uniteCouranteId: string;
  onFermer: () => void;
  onAppliquer: (nextUniteIds: string[]) => void;
}

export default function UnitPickerSheet({
  ouvert,
  night,
  uniteIds,
  uniteCouranteId,
  onFermer,
  onAppliquer,
}: Props) {
  const groupes = useMemo(() => groupesUnitesParDomaine(), []);
  const totalBanque = useMemo(() => toutesLesCartesBanque().length, []);

  useEffect(() => {
    if (!ouvert) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onFermer();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  const toutesSelectionnees = uniteIds.length === 0;
  const setSelection = useMemo(() => new Set(uniteIds), [uniteIds]);

  const totalSelectionne = useMemo(() => {
    if (toutesSelectionnees) return totalBanque;
    let sum = 0;
    for (const g of groupes) {
      for (const item of g.unites) {
        if (setSelection.has(item.unite.id)) sum += item.stats.total;
      }
    }
    return sum;
  }, [groupes, setSelection, totalBanque, toutesSelectionnees]);

  function toggleUnite(id: string) {
    if (toutesSelectionnees) {
      // الانتقال مباشرة إلى الوحدة المنقورة كاختيار مركّز
      onAppliquer([id]);
      return;
    }
    const next = new Set(uniteIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    // إن أصبحت فارغة أو شملت كل الوحدات نعود لوضع «كل الوحدات»
    const totalUnites = groupes.reduce((acc, g) => acc + g.unites.length, 0);
    if (next.size === 0 || next.size >= totalUnites) {
      onAppliquer([]);
    } else {
      onAppliquer([...next]);
    }
  }

  return (
    <>
      <div
        className={`fc-sheet-backdrop ${ouvert ? 'fc-sheet-open' : ''}`}
        onClick={onFermer}
        aria-hidden={!ouvert}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="fc-unit-sheet-title"
        aria-hidden={!ouvert}
        className={`fc-lesson-sheet fc-unit-sheet ${ouvert ? 'fc-sheet-open' : ''}`}
        data-night={night ? 'true' : 'false'}
      >
        <div className="mx-auto mt-2.5 h-1 w-11 shrink-0 rounded-full bg-[var(--fc-line)]" />

        <div className="flex items-center justify-between gap-3 border-b border-[var(--fc-line)] px-5 pb-3 pt-2">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold text-[var(--fc-mute)]">
              بنك البكالوريا · {nb(totalBanque)} بطاقة جاهزة
            </p>
            <h3 id="fc-unit-sheet-title" className="mt-0.5 truncate text-[15.5px] font-black text-[var(--fc-ink)]">
              اختر الوحدات للمراجعة
            </h3>
          </div>
          <button
            type="button"
            onClick={onFermer}
            aria-label="إغلاق قائمة الوحدات"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--fc-soft)] text-[var(--fc-mute)] transition-colors hover:text-[var(--fc-ink)]"
          >
            <X size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>

        {/* اختيارات سريعة */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--fc-line)] px-5 py-2.5">
          <button
            type="button"
            onClick={() => onAppliquer([])}
            aria-pressed={toutesSelectionnees}
            className={`fc-size-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition-colors ${
              toutesSelectionnees ? 'fc-filter-active' : ''
            }`}
          >
            <Layers size={13} strokeWidth={2.4} aria-hidden="true" />
            <span>كل الوحدات ({nb(totalBanque)})</span>
          </button>

          <button
            type="button"
            onClick={() => onAppliquer([uniteCouranteId])}
            aria-pressed={uniteIds.length === 1 && uniteIds[0] === uniteCouranteId}
            className={`fc-size-btn rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition-colors ${
              uniteIds.length === 1 && uniteIds[0] === uniteCouranteId ? 'fc-filter-active' : ''
            }`}
          >
            وحدتي الحالية فقط
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-5 pt-3.5">
          {groupes.map(({ domaine, unites }) => (
            <div key={domaine.id}>
              <p className="mb-2 text-[11.5px] font-black text-[var(--fc-mute)]">
                {domaine.titre}
              </p>
              <div className="space-y-2">
                {unites.map(({ unite, stats }) => {
                  const selected = toutesSelectionnees || setSelection.has(unite.id);
                  const explicitlyPicked = !toutesSelectionnees && setSelection.has(unite.id);
                  return (
                    <button
                      key={unite.id}
                      type="button"
                      onClick={() => toggleUnite(unite.id)}
                      aria-pressed={selected}
                      className={`fc-unit-opt flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-right transition-colors ${
                        explicitlyPicked ? 'fc-unit-opt-on' : ''
                      }`}
                    >
                      <span
                        className={`fc-unit-check flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                          selected ? 'fc-unit-check-on' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-black text-[var(--fc-ink)]">
                          الوحدة {nb(unite.numero)} · {unite.titre}
                        </p>
                        <p className="mt-0.5 text-[11px] font-bold text-[var(--fc-mute)]">
                          {nb(stats.rappel)} استرجاع · {nb(stats.preuve)} دليل · {nb(stats.piege)} فخّ
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-[var(--fc-paper)] px-2.5 py-1 text-[11.5px] font-black text-[var(--fc-ink)] tnum">
                        {nb(stats.total)} بطاقة
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--fc-line)] px-5 py-3">
          <button
            type="button"
            onClick={onFermer}
            className="fc-btn-known flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-[13.5px] font-black"
          >
            <span>
              تطبيق والبدء ({nb(totalSelectionne)} بطاقة متاحة)
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
