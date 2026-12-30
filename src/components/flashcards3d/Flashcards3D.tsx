import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import BoussoleMark from '../BoussoleMark';
import { UNITES } from '../../data/programme';
import { aujourdhui } from '../../utils/dates';
import { chargerErrorLog, sauverErrorLog } from '../../utils/errorLog';
import { EVENT_SRS_UPDATED, gradeMistakeRecall } from '../../utils/errorSrs';
import { errorIdDepuisCarte, estCarteErreur } from '../../utils/errorToSrs';
import {
  chargerFiliere,
  getNumeroAfficheUnite,
  getUnitesPourFiliere,
  type FiliereBac,
} from '../../utils/filiere';
import {
  chargerPassBac,
  demanderPassBac,
  estUniteDebloquee,
  type PassBacEtat,
} from '../../utils/passBac';
import { appliquerClotureErreurSrs, appliquerRevueSrs, type EtatCarteSrs } from '../../utils/srsBridge';
import { trackTelemetryEvent } from '../../utils/telemetry';
import {
  buildNormalDeck,
  buildTrapsDeck,
  countTrapsQueue,
  getRingSlotOffsets,
  getUnitBgSrc,
  pickInitialRingIndex,
  renderScientificText,
} from './deckBuilder';
import { createHapticController, type HapticController } from './haptics';
import type { Flashcard3DItem, Flashcards3DProps, HapticMode } from './types';
import './flashcards3d.css';

// Measured PNG track geometry (compass-ring-v1.webp 1024x1024 scaled to 1000x1000 plane)
const RING_TILT_DEG = 68;
const TRACK_RADIUS = 376;     // centered inside dark track (72%..84%)
const DOT_RADIUS = 360;       // inner edge of dark track
const CARD_RIM_RADIUS = 341;  // seated on inner emerald bezel
const AUTO_DRIFT_DEG_PER_SEC = 1 / 3.6;
const BACK_CARD_SPREAD_DEG = 20.5;
const PACK_SIZES = [5, 10, 20, 50] as const;

const getVisualStepDeg = (m: number) => (m <= 5 ? 26 : 24);
const mod = (n: number, m: number) => ((n % m) + m) % m;

const COMPASS_EMBLEM_SVG = `
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="27" stroke="#CBD6D4" stroke-opacity="0.58" stroke-width="1.2" />
    <circle cx="32" cy="32" r="22.5" stroke="#10B981" stroke-opacity="0.45" stroke-width="0.9" stroke-dasharray="1.4 4.2" />
    <line x1="32" y1="3" x2="32" y2="8.5" stroke="#E5E9EC" stroke-opacity="0.72" stroke-width="1.2" />
    <line x1="32" y1="55.5" x2="32" y2="61" stroke="#E5E9EC" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="3" y1="32" x2="8.5" y2="32" stroke="#E5E9EC" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="55.5" y1="32" x2="61" y2="32" stroke="#E5E9EC" stroke-opacity="0.5" stroke-width="1.2" />
    <g transform="rotate(42 32 32)">
      <path d="M32 10L37.5 32H26.5L32 10Z" fill="#10B981" stroke="#6EE7B7" stroke-opacity="0.75" stroke-width="0.8" stroke-linejoin="round" />
      <path d="M32 54L37.5 32H26.5L32 54Z" fill="#E5ECEA" fill-opacity="0.9" stroke="#9AA8A5" stroke-width="0.8" stroke-linejoin="round" />
    </g>
    <circle cx="32" cy="32" r="3.4" fill="#07120E" stroke="#E5ECEA" stroke-width="1.2" />
    <circle cx="32" cy="32" r="1.2" fill="#34D399" />
  </svg>
`;

// Max pool capacity: 3 front + 5 back = 8 DOM nodes
const FRONT_POOL_SIZE = 3;
const BACK_POOL_SIZE = 5;
const DEG_POOL_SIZE = 5;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readDocumentTheme(fallback: 'light' | 'dark' = 'dark'): 'light' | 'dark' {
  if (typeof document === 'undefined') return fallback;
  const html = document.documentElement;
  const attr = html.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  if (html.classList.contains('dark')) return 'dark';
  return fallback;
}

function readSeedDegreeParam(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get('seedDegree');
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    __setFlipProgress?: (t: number) => void;
    __openCardAtDegree?: (deg: number) => void;
    __setRingPos?: (pos: number) => void;
    __pauseDrift?: (paused: boolean) => void;
    __getState?: () => {
      view: string;
      deckLength: number;
      ringPos: number;
      activeDegree: number;
      flipProgress: number;
      masteredCount: number;
      trapsCount: number;
      hapticMode: HapticMode;
      theme: 'light' | 'dark';
    };
  }
}

