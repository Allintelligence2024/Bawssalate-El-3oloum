// منهجية البوصلة — نسخة صافية خالية من التشتّت:
// 1) شريط فرعي مضغوط (رجوع · العنوان · كراس الجيب · أدوات ▾)
// 2) بطاقة أولوية وحيدة (بلا تناقض بين الرادار والتشخيص)
// 3) مسار المراحل الـ 4 بصفوف موبايل نظيفة، وداخل كلّ ورشة وضع تركيز كامل <FocusShell>.
import { useEffect, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronLeft, Lock, Wrench } from 'lucide-react';
import Boussole from './Boussole';
import FocusShell from './FocusShell';
import { BdiLtr } from './BdiLtr';
import { IcoRetour } from './Icones';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirVueMethodo,
} from '../utils/passBac';
import {
  calculerRadarFuites,
  chargerRadarFuites,
  EVENT_RADAR_FUITES_MAJ,
  type DiagnosticRadarFuites,
} from '../utils/radarFuites';
import AtelierVerbes from './methodologie/AtelierVerbes';
import AtelierDocuments from './methodologie/AtelierDocuments';
import AtelierCorrecteur from './methodologie/AtelierCorrecteur';
import AtelierTacheSimpleComplexe from './methodologie/AtelierTacheSimpleComplexe';
import DictionnaireVerbes26 from './methodologie/DictionnaireVerbes26';
import ComparateurSchemas3 from './methodologie/ComparateurSchemas3';
import AtelierSurligneur from './methodologie/AtelierSurligneur';
import AtelierSquelettes from './methodologie/AtelierSquelettes';
import AtelierStudioTexte from './methodologie/AtelierStudioTexte';
import AtelierRayonsX from './methodologie/AtelierRayonsX';
import AtelierTraducteurBac from './methodologie/AtelierTraducteurBac';
import DiagnosticMethodo3Min from './methodologie/DiagnosticMethodo3Min';
import AtelierConclusionRelation from './methodologie/AtelierConclusionRelation';
import AtelierValidationProgressive from './methodologie/AtelierValidationProgressive';
import SprintMethodoRapide from './methodologie/SprintMethodoRapide';
import SimulateurExerciceComplet from './methodologie/SimulateurExerciceComplet';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import AtelierAnalyseProf from './methodologie/AtelierAnalyseProf';
import AtelierRadarDocument from './methodologie/AtelierRadarDocument';
import BanqueIdeesBac from './methodologie/BanqueIdeesBac';
import AtelierRedactionZeroPiege from './methodologie/AtelierRedactionZeroPiege';
import AtelierGestionTempsBac from './methodologie/AtelierGestionTempsBac';
import AtelierBriquesReponse from './methodologie/AtelierBriquesReponse';
import {
  chargerBriquesV2Reussis,
  DEFIS_BRIQUES_REPONSE,
  sauvegarderBriquesV2Reussis,
} from '../data/methodologie/briquesReponse';
import { type CasDocument, type CopieCorrecteur } from '../data/methodologie/laboReponse';
import {
  ajouterUnique,
  calculerStatsLabo,
  chargerProgresLabo,
  sauvegarderProgresLabo,
  type ProgresLaboReponse,
} from '../data/methodologie/laboReponseLogique';
import {
  chargerProgresKitfi,
  DEFIS_TACHES_METHODO,
  QUIZ_SCHEMAS_3,
  sauvegarderProgresKitfi,
  type ProgresKitfi,
} from '../data/methodologie/kitfiMethodo';
import {
  calculerStatsKitfiPro,
  chargerProgresKitfiPro,
  sauvegarderProgresKitfiPro,
  type EtapeParcoursMethodo,
  type ProgresKitfiPro,
} from '../data/methodologie/kitfiPro';
import {
  calculerStatsVague1,
  chargerDiagnosticMethodo,
  chargerFiliereBac,
  chargerProgresVague1,
  sauvegarderDiagnosticMethodo,
  sauvegarderProgresVague1,
  type FiliereBac,
  type ProgresKitfiVague1,
  type ResultatDiagnosticMethodo,
} from '../data/methodologie/kitfiVague1';
import {
  chargerStatsSprint,
  sauvegarderStatsSprint,
  type StatsSprintStockees,
} from '../data/methodologie/sprintMethodo';
import {
  chargerSimulateursReussis,
  EXERCICES_SIMULATEUR_BAC,
  sauvegarderSimulateursReussis,
} from '../data/methodologie/simulateurBacComplet';
import {
  CAS_ANALYSE_PROF,
  chargerAnalysesProfReussies,
  sauvegarderAnalysesProfReussies,
} from '../data/methodologie/analyseProf';
import {
  basculerReviseeIdee,
  chargerIdeesBac,
  chargerModeMoustakchif,
  enregistrerIdeeBacDansListe,
  GUIDE_MOUSTAKCHIF_ATELIER,
  sauvegarderIdeesBac,
  sauvegarderModeMoustakchif,
  supprimerIdeePersonnelle,
  type CategorieIdeeBac,
  type IdeeBacSauvee,
  type ModeMoustakchif,
} from '../data/methodologie/moustakchifMethodo';
import {
  CAS_RADAR_DOCUMENTS,
  chargerRadarReussis,
  sauvegarderRadarReussis,
} from '../data/methodologie/radarDocument';
import {
  CAS_REDACTION_ZERO_PIEGE,
  chargerRedactionZeroPiegeReussis,
  sauvegarderRedactionZeroPiegeReussis,
} from '../data/methodologie/redactionZeroPiege';
import {
  chargerScenariosTempsReussis,
  sauvegarderScenariosTempsReussis,
  SCENARIOS_TEMPS_BAC,
} from '../data/methodologie/gestionTempsBac';
import {
  calculerHeroUniqueMethodo,
  calculerSnapshotCompteursMethodo,
  CIBLE_BAC_PAR_ATELIER,
  type IdOutilParcoursMethodo,
} from '../data/methodologie/statsMethodoUnifiees';
import { nb } from '../utils/dates';
import type { Qualite } from '../utils/srs';
import type { BoussoleAttemptEvent } from '../types/boussoleBridge';

