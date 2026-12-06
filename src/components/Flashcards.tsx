// البطاقات الذكية — النسخة الهجينة المُحسّنة + بنك شامل (+1100 بطاقة موزّعة على كل الوحدات الـ 11) + القبطان مفتاح المفرّغ بدون خلفية + وضع المخيّم الليلي + اختيار الوحدات وحجم الجلسة.

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  Flame,
  Layers,
  Leaf,
  MoonStar,
  RotateCcw,
  Search,
  Shuffle,
  Sun,
  TriangleAlert,
} from 'lucide-react';
import type { Etat } from '../types';
import { titreLecon, UNITE_PAR_ID } from '../data/programme';
import {
  repondreCarte,
  type EtatCarte,
  type TypeCarte,
} from '../utils/flashcards';
import {
  calculerStadeArbre,
  CAPTAIN_MIFTAH_SRC,
  libelleBoiteLeitner,
  META_TYPE_CARTE,
  STADES_ARBRE,
  type FiltreTypeCarte,
} from '../utils/flashcardsUI';
import {
  construireSessionBanque,
  toutesLesCartesBanque,
  uniteDeCarteBanque,
  type CarteBanque,
  type TailleSessionBanque,
} from '../utils/flashcardsBank';
import { joursNb, nb } from '../utils/dates';
import { joursConsecutifs } from '../utils/xp';
import CampfireNightScene from './flashcards/CampfireNightScene';
import GrowingTreeSvg from './flashcards/GrowingTreeSvg';
import LessonQuickSheet from './flashcards/LessonQuickSheet';
import UnitPickerSheet from './flashcards/UnitPickerSheet';

interface Props {
  etat: Etat;
  onReponse: (carteId: string, etatCarte: EtatCarte) => void;
  onOuvrirLecon: (lessonId: string) => void;
  onFermer: () => void;
}

interface BurstParticle {
  id: number;
  dx: string;
  dy: string;
  rot: string;
  dur: string;
  delay: string;
  isNight: boolean;
}

const FILTRES: { id: FiltreTypeCarte; label: string }[] = [
  { id: 'tous', label: 'الكل' },
  { id: 'preuve', label: 'دليل' },
  { id: 'rappel', label: 'استرجاع' },
  { id: 'piege', label: 'فخّ' },
];

const TAILLES: { id: TailleSessionBanque; label: string }[] = [
  { id: 12, label: '12' },
  { id: 25, label: '25' },
  { id: 50, label: '50' },
  { id: 'all', label: 'الكل' },
];

const SWIPE_THRESHOLD = 86;

function TypeIcon({ type, size = 14 }: { type: TypeCarte; size?: number }) {
  if (type === 'preuve') return <Search size={size} strokeWidth={2.4} aria-hidden="true" />;
  if (type === 'rappel') return <Brain size={size} strokeWidth={2.3} aria-hidden="true" />;
  return <TriangleAlert size={size} strokeWidth={2.3} aria-hidden="true" />;
}

