// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WILAYAS } from '../../data/wilayas';
import {
  BAC_BIRTH_YEARS,
  STUDENT_ACTIVITY_MAX_BYTES,
  _resetStudentSyncForTest,
  _setStudentSyncClientForTest,
  buildActivityPayload,
  flushStudentSync,
  getTrialActionsCount,
  hasPendingActivitySync,
  isStudentProfileComplete,
  loadStudentProfile,
  mergeDeviceToUser,
  recordStudentAnswer,
  registerLearningAction,
  saveStudentProfile,
  shouldTriggerSoftGate,
  validateStudentProfile,
} from '../studentSync';
import { recordMistake } from '../errorSrs';

function setOnline(online: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value: online,
  });
}

describe('studentSync & soft-gate', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetStudentSyncForTest();
    setOnline(true);
  });

  afterEach(() => {
    _resetStudentSyncForTest();
    vi.restoreAllMocks();
  });

  it('expose les 58 wilayas d’Algérie (01 à 58) et les années Bac 2005–2011 en tête', () => {
    expect(WILAYAS).toHaveLength(58);
    expect(WILAYAS[0].code).toBe('01');
    expect(WILAYAS[15]).toMatchObject({ code: '16', nom: 'الجزائر' });
    expect(WILAYAS[57].code).toBe('58');
    expect(BAC_BIRTH_YEARS.slice(0, 7)).toEqual([2008, 2009, 2007, 2010, 2006, 2011, 2005]);
  });

  it('laisse passer 2 actions libres, déclenche à la 3e, puis ne redemande jamais après profil complété', () => {
    const a1 = registerLearningAction();
    expect(a1.shouldOpenGate).toBe(false);
    expect(a1.count).toBe(1);
    expect(shouldTriggerSoftGate()).toBe(false);

    const a2 = registerLearningAction();
    expect(a2.shouldOpenGate).toBe(false);
    expect(a2.count).toBe(2);
    expect(shouldTriggerSoftGate()).toBe(true);

    const a3 = registerLearningAction();
    expect(a3.shouldOpenGate).toBe(true);
    expect(a3.count).toBe(3);

    const validation = validateStudentProfile({
      username: 'أمين',
      wilayaCode: 16,
      birthDate: '2008-05-14',
      usualSvtNote: 14.5,
      usualSvtBand: '12-15',
      authProvider: 'offline_local',
    });
    expect(validation.valid).toBe(true);
    saveStudentProfile(validation.normalized!);
    expect(isStudentProfileComplete()).toBe(true);
    expect(shouldTriggerSoftGate()).toBe(false);

    const a4 = registerLearningAction();
    expect(a4.shouldOpenGate).toBe(false);
    expect(getTrialActionsCount()).toBe(3);
  });

  it('valide proprement le profil élève (username, wilaya 1..58, date, note SVT)', () => {
    expect(
      validateStudentProfile({
        username: 'أ',
        wilayaCode: 16,
        birthDate: '2008-01-01',
        usualSvtBand: '12-15',
      }).valid,
    ).toBe(false);

    expect(
      validateStudentProfile({
        username: 'سارة',
        wilayaCode: 59,
        birthDate: '2008-01-01',
        usualSvtBand: '12-15',
      }).valid,
    ).toBe(false);

    expect(
      validateStudentProfile({
        username: 'سارة',
        wilayaCode: 31,
        birthDate: '2008-02-30',
        usualSvtBand: '12-15',
      }).valid,
    ).toBe(false);

    expect(
      validateStudentProfile({
        username: 'سارة',
        wilayaCode: 31,
        birthDate: '2008-03-10',
        usualSvtNote: 22,
        usualSvtBand: '15+',
      }).valid,
    ).toBe(false);

    const ok = validateStudentProfile({
      username: '  سارة   بن علي ',
      wilayaCode: 31,
      birthDate: '2008-03-10',
      usualSvtNote: 16.25,
    });
    expect(ok.valid).toBe(true);
    expect(ok.normalized?.username).toBe('سارة بن علي');
    expect(ok.normalized?.wilayaName).toBe('وهران');
    expect(ok.normalized?.usualSvtBand).toBe('15+');
  });

  it('conserve la file hors-ligne sans erreur puis synchronise un invité via sync_guest_activity', async () => {
    const rpcSpy = vi.fn().mockResolvedValue({ error: null });
    const upsertSpy = vi.fn().mockResolvedValue({ error: null });

    _setStudentSyncClientForTest({
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      },
      from: vi.fn().mockReturnValue({ upsert: upsertSpy }),
      rpc: rpcSpy,
    } as unknown as Parameters<typeof _setStudentSyncClientForTest>[0]);

    recordStudentAnswer({ id: 'ex-1', kind: 'exercise', scorePct: 80, correct: true, unitId: 'u1' });
    recordMistake({
      id: 'station:u1:trap1',
      source: 'station',
      unitId: 'u1',
      titleAr: 'خطأ في الاستنساخ',
      mistakeSummaryAr: 'خلط بين ARNm و ADN',
      correctRuleAr: 'الـ ARNm يحوي اليوراسيل U',
      questionPromptAr: 'ما القاعدة المميزة لـ ARNm؟',
      options: ['T', 'U'],
      correctIndex: 1,
    });

    // Mode avion : mise en file silencieuse
    setOnline(false);
    const offRes = await flushStudentSync({ force: true });
    expect(offRes.status).toBe('queued_offline');
    expect(hasPendingActivitySync()).toBe(true);
    expect(rpcSpy).not.toHaveBeenCalled();

    // Retour en ligne : appel RPC sync_guest_activity
    setOnline(true);
    const onRes = await flushStudentSync({ force: true });
    expect(onRes.status).toBe('synced_guest');
    expect(hasPendingActivitySync()).toBe(false);
    expect(rpcSpy).toHaveBeenCalledWith(
      'sync_guest_activity',
      expect.objectContaining({
        p_device_ref: expect.any(String),
        p_answers: expect.arrayContaining([expect.objectContaining({ id: 'ex-1' })]),
        p_mistakes: expect.arrayContaining([expect.objectContaining({ id: 'station:u1:trap1' })]),
      }),
    );

    const payload = buildActivityPayload();
    const totalBytes = new TextEncoder().encode(
      JSON.stringify(payload.answers) +
        JSON.stringify(payload.mistakes) +
        JSON.stringify(payload.progress),
    ).byteLength;
    expect(totalBytes).toBeLessThanOrEqual(STUDENT_ACTIVITY_MAX_BYTES);
  });

  it('fusionne device_ref vers user_id et synchronise student_profiles lors de la connexion', async () => {
    const rpcSpy = vi.fn().mockResolvedValue({ error: null });
    const profileUpsert = vi.fn().mockResolvedValue({ error: null });
    const activityUpsert = vi.fn().mockResolvedValue({ error: null });
    const fromSpy = vi.fn((table: string) => {
      if (table === 'student_profiles') return { upsert: profileUpsert };
      return { upsert: activityUpsert };
    });

    _setStudentSyncClientForTest({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: { user: { id: 'user-uuid-1234' } } },
          error: null,
        }),
      },
      from: fromSpy,
      rpc: rpcSpy,
    } as unknown as Parameters<typeof _setStudentSyncClientForTest>[0]);

    const profile = validateStudentProfile({
      username: 'يوسف',
      wilayaCode: 16,
      birthDate: '2009-04-20',
      usualSvtBand: '10-12',
      authProvider: 'offline_local',
    }).normalized!;
    saveStudentProfile(profile);

    recordStudentAnswer({ id: 'bac-2025-1', kind: 'bac', scorePct: 75, unitId: 'u2' });

    const merged = await mergeDeviceToUser('user-uuid-1234', 'google');
    expect(merged.status).toBe('synced_user');
    expect(merged.merged).toBe(true);
    expect(rpcSpy).toHaveBeenCalledWith('claim_device_activity', {
      p_device_ref: profile.deviceRef,
    });
    expect(activityUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        device_ref: profile.deviceRef,
        user_id: 'user-uuid-1234',
      }),
      { onConflict: 'device_ref' },
    );
    expect(profileUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'user-uuid-1234',
        username: 'يوسف',
        wilaya_code: 16,
        auth_provider: 'google',
      }),
      { onConflict: 'user_id' },
    );

    const updated = loadStudentProfile();
    expect(updated?.userId).toBe('user-uuid-1234');
    expect(updated?.authProvider).toBe('google');
    expect(updated?.synced).toBe(true);
  });
});
