import fs from 'node:fs';
import path from 'node:path';
import {
  HARD_CAP_MB,
  SUBJECT_KEY_RE,
  TARGET_BUDGET_MB,
  buildFigureRelPath,
  idToRelPath,
  readManifestFile,
  rebuildManifest,
  validateWebpForSave,
  type FiliereBac,
} from './manifest.ts';

const ROOT = path.resolve(import.meta.dir, '..', '..');
const PUBLIC_BAC = path.join(ROOT, 'public', 'bac');
const PACKS_SRC = path.join(ROOT, 'bac-packs-src');
const MANIFEST_PATH = path.join(PUBLIC_BAC, 'manifest.json');
const STUDIO_HTML = path.join(import.meta.dir, 'index.html');
const PDFJS_BUILD = path.join(ROOT, 'node_modules', 'pdfjs-dist', 'build');
const PDFJS_WASM = path.join(ROOT, 'node_modules', 'pdfjs-dist', 'wasm');

const HOST = '127.0.0.1';
const PORT = Number(process.env.BAC_STUDIO_PORT ?? '8765');

const FILIERE_FOLDERS: Record<FiliereBac, string[]> = {
  se: [path.join(ROOT, 'SN'), path.join(ROOT, 'raw-bac-pdfs', 'SN')],
  m: [path.join(ROOT, 'M'), path.join(ROOT, 'raw-bac-pdfs', 'M')],
};

const SAFE_PDF_NAME = /^[A-Za-z0-9._()\- ]+\.pdf$/i;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function err(message: string, status = 400): Response {
  return json({ ok: false, error: message }, status);
}

function detectYearFromName(name: string): number | null {
  const m = /(20\d{2})/.exec(name);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= 2013 && y <= 2026 ? y : null;
}

function detectSujetFromName(name: string): number | null {
  const m = /(?:sujet|session|s)[ _-]*([12])/i.exec(name);
  return m ? Number(m[1]) : null;
}

function resolvePdfFile(filiere: string, filename: string): string | null {
  if (filiere !== 'se' && filiere !== 'm') return null;
  const base = path.basename(filename);
  if (base !== filename || !SAFE_PDF_NAME.test(base)) return null;

  for (const dir of FILIERE_FOLDERS[filiere]) {
    if (!fs.existsSync(dir)) continue;
    const candidate = path.resolve(dir, base);
    const resolvedDir = path.resolve(dir);
    if (!candidate.startsWith(resolvedDir + path.sep)) continue;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function listPdfs(): Record<
  FiliereBac,
  Array<{ name: string; sizeMb: number; year: number | null; sujet: number | null; source: string }>
> {
  const out: Record<
    FiliereBac,
    Array<{ name: string; sizeMb: number; year: number | null; sujet: number | null; source: string }>
  > = { se: [], m: [] };

  for (const filiere of ['se', 'm'] as const) {
    const seen = new Set<string>();
    for (const dir of FILIERE_FOLDERS[filiere]) {
      if (!fs.existsSync(dir)) continue;
      const source = path.relative(ROOT, dir).replace(/\\/g, '/');
      const files = fs
        .readdirSync(dir)
        .filter((n) => n.toLowerCase().endsWith('.pdf') && SAFE_PDF_NAME.test(n))
        .sort((a, b) => a.localeCompare(b));
      for (const name of files) {
        if (seen.has(name)) continue;
        seen.add(name);
        const st = fs.statSync(path.join(dir, name));
        out[filiere].push({
          name,
          sizeMb: Math.round((st.size / (1024 * 1024)) * 100) / 100,
          year: detectYearFromName(name),
          sujet: detectSujetFromName(name),
          source,
        });
      }
    }
  }
  return out;
}

function collectPackFiles(filiere: FiliereBac, y0: number, y1: number): Array<{ year: number; sujet: number; filePath: string; sizeKb: number }> {
  const base = path.join(PACKS_SRC, filiere);
  if (!fs.existsSync(base)) return [];
  const results: Array<{ year: number; sujet: number; filePath: string; sizeKb: number }> = [];

  for (const folder of fs.readdirSync(base)) {
    const m = /^(20\d{2})-s([12])$/.exec(folder);
    if (!m) continue;
    const year = Number(m[1]);
    const sujet = Number(m[2]);
    if (year < y0 || year > y1) continue;
    const dir = path.join(base, folder);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.toLowerCase().endsWith('.webp')) continue;
      const full = path.join(dir, name);
      const st = fs.statSync(full);
      results.push({ year, sujet, filePath: full, sizeKb: Math.round((st.size / 1024) * 10) / 10 });
    }
  }
  return results;
}

