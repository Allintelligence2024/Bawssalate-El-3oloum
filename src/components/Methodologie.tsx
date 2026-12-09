// منهجية البوصلة — مسار ورقة البكالوريا في 4 خطوات موجّهة (اقرأ ← خطّط ← حرّر ← صحّح) + قاموس 26 فعلًا
// يحافظ على فتح «مختبر الفضول» (Boussole) عند الدخول بدون modeInitial='niveaux'.
import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import Boussole from './Boussole';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirVueMethodo,
} from '../utils/passBac';
import { IcoMethodologieBoussole, IcoRetour } from './Icones';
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
import CarteRadarFuites from './CarteRadarFuites';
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
  VERBES_ADAIYA_26,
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
  CAPSULES_SNV,
  FILIERES_BAC,
  calculerStatsVague1,
  chargerDiagnosticMethodo,
  chargerFiliereBac,
  chargerProgresVague1,
  sauvegarderDiagnosticMethodo,
  sauvegarderFiliereBac,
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
  CONSEIL_MOUSTAKCHIF_ETAPE,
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
  calculerCarteGpsMethodo,
  CIBLE_BAC_PAR_ATELIER,
} from '../data/methodologie/statsMethodoUnifiees';
import { BdiLtr } from './BdiLtr';
import { nb } from '../utils/dates';
import type { Qualite } from '../utils/srs';
import type { BoussoleAttemptEvent } from '../types/boussoleBridge';

const LTR_FLEX = { direction: 'ltr' } as const;

function Ratio({ faits, total, className = '' }: { faits: number; total: number; className?: string }) {
  return (
    <span
      dir="ltr"
      style={LTR_FLEX}
      className={`tnum inline-flex flex-row items-center gap-1 ${className}`}
    >
      <span>{nb(faits)}</span>
      <span>/</span>
      <span>{nb(total)}</span>
    </span>
  );
}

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
    titreCourt: '1. اقرأ الموضوع',
    titreComplet: 'اقرأ السياق وفكّ التعليمة بقلم ملوّن',
    momentPapier: 'الدقائق 0–10 على ورقة الموضوع',
    outilParDefaut: 'surligneur',
  },
  {
    id: 'etape2',
    numero: '02',
    titreCourt: '2. خطّط واستغلّ',
    titreComplet: 'اقرأ المنحنى كأستاذ وارسم خطّة الحلّ بدقّة',
    momentPapier: 'المسوّدة واستغلال الوثائق بالأرقام',
    outilParDefaut: 'radarDoc',
  },
  {
    id: 'etape3',
    numero: '03',
    titreCourt: '3. حرّر وارسم',
    titreComplet: 'حرّر نصّك العلمي واضبط رسومك ومخطّطاتك',
    momentPapier: 'التحرير النظيف على ورقة الإجابة',
    outilParDefaut: 'studioTexte',
  },
  {
    id: 'etape4',
    numero: '04',
    titreCourt: '4. صحّح واضمن 20',
    titreComplet: 'راجع بعين المصحّح واحمِ كلّ 0.25 نقطة',
    momentPapier: 'المراجعة الأخيرة قبل تسليم الورقة',
    outilParDefaut: 'rayonsX',
  },
];

