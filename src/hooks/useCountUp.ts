// عدّاد رقمي سلس (550ms ease-out cubic) يحترم prefers-reduced-motion وبيئات الاختبار.

import { useEffect, useRef, useState } from 'react';

export function useCountUp(cible: number, dureeMs = 550): number {
  const [valeur, setValeur] = useState<number>(cible);
  const precRef = useRef<number>(cible);

  useEffect(() => {
    const fin = Number.isFinite(cible) ? cible : 0;
    const estNavigateur =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function';
    const reduit =
      estNavigateur &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!estNavigateur || reduit || dureeMs <= 0) {
      precRef.current = fin;
      setValeur(fin);
      return;
    }

    const depart = precRef.current === fin ? 0 : precRef.current;
    precRef.current = fin;
    if (depart === fin) {
      setValeur(fin);
      return;
    }

    let rafId = 0;
    const t0 = performance.now();

    const step = (maintenant: number) => {
      const t = Math.max(0, Math.min(1, (maintenant - t0) / dureeMs));
      const ease = 1 - Math.pow(1 - t, 3);
      const courant = depart + (fin - depart) * ease;
      setValeur(Number.isInteger(fin) ? Math.round(courant) : Math.round(courant * 10) / 10);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setValeur(fin);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [cible, dureeMs]);

  return valeur;
}
