import { useState, type ReactNode } from 'react';
import { BdiLtr } from '../BdiLtr';
import CarnetPocheMethodo from './CarnetPocheMethodo';
import GpsCopieSheet from './GpsCopieSheet';

export function EnTeteStation({ actuel, total }: { nbDefis: number; actuel: number; total: number; dureeEstimee?: string }) {
  return (
    <div data-testid="methodo-station-header">
      <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        <span>
          التحدّي <BdiLtr>{actuel}</BdiLtr> من <BdiLtr>{total}</BdiLtr>
        </span>
      </div>
    </div>
  );
}

/**
 * Unique bouton d'aide des 4 stations : regroupe GPS + carnet + rappel de règle
 * dans un mini-tiroir. Ne casse jamais l'état du défi (fermeture sans perte).
 */
export function BoutonAideStation({
  onOuvrirGps,
  onOuvrirCarnet,
  onRappelRegle,
}: {
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  onRappelRegle?: () => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [gpsOuvert, setGpsOuvert] = useState(false);
  const [carnetOuvert, setCarnetOuvert] = useState(false);
  const handleGps = () => {
    setOuvert(false);
    if (onOuvrirGps) onOuvrirGps();
    else setGpsOuvert(true);
  };
  const handleCarnet = () => {
    setOuvert(false);
    if (onOuvrirCarnet) onOuvrirCarnet();
    else setCarnetOuvert(true);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        data-testid="methodo-aide-btn"
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        className="studio-btn-quiet inline-flex min-h-[40px] shrink-0 items-center px-3 text-[11px]"
      >
        مساعدة
      </button>
      {ouvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[var(--z-toast)] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="مساعدة"
          dir="rtl"
          data-testid="methodo-aide-sheet"
          onClick={(e) => { if (e.target === e.currentTarget) setOuvert(false); }}
        >
          <div className="studio-card w-full max-w-md space-y-2 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">مساعدة</p>
              <button type="button" onClick={() => setOuvert(false)} aria-label="إغلاق" className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]">×</button>
            </div>
            <button type="button" onClick={handleGps} data-testid="methodo-aide-gps-btn" className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs">
              <span>بوصلة الورقة</span><span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={handleCarnet} data-testid="methodo-aide-carnet-btn" className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs">
              <span>كراس الجيب (26)</span><span aria-hidden="true">←</span>
            </button>
            {onRappelRegle && (
              <button
                type="button"
                data-testid="methodo-aide-rappel-btn"
                onClick={() => { setOuvert(false); onRappelRegle(); }}
                className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs"
              >
                <span>تذكير بالقاعدة</span><span aria-hidden="true">←</span>
              </button>
            )}
          </div>
        </div>
      )}
      <GpsCopieSheet ouvert={gpsOuvert} onFermer={() => setGpsOuvert(false)} />
      <CarnetPocheMethodo ouvert={carnetOuvert} onFermer={() => setCarnetOuvert(false)} />
    </>
  );
}

export function BandeauInstruction({ texte }: { texte: string }) {
  return (
    <p
      data-testid="methodo-instruction-banner"
      className="px-1 text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]"
    >
      {texte}
    </p>
  );
}

export function IndiceDefi1({ visible: _visible, texte: _texte }: { visible: boolean; texte: string }) {
  return null;
}