const OUTILS_PARCOURS: MetaOutil[] = [
  // الخطوة 1
  {
    id: 'surligneur',
    etape: 'etape1',
    titre: 'المسطّر الذكي + صياغة المشكل',
    sousTitre: 'هامش المسوّدة الحيّ + مدقّق المشكل',
    description: 'سطّر الكلمات المشفّرة ليمتلئ هامش مسوّدتك، ثم صُغ المشكل العلمي بيدك بتقييم فوري.',
    estNouveau: true,
  },
  {
    id: 'taches',
    etape: 'etape1',
    titre: 'مغلقة أم مفتوحة؟ + الحِربائية',
    sousTitre: 'بسيطة مقابل مركّبة · رادار الأفعال',
    description: 'اكتشف الخطوات المخفية في التعليمة المفتوحة، وتعرّف على الأفعال الحِربائية التي يتبدّل معناها حسب السياق.',
    estNouveau: true,
  },
  {
    id: 'verbes',
    etape: 'etape1',
    titre: 'فكّ التعليمة السريع',
    sousTitre: 'الأفعال المتقاربة',
    description: 'ميّز بسرعة بين حلّل ≠ فسّر، استخرج ≠ حدّد، قارن ≠ استنتج.',
  },
  // الخطوة 2
  {
    id: 'radarDoc',
    etape: 'etape2',
    titre: 'رادار الوثيقة في 15 ثانية',
    sousTitre: 'الشاهد ← القاموس (أعمدة≠منحنى) ← فقط',
    description: 'تدرّب بقيادة المستكشف على فحص أيّ وثيقة بكالوريا في 3 نقرات وتفادي فخّ الأعمدة المنفصلة والتعميم الزائد.',
    estNouveau: true,
  },
  {
    id: 'briques',
    etape: 'etape2',
    titre: 'لبنات جواب الباك باللمس (الحزام 2)',
    sousTitre: 'حلّل · فسّر · صادق · نص علمي في 45ث',
    description: 'ركّب فقرة 20/20 باللمس عبر 6–8 لبنات علمية وتجنّب لبنات الفخّ — بلا كتابة طويلة على الهاتف.',
    estNouveau: true,
  },
  {
    id: 'analyseProf',
    etape: 'etape2',
    titre: 'مختبر التحليل الحقيقي على المنحنى',
    sousTitre: 'نقر المنحنى + تصحيح وزاري 2.00ن',
    description: 'انقر النقاط الحرجة فوق منحنى بكالوريا حقيقي، وحرّر التحليل الرباعي مع رادار الكلمات الممنوعة وتنقيط الأستاذ المباشر.',
    estNouveau: true,
  },
  {
    id: 'squelettes',
    etape: 'etape2',
    titre: 'مهندس الهياكل الفارغة',
    sousTitre: 'خطة الحلّ في 30 ثانية',
    description: 'انظر لهيكل الوثائق والتعليمة ورتّب خطة المسوّدة الصحيحة قبل الغرق في التفاصيل.',
  },
  {
    id: 'conclusions',
    etape: 'etape2',
    titre: 'مصنع الاستنتاج والعلاقة ≠ التفسير',
    sousTitre: 'فصل التفكيك عن العلاقة والتفسير · فخّ «يدلّ على»',
    description: 'افصل بدقة بين التفكيك والعلاقة والتفسير، وتدرّب على صياغة استنتاج 20/20 دون إعادة وصف للأرقام.',
    estNouveau: true,
  },
  {
    id: 'validation',
    etape: 'etape2',
    titre: 'المصادقة التدريجية على الفرضيات',
    sousTitre: 'شكلًا بعد شكل · الجزء II',
    description: 'احسم مصير كلّ فرضية (تُؤكَّد ✓ / قيد الانتظار ؟ / تُنفى ✕) خطوة بخطوة وصولًا للتركيب النهائي.',
    estNouveau: true,
  },
  {
    id: 'documents',
    etape: 'etape2',
    titre: 'مختبر الوثائق وبناء الجواب',
    sousTitre: 'وثائق الـ 11 وحدة',
    description: 'افحص منحنيات وجداول حقيقية من كل الوحدات وركّب جوابًا مضمونًا مع سلم التنقيط.',
  },
  // الخطوة 3
  {
    id: 'studioTexte',
    etape: 'etape3',
    titre: 'استوديو النص العلمي',
    sousTitre: 'شطب الدخلاء ← ترتيب العرض بالروابط',
    description: 'اشطب الأفكار الدخيلة، رتّب فقرات العرض زمنيًا (↑/↓) مع الروابط المنطقية وابنِ ورقة 20/20.',
  },
  {
    id: 'redactionZeroPiege',
    etape: 'etape3',
    titre: 'محرّر الجملة الوزارية بلا فخاخ',
    sousTitre: 'رادار البشير + كتفي + أيوب الحيّ',
    description: 'أصلِح مسوّدات مليئة بفخاخ البكالوريا بيدك أمام 4 مؤشّرات صامتة حتى تبلغ صياغة 20/20.',
    estNouveau: true,
  },
  {
    id: 'schemas3',
    etape: 'etape3',
    titre: 'باني المخطط المزدوج الحيّ + الـ 3 رسوم',
    sousTitre: 'لوح رسم حيّ للجزء III · وظيفي · تفسيري',
    description: 'وزّع البطاقات وشاهد المخطط المزدوج (طبيعي | خلل/دواء) يُرسم حيًّا أمامك بأسهمه وعلامات التثبيط.',
    estNouveau: true,
  },
  // الخطوة 4
  {
    id: 'rayonsX',
    etape: 'etape4',
    titre: 'قلم الأستاذ المصحّح 0.25ن',
    sousTitre: 'قدّر العلامة بنفسك وقارن بسلم الوزارة',
    description: 'انزل مكان الأستاذ المصحّح: امنح كلّ جملة علامتها بقلمك الأحمر ثم قارن دقّتك بسلم التنقيط الرسمي.',
    estNouveau: true,
  },
  {
    id: 'gestionTemps',
    etape: 'etape4',
    titre: 'بوصلة وقت القاعة (4سا30) + 5 قرارات',
    sousTitre: 'توقيت أ. شاوش + خطة إنقاذ التأخّر',
    description: 'اضبط توزيع وقت التمارين 5–7–8، اختبر خطة إنقاذ التأخّر، وتدرّب على 5 مواقف حقيقية داخل القاعة.',
    estNouveau: true,
  },
  {
    id: 'traducteur',
    etape: 'etape4',
    titre: 'مترجم المصطلح الوزاري',
    sousTitre: 'حرّر بيدك + مدقّق وزاري فوري',
    description: 'أعد صياغة العبارات المرفوضة بيدك بمساعدة المصطلحات العلمية والمدقّق الوزاري المباشر.',
    estNouveau: true,
  },
  {
    id: 'correcteur',
    etape: 'etape4',
    titre: 'عين المصحّح',
    sousTitre: 'اصطياد أخطاء أوراق التلاميذ',
    description: 'صحّح نسخًا حقيقية واصطد الأخطاء الأربعة القاتلة قبل أن تقع فيها يوم الامتحان.',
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
  const [afficherToutHub, setAfficherToutHub] = useState(false);
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [idxCapsule, setIdxCapsule] = useState(0);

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

  function changerFiliere(f: FiliereBac) {
    setFiliere(f);
    sauvegarderFiliereBac(f);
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
      />
    );
  }

  const stats = calculerStatsLabo(progres);
  const statsPro = calculerStatsKitfiPro(progresPro);
  const statsVague1 = calculerStatsVague1(progresVague1);

  const faitsKitfi =
    progresKitfi.tachesReussies.length + progresKitfi.schemasQuizReussis.length;
  const totalKitfi = DEFIS_TACHES_METHODO.length + QUIZ_SCHEMAS_3.length;

  const totalFaitsUnifie =
    stats.totalFaits +
    faitsKitfi +
    statsPro.totalFaits +
    statsVague1.totalFaits +
    analysesProfReussies.length +
    radarReussis.length +
    redactionZeroReussis.length +
    tempsReussis.length;
  const totalGlobalUnifie =
    stats.totalGlobal +
    totalKitfi +
    statsPro.totalGlobal +
    statsVague1.totalGlobal +
    CAS_ANALYSE_PROF.length +
    CAS_RADAR_DOCUMENTS.length +
    CAS_REDACTION_ZERO_PIEGE.length +
    SCENARIOS_TEMPS_BAC.length;
  const pctUnifie =
    totalGlobalUnifie > 0 ? Math.round((totalFaitsUnifie / totalGlobalUnifie) * 100) : 0;

  const carteGps = calculerCarteGpsMethodo(diagnostic);
  const configFiliere = FILIERES_BAC[filiere];
  const capsuleActive = CAPSULES_SNV[idxCapsule % CAPSULES_SNV.length];

  function compterOutil(id: MetaOutil['id']): { faits: number; total: number } {
    switch (id) {
      case 'surligneur':
        return { faits: statsPro.surligneurFaits, total: statsPro.surligneurTotal };
      case 'taches':
        return {
          faits: progresKitfi.tachesReussies.length + statsVague1.cameleonsFaits,
          total: DEFIS_TACHES_METHODO.length + statsVague1.cameleonsTotal,
        };
      case 'verbes':
        return { faits: stats.verbesFaits, total: stats.verbesTotal };
      case 'radarDoc':
        return { faits: radarReussis.length, total: CAS_RADAR_DOCUMENTS.length };
      case 'briques':
        return { faits: briquesV2Reussis.length, total: DEFIS_BRIQUES_REPONSE.length };
      case 'analyseProf':
        return { faits: analysesProfReussies.length, total: CAS_ANALYSE_PROF.length };
      case 'squelettes':
        return { faits: statsPro.squelettesFaits, total: statsPro.squelettesTotal };
      case 'conclusions':
        return {
          faits: statsVague1.clausesFaites + statsVague1.conclusionsFaites,
          total: statsVague1.clausesTotal + statsVague1.conclusionsTotal,
        };
      case 'validation':
        return {
          faits: statsVague1.validationsFaites,
          total: statsVague1.validationsTotal,
        };
      case 'documents':
        return { faits: stats.documentsFaits, total: stats.documentsTotal };
      case 'studioTexte':
        return { faits: statsPro.studioFaits, total: statsPro.studioTotal };
      case 'redactionZeroPiege':
        return { faits: redactionZeroReussis.length, total: CAS_REDACTION_ZERO_PIEGE.length };
      case 'schemas3':
        return {
          faits: progresKitfi.schemasQuizReussis.length + statsVague1.plansDoublesFaits,
          total: QUIZ_SCHEMAS_3.length + statsVague1.plansDoublesTotal,
        };
      case 'rayonsX':
        return { faits: statsPro.rayonsXFaits, total: statsPro.rayonsXTotal };
      case 'gestionTemps':
        return { faits: tempsReussis.length, total: SCENARIOS_TEMPS_BAC.length };
      case 'traducteur':
        return { faits: statsPro.traducteurFaits, total: statsPro.traducteurTotal };
      case 'correcteur':
        return { faits: stats.copiesFaites, total: stats.copiesTotal };
    }
  }

  function compterEtape(etapeId: EtapeParcoursMethodo): { faits: number; total: number } {
    const outils = OUTILS_PARCOURS.filter((o) => o.etape === etapeId);
    return outils.reduce(
      (acc, o) => {
        const c = compterOutil(o.id);
        return { faits: acc.faits + c.faits, total: acc.total + c.total };
      },
      { faits: 0, total: 0 },
    );
  }

  function titreVueActive(v: VueLabo): string {
    if (v === 'diagnostic') return 'تشخيص نقطة ضعفك (3 د)';
    if (v === 'sprint') return 'سبرينت 2 د (5 فخاخ)';
    if (v === 'simulateur') return 'خريطة التمرين 5–7–8';
    if (v === 'dictionnaire') return 'محلّل التعليمة X-Ray + 26 فعلًا';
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
  const pctFocus =
    progresFocus.total > 0
      ? Math.min(100, Math.round((progresFocus.faits / progresFocus.total) * 100))
      : 0;
  const ideeGuideActive =
    vue in GUIDE_MOUSTAKCHIF_ATELIER
      ? GUIDE_MOUSTAKCHIF_ATELIER[vue as VueAtelierGuide].ideeVault
      : null;
  const ideeDejaDansBanque = Boolean(
    ideeGuideActive && ideesBac.some((it) => it.id === ideeGuideActive.id),
  );

  const contenu = (
    <>
      {/* شريط التركيز المدمج (48px) داخل أي ورشة: يزيل التكدّس العلوي ويضع الورشة مباشرة في الشاشة الأولى */}
      {enModeFocus && (
        <div
          data-testid="methodo-focus-bar"
          className={`sticky z-20 -mx-4 mb-3 border-b border-line bg-paper/95 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border ${
            enPagePrincipale ? 'top-14' : 'top-0'
          }`}
        >
          <div className="flex h-12 items-center justify-between gap-2 px-3">
            <button
              type="button"
              onClick={() => setVue('hub')}
              data-testid="btn-retour-hub-focus"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink transition hover:border-forest hover:text-forest"
            >
              <span aria-hidden="true">→</span>
              <span>خريطة المنهجية</span>
            </button>

            <p className="font-naskh min-w-0 flex-1 truncate whitespace-nowrap [text-wrap:nowrap] text-center text-xs font-black text-ink sm:text-sm">
              {titreVueActive(vue)}
            </p>

            <button
              type="button"
              onClick={() => setCarnetPocheOuvert(true)}
              data-testid="btn-carnet-poche-focus"
              className="min-h-[36px] shrink-0 rounded-xl border border-forest/30 bg-sage-soft/55 px-2.5 text-[11px] font-extrabold text-forest transition hover:bg-sage-soft"
            >
              كراس الجيب
            </button>
          </div>
          <div className="h-[3px] w-full overflow-hidden bg-line/50" aria-hidden="true">
            <div
              className="h-full bg-forest transition-all duration-300"
              style={{ width: `${Math.max(8, pctFocus)}%` }}
            />
          </div>
        </div>
      )}

      {/* الشريط العلوي المدمج (48px) في واجهة GPS الرئيسية */}
      {!enModeFocus && enPagePrincipale && (
        <header
          data-testid="methodo-hub-topbar"
          className="mb-3 flex min-h-[48px] items-center justify-between gap-2 border-b border-line pb-2.5"
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onFermer}
              data-testid="btn-retour-methodo-hub"
              aria-label="رجوع إلى المنهجية والمختبر"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-forest"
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
              className="min-h-[38px] rounded-xl border border-forest/30 bg-sage-soft/55 px-2.5 text-[11px] font-extrabold text-forest transition hover:bg-sage-soft"
            >
              كراس الجيب
            </button>
            <button
              type="button"
              onClick={() => setBanqueIdeesOuverte(true)}
              data-testid="btn-banque-idees"
              className="min-h-[38px] rounded-xl border border-honey-line bg-honey-soft/55 px-2.5 text-[11px] font-extrabold text-honey-ink transition hover:bg-honey-soft"
            >
              بنكي ({nb(ideesBac.length)})
            </button>
          </div>
        </header>
      )}

      {/* واجهة GPS الرئيسية المبسّطة: رادار تسرب النقاط + مسار 4 خطوات خطّية (L1 → L2 → L3) */}
      {vue === 'hub' && (
        <div className="space-y-4" data-testid="methodo-hub-4steps">
          {/* المنطقة 1: رادار تسرب النقاط الحيّ */}
          <CarteRadarFuites
            compact
            onReparerFuite={(cible) => {
              setEtapeHubActive(cible.pisteCible);
              if (VUES_DIRECTES_VALIDES.has(cible.vueCible as VueLabo)) {
                setVue(cible.vueCible as VueLabo);
              }
            }}
            onLancerSession3Min={() => setVue('sprint')}
          />

          {/* المنطقة 1ب: شريط الشعبة والتقدّم الموحّد */}
          <section
            data-testid="carte-gps-methodo"
            className="carte border-forest/25 bg-paper p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-xl border border-line bg-paper p-0.5 text-[11px] font-extrabold"
                role="group"
                aria-label="اختيار الشعبة"
              >
                {(['se', 'math'] as FiliereBac[]).map((f) => {
                  const actif = filiere === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={actif}
                      onClick={() => changerFiliere(f)}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        actif
                          ? 'bg-forest text-on-primary shadow-sm'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {FILIERES_BAC[f].label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs font-extrabold text-forest">
                <Ratio faits={totalFaitsUnifie} total={totalGlobalUnifie} />
                <span className="tnum rounded-lg bg-paper px-2 py-0.5 text-[11px] text-forest">
                  {nb(pctUnifie)}%
                </span>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-forest/20 bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-forest">{carteGps.badge}</p>
                <span className="rounded-lg bg-honey-soft px-2 py-0.5 text-[11px] font-black text-honey-ink">
                  <BdiLtr>{carteGps.pointsBadge}</BdiLtr>
                </span>
              </div>

              <h2 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
                {carteGps.titre}
              </h2>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft">
                {carteGps.description}
              </p>

              <button
                type="button"
                onClick={() => setVue(carteGps.cibleVue as VueLabo)}
                data-testid="cta-principal-methodo"
                className="btn btn-primary mt-3 min-h-[46px] w-full px-5 text-xs font-extrabold sm:text-sm"
              >
                {carteGps.ctaLabel}
              </button>
            </div>

            {/* شريط توقيت الشعبة الموحّد + شريط التقدّم */}
            <div
              className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-line bg-paper/90 px-3 py-2 text-[11px]"
              data-testid="filiere-exam-strip"
            >
              <span className="font-extrabold text-ink">
                {configFiliere.dureeTotale} · معامل {nb(configFiliere.coefficient)}
              </span>
              <span className="font-bold text-forest">
                {configFiliere.exercices
                  .map((ex) => `${ex.numero} (${ex.temps})`)
                  .join(' · ')}
              </span>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
              <div
                className="h-full rounded-full bg-forest transition-all duration-300"
                style={{ width: `${pctUnifie}%` }}
              />
            </div>
          </section>

          {/* المنطقة 2: مسار ورقة البكالوريا في 4 خطوات (يظهر فوق خطّ الطيّ ويفتح خطوة واحدة فقط بوضوح) */}
          <section className="space-y-3" aria-label="ورشات الخطوات الأربع">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-naskh text-base font-black text-ink">
                مسار ورقة البكالوريا (4 خطوات)
              </h3>
              <button
                type="button"
                onClick={() => setAfficherToutHub((v) => !v)}
                className="min-h-[34px] rounded-xl border border-line bg-paper px-3 text-[11px] font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
              >
                {afficherToutHub ? 'خطوة واحدة فقط' : `كلّ الورشات (${nb(OUTILS_PARCOURS.length)})`}
              </button>
            </div>

            {!afficherToutHub && (
              <div
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                role="tablist"
                aria-label="تصفية ورشات المنهجية حسب الخطوة"
              >
                {ETAPES_PARCOURS.map((etape) => {
                  const actif = etapeHubActive === etape.id;
                  const c = compterEtape(etape.id);
                  return (
                    <button
                      key={etape.id}
                      type="button"
                      role="tab"
                      aria-selected={actif}
                      onClick={() => setEtapeHubActive(etape.id)}
                      className={`min-h-[52px] rounded-2xl border px-3 py-2 text-right transition ${
                        actif
                          ? 'border-forest bg-forest text-on-primary shadow-sm'
                          : 'border-line bg-paper text-ink hover:border-forest/45 hover:bg-sage-soft/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold">
                        <span className={actif ? 'text-on-primary/85' : 'text-forest'}>
                          {etape.numero}
                        </span>
                        <Ratio
                          faits={c.faits}
                          total={c.total}
                          className={actif ? 'text-on-primary/85' : 'text-mute'}
                        />
                      </div>
                      <span className="mt-0.5 block text-xs font-black">{etape.titreCourt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-4">
              {(afficherToutHub
                ? ETAPES_PARCOURS
                : ETAPES_PARCOURS.filter((e) => e.id === etapeHubActive)
              ).map((etape) => {
                const tousOutils = OUTILS_PARCOURS.filter((o) => o.etape === etape.id);
                const outils = afficherToutHub
                  ? tousOutils
                  : LADDER_PAR_ETAPE[etape.id]
                      .map((id) => tousOutils.find((o) => o.id === id))
                      .filter((o): o is MetaOutil => Boolean(o));
                const statsEtape = compterEtape(etape.id);
                return (
                  <div key={etape.id} className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
                      <div className="flex items-baseline gap-2">
                        <span className="tnum font-naskh text-lg font-black text-forest">
                          {etape.numero}
                        </span>
                        <div>
                          <h4 className="font-naskh text-sm font-black text-ink sm:text-base">
                            {etape.titreComplet}
                          </h4>
                          <p className="text-[11px] font-semibold text-forest">
                            {CONSEIL_MOUSTAKCHIF_ETAPE[etape.id].resume}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-forest">
                        <Ratio faits={statsEtape.faits} total={statsEtape.total} />
                      </span>
                    </div>

                    <div
                      className={`grid gap-3 ${
                        outils.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                      }`}
                    >
                      {outils.map((outil, idxOutil) => {
                        const c = compterOutil(outil.id);
                        const termine = c.total > 0 && c.faits >= c.total;
                        const cible = CIBLE_BAC_PAR_ATELIER[outil.id];
                        const verrouille = !peutOuvrirVueMethodo(outil.id, passActif);
                        return (
                          <article
                            key={outil.id}
                            className="carte flex flex-col justify-between p-4"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold text-mute">
                                  {!afficherToutHub ? `المستوى ${nb(idxOutil + 1)} · ` : ''}
                                  {outil.sousTitre}
                                </p>
                                {verrouille ? (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-honey-line bg-honey-soft/70 px-1.5 py-0.5 text-[10px] font-black text-honey-ink">
                                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                    <span>Pass Bac</span>
                                  </span>
                                ) : cible ? (
                                  <span className="shrink-0 rounded-md bg-sage-soft/70 px-1.5 py-0.5 text-[10px] font-black text-forest">
                                    <BdiLtr>{cible.pointsProteges.replace(/\s*ن$/, '')}</BdiLtr> ن
                                  </span>
                                ) : null}
                              </div>
                              <h5 className="font-naskh mt-1 text-sm font-extrabold text-ink sm:text-base">
                                {outil.titre}
                              </h5>
                              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                                {outil.description}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                              <span className="text-xs font-extrabold text-forest">
                                {termine ? '✓ ' : ''}
                                <Ratio faits={c.faits} total={c.total} />
                              </span>
                              <button
                                type="button"
                                onClick={() => setVue(outil.id)}
                                aria-label={`ابدأ ورشة ${outil.titre}`}
                                className="btn btn-secondary min-h-[38px] px-3.5 text-xs font-extrabold"
                              >
                                {verrouille ? 'افتح بـ Pass Bac' : 'ابدأ الورشة ←'}
                              </button>
                            </div>
                          </article>
                        );
                      })}

                      {/* محاكي التمرين الكامل 5–7–8 مدمج بوضوح داخل الخطوة 4 */}
                      {etape.id === 'etape4' && (
                        <article className="carte flex flex-col justify-between border-forest/25 bg-sage-soft/20 p-4">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[11px] font-bold text-mute">
                                خريطة التمرين <BdiLtr>5–7–8</BdiLtr> + لوح الأدلة الحيّ
                              </p>
                              {!passActif ? (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-honey-line bg-honey-soft/70 px-1.5 py-0.5 text-[10px] font-black text-honey-ink">
                                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                  <span>Pass Bac</span>
                                </span>
                              ) : (
                                <span className="shrink-0 rounded-md bg-sage-soft px-1.5 py-0.5 text-[10px] font-black text-forest">
                                  <BdiLtr>+2.00</BdiLtr> ن
                                </span>
                              )}
                            </div>
                            <h5 className="font-naskh mt-1 text-sm font-extrabold text-ink sm:text-base">
                              محاكي التمرين الحقيقي (5–7–8 نقاط)
                            </h5>
                            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                              تدرّب على ربط الوثائق وبناء مسار حلّ كامل لتمرين بكالوريا قبل الورقة الرسمية.
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                            <span className="text-xs font-extrabold text-forest">
                              <Ratio faits={simReussis.length} total={EXERCICES_SIMULATEUR_BAC.length} />
                            </span>
                            <button
                              type="button"
                              onClick={() => setVue('simulateur')}
                              data-testid="btn-ouvrir-simulateur"
                              className="btn btn-secondary min-h-[38px] px-3.5 text-xs font-extrabold"
                            >
                              {!passActif ? 'افتح بـ Pass Bac' : 'ابدأ المحاكي ←'}
                            </button>
                          </div>
                        </article>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* المنطقة 3: أداتان سريعتان فقط (محلّل X-Ray + سبرينت 2 د) */}
          <section className="grid gap-3 sm:grid-cols-2" aria-label="أدوات المراجعة السريعة">
            <article className="carte flex flex-col justify-between border-forest/25 bg-bg/80 p-4">
              <div>
                <p className="text-[11px] font-bold text-mute">
                  مرجع فوري · {nb(VERBES_ADAIYA_26.length)} فعلًا أدائيًا ·{' '}
                  <Ratio
                    faits={statsVague1.duosFaits}
                    total={statsVague1.duosTotal}
                    className="font-extrabold text-forest"
                  />{' '}
                  ثنائية
                </p>
                <h3 className="font-naskh mt-1 text-sm font-black text-ink sm:text-base">
                  محلّل تعليمة الباك الفوري (X-Ray) + قاموس 26 فعلًا
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVue('dictionnaire')}
                data-testid="btn-ouvrir-xray"
                className="btn btn-secondary mt-3 min-h-[40px] w-full px-4 text-xs font-extrabold"
              >
                افتح محلّل التعليمة ←
              </button>
            </article>

            <article className="carte flex flex-col justify-between border-honey-line/80 bg-honey-soft/20 p-4">
              <div>
                <p className="text-[11px] font-bold text-honey-ink">
                  {statsSprint.sprintsTermines > 0
                    ? `أفضل نتيجة ${nb(statsSprint.meilleurScore)}/5 · تدريب يومي`
                    : 'سبرينت 2 د قبل النوم · 5 فخاخ'}
                </p>
                <h3 className="font-naskh mt-1 text-sm font-black text-ink sm:text-base">
                  سبرينت الورقة السريع (<BdiLtr>+1.25</BdiLtr> ن في دقيقتين)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVue('sprint')}
                data-testid="btn-ouvrir-sprint"
                className="btn btn-secondary mt-3 min-h-[40px] w-full px-4 text-xs font-extrabold"
              >
                ابدأ سبرينت 2 د ←
              </button>
            </article>
          </section>

          {/* كبسولة تحفيزية لطيفة «علّمتني العلوم الطبيعية» (بلا أرقام صفحات مسرّبة) */}
          <aside className="flex flex-col gap-2.5 rounded-2xl border border-honey-line bg-honey-soft/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 text-xs leading-relaxed">
              <p className="font-black text-honey-ink">
                علّمتني العلوم الطبيعية ({capsuleActive.concept})
              </p>
              <p className="mt-1 font-semibold text-ink">{capsuleActive.citation}</p>
            </div>
            <button
              type="button"
              onClick={() => setIdxCapsule((i) => (i + 1) % CAPSULES_SNV.length)}
              className="min-h-[36px] shrink-0 rounded-xl border border-honey-line bg-paper px-3 text-xs font-extrabold text-honey-ink transition hover:bg-honey-soft"
            >
              كبسولة أخرى ↻
            </button>
          </aside>
        </div>
      )}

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
      {/* شريط تطبيق سريع على سؤال باك حقيقي أسفل كل ورشة في وضع التركيز */}
      {enModeFocus && cibleBacActive && onOuvrirSujetBacCible && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/25 bg-sage-soft/25 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold text-forest">
              جسر الباك الحقيقي ·{' '}
              <BdiLtr>{cibleBacActive.pointsProteges.replace(/\s*ن$/, '')}</BdiLtr> ن محمية
            </p>
            <p className="text-xs font-bold text-ink">{cibleBacActive.labelBac}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onOuvrirSujetBacCible(cibleBacActive.sujetId, cibleBacActive.exoNum)
            }
            data-testid="btn-footer-apply-bac"
            className="btn btn-secondary min-h-[38px] px-3.5 text-xs font-extrabold"
          >
            طبّقها على سؤال باك حقيقي ←
          </button>
        </div>
      )}

      {/* كراس الجيب المنهجي الفوري (متاح من أيّ ورشة دون فقدان التقدّم) */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />

      {/* بنك أفكاري للباك — الأفكار المكرّرة والفخاخ المصطادة */}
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

  if (enPagePrincipale) {
    return (
      <div
        dir="rtl"
        className={`mx-auto max-w-4xl px-4 pb-28 sm:px-6 lg:pb-12 ${
          enModeFocus ? 'pt-0' : 'pt-2.5'
        }`}
      >
        {contenu}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-20 text-ink">
      {/* شريط علوي موحّد عند الفتح المستقل (يُخفى في وضع التركيز لأنّ شريط التركيز يحلّ محلّه) */}
      {!enModeFocus && (
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-2.5">
            <button
              type="button"
              onClick={onFermer}
              aria-label="رجوع"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-paper text-ink transition hover:border-forest"
            >
              <IcoRetour />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-forest/25 bg-sage-soft text-forest"
                aria-hidden="true"
              >
                <span className="block h-5 w-5">
                  <IcoMethodologieBoussole />
                </span>
              </span>
              <h1 className="font-naskh truncate text-base font-extrabold text-ink sm:text-lg">
                منهجية البوصلة
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCarnetPocheOuvert(true)}
                className="min-h-[38px] rounded-xl border border-forest/30 bg-sage-soft/50 px-2.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
              >
                كراس الجيب
              </button>
              <button
                type="button"
                onClick={() => setBanqueIdeesOuverte(true)}
                data-testid="btn-banque-idees-standalone"
                className="min-h-[38px] rounded-xl border border-honey-line bg-honey-soft/50 px-2.5 text-xs font-extrabold text-honey-ink transition hover:bg-honey-soft"
              >
                بنكي ({nb(ideesBac.length)})
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={`mx-auto max-w-4xl px-4 sm:px-6 ${enModeFocus ? 'pt-0' : 'pt-3'}`}>
        {contenu}
      </main>
    </div>
  );
}
