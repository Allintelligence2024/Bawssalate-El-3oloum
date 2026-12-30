// التطبيق — 5 تبويبات (الرئيسية / مساري / كويست / الباك / أنا) + أوضاع جلسة كاملة الشاشة.
// تصميم حديث، ترفيهي، أصوات تفاعل، تأثيرات تصفيق.
// كل الحالة في localStorage. لا خادم، لا تحليلات، لا تبعات ثقيلة.

import { Suspense, useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BookMarked } from 'lucide-react';
import { hasActiveOverlays } from './hooks/useOverlayBackGuard';
import { lazyAvecReessai } from './utils/lazyRetry';
import type {
  BilanExamen,
  CarteKafaa,
  Etat,
  ExamenReadinessRecord,
  FauteCarnet,
  OnboardingProfile,
  TexteScientifiqueProgres,
  YoutubeCheckRecord,
} from './types';
import { fermerDialogue, ouvrirDialogue } from './utils/dialogue';
import {
  abandonnerJournalRestauration, chargerEtat, CLE_ETAT, fusionnerProgressionImportee,
  restaurationBloqueeAuChargement, restaurerEtatEtStats, sauvegarderEtat,
  suspendreEcrituresLocalement, surEchecSauvegarde, surEtatPerime, verifierLectureEtat, viderStockage,
} from './utils/storage';
import { verifierCoherence } from './utils/coherenceStockage';
import { attribuerCarteLecon } from './utils/etat';
import { enregistrerTentative } from './utils/amelioration';
import { cleEvenement, consignerTrophee, dejaVu, marquerVu, tentative } from './utils/evenements';
import type { EvaluationBriques } from './utils/briques';
import { effacerAlerteStockage, signalerEchecStockage } from './utils/echecsStockage';
import { CLE_STATS, statsPourExport, type StatsReponses } from './utils/stats';
import { CLE_RESTAURATION, restaurationEnAttente, type CarnetBoussole } from './utils/carnetBoussole';
import { ajouterJours, aujourdhui } from './utils/dates';
import { cloturerSeance, debutSemaine, modeIntensifActif, uniteDeLaClasse } from './utils/moteur';
import type { NiveauMaitrise } from './utils/entrainement';
import { demarrerRevueCroisee, terminerRevueCroisee } from './utils/revueCroisee';
import { avancementDefi, choisirDefi, consoliderDefi } from './utils/defis';
import { delaiAvantEnvoi, envoyerSnapshot, syncActive, doitDemanderConsentement, suspendreSync, reprendreSync } from './utils/sync';
import ErrorBoundary from './components/ErrorBoundary';
import BandeauMiseAJourPwa from './components/BandeauMiseAJourPwa';
import BoussoleMark from './components/BoussoleMark';
import ConsentementInitial, { estConsentementInitialAccepte } from './components/ConsentementInitial';
import PassBacTopBanner from './components/PassBacTopBanner';
import {
  initTelemetryLifecycle,
  trackTelemetryEvent,
} from './utils/telemetry';
import type { ItemChemin } from './data/programme';
import type { SituationSynthese } from './data/syntheses';
import type { Qualite } from './utils/srs';
import { mettreAJourSrs, mettreAJourSrsIntensif, premiereRevision } from './utils/srs';
import { synchroniserRappel } from './utils/rappels';
import { synchroniserDataSaverSw } from './utils/dataSaver';
import { activerJourReposEtat } from './utils/xp';
import { IndicateurHorsLigne } from './components/BoutonInstallerPwa';
import type { BoussoleAttemptEvent } from './types/boussoleBridge';
import { appliquerEvenementBoussole, demoterProgressionDepuisKafaa } from './utils/boussoleAdapter';
import { enregistrerDrillReussi } from './utils/drills';
import {
  planNavigationOnglet,
  planRetourAccueilHero,
  remonterEnHaut,
} from './utils/navigationHelpers';
import { cloreErreursParRemediation, type CompetenceONEC } from './utils/errorLog';
import { recordMistake, saveLastResumeState } from './utils/errorSrs';
import { resoudreCibleCompetenceONEC } from './engine/coach/routageCompetences';
import type { MouleSqueletteId } from './data/methodologie/academie8Min';
import Principal from './components/Principal';
const Masari = lazyAvecReessai(() => import('./components/Masari'));
const Exercices = lazyAvecReessai(() => import('./components/Exercices'));
// Methodologie est l'écran le plus lourd (~190 kB source) : chargé à la demande (lazyAvecReessai).
const Methodologie = lazyAvecReessai(() => import('./components/Methodologie'));
const Tadarobati = lazyAvecReessai(() => import('./components/Tadarobati'));
const ExercicesUltimes = lazyAvecReessai(() => import('./components/ExercicesUltimes'));
const FicheEleve = lazyAvecReessai(() => import('./components/FicheEleve'));
import { ListeDonneesSync } from './components/CarteSync';
// P3.6 — écrans plein écran chargés à la demande : ils tirent les gros fichiers de données
// (lessonGoldSummaries, qcmLecons) qui n'ont rien à faire dans le chunk de démarrage.
const SyntheseLibre = lazyAvecReessai(() => import('./components/SyntheseLibre'));
const Ana = lazyAvecReessai(() => import('./components/Ana'));
const ProtocoleRunner = lazyAvecReessai(() => import('./components/ProtocoleRunner'));
// Fin des six nœuds : la fierté (Phase 3) — chargée seulement le jour où un élève termine.
const EcranFierte = lazyAvecReessai(() => import('./components/EcranFierte'));
const EcranBriques = lazyAvecReessai(() => import('./components/EcranBriques'));
const SessionRevision = lazyAvecReessai(() => import('./components/SessionRevision'));
const Confidentialite = lazyAvecReessai(() => import('./components/Confidentialite'));
const Mourchid = lazyAvecReessai(() => import('./components/Mourchid'));
const SchemaALegender = lazyAvecReessai(() => import('./components/SchemaALegender'));
const ChoixSynthese = lazyAvecReessai(() => import('./components/ChoixSynthese'));
const JalonUnite = lazyAvecReessai(() => import('./components/JalonUnite'));
const LecteurLecon = lazyAvecReessai(() => import('./components/LecteurLecon'));
const MoteurAtelierCarte = lazyAvecReessai(() => import('./components/MoteurAtelierCarte'));
const Mindmap = lazyAvecReessai(() => import('./components/Mindmap'));
const Diagnostic = lazyAvecReessai(() => import('./components/Diagnostic'));
const Recherche = lazyAvecReessai(() => import('./components/Recherche'));
const Flashcards = lazyAvecReessai(() => import('./components/Flashcards'));
const SujetsOfficiels = lazyAvecReessai(() => import('./components/SujetsOfficiels'));
const BaniTexteScientifique = lazyAvecReessai(() => import('./components/BaniTexteScientifique'));
const ExamenReadiness = lazyAvecReessai(() => import('./components/ExamenReadiness'));
const ModeYoutubeCompanion = lazyAvecReessai(() => import('./components/ModeYoutubeCompanion'));
const ModeExamenDemain = lazyAvecReessai(() => import('./components/ModeExamenDemain'));
const OnboardingRapide = lazyAvecReessai(() => import('./components/OnboardingRapide'));
const LaboRedaction = lazyAvecReessai(() => import('./components/LaboRedaction'));
const SalleExamen = lazyAvecReessai(() => import('./components/SalleExamen'));
const SessionRapide23h = lazyAvecReessai(() => import('./components/SessionRapide23h'));
const DefiDocumentBac = lazyAvecReessai(() => import('./components/DefiDocumentBac'));
const ModuleStyloRouge = lazyAvecReessai(
  () => import('./components/methodologie/ModuleStyloRouge'),
);
const Module3Poches = lazyAvecReessai(
  () => import('./components/methodologie/Module3Poches'),
);
const ModalPassBac = lazyAvecReessai(() => import('./components/ModalPassBac'));
const EcranParametres = lazyAvecReessai(() => import('./components/EcranParametres'));
const BetaAdminDashboard = lazyAvecReessai(() => import('./components/admin/BetaAdminDashboard'));
import BetaOnboardingGate from './components/beta/BetaOnboardingGate';
import BetaFeedbackButton from './components/beta/BetaFeedbackButton';
import { betaModeEnabled, chargerProfilBeta, initBetaLifecycle, trackBetaEvent, flushBetaTelemetry } from './utils/betaTelemetry';
import {
  abonnerDemandePassBac,
  abonnerPassBac,
  aPassPourFiliere,
  chargerPassBac,
  enregistrerSession3MinAujourdhui,
  estJalonGratuit,
  estLeconGratuite,
  peutFaireTestReadiness,
  peutLancerSimulation4h30,
  peutOuvrirExercicesUltimes,
  peutOuvrirItemProgramme,
  peutOuvrirModeSurvie,
  peutOuvrirSynthesesLibres,
  type ContextePassBac,
  type DemandePassBac,
  type PassBacEtat,
} from './utils/passBac';
import {
  abonnerFiliere,
  chargerFiliere,
  recalerUnitePourFiliere,
  sauvegarderFiliere,
  type FiliereBac,
} from './utils/filiere';
import { decoderDefiDepuisSearch, type DefiAmi } from './utils/defiPartage';
import Inscription from './components/Inscription';
import QuickAuthGateModal from './components/QuickAuthGateModal';
import {
  initStudentSyncLifecycle,
  isStudentProfileComplete,
  queueActivitySync,
  registerLearningAction,
  restoreAuthSessionAfterRedirect,
  type AuthSessionInfo,
} from './utils/studentSync';
import BaguetteXp from './components/BaguetteXp';
import { fermerSession, ouvrirSession, sessionOuverte } from './utils/compte';
import type { Compte } from './types';
import {
  IcoCarnet,
  IcoMaison,
  IcoMethodologieBoussole,
  IcoRoute,
  IcoCible,
} from './components/Icones';
import MiniLecteurAudio from './components/MiniLecteurAudio';
import { AudioGlobalProvider } from './context/AudioGlobalContext';
import { useInvitationMoustakchif } from './hooks/useInvitationMoustakchif';
import { abonnerBridgeMoustakchif } from './utils/moustakchifBridge';
import type { CibleBoussole, RecommandationBoussole } from './utils/invitationMoustakchif';
import type { ModuleAcademieActif } from './components/methodologie/MethodeExpressPanel';

const GlossaireMoustakchif = lazyAvecReessai(() => import('./components/GlossaireMoustakchif'));

// خمسة أبواب موحّدة: الرئيسية · مساري · تدريباتي · منهجية البوصلة · أنا.
// 'exercices' و'methodo' شاشات فرعية بلا تبويب خاصّ بها وتُضيء أباها.
type Onglet = 'principal' | 'masari' | 'tadarobati' | 'manhajia' | 'ana' | 'exercices' | 'methodo';
type Mode =
  | { type: 'methodoExos' }
  | { type: 'atelierCarte'; atelierId: string }
  | { type: 'protocole'; lessonId: string }
  | { type: 'fierte'; lessonId: string }
  | { type: 'briques'; uniteId?: string; sujetId?: string }
  | { type: 'revision'; lessonIds: string[]; croisee?: boolean }
  | { type: 'confidentialite' }
  | { type: 'mourchid'; questionInitiale?: string; ongletInitial?: 'chat' | 'methodo' | 'audio' }
  | { type: 'jalon'; uniteId: string }
  | { type: 'ultimes' }
  | { type: 'synthese'; uniteId: string; sujet: string; question: string; modele: string[]; pieges: string[]; diagnostic: { id: string; ar: string }; retour?: Mode }
  | { type: 'mindmap' }
  | { type: 'recherche'; q?: string }
  | { type: 'schemas' }
  | { type: 'choixSynthese' }
  | { type: 'fiche' }
  | { type: 'flashcards'; initialMode?: 'setup' | 'traps' }
  | { type: 'lecture'; lessonId: string; retour?: Mode }
  | { type: 'sujetsBac'; simulationDirecte?: boolean }
  | { type: 'texteScientifique'; uniteId?: string }
  | { type: 'readiness'; uniteId?: string }
  | { type: 'youtubeCheck'; uniteId?: string; defiAmi?: DefiAmi | null }
  | { type: 'examenDemain'; uniteId?: string }
  | { type: 'laboRedaction'; palier?: 'phrase' | 'guide' | 'libre'; uniteId?: string }
  | { type: 'salleExamen'; preset?: 'menu' | 'rapide10' | 'readiness20' }
  | { type: 'session23h'; uniteId: string }
  | { type: 'defiDocumentBac'; uniteId?: string }
  | { type: 'defiCopie90s'; uniteId?: string }
  | { type: 'defiAnalyse60s'; uniteId?: string };

const ONGLETS: { id: Onglet; label: string; icone: typeof IcoCible }[] = [
  { id: 'principal', label: 'اليوم', icone: IcoMaison },
  { id: 'masari', label: 'الوحدات', icone: IcoRoute },
  { id: 'tadarobati', label: 'الباك والمنهجية', icone: IcoMethodologieBoussole },
  { id: 'ana', label: 'مستواي', icone: IcoCarnet },
];

