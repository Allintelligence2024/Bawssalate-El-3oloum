// نقاط الخبرة (XP) والأيام المتتالية — كلها محسوبة من الحالة، بلا إعداد يدوي،
// وبلا نسبة مئوية ولا سلسلة تُعرض كخسارة (القاعدة المضادة للقلق تبقى كاملة).

import type { Etat } from '../types';
import { chargerScoresEpisodesBac } from './bacEpisodes';
import { ajouterJours, aujourdhui, differenceJours, nbGrand } from './dates';
import { calculerProgressionAcademie, chargerMethodoV3 } from './methodoStore';

// مكوّنات الخبرة — كل واحدة لها حدّ معروف ليشعر التلميذ بما يكسبه.
export const VALEURS = {
  phase: 15, // مرحلة من مراحل الستّ مُنجزة
  lecon: 60, // درس مُتمّم كاملًا
  jalon: 200, // جسر وحدة مكتوب
  atelier: 150, // ورشة منجزة
  drill: 3, // عنصر تدريب أُجيب عنه بشكل صحيح
  demiHeure: 10, // كل نصف ساعة تركيز مسجّلة
  bacExercice: 6, // exercice du Bac terminé pas à pas (les étapes valent déjà 3/2/0)
  fakh: 2, // piège démasqué (juste ou piège, tant que le jugement est bon)
  fakhSerie: 4, // série de 8 terminée
} as const;

export const PALIERS: { seuil: number; nom: string }[] = [
  { seuil: 0, nom: 'مبتدئ' },
  { seuil: 600, nom: 'متمكّن' },
  { seuil: 1800, nom: 'متقدّم' },
  { seuil: 4000, nom: 'خبير' },
  { seuil: 8000, nom: 'بطل بوصلة العلوم' },
];

export interface DetailXpLigne {
  id: string;
  label: string;
  compte: number;
  unitaire?: number;
  points: number;
}

export function detailXp(etat: Etat): DetailXpLigne[] {
  let phases = 0;
  let lecons = 0;
  for (const p of Object.values(etat.progression)) {
    phases += p.phases.length;
    if (p.statut === 'terminee') lecons += 1;
  }
  const jalons = Object.values(etat.jalons).filter((j) => j.fait).length;
  const ateliers = Object.values(etat.ateliers ?? {}).filter((a) => a.fait).length;
  const drills = Object.keys(etat.drills ?? {}).length;
  const minutesSures = Number.isFinite(etat.minutesTotales) ? Math.max(0, etat.minutesTotales) : 0;
  const demiHeures = Math.floor(minutesSures / 30);
  const bacEtapesEntries = Object.values(etat.bacEtapes ?? {});
  const bacEtapesPts = bacEtapesEntries.reduce<number>(
    (somme, q) => somme + (Number.isFinite(q) && q > 0 ? q : 0),
    0,
  );
  const bacEtapesCompte = bacEtapesEntries.filter((q) => Number.isFinite(q) && q > 0).length;
  const bacExercices = Object.keys(etat.bacExercices ?? {}).length;
  const fakh = Object.keys(etat.fakh ?? {}).length;
  const fakhSeries = Object.keys(etat.fakhSeries ?? {}).length;

  // مصدر الحقيقة الوحيد لنقاط المنهجية V3 وحلقات الباك الرسمية
  const methodoProg = calculerProgressionAcademie(chargerMethodoV3());
  const xpMethodoV3 =
    methodoProg.faits > 0
      ? Math.max(methodoProg.faits * 15, Math.round(methodoProg.pointsReelsTotal * 20))
      : 0;

  const bacEpisodesListe = Object.values(chargerScoresEpisodesBac()).filter(
    (s) => s && (s.coches > 0 || s.note > 0),
  );
  const xpBacEpisodes = bacEpisodesListe.reduce(
    (somme, ep) => somme + Math.max(25, Math.round(ep.note * 10)),
    0,
  );

  const lignes: DetailXpLigne[] = [
    { id: 'phase', label: 'مراحل مُنجزة', compte: phases, unitaire: VALEURS.phase, points: phases * VALEURS.phase },
    { id: 'lecon', label: 'دروس مُتمّمة', compte: lecons, unitaire: VALEURS.lecon, points: lecons * VALEURS.lecon },
    { id: 'jalon', label: 'جسور مكتوبة', compte: jalons, unitaire: VALEURS.jalon, points: jalons * VALEURS.jalon },
    { id: 'atelier', label: 'ورشات منجزة', compte: ateliers, unitaire: VALEURS.atelier, points: ateliers * VALEURS.atelier },
    { id: 'drill', label: 'تدريبات مُجابة', compte: drills, unitaire: VALEURS.drill, points: drills * VALEURS.drill },
    { id: 'bacEtape', label: 'خطوات الباك', compte: bacEtapesCompte, points: bacEtapesPts },
    { id: 'bacExercice', label: 'تمارين الباك الكاملة', compte: bacExercices, unitaire: VALEURS.bacExercice, points: bacExercices * VALEURS.bacExercice },
    { id: 'fakh', label: 'فخاخ مصطادة', compte: fakh, unitaire: VALEURS.fakh, points: fakh * VALEURS.fakh },
    { id: 'fakhSerie', label: 'سلاسل الفخاخ', compte: fakhSeries, unitaire: VALEURS.fakhSerie, points: fakhSeries * VALEURS.fakhSerie },
    { id: 'demiHeure', label: 'تركيز مسجّل', compte: demiHeures, unitaire: VALEURS.demiHeure, points: demiHeures * VALEURS.demiHeure },
  ];

  if (xpMethodoV3 > 0) {
    lignes.push({
      id: 'methodoV3',
      label: 'أكاديمية المنهجية',
      compte: methodoProg.faits,
      points: xpMethodoV3,
    });
  }

  if (xpBacEpisodes > 0) {
    lignes.push({
      id: 'bacEpisodes',
      label: 'حلقات الباك الرسمية',
      compte: bacEpisodesListe.length,
      points: xpBacEpisodes,
    });
  }

  return lignes;
}

