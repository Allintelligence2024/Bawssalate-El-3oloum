// src/utils/storageRegistry.ts
// السجلّ المركزي الوحيد لمفاتيح التخزين النشطة (V3 + مفاتيح V2 الحية فقط).
// مصدر الحقيقة الموحّد للتصدير الاحتياطي (paquetExportComplet)، الاستيراد، والتصفير الكامل «مسح كل بياناتي».

/** المفاتيح الـ 7 النشطة في البنية V3 (الأخطاء، المنهجية، حلقات الباك، الاستئناف، تقويم الوحدات، الكوتش). */
export const CLES_V3_ACTIVES = [
  'kunz_error_log_v1',
  'kunz_methodo_v3',
  'boussole_bac_episodes_scores_v1',
  'boussole_bac_episodes_coches_v1',
  'kunz_reprise_bac_v1',
  'kunz_unite_controle10_v1',
  'boussole_invitation_ignoree_v1',
] as const;

/** المفاتيح القليلة التي ما زالت حيّة من V2 (الوصفات، وضع الإنقاذ، سلّم الباك، الشعبة). */
export const CLES_V2_ACTIVES = [
  'boussole_prescriptions_v1',
  'boussole_survie_examen_v1',
  'boussole_bac_bareme_v1',
  'boussole_filiere_bac_v1',
] as const;

/** القائمة البيضاء النشطة للتصدير والاستيراد الكامل. */
export const CLES_V2 = [...CLES_V3_ACTIVES, ...CLES_V2_ACTIVES] as const;

/**
 * مفاتيح V2 الميتة المحذوفة من التصدير وحساب XP،
 * مع الاحتفاظ بقائمتها لتنظيفها نهائيًا عند تنفيذ «مسح كل بياناتي».
 */
export const CLES_V2_OBSOLETES = [
  'kunz_methodo_kitfi_v1',
  'boussole_sprint_methodo_v1',
  'boussole_redaction_zero_piege_v1',
  'boussole_kitfi_pro_v1',
  'boussole_scenarios_temps_bac_v1',
  'boussole_analyse_prof_v1',
  'boussole_kitfi_vague1_v1',
  'boussole_diag_methodo_v1',
  'boussole_radar_doc_v1',
  'boussole_moustakchif_mode_v1',
  'boussole_idees_bac_v1',
  'kunz_labo_reponse_v1',
  'boussole_sim_complet_v1',
  'kunz_labo_curiosite_v1',
] as const;

export type CleV3Active = (typeof CLES_V3_ACTIVES)[number];
export type CleV2 = (typeof CLES_V2)[number];

const CLES_ACTIVES_SET = new Set<string>(CLES_V2);

const EVENEMENTS_MAJ_V3 = [
  'kunz:error-log-maj',
  'kunz:methodo-v3-maj',
  'boussole:bac-episodes-maj',
  'kunz:reprise-bac-maj',
] as const;

function notifierMajStoresV3(): void {
  if (typeof window === 'undefined') return;
  for (const nomEvt of EVENEMENTS_MAJ_V3) {
    try {
      window.dispatchEvent(new CustomEvent(nomEvt));
    } catch {
      // تجاهل آمن في بيئات غير المتصفح
    }
  }
}

export function estCleV2Autorisee(cle: string): boolean {
  return CLES_ACTIVES_SET.has(cle);
}

/** يقرأ كل مفاتيح V3/V2 النشطة الموجودة فعليًا في localStorage لإدراجها في النسخة الاحتياطية. */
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

/** يستعيد فقط المفاتيح النشطة المسموح بها من القائمة البيضاء، ويزيل ما لم يعد موجودًا في النسخة. */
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
  notifierMajStoresV3();
}

/** يمسح كل المفاتيح النشطة (V3 + V2 الحية) وكذلك مفاتيح V2 القديمة عند «مسح كل بياناتي». */
export function viderDonneesV2(): void {
  if (typeof localStorage === 'undefined') return;
  for (const cle of [...CLES_V2, ...CLES_V2_OBSOLETES]) {
    try {
      localStorage.removeItem(cle);
    } catch {
      // تجاهل آمن
    }
  }
  notifierMajStoresV3();
}
