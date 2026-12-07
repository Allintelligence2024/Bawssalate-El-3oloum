// src/utils/statsMethodologieUnifiees.ts
// مصدر وحيد لعدّاد تحدّيات «منهجية البوصلة» لضمان التطابق التام بين بطاقة «الباك والمنهجية»
// والترويسة الداخلية لصفحة «منهجية البوصلة» (لا تناقض بين 42 و141 بعد الآن).

import { CAS_ANALYSE_PROF, chargerAnalysesProfReussies } from '../data/methodologie/analyseProf';
import {
  chargerScenariosTempsReussis,
  SCENARIOS_TEMPS_BAC,
} from '../data/methodologie/gestionTempsBac';
import {
  chargerProgresKitfi,
  DEFIS_TACHES_METHODO,
  QUIZ_SCHEMAS_3,
} from '../data/methodologie/kitfiMethodo';
import { calculerStatsKitfiPro, chargerProgresKitfiPro } from '../data/methodologie/kitfiPro';
import { calculerStatsVague1, chargerProgresVague1 } from '../data/methodologie/kitfiVague1';
import { calculerStatsLabo, chargerProgresLabo } from '../data/methodologie/laboReponseLogique';
import { CAS_RADAR_DOCUMENTS, chargerRadarReussis } from '../data/methodologie/radarDocument';
import {
  CAS_REDACTION_ZERO_PIEGE,
  chargerRedactionZeroPiegeReussis,
} from '../data/methodologie/redactionZeroPiege';

export interface StatsMethodologieUnifiees {
  totalFaits: number;
  totalGlobal: number;
}

export function calculerStatsMethodologieUnifiees(): StatsMethodologieUnifiees {
  const stats = calculerStatsLabo(chargerProgresLabo());
  const progresKitfi = chargerProgresKitfi();
  const statsPro = calculerStatsKitfiPro(chargerProgresKitfiPro());
  const statsVague1 = calculerStatsVague1(chargerProgresVague1());
  const analysesProf = chargerAnalysesProfReussies();
  const radar = chargerRadarReussis();
  const redactionZero = chargerRedactionZeroPiegeReussis();
  const temps = chargerScenariosTempsReussis();

  const faitsKitfi =
    progresKitfi.tachesReussies.length + progresKitfi.schemasQuizReussis.length;
  const totalKitfi = DEFIS_TACHES_METHODO.length + QUIZ_SCHEMAS_3.length;

  const totalFaits =
    stats.totalFaits +
    faitsKitfi +
    statsPro.totalFaits +
    statsVague1.totalFaits +
    analysesProf.length +
    radar.length +
    redactionZero.length +
    temps.length;

  const totalGlobal =
    stats.totalGlobal +
    totalKitfi +
    statsPro.totalGlobal +
    statsVague1.totalGlobal +
    CAS_ANALYSE_PROF.length +
    CAS_RADAR_DOCUMENTS.length +
    CAS_REDACTION_ZERO_PIEGE.length +
    SCENARIOS_TEMPS_BAC.length;

  return { totalFaits, totalGlobal };
}
