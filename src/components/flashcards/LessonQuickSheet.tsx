// درج قراءة الدرس السريع داخل شاشة البطاقات الذكية — يتيح مراجعة الفكرة دون مغادرة الجلسة، مع زر للانتقال للدرس الكامل.

import { useEffect } from 'react';
import { ficheRapidePourCarte } from '../../utils/flashcardsUI';

interface Props {
  lessonId: string | null;
  ouvert: boolean;
  night: boolean;
  onFermer: () => void;
  onOuvrirLeconComplete: (lessonId: string) => void;
}

export default function LessonQuickSheet({
  lessonId,
  ouvert,
  night,
  onFermer,
  onOuvrirLeconComplete,
}: Props) {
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

  const fiche = lessonId ? ficheRapidePourCarte(lessonId) : null;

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
        aria-labelledby="fc-sheet-title"
        aria-hidden={!ouvert}
        className={`fc-lesson-sheet ${ouvert ? 'fc-sheet-open' : ''}`}
        data-night={night ? 'true' : 'false'}
      >
        <div className="mx-auto mt-2.5 h-1 w-11 shrink-0 rounded-full bg-[var(--fc-line)]" />

        <div className="flex items-center justify-between gap-3 border-b border-[var(--fc-line)] px-5 pb-3 pt-2">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-[var(--fc-mute)]">
              {fiche?.uniteTitre ?? ''}
            </p>
            <h3 id="fc-sheet-title" className="mt-0.5 truncate text-[15px] font-black text-[var(--fc-ink)]">
              {fiche?.leconTitre ?? 'مقتطف الدرس'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFermer}
            aria-label="إغلاق درج الدرس"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--fc-soft)] text-[var(--fc-mute)] transition-colors hover:text-[var(--fc-ink)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
          {fiche && (
            <>
              <ul className="space-y-2.5 text-[13.5px] font-semibold leading-relaxed text-[var(--fc-back-ink)]">
                {fiche.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-2 w-2 shrink-0 rounded-full"
                      style={{ background: night ? '#ffc46b' : '#4e9c2e' }}
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {fiche.vocabulaire.length > 0 && (
                <div className="mt-4 text-[12px] font-bold text-[var(--fc-mute)]">
                  <span>المصطلحات المفتاحية: </span>
                  <span className="text-[var(--fc-ink)]">{fiche.vocabulaire.join(' · ')}</span>
                </div>
              )}

              <div className="fc-sheet-callout mt-4 rounded-2xl px-3.5 py-2.5 text-[12.5px] font-extrabold leading-relaxed">
                {fiche.callout}
              </div>

              {lessonId && (
                <button
                  type="button"
                  onClick={() => {
                    onFermer();
                    onOuvrirLeconComplete(lessonId);
                  }}
                  className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--fc-primary)] px-4 py-2.5 text-[13.5px] font-extrabold text-white transition-transform active:scale-[0.98]"
                >
                  <span>فتح صفحة الدرس الكاملة</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
}
