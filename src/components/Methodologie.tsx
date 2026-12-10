// منهجية البوصلة — مسار ورقة البكالوريا في 4 خطوات موجّهة (اقرأ ← خطّط ← حرّر ← صحّح) + قاموس 26 فعلًا
// يحافظ على فتح «مختبر الفضول» (Boussole) عند الدخول بدون modeInitial='niveaux'.
import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, Lock, SlidersHorizontal } from 'lucide-react';
import Boussole from './Boussole';
import FocusShell from './FocusShell';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirVueMethodo,
} from '../utils/passBac';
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
import {
  type CasDocument,
  type CopieCorrecteur,
} from '../data/methodologie/laboReponse';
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
  type VueAtelierGuide,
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
} from '../data/methodologie/statsMethodoUnifiees';
import {
  calculerRadarFuites,
  chargerRadarFuites,
  EVENT_RADAR_FUITES_MAJ,
  type DiagnosticRadarFuites,
} from '../utils/radarFuites';
import { BdiLtr } from './BdiLtr';
import { nb } from '../utils/dates';
import type { Qualite } from '../utils/srs';
import type { BoussoleAttemptEvent } from '../types/boussoleBridge';

interface Props {
  onFermer: () => void;
  /** 'boussole' = مختبر الفضول، 'niveaux' = الدخول المباشر إلى «منهجية البوصلة» */
  modeInitial?: 'boussole' | 'niveaux';
  /** عندما تُعرض كصفحة رئيسية مستقلة داخل التبويب الرئيسي «منهجية البوصلة» */
  enPagePrincipale?: boolean;
  /** الدخول المباشر إلى مسار معيّن من المسارات الأربعة */
  pisteInitiale?: EtapeParcoursMethodo;
  /** الدخول المباشر إلى ورشة معيّنة (مثل briques أو rayonsX أو dictionnaire) */
  vueInitiale?: string;
  /** الدخول المباشر إلى «سبرينت الورقة السريع» (+1.25 ن في دقيقتين) من شاشة البداية */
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
  uniteInitiale?: string;
}

type VueLabo =
  | 'boussole'
  | 'hub'
  | 'sprint'
  | 'simulateur'
  | 'diagnostic'
  | 'surligneur'
  | 'taches'
  | 'verbes'
  | 'radarDoc'
  | 'briques'
  | 'analyseProf'
  | 'squelettes'
  | 'conclusions'
  | 'validation'
  | 'documents'
  | 'studioTexte'
  | 'redactionZeroPiege'
  | 'schemas3'
  | 'rayonsX'
  | 'gestionTemps'
  | 'traducteur'
  | 'correcteur'
  | 'dictionnaire';

interface MetaOutil {
  id: Exclude<VueLabo, 'boussole' | 'hub' | 'sprint' | 'simulateur' | 'diagnostic' | 'dictionnaire'>;
  etape: EtapeParcoursMethodo;
  titre: string;
  sousTitre: string;
  description: string;
  estNouveau?: boolean;
}

interface MetaEtape {
  id: EtapeParcoursMethodo;
  numero: string;
  titreCourt: string;
  titreComplet: string;
  momentPapier: string;
  outilParDefaut: MetaOutil['id'];
}

const ETAPES_PARCOURS: MetaEtape[] = [
  {
    id: 'etape1',
    numero: '01',
    titreCourt: '1. اقرأ',
    titreComplet: 'فكّ السياق والتعليمة',
    momentPapier: 'الدقائق الأولى',
    outilParDefaut: 'surligneur',
  },
  {
    id: 'etape2',
    numero: '02',
    titreCourt: '2. استغلّ',
    titreComplet: 'استغلال الوثائق والمنحنيات',
    momentPapier: 'المسوّدة بالأرقام',
    outilParDefaut: 'radarDoc',
  },
  {
    id: 'etape3',
    numero: '03',
    titreCourt: '3. حرّر',
    titreComplet: 'النص العلمي والرسوم',
    momentPapier: 'ورقة الإجابة',
    outilParDefaut: 'studioTexte',
  },
  {
    id: 'etape4',
    numero: '04',
    titreCourt: '4. صحّح',
    titreComplet: 'المراجعة بعين المصحّح',
    momentPapier: 'قبل التسليم',
    outilParDefaut: 'rayonsX',
  },
];

