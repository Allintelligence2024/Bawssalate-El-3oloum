// src/components/masari/LessonCardModal.tsx
// بطاقة المحطة (Bottom Sheet على الهاتف / Dialog مركزي على الحاسوب):
//   - تعرض وضع المحطة الحقيقي (جاهزة / جاري الإنجاز / حيّة / باك ذهبي) وأولويتها للباك
//   - تفتح الدرس الحقيقي أو «جسر الوحدة» مباشرة
//   - عند إتمام الدرس (حيّة)، تتيح «تحدي الباك السريع» من بنك QCM_LECONS لترقيتها إلى التاج الذهبي

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { UNITE_PAR_ID, titreItem, type ItemChemin } from '../../data/programme';
import {
  MASARI_UNITES,
  obtenirQuizOr,
  type NodeVisualState,
} from '../../data/masariReels';
import { prioriteLecon } from '../../data/priorites';
import type { ProgressionLecon } from '../../types';
import { nb } from '../../utils/dates';
import { sonApplaudissement, sonClic, sonFaux } from '../../utils/son';
import BoutonMoustakchif from '../BoutonMoustakchif';
import RappelBadge from '../RappelBadge';

interface Props {
  item: ItemChemin;
  uniteId: string;
  state: NodeVisualState;
  enCours: boolean;
  progression?: ProgressionLecon;
  onFermer: () => void;
  onOuvrirLecon: (item: ItemChemin) => void;
  onOuvrirJalon: (uniteId: string) => void;
  onGagnerOr: (cle: string, origin?: { x: number; y: number }) => void;
  cle: string;
}

