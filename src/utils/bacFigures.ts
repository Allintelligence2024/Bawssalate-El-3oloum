import manifestRaw from '../../public/bac/manifest.json';

export type FiliereBac = 'se' | 'm';

export interface BacFigureEntry {
  id: string; // ex: "se-2026-s1-ex2-doc1-a"
  filiere: FiliereBac;
  annee: number; // 2013..2026
  sujet: 1 | 2;
  exercice: 1 | 2 | 3;
  doc: number;
  figure?: 'a' | 'b' | 'c';
  path: string; // ex: "bac/se/2026-s1/ex2-doc1-a.webp"
  labelAr: string; // ex: "الوثيقة (1) — الشكل (أ)"
  width: number;
  height: number;
  sizeKb: number;
  storage: 'bundled' | 'pack';
}

export interface BacManifest {
  entries: BacFigureEntry[];
  completedSubjects: string[]; // ex: "se-2026-s1"
}

function normalizeManifest(raw: unknown): BacManifest {
  if (Array.isArray(raw)) return { entries: raw as BacFigureEntry[], completedSubjects: [] };
  if (raw && typeof raw === 'object') {
    const o = raw as { entries?: unknown; completedSubjects?: unknown };
    return {
      entries: Array.isArray(o.entries) ? (o.entries as BacFigureEntry[]) : [],
      completedSubjects: Array.isArray(o.completedSubjects) ? (o.completedSubjects.filter((x): x is string => typeof x === 'string')) : [],
    };
  }
  return { entries: [], completedSubjects: [] };
}

const MANIFEST: BacManifest = normalizeManifest(manifestRaw);
const ENTRIES: readonly BacFigureEntry[] = MANIFEST.entries;

export function getBacManifest(): BacManifest {
  return MANIFEST;
}

export function getBacEntries(): readonly BacFigureEntry[] {
  return ENTRIES;
}

export function getOfflinePackBaseUri(): string | null {
  return null;
}

export function resolveBacFigureSrc(entry: BacFigureEntry): string {
  if (entry.storage === 'pack') {
    const base = getOfflinePackBaseUri();
    if (base) return `${base.replace(/\/$/, '')}/${entry.path.replace(/^\//, '')}`;
    // bundled-style fallback path (actual offline resolution is async via resolveBacFigureSrcAsync)
    const rootBase = import.meta.env.BASE_URL ?? '/';
    const root = rootBase.endsWith('/') ? rootBase : `${rootBase}/`;
    return `${root}${entry.path.replace(/^\//, '')}`;
  }
  const base = import.meta.env.BASE_URL ?? '/';
  const root = base.endsWith('/') ? base : `${base}/`;
  return `${root}${entry.path.replace(/^\//, '')}`;
}

export async function resolveBacFigureSrcAsync(entry: BacFigureEntry): Promise<string | null> {
  if (entry.storage !== 'pack') return resolveBacFigureSrc(entry);
  try {
    const { resolvePackFigureSrc } = await import('./bacPackStorage');
    return await resolvePackFigureSrc(entry.path);
  } catch {
    return null;
  }
}

export function getFiguresForExercice(
  filiere: FiliereBac,
  annee: number,
  sujet: 1 | 2,
  exercice: 1 | 2 | 3,
): BacFigureEntry[] {
  return ENTRIES.filter(
    (e) =>
      e.filiere === filiere &&
      e.annee === annee &&
      e.sujet === sujet &&
      e.exercice === exercice,
  ).sort((a, b) => a.doc - b.doc || (a.figure ?? '').localeCompare(b.figure ?? ''));
}

export function getFiguresForDoc(
  filiere: FiliereBac,
  annee: number,
  sujet: 1 | 2,
  exercice: 1 | 2 | 3,
  doc: number,
): BacFigureEntry[] {
  return getFiguresForExercice(filiere, annee, sujet, exercice).filter((e) => e.doc === doc);
}

export type SubjectReadiness = 'ready' | 'text_only' | 'figures_only' | 'missing';

/** Sujets 2013–2017 : archive d'idées, méthodologie d'avant la réforme 2018. */
export function estArchiveAvant2018(annee: number): boolean {
  return annee <= 2017;
}

export function getSubjectReadiness(input: {
  filiere: FiliereBac;
  annee: number;
  sujet: 1 | 2;
  hasText: boolean;
  hasCorrection: boolean;
}): SubjectReadiness {
  const hasFigures = ENTRIES.some(
    (e) => e.filiere === input.filiere && e.annee === input.annee && e.sujet === input.sujet,
  );
  const hasTextual = input.hasText || input.hasCorrection;
  if (hasTextual && hasFigures) return 'ready';
  if (hasTextual) return 'text_only';
  if (hasFigures) return 'figures_only';
  return 'missing';
}

export function getManifestSubjects(filiere: FiliereBac): Array<{ annee: number; sujet: 1 | 2 }> {
  const seen = new Set<string>();
  const out: Array<{ annee: number; sujet: 1 | 2 }> = [];
  for (const e of ENTRIES) {
    if (e.filiere !== filiere) continue;
    const k = `${e.annee}-${e.sujet}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ annee: e.annee, sujet: e.sujet as 1 | 2 });
  }
  return out.sort((a, b) => b.annee - a.annee || a.sujet - b.sujet);
}
