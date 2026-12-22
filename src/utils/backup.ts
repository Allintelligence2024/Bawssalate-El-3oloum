// Sauvegardes non fiables : valider avant toute modification de l'état local.
// Les comptes, jetons et consentements sont toujours ignorés à l'import.
import { z } from 'zod';
import type { Etat } from '../types';
import type { StatsReponses } from './stats';
import { validerCarnetBoussole, type CarnetBoussole } from './carnetBoussole';
import { etatDepuisBrut } from './etat';

export const TAILLE_MAX_SAUVEGARDE = 5 * 1024 * 1024;

const texte = z.string().max(10000);
const court = z.string().max(300);
const date = z.string().max(100);
const nombre = z.number().finite().min(0).max(1000000000);
const entier = nombre.int();
const minutesChamp = z.number().finite().min(0).max(2_000_000);
const MAX_COLLECTION = 5000;
// Ne pas parcourir les valeurs d'un dictionnaire déjà hors limites.
const dictionnaireBorne = z.custom<Record<string, unknown>>((v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  let n = 0;
  for (const cle in v) if (Object.hasOwn(v, cle) && ++n > MAX_COLLECTION) return false;
  return true;
});
const dictionnaire = <T extends z.ZodTypeAny>(schema: T) => dictionnaireBorne.pipe(z.record(court, schema));
const listeBornee = z.custom<unknown[]>((v) => Array.isArray(v) && v.length <= MAX_COLLECTION);
const liste = <T extends z.ZodTypeAny>(schema: T) => listeBornee.pipe(z.array(schema));
const progression = z.object({
  statut: z.enum(['vierge', 'en_cours', 'terminee']),
  phases: liste(z.number().int().min(1).max(6)).transform((phases) => [...new Set(phases)].sort((a, b) => a - b)),
  minutes: minutesChamp, repetitions: entier, intervalle: entier, facilite: nombre,
  derniereSession: date.optional(), prochaineRevision: date.optional(),
  lue: z.boolean().optional(), fragile: z.boolean().optional(),
  reponses: dictionnaire(texte).optional(), diagnostic: court.optional(),
  note: nombre.optional(), reussitesIntensif: entier.optional(), acquisIntensifLe: date.optional(),
});
const note = z.object({ id: court, kind: z.enum(['note', 'question']), texte, ts: date, lessonId: court.optional(), uniteId: court.optional() });
const faute = z.object({ id: court, ts: date, contexte: texte, enonce: texte, donne: texte, diagnostic: texte });
const carte = z.object({ verbe: court, exercice: texte, erreur: texte, repetitions: entier, intervalle: entier, facilite: nombre, prochaineRevision: date.optional(), fragile: z.boolean().optional() });
const drillRecord = z.union([
  z.literal(true),
  z.object({
    done: z.literal(true),
    errors: entier,
    attempts: entier,
    lastSeen: date,
    nextReview: date.optional(),
  }),
]);
const etatSchema = z.object({
  version: entier.optional(), progression: dictionnaire(progression),
  jalons: dictionnaire(z.object({ fait: z.boolean(), synthese: texte.optional(), ts: date.optional() })).optional(),
  notes: liste(note).optional(), carnet: liste(faute).optional(), journal: liste(date).optional(),
  minutesTotales: minutesChamp.optional(), revisions: entier.optional(), nom: court.optional(), dateBac: date.optional(),
  seancesJour: date.optional(), seancesComptees: entier.optional(), bonusJour: date.optional(),
  drills: dictionnaire(drillRecord).optional(), ateliers: dictionnaire(z.object({ fait: z.boolean(), ts: date })).optional(),
  kafaa: dictionnaire(carte).optional(), kafaaHebdo: z.object({ debut: date, n: entier }).optional(),
  boussoleEventsSeen: z.array(court).max(500).optional(),
  revueCroisee: z.object({ semaine: date, lessonIds: liste(court), faiteLe: date.optional() }).optional(),
  defi: z.object({ semaine: date, type: z.enum(['drills', 'croisee', 'examen']), choisiLe: date, baseDrills: entier }).optional(),
  defisAccomplis: liste(date).optional(), objectif: z.union([z.literal(10), z.literal(14), z.literal(18)]).optional(),
  modeIntensif: z.enum(['auto', 'on', 'off']).optional(), tailleTexte: z.enum(['s', 'm', 'l']).optional(),
  diagnostic: z.object({ date, parUnite: dictionnaire(z.object({ justes: entier, total: entier })) }).optional(),
  diagnosticDecideLe: date.optional(), favoris: liste(court).optional(), examensBlancs: liste(date).optional(),
  examens: liste(z.object({ date, secondes: entier, chrono: z.boolean(), qcm: entier, directs: entier, erreursEnquete: entier, unitesFaibles: liste(entier), enqueteId: court.optional() })).optional(),
  rappel: z.object({ actif: z.boolean(), heure: court }).optional(),
  flashcards: dictionnaire(z.object({
    boite: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    prochaine: date,
    vues: entier,
    ef: nombre.optional(),
    interval: entier.optional(),
    reps: entier.optional(),
    lastReviewAt: date.optional(),
    lastGoodAt: date.optional(),
    goodStreak: entier.optional(),
  })).optional(),
  schemas: dictionnaire(z.literal(true)).optional(),
  // §10.3 — travail de l'entraîneur (auto-évaluations 0/1/2 et brouillons rédigés).
  // Sans ces deux champs, zod les supprimait silencieusement à l'import : une sauvegarde
  // « complète » rendait l'élève devant un entraîneur vide. Un niveau hors {0,1,2} est
  // refusé plutôt que ramené à 0 — une valeur inventée fausserait sa grille.
  maitriseSujets: dictionnaire(dictionnaire(z.union([z.literal(0), z.literal(1), z.literal(2)]))).optional(),
  brouillonsSujets: dictionnaire(dictionnaire(texte)).optional(),
  // v0.13 — champs ajoutés après la rédaction du schéma. Sans ces lignes, zod les supprimait
  // silencieusement à l'import : un export « complet » puis un import effaçait les cartes de
  // leçon, les jeux de briques, les trophées, les pièges démasqués, les étapes du Bac pas à pas,
  // les dérogations et les défis 60 s — et faisait réapparaître l'écran de compte d'un invité.
  // Un test aller-retour (`sauvegarde-champs.test.ts`) verrouille cette liste.
  modeInvite: z.boolean().optional(),
  invitationCompteVue: date.optional(),
  fakh: dictionnaire(z.literal(true)).optional(),
  fakhSeries: dictionnaire(z.literal(true)).optional(),
  bacEtapes: dictionnaire(z.union([z.literal(3), z.literal(2), z.literal(0)])).optional(),
  bacExercices: dictionnaire(z.literal(true)).optional(),
  cartesLecons: dictionnaire(z.object({
    gagneeLe: date,
    points: z.tuple([texte, texte, texte]),
    version: z.literal(1),
  })).optional(),
  briques: dictionnaire(z.object({
    jeuId: court,
    rolesChoisis: liste(z.enum(['observation', 'comparaison', 'interpretation', 'conclusion', 'piege'])),
    manquants: liste(z.enum(['observation', 'comparaison', 'interpretation', 'conclusion', 'piege'])),
    complete: z.boolean(),
    le: date,
    avant: entier.optional(),
    apres: entier.optional(),
  })).optional(),
  derogationsSujets: dictionnaire(date).optional(),
  trophees: dictionnaire(z.object({ le: date, n: entier })).optional(),
  defis60: liste(date).optional(),
  plan30Jours: z.object({
    fait: liste(court),
  }).optional(),
  rythmeBienveillant: z.object({
    joursRepos: liste(date),
  }).optional(),
  sprints3Min: liste(date).optional(),
  noeudsOr: dictionnaire(date).optional(),
  onboarding: z.object({
    termine: z.boolean(),
    uniteDepart: court,
    obstaclePrincipal: z.enum(['methodologie', 'redaction', 'oubli']),
    dateConfig: date,
  }).optional(),
  examensReadiness: liste(z.object({
    id: court,
    date,
    portee: z.enum(['unite', 'trimestre', 'global']),
    uniteId: court.optional(),
    labelPortee: court,
    noteSur20: nombre,
    details: z.object({
      connaissance: nombre,
      methodologie: nombre,
      redaction: nombre,
    }),
    faiblesses: liste(court),
  })).optional(),
  textesScientifiques: dictionnaire(z.object({
    dernierTexte: texte,
    motsClesDetectes: entier,
    totalMotsCles: entier,
    structureOk: z.boolean(),
    meilleurScore5: nombre,
    tentatives: entier,
    majLe: date,
  })).optional(),
  youtubeChecks: liste(z.object({
    date,
    uniteId: court,
    score: entier,
    total: entier,
    verdict: z.enum(['solide', 'illusion']),
  })).optional(),
});
const compteurs = z.object({ justes: entier, fausses: entier });
const statsSchema = z.object({
  justes: entier, fausses: entier,
  parSource: z.object({ phase: compteurs, revision: compteurs, jalon: compteurs, atelier: compteurs, exercice: compteurs }),
  parJour: dictionnaire(compteurs),
});

