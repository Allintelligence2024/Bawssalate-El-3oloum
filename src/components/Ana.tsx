// مستواي — تحليل الأداء مباشرةً، و«إعداداتي» خلف أيقونة الإعدادات في الترويسة:
//   • شاشة «مستواي»: الجاهزية (/20) + «وحدتي في الليسي» (حصريًّا هنا) + Pass Bac + تحليل الأداء.
//   • شاشة «إعداداتي»: مطويّة بـ hidden لحماية الاستعادة والمزامنة وحالة الاسم.

import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { ArrowRight, Check, Copy, FileText, LifeBuoy, Pencil, Settings, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import type { Etat, FauteCarnet, Objectif, TailleTexte } from '../types';
import { EtatIllisible, paquetExportComplet, RestaurationEnAttente } from '../utils/storage';
import { lireSauvegarde, normaliserSauvegarde, TAILLE_MAX_SAUVEGARDE } from '../utils/backup';
import { CLE_CARNET_BOUSSOLE, CarnetBoussoleIllisible, type CarnetBoussole } from '../utils/carnetBoussole';
import { StatsIllisibles, type StatsReponses } from '../utils/stats';
import { aujourdhui, differenceJours, nb, formatJourAr, joursNb } from '../utils/dates';
import { joursConsecutifsAvecBouclier, niveauDe, xpDe, xpTexte } from '../utils/xp';
import { WILAYA_PAR_CODE } from '../data/wilayas';
import { IcoFlamme } from './Icones';
import ArbreAnalyse from './ArbreAnalyse';
import { ReglageSync } from './CarteSync';
import ReglagesParcours from './ReglagesParcours';
import ReglageRappel from './ReglageRappel';
import CarteHorsLigne from './CarteHorsLigne';
import { uniteDeLaClasse } from '../utils/moteur';
import { UNITES, UNITE_PAR_ID } from '../data/programme';
import { syncActive } from '../utils/sync';
import { BdiLtr } from './BdiLtr';
import { dateBacEffective } from '../config/annee';
import {
  PRIX_PASS_BAC_DA,
  chargerPassBac,
  demanderPassBac,
  type PassBacEtat,
} from '../utils/passBac';
import type { BarreRadarONEC } from '../utils/errorLog';
import type { EtatEleve } from '../utils/etatEleve';
import type { CibleBoussole, RecommandationBoussole } from '../utils/invitationMoustakchif';
import {
  buildSupportReportUrl,
} from '../config/support';
import {
  abonnerConsentement,
  definirTelemetrieActivee,
  getSupportCode,
  hasTelemetryConsent,
} from '../utils/telemetry';
import { betaModeEnabled, chargerProfilBeta } from '../utils/betaTelemetry';
import PolitiqueConfidentialiteSheet from './PolitiqueConfidentialiteSheet';

interface ImportEnAttente {
  etat: Etat;
  stats?: StatsReponses;
  carnetBoussole?: CarnetBoussole | null;
  carnetAvantConfirmation?: string | null;
  donneesV2?: Record<string, string>;
  avertissementCarnet: string;
  avertissementStats: string;
}

interface Props {
  etat: Etat;
  carnet?: FauteCarnet[];
  voletInitial?: 'analyse' | 'reglages';
  onChangerVolet?: (v: 'analyse' | 'reglages') => void;
  onEffacerCarnet: () => void;
  onNom: (nom: string) => void;
  onDateBac: (iso: string) => void;
  onSupprimerNote: (id: string) => void;
  onReinitialiser: (carnetAvantConfirmation: string | null) => boolean | void;
  onRestaurer: (
    etat: Etat,
    stats?: StatsReponses,
    carnetBoussole?: CarnetBoussole | null,
    carnetAvantConfirmation?: string | null,
    donneesV2?: Record<string, string>,
  ) => void;
  onDeconnexion?: () => void;
  onCreerCompte?: () => void;
  onConsentementSync: (ok: boolean) => void;
  onObjectif: (o: Objectif) => void;
  onModeIntensif: (m: 'auto' | 'on' | 'off') => void;
  onTailleTexte: (t: TailleTexte) => void;
  theme?: 'light' | 'dark';
  onChangerTheme?: (t: 'light' | 'dark') => void;
  onOuvrirDiagnostic: () => void;
  onOuvrirLecon: (lessonId: string) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
  onBasculerFavori: (lessonId: string) => void;
  onRappel: (r: { actif: boolean; heure: string }) => void;
  onAllerExercices: (uniteId?: string) => void;
  onOuvrirConfidentialite: () => void;
  onOuvrirFiche?: () => void;
  evaluationsEntraineur?: Record<string, Record<string, 0 | 1 | 2>>;
  onOuvrirEntraineur: () => void;
  onOuvrirReadiness?: () => void;
  onLancerActionRadarONEC?: (actionCible: BarreRadarONEC['actionCible']) => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onAllerUniteMasari?: (uniteId: string) => void;
  passBac?: PassBacEtat;
  onOuvrirPassBac?: () => void;
  onOuvrirFlashcards?: () => void;
  etatEleve?: EtatEleve;
  prioriteDirecte?: RecommandationBoussole;
  onLancerCibleBoussole?: (cible: CibleBoussole) => void;
}

async function exporterJson(paquet: unknown, nomFichier: string, titre: string): Promise<string> {
  const json = JSON.stringify(paquet, null, 2);
  if (Capacitor.isNativePlatform()) {
    const fichier = await Filesystem.writeFile({
      path: nomFichier,
      data: json,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: titre, url: fichier.uri, dialogTitle: titre });
      return `فُتحت المشاركة للملف « ${nomFichier} ».`;
    } catch {
      return `أُلغي أو تعذّر المشاركة. أعد التصدير عند الحاجة.`;
    } finally {
      try {
        await Filesystem.deleteFile({ path: nomFichier, directory: Directory.Cache });
      } catch {
        // nettoyage best-effort: ne pas masquer le résultat du partage
      }
    }
  }
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return `طُلِب تنزيل « ${nomFichier} » — تأكّد من وجود الملف واحفظه في مكان آمن.`;
}

