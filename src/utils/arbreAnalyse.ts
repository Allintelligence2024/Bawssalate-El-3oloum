// محرّك «شجرة تحليل أدائك» لشاشة «أنا» — يجمع نتائج الدروس، التدريبات، الكفاءات الثماني،
// الامتحانات التجريبية، دروع الانتظام، وسجلّ الأخطاء في بنية شجرية واضحة وسهلة الفهم.

import {
  calculerProgressionAcademie,
  calculerStatsMethodoUnifiees,
  chargerMethodoV3,
  type StatsMethodoUnifiees,
} from './methodoStore';
import { CHEMIN, DOMAINES, UNITES } from '../data/programme';
import type { Etat } from '../types';
import { chargerScoresEpisodesBac } from './bacEpisodes';
import { niveauConfiance } from './bridge';
import { COMPETENCES } from './bridgeAdapter';
import { dateBacEffective } from '../config/annee';
import { ajouterJours, aujourdhui, differenceJours } from './dates';
import { assemblerEtatEleve, type EtatEleve } from './etatEleve';
import { itemsFaits } from './moteur';
import {
  LIBELLE_COMPETENCE,
  faiblessesMesurees,
  nombreEvaluations,
  profilCompetences,
  type EvaluationsParSujet,
} from './profil';
import {
  totalReponses,
  type Compteurs,
  type SourceReponse,
  type StatsReponses,
} from './stats';
import { conseilPourFaible, forcesFaiblesses, statsParUnite, type StatUnite } from './statsUnite';
import { joursConsecutifsAvecBouclier, niveauDe, xpDe } from './xp';

export type StatutNoeud = 'solide' | 'en_cours' | 'fragile' | 'vierge';

export interface NoeudUniteArbre {
  uniteId: string;
  numero: number;
  titre: string;
  poidsBac: number;
  terminees: number;
  lecons: number;
  fragiles: string[];
  drillsFaits: number;
  drillsTotal: number;
  derniereNoteReadiness: number | null;
  pourcentage: number; // داخلي لشريط التقدّم البصري
  statut: StatutNoeud;
  libelleStatut: string;
}

export interface NoeudDomaineArbre {
  domaineId: string;
  titreCourt: string;
  titre: string;
  accent: string;
  terminees: number;
  lecons: number;
  fragilesCount: number;
  pourcentage: number;
  statut: StatutNoeud;
  libelleStatut: string;
  unites: NoeudUniteArbre[];
}

export interface NoeudCompetenceArbre {
  code: string;
  libelle: string;
  preuves: number;
  statut: 'fragile' | 'en_cours' | 'solide';
  libelleStatut: string;
}

export interface AxeBacArbre {
  code: 'ex1' | 'ex2' | 'ex3';
  titre: string;
  note: number;
  bareme: number;
  statut: 'fragile' | 'en_cours' | 'solide';
}

export interface JourSemaineMomentum {
  iso: string;
  labelCourt: string;
  actif: boolean;
  repos: boolean;
  estAujourdhui: boolean;
}

export interface ArbreAnalyseEleve {
  racine: {
    nom: string;
    niveauNom: string;
    xp: number;
    joursSuite: number;
    joursAvantBac: number | null;
    itemsFaits: number;
    itemsTotal: number;
    progressionPct: number;
    derniereNoteReadiness: number | null;
    activitesTotal: number;
    minutesTotales: number;
    etatGlobal: StatutNoeud;
    resumeGlobal: string;
    joursSemaine: JourSemaineMomentum[];
  };
  domaines: NoeudDomaineArbre[];
  competences: {
    totalEvaluees: number;
    mesurees: NoeudCompetenceArbre[];
    axesBac: AxeBacArbre[] | null;
    prioriteUn: { libelle: string; raisons: string[] } | null;
    reponsesJustes: number;
    reponsesFausses: number;
    reponsesTotal: number;
    parSourceUnifiee: Record<SourceReponse, Compteurs>;
    examensCount: number;
    fakhCount: number;
    tropheesCount: number;
    sprintsCount: number;
    methodoV2: StatsMethodoUnifiees;
  };
  priorites: {
    plusForte: StatUnite | null;
    plusFaible: StatUnite | null;
    conseilFaible: string | null;
    fautesCount: number;
    notesCount: number;
    fragilesIds: string[];
    actionRecommandee: {
      titre: string;
      detail: string;
      type: 'revision' | 'exercices' | 'diagnostic';
      lessonIds?: string[];
      uniteId?: string;
    };
  };
}

