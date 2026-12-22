import fs from 'node:fs';
import path from 'node:path';

export type FiliereBac = 'se' | 'm';

export interface BacFigureEntry {
  id: string;
  filiere: FiliereBac;
  annee: number;
  sujet: 1 | 2;
  exercice: 1 | 2 | 3;
  doc: number;
  figure?: 'a' | 'b' | 'c';
  path: string;
  labelAr: string;
  width: number;
  height: number;
  sizeKb: number;
  storage: 'bundled' | 'pack';
}

export interface BacManifest {
  entries: BacFigureEntry[];
  completedSubjects: string[];
}

export interface ParsedFigurePath {
  filiere: FiliereBac;
  annee: number;
  sujet: 1 | 2;
  exercice: 1 | 2 | 3;
  doc: number;
  figure?: 'a' | 'b' | 'c';
  relPath: string;
  id: string;
  manifestPath: string;
  storage: 'bundled' | 'pack';
  labelAr: string;
}

export interface WebpInfo {
  width: number;
  height: number;
  format: 'VP8' | 'VP8L' | 'VP8X';
}

export const REL_PATH_RE =
  /^(se|m)\/(20\d{2})-s([12])\/ex([123])-doc(\d+)(?:-([abc]))?\.webp$/;

export const FIGURE_ID_RE =
  /^(se|m)-(20\d{2})-s([12])-ex([123])-doc(\d+)(?:-([abc]))?$/;

export const SUBJECT_KEY_RE = /^(se|m)-(20\d{2})-s([12])$/;

export const MAX_WIDTH_PX = 1000;
export const MIN_WIDTH_PX = 350;
export const MAX_SIZE_KB = 110;
export const TARGET_BUDGET_MB = 6.0;
export const HARD_CAP_MB = 8.0;

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const FIG_AR: Record<'a' | 'b' | 'c', string> = { a: 'أ', b: 'ب', c: 'ج' };

export function toArNum(n: number): string {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)] ?? d);
}

export function buildLabelAr(doc: number, figure?: 'a' | 'b' | 'c'): string {
  const base = `الوثيقة (${toArNum(doc)})`;
  return figure ? `${base} — الشكل (${FIG_AR[figure]})` : base;
}

export function isPathTraversalSafe(input: string): boolean {
  if (!input || typeof input !== 'string') return false;
  if (input.includes('\0') || input.includes('\\') || input.startsWith('/')) return false;
  if (/^[A-Za-z]:/.test(input)) return false;
  const parts = input.split('/');
  if (parts.some((p) => p === '..' || p === '.' || p === '')) return false;
  return true;
}

export function parseFigureRelPath(rawRel: string): ParsedFigurePath | null {
  const rel = rawRel.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!isPathTraversalSafe(rel)) return null;
  const m = REL_PATH_RE.exec(rel);
  if (!m) return null;

  const filiere = m[1] as FiliereBac;
  const annee = Number(m[2]);
  if (annee < 2013 || annee > 2026) return null;
  const sujet = Number(m[3]) as 1 | 2;
  const exercice = Number(m[4]) as 1 | 2 | 3;
  const doc = Number(m[5]);
  if (doc < 1 || doc > 20) return null;
  const figure = (m[6] || undefined) as 'a' | 'b' | 'c' | undefined;

  const suffix = figure ? `-${figure}` : '';
  const id = `${filiere}-${annee}-s${sujet}-ex${exercice}-doc${doc}${suffix}`;
  const storage: 'bundled' | 'pack' = annee >= 2023 ? 'bundled' : 'pack';

  return {
    filiere,
    annee,
    sujet,
    exercice,
    doc,
    ...(figure ? { figure } : {}),
    relPath: rel,
    id,
    manifestPath: `bac/${rel}`,
    storage,
    labelAr: buildLabelAr(doc, figure),
  };
}