/** L'onglet réellement allumé : un sous-écran allume son parent. */
function ongletParent(o: Onglet): Onglet {
  if (o === 'methodo' || o === 'manhajia') return 'tadarobati';
  return o;
}

/** Barre de retour des écrans qui ne sont plus des onglets (تدريبات، المنهجية). */
function BarreRetour({ texte, onRetour }: { texte: string; onRetour: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4">
      <button type="button" className="btn-mini" onClick={onRetour}>
        <span aria-hidden="true">→</span> {texte}
      </button>
    </div>
  );
}

/** Écran d'attente pendant le chargement paresseux de المنهجية. */
function ChargementEcran() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream">
      <p className="font-naskh text-lg font-bold text-mute">لحظة…</p>
    </div>
  );
}

// Écran de consentement sync après inscription (P0.2)
function EcranConsentementSync({ onChoix }: { onChoix: (ok: boolean) => void }) {
  return (
    <div className="fixed inset-0 z-[var(--z-overlay)] overflow-y-auto bg-forest-deep">
      <div
        className="pointer-events-none fixed left-1/2 top-0 h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(47,93,71,0.55), transparent 70%)' }}
      />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
        <div className="mb-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold-soft/80">
            بوصلة العلوم
          </p>
          <h1 className="font-naskh mt-1.5 text-4xl font-black text-paper">
            المزامنة مع المطوّر
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-sage/90">
            هل توافق على إرسال ملخّص تقدّمك (بدون كلمات مرور ولا ملاحظات شخصية) لتحسين التطبيق؟
            بياناتك تبقى على جهازك أولاً — وهذا حقّك كاملًا.
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-paper p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
          <p className="text-xs leading-relaxed text-mute">
            يُرسَل ملخّص دوري فقط عند توفّر الإنترنت، ولا يحجب شيئًا عند انقطاع الشبكة.
          </p>
          <div className="mt-3 rounded-2xl border border-line bg-cream p-3">
            <ListeDonneesSync compact />
          </div>
          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onChoix(true)}
              className="btn btn-primary text-sm"
            >
              نعم، أفعّل المزامنة
            </button>
            <button
              type="button"
              onClick={() => onChoix(false)}
              className="btn btn-ghost text-sm text-forest-deep"
            >
              لا، لاحقًا
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-sage/75">
          🔒 يمكنك تغيير هذا الاختيار لاحقاً من كرّاسة «أنا» — لا إرسال بدون موافقتك.
        </p>
      </div>
    </div>
  );
}

function AlerteStockage({ visible, pret, onBackup, onFermer }: { visible: boolean; pret: boolean; onBackup: () => void; onFermer: () => void }) {
  if (!visible) return null;
  return (
    <div role="alert" className="fixed inset-x-0 top-0 z-[var(--z-toast)] border-b border-line bg-cream shadow-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <p className="text-sm leading-relaxed text-ink-soft">
          ⚠️ تعذّر قراءة بياناتك أو حفظها أو حذفها على هذا الجهاز. قد تكون العملية غير مكتملة والبيانات السابقة غير ظاهرة. تحقّق من التخزين قبل إعادة المحاولة. قد يتعذّر التصدير إذا لم يُقرأ التقدّم أو دفتر البوصلة أو الإحصاءات.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {pret && <button type="button" onClick={onBackup} className="btn btn-primary px-4 py-1.5 text-xs">النسخة الاحتياطية</button>}
          <button type="button" onClick={onFermer} className="btn btn-ghost px-3 py-1.5 text-xs">لاحقًا</button>
        </div>
      </div>
    </div>
  );
}

