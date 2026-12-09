// src/utils/storageRegistry.ts
// السجلّ المركزي الوحيد لمفاتيح وحدات V2/V3 (المنهجية، مختبر الفضول، وضع الإنقاذ، والتوجيه الذكي).
// مصدر الحقيقة الموحّد لـ «مستواي»، XP، التصدير الاحتياطي (paquetExportComplet)، والاستيراد، والتصفير الكامل.

import { calculerStatsMethodoUnifiees } from '../data/methodologie/statsMethodoUnifiees';

export const CLES_V2 = [
  'kunz_methodo_kitfi_v1',
  'boussole_sprint_methodo_v1',
  'boussole_redaction_zero_piege_v1',
  'boussole_kitfi_pro_v1',
  'boussole_scenarios_temps_bac_v1',
  'boussole_analyse_prof_v1',
  'boussole_kitfi_vague1_v1',
  'boussole_filiere_bac_v1',
  'boussole_diag_methodo_v1',
  'boussole_radar_doc_v1',
  'boussole_moustakchif_mode_v1',
  'boussole_idees_bac_v1',
  'kunz_labo_reponse_v1',
  'boussole_sim_complet_v1',
  'kunz_labo_curiosite_v1',
  'boussole_prescriptions_v1',
  'boussole_survie_examen_v1',
] as const;

export type CleV2 = (typeof CLES_V2)[number];

const CLES_V2_SET = new Set<string>(CLES_V2);

export function estCleV2Autorisee(cle: string): boolean {
  return CLES_V2_SET.has(cle);
}

/** يقرأ كل مفاتيح V2/V3 الموجودة فعليًا في localStorage لإدراجها في النسخة الاحتياطية. */
export function exporterDonneesV2(): Record<string, string> {
  const resultat: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return resultat;
  for (const cle of CLES_V2) {
    try {
      const val = localStorage.getItem(cle);
      if (typeof val === 'string') resultat[cle] = val;
    } catch {
      // تجاهل آمن في وضع التصفّح الخاص
    }
  }
  return resultat;
}

/** يستعيد فقط المفاتيح المسموح بها من القائمة البيضاء، ويزيل ما لم يعد موجودًا في النسخة. */
export function restaurerDonneesV2(donnees?: Record<string, string>): void {
  if (!donnees || typeof localStorage === 'undefined') return;
  for (const cle of CLES_V2) {
    try {
      if (Object.prototype.hasOwnProperty.call(donnees, cle) && typeof donnees[cle] === 'string') {
        localStorage.setItem(cle, donnees[cle]);
      } else {
        localStorage.removeItem(cle);
      }
    } catch {
      // تجاهل آمن عند امتلاء التخزين
    }
  }
}

/** يمسح كل مفاتيح V2/V3 عند «مسح كل بياناتي» من إعدادات «مستواي». */
export function viderDonneesV2(): void {
  if (typeof localStorage === 'undefined') return;
  for (const cle of CLES_V2) {
    try {
      localStorage.removeItem(cle);
    } catch {
      // تجاهل آمن
    }
  }
}

/**
 * يحسب عدد أنشطة وحدات V2 المنجزة (ورشات المنهجية الموحّدة + بطاقات مختبر الفضول)
 * بشكل حتمي وآمن في المتصفح والاختبارات، لتغذية `xpDe` و`detailXp` دون تباين.
 */
export function compterActivitesV2(): number {
  if (typeof localStorage === 'undefined') return 0;
  let total = 0;
  try {
    total += calculerStatsMethodoUnifiees().faits;
  } catch {
    // تجاهل آمن
  }
  try {
    const brutCuriosite = localStorage.getItem('kunz_labo_curiosite_v1');
    if (brutCuriosite) {
      const parsed: unknown = JSON.parse(brutCuriosite);
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed)) {
          total += parsed.length;
        } else {
          total += Object.values(parsed as Record<string, unknown>).filter(Boolean).length;
        }
      }
    }
  } catch {
    // تجاهل آمن
  }
  return total;
}