const OUTILS_PARCOURS: MetaOutil[] = [
  // الخطوة 1
  {
    id: 'surligneur',
    etape: 'etape1',
    titre: 'المسطّر الذكي والمشكل',
    sousTitre: 'تسطير الكلمات',
    description: 'سطّر المعطيات المفتاحية وصُغ المشكل العلمي.',
  },
  {
    id: 'taches',
    etape: 'etape1',
    titre: 'مغلقة أم مفتوحة؟',
    sousTitre: 'نوع التعليمة',
    description: 'ميّز خطوات التعليمة المفتوحة وتجنّب الفخّ.',
  },
  {
    id: 'verbes',
    etape: 'etape1',
    titre: 'فكّ التعليمة السريع',
    sousTitre: 'الأفعال المتقاربة',
    description: 'فرّق بين حلّل وفسّر، قارن واستنتج.',
  },
  // الخطوة 2
  {
    id: 'radarDoc',
    etape: 'etape2',
    titre: 'رادار الوثيقة السريع',
    sousTitre: 'فحص الوثيقة',
    description: 'افحص أيّ وثيقة بكالوريا في 3 خطوات.',
  },
  {
    id: 'briques',
    etape: 'etape2',
    titre: 'لبنات الجواب باللمس',
    sousTitre: 'بناء الفقرة',
    description: 'ركّب فقرة 20/20 باللمس دون كتابة طويلة.',
  },
  {
    id: 'analyseProf',
    etape: 'etape2',
    titre: 'التحليل على المنحنى',
    sousTitre: 'قراءة المنحنى',
    description: 'انقر النقاط الحرجة وحرّر التحليل الرباعي.',
  },
  {
    id: 'squelettes',
    etape: 'etape2',
    titre: 'هياكل خطّة الحلّ',
    sousTitre: 'تنظيم المسوّدة',
    description: 'رتّب خطوات الحلّ قبل كتابة الإجابة.',
  },
  {
    id: 'conclusions',
    etape: 'etape2',
    titre: 'الاستنتاج والعلاقة',
    sousTitre: 'ضبط الاستنتاج',
    description: 'افصل التفكيك عن العلاقة وتجنّب «يدلّ على».',
  },
  {
    id: 'validation',
    etape: 'etape2',
    titre: 'المصادقة على الفرضيات',
    sousTitre: 'تأكيد ونفي',
    description: 'احسم مصير كلّ فرضية شكلًا بعد شكل.',
  },
  {
    id: 'documents',
    etape: 'etape2',
    titre: 'مختبر الوثائق الكامل',
    sousTitre: 'وثائق الوحدات',
    description: 'تدرّب على منحنيات وجداول مع سلم التنقيط.',
  },
  // الخطوة 3
  {
    id: 'redactionZeroPiege',
    etape: 'etape3',
    titre: 'محرّر الجملة الوزارية',
    sousTitre: 'تنظيف الصياغة',
    description: 'أصلِح جملًا مليئة بفخاخ المصحّح بيدك.',
  },
  {
    id: 'studioTexte',
    etape: 'etape3',
    titre: 'استوديو النص العلمي',
    sousTitre: 'بناء النص',
    description: 'اشطب الدخلاء ورتّب العرض بالروابط المنطقية.',
  },
  {
    id: 'schemas3',
    etape: 'etape3',
    titre: 'المخطّط المزدوج والرسوم',
    sousTitre: 'الجزء III',
    description: 'ابنِ مخطّطًا مزدوجًا وفرّق بين الرسوم الثلاثة.',
  },
  // الخطوة 4
  {
    id: 'rayonsX',
    etape: 'etape4',
    titre: 'قلم الأستاذ المصحّح',
    sousTitre: 'تقدير النقطة',
    description: 'انزل مكان المصحّح وقدّر كلّ 0.25 نقطة.',
  },
  {
    id: 'traducteur',
    etape: 'etape4',
    titre: 'مترجم المصطلح الوزاري',
    sousTitre: 'استبدال الممنوع',
    description: 'حوّل العبارات المرفوضة إلى صياغة وزارية.',
  },
  {
    id: 'gestionTemps',
    etape: 'etape4',
    titre: 'بوصلة وقت القاعة',
    sousTitre: 'إدارة 4سا30',
    description: 'وزّع وقتك على التمارين وعالج التأخّر.',
  },
  {
    id: 'correcteur',
    etape: 'etape4',
    titre: 'عين المصحّح',
    sousTitre: 'أخطاء الأوراق',
    description: 'اصطد الأخطاء القاتلة في نسخ التلاميذ.',
  },
];

