// src/utils/defiPartage.ts
// تحدّي الأصدقاء 100% بدون إنترنت ولا خادم:
// يشفّر رمز الوحدة + بذرة حتمية (seed) + علامة الصديق داخل رابط خفيف:
//   ?challenge=u3-4821&score=4&from=4
// أيّ تلميذ يفتح نفس الرابط يحصل على نفس الـ 5 أسئلة بالضبط وبنفس الترتيب، ويقارن نتيجته مباشرة!

import { UNITE_PAR_ID } from '../data/programme';

export interface DefiAmi {
  uniteId: string;
  seed: number;
  scoreAmi?: number;
  totalAmi?: number;
  lessonId?: string;
}

export function creerSeedDefi(): number {
  return Math.floor(1000 + Math.random() * 8999);
}

export function encoderLienDefi(
  originEtChemin: string,
  defi: DefiAmi,
): string {
  const base = originEtChemin.split('?')[0].split('#')[0];
  const params = new URLSearchParams();
  const code = `${defi.uniteId}-${Math.abs(Math.floor(defi.seed)) % 100000}`;
  params.set('challenge', code);
  if (defi.scoreAmi !== undefined) {
    params.set('score', String(Math.max(0, Math.min(5, Math.floor(defi.scoreAmi)))));
  }
  if (defi.totalAmi !== undefined) {
    params.set('total', String(Math.max(1, Math.min(10, Math.floor(defi.totalAmi)))));
  }
  if (defi.lessonId) {
    params.set('lesson', defi.lessonId);
  }
  return `${base}?${params.toString()}`;
}

export function decoderDefiDepuisSearch(search: string): DefiAmi | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const raw = params.get('challenge')?.trim();
  if (!raw) return null;
  const match = raw.match(/^(u\d{1,2})-(\d{1,6})$/);
  if (!match) return null;
  const [, uniteId, seedStr] = match;
  if (!UNITE_PAR_ID[uniteId]) return null;
  const seed = Number.parseInt(seedStr, 10);
  if (!Number.isFinite(seed) || seed < 0) return null;

  const scoreRaw = params.get('score');
  const totalRaw = params.get('total');
  const lessonRaw = params.get('lesson')?.trim() || undefined;

  const scoreAmi =
    scoreRaw !== null && /^\d+$/.test(scoreRaw)
      ? Math.max(0, Math.min(10, Number.parseInt(scoreRaw, 10)))
      : undefined;
  const totalAmi =
    totalRaw !== null && /^\d+$/.test(totalRaw)
      ? Math.max(1, Math.min(10, Number.parseInt(totalRaw, 10)))
      : 5;

  return {
    uniteId,
    seed,
    scoreAmi,
    totalAmi,
    lessonId: lessonRaw,
  };
}

export function messagePartageDefi(
  uniteTitre: string,
  score: number,
  total: number,
  lien: string,
): string {
  return `جبت ${score}/${total} في تحدّي «${uniteTitre}» (بوصلة العلوم — باك علوم تجريبية) 🔥\nتقدر تفوتني بنفس الـ 5 أسئلة بالضبط؟ جرّب هنا:\n${lien}`;
}
