// المحطّة 04 — بوصلة التمرين في نقرتين (GPS ورقة الامتحان):
// أداة يومية تعمل مع أي تمرين ورقي (فرض، سلسلة، حوليات) أو داخل التطبيق:
// نقرة 1: الفعل الأدائي · نقرة 2: نوع الوثيقة ← بطاقة المعركة (<= 50 كلمة) + قائمة تفاعلية + جسر الباك.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GPS_DOCUMENTS,
  GPS_VERBES,
  construireCarteGps,
  gpsDocEstValidePourVerbe,
  type GpsDocId,
  type GpsVerbeId,
} from '../../data/methodologie/academie8Min';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { enregistrerUtilisationGps } from '../../utils/methodoStore';
import { sonClic, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

export default function GpsCopieSheet({
  ouvert,
  onFermer,
  onOuvrirSujetBacCible,
}: Props) {
  const [verbeId, setVerbeId] = useState<GpsVerbeId>('hallil');
  const [docId, setDocId] = useState<GpsDocId>('courbe');
  const [coches, setCoches] = useState<Record<string, boolean>>({});

  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const carte = construireCarteGps(verbeId, docId);

  function choisirVerbe(id: GpsVerbeId) {
    sonClic();
    setVerbeId(id);
    if (!gpsDocEstValidePourVerbe(id, docId)) {
      setDocId(id === 'sadiq' ? 'deux_figures' : 'courbe');
    }
    setCoches({});
    enregistrerUtilisationGps();
  }

  function choisirDoc(id: GpsDocId) {
    if (!gpsDocEstValidePourVerbe(verbeId, id)) return;
    sonClic();
    setDocId(id);
    setCoches({});
    enregistrerUtilisationGps();
  }

  function basculerCoche(stepId: string) {
    setCoches((prev) => {
      const next = !prev[stepId];
      if (next) sonJuste();
      else sonClic();
      return { ...prev, [stepId]: next };
    });
  }

  const sheet = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="خطّة تمريني في نقرتين"
      data-testid="gps-copie-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        {/* ترويسة مضغوطة */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
              خطّة تمريني في نقرتين
            </h2>
            <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
              تعمل مع ورقتك الآن في الفرض أو السلسلة.
            </p>
          </div>
          <button
            type="button"
            data-testid="gps-close-btn"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق بوصلة التمرين"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 pb-10">
          {/* النقرة 1 — الفعل في السؤال */}
          <section className="space-y-2" aria-label="الفعل في السؤال">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              1. الفعل في السؤال:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_VERBES.map((v) => {
                const actif = v.id === verbeId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`gps-verbe-${v.id}`}
                    aria-pressed={actif}
                    onClick={() => choisirVerbe(v.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition active:scale-[0.97] ${
                      actif
                        ? 'border-[#0f6b4e] bg-[#0f6b4e] text-[#f3f6f4]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النقرة 2 — نوع الوثيقة */}
          <section className="space-y-2" aria-label="نوع الوثيقة في التمرين">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              2. نوع الوثيقة:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_DOCUMENTS.map((d) => {
                const actif = d.id === docId;
                const desactive = !gpsDocEstValidePourVerbe(verbeId, d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    data-testid={`gps-doc-${d.id}`}
                    aria-pressed={actif}
                    disabled={desactive}
                    aria-disabled={desactive}
                    title={desactive ? 'هذا الفعل يتطلّب وثيقة' : undefined}
                    onClick={() => choisirDoc(d.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition ${
                      desactive
                        ? 'cursor-not-allowed border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-45'
                        : actif
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)] active:scale-[0.97]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)] active:scale-[0.97]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النتيجة الفورية — بطاقة المعركة (<= 50 كلمة) */}
          <section
            data-testid="gps-battle-card"
            aria-label="بطاقة المعركة"
            className="studio-card space-y-3 p-4 pb-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                بطاقة المعركة
              </span>
              <span
                data-testid="gps-pocket-badge"
                className="text-xs font-black text-[var(--studio-emerald)]"
              >
                جيب: {carte.pocheLabel}
              </span>
            </div>

            {/* قائمة خطوات الورقة القابلة للتأشير */}
            <div className="space-y-2" role="group" aria-label="خطوات الورقة">
              {carte.checklist.map((step, idx) => {
                const coche = Boolean(coches[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="checkbox"
                    aria-checked={coche}
                    data-testid={`gps-check-${idx}`}
                    onClick={() => basculerCoche(step.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                      coche
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${
                          coche
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        }`}
                      >
                        {coche ? '✓' : ''}
                      </span>
                      <span className={coche ? 'line-through opacity-80' : ''}>
                        {step.texte}
                      </span>
                    </span>
                    <span className="tnum shrink-0 text-[11px] font-black text-[var(--studio-brass)]">
                      <BdiLtr>{step.points}</BdiLtr>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* صيغة البداية المخصّصة */}
            <div
              data-testid="gps-starter-phrase"
              className="rounded-xl border border-emerald-500/25 bg-[var(--studio-emerald-soft)] p-3 text-xs leading-relaxed text-[var(--studio-ink)]"
            >
              <p className="text-[11px] font-black text-[var(--studio-emerald)]">صيغة البداية:</p>
              <p className="mt-1 font-bold">
                <ScientificText text={carte.phraseDemarrage} />
              </p>
            </div>

            {/* الفخّ رقم 1 بالأحمر */}
            <div
              data-testid="gps-red-trap"
              className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] p-3 text-xs font-extrabold leading-relaxed text-[var(--studio-danger-ink)]"
            >
              ✕ <ScientificText text={carte.piegeRouge} />
            </div>

            {/* زرّ الجسر المباشر إلى باك حقيقي */}
            {onOuvrirSujetBacCible && (
              <button
                type="button"
                data-testid="gps-bac-bridge-btn"
                onClick={() => {
                  sonClic();
                  onFermer();
                  onOuvrirSujetBacCible(carte.cibleBac.sujetId, carte.cibleBac.exoNum);
                }}
                className="studio-cta-primary w-full px-4 text-xs sm:text-sm"
              >
                <span>تدرّب على هذه الحالة في باك حقيقي</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheet, document.body) : sheet;
}