function buildCoverage() {
  const manifest = readManifestFile(MANIFEST_PATH);
  const completed = new Set(manifest.completedSubjects);
  const entries = manifest.entries;

  const totalBytesApk = entries.reduce((acc, e) => {
    const full = path.join(ROOT, 'public', e.path.replace(/^\/+/, ''));
    return acc + (fs.existsSync(full) ? fs.statSync(full).size : 0);
  }, 0);
  const totalMbApk = Math.round((totalBytesApk / (1024 * 1024)) * 100) / 100;

  const makeCase = (
    filiere: FiliereBac,
    annee: number,
    sujet: 1 | 2,
    count: number,
    kb: number,
    status: 'validated' | 'in_progress' | 'empty',
  ) => ({
    key: `${filiere}-${annee}-s${sujet}`,
    filiere,
    annee,
    sujet,
    count,
    kb: Math.round(kb * 10) / 10,
    status,
  });

  const apkCases = [];
  for (const filiere of ['se', 'm'] as const) {
    for (const annee of [2026, 2025, 2024, 2023]) {
      for (const sujet of [1, 2] as const) {
        const es = entries.filter(
          (e) => e.filiere === filiere && e.annee === annee && e.sujet === sujet,
        );
        const kb = es.reduce((acc, e) => acc + Number(e.sizeKb || 0), 0);
        const key = `${filiere}-${annee}-s${sujet}`;
        const status = completed.has(key) ? 'validated' : es.length > 0 ? 'in_progress' : 'empty';
        apkCases.push(makeCase(filiere, annee, sujet, es.length, kb, status));
      }
    }
  }

  const groups = [
    { id: 'apk', title: '2023–2026 (noyau APK · bundled)', cases: apkCases },
  ];

  for (const [id, title, y0, y1] of [
    ['modern', '2018–2022 (Pack Moderne)', 2018, 2022],
    ['archive', '2013–2017 (Pack Archive)', 2013, 2017],
  ] as const) {
    const cs = [];
    for (const filiere of ['se', 'm'] as const) {
      const files = collectPackFiles(filiere, y0, y1);
      for (let annee = y1; annee >= y0; annee--) {
        for (const sujet of [1, 2] as const) {
          const fsForSubject = files.filter((f) => f.year === annee && f.sujet === sujet);
          const kb = fsForSubject.reduce((acc, f) => acc + f.sizeKb, 0);
          cs.push(
            makeCase(
              filiere,
              annee,
              sujet,
              fsForSubject.length,
              kb,
              fsForSubject.length > 0 ? 'in_progress' : 'empty',
            ),
          );
        }
      }
    }
    groups.push({ id, title, cases: cs });
  }

  return {
    ok: true,
    groups,
    completedSubjects: manifest.completedSubjects,
    totalFiguresApk: entries.length,
    totalMbApk,
    targetBudgetMb: TARGET_BUDGET_MB,
    hardCapMb: HARD_CAP_MB,
  };
}

function decodeBase64(raw: string): Uint8Array {
  const cleaned = raw.replace(/^data:image\/webp;base64,/i, '').trim();
  const binary = Buffer.from(cleaned, 'base64');
  return new Uint8Array(binary.buffer, binary.byteOffset, binary.byteLength);
}

function serveSafeStatic(baseDir: string, rel: string, contentTypeFallback: string): Response {
  const normalized = rel.replace(/^\/+/, '');
  if (!normalized || normalized.includes('..') || normalized.includes('\\')) {
    return err('forbidden', 403);
  }
  const resolvedBase = path.resolve(baseDir);
  const target = path.resolve(baseDir, normalized);
  if (!target.startsWith(resolvedBase + path.sep) && target !== resolvedBase) {
    return err('forbidden', 403);
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    return err('not found', 404);
  }
  const ext = path.extname(target).toLowerCase();
  const mime =
    ext === '.mjs' || ext === '.js'
      ? 'text/javascript; charset=utf-8'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.json'
          ? 'application/json; charset=utf-8'
          : ext === '.wasm'
            ? 'application/wasm'
            : ext === '.map'
              ? 'application/json'
              : contentTypeFallback;
  return new Response(Bun.file(target), {
    status: 200,
    headers: { 'Content-Type': mime, 'Cache-Control': 'no-store' },
  });
}

function ensureStudioDirs() {
  fs.mkdirSync(PUBLIC_BAC, { recursive: true });
  if (!fs.existsSync(MANIFEST_PATH)) {
    fs.writeFileSync(
      MANIFEST_PATH,
      JSON.stringify({ entries: [], completedSubjects: [] }, null, 2) + '\n',
      'utf8',
    );
  }
}

ensureStudioDirs();