export function idToRelPath(id: string): string | null {
  if (!id || typeof id !== 'string') return null;
  const m = FIGURE_ID_RE.exec(id);
  if (!m) return null;
  const filiere = m[1];
  const annee = Number(m[2]);
  if (annee < 2013 || annee > 2026) return null;
  const sujet = m[3];
  const exercice = m[4];
  const doc = Number(m[5]);
  if (doc < 1 || doc > 20) return null;
  const fig = m[6];
  const suffix = fig ? `-${fig}` : '';
  return `${filiere}/${annee}-s${sujet}/ex${exercice}-doc${doc}${suffix}.webp`;
}

export function buildFigureRelPath(params: {
  filiere: string;
  annee: number;
  sujet: number;
  exercice: number;
  doc: number;
  figure?: string | null;
}): ParsedFigurePath {
  const { filiere, annee, sujet, exercice, doc } = params;
  const fig = params.figure && params.figure !== '' ? params.figure : undefined;
  if (filiere !== 'se' && filiere !== 'm') {
    throw new Error('filière invalide (attendu: se ou m)');
  }
  if (!Number.isInteger(annee) || annee < 2013 || annee > 2026) {
    throw new Error('année invalide (2013..2026)');
  }
  if (sujet !== 1 && sujet !== 2) {
    throw new Error('sujet invalide (1 ou 2)');
  }
  if (exercice !== 1 && exercice !== 2 && exercice !== 3) {
    throw new Error('exercice invalide (1, 2 ou 3)');
  }
  if (!Number.isInteger(doc) || doc < 1 || doc > 20) {
    throw new Error('numéro de document invalide (1..20)');
  }
  if (fig !== undefined && fig !== 'a' && fig !== 'b' && fig !== 'c') {
    throw new Error('sous-figure invalide (a, b, c ou vide)');
  }
  const suffix = fig ? `-${fig}` : '';
  const rel = `${filiere}/${annee}-s${sujet}/ex${exercice}-doc${doc}${suffix}.webp`;
  const parsed = parseFigureRelPath(rel);
  if (!parsed) throw new Error(`chemin figure invalide: ${rel}`);
  return parsed;
}

/**
 * Lit les dimensions réelles (width, height) depuis l'en-tête binaire WebP
 * (RIFF....WEBP) sans aucune dépendance native : supporte VP8, VP8L et VP8X.
 */
export function parseWebpDimensions(buf: Uint8Array): WebpInfo {
  if (buf.byteLength < 30) {
    throw new Error('WebP invalide: tampon trop court (< 30 octets)');
  }
  const ascii = (offset: number, len: number): string =>
    String.fromCharCode(...buf.slice(offset, offset + len));

  if (ascii(0, 4) !== 'RIFF' || ascii(8, 4) !== 'WEBP') {
    throw new Error('WebP invalide: signature RIFF/WEBP absente');
  }

  const chunk = ascii(12, 4);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

  if (chunk === 'VP8 ') {
    // Frame header starts at offset 20; start code 0x9D 0x01 0x2A at offset 23..25
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) {
      throw new Error('WebP VP8 invalide: start code 9D 01 2A absent');
    }
    const width = view.getUint16(26, true) & 0x3fff;
    const height = view.getUint16(28, true) & 0x3fff;
    if (width <= 0 || height <= 0) throw new Error('WebP VP8 dimensions nulles');
    return { width, height, format: 'VP8' };
  }

  if (chunk === 'VP8L') {
    // Signature byte 0x2F at offset 20; 14-bit width-1 & height-1 at offset 21..24
    if (buf[20] !== 0x2f) {
      throw new Error('WebP VP8L invalide: signature 0x2F absente');
    }
    const bits = view.getUint32(21, true);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >>> 14) & 0x3fff) + 1;
    if (width <= 0 || height <= 0) throw new Error('WebP VP8L dimensions nulles');
    return { width, height, format: 'VP8L' };
  }

  if (chunk === 'VP8X') {
    // Canvas size stored as 24-bit little-endian (minus 1) at offsets 24..26 and 27..29
    const wMinus1 = buf[24] | (buf[25] << 8) | (buf[26] << 16);
    const hMinus1 = buf[27] | (buf[28] << 8) | (buf[29] << 16);
    const width = wMinus1 + 1;
    const height = hMinus1 + 1;
    if (width <= 0 || height <= 0) throw new Error('WebP VP8X dimensions nulles');
    return { width, height, format: 'VP8X' };
  }

  throw new Error(`WebP chunk non supporté: "${chunk}"`);
}

