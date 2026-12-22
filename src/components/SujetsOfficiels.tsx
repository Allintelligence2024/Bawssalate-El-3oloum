// ┘à┘êÏºÏÂ┘èÏ╣ Ïº┘äÏ¿┘âÏº┘ä┘êÏ▒┘èÏº Ïº┘äÏ▒Ï│┘à┘èÏ® ÔÇö Ï¬Ï»┘ü┘æ┘é ┘çÏºÏ»Ïª Ï¿Ï«ÏÀ┘êÏ® ┘êÏºÏ¡Ï»Ï® ┘ü┘è ┘â┘ä┘æ Ï┤ÏºÏ┤Ï®:
//   ÔÇó Ï┤Ï▒┘èÏÀ Ï╣┘ä┘ê┘è ┘çÏºÏ»Ïª: [ ÔåÆ ] ┬À Ï╣┘å┘êÏº┘å Ïº┘äÏ¬┘àÏ▒┘è┘å ┬À [ Ôï« Ï«┘èÏºÏ▒ÏºÏ¬ ] + Ï┤Ï▒┘èÏÀ Ï¬┘éÏ»┘æ┘à Ï▒┘é┘è┘é
//   ÔÇó Ïº┘äÏ«ÏÀ┘êÏ® 0 (Ïº┘ä┘êÏ½┘è┘éÏ® Ïú┘ê┘æ┘ä┘ïÏº): ┘à┘äÏ«┘æÏÁ ┘à┘å Ï│ÏÀÏ▒┘è┘å + Ïº┘ä┘êÏ½┘è┘éÏ® Ïº┘äÏ╣┘ä┘à┘èÏ® Ïº┘ä┘êÏºÏÏ¡Ï® + Ï▓Ï▒┘æ ÏúÏ«ÏÏ▒ ┘êÏ¡┘èÏ» ┬½┘ü┘ç┘àÏ¬ Ïº┘ä┘êÏ½┘è┘éÏ® ┬À ÏºÏ¿Ï»Ïú Ïº┘äÏ¬┘àÏ▒┘è┘å ÔåÉ┬╗
//   ÔÇó Ïº┘äÏ«ÏÀ┘êÏºÏ¬ 1..3: Ï¿ÏÀÏº┘éÏ® ┘êÏºÏ¡Ï»Ï® ┘åÏ┤ÏÀÏ® ┘ü┘éÏÀ + Ï┤ÏºÏ▒Ï® ┬½­ƒôä Ï╣Ï▒Ï Ïº┘ä┘êÏ½┘è┘éÏ®┬╗ (Ï¬┘üÏ¬Ï¡ ┘åÏº┘üÏ░Ï® Ï¬┘âÏ¿┘èÏ▒ ┘âÏº┘à┘äÏ®) + Ï¬┘ä┘à┘èÏ¡ ┬½­ƒÆí ┘à┘å Ïú┘è┘å ÏúÏ¿Ï»ÏúÏƒ┬╗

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
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirSujetBac,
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
import { getFiguresForExercice } from '../utils/bacFigures';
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
    // Ïº┘äÏ¬Ï«Ï▓┘è┘å Ïº┘ä┘àÏñ┘éÏ¬ Ï║┘èÏ▒ ┘àÏ¬ÏºÏ¡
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
}: Props) {
  useOverlayBackGuard(true, onFermer);
  void maitriseSujets;
  void onPasseOutreSujet;
  void onOuvrirBriques;
  void travaillees;
  void simulationDirecte;

  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const initialNav = lireNavSession();
  const sujetForce = sujetInitialId
    ? SUJETS_OFFICIELS.find((s) => s.id === sujetInitialId)
    : undefined;

  const sujetDemandeInitial = sujetForce?.id ?? initialNav.sujetId ?? null;
  const estDemandeVerrouilleeInitiale = Boolean(
    !estPassBacActif() && sujetDemandeInitial && !peutOuvrirSujetBac(sujetDemandeInitial, false),
  );
  const [sujetVerrouilleDemande, setSujetVerrouilleDemande] = useState<string | null>(() =>
    estDemandeVerrouilleeInitiale ? sujetDemandeInitial : null,
  );

  const [annee, setAnnee] = useState<number>(() => {
    const sujetCible =
      sujetForce ??
      (initialNav.sujetId
        ? SUJETS_OFFICIELS.find((s) => s.id === initialNav.sujetId)
        : undefined);
    const cand =
      sujetCible?.annee ??
      (typeof initialNav.annee === 'number' && ANNEES_STRUCTUREES.includes(initialNav.annee)
        ? initialNav.annee
        : ANNEES_STRUCTUREES[0]);
    if (!estPassBacActif() && cand !== 2026) return 2026;
    return cand;
  });

  const [sujetId, setSujetId] = useState<string | null>(() => {
    const cible = sujetDemandeInitial;
    if (!estPassBacActif() && cible && !peutOuvrirSujetBac(cible, false)) {
      return '2026-1';
    }
    return cible;
  });

  useEffect(() => {
    if (passActif && sujetVerrouilleDemande) {
      const retrouve = SUJETS_OFFICIELS.find((s) => s.id === sujetVerrouilleDemande);
      if (retrouve) {
        setAnnee(retrouve.annee);
        setSujetId(retrouve.id);
      }
      setSujetVerrouilleDemande(null);
    }
  }, [passActif, sujetVerrouilleDemande]);

  const [filtreFigures, setFiltreFigures] = useState<boolean>(Boolean(initialNav.filtreFigures));
  const [modeAutonomie, setModeAutonomie] = useState<'boussole' | 'papier'>(
    initialNav.modeAutonomie === 'papier' ? 'papier' : 'boussole',
  );
  // Ïº┘äÏ«ÏÀ┘êÏ® 0 = Ï╣Ï▒Ï Ïº┘ä┘êÏ½┘è┘éÏ® Ïú┘ê┘æ┘ä┘ïÏº (Ï¿Ï»┘ê┘å ÏúÏ│Ïª┘äÏ®)Ïî Ï½┘à┘æ 1 ÔåÆ 2 ÔåÆ 3 Ï»ÏºÏ«┘ä Ïº┘ä┘àÏ¡Ï▒┘æ┘â Ïº┘ä┘à┘êÏ¼┘æ┘ç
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
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const correctionPapierRef = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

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
      modeAutonomie,
      exoActif,
    });
  }, [anneeActive, sujet?.id, filtreFigures, modeAutonomie, exoActif]);

  // ÏÑÏ╣ÏºÏ»Ï® Ïº┘äÏ¬┘ç┘èÏªÏ® ÏÑ┘ä┘ë Ïº┘äÏ«ÏÀ┘êÏ® 0 (Ïº┘ä┘êÏ½┘è┘éÏ® Ïú┘ê┘æ┘ä┘ïÏº) Ï╣┘åÏ» Ï¬Ï║┘è┘èÏ▒ Ïº┘äÏ¬┘àÏ▒┘è┘å Ïú┘ê Ïº┘ä┘à┘êÏÂ┘êÏ╣
  useEffect(() => {
    setAideQuestionOuverte(null);
    setMontrerCorrectionPapier(false);
    setDeclencheurCorrection(0);
    setDeclencheurRappelCours(0);
    setDocSheetOuvert(false);
    setMenuOptionsOuvert(false);
    setContexteEtendu(false);
    setEtapeGuide(0);
    if (typeof mainScrollRef.current?.scrollTo === 'function') {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [sujet?.id, exoActif]);

  // Ïº┘äÏ╣┘êÏ»Ï® ┘ä┘äÏúÏ╣┘ä┘ë Ï¿┘äÏÀ┘ü Ï╣┘åÏ» Ïº┘äÏº┘åÏ¬┘éÏº┘ä ┘à┘å Ïº┘äÏ«ÏÀ┘êÏ® 0 ÏÑ┘ä┘ë Ïº┘äÏ«ÏÀ┘êÏ® 1..3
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

  // Ï¡┘üÏ© ┘å┘éÏÀÏ® Ïº┘äÏºÏ│Ï¬Ïª┘åÏº┘ü Ïº┘äÏ»┘é┘è┘éÏ® ┘äÏ¿ÏÀÏº┘éÏ® ┬½┘êÏºÏÁ┘ä ┘à┘å Ï¡┘èÏ½ Ï¬┘ê┘é┘üÏ¬┬╗ ┘ü┘è Ï┤ÏºÏ┤Ï® ┬½Ïº┘ä┘è┘ê┘à┬╗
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
          titre: `┘å┘éÏÀÏ® ${formaterNoteQuart(crit.points)} ┘å ÏÏºÏªÏ╣Ï® ┬À Ï¿Ïº┘â ${nb(sujet.annee)} Ï¬${nb(exerciceCourant.numero)}`,
          detail: crit.texte,
          piege: `Ï¬Ï½Ï¿┘èÏ¬ ┘çÏ░Ïº Ïº┘ä┘àÏñÏ┤┘æÏ▒ ┘ü┘è ┘êÏ▒┘éÏ® Ïº┘äÏ¿Ïº┘â ┘èÏÂ┘à┘å ┘ä┘â +${formaterNoteQuart(crit.points)} ┘å ÏÑÏÏº┘ü┘èÏ®.`,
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
      setMontrerCorrectionPapier(true);
      requestAnimationFrame(() => {
        correctionPapierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    : 'Ïº┘äÏ¬┘àÏ▒┘è┘å Ïº┘äÏú┘ê┘ä';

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

  // ┘åÏº┘üÏ░Ï® ┬½Ôï« Ï«┘èÏºÏ▒ÏºÏ¬┬╗ Ïº┘ä┘à┘åÏ¿Ï½┘éÏ® Ï╣Ï¿Ï▒ Ï¿┘êÏºÏ¿Ï® Ï«ÏºÏ▒Ï¼ Ïº┘äÏ│┘èÏº┘é (Ï¬Ï¼┘àÏ╣ ┘â┘ä┘æ Ïº┘äÏúÏ»┘êÏºÏ¬ Ïº┘äÏ½Ïº┘å┘ê┘èÏ® Ï¿┘çÏ»┘êÏí)
  const optionsSheet = menuOptionsOuvert && sujet && (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[105] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ï«┘èÏºÏ▒ÏºÏ¬ Ïº┘äÏ¬┘àÏ▒┘è┘å"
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
              Ï«┘èÏºÏ▒ÏºÏ¬ Ïº┘äÏ¬┘àÏ▒┘è┘å
            </h2>
            <p className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              Ï¿Ïº┘â {nb(anneeActive)} ┬À ┘à{nb(sujet.numero)}
              {bilanEpisodes
                ? ` ┬À ┘àÏ¼┘à┘êÏ╣┘â ${formaterNoteQuart(bilanEpisodes.totalNote)}/${nb(bilanEpisodes.totalBareme)}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOptionsOuvert(false)}
            aria-label="ÏÑÏ║┘äÏº┘é Ïº┘äÏ«┘èÏºÏ▒ÏºÏ¬"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]"
          >
            ├ù
          </button>
        </div>

        {/* Ïº┘äÏ¬Ï¿Ï»┘è┘ä Ï¿┘è┘å Ïº┘äÏ¬┘àÏºÏ▒┘è┘å Ïº┘äÏ½┘äÏºÏ½Ï® (5 ┘å ┬À 7 ┘å ┬À 8 ┘å) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-black text-[var(--studio-emerald)]">ÏºÏ«Ï¬Ï▒ Ïº┘äÏ¬┘àÏ▒┘è┘å</p>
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
                  data-testid={`sujets-exo-tab-${ex.numero}`}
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
                      <BdiLtr>{`${formaterNoteQuart(scoreEp.note)}/${nb(ex.bareme)}`}</BdiLtr> ┘å
                    </span>
                  ) : (
                    <span className="tnum text-[10px] font-bold opacity-80">
                      {nb(ex.bareme)} ┘å ┬À {nb(meta.dureeMin)} د
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ┘éÏºÏª┘àÏ® Ïº┘äÏÑÏ¼Ï▒ÏºÏíÏºÏ¬ Ïº┘äÏ½Ïº┘å┘ê┘èÏ® Ïº┘ä┘à┘åÏ©┘æ┘àÏ® */}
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
            <span>Ï¬Ï║┘è┘èÏ▒ Ïº┘äÏ»┘êÏ▒Ï® ┘êÏº┘ä┘à┘êÏÂ┘êÏ╣</span>
            <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              Ï¿Ïº┘â {nb(anneeActive)} ┬À ┘à{nb(sujet.numero)}
            </span>
          </button>

          <button
            type="button"
            data-testid="btn-menu-rappel-cours"
            onClick={ouvrirRappelCours}
            className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
          >
            <span>Ï¬Ï░┘â┘èÏ▒ Ï¿Ïº┘äÏ»Ï▒Ï│</span>
            <span className="text-[11px] font-bold text-[var(--studio-emerald)]">20 Ï½Ïº</span>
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
            <span>{modeAutonomie === 'boussole' ? 'Ïº┘äÏ¬Ï¿Ï»┘è┘ä ÏÑ┘ä┘ë ┘êÏÏ╣ ┘êÏ▒┘éÏ® ┘ê┘é┘ä┘à' : 'Ïº┘äÏ╣┘êÏ»Ï® ┘ä┘ä┘êÏÏ╣ Ïº┘ä┘à┘êÏ¼┘æ┘ç'}</span>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {modeAutonomie === 'boussole' ? '┘êÏ▒┘éÏ® ┘ê┘é┘ä┘à' : '┘à┘êÏ¼┘æ┘ç'}
            </span>
          </button>

          {corrige && (
            <button
              type="button"
              data-testid="btn-skip-to-correction"
              onClick={sauterVersCorrection}
              className="flex min-h-[46px] w-full items-center justify-between px-3.5 text-right text-xs font-extrabold text-[var(--studio-ink)] hover:bg-[var(--studio-surface-muted)]"
            >
              <span>Ï¬Ï«ÏÀ┘æ ÏÑ┘ä┘ë Ïº┘äÏ¬ÏÁÏ¡┘èÏ¡</span>
              <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">0.25 ┘å</span>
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
              <span>Ïº┘äÏ¬Ï▒┘â┘èÏ¿ Ïº┘äÏ¡Ï▒┘æ ┘ä┘çÏ░┘ç Ïº┘ä┘êÏ¡Ï»Ï®</span>
              <span className="studio-chevron-inline" aria-hidden="true" />
            </button>
          )}

          {exerciceCourant && (
            <button
              type="button"
              onClick={() => {
                setMenuOptionsOuvert(false);
                onOuvrirRecherche(exerciceCourant.theme.split(/[:ÔÇö(Ïî]/)[0].trim());
              }}
              className="flex min-h-[44px] w-full items-center justify-between px-3.5 text-right text-xs font-bold text-[var(--studio-ink-muted)] hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]"
            >
              <span>┘àÏ▒ÏºÏ¼Ï╣Ï® Ïº┘äÏ»Ï▒Ï│ Ïº┘ä┘àÏ▒Ï¬Ï¿ÏÀ</span>
              <span className="studio-chevron-inline" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // ┘åÏº┘üÏ░Ï® Ï¬┘âÏ¿┘èÏ▒ Ïº┘ä┘êÏ½┘è┘éÏ® Ïº┘ä┘âÏº┘à┘äÏ® Ï╣┘åÏ» Ïº┘äÏÏ║ÏÀ Ï╣┘ä┘ë ┬½­ƒôä Ï╣Ï▒Ï Ïº┘ä┘êÏ½┘è┘éÏ®┬╗ ┘ü┘è Ïº┘äÏ«ÏÀ┘êÏºÏ¬ 1..3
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
      className="studio-modal-backdrop fixed inset-0 z-[110] flex flex-col bg-[var(--studio-canvas)]"
      role="dialog"
      aria-modal="true"
      aria-label="Ïº┘ä┘êÏ½┘è┘éÏ® Ïº┘äÏ╣┘ä┘à┘èÏ® ┘ä┘äÏ¬┘àÏ▒┘è┘å"
      dir="rtl"
      data-testid="sujets-doc-zoom-sheet"
    >
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3.5">
        <h2 className="font-naskh truncate text-sm font-black text-[var(--studio-ink)]">
          ┘êÏ½┘è┘éÏ® {nomExercice}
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
          <span>Ï▒Ï¼┘êÏ╣ ┘ä┘äÏ│ÏñÏº┘ä</span>
          <span aria-hidden="true">├ù</span>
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
              Ïº┘äÏ│┘åÏ» Ïº┘ä┘åÏÁ┘æ┘è Ïº┘ä┘âÏº┘à┘ä ┘àÏ╣Ï▒┘êÏ ÏúÏ╣┘äÏº┘ç.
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
      className="studio-page fixed inset-0 z-[90] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* 1. Ïº┘äÏ┤Ï▒┘èÏÀ Ïº┘äÏ╣┘ä┘ê┘è Ïº┘ä┘çÏºÏ»Ïª: [ ÔåÆ ] ┬À Ï╣┘å┘êÏº┘å Ïº┘äÏ¬┘àÏ▒┘è┘å ┬À [ Ôï« Ï«┘èÏºÏ▒ÏºÏ¬ ] + Ï┤Ï▒┘èÏÀ Ï¬┘éÏ»┘æ┘à Ï▒┘é┘è┘é */}
      <header
        data-testid="sujets-topbar"
        className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-12 max-w-3xl items-center justify-between gap-2 px-3 sm:px-4">
          <button
            type="button"
            onClick={onFermer}
            data-testid="sujets-exit"
            aria-label="Ï▒Ï¼┘êÏ╣"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-base font-black text-[var(--studio-ink-muted)] transition hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)] active:scale-[0.96]"
          >
            <span aria-hidden="true">ÔåÆ</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="font-naskh truncate text-sm font-black leading-tight text-[var(--studio-ink)]">
              {nomExercice}
            </p>
            <p className="tnum flex items-center justify-center gap-1.5 truncate text-[10.5px] font-bold text-[var(--studio-ink-muted)]">
              <span>
                Ï¿Ïº┘â {nb(anneeActive)} ┬À ┘à{sujet ? nb(sujet.numero) : '1'}
                {sujet && plusieursSessions ? ` (${sujet.session})` : ''}
              </span>
              {sujet && sujet.annee === 2023 && (
                <span
                  data-testid="sujets-badge-entrainement"
                  className="rounded-md border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[var(--studio-ink)]"
                >
                  ┘å┘à┘êÏ░Ï¼ Ï¬Ï»Ï▒┘èÏ¿┘è Ï¿┘å┘àÏÀ Ïº┘äÏ¿Ïº┘â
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
            aria-label="Ï«┘èÏºÏ▒ÏºÏ¬ Ïº┘äÏ¬┘àÏ▒┘è┘å"
            onClick={() => {
              sonClic();
              setMenuOptionsOuvert(true);
            }}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-xs font-extrabold text-[var(--studio-ink)] whitespace-nowrap transition hover:border-[var(--studio-border-strong)] active:scale-[0.96]"
          >
            <span aria-hidden="true">Ôï«</span>
            <span>Ï«┘èÏºÏ▒ÏºÏ¬</span>
          </button>
        </div>
        </div>

        {/* Ï┤Ï▒┘èÏÀ Ï¬┘éÏ»┘æ┘à Ï▒┘é┘è┘é ┘àÏ¿ÏºÏ┤Ï▒ Ï¬Ï¡Ï¬ Ïº┘äÏ┤Ï▒┘èÏÀ Ïº┘äÏ╣┘ä┘ê┘è */}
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

      {/* Ï┤Ï▒┘èÏÀ Ï½ÏºÏ¿Ï¬ Ï«ÏºÏ▒Ï¼ Ïº┘äÏ¬┘àÏ▒┘èÏ▒ ┘äÏ▓Ï▒┘æ ┬½­ƒôä Ï╣Ï▒Ï Ïº┘ä┘êÏ½┘è┘éÏ®┬╗ ┘è┘à┘åÏ╣ Ïú┘è┘æ Ï¬Ï»ÏºÏ«┘ä ┘àÏ╣ Ï▒ÏúÏ│ Ï│┘ä┘æ┘à 0.25 ┘å */}
      {sujet && exerciceCourant && grille025 && modeAutonomie === 'boussole' && !estEtape0Document && (
        <div className="shrink-0 border-b border-[var(--studio-border)]/70 bg-[var(--studio-canvas)]/95 px-3 py-2 backdrop-blur-md sm:px-4">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
            <button
              type="button"
              data-testid="btn-open-doc-sheet"
              onClick={() => {
                sonClic();
                setDocSheetOuvert(true);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-[var(--studio-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--studio-ink)] shadow-sm transition hover:border-emerald-500 active:scale-[0.98]"
            >
              <span aria-hidden="true">­ƒôä</span>
              <span>Ï╣Ï▒Ï Ïº┘ä┘êÏ½┘è┘éÏ®</span>
            </button>

            <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
              {nb(exerciceCourant.bareme)} ┘å
            </span>
          </div>
        </div>
      )}

      {/* 2. ┘àÏ│ÏºÏ¡Ï® Ïº┘äÏ¬┘àÏ▒┘è┘å Ïº┘ä┘çÏºÏ»ÏªÏ®: Ï«ÏÀ┘êÏ® ┘êÏºÏ¡Ï»Ï® ┘ü┘éÏÀ ┘ü┘è ┘â┘ä┘æ Ï┤ÏºÏ┤Ï® */}
      <main ref={mainScrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 pb-8 pt-3 sm:px-4">
        <div className="mx-auto max-w-2xl space-y-3">
          {sujetVerrouilleDemande && !passActif && (
            <div
              role="status"
              data-testid="sujets-paywall-banner"
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-extrabold text-[var(--studio-ink)]">
                  Ïº┘ä┘à┘êÏÂ┘êÏ╣ <BdiLtr>{sujetVerrouilleDemande}</BdiLtr> ┘èÏ¬ÏÀ┘ä┘æÏ¿ Pass Bac
                </p>
                <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                  Ïº┘ä┘à┘êÏºÏÂ┘èÏ╣ Ïº┘ä┘àÏ¼┘æÏº┘å┘èÏ® Ïº┘ä┘à┘üÏ¬┘êÏ¡Ï® ┘ç┘è Ï»┘êÏ▒Ï¬Ïº 2026 ÔÇö Ï╣Ï▒ÏÂ┘åÏº ┘ä┘â ┘à┘êÏÂ┘êÏ╣ 2026-1 Ï▒┘èÏ½┘àÏº Ï¬┘üÏ╣┘æ┘ä Pass Bac.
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
                  Ï¬┘üÏ╣┘è┘ä Pass Bac
                </button>
                <button
                  type="button"
                  aria-label="ÏÑÏ«┘üÏºÏí Ïº┘äÏ¬┘åÏ¿┘è┘ç"
                  onClick={() => setSujetVerrouilleDemande(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--studio-border)] text-xs font-black text-[var(--studio-ink-muted)]"
                >
                  ├ù
                </button>
              </div>
            </div>
          )}
          {!sujet ? (
            <p className="py-8 text-center text-sm text-[var(--studio-ink-muted)]">
              ┘äÏº ┘è┘êÏ¼Ï» ┘à┘êÏÂ┘êÏ╣ ┘àÏÀÏºÏ¿┘é ┘ä┘çÏ░Ïº Ïº┘äÏ¬ÏÁ┘ü┘èÏ®.
            </p>
          ) : exerciceCourant && grille025 ? (
            modeAutonomie === 'boussole' ? (
              estEtape0Document ? (
                /* ÔòÉÔòÉÔòÉ Ïº┘äÏ«ÏÀ┘êÏ® 0 ÔÇö Ïº┘ä┘êÏ½┘è┘éÏ® Ïú┘ê┘æ┘ä┘ïÏº (ÏÁ┘üÏ▒ ÏúÏ│Ïª┘äÏ® ┘à┘âÏ»┘æÏ│Ï®) ÔòÉÔòÉÔòÉ */
                (() => {
                  const estPiloteEx3 = sujet.id === '2026-1' && exerciceCourant.numero === 3;
                  const titreEtape0 = estPiloteEx3
                    ? '┘àÏ¿┘èÏ» Ïº┘äÏúÏ¬Ï▒ÏºÏ▓┘è┘å (Atz) ┘êÏº┘äÏ¬Ï▒┘â┘èÏ¿ Ïº┘äÏÂ┘êÏª┘è ÔÇö ┘à┘éÏº┘ê┘àÏ® Ïº┘äÏ░Ï▒Ï® ┘êÏº┘äÏ▓┘åÏ¼Ï¿┘è┘ä Ïº┘äÏúÏ▒┘éÏÀ┘è'
                    : exerciceCourant.theme;
                  const contexteEtape0 = estPiloteEx3
                    ? 'Ï│┘åÏ»: ┘àÏ«ÏÀ┘æÏÀ Ï│┘äÏ│┘äÏ® ┘å┘é┘ä Ïº┘äÏÑ┘ä┘âÏ¬Ï▒┘ê┘åÏºÏ¬ ┘ü┘è Ïº┘äÏ¬Ï▒┘â┘èÏ¿ Ïº┘äÏÂ┘êÏª┘è (Ïº┘ä┘àÏ╣Ïº┘ä┘à 1 ÔåÉ 4) ┘ê┘å┘àÏ░Ï¼Ï® Ïº┘äÏ¿Ï▒┘êÏ¬┘è┘å D1. Ïº┘ä┘êÏ½┘è┘éÏ® 1: (Ïú) Ï¼Ï»┘ê┘ä Ï¬Ïú┘ä┘æ┘é Ïº┘ä┘â┘ä┘êÏ▒┘ê┘ü┘è┘ä ┘êÏº┘àÏ¬ÏÁÏºÏÁ COÔéé Ï╣┘åÏ» ┘åÏ¿ÏºÏ¬ Ï┤Ïº┘çÏ» ┘ê┘àÏ╣Ïº┘ä┘ÄÏ¼Ïø (Ï¿) Ïº┘àÏ¬ÏÁÏºÏÁ COÔéé Ï¿Ï╣Ï» Ïº┘äÏúÏ¬Ï▒ÏºÏ▓┘è┘å Ï╣┘åÏ» Ï«┘àÏ│Ï® ┘åÏ¿ÏºÏ¬ÏºÏ¬.'
                    : contextePrincipal;
                  return (
                    <section
                      data-testid="sujets-step0-document"
                      aria-label="Ï¬Ïú┘à┘æ┘ä Ïº┘ä┘êÏ½┘è┘éÏ® ┘éÏ¿┘ä Ïº┘äÏ¿Ï»Ïí"
                      className="space-y-3"
                    >
                      <div className="studio-card space-y-2 p-3.5 sm:p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
                            Ïº┘éÏ▒Ïú Ïº┘ä┘êÏ½┘è┘éÏ® Ï¿┘çÏ»┘êÏí Ïú┘ê┘æ┘ä┘ïÏº
                          </span>
                          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                            {nb(exerciceCourant.bareme)} ┘å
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
                                {contexteEtendu ? 'Ï╣Ï▒Ï Ïú┘é┘ä' : 'Ïº┘éÏ▒Ïú ┘âÏº┘à┘ä Ïº┘äÏ│┘åÏ»'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {figsExerciceCourant.length > 0 && (
                        <div data-testid="sujets-sanad-documents" className="space-y-2.5">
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
                          {figuresBacExo.map((f) => (
                            <FigureBac key={f.id} figure={f} />
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })()
              ) : (
                /* ÔòÉÔòÉÔòÉ Ïº┘äÏ«ÏÀ┘êÏºÏ¬ 1..3 ÔÇö Ï¿ÏÀÏº┘éÏ® Ï«ÏÀ┘êÏ® ┘êÏºÏ¡Ï»Ï® ┘ü┘éÏÀ (Ï▓Ï▒┘æ Ïº┘ä┘êÏ½┘è┘éÏ® Ï½ÏºÏ¿Ï¬ ÏúÏ╣┘ä┘ë Ïº┘äÏ¬┘àÏ▒┘èÏ▒) ÔòÉÔòÉÔòÉ */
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
                </div>
              )
            ) : (
              /* ÔòÉÔòÉÔòÉ ┘êÏÏ╣ ┬½┘êÏ▒┘éÏ® ┘ê┘é┘ä┘à┬╗ (Ï¡Ï▒┘æ + Ï┤Ï¿┘âÏ® 0.25 ┘å) ÔòÉÔòÉÔòÉ */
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
                      {nb(exerciceCourant.bareme)} ┘å
                    </span>
                  </div>
                  {contextePrincipal && (
                    <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                      <ScientificText text={contextePrincipal} />
                    </p>
                  )}
                  {figsExerciceCourant.length > 0 && (
                    <div className="space-y-2">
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
                                <span>┘â┘è┘üÏºÏ┤ ┘åÏ¼Ïº┘êÏ¿Ïƒ</span>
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
                                    /┘åÏÁ[┘æ┘ï┘ÄÏº]*\s*Ï╣┘ä┘à┘è|Ïº┘ä┘àÏ┤┘â┘ä\s*Ïº┘äÏ╣┘ä┘à┘è|┘üÏ▒ÏÂ┘è|ÏÁÏºÏ»┘é|Ïº┘ä┘àÏ│Ï╣┘ë|┘àÏ«ÏÀ┘æÏÀ|┘àÏ«ÏÀÏÀ\s*Ï¬Ï¡ÏÁ┘è┘ä┘è|Ï¬Ï▒┘â┘èÏ¿|Ï¿┘è┘æ┘å|Ï¿┘è┘å\b|ÏºÏ┤Ï▒Ï¡|┘åÏº┘éÏ┤|┘êÏÂ┘æÏ¡|┘êÏÏ¡|ÏúÏ½Ï¿Ï¬|Ï¿Ï▒┘ç┘å|Ï¿ÏºÏ│Ï¬Ï║┘äÏº┘ä|┘üÏ│┘æÏ▒|┘üÏ│Ï▒|Ï╣┘ä┘æ┘ä|Ï╣┘ä┘ä|Ï¿Ï▒┘æÏ▒|Ï¡┘ä┘æ┘ä|Ï¡┘ä┘ä|┘éÏºÏ▒┘å|ÏÁ┘ü\b|ÏºÏ│Ï¬Ï«Ï▒Ï¼/.test(
                                      sourceConsigne,
                                    );
                                  const mouleRapide =
                                    guide.typeTache === 'simple' && !aVerbeSpecifique
                                      ? {
                                          titre: 'ÏÑÏ¼ÏºÏ¿Ï® ┘àÏ¿ÏºÏ┤Ï▒Ï®',
                                          badge: '┘àÏ¿ÏºÏ┤Ï▒Ï®',
                                          etapes: [
                                            'ÏúÏ¼Ï¿ ┘àÏ¿ÏºÏ┤Ï▒Ï® Ï¿Ïº┘ä┘àÏÁÏÀ┘äÏ¡ Ïú┘ê Ïº┘äÏÁ┘èÏ║Ï® Ïº┘äÏ╣┘ä┘à┘èÏ® Ï»┘ê┘å ┘à┘éÏ»┘æ┘àÏ®.',
                                            'Ï¬Ï¡┘é┘æ┘é ┘à┘å Ïº┘äÏ▒┘à┘êÏ▓ ┘êÏº┘ä┘êÏ¡Ï»ÏºÏ¬ ┘â┘àÏº ┘ü┘è Ïº┘äÏ»Ï▒Ï│.',
                                          ] as const,
                                          piegeRouge: '┘äÏº Ï¬┘âÏ¬Ï¿ ┘ü┘éÏ▒Ï® ÏÀ┘ê┘è┘äÏ® ┘ü┘è Ï│ÏñÏº┘ä ┘àÏ¿ÏºÏ┤Ï▒.',
                                        }
                                      : trouverMoulePourVerbe(c.verbe, c.texte);
                                  return (
                                    <div
                                      data-testid={`jit-moule-${j}`}
                                      className="mt-3 space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/70 p-3 text-xs"
                                    >
                                      <p className="font-extrabold text-[var(--studio-emerald)]">
                                        Ô£ô Ïº┘ä┘àÏÀ┘ä┘êÏ¿ ({mouleRapide.titre}):
                                      </p>
                                      <p className="leading-relaxed text-[var(--studio-ink)]">
                                        {mouleRapide.etapes.join(' ┬À ')}
                                      </p>
                                      <p className="border-t border-[var(--studio-border)] pt-2 text-[11px] font-bold text-rose-500 dark:text-rose-300">
                                        ÔÜá´©Å Ï¬Ï¼┘å┘æÏ¿: {mouleRapide.piegeRouge}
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
                  {montrerCorrectionPapier && (
                    <GrilleCorrection025
                      grille={grille025}
                      pointsCoches={pointsCoches}
                      onBasculerCritere={basculerCritere025}
                      onCocherQuestionComplete={cocherQuestionComplete}
                      onEnregistrerManques={enregistrerManquesQuestion}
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

      {/* 3. Ï▓Ï▒┘æ Ï│┘ü┘ä┘è ÏúÏ«ÏÏ▒ ┘êÏ¡┘èÏ» ┘ä┘äÏ«ÏÀ┘êÏ® 0: ┬½┘ü┘ç┘àÏ¬ Ïº┘ä┘êÏ½┘è┘éÏ® ┬À ÏºÏ¿Ï»Ïú Ïº┘äÏ¬┘àÏ▒┘è┘å ÔåÉ┬╗ */}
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
              <span>┘ü┘ç┘àÏ¬ Ïº┘ä┘êÏ½┘è┘éÏ® ┬À ÏºÏ¿Ï»Ïú Ïº┘äÏ¬┘àÏ▒┘è┘å</span>
              <span aria-hidden="true">ÔåÉ</span>
            </button>
          </div>
        </div>
      )}

      {/* Ï▓Ï▒┘æ Ï│┘ü┘ä┘è ┘àÏ½Ï¿┘æÏ¬ ┘ä┘êÏÏ╣ ┬½┘êÏ▒┘éÏ® ┘ê┘é┘ä┘à┬╗ ┘ü┘éÏÀ */}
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
                setMontrerCorrectionPapier((v) => {
                  const next = !v;
                  if (next) {
                    requestAnimationFrame(() => {
                      correctionPapierRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    });
                  }
                  return next;
                });
              }}
              className="studio-cta-primary w-full px-5 text-sm"
            >
              {montrerCorrectionPapier
                ? 'ÏÑÏ«┘üÏºÏí Ïº┘äÏ¬ÏÁÏ¡┘èÏ¡ Ïº┘äÏ▒Ï│┘à┘è'
                : 'ÏºÏ╣Ï▒Ï Ïº┘äÏ¬ÏÁÏ¡┘èÏ¡ Ïº┘äÏ▒Ï│┘à┘è (Ï│┘ä┘æ┘à 0.25 ┘å)'}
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

      {/* ┘åÏº┘üÏ░Ï® ÏºÏ«Ï¬┘èÏºÏ▒ Ïº┘äÏ»┘êÏ▒Ï® ┘êÏº┘ä┘à┘êÏÂ┘êÏ╣ */}
      {selecteurOuvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ÏºÏ«Ï¬Ï▒ Ï»┘êÏ▒Ï® Ïº┘äÏ¿┘âÏº┘ä┘êÏ▒┘èÏº ┘êÏº┘ä┘à┘êÏÂ┘êÏ╣"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
        >
          <div className="studio-card max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-3">
              <div>
                <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  ÏºÏ«Ï¬Ï▒ Ïº┘äÏ»┘êÏ▒Ï® ┘êÏº┘ä┘à┘êÏÂ┘êÏ╣
                </h2>
                <p className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {nb(SUJETS_OFFICIELS.length)} ┘à┘êÏÂ┘êÏ╣ Ï¿┘âÏº┘ä┘êÏ▒┘èÏº (
                  {nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}ÔÇô
                  {nb(ANNEES_STRUCTUREES[0])})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="ÏÑÏ║┘äÏº┘é"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              >
                ├ù
              </button>
            </div>

            <div className="mt-3 space-y-4">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 px-3 py-2">
                <span className="text-xs font-extrabold text-[var(--studio-ink)]">
                  Ïº┘ä┘à┘êÏºÏÂ┘èÏ╣ Ï¿┘êÏ½ÏºÏª┘é ┘àÏ▒Ï│┘ê┘àÏ® ┘ü┘éÏÀ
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
                  {filtreFigures ? '┘à┘Å┘üÏ╣┘æ┘ä Ô£ô' : 'Ïº┘ä┘â┘ä'}
                </button>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--studio-emerald)]">Ïº┘äÏ»┘êÏ▒Ï®</p>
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
                            ┘êÏ½ÏºÏª┘é
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
                  Ïº┘ä┘à┘êÏºÏÂ┘èÏ╣ Ïº┘ä┘àÏ¬ÏºÏ¡Ï® ┘ü┘è Ï»┘êÏ▒Ï® {nb(anneeActive)}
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
                            Ïº┘ä┘à┘êÏÂ┘êÏ╣ {nb(s.numero)}
                            {plusieursSessions ? ` ┬À ${s.session}` : ''}
                          </span>
                        </span>
                        {s.annee === 2023 ? (
                          <span className="mt-0.5 text-[10px] font-bold text-[var(--studio-brass)]">
                            ┘å┘à┘êÏ░Ï¼ Ï¬Ï»Ï▒┘èÏ¿┘è Ï¿┘å┘àÏÀ Ïº┘äÏ¿Ïº┘â
                          </span>
                        ) : (
                          aDesFigures(s.id) && !verrouille && (
                            <span className="mt-0.5 text-[10px] font-bold text-[var(--studio-emerald)]">
                              Ï¿┘êÏ½ÏºÏª┘é Ï╣┘ä┘à┘èÏ®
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