const server = Bun.serve({
  hostname: HOST,
  port: PORT,
  async fetch(req: Request): Promise<Response> {
    try {
      const url = new URL(req.url);
      const pathname = url.pathname;

      if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        return new Response(Bun.file(STUDIO_HTML), {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }

      if (req.method === 'GET' && pathname.startsWith('/vendor/pdfjs/')) {
        const rel = pathname.slice('/vendor/pdfjs/'.length);
        return serveSafeStatic(PDFJS_BUILD, rel, 'application/octet-stream');
      }

      if (req.method === 'GET' && pathname.startsWith('/vendor/pdfjs-wasm/')) {
        const rel = pathname.slice('/vendor/pdfjs-wasm/'.length);
        return serveSafeStatic(PDFJS_WASM, rel, 'application/octet-stream');
      }

      if (req.method === 'GET' && pathname === '/api/pdfs') {
        return json({ ok: true, pdfs: listPdfs() });
      }

      if (req.method === 'GET' && pathname === '/api/pdf') {
        const filiere = url.searchParams.get('filiere') ?? 'se';
        const file = url.searchParams.get('file') ?? '';
        const abs = resolvePdfFile(filiere, file);
        if (!abs) return err('PDF introuvable', 404);
        return new Response(Bun.file(abs), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Cache-Control': 'no-store',
          },
        });
      }

      if (req.method === 'GET' && pathname === '/api/manifest') {
        const manifest = readManifestFile(MANIFEST_PATH);
        return json({ ok: true, manifest });
      }

      if (req.method === 'GET' && pathname === '/api/coverage') {
        return json(buildCoverage());
      }

      if (req.method === 'GET' && pathname.startsWith('/bac/')) {
        const rel = pathname.slice('/bac/'.length);
        return serveSafeStatic(PUBLIC_BAC, rel, 'image/webp');
      }

      if (req.method === 'GET' && pathname.startsWith('/pack-preview/')) {
        const rel = pathname.slice('/pack-preview/'.length);
        return serveSafeStatic(PACKS_SRC, rel, 'image/webp');
      }

      if (req.method === 'POST' && pathname === '/api/save') {
        const body = (await req.json()) as {
          filiere?: string;
          annee?: number;
          sujet?: number;
          exercice?: number;
          doc?: number;
          figure?: string | null;
          webpBase64?: string;
        };

        if (!body.webpBase64 || typeof body.webpBase64 !== 'string') {
          return err('webpBase64 manquant', 400);
        }

        const parsed = buildFigureRelPath({
          filiere: String(body.filiere ?? ''),
          annee: Number(body.annee),
          sujet: Number(body.sujet),
          exercice: Number(body.exercice),
          doc: Number(body.doc),
          figure: body.figure ?? null,
        });

        const bytes = decodeBase64(body.webpBase64);
        const info = validateWebpForSave(bytes);

        const targetRoot = parsed.storage === 'bundled' ? PUBLIC_BAC : PACKS_SRC;
        const dest = path.resolve(targetRoot, parsed.relPath);
        if (!dest.startsWith(path.resolve(targetRoot) + path.sep)) {
          return err('chemin invalide', 403);
        }

        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, bytes);

        let entry = {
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
          sizeKb: info.sizeKb,
          storage: parsed.storage,
        };

        let manifestCount = readManifestFile(MANIFEST_PATH).entries.length;
        if (parsed.storage === 'bundled') {
          const manifest = rebuildManifest(ROOT);
          manifestCount = manifest.entries.length;
          entry = manifest.entries.find((e) => e.id === parsed.id) ?? entry;
        }

        return json({
          ok: true,
          entry,
          result: {
            id: entry.id,
            width: info.width,
            height: info.height,
            sizeKb: info.sizeKb,
            format: info.format,
            storage: parsed.storage,
            path: entry.path,
            destRelative: path.relative(ROOT, dest).replace(/\\/g, '/'),
          },
          manifestCount,
        });
      }

      if (req.method === 'POST' && pathname === '/api/delete') {
        const body = (await req.json()) as { id?: string };
        const id = String(body.id ?? '').trim();
        const rel = idToRelPath(id);
        if (!rel) return err('id invalide', 400);

        let deleted = false;
        let deletedFrom: string | null = null;
        for (const base of [PUBLIC_BAC, PACKS_SRC]) {
          const candidate = path.resolve(base, rel);
          if (!candidate.startsWith(path.resolve(base) + path.sep)) continue;
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            fs.unlinkSync(candidate);
            deleted = true;
            deletedFrom = path.relative(ROOT, candidate).replace(/\\/g, '/');
          }
        }

        const manifest = rebuildManifest(ROOT);
        return json({
          ok: true,
          deleted,
          deletedFrom,
          manifestCount: manifest.entries.length,
        });
      }

      if (req.method === 'POST' && pathname === '/api/mark-complete') {
        const body = (await req.json()) as { key?: string };
        const key = String(body.key ?? '').trim();
        if (!SUBJECT_KEY_RE.test(key)) return err('key invalide', 400);

        const manifest = readManifestFile(MANIFEST_PATH);
        const done = new Set(manifest.completedSubjects);
        if (done.has(key)) done.delete(key);
        else done.add(key);
        manifest.completedSubjects = [...done].sort();
        fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
        return json({ ok: true, completedSubjects: manifest.completedSubjects });
      }

      // Utility check endpoint for health / diagnostics
      if (req.method === 'GET' && pathname === '/api/health') {
        return json({
          ok: true,
          runtime: 'bun',
          version: Bun.version,
          pdfjsReady: fs.existsSync(path.join(PDFJS_BUILD, 'pdf.mjs')),
        });
      }

      return err('not found', 404);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return err(msg, 400);
    }
  },
});

console.log(`BAC Studio (Bun) -> http://${HOST}:${server.port}`);
console.log(`PDF sources: SN/ (se), M/ (m)`);
console.log(`Output:      public/bac/ (2023-2026) | bac-packs-src/ (2013-2022)`);
