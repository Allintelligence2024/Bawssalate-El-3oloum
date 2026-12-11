// مواضيع البكالوريا الرسمية — أستوديو ورقة الامتحان الهادئ (Calm Paper-Inspired Exam Studio):
//   • شريط علوي 48px داخل غلاف التركيز: [ → ] · «باك 2026 · م1 ▾» · مؤقّت المحاكاة ⏱
//   • شريط التمارين الثلاثة النقي: ت1 (5 ن) · ت2 (7 ن) · ت3 (8 ن)
//   • عرض الوثائق العلمية بملء العرض مع تكبير (1× · 1.25× · 1.5×) — يحافظ على SVG العلمي الدقيق في FigureSujet فقط
//   • شريحة مطويّة هادئة «كيفاش نجاوب؟» لكل تعليمة + زرّ سفلي مثبّت وحيد «اعرض التصحيح الرسمي» يفتح شبكة التنقيط 0.25 ن
// صفر SVG في واجهة التحكم، صفر XP، صفر شخصيات، صفر شريط تنقّل سفلي.

import { useEffect, useState } from 'react';
import { SUJETS_AVEC_BRIQUES } from '../data/briques';
import { aDesFigures, figuresDe } from '../data/figuresSujets';
import { UNITES } from '../data/programme';
import { ICONES_STUDIO } from '../data/studioAssets';
import { corrigeDe, type PartieCorrigee } from '../data/sujetsCorriges';
import {
  calculerBilanEpisodesSujet,
  calculerNoteEpisode,
} from '../data/bac';
import { trouverMoulePourVerbe } from '../data/methodologie/methodeExpress';
import {
  ANNEES_STRUCTUREES,
  SUJETS_OFFICIELS,
  type SujetOfficiel,
} from '../data/sujetsOfficiels';
import { situationDeUnite, type SituationSynthese } from '../data/syntheses';
import type { Etat } from '../types';
import { accesSujet } from '../utils/accesSujets';
import {
  chargerCochesRubricBac,
  chargerScoresEpisodesBac,
  enregistrerCochesEtScoreEpisode,
} from '../utils/bacEpisodes';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import { nb } from '../utils/dates';
import { estEntrainable, type NiveauMaitrise } from '../utils/entrainement';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutLancerSimulation4h30,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { DUREE_BAC_MIN } from '../utils/simulation';
import { BdiLtr, ScientificText } from './BdiLtr';
import MoteurBoussoleBac from './bac/MoteurBoussoleBac';
import EntraineurSujet from './EntraineurSujet';
import FigureSujet from './FigureSujet';
import {
  enregistrerErreurBoucle,
  sauverRepriseBac,
  type CompetenceONEC,
} from '../utils/errorLog';
import {
  ConsigneCliquableXRay,
  XRayConsigneSheet,
  useXRayConsigneSheet,
} from './methodologie/XRayConsigneSheet';

const CLE_NAV_SESSION = 'kunz_sujets_nav_v1';

interface EtatNavSujets {
  annee: number;
  sujetId: string | null;
  filtreFigures: boolean;
  mode: 'lecture' | 'boussole';
  modeAutonomie?: 'boussole' | 'papier';
  exoActif: number;
  exoNum?: number;
}