function exporterCarnet(fautes: FauteCarnet[]): Promise<string> {
  return exporterJson(
    {
      application: 'بوصلة العلوم · منهجية',
      exporteLe: new Date().toISOString(),
      total: fautes.length,
      carnet: fautes,
    },
    'carnet-failles.json',
    'سجلّ الأخطاء',
  );
}

class SauvegardeTropVolumineuse extends Error {}
class SauvegardeNonRestaurable extends Error {}

async function exporterEtatComplet(etat: Etat): Promise<string> {
  const paquet = paquetExportComplet(etat);
  const json = JSON.stringify(paquet, null, 2);
  if (new Blob([json]).size > TAILLE_MAX_SAUVEGARDE) throw new SauvegardeTropVolumineuse();
  if (!lireSauvegarde(JSON.parse(json))) throw new SauvegardeNonRestaurable();
  return exporterJson(paquet, 'bousala-sauvegarde.json', 'نسخة احتياطية');
}

export default function Ana({
  etat,
  carnet = [],
  voletInitial,
  onChangerVolet,
  onEffacerCarnet,
  onNom,
  onDateBac,
  onSupprimerNote,
  onReinitialiser,
  onRestaurer,
  onDeconnexion,
  onCreerCompte,
  onConsentementSync,
  onObjectif,
  onModeIntensif,
  onTailleTexte,
  theme,
  onChangerTheme,
  onOuvrirDiagnostic,
  onOuvrirLecon,
  onDemarrerRevision,
  onBasculerFavori,
  onRappel,
  onAllerExercices,
  onOuvrirConfidentialite,
  onOuvrirFiche,
  evaluationsEntraineur,
  onOuvrirEntraineur,
  onOuvrirReadiness,
  onLancerActionRadarONEC,
  onChangerUniteDepart,
  onAllerUniteMasari,
  passBac,
  onOuvrirPassBac,
  onOuvrirFlashcards,
  etatEleve,
  prioriteDirecte,
  onLancerCibleBoussole,
}: Props) {
  const passEtat = passBac ?? chargerPassBac();
  const ouvrirPass = onOuvrirPassBac ?? (() => demanderPassBac('general'));
  const [telemetryEnabled, setTelemetryEnabled] = useState<boolean>(() => hasTelemetryConsent());
  const [supportCode] = useState<string>(() => getSupportCode());
  const [codeCopie, setCodeCopie] = useState(false);
  const [politiqueOuverte, setPolitiqueOuverte] = useState(false);

  useEffect(() => {
    return abonnerConsentement((c) => {
      setTelemetryEnabled(Boolean(c?.accepted && c.telemetryEnabled));
    });
  }, []);

  function copierCodeSupport() {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(supportCode).catch(() => {});
      }
    } catch {
      // تجاهل
    }
    setCodeCopie(true);
    window.setTimeout(() => setCodeCopie(false), 1800);
  }

  const [voletLocal, setVoletLocal] = useState<'analyse' | 'reglages'>(voletInitial ?? 'analyse');
  const volet = voletInitial ?? voletLocal;
  const setVolet = (v: 'analyse' | 'reglages') => {
    setVoletLocal(v);
    onChangerVolet?.(v);
  };
  const [confirme, setConfirme] = useState(false);
  const carnetAvantEffacement = useRef<string | null>(null);
  const boutonEffacement = useRef<HTMLButtonElement>(null);
  const titreEffacement = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (confirme) titreEffacement.current?.focus(); }, [confirme]);
  const [erreurImport, setErreurImport] = useState<string | null>(null);
  const [importEnAttente, setImportEnAttente] = useState<ImportEnAttente | null>(null);
  const [erreurReinitialisation, setErreurReinitialisation] = useState(false);
  const [noteExport, setNoteExport] = useState<{ ou: 'carnet' | 'sauvegarde'; texte: string } | null>(null);
  const entreeFichier = useRef<HTMLInputElement>(null);
  const boutonImport = useRef<HTMLButtonElement>(null);
  const titreImport = useRef<HTMLHeadingElement>(null);
  const versionImport = useRef(0);
  useEffect(() => { if (importEnAttente) titreImport.current?.focus(); }, [importEnAttente]);

  const xp = xpDe(etat);
  const niveau = niveauDe(xp);
  const jours = joursConsecutifsAvecBouclier(etat.journal, etat.rythmeBienveillant?.joursRepos);
  const wilaya = etat.compte ? WILAYA_PAR_CODE[etat.compte.wilaya] : undefined;
  const uniteActuelle = etat.onboarding?.uniteDepart ?? uniteDeLaClasse() ?? 'u3';
  const uniteActuelleObj = UNITE_PAR_ID[uniteActuelle] ?? UNITES[0];
  const [selecteurUniteOuvert, setSelecteurUniteOuvert] = useState(false);
  useOverlayBackGuard(selecteurUniteOuvert, () => setSelecteurUniteOuvert(false));

  async function importerFichier(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    const version = ++versionImport.current;
    setImportEnAttente(null);
    setErreurImport(null);
    try {
      if (fichier.size > TAILLE_MAX_SAUVEGARDE) {
        setErreurImport('الملف أكبر من ٥ ميغابايت.');
        return;
      }
      const contenu = await fichier.text();
      if (version !== versionImport.current) return;
      const brut: unknown = JSON.parse(contenu);
      const lu = lireSauvegarde(brut);
      if (!lu) {
        setErreurImport('هذا الملف ليس نسخة احتياطية من التطبيق.');
        return;
      }
      const carnetAvantConfirmation = lu.carnetBoussole === undefined
        ? undefined : localStorage.getItem(CLE_CARNET_BOUSSOLE);
      const avertissementCarnet = lu.carnetBoussole === undefined
        ? 'لا يتضمّن الملف مسوّدات البوصلة؛ ستبقى الحالية.'
        : lu.carnetBoussole === null
          ? 'لا يحتوي الملف على دفتر بوصلة؛ ستُمسح مسوّدات البوصلة الحالية.'
          : 'ستُستبدل مسوّدات البوصلة الحالية بما في الملف.';
      const avertissementStats = lu.stats === undefined
        ? 'النسخ القديمة لا تحتوي على الإحصاءات، فتظلّ الحالية.'
        : 'ستُستبدل الإحصاءات بما في الملف.';
      setImportEnAttente({
        etat: normaliserSauvegarde(lu),
        stats: lu.stats,
        carnetBoussole: lu.carnetBoussole,
        carnetAvantConfirmation,
        donneesV2: lu.donneesV2,
        avertissementCarnet,
        avertissementStats,
      });
    } catch {
      if (version === versionImport.current) {
        setErreurImport('لم أستطع قراءة الملف أو التخزين — تحقّق منهما وجرّب من جديد.');
      }
    }
  }

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-5 lg:pb-12">
      {/* الترويسة: عنوان الشاشة + زرّ الإعدادات في الزاوية (بلا شريط تبويبات) */}
      <header className="stagger-item mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="oeil">{volet === 'analyse' ? 'تقدّمك الفعلي' : 'تخصيص الحساب والجهاز'}</p>
          <h1 className="titre-1 mt-1">{volet === 'analyse' ? 'مستواي' : 'إعداداتي'}</h1>
        </div>
        <button
          type="button"
          data-testid="btn-toggle-settings"
          aria-label={volet === 'analyse' ? 'إعداداتي' : 'رجوع إلى مستواي'}
          onClick={() => setVolet(volet === 'analyse' ? 'reglages' : 'analyse')}
          className={`studio-btn-quiet group inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl text-xs font-extrabold hover:border-[var(--studio-emerald)] hover:text-[var(--studio-emerald)] ${
            volet === 'analyse' ? 'w-11 px-0' : 'px-3.5'
          }`}
        >
          {volet === 'analyse' ? (
            <Settings
              className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45"
              aria-hidden="true"
            />
          ) : (
            <>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>مستواي</span>
            </>
          )}
        </button>
      </header>

      {/* ═══ القسم 1: مستواي (شريحة الوحدة المدمجة + لوحة التقدّم + Pass Bac) ═══ */}
      <div hidden={volet !== 'analyse'} className="space-y-4">
        {/* شريحة مدمجة قابلة للنقر في أعلى مستواي تفتح نافذة اختيار الوحدة بالدارجة */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="mostaway-unit-pill"
            aria-haspopup="dialog"
            aria-expanded={selecteurUniteOuvert}
            disabled={!onChangerUniteDepart}
            onClick={() => setSelecteurUniteOuvert(true)}
            className="inline-flex min-h-[38px] max-w-full items-center gap-2 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-[var(--studio-emerald)] hover:text-[var(--studio-emerald)] active:scale-[0.98] disabled:opacity-70"
          >
            <span className="truncate">
              في الليسي: الوحدة <BdiLtr>{nb(uniteActuelleObj.numero)}</BdiLtr> · {uniteActuelleObj.titre}
            </span>
            <Pencil className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
          </button>
        </div>

        {selecteurUniteOuvert && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mostaway-unit-modal-title"
            data-testid="mostaway-unit-switcher"
            className="studio-modal-backdrop fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
            onClick={() => setSelecteurUniteOuvert(false)}
          >
            <div
              className="studio-card max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-b-none rounded-t-3xl p-5 sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="mostaway-unit-modal-title"
                    className="font-naskh text-lg font-black text-[var(--studio-ink)]"
                  >
                    وين راك واصل في الليسي درك؟
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                    تُوجّه بها حصّة اليوم والاختبارات مباشرة دون أن نرجّعوك للدرس الأول.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="إغلاق"
                  onClick={() => setSelecteurUniteOuvert(false)}
                  className="studio-btn-quiet grid h-10 w-10 shrink-0 place-items-center rounded-xl p-0"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {UNITES.map((u) => {
                  const actif = u.id === uniteActuelleObj.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      data-testid={`mostaway-unit-option-${u.id}`}
                      onClick={() => {
                        onChangerUniteDepart?.(u.id);
                        setSelecteurUniteOuvert(false);
                      }}
                      className={`flex min-h-[48px] flex-col justify-center rounded-xl border px-3 py-2 text-right transition active:scale-[0.98] ${
                        actif
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      <span className="tnum text-[10.5px] font-black text-[var(--studio-emerald)]">
                        الوحدة <BdiLtr>{nb(u.numero)}</BdiLtr>
                      </span>
                      <span className="mt-0.5 line-clamp-1 text-xs font-extrabold text-[var(--studio-ink)]">
                        {u.titre}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2. رحلة المستكشف نحو 20/20 (البطل + الخطوة القادمة + 3 كبسولات + 3 مجالات مصوّرة) */}
        <ArbreAnalyse
          etat={etat}
          carnet={carnet}
          evaluationsEntraineur={evaluationsEntraineur}
          onOuvrirFiche={onOuvrirFiche}
          onOuvrirReadiness={onOuvrirReadiness}
          onOuvrirEntraineur={onOuvrirEntraineur}
          onLancerActionRadarONEC={onLancerActionRadarONEC}
          onDemarrerRevision={onDemarrerRevision}
          onAllerExercices={onAllerExercices}
          onAllerUniteMasari={onAllerUniteMasari}
          onOuvrirDiagnostic={onOuvrirDiagnostic}
          onOuvrirLecon={onOuvrirLecon}
          onBasculerFavori={onBasculerFavori}
          onSupprimerNote={onSupprimerNote}
          onEffacerCarnet={onEffacerCarnet}
          onExporterCarnet={() => {
            setNoteExport(null);
            exporterCarnet(carnet)
              .then((texte) => setNoteExport({ ou: 'carnet', texte }))
              .catch(() => setNoteExport({ ou: 'carnet', texte: 'تعذّر التصدير — جرّب من جديد.' }));
          }}
          noteExportCarnet={noteExport?.ou === 'carnet' ? noteExport.texte : null}
          etatEleve={etatEleve}
          prioriteDirecte={prioriteDirecte}
          onLancerCibleBoussole={onLancerCibleBoussole}
        />

        {/* 3. بطاقة Pass Bac (500 دج) */}
        <section
          aria-label="حالة Pass Bac"
          data-testid="ana-card-pass-bac"
          className={`studio-card flex flex-wrap items-center justify-between gap-3 p-3.5 ${
            passEtat.actif
              ? 'border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)]'
              : 'border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)]'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                passEtat.actif
                  ? 'bg-[var(--studio-emerald)] text-white'
                  : 'bg-[#e8c468] text-[#1b1406]'
              }`}
              aria-hidden="true"
            >
              {passEtat.actif ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                {passEtat.actif ? (
                  <>
                    <BdiLtr>Pass Bac</BdiLtr> مفعّل بالكامل ✓
                  </>
                ) : (
                  <>
                    <BdiLtr>Pass Bac</BdiLtr> · {nb(PRIX_PASS_BAC_DA)} دج دفعة واحدة
                  </>
                )}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                {passEtat.actif ? (
                  <>
                    صالح حتى <BdiLtr className="tnum font-bold text-[var(--studio-ink)]">1</BdiLtr> جويلية{' '}
                    <BdiLtr className="tnum font-bold text-[var(--studio-ink)]">{passEtat.expiryYear ?? 2027}</BdiLtr>
                    {typeof passEtat.serial === 'number' && (
                      <>
                        {' '}· رقم <BdiLtr className="tnum font-bold text-[var(--studio-ink)]">#{passEtat.serial}</BdiLtr>
                      </>
                    )}
                  </>
                ) : passEtat.statut === 'expired' ? (
                  <>
                    انتهت صلاحية دورة <BdiLtr className="tnum">{passEtat.expiryYear ?? 2027}</BdiLtr> في <BdiLtr className="tnum">1</BdiLtr> جويلية{' '}
                    <BdiLtr className="tnum">{passEtat.expiryYear ?? 2027}</BdiLtr> — كلّ تقدّمك محفوظ.
                  </>
                ) : (
                  <>
                    الوحدات <BdiLtr>3–11</BdiLtr>، <BdiLtr>6</BdiLtr> مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك وتحديثات مجانية حتى <BdiLtr className="tnum">1</BdiLtr> جويلية <BdiLtr>2027</BdiLtr>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="ana-btn-pass-bac"
            onClick={ouvrirPass}
            className={`inline-flex min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-4 text-xs font-extrabold transition active:scale-[0.98] ${
              passEtat.actif
                ? 'studio-btn-quiet'
                : 'border border-[#c89f3d] bg-[#e8c468] text-[#1b1406] shadow-sm hover:brightness-95'
            }`}
          >
            {passEtat.actif ? 'إدارة التفعيل' : `تفعيل (${nb(PRIX_PASS_BAC_DA)} دج)`}
          </button>
        </section>

        {/* بطاقة الدعم والخصوصية — مستقلة وخفيفة أسفل مستواي */}
        <section
          aria-label="الدعم والخصوصية"
          data-testid="ana-support-privacy-card"
          className="studio-card space-y-3.5 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                الدعم والخصوصية
              </h2>
            </div>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              تحكّم كامل ببياناتك
            </span>
          </div>

          {/* مفتاح تفعيل/إيقاف الإحصاءات المجهولة */}
          {betaModeEnabled() ? (
            <p data-testid="beta-badge-ana" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2.5 text-xs font-bold text-[var(--studio-ink-muted)]">
              وضع النسخة التجريبية مفعّل · الحساب: {chargerProfilBeta()?.testerLabel ?? '—'}
            </p>
          ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2.5">
            <label
              htmlFor="ana-telemetry-toggle"
              className="cursor-pointer text-xs font-bold leading-snug text-[var(--studio-ink)]"
            >
              إرسال إحصاءات مجهولة لتحسين التطبيق
            </label>
            <button
              id="ana-telemetry-toggle"
              type="button"
              role="switch"
              aria-checked={telemetryEnabled}
              data-testid="ana-telemetry-toggle"
              onClick={() => {
                const suivant = !telemetryEnabled;
                definirTelemetrieActivee(suivant);
                setTelemetryEnabled(suivant);
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--studio-emerald)] ${
                telemetryEnabled
                  ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald)]'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
              }`}
            >
              <span className="sr-only">إرسال إحصاءات مجهولة لتحسين التطبيق</span>
              <span
                aria-hidden="true"
                className={`inline-block h-5 w-5 rounded-full shadow-sm transition-transform ${
                  telemetryEnabled
                    ? '-translate-x-6 bg-white'
                    : '-translate-x-1 bg-[var(--studio-ink-muted)]'
                }`}
              />
            </button>
          </div>

          )}
          {/* رمز الدعم المجهول مع زر نسخ بضغطة واحدة */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2">
            <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
              رمز الدعم:{' '}
              <BdiLtr className="font-mono text-xs font-black tracking-wider text-[var(--studio-ink)]">
                {supportCode}
              </BdiLtr>
            </p>
            <button
              type="button"
              data-testid="ana-btn-copy-support-code"
              onClick={copierCodeSupport}
              className="studio-btn-quiet inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-[11px] font-extrabold"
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

          {/* زرّان مدمجان: سياسة الخصوصية + الإبلاغ عن خطأ / الدعم */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="ana-btn-privacy-policy"
              onClick={() => setPolitiqueOuverte(true)}
              className="studio-btn-quiet inline-flex min-h-[42px] items-center justify-center gap-1.5 px-3 text-xs font-extrabold"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <span>سياسة الخصوصية</span>
            </button>
            <a
              href={buildSupportReportUrl({ screen: 'ana', supportCode })}
              data-testid="ana-btn-support-report"
              className="studio-btn-quiet inline-flex min-h-[42px] items-center justify-center gap-1.5 px-3 text-xs font-extrabold"
            >
              <LifeBuoy className="h-3.5 w-3.5 shrink-0 text-[var(--studio-emerald)]" aria-hidden="true" />
              <span>الإبلاغ عن خطأ / الدعم</span>
            </a>
          </div>

          {/* سطر تذييل مستقلّ وواضح */}
          <p className="border-t border-[var(--studio-border)] pt-2.5 text-center text-[11px] font-semibold leading-relaxed text-[var(--studio-ink-muted)]">
            بوصلة العلوم تطبيق مراجعة مستقلّ غير تابع لوزارة التربية الوطنية أو{' '}
            <span className="whitespace-nowrap">
              <BdiLtr>ONEC</BdiLtr>.
            </span>
          </p>
        </section>

        <PolitiqueConfidentialiteSheet
          ouvert={politiqueOuverte}
          onFermer={() => setPolitiqueOuverte(false)}
        />
      </div>

      {/* ═══ القسم 2: إعداداتي (تبقى في الـ DOM مطويّة بـ hidden لحماية الاستعادة والمزامنة) ═══ */}
      <div hidden={volet !== 'reglages'} className="space-y-4">
        {/* الهوية وتاريخ الباك */}
        <section className="studio-card p-5">
          <p className="eyebrow">هويتي وتاريخ الباك</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[var(--studio-ink-muted)]" htmlFor="nom">
                اسمي
              </label>
              <input
                id="nom"
                type="text"
                dir="rtl"
                value={etat.nom === 'تلميذ' ? '' : etat.nom}
                onChange={(e) => onNom(e.target.value)}
                placeholder="اكتب اسمك..."
                className="field mt-1.5 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--studio-ink-muted)]" htmlFor="datebac">
                تاريخ امتحاني
              </label>
              <input
                id="datebac"
                type="date"
                value={dateBacEffective(etat.dateBac, aujourdhui())}
                onChange={(e) => e.target.value && onDateBac(e.target.value)}
                className="field mt-1.5 disabled:opacity-50"
              />
            </div>
          </div>
          {(() => {
            const cible = dateBacEffective(etat.dateBac, aujourdhui());
            return (
              <p className="mt-2 text-[11px] text-[var(--studio-ink-muted)] tnum">
                {formatJourAr(cible)} · يتبقّى{' '}
                {nb(Math.max(0, differenceJours(aujourdhui(), cible)))} يومًا على الباك.
              </p>
            );
          })()}
        </section>

        {/* تفضيلات المراجعة والتذكير */}
        <ReglagesParcours
          etat={etat}
          onObjectif={onObjectif}
          onModeIntensif={onModeIntensif}
          onTailleTexte={onTailleTexte}
          theme={theme}
          onChangerTheme={onChangerTheme}
        />
        {onOuvrirFiche && (
          <button
            type="button"
            data-testid="settings-btn-fiche-a4"
            onClick={onOuvrirFiche}
            className="studio-card studio-card-interactive flex w-full items-center justify-between gap-3 p-4 text-start"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]" aria-hidden="true">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                  ملفّي <BdiLtr>A4</BdiLtr> للطباعة
                </p>
                <p className="mt-0.5 text-xs text-[var(--studio-ink-muted)]">
                  ملخّص تقدّمك الكامل في صفحة جاهزة للطباعة أو الحفظ.
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-extrabold text-[var(--studio-emerald)]">افتح ←</span>
          </button>
        )}
        <ReglageRappel etat={etat} onChanger={onRappel} />

        {onOuvrirFlashcards && (
          <button
            type="button"
            onClick={onOuvrirFlashcards}
            className="studio-card flex w-full items-center justify-between gap-4 p-5 text-right"
          >
            <div>
              <p className="eyebrow text-[var(--studio-ink-muted)]">تثبيت الأخطاء</p>
              <p className="mt-2 text-sm font-bold text-[var(--studio-ink)]">تثبيت أخطائي بالبطاقات</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">مراجعة قصيرة للأخطاء والمفاهيم المستحقة بأسلوب SRS.</p>
            </div>
            <span className="shrink-0 text-xs font-extrabold text-[var(--studio-emerald)]">افتح ←</span>
          </button>
        )}

        {/* العمل دون إنترنت ووضع 4G وتثبيت التطبيق */}
        <CarteHorsLigne />

        {/* الحساب والمزامنة */}
        {!etat.compte && onCreerCompte && (
          <section className="studio-card p-5">
            <p className="eyebrow">حسابي</p>
            <p className="mt-2 text-sm font-bold text-[var(--studio-ink)]">أنت في وضع الزائر</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
              {syncActive()
                ? 'تقدّمك محفوظ محليًّا. الحساب اختياري لمزامنة تقدّمك بين أجهزتك.'
                : 'تقدّمك محفوظ على هذا الجهاز فقط. استعمل «تصدير نسختي» لنقله إلى هاتف آخر.'}
            </p>
            <button type="button" onClick={onCreerCompte} className="studio-cta-primary mt-4 min-h-[44px] w-full text-sm">
              {syncActive() ? 'أنشئ حسابًا' : 'أنشئ ملفًّا محليًّا (اختياري)'}
            </button>
          </section>
        )}

        {etat.compte && (
          <section className="studio-card p-5">
            <p className="eyebrow">حسابي</p>
            <div className="mt-3 flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--studio-emerald)] text-lg font-black text-white">
                {etat.compte.email.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[var(--studio-ink)]" dir="ltr">
                  {etat.compte.email}
                </p>
                <p className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                  {wilaya ? `${wilaya.nom} — ${etat.compte.daira}` : 'ولايتك غير محدّدة'}
                </p>
                <p className="mt-1 text-[11px] text-[var(--studio-ink-muted)]">
                  عضو منذ {formatJourAr(etat.compte.creeLe.slice(0, 10))}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--studio-ink-muted)]">
              <span>{niveau.nom}</span>
              <span aria-hidden="true">·</span>
              <span className="tnum"><BdiLtr>{xpTexte(xp)}</BdiLtr></span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--studio-brass)] tnum">
                <span className="h-3.5 w-3.5" aria-hidden="true"><IcoFlamme /></span>
                {joursNb(jours)}
              </span>
            </div>
            {onDeconnexion && (
              <>
                <button type="button" onClick={onDeconnexion} className="studio-btn-quiet mt-4 min-h-[44px] w-full text-sm">
                  تسجيل الخروج
                </button>
                <p className="mt-2 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                  تسجيل الخروج لا يمسح المسوّدات المحفوظة على هذا المتصفّح.
                </p>
              </>
            )}
          </section>
        )}

        <ReglageSync etat={etat} onChoix={onConsentementSync} />

        <button
          type="button"
          onClick={onOuvrirConfidentialite}
          className="studio-card studio-card-interactive w-full p-5 text-start"
        >
          <p className="eyebrow">الخصوصية · الأسئلة الشائعة · عن التطبيق</p>
          <p className="mt-1 text-sm font-bold text-[var(--studio-ink)]">بياناتك وحقوقك وحذف السجل ←</p>
        </button>

        {/* النسخة الاحتياطية */}
        <section className="studio-card p-5">
          <p className="eyebrow">النسخة الاحتياطية</p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
            صدّر تقدّمك ومسوّداتك في ملف واحد، أو استعدها على جهاز آخر.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setNoteExport(null);
                exporterEtatComplet(etat)
                  .then((texte) => setNoteExport({ ou: 'sauvegarde', texte }))
                  .catch((erreur: unknown) => setNoteExport({
                    ou: 'sauvegarde',
                    texte: erreur instanceof CarnetBoussoleIllisible
                      ? 'تعذّرت قراءة دفتر البوصلة؛ لم نصدّر نسخة ناقصة. تحقّق من التخزين دون مسح البيانات.'
                      : erreur instanceof RestaurationEnAttente
                        ? 'تغيّرت البيانات أو توجد استعادة غير مكتملة؛ لم نصدّر بيانات مختلطة. احفظ نصوصك المؤقّتة وأعد فتح التطبيق.'
                        : erreur instanceof StatsIllisibles
                          ? 'تعذّرت قراءة الإحصاءات المحفوظة؛ لم نصدّر نسخة ناقصة. تحقّق من التخزين دون مسح البيانات.'
                          : erreur instanceof EtatIllisible
                            ? 'تعذّرت قراءة التقدّم المحفوظ؛ لم نصدّر نسخة ناقصة. تحقّق من التخزين دون مسح البيانات.'
                            : erreur instanceof SauvegardeTropVolumineuse
                              ? 'النسخة أكبر من ٥ ميغابايت، ولا يمكن استيرادها بهذا الحجم. قلّل البيانات بعد حفظ نسخة منها.'
                              : erreur instanceof SauvegardeNonRestaurable
                                ? 'تعذّر إنشاء نسخة قابلة للاستيراد بسبب صيغة البيانات أو طولها. انسخ ملاحظاتك قبل تعديلها.'
                                : 'تعذّر التصدير — جرّب من جديد.',
                  }));
              }}
              className="studio-cta-primary min-h-[44px] flex-1 text-sm"
            >
              تصدير نسختي
            </button>
            <button
              type="button"
              ref={boutonImport}
              onClick={() => entreeFichier.current?.click()}
              className="studio-btn-quiet min-h-[44px] flex-1 text-sm"
            >
              استيراد نسخة
            </button>
            <input
              ref={entreeFichier}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={importerFichier}
            />
          </div>
          {importEnAttente && (
            <div
              role="group"
              aria-labelledby="confirmation-import-titre"
              aria-describedby="confirmation-import-detail"
              className="mt-3 rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3"
            >
              <h2
                id="confirmation-import-titre"
                ref={titreImport}
                tabIndex={-1}
                aria-describedby="confirmation-import-detail"
                className="text-sm font-bold text-[var(--studio-ink)]"
              >
                تأكيد استيراد النسخة
              </h2>
              <p id="confirmation-import-detail" className="mt-2 text-sm leading-relaxed text-[var(--studio-ink-muted)]">
                ستُستبدل بيانات تقدّمك الحالية. {importEnAttente.avertissementCarnet} {importEnAttente.avertissementStats} سيبقى الحساب والموافقة على هذا الجهاز كما هما. أغلق التبويبات الأخرى قبل الاستيراد حتى لا تعيد كتابة بيانات أقدم.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="studio-cta-primary min-h-[44px] flex-1 text-sm"
                  onClick={() => {
                    const selection = importEnAttente;
                    setImportEnAttente(null);
                    boutonImport.current?.focus();
                    onRestaurer(
                      selection.etat,
                      selection.stats,
                      selection.carnetBoussole,
                      selection.carnetAvantConfirmation,
                      selection.donneesV2,
                    );
                  }}
                >
                  نعم، استورد النسخة
                </button>
                <button
                  type="button"
                  className="studio-btn-quiet min-h-[44px] flex-1 text-sm"
                  onClick={() => {
                    setImportEnAttente(null);
                    boutonImport.current?.focus();
                  }}
                >
                  إلغاء الاستيراد
                </button>
              </div>
            </div>
          )}
          {noteExport?.ou === 'sauvegarde' && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-sm font-bold text-[var(--studio-success-ink)]"
            >
              {noteExport.texte}
            </p>
          )}
          {erreurImport && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 py-2 text-sm font-bold text-[var(--studio-danger-ink)]"
            >
              {erreurImport}
            </p>
          )}
        </section>

        {/* إعادة الضبط */}
        <section className="studio-card border-[var(--studio-danger-border)] p-5">
          <p className="eyebrow text-[var(--studio-danger-ink)]">إعادة الضبط</p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
            تحذف الحساب المحلي والتقدّم والملاحظات والإحصاءات من هذا المتصفّح. لا يمكن التراجع.
          </p>
          {erreurReinitialisation && (
            <p role="alert" className="mt-3 text-sm font-bold text-[var(--studio-danger-ink)]">
              لم يُؤكّد مسح جميع البيانات؛ ربما مُسح بعضها فقط. تحقّق من التخزين وأعد المحاولة قبل تسليم الجهاز.
            </p>
          )}
          <button
            type="button"
            ref={boutonEffacement}
            aria-expanded={confirme}
            onClick={() => {
              if (confirme) { setConfirme(false); return; }
              try {
                carnetAvantEffacement.current = localStorage.getItem(CLE_CARNET_BOUSSOLE);
                setErreurReinitialisation(false);
                setConfirme(true);
              } catch {
                setErreurReinitialisation(true);
              }
            }}
            className="studio-btn-quiet mt-3 min-h-[44px] w-full text-sm text-[var(--studio-danger-ink)]"
          >
            مسح كل بياناتي
          </button>
          {confirme && (
            <div role="group" aria-labelledby="confirmation-effacement-titre" className="mt-3 rounded-2xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] p-3">
              <h2 id="confirmation-effacement-titre" ref={titreEffacement} tabIndex={-1} className="text-sm font-bold text-[var(--studio-ink)]">
                تأكيد مسح بيانات هذا المتصفّح
              </h2>
              <p className="mt-2 text-sm text-[var(--studio-ink-muted)]">لا يمكن التراجع. أغلق التبويبات الأخرى واحفظ ما تحتاجه أولًا.</p>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirme(false);
                    boutonEffacement.current?.focus();
                    setErreurReinitialisation(onReinitialiser(carnetAvantEffacement.current) === false);
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-rose-600 px-3 text-sm font-extrabold text-white"
                >
                  نعم، امسح كل شيء
                </button>
                <button
                  type="button"
                  onClick={() => { setConfirme(false); boutonEffacement.current?.focus(); }}
                  className="studio-btn-quiet min-h-[44px] flex-1 text-sm"
                >
                  تراجع
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