const donneesV2Schema = z
  .record(court, z.string().max(200000))
  .refine((obj) => Object.keys(obj).length <= 50, 'trop de clés V2');

export interface SauvegardeLue {
  etat: Partial<Etat>;
  stats?: StatsReponses;
  // Absent = ancien fichier, garder le carnet local ; null = aucun carnet à restaurer.
  carnetBoussole?: CarnetBoussole | null;
  donneesV2?: Record<string, string>;
}

/** Formats plats et enveloppés v1/v2/v3 ; un fichier invalide ne modifie rien. */
export function lireSauvegarde(brut: unknown): SauvegardeLue | null {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null;
  const wrapper = brut as Record<string, unknown>;
  const estEnveloppe = Object.prototype.hasOwnProperty.call(wrapper, 'etat');
  if (wrapper.version !== undefined && ![1, 2, 3].includes(wrapper.version as number)) return null;
  const etatBrut = estEnveloppe ? wrapper.etat : wrapper;
  if (etatBrut && typeof etatBrut === 'object' && !Array.isArray(etatBrut)) {
    const versionEtat = (etatBrut as Record<string, unknown>).version;
    if (versionEtat !== undefined && ![1, 2, 3].includes(versionEtat as number)) return null;
  }
  const resultat = etatSchema.safeParse(etatBrut);
  if (!resultat.success) return null;
  const stats = wrapper.stats === undefined ? undefined : statsSchema.safeParse(wrapper.stats);
  if (stats && !stats.success) return null;
  const presenceCarnet = Object.prototype.hasOwnProperty.call(wrapper, 'carnetBoussole');
  const carnetBoussole = wrapper.carnetBoussole === null ? null : validerCarnetBoussole(wrapper.carnetBoussole);
  // Un carnet présent mais invalide invalide tout le fichier avant toute écriture.
  if (presenceCarnet && wrapper.carnetBoussole !== null && !carnetBoussole) return null;
  const presenceV2 = Object.prototype.hasOwnProperty.call(wrapper, 'donneesV2');
  const v2 = !presenceV2 ? undefined : donneesV2Schema.safeParse(wrapper.donneesV2);
  if (v2 && !v2.success) return null;
  return {
    etat: resultat.data as Partial<Etat>,
    stats: stats?.data as StatsReponses | undefined,
    ...(presenceCarnet ? { carnetBoussole } : {}),
    ...(v2 ? { donneesV2: v2.data } : {}),
  };
}

/** Normalise uniquement après validation ; aucun compte ou consentement n'est importé. */
export function etatDepuisFichier(brut: unknown): Etat | null {
  const lu = lireSauvegarde(brut);
  if (!lu) return null;
  return normaliserSauvegarde(lu);
}

export function normaliserSauvegarde(lu: SauvegardeLue): Etat {
  return { ...etatDepuisBrut(lu.etat), consentementSync: false, consentementSyncDecideLe: undefined };
}