export default function Flashcards({ etat, onReponse, onOuvrirLecon, onFermer }: Props) {
  const uniteDepartId = etat.onboarding?.uniteDepart ?? 'u1';
  const totalBanque = useMemo(() => toutesLesCartesBanque().length, []);
  const serie = useMemo(() => joursConsecutifs(etat.journal), [etat.journal]);

  // مزامنة المظهر المبدئي مع سمة التطبيق
  const [night, setNight] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.getAttribute('data-theme') === 'dark';
  });

  // قائمة فارغة = كل الوحدات الـ 11
  const [uniteIds, setUniteIds] = useState<string[]>([]);
  const [filtre, setFiltre] = useState<FiltreTypeCarte>('tous');
  const [taille, setTaille] = useState<TailleSessionBanque>(12);

  // الجلسة النشطة تُبنى من البنك الشامل (+1100 بطاقة) وتُثبّت أثناء التقييم كي لا تقفز البطاقات تحت الأصابع
  const [sessionInfo, setSessionInfo] = useState(() =>
    construireSessionBanque({
      etat,
      uniteIds: [],
      filtre: 'tous',
      taille: 12,
      melanger: false,
    }),
  );

  const deck = sessionInfo.session;
  const [idx, setIdx] = useState(0);
  const [cardNonce, setCardNonce] = useState(0);
  const [retourne, setRetourne] = useState(false);
  const [connues, setConnues] = useState(0);
  const [aRevoir, setARevoir] = useState<CarteBanque[]>([]);

  // حالات الحركة والحماية من النقر المزدوج
  const [locked, setLocked] = useState(false);
  const lockedRef = useRef(false);
  const [stampVisible, setStampVisible] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [exitDir, setExitDir] = useState<'known' | 'unknown' | null>(null);
  const [advancing, setAdvancing] = useState(false);
  const [lanternSettle, setLanternSettle] = useState(false);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  // حالة السحب الذكي (أفقي فقط مع السماح بالتمرير العمودي داخل الإجابة)
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    active: boolean;
    horizontal: boolean;
    aborted: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    dx: number;
  }>({
    active: false,
    horizontal: false,
    aborted: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    dx: 0,
  });
  const suppressClickRef = useRef(false);

  // درج الدرس السريع + درج اختيار الوحدات + الإشعار الخفيف
  const [sheetLessonId, setSheetLessonId] = useState<string | null>(null);
  const [unitSheetOpen, setUnitSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduled();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearScheduled]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  const rebuildSession = useCallback(
    (
      nextUniteIds: string[],
      nextFiltre: FiltreTypeCarte,
      nextTaille: TailleSessionBanque,
      shuffle = false,
    ) => {
      clearScheduled();
      lockedRef.current = false;
      setLocked(false);
      setRetourne(false);
      setStampVisible(false);
      setShaking(false);
      setExitDir(null);
      setAdvancing(false);
      setLanternSettle(false);
      setDragDx(0);
      setIsDragging(false);
      setBursts([]);
      setIdx(0);
      setConnues(0);
      setARevoir([]);
      setCardNonce((n) => n + 1);

      setSessionInfo(
        construireSessionBanque({
          etat,
          uniteIds: nextUniteIds,
          filtre: nextFiltre,
          taille: nextTaille,
          melanger: shuffle,
        }),
      );
    },
    [clearScheduled, etat],
  );

  const carte = deck[idx];
  const fini = !carte;
  const remaining = Math.max(0, deck.length - idx);
  const anySheetOpen = sheetLessonId !== null || unitSheetOpen;

  const currentBoxInfo = useMemo(() => {
    if (!carte) return libelleBoiteLeitner(1);
    return libelleBoiteLeitner(etat.flashcards?.[carte.id]?.boite);
  }, [carte, etat.flashcards]);

  const nextKnownBox = useMemo(() => {
    if (!carte) return 1;
    const prev = etat.flashcards?.[carte.id]?.boite ?? 0;
    return Math.min(3, prev + 1);
  }, [carte, etat.flashcards]);

  const unitButtonLabel = useMemo(() => {
    if (uniteIds.length === 0) return `كل الوحدات (${nb(totalBanque)})`;
    if (uniteIds.length === 1) {
      const u = UNITE_PAR_ID[uniteIds[0]];
      return u ? `الوحدة ${nb(u.numero)} · ${u.titre}` : 'وحدة واحدة';
    }
    return `${nb(uniteIds.length)} وحدات مختارة`;
  }, [totalBanque, uniteIds]);

  const spawnBurst = useCallback(
    (isNightMode: boolean) => {
      const base = Date.now();
      const list: BurstParticle[] = Array.from({ length: 11 }, (_, k) => {
        const angle = (k / 11) * Math.PI * 2 + (Math.random() * 0.35 - 0.17);
        const dist = 68 + Math.random() * 58;
        return {
          id: base + k,
          dx: `${Math.round(Math.cos(angle) * dist)}px`,
          dy: `${Math.round(Math.sin(angle) * dist - 18)}px`,
          rot: `${Math.round((Math.random() - 0.5) * 320)}deg`,
          dur: `${(0.75 + Math.random() * 0.35).toFixed(2)}s`,
          delay: `${(k * 0.018).toFixed(2)}s`,
          isNight: isNightMode,
        };
      });
      setBursts(list);
      schedule(() => setBursts([]), 1050);
    },
    [schedule],
  );

  const flipCard = useCallback(() => {
    if (!carte || lockedRef.current || anySheetOpen) return;
    setRetourne((prev) => {
      const next = !prev;
      if (next && night) {
        schedule(() => {
          setLanternSettle(true);
          schedule(() => setLanternSettle(false), 500);
        }, 520);
      }
      return next;
    });
  }, [anySheetOpen, carte, night, schedule]);

  const valider = useCallback(
    (connue: boolean, fromSwipe = false) => {
      if (!carte || lockedRef.current) return;
      lockedRef.current = true;
      setLocked(true);
      setIsDragging(false);

      onReponse(carte.id, repondreCarte(etat.flashcards?.[carte.id], connue));

      const advanceToNext = () => {
        setIdx((prev) => prev + 1);
        setCardNonce((n) => n + 1);
        setRetourne(false);
        setStampVisible(false);
        setShaking(false);
        setExitDir(null);
        setAdvancing(false);
        setDragDx(0);
        lockedRef.current = false;
        setLocked(false);
      };

      if (connue) {
        setConnues((n) => n + 1);
        setStampVisible(true);
        spawnBurst(night);

        const preDelay = fromSwipe ? 80 : 280;
        schedule(() => {
          setDragDx(0);
          setExitDir('known');
          setAdvancing(true);
          schedule(advanceToNext, 350);
        }, preDelay);
      } else {
        setARevoir((prev) => [...prev, carte]);

        if (fromSwipe) {
          setDragDx(0);
          setExitDir('unknown');
          setAdvancing(true);
          schedule(advanceToNext, 350);
        } else {
          setShaking(true);
          schedule(() => {
            setShaking(false);
            setExitDir('unknown');
            setAdvancing(true);
            schedule(advanceToNext, 350);
          }, 310);
        }
      }
    },
    [carte, etat.flashcards, night, onReponse, schedule, spawnBurst],
  );

  // اختصارات لوحة المفاتيح: Space/Enter للقلب، ← معروفة، → غدًا
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (anySheetOpen) return;
      if (!carte || lockedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.code === 'Space' || e.key === 'Enter') {
        if (target?.tagName === 'BUTTON' && target.getAttribute('data-fc-card') !== 'true') return;
        e.preventDefault();
        flipCard();
      } else if (e.key === 'ArrowLeft' && retourne) {
        e.preventDefault();
        valider(true, false);
      } else if (e.key === 'ArrowRight' && retourne) {
        e.preventDefault();
        valider(false, false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anySheetOpen, carte, flipCard, retourne, valider]);

  // سحب أفقي ذكي يحترم التمرير العمودي داخل قائمة الإجابة
  function onCardPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!retourne || lockedRef.current || e.button > 0) return;
    dragRef.current = {
      active: true,
      horizontal: false,
      aborted: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
    };
  }

  function onCardPointerMove(e: PointerEvent<HTMLDivElement>) {
    const st = dragRef.current;
    if (!st.active || st.aborted || e.pointerId !== st.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (!st.horizontal) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        st.aborted = true;
        return;
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        st.horizontal = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // لا شيء
        }
      } else {
        return;
      }
    }

    st.dx = dx;
    setDragDx(dx);
  }

  function finishPointer(e: PointerEvent<HTMLDivElement>) {
    const st = dragRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    const wasHorizontal = st.horizontal;
    const finalDx = st.dx;
    dragRef.current.active = false;
    dragRef.current.horizontal = false;

    if (!wasHorizontal) return;

    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 60);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // لا شيء
    }

    if (finalDx <= -SWIPE_THRESHOLD) {
      valider(true, true);
    } else if (finalDx >= SWIPE_THRESHOLD) {
      valider(false, true);
    } else {
      setIsDragging(false);
      setDragDx(0);
    }
  }

  function handleCardTap() {
    if (suppressClickRef.current) return;
    flipCard();
  }

  const toggleNight = () => {
    setNight((prev) => {
      const next = !prev;
      showToast(next ? 'وضع المخيّم الليلي — مراجعة هادئة' : 'وضع النهار الواضح');
      return next;
    });
  };

  const handleFiltre = (next: FiltreTypeCarte) => {
    setFiltre(next);
    rebuildSession(uniteIds, next, taille, false);
  };

  const handleTaille = (next: TailleSessionBanque) => {
    setTaille(next);
    rebuildSession(uniteIds, filtre, next, false);
  };

  const handleUnitsChange = (nextIds: string[]) => {
    setUniteIds(nextIds);
    rebuildSession(nextIds, filtre, taille, false);
  };

  const handleShuffle = () => {
    if (sessionInfo.totalEligible <= 1) return;
    rebuildSession(uniteIds, filtre, taille, true);
    showToast('تمّ خلط البطاقات');
  };

  const meta = carte ? META_TYPE_CARTE[carte.type] : null;
  const carteUnite = carte ? uniteDeCarteBanque(carte) : undefined;

  const knownPillProgress =
    isDragging && dragDx < -12 ? Math.min(1, (-dragDx - 12) / (SWIPE_THRESHOLD - 12)) : 0;
  const unknownPillProgress =
    isDragging && dragDx > 12 ? Math.min(1, (dragDx - 12) / (SWIPE_THRESHOLD - 12)) : 0;

  const cardDragStyle: CSSProperties | undefined =
    isDragging && !exitDir
      ? {
          transform: `translate3d(${dragDx}px, ${Math.min(18, Math.abs(dragDx) * 0.08)}px, 0) rotate(${(dragDx * 0.055).toFixed(2)}deg)`,
          transition: 'none',
        }
      : undefined;

  const treeStage = calculerStadeArbre(connues, aRevoir.length, 2);

  return (
    <div
      className="fc-shell relative flex min-h-dvh flex-col overflow-x-clip"
      data-night={night ? 'true' : 'false'}
    >
      <CampfireNightScene actif={night} />

      {/* الشريط العلوي */}
      <header className="fc-header sticky top-0 z-20 px-4 pb-3 pt-3.5 backdrop-blur-md">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onFermer}
              aria-label="رجوع"
              className="fc-icon-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
            >
              <ArrowRight size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-extrabold text-[var(--fc-mute)]">
                البطاقات الذكية · {nb(sessionInfo.totalEligible)} بطاقة متاحة
              </p>
              <h1 className="truncate text-[15.5px] font-black text-[var(--fc-ink)]">
                {fini ? 'حصيلة الجلسة' : `بطاقة ${nb(idx + 1)} من ${nb(deck.length)}`}
              </h1>
            </div>

            {serie > 0 && (
              <span className="fc-streak" title="سلسلة أيام المواظبة">
                <Flame size={14} strokeWidth={2.4} aria-hidden="true" />
                <span>{joursNb(serie)}</span>
              </span>
            )}

            <button
              type="button"
              onClick={toggleNight}
              aria-pressed={night}
              aria-label={night ? 'التبديل إلى وضع النهار' : 'التبديل إلى وضع المخيّم الليلي'}
              title={night ? 'وضع النهار' : 'وضع المخيّم الليلي'}
              className="fc-night-toggle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            >
              {night ? (
                <Sun size={18} strokeWidth={2.3} aria-hidden="true" />
              ) : (
                <MoonStar size={18} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* شريط اختيار الوحدات + حجم الجلسة */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setUnitSheetOpen(true)}
              className="fc-ctrl-btn fc-ctrl-primary inline-flex max-w-[235px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-black"
            >
              <Layers size={13} strokeWidth={2.4} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{unitButtonLabel}</span>
              <ChevronDown size={13} strokeWidth={2.6} className="shrink-0" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1" role="group" aria-label="عدد البطاقات في الجلسة">
              {TAILLES.map((t) => {
                const active = taille === t.id;
                return (
                  <button
                    key={String(t.id)}
                    type="button"
                    onClick={() => handleTaille(t.id)}
                    aria-pressed={active}
                    className={`fc-size-btn rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors tnum ${
                      active ? 'fc-filter-active' : ''
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* مرشّحات النوع + مؤشّر لايتنر + خلط */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصفية البطاقات حسب النوع">
              {FILTRES.map((f) => {
                const active = filtre === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleFiltre(f.id)}
                    aria-pressed={active}
                    className={`fc-filter-btn rounded-full px-3 py-1 text-[11.5px] font-extrabold transition-colors ${
                      active ? 'fc-filter-active' : ''
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              {!fini && (
                <div
                  className="fc-branch"
                  title={`${currentBoxInfo.titre} — المراجعة التالية بعد ${currentBoxInfo.delai}`}
                  aria-label={`${currentBoxInfo.titre} (${currentBoxInfo.delai})`}
                >
                  {([1, 2, 3] as const).map((level) => (
                    <span
                      key={level}
                      className={`fc-bl-leaf ${level <= currentBoxInfo.boite ? 'fc-bl-on' : 'fc-bl-off'}`}
                    >
                      <Leaf size={14} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  ))}
                  <span className="mr-1 text-[10.5px] font-extrabold text-[var(--fc-mute)]">
                    {currentBoxInfo.delai}
                  </span>
                </div>
              )}

              {!fini && sessionInfo.totalEligible > 1 && (
                <button
                  type="button"
                  onClick={handleShuffle}
                  aria-label="خلط البطاقات"
                  title="خلط البطاقات"
                  className="fc-ctrl-btn flex h-7 w-7 items-center justify-center rounded-full"
                >
                  <Shuffle size={13} strokeWidth={2.3} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="relative z-10 flex flex-1 flex-col justify-center px-4 pb-12 pt-5">
        <div className="mx-auto w-full max-w-[460px]">
          {/* الرزمة ثلاثية الأبعاد النشطة */}
          {!fini && carte && meta && (
            <>
              <div className="mb-3 flex items-center justify-between text-[11.5px] font-bold text-[var(--fc-mute)]">
                <span>
                  {nb(sessionInfo.duesEligible)} مستحقّة من {nb(sessionInfo.totalEligible)} بطاقة
                </span>
                <span>
                  {nb(connues)} مُثبّتة · {nb(aRevoir.length)} للغد
                </span>
              </div>

              <div
                className={`fc-deck ${advancing ? 'fc-advance' : ''} ${
                  lanternSettle ? 'fc-lantern-settle' : ''
                }`}
              >
                <div className={`fc-ghost fc-g2 ${remaining < 3 ? 'fc-gone' : ''}`} aria-hidden="true" />
                <div className={`fc-ghost fc-g1 ${remaining < 2 ? 'fc-gone' : ''}`} aria-hidden="true" />

                {/* شارات السحب العائمة — تظهر فقط أثناء السحب */}
                <div
                  className="fc-drag-pill fc-pill-known"
                  style={{
                    opacity: knownPillProgress,
                    transform: `scale(${0.84 + knownPillProgress * 0.16})`,
                  }}
                  aria-hidden="true"
                >
                  <Check size={15} strokeWidth={3} />
                  <span>معروفة</span>
                </div>
                <div
                  className="fc-drag-pill fc-pill-unknown"
                  style={{
                    opacity: unknownPillProgress,
                    transform: `scale(${0.84 + unknownPillProgress * 0.16})`,
                  }}
                  aria-hidden="true"
                >
                  <RotateCcw size={15} strokeWidth={2.8} />
                  <span>غدًا</span>
                </div>

                {/* شرارات أو أوراق الاحتفال عند «عرفتها» */}
                {bursts.map((p) => (
                  <span
                    key={p.id}
                    className="fc-burst-bit"
                    style={
                      {
                        '--dx': p.dx,
                        '--dy': p.dy,
                        '--rot': p.rot,
                        '--dur': p.dur,
                        '--delay': p.delay,
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  >
                    {p.isNight ? (
                      <span className="block h-2.5 w-2.5 rounded-full bg-[#ffd166] shadow-[0_0_8px_#ffae42]" />
                    ) : (
                      <Leaf size={14} className="fill-[#7ec24a] text-[#35701d]" />
                    )}
                  </span>
                ))}

                {/* البطاقة النشطة ثلاثية الأبعاد */}
                <div
                  key={`${carte.id}-${cardNonce}`}
                  data-type={carte.type}
                  style={cardDragStyle}
                  onPointerDown={onCardPointerDown}
                  onPointerMove={onCardPointerMove}
                  onPointerUp={finishPointer}
                  onPointerCancel={finishPointer}
                  className={[
                    'fc-card3d',
                    !exitDir && !isDragging ? 'fc-card-enter' : '',
                    retourne ? 'fc-flipped' : '',
                    stampVisible ? 'fc-known' : '',
                    shaking ? 'fc-shake' : '',
                    exitDir === 'known' ? 'fc-exit-known' : '',
                    exitDir === 'unknown' ? 'fc-exit-unknown' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    data-fc-card="true"
                    aria-pressed={retourne}
                    aria-label={retourne ? 'الوجه الخلفي — اضغط لقلب البطاقة' : 'الوجه الأمامي — اضغط لكشف الإجابة'}
                    onClick={handleCardTap}
                    className="fc-card-inner"
                  >
                    {/* ══ الوجه الأمامي ══ */}
                    <div className="fc-face fc-face-front text-right">
                      <Leaf
                        size={230}
                        strokeWidth={1.1}
                        className="fc-leaf-watermark text-white"
                        aria-hidden="true"
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className={`fc-chip ${meta.chipClass}`}>
                          <TypeIcon type={carte.type} size={13} />
                          <span>{meta.libelle}</span>
                        </span>

                        <span className="fc-unit-line truncate text-left">
                          {carteUnite ? `و${nb(carteUnite.numero)} · ` : ''}
                          {titreLecon(carte.lessonId)}
                        </span>
                      </div>

                      <div className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto px-1 py-3">
                        <p className="fc-question text-center">{carte.recto}</p>
                      </div>

                      {/* تذييل البطاقة مع القبطان مفتاح المفرّغ (بدون أي خلفية أو إطار) */}
                      <div className="fc-front-foot relative z-10 mt-auto flex items-end justify-between gap-2 pt-3">
                        <div className="flex min-w-0 items-end gap-2.5">
                          <div className="fc-mascot-stand shrink-0">
                            <img
                              src={CAPTAIN_MIFTAH_SRC}
                              alt="القبطان مفتاح"
                              className="fc-mascot-img"
                              draggable={false}
                            />
                          </div>
                          <div className="min-w-0 pb-1">
                            <p className="fc-cap-name text-[12px] font-black leading-tight">
                              القبطان مفتاح
                            </p>
                            <p className="fc-cap-motto mt-0.5 line-clamp-2 text-[11px] font-bold leading-snug">
                              {meta.deviseFront}
                            </p>
                          </div>
                        </div>

                        <span className="fc-hint-pill mb-1 shrink-0">
                          <span className="fc-tapring" aria-hidden="true" />
                          <span>المس للقلب</span>
                        </span>
                      </div>
                    </div>

                    {/* ══ الوجه الخلفي (دفتر الحقل) ══ */}
                    <div className="fc-face fc-face-back text-right">
                      <div className="fc-stamp" aria-hidden="true">
                        <span>مُثبَت</span>
                        <small>الصندوق {nb(nextKnownBox)}</small>
                      </div>

                      <div className="fc-back-title flex items-center gap-3 pb-2.5">
                        <div className="fc-seal" aria-hidden="true">
                          <TypeIcon type={carte.type} size={19} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-extrabold text-[var(--fc-mute)]">
                            {carteUnite ? `الوحدة ${nb(carteUnite.numero)} · ` : ''}
                            {titreLecon(carte.lessonId)}
                          </p>
                          <h2 className="truncate text-[15px] font-black text-[var(--fc-ink)]">
                            {meta.versoTitre}
                          </h2>
                        </div>
                      </div>

                      <ol className="fc-verso-list">
                        {carte.verso.map((step, k) => (
                          <li key={k} className="flex items-start gap-2.5 text-[13.5px] font-bold leading-relaxed">
                            <span className="fc-vn">{nb(k + 1)}</span>
                            <span className="min-w-0 flex-1">{step}</span>
                          </li>
                        ))}
                      </ol>

                      <div className="fc-whisper mt-auto flex items-center gap-2.5">
                        <img
                          src={CAPTAIN_MIFTAH_SRC}
                          alt=""
                          aria-hidden="true"
                          className="h-10 w-auto shrink-0 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.28)]"
                          draggable={false}
                        />
                        <p className="min-w-0 flex-1 text-[11.5px] font-extrabold leading-snug">
                          {meta.chuchotementBack}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* منطقة الأزرار تحت الرزمة */}
              <div className="mt-5 min-h-[126px]">
                {!retourne ? (
                  <div className="flex flex-col items-center gap-2 pt-3 text-center">
                    <p className="text-[12.5px] font-bold text-[var(--fc-mute)]">
                      المس البطاقة أو اضغط <kbd className="fc-kbd">مسافة</kbd> لكشف الإجابة
                    </p>
                    <button
                      type="button"
                      onClick={() => setSheetLessonId(carte.lessonId)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[var(--fc-lesson-link)] hover:underline"
                    >
                      <BookOpen size={14} strokeWidth={2.3} aria-hidden="true" />
                      <span>افتح مقتطف الدرس</span>
                    </button>
                  </div>
                ) : (
                  <div className="fc-actions-show">
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => valider(false, false)}
                        className="fc-btn-unknown flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[13.5px] font-black disabled:opacity-60"
                      >
                        <RotateCcw size={16} strokeWidth={2.4} aria-hidden="true" />
                        <span>لم أعرفها — غدًا</span>
                      </button>

                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => valider(true, false)}
                        className="fc-btn-known flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[14px] font-black disabled:opacity-60"
                      >
                        <Check size={17} strokeWidth={2.8} aria-hidden="true" />
                        <span>عرفتها</span>
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                      <p className="text-[11px] font-bold text-[var(--fc-mute)]">
                        اسحب يسارًا للمعروفة، يمينًا لغدًا — أو <kbd className="fc-kbd">←</kbd> /{' '}
                        <kbd className="fc-kbd">→</kbd>
                      </p>
                      <button
                        type="button"
                        onClick={() => setSheetLessonId(carte.lessonId)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[var(--fc-lesson-link)] hover:underline"
                      >
                        <BookOpen size={14} strokeWidth={2.3} aria-hidden="true" />
                        <span>مقتطف الدرس</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* حصيلة الجلسة + الشجرة النامية */}
          {fini && (
            <section className="fc-summary-card rounded-[26px] p-6 text-center">
              <GrowingTreeSvg stage={treeStage} />

              <p className="mt-1 text-[12px] font-black text-[var(--fc-stage-color)]">
                مرحلة شجرتك: {STADES_ARBRE[treeStage]}
              </p>

              <h2 className="mt-1.5 text-xl font-black text-[var(--fc-ink)]">
                {deck.length === 0
                  ? 'لا بطاقات مطابقة لهذا المرشّح الآن'
                  : connues === deck.length
                    ? 'كلّ بطاقات الجلسة مُثبّتة!'
                    : 'أحسنت — انتهت جولة اليوم'}
              </h2>

              {deck.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="fc-stat-box rounded-2xl px-2 py-3">
                    <b className="block text-xl font-black tnum">{nb(connues)}</b>
                    <span className="text-[11px] font-bold text-[var(--fc-mute)]">مُثبّتة</span>
                  </div>
                  <div className="fc-stat-box rounded-2xl px-2 py-3">
                    <b className="block text-xl font-black tnum">{nb(aRevoir.length)}</b>
                    <span className="text-[11px] font-bold text-[var(--fc-mute)]">تعود غدًا</span>
                  </div>
                  <div className="fc-stat-box rounded-2xl px-2 py-3">
                    <b className="block text-xl font-black tnum">{nb(sessionInfo.parBoite[3])}</b>
                    <span className="text-[11px] font-bold text-[var(--fc-mute)]">الصندوق 3</span>
                  </div>
                </div>
              )}

              {aRevoir.length > 0 && (
                <div className="mt-4 rounded-2xl border border-[var(--fc-line)] bg-[var(--fc-soft)] p-3 text-right">
                  <p className="mb-2 text-[11.5px] font-black text-[var(--fc-mute)]">
                    بطاقات تعود إليك غدًا للمراجعة:
                  </p>
                  <ul className="divide-y divide-[var(--fc-line)] text-[12.5px]">
                    {aRevoir.map((c) => (
                      <li key={c.id} className="flex items-center justify-between gap-2 py-2">
                        <span className="min-w-0 truncate font-bold text-[var(--fc-ink)]">
                          {META_TYPE_CARTE[c.type].libelle} · {titreLecon(c.lessonId)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSheetLessonId(c.lessonId)}
                          className="shrink-0 text-[12px] font-black text-[var(--fc-lesson-link)] hover:underline"
                        >
                          اقرأ
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="mt-4 text-[11px] font-semibold leading-relaxed text-[var(--fc-mute)]">
                متاح الآن في اختيارك: {nb(sessionInfo.totalEligible)} بطاقة · إجمالي البنك: {nb(totalBanque)} بطاقة في 11 وحدة.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => rebuildSession(uniteIds, filtre, taille, true)}
                  className="fc-btn-known flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[13.5px] font-black"
                >
                  <Shuffle size={16} strokeWidth={2.4} aria-hidden="true" />
                  <span>جولة جديدة مخلوطة</span>
                </button>
                <button
                  type="button"
                  onClick={onFermer}
                  className="fc-ctrl-btn flex min-h-12 flex-1 items-center justify-center rounded-2xl px-4 py-3 text-[13.5px] font-extrabold"
                >
                  رجوع
                </button>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* درج اختيار الوحدات */}
      <UnitPickerSheet
        ouvert={unitSheetOpen}
        night={night}
        uniteIds={uniteIds}
        uniteCouranteId={uniteDepartId}
        onFermer={() => setUnitSheetOpen(false)}
        onAppliquer={handleUnitsChange}
      />

      {/* درج قراءة مقتطف الدرس السريع */}
      <LessonQuickSheet
        lessonId={sheetLessonId}
        ouvert={sheetLessonId !== null}
        night={night}
        onFermer={() => setSheetLessonId(null)}
        onOuvrirLeconComplete={(id) => onOuvrirLecon(id)}
      />

      {/* إشعار خفيف */}
      <div
        role="status"
        aria-live="polite"
        className={`fc-toast ${toast ? 'fc-toast-show' : ''}`}
      >
        {toast ?? ''}
      </div>
    </div>
  );
}
