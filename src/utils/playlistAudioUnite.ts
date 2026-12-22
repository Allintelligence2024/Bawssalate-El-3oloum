// منطق قائمة المراجعة الصوتية المتتابعة لوحدة كاملة («مراجعة بالصوت في الطرونسبور»).
// يرتّب ملخّصات دروس الوحدة وفق ترتيب البرنامج الرسمي ويحسب المدّة الكلّية والانتقال التلقائي.

import type { PisteAudioLecon } from '../data/audioLecons';
import { UNITE_PAR_ID } from '../data/programme';

export interface PlaylistAudioUnite {
  uniteId: string;
  uniteTitre: string;
  pistes: PisteAudioLecon[];
  dureeTotaleSecondes: number;
}

/**
 * يبني قائمة تشغيل صوتية مرتّبة لدروس وحدة محدّدة وفق ترتيب `UNITE_PAR_ID[uniteId].lessonIds`.
 */
export function construirePlaylistUnite(
  uniteId: string,
  toutesLesPistes: readonly PisteAudioLecon[],
): PlaylistAudioUnite {
  const unite = UNITE_PAR_ID[uniteId];
  if (!unite) {
    return { uniteId, uniteTitre: '', pistes: [], dureeTotaleSecondes: 0 };
  }

  const parLecon = new Map<string, PisteAudioLecon>();
  for (const p of toutesLesPistes) {
    if (p.uniteId === uniteId) {
      parLecon.set(p.lessonId, p);
    }
  }

  const pistes: PisteAudioLecon[] = [];
  for (const lid of unite.lessonIds) {
    const piste = parLecon.get(lid);
    if (piste) pistes.push(piste);
  }
  // أيّ مسار إضافي ينتمي للوحدة خارج الترتيب الأساسي يُضاف في النهاية دون فقدان
  for (const p of toutesLesPistes) {
    if (p.uniteId === uniteId && !pistes.some((x) => x.lessonId === p.lessonId)) {
      pistes.push(p);
    }
  }

  const dureeTotaleSecondes = pistes.reduce(
    (acc, p) => acc + (Number.isFinite(p.dureeSecondes) && p.dureeSecondes > 0 ? p.dureeSecondes : 0),
    0,
  );

  return {
    uniteId,
    uniteTitre: unite.titre,
    pistes,
    dureeTotaleSecondes,
  };
}

/**
 * يحسب فهرس الدرس التالي عند انتهاء المسار الحالي.
 * يعيد `null` عند بلوغ آخر درس أو عند تعطيل التتابع التلقائي.
 */
export function indexPisteSuivante(
  indexActuel: number,
  total: number,
  enchainerAuto = true,
): number | null {
  if (!enchainerAuto || total <= 0) return null;
  const suivant = indexActuel + 1;
  return suivant < total ? suivant : null;
}

/** يحسب فهرس الدرس السابق مع تثبيت آمن عند الصفر. */
export function indexPistePrecedente(indexActuel: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, indexActuel - 1));
}

/** صياغة عربية لطيفة لمدّة القائمة الكلّية (مثل «4 د 20 ث» أو «5 د»). */
export function formatDureePlaylistAr(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  const min = Math.floor(s / 60);
  const reste = s % 60;
  if (min === 0) return `${reste} ث`;
  if (reste === 0) return `${min} د`;
  return `${min} د ${reste} ث`;
}
