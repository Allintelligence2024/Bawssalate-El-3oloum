// منهجية البوصلة — مسار ورقة البكالوريا في 4 خطوات موجّهة (اقرأ ← خطّط ← حرّر ← صحّح) + قاموس 26 فعلًا
// يحافظ على فتح «مختبر الفضول» (Boussole) عند الدخول بدون modeInitial='niveaux'.
import { useEffect, useState } from 'react';
import Boussole from './Boussole';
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
import CompagnonMoustakchif from './methodologie/CompagnonMoustakchif';
import AtelierRadarDocument from './methodologie/AtelierRadarDocument';
import BanqueIdeesBac from './methodologie/BanqueIdeesBac';
import AtelierRedactionZeroPiege from './methodologie/AtelierRedactionZeroPiege';
import AtelierGestionTempsBac from './methodologie/AtelierGestionTempsBac';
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
  recommanderProchaineEtape,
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
  calculerBriefMoustakchifHub,
  calculerGuideAtelierMoustakchif,
  chargerIdeesBac,
  chargerModeMoustakchif,
  CONSEIL_MOUSTAKCHIF_ETAPE,
  enregistrerIdeeBacDansListe,
  formaterCompteurIdees,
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
    outilParDefaut: 'analyseProf',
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
    sousTitre: 'ص 46–47 · فخّ «يدلّ على»',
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

function trouverEtapeDeVue(vue: VueLabo): EtapeParcoursMethodo | null {
  const outil = OUTILS_PARCOURS.find((o) => o.id === vue);
  return outil ? outil.etape : null;
}

