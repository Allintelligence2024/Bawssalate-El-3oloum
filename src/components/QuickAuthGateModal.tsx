// نافذة التسجيل السريع اللطيفة (Soft-Gate) — خطوتان خفيفتان بأسلوب Studio v2 (Dark & Light).
// لا تُعرقِل الوضع دون إنترنت أبدًا: عند انقطاع الشبكة أو غياب إعداد Supabase،
// تنتقل مباشرة إلى نموذج الملف المحلي السريع دون أيّ خطأ أو حجب.

import { useEffect, useMemo, useState } from 'react';
import { Check, Search, ShieldCheck, WifiOff, X } from 'lucide-react';
import { WILAYAS } from '../data/wilayas';
import {
  BAC_BIRTH_YEARS,
  SVT_BAND_OPTIONS,
  bandFromNote,
  isFacebookAuthEnabled,
  isGoogleAuthEnabled,
  isSupabaseConfigured,
  mergeDeviceToUser,
  saveStudentProfile,
  signInOrUpWithEmail,
  startOAuthLogin,
  validateStudentProfile,
  type AuthProviderKind,
  type AuthSessionInfo,
  type StudentProfile,
  type SvtBand,
} from '../utils/studentSync';

export interface QuickAuthGateModalProps {
  open: boolean;
  initialSession?: AuthSessionInfo | null;
  onClose: () => void;
  onCompleted: (profile: StudentProfile) => void;
  /** Optionnel: pour tests / Storybook / preview afin de forcer une étape initiale. */
  initialStep?: 'auth' | 'profile';
}

const MONTHS_AR = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

function isNavigatorOffline(): boolean {
  try {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  } catch {
    return false;
  }
}

