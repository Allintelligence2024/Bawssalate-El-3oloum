// مواضيع البكالوريا الرسمية — تدفّق هادئ بخطوة واحدة في كلّ شاشة:
//   • شريط علوي هادئ: [ → ] · عنوان التمرين · [ ⋮ خيارات ] + شريط تقدّم رقيق
//   • الخطوة 0 (الوثيقة أوّلًا): ملخّص من سطرين + الوثيقة العلمية الواضحة + زرّ أخضر وحيد «فهمت الوثيقة · ابدأ التمرين ←»
//   • الخطوات 1..3: بطاقة واحدة نشطة فقط + شارة «📄 عرض الوثيقة» (تفتح نافذة تكبير كاملة) + تلميح «💡 من أين أبدأ؟»

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import {
  aDesFiguresPubliees as aDesFigures,
  figuresPublieesDe as figuresDe,
} from '../data/figuresSujetsPublies';
import { corrigePublieDe as corrigeDe } from '../data/corriges/publies';
import {
  ANNEES_PUBLIEES as ANNEES_STRUCTUREES,
  SUJETS_PUBLIES as SUJETS_OFFICIELS,
  calculerBilanEpisodesSujet,
} from '../data/bac/publies';
import {
  EPISODES_BAC_META,
  calculerScoreGrille025,
  construireGrille025Exercice,
  type QuestionGrille025,
} from '../data/bac/microTachesBac';
import { trouverMoulePourVerbe } from '../data/methodologie/methodeExpress';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import { situationDeUnite, type SituationSynthese } from '../data/syntheses';
import type { Etat } from '../types';
import {
  chargerCochesRubricBac,
  chargerScoresEpisodesBac,
  enregistrerCochesEtScoreEpisode,
  enregistrerScoreAutoEpisode,
} from '../utils/bacEpisodes';
import { deriverNiveauMaitrise, formaterNoteQuart } from '../utils/baremeBac';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import { nb } from '../utils/dates';
import type { NiveauMaitrise } from '../utils/entrainement';
import {
  UNITES_MATH_SET,
  chargerFiliere,
  type FiliereBac,
} from '../utils/filiere';
import {
  abonnerPassBac,
  chargerPassBac,
  demanderPassBac,
  estExerciceBacDebloque,
  estSujetBacGratuit,
  peutOuvrirSujetBac,
  type PassBacEtat,
} from '../utils/passBac';
import {
  enregistrerErreurBoucle,
  sauverRepriseBac,
  type CompetenceONEC,
} from '../utils/errorLog';
import type { CibleBoussole } from '../utils/invitationMoustakchif';
import { sonClic } from '../utils/son';
import { BdiLtr, ScientificText } from './BdiLtr';
import GrilleCorrection025 from './bac/GrilleCorrection025';
import MoteurBoussoleBac from './bac/MoteurBoussoleBac';
import FigureSujet from './FigureSujet';
import FigureBac from './bac/FigureBac';
import PinnedFigureBar, { type PinnedFigureItem } from './bac/PinnedFigureBar';
import { getFiguresForExercice } from '../utils/bacFigures';
import {
  buildMicroReflexesForExercice,
  loadBacAutoNotes,
  recordUncheckedCriteriaToErrorSrs,
  saveBacAutoNote,
  shortUnitLabel,
} from '../utils/bacPaperBridge';
import {
  ConsigneCliquableXRay,
  XRayConsigneSheet,
  useXRayConsigneSheet,
} from './methodologie/XRayConsigneSheet';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import GpsCopieSheet from './methodologie/GpsCopieSheet';

const CLE_NAV_SESSION = 'kunz_sujets_nav_v1';

interface EtatNavSujets {
  annee: number;
  sujetId: string | null;
  filtreFigures: boolean;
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
  sujetInitialId?: string;
  exerciceInitial?: number;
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
  onReparerCibleBoussole?: (cible: CibleBoussole) => void;
  onTravailEffectue?: () => void;
  filiere?: FiliereBac;
  passEtat?: PassBacEtat;
}

