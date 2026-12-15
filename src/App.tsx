// التطبيق — 5 تبويبات (الرئيسية / مساري / كويست / الباك / أنا) + أوضاع جلسة كاملة الشاشة.
// تصميم حديث، ترفيهي، أصوات تفاعل، تأثيرات تصفيق.
// كل الحالة في localStorage. لا خادم، لا تحليلات، لا تبعات ثقيلة.

import { Suspense, useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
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
import { consignerCompteur } from './utils/telemetrie';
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
import ConsentementModal from './components/ConsentementModal';
import {
  doitAfficherConsentement,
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
import Principal from './components/Principal';
const Masari = lazyAvecReessai(() => import('./components/Masari'));
const Exercices = lazyAvecReessai(() => import('./components/Exercices'));
// Methodologie est l'écran le plus lourd (~190 kB source) : chargé à la demande (lazyAvecReessai).
const Methodologie = lazyAvecReessai(() => import('./components/Methodologie'));
const Tadarobati = lazyAvecReessai(() => import('./components/Tadarobati'));
const ExercicesUltimes = lazyAvecReessai(() => import('./components/ExercicesUltimes'));
const Kouest = lazyAvecReessai(() => import('./components/Kouest'));
const FicheEleve = lazyAvecReessai(() => import('./components/FicheEleve'));
const Fakh = lazyAvecReessai(() => import('./components/Fakh'));
import { ListeDonneesSync } from './components/CarteSync';
// P3.6 — écrans plein écran chargés à la demande : ils tirent les gros fichiers de données
// (lessonGoldSummaries, qcmLecons) qui n'ont rien à faire dans le chunk de démarrage.
const SyntheseLibre = lazyAvecReessai(() => import('./components/SyntheseLibre'));
const Ana = lazyAvecReessai(() => import('./components/Ana'));
const ProtocoleRunner = lazyAvecReessai(() => import('./components/ProtocoleRunner'));
// Fin des six nœuds : la fierté (Phase 3) — chargée seulement le jour où un élève termine.
const EcranFierte = lazyAvecReessai(() => import('./components/EcranFierte'));
const EcranBriques = lazyAvecReessai(() => import('./components/EcranBriques'));
const Sprint3Min = lazyAvecReessai(() => import('./components/Sprint3Min'));
const SessionRevision = lazyAvecReessai(() => import('./components/SessionRevision'));
const Confidentialite = lazyAvecReessai(() => import('./components/Confidentialite'));
const Mourchid = lazyAvecReessai(() => import('./components/Mourchid'));
const SchemaALegender = lazyAvecReessai(() => import('./components/SchemaALegender'));
const ChoixSynthese = lazyAvecReessai(() => import('./components/ChoixSynthese'));
const JalonUnite = lazyAvecReessai(() => import('./components/JalonUnite'));
const LecteurLecon = lazyAvecReessai(() => import('./components/LecteurLecon'));
const AtelierDomaine1 = lazyAvecReessai(() => import('./components/AtelierDomaine1'));
const AtelierImmunite = lazyAvecReessai(() => import('./components/AtelierImmunite'));
const AtelierOrogenese = lazyAvecReessai(() => import('./components/AtelierOrogenese'));
const AtelierStructureTerre = lazyAvecReessai(() => import('./components/AtelierStructureTerre'));
const MoteurAtelierCarte = lazyAvecReessai(() => import('./components/MoteurAtelierCarte'));
const Mindmap = lazyAvecReessai(() => import('./components/Mindmap'));
const Diagnostic = lazyAvecReessai(() => import('./components/Diagnostic'));
const Recherche = lazyAvecReessai(() => import('./components/Recherche'));
const Flashcards = lazyAvecReessai(() => import('./components/Flashcards'));
const SujetsOfficiels = lazyAvecReessai(() => import('./components/SujetsOfficiels'));
const ExamBlanc = lazyAvecReessai(() => import('./components/ExamBlanc'));
const BaniTexteScientifique = lazyAvecReessai(() => import('./components/BaniTexteScientifique'));
const ExamenReadiness = lazyAvecReessai(() => import('./components/ExamenReadiness'));
const ModeYoutubeCompanion = lazyAvecReessai(() => import('./components/ModeYoutubeCompanion'));
const ModeExamenDemain = lazyAvecReessai(() => import('./components/ModeExamenDemain'));
const OnboardingRapide = lazyAvecReessai(() => import('./components/OnboardingRapide'));
const LaboRedaction = lazyAvecReessai(() => import('./components/LaboRedaction'));
const SalleExamen = lazyAvecReessai(() => import('./components/SalleExamen'));
const Session3MinMix = lazyAvecReessai(() => import('./components/Session3MinMix'));
const SessionRapide23h = lazyAvecReessai(() => import('./components/SessionRapide23h'));
const DefiDocumentBac = lazyAvecReessai(() => import('./components/DefiDocumentBac'));
const ModuleStyloRouge = lazyAvecReessai(
  () => import('./components/methodologie/ModuleStyloRouge'),
);
const Module3Poches = lazyAvecReessai(
  () => import('./components/methodologie/Module3Poches'),
);
const ModalPassBac = lazyAvecReessai(() => import('./components/ModalPassBac'));
import {
  abonnerDemandePassBac,
  abonnerPassBac,
  chargerPassBac,
  enregistrerSession3MinAujourdhui,
  estJalonGratuit,
  estLeconGratuite,
  peutFaireTestReadiness,
  peutLancerSession3Min,
  peutLancerSimulation4h30,
  peutOuvrirExercicesUltimes,
  peutOuvrirItemProgramme,
  peutOuvrirModeSurvie,
  peutOuvrirSynthesesLibres,
  usagesSession3MinAujourdhui,
  type PassBacEtat,
  type RaisonPassBac,
} from './utils/passBac';
import { decoderDefiDepuisSearch, type DefiAmi } from './utils/defiPartage';
import Inscription from './components/Inscription';
import BaguetteXp from './components/BaguetteXp';
import GamifiedOverlay from './components/GamifiedOverlay';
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
  | { type: 'structureTerre' }
  | { type: 'orogenese' }
  | { type: 'immunite' }
  | { type: 'atelier'; domaineId: string }
  | { type: 'atelierCarte'; atelierId: string }
  | { type: 'protocole'; lessonId: string }
  | { type: 'fierte'; lessonId: string }
  | { type: 'briques'; uniteId?: string; sujetId?: string }
  | { type: 'sprint3min'; zen?: boolean }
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
  | { type: 'kouest'; lessonId: string }
  | { type: 'fiche' }
  | { type: 'fakh'; uniteId?: string }
  | { type: 'flashcards' }
  | { type: 'lecture'; lessonId: string; retour?: Mode }
  | { type: 'sujetsBac'; simulationDirecte?: boolean }
  | { type: 'examBlanc' }
  | { type: 'bacPasAPas'; sujetId: string; exercice: number }
  | { type: 'texteScientifique'; uniteId?: string }
  | { type: 'readiness'; uniteId?: string }
  | { type: 'youtubeCheck'; uniteId?: string; defiAmi?: DefiAmi | null }
  | { type: 'examenDemain'; uniteId?: string }
  | { type: 'laboRedaction'; palier?: 'phrase' | 'guide' | 'libre'; uniteId?: string }
  | { type: 'salleExamen'; preset?: 'menu' | 'rapide10' | 'readiness20' }
  | { type: 'session3MinMix' }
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
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-forest-deep">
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
    <div role="alert" className="fixed inset-x-0 top-0 z-[120] border-b border-line bg-cream shadow-md">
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
    <aside role="alert" dir="rtl" className="fixed inset-x-0 top-0 z-[120] border-b border-line bg-cream px-4 py-2 shadow-md">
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
  const [consentementOuvert, setConsentementOuvert] = useState<boolean>(() => doitAfficherConsentement());
  const [passBac, setPassBac] = useState<PassBacEtat>(() => chargerPassBac());
  const [modalPassBac, setModalPassBac] = useState<RaisonPassBac | null>(null);
  const passActif = passBac.actif;
  const ouvrirPassBac = (raison: RaisonPassBac = 'general') => setModalPassBac(raison);

  useEffect(() => {
    initTelemetryLifecycle();
  }, []);

  useEffect(() => {
    const unsubEtat = abonnerPassBac(setPassBac);
    const unsubDemande = abonnerDemandePassBac((raison) => setModalPassBac(raison));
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
  // Changer de porte remet la page en haut : sinon on hérite du défilement du parent.
  useEffect(() => {
    // En jsdom (tests) scrollY vaut toujours 0 : on n'appelle rien.
    if (window.scrollY > 0) remonterEnHaut(window, 'auto');
  }, [onglet]);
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

  function onOnboardingTermine(profil: OnboardingProfile, lancerSprint: boolean): void {
    setEtat((prev) => ({ ...prev, onboarding: profil }));
    setOnboardingActif(false);
    if (lancerSprint) {
      if (profil.obstaclePrincipal === 'oubli') {
        setMode({ type: 'youtubeCheck', uniteId: profil.uniteDepart });
      } else if (profil.obstaclePrincipal === 'redaction') {
        setMode({ type: 'texteScientifique', uniteId: profil.uniteDepart });
      } else {
        setSprintDirectMethodo(true);
        setOnglet('manhajia');
      }
    } else {
      setOnglet('principal');
    }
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

  const etatRef = useRef(etat);
  etatRef.current = etat;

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

  // ───────────── فتح بنود الطريق ─────────────

  function ouvrirItem(item: ItemChemin): void {
    if (!peutOuvrirItemProgramme(item, passActif)) {
      ouvrirPassBac('programme');
      return;
    }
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
  }

  function ouvrirLeconProtegee(lessonId: string, retour?: Mode): void {
    if (!passActif && !estLeconGratuite(lessonId)) {
      ouvrirPassBac('programme');
      return;
    }
    setMode({ type: 'lecture', lessonId, retour });
  }

  function ouvrirJalonProtege(uniteId: string): void {
    if (!passActif && !estJalonGratuit(uniteId)) {
      ouvrirPassBac('programme');
      return;
    }
    setMode({ type: 'jalon', uniteId });
  }

  function ouvrirUltimesProtege(): void {
    if (!peutOuvrirExercicesUltimes(passActif)) {
      ouvrirPassBac('ultimes');
      return;
    }
    setMode({ type: 'ultimes' });
  }

  function ouvrirSujetsBacProtege(simulationDirecte?: boolean): void {
    if (simulationDirecte && !peutLancerSimulation4h30(passActif)) {
      ouvrirPassBac('simulation');
      return;
    }
    setMode({ type: 'sujetsBac', simulationDirecte });
  }

  function ouvrirReadinessProtege(uniteId?: string): void {
    if (!peutFaireTestReadiness(etat, passActif)) {
      ouvrirPassBac('readiness');
      return;
    }
    setMode({ type: 'readiness', uniteId });
  }

  function ouvrirModeSurvieProtege(uniteId?: string): void {
    if (!peutOuvrirModeSurvie(passActif)) {
      ouvrirPassBac('mode_survie');
      return;
    }
    setMode({ type: 'examenDemain', uniteId });
  }

  function ouvrirSynthesesLibresProtege(): void {
    if (!peutOuvrirSynthesesLibres(passActif)) {
      ouvrirPassBac('syntheses_libres');
      return;
    }
    setMode({ type: 'choixSynthese' });
  }

  function ouvrirSession3MinProtegee(type: 'session3MinMix' | 'sprint3min', zen?: boolean): void {
    if (!peutLancerSession3Min(usagesSession3MinAujourdhui(), passActif)) {
      ouvrirPassBac('session_3min');
      return;
    }
    if (type === 'sprint3min') {
      setMode({ type: 'sprint3min', zen });
    } else {
      setMode({ type: 'session3MinMix' });
    }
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
  const consommerStationMethodo = useCallback(() => setStationMethodoCible(null), []);
  const enSessionActiveCoach =
    Boolean(mode) ||
    stationMethodoActive ||
    demandeCompte ||
    afficheConsentement ||
    afficheDiagnostic ||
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
      setStationMethodoCible(cible.station);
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
      const phasesCount = Array.isArray(p.phases) ? p.phases.length : 6;
      const scorePct = p.fragile ? 65 : Math.min(100, Math.round((phasesCount / 6) * 100));
      trackTelemetryEvent('lesson_done', {
        uniteId: uniteMatch?.[0] ?? 'u1',
        lessonId,
        scorePct,
      });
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
  function onRestaurerEtat(nouveau: Etat, stats?: StatsReponses, carnetBoussole?: CarnetBoussole | null, carnetAvantConfirmation?: string | null): void {
    if (blocageRef.current) return;
    const fusionne = fusionnerProgressionImportee(etatRef.current, nouveau);
    if (!restaurerEtatEtStats(fusionne, stats, carnetBoussole, carnetAvantConfirmation)) {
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
        raison={modalPassBac}
        passEtat={passBac}
        onFermer={() => setModalPassBac(null)}
        onActive={(e) => setPassBac(e)}
      />
    </Suspense>
  ) : null;

  if (mode) {
    // كل الشاشات أدناه كسولة التحميل (P3.6): Suspense واحد يغلّفها جميعًا
    return <>
      {reprise}
      <div inert={ecranInerte} aria-hidden={ecranInerte}>
        <AlerteStockage visible={stockageDefaillant && !blocageRestauration} pret={true} onBackup={() => { setMode(null); setOnglet('ana'); }} onFermer={() => { effacerAlerteStockage(); setStockageDefaillant(false); }} />
        <ErrorBoundary onRetour={() => setMode(null)}>
          <Suspense fallback={<ChargementEcran />}>{ecranMode(mode)}</Suspense>
        </ErrorBoundary>
        <MiniLecteurAudio enModePleinEcran={true} />
      </div>
      {noeudModalPassBac}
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
          onFermer={() => setMode(null)}
          onOuvrirLecon={(lessonId) => setMode({ type: 'lecture', lessonId, retour: { type: 'flashcards' } })}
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
    if (mode.type === 'fakh') {
      return (
        <Fakh
          etat={etat}
          uniteInitiale={mode.uniteId}
          onJugement={(cle) =>
            setEtat((prev) => (prev.fakh?.[cle] ? prev : { ...prev, fakh: { ...(prev.fakh ?? {}), [cle]: true } }))
          }
          onSerieFinie={(uniteId) =>
            setEtat((prev) =>
              prev.fakhSeries?.[uniteId]
                ? prev
                : { ...prev, fakhSeries: { ...(prev.fakhSeries ?? {}), [uniteId]: true } },
            )
          }
          onFermer={() => setMode(null)}
        />
      );
    }
    if (mode.type === 'fiche') {
      return <FicheEleve etat={etat} onFermer={() => setMode(null)} />;
    }
    if (mode.type === 'kouest') {
      return (
        <Kouest
          etat={etat}
          lessonId={mode.lessonId}
          onBonneReponse={(cle) =>
            setEtat((prev) =>
              prev.drills?.[cle] ? prev : { ...prev, drills: { ...(prev.drills ?? {}), [cle]: true } },
            )
          }
          onTerminerSeance={(lessonId) => setMode({ type: 'protocole', lessonId })}
          onFermer={() => setMode(null)}
        />
      );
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
          onOuvrirLecon={(lessonId) => setMode({ type: 'lecture', lessonId, retour: { type: 'mourchid' } })}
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
          onOuvrirLecon={(lessonId) => setMode({ type: 'lecture', lessonId, retour: { type: 'recherche' } })}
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
    if (mode.type === 'structureTerre') {
      return (
        <>
          <AtelierStructureTerre
            onFermer={() => setMode(null)}
            onTerminer={() => onTerminerAtelier('structure')}
            onVoirLecon={() => setOuverteLecon('phase19_chapitres_37_38')}
          />
          {lecteurAtelier}
        </>
      );
    }
    if (mode.type === 'orogenese') {
      return (
        <>
          <AtelierOrogenese
            onFermer={() => setMode(null)}
            onTerminer={() => onTerminerAtelier('orogenese')}
            onVoirLecon={() => setOuverteLecon('phase21_chapitres_41_42_2')}
          />
          {lecteurAtelier}
        </>
      );
    }
    if (mode.type === 'immunite') {
      return (
        <>
          <AtelierImmunite
            onFermer={() => setMode(null)}
            onTerminer={() => onTerminerAtelier('immunite')}
            onVoirLecon={() => setOuverteLecon('phase7_chapitres_13_14_2')}
          />
          {lecteurAtelier}
        </>
      );
    }
    if (mode.type === 'atelier') {
      return (
        <>
          <AtelierDomaine1
            fait={Boolean(etat.ateliers?.[mode.domaineId])}
            onTerminer={() => onTerminerAtelier(mode.domaineId)}
            onFermer={() => setMode(null)}
            onVoirLecon={() => setOuverteLecon('lecon_transcription')}
          />
          {lecteurAtelier}
        </>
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
    // ── سبرينت ٣ دقائق (Gen Z BAC Sciences — تركيز قصير مع خيار بلا ضغط) ──
    if (mode.type === 'sprint3min') {
      return (
        <Sprint3Min
          etat={etat}
          modeZenInitial={Boolean(mode.zen)}
          onItemReussi={onItemReussi}
          onFermer={() => setMode(null)}
          onTermine={() => {
            enregistrerSession3MinAujourdhui();
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return {
                ...prev,
                journal,
                sprints3Min: [...(prev.sprints3Min ?? []), new Date().toISOString()].slice(-60),
              };
            });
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
          etat={etat}
          simulationDirecte={mode.simulationDirecte}
          maitriseSujets={etat.maitriseSujets}
          brouillonsSujets={etat.brouillonsSujets}
          onEvaluerConsigne={onEvaluerConsigneSujet}
          onBrouillonConsigne={onBrouillonConsigneSujet}
          onPasseOutreSujet={onPasseOutreSujet}
          onOuvrirBriques={(sujetId) => setMode({ type: 'briques', sujetId })}
          onOuvrirPasAPas={(sujetId, exercice) => setMode({ type: 'bacPasAPas', sujetId, exercice })}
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
    if (mode.type === 'examBlanc') {
      return (
        <ExamBlanc
          etat={etat}
          onFermer={() => setMode(null)}
          onTermine={onExamBlancTermine}
          onItemReussi={onItemReussi}
          onResultatKafaa={onResultatKafaa}
          onCarnetFaute={onCarnetFaute}
        />
      );
    }
    if (mode.type === 'bacPasAPas') {
      return (
        <SujetsOfficiels
          etat={etat}
          sujetInitialId={mode.sujetId}
          exerciceInitial={mode.exercice}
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
          onFermer={() => setMode({ type: 'sujetsBac' })}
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
          onTerminer={() => {
            coach.signalerTravailEffectue();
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
    if (mode.type === 'session3MinMix') {
      return (
        <Session3MinMix
          etat={etat}
          onFermer={() => setMode(null)}
          onOuvrirFakhComplet={() => setMode({ type: 'fakh' })}
          onOuvrirSprintComplet={() => ouvrirSession3MinProtegee('sprint3min')}
          onOuvrirKouest={(lessonId) => {
            if (!passActif && !estLeconGratuite(lessonId)) {
              ouvrirPassBac('programme');
              return;
            }
            setMode({ type: 'kouest', lessonId });
          }}
          onSessionTerminee={() => {
            enregistrerSession3MinAujourdhui();
            coach.signalerTravailEffectue();
            setEtat((prev) => {
              const auj = aujourdhui();
              const journal = prev.journal.includes(auj) ? prev.journal : [...prev.journal, auj];
              return {
                ...prev,
                journal,
                sprints3Min: [...(prev.sprints3Min ?? []), new Date().toISOString()].slice(-60),
              };
            });
          }}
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

  return <>
    {reprise}
    <div className="min-h-dvh" inert={ecranInerte} aria-hidden={ecranInerte}>
      <AlerteStockage visible={stockageDefaillant && !blocageRestauration} pret={pret} onBackup={() => { setMode(null); setOnglet('ana'); }} onFermer={() => { effacerAlerteStockage(); setStockageDefaillant(false); }} />
      <>
          {/* الشريط العلوي المبسّط — اسم التطبيق، السمة، المستخدم (ارتفاع مدمج) */}
          <header className="app-top-header fixed top-0 left-0 right-0 z-40 h-14 border-b border-line">
            <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
              <button
                type="button"
                data-testid="brand-home-btn"
                onClick={allerAccueilHaut}
                aria-label="بوصلة العلوم — العودة إلى أعلى الرئيسية"
                className="flex min-h-[40px] min-w-0 items-center gap-2 rounded-xl py-1 pe-1.5 ps-0.5 text-start transition-colors hover:bg-primary/5 active:scale-[0.98]"
              >
                <img
                  src="/assets/brand/logo-mark.webp"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-[10px] border border-emerald-500/25 bg-[#090D0C] object-cover"
                />
                <span className="app-brand truncate text-[15px] font-black tracking-tight leading-none whitespace-nowrap sm:text-base">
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
                    <img
                      src="/assets/studio/icons/icon-desk-study.webp"
                      alt=""
                      aria-hidden="true"
                      width={24}
                      height={24}
                      className="h-6 w-6 object-contain"
                    />
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* الطبقة الترفيهية — شريط XP + تصفيق (لا شيء عائم فوق المحتوى) */}
          <GamifiedOverlay etat={etat} />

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
      {pret && consentementOuvert && (
        <ConsentementModal
          ouvert={consentementOuvert}
          onValider={() => setConsentementOuvert(false)}
        />
      )}

      {/* إعداد البداية السريع (30 ثانية) لتلاميذ منتصف السنة */}
      {pret && onboardingActif && !consentementOuvert && !afficheConsentement && !afficheDiagnostic && (
        <Suspense fallback={<ChargementEcran />}>
          <OnboardingRapide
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

      {/* مؤشّر هادئ لحالة دون إنترنت */}
      <IndicateurHorsLigne />

      {/* إزاحة المحتوى أسفل الشريط العلوي الثابت (h-14) وفوق شريط الأبواب السفلي على الهاتف */}
      <main className="pt-14 pb-24 lg:pb-8 lg:ps-56">
      <div key={onglet} className="vue-entree">
      {pret && onglet === 'principal' && (
        <Principal
          etat={etat}
          passActif={passActif}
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
          onSprint3Min={(zen) => ouvrirSession3MinProtegee('sprint3min', zen)}
          onActiverJourRepos={() => setEtat((prev) => activerJourReposEtat(prev))}
          onFakh={(uniteId) => setMode({ type: 'fakh', uniteId })}
          onBriques={() => setMode({ type: 'briques' })}
          onCreerCompte={demanderCreationCompte}
          onMasquerInvitation={masquerInvitationCompte}
          onAllerExercices={() => ouvrirExercices('principal')}
          recommandationBoussole={coach.recommandation}
          onLancerRecommandation={onLancerRecommandationCoach}
          onIgnorerRecommandation={coach.ignorerRecommandation}
        />
      )}
      {pret && onglet === 'masari' && (
        <Suspense fallback={<ChargementEcran />}>
          <Masari
            etat={etat}
            etatEleve={coach.etatEleve}
            passActif={passActif}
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
            onOuvrirRecherche={() => setMode({ type: 'recherche' })}
            onChangerUniteDepart={changerUniteDepart}
            onOuvrirExamenDemain={ouvrirModeSurvieProtege}
            onOuvrirLaboCuriosite={() => {
              setOrigineMethodo('masari');
              setOnglet('methodo');
            }}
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
            ouvertRappel3q={rappel3qOuvert}
            stationMethodoInitiale={stationMethodoCible}
            onStationMethodoConsommee={consommerStationMethodo}
            onStationActiveChange={setStationMethodoActive}
            onTravailEffectue={() => {
              setRappel3qOuvert(false);
              coach.signalerTravailEffectue();
            }}
            onOuvrirLecon={(lessonId) => ouvrirLeconProtegee(lessonId)}
            onResultatKafaa={onResultatKafaa}
            onChoisirDefi={(type) => setEtat((prev) => choisirDefi(prev, type))}
            onDemarrerKouest={(lessonId) => {
              if (!passActif && !estLeconGratuite(lessonId)) {
                ouvrirPassBac('programme');
                return;
              }
              setMode({ type: 'kouest', lessonId });
            }}
            onOuvrirSession3Min={() => ouvrirSession3MinProtegee('session3MinMix')}
            onSprint3Min={() => ouvrirSession3MinProtegee('sprint3min')}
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
            onOuvrirExamBlanc={() => setMode({ type: 'examBlanc' })}
            onOuvrirBaniTexte={(uniteId) => setMode({ type: 'texteScientifique', uniteId })}
            onOuvrirReadiness={ouvrirReadinessProtege}
            onOuvrirYoutubeCheck={(uniteId) => setMode({ type: 'youtubeCheck', uniteId })}
            onOuvrirMethodo={() => {
              setOrigineMethodo('tadarobati');
              setOnglet('methodo');
            }}
            onOuvrirAteliersMethodo={(cible) => {
              setMethodoCible(cible ?? null);
              setOnglet('manhajia');
            }}
            onOuvrirFlashcards={() => setMode({ type: 'flashcards' })}
            onOuvrirSyntheses={ouvrirSynthesesLibresProtege}
            onOuvrirAteliersCartes={() => ouvrirExercices('tadarobati', 'ateliers')}
            onOuvrirSchemas={() => setMode({ type: 'schemas' })}
            onOuvrirFakh={() => setMode({ type: 'fakh' })}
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
              onOuvrirAtelier={() => setMode({ type: 'atelier', domaineId: 'd1' })}
              onOuvrirAtelierCarte={(atelierId) => setMode({ type: 'atelierCarte', atelierId })}
              onOuvrirImmunite={() => setMode({ type: 'immunite' })}
              onOuvrirOrogenese={() => setMode({ type: 'orogenese' })}
              onOuvrirStructureTerre={() => setMode({ type: 'structureTerre' })}
              onOuvrirMethodo={() => setOnglet('manhajia')}
              onOuvrirUltimes={ouvrirUltimesProtege}
              onOuvrirFlashcards={() => setMode({ type: 'flashcards' })}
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
          onOuvrirPassBac={() => ouvrirPassBac('general')}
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
            // §12.1 — on mesure l'USAGE du mode intensif, pas le choix lui-même :
            // compter chaque clic sur « متوقّف » fausserait la lecture.
            if (modeIntensif !== 'off') consignerCompteur('modeIntensif');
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
            if (actionCible === 'corrige90s') {
              setMode({ type: 'defiCopie90s', uniteId: uniteCible });
              return;
            }
            if (actionCible === 'analyse60s') {
              setMode({ type: 'defiAnalyse60s', uniteId: uniteCible });
              return;
            }
            const exoNum = actionCible === 'bacEx1' ? 1 : 3;
            try {
              sessionStorage.setItem(
                'kunz_sujets_nav_v1',
                JSON.stringify({ sujetId: '2026-1', exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
              );
            } catch {
              // تجاهل
            }
            ouvrirSujetsBacProtege(false);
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
          {pret && <nav className="nav-portes fixed inset-x-0 bottom-0 z-40" aria-label="أبواب البوصلة">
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
      {pret && <MiniLecteurAudio enModePleinEcran={false} />}
      {pret && <BandeauMiseAJourPwa masque={Boolean(mode)} />}
      </>
    </div>
    {noeudModalPassBac}
  </>;
}

export default function App() {
  return (
    <AudioGlobalProvider>
      <AppInterne />
    </AudioGlobalProvider>
  );
}
