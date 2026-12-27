// نافذة Pass Bac — 500 دج (دفعة واحدة صالحة حتى 1 جويلية 2027).
// مُحمّلة عند الطلب (React.lazy) للحفاظ على ميزانية الحزمة الأوّلية.

import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LIBELLE_EXPIRATION_PASS_BAC_AR,
  PASS_BAC_BASE_YEAR,
  PRIX_PASS_BAC_DA,
  activerPassBacParCode,
  desactiverPassBac,
  formaterSaisieCodePassBac,
  lireEtatRateLimit,
  normaliserCodePassBac16,
  type PassBacEtat,
  type RaisonPassBac,
} from '../utils/passBac';
import { getSupportCode } from '../utils/telemetry';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { BdiLtr } from './BdiLtr';

interface Props {
  ouvert: boolean;
  raison: RaisonPassBac;
  passEtat: PassBacEtat;
  onFermer: () => void;
  onActive?: (etat: PassBacEtat) => void;
}

const CONTEXTE_RAISON: Record<RaisonPassBac, { titre: string; detail: string }> = {
  general: {
    titre: 'افتح كل بوصلة العلوم بدفعة واحدة',
    detail: 'النسخة المجانية تغطّي عطلة الشتاء بالكامل، وPass Bac يرافقك في باقي الوحدات والمواضيع حتى 1 جويلية 2027.',
  },
  programme: {
    titre: 'هذا الدرس ضمن وحدات Pass Bac (الوحدات 3 ← 11)',
    detail: 'الوحدتان 1 و2 كاملتان والدرس الأول من كل وحدة مفتوحة مجانًا. فعّل Pass Bac لفتح بقية الدروس والجسور (منها المناعة والاتصال العصبي).',
  },
  methodologie: {
    titre: 'ورشة متقدّمة ضمن Pass Bac',
    detail: 'التشخيص 3 د وكراس الجيب (26 فعلًا) وورشة المسطّر الذكي مجانية بالكامل. فعّل Pass Bac لفتح المنحنى، قلم الأستاذ 0.25ن، واللبنات.',
  },
  xray: {
    titre: 'بلغتَ الحدّ اليومي لأشعّة X-Ray (3 تفكيكات/اليوم)',
    detail: 'فعّل Pass Bac لتفكيك تعليمات البكالوريا بأشعّة X-Ray بلا حدود طوال الموسم.',
  },
  sujets_bac: {
    titre: 'موضوع ضمن 6 مواضيع باك رسمية (2024–2026) + موضوعان تدريبيان بنمط الباك',
    detail: 'موضوعا دورة 2026 مفتوحان بالكامل مجانًا. فعّل Pass Bac لفتح 6 مواضيع باك رسمية (2024–2026) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى 1 جويلية 2027.',
  },
  simulation: {
    titre: 'محاكاة البكالوريا الرسمية (4 سا 30 د)',
    detail: 'وضع الاختبار الكامل بالمؤقّت الحقيقي والورقة المزدوجة متاح ضمن Pass Bac.',
  },
  ultimes: {
    titre: 'التمارين القصوى (6 تمارين بمستوى الباك)',
    detail: 'سلسلة التمارين الشاملة المركّبة متاحة كاملة مع Pass Bac.',
  },
  readiness: {
    titre: 'أنجزتَ اختبار الجاهزية المجاني (/20)',
    detail: 'اختبارك الأول مجاني لاكتشاف نقطتك الحقيقية. فعّل Pass Bac لاختبارات /20 غير محدودة ومنحنى تطوّر كامل حتى 1 جويلية 2027.',
  },
  textes_scientifiques: {
    titre: 'مجموعة 18 نصًّا علميًا منظّمًا',
    detail: 'نصّا الوحدة 1 مفتوحان مجانًا للتجربة الكاملة. فعّل Pass Bac لفتح الـ 18 نصًّا عبر كل الوحدات.',
  },
  syntheses_libres: {
    titre: 'التركيب الحرّ (15 وضعية بكالوريا)',
    detail: 'التدرّب على كتابة التركيب العلمي الكامل ومقارنته بنموذج التصحيح متاح ضمن Pass Bac.',
  },
  session_3min: {
    titre: 'أكملتَ جلسة الـ 3 دقائق المجانية لليوم',
    detail: 'أحسنتَ! جلسة واحدة يوميًا مجانية. فعّل Pass Bac لجلسات مفتوحة طوال اليوم دون توقّف.',
  },
  pieges_88: {
    titre: 'صيد الفخاخ الشامل (88 فخًّا عبر 11 وحدة)',
    detail: 'فخاخ الوحدة 1 مفتوحة مجانًا. فعّل Pass Bac لكشف كل فخاخ المناعة والعصبي والتركيب الضوئي والجيولوجيا.',
  },
  mode_survie: {
    titre: 'وضع الإنقاذ «عندي فرض غدًا»',
    detail: 'مراجعة مركّزة للوحدة قبل الفرض أو الاختبار (ملخّص + فخاخ + أفعال أدائية) متاحة ضمن Pass Bac.',
  },
  audios_hors_ligne: {
    titre: 'تنزيل كل الصوتيات MP3 للعمل دون إنترنت',
    detail: 'حفظ كل كبسولات البوصلة والدروس الصوتية على جهازك للاستماع دون رصيد 4G متاح ضمن Pass Bac.',
  },
};

