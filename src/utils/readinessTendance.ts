// src/utils/readinessTendance.ts
// دالة خفيفة لحساب تطوّر جاهزية الباك (/20) دون استيراد محرّك الاختبار الكامل أو بنك QCM_LECONS في حزمة الإقلاع.

import type { ExamenReadinessRecord } from '../types';

export interface TendanceReadiness {
  total: number;
  premiereNote: number | null;
  derniereNote: number | null;
  meilleureNote: number | null;
  delta: number | null;
}

function arrondirQuart(v: number): number {
  return Math.round(v * 4) / 4;
}

export function calculerTendanceReadiness(
  historique: ExamenReadinessRecord[] | undefined,
): TendanceReadiness {
  const liste = historique ?? [];
  if (liste.length === 0) {
    return {
      total: 0,
      premiereNote: null,
      derniereNote: null,
      meilleureNote: null,
      delta: null,
    };
  }
  const premiereNote = liste[0].noteSur20;
  const derniereNote = liste[liste.length - 1].noteSur20;
  const meilleureNote = Math.max(...liste.map((x) => x.noteSur20));
  const delta = liste.length >= 2 ? arrondirQuart(derniereNote - premiereNote) : null;
  return {
    total: liste.length,
    premiereNote,
    derniereNote,
    meilleureNote,
    delta,
  };
}