export function validateWebpForSave(
  buf: Uint8Array,
  opts: { minWidth?: number; maxWidth?: number; maxSizeKb?: number } = {},
): WebpInfo & { sizeKb: number } {
  const minWidth = opts.minWidth ?? MIN_WIDTH_PX;
  const maxWidth = opts.maxWidth ?? MAX_WIDTH_PX;
  const maxSizeKb = opts.maxSizeKb ?? MAX_SIZE_KB;

  const info = parseWebpDimensions(buf);
  const sizeKb = Math.round((buf.byteLength / 1024) * 10) / 10;

  if (info.width < minWidth) {
    throw new Error(`Largeur WebP insuffisante: ${info.width}px < ${minWidth}px`);
  }
  if (info.width > maxWidth) {
    throw new Error(`Largeur WebP excessive: ${info.width}px > ${maxWidth}px`);
  }
  if (sizeKb > maxSizeKb) {
    throw new Error(`Poids WebP excessif: ${sizeKb} Ko > ${maxSizeKb} Ko`);
  }

  return { ...info, sizeKb };
}

function walkWebpFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...walkWebpFiles(full));
    else if (name.toLowerCase().endsWith('.webp')) out.push(full);
  }
  return out;
}

export function readManifestFile(manifestPath: string): BacManifest {
  if (!fs.existsSync(manifestPath)) {
    return { entries: [], completedSubjects: [] };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as unknown;
    if (Array.isArray(raw)) {
      return { entries: raw as BacFigureEntry[], completedSubjects: [] };
    }
    if (raw && typeof raw === 'object') {
      const o = raw as { entries?: unknown; completedSubjects?: unknown };
      return {
        entries: Array.isArray(o.entries) ? (o.entries as BacFigureEntry[]) : [],
        completedSubjects: Array.isArray(o.completedSubjects)
          ? o.completedSubjects.filter((x): x is string => typeof x === 'string')
          : [],
      };
    }
  } catch {
    // Manifest corrompu : repartir sur une structure vide propre
  }
  return { entries: [], completedSubjects: [] };
}

export function rebuildManifest(rootDir: string): BacManifest {
  const publicBac = path.join(rootDir, 'public', 'bac');
  const manifestPath = path.join(publicBac, 'manifest.json');
  fs.mkdirSync(publicBac, { recursive: true });

  const prev = readManifestFile(manifestPath);
  const files = walkWebpFiles(publicBac);
  const entries: BacFigureEntry[] = [];

  for (const abs of files) {
    const rel = path.relative(publicBac, abs).replace(/\\/g, '/');
    const parsed = parseFigureRelPath(rel);
    if (!parsed) continue;
    // Seules les années 2023–2026 ont leur place dans public/bac/
    if (parsed.storage !== 'bundled') continue;

    const bytes = new Uint8Array(fs.readFileSync(abs));
    let info: WebpInfo;
    try {
      info = parseWebpDimensions(bytes);
    } catch {
      continue;
    }
    const sizeKb = Math.round((bytes.byteLength / 1024) * 10) / 10;

    entries.push({
      id: parsed.id,
      filiere: parsed.filiere,
      annee: parsed.annee,
      sujet: parsed.sujet,
      exercice: parsed.exercice,
      doc: parsed.doc,
      ...(parsed.figure ? { figure: parsed.figure } : {}),
      path: parsed.manifestPath,
      labelAr: parsed.labelAr,
      width: info.width,
      height: info.height,
      sizeKb,
      storage: 'bundled',
    });
  }

  entries.sort(
    (a, b) =>
      a.filiere.localeCompare(b.filiere) ||
      b.annee - a.annee ||
      a.sujet - b.sujet ||
      a.exercice - b.exercice ||
      a.doc - b.doc ||
      (a.figure ?? '').localeCompare(b.figure ?? ''),
  );

  const manifest: BacManifest = {
    entries,
    completedSubjects: prev.completedSubjects,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}