export default function SujetsOfficiels({
  onOuvrirSynthese,
  onOuvrirRecherche,
  onFermer,
  sujetInitialId,
  exerciceInitial,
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
  onReparerCibleBoussole,
  onTravailEffectue,
  filiere: filiereProp,
  passEtat: passEtatProp,
}: Props) {
  void maitriseSujets;
  void onPasseOutreSujet;
  void onOuvrirBriques;
  void travaillees;
  void simulationDirecte;

  const filiereActive: FiliereBac = filiereProp ?? chargerFiliere();
  const estMath = filiereActive === 'math';
  const [passEtatLocal, setPassEtatLocal] = useState<PassBacEtat>(() => passEtatProp ?? chargerPassBac());
  useEffect(() => {
    if (passEtatProp) setPassEtatLocal(passEtatProp);
  }, [passEtatProp]);
  useEffect(() => abonnerPassBac((e) => setPassEtatLocal(e)), []);
  const passEtatEffectif = passEtatProp ?? passEtatLocal;
  const passActif = passEtatEffectif.actif;

  // Filtrage strict par filière : en Mathélème, ne conserver que les exercices 100% dans [u1, u2, u4]
  const sujetsFiltres = useMemo<SujetOfficiel[]>(() => {
    if (!estMath) return [...SUJETS_OFFICIELS];
    return SUJETS_OFFICIELS.map((s) => ({
      ...s,
      exercices: s.exercices.filter(
        (e) => e.unites.length > 0 && e.unites.every((uid) => UNITES_MATH_SET.has(uid)),
      ),
    })).filter((s) => s.exercices.length > 0);
  }, [estMath]);
  const anneesFiltrees = useMemo<number[]>(
    () => ANNEES_STRUCTUREES.filter((a) => sujetsFiltres.some((s) => s.annee === a)),
    [sujetsFiltres],
  );

  const initialNav = lireNavSession();
  const sujetForce = sujetInitialId
    ? sujetsFiltres.find((s) => s.id === sujetInitialId)
    : undefined;

  const sujetDemandeInitial = sujetForce?.id ?? initialNav.sujetId ?? null;
  const estDemandeVerrouilleeInitiale = Boolean(
    !passActif && sujetDemandeInitial && !peutOuvrirSujetBac(sujetDemandeInitial, false),
  );
  const [sujetVerrouilleDemande, setSujetVerrouilleDemande] = useState<string | null>(() =>
    estDemandeVerrouilleeInitiale ? sujetDemandeInitial : null,
  );

  const [annee, setAnnee] = useState<number>(() => {
    const sujetCible =
      sujetForce ??
      (initialNav.sujetId
        ? sujetsFiltres.find((s) => s.id === initialNav.sujetId)
        : undefined);
    const cand =
      sujetCible?.annee ??
      (typeof initialNav.annee === 'number' && anneesFiltrees.includes(initialNav.annee)
        ? initialNav.annee
        : (anneesFiltrees[0] ?? ANNEES_STRUCTUREES[0]));
    if (!passActif && cand !== 2026) return 2026;
    return cand;
  });

  const [sujetId, setSujetId] = useState<string | null>(() => {
    const cible = sujetDemandeInitial;
    if (!passActif && cible && !peutOuvrirSujetBac(cible, false)) {
      return '2026-1';
    }
    return cible;
  });

  // ترتيب LIFO: إغلاق الموضوع المفتوح أوّلًا عند زرّ الرجوع المادّي في Android، ثمّ إغلاق الشاشة عند الضغط الثاني.
  useOverlayBackGuard(true, onFermer);
  useOverlayBackGuard(sujetId !== null, () => setSujetId(null));

  useEffect(() => {
    if (passActif && sujetVerrouilleDemande) {
      const retrouve = sujetsFiltres.find((s) => s.id === sujetVerrouilleDemande);
      if (retrouve) {
        setAnnee(retrouve.annee);
        setSujetId(retrouve.id);
      }
      setSujetVerrouilleDemande(null);
    }
  }, [passActif, sujetVerrouilleDemande, sujetsFiltres]);

  const [filtreFigures, setFiltreFigures] = useState<boolean>(Boolean(initialNav.filtreFigures));
  const [modeAutonomie, setModeAutonomie] = useState<'boussole' | 'papier'>(
    initialNav.modeAutonomie === 'papier' ? 'papier' : 'boussole',
  );
  // الخطوة 0 = عرض الوثيقة أوّلًا (بدون أسئلة)، ثمّ 1 → 2 → 3 داخل المحرّك الموجّه
  const [etapeGuide, setEtapeGuide] = useState<number>(0);
  const [exoActif, setExoActif] = useState<number>(() => {
    if (typeof exerciceInitial === 'number' && [1, 2, 3].includes(exerciceInitial)) {
      return exerciceInitial;
    }
    if (typeof initialNav.exoNum === 'number') return initialNav.exoNum;
    if (typeof initialNav.exoActif === 'number') return initialNav.exoActif;
    return 1;
  });

  const [menuOptionsOuvert, setMenuOptionsOuvert] = useState<boolean>(false);
  const [selecteurOuvert, setSelecteurOuvert] = useState<boolean>(false);
  const [docSheetOuvert, setDocSheetOuvert] = useState<boolean>(false);
  const [outilsMethodoOuverts, setOutilsMethodoOuverts] = useState(false);
  const [gpsOuvert, setGpsOuvert] = useState(false);
  const [carnetOuvert, setCarnetOuvert] = useState(false);
  const [contexteEtendu, setContexteEtendu] = useState<boolean>(false);
  const [aideQuestionOuverte, setAideQuestionOuverte] = useState<string | null>(null);
  const [montrerCorrectionPapier, setMontrerCorrectionPapier] = useState<boolean>(false);
  const [declencheurCorrection, setDeclencheurCorrection] = useState<number>(0);
  const [declencheurRappelCours, setDeclencheurRappelCours] = useState<number>(0);
  const [brouillonsLocaux, setBrouillonsLocaux] = useState<Record<string, string>>({});
  const [pointsCoches, setPointsCoches] = useState<Record<string, boolean>>(() =>
    chargerCochesRubricBac(),
  );
  const pointsCochesRef = useRef<Record<string, boolean>>(pointsCoches);
  pointsCochesRef.current = pointsCoches;
  const [scoresEpisodes, setScoresEpisodes] = useState(() => chargerScoresEpisodesBac());
  const [autoNotes, setAutoNotes] = useState(() => loadBacAutoNotes());
  const [figureEpinglee, setFigureEpinglee] = useState<boolean>(false);
  const [engagementPapier, setEngagementPapier] = useState<'brouillon' | 'mental' | null>(null);
  const [reflexesCoches, setReflexesCoches] = useState<Record<string, boolean>>({});
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const correctionPapierRef = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  const anneesAffichees = filtreFigures
    ? anneesFiltrees.filter((a) =>
        sujetsFiltres.some((s) => s.annee === a && aDesFigures(s.id)),
      )
    : anneesFiltrees;
  const anneeActive = anneesAffichees.includes(annee) ? annee : (anneesAffichees[0] ?? 2026);
  const deAnnee = sujetsFiltres.filter(
    (s) => s.annee === anneeActive && (!filtreFigures || aDesFigures(s.id)),
  );
  const sujet: SujetOfficiel | undefined = deAnnee.find((s) => s.id === sujetId) ?? deAnnee[0];
  void estExerciceBacDebloque;
  void passEtatEffectif;
  const plusieursSessions = new Set(deAnnee.map((s) => s.session)).size > 1;

  useEffect(() => {
    sauverNavSession({
      annee: anneeActive,
      sujetId: sujet?.id ?? null,
      filtreFigures,
      modeAutonomie,
      exoActif,
    });
  }, [anneeActive, sujet?.id, filtreFigures, modeAutonomie, exoActif]);

  // إعادة التهيئة إلى الخطوة 0 (الوثيقة أوّلًا) عند تغيير التمرين أو الموضوع
  useEffect(() => {
    setAideQuestionOuverte(null);
    setMontrerCorrectionPapier(false);
    setDeclencheurCorrection(0);
    setDeclencheurRappelCours(0);
    setDocSheetOuvert(false);
    setMenuOptionsOuvert(false);
    setContexteEtendu(false);
    setEtapeGuide(0);
    setEngagementPapier(null);
    setReflexesCoches({});
    if (typeof mainScrollRef.current?.scrollTo === 'function') {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [sujet?.id, exoActif]);

  // العودة للأعلى بلطف عند الانتقال من الخطوة 0 إلى الخطوة 1..3
  useEffect(() => {
    if (typeof mainScrollRef.current?.scrollTo === 'function') {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etapeGuide]);

  const corrige = sujet ? corrigeDe(sujet.id) : undefined;
  const figures = sujet ? figuresDe(sujet.id) : [];
  const exerciceCourant =
    sujet?.exercices.find((e) => e.numero === exoActif) ?? sujet?.exercices[0];
  const figsExerciceCourant = exerciceCourant
    ? figures.filter((f) => f.cle.includes(`-e${exerciceCourant.numero}-`))
    : [];
  const figuresBacExo = (() => {
    if (!sujet || !exerciceCourant) return [];
    try {
      const filiere = (typeof localStorage !== 'undefined' && localStorage.getItem('bac_filiere_v1') === 'm') ? 'm' : 'se';
      return getFiguresForExercice(
        filiere as 'se' | 'm',
        sujet.annee,
        sujet.numero as 1 | 2,
        exerciceCourant.numero as 1 | 2 | 3,
      );
    } catch {
      return [];
    }
  })();

  const contextePrincipal = exerciceCourant?.parties.find(
    (p) => p.contexte && p.contexte.trim().length > 0,
  )?.contexte;

  const grille025 = useMemo(
    () =>
      sujet && exerciceCourant
        ? construireGrille025Exercice(sujet, exerciceCourant)
        : null,
    [sujet, exerciceCourant],
  );

  // حفظ نقطة الاستئناف الدقيقة لبطاقة «واصل من حيث توقفت» في شاشة «اليوم»
  useEffect(() => {
    if (!sujet || !exerciceCourant) return;
    sauverRepriseBac({
      sujetId: sujet.id,
      annee: sujet.annee,
      numeroSujet: sujet.numero,
      exoNum: exerciceCourant.numero,
      etapeIdx: etapeGuide,
      mode: modeAutonomie,
      theme: exerciceCourant.theme,
      uniteId: exerciceCourant.unites[0] ?? 'u1',
    });
  }, [sujet, exerciceCourant, etapeGuide, modeAutonomie]);

  const bilanEpisodes = sujet ? calculerBilanEpisodesSujet(sujet, scoresEpisodes) : null;

  const pinnedItems: PinnedFigureItem[] = useMemo(() => {
    const out: PinnedFigureItem[] = [];
    for (const f of figuresBacExo) {
      out.push({ kind: 'webp', id: f.id, labelAr: f.labelAr, data: f });
    }
    for (const f of figsExerciceCourant) {
      out.push({ kind: 'svg', id: f.cle, labelAr: f.titre, data: f });
    }
    return out;
  }, [figuresBacExo, figsExerciceCourant]);

  const microReflexes = useMemo(
    () => (exerciceCourant ? buildMicroReflexesForExercice(exerciceCourant) : []),
    [exerciceCourant],
  );

  function sauvegarderEvaluationPapier(): number {
    if (!sujet || !exerciceCourant || !grille025) return 0;
    const score = calculerScoreGrille025(grille025, pointsCochesRef.current);
    saveBacAutoNote({
      sujetId: sujet.id,
      exoNum: exerciceCourant.numero,
      note: score.noteObtenue,
      bareme: score.bareme,
      coches: score.coches,
      total: score.totalCriteres,
    });
    setAutoNotes(loadBacAutoNotes());
    const added = recordUncheckedCriteriaToErrorSrs({
      sujetId: sujet.id,
      annee: sujet.annee,
      exoNum: exerciceCourant.numero,
      unitId: exerciceCourant.unites[0] ?? 'u1',
      grille: grille025,
      pointsCoches: pointsCochesRef.current,
    });
    if (onEvaluerConsigne) {
      for (const sec of grille025.sections) {
        for (const q of sec.questions) {
          const qs = score.parQuestion[q.cle];
          if (qs && qs.coches > 0) {
            onEvaluerConsigne(
              sujet.id,
              `e${exerciceCourant.numero}-p${q.partieIndex}-c${q.consigneIndex}`,
              deriverNiveauMaitrise(qs.obtenu, qs.max),
            );
          }
        }
      }
    }
    onTravailEffectue?.();
    return added;
  }

  function persisterCochesEtNote(nextCoches: Record<string, boolean>) {
    if (!sujet || !exerciceCourant || !grille025) return;
    const score = calculerScoreGrille025(grille025, nextCoches);
    const maj = enregistrerCochesEtScoreEpisode({
      sujetId: sujet.id,
      exercice: exerciceCourant.numero,
      note: score.noteObtenue,
      bareme: score.bareme,
      coches: score.coches,
      totalIndicateurs: score.totalCriteres,
      toutesCoches: nextCoches,
    });
    setScoresEpisodes(maj);
    if (score.coches > 0) onTravailEffectue?.();

    if (onEvaluerConsigne) {
      for (const sec of grille025.sections) {
        for (const q of sec.questions) {
          const qs = score.parQuestion[q.cle];
          if (qs && qs.coches > 0) {
            onEvaluerConsigne(
              sujet.id,
              `e${exerciceCourant.numero}-p${q.partieIndex}-c${q.consigneIndex}`,
              deriverNiveauMaitrise(qs.obtenu, qs.max),
            );
          }
        }
      }
    }
  }

  function enregistrerScoreAuto(payload: {
    noteObtenue: number;
    bareme: number;
    plein: number;
    totalCriteres: number;
    parQuestion: Record<string, { obtenu: number; max: number }>;
  }) {
    if (!sujet || !exerciceCourant || !grille025) return;
    const maj = enregistrerScoreAutoEpisode({
      sujetId: sujet.id,
      exercice: exerciceCourant.numero,
      note: payload.noteObtenue,
      bareme: payload.bareme,
      plein: payload.plein,
      totalIndicateurs: payload.totalCriteres,
    });
    setScoresEpisodes(maj);
    onTravailEffectue?.();
    if (onEvaluerConsigne) {
      for (const sec of grille025.sections) {
        for (const q of sec.questions) {
          const qs = payload.parQuestion[q.cle];
          if (qs && qs.obtenu > 0) {
            onEvaluerConsigne(
              sujet.id,
              `e${exerciceCourant.numero}-p${q.partieIndex}-c${q.consigneIndex}`,
              deriverNiveauMaitrise(qs.obtenu, qs.max),
            );
          }
        }
      }
    }
  }

  function basculerCritere025(critereId: string) {
    const next = {
      ...pointsCochesRef.current,
      [critereId]: !pointsCochesRef.current[critereId],
    };
    pointsCochesRef.current = next;
    setPointsCoches(next);
    persisterCochesEtNote(next);
  }

  function cocherQuestionComplete(question: QuestionGrille025, toutCocher: boolean) {
    const next = { ...pointsCochesRef.current };
    question.criteres.forEach((crit, idx) => {
      next[crit.id] = toutCocher;
      if (!toutCocher) {
        delete next[`${question.cle}-pt-${idx}`];
      }
    });
    pointsCochesRef.current = next;
    setPointsCoches(next);
    persisterCochesEtNote(next);
  }

  function enregistrerManquesQuestion(question: QuestionGrille025) {
    if (!sujet || !exerciceCourant) return;
    const comp: CompetenceONEC =
      exerciceCourant.numero === 1
        ? 'texte'
        : exerciceCourant.numero === 2
          ? 'documents'
          : 'demarche';
    question.criteres.forEach((crit, idx) => {
      const legacyCle = `${question.cle}-pt-${idx}`;
      if (!pointsCoches[crit.id] && !pointsCoches[legacyCle]) {
        enregistrerErreurBoucle({
          id: `bac-rubric:${crit.id}`,
          uniteId: exerciceCourant.unites[0] ?? 'u1',
          competence: comp,
          sourceType: 'bac',
          sourceId: `${sujet.id}:e${exerciceCourant.numero}:p${question.partieIndex}:c${question.consigneIndex}`,
          sujetId: sujet.id,
          exoNum: exerciceCourant.numero,
          titre: `نقطة ${formaterNoteQuart(crit.points)} ن ضائعة · باك ${nb(sujet.annee)} ت${nb(exerciceCourant.numero)}`,
          detail: crit.texte,
          piege: `تثبيت هذا المؤشّر في ورقة الباك يضمن لك +${formaterNoteQuart(crit.points)} ن إضافية.`,
        });
      }
    });
  }

  function sauterVersCorrection() {
    sonClic();
    setMenuOptionsOuvert(false);
    if (modeAutonomie === 'boussole') {
      setEtapeGuide(3);
      setDeclencheurCorrection((n) => n + 1);
    } else {
      // Papier: le verrou anti-illusion reste prioritaire — on défile vers le panneau d'engagement sans révéler le corrigé
      setMontrerCorrectionPapier(false);
      requestAnimationFrame(() => {
        if (typeof correctionPapierRef.current?.scrollIntoView === 'function') {
          correctionPapierRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  function ouvrirRappelCours() {
    sonClic();
    setMenuOptionsOuvert(false);
    setModeAutonomie('boussole');
    if (etapeGuide === 0) setEtapeGuide(1);
    setDeclencheurRappelCours((n) => n + 1);
  }

  const cleBrouillonExo =
    sujet && exerciceCourant ? `${sujet.id}-e${exerciceCourant.numero}` : '';
  const brouillonCourant =
    (sujet && cleBrouillonExo && brouillonsSujets?.[sujet.id]?.[cleBrouillonExo]) ??
    brouillonsLocaux[cleBrouillonExo] ??
    '';

  function majBrouillonExo(texte: string) {
    if (!cleBrouillonExo) return;
    setBrouillonsLocaux((prev) => ({ ...prev, [cleBrouillonExo]: texte }));
    if (sujet && onBrouillonConsigne) {
      onBrouillonConsigne(sujet.id, cleBrouillonExo, texte);
    }
  }

  const nomExercice = exerciceCourant
    ? EPISODES_BAC_META[exerciceCourant.numero].nom
    : 'التمرين الأول';

  const progressionPct =
    modeAutonomie === 'papier'
      ? montrerCorrectionPapier
        ? 100
        : 50
      : etapeGuide <= 0
        ? 20
        : etapeGuide === 1
          ? 45
          : etapeGuide === 2
            ? 75
            : 100;

  const estEtape0Document = modeAutonomie === 'boussole' && etapeGuide === 0;

  // نافذة «⋮ خيارات» المنبثقة عبر بوابة خارج السياق (تجمع كلّ الأدوات الثانوية بهدوء)
  const optionsSheet = menuOptionsOuvert && sujet && (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[105] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="خيارات التمرين"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMenuOptionsOuvert(false);
      }}
    >
      <div
        data-testid="sujets-options-sheet"
        className="studio-card max-h-[84dvh] w-full max-w-md space-y-3.5 overflow-y-auto rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-3">
          <div>
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
              خيارات التمرين
            </h2>
            <p className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              باك {nb(anneeActive)} · م{nb(sujet.numero)}
              {bilanEpisodes
                ? ` · مجموعك ${formaterNoteQuart(bilanEpisodes.totalNote)}/${nb(bilanEpisodes.totalBareme)}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOptionsOuvert(false)}
            aria-label="إغلاق الخيارات"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]"
          >
            ×
          </button>
        </div>

        {/* التبديل بين التمارين الثلاثة (5 ن · 7 ن · 8 ن) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-black text-[var(--studio-emerald)]">اختر التمرين</p>
          <div
            data-testid="sujets-exo-pills"
            className="grid grid-cols-3 gap-1.5"
          >
            {sujet.exercices.map((ex) => {
              const actif = exerciceCourant?.numero === ex.numero;
              const meta = EPISODES_BAC_META[ex.numero];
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
                  data-testid={`sujets-options-exo-tab-${ex.numero}`}
                  onClick={() => {
                    sonClic();
                    setExoActif(ex.numero);
                    setMenuOptionsOuvert(false);
                  }}
                  aria-current={actif ? 'true' : undefined}
                  className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1.5 py-1 text-center transition ${
                    actif
                      ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <span className="text-[11px] font-black">{meta.nom}</span>
                  {scoreEp ? (
                    <span className="tnum text-[10px] font-black text-[var(--studio-emerald)]">
                      <BdiLtr>{`${formaterNoteQuart(scoreEp.note)}/${nb(ex.bareme)}`}</BdiLtr> ن
                    </span>
                  ) : (
                    <span className="tnum text-[10px] font-bold opacity-80">
                      {nb(ex.bareme)} ن
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* قائمة الإجراءات الثانوية المنظّمة */}
        <div className="divide-y divide-[var(--studio-border)] overflow-hidden rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35">
          <button
            type="button"
            data-testid="sujets-picker-btn"
            onClick={() => {
              sonClic();
              setMenuOptionsOuvert(false);
              setSelecteurOuvert(true);
            }}
            className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
          >
            <span>تغيير الدورة والموضوع</span>
            <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              باك {nb(anneeActive)} · م{nb(sujet.numero)}
            </span>
          </button>

          <button
            type="button"
            data-testid="btn-menu-rappel-cours"
            onClick={ouvrirRappelCours}
            className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
          >
            <span>تذكير بالدرس</span>
            <span className="text-[11px] font-bold text-[var(--studio-emerald)]">20 ثا</span>
          </button>

          <button
            type="button"
            data-testid={modeAutonomie === 'boussole' ? 'btn-mode-papier' : 'btn-mode-boussole'}
            onClick={() => {
              sonClic();
              setModeAutonomie((m) => (m === 'boussole' ? 'papier' : 'boussole'));
              setMenuOptionsOuvert(false);
            }}
            className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
          >
            <span>{modeAutonomie === 'boussole' ? 'التبديل إلى وضع ورقة وقلم' : 'العودة للوضع الموجّه'}</span>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {modeAutonomie === 'boussole' ? 'ورقة وقلم' : 'موجّه'}
            </span>
          </button>

          {corrige && (
            <button
              type="button"
              data-testid="btn-skip-to-correction"
              onClick={sauterVersCorrection}
              className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
            >
              <span>تخطّ إلى التصحيح</span>
              <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">0.25 ن</span>
            </button>
          )}

          {onOuvrirGuide && (
            <button
              type="button"
              data-testid="btn-menu-full-subject"
              onClick={() => {
                sonClic();
                setMenuOptionsOuvert(false);
                onOuvrirGuide(sujet.id);
              }}
              className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
            >
              <span>الموضوع كاملًا</span>
              <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
          )}

          {exerciceCourant && situationDeUnite(exerciceCourant.unites[0]) && (
            <button
              type="button"
              onClick={() => {
                setMenuOptionsOuvert(false);
                onOuvrirSynthese(situationDeUnite(exerciceCourant.unites[0])!);
              }}
              className="flex min-h-[44px] w-full items-center justify-between px-3.5 text-right text-xs font-bold text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]"
            >
              <span>التركيب الحرّ لهذه الوحدة</span>
              <span className="studio-chevron-inline" aria-hidden="true" />
            </button>
          )}

          {exerciceCourant && (
            <button
              type="button"
              onClick={() => {
                setMenuOptionsOuvert(false);
                onOuvrirRecherche(exerciceCourant.theme.split(/[:—(،]/)[0].trim());
              }}
              className="flex min-h-[44px] w-full items-center justify-between px-3.5 text-right text-xs font-bold text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]"
            >
              <span>مراجعة الدرس المرتبط</span>
              <span className="studio-chevron-inline" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // نافذة تكبير الوثيقة الكاملة عند الضغط على «📄 عرض الوثيقة» في الخطوات 1..3
  const outilsMethodoSheet = outilsMethodoOuverts && (
    <div className="studio-modal-backdrop fixed inset-0 z-[106] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="أدوات المنهجية" dir="rtl" data-testid="sujets-outils-methodo-sheet" onClick={(e) => { if (e.target === e.currentTarget) setOutilsMethodoOuverts(false); }}>
      <div className="studio-card w-full max-w-md space-y-3 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
          <p className="text-sm font-black text-[var(--studio-ink)]">أدوات المنهجية</p>
          <button type="button" onClick={() => setOutilsMethodoOuverts(false)} aria-label="إغلاق" className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]">×</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" data-testid="sujets-outils-gps-btn" onClick={() => { sonClic(); setOutilsMethodoOuverts(false); setGpsOuvert(true); }} className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold">بوصلة الورقة</button>
          <button type="button" data-testid="sujets-outils-carnet-btn" onClick={() => { sonClic(); setOutilsMethodoOuverts(false); setCarnetOuvert(true); }} className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold">قاموس الأفعال</button>
        </div>
      </div>
    </div>
  );

  const docZoomSheet = docSheetOuvert && exerciceCourant && (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[var(--z-challenge)] flex flex-col bg-[var(--studio-canvas)]"
      role="dialog"
      aria-modal="true"
      aria-label="الوثيقة العلمية للتمرين"
      dir="rtl"
      data-testid="sujets-doc-zoom-sheet"
    >
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5">
        <h2 className="font-naskh truncate text-sm font-black text-[var(--studio-ink)]">
          وثيقة {nomExercice}
        </h2>
        <button
          type="button"
          data-testid="btn-close-doc-sheet"
          onClick={() => {
            sonClic();
            setDocSheetOuvert(false);
          }}
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)]"
        >
          <span>رجوع للسؤال</span>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-4">
        <div className="mx-auto max-w-2xl space-y-3">
          {contextePrincipal && (
            <p className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs leading-relaxed text-[var(--studio-ink)] sm:text-[13px]">
              <ScientificText text={contextePrincipal} />
            </p>
          )}
          {figsExerciceCourant.length > 0 ? (
            <div className="space-y-3">
              {figsExerciceCourant.map((f) => (
                <FigureSujet key={f.cle} figure={f} />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-xs font-semibold text-[var(--studio-ink-muted)]">
              السند النصّي الكامل معروض أعلاه.
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      dir="rtl"
      data-focus-shell="true"
      data-testid="sujets-officiels-shell"
      className="studio-page fixed inset-0 z-[var(--z-overlay)] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* 1. الشريط العلوي الهادئ: [ → ] · عنوان التمرين · [ ⋮ خيارات ] + شريط تقدّم رقيق */}
      <header
        data-testid="sujets-topbar"
        className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-12 max-w-3xl items-center justify-between gap-2 px-3 sm:px-4">
          <button
            type="button"
            onClick={onFermer}
            data-testid="sujets-exit"
            aria-label="رجوع"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-base font-black text-[var(--studio-ink-muted)] transition hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)] active:scale-[0.96]"
          >
            <span aria-hidden="true">→</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="font-naskh truncate text-sm font-black leading-tight text-[var(--studio-ink)]">
              {nomExercice}
            </p>
            <p className="tnum flex items-center justify-center gap-1.5 truncate text-[10.5px] font-bold text-[var(--studio-ink-muted)]">
              <span>
                باك {nb(anneeActive)} · م{sujet ? nb(sujet.numero) : '1'}
                {sujet && plusieursSessions ? ` (${sujet.session})` : ''}
              </span>
              {sujet && sujet.annee === 2023 && (
                <span
                  data-testid="sujets-badge-entrainement"
                  className="rounded-md border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[var(--studio-ink)]"
                >
                  نموذج تدريبي بنمط الباك
                </span>
              )}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-testid="btn-sujets-outils-methodo"
              aria-expanded={outilsMethodoOuverts}
              aria-label="أدوات المنهجية"
              onClick={() => { sonClic(); setOutilsMethodoOuverts((v) => !v); }}
              className="inline-flex min-h-[40px] shrink-0 items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 text-[11px] font-extrabold text-[var(--studio-ink)] whitespace-nowrap transition hover:border-[var(--studio-border-strong)] active:scale-[0.96]"
            >
              أدوات المنهجية
            </button>
          <button
            type="button"
            data-testid="btn-sujets-options"
            aria-expanded={menuOptionsOuvert}
            aria-label="خيارات التمرين"
            onClick={() => {
              sonClic();
              setMenuOptionsOuvert(true);
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-xs font-extrabold text-[var(--studio-ink)] whitespace-nowrap transition hover:border-[var(--studio-border-strong)] active:scale-[0.96]"
          >
            <span aria-hidden="true">⋮</span>
            <span>خيارات</span>
          </button>
        </div>
        </div>

        {/* شريط تقدّم رقيق مباشر تحت الشريط العلوي */}
        <div
          data-testid="sujets-progress-bar"
          role="progressbar"
          aria-valuenow={progressionPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 w-full bg-[var(--studio-surface-muted)]"
        >
          <div
            className="h-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${progressionPct}%` }}
          />
        </div>
      </header>

      {/* شريط مهام التمارين الثلاثة ظاهر مباشرة في الأعلى (دون فتح قائمة خيارات) */}
      {sujet && (
        <nav
          data-testid="sujets-missions-bar"
          aria-label="اختيار التمرين"
          className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-2.5 py-1.5 backdrop-blur-md sm:px-4"
        >
          <div className="mx-auto grid max-w-2xl grid-cols-3 gap-1.5">
            {sujet.exercices.map((ex) => {
              const actif = exerciceCourant?.numero === ex.numero;
              const autoNote = autoNotes[`${sujet.id}:${ex.numero}`];
              const scoreEp =
                ex.numero === 1
                  ? bilanEpisodes?.ex1
                  : ex.numero === 2
                    ? bilanEpisodes?.ex2
                    : bilanEpisodes?.ex3;
              const noteAff = autoNote
                ? `${formaterNoteQuart(autoNote.note)}/${nb(autoNote.bareme)}`
                : scoreEp
                  ? `${formaterNoteQuart(scoreEp.note)}/${nb(ex.bareme)}`
                  : null;
              const uLabel = shortUnitLabel(ex.unites[0]);

              return (
                <button
                  key={ex.numero}
                  type="button"
                  data-testid={`sujets-exo-tab-${ex.numero}`}
                  aria-current={actif ? 'true' : undefined}
                  onClick={() => {
                    sonClic();
                    setExoActif(ex.numero);
                  }}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-center transition active:scale-[0.98] ${
                    actif
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-700 dark:text-white'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/65 text-[var(--studio-ink)] hover:border-emerald-600/50'
                  }`}
                >
                  <span className="tnum text-[11px] font-black leading-tight whitespace-nowrap">
                    التمرين {nb(ex.numero)} · {nb(ex.bareme)} ن
                  </span>
                  <span
                    className={`tnum mt-0.5 max-w-full truncate text-[9.5px] font-bold leading-tight ${
                      actif ? 'text-white/95' : noteAff ? 'text-emerald-800 dark:text-emerald-300' : 'text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {noteAff ? <BdiLtr>{noteAff}</BdiLtr> : uLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* مبدّل وضع التدريب ظاهر مباشرة تحت شريط التمارين (تدريب موجّه | ورقة وقلم) */}
      {sujet && exerciceCourant && (
        <div
          data-testid="bac-mode-switcher"
          role="group"
          aria-label="وضع التدريب"
          className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-canvas)]/95 px-2.5 py-1.5 backdrop-blur-md sm:px-4"
        >
          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-1">
            <button
              type="button"
              data-testid="bac-mode-boussole-btn"
              aria-pressed={modeAutonomie === 'boussole'}
              onClick={() => {
                if (modeAutonomie === 'boussole') return;
                sonClic();
                setModeAutonomie('boussole');
              }}
              className={`flex min-h-[42px] flex-col items-center justify-center rounded-lg px-2 py-1 text-center transition active:scale-[0.98] ${
                modeAutonomie === 'boussole'
                  ? 'border border-emerald-600/50 bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm dark:border-emerald-400/50 dark:bg-emerald-950/60'
                  : 'border border-transparent text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              <span className="text-[11.5px] font-black leading-tight">تدريب موجّه</span>
              <span className="mt-0.5 text-[9.5px] font-bold leading-tight opacity-80">
                لفهم الخطوات
              </span>
            </button>
            <button
              type="button"
              data-testid="bac-mode-papier-btn"
              aria-pressed={modeAutonomie === 'papier'}
              onClick={() => {
                if (modeAutonomie === 'papier') return;
                sonClic();
                setModeAutonomie('papier');
              }}
              className={`flex min-h-[42px] flex-col items-center justify-center rounded-lg px-2 py-1 text-center transition active:scale-[0.98] ${
                modeAutonomie === 'papier'
                  ? 'border border-emerald-600/50 bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm dark:border-emerald-400/50 dark:bg-emerald-950/60'
                  : 'border border-transparent text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
              }`}
            >
              <span className="text-[11.5px] font-black leading-tight">ورقة وقلم</span>
              <span className="mt-0.5 text-[9.5px] font-bold leading-tight opacity-80">
                نمط الباك الحقيقي
              </span>
            </button>
          </div>
        </div>
      )}

      {/* شريط ثابت خارج التمرير لزرّ «📄 عرض الوثيقة» يمنع أيّ تداخل مع رأس سلّم 0.25 ن */}
      {sujet && exerciceCourant && grille025 && modeAutonomie === 'boussole' && !estEtape0Document && (
        <div className="shrink-0 border-b border-[var(--studio-border)]/70 bg-[var(--studio-canvas)]/95 px-3 py-2 backdrop-blur-md sm:px-4">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="btn-open-doc-sheet"
                onClick={() => {
                  sonClic();
                  setDocSheetOuvert(true);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-[var(--studio-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--studio-ink)] shadow-sm transition hover:border-emerald-500 active:scale-[0.98]"
              >
                <span aria-hidden="true">📄</span>
                <span>عرض الوثيقة</span>
              </button>
              {pinnedItems.length > 0 && !figureEpinglee && (
                <button
                  type="button"
                  data-testid="btn-pin-figure"
                  aria-pressed={figureEpinglee}
                  onClick={() => {
                    sonClic();
                    setFigureEpinglee(true);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 text-[11px] font-extrabold text-[var(--studio-ink)] transition hover:border-emerald-600/50"
                >
                  <span aria-hidden="true">📌</span>
                  <span>ثبّت الوثيقة</span>
                </button>
              )}
            </div>

            <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {nb(exerciceCourant.bareme)} ن
            </span>
          </div>
        </div>
      )}

      {/* 2. مساحة التمرين الهادئة: خطوة واحدة فقط في كلّ شاشة */}
      <main ref={mainScrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 pb-8 pt-3 sm:px-4">
        <div className="mx-auto max-w-2xl space-y-3">
          {figureEpinglee && pinnedItems.length > 0 && (
            <PinnedFigureBar
              items={pinnedItems}
              onUnpin={() => setFigureEpinglee(false)}
              onOpenZoom={() => setDocSheetOuvert(true)}
            />
          )}
          {sujetVerrouilleDemande && !passActif && (
            <div
              role="status"
              data-testid="sujets-paywall-banner"
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-extrabold text-[var(--studio-ink)]">
                  الموضوع <BdiLtr>{sujetVerrouilleDemande}</BdiLtr> يتطلّب Pass Bac
                </p>
                <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                  الموضوع المجاني المفتوح للتجربة هو بكالوريا 2026 — الموضوع 1 (مع شبكة التنقيط 0.25). عرضناه لك ريثما تفعّل Pass Bac.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  data-testid="btn-banner-pass-bac"
                  onClick={() => {
                    sonClic();
                    demanderPassBac('sujets_bac');
                  }}
                  className="rounded-xl bg-[var(--studio-emerald)] px-3 py-1.5 text-[11px] font-extrabold text-white transition active:scale-[0.97]"
                >
                  تفعيل Pass Bac
                </button>
                <button
                  type="button"
                  aria-label="إخفاء التنبيه"
                  onClick={() => setSujetVerrouilleDemande(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--studio-border)] text-xs font-black text-[var(--studio-ink-muted)]"
                >
                  ×
                </button>
              </div>
            </div>
          )}
          {!sujet ? (
            <p className="py-8 text-center text-sm text-[var(--studio-ink-muted)]">
              لا يوجد موضوع مطابق لهذا التصفية.
            </p>
          ) : exerciceCourant && grille025 ? (
            modeAutonomie === 'boussole' ? (
              estEtape0Document ? (
                /* ═══ الخطوة 0 — الوثيقة أوّلًا (صفر أسئلة مكدّسة) ═══ */
                (() => {
                  const estPiloteEx3 = sujet.id === '2026-1' && exerciceCourant.numero === 3;
                  const titreEtape0 = estPiloteEx3
                    ? 'مبيد الأترازين (Atz) والتركيب الضوئي — مقاومة الذرة والزنجبيل الأرقطي'
                    : exerciceCourant.theme;
                  const contexteEtape0 = estPiloteEx3
                    ? 'سند: مخطّط سلسلة نقل الإلكترونات في التركيب الضوئي (المعالم 1 ← 4) ونمذجة البروتين D1. الوثيقة 1: (أ) جدول تألّق الكلوروفيل وامتصاص CO₂ عند نبات شاهد ومعالَج؛ (ب) امتصاص CO₂ بعد الأترازين عند خمسة نباتات.'
                    : contextePrincipal;
                  return (
                    <section
                      data-testid="sujets-step0-document"
                      aria-label="تأمّل الوثيقة قبل البدء"
                      className="space-y-3"
                    >
                      <div className="studio-card space-y-2 p-3.5 sm:p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
                            اقرأ الوثيقة بهدوء أوّلًا
                          </span>
                          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                            {nb(exerciceCourant.bareme)} ن
                          </span>
                        </div>

                        <h1 className="font-naskh text-sm font-black leading-snug text-[var(--studio-ink)] sm:text-base">
                          <ScientificText text={titreEtape0} />
                        </h1>

                        {contexteEtape0 && (
                          <div>
                            <p
                              className={`text-xs leading-relaxed text-[var(--studio-ink-muted)] ${
                                !contexteEtendu ? 'line-clamp-2' : ''
                              }`}
                            >
                              <ScientificText text={contexteEtape0} />
                            </p>
                            {contexteEtape0.length > 105 && (
                              <button
                                type="button"
                                onClick={() => setContexteEtendu((v) => !v)}
                                className="mt-1 text-[11px] font-extrabold text-[var(--studio-emerald)]"
                              >
                                {contexteEtendu ? 'عرض أقل' : 'اقرأ كامل السند'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {figsExerciceCourant.length > 0 && (
                        <div data-testid="sujets-sanad-documents" className="space-y-2.5">
                          {!figureEpinglee && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                data-testid="btn-pin-figure"
                                aria-pressed={false}
                                onClick={() => {
                                  sonClic();
                                  setFigureEpinglee(true);
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-[var(--studio-surface)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-emerald-600"
                              >
                                <span aria-hidden="true">📌</span>
                                <span>ثبّت الوثيقة</span>
                              </button>
                            </div>
                          )}
                          {figsExerciceCourant.map((f) => (
                            <FigureSujet key={f.cle} figure={f} compact />
                          ))}
                          {figuresBacExo.map((f) => (
                            <FigureBac key={f.id} figure={f} />
                          ))}
                        </div>
                      )}
                      {figsExerciceCourant.length === 0 && figuresBacExo.length > 0 && (
                        <div data-testid="sujets-sanad-documents" className="space-y-2.5">
                          {!figureEpinglee && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                data-testid="btn-pin-figure"
                                aria-pressed={false}
                                onClick={() => {
                                  sonClic();
                                  setFigureEpinglee(true);
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-[var(--studio-surface)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-emerald-600"
                              >
                                <span aria-hidden="true">📌</span>
                                <span>ثبّت الوثيقة</span>
                              </button>
                            </div>
                          )}
                          {figuresBacExo.map((f) => (
                            <FigureBac key={f.id} figure={f} />
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })()
              ) : (
                /* ═══ الخطوات 1..3 — بطاقة خطوة واحدة فقط (زرّ الوثيقة ثابت أعلى التمرير) ═══ */
                <div className="space-y-3">
                  <MoteurBoussoleBac
                    sujet={sujet}
                    exercice={exerciceCourant}
                    grille025={grille025}
                    pointsCoches={pointsCoches}
                    onBasculerCritere={basculerCritere025}
                    onCocherQuestionComplete={cocherQuestionComplete}
                    onEnregistrerManques={enregistrerManquesQuestion}
                    onScoreAutoChange={enregistrerScoreAuto}
                    brouillon={brouillonCourant}
                    onBrouillon={majBrouillonExo}
                    declencheurCorrection={declencheurCorrection}
                    declencheurRappelCours={declencheurRappelCours}
                    onPasserPapier={() => {
                      setModeAutonomie('papier');
                      setMontrerCorrectionPapier(true);
                    }}
                    onEtapeChange={(etape) => setEtapeGuide(etape)}
                    nomEpisode={EPISODES_BAC_META[exerciceCourant.numero].nom}
                    onExerciceSuivant={
                      exerciceCourant.numero < 3
                        ? () => setExoActif(exerciceCourant.numero + 1)
                        : undefined
                    }
                    onTerminerAujourdhui={onFermer}
                    onReparerCibleBoussole={onReparerCibleBoussole}
                    etat={etat}
                  />
                  {etapeGuide === 3 && (
                    <aside
                      data-testid="boussole-to-papier-bridge"
                      className="flex flex-col gap-2.5 rounded-2xl border border-emerald-600/35 bg-[var(--studio-emerald-soft)]/50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
                        فهمت الخطوات؟ جرّب نفس التمرين الآن في وضع «ورقة وقلم» لتثبيت الصياغة الحقيقية للباك.
                      </p>
                      <button
                        type="button"
                        data-testid="btn-transfer-to-papier"
                        onClick={() => {
                          sonClic();
                          setModeAutonomie('papier');
                        }}
                        className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl border border-emerald-700 bg-emerald-700 px-3.5 text-xs font-extrabold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                      >
                        جرّب في وضع ورقة وقلم
                      </button>
                    </aside>
                  )}
                </div>
              )
            ) : (
              /* ═══ وضع «ورقة وقلم» (حرّ + شبكة 0.25 ن) ═══ */
              <div className="space-y-4">
                <section
                  data-testid="sujets-sanad-documents"
                  className="studio-card space-y-2.5 p-3.5 sm:p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h1 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                      <ScientificText text={exerciceCourant.theme} />
                    </h1>
                    <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[10.5px]">
                      {nb(exerciceCourant.bareme)} ن
                    </span>
                  </div>
                  {contextePrincipal && (
                    <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                      <ScientificText text={contextePrincipal} />
                    </p>
                  )}
                  {figsExerciceCourant.length > 0 && (
                    <div className="space-y-2">
                      {pinnedItems.length > 0 && !figureEpinglee && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            data-testid="btn-pin-figure"
                            aria-pressed={false}
                            onClick={() => {
                              sonClic();
                              setFigureEpinglee(true);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-emerald-600"
                          >
                            <span aria-hidden="true">📌</span>
                            <span>ثبّت الوثيقة</span>
                          </button>
                        </div>
                      )}
                      {figsExerciceCourant.map((f) => (
                        <FigureSujet key={f.cle} figure={f} compact />
                      ))}
                      {figuresBacExo.map((f) => (
                        <FigureBac key={f.id} figure={f} />
                      ))}
                    </div>
                  )}
                  {figsExerciceCourant.length === 0 && figuresBacExo.length > 0 && (
                    <div className="space-y-2">
                      {!figureEpinglee && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            data-testid="btn-pin-figure"
                            aria-pressed={false}
                            onClick={() => {
                              sonClic();
                              setFigureEpinglee(true);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-[var(--studio-surface-muted)] px-3 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-emerald-600"
                          >
                            <span aria-hidden="true">📌</span>
                            <span>ثبّت الوثيقة</span>
                          </button>
                        </div>
                      )}
                      {figuresBacExo.map((f) => (
                        <FigureBac key={f.id} figure={f} />
                      ))}
                    </div>
                  )}
                </section>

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
                    {p.contexte && p.contexte !== contextePrincipal && (
                      <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)] sm:text-[13px]">
                        <ScientificText text={p.contexte} />
                      </p>
                    )}

                    <ol className="space-y-3">
                      {p.consignes.map((c, j) => {
                        const cle = `${sujet.id}-${exerciceCourant.numero}-${i}-${j}`;
                        const guideOuvert = aideQuestionOuverte === cle;
                        const guide = preparerBoussoleConsigne(c.verbe, c.texte);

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

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                data-testid={`btn-how-to-answer-${j}`}
                                aria-expanded={guideOuvert}
                                onClick={() =>
                                  setAideQuestionOuverte(guideOuvert ? null : cle)
                                }
                                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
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
                                          titre: 'إجابة مباشرة',
                                          badge: 'مباشرة',
                                          etapes: [
                                            'أجب مباشرة بالمصطلح أو الصيغة العلمية دون مقدّمة.',
                                            'تحقّق من الرموز والوحدات كما في الدرس.',
                                          ] as const,
                                          piegeRouge: 'لا تكتب فقرة طويلة في سؤال مباشر.',
                                        }
                                      : trouverMoulePourVerbe(c.verbe, c.texte);
                                  return (
                                    <div
                                      data-testid={`jit-moule-${j}`}
                                      className="mt-3 space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-3 text-xs"
                                    >
                                      <p className="font-extrabold text-[var(--studio-emerald)]">
                                        ✓ المطلوب ({mouleRapide.titre}):
                                      </p>
                                      <p className="leading-relaxed text-[var(--studio-ink)]">
                                        {mouleRapide.etapes.join(' · ')}
                                      </p>
                                      <p className="border-t border-[var(--studio-border)] pt-2 text-[11px] font-bold text-rose-500 dark:text-rose-300">
                                        ⚠️ تجنّب: {mouleRapide.piegeRouge}
                                      </p>
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                ))}

                <div ref={correctionPapierRef}>
                  {corrige && !montrerCorrectionPapier && (
                    <section
                      data-testid="papier-engagement-lock"
                      aria-label="تأكيد المحاولة قبل كشف التصحيح"
                      className="studio-card space-y-3 p-4"
                    >
                      <div>
                        <p className="text-[11px] font-black text-emerald-800 dark:text-emerald-300">
                          قفل ضد الوهم (15 ثا · دون كتابة)
                        </p>
                        <h2 className="font-naskh mt-0.5 text-sm font-black text-[var(--studio-ink)]">
                          كيف حاولتَ هذا التمرين قبل رؤية التصحيح؟
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          data-testid="btn-engage-brouillon"
                          aria-pressed={engagementPapier === 'brouillon'}
                          onClick={() => {
                            sonClic();
                            setEngagementPapier('brouillon');
                          }}
                          className={`min-h-[44px] rounded-xl border px-2.5 text-xs font-extrabold transition ${
                            engagementPapier === 'brouillon'
                              ? 'border-emerald-700 bg-emerald-700 text-white'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 text-[var(--studio-ink)]'
                          }`}
                        >
                          أجبتُ في مسوّدتي
                        </button>
                        <button
                          type="button"
                          data-testid="btn-engage-mental"
                          aria-pressed={engagementPapier === 'mental'}
                          onClick={() => {
                            sonClic();
                            setEngagementPapier('mental');
                          }}
                          className={`min-h-[44px] rounded-xl border px-2.5 text-xs font-extrabold transition ${
                            engagementPapier === 'mental'
                              ? 'border-emerald-700 bg-emerald-700 text-white'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 text-[var(--studio-ink)]'
                          }`}
                        >
                          فكّرتُ في الجواب ذهنيًا
                        </button>
                      </div>

                      {microReflexes.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                            تحقّق سريع من منعكسات الورقة (اختياري):
                          </p>
                          {microReflexes.map((rx) => {
                            const checked = Boolean(reflexesCoches[rx.id]);
                            return (
                              <button
                                key={rx.id}
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                data-testid={`papier-reflex-${rx.id}`}
                                onClick={() => {
                                  sonClic();
                                  setReflexesCoches((prev) => ({ ...prev, [rx.id]: !prev[rx.id] }));
                                }}
                                className={`flex min-h-[40px] w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs font-semibold transition ${
                                  checked
                                    ? 'border-emerald-600/60 bg-emerald-500/12 text-[var(--studio-ink)]'
                                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-black ${
                                    checked
                                      ? 'border-emerald-700 bg-emerald-700 text-white'
                                      : 'border-[var(--studio-border-strong)] text-transparent'
                                  }`}
                                >
                                  ✓
                                </span>
                                <span>{rx.labelAr}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="btn-unlock-rubric-after-engage"
                        disabled={!engagementPapier}
                        onClick={() => {
                          sonClic();
                          setMontrerCorrectionPapier(true);
                          requestAnimationFrame(() => {
                            if (typeof correctionPapierRef.current?.scrollIntoView === 'function') {
                              correctionPapierRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                          });
                        }}
                        className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
                      >
                        <span>اكشف شبكة التصحيح (0.25 ن)</span>
                        <span aria-hidden="true">←</span>
                      </button>

                      <div className="text-center">
                        <button
                          type="button"
                          data-testid="btn-stuck-unlock-rubric"
                          onClick={() => {
                            sonClic();
                            setMontrerCorrectionPapier(true);
                            requestAnimationFrame(() => {
                              if (typeof correctionPapierRef.current?.scrollIntoView === 'function') {
                                correctionPapierRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }
                            });
                          }}
                          className="text-[11px] font-bold text-[var(--studio-ink-muted)] underline underline-offset-4 hover:text-[var(--studio-ink)]"
                        >
                          أنا عالق — أظهر المنهجية
                        </button>
                      </div>
                    </section>
                  )}

                  {montrerCorrectionPapier && (
                    <GrilleCorrection025
                      grille={grille025}
                      pointsCoches={pointsCoches}
                      onBasculerCritere={basculerCritere025}
                      onCocherQuestionComplete={cocherQuestionComplete}
                      onEnregistrerManques={enregistrerManquesQuestion}
                      onSaveEvaluation={sauvegarderEvaluationPapier}
                      variante="papier"
                      nomEpisode={EPISODES_BAC_META[exerciceCourant.numero].nom}
                      onExerciceSuivant={
                        exerciceCourant.numero < 3
                          ? () => setExoActif(exerciceCourant.numero + 1)
                          : undefined
                      }
                      onTerminerAujourdhui={onFermer}
                    />
                  )}
                </div>
              </div>
            )
          ) : null}
        </div>
      </main>

      {/* 3. زرّ سفلي أخضر وحيد للخطوة 0: «فهمت الوثيقة · ابدأ التمرين ←» */}
      {sujet && estEtape0Document && (
        <div
          data-testid="sujets-step0-footer"
          className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              data-testid="btn-start-from-doc"
              onClick={() => {
                sonClic();
                setEtapeGuide(1);
              }}
              className="studio-cta-primary w-full px-5 text-sm"
            >
              <span>فهمت الوثيقة · ابدأ التمرين</span>
              <span aria-hidden="true">←</span>
            </button>
          </div>
        </div>
      )}

      {/* زرّ سفلي مثبّت لوضع «ورقة وقلم» فقط (يمرّ عبر قفل ضد الوهم قبل الكشف) */}
      {sujet && modeAutonomie === 'papier' && corrige && (
        <div
          data-testid="sujets-sticky-footer"
          className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              data-testid="btn-toggle-official-rubric"
              aria-pressed={montrerCorrectionPapier}
              onClick={() => {
                sonClic();
                if (montrerCorrectionPapier) {
                  setMontrerCorrectionPapier(false);
                } else {
                  requestAnimationFrame(() => {
                    if (typeof correctionPapierRef.current?.scrollIntoView === 'function') {
                      correctionPapierRef.current.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }
                  });
                }
              }}
              className="studio-cta-primary w-full px-5 text-sm"
            >
              {montrerCorrectionPapier
                ? 'إخفاء التصحيح الرسمي'
                : 'الانتقال لتأكيد المحاولة والتصحيح (0.25 ن)'}
            </button>
          </div>
        </div>
      )}

      {outilsMethodoSheet && (typeof document !== 'undefined' ? createPortal(outilsMethodoSheet, document.body) : outilsMethodoSheet)}

      {optionsSheet &&
        (typeof document !== 'undefined'
          ? createPortal(optionsSheet, document.body)
          : optionsSheet)}

      {docZoomSheet &&
        (typeof document !== 'undefined'
          ? createPortal(docZoomSheet, document.body)
          : docZoomSheet)}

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
                  {nb(SUJETS_OFFICIELS.length)} موضوع بكالوريا (
                  {nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–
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
                    const estGratuit = estSujetBacGratuit(s.id);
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
                        {estGratuit ? (
                          <span className="mt-1 rounded-full border border-emerald-500/35 bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--studio-emerald)]">
                            مجاني · جرّب شبكة التنقيط 0.25
                          </span>
                        ) : verrouille ? (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--studio-brass)]">
                            <span aria-hidden="true">🔒</span>
                            <span><BdiLtr>Pass Bac</BdiLtr></span>
                          </span>
                        ) : s.annee === 2023 ? (
                          <span className="mt-0.5 text-[10px] font-bold text-[var(--studio-brass)]">
                            نموذج تدريبي بنمط الباك
                          </span>
                        ) : (
                          aDesFigures(s.id) && (
                            <span className="mt-0.5 text-[10px] font-bold text-[var(--studio-emerald)]">
                              بوثائق علمية
                            </span>
                          )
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

      <GpsCopieSheet ouvert={gpsOuvert} onFermer={() => setGpsOuvert(false)} />
      <CarnetPocheMethodo ouvert={carnetOuvert} onFermer={() => setCarnetOuvert(false)} />
      <XRayConsigneSheet selection={selectionXRay} onFermer={fermerXRay} />
    </div>
  );
}
