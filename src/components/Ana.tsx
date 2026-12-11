// مستواي — تحليل الأداء مباشرةً، و«إعداداتي» خلف أيقونة الإعدادات في الترويسة:
//   • شاشة «مستواي»: الجاهزية (/20) + «وحدتي في الليسي» (حصريًّا هنا) + Pass Bac + تحليل الأداء.
//   • شاشة «إعداداتي»: مطويّة بـ hidden لحماية الاستعادة والمزامنة وحالة الاسم.

import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { ArrowRight, Settings, ShieldCheck, Sparkles } from 'lucide-react';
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
import { NOMBRE_SUJETS_OFFICIELS } from '../data/sujetsOfficiels';
import {
  PRIX_PASS_BAC_DA,
  chargerPassBac,
  demanderPassBac,
  type PassBacEtat,
} from '../utils/passBac';
import type { BarreRadarONEC } from '../utils/errorLog';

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
    } catch {
      return `أُلغي أو تعذّر المشاركة. الملف المؤقّت قد يُحذف؛ أعد التصدير واحفظه في مكان آمن.`;
    }
    return `فُتحت المشاركة للملف « ${nomFichier} ». تأكّد بنفسك من حفظه في مكان آمن؛ نسخة ذاكرة التخزين المؤقّت قد تُحذف.`;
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
}: Props) {
  const passEtat = passBac ?? chargerPassBac();
  const ouvrirPass = onOuvrirPassBac ?? (() => demanderPassBac('general'));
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
          className={`carte-interactive group inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-line bg-paper text-xs font-extrabold text-ink hover:border-forest/55 hover:text-forest ${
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

      {/* ═══ القسم 1: مستواي (وحدتي في الليسي + رحلة المستكشف + Pass Bac) ═══ */}
      <div hidden={volet !== 'analyse'} className="space-y-5">
        {/* 1. مبدّل «وحدتي في الليسي» الوحيد في التطبيق — حصريًّا هنا في مستواي */}
        <section
          data-testid="mostaway-unit-panel"
          aria-label="وحدتي في الليسي"
          className="studio-card p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                وحدتي في الليسي
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--studio-ink-muted)]/85">
                تُوجّه بها حصّة اليوم والاختبارات تلقائيًّا
              </p>
            </div>

            <button
              type="button"
              data-testid="mostaway-unit-pill"
              aria-expanded={selecteurUniteOuvert}
              disabled={!onChangerUniteDepart}
              onClick={() => setSelecteurUniteOuvert((v) => !v)}
              className="studio-btn-quiet max-w-full px-3 py-1.5 text-xs disabled:opacity-70 sm:text-[13px]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="truncate font-extrabold">
                الوحدة {nb(uniteActuelleObj.numero)} · {uniteActuelleObj.titre}
              </span>
              <span
                className="studio-chevron ms-1 opacity-70"
                data-open={selecteurUniteOuvert ? 'true' : 'false'}
                aria-hidden="true"
              />
            </button>
          </div>

          <div
            className="studio-accordion mt-2.5"
            data-open={selecteurUniteOuvert ? 'true' : 'false'}
            aria-hidden={!selecteurUniteOuvert}
          >
            <div className="studio-accordion-inner">
              <div
                data-testid="mostaway-unit-switcher"
                role="region"
                aria-label="اختيار وحدتك الحالية في الليسي"
                className="grid gap-1.5 border-t border-[var(--studio-border)] pt-3 sm:grid-cols-2"
              >
                {UNITES.map((u) => {
                  const actif = u.id === uniteActuelleObj.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        onChangerUniteDepart?.(u.id);
                        setSelecteurUniteOuvert(false);
                      }}
                      className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-right text-xs transition active:scale-[0.98] ${
                        actif
                          ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] font-black text-[var(--studio-ink)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 font-bold text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      <span className="truncate">
                        {nb(u.numero)}. {u.titre}
                      </span>
                      {actif && (
                        <span className="studio-check-glyph shrink-0 text-emerald-500" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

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
        />

        {/* 3. بطاقة Pass Bac (500 دج) */}
        <section
          aria-label="حالة Pass Bac"
          data-testid="ana-card-pass-bac"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
            passEtat.actif
              ? 'border-forest/35 bg-sage-soft/35'
              : 'border-honey-line bg-honey-soft/45'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`icon-tile grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                passEtat.actif ? 'bg-forest text-paper' : 'bg-honey-ink text-paper'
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
              <p className="font-naskh text-sm font-black text-ink">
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
              <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">
                {passEtat.actif ? (
                  <>
                    مفتوح بالكامل حتى{' '}
                    <BdiLtr className="tnum font-bold text-ink">{passEtat.expireLe}</BdiLtr>
                  </>
                ) : (
                  <>
                    الوحدات <BdiLtr>3–11</BdiLtr>، <BdiLtr>{nb(NOMBRE_SUJETS_OFFICIELS)}</BdiLtr> موضوع باك،{' '}
                    <BdiLtr>88</BdiLtr> فخًّا، وخطة الإنقاذ حتى جوان <BdiLtr>2027</BdiLtr>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="ana-btn-pass-bac"
            onClick={ouvrirPass}
            className={`btn min-h-[42px] shrink-0 whitespace-nowrap px-3.5 text-xs font-extrabold ${
              passEtat.actif
                ? 'btn-secondary'
                : 'border border-honey-line bg-honey text-ink hover:brightness-95'
            }`}
          >
            {passEtat.actif ? 'إدارة التفعيل' : `تفعيل (${nb(PRIX_PASS_BAC_DA)} دج)`}
          </button>
        </section>
      </div>

      {/* ═══ القسم 2: إعداداتي (تبقى في الـ DOM مطويّة بـ hidden لحماية الاستعادة والمزامنة) ═══ */}
      <div hidden={volet !== 'reglages'} className="space-y-4">
        {/* الهوية وتاريخ الباك */}
        <section className="card p-5">
          <p className="eyebrow">هويتي وتاريخ الباك</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-ink-soft" htmlFor="nom">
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
              <label className="block text-xs font-bold text-ink-soft" htmlFor="datebac">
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
              <p className="mt-2 text-[11px] text-mute tnum">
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
        <ReglageRappel etat={etat} onChanger={onRappel} />

        {/* العمل دون إنترنت ووضع 4G وتثبيت التطبيق */}
        <CarteHorsLigne />

        {/* الحساب والمزامنة */}
        {!etat.compte && onCreerCompte && (
          <section className="card p-5">
            <p className="eyebrow">حسابي</p>
            <p className="mt-2 text-sm font-bold">أنت في وضع الزائر</p>
            <p className="mt-1 text-xs leading-relaxed text-mute">
              {syncActive()
                ? 'تقدّمك محفوظ محليًّا. الحساب اختياري لمزامنة تقدّمك بين أجهزتك.'
                : 'تقدّمك محفوظ على هذا الجهاز فقط. استعمل «تصدير نسختي» لنقله إلى هاتف آخر.'}
            </p>
            <button type="button" onClick={onCreerCompte} className="btn btn-primary mt-4 min-h-[44px] w-full text-sm">
              {syncActive() ? 'أنشئ حسابًا' : 'أنشئ ملفًّا محليًّا (اختياري)'}
            </button>
          </section>
        )}

        {etat.compte && (
          <section className="card p-5">
            <p className="eyebrow">حسابي</p>
            <div className="mt-3 flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest text-lg font-black text-paper">
                {etat.compte.email.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold" dir="ltr">
                  {etat.compte.email}
                </p>
                <p className="mt-1 text-xs text-mute">
                  {wilaya ? `${wilaya.nom} — ${etat.compte.daira}` : 'ولايتك غير محدّدة'}
                </p>
                <p className="mt-1 text-[11px] text-mute">
                  عضو منذ {formatJourAr(etat.compte.creeLe.slice(0, 10))}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-ink-soft">
              <span>{niveau.nom}</span>
              <span aria-hidden="true">·</span>
              <span className="tnum"><BdiLtr>{xpTexte(xp)}</BdiLtr></span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-honey-ink tnum">
                <span className="h-3.5 w-3.5" aria-hidden="true"><IcoFlamme /></span>
                {joursNb(jours)}
              </span>
            </div>
            {onDeconnexion && (
              <>
                <button type="button" onClick={onDeconnexion} className="btn btn-ghost mt-4 min-h-[44px] w-full text-sm">
                  تسجيل الخروج
                </button>
                <p className="mt-2 text-xs leading-relaxed text-mute">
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
          className="card w-full p-5 text-start transition-colors hover:border-forest"
        >
          <p className="eyebrow">الخصوصية · الأسئلة الشائعة · عن التطبيق</p>
          <p className="mt-1 text-sm font-bold">بياناتك وحقوقك وحذف السجل ←</p>
        </button>

        {/* النسخة الاحتياطية */}
        <section className="card p-5">
          <p className="eyebrow">النسخة الاحتياطية</p>
          <p className="mt-2 text-xs leading-relaxed text-mute">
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
              className="btn btn-primary min-h-[44px] flex-1 text-sm"
            >
              تصدير نسختي
            </button>
            <button
              type="button"
              ref={boutonImport}
              onClick={() => entreeFichier.current?.click()}
              className="btn btn-ghost min-h-[44px] flex-1 text-sm"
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
              className="mt-3 rounded-2xl border border-gold-soft bg-gold-soft/40 p-3"
            >
              <h2
                id="confirmation-import-titre"
                ref={titreImport}
                tabIndex={-1}
                aria-describedby="confirmation-import-detail"
                className="text-sm font-bold text-forest-deep"
              >
                تأكيد استيراد النسخة
              </h2>
              <p id="confirmation-import-detail" className="mt-2 text-sm leading-relaxed text-ink-soft">
                ستُستبدل بيانات تقدّمك الحالية. {importEnAttente.avertissementCarnet} {importEnAttente.avertissementStats} سيبقى الحساب والموافقة على هذا الجهاز كما هما. أغلق التبويبات الأخرى قبل الاستيراد حتى لا تعيد كتابة بيانات أقدم.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-primary min-h-[44px] flex-1 text-sm"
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
                  className="btn btn-ghost min-h-[44px] flex-1 text-sm"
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
              className="mt-3 rounded-xl border border-forest bg-sage px-3 py-2 text-sm font-bold text-forest-deep"
            >
              {noteExport.texte}
            </p>
          )}
          {erreurImport && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-clay-soft bg-clay-soft/60 px-3 py-2 text-sm font-bold text-clay"
            >
              {erreurImport}
            </p>
          )}
        </section>

        {/* إعادة الضبط */}
        <section className="card border-clay-soft p-5">
          <p className="eyebrow text-clay">إعادة الضبط</p>
          <p className="mt-2 text-xs leading-relaxed text-mute">
            تحذف الحساب المحلي والتقدّم والملاحظات والإحصاءات من هذا المتصفّح. لا يمكن التراجع.
          </p>
          {erreurReinitialisation && (
            <p role="alert" className="mt-3 text-sm font-bold text-clay">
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
            className="btn btn-ghost mt-3 min-h-[44px] w-full text-sm text-clay"
          >
            مسح كل بياناتي
          </button>
          {confirme && (
            <div role="group" aria-labelledby="confirmation-effacement-titre" className="mt-3 rounded-2xl border border-clay-soft p-3">
              <h2 id="confirmation-effacement-titre" ref={titreEffacement} tabIndex={-1} className="text-sm font-bold">
                تأكيد مسح بيانات هذا المتصفّح
              </h2>
              <p className="mt-2 text-sm">لا يمكن التراجع. أغلق التبويبات الأخرى واحفظ ما تحتاجه أولًا.</p>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirme(false);
                    boutonEffacement.current?.focus();
                    setErreurReinitialisation(onReinitialiser(carnetAvantEffacement.current) === false);
                  }}
                  className="btn min-h-[44px] flex-1 bg-clay text-paper"
                >
                  نعم، امسح كل شيء
                </button>
                <button
                  type="button"
                  onClick={() => { setConfirme(false); boutonEffacement.current?.focus(); }}
                  className="btn btn-ghost min-h-[44px] flex-1"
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