interface Props {
  onFermer: () => void;
  /** 'boussole' = مختبر الفضول، 'niveaux' = الدخول المباشر إلى «منهجية البوصلة» */
  modeInitial?: 'boussole' | 'niveaux';
  /** عندما تُعرض كصفحة رئيسية مستقلة داخل التبويب الرئيسي */
  enPagePrincipale?: boolean;
  /** الدخول المباشر إلى مسار معيّن من المسارات الأربعة */
  pisteInitiale?: EtapeParcoursMethodo;
  /** الدخول المباشر إلى ورشة معيّنة (مثل briques أو rayonsX أو dictionnaire) */
  vueInitiale?: string;
  /** الدخول المباشر إلى «سبرينت الورقة السريع» */
  lancerSprintDirect?: boolean;
  onSprintConsomme?: () => void;
  onOuvrirMourchid?: () => void;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
  ) => void;
  onCarnetFaute?: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
  onOuvrirSynthese?: (exo: {
    uniteId: string;
    sujet: string;
    question: string;
    modele: string[];
    pieges: string[];
    diagnostic: { id: string; ar: string };
  }) => void;
  onBoussoleEvent?: (evt: BoussoleAttemptEvent) => void;
  onOuvrirBriques?: () => void;
  onOuvrirUltimes?: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: number) => void;
}

type VueLabo =
  | 'boussole'
  | 'hub'
  | 'sprint'
  | 'simulateur'
  | 'diagnostic'
  | 'dictionnaire'
  | IdOutilParcoursMethodo;

interface MetaOutilLigne {
  id: IdOutilParcoursMethodo | 'simulateur';
  etape: EtapeParcoursMethodo;
  titre: string;
  resume: string;
}

const ETAPES_COURTES: { id: EtapeParcoursMethodo; label: string }[] = [
  { id: 'etape1', label: '1. اقرأ' },
  { id: 'etape2', label: '2. استغلّ' },
  { id: 'etape3', label: '3. حرّر' },
  { id: 'etape4', label: '4. صحّح' },
];

const OUTILS_PARCOURS: MetaOutilLigne[] = [
  // المرحلة 1: اقرأ
  {
    id: 'surligneur',
    etape: 'etape1',
    titre: 'المسطّر الذكي والمشكل',
    resume: 'استخرج المعطيات وصُغ المشكل العلمي.',
  },
  {
    id: 'taches',
    etape: 'etape1',
    titre: 'مغلقة أم مفتوحة؟',
    resume: 'ميّز الخطوات المخفية والأفعال الحِربائية.',
  },
  {
    id: 'verbes',
    etape: 'etape1',
    titre: 'فكّ التعليمة السريع',
    resume: 'فرّق بين حلّل، فسّر، واستنتج.',
  },
  // المرحلة 2: استغلّ
  {
    id: 'radarDoc',
    etape: 'etape2',
    titre: 'رادار الوثيقة في 15 ث',
    resume: 'حدّد الشاهد وتجنّب التعميم الزائد.',
  },
  {
    id: 'briques',
    etape: 'etape2',
    titre: 'لبنات جواب الباك',
    resume: 'ركّب جوابًا نموذجيًّا باللمس.',
  },
  {
    id: 'analyseProf',
    etape: 'etape2',
    titre: 'التحليل على المنحنى',
    resume: 'انقر النقاط الحرجة وحلّل بلا أخطاء.',
  },
  {
    id: 'squelettes',
    etape: 'etape2',
    titre: 'خطة الحلّ في 30 ث',
    resume: 'رتّب خطوات المسوّدة قبل التحرير.',
  },
  {
    id: 'conclusions',
    etape: 'etape2',
    titre: 'العلاقة والاستنتاج',
    resume: 'افصل التفكيك عن التفسير والاستنتاج.',
  },
  {
    id: 'validation',
    etape: 'etape2',
    titre: 'المصادقة على الفرضيات',
    resume: 'تحقّق من كلّ فرضية شكلًا بعد شكل.',
  },
  {
    id: 'documents',
    etape: 'etape2',
    titre: 'مختبر الوثائق',
    resume: 'تطبيقات من منحنيات وجداول الوحدات.',
  },
  // المرحلة 3: حرّر
  {
    id: 'studioTexte',
    etape: 'etape3',
    titre: 'استوديو النص العلمي',
    resume: 'اشطب الدخلاء ورتّب فقرات العرض.',
  },
  {
    id: 'redactionZeroPiege',
    etape: 'etape3',
    titre: 'قلم الأستاذ (0.25 ن)',
    resume: 'صحّح الصياغة واحمِ ربع النقطة.',
  },
  {
    id: 'schemas3',
    etape: 'etape3',
    titre: 'الرسوم والمخطط التحصيلي',
    resume: 'فرّق بين الوظيفي والتفسيري والمخطّط.',
  },
  // المرحلة 4: صحّح
  {
    id: 'rayonsX',
    etape: 'etape4',
    titre: 'أشعة X-Ray للورقة',
    resume: 'اكشف الثغرات قبل تسليم الورقة.',
  },
  {
    id: 'correcteur',
    etape: 'etape4',
    titre: 'عين المصحّح',
    resume: 'قيّم إجابات تلاميذ بسلم التنقيط.',
  },
  {
    id: 'gestionTemps',
    etape: 'etape4',
    titre: 'إدارة وقت الامتحان',
    resume: 'وزّع وقتك بذكاء في 4 ساعات ونصف.',
  },
  {
    id: 'traducteur',
    etape: 'etape4',
    titre: 'مترجم أخطاء الصياغة',
    resume: 'حوّل العبارات الممنوعة لصياغة وزارية.',
  },
  {
    id: 'simulateur',
    etape: 'etape4',
    titre: 'محاكي التمرين 5–7–8',
    resume: 'طبّق الخطة كاملة على تمرين متكامل.',
  },
];