export default function LessonCardModal({
  item,
  uniteId,
  state,
  enCours,
  progression,
  onFermer,
  onOuvrirLecon,
  onOuvrirJalon,
  onGagnerOr,
  cle,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const unite = UNITE_PAR_ID[uniteId];
  const uniteMeta = MASARI_UNITES[uniteId];
  const estJalon = item.type === 'jalon';
  const estPrio = item.type === 'lecon' && prioriteLecon(item.id) === 1;
  const quiz = obtenirQuizOr(item);

  const [modeQuiz, setModeQuiz] = useState(false);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [reussi, setReussi] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onFermer]);

  function lancerActionPrincipale() {
    sonClic();
    onFermer();
    if (estJalon) {
      onOuvrirJalon(uniteId);
    } else {
      onOuvrirLecon(item);
    }
  }

  function choisirOption(idx: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (reussi) return;
    if (idx === quiz.correctIndex) {
      const rect = e.currentTarget.getBoundingClientRect();
      setReussi(true);
      setWrongIdx(null);
      sonApplaudissement();
      onGagnerOr(cle, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
      window.setTimeout(() => {
        onFermer();
      }, 650);
    } else {
      sonFaux();
      setWrongIdx(idx);
      setHintVisible(true);
      window.setTimeout(() => setWrongIdx(null), 420);
    }
  }

  const badgeStatut =
    state === 'golden' ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--studio-brass)]">
        <span aria-hidden="true">👑</span>
        <span>باك ذهبي مكتمل</span>
      </span>
    ) : state === 'alive' ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-2.5 py-0.5 text-[11px] font-black text-[var(--studio-success-ink)]">
        <span aria-hidden="true">✓</span>
        <span>محطة حيّة ومكتملة</span>
      </span>
    ) : enCours ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--studio-brass)]">
        <span>جاري الإنجاز</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        <span>{estJalon ? 'جسر التتويج' : 'جاهزة للإحياء'}</span>
      </span>
    );

  const modalContent = (
    <div
      dir="rtl"
      className="studio-modal-backdrop fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="masari-card-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className="my-auto w-full max-w-[440px] overflow-hidden rounded-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] shadow-2xl">
        {/* Banner Header */}
        <div
          className="relative px-4 pb-4 pt-4 text-white"
          style={{ background: uniteMeta?.bannerBg ?? 'var(--studio-hero-bg)' }}
        >
          <button
            type="button"
            onClick={onFermer}
            aria-label="إغلاق بطاقة الدرس"
            className="absolute left-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-full bg-white/18 text-sm font-black text-white transition-colors hover:bg-white/28"
          >
            ✕
          </button>
          <p className="pl-11 text-[11px] font-extrabold text-white/85">
            الوحدة {nb(unite?.numero ?? 1)} · {unite?.titre}
          </p>
          <h3 id="masari-card-title" className="mt-1 pl-10 text-lg font-black leading-snug text-white">
            {titreItem(item)}
          </h3>
        </div>

        {/* Body */}
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {badgeStatut}
              {!estJalon && <RappelBadge progression={progression} />}
            </div>
            {estPrio && (
              <span className="rounded-full border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--studio-brass)]">
                مهم للباك · أولوية عالية
              </span>
            )}
          </div>

          {!modeQuiz ? (
            <>
              {state === 'dead' && (
                <div className="space-y-3">
                  <p className="text-[13px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                    {estJalon
                      ? 'اربط كل معارف هذه الوحدة وأجب عن سؤالها المركزي وتجنّب فخاخها الرسمية في جسر الوحدة.'
                      : 'أكمل هذا الدرس التفاعلي لإحياء المحطة وتلوين مجسّم الوحدة ثلاثي الأبعاد.'}
                  </p>
                  <button
                    type="button"
                    onClick={lancerActionPrincipale}
                    className="masari-btn-3d-emerald w-full rounded-2xl py-3 text-[14px] font-black"
                  >
                    {estJalon
                      ? 'ابدأ جسر الوحدة'
                      : enCours
                        ? 'تابع الدرس من حيث توقّفت'
                        : 'ابدأ الدرس الآن'}
                  </button>
                </div>
              )}

              {state === 'alive' && (
                <div className="space-y-3">
                  <p className="text-[13px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                    أحسنت! هذه المحطة <strong className="text-[var(--studio-emerald)]">حيّة ومكتملة</strong>. هل أنت مستعد لترقيتها إلى{' '}
                    <strong className="text-[var(--studio-brass)]">التاج الذهبي للبكالوريا</strong> عبر سؤال تركيبي سريع؟
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setModeQuiz(true);
                      }}
                      className="masari-btn-3d-gold w-full rounded-2xl py-3 text-[14px] font-black"
                    >
                      تحدي الباك السريع 🏆 (تتويج ذهبي)
                    </button>
                    <button
                      type="button"
                      onClick={lancerActionPrincipale}
                      className="studio-btn-quiet min-h-11 w-full rounded-2xl px-4 py-2.5 text-[13px] font-extrabold"
                    >
                      {estJalon ? 'مراجعة جسر الوحدة' : 'مراجعة الدرس الكامل'}
                    </button>
                  </div>
                </div>
              )}

              {state === 'golden' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3.5 text-center">
                    <div className="text-2xl" aria-hidden="true">
                      👑
                    </div>
                    <p className="mt-1 text-[13.5px] font-black text-[var(--studio-brass)]">
                      تم إتقان محطة البكالوريا بالذهب!
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold text-[var(--studio-ink-muted)]">
                      رصيدك في هذا المحور ثابت وجاهز لامتحان علوم الطبيعة والحياة.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={lancerActionPrincipale}
                      className="studio-btn-quiet min-h-11 w-full rounded-2xl px-4 py-2.5 text-[13px] font-extrabold"
                    >
                      {estJalon ? 'فتح جسر الوحدة للمراجعة' : 'مراجعة الدرس الكامل'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setModeQuiz(true);
                      }}
                      className="min-h-10 w-full rounded-xl text-[12px] font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                    >
                      إعادة اختبار سؤال الباك السريع
                    </button>
                  </div>
                </div>
              )}

              {!estJalon && (
                <div className="border-t border-[var(--studio-border)] pt-3">
                  <BoutonMoustakchif
                    question={`اشرح لي درس ${titreItem(item)}`}
                    origine={item.id}
                    libelle="اسأل المستكشف عن هذا الدرس"
                    className="w-full"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3.5">
                <p className="text-[11px] font-black text-[var(--studio-brass)]">
                  تحدي الباك السريع · سؤال تركيبي
                </p>
                <p className="mt-1 text-[13.5px] font-extrabold leading-relaxed text-[var(--studio-ink)]">
                  {quiz.question}
                </p>
              </div>

              <div className="space-y-2">
                {quiz.options.map((opt, idx) => {
                  const isCorrectShown = reussi && idx === quiz.correctIndex;
                  const isWrongShake = wrongIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={reussi}
                      onClick={(e) => choisirOption(idx, e)}
                      className={`w-full rounded-2xl border px-3.5 py-2.5 text-right text-[13px] font-bold leading-snug transition-all ${
                        isCorrectShown
                          ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)] font-black'
                          : isWrongShake
                            ? 'masari-shake border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                            : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)] hover:bg-[var(--studio-emerald-soft)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {hintVisible && !reussi && (
                <div className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-2 text-[12px] font-bold leading-relaxed text-[var(--studio-ink)]">
                  تلميح علمي: {quiz.explication}
                </div>
              )}

              {reussi && (
                <div className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-[12px] font-black text-[var(--studio-success-ink)]">
                  ✓ إجابة دقيقة! تم تتويج المحطة بالتاج الذهبي للبكالوريا.
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setModeQuiz(false);
                  setHintVisible(false);
                }}
                className="w-full py-1.5 text-[12px] font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                رجوع إلى تفاصيل المحطة
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