export default function Methodologie({
  onFermer,
  modeInitial = 'boussole',
  enPagePrincipale = false,
  lancerSprintDirect = false,
  onSprintConsomme,
  onResultatKafaa,
  onCarnetFaute,
  onBoussoleEvent,
  onOuvrirUltimes,
}: Props) {
  const [vue, setVue] = useState<VueLabo>(
    lancerSprintDirect ? 'sprint' : modeInitial === 'niveaux' ? 'hub' : 'boussole',
  );
  useEffect(() => {
    if (lancerSprintDirect) {
      setVue('sprint');
      onSprintConsomme?.();
    }
  }, [lancerSprintDirect, onSprintConsomme]);
  const [progres, setProgres] = useState<ProgresLaboReponse>(() => chargerProgresLabo());
  const [progresKitfi, setProgresKitfi] = useState<ProgresKitfi>(() => chargerProgresKitfi());
  const [progresPro, setProgresPro] = useState<ProgresKitfiPro>(() => chargerProgresKitfiPro());
  const [progresVague1, setProgresVague1] = useState<ProgresKitfiVague1>(() =>
    chargerProgresVague1(),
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
  const [etapeHubActive, setEtapeHubActive] = useState<EtapeParcoursMethodo>('etape1');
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
  }

  function enregistrerAnalyseProf(id: string) {
    setAnalysesProfReussies((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderAnalysesProfReussies(suivant);
      return suivant;
    });
  }

  function enregistrerRadarReussi(id: string) {
    setRadarReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderRadarReussis(suivant);
      return suivant;
    });
  }

  function enregistrerRedactionZero(id: string) {
    setRedactionZeroReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderRedactionZeroPiegeReussis(suivant);
      return suivant;
    });
  }

  function enregistrerTempsReussi(id: string) {
    setTempsReussis((prev) => {
      const suivant = ajouterUnique(prev, id);
      sauvegarderScenariosTempsReussis(suivant);
      return suivant;
    });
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
    onResultatKafaa?.(`labo-verbe-${id}`, sansErreur ? 5 : 4, {
      verbe: 'فكّ التعليمة',
      exercice: 'فكّ التعليمة',
      erreur: 'الخلط بين أفعال التعليمة المتقاربة',
    });
  }

  function handleDocumentTermine(cas: CasDocument, erreursTotales: number) {
    majProgres((p) => ({ ...p, documentsFaits: ajouterUnique(p.documentsFaits, cas.id) }));
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.documents.ideeVault);
    onResultatKafaa?.(`labo-${cas.uniteId}-${cas.id}`, erreursTotales === 0 ? 5 : 4, {
      verbe: cas.verbe,
      exercice: cas.titre,
      erreur: cas.erreurFrequente,
    });
  }

  function handleCopieTerminee(copie: CopieCorrecteur, fauxPositifs: number) {
    majProgres((p) => ({ ...p, copiesFaites: ajouterUnique(p.copiesFaites, copie.id) }));
    sauverIdeeBac(GUIDE_MOUSTAKCHIF_ATELIER.correcteur.ideeVault);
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

  const briefMoustakchif = calculerBriefMoustakchifHub({
    pctGlobal: pctUnifie,
    radarFaits: radarReussis.length,
    radarTotal: CAS_RADAR_DOCUMENTS.length,
    redactionFaits: redactionZeroReussis.length,
    redactionTotal: CAS_REDACTION_ZERO_PIEGE.length,
    simFaits: simReussis.length,
    simTotal: EXERCICES_SIMULATEUR_BAC.length,
    tempsFaits: tempsReussis.length,
    tempsTotal: SCENARIOS_TEMPS_BAC.length,
    ideesCount: ideesBac.length,
    aDiagnostic: Boolean(diagnostic),
  });

  const recommandationAuto = recommanderProchaineEtape({
    progresPro,
    verbesFaits: stats.verbesFaits,
    verbesTotal: stats.verbesTotal,
    tachesFaites: progresKitfi.tachesReussies.length,
    tachesTotal: DEFIS_TACHES_METHODO.length,
    documentsFaits: stats.documentsFaits,
    documentsTotal: stats.documentsTotal,
    schemasFaits: progresKitfi.schemasQuizReussis.length,
    schemasTotal: QUIZ_SCHEMAS_3.length,
    copiesFaites: stats.copiesFaites,
    copiesTotal: stats.copiesTotal,
  });

  const recommandationActive: {
    outil: VueLabo;
    titre: string;
    raison: string;
    source: string;
  } = diagnostic
    ? {
        outil: diagnostic.outilPrioritaire,
        titre: diagnostic.titreConseil,
        raison: diagnostic.conseilAction,
        source: `بناءً على تشخيصك (${nb(diagnostic.scoreTotal)}/${nb(diagnostic.totalQuestions)})`,
      }
    : {
        outil: recommandationAuto.outil,
        titre: recommandationAuto.titre,
        raison: recommandationAuto.raison,
        source: 'خطوتك التالية الموصى بها',
      };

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

  const etapeActive = trouverEtapeDeVue(vue);
  const outilsEtapeActive = etapeActive
    ? OUTILS_PARCOURS.filter((o) => o.etape === etapeActive)
    : [];

  const estVueGuideUniversel = (v: VueLabo): v is VueAtelierGuide =>
    v in GUIDE_MOUSTAKCHIF_ATELIER;
  const guideAtelierActif = (() => {
    if (!estVueGuideUniversel(vue)) return null;
    if (vue === 'sprint') {
      return calculerGuideAtelierMoustakchif('sprint', statsSprint.sprintsTermines, 1);
    }
    if (vue === 'diagnostic') {
      return calculerGuideAtelierMoustakchif('diagnostic', diagnostic ? 1 : 0, 1);
    }
    if (vue === 'dictionnaire') {
      return calculerGuideAtelierMoustakchif(
        'dictionnaire',
        statsVague1.duosFaits,
        statsVague1.duosTotal,
      );
    }
    const c = compterOutil(vue);
    return calculerGuideAtelierMoustakchif(vue, c.faits, c.total);
  })();

  const contenu = (
    <>
      {/* ترويسة الصفحة الرئيسية «منهجية البوصلة» */}
      {enPagePrincipale && (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-forest/25 bg-sage-soft text-forest shadow-sm"
              aria-hidden="true"
            >
              <span className="block h-6 w-6">
                <IcoMethodologieBoussole />
              </span>
            </span>
            <div className="min-w-0">
              <p className="oeil">مسار ورقة البكالوريا · 4 خطوات تطبيقية</p>
              <h1 className="titre-1 mt-0.5">منهجية البوصلة</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBanqueIdeesOuverte(true)}
              data-testid="btn-banque-idees"
              className="min-h-[40px] rounded-xl border border-honey-line bg-honey-soft/50 px-3 text-xs font-extrabold text-honey-ink transition hover:bg-honey-soft"
            >
              بنك أفكاري ({nb(ideesBac.length)})
            </button>
            <button
              type="button"
              onClick={() => setCarnetPocheOuvert(true)}
              data-testid="btn-carnet-poche"
              className="min-h-[40px] rounded-xl border border-forest/30 bg-sage-soft/50 px-3 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
            >
              كراس الجيب (10 ث)
            </button>
            {vue !== 'hub' && (
              <button
                type="button"
                onClick={() => setVue('hub')}
                className="min-h-[40px] rounded-xl border border-line bg-paper px-3.5 text-xs font-bold text-ink transition hover:border-forest"
              >
                → خريطة المنهجية
              </button>
            )}
            <div className="text-xs font-extrabold text-forest">
              <Ratio faits={totalFaitsUnifie} total={totalGlobalUnifie} />
            </div>
          </div>
        </header>
      )}

      {/* شريط المسار الموجّه: يظهر داخل الورشات فقط (ويُخفى أثناء السبرينت السريع ليظهر السؤال فورًا في الشاشة الأولى) */}
      {vue !== 'hub' && vue !== 'sprint' && (
        <nav
          aria-label="خطوات منهجية ورقة البكالوريا"
          className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-line bg-paper p-1.5 sm:grid-cols-5"
        >
          {ETAPES_PARCOURS.map((etape) => {
            const actif = etapeActive === etape.id;
            const c = compterEtape(etape.id);
            return (
              <button
                key={etape.id}
                type="button"
                onClick={() => {
                  setEtapeHubActive(etape.id);
                  setVue(etape.outilParDefaut);
                }}
                aria-current={actif ? 'page' : undefined}
                className={`min-h-[44px] rounded-xl px-2 py-2 text-center transition-colors duration-150 ${
                  actif
                    ? 'bg-forest text-on-primary shadow-sm'
                    : 'text-ink-soft hover:bg-sage-soft/50 hover:text-ink'
                }`}
              >
                <span className="block text-xs font-extrabold">{etape.titreCourt}</span>
                <Ratio
                  faits={c.faits}
                  total={c.total}
                  className={`mx-auto mt-0.5 text-[10.5px] font-bold ${
                    actif ? 'text-on-primary/85' : 'text-mute'
                  }`}
                />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setVue('dictionnaire')}
            aria-current={vue === 'dictionnaire' ? 'page' : undefined}
            className={`col-span-2 min-h-[44px] rounded-xl px-2 py-2 text-center transition sm:col-span-1 ${
              vue === 'dictionnaire'
                ? 'bg-forest text-on-primary shadow-sm'
                : 'border border-dashed border-line text-ink-soft hover:border-forest/50 hover:bg-sage-soft/40 hover:text-ink'
            }`}
          >
            <span className="block text-xs font-extrabold">محلّل + 26 فعلًا</span>
            <span
              className={`tnum block text-[10.5px] font-bold ${
                vue === 'dictionnaire' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              X-Ray فوري
            </span>
          </button>
        </nav>
      )}

      {/* شريط أدوات الخطوة الحالية فقط (2 إلى 4 ورشات مركّزة) */}
      {etapeActive && outilsEtapeActive.length > 1 && (
        <div
          className="mb-5 grid grid-cols-1 gap-1.5 rounded-2xl border border-line bg-bg/75 p-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2"
          role="tablist"
          aria-label="ورشات الخطوة الحالية"
        >
          {outilsEtapeActive.map((outil) => {
            const actif = vue === outil.id;
            const c = compterOutil(outil.id);
            return (
              <button
                key={outil.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => setVue(outil.id)}
                className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-right text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-paper text-forest shadow-sm'
                    : 'border-transparent text-ink-soft hover:bg-paper/70 hover:text-ink'
                }`}
              >
                <span>{outil.titre}</span>
                <Ratio faits={c.faits} total={c.total} className="shrink-0 text-[11px] font-bold text-mute" />
              </button>
            );
          })}
        </div>
      )}

      {/* الشاشة الرئيسية المبسّطة والمركّزة: 3 مناطق واضحة بلا تشتّت */}
      {vue === 'hub' && (
        <div className="space-y-5" data-testid="methodo-hub-4steps">
          {/* مرافق المستكشف الصامت — خطوتك الأذكى اليوم في جملة واحدة هادئة */}
          <CompagnonMoustakchif
            etat={briefMoustakchif.etat}
            message={briefMoustakchif.message}
            indice={briefMoustakchif.indice}
            source="خلاصة الأساتذة الـ 5"
            actionLabel={briefMoustakchif.actionLabel}
            onAction={() => setVue(briefMoustakchif.actionVue)}
            mode={modeMoustakchif}
            onChangerMode={changerModeMoustakchif}
            testId="moustakchif-hub"
          />

          {/* المنطقة 1: بطاقة الانطلاق السريع (مبدّل الشُّعبة + السبرينت والمحاكي والتشخيص) */}
          <section className="carte border-forest/30 bg-sage-soft/35 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* مبدّل الشُّعبة (علوم تجريبية ⇄ رياضيات) */}
              <div
                className="inline-flex rounded-xl border border-line bg-paper p-0.5 text-xs font-extrabold"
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
                      className={`min-h-[36px] rounded-lg px-3 transition ${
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

              <span className="tnum text-xs font-extrabold text-forest">
                {nb(pctUnifie)}% مكتمل
              </span>
            </div>

            <h2 className="titre-1 mt-3">
              تدرّب مباشرة كما ستُجيب على ورقة البكالوريا
            </h2>

            {/* شريط توقيت الشعبة المختصر */}
            <div
              className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper/90 px-3.5 py-2.5 text-xs"
              data-testid="filiere-exam-strip"
            >
              <span className="font-extrabold text-ink">
                {configFiliere.label} · معامل {nb(configFiliere.coefficient)} ·{' '}
                {configFiliere.dureeTotale}
              </span>
              <span className="text-[11px] font-bold text-forest">
                {configFiliere.exercices
                  .map((ex) => `${ex.numero} (${ex.points} · ${ex.temps})`)
                  .join(' · ')}
              </span>
            </div>

            <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
              <div
                className="h-full rounded-full bg-forest transition-all duration-300"
                style={{ width: `${pctUnifie}%` }}
              />
            </div>

            {/* الإجراء الرئيسي الموحّد: سبرينت دقيقتين + المحاكي الكامل + التشخيص */}
            <div className="mt-4 rounded-2xl border border-forest/20 bg-paper p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-forest">
                    {diagnostic
                      ? recommandationActive.source
                      : statsSprint.sprintsTermines > 0
                        ? `أسرع تدريب يومي · أفضل سبرينت ${nb(statsSprint.meilleurScore)}/5`
                        : 'أسرع بداية الآن (2 د · 5 فخاخ بكالوريا)'}
                  </p>
                  <p className="font-naskh mt-0.5 text-sm font-black text-ink sm:text-base">
                    {diagnostic
                      ? recommandationActive.titre
                      : 'سبرينت الورقة السريع: احفظ +1.25 نقطة في دقيقتين'}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-relaxed text-ink-soft">
                    {diagnostic
                      ? recommandationActive.raison
                      : '5 أسئلة خاطفة من الخطوات الأربع بقاعدة الورقة الفورية — مثالي للتدريب اليومي السريع.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setVue(diagnostic ? recommandationActive.outil : 'sprint')}
                  data-testid="cta-principal-methodo"
                  className="btn btn-primary min-h-[46px] w-full shrink-0 px-5 text-xs font-extrabold sm:w-auto sm:text-sm"
                >
                  {diagnostic ? 'ابدأ الورشة الموصى بها ←' : 'ابدأ سبرينت 2 د ←'}
                </button>
              </div>

              {/* اختصارات مباشرة للأفكار التفاعلية الخمسة + التشخيص */}
              <div className="mt-3 grid gap-2 border-t border-line pt-3 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setVue('radarDoc')}
                  data-testid="btn-ouvrir-radar"
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>رادار الوثيقة في 15 ثانية</span>
                  <Ratio
                    faits={radarReussis.length}
                    total={CAS_RADAR_DOCUMENTS.length}
                    className="shrink-0 text-[11px] text-forest"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setVue('redactionZeroPiege')}
                  data-testid="btn-ouvrir-redaction-hub"
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>محرّر الجملة بلا فخاخ</span>
                  <Ratio
                    faits={redactionZeroReussis.length}
                    total={CAS_REDACTION_ZERO_PIEGE.length}
                    className="shrink-0 text-[11px] text-forest"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setVue('simulateur')}
                  data-testid="btn-ouvrir-simulateur"
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>خريطة 5–7–8 + لوح الأدلة</span>
                  <Ratio
                    faits={simReussis.length}
                    total={EXERCICES_SIMULATEUR_BAC.length}
                    className="shrink-0 text-[11px] text-forest"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setVue('gestionTemps')}
                  data-testid="btn-ouvrir-temps-hub"
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>بوصلة وقت القاعة (4سا30)</span>
                  <Ratio
                    faits={tempsReussis.length}
                    total={SCENARIOS_TEMPS_BAC.length}
                    className="shrink-0 text-[11px] text-forest"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setBanqueIdeesOuverte(true)}
                  data-testid="btn-ouvrir-banque-hub"
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>بنك أفكاري للباك (30ث)</span>
                  <span className="tnum shrink-0 text-[11px] font-bold text-forest">
                    {formaterCompteurIdees(ideesBac.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setVue(diagnostic ? 'sprint' : 'diagnostic')}
                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-line bg-bg/60 px-3.5 py-2 text-right text-xs font-extrabold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                >
                  <span>{diagnostic ? 'سبرينت 2 د (5 فخاخ)' : 'تشخيص نقطة ضعفك (3 د)'}</span>
                  <span className="shrink-0 text-[11px] font-bold text-forest">
                    {diagnostic ? '+1.25ن' : '8 أسئلة'}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* المنطقة 2: مبدّل الخطوات الأربع المركّز (يعرض خطوة واحدة بوضوح بدل 12 بطاقة مكدّسة) */}
          <section className="space-y-3.5" aria-label="ورشات الخطوات الأربع">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-naskh text-base font-black text-ink sm:text-lg">
                اختر خطوة من ورقة البكالوريا لتتدرب عليها
              </h3>
              <button
                type="button"
                onClick={() => setAfficherToutHub((v) => !v)}
                className="min-h-[36px] rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
              >
                {afficherToutHub ? 'عرض خطوة واحدة فقط' : `عرض كلّ الورشات (${nb(OUTILS_PARCOURS.length)})`}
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
                      className={`min-h-[54px] rounded-2xl border px-3 py-2.5 text-right transition ${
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

            <div className="space-y-5">
              {(afficherToutHub
                ? ETAPES_PARCOURS
                : ETAPES_PARCOURS.filter((e) => e.id === etapeHubActive)
              ).map((etape) => {
                const outils = OUTILS_PARCOURS.filter((o) => o.etape === etape.id);
                const statsEtape = compterEtape(etape.id);
                return (
                  <div key={etape.id} className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="tnum font-naskh text-xl font-black text-forest">
                          {etape.numero}
                        </span>
                        <div>
                          <h4 className="font-naskh text-base font-black text-ink">
                            {etape.titreComplet}
                          </h4>
                          <p className="text-xs font-bold text-mute">{etape.momentPapier}</p>
                          <p className="mt-1 text-xs font-semibold text-forest">
                            قاعدة المستكشف: {CONSEIL_MOUSTAKCHIF_ETAPE[etape.id].resume}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-forest">
                        <Ratio faits={statsEtape.faits} total={statsEtape.total} /> منجَز
                      </span>
                    </div>

                    <div
                      className={`grid gap-3.5 ${
                        outils.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                      }`}
                    >
                      {outils.map((outil) => {
                        const c = compterOutil(outil.id);
                        const termine = c.total > 0 && c.faits >= c.total;
                        return (
                          <article
                            key={outil.id}
                            className="carte flex flex-col justify-between p-4 sm:p-5"
                          >
                            <div>
                              <p className="text-xs font-bold text-mute">{outil.sousTitre}</p>
                              <h5 className="font-naskh mt-1 text-base font-extrabold text-ink">
                                {outil.titre}
                              </h5>
                              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                                {outil.description}
                              </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                              <span className="text-xs font-extrabold text-forest">
                                {termine ? '✓ مكتمل · ' : ''}
                                <Ratio faits={c.faits} total={c.total} />
                              </span>
                              <button
                                type="button"
                                onClick={() => setVue(outil.id)}
                                aria-label={`ابدأ ورشة ${outil.titre}`}
                                className="btn btn-secondary min-h-[40px] px-4 text-xs font-extrabold"
                              >
                                ابدأ الورشة ←
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* المنطقة 3: المرجع الدائم (القاموس + كبسولة العلوم الطبيعية) */}
          <section className="carte flex flex-col gap-3 border-forest/25 bg-bg/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-mute">
                مرجع فوري دائم · {nb(VERBES_ADAIYA_26.length)} فعلًا أدائيًا ·{' '}
                <Ratio
                  faits={statsVague1.duosFaits}
                  total={statsVague1.duosTotal}
                  className="font-extrabold text-forest"
                />{' '}
                ثنائية متقَنة
              </p>
              <h3 className="font-naskh mt-0.5 text-base font-extrabold text-ink">
                محلّل تعليمة الباك الفوري (X-Ray) + قاموس الـ 26 فعلًا + 5 ثنائيات قاتلة
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setVue('dictionnaire')}
              className="btn btn-secondary min-h-[44px] w-full shrink-0 px-5 text-xs font-extrabold sm:w-auto"
            >
              افتح محلّل التعليمة والقاموس ←
            </button>
          </section>

          {/* كبسولة تحفيزية لطيفة «علّمتني SNV أن…» */}
          <aside className="flex flex-col gap-2.5 rounded-2xl border border-honey-line bg-honey-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 text-xs leading-relaxed">
              <p className="font-black text-honey-ink">
                علّمتني العلوم الطبيعية ({capsuleActive.concept}) · {capsuleActive.pageLivre}
              </p>
              <p className="mt-1 font-semibold text-ink">{capsuleActive.citation}</p>
            </div>
            <button
              type="button"
              onClick={() => setIdxCapsule((i) => (i + 1) % CAPSULES_SNV.length)}
              className="min-h-[38px] shrink-0 rounded-xl border border-honey-line bg-paper px-3.5 text-xs font-extrabold text-honey-ink transition hover:bg-honey-soft"
            >
              كبسولة أخرى ↻
            </button>
          </aside>
        </div>
      )}

      {/* شريط المستكشف الصامت الشامل لبقية الورشات (تغطية 100% بلا إزعاج) */}
      {guideAtelierActif && (
        <div className="mb-4">
          <CompagnonMoustakchif
            etat={guideAtelierActif.etat}
            message={guideAtelierActif.message}
            indice={guideAtelierActif.indice}
            source={guideAtelierActif.source}
            mode={modeMoustakchif}
            onChangerMode={changerModeMoustakchif}
            testId={`moustakchif-vue-${vue}`}
          />
        </div>
      )}

      {/* سبرينت الورقة السريع (5 فخاخ · 2 د) */}
      {vue === 'sprint' && (
        <SprintMethodoRapide
          statsStockees={statsSprint}
          onTerminerSprint={enregistrerSprint}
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
          onEtapeSuivante={() => setVue('analyseProf')}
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
      <div dir="rtl" className="mx-auto max-w-4xl px-4 pb-28 pt-5 sm:px-6 lg:pb-12">
        {contenu}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-20 text-ink">
      {/* شريط علوي موحّد عند الفتح المستقل */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (vue === 'hub' ? onFermer() : setVue('hub'))}
            aria-label={vue === 'hub' ? 'رجوع' : 'العودة إلى خريطة منهجية البوصلة'}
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
            <div className="min-w-0">
              <p className="oeil">مسار ورقة البكالوريا · 4 خطوات</p>
              <h1 className="font-naskh truncate text-lg font-extrabold text-ink sm:text-xl">
                منهجية البوصلة
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setBanqueIdeesOuverte(true)}
              data-testid="btn-banque-idees-standalone"
              className="min-h-[38px] rounded-xl border border-honey-line bg-honey-soft/50 px-2.5 text-xs font-extrabold text-honey-ink transition hover:bg-honey-soft"
            >
              بنك أفكاري ({nb(ideesBac.length)})
            </button>
            <button
              type="button"
              onClick={() => setCarnetPocheOuvert(true)}
              className="min-h-[38px] rounded-xl border border-forest/30 bg-sage-soft/50 px-2.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
            >
              كراس الجيب
            </button>
            <div className="text-xs font-extrabold text-forest">
              <Ratio faits={totalFaitsUnifie} total={totalGlobalUnifie} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5 sm:px-6">{contenu}</main>
    </div>
  );
}