const VUES_DIRECTES_VALIDES = new Set<VueLabo>([
  'sprint',
  'simulateur',
  'diagnostic',
  'surligneur',
  'taches',
  'verbes',
  'radarDoc',
  'briques',
  'analyseProf',
  'squelettes',
  'conclusions',
  'validation',
  'documents',
  'studioTexte',
  'redactionZeroPiege',
  'schemas3',
  'rayonsX',
  'gestionTemps',
  'traducteur',
  'correcteur',
  'dictionnaire',
]);

export default function Methodologie({
  onFermer,
  modeInitial = 'boussole',
  enPagePrincipale = false,
  pisteInitiale,
  vueInitiale,
  lancerSprintDirect = false,
  onSprintConsomme,
  onResultatKafaa,
  onCarnetFaute,
  onBoussoleEvent,
  onOuvrirUltimes,
  onOuvrirSujetBacCible,
}: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const [vue, setVueBrut] = useState<VueLabo>(() => {
    const actifInit = estPassBacActif();
    if (lancerSprintDirect && peutOuvrirVueMethodo('sprint', actifInit)) return 'sprint';
    if (vueInitiale && VUES_DIRECTES_VALIDES.has(vueInitiale as VueLabo)) {
      if (peutOuvrirVueMethodo(vueInitiale, actifInit)) {
        return vueInitiale as VueLabo;
      }
    }
    return modeInitial === 'niveaux' ? 'hub' : 'boussole';
  });

  const setVue = (cible: VueLabo) => {
    if (!peutOuvrirVueMethodo(cible, passActif)) {
      demanderPassBac('methodologie');
      return;
    }
    setOutilsMenuOuvert(false);
    setVueBrut(cible);
  };

  const [etapeHubActive, setEtapeHubActive] = useState<EtapeParcoursMethodo>(
    pisteInitiale ?? 'etape1',
  );
  const [outilsMenuOuvert, setOutilsMenuOuvert] = useState(false);
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [banqueIdeesOuverte, setBanqueIdeesOuverte] = useState(false);
  const [victoireVue, setVictoireVue] = useState<VueLabo | null>(null);

  const [progres, setProgres] = useState<ProgresLaboReponse>(() => chargerProgresLabo());
  const [progresKitfi, setProgresKitfi] = useState<ProgresKitfi>(() => chargerProgresKitfi());
  const [progresPro, setProgresPro] = useState<ProgresKitfiPro>(() => chargerProgresKitfiPro());
  const [progresVague1, setProgresVague1] = useState<ProgresKitfiVague1>(() =>
    chargerProgresVague1(),
  );
  const [briquesV2Reussis, setBriquesV2Reussis] = useState<string[]>(() =>
    chargerBriquesV2Reussis(),
  );
  const [filiere] = useState<FiliereBac>(() => chargerFiliereBac());
  const [diagnostic, setDiagnostic] = useState<ResultatDiagnosticMethodo | null>(() =>
    chargerDiagnosticMethodo(),
  );
  const [radar, setRadar] = useState<DiagnosticRadarFuites>(() =>
    calculerRadarFuites(chargerRadarFuites()),
  );
  const [statsSprint, setStatsSprint] = useState<StatsSprintStockees>(() => chargerStatsSprint());
  const [simReussis, setSimReussis] = useState<string[]>(() => chargerSimulateursReussis());
  const [analysesProfReussies, setAnalysesProfReussies] = useState<string[]>(() =>
    chargerAnalysesProfReussies(),
  );
  const [radarReussis, setRadarReussis] = useState<string[]>(() => chargerRadarReussis());
  const [redactionZeroReussis, setRedactionZeroReussis] = useState<string[]>(() =>
    chargerRedactionZeroPiegeReussis(),
  );
  const [tempsReussis, setTempsReussis] = useState<string[]>(() =>
    chargerScenariosTempsReussis(),
  );
  const [modeMoustakchif, setModeMoustakchif] = useState<ModeMoustakchif>(() =>
    chargerModeMoustakchif(),
  );
  const [ideesBac, setIdeesBac] = useState<IdeeBacSauvee[]>(() => chargerIdeesBac());

  useEffect(() => {
    const majRadar = () => setRadar(calculerRadarFuites(chargerRadarFuites()));
    window.addEventListener(EVENT_RADAR_FUITES_MAJ, majRadar);
    return () => window.removeEventListener(EVENT_RADAR_FUITES_MAJ, majRadar);
  }, []);

  useEffect(() => {
    if (lancerSprintDirect) {
      if (peutOuvrirVueMethodo('sprint', passActif)) {
        setVueBrut('sprint');
      } else {
        demanderPassBac('methodologie');
      }
      onSprintConsomme?.();
    }
  }, [lancerSprintDirect, onSprintConsomme, passActif]);

  useEffect(() => {
    if (pisteInitiale) setEtapeHubActive(pisteInitiale);
  }, [pisteInitiale]);

  useEffect(() => {
    if (vueInitiale && VUES_DIRECTES_VALIDES.has(vueInitiale as VueLabo)) {
      if (peutOuvrirVueMethodo(vueInitiale, passActif)) {
        setVueBrut(vueInitiale as VueLabo);
      } else {
        demanderPassBac('methodologie');
      }
    }
  }, [vueInitiale, passActif]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setVictoireVue(null);
  }, [vue]);

  function majProgres(modif: (prev: ProgresLaboReponse) => ProgresLaboReponse) {
    setProgres((prev) => {
      const suivant = modif(prev);
      sauvegarderProgresLabo(suivant);
      return suivant;
    });
  }

  function majProgresKitfi(modif: (prev: ProgresKitfi) => ProgresKitfi) {
    setProgresKitfi((prev) => {
      const suivant = modif(prev);
      sauvegarderProgresKitfi(suivant);
      return suivant;
    });
  }

  function majProgresPro(modif: (prev: ProgresKitfiPro) => ProgresKitfiPro) {
    setProgresPro((prev) => {
      const suivant = modif(prev);
      sauvegarderProgresKitfiPro(suivant);
      return suivant;
    });
  }

  function majProgresVague1(modif: (prev: ProgresKitfiVague1) => ProgresKitfiVague1) {
    setProgresVague1((prev) => {
      const suivant = modif(prev);
      sauvegarderProgresVague1(suivant);
      return suivant;
    });
  }

  function enregistrerDiagnostic(res: ResultatDiagnosticMethodo) {
    setDiagnostic(res);
    sauvegarderDiagnosticMethodo(res);
    setEtapeHubActive(res.etapeFaible);
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.diagnostic.ideeVault);
  }

  function enregistrerSprint(score: number, pointsSauves: number) {
    setStatsSprint((prev) => {
      const suivant: StatsSprintStockees = {
        sprintsTermines: prev.sprintsTermines + 1,
        meilleurScore: Math.max(prev.meilleurScore, score),
        totalPointsSauves: Math.round((prev.totalPointsSauves + pointsSauves) * 100) / 100,
      };
      sauvegarderStatsSprint(suivant);
      return suivant;
    });
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.sprint.ideeVault);
  }

  function enregistrerSimulateur(id: string) {
    setSimReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderSimulateursReussis(suivant);
      return suivant;
    });
    setVictoireVue('simulateur');
  }

  function enregistrerAnalyseProf(id: string) {
    setAnalysesProfReussies((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderAnalysesProfReussies(suivant);
      return suivant;
    });
    setVictoireVue('analyseProf');
  }

  function enregistrerRadarReussi(id: string) {
    setRadarReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderRadarReussis(suivant);
      return suivant;
    });
    setVictoireVue('radarDoc');
  }

  function enregistrerRedactionZero(id: string) {
    setRedactionZeroReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderRedactionZeroPiegeReussis(suivant);
      return suivant;
    });
    setVictoireVue('redactionZeroPiege');
  }

  function enregistrerTempsReussi(id: string) {
    setTempsReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderScenariosTempsReussis(suivant);
      return suivant;
    });
    setVictoireVue('gestionTemps');
  }

  function changerModeMoustakchif(mode: ModeMoustakchif) {
    setModeMoustakchif(mode);
    sauvegarderModeMoustakchif(mode);
  }

  function sauverIdeeBac(idee: Omit<IdeeBacSauvee, 'creeLe'>) {
    setIdeesBac((prev) => {
      const { liste, ajoutee } = enregistrerIdeeBacDansListe(prev, idee);
      if (ajoutee) sauvegarderIdeesBac(liste);
      return liste;
    });
  }

  function ajouterIdeePersonnelle(titre: string, regle: string, categorie: CategorieIdeeBac) {
    sauverIdeeBac({
      id: `perso-${Date.now()}`,
      categorie,
      source: 'فكرة من تماريني الورقية',
      titre,
      regle,
      estPersonnelle: true,
    });
  }

  function basculerIdeeRevisee(id: string) {
    setIdeesBac((prev) => {
      const suivant = basculerReviseeIdee(prev, id);
      sauvegarderIdeesBac(suivant);
      return suivant;
    });
  }

  function supprimerIdeePerso(id: string) {
    setIdeesBac((prev) => {
      const suivant = supprimerIdeePersonnelle(prev, id);
      sauvegarderIdeesBac(suivant);
      return suivant;
    });
  }

  function handleVerbeReussi(id: string, sansErreur: boolean) {
    majProgres((p) => ({ ...p, verbesReussis: ajouterUnique(p.verbesReussis, id) }));
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.verbes.ideeVault);
    setVictoireVue('verbes');
    onResultatKafaa?.(`labo-verbe-${id}`, sansErreur ? 5 : 4, {
      verbe: 'فكّ التعليمة',
      exercice: 'فكّ التعليمة',
      erreur: 'الخلط بين أفعال التعليمة المتقاربة',
    });
  }

  function handleDocumentTermine(cas: CasDocument, erreursTotales: number) {
    majProgres((p) => ({ ...p, documentsFaits: ajouterUnique(p.documentsFaits, cas.id) }));
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.documents.ideeVault);
    setVictoireVue('documents');
    onResultatKafaa?.(`labo-${cas.uniteId}-${cas.id}`, erreursTotales === 0 ? 5 : 4, {
      verbe: cas.verbe,
      exercice: cas.titre,
      erreur: cas.erreurFrequente,
    });
  }

  function handleCopieTerminee(copie: CopieCorrecteur, fauxPositifs: number) {
    majProgres((p) => ({ ...p, copiesFaites: ajouterUnique(p.copiesFaites, copie.id) }));
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.correcteur.ideeVault);
    setVictoireVue('correcteur');
    onResultatKafaa?.(`labo-copie-${copie.uniteId}-${copie.id}`, fauxPositifs === 0 ? 5 : 4, {
      verbe: 'عين المصحّح',
      exercice: copie.titre,
      erreur: copie.leconCle,
    });
  }

  // مسار «مختبر الفضول التفاعلي»
  if (vue === 'boussole') {
    return (
      <Boussole
        onFermer={onFermer}
        onAteliers={() => setVue('hub')}
        onUltimes={onOuvrirUltimes}
        onBoussoleEvent={onBoussoleEvent}
      />
    );
  }

  // مصدر الحقيقة الوحيد للعدادات (sum(etape1..etape4) === total)
  const stats = calculerStatsLabo(progres);
  const statsPro = calculerStatsKitfiPro(progresPro);
  const statsVague1 = calculerStatsVague1(progresVague1);

  const snapshot = calculerSnapshotCompteursMethodo({
    surligneurFaits: statsPro.surligneurFaits,
    surligneurTotal: statsPro.surligneurTotal,
    tachesReussies: progresKitfi.tachesReussies.length,
    tachesTotal: DEFIS_TACHES_METHODO.length,
    cameleonsFaits: statsVague1.cameleonsFaits,
    cameleonsTotal: statsVague1.cameleonsTotal,
    verbesFaits: stats.verbesFaits,
    verbesTotal: stats.verbesTotal,
    radarFaits: radarReussis.length,
    radarTotal: CAS_RADAR_DOCUMENTS.length,
    briquesFaits: briquesV2Reussis.length,
    briquesTotal: DEFIS_BRIQUES_REPONSE.length,
    analyseProfFaits: analysesProfReussies.length,
    analyseProfTotal: CAS_ANALYSE_PROF.length,
    squelettesFaits: statsPro.squelettesFaits,
    squelettesTotal: statsPro.squelettesTotal,
    clausesFaites: statsVague1.clausesFaites,
    clausesTotal: statsVague1.clausesTotal,
    conclusionsFaites: statsVague1.conclusionsFaites,
    conclusionsTotal: statsVague1.conclusionsTotal,
    validationsFaites: statsVague1.validationsFaites,
    validationsTotal: statsVague1.validationsTotal,
    documentsFaits: stats.documentsFaits,
    documentsTotal: stats.documentsTotal,
    studioFaits: statsPro.studioFaits,
    studioTotal: statsPro.studioTotal,
    redactionZeroFaits: redactionZeroReussis.length,
    redactionZeroTotal: CAS_REDACTION_ZERO_PIEGE.length,
    schemasQuizFaits: progresKitfi.schemasQuizReussis.length,
    schemasQuizTotal: QUIZ_SCHEMAS_3.length,
    plansDoublesFaits: statsVague1.plansDoublesFaits,
    plansDoublesTotal: statsVague1.plansDoublesTotal,
    rayonsXFaits: statsPro.rayonsXFaits,
    rayonsXTotal: statsPro.rayonsXTotal,
    tempsFaits: tempsReussis.length,
    tempsTotal: SCENARIOS_TEMPS_BAC.length,
    traducteurFaits: statsPro.traducteurFaits,
    traducteurTotal: statsPro.traducteurTotal,
    copiesFaites: stats.copiesFaites,
    copiesTotal: stats.copiesTotal,
  });

  // بطاقة الأولوية الوحيدة (لا تناقض أبدًا)
  const hero = calculerHeroUniqueMethodo(radar, diagnostic);

  function compteurLigne(id: MetaOutilLigne['id']): { faits: number; total: number } {
    if (id === 'simulateur') {
      return { faits: simReussis.length, total: EXERCICES_SIMULATEUR_BAC.length };
    }
    return snapshot.parOutil[id];
  }

  function titreVueActive(v: VueLabo): string {
    if (v === 'diagnostic') return 'تشخيص نقطة ضعفك';
    if (v === 'sprint') return 'سبرينت 2 د';
    if (v === 'dictionnaire') return 'محلّل X-Ray و 26 فعلًا';
    return OUTILS_PARCOURS.find((o) => o.id === v)?.titre ?? 'ورشة المنهجية';
  }

  function progresVueActive(v: VueLabo): { actuel: number; total: number } | undefined {
    if (v === 'diagnostic') return { actuel: diagnostic ? 1 : 0, total: 1 };
    if (v === 'sprint') return { actuel: Math.min(1, statsSprint.sprintsTermines), total: 1 };
    if (v === 'dictionnaire') return { actuel: statsVague1.duosFaits, total: statsVague1.duosTotal };
    if (v === 'simulateur') return { actuel: simReussis.length, total: EXERCICES_SIMULATEUR_BAC.length };
    if (v === 'hub' || v === 'boussole') return undefined;
    const c = snapshot.parOutil[v];
    return c ? { actuel: c.faits, total: c.total } : undefined;
  }

  const cibleBacActive = CIBLE_BAC_PAR_ATELIER[vue];
  const outilsEtapeActive = OUTILS_PARCOURS.filter((o) => o.etape === etapeHubActive);

  // ── وضع التركيز الكامل داخل أيّ ورشة أو أداة (يخفي الترويسة السفلية والعلوية تلقائيًّا) ──
  if (vue !== 'hub') {
    const prog = progresVueActive(vue);
    return (
      <>
        <FocusShell
          titre={titreVueActive(vue)}
          progression={prog}
          onQuitter={() => setVue('hub')}
          onAide={() => setCarnetPocheOuvert(true)}
          aideLabel="كراس الجيب المنهجي"
          testId={`methodo-focus-${vue}`}
        >
          <div className="space-y-4">
            {victoireVue === vue && cibleBacActive && onOuvrirSujetBacCible && (
              <div
                data-testid="methodo-victoire-strip"
                className="flex items-center justify-between gap-2 rounded-2xl border border-forest/35 bg-sage-soft/45 px-3.5 py-2.5"
              >
                <p className="min-w-0 truncate text-xs font-extrabold text-forest">
                  ✓ أحسنت! جرّبها الآن في {cibleBacActive.labelBac}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOuvrirSujetBacCible(cibleBacActive.sujetId, cibleBacActive.exoNum)
                  }
                  className="shrink-0 rounded-xl bg-forest px-3 py-1.5 text-xs font-extrabold text-on-primary"
                >
                  طبّق ←
                </button>
              </div>
            )}

            {vue === 'sprint' && (
              <SprintMethodoRapide
                statsStockees={statsSprint}
                onTerminerSprint={(score, pointsSauves) => enregistrerSprint(score, pointsSauves)}
                onAllerOutil={(outil) => setVue(outil)}
                onRetourHub={() => setVue('hub')}
              />
            )}

            {vue === 'simulateur' && (
              <SimulateurExerciceComplet
                reussis={simReussis}
                onReussi={enregistrerSimulateur}
                onRetourHub={() => setVue('hub')}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
              />
            )}

            {vue === 'diagnostic' && (
              <DiagnosticMethodo3Min
                resultatExistant={diagnostic}
                onTerminer={enregistrerDiagnostic}
                onAllerOutil={(outil) => setVue(outil)}
                onRetourHub={() => setVue('hub')}
              />
            )}

            {vue === 'surligneur' && (
              <AtelierSurligneur
                reussis={progresPro.surligneurReussis}
                onReussi={(id) =>
                  majProgresPro((p) => ({
                    ...p,
                    surligneurReussis: ajouterUnique(p.surligneurReussis, id),
                  }))
                }
                onEtapeSuivante={() => setVue('radarDoc')}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
              />
            )}

            {vue === 'radarDoc' && (
              <AtelierRadarDocument
                reussis={radarReussis}
                onReussi={enregistrerRadarReussi}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
                onEtapeSuivante={() => setVue('briques')}
              />
            )}

            {vue === 'briques' && (
              <AtelierBriquesReponse
                reussis={briquesV2Reussis}
                onReussi={(id) => {
                  setBriquesV2Reussis((prev) => {
                    const next = ajouterUnique(prev, id);
                    sauvegarderBriquesV2Reussis(next);
                    return next;
                  });
                  setVictoireVue('briques');
                }}
                onAllerBelt1={() => setVue('taches')}
                onAllerBelt3={() => setVue('rayonsX')}
              />
            )}

            {vue === 'analyseProf' && (
              <AtelierAnalyseProf
                reussis={analysesProfReussies}
                onReussi={enregistrerAnalyseProf}
                onEtapeSuivante={() => setVue('studioTexte')}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
              />
            )}

            {vue === 'squelettes' && (
              <AtelierSquelettes
                reussis={progresPro.squelettesReussis}
                onReussi={(id) => {
                  majProgresPro((p) => ({
                    ...p,
                    squelettesReussis: ajouterUnique(p.squelettesReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.squelettes.ideeVault);
                }}
                onEtapeSuivante={() => setVue('studioTexte')}
              />
            )}

            {vue === 'studioTexte' && (
              <AtelierStudioTexte
                reussis={progresPro.studioTextesReussis}
                onReussi={(id) =>
                  majProgresPro((p) => ({
                    ...p,
                    studioTextesReussis: ajouterUnique(p.studioTextesReussis, id),
                  }))
                }
                onEtapeSuivante={() => setVue('redactionZeroPiege')}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
              />
            )}

            {vue === 'redactionZeroPiege' && (
              <AtelierRedactionZeroPiege
                reussis={redactionZeroReussis}
                onReussi={enregistrerRedactionZero}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
                onEtapeSuivante={() => setVue('rayonsX')}
              />
            )}

            {vue === 'rayonsX' && (
              <AtelierRayonsX
                reussis={progresPro.rayonsXReussis}
                onReussi={(id) =>
                  majProgresPro((p) => ({
                    ...p,
                    rayonsXReussis: ajouterUnique(p.rayonsXReussis, id),
                  }))
                }
                onOutilSuivant={() => setVue('gestionTemps')}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
              />
            )}

            {vue === 'gestionTemps' && (
              <AtelierGestionTempsBac
                filiere={filiere}
                reussis={tempsReussis}
                onReussi={enregistrerTempsReussi}
                onSauverIdee={sauverIdeeBac}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={changerModeMoustakchif}
                onRetourHub={() => setVue('hub')}
              />
            )}

            {vue === 'traducteur' && (
              <AtelierTraducteurBac
                reussis={progresPro.traducteurReussis}
                onReussi={(id) => {
                  majProgresPro((p) => ({
                    ...p,
                    traducteurReussis: ajouterUnique(p.traducteurReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.traducteur.ideeVault);
                }}
              />
            )}

            {vue === 'verbes' && (
              <AtelierVerbes
                verbesReussis={progres.verbesReussis}
                onVerbeReussi={handleVerbeReussi}
                onRetourHub={() => setVue('hub')}
                onAllerDocuments={() => setVue('documents')}
              />
            )}

            {vue === 'documents' && (
              <AtelierDocuments
                documentsFaits={progres.documentsFaits}
                onDocumentTermine={handleDocumentTermine}
                onFauteCarnet={onCarnetFaute}
              />
            )}

            {vue === 'correcteur' && (
              <AtelierCorrecteur
                copiesFaites={progres.copiesFaites}
                onCopieTerminee={handleCopieTerminee}
                onFauteCarnet={onCarnetFaute}
              />
            )}

            {vue === 'conclusions' && (
              <AtelierConclusionRelation
                clausesReussies={progresVague1.clausesReussies}
                conclusionsReussies={progresVague1.conclusionsReussies}
                onClauseReussie={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    clausesReussies: ajouterUnique(p.clausesReussies, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.conclusions.ideeVault);
                }}
                onConclusionReussie={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    conclusionsReussies: ajouterUnique(p.conclusionsReussies, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.conclusions.ideeVault);
                }}
                onEtapeSuivante={() => setVue('validation')}
              />
            )}

            {vue === 'validation' && (
              <AtelierValidationProgressive
                reussis={progresVague1.validationsReussies}
                onReussi={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    validationsReussies: ajouterUnique(p.validationsReussies, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.validation.ideeVault);
                }}
                onEtapeSuivante={() => setVue('studioTexte')}
              />
            )}

            {vue === 'taches' && (
              <AtelierTacheSimpleComplexe
                tachesReussies={progresKitfi.tachesReussies}
                onTacheReussie={(id) => {
                  majProgresKitfi((p) => ({
                    ...p,
                    tachesReussies: ajouterUnique(p.tachesReussies, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.taches.ideeVault);
                }}
                cameleonsReussis={progresVague1.cameleonsReussis}
                onCameleonReussi={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    cameleonsReussis: ajouterUnique(p.cameleonsReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.taches.ideeVault);
                }}
                onRetourHub={() => setVue('hub')}
              />
            )}

            {vue === 'dictionnaire' && (
              <DictionnaireVerbes26
                duosReussis={progresVague1.duosReussis}
                onDuoReussi={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    duosReussis: ajouterUnique(p.duosReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.dictionnaire.ideeVault);
                }}
              />
            )}

            {vue === 'schemas3' && (
              <ComparateurSchemas3
                schemasQuizReussis={progresKitfi.schemasQuizReussis}
                onQuizReussi={(id) => {
                  majProgresKitfi((p) => ({
                    ...p,
                    schemasQuizReussis: ajouterUnique(p.schemasQuizReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.schemas3.ideeVault);
                }}
                plansDoublesReussis={progresVague1.plansDoublesReussis}
                onPlanDoubleReussi={(id) => {
                  majProgresVague1((p) => ({
                    ...p,
                    plansDoublesReussis: ajouterUnique(p.plansDoublesReussis, id),
                  }));
                  sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.schemas3.ideeVault);
                }}
              />
            )}
          </div>

          <CarnetPocheMethodo
            ouvert={carnetPocheOuvert}
            onFermer={() => setCarnetPocheOuvert(false)}
          />
          <BanqueIdeesBac
            ouvert={banqueIdeesOuverte}
            onFermer={() => setBanqueIdeesOuverte(false)}
            idees={ideesBac}
            onAjouterIdeePersonnelle={ajouterIdeePersonnelle}
            onBasculerRevisee={basculerIdeeRevisee}
            onSupprimerPersonnelle={supprimerIdeePerso}
          />
        </FocusShell>
      </>
    );
  }

  // ── واجهة «منهجية البوصلة» الصافية: 3 مناطق فقط ──
  const hubBody = (
    <div className="space-y-4" data-testid="methodologie-hub">
      {/* المنطقة 1: شريط فرعي مضغوط (48px) مع «كراس الجيب» وقائمة «أدوات ▾» المطويّة */}
      <div className="relative flex min-h-[48px] items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {!enPagePrincipale && (
            <button
              type="button"
              onClick={onFermer}
              aria-label="رجوع"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-paper text-ink transition hover:border-forest"
            >
              <IcoRetour />
            </button>
          )}
          <h1 className="font-naskh truncate text-lg font-black text-ink">منهجية البوصلة</h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCarnetPocheOuvert(true)}
            data-testid="btn-carnet-poche-methodo"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-forest transition hover:border-forest"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>كراس الجيب</span>
          </button>

          <button
            type="button"
            onClick={() => setOutilsMenuOuvert((v) => !v)}
            aria-expanded={outilsMenuOuvert}
            aria-haspopup="menu"
            data-testid="btn-outils-methodo"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
          >
            <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>أدوات</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {outilsMenuOuvert && (
          <div
            role="menu"
            data-testid="menu-outils-methodo"
            className="absolute left-0 top-12 z-30 w-56 rounded-2xl border border-line bg-paper p-1.5 shadow-xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOutilsMenuOuvert(false);
                setBanqueIdeesOuverte(true);
              }}
              className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>بنك أفكاري</span>
              <BdiLtr className="tnum text-mute">{nb(ideesBac.length)}</BdiLtr>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => setVue('dictionnaire')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>محلّل X-Ray و 26 فعلًا</span>
              <ChevronLeft className="h-3.5 w-3.5 text-mute" aria-hidden="true" />
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => setVue('diagnostic')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>تشخيص 3 د</span>
              <ChevronLeft className="h-3.5 w-3.5 text-mute" aria-hidden="true" />
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => setVue('sprint')}
              className="flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>سبرينت 2 د (5 فخاخ)</span>
              {!peutOuvrirVueMethodo('sprint', passActif) ? (
                <Lock className="h-3.5 w-3.5 text-honey-ink" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5 text-mute" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* المنطقة 2: بطاقة أولوية وحيدة (زر أخضر رئيسي واحد فقط في الشاشة) */}
      <section
        data-testid="methodologie-hero-unique"
        className="rounded-2xl border border-forest/30 bg-paper p-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
          <span className="text-forest">{hero.badge}</span>
          <span
            className={`tnum font-black ${
              hero.pointsVal.trim().startsWith('-') ? 'text-clay' : 'text-forest'
            }`}
          >
            <BdiLtr>{hero.pointsVal.replace(/\s*ن$/, '')}</BdiLtr> ن
          </span>
        </div>

        <h2 className="font-naskh mt-1.5 text-base font-black leading-snug text-ink sm:text-lg">
          {hero.titre}
        </h2>
        <p className="mt-1 text-xs font-medium leading-relaxed text-ink-soft">
          {hero.description}
        </p>

        <button
          type="button"
          data-testid="methodologie-hero-cta"
          onClick={() => setVue(hero.cibleVue as VueLabo)}
          className="btn btn-primary mt-3.5 min-h-[44px] w-full text-sm font-extrabold"
        >
          {hero.ctaLabel}
        </button>
      </section>

      {/* المنطقة 3: المراحل الـ 4 + صفوف الورشات النظيفة (بلا أرقام ضخمة مخيفة ولا تكرار قفل) */}
      <section className="space-y-3" aria-label="مراحل منهجية البوصلة">
        <div
          role="tablist"
          aria-label="المراحل الأربع"
          className="grid grid-cols-4 gap-1.5 rounded-2xl border border-line bg-bg/70 p-1"
        >
          {ETAPES_COURTES.map((etape) => {
            const active = etapeHubActive === etape.id;
            const c = snapshot.parEtape[etape.id];
            const terminee = c.total > 0 && c.faits >= c.total;
            return (
              <button
                key={etape.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`tab-etape-${etape.id}`}
                onClick={() => setEtapeHubActive(etape.id)}
                className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'bg-paper text-forest shadow-sm'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                <span className="truncate">{etape.label}</span>
                {terminee && <Check className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
          {outilsEtapeActive.map((outil) => {
            const c = compteurLigne(outil.id);
            const verrouille = !peutOuvrirVueMethodo(outil.id, passActif);
            const termine = !verrouille && c.total > 0 && c.faits >= c.total;

            return (
              <button
                key={outil.id}
                type="button"
                data-testid={`row-outil-${outil.id}`}
                onClick={() => setVue(outil.id)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-bg/60 ${
                  verrouille ? 'opacity-80' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-ink">{outil.titre}</p>
                  <p className="mt-0.5 truncate text-xs font-medium text-ink-soft">
                    {outil.resume}
                  </p>
                </div>

                <span className="shrink-0" aria-hidden="true">
                  {verrouille ? (
                    <Lock className="h-4 w-4 text-honey-ink" />
                  ) : termine ? (
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-sage-soft text-forest">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <ChevronLeft className="h-4 w-4 text-mute" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
      <BanqueIdeesBac
        ouvert={banqueIdeesOuverte}
        onFermer={() => setBanqueIdeesOuverte(false)}
        idees={ideesBac}
        onAjouterIdeePersonnelle={ajouterIdeePersonnelle}
        onBasculerRevisee={basculerIdeeRevisee}
        onSupprimerPersonnelle={supprimerIdeePerso}
      />
    </div>
  );

  if (enPagePrincipale) {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-2.5 sm:px-6 lg:pb-12">
        {hubBody}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-20 text-ink">
      <main className="mx-auto max-w-3xl px-4 pt-3 sm:px-6">{hubBody}</main>
    </div>
  );
}