function EcranReprise({ cause, onCopier }: { cause: 'locale' | 'autre'; onCopier: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  const [erreur, setErreur] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const dialogue = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialogue.current;
    ouvrirDialogue(el);
    titre.current?.focus();
    return () => fermerDialogue(el);
  }, []);
  return (
    <dialog ref={dialogue} onCancel={(e) => e.preventDefault()} aria-labelledby="reprise-titre"
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-cream p-0 backdrop:bg-black/60">
    <main dir="rtl" className="grid min-h-dvh place-items-center px-4 py-8">
      <section className="card w-full max-w-xl p-5 sm:p-7">
        <h1 id="reprise-titre" ref={titre} tabIndex={-1} className="font-naskh text-2xl font-bold">
          توقّف هذا التبويب لحماية بياناتك
        </h1>
        <p role="alert" className="mt-3 text-sm leading-relaxed">
          {cause === 'locale'
            ? 'تعذّر إكمال استعادة سابقة أو قراءة سجلّها. أوقفنا الكتابة حتى لا نعرض بيانات قد تكون ناقصة. أغلق التبويبات الأخرى، تحقّق من مساحة التخزين ثم أعد فتح التطبيق. لا تمسح بيانات الموقع قبل حفظ ما تحتاجه.'
            : 'تغيّرت البيانات أو بدأ استيرادها أو مسحها في تبويب آخر. أوقفنا الكتابة هنا حتى لا نعيد حفظ نسخة قديمة. أغلق التبويبات الأخرى ثم أعد فتح التطبيق.'}
        </p>
        {cause === 'autre' && (
          <p className="mt-3 text-sm leading-relaxed">
            إن كان لديك نصّ غير محفوظ، انسخه أو نزّله قبل إعادة الفتح. لن تُحفَظ تغييرات التطبيق في هذا التبويب.
          </p>
        )}
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary mt-4 w-full">
          أعيد فتح التطبيق
        </button>
        {cause === 'autre' && (
          <button type="button" onClick={onCopier} className="btn btn-ghost mt-2 w-full text-sm">
            أعود لنسخ مسوّدتي المؤقّتة
          </button>
        )}
        {cause === 'locale' && (
          <div className="mt-5 border-t border-line pt-4">
            {!confirmer ? (
              <button type="button" onClick={() => setConfirmer(true)} className="btn btn-ghost w-full text-sm">
                الاستعادة لا تعمل؟ خيارات متقدّمة
              </button>
            ) : (
              <div>
                <p className="text-sm leading-relaxed">
                  التخلّي يحذف سجلّ الاستعادة فقط، وقد يترك البيانات الحالية غير مكتملة. أغلق التبويبات الأخرى واحتفظ بملفّ النسخة الاحتياطية؛ قد تحتاج إلى استيراده من جديد.
                </p>
                {erreur && <p role="alert" className="mt-2 text-sm font-bold text-clay">تعذّر حذف السجلّ. تحقّق من التخزين وأعد المحاولة.</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => {
                    if (abandonnerJournalRestauration()) window.location.reload();
                    else setErreur(true);
                  }} className="btn bg-clay text-paper">نعم، أتخلّى عن الاستعادة</button>
                  <button type="button" onClick={() => { setConfirmer(false); setErreur(false); }} className="btn btn-ghost">تراجع</button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
    </dialog>
  );
}

function BandeauReprise({ onOuvrir }: { onOuvrir: () => void }) {
  return (
    <aside role="alert" dir="rtl" className="fixed inset-x-0 top-0 z-[var(--z-toast)] border-b border-line bg-cream px-4 py-2 shadow-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <p className="text-sm leading-relaxed">
          هذا التبويب متوقّف عن الحفظ. انسخ أو نزّل نصّك المؤقّت قبل مغادرة صفحته، ثم أعد فتح التطبيق؛ لا تتابع العمل هنا.
        </p>
        <button type="button" onClick={onOuvrir} className="btn btn-primary px-4 py-1.5 text-xs">خيارات إعادة الفتح</button>
      </div>
    </aside>
  );
}

function AppInterne() {
  const [uniteFocusMasari, setUniteFocusMasari] = useState<string | null>(null);
  const [voletAna, setVoletAnaState] = useState<'analyse' | 'reglages'>(() => {
    try {
      const v = sessionStorage.getItem('boussole_ana_volet_v1');
      if (v === 'analyse' || v === 'reglages') return v;
    } catch {
      // ignore
    }
    return 'analyse';
  });
  const changerVoletAna = (v: 'analyse' | 'reglages') => {
    setVoletAnaState(v);
    try {
      sessionStorage.setItem('boussole_ana_volet_v1', v);
    } catch {
      // ignore
    }
  };
  const [consentementInitialOk, setConsentementInitialOk] = useState<boolean>(() => estConsentementInitialAccepte());
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const [quickAuthSession, setQuickAuthSession] = useState<AuthSessionInfo | null>(null);
  const pendingSoftGateActionRef = useRef<(() => void) | null>(null);
  const [parametresOuverts, setParametresOuverts] = useState(false);
  const [uniteRoomOuverte, setUniteRoomOuverte] = useState(false);
  const consentementOuvert = !consentementInitialOk;
  const [betaProfilOk, setBetaProfilOk] = useState<boolean>(() => !betaModeEnabled() || chargerProfilBeta() !== null);
  const betaGateOuvert = betaModeEnabled() && !betaProfilOk;
  const adminBetaDemande = (() => { try { const u = new URL(window.location.href); return u.searchParams.get('admin') === 'beta' || u.hash === '#/beta-admin'; } catch { return false; } })();
  const [passBac, setPassBac] = useState<PassBacEtat>(() => chargerPassBac());
  const [filiere, setFiliere] = useState<FiliereBac>(() => chargerFiliere());
  const [modalPassBac, setModalPassBac] = useState<ContextePassBac | null>(null);
  const [passCodeAutoUrl, setPassCodeAutoUrl] = useState<string | undefined>(undefined);
  const passActif = passBac.actif;
  const ouvrirPassBac = (demande: DemandePassBac = 'general') =>
    setModalPassBac(typeof demande === 'string' ? { raison: demande } : demande);

  const changerFiliere = (nouvelle: FiliereBac) => {
    sauvegarderFiliere(nouvelle);
    setFiliere(nouvelle);
    setEtat((prev) => {
      const uniteActuelle = prev.onboarding?.uniteDepart;
      const uniteRecalee = recalerUnitePourFiliere(uniteActuelle, nouvelle);
      if (uniteRecalee === uniteActuelle || !prev.onboarding) return prev;
      return {
        ...prev,
        onboarding: {
          ...prev.onboarding,
          uniteDepart: uniteRecalee,
        },
      };
    });
  };

  useEffect(() => abonnerFiliere(setFiliere), []);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const codeParam = url.searchParams.get('passCode')?.trim();
      if (!codeParam) return;
      url.searchParams.delete('passCode');
      const cleaned = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, '', cleaned || '/');
      setPassCodeAutoUrl(codeParam);
      setModalPassBac({ raison: 'general' });
    } catch {
      // تجاهل
    }
  }, []);

  useEffect(() => {
    initTelemetryLifecycle();
    initBetaLifecycle();
  }, []);

  useEffect(() => {
    const unsubEtat = abonnerPassBac(setPassBac);
    const unsubDemande = abonnerDemandePassBac((contexte) => setModalPassBac(contexte));
    return () => {
      unsubEtat();
      unsubDemande();
    };
  }, []);

  const lancerAudioEtFakh = (uniteId: string) => {
    setMode({ type: 'session23h', uniteId });
  };
  const [etat, setEtat] = useState<Etat>(() => chargerEtat());
  const [blocageRestauration, setBlocageRestauration] = useState<'locale' | 'autre' | null>(
    () => restaurationBloqueeAuChargement() ? 'locale' : null,
  );
  const blocageRef = useRef(blocageRestauration);
  blocageRef.current = blocageRestauration;
  const [repriseVisible, setRepriseVisible] = useState(true);
  const [onglet, setOnglet] = useState<Onglet>('principal');
  const [toastSortieVisible, setToastSortieVisible] = useState(false);
  const dernierRetourAccueilRef = useRef<number>(0);
  const minuteurToastSortieRef = useRef<number | null>(null);
  // Les تدريبات sont un sous-écran : la barre de retour renvoie à la porte d'origine.
  const [origineExercices, setOrigineExercices] = useState<'principal' | 'masari' | 'tadarobati' | 'ana'>('tadarobati');
  const [vueExercices, setVueExercices] = useState<'liste' | 'ateliers'>('liste');
  const [origineMethodo, setOrigineMethodo] = useState<'masari' | 'tadarobati'>('tadarobati');
  const [methodoCible, setMethodoCible] = useState<{ piste?: string; vue?: string } | null>(null);
  const ouvrirExercices = (
    origine: 'principal' | 'masari' | 'tadarobati' | 'ana',
    vue: 'liste' | 'ateliers' = 'liste',
  ) => {
    setOrigineExercices(origine);
    setVueExercices(vue);
    setOnglet('exercices');
  };
  useEffect(() => {
    // Changer de porte remet la page en haut : sinon on hérite du défilement du parent.
    if (onglet !== 'masari') setUniteRoomOuverte(false);
    // En jsdom (tests) scrollY vaut toujours 0 : on n'appelle rien.
    if (window.scrollY > 0) remonterEnHaut(window, 'auto');
  }, [onglet]);

  const ongletRef = useRef(onglet);
  ongletRef.current = onglet;
  const modeRef = useRef<Mode | null>(null);

  // زرّ الرجوع المادّي الجذري في Android: لا يعمل إلا إذا كانت مكدّسات النوافذ/الواجهات العائمة فارغة.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let actif = true;
    let handle: { remove: () => Promise<void> | void } | null = null;

    const gererRetourRacine = () => {
      if (hasActiveOverlays()) return;
      if (modeRef.current !== null) {
        setMode(null);
        return;
      }
      if (ongletRef.current !== 'principal') {
        setOnglet('principal');
        remonterEnHaut(window, 'auto');
        return;
      }
      const maintenant = Date.now();
      if (maintenant - dernierRetourAccueilRef.current < 2000) {
        if (minuteurToastSortieRef.current !== null) {
          window.clearTimeout(minuteurToastSortieRef.current);
          minuteurToastSortieRef.current = null;
        }
        setToastSortieVisible(false);
        void CapacitorApp.exitApp();
        return;
      }
      dernierRetourAccueilRef.current = maintenant;
      setToastSortieVisible(true);
      if (minuteurToastSortieRef.current !== null) {
        window.clearTimeout(minuteurToastSortieRef.current);
      }
      minuteurToastSortieRef.current = window.setTimeout(() => {
        setToastSortieVisible(false);
        minuteurToastSortieRef.current = null;
      }, 2000);
    };

    void CapacitorApp.addListener('backButton', gererRetourRacine)
      .then((h) => {
        if (!actif) {
          void h.remove();
          return;
        }
        handle = h;
      })
      .catch(() => {});

    return () => {
      actif = false;
      if (minuteurToastSortieRef.current !== null) {
        window.clearTimeout(minuteurToastSortieRef.current);
        minuteurToastSortieRef.current = null;
      }
      if (handle) void handle.remove();
    };
  }, []);
  const allerAccueilHaut = () => {
    const plan = planRetourAccueilHero(onglet, Boolean(mode));
    if (plan.doitFermerModes) {
      setMode(null);
      setGlossaireOuvert(false);
      setAfficheDiagnostic(false);
      setOnboardingActif(false);
    }
    setOnglet('principal');
    remonterEnHaut(window, plan.comportementScroll);
  };
  const naviguerVersOnglet = (cible: Onglet) => {
    const plan = planNavigationOnglet(onglet, cible, Boolean(mode));
    if (plan.doitFermerModes) {
      setMode(null);
      setGlossaireOuvert(false);
    }
    setOnglet(cible);
    remonterEnHaut(window, plan.comportementScroll);
  };
  // P-1.4 (D4): échec d'écriture localStorage → bandeau visible (perte silencieuse interdite)
  const [stockageDefaillant, setStockageDefaillant] = useState(false);
  const [mode, setMode] = useState<Mode | null>(() => {
    if (typeof window !== 'undefined') {
      const defi = decoderDefiDepuisSearch(window.location.search);
      if (defi) {
        return { type: 'youtubeCheck', uniteId: defi.uniteId, defiAmi: defi };
      }
    }
    return null;
  });
  modeRef.current = mode;
  const [ouverteLecon, setOuverteLecon] = useState<string | null>(null);
  // قراءة الدرس مُفروضة: لا تُفتح بوّابة المرحلة 1 قبل فتح القارئ وإغلاقه فعلًا
  const [leconLue, setLeconLue] = useState(false);
  // Phase 2 « Guide-First » — plus d'écran de démarrage : le premier écran EST l'action du
  // jour. Le guide demande l'énergie dans كويست, la mission reste à un tap (`ابدأ N دقائق`).
  // `demandeCompte` n'est pas un péage : il ne s'ouvre que si l'élève le demande (après une
  // micro-victoire, ou depuis أنا).
  const [demandeCompte, setDemandeCompte] = useState(false);
  // Phase 2 : la notion de « session d'onglet » ne garde plus la porte — l'écran de compte
  // s'ouvre uniquement sur demande (`demandeCompte`). `sessionOuverte` ne sert plus qu'à
  // savoir s'il faut demander le consentement de synchronisation.
  // السمة: داكن أو فاتح — يُحفظ في localStorage
  useEffect(() => {
    if (betaModeEnabled() && betaProfilOk) trackBetaEvent('screen_view', { onglet: onglet ?? '', mode: mode?.type ?? '' }, onglet);
  }, [onglet, mode, betaProfilOk]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    try { return localStorage.getItem('kunz_theme') === 'dark' ? 'dark' : 'light'; }
    catch { signalerEchecStockage(); return 'light'; }
  });

  // Écran de consentement sync (P0.2/P0.8) : après inscription, et aussi pour les comptes
  // existants qui n'ont jamais répondu (anciennes installations où l'envoi était actif par défaut).
  const [afficheConsentement, setAfficheConsentement] = useState<boolean>(
    () => sessionOuverte(etat.compte?.email) && doitDemanderConsentement(etat)
  );

  // اختبار التموضع (P2.1): يُعرض تلقائيًّا مرّة واحدة بعد شاشة الموافقة، قابل للرفض؛ ويُعاد من «أنا»
  const [afficheDiagnostic, setAfficheDiagnostic] = useState(false);
  // إعداد البداية السريع (30 ثانية) لتلاميذ منتصف السنة عند أول تشغيل نظيف فقط
  const [onboardingActif, setOnboardingActif] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return false;
      if (decoderDefiDepuisSearch(window.location.search)) return false;
    }
    if (etat.onboarding?.termine) return false;
    const dejaActif =
      Object.keys(etat.progression).length > 0 ||
      Object.keys(etat.drills ?? {}).length > 0 ||
      etat.journal.length > 0;
    return !dejaActif;
  });
  // الدخول المباشر إلى سبرينت الورقة السريع (+1.25 ن في دقيقتين) عند اختياره من شاشة الإعداد
  const [sprintDirectMethodo, setSprintDirectMethodo] = useState(false);
  const [sessionTunnelActif, setSessionTunnelActif] = useState(false);

  function doitProposerDiagnostic(e: Etat): boolean {
    return Boolean(e.compte) && !e.diagnostic && !e.diagnosticDecideLe;
  }
  function onDiagnosticTermine(d: NonNullable<Etat['diagnostic']>): void {
    setEtat((prev) => ({ ...prev, diagnostic: d, diagnosticDecideLe: d.date }));
  }
  function onDiagnosticRefuse(): void {
    setEtat((prev) => ({ ...prev, diagnosticDecideLe: new Date().toISOString() }));
    setAfficheDiagnostic(false);
  }

  function changerUniteDepart(uniteId: string): void {
    setEtat((prev) => ({
      ...prev,
      onboarding: {
        termine: true,
        uniteDepart: uniteId,
        obstaclePrincipal: prev.onboarding?.obstaclePrincipal ?? 'methodologie',
        dateConfig: new Date().toISOString(),
      },
    }));
  }

  function onOnboardingTermine(profil: OnboardingProfile, _lancerSprint: boolean, firstName?: string): void {
    setEtat((prev) => ({
      ...prev,
      nom: firstName && firstName.trim() ? firstName.trim() : prev.nom,
      onboarding: profil,
    }));
    setOnboardingActif(false);
    setOnglet('principal');
  }

  function onOnboardingIgnore(): void {
    setEtat((prev) => ({
      ...prev,
      onboarding: {
        termine: true,
        uniteDepart: prev.onboarding?.uniteDepart ?? uniteDeLaClasse() ?? 'u3',
        obstaclePrincipal: prev.onboarding?.obstaclePrincipal ?? 'methodologie',
        dateConfig: new Date().toISOString(),
      },
    }));
    setOnboardingActif(false);
  }

  function onEnregistrerReadiness(record: ExamenReadinessRecord): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => {
      const auj = aujourdhui();
      const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
      return {
        ...prev,
        journal,
        examensReadiness: [...(prev.examensReadiness ?? []), record].slice(-40),
      };
    });
  }

  function onEnregistrerTexteScientifique(sujetId: string, progres: TexteScientifiqueProgres): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => {
      const auj = aujourdhui();
      const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
      return {
        ...prev,
        journal,
        textesScientifiques: {
          ...(prev.textesScientifiques ?? {}),
          [sujetId]: progres,
        },
      };
    });
  }

  function onEnregistrerYoutubeCheck(record: YoutubeCheckRecord): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => {
      const auj = aujourdhui();
      const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
      return {
        ...prev,
        journal,
        youtubeChecks: [...(prev.youtubeChecks ?? []), record].slice(-40),
      };
    });
  }

  function onEvaluerConsigneSujet(sujetId: string, cle: string, niveau: NiveauMaitrise): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => ({
      ...prev,
      maitriseSujets: {
        ...(prev.maitriseSujets ?? {}),
        [sujetId]: {
          ...(prev.maitriseSujets?.[sujetId] ?? {}),
          [cle]: niveau,
        },
      },
    }));
  }

  function onBrouillonConsigneSujet(sujetId: string, cle: string, texte: string): void {
    setEtat((prev) => ({
      ...prev,
      brouillonsSujets: {
        ...(prev.brouillonsSujets ?? {}),
        [sujetId]: {
          ...(prev.brouillonsSujets?.[sujetId] ?? {}),
          [cle]: texte,
        },
      },
    }));
  }

  function onPasseOutreSujet(sujetId: string): void {
    setEtat((prev) => ({
      ...prev,
      derogationsSujets: {
        ...(prev.derogationsSujets ?? {}),
        [sujetId]: new Date().toISOString(),
      },
    }));
  }

  function onExamBlancTermine(bilan: BilanExamen): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => {
      const auj = aujourdhui();
      const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
      return {
        ...prev,
        journal,
        examens: [...(prev.examens ?? []), bilan].slice(-40),
        examensBlancs: [...(prev.examensBlancs ?? []), bilan.date].slice(-40),
      };
    });
  }

  // التذكير اليومي (P2.4) ومزامنة وضع توفير 4G مع عامل الخدمة عند الإقلاع
  useEffect(() => {
    if (etat.rappel?.actif) void synchroniserRappel(etat);
    synchroniserDataSaverSw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // تحدّي الأسبوع (P3.2): حين يكتمل يُسجَّل أسبوعه مرّة واحدة (للشارة) — حساب محلّي صرف
  useEffect(() => {
    if (avancementDefi(etat)?.accompli && !(etat.defisAccomplis ?? []).includes(etat.defi?.semaine ?? '')) {
      setEtat((prev) => consoliderDefi(prev));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat.drills, etat.revueCroisee, etat.examensBlancs, etat.defi]);

  // حجم الخط (P3.3): سمة على <html> تُحرّك rem كلّه، وتُنسخ إلى iframes الدروس عند تحميلها
  useEffect(() => {
    document.documentElement.dataset.taille = etat.tailleTexte ?? 'm';
  }, [etat.tailleTexte]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#081c15' : '#f6f5f0');
    try { localStorage.setItem('kunz_theme', theme); } catch { signalerEchecStockage(); }
  }, [theme]);

  // ───────────── الحساب ─────────────

  function onCompteValide(compte: Compte) {
    const memeCompte = etat.compte?.email === compte.email && etat.compte?.jeton === compte.jeton;
    const suivant = memeCompte
      ? { ...etat, compte, modeInvite: false }
      : { ...etat, compte, modeInvite: false, consentementSync: false, consentementSyncDecideLe: undefined };
    if (!memeCompte) suspendreSync(etat.compte?.email);
    setEtat(suivant);
    ouvrirSession(compte.email);
    setDemandeCompte(false);
    // Afficher l'écran de consentement si l'élève n'a encore jamais répondu
    if (doitDemanderConsentement(suivant)) setAfficheConsentement(true);
    else if (doitProposerDiagnostic(suivant)) setAfficheDiagnostic(true);
  }

  /** «جرّب بلا حساب» : aucune donnée ne quitte l'appareil, aucun email demandé. */
  function onInvite() {
    setEtat((prev) => ({ ...prev, modeInvite: true }));
    setDemandeCompte(false);
    setOnglet('principal');
  }

  /** Depuis l'app en mode invité : on ouvre l'écran de compte, sans rien perdre. */
  function demanderCreationCompte() {
    setDemandeCompte(true);
  }

  /** « نكمّل بلا حساب » : l'invitation ne revient plus (une seule fois, jamais un rappel). */
  function masquerInvitationCompte() {
    setEtat((prev) => ({ ...prev, invitationCompteVue: new Date().toISOString() }));
  }

  function onDeconnexion() {
    suspendreSync(etatRef.current.compte?.email);
    fermerSession();
    setOnglet('principal');
    setMode(null);
    // Se déconnecter, c'est fermer la porte : l'écran de compte s'ouvre en mode connexion.
    setDemandeCompte(true);
  }

  function onSupprimerCompte() {
    fermerSession();
    setDemandeCompte(false);
    suspendreSync(etat.compte?.email);
    setEtat((prev) => {
      const suivant = { ...prev, consentementSync: false, consentementSyncDecideLe: undefined };
      delete suivant.compte;
      return suivant;
    });
  }

  useEffect(() => {
    // إعادة حساب إجمالي الدقائق من كل الدروس (تفادي التراكم)
    const minutes = Object.values(etat.progression).reduce((s, p) => s + (p.minutes ?? 0), 0);
    sauvegarderEtat({ ...etat, minutesTotales: minutes });
  }, [etat]);

  // P-1.4: كل فشل كتابة في التخزين يرفع البانر — يُخفى يدويًّا، ويُعاد عند الفشل التالي
  useEffect(() => surEchecSauvegarde(() => setStockageDefaillant(true)), []);

  // Une comparaison synchrone peut aussi détecter le conflit avant la réception
  // de « storage ». Le signal est mémorisé même avant l'abonnement React.
  useEffect(() => surEtatPerime(() => {
    if (blocageRef.current === 'locale') return;
    blocageRef.current = 'autre';
    setRepriseVisible(true);
    setBlocageRestauration('autre');
  }), []);

  // Toute modification du profil ou des statistiques par un autre onglet peut
  // rendre notre copie périmée, même sans import. La geler plutôt que l'écraser.
  useEffect(() => {
    const change = (event: StorageEvent) => {
      try { if (event.storageArea !== localStorage) return; } catch { return; }
      const restauration = event.key === CLE_RESTAURATION && event.newValue !== null;
      const donnees = event.key === null || event.key === CLE_ETAT || event.key === CLE_STATS;
      if ((!restauration && !donnees) || blocageRef.current === 'locale') return;
      suspendreEcrituresLocalement();
    };
    window.addEventListener('storage', change);
    return () => window.removeEventListener('storage', change);
  }, []);

  // ───────────── المزامنة الاختيارية (صامتة، offline-first) ─────────────

  useEffect(() => {
    const cleanup = initStudentSyncLifecycle();
    void restoreAuthSessionAfterRedirect().then((sess) => {
      if (sess && !isStudentProfileComplete()) {
        setQuickAuthSession(sess);
        setQuickAuthOpen(true);
      }
    });
    return cleanup;
  }, []);

  const etatRef = useRef(etat);
  etatRef.current = etat;

  useEffect(() => {
    if (blocageRestauration) return;
    queueActivitySync(etat);
  }, [etat, blocageRestauration]);

  function stockageCourant(): boolean {
    try {
      if (restaurationEnAttente()) {
        suspendreEcrituresLocalement();
        return false;
      }
      if (!verifierCoherence()) return false;
      verifierLectureEtat();
      return true;
    } catch {
      signalerEchecStockage();
      return false;
    }
  }

  function stockageCourantPourSync(): boolean {
    if (!stockageCourant()) return false;
    try {
      statsPourExport(); // ne pas envoyer des compteurs de secours après lecture impossible
      return true;
    } catch {
      signalerEchecStockage();
      return false;
    }
  }

  const debutAttenteSyncRef = useRef<number | null>(null);

  // Écouteurs de visibilité et retour réseau montés une seule fois tant que l'onglet n'est pas bloqué.
  useEffect(() => {
    if (!syncActive() || blocageRestauration) return;
    const envoyerMaintenant = () => {
      debutAttenteSyncRef.current = null;
      if (!blocageRef.current && stockageCourantPourSync()) void envoyerSnapshot(etatRef.current);
    };
    const onVisibilite = () => {
      if (document.visibilityState === 'hidden') envoyerMaintenant();
    };
    document.addEventListener('visibilitychange', onVisibilite);
    window.addEventListener('online', envoyerMaintenant);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilite);
      window.removeEventListener('online', envoyerMaintenant);
    };
  }, [blocageRestauration]);

  // Debounce 6 s borné par un plafond d'attente maximal (30 s) : évite la famine sous saisie continue.
  useEffect(() => {
    if (!syncActive() || blocageRestauration) return;
    const maintenant = Date.now();
    if (debutAttenteSyncRef.current === null) debutAttenteSyncRef.current = maintenant;
    const attente = delaiAvantEnvoi(debutAttenteSyncRef.current, maintenant);
    const delai = setTimeout(() => {
      debutAttenteSyncRef.current = null;
      if (!blocageRef.current && stockageCourantPourSync()) void envoyerSnapshot(etatRef.current);
    }, attente);
    return () => clearTimeout(delai);
  }, [etat, blocageRestauration]);

  // ───────────── فتح بنود الطريق (مع البوّابة اللطيفة بعد إجراءين مجّانيين) ─────────────

  function executerAvecSoftGate(action: () => void): void {
    const { shouldOpenGate } = registerLearningAction();
    if (shouldOpenGate) {
      pendingSoftGateActionRef.current = action;
      setQuickAuthOpen(true);
      return;
    }
    action();
  }

  function ouvrirItem(item: ItemChemin): void {
    if (!peutOuvrirItemProgramme(item, passActif)) {
      ouvrirPassBac('programme');
      return;
    }
    executerAvecSoftGate(() => {
      if (item.type === 'jalon') {
        setMode({ type: 'jalon', uniteId: item.uniteId });
        return;
      }
      const terminee = etat.progression[item.id]?.statut === 'terminee';
      if (terminee) {
        setMode({ type: 'lecture', lessonId: item.id });
        return;
      }
      // La séance se compte à la **clôture** (voir `cloturerSeance`), pas à l'ouverture :
      // ouvrir puis refermer dix fois la même leçon ne fabriquait dix séances.
      setLeconLue(false);
      // مسار الدرس السريع (3 خطوات مباشرة · ~8 دقائق) دون شاشة تمهيدية زائدة.
      setMode({ type: 'protocole', lessonId: item.id });
    });
  }

  function ouvrirLeconProtegee(lessonId: string, retour?: Mode): void {
    if (!passActif && !estLeconGratuite(lessonId)) {
      ouvrirPassBac('programme');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'lecture', lessonId, retour }));
  }

  function ouvrirJalonProtege(uniteId: string): void {
    if (!passActif && !estJalonGratuit(uniteId)) {
      ouvrirPassBac('programme');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'jalon', uniteId }));
  }

  function ouvrirUltimesProtege(): void {
    if (!peutOuvrirExercicesUltimes(passActif)) {
      ouvrirPassBac('ultimes');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'ultimes' }));
  }

  function ouvrirSujetsBacProtege(simulationDirecte?: boolean): void {
    if (simulationDirecte && !peutLancerSimulation4h30(passActif)) {
      ouvrirPassBac('simulation');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'sujetsBac', simulationDirecte }));
  }

  function ouvrirReadinessProtege(uniteId?: string): void {
    if (!peutFaireTestReadiness(etat, passActif)) {
      ouvrirPassBac('readiness');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'readiness', uniteId }));
  }

  function ouvrirModeSurvieProtege(uniteId?: string): void {
    if (!peutOuvrirModeSurvie(passActif)) {
      ouvrirPassBac('mode_survie');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'examenDemain', uniteId }));
  }

  function ouvrirSynthesesLibresProtege(): void {
    if (!peutOuvrirSynthesesLibres(passActif)) {
      ouvrirPassBac('syntheses_libres');
      return;
    }
    executerAvecSoftGate(() => setMode({ type: 'choixSynthese' }));
  }

  // ───────────── ouverture depuis la الخريطة الذهنية ─────────────
  // Fermer une session lancée depuis la carte mentale y ramène (retour contextuel),
  // au lieu de renvoyer l'élève vers مساري.
  const [retourMindmap, setRetourMindmap] = useState(false);
  useEffect(() => {
    if (!mode) setRetourMindmap(false);
  }, [mode]);

  const [glossaireOuvert, setGlossaireOuvert] = useState(false);
  const [rappel3qOuvert, setRappel3qOuvert] = useState(false);
  const [stationMethodoActive, setStationMethodoActive] = useState(false);
  const [stationMethodoCible, setStationMethodoCible] = useState<ModuleAcademieActif>(null);
  const [mouleSqueletteCible, setMouleSqueletteCible] = useState<MouleSqueletteId | undefined>(undefined);
  const consommerStationMethodo = useCallback(() => {
    setStationMethodoCible(null);
    setMouleSqueletteCible(undefined);
  }, []);
  const enSessionActiveCoach =
    Boolean(mode) ||
    stationMethodoActive ||
    sessionTunnelActif ||
    parametresOuverts ||
    demandeCompte ||
    quickAuthOpen ||
    afficheConsentement ||
    afficheDiagnostic ||
    consentementOuvert ||
    onboardingActif;
  const coach = useInvitationMoustakchif(etat, enSessionActiveCoach, glossaireOuvert);

  // الاشتراك في جسر «اسأل المستكشف» لفتح المحادثة بسؤال جاهز من أي درس أو معجم
  useEffect(() => {
    return abonnerBridgeMoustakchif((demande) => {
      setGlossaireOuvert(false);
      setOuverteLecon(null);
      setMode({
        type: 'mourchid',
        questionInitiale: demande.question,
        ongletInitial: demande.onglet ?? 'chat',
      });
    });
  }, []);

  function ouvrirCibleBoussole(cible: CibleBoussole): void {
    setGlossaireOuvert(false);
    setMode(null);
    if (cible.kind === 'methodo') {
      try {
        saveLastResumeState({
          kind: 'station',
          label: `محطة · ${cible.station}`,
          stationKey: cible.station,
        });
      } catch {
        // no-op
      }
      setStationMethodoCible(cible.station);
      setMouleSqueletteCible(cible.mouleInitial);
      setOnglet('tadarobati');
      return;
    }
    if (cible.kind === 'lecon') {
      ouvrirLeconProtegee(cible.lessonId);
      return;
    }
    if (cible.kind === 'bac') {
      try {
        sessionStorage.setItem(
          'kunz_sujets_nav_v1',
          JSON.stringify({
            sujetId: cible.sujetId,
            exoNum: cible.exoNum,
            exoActif: cible.exoNum,
            modeAutonomie: 'boussole',
          }),
        );
      } catch {
        // تجاهل
      }
      ouvrirSujetsBacProtege(false);
      return;
    }
    setUniteFocusMasari(cible.uniteId);
    setOnglet('masari');
  }

  function onLancerRecommandationCoach(rec: RecommandationBoussole): void {
    // القبول يسجّل النيّة فقط (`acceptee`) ولا يُحتسب عملًا ولا سلسلة نوعية
    coach.accepterRecommandation();
    ouvrirCibleBoussole(rec.cible);
  }

  function ouvrirDepuisMindmap(item: ItemChemin): void {
    if (!peutOuvrirItemProgramme(item, passActif)) {
      ouvrirPassBac('programme');
      return;
    }
    setRetourMindmap(true);
    if (item.type === 'jalon') {
      setMode({ type: 'jalon', uniteId: item.uniteId });
      return;
    }
    const terminee = etat.progression[item.id]?.statut === 'terminee';
    if (terminee) {
      setMode({ type: 'lecture', lessonId: item.id, retour: { type: 'mindmap' } });
      return;
    }
    setLeconLue(false);
    setMode({ type: 'protocole', lessonId: item.id });
  }

  // ───────────── ردود البروتوكول ─────────────

  function onProgresse(lessonId: string, p: Etat['progression'][string]): void {
    setEtat((prev) => ({ ...prev, progression: { ...prev.progression, [lessonId]: p } }));
    // Fin des six nœuds → « بطاقة الدرس », une seule fois, figée au moment du gain.
    // Import dynamique : la fiche dorée (~120 Kio) ne doit pas entrer dans la coquille, et
    // l'attribution est idempotente (`attribuerCarteLecon`), donc un double appel est sans effet.
    void import('./utils/pointsCarteLecon').then(({ pointsCarteLecon }) => {
      setEtat((actuel) => attribuerCarteLecon(actuel, lessonId, pointsCarteLecon(lessonId), new Date().toISOString()));
    });
  }

  function onTerminer(lessonId: string, p: Etat['progression'][string]): void {
    // Une leçon finie = une séance, une seule fois (idempotent sur double clôture).
    setEtat((prev) => cloturerSeance(prev, lessonId, p));
    coach.signalerTravailEffectue();
    // On ne « referme » plus la leçon terminée : on l'annonce. Un élève qui vient de
    // finir les six nœuds mérite de voir ce qu'il a gagné (carte, révision programmée),
    // pas de retomber sur la carte du jour sans explication.
    if (p.statut === 'terminee') {
      const uniteMatch = /u(?:1[01]|[1-9])/.exec(lessonId);
      const uniteId = uniteMatch?.[0] ?? 'u1';
      const phasesCount = Array.isArray(p.phases) ? p.phases.length : 6;
      const scorePct = p.fragile ? 65 : Math.min(100, Math.round((phasesCount / 6) * 100));
      trackTelemetryEvent('lesson_done', {
        uniteId,
        lessonId,
        scorePct,
      });
      // إغلاق أخطاء الوحدة والدرس تلقائيًا بعد إتمام الدرس الفعلي
      cloreErreursParRemediation({ sourceId: lessonId });
      if (!p.fragile) {
        cloreErreursParRemediation({ uniteId, sourceType: 'unite' });
      }
      // Depuis la carte mentale aussi : la fierté passe devant, et sa sortie ramène à la carte.
      setMode({ type: 'fierte', lessonId });
      return;
    }
    setMode(retourMindmap ? { type: 'mindmap' } : null);
  }

  // ───────────── v0.11 : briques, événements, dérogations ─────────────

  /** Dernière tentative par jeu + trophée par verbe. Evidence ≠ Completion : rien d'autre. */
  function onTentativeBriques(jeuId: string, verbe: string, evaluation: EvaluationBriques, le: string): void {
    setEtat((prev) => {
      const avecTentative = enregistrerTentative(prev, jeuId, evaluation, le);
      return {
        ...avecTentative,
        trophees: consignerTrophee(avecTentative, verbe, le),
      };
    });
  }

  /** Événement local : il ne touche ni `phases`, ni `statut`, ni `jalons`. */
  function onEvenement(evt: ReturnType<typeof tentative>): void {
    setEtat((prev) => {
      const cle = cleEvenement(evt);
      if (dejaVu(prev, cle)) return prev;
      return { ...prev, boussoleEventsSeen: marquerVu(prev, cle) };
    });
  }

  // ───────────── الاسترجاع ─────────────

  function onResultatRevision(lessonId: string, qualite: Qualite): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => {
      const p = prev.progression[lessonId];
      if (!p) return prev;
      return {
        ...prev,
        progression: {
          ...prev.progression,
          // المراجعة المكثّفة: J+1/J+3 فقط، وخروج من الاسترجاع بعد نجاحين متتاليين
          [lessonId]: modeIntensifActif(prev) ? mettreAJourSrsIntensif(p, qualite) : mettreAJourSrs(p, qualite),
        },
        revisions: prev.revisions + 1,
      };
    });
  }

  // ───────────── الجسر ─────────────

  function onEnregistrerJalon(uniteId: string, synthese: string): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => ({
      ...prev,
      jalons: {
        ...prev.jalons,
        [uniteId]: { fait: true, synthese, ts: new Date().toISOString() },
      },
    }));
    setMode(null);
  }

  // ───────────── التدريبات ─────────────

  function onItemReussi(id: string, erreurs = 0): void {
    coach.signalerTravailEffectue();
    setEtat((prev) => ({
      ...prev,
      drills: enregistrerDrillReussi(prev.drills, id, erreurs),
    }));
  }

  function onBoussoleEvent(evt: BoussoleAttemptEvent): void {
    setEtat((prev) => appliquerEvenementBoussole(prev, evt));
  }

  // ───────────── بطاقات الكفاءة (منهجية) — même SM-2 que les leçons ─────────────

  /** Réussite d'un exercice de منهجية ou auto-évaluation d'une revue : la carte كفاءة
   *  est programmée par mettreAJourSrs (réussite directe → J+3, réussite après erreurs → J+1).
   *  `estRevue` est réservé à la revue hebdomadaire de l'écran اليوم : seule une REVUE
   *  consomme le quota kafaaHebdo (≤ 2 par semaine). Une réussite d'exercice crée ou
   *  programme la carte SANS épuiser le quota (audit : sinon, plus on s'entraîne,
   *  plus vite le planificateur se désactive). */
  function onResultatKafaa(
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue = false
  ): void {
    setEtat((prev) => {
      const existante = prev.kafaa?.[key];
      const auj = aujourdhui();
      // Déjà programmée pour plus tard : pas d'accélération le même jour.
      if (existante?.prochaineRevision && existante.prochaineRevision > auj) return prev;
      const base: CarteKafaa = existante ?? {
        verbe: meta.verbe,
        exercice: meta.exercice,
        erreur: meta.erreur,
        repetitions: 0,
        intervalle: 0,
        facilite: 2.5,
      };
      const maj = mettreAJourSrs(base, qualite);
      // Réussite directe : premier palier J+3 (audit) ; réussite avec erreurs : J+1.
      if (maj.repetitions === 1 && qualite === 5) {
        maj.intervalle = 3;
        maj.prochaineRevision = ajouterJours(aujourdhui(), 3);
      }
      const debut = debutSemaine(aujourdhui());
      const hebdo = prev.kafaaHebdo?.debut === debut ? prev.kafaaHebdo.n : 0;
      const suivant: Etat = {
        ...prev,
        kafaa: { ...(prev.kafaa ?? {}), [key]: maj },
        // Seule une REVUE (écran اليوم) consomme le quota hebdomadaire (≤ 2) ;
        // une réussite d'exercice programme la carte sans l'épuiser.
        ...(estRevue ? { kafaaHebdo: { debut, n: hebdo + 1 } } : {}),
      };
      // Lot 5B — rétrogradation croisée douce : si une carte de méthodologie échoue,
      // les leçons terminées de l'unité associée deviennent fragiles (intervalle / 2).
      if (qualite < 3) {
        const matchUnite = /\b(u(?:1[01]|[1-9]))\b/i.exec(key);
        const uniteCible = matchUnite ? matchUnite[1].toLowerCase() : key.startsWith('methodo') ? 'u1' : undefined;
        if (uniteCible) return demoterProgressionDepuisKafaa(suivant, uniteCible, auj);
      }
      return suivant;
    });
  }

  // ───────────── سجلّ الأخطاء الذرّية (v0.8) — capturé dans les exercices de منهجية ─────────────

  /** Chaque erreur d'exercice est ajoutée au carnet (persisté, offline). Cap à 400 entrées :
   *  l'export JSON du carnet couvre l'historique complet. Les bonnes réponses n'y figurent
   *  jamais (anti-stress) — on y voit « j'ai choisi X, voici pourquoi c'est fautif ». */
  function onCarnetFaute(f: Omit<FauteCarnet, 'id' | 'ts'>): void {
    setEtat((prev) => {
      const entree: FauteCarnet = {
        ...f,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        ts: new Date().toISOString(),
      };
      return { ...prev, carnet: [...(prev.carnet ?? []), entree].slice(-400) };
    });
  }

  function onEffacerCarnet(): void {
    setEtat((prev) => ({ ...prev, carnet: [] }));
  }

  // ───────────── موافقة المزامنة ─────────────

  // المفضّلة (P3.3)
  function basculerFavori(lessonId: string): void {
    setEtat((prev) => {
      const f = prev.favoris ?? [];
      return { ...prev, favoris: f.includes(lessonId) ? f.filter((x) => x !== lessonId) : [...f, lessonId] };
    });
  }

  function onConsentementSync(ok: boolean): void {
    // Même si cet onglet est périmé, cesser immédiatement ses nouveaux envois.
    if (!ok) suspendreSync(etatRef.current.compte?.email);
    // Une statistique illisible bloque l'envoi, pas la décision de consentement
    // lorsque la progression elle-même reste lisible et cohérente.
    if (blocageRef.current || !stockageCourant()) return;
    if (ok) reprendreSync(etatRef.current.compte?.email);
    const decide = { consentementSync: ok, consentementSyncDecideLe: new Date().toISOString() };
    setEtat((prev) => ({ ...prev, ...decide }));
    if (ok && stockageCourantPourSync()) void envoyerSnapshot({ ...etatRef.current, ...decide });
  }

  // ───────────── الملاحظات والهوية ─────────────

  function onSupprimerNote(id: string): void {
    setEtat((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }

  function onReinitialiser(carnetAvantConfirmation: string | null): boolean {
    if (blocageRef.current) return false;
    if (!viderStockage(carnetAvantConfirmation)) return false; // Une suppression partielle n'est pas annoncée comme réussie.
    fermerSession();
    setEtat(chargerEtat());
    setMode(null);
    setOnglet('principal');
    return true;
  }

  // استيراد نسخة احتياطية كاملة (من أنا) — identité et consentement restent locaux.
  function onRestaurerEtat(
    nouveau: Etat,
    stats?: StatsReponses,
    carnetBoussole?: CarnetBoussole | null,
    carnetAvantConfirmation?: string | null,
    donneesV2?: Record<string, string>,
  ): void {
    if (blocageRef.current) return;
    const fusionne = fusionnerProgressionImportee(etatRef.current, nouveau);
    if (!restaurerEtatEtStats(fusionne, stats, carnetBoussole, carnetAvantConfirmation, donneesV2)) {
      let repriseNecessaire = true;
      try { repriseNecessaire = restaurationEnAttente(); } catch { /* stockage non vérifiable */ }
      if (repriseNecessaire) {
        blocageRef.current = 'locale';
        suspendreEcrituresLocalement();
        setRepriseVisible(true);
        setBlocageRestauration('locale');
      }
      return;
    }
    setEtat(fusionne);
    setMode(null);
    setOnglet('ana');
  }

  function onTerminerAtelier(domaineId: string): void {
    setEtat((prev) => ({
      ...prev,
      ateliers: {
        ...(prev.ateliers ?? {}),
        [domaineId]: { fait: true, ts: new Date().toISOString() },
      },
    }));
    setMode(null);
  }

  // ───────────── الأوضاع كاملة الشاشة ─────────────

  // Garder l'écran courant monté derrière la reprise : le laboratoire peut
  // contenir une saisie temporaire que l'élève doit pouvoir copier ou télécharger.
  const reprise = blocageRestauration && (repriseVisible
    ? <EcranReprise cause={blocageRestauration} onCopier={() => setRepriseVisible(false)} />
    : <BandeauReprise onOuvrir={() => setRepriseVisible(true)} />);
  const ecranInerte = Boolean(blocageRestauration && repriseVisible);

  const noeudModalPassBac = modalPassBac !== null ? (
    <Suspense fallback={null}>
      <ModalPassBac
        ouvert
        raison={modalPassBac.raison}
        uniteId={modalPassBac.uniteId}
        uniteTitre={modalPassBac.uniteTitre}
        codePreRempli={passCodeAutoUrl}
        passEtat={passBac}
        filiere={filiere}
        onFermer={() => {
          setPassCodeAutoUrl(undefined);
          setModalPassBac(null);
        }}
        onActive={(e) => {
          setPassCodeAutoUrl(undefined);
          setPassBac(e);
        }}
      />
    </Suspense>
  ) : null;

  const noeudQuickAuthGate = (
    <QuickAuthGateModal
      open={quickAuthOpen}
      initialSession={quickAuthSession}
      onClose={() => {
        pendingSoftGateActionRef.current = null;
        setQuickAuthOpen(false);
      }}
      onCompleted={() => {
        setQuickAuthOpen(false);
        const pending = pendingSoftGateActionRef.current;
        pendingSoftGateActionRef.current = null;
        if (pending) pending();
      }}
    />
  );

  if (mode) {
    // كل الشاشات أدناه كسولة التحميل (P3.6): Suspense واحد يغلّفها جميعًا
    return <>
      {reprise}
      <div inert={ecranInerte} aria-hidden={ecranInerte}>
        <AlerteStockage visible={stockageDefaillant && !blocageRestauration} pret={true} onBackup={() => { setMode(null); setOnglet('ana'); }} onFermer={() => { effacerAlerteStockage(); setStockageDefaillant(false); }} />
        <ErrorBoundary onRetour={() => setMode(null)}>
          <Suspense fallback={<ChargementEcran />}>{ecranMode(mode)}</Suspense>
        </ErrorBoundary>
        {mode.type !== 'mourchid' && <MiniLecteurAudio enModePleinEcran={true} />}
      </div>
      {noeudModalPassBac}
      {noeudQuickAuthGate}
    </>;
  }

  function ecranMode(mode: Mode): ReactElement | null {
    // القارئ يُفتح فوق الورشة فلا يُفقد التقدّم المكتسب فيها
    const lecteurAtelier = ouverteLecon ? (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-cream">
        <LecteurLecon lessonId={ouverteLecon} onFermer={() => setOuverteLecon(null)} />
      </div>
    ) : null;

    // تمارين المنهجية: 3e porte de تدريبات — ouverte directement sur مستويات التدريب,
    // la fermeture (setMode(null)) retourne à l'onglet تدريبات.
    if (mode.type === 'methodoExos') {
      return (
        <Suspense fallback={<ChargementEcran />}>
          <Methodologie
            modeInitial="niveaux"
            uniteInitiale={etat.onboarding?.uniteDepart}
            onFermer={() => setMode(null)}
            onResultatKafaa={onResultatKafaa}
            onCarnetFaute={onCarnetFaute}
            onBoussoleEvent={onBoussoleEvent}
            onOuvrirBriques={() => setMode({ type: 'briques', uniteId: 'u1' })}
            onOuvrirUltimes={() => setMode({ type: 'ultimes' })}
            onOuvrirSujetBacCible={(sujetId, exoNum) => {
              try {
                sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({ sujetId, exoNum }));
              } catch {
                // تجاهل
              }
              setMode({ type: 'sujetsBac' });
            }}
          />
        </Suspense>
      );
    }
    // Fin des six nœuds → écran de fierté : trois preuves, puis un geste au choix.
    if (mode.type === 'fierte') {
      return (
        <EcranFierte
          etat={etat}
          lessonId={mode.lessonId}
          onOuvrirItem={ouvrirItem}
          onFermer={() => setMode(retourMindmap ? { type: 'mindmap' } : null)}
        />
      );
    }
    if (mode.type === 'flashcards') {
      return (
        <Flashcards
          etat={etat}
          initialMode={mode.initialMode}
          passActif={passActif}
          theme={theme}
          onOuvrirPassBac={(raison) => ouvrirPassBac(raison ?? 'programme')}
          onFermer={() => setMode(null)}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId, { type: 'flashcards' })}
          onReponse={(carteId, etatCarte) =>
            setEtat((prev) => ({ ...prev, flashcards: { ...(prev.flashcards ?? {}), [carteId]: etatCarte } }))
          }
        />
      );
    }
    if (mode.type === 'ultimes') {
      return (
        <ExercicesUltimes
          etat={etat}
          onItemReussi={(id, erreurs) => {
            onItemReussi(id, erreurs);
            setEtat((prev) => ({
              ...prev,
              examensBlancs: [...(prev.examensBlancs ?? []), new Date().toISOString()].slice(-40),
            }));
          }}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'fiche') {
      return <FicheEleve etat={etat} onFermer={() => setMode(null)} />;
    }
    if (mode.type === 'choixSynthese') {
      return (
        <ChoixSynthese
          etat={etat}
          onFermer={() => setMode(null)}
          onChoisir={(s: SituationSynthese) => {
            setMode({
              type: 'synthese',
              uniteId: s.id.toUpperCase(),
              sujet: s.sujet,
              question: s.question,
              modele: s.modele,
              pieges: s.pieges,
              diagnostic: s.diagnostic,
              retour: { type: 'choixSynthese' },
            });
          }}
        />
      );
    }
    if (mode.type === 'schemas') {
      return (
        <SchemaALegender
          faits={etat.schemas ?? {}}
          onTermine={(id) => setEtat((prev) => (prev.schemas?.[id] ? prev : { ...prev, schemas: { ...(prev.schemas ?? {}), [id]: true } }))}
          onOuvrirRecherche={(q) => setMode({ type: 'recherche', q })}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'mourchid') {
      return (
        <Mourchid
          etat={etat}
          questionInitiale={mode.questionInitiale}
          ongletInitial={mode.ongletInitial}
          onFermer={() => setMode(null)}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId, { type: 'mourchid' })}
          onAller={(vers) => {
            setMode(null);
            if (vers === 'examen') setMode({ type: 'sujetsBac' });
            else if (vers === 'recherche') setMode({ type: 'recherche' });
            else if (vers === 'methodo') setOnglet('manhajia');
            else if (vers === 'exercices') ouvrirExercices('tadarobati');
            else setOnglet('principal');
          }}
        />
      );
    }
    if (mode.type === 'confidentialite') {
      return (
        <Confidentialite
          etat={etat}
          onRetirerConsentement={() => onConsentementSync(false)}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'recherche') {
      return (
        <Recherche
          etat={etat}
          requeteInitiale={mode.q}
          onFermer={() => setMode(null)}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId, { type: 'recherche' })}
        />
      );
    }
    if (mode.type === 'mindmap') {
      return (
        <Mindmap
          etat={etat}
          onFermer={() => setMode(null)}
          onOuvrirItem={ouvrirDepuisMindmap}
        />
      );
    }
    if (mode.type === 'atelierCarte') {
      return (
        <>
          <MoteurAtelierCarte
            key={mode.atelierId}
            atelierId={mode.atelierId}
            fait={Boolean(etat.ateliers?.[mode.atelierId])}
            onTerminer={() => onTerminerAtelier(mode.atelierId)}
            onFermer={() => setMode(null)}
            onVoirLeconId={(lessonId) => setOuverteLecon(lessonId)}
          />
          {lecteurAtelier}
        </>
      );
    }
    if (mode.type === 'protocole') {
      const terminerLecon = () => {
        const p = etat.progression[mode.lessonId];
        const base = p ?? {
          statut: 'en_cours' as const,
          phases: [1, 2, 3, 4, 5, 6] as number[],
          minutes: 0,
          repetitions: 0,
          intervalle: 0,
          facilite: 2.5,
        };
        const frag = base.fragile ?? false;
        const minutesFinales = base.minutes;
        onTerminer(mode.lessonId, premiereRevision({ ...base, statut: 'terminee', fragile: frag }, frag));
      };
      return (
        <>
          <ProtocoleRunner
            key={mode.lessonId}
            lessonId={mode.lessonId}
            progression={etat.progression[mode.lessonId]}
            onProgresse={(p) => onProgresse(mode.lessonId, p)}
            onTerminer={(p) => onTerminer(mode.lessonId, p)}
            onLireLecon={() => setOuverteLecon(mode.lessonId)}
            leconLue={leconLue}
            onFermer={() => setMode(retourMindmap ? { type: 'mindmap' } : null)}
            onAllerMethodo={() => {
              terminerLecon();
              setMode({ type: 'methodoExos' });
            }}
          />
          {ouverteLecon && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-cream">
              <LecteurLecon
                lessonId={ouverteLecon}
                onFermer={() => {
                  setOuverteLecon(null);
                  setLeconLue(true);
                }}
              />
            </div>
          )}
        </>
      );
    }
    // ── v0.11 : البوصلة 1-2-3 — l'atelier de construction de réponse ──
    if (mode.type === 'briques') {
      return (
        <EcranBriques
          etat={etat}
          uniteId={mode.uniteId}
          sujetId={mode.sujetId}
          onFermer={() => setMode(null)}
          onTentative={(jeu, ids, evaluation) => {
            const le = new Date().toISOString();
            onTentativeBriques(jeu.id, jeu.verbe, evaluation, le);
            onEvenement(
              tentative({
                attemptId: `${jeu.id}:${ids.length}:${evaluation.score}`,
                origine: 'briques',
                mode: 'briques',
                exerciceId: jeu.id,
                uniteId: jeu.uniteId ?? 'u1',
                verbe: jeu.verbe,
                titre: jeu.question,
                reussi: evaluation.complete,
                criteres: evaluation.rolesChoisis,
                ...(evaluation.critereNomme ? { erreurTag: evaluation.critereNomme } : {}),
                timestamp: le,
              }),
            );
          }}
        />
      );
    }
    if (mode.type === 'revision') {
      const diagnostics: Record<string, string> = {};
      for (const id of mode.lessonIds) {
        const d = etat.progression[id]?.diagnostic;
        if (d) diagnostics[id] = d;
      }
      return (
        <SessionRevision
          lessonIds={mode.lessonIds}
          onResultat={(lessonId, qualite) => {
            onResultatRevision(lessonId, qualite);
            // المراجعة المتقاطعة تُعدّ مُنجزة حين يُقيَّم آخر درس فيها
            if (mode.croisee && lessonId === mode.lessonIds[mode.lessonIds.length - 1]) {
              setEtat((prev) => terminerRevueCroisee(prev));
            }
          }}
          onFermer={() => setMode(null)}
          diagnostics={diagnostics}
        />
      );
    }
    if (mode.type === 'jalon') {
      return (
        <JalonUnite
          uniteId={mode.uniteId}
          etat={etat}
          onEnregistrer={(synthese) => onEnregistrerJalon(mode.uniteId, synthese)}
          onRelireLecon={(lessonId) =>
            setMode({ type: 'lecture', lessonId, retour: { type: 'jalon', uniteId: mode.uniteId } })
          }
          onFermer={() => setMode(retourMindmap ? { type: 'mindmap' } : null)}
        />
      );
    }
    if (mode.type === 'synthese') {
      return (
        <SyntheseLibre
          uniteId={mode.uniteId}
          sujet={mode.sujet}
          question={mode.question}
          modele={mode.modele}
          pieges={mode.pieges}
          diagnostic={mode.diagnostic}
          onResultatKafaa={onResultatKafaa}
          onCarnetFaute={onCarnetFaute}
          onFermer={() => setMode(mode.retour ?? null)}
        />
      );
    }
    if (mode.type === 'sujetsBac') {
      return (
        <SujetsOfficiels
          filiere={filiere}
          passEtat={passBac}
          etat={etat}
          simulationDirecte={mode.simulationDirecte}
          maitriseSujets={etat.maitriseSujets}
          brouillonsSujets={etat.brouillonsSujets}
          onEvaluerConsigne={onEvaluerConsigneSujet}
          onBrouillonConsigne={onBrouillonConsigneSujet}
          onPasseOutreSujet={onPasseOutreSujet}
          onOuvrirBriques={(sujetId) => setMode({ type: 'briques', sujetId })}
          onOuvrirSynthese={(s: SituationSynthese) => {
            setMode({
              type: 'synthese',
              uniteId: s.id.toUpperCase(),
              sujet: s.sujet,
              question: s.question,
              modele: s.modele,
              pieges: s.pieges,
              diagnostic: s.diagnostic,
              retour: { type: 'sujetsBac' },
            });
          }}
          onOuvrirRecherche={(q) => setMode({ type: 'recherche', q })}
          onReparerCibleBoussole={ouvrirCibleBoussole}
          onTravailEffectue={coach.signalerTravailEffectue}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'texteScientifique') {
      return (
        <BaniTexteScientifique
          etat={etat}
          uniteInitiale={mode.uniteId}
          onEnregistrerProgres={onEnregistrerTexteScientifique}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'readiness') {
      return (
        <ExamenReadiness
          etat={etat}
          uniteInitiale={mode.uniteId}
          onEnregistrerResultat={onEnregistrerReadiness}
          onOuvrirMethodologie={() => {
            setMode(null);
            setOnglet('manhajia');
          }}
          onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'youtubeCheck') {
      return (
        <ModeYoutubeCompanion
          etat={etat}
          uniteInitiale={mode.uniteId}
          defiAmi={mode.defiAmi}
          onEnregistrerCheck={onEnregistrerYoutubeCheck}
          onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
          onOuvrirMethodologie={() => {
            setMode(null);
            setOnglet('manhajia');
          }}
          onFermer={() => {
            if (mode.defiAmi && typeof window !== 'undefined') {
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('challenge');
                url.searchParams.delete('score');
                window.history.replaceState({}, '', url.pathname + url.search);
              } catch {
                /* noop */
              }
            }
            setMode(null);
          }}
        />
      );
    }
    if (mode.type === 'examenDemain') {
      return (
        <ModeExamenDemain
          etat={etat}
          uniteInitiale={mode.uniteId}
          onOuvrirReadiness={(uniteId) => ouvrirReadinessProtege(uniteId)}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'laboRedaction') {
      return (
        <LaboRedaction
          etat={etat}
          palierInitial={mode.palier}
          uniteInitiale={mode.uniteId}
          onEnregistrerTexteScientifique={onEnregistrerTexteScientifique}
          onChoisirSynthese={(s: SituationSynthese) => {
            if (!peutOuvrirSynthesesLibres(passActif)) {
              ouvrirPassBac('syntheses_libres');
              return;
            }
            setMode({
              type: 'synthese',
              uniteId: s.id.toUpperCase(),
              sujet: s.sujet,
              question: s.question,
              modele: s.modele,
              pieges: s.pieges,
              diagnostic: s.diagnostic,
              retour: { type: 'laboRedaction', palier: 'libre' },
            });
          }}
          onOuvrirUltimes={ouvrirUltimesProtege}
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'salleExamen') {
      return (
        <SalleExamen
          etat={etat}
          presetInitial={mode.preset}
          onFermer={() => setMode(null)}
          onTermineExamBlanc={onExamBlancTermine}
          onItemReussi={onItemReussi}
          onResultatKafaa={onResultatKafaa}
          onCarnetFaute={onCarnetFaute}
          onEnregistrerReadiness={onEnregistrerReadiness}
          onOuvrirMethodologie={() => {
            setMode(null);
            setOnglet('manhajia');
          }}
          onOuvrirLaboRedaction={() => setMode({ type: 'laboRedaction', palier: 'guide' })}
          onOuvrirSimulation4h30={() => ouvrirSujetsBacProtege(true)}
        />
      );
    }
    if (mode.type === 'session23h') {
      return (
        <SessionRapide23h
          uniteId={mode.uniteId}
          etat={etat}
          onJugementPiege={(cle) => {
            setEtat((prev) => ({
              ...prev,
              fakh: { ...(prev.fakh ?? {}), [cle]: true },
            }));
          }}
          onTerminer={() => {
            enregistrerSession3MinAujourdhui();
            coach.signalerTravailEffectue();
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return {
                ...prev,
                journal,
                fakhSeries: {
                  ...(prev.fakhSeries ?? {}),
                  [`23h:${auj}:${mode.uniteId}`]: true,
                },
                sprints3Min: [...(prev.sprints3Min ?? []), new Date().toISOString()].slice(-60),
              };
            });
            setMode(null);
          }}
          onQuitter={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'defiDocumentBac') {
      return (
        <DefiDocumentBac
          uniteInitiale={mode.uniteId}
          onTerminer={(resultat) => {
            coach.signalerTravailEffectue();
            try {
              saveLastResumeState({
                kind: 'chaine',
                label: `تحدّي الوثيقة${mode.uniteId ? ` · ${mode.uniteId.toUpperCase()}` : ''}`,
                unitId: mode.uniteId,
              });
              if (resultat && resultat.total > 0 && resultat.score < resultat.total) {
                recordMistake({
                  id: `docbac:${resultat.defiId}`,
                  source: 'doc_bac',
                  unitId: mode.uniteId,
                  titleAr: 'تحدّي الوثيقة (باك)',
                  mistakeSummaryAr: `نتيجة ${resultat.score}/${resultat.total} — تعثّر في قراءة الوثيقة أو الصياغة.`,
                  correctRuleAr: 'اقرأ الفعل بدقة ← استخرج المؤشّر من الوثيقة ← صياغة علمية في 3 خطوات.',
                  questionPromptAr: 'ما الترتيب الصحيح لحلّ تحدّي الوثيقة؟',
                  options: ['الفعل ← المؤشّر ← صياغة علمية', 'أكتب مباشرة دون الرجوع للوثيقة'],
                  correctIndex: 0,
                });
              }
            } catch {
              // no-op
            }
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return { ...prev, journal };
            });
          }}
          onQuitter={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'defiCopie90s') {
      return (
        <ModuleStyloRouge
          onTerminer={() => {
            coach.signalerTravailEffectue();
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return { ...prev, journal };
            });
          }}
          onOuvrirBac2026={() => {
            setMode(null);
            try {
              sessionStorage.setItem(
                'kunz_sujets_nav_v1',
                JSON.stringify({ sujetId: '2026-1', exoNum: 3, exoActif: 3, modeAutonomie: 'boussole' }),
              );
            } catch {
              // تجاهل
            }
            ouvrirSujetsBacProtege(false);
          }}
          onQuitter={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'defiAnalyse60s') {
      return (
        <Module3Poches
          onTerminer={() => {
            coach.signalerTravailEffectue();
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return { ...prev, journal };
            });
          }}
          onOuvrirBac2026={() => {
            setMode(null);
            try {
              sessionStorage.setItem(
                'kunz_sujets_nav_v1',
                JSON.stringify({ sujetId: '2026-1', exoNum: 2, exoActif: 2, modeAutonomie: 'boussole' }),
              );
            } catch {
              // تجاهل
            }
            ouvrirSujetsBacProtege(false);
          }}
          onQuitter={() => setMode(null)}
        />
      );
    }
    return (
      <LecteurLecon
        lessonId={mode.lessonId}
        onFermer={() => setMode(mode.retour ?? null)}
        favori={(etat.favoris ?? []).includes(mode.lessonId)}
        onBasculerFavori={() => basculerFavori(mode.lessonId)}
      />
    );
  }

  // Phase 2 : zéro barrage. L'écran de compte ne s'ouvre que sur demande explicite :
  //  · « أنشئ حسابي » (après une micro-victoire, ou depuis la fiche XP) ;
  //  · « خروج » depuis la fiche XP — là, l'écran de compte sert de verrou et de connexion.
  // Dans tous les autres cas — installation neuve, invité, compte local dont l'onglet a été
  // fermé — l'élève entre directement : le premier écran est l'action du jour.
  const inscrit = !demandeCompte;
  const pret = inscrit;

  const estSurPageRacine =
    (onglet === 'principal' && !sessionTunnelActif) ||
    (onglet === 'masari' && !uniteRoomOuverte) ||
    (onglet === 'tadarobati' && !stationMethodoActive) ||
    (onglet === 'ana' && voletAna === 'analyse');
  const afficherBandeauPassBac =
    pret &&
    !aPassPourFiliere(passBac, filiere) &&
    estSurPageRacine &&
    !parametresOuverts &&
    !consentementOuvert &&
    !betaGateOuvert &&
    !onboardingActif &&
    !afficheConsentement &&
    !afficheDiagnostic &&
    !mode;

  // بوّابة الموافقة الإلزامية عند التشغيل الأوّل (`boussole_consent_v1`)
  if (!consentementInitialOk && !betaGateOuvert) {
    return (
      <ConsentementInitial
        onAccept={() => {
          setConsentementInitialOk(true);
        }}
      />
    );
  }

  return <>
    {reprise}
    <div className="min-h-dvh" inert={ecranInerte} aria-hidden={ecranInerte}>
      <AlerteStockage visible={stockageDefaillant && !blocageRestauration} pret={pret} onBackup={() => { setMode(null); setOnglet('ana'); }} onFermer={() => { effacerAlerteStockage(); setStockageDefaillant(false); }} />
      <>
          {/* الشريط العلوي المبسّط — اسم التطبيق، السمة، المستخدم (ارتفاع مدمج) */}
          <header className="app-top-header fixed top-0 left-0 right-0 z-[var(--z-nav)] border-b border-line">
            <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
              <button
                type="button"
                data-testid="brand-home-btn"
                onClick={allerAccueilHaut}
                aria-label="بوصلة العلوم — العودة إلى أعلى الرئيسية"
                className="flex min-h-[40px] min-w-0 items-center gap-2 rounded-xl py-1 pe-1.5 ps-0.5 text-start transition-colors hover:bg-primary/5 active:scale-[0.98]"
              >
                <BoussoleMark size={28} withRingBg ariaLabel="" />
                <span className="app-brand truncate text-[15px] font-black leading-none whitespace-nowrap sm:text-base">
                  بوصلة العلوم
                </span>
              </button>
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* شارة XP — مصدر وحيد للمستوى (popup منسدل، لا يغطي المحتوى) */}
                {pret && (
                  <BaguetteXp
                    etat={etat}
                    resetKey={onglet}
                    onDeconnexion={etat.compte ? onDeconnexion : undefined}
                    onCreerCompte={etat.compte ? undefined : demanderCreationCompte}
                  />
                )}
                {etat.compte && (
                  <div className="flex shrink-0 items-center gap-2 rounded-xl border border-line bg-surface py-1.5 pe-3 ps-2 text-xs font-bold text-ink-soft">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-paper">
                      {etat.compte.email.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden truncate max-w-[120px] md:inline">{etat.compte.email}</span>
                  </div>
                )}
                {/* زرّ قاموس المصطلحات العلمية في الزاوية العلوية اليسرى على كل الشاشات */}
                {pret && !enSessionActiveCoach && (
                  <button
                    type="button"
                    data-testid="header-moustakchif-btn"
                    onClick={() => setGlossaireOuvert((o) => !o)}
                    aria-expanded={glossaireOuvert}
                    aria-label={glossaireOuvert ? 'إغلاق قاموس المصطلحات' : 'افتح قاموس المصطلحات العلمية'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all hover:scale-105 active:scale-95 sm:h-10 sm:w-10 ${
                      glossaireOuvert
                        ? 'border-forest bg-forest text-paper'
                        : 'border-forest/30 bg-surface text-forest hover:border-forest'
                    }`}
                  >
                    <BookMarked className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </header>

      {!inscrit && (
        <Inscription
          compte={etat.compte}
          onValide={onCompteValide}
          onInvite={onInvite}
          onSupprimerCompte={etat.compte ? onSupprimerCompte : undefined}
        />
      )}

      {/* Écran de consentement sync après inscription (P0.2) */}
      {afficheConsentement && (
        <EcranConsentementSync
          onChoix={(ok) => {
            onConsentementSync(ok);
            setAfficheConsentement(false);
            if (doitProposerDiagnostic(etatRef.current)) setAfficheDiagnostic(true);
          }}
        />
      )}

      {/* نافذة الخصوصية والموافقة عند التشغيل الأوّل فقط (`kunz_consent_v1`) */}
      {betaGateOuvert && (
        <BetaOnboardingGate onValider={() => { setBetaProfilOk(true); void flushBetaTelemetry(); }} />
      )}
      {adminBetaDemande && (
        <div className="fixed inset-0 z-[140] overflow-y-auto bg-[var(--studio-canvas)]" dir="ltr">
          <Suspense fallback={<ChargementEcran />}>
            <BetaAdminDashboard />
          </Suspense>
        </div>
      )}
      {betaProfilOk && <BetaFeedbackButton />}

      {/* إعداد البداية السريع (30 ثانية) لتلاميذ منتصف السنة */}
      {pret && onboardingActif && !consentementOuvert && !afficheConsentement && !afficheDiagnostic && (
        <Suspense fallback={<ChargementEcran />}>
          <OnboardingRapide
            initialName={etat.nom}
            onTerminer={onOnboardingTermine}
            onIgnorer={onOnboardingIgnore}
          />
        </Suspense>
      )}

      {/* اختبار التموضع (P2.1) — فوق كل شيء، قابل للرفض */}
      {afficheDiagnostic && !afficheConsentement && (
        <Suspense fallback={<ChargementEcran />}>
          <Diagnostic
            precedent={etat.diagnostic}
            onTerminer={onDiagnosticTermine}
            onRefuser={onDiagnosticRefuse}
            onFermer={() => setAfficheDiagnostic(false)}
            onAdopterUnitePrioritaire={(uniteId) => {
              changerUniteDepart(uniteId);
              setAfficheDiagnostic(false);
              setOnglet('principal');
            }}
          />
        </Suspense>
      )}

      {/* إزاحة المحتوى أسفل الشريط العلوي الثابت (h-14) وفوق شريط الأبواب السفلي على الهاتف */}
      <main className="pt-[calc(56px+env(safe-area-inset-top,0px))] pb-24 lg:pb-8 lg:ps-56">
      {/* مؤشّر هادئ لحالة دون إنترنت — داخل التدفق أعلى شريط Pass Bac لمنع أي تداخل */}
      <IndicateurHorsLigne />
      {afficherBandeauPassBac && (
        <PassBacTopBanner
          passActif={passActif}
          passEtat={passBac}
          filiere={filiere}
          onActiver={() => ouvrirPassBac('general')}
        />
      )}
      <div key={onglet} className="vue-entree">
      {pret && onglet === 'principal' && (
        <Principal
          etat={etat}
          passActif={passActif}
          onOuvrirFlashcards={() => executerAvecSoftGate(() => setMode({ type: 'flashcards' }))}
          onOuvrirItem={ouvrirItem}
          onDemarrerRevision={(lessonIds) => setMode({ type: 'revision', lessonIds })}
          onVoirUnite={ouvrirJalonProtege}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
          onBasculerJourPlan30={(cle) =>
            setEtat((prev) => {
              const courant = prev.plan30Jours?.fait ?? [];
              const fait = courant.includes(cle)
                ? courant.filter((k) => k !== cle)
                : [...courant, cle];
              return { ...prev, plan30Jours: { fait } };
            })
          }
          onOuvrirUltimes={ouvrirUltimesProtege}
          onOuvrirSujetsBac={ouvrirSujetsBacProtege}
          onOuvrirSujetBacCible={(sujetId, exoNum, modeAutonomie = 'boussole') => {
            try {
              sessionStorage.setItem(
                'kunz_sujets_nav_v1',
                JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie }),
              );
            } catch {
              // تجاهل
            }
            ouvrirSujetsBacProtege(false);
          }}
          onOuvrirDefiDocumentBac={(uniteId) => setMode({ type: 'defiDocumentBac', uniteId })}
          onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
          onOuvrirYoutubeCheck={(uniteId) => setMode({ type: 'youtubeCheck', uniteId })}
          onOuvrirReadiness={ouvrirReadinessProtege}
          onOuvrirExamenDemain={ouvrirModeSurvieProtege}
          onOuvrirMindmap={() => setMode({ type: 'mindmap' })}
          onLancerAudioEtFakh={(uniteId) => lancerAudioEtFakh(uniteId)}
          onRelancerOnboarding={() => setOnboardingActif(true)}
          onChangerUniteDepart={changerUniteDepart}
          onActiverJourRepos={() => setEtat((prev) => activerJourReposEtat(prev))}
          onBriques={() => setMode({ type: 'briques' })}
          onCreerCompte={demanderCreationCompte}
          onMasquerInvitation={masquerInvitationCompte}
          onAllerExercices={() => ouvrirExercices('principal')}
          recommandationBoussole={coach.recommandation}
          onLancerRecommandation={onLancerRecommandationCoach}
          onIgnorerRecommandation={coach.ignorerRecommandation}
          onLancerCibleBoussole={ouvrirCibleBoussole}
          onOuvrirStationMethode={(station) => {
            ouvrirCibleBoussole({ kind: 'methodo', station } as Parameters<typeof ouvrirCibleBoussole>[0]);
          }}
          onSessionOpenChange={setSessionTunnelActif}
        />
      )}
      {pret && onglet === 'masari' && (
        <Suspense fallback={<ChargementEcran />}>
          <Masari
            etat={etat}
            etatEleve={coach.etatEleve}
            passActif={passActif}
            passEtat={passBac}
            filiere={filiere}
            onOuvrirPassBac={(raison) => ouvrirPassBac(raison ?? 'programme')}
            onUniteRoomOpenChange={setUniteRoomOuverte}
            uniteFocus={uniteFocusMasari}
            onOuvrirItem={ouvrirItem}
            onVoirUnite={ouvrirJalonProtege}
            onMarquerNoeudOr={(cle) =>
              setEtat((prev) => ({
                ...prev,
                noeudsOr: {
                  ...(prev.noeudsOr ?? {}),
                  [cle]: aujourdhui(),
                },
              }))
            }
            onOuvrirMindmap={() => setMode({ type: 'mindmap' })}
            onOuvrirFlashcards={() => executerAvecSoftGate(() => setMode({ type: 'flashcards' }))}
            onOuvrirFlashcardsTraps={() => executerAvecSoftGate(() => setMode({ type: 'flashcards', initialMode: 'traps' }))}
            onOuvrirRecherche={() => setMode({ type: 'recherche' })}
            onChangerUniteDepart={changerUniteDepart}
            onOuvrirExamenDemain={ouvrirModeSurvieProtege}
            onOuvrirAteliersCartes={() => ouvrirExercices('masari', 'ateliers')}
            onOuvrirSujetBacCible={(sujetId, exoNum) => {
              try {
                sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({ sujetId, exoNum }));
              } catch {
                // تجاهل
              }
              ouvrirSujetsBacProtege(false);
            }}
          />
        </Suspense>
      )}
      {pret && onglet === 'tadarobati' && (
        <Suspense fallback={<ChargementEcran />}>
          <Tadarobati
            etat={etat}
            passActif={passActif}
            passEtat={passBac}
            filiere={filiere}
            ouvertRappel3q={rappel3qOuvert}
            stationMethodoInitiale={stationMethodoCible}
            mouleSqueletteInitial={mouleSqueletteCible}
            onStationMethodoConsommee={consommerStationMethodo}
            onStationActiveChange={setStationMethodoActive}
            onTravailEffectue={() => {
              setRappel3qOuvert(false);
              coach.signalerTravailEffectue();
            }}
            onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
            onResultatKafaa={onResultatKafaa}
            onChoisirDefi={(type) => setEtat((prev) => choisirDefi(prev, type))}
            onAllerExercices={() => ouvrirExercices('tadarobati')}
            onDemarrerRevueCroisee={() => {
              const { etat: suivant, lessonIds } = demarrerRevueCroisee(etat);
              if (lessonIds.length < 2) return;
              setEtat(suivant);
              setMode({ type: 'revision', lessonIds, croisee: true });
            }}
            onOuvrirUltimes={ouvrirUltimesProtege}
            onOuvrirSujetsBac={ouvrirSujetsBacProtege}
            onOuvrirSujetBacCible={(sujetId, exoNum) => {
              try {
                sessionStorage.setItem(
                  'kunz_sujets_nav_v1',
                  JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
                );
              } catch {
                // تجاهل
              }
              ouvrirSujetsBacProtege(false);
            }}
            onOuvrirDefiDocumentBac={(uniteId) => setMode({ type: 'defiDocumentBac', uniteId })}
            onOuvrirDefi90s={(uniteId) => setMode({ type: 'defiCopie90s', uniteId })}
            onOuvrirAnalyse60s={(uniteId) => setMode({ type: 'defiAnalyse60s', uniteId })}
            onOuvrirLaboRedaction={() => setMode({ type: 'laboRedaction', palier: 'phrase' })}
            onOuvrirSalleExamen={() => setMode({ type: 'salleExamen', preset: 'menu' })}
            onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
            onOuvrirReadiness={ouvrirReadinessProtege}
            onLancerAudioEtFakh={(uniteId) => lancerAudioEtFakh(uniteId)}
            onOuvrirYoutubeCheck={(uniteId) => setMode({ type: 'youtubeCheck', uniteId })}
            onOuvrirMethodo={() => {
              setOrigineMethodo('tadarobati');
              setOnglet('methodo');
            }}
            onOuvrirAteliersMethodo={(cible) => {
              setMethodoCible(cible ?? null);
              setOnglet('manhajia');
            }}
            onOuvrirFlashcards={() => executerAvecSoftGate(() => setMode({ type: 'flashcards' }))}
            onOuvrirSyntheses={ouvrirSynthesesLibresProtege}
            onOuvrirAteliersCartes={() => ouvrirExercices('tadarobati', 'ateliers')}
            onOuvrirSchemas={() => setMode({ type: 'schemas' })}
          />
        </Suspense>
      )}
      {pret && onglet === 'manhajia' && (
        <Suspense fallback={<ChargementEcran />}>
          <Methodologie
            key={`${methodoCible?.piste ?? 'all'}-${methodoCible?.vue ?? 'hub'}`}
            modeInitial="niveaux"
            uniteInitiale={etat.onboarding?.uniteDepart}
            enPagePrincipale
            pisteInitiale={methodoCible?.piste}
            vueInitiale={methodoCible?.vue}
            lancerSprintDirect={sprintDirectMethodo}
            onSprintConsomme={() => setSprintDirectMethodo(false)}
            onFermer={() => {
              setMethodoCible(null);
              setOnglet('tadarobati');
            }}
            onResultatKafaa={onResultatKafaa}
            onCarnetFaute={onCarnetFaute}
            onBoussoleEvent={onBoussoleEvent}
            onOuvrirUltimes={ouvrirUltimesProtege}
            onOuvrirSujetBacCible={(sujetId, exoNum) => {
              try {
                sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({ sujetId, exoNum }));
              } catch {
                // تجاهل
              }
              ouvrirSujetsBacProtege(false);
            }}
          />
        </Suspense>
      )}
      {pret && onglet === 'exercices' && (
        <>
          <BarreRetour
            texte={`رجوع إلى ${ONGLETS.find((o) => o.id === origineExercices)?.label ?? 'الباك والمنهجية'}`}
            onRetour={() => setOnglet(origineExercices)}
          />
          <Suspense fallback={<ChargementEcran />}>
            <Exercices
              key={vueExercices}
              etat={etat}
              vueInitiale={vueExercices}
              onItemReussi={onItemReussi}
              onOuvrirAtelierCarte={(atelierId) => setMode({ type: 'atelierCarte', atelierId })}
              onOuvrirMethodo={() => setOnglet('manhajia')}
              onOuvrirUltimes={ouvrirUltimesProtege}
              onOuvrirFlashcards={() => executerAvecSoftGate(() => setMode({ type: 'flashcards' }))}
              onOuvrirSchemas={() => setMode({ type: 'schemas' })}
              onOuvrirSyntheses={ouvrirSynthesesLibresProtege}
              onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
            />
          </Suspense>
        </>
      )}
      {pret && onglet === 'methodo' && (
        <Suspense fallback={<ChargementEcran />}>
          <Methodologie
            uniteInitiale={etat.onboarding?.uniteDepart}
            onFermer={() => setOnglet(origineMethodo)}
            onResultatKafaa={onResultatKafaa}
            onCarnetFaute={onCarnetFaute}
            onOuvrirSynthese={(data) => setMode({ type: 'synthese', ...data, retour: { type: 'methodoExos' } })}
            onOuvrirMourchid={() => setMode({ type: 'mourchid' })}
            onBoussoleEvent={onBoussoleEvent}
            onOuvrirBriques={() => setMode({ type: 'briques', uniteId: 'u1' })}
            onOuvrirUltimes={ouvrirUltimesProtege}
            onOuvrirSujetBacCible={(sujetId, exoNum) => {
              try {
                sessionStorage.setItem('kunz_sujets_nav_v1', JSON.stringify({ sujetId, exoNum }));
              } catch {
                // تجاهل
              }
              ouvrirSujetsBacProtege(false);
            }}
          />
        </Suspense>
      )}
      {pret && onglet === 'ana' && (
        <Suspense fallback={<ChargementEcran />}>
        <Ana
          etat={etat}
          passBac={passBac}
          filiere={filiere}
          onChangerFiliere={changerFiliere}
          onOuvrirPassBac={() => ouvrirPassBac('general')}
          onOuvrirParametres={() => {
            setGlossaireOuvert(false);
            setParametresOuverts(true);
          }}
          carnet={etat.carnet ?? []}
          onEffacerCarnet={onEffacerCarnet}
          onNom={(nom) => setEtat((prev) => ({ ...prev, nom }))}
          onDateBac={(iso) => setEtat((prev) => ({ ...prev, dateBac: iso }))}
          onSupprimerNote={onSupprimerNote}
          onReinitialiser={onReinitialiser}
          onRestaurer={onRestaurerEtat}
          onDeconnexion={etat.compte ? onDeconnexion : undefined}
          onCreerCompte={etat.compte ? undefined : demanderCreationCompte}
          onConsentementSync={onConsentementSync}
          onObjectif={(objectif) => setEtat((prev) => ({ ...prev, objectif }))}
          onModeIntensif={(modeIntensif) => {
            setEtat((prev) => ({ ...prev, modeIntensif }));
          }}
          onTailleTexte={(tailleTexte) => setEtat((prev) => ({ ...prev, tailleTexte }))}
          theme={theme}
          onChangerTheme={setTheme}
          onOuvrirDiagnostic={() => setAfficheDiagnostic(true)}
          onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
          onDemarrerRevision={(lessonIds) => setMode({ type: 'revision', lessonIds })}
          onBasculerFavori={basculerFavori}
          onRappel={(rappel) => setEtat((prev) => ({ ...prev, rappel }))}
          onAllerExercices={() => ouvrirExercices('ana')}
          onOuvrirConfidentialite={() => setMode({ type: 'confidentialite' })}
          onOuvrirFiche={() => setMode({ type: 'fiche' })}
          evaluationsEntraineur={etat.maitriseSujets}
          onOuvrirEntraineur={() => ouvrirSujetsBacProtege(false)}
          onOuvrirReadiness={() => ouvrirReadinessProtege()}
          onLancerActionRadarONEC={(actionCible) => {
            const uniteCible = etat.onboarding?.uniteDepart ?? 'u1';
            const mapCompetence: Record<typeof actionCible, CompetenceONEC> = {
              corrige90s: 'consigne',
              analyse60s: 'documents',
              bacEx3: 'demarche',
              bacEx1: 'texte',
            };
            const resolution = resoudreCibleCompetenceONEC({
              competence: mapCompetence[actionCible],
              uniteId: uniteCible,
              etat,
            });
            ouvrirCibleBoussole(resolution.cible);
          }}
          onChangerUniteDepart={changerUniteDepart}
          voletInitial={voletAna}
          onChangerVolet={changerVoletAna}
          onAllerUniteMasari={(uniteId) => {
            setUniteFocusMasari(uniteId);
            setOnglet('masari');
          }}
          etatEleve={coach.etatEleve}
          prioriteDirecte={coach.prioriteDirecte}
          onLancerCibleBoussole={ouvrirCibleBoussole}
        />
        </Suspense>
      )}
      </div>
      </main>

          {/* أربعة أبواب موحّدة: شريط سفلي على الهاتف، وشريط جانبي ثابت على الحاسوب (نمط دولينغو ويب). */}
          {pret && !sessionTunnelActif && <nav className="nav-portes fixed inset-x-0 bottom-0 z-40" aria-label="أبواب البوصلة">
            <div className="nav-portes__inner mx-auto max-w-5xl">
              <div className="onglets">
                {ONGLETS.map((o) => {
                  const Ico = o.icone;
                  const parentActif =
                    onglet === 'exercices'
                      ? origineExercices
                      : onglet === 'methodo'
                        ? origineMethodo
                        : ongletParent(onglet);
                  const actif = o.id === parentActif;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => naviguerVersOnglet(o.id)}
                      className="onglet"
                      aria-current={actif ? 'page' : undefined}
                    >
                      <span className="onglet-ico" aria-hidden="true">
                        <Ico />
                      </span>
                      <span>{o.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>}
      {pret && !enSessionActiveCoach && glossaireOuvert && (
        <Suspense fallback={null}>
          <GlossaireMoustakchif
            onFermer={() => setGlossaireOuvert(false)}
            onOuvrirLecon={(lessonId) => {
              setGlossaireOuvert(false);
              ouvrirLeconProtegee(lessonId);
            }}
          />
        </Suspense>
      )}
      {pret && parametresOuverts && (
        <Suspense fallback={<ChargementEcran />}>
          <EcranParametres
            passBac={passBac}
            filiere={filiere}
            onChangerFiliere={changerFiliere}
            theme={theme}
            onChangerTheme={setTheme}
            onOuvrirPassBac={() => ouvrirPassBac('general')}
            onFermer={() => setParametresOuverts(false)}
          />
        </Suspense>
      )}
      {pret && <MiniLecteurAudio enModePleinEcran={false} />}
      {pret && <BandeauMiseAJourPwa masque={Boolean(mode)} />}
      {toastSortieVisible && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4"
        >
          <span className="rounded-full bg-slate-900/90 px-4 py-2 text-xs font-extrabold text-white shadow-lg">
            اضغط مرّة أخرى للخروج
          </span>
        </div>
      )}
      </>
    </div>
    {noeudModalPassBac}
    {noeudQuickAuthGate}
  </>;
}

export default function App() {
  return (
    <AudioGlobalProvider>
      <AppInterne />
    </AudioGlobalProvider>
  );
}
