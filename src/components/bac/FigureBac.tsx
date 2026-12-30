import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveBacFigureSrc, resolveBacFigureSrcAsync, type BacFigureEntry } from '../../utils/bacFigures';
import { getPackMetaForEntry } from '../../config/bacPacks';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { ScientificText } from '../BdiLtr';

interface Props {
  figure: BacFigureEntry;
  className?: string;
  onDemanderPack?: (packId: string) => void;
}

const ZOOMS = [1, 1.5, 2, 2.5] as const;

export default function FigureBac({ figure, className = '', onDemanderPack }: Props) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoom, setZoom] = useState<number>(1);
  const [erreur, setErreur] = useState(false);
  const [src, setSrc] = useState<string | null>(() => figure.storage === 'bundled' ? resolveBacFigureSrc(figure) : null);
  const [packManquant, setPackManquant] = useState(false);

  useEffect(() => {
    let alive = true;
    setErreur(false);
    if (figure.storage === 'bundled') {
      setSrc(resolveBacFigureSrc(figure));
      setPackManquant(false);
      return;
    }
    setSrc(null);
    setPackManquant(false);
    void resolveBacFigureSrcAsync(figure).then((r) => {
      if (!alive) return;
      if (r) { setSrc(r); setPackManquant(false); }
      else { setSrc(null); setPackManquant(true); }
    });
    return () => { alive = false; };
  }, [figure]);

  const fermer = useCallback(() => { setZoomOpen(false); setZoom(1); }, []);
  useOverlayBackGuard(zoomOpen, fermer);
  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') fermer(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen, fermer]);

  if (erreur) return null;

  if (packManquant) {
    const pack = getPackMetaForEntry(figure.filiere, figure.annee);
    return (
      <figure className={`w-full max-w-full ${className}`} data-testid="figurebac-pack-missing" dir="rtl">
        <div className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-bold text-[var(--studio-ink)]">
          <p>{figure.labelAr}</p>
          <p className="mt-1 text-[11px] text-[var(--studio-ink-muted)]">هذه الوثيقة ضمن حزمة أرشيف بدون إنترنت.</p>
          {pack && onDemanderPack && (
            <button type="button" data-testid="figurebac-download-pack-btn" onClick={() => onDemanderPack(pack.id)} className="mt-2 min-h-[40px] rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 text-[11px] font-extrabold">
              حمّل حزمة {pack.years[0]}–{pack.years[1]} لعرض الوثائق بدون إنترنت
            </button>
          )}
        </div>
      </figure>
    );
  }

  if (!src) return <div className="h-24 w-full animate-pulse rounded-xl bg-[var(--studio-surface-muted)]" aria-hidden="true" />;

  const modale = zoomOpen ? (
    <div className="fixed inset-0 z-[var(--z-toast)] flex flex-col bg-black/75 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label={figure.labelAr} dir="rtl" data-testid="figurebac-zoom-modal" onClick={(e) => { if (e.target === e.currentTarget) fermer(); }}>
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2 dark:border-[#1F4A3D] dark:bg-[#0D211B]">
        <p className="truncate text-xs font-bold text-[var(--studio-ink)]"><ScientificText text={figure.labelAr} /></p>
        <div className="flex items-center gap-1.5">
          <button type="button" data-testid="figurebac-zoom-out" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">-</button>
          <button type="button" data-testid="figurebac-zoom-reset" onClick={() => setZoom(1)} className="min-h-[40px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 text-[11px] font-bold text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">إعادة الضبط</button>
          <button type="button" data-testid="figurebac-zoom-in" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.5).toFixed(1)))} className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">+</button>
          <button type="button" data-testid="figurebac-zoom-close" onClick={fermer} className="min-h-[40px] rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 text-[11px] font-bold text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">إغلاق ✕</button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-auto p-3" data-testid="figurebac-zoom-pan">
        <div className="mx-auto w-fit min-w-full">
          <div className="mx-auto w-fit rounded-xl border border-[var(--studio-border)] bg-[#F7F9F8] p-2 dark:border-emerald-800/60 dark:bg-[#E4ECE7]" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <img src={src} alt={figure.labelAr} className="block h-auto max-w-[min(94vw,980px)] object-contain dark:brightness-[0.90] dark:contrast-[1.04]" style={{ width: Math.max(320, Math.round((figure.width || 800) * Math.min(1, 900 / Math.max(1, figure.width || 800)))) }} draggable={false} />
          </div>
          <div className="h-16" />
        </div>
      </div>
      <div className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2 text-center text-[11px] font-bold text-[var(--studio-ink-muted)] dark:border-[#1F4A3D] dark:bg-[#0D211B]">
        {ZOOMS.map((z) => (
          <button key={z} type="button" onClick={() => setZoom(z)} className={`mx-1 min-h-[36px] rounded-md px-2 ${zoom === z ? 'bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'text-[var(--studio-ink-muted)]'}`}>{z}x</button>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <figure className={`w-full max-w-full ${className}`} data-testid="figurebac-card" dir="rtl">
      <button type="button" onClick={() => setZoomOpen(true)} className="block w-full max-w-full rounded-xl border border-[var(--studio-border)] bg-[#F7F9F8] p-2 shadow-sm dark:border-emerald-800/60 dark:bg-[#E4ECE7]" aria-label={`تكبير ${figure.labelAr}`} data-testid="figurebac-open">
        <img src={src} alt={figure.labelAr} loading="lazy" decoding="async" onError={() => setErreur(true)} className="block h-auto w-full max-w-full rounded-lg object-contain dark:brightness-[0.90] dark:contrast-[1.04]" />
      </button>
      <figcaption className="mt-2 flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span className="min-w-0 truncate"><ScientificText text={figure.labelAr} /></span>
        <button type="button" data-testid="figurebac-zoom-btn" onClick={() => setZoomOpen(true)} className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 text-[11px] font-extrabold text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">تكبير 🔍</button>
      </figcaption>
      {zoomOpen && typeof document !== 'undefined' ? createPortal(modale, document.body) : zoomOpen ? modale : null}
    </figure>
  );
}
