// أنا — شاشة مبسّطة من قسمين واضحين فقط:
//   1. «تحليل أدائي»: شجرة تحليل تفاعلية موحّدة (المجالات ← الوحدات، الإجابات، الكفاءات، الأولويات والأخطاء).
//   2. «إعداداتي»: الهوية وتاريخ الباك، تفضيلات المراجعة، العمل دون إنترنت، الحساب والمزامنة، النسخة الاحتياطية، وإعادة الضبط.

import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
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
import { calculerTendanceReadiness } from '../utils/readinessEngine';
import { UNITES } from '../data/programme';

interface ImportEnAttente {
  etat: Etat;
  stats?: StatsReponses;
  carnetBoussole?: CarnetBoussole | null;
  carnetAvantConfirmation?: string | null;
  avertissementCarnet: string;
  avertissementStats: string;
}

interface Props {
  etat: Etat;
  carnet?: FauteCarnet[];
  onEffacerCarnet: () => void;
  onMarquerFauteMaitrisee?: (id: string) => void;
  onNom: (nom: string) => void;
  onDateBac: (iso: string) => void;
  onSupprimerNote: (id: string) => void;
  onReinitialiser: (carnetAvantConfirmation: string | null) => boolean | void;
  onRestaurer: (etat: Etat, stats?: StatsReponses, carnetBoussole?: CarnetBoussole | null, carnetAvantConfirmation?: string | null) => void;
  onDeconnexion?: () => void;
  onCreerCompte?: () => void;
  onConsentementSync: (ok: boolean) => void;
  onObjectif: (o: Objectif) => void;
  onModeIntensif: (m: 'auto' | 'on' | 'off') => void;
  onTailleTexte: (t: TailleTexte) => void;
  onOuvrirDiagnostic: () => void;
  onOuvrirLecon: (lessonId: string) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
  onBasculerFavori: (lessonId: string) => void;
  onRappel: (r: { actif: boolean; heure: string }) => void;
  onAllerExercices: () => void;
  onOuvrirConfidentialite: () => void;
  onOuvrirFiche?: () => void;
  evaluationsEntraineur?: Record<string, Record<string, 0 | 1 | 2>>;
  onOuvrirEntraineur: () => void;
  onOuvrirReadiness?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirMethodologie?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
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
  onEffacerCarnet,
  onMarquerFauteMaitrisee,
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
  onOuvrirBaniTexte,
  onOuvrirMethodologie,
  onChangerUniteDepart,
}: Props) {
  const [volet, setVolet] = useState<'analyse' | 'reglages'>('analyse');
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
    <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-6 lg:pb-12">
      <header className="mb-4">
        <p className="oeil">نقطتك وتقدّمك الحقيقي</p>
        <h1 className="titre-1 mt-1">مستواي</h1>
        <p className="petit doux mt-1">
          تابع تطوّر نقطتك على 20، سجلّ أخطائك المنهجية، وتقدّمك في الوحدات الـ 11.
        </p>
      </header>

      {/* قسمان فقط بدل ثلاثة: تحليل أدائي + إعداداتي */}
      <nav
        className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1"
        role="tablist"
        aria-label="أقسام صفحتي"
      >
        {(
          [
            ['analyse', 'تحليل أدائي'],
            ['reglages', 'إعداداتي'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={volet === id}
            onClick={() => setVolet(id)}
            className={`min-h-[42px] rounded-xl px-3 text-xs font-extrabold whitespace-nowrap transition-colors ${
              volet === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* ═══ القسم 1: شجرة تحليل الأداء الموحّدة ═══ */}
      <div hidden={volet !== 'analyse'} className="space-y-4">
        {/* بطاقة جاهزية الباك (/20) — زر واحد واضح دون تكرار مواضيع الباك */}
        {(() => {
          const tendance = calculerTendanceReadiness(etat.examensReadiness);
          return (
            <section className="card border-forest/30 bg-sage-soft/25 p-4" aria-label="جاهزية الباك">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">دليل تقدّمك الحقيقي · سلّم 5 / 7 / 8</p>
                  <p className="font-naskh tnum mt-0.5 text-lg font-black text-ink">
                    {tendance.derniereNote !== null
                      ? `آخر جاهزية: ${tendance.derniereNote.toFixed(2)} / 20`
                      : 'قس مستواك الحقيقي على 20 (اختياري)'}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {tendance.delta !== null
                      ? `تطوّرك من أول اختبار (${tendance.premiereNote?.toFixed(2)}) إلى اليوم: ${
                          tendance.delta >= 0 ? `+${tendance.delta.toFixed(2)}` : tendance.delta.toFixed(2)
                        } ن`
                      : 'أول نقطة هي فقط نقطة انطلاق — المهم هو المنحنى الطالع وكشف أين تضيع نقاطك.'}
                  </p>
                </div>
                {onOuvrirReadiness && (
                  <button
                    type="button"
                    onClick={onOuvrirReadiness}
                    className="btn btn-primary min-h-[44px] shrink-0 whitespace-nowrap px-4 text-xs font-extrabold"
                  >
                    اختبار الجاهزية (/20)
                  </button>
                )}
              </div>
            </section>
          );
        })()}

        <ArbreAnalyse
          etat={etat}
          carnet={carnet}
          evaluationsEntraineur={evaluationsEntraineur}
          onOuvrirFiche={onOuvrirFiche}
          onDemarrerRevision={onDemarrerRevision}
          onAllerExercices={onAllerExercices}
          onOuvrirDiagnostic={onOuvrirDiagnostic}
          onOuvrirLecon={onOuvrirLecon}
          onBasculerFavori={onBasculerFavori}
          onSupprimerNote={onSupprimerNote}
          onEffacerCarnet={onEffacerCarnet}
          onMarquerFauteMaitrisee={onMarquerFauteMaitrisee}
          fautesMaitrisees={etat.fautesMaitrisees ?? 0}
          onOuvrirBaniTexte={onOuvrirBaniTexte}
          onOuvrirMethodologie={onOuvrirMethodologie}
          onOuvrirSujetsBac={onOuvrirEntraineur}
          onExporterCarnet={() => {
            setNoteExport(null);
            exporterCarnet(carnet)
              .then((texte) => setNoteExport({ ou: 'carnet', texte }))
              .catch(() => setNoteExport({ ou: 'carnet', texte: 'تعذّر التصدير — جرّب من جديد.' }));
          }}
          noteExportCarnet={noteExport?.ou === 'carnet' ? noteExport.texte : null}
        />
      </div>

      {/* ═══ القسم 2: إعداداتي — 3 أقسام واضحة وبسيطة (تبقى في الـ DOM لحماية الاستعادة والمزامنة) ═══ */}
      <div hidden={volet !== 'reglages'} className="space-y-6">
        {/* 1. مساري: الهوية، تاريخ الباك، وحدتي في الليسي، وتفضيلات الدراسة */}
        <section className="space-y-3" aria-label="مساري" data-testid="settings-section-parcours">
          <div className="px-1">
            <p className="text-xs font-extrabold text-forest">1. مساري</p>
            <h2 className="font-naskh text-base font-black text-ink">الهوية والهدف ووحدة الليسي</h2>
          </div>

          <div className="card p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-ink-soft" htmlFor="nom">
                  اسمي
                </label>
                <input
                  id="nom"
                  type="text"
                  dir="rtl"
                  value={etat.nom}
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
                  value={etat.dateBac ?? ''}
                  onChange={(e) => e.target.value && onDateBac(e.target.value)}
                  className="field mt-1.5 disabled:opacity-50"
                />
              </div>
            </div>
            {etat.dateBac && (
              <p className="mt-2 text-[11px] text-mute tnum">
                متبقّيًا {nb(Math.max(0, differenceJours(aujourdhui(), etat.dateBac)))} يومًا على
                امتحانك — خُطّط بهدوء، يومًا بيوم.
              </p>
            )}
            {onChangerUniteDepart && (
              <div className="mt-3 border-t border-line pt-3">
                <label htmlFor="ana-unit-depart" className="block text-xs font-bold text-ink-soft">
                  وحدتي الحالية في الليسي
                </label>
                <select
                  id="ana-unit-depart"
                  value={etat.onboarding?.uniteDepart ?? 'u1'}
                  onChange={(e) => onChangerUniteDepart(e.target.value)}
                  className="field mt-1.5 min-h-[44px] w-full text-sm font-bold"
                >
                  {UNITES.map((u) => (
                    <option key={u.id} value={u.id}>
                      الوحدة {nb(u.numero)} · {u.titre}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <ReglagesParcours
            etat={etat}
            onObjectif={onObjectif}
            onModeIntensif={onModeIntensif}
            onTailleTexte={onTailleTexte}
          />
        </section>

        {/* 2. الهاتف والإنترنت: التذكير اليومي + العمل دون إنترنت ووضع 4G */}
        <section className="space-y-3" aria-label="الهاتف والإنترنت" data-testid="settings-section-appareil">
          <div className="px-1">
            <p className="text-xs font-extrabold text-forest">2. الهاتف والإنترنت</p>
            <h2 className="font-naskh text-base font-black text-ink">وضع 4G، دون إنترنت، والتذكير</h2>
          </div>
          <CarteHorsLigne />
          <ReglageRappel etat={etat} onChanger={onRappel} />
        </section>

        {/* 3. حسابي وخيارات متقدّمة: الحساب الاختياري + المزامنة + طيّ النسخة والخصوصية وإعادة الضبط */}
        <section className="space-y-3" aria-label="حسابي وخيارات متقدّمة" data-testid="settings-section-compte">
          <div className="px-1">
            <p className="text-xs font-extrabold text-forest">3. حسابي وخيارات متقدّمة</p>
            <h2 className="font-naskh text-base font-black text-ink">الحفظ بين الأجهزة والخصوصية</h2>
          </div>

          {!etat.compte && onCreerCompte && (
            <div className="card p-5">
              <p className="text-sm font-bold text-ink">أنت في وضع الزائر</p>
              <p className="mt-1 text-xs leading-relaxed text-mute">
                كل تقدّمك محفوظ على هذا الجهاز. أنشئ حسابًا اختياريًّا إذا أردت نقله لهاتف آخر.
              </p>
              <button type="button" onClick={onCreerCompte} className="btn btn-primary mt-3 min-h-[44px] w-full text-sm">
                أنشئ حسابًا
              </button>
            </div>
          )}

          {etat.compte && (
            <div className="card p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest text-lg font-black text-paper">
                  {etat.compte.email.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold" dir="ltr">
                    {etat.compte.email}
                  </p>
                  <p className="mt-0.5 text-xs text-mute">
                    {wilaya ? `${wilaya.nom} — ${etat.compte.daira}` : 'ولايتك غير محدّدة'} · عضو منذ{' '}
                    {formatJourAr(etat.compte.creeLe.slice(0, 10))}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-ink-soft">
                <span>{niveau.nom}</span>
                <span aria-hidden="true">·</span>
                <span className="tnum">{xpTexte(xp)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-honey-ink tnum">
                  <span className="h-3.5 w-3.5" aria-hidden="true"><IcoFlamme /></span>
                  {joursNb(jours)}
                </span>
              </div>
              {onDeconnexion && (
                <button type="button" onClick={onDeconnexion} className="btn btn-ghost mt-3 min-h-[44px] w-full text-sm">
                  تسجيل الخروج
                </button>
              )}
            </div>
          )}

          <ReglageSync etat={etat} onChoix={onConsentementSync} />

          {/* خيارات متقدّمة مطويّة بهدوء: النسخة الاحتياطية · الخصوصية · إعادة الضبط */}
          <details
            className="card p-4"
            data-testid="settings-advanced-details"
            open={Boolean(importEnAttente || confirme || erreurImport || erreurReinitialisation || noteExport?.ou === 'sauvegarde')}
          >
            <summary className="flex min-h-[38px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-ink">
              <span>خيارات متقدّمة (النسخة الاحتياطية · الخصوصية · إعادة الضبط)</span>
              <span className="shrink-0 text-xs font-bold text-forest">فتح ▾</span>
            </summary>

            <div className="mt-4 space-y-4 border-t border-line pt-4">
              {/* النسخة الاحتياطية */}
              <div>
                <p className="text-xs font-extrabold text-ink">النسخة الاحتياطية (JSON)</p>
                <p className="mt-1 text-xs leading-relaxed text-mute">
                  احفظ تقدّمك ومسوّداتك في ملف واحد أو استعدها على جهاز آخر.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNoteExport(null);
                      exporterEtatComplet(etat)
                        .then((texte) => setNoteExport({ ou: 'sauvegarde', texte }))
                        .catch((erreur: unknown) => setNoteExport({
                          ou: 'sauvegarde',
                          texte: erreur instanceof CarnetBoussoleIllisible
                            ? 'تعذّرت قراءة دفتر البوصلة؛ لم نصدّر نسخة ناقصة.'
                            : erreur instanceof RestaurationEnAttente
                              ? 'توجد استعادة غير مكتملة؛ أعد فتح التطبيق قبل التصدير.'
                              : erreur instanceof StatsIllisibles
                                ? 'تعذّرت قراءة الإحصاءات؛ لم نصدّر نسخة ناقصة.'
                                : erreur instanceof EtatIllisible
                                  ? 'تعذّرت قراءة التقدّم المحفوظ؛ لم نصدّر نسخة ناقصة.'
                                  : erreur instanceof SauvegardeTropVolumineuse
                                    ? 'النسخة أكبر من ٥ ميغابايت ولا يمكن استيرادها بهذا الحجم.'
                                    : erreur instanceof SauvegardeNonRestaurable
                                      ? 'تعذّر إنشاء نسخة قابلة للاستيراد.'
                                      : 'تعذّر التصدير — جرّب من جديد.',
                        }));
                    }}
                    className="btn btn-primary min-h-[44px] flex-1 text-xs font-extrabold"
                  >
                    تصدير نسختي
                  </button>
                  <button
                    type="button"
                    ref={boutonImport}
                    onClick={() => entreeFichier.current?.click()}
                    className="btn btn-ghost min-h-[44px] flex-1 text-xs font-extrabold"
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
                    <p id="confirmation-import-detail" className="mt-2 text-xs leading-relaxed text-ink-soft">
                      ستُستبدل بيانات تقدّمك الحالية. {importEnAttente.avertissementCarnet} {importEnAttente.avertissementStats}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn btn-primary min-h-[44px] flex-1 text-xs"
                        onClick={() => {
                          const selection = importEnAttente;
                          setImportEnAttente(null);
                          boutonImport.current?.focus();
                          onRestaurer(selection.etat, selection.stats, selection.carnetBoussole, selection.carnetAvantConfirmation);
                        }}
                      >
                        نعم، استورد النسخة
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost min-h-[44px] flex-1 text-xs"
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
                    className="mt-3 rounded-xl border border-forest bg-sage px-3 py-2 text-xs font-bold text-forest-deep"
                  >
                    {noteExport.texte}
                  </p>
                )}
                {erreurImport && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-clay-soft bg-clay-soft/60 px-3 py-2 text-xs font-bold text-clay"
                  >
                    {erreurImport}
                  </p>
                )}
              </div>

              {/* الخصوصية والأسئلة الشائعة */}
              <div className="border-t border-line pt-4">
                <button
                  type="button"
                  onClick={onOuvrirConfidentialite}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-start text-xs font-extrabold text-ink transition-colors hover:border-forest"
                >
                  <span>الخصوصية · الأسئلة الشائعة · عن التطبيق</span>
                  <span className="shrink-0 text-forest">←</span>
                </button>
              </div>

              {/* إعادة الضبط */}
              <div className="border-t border-line pt-4">
                <p className="text-xs font-extrabold text-clay">إعادة الضبط</p>
                <p className="mt-1 text-xs leading-relaxed text-mute">
                  تحذف التقدّم والملاحظات والحساب المحلي من هذا المتصفّح فقط ولا يمكن التراجع.
                </p>
                {erreurReinitialisation && (
                  <p role="alert" className="mt-2 text-xs font-bold text-clay">
                    لم يُؤكّد مسح جميع البيانات؛ تحقّق من التخزين وأعد المحاولة.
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
                  className="btn btn-ghost mt-2.5 min-h-[44px] w-full text-xs font-extrabold text-clay"
                >
                  مسح كل بياناتي
                </button>
                {confirme && (
                  <div role="group" aria-labelledby="confirmation-effacement-titre" className="mt-3 rounded-2xl border border-clay-soft p-3">
                    <h2 id="confirmation-effacement-titre" ref={titreEffacement} tabIndex={-1} className="text-sm font-bold">
                      تأكيد مسح بيانات هذا المتصفّح
                    </h2>
                    <p className="mt-1.5 text-xs text-ink-soft">لا يمكن التراجع. احفظ نسختك أولًا إن أردت.</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirme(false);
                          boutonEffacement.current?.focus();
                          setErreurReinitialisation(onReinitialiser(carnetAvantEffacement.current) === false);
                        }}
                        className="btn min-h-[44px] flex-1 bg-clay text-xs text-paper"
                      >
                        نعم، امسح كل شيء
                      </button>
                      <button
                        type="button"
                        onClick={() => { setConfirme(false); boutonEffacement.current?.focus(); }}
                        className="btn btn-ghost min-h-[44px] flex-1 text-xs"
                      >
                        تراجع
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