export function EncartAmbreRevanche({
  texte,
  onCompris,
  testId = 'methodo-feedback-ambre',
}: {
  texte: string;
  onCompris?: () => void;
  testId?: string;
}) {
  return (
    <div
      role="alert"
      data-testid={testId}
      className="space-y-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
    >
      <p className="font-black">قريب! هذا الفخّ يطيّح أغلب التلاميذ في الباك</p>
      <p>{texte}</p>
      {onCompris && (
        <button
          type="button"
          onClick={onCompris}
          data-testid={`${testId}-compris-btn`}
          className="studio-cta-secondary inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs"
        >
          <span>فهمت — خلّيها لجولة الثأر</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}

export function BandeauRevanche({ restants }: { restants: number }) {
  return (
    <div
      data-testid="methodo-revanche-banner"
      className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-center text-xs font-extrabold text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
    >
      🔥 جولة الثأر — صحّح اللي غلبوك{' '}
      {restants > 0 && (
        <span className="opacity-80">
          (<BdiLtr>{restants}</BdiLtr>)
        </span>
      )}
    </div>
  );
}

export function EcranZeroMethode({
  titre,
  lignes,
  exemple,
  onStart,
  testId = 'methodo-ecran-zero',
}: {
  titre: string;
  lignes: readonly string[];
  exemple?: string;
  onStart: () => void;
  testId?: string;
}) {
  return (
    <div data-testid={testId} className="studio-card studio-enter space-y-3 p-5">
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
      <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">{titre}</h2>
      <ul className="space-y-1.5">
        {lignes.slice(0, 3).map((l, i) => (
          <li key={i} className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            {l}
          </li>
        ))}
      </ul>
      {exemple && (
        <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
          مثال محلول: {exemple}
        </p>
      )}
      <button type="button" onClick={onStart} data-testid={`${testId}-start-btn`} className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
        <span>ابدأ (3 تحدّيات)</span>
        <span aria-hidden="true">←</span>
      </button>
    </div>
  );
}

export function BoutonsOutilsStation({ onOuvrirGps, onOuvrirCarnet }: { onOuvrirGps?: () => void; onOuvrirCarnet?: () => void }) {
  if (!onOuvrirGps && !onOuvrirCarnet) return null;
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      {onOuvrirGps && (
        <button type="button" onClick={onOuvrirGps} data-testid="methodo-outil-gps-btn" className="studio-btn-quiet min-h-[44px] px-2.5 text-[11px]">
          بوصلة الورقة
        </button>
      )}
      {onOuvrirCarnet && (
        <button type="button" onClick={onOuvrirCarnet} data-testid="methodo-outil-carnet-btn" className="studio-btn-quiet min-h-[44px] px-2.5 text-[11px]">
          كراس الجيب (26)
        </button>
      )}
    </span>
  );
}

export function BoutonRappelRegle({ onClick }: { onClick: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [gpsOuvert, setGpsOuvert] = useState(false);
  const [carnetOuvert, setCarnetOuvert] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        data-testid="methodo-rappel-regle-btn"
        className="studio-btn-quiet min-h-[44px] px-3 text-[11px]"
      >
        تذكير بالقاعدة
      </button>
      {ouvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[var(--z-toast)] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تذكير بالقاعدة"
          dir="rtl"
          data-testid="methodo-rappel-modal"
          onClick={(e) => { if (e.target === e.currentTarget) setOuvert(false); }}
        >
          <div className="studio-card w-full max-w-md space-y-3 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">تذكير بالقاعدة</p>
              <button type="button" onClick={() => setOuvert(false)} aria-label="إغلاق" className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]">×</button>
            </div>
            <button
              type="button"
              data-testid="methodo-rappel-regle-go-btn"
              onClick={() => { setOuvert(false); onClick(); }}
              className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs"
            >
              <span>عرض بطاقة الطريقة من جديد</span>
              <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
            <div className="grid grid-cols-2 gap-2" data-testid="methodo-rappel-outils-row">
              <button
                type="button"
                data-testid="methodo-rappel-gps-btn"
                onClick={() => { setOuvert(false); setGpsOuvert(true); }}
                className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold"
              >
                بوصلة الورقة · 35
              </button>
              <button
                type="button"
                data-testid="methodo-rappel-carnet-btn"
                onClick={() => { setOuvert(false); setCarnetOuvert(true); }}
                className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold"
              >
                قاموس الأفعال · 26
              </button>
            </div>
          </div>
        </div>
      )}
      <GpsCopieSheet ouvert={gpsOuvert} onFermer={() => setGpsOuvert(false)} />
      <CarnetPocheMethodo ouvert={carnetOuvert} onFermer={() => setCarnetOuvert(false)} />
    </>
  );
}

export function CarteTransfert({
  copie,
  regleOr,
  titre = '✍️ هكذا تكتبها في ورقة الباك',
  action,
}: {
  copie: string;
  regleOr?: string;
  titre?: string;
  action?: ReactNode;
}) {
  return (
    <section
      data-testid="methodo-transfert-card"
      className="space-y-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
    >
      <p className="font-black text-[var(--studio-success-ink)]">{titre}</p>
      <p>{copie}</p>
      {regleOr && (
        <p>
          <span className="font-black text-[var(--studio-success-ink)]">القاعدة الذهبية:</span> {regleOr}
        </p>
      )}
      {action}
    </section>
  );
}
