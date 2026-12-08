import { describe, expect, it } from 'vitest';
import { AUDIO_LECONS } from '../../data/audioLecons';
import { UNITE_PAR_ID, UNITES } from '../../data/programme';
import {
  construirePlaylistUnite,
  formatDureePlaylistAr,
  indexPistePrecedente,
  indexPisteSuivante,
} from '../playlistAudioUnite';

describe('playlistAudioUnite — مراجعة بالصوت في الطرونسبور', () => {
  it('يرتّب مسارات الوحدة 3 وفق ترتيب الدروس الرسمي ويحسب المدّة الكلّية', () => {
    const playlist = construirePlaylistUnite('u3', AUDIO_LECONS);
    const unite3 = UNITE_PAR_ID['u3'];
    expect(playlist.uniteId).toBe('u3');
    expect(playlist.uniteTitre).toBe(unite3.titre);
    expect(playlist.pistes.map((p) => p.lessonId)).toEqual(unite3.lessonIds);
    expect(playlist.pistes.length).toBeGreaterThanOrEqual(4);
    expect(playlist.dureeTotaleSecondes).toBeGreaterThan(120);
  });

  it('يغطّي جميع الوحدات الـ 11 الرسمية بمسارات صالحة', () => {
    for (const u of UNITES) {
      const playlist = construirePlaylistUnite(u.id, AUDIO_LECONS);
      expect(playlist.pistes.length, u.id).toBeGreaterThan(0);
      expect(playlist.pistes.every((p) => p.texteAr.trim().length > 20), u.id).toBe(true);
    }
  });

  it('يعيد قائمة فارغة بأمان لوحدة غير موجودة', () => {
    const playlist = construirePlaylistUnite('u99', AUDIO_LECONS);
    expect(playlist.pistes).toEqual([]);
    expect(playlist.dureeTotaleSecondes).toBe(0);
  });

  it('يحسب الانتقال التلقائي والسابق بدقّة', () => {
    expect(indexPisteSuivante(0, 5, true)).toBe(1);
    expect(indexPisteSuivante(3, 5, true)).toBe(4);
    expect(indexPisteSuivante(4, 5, true)).toBeNull();
    expect(indexPisteSuivante(1, 5, false)).toBeNull();
    expect(indexPistePrecedente(0, 5)).toBe(0);
    expect(indexPistePrecedente(2, 5)).toBe(1);
  });

  it('ينسّق مدّة القائمة بالعربية بوضوح', () => {
    expect(formatDureePlaylistAr(45)).toBe('45 ث');
    expect(formatDureePlaylistAr(180)).toBe('3 د');
    expect(formatDureePlaylistAr(265)).toBe('4 د 25 ث');
  });
});
