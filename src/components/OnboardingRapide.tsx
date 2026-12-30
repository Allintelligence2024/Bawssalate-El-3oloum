// src/components/OnboardingRapide.tsx
// إعداد هادئ في 15 ثانية (شاشتان فقط، صفر تمارين عند الدخول، صفر شخصية كرتونية):
// 1) الوعد الواضح + الاسم/اللقب (اختياري) + الشعبة (علوم تجريبية / رياضيات)
// 2) أين وصلتَ في القسم؟ (شبكة و1 ← و11 محفوظة في boussole_class_progress_v1)
// ثم الدخول مباشرةً إلى «الرئيسية» المخصّصة.

import { useEffect, useRef, useState } from 'react';
import type { OnboardingProfile } from '../types';
import {
  formatLearnedLabel,
  sauvegarderClassProgress,
  UNIT_ORDER,
  unitLabel,
  unitsUpTo,
} from '../utils/learnedUnits';
import {
  FILIERES_BAC,
  loadStudentProfile,
  saveStudentProfile,
  type FiliereBac,
} from '../utils/studentProfile';
import { sauvegarderFiliere } from '../utils/filiere';
import { sonClic } from '../utils/son';

interface Props {
  initialName?: string;
  onTerminer: (profil: OnboardingProfile, lancerSprint: boolean, firstName?: string, filiere?: FiliereBac) => void;
  onIgnorer: () => void;
}