// السلّم الخطّي الموصى به لكل مسار (3 مستويات مركّزة L1 → L2 → L3 بلا ازدحام)
const LADDER_PAR_ETAPE: Record<EtapeParcoursMethodo, MetaOutil['id'][]> = {
  etape1: ['surligneur', 'taches', 'verbes'],
  etape2: ['radarDoc', 'briques', 'analyseProf'],
  etape3: ['redactionZeroPiege', 'studioTexte', 'schemas3'],
  etape4: ['rayonsX', 'traducteur', 'gestionTemps'],
};

const VUES_DIRECTES_VALIDES = new Set<VueLabo>([
  'hub',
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
  uniteInitiale,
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
    setVueBrut(cible);
  };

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
  const [filiere, setFiliere] = useState<FiliereBac>(() => chargerFiliereBac());
  const [radarFuites, setRadarFuites] = useState<DiagnosticRadarFuites>(() =>
    calculerRadarFuites(chargerRadarFuites()),
  );
  const [diagnostic, setDiagnostic] = useState<ResultatDiagnosticMethodo | null>(() =>
    chargerDiagnosticMethodo(),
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
  const [banqueIdeesOuverte, setBanqueIdeesOuverte] = useState(false);
  const [etapeHubActive, setEtapeHubActive] = useState<EtapeParcoursMethodo>(
    pisteInitiale ?? 'etape1',
  );
  const [afficherExtrasEtape, setAfficherExtrasEtape] = useState(false);
  const [menuOutilsOuvert, setMenuOutilsOuvert] = useState(false);
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);

  useEffect(() => {
    const majRadar = () => setRadarFuites(calculerRadarFuites(chargerRadarFuites()));
    const majFiliere = () => setFiliere(chargerFiliereBac());
    window.addEventListener(EVENT_RADAR_FUITES_MAJ, majRadar);
    window.addEventListener('filiere-bac-maj', majFiliere);
    window.addEventListener('storage', majRadar);
    window.addEventListener('storage', majFiliere);
    return () => {
      window.removeEventListener(EVENT_RADAR_FUITES_MAJ, majRadar);
      window.removeEventListener('filiere-bac-maj', majFiliere);
      window.removeEventListener('storage', majRadar);
      window.removeEventListener('storage', majFiliere);
    };
  }, []);

  useEffect(() => {
    setAfficherExtrasEtape(false);
  }, [etapeHubActive]);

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
    const id = `perso-${Date.now()}`;
    sauverIdeeBac({
      id,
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

  // مسار «مختبر الفضول التفاعلي» — يبقى محفوظًا كما هو
  if (vue === 'boussole') {
    return (
      <Boussole
        onFermer={onFermer}
        onAteliers={() => setVue('hub')}
        onUltimes={onOuvrirUltimes}
        onBoussoleEvent={onBoussoleEvent}
        uniteInitiale={uniteInitiale}
      />
    );
  }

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

  const carteGps = calculerHeroUniqueMethodo(radarFuites, diagnostic);

  function compterOutil(id: MetaOutil['id']): { faits: number; total: number } {
    return snapshot.parOutil[id];
  }

  function compterEtape(etapeId: EtapeParcoursMethodo): { faits: number; total: number } {
    return snapshot.parEtape[etapeId];
  }

  function titreVueActive(v: VueLabo): string {
    if (v === 'diagnostic') return 'تشخيص نقطة ضعفك (3 د)';
    if (v === 'sprint') return 'سبرينت 2 د (5 فخاخ)';
    if (v === 'simulateur') return 'محاكي التمرين 5–7–8';
    if (v === 'dictionnaire') return 'محلّل التعليمة X-Ray';
    return OUTILS_PARCOURS.find((o) => o.id === v)?.titre ?? 'ورشة المنهجية';
  }

  function progresVueActive(v: VueLabo): { faits: number; total: number } {
    if (v === 'diagnostic') return { faits: diagnostic ? 1 : 0, total: 1 };
    if (v === 'sprint') return { faits: Math.min(1, statsSprint.sprintsTermines), total: 1 };
    if (v === 'simulateur') return { faits: simReussis.length, total: EXERCICES_SIMULATEUR_BAC.length };
    if (v === 'dictionnaire') return { faits: statsVague1.duosFaits, total: statsVague1.duosTotal };
    const found = OUTILS_PARCOURS.find((o) => o.id === v);
    return found ? compterOutil(found.id) : { faits: 0, total: 1 };
  }

  const enModeFocus = vue !== 'hub';
  const cibleBacActive = CIBLE_BAC_PAR_ATELIER[vue];
  const progresFocus = enModeFocus ? progresVueActive(vue) : { faits: 0, total: 1 };
  const ideeGuideActive =
    vue in GUIDE_MOUSTAKCHIF_ATELIER
      ? GUIDE_MOUSTAKCHIF_ATELIER[vue as VueAtelierGuide].ideeVault
      : null;
  const ideeDejaDansBanque = Boolean(
    ideeGuideActive && ideesBac.some((it) => it.id === ideeGuideActive.id),
  );

  const tousOutilsEtapeActive = OUTILS_PARCOURS.filter((o) => o.etape === etapeHubActive);
  const outilsPrincipauxEtape = LADDER_PAR_ETAPE[etapeHubActive]
    .map((id) => tousOutilsEtapeActive.find((o) => o.id === id))
    .filter((o): o is MetaOutil => Boolean(o));
  const outilsExtrasEtape = tousOutilsEtapeActive.filter(
    (o) => !LADDER_PAR_ETAPE[etapeHubActive].includes(o.id),
  );
  const outilsAffiches = afficherExtrasEtape
    ? [...outilsPrincipauxEtape, ...outilsExtrasEtape]
    : outilsPrincipauxEtape;

  const modalesAuxiliaires = (
    <>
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
    </>
  );

  const hubContenu = (
    <div className="space-y-4" data-testid="methodo-hub-4steps">
      {/* 1. الشريط العلوي المدمج (48px) مع قائمة الأدوات الثانوية */}
      <header
        data-testid="methodo-hub-topbar"
        className="relative flex min-h-[48px] items-center justify-between gap-2 border-b border-line pb-2.5"
      >
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onFermer}
            data-testid="btn-retour-methodo-hub"
            aria-label="رجوع إلى الباك والمنهجية"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-forest"
          >
            <span aria-hidden="true">→</span>
            <span>رجوع</span>
          </button>
          <h1 className="font-naskh truncate text-base font-black text-ink sm:text-lg">
            منهجية البوصلة
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCarnetPocheOuvert(true)}
            data-testid="btn-carnet-poche"
            className="min-h-[40px] rounded-xl border border-forest/30 bg-sage-soft/55 px-2.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
          >
            كراس الجيب
          </button>
          <button
            type="button"
            onClick={() => setMenuOutilsOuvert((v) => !v)}
            data-testid="btn-menu-outils-methodo"
            aria-expanded={menuOutilsOuvert}
            aria-label="أدوات إضافية للمنهجية"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>أدوات</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform ${menuOutilsOuvert ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {menuOutilsOuvert && (
          <div
            data-testid="menu-outils-methodo"
            className="absolute left-0 top-[54px] z-30 w-60 rounded-2xl border border-line bg-paper p-2 shadow-lg"
          >
            <button
              type="button"
              data-testid="btn-banque-idees"
              onClick={() => {
                setMenuOutilsOuvert(false);
                setBanqueIdeesOuverte(true);
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>بنك أفكاري للباك</span>
              <BdiLtr className="tnum text-[11px] text-forest">{nb(ideesBac.length)}</BdiLtr>
            </button>
            <button
              type="button"
              data-testid="btn-ouvrir-xray"
              onClick={() => {
                setMenuOutilsOuvert(false);
                setVue('dictionnaire');
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>محلّل التعليمة X-Ray</span>
              <ChevronLeft className="h-4 w-4 text-mute" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="btn-ouvrir-sprint"
              onClick={() => {
                setMenuOutilsOuvert(false);
                setVue('sprint');
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>سبرينت 2 د (5 فخاخ)</span>
              <ChevronLeft className="h-4 w-4 text-mute" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="btn-ouvrir-simulateur"
              onClick={() => {
                setMenuOutilsOuvert(false);
                setVue('simulateur');
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-right text-xs font-extrabold text-ink transition hover:bg-bg"
            >
              <span>محاكي التمرين 5–7–8</span>
              {!passActif ? (
                <Lock className="h-3.5 w-3.5 text-honey-ink" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4 text-mute" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </header>

      {/* 2. بطاقة البطل الوحيدة (مصدر واحد بلا تضارب، وزرّ أخضر وحيد) */}
      <section
        data-testid="carte-gps-methodo"
        className="carte border-forest/30 bg-paper p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-forest">{carteGps.badge}</p>
          <span
            className={`tnum rounded-lg px-2 py-0.5 text-xs font-black ${
              carteGps.source === 'radar'
                ? 'bg-clay-soft/60 text-clay'
                : 'bg-honey-soft text-honey-ink'
            }`}
          >
            <BdiLtr>{carteGps.pointsVal.replace(/\s*ن$/, '')}</BdiLtr> ن
          </span>
        </div>

        <h2 className="font-naskh mt-1.5 text-lg font-black leading-snug text-ink">
          {carteGps.titre}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {carteGps.description}
        </p>

        <button
          type="button"
          onClick={() => {
            setEtapeHubActive(carteGps.cibleEtape);
            setVue(carteGps.cibleVue as VueLabo);
          }}
          data-testid="cta-principal-methodo"
          className="btn btn-primary mt-3.5 min-h-[48px] w-full px-5 text-sm font-extrabold"
        >
          {carteGps.ctaLabel}
        </button>
      </section>

      {/* 3. المسار في 4 خطوات نظيفة (بلا مقامات ضخمة ولا تكرار شارات) */}
      <section className="space-y-3" aria-label="مسار ورقة البكالوريا">
        <div
          className="grid grid-cols-4 gap-1.5"
          role="tablist"
          aria-label="خطوات ورقة البكالوريا"
        >
          {ETAPES_PARCOURS.map((etape) => {
            const actif = etapeHubActive === etape.id;
            const c = compterEtape(etape.id);
            const etapeFinie = c.total > 0 && c.faits >= c.total;
            return (
              <button
                key={etape.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => setEtapeHubActive(etape.id)}
                className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-black transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary shadow-sm'
                    : 'border-line bg-paper text-ink hover:border-forest/45'
                }`}
              >
                <span className="truncate">{etape.titreCourt}</span>
                {etapeFinie && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2" role="list">
          {outilsAffiches.map((outil) => {
            const c = compterOutil(outil.id);
            const termine = c.total > 0 && c.faits >= c.total;
            const verrouille = !peutOuvrirVueMethodo(outil.id, passActif);
            return (
              <button
                key={outil.id}
                type="button"
                role="listitem"
                onClick={() => setVue(outil.id)}
                aria-label={`${outil.titre}${verrouille ? ' — Pass Bac' : ''}`}
                className="carte flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:border-forest"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-naskh truncate text-sm font-black text-ink sm:text-base">
                    {outil.titre}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-ink-soft">
                    {outil.description}
                  </p>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg text-ink-soft">
                  {termine ? (
                    <Check className="h-4.5 w-4.5 text-forest" aria-label="منجزة" />
                  ) : verrouille ? (
                    <Lock className="h-4 w-4 text-honey-ink" aria-label="Pass Bac" />
                  ) : (
                    <ChevronLeft className="h-4.5 w-4.5 text-forest" aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {outilsExtrasEtape.length > 0 && (
          <button
            type="button"
            data-testid="btn-toggle-extras-etape"
            onClick={() => setAfficherExtrasEtape((v) => !v)}
            className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-paper/70 px-3 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
          >
            <span>
              {afficherExtrasEtape
                ? 'إخفاء الورشات الإضافية'
                : `ورشات إضافية (${nb(outilsExtrasEtape.length)})`}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${afficherExtrasEtape ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </section>
    </div>
  );

  const atelierActifContenu = (
    <>

      {/* جسر الفوز بعد إنجاز عنصر في الورشة: النقاط المحمية + حفظ بلمسة + تطبيق فوري على سؤال باك حقيقي */}
      {enModeFocus && victoireVue === vue && cibleBacActive && (
        <aside
          data-testid="methodo-victory-bridge"
          className="mb-4 rounded-2xl border border-forest/35 bg-sage-soft/55 p-3.5 shadow-sm"
          role="status"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-black text-forest">
              ✓ أحسنت! حميت <BdiLtr>{cibleBacActive.pointsProteges}</BdiLtr> على ورقة الباك
            </p>
            <span className="text-[11px] font-bold text-ink-soft">
              {cibleBacActive.labelBac}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ideeGuideActive && (
              <button
                type="button"
                onClick={() => sauverIdeeBac(ideeGuideActive)}
                disabled={ideeDejaDansBanque}
                className="min-h-[36px] rounded-xl border border-honey-line bg-paper px-3 text-[11px] font-extrabold text-honey-ink transition hover:bg-honey-soft disabled:opacity-70"
              >
                {ideeDejaDansBanque ? '✓ القاعدة محفوظة في بنكك' : 'احفظ القاعدة في بنك أفكاري'}
              </button>
            )}
            {onOuvrirSujetBacCible && (
              <button
                type="button"
                onClick={() =>
                  onOuvrirSujetBacCible(cibleBacActive.sujetId, cibleBacActive.exoNum)
                }
                data-testid="btn-victory-apply-bac"
                className="btn btn-primary min-h-[36px] px-3.5 text-[11px] font-extrabold"
              >
                طبّقها الآن على سؤال باك حقيقي ←
              </button>
            )}
          </div>
        </aside>
      )}

      {/* سبرينت الورقة السريع (5 فخاخ · 2 د) */}
      {vue === 'sprint' && (
        <SprintMethodoRapide
          statsStockees={statsSprint}
          onTerminerSprint={(score, pointsSauves) => {
            enregistrerSprint(score, pointsSauves);
            setVictoireVue('sprint');
          }}
          onAllerOutil={(outil) => setVue(outil)}
          onRetourHub={() => setVue('hub')}
        />
      )}

      {/* محاكي خريطة التمرين الحقيقي 5–7–8 + لوح الأدلة الحيّ */}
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

      {/* تشخيص المنهجية في 3 دقائق */}
      {vue === 'diagnostic' && (
        <DiagnosticMethodo3Min
          resultatExistant={diagnostic}
          onTerminer={enregistrerDiagnostic}
          onAllerOutil={(outil) => setVue(outil)}
          onRetourHub={() => setVue('hub')}
        />
      )}

      {/* الورشات التطبيقية */}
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

      {/* الورشات الست السابقة مدمجة في نفس المسار بسلاسة */}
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
    </>
  );

  if (enModeFocus) {
    return (
      <>
        <FocusShell
          testId="methodo-focus-shell"
          titre={titreVueActive(vue)}
          progression={
            progresFocus.total > 0
              ? { actuel: progresFocus.faits, total: progresFocus.total }
              : undefined
          }
          onQuitter={() => setVue('hub')}
          labelQuitter="العودة إلى مسار المنهجية"
          onAide={() => setCarnetPocheOuvert(true)}
          aideLabel="كراس الجيب المنهجي"
          maxWidthClass="max-w-3xl"
        >
          {atelierActifContenu}
        </FocusShell>
        {modalesAuxiliaires}
      </>
    );
  }

  if (enPagePrincipale) {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-2.5 sm:px-6 lg:pb-12">
        {hubContenu}
        {modalesAuxiliaires}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-20 text-ink">
      <main className="mx-auto max-w-3xl px-4 pt-3 sm:px-6">
        {hubContenu}
      </main>
      {modalesAuxiliaires}
    </div>
  );
}
