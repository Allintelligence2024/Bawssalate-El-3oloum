/**
 * Registre central des cles de stockage.
 * - CLES_V2 : donnees de progression exportables/restaurables (inclut V3 actif).
 * - CLES_DONNEES_EXPORTABLES : donnees personnelles supplementaires exportables (chat, etc.).
 * - CLES_SENSIBLES_EFFACEMENT_SEULEMENT : donnees sensibles a effacer mais JAMAIS exporter.
 */

export const CLES_V3_ACTIVES = [
  'kunz_error_log_v1',
  'kunz_methodo_v3',
  'boussole_bac_episodes_scores_v1',
  'boussole_bac_episodes_coches_v1',
  'kunz_reprise_bac_v1',
  'kunz_unite_controle10_v1',
  'boussole_invitation_ignoree_v1',
] as const;

export const CLES_V2_ACTIVES = [
  'boussole_prescriptions_v1',
  'boussole_survie_examen_v1',
  'boussole_bac_bareme_v1',
  'boussole_filiere_bac_v1',
] as const;

export const CLES_V2 = [...CLES_V3_ACTIVES, ...CLES_V2_ACTIVES] as const;

/** Donnees personnelles exportables en plus de CLES_V2 (restaurees si presentes). */
export const CLES_DONNEES_EXPORTABLES = [
  'boussole_chat_historique_v1',
  'boussole_profil_erreurs_v1',
] as const;

/** Sensibles: effacement obligatoire, mais pas d'export de sauvegarde. */
export const CLES_SENSIBLES_EFFACEMENT_SEULEMENT = [
  'kunz_consent_v1',
  'boussole_consent_v1',
  'kunz_anon_device_id_v1',
  'kunz_telemetry_queue_v1',
  'boussole_pass_bac_v1',
  'boussole_pass_bac_clock_v1',
  'boussole_pass_bac_ratelimit_v1',
  'boussole_quota_session3min_v1',
  'boussole_quota_xray_v1',
] as const;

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
      // ignore
    }
  }
}

export function estCleV2Autorisee(cle: string): boolean {
  return CLES_ACTIVES_SET.has(cle);
}

/** Lit CLES_V2 + donnees exportables sensibles (chat/profil erreur) pour backup. */
export function exporterDonneesV2(): Record<string, string> {
  const resultat: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return resultat;
  for (const cle of [...CLES_V2, ...CLES_DONNEES_EXPORTABLES]) {
    try {
      const val = localStorage.getItem(cle);
      if (typeof val === 'string') resultat[cle] = val;
    } catch {
      // ignore
    }
  }
  return resultat;
}

/** Restaure CLES_V2 (carte explicite) et les donnees exportables si presentes. */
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
      // ignore
    }
  }
  // Donnees exportables supplementaires: restaurer si presentes, ne pas effacer si absentes (anciens backups).
  for (const cle of CLES_DONNEES_EXPORTABLES) {
    try {
      if (Object.prototype.hasOwnProperty.call(donnees, cle) && typeof donnees[cle] === 'string') {
        localStorage.setItem(cle, donnees[cle]);
      }
    } catch {
      // ignore
    }
  }
  notifierMajStoresV3();
}

/** Efface donnees V2/V3, exportables sensibles et sensibles jamais exportees. */
export function viderDonneesV2(): boolean {
  if (typeof localStorage === 'undefined') return true;
  let ok = true;
  for (const cle of [...CLES_V2, ...CLES_DONNEES_EXPORTABLES, ...CLES_SENSIBLES_EFFACEMENT_SEULEMENT, ...CLES_V2_OBSOLETES]) {
    try {
      localStorage.removeItem(cle);
      if (localStorage.getItem(cle) !== null) ok = false;
    } catch {
      ok = false;
    }
  }
  notifierMajStoresV3();
  return ok;
}

/** Cles sensibles qui doivent provoquer echec du reset si suppression impossible. */
export function clesSensiblesAEffacer(): string[] {
  return [...CLES_V2, ...CLES_DONNEES_EXPORTABLES, ...CLES_SENSIBLES_EFFACEMENT_SEULEMENT, ...CLES_V2_OBSOLETES];
}
