export function tapLight(): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }
  } catch {
    // no-op: vibration not supported
  }
}

export function tapSuccess(): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([12, 30, 20]);
    }
  } catch {
    // no-op
  }
}

export function tapWarning(): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([30, 40, 30]);
    }
  } catch {
    // no-op
  }
}