const COMPARATIF_5_MODULES: {
  module: string;
  gratuit: string;
  passBac: string;
}[] = [
  {
    module: 'الوحدات (البرنامج)',
    gratuit: 'الوحدتان 1 و 2 كاملتان + الدرس 1 من كل وحدة',
    passBac: 'الوحدات 3 ← 11 كاملة (منها المناعة و العصبي)',
  },
  {
    module: 'منهجية البوصلة',
    gratuit: 'التشخيص 3 د + كراس الجيب (26 فعلًا) + ورشة المسطّر',
    passBac: 'كل الورشات (المنحنى، قلم الأستاذ 0.25ن، اللبنات، X-Ray مفتوح)',
  },
  {
    module: 'مواضيع البكالوريا',
    gratuit: 'موضوعان رسميان كاملان (دورة 2026)',
    passBac: '6 مواضيع باك رسمية (2024–2026) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى 1 جويلية 2027 + قاعة الامتحان',
  },
  {
    module: 'الاختبارات والتحرير',
    gratuit: 'اختبار /20 واحد + نصّان علميان (الوحدة 1)',
    passBac: 'اختبارات /20 بلا حدود + 18 نصًّا علميًا + 15 تركيبًا حرًّا',
  },
  {
    module: 'العادة والطوارئ',
    gratuit: 'جلسة 3 د يوميًا + فخاخ الوحدة 1',
    passBac: '88 فخًّا + وضع «عندي فرض غدًا» + كل الصوتيات MP3 دون نت',
  },
];

