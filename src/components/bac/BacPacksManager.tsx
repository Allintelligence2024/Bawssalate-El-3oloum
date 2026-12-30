import { useEffect, useState } from 'react';
import { BAC_PACKS, type BacPackMeta } from '../../config/bacPacks';
import type { FiliereBac } from '../../utils/bacFigures';
import { getInstalledPack, installPack, isOnline, removePack } from '../../utils/bacPackStorage';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  filiere: FiliereBac;
}

type Status = { state: 'idle' | 'downloading' | 'installed' | 'error'; pct?: number; message?: string };

export default function BacPacksManager({ ouvert, onFermer, filiere }: Props) {
  const [tab, setTab] = useState<FiliereBac>(filiere);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  useEffect(() => { if (ouvert) setTab(filiere); }, [ouvert, filiere]);
  useEffect(() => {
    if (!ouvert) return;
    void (async () => {
      const next: Record<string, Status> = {};
      for (const p of BAC_PACKS) {
        const inst = await getInstalledPack(p.id);
        next[p.id] = inst ? { state: 'installed' } : { state: 'idle' };
      }
      setStatuses(next);
    })();
  }, [ouvert]);

  if (!ouvert) return null;
  const packs = BAC_PACKS.filter((p) => p.filiere === tab);

  async function onInstall(p: BacPackMeta) {
    if (!isOnline()) { setStatuses((s) => ({ ...s, [p.id]: { state: 'error', message: 'اتّصل بالإنترنت (Wi-Fi مفضّل) لتحميل الحزمة مرّة واحدة، ثمّ استعملها بدون إنترنت' } })); return; }
    const ctrl = new AbortController();
    setStatuses((s) => ({ ...s, [p.id]: { state: 'downloading', pct: 0 } }));
    try {
      await installPack(p, { signal: ctrl.signal, onProgress: (pct) => setStatuses((s) => ({ ...s, [p.id]: { state: 'downloading', pct } })) });
      setStatuses((s) => ({ ...s, [p.id]: { state: 'installed' } }));
    } catch (e) {
      setStatuses((s) => ({ ...s, [p.id]: { state: 'error', message: e instanceof Error ? e.message : 'حدث خطأ.' } }));
    }
  }

  async function onRemove(p: BacPackMeta) {
    await removePack(p.id);
    setStatuses((s) => ({ ...s, [p.id]: { state: 'idle' } }));
  }

  return (
    <div className="studio-modal-backdrop fixed inset-0 z-[var(--z-toast)] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" dir="rtl" data-testid="bac-packs-manager" onClick={(e) => { if (e.target === e.currentTarget) onFermer(); }}>
      <div className="studio-card w-full max-w-md space-y-3 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
          <p className="text-sm font-black text-[var(--studio-ink)]">أرشيف 2013–2022 (بدون إنترنت)</p>
          <button type="button" onClick={onFermer} aria-label="إغلاق" className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black">×</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" data-testid="bac-packs-tab-se" onClick={() => setTab('se')} className={`min-h-[40px] rounded-xl border px-2 text-xs font-black ${tab==='se'?'border-emerald-500/50 bg-[var(--studio-emerald-soft)]':'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]'}`}>علوم تجريبية</button>
          <button type="button" data-testid="bac-packs-tab-m" onClick={() => setTab('m')} className={`min-h-[40px] rounded-xl border px-2 text-xs font-black ${tab==='m'?'border-emerald-500/50 bg-[var(--studio-emerald-soft)]':'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]'}`}>رياضيات</button>
        </div>
        {packs.map((p) => {
          const st = statuses[p.id] ?? { state: 'idle' as const };
          const unavailable = p.figureCount === 0 || !p.sha256;
          return (
            <div key={p.id} data-testid={`bac-pack-card-${p.id}`} className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3 text-xs">
              <p className="font-black text-[var(--studio-ink)]">{p.titleAr}</p>
              <p className="mt-1 text-[11px] text-[var(--studio-ink-muted)]">{p.figureCount > 0 ? `${p.figureCount} وثيقة · ${(p.sizeBytes/1024/1024).toFixed(1)} Mo` : 'الحجم سيظهر بعد تجهيز الحزمة'}</p>
              {p.noteAr && <p className="mt-1 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200">{p.noteAr}</p>}
              {st.state === 'installed' ? (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">جاهز بدون إنترنت ✓</span>
                  <button type="button" data-testid={`bac-pack-remove-${p.id}`} onClick={() => void onRemove(p)} className="min-h-[36px] rounded-lg border border-[var(--studio-border)] px-2 text-[11px] font-bold">حذف لتحرير المساحة</button>
                </div>
              ) : st.state === 'downloading' ? (
                <div className="mt-2 space-y-1">
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--studio-surface-muted)]"><div className="h-full bg-[var(--studio-emerald)]" style={{ width: `${st.pct ?? 0}%` }} /></div>
                  <p className="text-[11px] font-bold">{st.pct ?? 0}%</p>
                </div>
              ) : (
                <button type="button" data-testid={`bac-pack-install-${p.id}`} disabled={unavailable} onClick={() => void onInstall(p)} className="studio-btn-quiet mt-2 min-h-[40px] w-full px-3 text-[11px] font-extrabold disabled:opacity-50">
                  {unavailable ? 'قريبًا' : `تحميل للاستعمال بدون إنترنت (${p.sizeBytes > 0 ? (p.sizeBytes/1024/1024).toFixed(1)+' Mo' : '—'})`}
                </button>
              )}
              {st.state === 'error' && <p className="mt-2 text-[11px] font-semibold text-amber-800 dark:text-amber-200">{st.message}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