const LIBELLES_STATUT: Record<StatutNoeud, string> = {
  solide: 'متين',
  en_cours: 'في الطريق',
  fragile: 'يحتاج تثبيتًا',
  vierge: 'لم يبدأ',
};

function titreCourtDomaine(titre: string): string {
  const idx = titre.indexOf(':');
  return idx >= 0 ? titre.slice(idx + 1).trim() : titre;
}

function statutDeUnite(s: StatUnite): StatutNoeud {
  if (!s.commencee) return 'vierge';
  if (
    s.fragiles.length > 0 ||
    s.diagnostic === 'fragile' ||
    (s.derniereNoteReadiness !== null && s.derniereNoteReadiness < 10)
  ) {
    return 'fragile';
  }
  if (s.lecons > 0 && s.terminees >= s.lecons) return 'solide';
  return 'en_cours';
}

function statutDeDomaine(unites: NoeudUniteArbre[]): StatutNoeud {
  if (unites.every((u) => u.statut === 'vierge')) return 'vierge';
  if (unites.some((u) => u.statut === 'fragile')) return 'fragile';
  if (unites.every((u) => u.statut === 'solide')) return 'solide';
  return 'en_cours';
}

const JOURS_COURTS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

function construireJoursSemaine(
  etat: Etat,
  stats: StatsReponses,
  auj: string,
  joursActifsExtras: Iterable<string> = [],
): JourSemaineMomentum[] {
  const journalSet = new Set(etat.journal ?? []);
  const extrasSet = new Set(joursActifsExtras);
  const reposSet = new Set(etat.rythmeBienveillant?.joursRepos ?? []);
  const resultat: JourSemaineMomentum[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const iso = ajouterJours(auj, -offset);
    const d = new Date(`${iso}T12:00:00`);
    const labelCourt = Number.isNaN(d.getTime()) ? '' : (JOURS_COURTS_AR[d.getDay()] ?? '');
    const cJour = stats.parJour[iso];
    const actifParStats = !!cJour && cJour.justes + cJour.fausses > 0;
    const actif = journalSet.has(iso) || actifParStats || extrasSet.has(iso);
    const repos = !actif && reposSet.has(iso);
    resultat.push({
      iso,
      labelCourt,
      actif,
      repos,
      estAujourdhui: offset === 0,
    });
  }
  return resultat;
}

function statutDepuisRatio(ratio: number): 'fragile' | 'en_cours' | 'solide' {
  if (ratio < 0.5) return 'fragile';
  if (ratio < 0.75) return 'en_cours';
  return 'solide';
}