export default function ModalPassBac({
  ouvert,
  raison,
  passEtat,
  onFermer,
  onActive,
}: Props) {
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [confirmDesactiver, setConfirmDesactiver] = useState(false);
  const [codeCopie, setCodeCopie] = useState(false);
  const [supportCopie, setSupportCopie] = useState(false);
  const [afficherCodeComplet, setAfficherCodeComplet] = useState(false);
  const [lockSec, setLockSec] = useState<number>(() => lireEtatRateLimit().remainingSec);

  const supportCode = getSupportCode();

  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert) return;
    setLockSec(lireEtatRateLimit().remainingSec);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  useEffect(() => {
    if (!ouvert || lockSec <= 0) return;
    const timer = window.setInterval(() => {
      const restant = lireEtatRateLimit().remainingSec;
      setLockSec(restant);
      if (restant <= 0) {
        setErreur(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [ouvert, lockSec]);

  if (!ouvert) return null;

  const ctx = CONTEXTE_RAISON[raison] ?? CONTEXTE_RAISON.general;
  const estActif = passEtat.actif || succes;
  const estExpire = !estActif && passEtat.statut === 'expired';
  const expiryYear = passEtat.expiryYear ?? PASS_BAC_BASE_YEAR;
  const cleanLen = normaliserCodePassBac16(code)?.length ?? code.replace(/[\s\-–—]+/g, '').length;

  function copierTexte(texte: string, onDone: (v: boolean) => void) {
    try {
      if (texte && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(texte).catch(() => {});
      }
    } catch {
      // تجاهل
    }
    onDone(true);
    window.setTimeout(() => onDone(false), 1800);
  }

  function soumettreCode(e: React.FormEvent) {
    e.preventDefault();
    const rl = lireEtatRateLimit();
    if (rl.remainingSec > 0) {
      setLockSec(rl.remainingSec);
      setErreur(`محاولات كثيرة — انتظر ${rl.remainingSec} ثا`);
      return;
    }
    setErreur(null);
    const res = activerPassBacParCode(code);
    if (!res.ok) {
      if (res.reason === 'rate_limited' && res.remainingSec) {
        setLockSec(res.remainingSec);
      }
      setErreur(res.erreur);
      return;
    }
    setLockSec(0);
    setSucces(true);
    setCode('');
    onActive?.(res.etat);
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="Pass Bac — 500 دج"
      data-testid="modal-pass-bac"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="studio-modal-backdrop fixed inset-0 z-[98] flex items-end justify-center sm:items-center sm:p-4"
    >
      <div className="studio-page max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 pb-7 shadow-2xl sm:rounded-3xl sm:p-6">
        {/* مقبض السحب للهاتف */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--studio-border-strong)] sm:hidden" aria-hidden="true" />

        {/* الترويسة */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-4">
          <div className="min-w-0">
            <p
              data-testid="pass-bac-season-badge"
              className="studio-brass-tag px-2.5 py-1 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>صالح حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}</span>
            </p>
            <h2 className="font-naskh mt-2 text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
              Pass Bac — <BdiLtr className="tnum">{PRIX_PASS_BAC_DA}</BdiLtr> دج فقط
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--studio-ink-muted)]">
              دفعة واحدة صالحة حتى 1 جويلية 2027 · بلا اشتراك شهري ولا تجديد تلقائي.
            </p>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-pass-bac"
            onClick={onFermer}
            aria-label="إغلاق نافذة Pass Bac"
            className="studio-btn-quiet flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* حالة التفعيل الناجح أو المفعّل مسبقًا */}
        {estActif ? (
          <div className="mt-4 space-y-4">
            <div
              data-testid="pass-bac-active-banner"
              className="rounded-2xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#047857] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-naskh text-base font-black text-[var(--studio-success-ink)]">
                    <BdiLtr>Pass Bac</BdiLtr> مُفعّل · صالح حتى 1 جويلية{' '}
                    <BdiLtr className="tnum">{expiryYear}</BdiLtr>
                    {typeof passEtat.serial === 'number' && (
                      <>
                        {' '}· رقم <BdiLtr className="tnum">#{passEtat.serial}</BdiLtr>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    كل الوحدات الـ 11، <BdiLtr>6</BdiLtr> مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى 1 جويلية <BdiLtr className="tnum">{expiryYear}</BdiLtr>، الورشات المنهجية، الـ 88 فخًّا، وضع «عندي فرض
                    غدًا»، والصوتيات الكاملة مفتوحة لك.
                  </p>
                  {(passEtat.codeSauvegarde || passEtat.codeMasque) && (
                    <div
                      data-testid="pass-bac-code-box"
                      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2"
                    >
                      <p className="text-[11.5px] font-bold text-[var(--studio-ink-muted)]">
                        رمز التفعيل:{' '}
                        <BdiLtr className="font-mono font-black text-[var(--studio-ink)]">
                          {afficherCodeComplet && passEtat.codeSauvegarde
                            ? passEtat.codeSauvegarde
                            : (passEtat.codeMasque ?? passEtat.codeSauvegarde)}
                        </BdiLtr>
                      </p>
                      <div className="flex items-center gap-1.5">
                        {passEtat.codeSauvegarde && (
                          <button
                            type="button"
                            onClick={() => setAfficherCodeComplet((v) => !v)}
                            aria-label={afficherCodeComplet ? 'إخفاء رمز التفعيل' : 'إظهار رمز التفعيل'}
                            className="studio-btn-quiet inline-flex min-h-[32px] items-center gap-1 px-2 text-[11px] font-bold"
                          >
                            {afficherCodeComplet ? (
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{afficherCodeComplet ? 'إخفاء' : 'إظهار'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="btn-copy-pass-code"
                          onClick={() =>
                            copierTexte(passEtat.codeSauvegarde ?? passEtat.codeMasque ?? '', setCodeCopie)
                          }
                          className="studio-btn-quiet inline-flex min-h-[32px] items-center gap-1 px-2.5 text-[11px] font-extrabold"
                        >
                          {codeCopie ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--studio-emerald)]" aria-hidden="true" />
                              <span>تمّ النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <p
              data-testid="pass-bac-backup-warning"
              className="rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
            >
              ⚠️ احتفظ برمز التفعيل الخاصّ بك لاسترجاع اشتراكك في حال مسح بيانات المتصفّح على هذا الهاتف.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onFermer}
                className="studio-cta-primary min-h-[46px] flex-1 px-5 text-sm font-extrabold"
              >
                واصل المراجعة الآن
              </button>
              {!confirmDesactiver ? (
                <button
                  type="button"
                  onClick={() => setConfirmDesactiver(true)}
                  className="studio-btn-quiet min-h-[46px] px-3.5 text-xs text-[var(--studio-ink-muted)]"
                >
                  إلغاء التفعيل من هذا الجهاز
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="btn-confirmer-desactiver-pass"
                  onClick={() => {
                    desactiverPassBac();
                    setSucces(false);
                    setConfirmDesactiver(false);
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 text-xs font-extrabold text-[var(--studio-danger-ink)] transition active:scale-[0.98]"
                >
                  تأكيد الإلغاء
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {/* تنبيه هادئ عند انتهاء صلاحية اشتراك سابق */}
            {estExpire && (
              <div
                data-testid="pass-bac-expired-banner"
                className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
              >
                انتهت صلاحية اشتراك دورة <BdiLtr className="tnum">{expiryYear}</BdiLtr> في 1 جويلية{' '}
                <BdiLtr className="tnum">{expiryYear}</BdiLtr> — كلّ تقدّمك ومراجعاتك محفوظة.
              </div>
            )}

            {/* سبب فتح النافذة (سياقي حسب الزرّ الذي ضغطه التلميذ) */}
            <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3.5">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-brass)]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-black text-[var(--studio-ink)] sm:text-sm">{ctx.titre}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">{ctx.detail}</p>
                </div>
              </div>
            </div>

            {/* جدول المقارنة الواضح: المجاني مقابل Pass Bac — 500 دج */}
            <div className="overflow-hidden rounded-2xl border border-[var(--studio-border)]">
              <div className="grid grid-cols-12 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-[11px] font-black">
                <span className="col-span-3 text-[var(--studio-ink)]">القسم</span>
                <span className="col-span-4 text-[var(--studio-ink-muted)]">المجاني (عطلة الشتاء)</span>
                <span className="col-span-5 text-[var(--studio-emerald)]">
                  <BdiLtr>Pass Bac</BdiLtr> · <BdiLtr className="tnum">500</BdiLtr> دج
                </span>
              </div>
              <div className="divide-y divide-[var(--studio-border)] bg-[var(--studio-surface)] text-xs">
                {COMPARATIF_5_MODULES.map((ligne) => (
                  <div
                    key={ligne.module}
                    className="grid grid-cols-12 items-start gap-2 px-3 py-2.5 leading-snug"
                  >
                    <span className="col-span-3 font-extrabold text-[var(--studio-ink)]">{ligne.module}</span>
                    <span className="col-span-4 text-[11px] text-[var(--studio-ink-muted)]">{ligne.gratuit}</span>
                    <span className="col-span-5 flex items-start gap-1 text-[11px] font-bold text-[var(--studio-ink)]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
                      <span>{ligne.passBac}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* رمز الدعم + حقل التفعيل الفوري */}
            <section className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--studio-ink)]">
                  <KeyRound className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
                  <span>تفعيل Pass Bac (صالح حتى {LIBELLE_EXPIRATION_PASS_BAC_AR})</span>
                </div>
              </div>

              {/* صندوق رمز الدعم مع زر نسخ بضغطة واحدة */}
              <div
                data-testid="pass-bac-support-code-box"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">رمز الدعم الخاص بهاتفك</p>
                  <p
                    dir="ltr"
                    data-testid="pass-bac-support-code"
                    className="font-mono text-base font-black tracking-wider text-[var(--studio-ink)]"
                  >
                    {supportCode}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="btn-copy-support-code"
                  onClick={() => copierTexte(supportCode, setSupportCopie)}
                  className="studio-btn-quiet inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs font-extrabold"
                >
                  {supportCopie ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--studio-emerald)]" aria-hidden="true" />
                      <span>تمّ النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                ابعت رمز الدعم هذا مع وصل الدفع باش نعطوك رمز التفعيل الخاص بهاتفك (يخدم بلا إنترنت).
              </p>

              <form onSubmit={soumettreCode} className="mt-3.5 space-y-2.5">
                <label htmlFor="input-code-pass-bac" className="block text-xs font-extrabold text-[var(--studio-ink)]">
                  رمز التفعيل (16 حرفًا ورقمًا)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="input-code-pass-bac"
                    data-testid="input-code-pass-bac"
                    type="text"
                    dir="ltr"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={19}
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    value={code}
                    onChange={(e) => {
                      setErreur(null);
                      setCode(formaterSaisieCodePassBac(e.target.value));
                    }}
                    className="field min-h-[46px] flex-1 text-center font-mono text-sm font-bold tracking-widest uppercase"
                  />
                  <button
                    type="submit"
                    data-testid="btn-activer-pass-bac"
                    disabled={lockSec > 0 || cleanLen < 16}
                    className="studio-cta-primary min-h-[46px] px-5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {lockSec > 0 ? `انتظر ${lockSec} ثا` : 'تفعيل Pass Bac'}
                  </button>
                </div>
                {(erreur || lockSec > 0) && (
                  <p
                    role="alert"
                    data-testid="erreur-code-pass-bac"
                    className="text-xs font-bold text-[var(--studio-danger-ink)]"
                  >
                    {lockSec > 0 ? `محاولات كثيرة — انتظر ${lockSec} ثا` : erreur}
                  </p>
                )}
              </form>

              <p
                data-testid="pass-bac-backup-warning"
                className="mt-3 rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-2 text-[11.5px] font-bold leading-relaxed text-[var(--studio-ink)]"
              >
                ⚠️ احتفظ برمز التفعيل الخاصّ بك لاسترجاع اشتراكك في حال مسح بيانات المتصفّح على هذا الهاتف.
              </p>
            </section>

            {/* مواصلة بالنسخة المجانية باحترام وهدوء */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onFermer}
                className="min-h-[44px] px-4 text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                المتابعة بالنسخة المجانية الآن
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
