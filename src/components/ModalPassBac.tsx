// نافذة Pass Bac — 500 دج (دفعة واحدة صالحة حتى 1 جويلية 2027).
// مُحمّلة عند الطلب (React.lazy) للحفاظ على ميزانية الحزمة الأوّلية.

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LIBELLE_EXPIRATION_PASS_BAC_AR,
  PASS_BAC_BASE_YEAR,
  aPassPourFiliere,
  activerPassBacParCode,
  desactiverPassBac,
  formaterSaisieCodePassBac,
  lireEtatRateLimit,
  normaliserCodePassBac16,
  type PassBacEtat,
  type PassBacTier,
  type RaisonPassBac,
} from '../utils/passBac';
import {
  NOM_PAQUET_PAR_FILIERE,
  UNITES_MATH_SET,
  chargerFiliere,
  getPrixPassBac,
  type FiliereBac,
} from '../utils/filiere';
import {
  demanderCheckoutChargily,
  estCibChargilyActive,
  lireChargilyCheckoutUrl,
  lireChargilyParentPayUrl,
} from '../utils/passBacCheckout';
import { PASS_BAC_PAIEMENT, aCoordsBaridiMob, lienWhatsAppAvecTexte } from '../config/paiementPassBac';
import { getSupportCode } from '../utils/telemetry';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { BdiLtr } from './BdiLtr';

interface Props {
  ouvert: boolean;
  raison: RaisonPassBac;
  uniteId?: string;
  uniteTitre?: string;
  codePreRempli?: string;
  passEtat: PassBacEtat;
  filiere?: FiliereBac;
  onFermer: () => void;
  onActive?: (etat: PassBacEtat) => void;
}

const AVANTAGES_SCIENCES = [
  { titre: 'كل الوحدات 4 ← 11', detail: 'مناعة، عصبي، تركيب ضوئي، جيولوجيا.' },
  { titre: 'كل مواضيع الباك', detail: '2024–2026 + التدريبية بشبكة 0.25.' },
  { titre: 'الأدوات القوية', detail: '88 فخًّا + «عندي فرض غدًا» + MP3.' },
  { titre: 'دفعة واحدة', detail: '500 دج — بلا اشتراك ولا تجديد.' },
] as const;

const AVANTAGES_MATH = [
  { titre: 'وحدة المناعة كاملة (و3)', detail: 'الدفاع عن الذات + و1 و و2 مجانيتان.' },
  { titre: 'تمارين الباك الموافقة', detail: 'بروتينات ومناعة فقط بشبكة 0.25.' },
  { titre: 'أدوات المراجعة المركّزة', detail: 'فخاخ الوحدات 3 + «عندي فرض غدًا» + MP3.' },
  { titre: 'دفعة واحدة', detail: '300 دج — بلا اشتراك ولا تجديد.' },
] as const;

type TabPaiement = 'edahabia' | 'baridimob';

function construireMessageRecu(supportCode: string, tier: PassBacTier): string {
  const prix = getPrixPassBac(tier);
  const nom = NOM_PAQUET_PAR_FILIERE[tier];
  return [
    `سلام، أريد تفعيل ${nom} في بوصلة العلوم.`,
    `المبلغ: ${prix} دج (دفعة واحدة).`,
    `رمز الدعم (جهازي): ${supportCode}`,
    'أرفقتُ وصل الدفع. شكرًا.',
  ].join('\n');
}

function construireMessageParent(supportCode: string, tier: PassBacTier): string {
  const prix = getPrixPassBac(tier);
  const nom = NOM_PAQUET_PAR_FILIERE[tier];
  const filiereAr = tier === 'math' ? 'شعبة رياضيات' : 'علوم تجريبية';
  const lignes = [
    `سلام، أحتاج إذنك لتفعيل ${nom} في تطبيق «بوصلة العلوم» (مراجعة بكالوريا ${filiereAr}).`,
    `الثمن: ${prix} دج مرة واحدة فقط (بدون اشتراك)، صالح حتى 1 جويلية 2027.`,
    `رمز جهازي للتفعيل: ${supportCode}`,
  ];
  if (PASS_BAC_PAIEMENT.rip) lignes.push(`RIP: ${PASS_BAC_PAIEMENT.rip}`);
  if (PASS_BAC_PAIEMENT.ccp) lignes.push(`CCP: ${PASS_BAC_PAIEMENT.ccp}`);
  if (PASS_BAC_PAIEMENT.titulaire) lignes.push(`صاحب الحساب: ${PASS_BAC_PAIEMENT.titulaire}`);
  const parentPayUrl = lireChargilyParentPayUrl(supportCode, tier);
  if (parentPayUrl) lignes.push(`رابط الدفع المباشر للوليّ (${prix} دج): ${parentPayUrl}`);
  lignes.push('شكرًا جزيلًا.');
  return lignes.join('\n');
}