export default function OnboardingRapide({ initialName, onTerminer, onIgnorer }: Props) {
  const existingProfile = useRef(loadStudentProfile()).current;
  const [etape, setEtape] = useState<1 | 2>(1);
  const [firstName, setFirstName] = useState<string>(() => {
    const cleaned = (initialName ?? '').trim();
    if (cleaned && cleaned !== 'تلميذ') return cleaned;
    return existingProfile.firstName;
  });
  const [filiere, setFiliere] = useState<FiliereBac>(existingProfile.filiere);
  const [maxUnitNumber, setMaxUnitNumber] = useState<number>(3);
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etape]);

  const activeUnitIds = unitsUpTo(maxUnitNumber);
  const uniteDepart = activeUnitIds[activeUnitIds.length - 1] ?? 'u3';

  function entrerDansBoussole() {
    sonClic();
    const saved = saveStudentProfile({ firstName, filiere });
    sauvegarderFiliere(filiere === 'maths' ? 'math' : 'sciences');
    sauvegarderClassProgress({
      mode: 'up_to',
      maxUnitNumber: filiere === 'maths' ? Math.min(maxUnitNumber, 3) : maxUnitNumber,
      hasManualOverride: true,
    });
    const safeDepart = filiere === 'maths' && !['u1', 'u2', 'u4'].includes(uniteDepart) ? 'u1' : uniteDepart;
    onTerminer(
      {
        termine: true,
        uniteDepart: safeDepart,
        obstaclePrincipal: 'methodologie',
        dateConfig: new Date().toISOString(),
      },
      false,
      saved.firstName,
      saved.filiere,
    );
  }

  function ignorerMaintenant() {
    sonClic();
    onIgnorer();
  }

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-titre"
      data-testid="onboarding-rapide"
      className="fixed inset-0 z-50 overflow-y-auto studio-modal-backdrop"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="oeil">إعداد سريع · 15 ثانية</p>
          <button
            type="button"
            data-testid="onboarding-skip"
            onClick={ignorerMaintenant}
            className="min-h-[40px] rounded-xl px-3 text-xs font-extrabold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          >
            تخطّي
          </button>
        </div>

        {/* مؤشّر الخطوتين */}
        <div className="mb-4 grid grid-cols-2 gap-2" aria-hidden="true">
          <span className="h-1.5 rounded-full bg-[var(--studio-emerald)]" />
          <span
            className={`h-1.5 rounded-full transition-colors ${
              etape === 2 ? 'bg-[var(--studio-emerald)]' : 'bg-[var(--studio-border)]'
            }`}
          />
        </div>

        {etape === 1 && (
          <section className="studio-card p-5 sm:p-6">
            <h1
              id="onboarding-titre"
              className="font-naskh text-[22px] font-black leading-snug text-[var(--studio-ink)] sm:text-2xl"
            >
              بوصلة العلوم
            </h1>
            <p
              data-testid="onboarding-promise"
              className="mt-2.5 rounded-xl border border-[var(--studio-emerald)]/25 bg-[var(--studio-emerald-soft)] px-3.5 py-2.5 text-[13.5px] font-bold leading-relaxed text-[var(--studio-ink)]"
            >
              هنا لا تشاهد ساعات… هنا تتأكّد أنّك لن تضيّع نقاطك في الباك
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="onboarding-name-input"
                  className="block text-xs font-extrabold text-[var(--studio-ink)]"
                >
                  اسمك أو لقبك <span className="font-medium text-[var(--studio-ink-muted)]">(اختياري)</span>
                </label>
                <input
                  id="onboarding-name-input"
                  data-testid="onboarding-name-input"
                  type="text"
                  maxLength={24}
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="مثال: يوسف أو خليل"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5 text-sm font-bold text-[var(--studio-ink)] placeholder:font-medium placeholder:text-[var(--studio-ink-muted)] focus:border-[var(--studio-emerald)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-emerald)]/20"
                />
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--studio-ink)]">شعبتك</p>
                <div
                  className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2"
                  role="group"
                  aria-label="اختيار الشعبة"
                >
                  {FILIERES_BAC.map((f) => {
                    const actif = filiere === f.id;
                    const sousTitre =
                      f.id === 'maths'
                        ? '3 وحدات فقط (برنامج خفيف) · معامل 2'
                        : '11 وحدة · معامل 6';
                    return (
                      <button
                        key={f.id}
                        type="button"
                        data-testid={`onboarding-filiere-${f.id}`}
                        aria-pressed={actif}
                        onClick={() => {
                          sonClic();
                          setFiliere(f.id);
                          sauvegarderFiliere(f.id === 'maths' ? 'math' : 'sciences');
                        }}
                        className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-right transition ${
                          actif
                            ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                            : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]/45'
                        }`}
                      >
                        <span className="text-sm font-extrabold">شعبة {f.label}</span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                          {sousTitre}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="onboarding-next"
              onClick={() => {
                sonClic();
                setEtape(2);
              }}
              className="studio-cta-primary mt-6 min-h-[48px] w-full text-sm"
            >
              <span>التالي</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        )}

        {etape === 2 && (
          <section className="studio-card p-5 sm:p-6">
            <h1
              id="onboarding-titre"
              className="font-naskh text-[22px] font-black leading-snug text-[var(--studio-ink)] sm:text-2xl"
            >
              أين وصلتَ في القسم؟
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--studio-ink-muted)] sm:text-sm">
              اضغط على آخر وحدة درستمها — لن نقترح عليك أبدًا وحدة لم تدرسها بعد.
            </p>

            <div
              data-testid="onboarding-units-grid"
              className="mt-4 grid grid-cols-4 gap-2"
              role="group"
              aria-label="آخر وحدة مدروسة في القسم"
            >
              {UNIT_ORDER.map((uid, idx) => {
                const num = idx + 1;
                const actif = num <= maxUnitNumber;
                const estDerniere = num === maxUnitNumber;
                return (
                  <button
                    key={uid}
                    type="button"
                    data-testid={`onboarding-unit-${uid}`}
                    aria-pressed={estDerniere}
                    onClick={() => {
                      sonClic();
                      setMaxUnitNumber(num);
                    }}
                    className={`min-h-[46px] rounded-xl border text-sm font-black transition ${
                      estDerniere
                        ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald)] text-white shadow-xs'
                        : actif
                          ? 'border-[var(--studio-emerald)]/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:border-[var(--studio-emerald)]/40 hover:text-[var(--studio-ink)]'
                    }`}
                  >
                    {unitLabel(uid)}
                  </button>
                );
              })}
            </div>

            <p
              data-testid="onboarding-units-summary"
              className="mt-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3.5 py-2 text-center text-xs font-bold text-[var(--studio-ink)]"
            >
              وحداتك المفعّلة: <span className="text-[var(--studio-emerald)]">{formatLearnedLabel(activeUnitIds)}</span>
            </p>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                data-testid="onboarding-back"
                onClick={() => {
                  sonClic();
                  setEtape(1);
                }}
                className="studio-btn-quiet min-h-[48px] px-4 text-xs font-extrabold"
              >
                رجوع
              </button>
              <button
                type="button"
                data-testid="onboarding-enter-home"
                onClick={entrerDansBoussole}
                className="studio-cta-primary min-h-[48px] flex-1 px-4 text-sm"
              >
                <span>ادخل إلى بوصلتك</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