export default function Flashcards3D({
  etat,
  initialMode = 'setup',
  passActif = false,
  passEtat: passEtatProp,
  filiere: filiereProp,
  theme: themeProp,
  onReponse,
  onOuvrirPassBac,
  onFermer,
}: Flashcards3DProps) {
  const filiereActive: FiliereBac = filiereProp ?? chargerFiliere();
  const estMath = filiereActive === 'math';
  const passEtatEffectif = useMemo<PassBacEtat>(() => {
    if (passEtatProp) return passEtatProp;
    const loaded = chargerPassBac();
    if (passActif !== loaded.actif) {
      return { ...loaded, actif: passActif, statut: passActif ? 'active' : loaded.statut };
    }
    return loaded;
  }, [passEtatProp, passActif]);
  const unitesFiliere = useMemo(() => getUnitesPourFiliere(filiereActive), [filiereActive]);
  // Live theme sync: respects BOTH React prop AND direct DOM data-theme / .dark mutations
  const [activeTheme, setActiveTheme] = useState<'light' | 'dark'>(() => readDocumentTheme(themeProp ?? 'dark'));

  useEffect(() => {
    if (themeProp) {
      setActiveTheme(themeProp);
    } else {
      setActiveTheme(readDocumentTheme('dark'));
    }
  }, [themeProp]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncFromDom = () => {
      setActiveTheme(readDocumentTheme(themeProp ?? 'dark'));
    };
    syncFromDom();
    const mo = new MutationObserver(syncFromDom);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => mo.disconnect();
  }, [themeProp]);

  const unlockedUnitNums = useMemo(
    () => unitesFiliere.filter((u) => estUniteDebloquee(u.id, passEtatEffectif)).map((u) => u.numero),
    [unitesFiliere, passEtatEffectif],
  );

  // React UI state
  const [view, setView] = useState<'setup' | 'ring' | 'card'>(initialMode === 'traps' ? 'ring' : 'setup');
  const [selectedUnits, setSelectedUnits] = useState<Set<number>>(() => new Set([1]));
  const [packSize, setPackSize] = useState<number>(20);
  const [initialTrapsDeck] = useState<Flashcard3DItem[]>(() =>
    initialMode === 'traps' ? buildTrapsDeck(Date.now(), filiereActive) : [],
  );
  const [deck, setDeck] = useState<Flashcard3DItem[]>(() => initialTrapsDeck);
  const [initialCount, setInitialCount] = useState<number>(() => initialTrapsDeck.length);
  const [masteredCount, setMasteredCount] = useState(0);
  const [trapsCount, setTrapsCount] = useState<number>(() => countTrapsQueue(Date.now(), filiereActive));
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [isTrapsEmpty, setIsTrapsEmpty] = useState(() => initialMode === 'traps' && initialTrapsDeck.length === 0);
  const [showDoneBanner, setShowDoneBanner] = useState(false);

  const hapticRef = useRef<HapticController | null>(null);
  if (!hapticRef.current) {
    hapticRef.current = createHapticController();
  }
  const [hapticMode, setHapticMode] = useState<HapticMode>(() => hapticRef.current!.getMode());

  // DOM refs for 60fps imperative transforms
  const setupViewRef = useRef<HTMLElement | null>(null);
  const ringViewRef = useRef<HTMLElement | null>(null);
  const cardViewRef = useRef<HTMLElement | null>(null);
  const ringStageRef = useRef<HTMLDivElement | null>(null);
  const ringImageRotatorRef = useRef<HTMLDivElement | null>(null);
  const degreeLayerRef = useRef<HTMLDivElement | null>(null);
  const shadowLayerRef = useRef<HTMLDivElement | null>(null);
  const cardOrbitLayerRef = useRef<HTMLDivElement | null>(null);
  const horologyTicksRef = useRef<SVGGElement | null>(null);
  const arcCurrDegRef = useRef<HTMLDivElement | null>(null);

  const flipTriggerRef = useRef<HTMLDivElement | null>(null);
  const card3dBodyRef = useRef<HTMLDivElement | null>(null);
  const cardGroundShadowRef = useRef<HTMLDivElement | null>(null);
  const cardEdgeSheenRef = useRef<HTMLDivElement | null>(null);
  const frontSheenRef = useRef<HTMLDivElement | null>(null);
  const backSheenRef = useRef<HTMLDivElement | null>(null);
  const evalBarRef = useRef<HTMLElement | null>(null);

  // Mutable animation refs (zero React re-renders during 60fps orbit/drag/flip)
  const animRef = useRef<{
    view: 'setup' | 'ring' | 'card';
    deck: Flashcard3DItem[];
    ringPos: number;
    ringVelocity: number;
    isDragging: boolean;
    dragMoved: boolean;
    lastPointerX: number;
    lastDragDegreeInt: number;
    autoDriftPaused: boolean;
    brakeTween: null | {
      startPos: number;
      targetPos: number;
      startTime: number;
      duration: number;
      onDone: () => void;
    };
    activeDeckIndex: number;
    flipProgress: number;
    flipTarget: 0 | 1;
    flipAnim: null | { from: number; to: number; startTime: number; duration: number };
    isOpeningCard: boolean;
    isClosingCard: boolean;
    isLaunching: boolean;
    masteredCount: number;
    trapsCount: number;
    theme: 'light' | 'dark';
  }>({
    view: initialMode === 'traps' ? 'ring' : 'setup',
    deck: initialTrapsDeck,
    ringPos: pickInitialRingIndex(initialTrapsDeck.length, readSeedDegreeParam()),
    ringVelocity: 0,
    isDragging: false,
    dragMoved: false,
    lastPointerX: 0,
    lastDragDegreeInt: 0,
    autoDriftPaused: prefersReducedMotion(),
    brakeTween: null,
    activeDeckIndex: 0,
    flipProgress: 0,
    flipTarget: 0,
    flipAnim: null,
    isOpeningCard: false,
    isClosingCard: false,
    isLaunching: false,
    masteredCount: 0,
    trapsCount: countTrapsQueue(),
    theme: activeTheme,
  });

  // Track timers for guaranteed cleanup on unmount
  const timersRef = useRef<number[]>([]);
  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Pool element refs
  const cardPoolRef = useRef<
    Array<{
      anchor: HTMLDivElement;
      card: HTMLDivElement;
      shadow: HTMLDivElement;
      role: 'front' | 'back';
      poolIdx: number;
    }>
  >([]);
  const degPoolRef = useRef<
    Array<{
      marker: HTMLDivElement;
      num: HTMLSpanElement;
      dot: HTMLSpanElement;
    }>
  >([]);

  // Sync ref mirrors when React props/state update
  useEffect(() => {
    animRef.current.theme = activeTheme;
  }, [activeTheme]);

  useEffect(() => {
    animRef.current.deck = deck;
  }, [deck]);

  useEffect(() => {
    animRef.current.view = view;
  }, [view]);

  useEffect(() => {
    animRef.current.masteredCount = masteredCount;
  }, [masteredCount]);

  useEffect(() => {
    animRef.current.trapsCount = trapsCount;
  }, [trapsCount]);

  const applyFlipProgress = useCallback((tRaw: number) => {
    const s = animRef.current;
    const t = Math.max(0, Math.min(1, tRaw));
    s.flipProgress = t;

    let scale = 1;
    let rotX = 0;
    let rotZ = 0;
    let rotY = 0;
    let liftY = 0;

    if (t <= 0.22) {
      const p = t / 0.22;
      const e = 1 - Math.pow(1 - p, 2);
      scale = 1 + 0.07 * e;
      rotX = 8 * e;
      rotZ = -3.5 * e;
      liftY = -14 * e;
    } else if (t <= 0.76) {
      const p = (t - 0.22) / 0.54;
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const arcBell = Math.sin(p * Math.PI);
      rotY = 180 * e;
      scale = 1.07 + 0.025 * arcBell;
      rotX = 8 * (1 - p * 0.25);
      rotZ = -3.5 * (1 - p * 0.35);
      liftY = -14 - 8 * arcBell;
    } else {
      const p = (t - 0.76) / 0.24;
      const e = 1 - Math.pow(1 - p, 3);
      rotY = 180;
      scale = 1.07 * (1 - e) + 1.0 * e;
      rotX = 6 * (1 - e);
      rotZ = -2.275 * (1 - e);
      liftY = -14 * (1 - e);
    }

    if (card3dBodyRef.current) {
      card3dBodyRef.current.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }
    if (flipTriggerRef.current) {
      flipTriggerRef.current.classList.toggle('is-settled-front', t <= 0.001);
      flipTriggerRef.current.classList.toggle('is-settled-back', t >= 0.999);
    }
    if (cardGroundShadowRef.current) {
      const shadowLift = Math.sin(t * Math.PI);
      const sScale = 0.94 + shadowLift * 0.14;
      const sY = 22 + shadowLift * 36;
      const sX = -shadowLift * 14;
      const sBlur = 22 + shadowLift * 18;
      const sOpacity = 0.62 - shadowLift * 0.24;
      cardGroundShadowRef.current.style.transform = `translate3d(${sX.toFixed(1)}px, ${sY.toFixed(1)}px, -60px) scale(${sScale.toFixed(3)})`;
      cardGroundShadowRef.current.style.filter = `blur(${sBlur.toFixed(1)}px)`;
      cardGroundShadowRef.current.style.opacity = sOpacity.toFixed(3);
    }
    if (cardEdgeSheenRef.current) {
      const midBell = Math.max(0, 1 - Math.abs(rotY - 90) / 55);
      cardEdgeSheenRef.current.style.borderColor = `rgba(236, 245, 243, ${(midBell * 0.92).toFixed(3)})`;
      cardEdgeSheenRef.current.style.boxShadow = `0 0 ${(midBell * 24).toFixed(1)}px rgba(226, 238, 235, ${(midBell * 0.45).toFixed(3)})`;
    }
    if (frontSheenRef.current) {
      frontSheenRef.current.style.opacity = (t > 0.1 && t < 0.5 ? Math.sin(((t - 0.1) / 0.4) * Math.PI) * 0.72 : 0).toFixed(3);
    }
    if (backSheenRef.current) {
      backSheenRef.current.style.opacity = (t > 0.52 && t < 0.92 ? Math.sin(((t - 0.52) / 0.4) * Math.PI) * 0.55 : 0).toFixed(3);
    }
    if (evalBarRef.current) {
      evalBarRef.current.classList.toggle('is-visible', t >= 0.9);
    }
  }, []);

  const resetFlipImmediate = useCallback(() => {
    animRef.current.flipAnim = null;
    animRef.current.flipTarget = 0;
    flipTriggerRef.current?.classList.remove('flash-knew', 'flash-missed');
    applyFlipProgress(0);
  }, [applyFlipProgress]);

  const renderRingFrame = useCallback(() => {
    const s = animRef.current;
    const M = s.deck.length;
    const pool = cardPoolRef.current;
    const degPool = degPoolRef.current;
    if (M === 0 || !ringImageRotatorRef.current) {
      pool.forEach((p) => {
        p.anchor.hidden = true;
        p.shadow.hidden = true;
      });
      degPool.forEach((d) => {
        d.marker.hidden = true;
      });
      return;
    }

    const baseIdx = Math.round(s.ringPos);
    const frac = s.ringPos - baseIdx;
    const visualStepDeg = getVisualStepDeg(M);
    const getSlotAngle = (offset: number) => (offset - frac) * visualStepDeg;

    ringImageRotatorRef.current.style.transform = `translateZ(-2px) rotateZ(${(s.ringPos * visualStepDeg).toFixed(3)}deg)`;

    const { front: frontOffsets, back: backOffsets } = getRingSlotOffsets(M);

    // 1. Degree markers welded to track (1-for-1 with front cards, ZERO duplicates for M <= 3)
    const maxDegMarkers = M <= 5 ? Math.min(M, 5) : 5;
    const degOffsets =
      maxDegMarkers === 1
        ? [0]
        : maxDegMarkers === 2
          ? [0, 1]
          : maxDegMarkers === 3
            ? [-1, 0, 1]
            : maxDegMarkers === 4
              ? [-1, 0, 1, 2]
              : [-2, -1, 0, 1, 2];

    degPool.forEach((slot, i) => {
      if (i >= degOffsets.length) {
        slot.marker.hidden = true;
        return;
      }
      const off = degOffsets[i];
      const idx = mod(baseIdx + off, M);
      const item = s.deck[idx];
      const rel = off - frac;
      const thetaDeg = getSlotAngle(off);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const x = Math.sin(thetaRad) * TRACK_RADIUS;
      const y = Math.cos(thetaRad) * TRACK_RADIUS;
      const dist = Math.abs(rel);
      const opacity = dist <= 2.35 ? Math.max(0, 1 - Math.max(0, dist - 1.35) * 0.9) : 0;

      slot.marker.hidden = opacity <= 0.02;
      slot.marker.className = `fc3d-deg-marker ${Math.abs(rel) < 0.45 ? 'is-active' : ''}`;
      slot.marker.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 1px) rotateZ(${(-thetaDeg * 0.88).toFixed(2)}deg)`;
      slot.marker.style.opacity = opacity.toFixed(3);
      slot.num.textContent = String(idx + 1);
      slot.num.style.transform = '';

      if (item?.missed) {
        const dx = Math.sin(thetaRad) * (DOT_RADIUS - TRACK_RADIUS - 14);
        const dy = Math.cos(thetaRad) * (DOT_RADIUS - TRACK_RADIUS - 14);
        slot.dot.hidden = false;
        slot.dot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      } else {
        slot.dot.hidden = true;
      }
    });

    // 2. Virtualized cards (strictly ZERO duplication when M <= 3)
    const frontPool = pool.filter((p) => p.role === 'front');
    const backPool = pool.filter((p) => p.role === 'back');

    frontPool.forEach((entry, i) => {
      if (i >= frontOffsets.length) {
        entry.anchor.hidden = true;
        entry.shadow.hidden = true;
        return;
      }
      const off = frontOffsets[i];
      const rel = off - frac;
      const deckIdx = mod(baseIdx + off, M);
      const thetaDeg = getSlotAngle(off);
      const thetaRad = (thetaDeg * Math.PI) / 180;

      const x = Math.sin(thetaRad) * CARD_RIM_RADIUS;
      const y = Math.cos(thetaRad) * CARD_RIM_RADIUS;
      const absRel = Math.min(1.5, Math.abs(rel));
      const yaw = Math.max(-48, Math.min(48, -thetaDeg * 1.9));
      const scale = 0.96 - absRel * 0.05;
      const zLift = Math.cos(thetaRad) * 24;
      const arcDrop = (1 - Math.cos(thetaRad)) * 12;

      entry.anchor.hidden = false;
      entry.anchor.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + arcDrop).toFixed(1)}px, ${zLift.toFixed(1)}px) rotateX(${-RING_TILT_DEG}deg) scale(${scale.toFixed(3)})`;
      entry.card.style.transform = `perspective(650px) rotateY(${yaw.toFixed(2)}deg)`;
      entry.card.style.opacity = '1';
      entry.card.style.filter = 'none';
      entry.card.classList.toggle('is-center', absRel < 0.38);
      entry.card.dataset.deckIdx = String(deckIdx);
      entry.card.dataset.targetPos = String(baseIdx + off);

      entry.shadow.hidden = false;
      entry.shadow.style.opacity = (0.85 - absRel * 0.14).toFixed(2);
      entry.shadow.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 6 + arcDrop).toFixed(1)}px, 0.2px) rotateZ(${(-thetaDeg * 0.85).toFixed(1)}deg) scale(${(scale * 0.96).toFixed(2)})`;
    });

    backPool.forEach((entry, i) => {
      if (i >= backOffsets.length) {
        entry.anchor.hidden = true;
        entry.shadow.hidden = true;
        return;
      }
      const off = backOffsets[i];
      const rel = off - frac;
      const thetaDeg = 180 + rel * BACK_CARD_SPREAD_DEG;
      const thetaRad = (thetaDeg * Math.PI) / 180;

      const x = Math.sin(thetaRad) * (CARD_RIM_RADIUS + 4);
      const y = Math.cos(thetaRad) * (CARD_RIM_RADIUS + 4);
      const absBack = Math.min(2.4, Math.abs(rel));
      const yaw = Math.max(-42, Math.min(42, rel * BACK_CARD_SPREAD_DEG));
      const scale = Math.max(0.42, 0.5 - absBack * 0.036);
      const brightness = Math.max(0.35, 0.55 - absBack * 0.09);
      const blurPx = 1.2 + absBack * 0.36;
      const veilOpacity = Math.max(0, Math.min(0.62, (absBack - 0.6) * 0.34));

      entry.anchor.hidden = false;
      entry.anchor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 1px) rotateX(${-RING_TILT_DEG}deg) rotateY(${yaw.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      entry.card.style.setProperty('--veil-opacity', veilOpacity.toFixed(2));
      entry.card.style.filter =
        s.theme === 'light'
          ? `blur(${(blurPx * 0.85).toFixed(1)}px)`
          : `brightness(${brightness.toFixed(2)}) blur(${blurPx.toFixed(1)}px)`;

      entry.shadow.hidden = false;
      entry.shadow.style.opacity = (0.48 - absBack * 0.1).toFixed(2);
      entry.shadow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0.2px) scale(${(scale * 0.96).toFixed(2)})`;
    });
  }, []);

  const openCardChoreographed = useCallback(
    (deckIdx: number) => {
      const s = animRef.current;
      if (s.deck.length === 0) {
        s.isOpeningCard = false;
        return;
      }
      const safeIdx = mod(deckIdx, s.deck.length);
      s.activeDeckIndex = safeIdx;
      setActiveCardIdx(safeIdx);
      if (arcCurrDegRef.current) arcCurrDegRef.current.textContent = `${safeIdx + 1}°`;
      resetFlipImmediate();

      ringViewRef.current?.classList.add('is-preparing-open');
      schedule(() => {
        ringViewRef.current?.classList.remove('is-active');
        cardViewRef.current?.classList.remove('is-closing');
        cardViewRef.current?.classList.add('is-active', 'is-entering');
        s.view = 'card';
        setView('card');
        schedule(() => {
          cardViewRef.current?.classList.remove('is-entering');
          ringViewRef.current?.classList.remove('is-preparing-open');
          s.isOpeningCard = false;
        }, 330);
      }, 125);
    },
    [resetFlipImmediate, schedule],
  );

  const openCardImmediate = useCallback(
    (deckIdx: number) => {
      const s = animRef.current;
      if (s.deck.length === 0) return;
      const safeIdx = mod(deckIdx, s.deck.length);
      s.activeDeckIndex = safeIdx;
      s.isOpeningCard = false;
      s.isClosingCard = false;
      setActiveCardIdx(safeIdx);
      if (arcCurrDegRef.current) arcCurrDegRef.current.textContent = `${safeIdx + 1}°`;
      resetFlipImmediate();
      ringViewRef.current?.classList.remove('is-preparing-open', 'is-active');
      cardViewRef.current?.classList.remove('is-closing', 'is-entering');
      cardViewRef.current?.classList.add('is-active');
      s.view = 'card';
      setView('card');
    },
    [resetFlipImmediate],
  );

  const startBrakeAndOpen = useCallback(
    (targetPos: number, deckIdx: number) => {
      const s = animRef.current;
      if (s.isOpeningCard || s.isClosingCard) return;
      s.isOpeningCard = true;
      s.brakeTween = {
        startPos: s.ringPos,
        targetPos,
        startTime: performance.now(),
        duration: 320,
        onDone: () => {
          s.brakeTween = null;
          s.ringPos = targetPos;
          renderRingFrame();
          hapticRef.current?.trigger('card_lock', 14);
          openCardChoreographed(deckIdx);
        },
      };
    },
    [openCardChoreographed, renderRingFrame],
  );

  // Strict close state machine: keep ivory verso intact until cardView is completely hidden
  const closeCardAndReturn = useCallback(
    (onHiddenUpdate?: () => void) => {
      const s = animRef.current;
      if (s.isClosingCard) return;
      s.isClosingCard = true;
      cardViewRef.current?.classList.remove('is-entering');
      cardViewRef.current?.classList.add('is-closing');

      schedule(() => {
        cardViewRef.current?.classList.remove('is-active', 'is-closing');
        s.view = 'ring';
        setView('ring');

        if (onHiddenUpdate) onHiddenUpdate();
        resetFlipImmediate();

        if (s.deck.length === 0) {
          setShowDoneBanner(true);
          s.isClosingCard = false;
          return;
        }

        ringViewRef.current?.classList.remove('is-preparing-open');
        ringViewRef.current?.classList.add('is-active');
        renderRingFrame();
        s.isClosingCard = false;
      }, 250);
    },
    [renderRingFrame, resetFlipImmediate, schedule],
  );

  // Build DOM pools & horology ticks once + rAF loop with strict cleanup
  useEffect(() => {
    const orbitLayer = cardOrbitLayerRef.current;
    const shadowLayer = shadowLayerRef.current;
    const degreeLayer = degreeLayerRef.current;
    const ticksGroup = horologyTicksRef.current;
    const stageEl = ringStageRef.current;
    if (!orbitLayer || !shadowLayer || !degreeLayer) return;

    // 1. Horology arc ticks
    if (ticksGroup) {
      const ns = 'http://www.w3.org/2000/svg';
      ticksGroup.innerHTML = '';
      const p0 = { x: -8, y: 56 };
      const p1 = { x: 195, y: -8 };
      const p2 = { x: 398, y: 56 };
      for (let i = 1; i < 48; i++) {
        const t = i / 48;
        const u = 1 - t;
        const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
        const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
        const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
        const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const isMajor = i % 4 === 0;
        const tickLen = isMajor ? 8 : 4.2;
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', x.toFixed(1));
        line.setAttribute('y1', y.toFixed(1));
        line.setAttribute('x2', (x + nx * tickLen).toFixed(1));
        line.setAttribute('y2', (y + ny * tickLen).toFixed(1));
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-opacity', isMajor ? '0.68' : '0.38');
        line.setAttribute('stroke-width', isMajor ? '1.15' : '0.8');
        ticksGroup.appendChild(line);
      }
    }

    // 2. Virtualized card pools (3 front + 5 back)
    orbitLayer.innerHTML = '';
    shadowLayer.innerHTML = '';
    degreeLayer.innerHTML = '';
    const builtCards: typeof cardPoolRef.current = [];

    const addSlot = (role: 'front' | 'back', poolIdx: number) => {
      const anchor = document.createElement('div');
      anchor.className = 'fc3d-orbit-card-anchor';
      const card = document.createElement('div');
      card.className = `fc3d-orbit-card ${role === 'back' ? 'is-back' : ''}`;
      card.innerHTML = `<div class="fc3d-orbit-card-emblem">${COMPASS_EMBLEM_SVG}</div>`;
      if (role === 'front') {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          const s = animRef.current;
          if (s.dragMoved || s.brakeTween || s.view !== 'ring') return;
          const idx = Number(card.dataset.deckIdx);
          const pos = Number(card.dataset.targetPos);
          if (!Number.isNaN(idx) && !Number.isNaN(pos)) {
            startBrakeAndOpen(pos, idx);
          }
        });
      }
      anchor.appendChild(card);
      orbitLayer.appendChild(anchor);
      const shadow = document.createElement('div');
      shadow.className = 'fc3d-orbit-contact-shadow';
      shadowLayer.appendChild(shadow);
      builtCards.push({ anchor, card, shadow, role, poolIdx });
    };

    for (let i = 0; i < FRONT_POOL_SIZE; i++) addSlot('front', i);
    for (let i = 0; i < BACK_POOL_SIZE; i++) addSlot('back', i);
    cardPoolRef.current = builtCards;

    // 3. Degree marker pool (5 slots)
    const builtDegs: typeof degPoolRef.current = [];
    for (let i = 0; i < DEG_POOL_SIZE; i++) {
      const marker = document.createElement('div');
      marker.className = 'fc3d-deg-marker';
      const num = document.createElement('span');
      num.className = 'fc3d-deg-num';
      const dot = document.createElement('span');
      dot.className = 'fc3d-deg-amber-dot';
      dot.hidden = true;
      marker.appendChild(num);
      marker.appendChild(dot);
      degreeLayer.appendChild(marker);
      builtDegs.push({ marker, num, dot });
    }
    degPoolRef.current = builtDegs;

    renderRingFrame();

    // 4. Pointer interactions
    const onPointerDown = (e: PointerEvent) => {
      const s = animRef.current;
      if (s.view !== 'ring' || s.brakeTween || s.isOpeningCard) return;
      s.isDragging = true;
      s.dragMoved = false;
      s.lastPointerX = e.clientX;
      s.lastDragDegreeInt = Math.round(s.ringPos);
      s.ringVelocity = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      const s = animRef.current;
      if (!s.isDragging || s.view !== 'ring') return;
      const dx = e.clientX - s.lastPointerX;
      s.lastPointerX = e.clientX;
      if (Math.abs(dx) > 3) s.dragMoved = true;
      const deltaIdx = -dx / 92;
      s.ringPos += deltaIdx;
      s.ringVelocity = deltaIdx * 18;
      const curDegInt = Math.round(s.ringPos);
      if (curDegInt !== s.lastDragDegreeInt) {
        s.lastDragDegreeInt = curDegInt;
        hapticRef.current?.trigger('degree_tick', 10);
      }
      renderRingFrame();
    };
    const onPointerUp = () => {
      animRef.current.isDragging = false;
    };

    stageEl?.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // 5. Dev/test hooks — jamais exposés en production sans ?,fc3dDebug
    const debugHooks = import.meta.env.DEV || new URLSearchParams(window.location.search).has('fc3dDebug');
    if (debugHooks) {
      window.__setFlipProgress = (t: number) => {
        animRef.current.flipAnim = null;
        animRef.current.flipTarget = t >= 0.5 ? 1 : 0;
        applyFlipProgress(t);
      };
      window.__openCardAtDegree = (deg: number) => {
        const m = animRef.current.deck.length;
        if (m === 0) return;
        const idx = mod(deg - 1, m);
        animRef.current.ringPos = idx;
        openCardImmediate(idx);
      };
      window.__setRingPos = (pos: number) => {
        animRef.current.ringPos = Number(pos);
        renderRingFrame();
      };
      window.__pauseDrift = (paused: boolean) => {
        animRef.current.autoDriftPaused = Boolean(paused);
      };
      window.__getHapticMode = () => hapticRef.current?.getMode() ?? 'mechanical';
      window.__clearHapticLog = () => hapticRef.current?.clearLog();
      window.__getState = () => {
        const s = animRef.current;
        const m = s.deck.length;
        return {
          view: s.view,
          deckLength: m,
          ringPos: s.ringPos,
          activeDegree: m > 0 ? mod(Math.round(s.ringPos), m) + 1 : 0,
          flipProgress: s.flipProgress,
          masteredCount: s.masteredCount,
          trapsCount: s.trapsCount,
          hapticMode: hapticRef.current?.getMode() ?? 'mechanical',
          theme: s.theme,
        };
      };
    }

    // 6. 60fps rAF loop
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const s = animRef.current;

      if (s.view === 'ring' && s.deck.length > 0) {
        if (s.brakeTween) {
          const tw = s.brakeTween;
          const p = Math.min(1, (now - tw.startTime) / tw.duration);
          const eased = 1 - Math.pow(1 - p, 3);
          s.ringPos = tw.startPos + (tw.targetPos - tw.startPos) * eased;
          renderRingFrame();
          if (p >= 1) tw.onDone();
        } else if (!s.isDragging) {
          if (Math.abs(s.ringVelocity) > 0.02) {
            s.ringPos += s.ringVelocity * dt;
            s.ringVelocity *= Math.pow(0.08, dt);
          } else if (!s.autoDriftPaused && !prefersReducedMotion()) {
            s.ringVelocity = 0;
            s.ringPos -= AUTO_DRIFT_DEG_PER_SEC * dt;
          }
          renderRingFrame();
        }
      }

      if (s.flipAnim) {
        const fa = s.flipAnim;
        const p = Math.min(1, (now - fa.startTime) / fa.duration);
        applyFlipProgress(fa.from + (fa.to - fa.from) * p);
        if (p >= 1) {
          s.flipAnim = null;
          hapticRef.current?.trigger('flip_land', 14);
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      stageEl?.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (debugHooks) {
        delete window.__setFlipProgress;
        delete window.__openCardAtDegree;
        delete window.__setRingPos;
        delete window.__pauseDrift;
        delete window.__getHapticMode;
        delete window.__clearHapticLog;
        delete window.__getState;
      }
    };
  }, [applyFlipProgress, openCardImmediate, renderRingFrame, startBrakeAndOpen]);

  // Actions
  const handleToggleUnit = (num: number, unitId: string) => {
    if (!estUniteDebloquee(unitId, passEtatEffectif)) {
      const unite = UNITES.find((u) => u.id === unitId);
      const demande = {
        raison: 'programme' as const,
        uniteId: unitId,
        uniteTitre: unite ? `و${getNumeroAfficheUnite(unite.id, filiereActive)} - ${unite.titre}` : undefined,
      };
      if (onOuvrirPassBac) onOuvrirPassBac(demande);
      else demanderPassBac(demande);
      return;
    }
    setSelectedUnits((prev) => {
      const next = new Set(prev);
      if (next.has(num)) {
        if (next.size > 1) next.delete(num);
      } else {
        next.add(num);
      }
      return next;
    });
  };

  const handleToggleAllUnlocked = () => {
    setSelectedUnits((prev) => {
      const allSelected = unlockedUnitNums.every((n) => prev.has(n));
      if (allSelected) return new Set([1]);
      return new Set(unlockedUnitNums);
    });
  };

  const launchDeck = useCallback(
    (nextDeck: Flashcard3DItem[]) => {
      const s = animRef.current;
      if (s.isLaunching) return;
      s.isLaunching = true;
      setShowDoneBanner(false);
      setIsTrapsEmpty(nextDeck.length === 0);

      if (s.view === 'setup') {
        setupViewRef.current?.classList.add('is-leaving');
      }

      schedule(() => {
        setupViewRef.current?.classList.remove('is-active', 'is-leaving');
        const liveTrapsCount = countTrapsQueue();
        setDeck(nextDeck);
        setInitialCount(nextDeck.length);
        setMasteredCount(0);
        setTrapsCount(liveTrapsCount);
        s.deck = nextDeck;
        s.masteredCount = 0;
        s.trapsCount = liveTrapsCount;
        // Start on a random degree in 1..M (unless explicit ?seedDegree= is set)
        s.ringPos = pickInitialRingIndex(nextDeck.length, readSeedDegreeParam());
        s.ringVelocity = 0;
        s.view = 'ring';
        setView('ring');
        ringViewRef.current?.classList.remove('is-preparing-open');
        ringViewRef.current?.classList.add('is-active', 'is-entering');
        renderRingFrame();
        schedule(() => {
          ringViewRef.current?.classList.remove('is-entering');
          s.isLaunching = false;
        }, 230);
      }, 145);
    },
    [renderRingFrame, schedule],
  );

  const handleStartSession = () => {
    const built = buildNormalDeck({
      selectedUnits,
      packSize,
      etat,
      passActif: passEtatEffectif.actif,
      passEtat: passEtatEffectif,
      filiere: filiereActive,
    });
    launchDeck(built);
  };

  const handleOpenSetup = () => {
    setShowDoneBanner(false);
    setIsTrapsEmpty(false);
    resetFlipImmediate();
    ringViewRef.current?.classList.remove('is-active', 'is-preparing-open');
    cardViewRef.current?.classList.remove('is-active', 'is-closing', 'is-entering');
    animRef.current.view = 'setup';
    setView('setup');
  };

  const handleToggleHaptic = () => {
    const next: HapticMode = hapticMode === 'mechanical' ? 'silent' : 'mechanical';
    hapticRef.current?.setMode(next);
    setHapticMode(next);
  };

  const handleToggleFlip = () => {
    const s = animRef.current;
    const target: 0 | 1 = s.flipTarget === 0 ? 1 : 0;
    s.flipTarget = target;
    s.flipAnim = {
      from: s.flipProgress,
      to: target,
      startTime: performance.now(),
      duration: prefersReducedMotion() ? 120 : 820,
    };
  };

  const persistSrs = (card: Flashcard3DItem, quality: 1 | 4) => {
    const jour = aujourdhui();
    const prev = etat.flashcards?.[card.id] as EtatCarteSrs | undefined;
    const next = appliquerRevueSrs(prev, quality, jour);
    onReponse(card.id, next);
    trackTelemetryEvent('srs_review', {
      uniteId: card.unitId,
      quality,
      fromErrorLog: card.isErrorCard,
      cardId: card.id,
    });
    if (card.errorSrsId) {
      try {
        gradeMistakeRecall(card.errorSrsId, quality >= 4);
      } catch {
        // ignore storage errors
      }
    } else if (estCarteErreur(card.id) && errorIdDepuisCarte(card.id)) {
      const log = chargerErrorLog();
      const updated = appliquerClotureErreurSrs(log, card.id, next, quality, Date.parse(`${jour}T00:00:00Z`));
      if (updated !== log) sauverErrorLog(updated);
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(EVENT_SRS_UPDATED));
    }
  };

  const handleGrade = (knew: boolean) => {
    const s = animRef.current;
    if (s.isClosingCard || s.deck.length === 0) return;
    const card = s.deck[s.activeDeckIndex];
    if (!card) return;

    flipTriggerRef.current?.classList.add(knew ? 'flash-knew' : 'flash-missed');
    schedule(() => {
      closeCardAndReturn(() => {
        persistSrs(card, knew ? 4 : 1);
        if (knew) {
          const nextDeck = [...s.deck];
          nextDeck.splice(s.activeDeckIndex, 1);
          s.deck = nextDeck;
          s.masteredCount += 1;
          setDeck(nextDeck);
          setMasteredCount(s.masteredCount);
          // Sync real SRS traps counter after mastering a trap/error card
          const updatedTraps = card.isErrorCard
            ? Math.max(0, countTrapsQueue())
            : card.missed
              ? Math.max(0, s.trapsCount - 1)
              : s.trapsCount;
          s.trapsCount = updatedTraps;
          setTrapsCount(updatedTraps);
          if (nextDeck.length > 0) {
            s.ringPos = Math.min(s.activeDeckIndex, nextDeck.length - 1);
          }
        } else {
          const wasMissedOrError = card.missed || card.isErrorCard;
          const nextDeck = s.deck.map((item, i) =>
            i === s.activeDeckIndex ? { ...item, missed: true } : item,
          );
          s.deck = nextDeck;
          if (!wasMissedOrError) {
            s.trapsCount += 1;
          } else {
            s.trapsCount = Math.max(s.trapsCount, countTrapsQueue());
          }
          setDeck(nextDeck);
          setTrapsCount(s.trapsCount);
          s.ringPos = s.activeDeckIndex;
        }
      });
    }, 180);
  };

  const handleReviewTrapsFromSummary = () => {
    const traps = deck.filter((c) => c.missed || c.isErrorCard);
    launchDeck(traps.length > 0 ? traps : buildTrapsDeck());
  };

  const activeCard = deck[activeCardIdx] ?? deck[0];
  const progressPct = initialCount > 0 ? Math.round((masteredCount / initialCount) * 100) : 0;
  const allUnlockedSelected = unlockedUnitNums.every((n) => selectedUnits.has(n));

  return (
    <div
      className={`fc3d-shell ${activeTheme === 'light' ? 'is-light' : 'is-dark'}`}
      dir="rtl"
      data-testid="flashcards-shell"
      data-theme={activeTheme}
    >
      <div className="fc3d-app-frame">
        <div className="fc3d-ambient-bg" aria-hidden="true">
          <div className="fc3d-ambient-horizon" />
          <div className="fc3d-ambient-vignette" />
        </div>

        {/* ===================== ÉTAT 0 : SETUP ===================== */}
        <section
          ref={setupViewRef}
          className={`fc3d-view fc3d-view-setup ${view === 'setup' ? 'is-active' : ''}`}
          aria-label="إعداد الجلسة"
          data-testid="fc3d-setup-view"
        >
          <div className="fc3d-setup-topbar">
            <button
              type="button"
              className="fc3d-hud-pill fc3d-hud-btn"
              onClick={onFermer}
              aria-label="العودة"
            >
              <span>رجوع</span>
            </button>
          </div>

          <header className="fc3d-setup-brand">
            <div className="fc3d-brand-emblem">
              <BoussoleMark size={58} ariaLabel="" />
            </div>
            <h1 className="fc3d-setup-title">بوصلة العلوم</h1>
            <p className="fc3d-setup-subtitle">البطاقات التعليمية · علوم الطبيعة والحياة</p>
          </header>

          <div className="fc3d-setup-panel">
            <div className="fc3d-setup-group">
              <div className="fc3d-setup-label-row">
                <span className="fc3d-setup-label">اختر الوحدات</span>
                <button
                  type="button"
                  data-testid="fc3d-toggle-all-units"
                  className="fc3d-select-all-btn"
                  onClick={handleToggleAllUnlocked}
                >
                  {allUnlockedSelected ? 'إلغاء' : 'الكل'}
                </button>
              </div>
              <div
                className="fc3d-unit-grid"
                style={estMath ? { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', justifyContent: 'center' } : undefined}
              >
                {unitesFiliere.map((u) => {
                  const locked = !estUniteDebloquee(u.id, passEtatEffectif);
                  const selected = !locked && selectedUnits.has(u.numero);
                  const numAff = getNumeroAfficheUnite(u.id, filiereActive);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      data-testid={`fc3d-unit-${u.id}`}
                      className={`fc3d-unit-chip ${selected ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                      onClick={() => handleToggleUnit(u.numero, u.id)}
                      aria-label={locked ? `الوحدة ${numAff} مقفلة — Pass Bac` : `الوحدة ${numAff}`}
                    >
                      <span>و<bdi dir="ltr">{numAff}</bdi></span>
                      {locked && <Lock size={12} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fc3d-setup-group">
              <div className="fc3d-setup-label">حجم الحزمة</div>
              <div className="fc3d-pack-size-row">
                {PACK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    data-testid={`fc3d-size-${sz}`}
                    className={`fc3d-size-chip ${packSize === sz ? 'is-active' : ''}`}
                    onClick={() => setPackSize(sz)}
                  >
                    <bdi dir="ltr">{sz}</bdi>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="fc3d-start-btn"
              className="fc3d-start-btn"
              onClick={handleStartSession}
            >
              <span>ابدأ الجلسة</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </section>

        {/* ===================== ÉTAT 1 : BAGUE 3D ===================== */}
        <section
          ref={ringViewRef}
          className={`fc3d-view fc3d-view-ring ${view === 'ring' ? 'is-active' : ''}`}
          aria-label="حلقة البطاقات"
          data-testid="fc3d-ring-view"
        >
          <header className="fc3d-hud-top">
            <div className="fc3d-hud-left-group">
              <button
                type="button"
                data-testid="fc3d-back-setup-btn"
                className="fc3d-hud-pill fc3d-hud-btn"
                onClick={handleOpenSetup}
                aria-label="إعدادات الجلسة"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3m0 14v3M2 12h3m14 0h3" strokeLinecap="round" />
                </svg>
                <span>الوحدات</span>
              </button>

              <button
                type="button"
                data-testid="fc3d-haptic-toggle"
                className={`fc3d-hud-pill fc3d-hud-btn fc3d-hud-haptic-btn ${hapticMode === 'mechanical' ? 'is-mechanical' : 'is-silent'}`}
                onClick={handleToggleHaptic}
                aria-label={hapticMode === 'mechanical' ? 'اهتزاز ميكانيكي' : 'صامت'}
                aria-pressed={hapticMode === 'mechanical'}
                title={hapticMode === 'mechanical' ? 'اهتزاز ميكانيكي' : 'صامت'}
              >
                {hapticMode === 'mechanical' ? (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="4" width="8" height="16" rx="2" />
                    <path d="M4.5 9.5v5M2 11v2M19.5 9.5v5M22 11v2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="8" y="4" width="8" height="16" rx="2" />
                    <path d="M3 3l18 18" />
                  </svg>
                )}
              </button>
            </div>

            <div className="fc3d-hud-center-badge" data-testid="fc3d-remaining-badge">
              <span className="fc3d-hud-dot" />
              <span><bdi dir="ltr">{deck.length}</bdi> بطاقة</span>
            </div>

            <div className="fc3d-hud-pill fc3d-hud-traps" aria-label="الذاكرة والفخاخ">
              <span className="fc3d-traps-label">الذاكرة والفخاخ</span>
              <span className="fc3d-traps-num" data-testid="fc3d-traps-count"><bdi dir="ltr">{trapsCount}</bdi></span>
            </div>
          </header>

          <div className="fc3d-ring-brand-header">
            <div className="fc3d-ring-brand-title-row">
              <BoussoleMark size={26} ariaLabel="" className="fc3d-ring-brand-icon" />
              <span className="fc3d-ring-brand-name">بوصلة العلوم</span>
            </div>
            <div className="fc3d-ring-brand-sub">
              {initialMode === 'traps' ? 'مراجعة الذاكرة والفخاخ' : 'البطاقات التعليمية'}
            </div>
          </div>

          <div ref={ringStageRef} className="fc3d-ring-stage">
            <div className="fc3d-ring-glow-ellipse" aria-hidden="true" />
            <div className="fc3d-ring-scene">
              <div className="fc3d-ring-plane">
                <div ref={ringImageRotatorRef} className="fc3d-ring-image-rotator">
                  <img
                    className="fc3d-ring-asset-img"
                    src="/assets/flashcards/compass-ring-v1.webp"
                    alt="حلقة بوصلة العلوم"
                    draggable={false}
                  />
                </div>
                <div className="fc3d-ring-inner-mask" aria-hidden="true" />
                <div ref={degreeLayerRef} className="fc3d-degree-layer" aria-hidden="true" />
                <div ref={shadowLayerRef} className="fc3d-shadow-layer" aria-hidden="true" />
                <div ref={cardOrbitLayerRef} className="fc3d-card-orbit-layer" />
              </div>
            </div>

            <div className="fc3d-center-pointer" aria-hidden="true">
              <svg viewBox="0 0 24 30" className="fc3d-pointer-svg" fill="none">
                <path d="M12 1L18.5 16L12 13L5.5 16L12 1Z" fill="url(#fc3dPtrGrad)" stroke="#E8F0EE" strokeWidth="1" strokeLinejoin="round" />
                <line x1="12" y1="13" x2="12" y2="28" stroke="#D5E0DE" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="12" cy="14" r="1.8" fill="#07120E" stroke="#E5ECEA" strokeWidth="0.9" />
                <defs>
                  <linearGradient id="fc3dPtrGrad" x1="12" y1="1" x2="12" y2="16" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6EE7B7" />
                    <stop offset="0.6" stopColor="#10B981" />
                    <stop offset="1" stopColor="#065F46" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <footer className="fc3d-ring-footer">
            <p className="fc3d-ring-hint">←&nbsp;&nbsp;اسحب للتصفّح · انقر للكشف&nbsp;&nbsp;→</p>
          </footer>
        </section>

        {/* ===================== ÉTAT 2 : CARTE & FLIP 820ms ===================== */}
        <section
          ref={cardViewRef}
          className={`fc3d-view fc3d-view-card ${view === 'card' ? 'is-active' : ''}`}
          aria-label="عرض البطاقة"
          data-testid="fc3d-card-view"
        >
          <header className="fc3d-card-top-arc">
            <div className="fc3d-mini-arc-shell" aria-hidden="true">
              <svg viewBox="0 0 390 64" className="fc3d-mini-arc-svg" fill="none" style={{ color: 'var(--fc3d-arc-stroke)' }}>
                <path d="M -8 56 Q 195 -8 398 56" stroke="var(--fc3d-arc-stroke)" strokeWidth="1.3" />
                <path d="M -8 61 Q 195 -3 398 61" stroke="#10B981" strokeOpacity="0.4" strokeWidth="0.9" />
                <g ref={horologyTicksRef} />
                <path d="M195 25L190 15H200L195 25Z" fill="#059669" stroke="#E5ECEA" strokeWidth="0.9" strokeLinejoin="round" />
              </svg>
              <div ref={arcCurrDegRef} className="fc3d-arc-deg-readout" dir="ltr">
                {activeCardIdx + 1}°
              </div>
            </div>

            <div className="fc3d-card-hud-row">
              <button
                type="button"
                className="fc3d-hud-pill fc3d-hud-btn"
                onClick={() => closeCardAndReturn()}
                aria-label="العودة إلى الحلقة"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>الحلقة</span>
              </button>

              <div className="fc3d-progress-track-wrap">
                <div className="fc3d-progress-track">
                  <div className="fc3d-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
                <span className="fc3d-progress-label">
                  <bdi dir="ltr">{masteredCount}</bdi> من <bdi dir="ltr">{initialCount}</bdi>
                </span>
              </div>

              <div className="fc3d-hud-pill fc3d-hud-traps">
                <span className="fc3d-traps-label">الذاكرة والفخاخ</span>
                <span className="fc3d-traps-num"><bdi dir="ltr">{trapsCount}</bdi></span>
              </div>
            </div>
          </header>

          <div className="fc3d-card-ring-echo" aria-hidden="true">
            <img src="/assets/flashcards/compass-ring-v1.webp" alt="" draggable={false} />
          </div>

          <main className="fc3d-card-stage">
            <div ref={cardGroundShadowRef} className="fc3d-card-ground-shadow" aria-hidden="true" />

            <div
              ref={flipTriggerRef}
              data-testid="fc3d-flip-trigger"
              className="fc3d-card-3d-wrapper is-settled-front"
              role="button"
              tabIndex={0}
              aria-label="اقلب البطاقة"
              onClick={handleToggleFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleFlip();
                }
              }}
            >
              <div ref={card3dBodyRef} className="fc3d-card-3d-body">
                <div className="fc3d-card-thickness l1" aria-hidden="true" />
                <div className="fc3d-card-thickness l2" aria-hidden="true" />
                <div className="fc3d-card-thickness l3" aria-hidden="true" />
                <div className="fc3d-card-thickness l4" aria-hidden="true" />
                <div className="fc3d-card-thickness l5" aria-hidden="true" />
                <div className="fc3d-card-thickness l6" aria-hidden="true" />
                <div ref={cardEdgeSheenRef} className="fc3d-card-edge-sheen" aria-hidden="true" />

                {/* RECTO */}
                <article className="fc3d-card-face fc3d-card-front">
                  <div className="fc3d-face-engraving fc3d-front-engraving" aria-hidden="true">
                    <img src={getUnitBgSrc(activeCard?.unitId ?? 'u1')} alt="" draggable={false} />
                    <div className="fc3d-front-radial-mask" />
                  </div>
                  <div className="fc3d-front-inner-frame" aria-hidden="true" />
                  <div ref={frontSheenRef} className="fc3d-face-sheen" aria-hidden="true" />

                  <div className="fc3d-front-top-bar">
                    <span className="fc3d-front-unit-badge">{activeCard?.unitLabel}</span>
                    {activeCard?.isErrorCard && <span className="fc3d-front-error-badge">من أخطائي</span>}
                  </div>

                  <div className="fc3d-front-center-content">
                    <div className="fc3d-front-compass-ornament" aria-hidden="true">
                      <span className="fc3d-orn-line" />
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                        <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" stroke="#10B981" strokeWidth="1.3" fill="#10B981" fillOpacity="0.22" />
                      </svg>
                      <span className="fc3d-orn-line" />
                    </div>
                    <p className="fc3d-card-question">{activeCard ? renderScientificText(activeCard.question) : null}</p>
                  </div>

                  <div className="fc3d-front-bottom-action">
                    <span className="fc3d-flip-cue-btn">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" strokeLinecap="round" />
                        <path d="M21 3v5h-5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" strokeLinecap="round" />
                      </svg>
                      <span>اقلب البطاقة</span>
                    </span>
                  </div>
                </article>

                {/* VERSO */}
                <article className="fc3d-card-face fc3d-card-back">
                  <div className="fc3d-face-engraving fc3d-back-engraving" aria-hidden="true">
                    <img src={getUnitBgSrc(activeCard?.unitId ?? 'u1')} alt="" draggable={false} />
                    <div className="fc3d-back-radial-mask" />
                  </div>
                  <div className="fc3d-back-inner-frame" aria-hidden="true" />
                  <div ref={backSheenRef} className="fc3d-face-sheen" aria-hidden="true" />

                  <header className="fc3d-back-header-band">
                    <div className="fc3d-back-band-inner">
                      {activeCard?.keyTerm ? (
                        <>
                          <span className="fc3d-back-band-title">المصطلح المفتاحي</span>
                          <span className="fc3d-back-band-term">
                            {renderScientificText(activeCard.keyTerm)}
                          </span>
                        </>
                      ) : (
                        <span className="fc3d-back-band-term">الإجابة النموذجية</span>
                      )}
                    </div>
                  </header>

                  <div className="fc3d-back-body">
                    <div className="fc3d-back-answer-block">
                      <p className="fc3d-card-answer">{activeCard ? renderScientificText(activeCard.answer) : null}</p>
                      {activeCard && activeCard.bullets.length > 0 && (
                        <ul className="fc3d-card-bullets">
                          {activeCard.bullets.map((b, i) => (
                            <li key={i}>{renderScientificText(b)}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {activeCard?.trap && (
                      <div className="fc3d-exam-trap-box">
                        <div className="fc3d-trap-box-header">
                          <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
                            <path d="M10 2.5L18 16.5H2L10 2.5Z" stroke="#9A3412" strokeWidth="1.6" strokeLinejoin="round" />
                            <path d="M10 8v4M10 14.3h.01" stroke="#9A3412" strokeWidth="1.6" strokeLinecap="round" />
                          </svg>
                          <span>فخّ الامتحان</span>
                        </div>
                        <p className="fc3d-trap-box-text">{renderScientificText(activeCard.trap)}</p>
                      </div>
                    )}
                  </div>

                  <footer className="fc3d-back-footer-meta">
                    <span>{activeCard?.unitLabel}</span>
                    <span className="fc3d-back-tap-hint">اضغط للرجوع إلى السؤال</span>
                  </footer>
                </article>
              </div>
            </div>
          </main>

          <footer ref={evalBarRef} className="fc3d-eval-bar">
            <button
              type="button"
              data-testid="fc3d-btn-knew"
              className="fc3d-eval-btn fc3d-eval-knew"
              onClick={(e) => {
                e.stopPropagation();
                handleGrade(true);
              }}
            >
              <span>✓</span>
              <span>عرفتها</span>
            </button>
            <button
              type="button"
              data-testid="fc3d-btn-missed"
              className="fc3d-eval-btn fc3d-eval-missed"
              onClick={(e) => {
                e.stopPropagation();
                handleGrade(false);
              }}
            >
              <span>✕</span>
              <span>ما عرفتهاش</span>
            </button>
          </footer>
        </section>

        {/* ===================== ÉCRAN VIDE (TRAPS = 0) ===================== */}
        {isTrapsEmpty && view === 'ring' && (
          <div className="fc3d-done-banner" data-testid="fc3d-traps-empty">
            <div className="fc3d-done-card">
              <div className="fc3d-done-icon">✓</div>
              <h2>لا توجد فخاخ مسجّلة حاليًا</h2>
              <p>سجلّ الأخطاء والفخاخ نظيف تمامًا. يمكنك بدء جلسة مراجعة عادية الآن.</p>
              <button type="button" className="fc3d-start-btn" onClick={handleOpenSetup}>
                ابدأ جلسة عادية
              </button>
              <button type="button" className="fc3d-secondary-btn" onClick={onFermer}>
                العودة
              </button>
            </div>
          </div>
        )}

        {/* ===================== ÉCRAN BILAN DE FIN (M === 0) ===================== */}
        {showDoneBanner && (
          <div className="fc3d-done-banner" data-testid="fc3d-done-banner">
            <div className="fc3d-done-card">
              <div className="fc3d-done-icon">✓</div>
              <h2>أحسنت! اكتملت الحزمة</h2>
              <p>تم إنهاء مراجعة جميع بطاقات هذه الجلسة بنجاح.</p>
              <div className="fc3d-done-stats">
                <div className="fc3d-done-stat">المتقَنة: <bdi dir="ltr">{masteredCount}</bdi></div>
                <div className="fc3d-done-stat">الفخاخ: <bdi dir="ltr">{trapsCount}</bdi></div>
              </div>
              {trapsCount > 0 && (
                <button
                  type="button"
                  data-testid="fc3d-review-traps-btn"
                  className="fc3d-start-btn"
                  onClick={handleReviewTrapsFromSummary}
                >
                  راجع الفخاخ في الحلقة
                </button>
              )}
              <button
                type="button"
                data-testid="fc3d-new-session-btn"
                className={trapsCount > 0 ? 'fc3d-secondary-btn' : 'fc3d-start-btn'}
                onClick={handleOpenSetup}
              >
                جلسة جديدة
              </button>
              <button type="button" className="fc3d-secondary-btn" onClick={onFermer}>
                العودة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