export default function ModalPassBac({
  ouvert,
  raison,
  uniteId,
  uniteTitre,
  codePreRempli,
  passEtat,
  filiere: filiereProp,
  onFermer,
  onActive,
}: Props) {
  const filiereActive: FiliereBac = filiereProp ?? chargerFiliere();
  // Si un élève Math clique sur u5..u11, on cible la baqa Sciences (500 دج)
  const demandeHorsMath = Boolean(uniteId && !UNITES_MATH_SET.has(uniteId));
  const tierCible: PassBacTier = demandeHorsMath ? 'sciences' : filiereActive;
  const estMathCible = tierCible === 'math';
  const prixCible = getPrixPassBac(tierCible);
  const nomPaquetCible = NOM_PAQUET_PAR_FILIERE[tierCible];
  const avantages = estMathCible ? AVANTAGES_MATH : AVANTAGES_SCIENCES;
  const estUpgradeDepuisMath =
    passEtat.actif &&
    passEtat.tier === 'math' &&
    (demandeHorsMath || filiereActive === 'sciences');
  const [code, setCode] = useState(() =>
    codePreRempli ? formaterSaisieCodePassBac(codePreRempli) : '',
  );
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [confirmDesactiver, setConfirmDesactiver] = useState(false);
  const [codeCopie, setCodeCopie] = useState(false);
  const [supportCopie, setSupportCopie] = useState(false);
  const [afficherCodeComplet, setAfficherCodeComplet] = useState(false);
  const [lockSec, setLockSec] = useState<number>(() => lireEtatRateLimit().remainingSec);
  const [tabPaiement, setTabPaiement] = useState<TabPaiement>(() =>
    lireChargilyCheckoutUrl() ? 'edahabia' : 'baridimob',
  );
  const [checkoutEnCours, setCheckoutEnCours] = useState(false);
  const [checkoutErreur, setCheckoutErreur] = useState<string | null>(null);
  const [redeemOuvert, setRedeemOuvert] = useState(() => Boolean(codePreRempli));
  const [lienParentCopie, setLienParentCopie] = useState(false);
  const [coordCopie, setCoordCopie] = useState<string | null>(null);
  const autoSubmittedCodeRef = useRef<string | null>(null);

  const supportCode = getSupportCode();
  const checkoutConfigure = Boolean(lireChargilyCheckoutUrl());
  const cibActive = estCibChargilyActive();
  const libelleCarte = cibActive ? 'الذهبية / CIB' : 'البطاقة الذهبية';
  const coordsBaridiMob = aCoordsBaridiMob();

  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert || !codePreRempli || passEtat.actif || succes) return;
    const formatted = formaterSaisieCodePassBac(codePreRempli);
    if (!formatted || autoSubmittedCodeRef.current === formatted) return;
    autoSubmittedCodeRef.current = formatted;
    setCode(formatted);
    setRedeemOuvert(true);
    const res = activerPassBacParCode(formatted);
    if (res.ok) {
      setErreur(null);
      setLockSec(0);
      setSucces(true);
      setCode('');
      onActive?.(res.etat);
    } else {
      if (res.reason === 'rate_limited' && res.remainingSec) {
        setLockSec(res.remainingSec);
      }
      setErreur(res.erreur);
    }
  }, [ouvert, codePreRempli, passEtat.actif, succes, onActive]);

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

  const titreHeader = estUpgradeDepuisMath
    ? `ترقية إلى ${nomPaquetCible} — ${prixCible} دج`
    : uniteId || uniteTitre
      ? estMathCible
        ? `افتح ${uniteTitre ?? uniteId} (${nomPaquetCible} — ${prixCible} دج)`
        : `افتح وحدة ${uniteTitre ?? uniteId} وباقي البرنامج (و4 ← و11)`
      : raison === 'sujets_bac'
        ? estMathCible
          ? `افتح تمارين الباك لشعبة الرياضيات — ${prixCible} دج`
          : 'افتح كل مواضيع الباك الرسمية (2024–2026) مع شبكة 0.25'
        : raison === 'mode_survie'
          ? 'افتح وضع «عندي فرض غدًا» وكل أدوات الإنقاذ'
          : `${nomPaquetCible} — ${prixCible} دج`;
  const estActifPourCible =
    (passEtat.actif && aPassPourFiliere(passEtat, tierCible)) ||
    (succes && !estUpgradeDepuisMath);
  const estActif = estActifPourCible;
  const tierActifLabel = NOM_PAQUET_PAR_FILIERE[passEtat.tier === 'math' ? 'math' : 'sciences'];
  const estExpire = !passEtat.actif && !succes && passEtat.statut === 'expired';
  const expiryYear = passEtat.expiryYear ?? PASS_BAC_BASE_YEAR;
  const cleanLen = normaliserCodePassBac16(code)?.length ?? code.replace(/[\s\-–—]+/g, '').length;
  const redeemVisible = redeemOuvert || Boolean(erreur) || lockSec > 0 || cleanLen > 0 || succes;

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
      setRedeemOuvert(true);
      return;
    }
    setErreur(null);
    const res = activerPassBacParCode(code);
    if (!res.ok) {
      if (res.reason === 'rate_limited' && res.remainingSec) {
        setLockSec(res.remainingSec);
      }
      setErreur(res.erreur);
      setRedeemOuvert(true);
      return;
    }
    setLockSec(0);
    setSucces(true);
    setCode('');
    onActive?.(res.etat);
  }

  async function lancerCheckoutEdahabia() {
    setCheckoutErreur(null);
    if (!checkoutConfigure) {
      setCheckoutErreur('الدفع بالبطاقة غير متاح تلقائيًا الآن — يمكنك الدفع عبر بريدي موب / CCP ثم إرسال الوصل.');
      setTabPaiement('baridimob');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setCheckoutErreur('لا يوجد اتصال بالإنترنت حاليًا. اتصل لفتح الدفع بالبطاقة أو استعمل بريدي موب / CCP.');
      setTabPaiement('baridimob');
      return;
    }
    setCheckoutEnCours(true);
    try {
      const { checkout_url } = await demanderCheckoutChargily(
        supportCode,
        fetch,
        undefined,
        tierCible,
      );
      window.location.assign(checkout_url);
    } catch {
      setCheckoutErreur('تعذّر فتح الدفع بالبطاقة الآن. جرّب مجددًا أو استعمل بريدي موب / CCP.');
      setTabPaiement('baridimob');
    } finally {
      setCheckoutEnCours(false);
    }
  }

  const messageRecu = construireMessageRecu(supportCode, tierCible);
  const messageParent = construireMessageParent(supportCode, tierCible);
  const lienRecu = lienWhatsAppAvecTexte(messageRecu);
  const lienParent = lienWhatsAppAvecTexte(messageParent);

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={`${nomPaquetCible} — ${prixCible} دج`}
      data-testid="modal-pass-bac"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="studio-modal-backdrop fixed inset-0 z-[var(--z-modal)] flex items-end justify-center sm:items-center sm:p-4"
    >
      <div className="studio-page max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[var(--studio-border-strong)] sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-3">
          <div className="min-w-0">
            <p
              data-testid="pass-bac-season-badge"
              className="studio-brass-tag px-2.5 py-1 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>صالح حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}</span>
            </p>
            <h2
              data-testid="pass-bac-modal-title"
              className="font-naskh mt-1.5 text-lg font-black leading-snug text-[var(--studio-ink)] sm:text-xl"
            >
              {estActif ? (
                <>{tierActifLabel} — مفعّلة</>
              ) : (
                titreHeader
              )}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--studio-ink-muted)]">
              {estMathCible
                ? '300 دج مرة واحدة للعام كامل · برنامج شعبة الرياضيات الخفيف (و1 ← و3)'
                : '500 دج مرة واحدة للعام كامل · أقل من ثمن حصة دعم واحدة'}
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

        {estActif ? (
          <div className="mt-4 space-y-4">
            <div
              data-testid="pass-bac-active-banner"
              className="rounded-2xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--studio-emerald)] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-naskh text-base font-black text-[var(--studio-success-ink)]">
                    {tierActifLabel} مُفعّلة · صالح حتى 1 جويلية{' '}
                    <BdiLtr className="tnum">{expiryYear}</BdiLtr>
                    {typeof passEtat.serial === 'number' && (
                      <>
                        {' '}· رقم <BdiLtr className="tnum">#{passEtat.serial}</BdiLtr>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    {passEtat.tier === 'math' ? (
                      <>
                        وحدات شعبة الرياضيات (و1 ← و3 والمناعة)، تمارين الباك الموافقة لشعبة الرياضيات، وتحديثات مجانية حتى 1 جويلية <BdiLtr className="tnum">{expiryYear}</BdiLtr>.
                      </>
                    ) : (
                      <>
                        كل الوحدات الـ 11، <BdiLtr>6</BdiLtr> مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى 1 جويلية <BdiLtr className="tnum">{expiryYear}</BdiLtr>، الورشات المنهجية، الـ 88 فخًّا، وضع «عندي فرض غدًا»، والصوتيات الكاملة مفتوحة لك.
                      </>
                    )}
                  </p>
                  {(passEtat.codeSauvegarde || passEtat.codeMasque) && (
                    <div
                      data-testid="pass-bac-code-box"
                      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2"
                    >
                      <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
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
                            className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-bold"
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
                          className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1 px-2.5 text-xs font-extrabold"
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
              ⚠️ احتفظ برمز التفعيل الخاصّ بك لاسترجاع اشتراكك في حال مسح بيانات التطبيق أو المتصفّح على هذا الهاتف.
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
          <div className="mt-3 space-y-3.5">
            {estUpgradeDepuisMath && (
              <div
                data-testid="pass-bac-upgrade-banner"
                className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
              >
                اشتراكك الحالي: باقة شعبة الرياضيات (300 دج — و1 ← و3 والمناعة). لفتح باقي برنامج العلوم التجريبية (و5 ← و11 وكل المواضيع)، فعّل باقة العلوم التجريبية (500 دج).
              </div>
            )}

            {estExpire && (
              <div
                data-testid="pass-bac-expired-banner"
                className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
              >
                انتهت صلاحية اشتراك دورة <BdiLtr className="tnum">{expiryYear}</BdiLtr> في 1 جويلية{' '}
                <BdiLtr className="tnum">{expiryYear}</BdiLtr> — كلّ تقدّمك ومراجعاتك محفوظة.
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {avantages.map((item) => (
                <div key={item.titre} className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5">
                  <p className="flex items-start gap-1.5 text-xs font-black text-[var(--studio-ink)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
                    <span>{item.titre}</span>
                  </p>
                  <p className="mt-0.5 pe-5 text-[11px] leading-snug text-[var(--studio-ink-muted)]">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] p-3.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">اختر طريقة الدفع</p>

              <div
                role="tablist"
                aria-label="طرق الدفع"
                className="mt-2.5 grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabPaiement === 'edahabia'}
                  aria-controls="pass-bac-panel-edahabia"
                  data-testid="pass-bac-tab-edahabia"
                  onClick={() => setTabPaiement('edahabia')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-extrabold transition ${tabPaiement === 'edahabia' ? 'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}
                >
                  <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{libelleCarte}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabPaiement === 'baridimob'}
                  aria-controls="pass-bac-panel-baridimob"
                  data-testid="pass-bac-tab-baridimob"
                  onClick={() => setTabPaiement('baridimob')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-extrabold transition ${tabPaiement === 'baridimob' ? 'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}
                >
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>بريدي موب / CCP</span>
                </button>
              </div>

              {tabPaiement === 'edahabia' ? (
                <div
                  id="pass-bac-panel-edahabia"
                  role="tabpanel"
                  aria-label={libelleCarte}
                  className="mt-3 space-y-3 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3.5"
                >
                  <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                    {cibActive
                      ? 'الدفع الفوري بالبطاقة الذهبية (Edahabia) أو CIB'
                      : 'الدفع الفوري بالبطاقة الذهبية'}
                  </p>
                  {checkoutConfigure ? (
                    <button
                      type="button"
                      data-testid="btn-pass-bac-edahabia"
                      onClick={() => void lancerCheckoutEdahabia()}
                      disabled={checkoutEnCours}
                      className="studio-cta-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-4 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {checkoutEnCours
                          ? 'جاري فتح بوابة الدفع الآمنة...'
                          : cibActive
                            ? `ادفع ${prixCible} دج الآن — تفعيل فوري`
                            : `ادفع ${prixCible} دج بالبطاقة الذهبية — تفعيل فوري`}
                      </span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                      <p className="font-bold text-[var(--studio-ink)]">
                        {cibActive
                          ? 'الدفع الإلكتروني المباشر بالذهبية/CIB قيد التفعيل النهائي — يمكنك التفعيل في دقائق عبر بريدي موب / CCP أو عبر وليّك.'
                          : 'الدفع الإلكتروني المباشر بالبطاقة الذهبية قيد التفعيل النهائي — يمكنك التفعيل في دقائق عبر بريدي موب / CCP أو عبر وليّك.'}
                      </p>
                      <button
                        type="button"
                        data-testid="btn-pass-bac-edahabia-fallback"
                        onClick={() => setTabPaiement('baridimob')}
                        className="studio-btn-quiet mt-2.5 flex min-h-[44px] w-full items-center justify-center px-3 text-xs font-extrabold"
                      >
                        انتقل إلى بريدي موب / CCP
                      </button>
                    </div>
                  )}
                  {checkoutErreur && (
                    <p role="status" className="text-xs font-bold text-[var(--studio-danger-ink)]">{checkoutErreur}</p>
                  )}
                </div>
              ) : (
                <div
                  id="pass-bac-panel-baridimob"
                  role="tabpanel"
                  aria-label="بريدي موب / CCP"
                  className="mt-3 space-y-2.5 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3"
                >
                  <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
                    {coordsBaridiMob ? (
                      <div className="space-y-1.5">
                        {PASS_BAC_PAIEMENT.ccp && (
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs text-[var(--studio-ink)]"><span className="font-bold text-[var(--studio-ink-muted)]">CCP: </span><BdiLtr className="font-mono font-black">{PASS_BAC_PAIEMENT.ccp}</BdiLtr></p>
                            <button type="button" data-testid="btn-copy-ccp" onClick={() => { copierTexte(PASS_BAC_PAIEMENT.ccp, (v) => setCoordCopie(v ? 'ccp' : null)); }} className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1 px-2.5 text-xs font-bold">{coordCopie === 'ccp' ? 'تمّ النسخ' : 'نسخ'}</button>
                          </div>
                        )}
                        {PASS_BAC_PAIEMENT.rip && (
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs text-[var(--studio-ink)]"><span className="font-bold text-[var(--studio-ink-muted)]">RIP: </span><BdiLtr className="font-mono font-black">{PASS_BAC_PAIEMENT.rip}</BdiLtr></p>
                            <button type="button" data-testid="btn-copy-rip" onClick={() => { copierTexte(PASS_BAC_PAIEMENT.rip, (v) => setCoordCopie(v ? 'rip' : null)); }} className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1 px-2.5 text-xs font-bold">{coordCopie === 'rip' ? 'تمّ النسخ' : 'نسخ'}</button>
                          </div>
                        )}
                        {PASS_BAC_PAIEMENT.titulaire && (
                          <p className="text-xs text-[var(--studio-ink)]"><span className="font-bold text-[var(--studio-ink-muted)]">صاحب الحساب: </span>{PASS_BAC_PAIEMENT.titulaire}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">
                        لطلب بيانات CCP/بريدي موب، اضغط «أرسل الوصل على واتساب» وسنرسل لك الإحداثيات المناسبة.
                      </p>
                    )}
                  </div>

                  <ol className="space-y-2 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    <li className="flex gap-2">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--studio-brass-soft)] text-[11px] font-black text-[var(--studio-ink)]">1</span>
                      <span>حوّل <BdiLtr className="tnum font-extrabold">{prixCible}</BdiLtr> دج عبر بريدي موب / CCP.</span>
                    </li>
                    <li className="flex flex-col gap-1.5">
                      <div className="flex gap-2">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--studio-brass-soft)] text-[11px] font-black text-[var(--studio-ink)]">2</span>
                        <span>انسخ رمز الدعم وأرسله مع وصل الدفع على واتساب.</span>
                      </div>
                      <div
                        data-testid="pass-bac-support-code-box"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">رمز الدعم (جهازك)</p>
                          <p dir="ltr" data-testid="pass-bac-support-code" className="font-mono text-sm font-black tracking-wider text-[var(--studio-ink)]">{supportCode}</p>
                        </div>
                        <button
                          type="button"
                          data-testid="btn-copy-support-code"
                          onClick={() => copierTexte(supportCode, setSupportCopie)}
                          className="studio-btn-quiet inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-extrabold"
                        >
                          {supportCopie ? <><Check className="h-3.5 w-3.5 text-[var(--studio-emerald)]" aria-hidden="true" /><span>تمّ النسخ</span></> : <><Copy className="h-3.5 w-3.5" aria-hidden="true" /><span>نسخ</span></>}
                        </button>
                      </div>
                    </li>
                    <li className="flex gap-2">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--studio-brass-soft)] text-[11px] font-black text-[var(--studio-ink)]">3</span>
                      <span>استلم رمز التفعيل وأدخله أسفل لتفعيل <BdiLtr>Pass Bac</BdiLtr> فورًا.</span>
                    </li>
                  </ol>

                  <a
                    href={lienRecu}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="btn-pass-bac-whatsapp-recu"
                    className="studio-cta-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-4 text-sm font-extrabold"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>أرسل الوصل على واتساب</span>
                  </a>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 p-4">
              <p className="text-sm font-black text-[var(--studio-ink)]">تحتاج موافقة وليّك؟</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">أرسل له رسالة جاهزة ومحترمة فيها السعر ورمز جهازك.</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  href={lienParent}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="btn-pass-bac-parent-whatsapp"
                  className="studio-btn-quiet inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-4 text-sm font-extrabold"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>اطلب من وليّك عبر واتساب</span>
                </a>
                <button
                  type="button"
                  data-testid="btn-pass-bac-parent-copy"
                  onClick={() => copierTexte(messageParent, setLienParentCopie)}
                  className="studio-btn-quiet inline-flex min-h-[48px] items-center justify-center gap-2 px-4 text-xs font-extrabold"
                >
                  {lienParentCopie ? <><Check className="h-4 w-4 text-[var(--studio-emerald)]" aria-hidden="true" /><span>تمّ نسخ الرسالة</span></> : <><Copy className="h-4 w-4" aria-hidden="true" /><span>انسخ رسالة الوليّ</span></>}
                </button>
              </div>
            </div>

            <section className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/70 p-4">
              <button
                type="button"
                data-testid="pass-bac-redeem-toggle"
                onClick={() => setRedeemOuvert((v) => !v)}
                aria-expanded={redeemVisible}
                aria-controls="pass-bac-redeem-panel"
                className="flex min-h-[44px] w-full items-center justify-between gap-3 text-right"
              >
                <span className="flex items-center gap-2 text-xs font-black text-[var(--studio-ink)]">
                  <KeyRound className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
                  <span>عندي رمز تفعيل مسبقًا</span>
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--studio-ink-muted)] transition ${redeemVisible ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {redeemVisible && (
                <div id="pass-bac-redeem-panel" className="mt-3 border-t border-[var(--studio-border)] pt-3">
                  <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    أدخل رمز التفعيل (16 حرفًا/رقمًا). رمز الدعم الخاص بجهازك:
                    {' '}<BdiLtr className="font-mono font-bold text-[var(--studio-ink)]">{supportCode}</BdiLtr>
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
                    className="mt-3 rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3 py-2 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
                  >
                    ⚠️ احتفظ برمز التفعيل الخاصّ بك لاسترجاع اشتراكك في حال مسح بيانات التطبيق أو المتصفّح على هذا الهاتف.
                  </p>
                </div>
              )}
            </section>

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