function lireNavSession(): Partial<EtatNavSujets> {
  try {
    const brut = sessionStorage.getItem(CLE_NAV_SESSION);
    if (!brut) return {};
    const parsed = JSON.parse(brut) as Partial<EtatNavSujets>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sauverNavSession(nav: EtatNavSujets) {
  try {
    sessionStorage.setItem(CLE_NAV_SESSION, JSON.stringify(nav));
  } catch {
    // التخزين المؤقت غير متاح
  }
}

interface Props {
  onOuvrirSynthese: (s: SituationSynthese) => void;
  onOuvrirRecherche: (q: string) => void;
  onFermer: () => void;
  onOuvrirPasAPas?: (sujetId: string, exercice: number) => void;
  maitriseSujets?: Record<string, Record<string, NiveauMaitrise>>;
  brouillonsSujets?: Record<string, Record<string, string>>;
  onEvaluerConsigne?: (sujetId: string, cle: string, niveau: NiveauMaitrise) => void;
  onBrouillonConsigne?: (sujetId: string, cle: string, texte: string) => void;
  etat?: Etat;
  onPasseOutreSujet?: (sujetId: string) => void;
  onOuvrirBriques?: (sujetId: string) => void;
  onOuvrirGuide?: (sujetId: string) => void;
  travaillees?: Record<string, number>;
  simulationDirecte?: boolean;
}

const NOMS_COURTS_EXOS = ['ت1', 'ت2', 'ت3'];
const NOMS_EXERCICES = ['التمرين الأول', 'التمرين الثاني', 'التمرين الثالث'];

function titreUnite(id: string): string {
  const u = UNITES.find((x) => x.id === id);
  return u ? `الوحدة ${nb(u.numero)} · ${u.titre}` : id;
}

export default function SujetsOfficiels({
  onOuvrirSynthese,
  onOuvrirRecherche,
  onFermer,
  onOuvrirPasAPas,
  maitriseSujets,
  brouillonsSujets,
  onEvaluerConsigne,
  onBrouillonConsigne,
  etat,
  onPasseOutreSujet,
  onOuvrirBriques,
  onOuvrirGuide,
  travaillees,
  simulationDirecte,
}: Props) {
  void onOuvrirPasAPas;
  void travaillees;

  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const initialNav = lireNavSession();
  const [annee, setAnnee] = useState<number>(() => {
    const sujetCible = initialNav.sujetId
      ? SUJETS_OFFICIELS.find((s) => s.id === initialNav.sujetId)
      : undefined;
    const cand =
      sujetCible?.annee ??
      (typeof initialNav.annee === 'number' && ANNEES_STRUCTUREES.includes(initialNav.annee)
        ? initialNav.annee
        : ANNEES_STRUCTUREES[0]);
    if (!estPassBacActif() && cand !== 2026) return 2026;
    return cand;
  });

  const [sujetId, setSujetId] = useState<string | null>(() => {
    if (!estPassBacActif() && initialNav.sujetId && !peutOuvrirSujetBac(initialNav.sujetId, false)) {
      return '2026-1';
    }
    return initialNav.sujetId ?? null;
  });

  const [filtreFigures, setFiltreFigures] = useState<boolean>(Boolean(initialNav.filtreFigures));
  const [mode, setMode] = useState<'lecture' | 'boussole'>(
    simulationDirecte ? 'boussole' : 'lecture',
  );
  const [modeAutonomie, setModeAutonomie] = useState<'boussole' | 'papier'>(
    initialNav.modeAutonomie === 'papier' ? 'papier' : 'boussole',
  );
  const [etapeBoussoleIdx, setEtapeBoussoleIdx] = useState<number>(0);
  const [exoActif, setExoActif] = useState<number>(
    typeof initialNav.exoNum === 'number'
      ? initialNav.exoNum
      : typeof initialNav.exoActif === 'number'
        ? initialNav.exoActif
        : 1,
  );
  const [selecteurOuvert, setSelecteurOuvert] = useState<boolean>(false);
  const [lancerSimu, setLancerSimu] = useState<boolean>(Boolean(simulationDirecte));
  const [zoomFigure, setZoomFigure] = useState<1 | 1.25 | 1.5>(1);
  const [aideQuestionOuverte, setAideQuestionOuverte] = useState<string | null>(null);
  const [montrerCorrection, setMontrerCorrection] = useState<boolean>(false);
  const [pointsCoches, setPointsCoches] = useState<Record<string, boolean>>(() =>
    chargerCochesRubricBac(),
  );
  const [scoresEpisodes, setScoresEpisodes] = useState(() => chargerScoresEpisodesBac());
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();

  const anneesAffichees = filtreFigures
    ? ANNEES_STRUCTUREES.filter((a) =>
        SUJETS_OFFICIELS.some((s) => s.annee === a && aDesFigures(s.id)),
      )
    : ANNEES_STRUCTUREES;
  const anneeActive = anneesAffichees.includes(annee) ? annee : anneesAffichees[0];
  const deAnnee = SUJETS_OFFICIELS.filter(
    (s) => s.annee === anneeActive && (!filtreFigures || aDesFigures(s.id)),
  );
  const sujet: SujetOfficiel | undefined = deAnnee.find((s) => s.id === sujetId) ?? deAnnee[0];
  const plusieursSessions = new Set(deAnnee.map((s) => s.session)).size > 1;

  useEffect(() => {
    sauverNavSession({
      annee: anneeActive,
      sujetId: sujet?.id ?? null,
      filtreFigures,
      mode,
      modeAutonomie,
      exoActif,
    });
  }, [anneeActive, sujet?.id, filtreFigures, mode, modeAutonomie, exoActif]);

  // إغلاق التصحيح وتصفير التكبير عند تغيير التمرين أو الموضوع
  useEffect(() => {
    setAideQuestionOuverte(null);
    setMontrerCorrection(false);
    setZoomFigure(1);
    setEtapeBoussoleIdx(0);
  }, [sujet?.id, exoActif]);

  const peutEntrainer = Boolean(
    sujet && estEntrainable(sujet.id) && onEvaluerConsigne && onBrouillonConsigne,
  );
  const modeEffectif = peutEntrainer && (mode === 'boussole' || lancerSimu) ? 'boussole' : 'lecture';

  const corrige = sujet ? corrigeDe(sujet.id) : undefined;
  const figures = sujet ? figuresDe(sujet.id) : [];
  const exerciceCourant =
    sujet?.exercices.find((e) => e.numero === exoActif) ?? sujet?.exercices[0];
  const figsExerciceCourant = exerciceCourant
    ? figures.filter((f) => f.cle.includes(`-e${exerciceCourant.numero}-`))
    : [];

  // حفظ نقطة الاستئناف الدقيقة لبطاقة «واصل من حيث توقفت» في شاشة «اليوم»
  useEffect(() => {
    if (!sujet || !exerciceCourant) return;
    sauverRepriseBac({
      sujetId: sujet.id,
      annee: sujet.annee,
      numeroSujet: sujet.numero,
      exoNum: exerciceCourant.numero,
      etapeIdx: etapeBoussoleIdx,
      mode: modeAutonomie,
      theme: exerciceCourant.theme,
      uniteId: exerciceCourant.unites[0] ?? 'u1',
    });
  }, [sujet, exerciceCourant, etapeBoussoleIdx, modeAutonomie]);

  const exerciceCorrige = (numero: number) =>
    corrige?.exercices.find((x) => x.numero === numero);
  const partieCorrigee = (numero: number, i: number): PartieCorrigee | undefined =>
    exerciceCorrige(numero)?.parties[i];

  function activerChronoSimulation() {
    if (!peutLancerSimulation4h30(estPassBacActif())) {
      demanderPassBac('simulation');
      return;
    }
    if (lancerSimu) {
      setLancerSimu(false);
      setMode('lecture');
    } else {
      setLancerSimu(true);
      setMode('boussole');
    }
  }

  const bilanEpisodes = sujet ? calculerBilanEpisodesSujet(sujet, scoresEpisodes) : null;

  function basculerPointRubric(cle: string) {
    setPointsCoches((prev) => {
      const next = { ...prev, [cle]: !prev[cle] };
      if (sujet && exerciceCourant) {
        const exoCorr = exerciceCorrige(exerciceCourant.numero);
        let totalIndicateurs = 0;
        let coches = 0;
        if (exoCorr) {
          exoCorr.parties.forEach((partie, pi) => {
            partie.reponses.forEach((rep, rj) => {
              const baseCle = `${sujet.id}-e${exerciceCourant.numero}-p${pi}-c${rj}`;
              rep.attendu.forEach((_, k) => {
                totalIndicateurs += 1;
                if (next[`${baseCle}-pt-${k}`]) coches += 1;
              });
            });
          });
        }
        const note = calculerNoteEpisode(coches, totalIndicateurs, exerciceCourant.bareme);
        const maj = enregistrerCochesEtScoreEpisode({
          sujetId: sujet.id,
          exercice: exerciceCourant.numero,
          note,
          bareme: exerciceCourant.bareme,
          coches,
          totalIndicateurs,
          toutesCoches: next,
        });
        setScoresEpisodes(maj);
      }
      return next;
    });
  }

  function enregistrerManquesRubricDansErrorLog(
    partieIdx: number,
    consigneIdx: number,
    attendus: string[],
    cleBase: string,
  ) {
    if (!sujet || !exerciceCourant) return;
    const comp: CompetenceONEC =
      exerciceCourant.numero === 1
        ? 'texte'
        : exerciceCourant.numero === 2
          ? 'documents'
          : 'demarche';
    attendus.forEach((item, k) => {
      const ptCle = `${cleBase}-pt-${k}`;
      if (!pointsCoches[ptCle]) {
        enregistrerErreurBoucle({
          id: `bac-rubric:${ptCle}`,
          uniteId: exerciceCourant.unites[0] ?? 'u1',
          competence: comp,
          sourceType: 'bac',
          sourceId: `${sujet.id}:e${exerciceCourant.numero}:p${partieIdx}:c${consigneIdx}`,
          sujetId: sujet.id,
          exoNum: exerciceCourant.numero,
          titre: `نقطة 0.25 ن ضائعة · باك ${nb(sujet.annee)} ت${nb(exerciceCourant.numero)}`,
          detail: item,
          piege: 'تثبيت هذا المؤشّر في ورقة الباك يضمن لك 0.25 ن إضافية.',
        });
      }
    });
  }

  return (
    <div
      dir="rtl"
      data-focus-shell="true"
      data-testid="sujets-officiels-shell"
      className="studio-page fixed inset-0 z-[90] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* 1. الشريط العلوي المدمج 48px: [ → ] · باك 2026 · م1 ▾ · مؤقّت ⏱ */}
      <header
        data-testid="sujets-topbar"
        className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3 backdrop-blur-md sm:px-4"
      >
        <div className="mx-auto flex h-12 max-w-3xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={onFermer}
            data-testid="sujets-exit"
            aria-label="رجوع"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-base font-black text-[var(--studio-ink-muted)] transition hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)] active:scale-[0.96]"
          >
            <span aria-hidden="true">→</span>
          </button>

          {/* زر اختيار الدورة والموضوع */}
          <button
            type="button"
            data-testid="sujets-picker-btn"
            onClick={() => setSelecteurOuvert(true)}
            aria-expanded={selecteurOuvert}
            aria-label="تغيير دورة البكالوريا والموضوع"
            className="flex h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-[var(--studio-border-strong)]"
          >
            <span className="truncate tnum">
              باك {nb(anneeActive)} · م{sujet ? nb(sujet.numero) : '1'}
              {sujet && plusieursSessions ? ` (${sujet.session})` : ''}
              {filtreFigures ? ' · بوثائق' : ''}
            </span>
            <span
              className="studio-chevron shrink-0 opacity-75"
              data-open={selecteurOuvert ? 'true' : 'false'}
              aria-hidden="true"
            />
          </button>

          {/* زر المؤقّت / المحاكاة الرسمية */}
          <button
            type="button"
            data-testid="sujets-timer-btn"
            onClick={activerChronoSimulation}
            aria-pressed={lancerSimu}
            aria-label={`محاكاة ${nb(Math.floor(DUREE_BAC_MIN / 60))} سا ${nb(DUREE_BAC_MIN % 60)} د`}
            title={`المدّة الرسمية: ${nb(Math.floor(DUREE_BAC_MIN / 60))} سا ${nb(DUREE_BAC_MIN % 60)} د`}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-extrabold transition active:scale-[0.96] ${
              lancerSimu
                ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]'
            }`}
          >
            <img
              src={ICONES_STUDIO.timer}
              alt=""
              aria-hidden="true"
              width={18}
              height={18}
              decoding="async"
              className="h-4.5 w-4.5 shrink-0 object-contain"
            />
            <span className="tnum hidden sm:inline">
              {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د
            </span>
          </button>
        </div>
      </header>

      {/* 2. مساحة ورقة الامتحان الصافية */}
      <main className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-10 pt-3.5 sm:px-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {!sujet ? (
            <p className="py-8 text-center text-sm text-[var(--studio-ink-muted)]">
              لا يوجد موضوع مطابق لهذا التصفية.
            </p>
          ) : modeEffectif === 'boussole' && onEvaluerConsigne && onBrouillonConsigne ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--studio-ink-muted)]">
                <span className="tnum font-bold">
                  المدّة الرسمية: {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLancerSimu(false);
                    setMode('lecture');
                  }}
                  className="studio-btn-quiet min-h-[34px] px-3 text-xs"
                >
                  عرض ورقة الموضوع
                </button>
              </div>
              <EntraineurSujet
                sujet={sujet}
                evaluations={maitriseSujets?.[sujet.id] ?? {}}
                brouillons={brouillonsSujets?.[sujet.id] ?? {}}
                onEvaluer={(cle, niveau) => onEvaluerConsigne(sujet.id, cle, niveau)}
                onBrouillon={(cle, texte) => onBrouillonConsigne(sujet.id, cle, texte)}
                onFermer={() => {
                  setMode('lecture');
                  setLancerSimu(false);
                }}
                simulationInitiale={lancerSimu}
                onQuitterSimulation={() => setLancerSimu(false)}
                acces={etat ? accesSujet(etat, sujet.id) : undefined}
                onPasseOutre={onPasseOutreSujet ? () => onPasseOutreSujet(sujet.id) : undefined}
                onOuvrirBriques={
                  onOuvrirBriques && SUJETS_AVEC_BRIQUES.includes(sujet.id)
                    ? () => onOuvrirBriques(sujet.id)
                    : undefined
                }
                etat={etat}
                masquerBoutonFermer
                masquerBoutonSimu
              />
            </div>
          ) : (
            <>
              {/* شريط التمارين الثلاثة النقي: ت1 (5 ن) · ت2 (7 ن) · ت3 (8 ن) */}
              <nav
                aria-label="تمارين الموضوع"
                data-testid="sujets-exo-pills"
                className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-1.5"
              >
                {sujet.exercices.map((ex) => {
                  const actif = exerciceCourant?.numero === ex.numero;
                  const scoreEp =
                    ex.numero === 1
                      ? bilanEpisodes?.ex1
                      : ex.numero === 2
                        ? bilanEpisodes?.ex2
                        : bilanEpisodes?.ex3;
                  return (
                    <button
                      key={ex.numero}
                      type="button"
                      data-testid={`sujets-exo-tab-${ex.numero}`}
                      onClick={() => setExoActif(ex.numero)}
                      aria-current={actif ? 'true' : undefined}
                      className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-black transition active:scale-[0.98] ${
                        actif
                          ? 'bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)] ring-1 ring-emerald-500/40'
                          : 'text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      <span>{NOMS_COURTS_EXOS[ex.numero - 1] ?? `ت${nb(ex.numero)}`}</span>
                      {scoreEp ? (
                        <span className="tnum rounded-md bg-emerald-500/18 px-1.5 py-0.5 text-[10px] font-black text-[var(--studio-emerald)]">
                          <BdiLtr>{`${scoreEp.note}/${nb(ex.bareme)}`}</BdiLtr>
                        </span>
                      ) : (
                        <span className="studio-brass-tag tnum px-1.5 py-0.5 text-[10px]">
                          {nb(ex.bareme)} ن
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* سطر البيانات الرسمية الهادئ + مجموع الحلقات التراكمي على /20 */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tnum">
                    المدّة: {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د
                    {figures.length > 0 ? ` · ${nb(figures.length)} وثائق علمية` : ''}
                  </span>
                  {bilanEpisodes && (
                    <span
                      data-testid="sujet-cumulative-score"
                      className={`tnum inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${
                        bilanEpisodes.episodesFaits > 0
                          ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      <span>مجموع الحلقات:</span>
                      <BdiLtr>{`${bilanEpisodes.totalNote} / ${nb(bilanEpisodes.totalBareme)}`}</BdiLtr>
                      <span className="opacity-70">
                        (<BdiLtr>{`${nb(bilanEpisodes.episodesFaits)}/3`}</BdiLtr>)
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {/* مبدّل الاستقلالية: تعلّم بالبوصلة (مرافق) ↔ ورقة وقلم (حرّ) */}
                  <div
                    role="group"
                    aria-label="نمط حلّ التمرين"
                    data-testid="sujets-autonomy-switch"
                    className="inline-flex rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-0.5 text-[11px] font-extrabold"
                  >
                    <button
                      type="button"
                      data-testid="btn-mode-boussole"
                      aria-pressed={modeAutonomie === 'boussole'}
                      onClick={() => setModeAutonomie('boussole')}
                      className={`min-h-[30px] rounded-lg px-2.5 transition ${
                        modeAutonomie === 'boussole'
                          ? 'bg-[var(--studio-emerald)] text-white'
                          : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      تعلّم بالبوصلة
                    </button>
                    <button
                      type="button"
                      data-testid="btn-mode-papier"
                      aria-pressed={modeAutonomie === 'papier'}
                      onClick={() => setModeAutonomie('papier')}
                      className={`min-h-[30px] rounded-lg px-2.5 transition ${
                        modeAutonomie === 'papier'
                          ? 'bg-[var(--studio-emerald)] text-white'
                          : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      ورقة وقلم
                    </button>
                  </div>
                  {onOuvrirGuide && (
                    <button
                      type="button"
                      onClick={() => onOuvrirGuide(sujet.id)}
                      className="text-[11px] font-extrabold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                    >
                      الموضوع كاملًا
                    </button>
                  )}
                </div>
              </div>

              {/* ورقة التمرين النشط */}
              {exerciceCourant && (
                <article className="studio-card space-y-4 p-4 sm:p-6">
                  <header className="border-b border-[var(--studio-border)] pb-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[var(--studio-emerald)]">
                        {NOMS_EXERCICES[exerciceCourant.numero - 1]}
                      </span>
                      <span className="studio-brass-tag tnum px-2.5 py-0.5 text-[11px]">
                        {nb(exerciceCourant.bareme)} ن
                      </span>
                    </div>
                    <h1 className="font-naskh mt-1.5 text-lg font-black leading-snug text-[var(--studio-ink)] sm:text-xl">
                      <ScientificText text={exerciceCourant.theme} />
                    </h1>
                    <p className="mt-1 text-xs font-medium text-[var(--studio-ink-muted)]">
                      {exerciceCourant.unites.map(titreUnite).join(' · ')}
                    </p>
                  </header>

                  {/* الوثائق العلمية بملء العرض مع تحكّم التكبير */}
                  {figsExerciceCourant.length > 0 && (
                    <section
                      aria-label="الوثائق العلمية للتمرين"
                      className="space-y-3 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3 sm:p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--studio-ink)]">
                          الوثائق العلمية ({nb(figsExerciceCourant.length)})
                        </span>
                        <div
                          className="inline-flex items-center gap-1"
                          role="group"
                          aria-label="تكبير الوثيقة"
                        >
                          {([1, 1.25, 1.5] as const).map((z) => (
                            <button
                              key={z}
                              type="button"
                              onClick={() => setZoomFigure(z)}
                              aria-pressed={zoomFigure === z}
                              className={`tnum min-h-[28px] rounded-lg border px-2 text-[11px] font-extrabold transition ${
                                zoomFigure === z
                                  ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                              }`}
                            >
                              <BdiLtr>{z}×</BdiLtr>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <div
                          className="space-y-3 transition-transform origin-top-right"
                          style={
                            zoomFigure > 1
                              ? { width: `${Math.round(zoomFigure * 100)}%` }
                              : undefined
                          }
                        >
                          {figsExerciceCourant.map((f) => (
                            <FigureSujet key={f.cle} figure={f} />
                          ))}
                        </div>
                      </div>
                    </section>
                  )}

                  {/* محرّك «تعلّم بالبوصلة» ثلاثي البروفيلات (التمرين 1 / 2 / 3) أو وضع «ورقة وقلم» */}
                  {modeAutonomie === 'boussole' ? (
                    <MoteurBoussoleBac
                      sujet={sujet}
                      exercice={exerciceCourant}
                      onPasserPapier={() => {
                        setModeAutonomie('papier');
                        setMontrerCorrection(true);
                      }}
                      onEtapeChange={setEtapeBoussoleIdx}
                    />
                  ) : (
                  <div className="space-y-4">
                    {exerciceCourant.parties.map((p, i) => (
                      <section
                        key={i}
                        className="space-y-3 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 p-3.5 sm:p-4"
                      >
                        {p.titre && (
                          <h2 className="text-xs font-black text-[var(--studio-emerald)]">
                            {p.titre}
                          </h2>
                        )}
                        {p.contexte && (
                          <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)] sm:text-[13px]">
                            <ScientificText text={p.contexte} />
                          </p>
                        )}

                        <ol className="space-y-3">
                          {p.consignes.map((c, j) => {
                            const cle = `${sujet.id}-${exerciceCourant.numero}-${i}-${j}`;
                            const guideOuvert = aideQuestionOuverte === cle;
                            const guide = preparerBoussoleConsigne(c.verbe, c.texte);
                            const rep = montrerCorrection
                              ? partieCorrigee(exerciceCourant.numero, i)?.reponses.find(
                                  (x) => x.consigne === j,
                                )
                              : undefined;

                            return (
                              <li
                                key={j}
                                className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5"
                              >
                                <p className="text-sm font-semibold leading-relaxed text-[var(--studio-ink)] sm:text-[15px]">
                                  <span className="tnum me-2 font-black text-[var(--studio-emerald)]">
                                    {nb(j + 1)}.
                                  </span>
                                  <ConsigneCliquableXRay
                                    texte={c.texte}
                                    verbeFallback={guide.verbePrincipal}
                                    onOuvrirXRay={ouvrirXRay}
                                  />
                                </p>

                                {/* شريحة واحدة مطويّة هادئة: «كيفاش نجاوب؟» */}
                                <div className="mt-2.5 flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    data-testid={`btn-how-to-answer-${j}`}
                                    aria-expanded={guideOuvert}
                                    onClick={() =>
                                      setAideQuestionOuverte(guideOuvert ? null : cle)
                                    }
                                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
                                      guideOuvert
                                        ? 'border-emerald-500/45 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]'
                                    }`}
                                  >
                                    <span>كيفاش نجاوب؟</span>
                                    <span
                                      className="studio-chevron scale-75"
                                      data-open={guideOuvert ? 'true' : 'false'}
                                      aria-hidden="true"
                                    />
                                  </button>

                                  <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                                    {guide.verbePrincipal}
                                  </span>
                                </div>

                                {/* خطة الإجابة المطويّة بسلاسة (Just-in-Time: قالب 3 أسطر + فخّ 0.50 ن) */}
                                <div
                                  className="studio-accordion"
                                  data-open={guideOuvert ? 'true' : 'false'}
                                  aria-hidden={!guideOuvert}
                                >
                                  <div className="studio-accordion-inner">
                                    {(() => {
                                      const sourceConsigne = `${c.verbe ?? ''} ${c.texte ?? ''}`;
                                      const aVerbeSpecifique =
                                        /نص[ًَّا]*\s*علمي|المشكل\s*العلمي|فرضي|صادق|المسعى|مخطّط|مخطط\s*تحصيلي|تركيب|بيّن|بين\b|اشرح|ناقش|وضّح|وضح|أثبت|برهن|باستغلال|فسّر|فسر|علّل|علل|برّر|حلّل|حلل|قارن|صف\b|استخرج/.test(
                                          sourceConsigne,
                                        );
                                      const mouleRapide =
                                        guide.typeTache === 'simple' && !aVerbeSpecifique
                                          ? {
                                              titre: 'المهمّة البسيطة (إجابة مباشرة)',
                                              badge: 'مباشرة',
                                              etapes: [
                                                'أجب بدقّة مباشرةً على المطلوب (صيغة، تسمية، أو تعداد) دون مقدّمة.',
                                                'استعمل المصطلح العلمي والرموز الكيميائية المضبوطة كما في الدرس.',
                                                'تأكّد من عدم نسيان أيّ شطر فرعي في التعليمة (مثل تعداد كلّ المستويات أو الروابط).',
                                              ] as const,
                                              piegeRouge:
                                                'لا تكتب فقرة سردية طويلة؛ المهمّة البسيطة تُنَقّط على الكلمة أو الصيغة الدقيقة.',
                                            }
                                          : trouverMoulePourVerbe(c.verbe, c.texte);
                                      return (
                                        <div
                                          data-testid={`jit-moule-${j}`}
                                          className="mt-3 space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-3 text-xs"
                                        >
                                          <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-extrabold text-[var(--studio-emerald)]">
                                              قالب {mouleRapide.titre}
                                            </p>
                                            <span className="studio-brass-tag px-2 py-0.5 text-[10px]">
                                              {mouleRapide.badge}
                                            </span>
                                          </div>
                                          <ol className="space-y-1 text-[var(--studio-ink)]">
                                            {mouleRapide.etapes.map((etapeMoule, idxMoule) => (
                                              <li key={idxMoule} className="flex items-start gap-1.5">
                                                <span className="tnum font-black text-[var(--studio-emerald)]">
                                                  {nb(idxMoule + 1)}.
                                                </span>
                                                <span className="leading-relaxed">{etapeMoule}</span>
                                              </li>
                                            ))}
                                          </ol>
                                          <p className="border-t border-[var(--studio-border)] pt-2 text-[11px] font-bold text-rose-500 dark:text-rose-300">
                                            الفخّ: {mouleRapide.piegeRouge}
                                          </p>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>

                                {/* شبكة التصحيح الرسمي ONEC بـ 0.25 ن عند فتحها */}
                                {rep && (
                                  <div
                                    data-testid={`onec-rubric-${i}-${j}`}
                                    className="mt-3 rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-brass-border)] pb-2">
                                      <span className="font-black text-[var(--studio-ink)]">
                                        التصحيح الرسمي (شبكة 0.25 ن)
                                      </span>
                                      {rep.points !== undefined && (
                                        <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                                          {rep.points === 0 ? 'ملغى' : `${nb(rep.points)} ن`}
                                        </span>
                                      )}
                                    </div>
                                    <ul className="mt-2 space-y-2">
                                      {rep.attendu.map((itemAttendu, k) => {
                                        const ptCle = `${cle}-pt-${k}`;
                                        const coche = Boolean(pointsCoches[ptCle]);
                                        return (
                                          <li key={k}>
                                            <label className="flex cursor-pointer items-start gap-2.5">
                                              <input
                                                type="checkbox"
                                                checked={coche}
                                                onChange={() => basculerPointRubric(ptCle)}
                                                className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
                                              />
                                              <span
                                                className={`leading-relaxed ${
                                                  coche
                                                    ? 'font-bold text-[var(--studio-ink)]'
                                                    : 'text-[var(--studio-ink)]/90'
                                                }`}
                                              >
                                                <ScientificText text={itemAttendu} />
                                              </span>
                                            </label>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                    <div className="mt-2.5 flex justify-end border-t border-[var(--studio-brass-border)] pt-2">
                                      <button
                                        type="button"
                                        data-testid={`btn-log-missed-rubric-${i}-${j}`}
                                        onClick={() =>
                                          enregistrerManquesRubricDansErrorLog(
                                            i,
                                            j,
                                            rep.attendu,
                                            cle,
                                          )
                                        }
                                        className="rounded-lg border border-[var(--studio-brass-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--studio-ink)] transition hover:border-amber-500/60"
                                      >
                                        سجّل المؤشّرات غير المنجزة للمراجعة (48 سا)
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ol>
                      </section>
                    ))}
                  </div>
                  )}

                  {/* روابط مرجعية هادئة أسفل التمرين */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--studio-border)] pt-3">
                    {situationDeUnite(exerciceCourant.unites[0]) && (
                      <button
                        type="button"
                        onClick={() =>
                          onOuvrirSynthese(situationDeUnite(exerciceCourant.unites[0])!)
                        }
                        className="studio-btn-quiet px-3 text-xs"
                      >
                        التركيب الحرّ لهذه الوحدة
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onOuvrirRecherche(exerciceCourant.theme.split(/[:—(،]/)[0].trim())
                      }
                      className="studio-btn-quiet px-3 text-xs"
                    >
                      مراجعة الدرس المرتبط
                    </button>
                  </div>
                </article>
              )}
            </>
          )}
        </div>
      </main>

      {/* 3. زرّ سفلي مثبّت وحيد: «اعرض التصحيح الرسمي» (في وضع ورقة وقلم) */}
      {sujet && modeEffectif === 'lecture' && modeAutonomie === 'papier' && corrige && (
        <div
          data-testid="sujets-sticky-footer"
          className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="mx-auto max-w-3xl">
            <button
              type="button"
              data-testid="btn-toggle-official-rubric"
              aria-pressed={montrerCorrection}
              onClick={() => setMontrerCorrection((v) => !v)}
              className="studio-cta-primary w-full px-5 text-sm"
            >
              {montrerCorrection
                ? 'إخفاء التصحيح الرسمي'
                : 'اعرض التصحيح الرسمي'}
            </button>
          </div>
        </div>
      )}

      {/* نافذة اختيار الدورة والموضوع */}
      {selecteurOuvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="اختر دورة البكالوريا والموضوع"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
        >
          <div className="studio-card max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-3">
              <div>
                <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  اختر الدورة والموضوع
                </h2>
                <p className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {nb(SUJETS_OFFICIELS.length)} موضوع بكالوريا ({nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–
                  {nb(ANNEES_STRUCTUREES[0])})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                ×
              </button>
            </div>

            <div className="mt-3 space-y-4">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2">
                <span className="text-xs font-extrabold text-[var(--studio-ink)]">
                  المواضيع بوثائق مرسومة فقط
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFiltreFigures((v) => !v);
                    setSujetId(null);
                  }}
                  aria-pressed={filtreFigures}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold ${
                    filtreFigures
                      ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  {filtreFigures ? 'مُفعّل ✓' : 'الكل'}
                </button>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--studio-emerald)]">الدورة</p>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {anneesAffichees.map((a) => {
                    const aFig = SUJETS_OFFICIELS.some(
                      (s) => s.annee === a && aDesFigures(s.id),
                    );
                    const anneeContientGratuit = SUJETS_OFFICIELS.some(
                      (s) => s.annee === a && peutOuvrirSujetBac(s.id, passActif),
                    );
                    const verrouillee = !anneeContientGratuit;
                    const actif = a === anneeActive;
                    return (
                      <button
                        key={a}
                        type="button"
                        data-testid={`sujets-annee-${a}`}
                        onClick={() => {
                          if (verrouillee) {
                            setSelecteurOuvert(false);
                            demanderPassBac('sujets_bac');
                            return;
                          }
                          setAnnee(a);
                          setSujetId(null);
                          setExoActif(1);
                        }}
                        aria-pressed={actif}
                        className={`flex min-h-[40px] flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-xs font-extrabold tnum transition ${
                          actif
                            ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                            : verrouillee
                              ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink-muted)]'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {verrouillee && (
                            <span
                              className="studio-lock-glyph scale-75 text-[var(--studio-brass)]"
                              aria-hidden="true"
                            />
                          )}
                          <span>{nb(a)}</span>
                        </span>
                        {aFig && !verrouillee && (
                          <span className="text-[9.5px] font-bold text-[var(--studio-emerald)]">
                            وثائق
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
                  المواضيع المتاحة في دورة {nb(anneeActive)}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {deAnnee.map((s) => {
                    const estActif = sujet?.id === s.id;
                    const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (verrouille) {
                            setSelecteurOuvert(false);
                            demanderPassBac('sujets_bac');
                            return;
                          }
                          setSujetId(s.id);
                          setExoActif(s.exercices[0]?.numero ?? 1);
                          setSelecteurOuvert(false);
                        }}
                        aria-pressed={estActif}
                        className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                          estActif
                            ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                            : verrouille
                              ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink-muted)]'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {verrouille && (
                            <span
                              className="studio-lock-glyph scale-75 text-[var(--studio-brass)]"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            الموضوع {nb(s.numero)}
                            {plusieursSessions ? ` · ${s.session}` : ''}
                          </span>
                        </span>
                        {aDesFigures(s.id) && !verrouille && (
                          <span className="mt-0.5 text-[10px] font-bold text-[var(--studio-emerald)]">
                            بوثائق علمية
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <XRayConsigneSheet selection={selectionXRay} onFermer={fermerXRay} />
    </div>
  );
}