export function xpDe(etat: Etat): number {
  return detailXp(etat).reduce((s, l) => s + l.points, 0);
}

export function niveauDe(xp: number): { nom: string; seuil: number } {
  let courant = PALIERS[0];
  for (const p of PALIERS) if (xp >= p.seuil) courant = p;
  return courant;
}

/** أيام نشاط متتالية — آخر نشاط أمس أو اليوم. بلا عقاب: انقطاعٌ لا يُعرض ولا يُحسّ. */
export function joursConsecutifs(journal: string[]): number {
  const auj = aujourdhui();
  const jours = [...new Set(journal)]
    .filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(j) && j <= auj)
    .sort();
  if (jours.length === 0) return 0;
  const dernier = jours[jours.length - 1];
  const ecart = differenceJours(dernier, auj);
  if (ecart < 0 || ecart > 1) return 0;
  let n = 1;
  for (let i = jours.length - 1; i > 0; i--) {
    if (differenceJours(jours[i - 1], jours[i]) === 1) n++;
    else break;
  }
  return n;
}

export function xpTexte(xp: number): string {
  return `${nbGrand(xp)} XP`;
}

/**
 * بداية الأسبوع الدراسي الجزائري (الأحد) لتاريخ ISO بصيغة YYYY-MM-DD
 * بحساب UTC صرف مستقل عن المنطقة الزمنية للجهاز.
 */
export function debutSemaineAlgerie(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return ajouterJours(iso, -d.getUTCDay());
}

/** هل يوم الراحة المحمي متاح هذا الأسبوع (الأحد ← السبت)؟ حدّ أقصى يوم واحد في الأسبوع. */
export function bouclierReposDisponibleSemaine(joursRepos: string[] = [], auj: string = aujourdhui()): boolean {
  const debut = debutSemaineAlgerie(auj);
  const fin = ajouterJours(debut, 6);
  return !joursRepos.some((j) => /^\d{4}-\d{2}-\d{2}$/.test(j) && j >= debut && j <= fin);
}

/** هل اليوم مفعّل أصلًا كيوم راحة محمي؟ */
export function jourReposActifAujourdhui(joursRepos: string[] = [], auj: string = aujourdhui()): boolean {
  return joursRepos.includes(auj);
}

/**
 * أيام نشاط متتالية مع درع الراحة الأسبوعي:
 * يوم الراحة المحمي يعمل كجسر يحفظ السلسلة ولا يضيف يوم نشاط جديدًا إلى العداد.
 * الحدّ الأقصى المعتبر هو يوم راحة واحد لكل أسبوع (الأحد ← السبت).
 */
export function joursConsecutifsAvecBouclier(
  journal: string[],
  joursRepos: string[] = [],
  auj: string = aujourdhui(),
): number {
  const actifs = new Set(journal.filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(j) && j <= auj));
  if (actifs.size === 0) return 0;

  // يوم راحة واحد كحدّ أقصى لكل أسبوع (الأحد → السبت) حتى لا يتحوّل الدرع إلى تخطٍّ غير محدود
  const reposValides = new Set<string>();
  const semainesVues = new Set<string>();
  const reposTries = [...new Set(joursRepos)]
    .filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(j) && j <= auj && !actifs.has(j))
    .sort();
  for (const r of reposTries) {
    const sem = debutSemaineAlgerie(r);
    if (!semainesVues.has(sem)) {
      semainesVues.add(sem);
      reposValides.add(r);
    }
  }

  // نبدأ من اليوم إن كان نشطًا أو محميًا؛ وإلا من الأمس إن كان نشطًا أو محميًا
  let curseur = auj;
  if (!actifs.has(curseur) && !reposValides.has(curseur)) {
    const hier = ajouterJours(auj, -1);
    if (!actifs.has(hier) && !reposValides.has(hier)) return 0;
    curseur = hier;
  }

  let compte = 0;
  let garde = 0;
  while (garde < 4000) {
    if (actifs.has(curseur)) {
      compte++;
      curseur = ajouterJours(curseur, -1);
    } else if (reposValides.has(curseur)) {
      // يوم الراحة يحفظ الجسر دون تضخيم عدد أيام المراجعة الفعلية
      curseur = ajouterJours(curseur, -1);
    } else {
      break;
    }
    garde++;
  }
  return compte;
}

/** يفعّل يوم راحة محمي لليوم (بشكل متكرّر آمن، وضمن سقف يوم واحد أسبوعيًا). */
export function activerJourReposEtat(etat: Etat, auj: string = aujourdhui()): Etat {
  const existants = etat.rythmeBienveillant?.joursRepos ?? [];
  if (existants.includes(auj)) return etat;
  if (!bouclierReposDisponibleSemaine(existants, auj)) return etat;
  const suivants = [...existants, auj].slice(-60);
  return {
    ...etat,
    rythmeBienveillant: { joursRepos: suivants },
  };
}

