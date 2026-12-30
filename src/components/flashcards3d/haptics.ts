import type { HapticEventType, HapticLogEntry, HapticMode } from './types';

export const HAPTIC_STORAGE_KEY = 'boussole_haptic_mode';
export const HAPTIC_DRAG_THROTTLE_MS = 50;

declare global {
  interface Window {
    __hapticLog?: HapticLogEntry[];
    __getHapticMode?: () => HapticMode;
    __clearHapticLog?: () => void;
  }
}

export function loadHapticMode(): HapticMode {
  try {
    if (typeof localStorage === 'undefined') return 'mechanical';
    return localStorage.getItem(HAPTIC_STORAGE_KEY) === 'silent' ? 'silent' : 'mechanical';
  } catch {
    return 'mechanical';
  }
}

export function saveHapticMode(mode: HapticMode): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HAPTIC_STORAGE_KEY, mode);
    }
  } catch {
    // ignore storage errors
  }
}

export function ensureHapticLog(): HapticLogEntry[] {
  if (typeof window === 'undefined') return [];
  if (!Array.isArray(window.__hapticLog)) {
    window.__hapticLog = [];
  }
  return window.__hapticLog;
}

export interface HapticController {
  getMode: () => HapticMode;
  setMode: (mode: HapticMode) => void;
  trigger: (event: HapticEventType, ms: 10 | 14) => boolean;
  clearLog: () => void;
}

export function createHapticController(initialMode?: HapticMode): HapticController {
  let mode: HapticMode = initialMode ?? loadHapticMode();
  let lastTickMs = 0;
  ensureHapticLog();

  return {
    getMode: () => mode,
    setMode: (next: HapticMode) => {
      mode = next === 'silent' ? 'silent' : 'mechanical';
      saveHapticMode(mode);
    },
    trigger: (event: HapticEventType, ms: 10 | 14) => {
      if (mode !== 'mechanical') return false;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (event === 'degree_tick') {
        if (now - lastTickMs < HAPTIC_DRAG_THROTTLE_MS) return false;
        lastTickMs = now;
      }
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(ms);
        }
      } catch {
        // ignore environments without vibrate support
      }
      const log = ensureHapticLog();
      log.push({
        event,
        ms,
        mode,
        t: Math.round(now),
      });
      return true;
    },
    clearLog: () => {
      const log = ensureHapticLog();
      log.length = 0;
    },
  };
}