export default function QuickAuthGateModal({
  open,
  initialSession,
  onClose,
  onCompleted,
  initialStep,
}: QuickAuthGateModalProps) {
  const online = !isNavigatorOffline();
  const supabaseReady = isSupabaseConfigured();
  const showGoogle = supabaseReady && online && isGoogleAuthEnabled();
  const showFacebook = supabaseReady && online && isFacebookAuthEnabled();
  const offlineFallback = !online || !supabaseReady;

  const [step, setStep] = useState<'auth' | 'profile'>(() => {
    if (initialStep) return initialStep;
    if (initialSession) return 'profile';
    return offlineFallback ? 'profile' : 'auth';
  });

  // Auth step state
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState(initialSession?.email ?? '');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSessionInfo | null>(initialSession ?? null);

  // Profile step state
  const [username, setUsername] = useState(initialSession?.fullName ?? '');
  const [wilayaQuery, setWilayaQuery] = useState('');
  const [wilayaCode, setWilayaCode] = useState<number>(16); // الجزائر par défaut
  const [birthDay, setBirthDay] = useState(1);
  const [birthMonth, setBirthMonth] = useState(1);
  const [birthYear, setBirthYear] = useState(2008);
  const [svtBand, setSvtBand] = useState<SvtBand>('12-15');
  const [svtNoteRaw, setSvtNoteRaw] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialSession) {
      setSession(initialSession);
      if (initialSession.fullName && !username) setUsername(initialSession.fullName);
      setStep('profile');
      return;
    }
    if (initialStep) {
      setStep(initialStep);
    } else if (offlineFallback) {
      setStep('profile');
    } else {
      setStep('auth');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialSession, initialStep]);

  const filteredWilayas = useMemo(() => {
    const q = wilayaQuery.trim().toLowerCase();
    if (!q) return WILAYAS;
    return WILAYAS.filter(
      (w) =>
        w.code.includes(q) ||
        String(Number(w.code)).includes(q) ||
        w.nom.toLowerCase().includes(q),
    );
  }, [wilayaQuery]);

  if (!open) return null;

  async function handleOAuth(provider: 'google' | 'facebook') {
    setAuthError(null);
    setAuthBusy(true);
    const res = await startOAuthLogin(provider);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(res.error ?? 'تعذّر بدء تسجيل الدخول.');
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim() || !email.includes('@')) {
      setAuthError('أدخل بريدًا إلكترونيًّا صحيحًا.');
      return;
    }
    if (password.length < 6) {
      setAuthError('كلمة المرور يجب أن تحتوي على 6 أحرف على الأقل.');
      return;
    }
    setAuthBusy(true);
    const res = await signInOrUpWithEmail(authMode, email, password);
    setAuthBusy(false);
    if (!res.ok || !res.session) {
      setAuthError(res.error ?? 'تعذّر تسجيل الدخول حاليًّا.');
      return;
    }
    setSession(res.session);
    if (res.session.fullName && !username.trim()) {
      setUsername(res.session.fullName);
    }
    setStep('profile');
  }

  function handleSelectBand(band: SvtBand) {
    setSvtBand(band);
    setProfileError(null);
  }

  function handleNoteChange(val: string) {
    setSvtNoteRaw(val);
    setProfileError(null);
    const num = Number(val.replace(',', '.'));
    if (val.trim() !== '' && Number.isFinite(num) && num >= 0 && num <= 20) {
      setSvtBand(bandFromNote(num));
    }
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);

    const parsedNote =
      svtNoteRaw.trim() === '' ? null : Number(svtNoteRaw.trim().replace(',', '.'));
    const paddedMonth = String(birthMonth).padStart(2, '0');
    const paddedDay = String(birthDay).padStart(2, '0');
    const birthDate = `${birthYear}-${paddedMonth}-${paddedDay}`;

    const authProvider: AuthProviderKind = session?.provider ?? (offlineFallback ? 'offline_local' : 'email');

    const validation = validateStudentProfile({
      username,
      wilayaCode,
      birthDate,
      usualSvtNote: parsedNote,
      usualSvtBand: svtBand,
      authProvider,
      userId: session?.userId,
    });

    if (!validation.valid || !validation.normalized) {
      setProfileError(validation.error ?? 'تحقّق من معلومات الملف.');
      return;
    }

    setSavingProfile(true);
    try {
      const profile = validation.normalized;
      saveStudentProfile(profile);
      if (session?.userId) {
        await mergeDeviceToUser(session.userId, profile.authProvider);
      }
      onCompleted(profile);
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-auth-gate-title"
      data-testid="quick-auth-gate-modal"
      className="studio-modal-backdrop fixed inset-0 z-[140] flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4"
    >
      <div className="studio-card relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-b-none rounded-t-3xl p-5 pb-6 shadow-2xl sm:rounded-3xl sm:p-6">
        {/* زرّ الإغلاق العلوي */}
        <button
          type="button"
          onClick={onClose}
          data-testid="quick-auth-close-btn"
          aria-label="إغلاق النافذة"
          className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 text-[var(--studio-ink-muted)] transition hover:text-[var(--studio-ink)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* العنوان الترحيبي اللطيف */}
        <div className="pl-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--studio-emerald)]/30 bg-[var(--studio-emerald-soft)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--studio-emerald)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {step === 'auth'
                ? 'خطوة 1 من 2 · حفظ مجاني'
                : offlineFallback && !session
                  ? 'خطوة واحدة · 10 ثوانٍ فقط'
                  : 'خطوة 2 من 2 · 10 ثوانٍ فقط'}
            </span>
          </div>
          <h2
            id="quick-auth-gate-title"
            className="font-naskh mt-2.5 text-xl font-black leading-snug text-[var(--studio-ink)]"
          >
            احفظ تقدّمك وأخطاءك وكمّل مجانًا
          </h2>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
            سجّل في 10 ثوانٍ فقط باش ما يضيعلكش تقدّمك وتكمل المراجعة.
          </p>
        </div>

        {/* شريط التنبيه في وضع عدم الاتصال أو غياب الإعداد السحابي */}
        {offlineFallback && (
          <div
            data-testid="quick-auth-offline-banner"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/80 px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
          >
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
            <span>
              دون إنترنت: سجّل معلوماتك محليًّا الآن وسيتم حفظها تلقائيًّا عند عودة النت
            </span>
          </div>
        )}

        {/* ── الخطوة 1: دخول سريع (Google / Facebook / بريد) ──────────────── */}
        {step === 'auth' && (
          <div className="mt-5 space-y-3" data-testid="quick-auth-step-auth">
            {(showGoogle || showFacebook) && (
              <div className="space-y-2.5">
                {showGoogle && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleOAuth('google')}
                    data-testid="quick-auth-google-btn"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-4 text-sm font-extrabold text-[var(--studio-ink)] transition hover:bg-[var(--studio-surface-muted)] disabled:opacity-50"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>متابعة بحساب Google</span>
                  </button>
                )}

                {showFacebook && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleOAuth('facebook')}
                    data-testid="quick-auth-facebook-btn"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#1877F2]/30 bg-[#1877F2] px-4 text-sm font-extrabold text-white transition hover:opacity-95 disabled:opacity-50"
                  >
                    <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24h11.495v-9.294H9.691v-3.622h3.129V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.407 24 24 23.407 24 22.676V1.325C24 .593 23.407 0 22.675 0z" />
                    </svg>
                    <span>متابعة بحساب Facebook</span>
                  </button>
                )}

                <div className="flex items-center gap-2 py-1">
                  <div className="h-px flex-1 bg-[var(--studio-border)]" />
                  <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">أو بالبريد الإلكتروني</span>
                  <div className="h-px flex-1 bg-[var(--studio-border)]" />
                </div>
              </div>
            )}

            <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3" noValidate>
              <div>
                <label
                  htmlFor="quick-auth-email"
                  className="mb-1 block text-xs font-extrabold text-[var(--studio-ink)]"
                >
                  البريد الإلكتروني
                </label>
                <input
                  id="quick-auth-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setAuthError(null);
                  }}
                  placeholder="eleve@gmail.com"
                  className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-auth-password"
                  className="mb-1 block text-xs font-extrabold text-[var(--studio-ink)]"
                >
                  كلمة المرور
                </label>
                <input
                  id="quick-auth-password"
                  type="password"
                  dir="ltr"
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setAuthError(null);
                  }}
                  placeholder="6 أحرف على الأقل"
                  className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-600 dark:text-red-300"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                data-testid="quick-auth-email-submit-btn"
                className="studio-cta-primary min-h-[48px] w-full text-sm font-black disabled:opacity-50"
              >
                {authBusy
                  ? 'لحظة من فضلك…'
                  : authMode === 'signup'
                    ? 'إنشاء الحساب والمتابعة ←'
                    : 'دخول والمتابعة ←'}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode((m) => (m === 'signup' ? 'signin' : 'signup'));
                  setAuthError(null);
                }}
                className="min-h-[44px] px-2 text-xs font-extrabold text-[var(--studio-emerald)] underline underline-offset-4"
              >
                {authMode === 'signup' ? 'لديك حساب؟ سجّل الدخول' : 'مستخدم جديد؟ أنشئ حسابًا'}
              </button>

              <button
                type="button"
                onClick={() => setStep('profile')}
                data-testid="quick-auth-skip-to-profile-btn"
                className="min-h-[44px] px-2 text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                متابعة بملف محلي سريع
              </button>
            </div>
          </div>
        )}

        {/* ── الخطوة 2: إكمال ملف التلميذ في 10 ثوانٍ ────────────────────── */}
        {step === 'profile' && (
          <form
            onSubmit={(e) => void handleProfileSubmit(e)}
            className="mt-5 space-y-4"
            data-testid="quick-auth-step-profile"
            noValidate
          >
            {/* اسم المستخدم */}
            <div>
              <label
                htmlFor="quick-profile-username"
                className="mb-1 block text-xs font-extrabold text-[var(--studio-ink)]"
              >
                اسم المستخدم
              </label>
              <input
                id="quick-profile-username"
                data-testid="quick-profile-username"
                type="text"
                autoComplete="name"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setProfileError(null);
                }}
                placeholder="مثال: أمين أو سارة"
                className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm font-semibold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
              />
            </div>

            {/* الولاية (58 ولاية قابلة للبحث السريع) */}
            <div>
              <label
                htmlFor="quick-profile-wilaya-select"
                className="mb-1 block text-xs font-extrabold text-[var(--studio-ink)]"
              >
                الولاية (58 ولاية)
              </label>
              <div className="relative mb-2">
                <Search
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--studio-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  data-testid="quick-profile-wilaya-search"
                  value={wilayaQuery}
                  onChange={(e) => setWilayaQuery(e.target.value)}
                  placeholder="ابحث برقم أو اسم الولاية (مثال: 16 أو وهران)"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 pe-3 ps-9 text-xs font-medium text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                />
              </div>
              <select
                id="quick-profile-wilaya-select"
                data-testid="quick-profile-wilaya-select"
                value={String(wilayaCode).padStart(2, '0')}
                onChange={(e) => {
                  setWilayaCode(Number(e.target.value));
                  setProfileError(null);
                }}
                className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 text-sm font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
              >
                {filteredWilayas.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {w.nom}
                  </option>
                ))}
              </select>
            </div>

            {/* تاريخ الميلاد (3 قوائم سريعة مع سنوات البكالوريا 2005–2011 في الأعلى) */}
            <div>
              <span className="mb-1.5 block text-xs font-extrabold text-[var(--studio-ink)]">
                تاريخ الميلاد
              </span>
              <div className="grid grid-cols-3 gap-2">
                <select
                  aria-label="اليوم"
                  data-testid="quick-profile-birth-day"
                  value={birthDay}
                  onChange={(e) => setBirthDay(Number(e.target.value))}
                  className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2 text-center text-sm font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="الشهر"
                  data-testid="quick-profile-birth-month"
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(Number(e.target.value))}
                  className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-1.5 text-center text-xs font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                >
                  {MONTHS_AR.map((name, idx) => (
                    <option key={name} value={idx + 1}>
                      {idx + 1} · {name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="السنة"
                  data-testid="quick-profile-birth-year"
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  className="min-h-[46px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2 text-center text-sm font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                >
                  {BAC_BIRTH_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* معدّلك المعتاد في العلوم: 4 أزرار سريعة + خانة رقمية اختيارية */}
            <div>
              <span className="mb-1.5 block text-xs font-extrabold text-[var(--studio-ink)]">
                معدّلك المعتاد في العلوم
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SVT_BAND_OPTIONS.map((opt) => {
                  const active = svtBand === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-testid={`quick-profile-svt-${opt.value}`}
                      data-active={active ? 'true' : 'false'}
                      aria-pressed={active}
                      onClick={() => handleSelectBand(opt.value)}
                      className={
                        active
                          ? 'flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] px-3 text-xs font-black text-[var(--studio-emerald)]'
                          : 'flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]'
                      }
                    >
                      {active ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
                      ) : null}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <label
                  htmlFor="quick-profile-svt-note"
                  className="shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]"
                >
                  أو أدخل المعدّل الدقيق (اختياري):
                </label>
                <div className="relative flex w-24 items-center">
                  <input
                    id="quick-profile-svt-note"
                    data-testid="quick-profile-svt-note"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={20}
                    step="0.25"
                    dir="ltr"
                    value={svtNoteRaw}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    placeholder="14.5"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 text-center text-sm font-bold text-[var(--studio-ink)] outline-none focus:border-[var(--studio-emerald)]"
                  />
                </div>
                <span className="text-xs font-bold text-[var(--studio-ink-muted)]">/20</span>
              </div>
            </div>

            {profileError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-600 dark:text-red-300"
              >
                {profileError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              data-testid="quick-profile-submit-btn"
              className="studio-cta-primary min-h-[48px] w-full text-sm font-black disabled:opacity-50"
            >
              {savingProfile ? 'جارٍ الحفظ…' : 'حفظ ومتابعة المراجعة ←'}
            </button>

            {!offlineFallback && !session && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStep('auth')}
                  className="min-h-[44px] px-2 text-xs font-bold text-[var(--studio-ink-muted)] underline underline-offset-4 hover:text-[var(--studio-ink)]"
                >
                  رجوع لخيارات Google / Facebook / البريد
                </button>
              </div>
            )}
          </form>
        )}

        <p className="mt-4 border-t border-[var(--studio-border)] pt-3 text-center text-[11px] font-semibold text-[var(--studio-ink-muted)]">
          بياناتك محمية ولا تُباع أبدًا ·{' '}
          <a
            href="/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="quick-auth-privacy-link"
            className="font-bold text-[var(--studio-emerald)] underline underline-offset-2"
          >
            سياسة الخصوصية
          </a>
        </p>
      </div>
    </div>
  );
}