export function construireArbreAnalyse(
  etat: Etat,
  stats: StatsReponses,
  evaluationsEntraineur?: EvaluationsParSujet,
  auj: string = aujourdhui(),
  etatEleveExterne?: EtatEleve,
): ArbreAnalyseEleve {
  const statsU = statsParUnite(etat);
  const statParId = new Map(statsU.map((s) => [s.uniteId, s]));
  const unitesParId = new Map(UNITES.map((u) => [u.id, u]));

  const domaines: NoeudDomaineArbre[] = DOMAINES.map((d) => {
    const unites: NoeudUniteArbre[] = d.unites.map((uid) => {
      const s = statParId.get(uid);
      const u = unitesParId.get(uid);
      const lecons = s?.lecons ?? u?.lessonIds.length ?? 0;
      const terminees = s?.terminees ?? 0;
      const statut = s ? statutDeUnite(s) : 'vierge';
      return {
        uniteId: uid,
        numero: u?.numero ?? s?.numero ?? 0,
        titre: u?.titre ?? s?.titre ?? uid,
        poidsBac: u?.poidsBac ?? 2,
        terminees,
        lecons,
        fragiles: s?.fragiles ?? [],
        drillsFaits: s?.drillsFaits ?? 0,
        drillsTotal: s?.drillsTotal ?? 0,
        derniereNoteReadiness: s?.derniereNoteReadiness ?? null,
        pourcentage: lecons > 0 ? Math.round((terminees / lecons) * 100) : 0,
        statut,
        libelleStatut: LIBELLES_STATUT[statut],
      };
    });

    const lecons = unites.reduce((acc, u) => acc + u.lecons, 0);
    const terminees = unites.reduce((acc, u) => acc + u.terminees, 0);
    const fragilesCount = unites.reduce((acc, u) => acc + u.fragiles.length, 0);
    const statut = statutDeDomaine(unites);

    return {
      domaineId: d.id,
      titreCourt: titreCourtDomaine(d.titre),
      titre: d.titre,
      accent: d.accent,
      terminees,
      lecons,
      fragilesCount,
      pourcentage: lecons > 0 ? Math.round((terminees / lecons) * 100) : 0,
      statut,
      libelleStatut: LIBELLES_STATUT[statut],
      unites,
    };
  });

  // فرع الكفاءات والنتائج
  const evals = evaluationsEntraineur ?? {};
  const totalEvaluees = nombreEvaluations(evals);
  const profil = totalEvaluees > 0 ? profilCompetences(evals) : null;
  const faiblessesComp = totalEvaluees > 0 ? faiblessesMesurees(evals, 1) : [];
  let mesurees: NoeudCompetenceArbre[] = profil
    ? COMPETENCES.filter((c) => profil[c].preuves > 0).map((c) => {
        const n = profil[c];
        const conf = niveauConfiance(n);
        const statut = conf < 40 ? 'fragile' : conf < 75 ? 'en_cours' : 'solide';
        return {
          code: c,
          libelle: LIBELLE_COMPETENCE[c],
          preuves: n.preuves,
          statut,
          libelleStatut: LIBELLES_STATUT[statut],
        };
      })
    : [];

  let prioriteUn: { libelle: string; raisons: string[] } | null = faiblessesComp[0]
    ? {
        libelle: LIBELLE_COMPETENCE[faiblessesComp[0].competence],
        raisons: faiblessesComp[0].raisons,
      }
    : null;

  // إن وُجدت اختبارات جاهزية (/20)، نحسب تفصيل سلّم البكالوريا (التمرين 1 / 2 / 3)
  // ونُغذي الكفاءات تلقائيًا إن لم توجد تقييمات في مواضيع الباك.
  const readiness = etat.examensReadiness ?? [];
  let axesBac: AxeBacArbre[] | null = null;
  if (readiness.length > 0) {
    const nbEssais = readiness.length;
    const moyConnaissance = readiness.reduce((s, r) => s + r.details.connaissance, 0) / nbEssais;
    const moyMethodo = readiness.reduce((s, r) => s + r.details.methodologie, 0) / nbEssais;
    const moyRedaction = readiness.reduce((s, r) => s + r.details.redaction, 0) / nbEssais;
    axesBac = [
      {
        code: 'ex1',
        titre: 'التمرين 1 · المعارف والنص',
        note: Math.round(moyConnaissance * 4) / 4,
        bareme: 5,
        statut: statutDepuisRatio(moyConnaissance / 5),
      },
      {
        code: 'ex2',
        titre: 'التمرين 2 · المنهجية والوثائق',
        note: Math.round(moyMethodo * 4) / 4,
        bareme: 7,
        statut: statutDepuisRatio(moyMethodo / 7),
      },
      {
        code: 'ex3',
        titre: 'التمرين 3 · الاستدلال العلمي',
        note: Math.round(moyRedaction * 4) / 4,
        bareme: 8,
        statut: statutDepuisRatio(moyRedaction / 8),
      },
    ];
    if (mesurees.length === 0) {
      const axesReadiness = [
        {
          code: 'R1',
          libelle: 'استرجاع المعارف (التمرين 1)',
          ratio: moyConnaissance / 5,
          raison: 'راجع المصطلحات الأساسية والمفاهيم العلمية قبل الصياغة.',
        },
        {
          code: 'R2',
          libelle: 'التحليل والاستدلال العلمي (التمرين 2)',
          ratio: moyMethodo / 7,
          raison: 'تدرّب على استغلال الوثائق والربط المنطقي بالمعطيات التجريبية.',
        },
        {
          code: 'R3',
          libelle: 'التحرير والمسعى العلمي (التمرين 3)',
          ratio: moyRedaction / 8,
          raison: 'استعمل بنية النص العلمي (مقدّمة، عرض منظّم، خاتمة) مع الكلمات المفتاحية.',
        },
      ];
      mesurees = axesReadiness.map((a) => {
        const statut = statutDepuisRatio(a.ratio);
        return {
          code: a.code,
          libelle: a.libelle,
          preuves: nbEssais,
          statut,
          libelleStatut: LIBELLES_STATUT[statut],
        };
      });
      const plusFaibleAxe = [...axesReadiness].sort((a, b) => a.ratio - b.ratio)[0];
      if (plusFaibleAxe && plusFaibleAxe.ratio < 0.75) {
        prioriteUn = {
          libelle: plusFaibleAxe.libelle,
          raisons: [plusFaibleAxe.raison],
        };
      }
    }
  }

  const methodoV2 = calculerStatsMethodoUnifiees();

  // فرع الأولويات (الأقوى والأضعف والأخطاء)
  const { plusForte, plusFaible } = forcesFaiblesses(etat);
  const fragilesIds = statsU.flatMap((s) => s.fragiles);
  const actionRecommandee: ArbreAnalyseEleve['priorites']['actionRecommandee'] =
    fragilesIds.length > 0
      ? {
          titre: `ثبّت ${fragilesIds.length === 1 ? 'الدرس الهشّ' : `${fragilesIds.length} دروس هشّة`}`,
          detail: 'جلسة استرجاع سريعة تحوّل النقاط الهشّة إلى معرفة ثابتة.',
          type: 'revision',
          lessonIds: fragilesIds.slice(0, 3),
        }
      : plusFaible
        ? {
            titre: `ركّز على وحدة «${plusFaible.titre}»`,
            detail: conseilPourFaible(plusFaible),
            type: 'exercices',
            uniteId: plusFaible.uniteId,
          }
        : {
            titre: 'حدّد مستواك باختبار التموضع',
            detail: 'اختبار قصير يكشف لك أيّ الوحدات تبدأ بها أولًا دون أي تقييم مقلق.',
            type: 'diagnostic',
          };

  // الجذر — مزامنة حيّة مع المخازن الحقيقية الأربعة (الوحدات + المنهجية V3 + حلقات الباك + السلسلة النوعية)
  const methodoEtat = chargerMethodoV3();
  const methodoProg = calculerProgressionAcademie(methodoEtat);
  const scoresBacEpisodes = chargerScoresEpisodesBac();
  const bacEpisodesListe = Object.values(scoresBacEpisodes).filter(
    (s) => s && (s.coches > 0 || s.note > 0),
  );
  const maintenantRef = new Date(`${auj}T12:00:00`);
  const etatEleve =
    etatEleveExterne ??
    assemblerEtatEleve(etat, {
      maintenant: Number.isNaN(maintenantRef.getTime()) ? undefined : maintenantRef,
    });

  const methodoFaitsUnifies = Math.max(
    methodoV2.faits,
    etatEleve.methodo.progression.faits,
  );
  const bacEpisodesCount = Math.max(
    bacEpisodesListe.length,
    etatEleve.bacEpisodesEvalues,
  );
  const xpMethodo = Math.max(
    methodoFaitsUnifies * 15,
    Math.round(methodoProg.pointsReelsTotal * 20),
  );
  const xpBacEpisodes =
    bacEpisodesListe.length > 0
      ? bacEpisodesListe.reduce((s, ep) => s + Math.max(25, Math.round(ep.note * 10)), 0)
      : bacEpisodesCount * 35;

  const faits = itemsFaits(etat);
  const totalItems = CHEMIN.length;
  const progressionPct = totalItems > 0 ? Math.round((faits / totalItems) * 100) : 0;
  const xp = xpDe(etat) + xpMethodo + xpBacEpisodes;
  const niveau = niveauDe(xp);
  const joursSuiteLegacy = joursConsecutifsAvecBouclier(
    etat.journal,
    etat.rythmeBienveillant?.joursRepos,
    auj,
  );
  const joursSuite = Math.max(joursSuiteLegacy, etatEleve.serieQualitative);
  const dateBacCible = dateBacEffective(etat.dateBac, auj);
  const joursAvantBac = Math.max(0, differenceJours(auj, dateBacCible));

  const bacEtapesCount = Object.values(etat.bacEtapes ?? {}).filter((v) => Number.isFinite(v) && v > 0).length;

  const aActivite =
    faits > 0 ||
    totalReponses(stats) > 0 ||
    readiness.length > 0 ||
    methodoFaitsUnifies > 0 ||
    bacEpisodesCount > 0 ||
    etatEleve.serieux ||
    Object.keys(etat.fakh ?? {}).length > 0 ||
    bacEtapesCount > 0;

  const unitesFragilesCount = statsU.filter((s) => statutDeUnite(s) === 'fragile').length;

  const etatGlobal: StatutNoeud = !aActivite
    ? 'vierge'
    : fragilesIds.length > 0 || unitesFragilesCount > 0
      ? 'fragile'
      : progressionPct >= 75
        ? 'solide'
        : 'en_cours';

  const resumeGlobal =
    etatGlobal === 'vierge'
      ? 'بداية نظيفة — كل درس أو تمرين تنجزه سيضيء فرعًا جديدًا في شجرتك.'
      : etatGlobal === 'fragile'
        ? fragilesIds.length > 0
          ? `تقدّمك يسير جيدًا، مع ${fragilesIds.length === 1 ? 'نقطة واحدة تحتاج تثبيتًا' : `${fragilesIds.length} نقاط تحتاج تثبيتًا`}.`
          : 'رصدت بوصلتك وحدة تحتاج تقوية — تمرين موجّه واحد يرفع جاهزيتك بسرعة.'
        : etatGlobal === 'solide'
          ? 'مسارك متين ومنظّم — حافظ على المراجعة المتباعدة والامتحانات التجريبية.'
          : 'أنت في الطريق الصحيح — واصل خطوة بخطوة في الوحدات الأثقل.';

  const derniereNoteReadiness =
    readiness.length > 0 ? readiness[readiness.length - 1].noteSur20 : null;
  const fakhCount = Object.keys(etat.fakh ?? {}).length;
  const activitesTotal =
    readiness.length +
    (etat.examens?.length ?? 0) +
    fakhCount +
    Object.keys(etat.drills ?? {}).length +
    Object.keys(etat.bacExercices ?? {}).length +
    bacEtapesCount +
    bacEpisodesCount +
    (etat.sprints3Min?.length ?? 0) +
    methodoFaitsUnifies;

  // توحيد دقّة الإجابات: دمج محاولات صيّاد الفخاخ وورشات المنهجية V2 المحفوظة سابقًا
  // حتى لا تظهر «0 محاولة» أبدًا لتلميذ أنجز فخاخًا أو ورشات بالفعل.
  const exerciceTotalStats = stats.parSource.exercice.justes + stats.parSource.exercice.fausses;
  const atelierTotalStats = stats.parSource.atelier.justes + stats.parSource.atelier.fausses;
  const extraFakhJustes = Math.max(0, fakhCount - exerciceTotalStats);
  const extraMethodoJustes = Math.max(0, methodoFaitsUnifies - atelierTotalStats);

  const parSourceUnifiee: Record<SourceReponse, Compteurs> = {
    phase: { ...stats.parSource.phase },
    revision: { ...stats.parSource.revision },
    jalon: { ...stats.parSource.jalon },
    atelier: {
      justes: stats.parSource.atelier.justes + extraMethodoJustes,
      fausses: stats.parSource.atelier.fausses,
    },
    exercice: {
      justes: stats.parSource.exercice.justes + extraFakhJustes,
      fausses: stats.parSource.exercice.fausses,
    },
  };

  const reponsesJustes = stats.justes + extraFakhJustes + extraMethodoJustes;
  const reponsesFausses = stats.fausses;
  const reponsesTotal = reponsesJustes + reponsesFausses;

  const joursActifsExtras = new Set<string>();
  if (etatEleve.aTravailleAujourdhui) joursActifsExtras.add(auj);
  if (etatEleve.dernierJourTravail) joursActifsExtras.add(etatEleve.dernierJourTravail);
  for (const ep of bacEpisodesListe) {
    if (ep.majLe && /^\d{4}-\d{2}-\d{2}$/.test(ep.majLe)) joursActifsExtras.add(ep.majLe);
  }
  const joursSemaine = construireJoursSemaine(etat, stats, auj, joursActifsExtras);

  return {
    racine: {
      nom: etat.nom && etat.nom !== 'تلميذ' ? etat.nom : 'طالب البكالوريا',
      niveauNom: niveau.nom,
      xp,
      joursSuite,
      joursAvantBac,
      itemsFaits: faits,
      itemsTotal: totalItems,
      progressionPct,
      derniereNoteReadiness,
      activitesTotal,
      minutesTotales: etat.minutesTotales,
      etatGlobal,
      resumeGlobal,
      joursSemaine,
    },
    domaines,
    competences: {
      totalEvaluees: totalEvaluees + readiness.length,
      mesurees,
      axesBac,
      prioriteUn,
      reponsesJustes,
      reponsesFausses,
      reponsesTotal,
      parSourceUnifiee,
      examensCount: (etat.examens?.length ?? 0) + readiness.length,
      fakhCount,
      tropheesCount: Object.keys(etat.trophees ?? {}).length,
      sprintsCount: (etat.sprints3Min?.length ?? 0),
      methodoV2,
    },
    priorites: {
      plusForte,
      plusFaible,
      conseilFaible: plusFaible ? conseilPourFaible(plusFaible) : null,
      fautesCount: (etat.carnet?.length ?? 0),
      notesCount: etat.notes.length,
      fragilesIds,
      actionRecommandee,
    },
  };
}
