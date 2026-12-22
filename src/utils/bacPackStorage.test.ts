import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { getInstalledPack, installPack, isOnline, removePack, resolvePackFigureSrc } from './bacPackStorage';
import type { BacFigureEntry } from './bacFigures';
import type { BacPackMeta } from '../config/bacPacks';

/* ── Mini shim IndexedDB (aucune dépendance ajoutée) ───────────────────────── */
function makeFakeIDB() {
  const dbs = new Map<string, Map<string, Map<string, unknown>>>();
  const open = (name: string) => {
    const req: Record<string, unknown> = {};
    queueMicrotask(() => {
      if (!dbs.has(name)) dbs.set(name, new Map());
      const stores = dbs.get(name)!;
      const db = {
        objectStoreNames: { contains: (n: string) => stores.has(n) },
        createObjectStore: (n: string) => { stores.set(n, new Map()); },
        transaction: (names: string | string[]) => {
          const list = Array.isArray(names) ? names : [names];
          let pending = 0;
          const tx: Record<string, unknown> = {};
          const schedule = (fn: () => void) => {
            pending += 1;
            queueMicrotask(() => {
              try { fn(); } finally {
                pending -= 1;
                if (pending === 0) queueMicrotask(() => (tx.oncomplete as (() => void) | undefined)?.());
              }
            });
          };
          tx.objectStore = (n: string) => {
            const data = stores.get(list.includes(n) ? n : list[0])!;
            return {
              get: (key: unknown) => { const r: Record<string, unknown> = {}; schedule(() => { r.result = data.get(String(key)); (r.onsuccess as (() => void) | undefined)?.(); }); return r; },
              getAll: () => { const r: Record<string, unknown> = {}; schedule(() => { r.result = [...data.values()]; (r.onsuccess as (() => void) | undefined)?.(); }); return r; },
              put: (value: unknown) => { const v = value as { path?: string; packId?: string }; const r: Record<string, unknown> = {}; schedule(() => { data.set(v.path ?? v.packId ?? '', v); (r.onsuccess as (() => void) | undefined)?.(); }); return r; },
              delete: (key: unknown) => { const r: Record<string, unknown> = {}; schedule(() => { data.delete(String(key)); (r.onsuccess as (() => void) | undefined)?.(); }); return r; },
            };
          };
          return tx;
        },
        close: () => {},
      };
      req.result = db;
      (req.onupgradeneeded as (() => void) | undefined)?.();
      (req.onsuccess as (() => void) | undefined)?.();
    });
    return req;
  };
  return { open };
}

/* ── Fixtures ──────────────────────────────────────────────────────────────── */
const entry: BacFigureEntry = {
  id: 'se-2021-s1-ex2-doc1-a',
  filiere: 'se',
  annee: 2021,
  sujet: 1,
  exercice: 2,
  doc: 1,
  figure: 'a',
  path: 'bac/se/2021-s1/ex2-doc1-a.webp',
  labelAr: 'الوثيقة (1) — الشكل (أ)',
  width: 800,
  height: 500,
  sizeKb: 30,
  storage: 'pack',
};

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function buildMiniZip(): Uint8Array {
  return zipSync({
    'se/2021-s1/ex2-doc1-a.webp': new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4]),
    'pack-manifest.json': strToU8(JSON.stringify({ packId: 'se-2018-2022', version: '1', entries: [entry] })),
  });
}

function fetchFor(bytes: Uint8Array): typeof fetch {
  return (async () => ({
    ok: true,
    headers: { get: (h: string) => (h.toLowerCase() === 'content-length' ? String(bytes.length) : null) },
    body: null,
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  })) as unknown as typeof fetch;
}

let meta: BacPackMeta;

beforeAll(async () => {
  vi.stubGlobal('indexedDB', makeFakeIDB());
  if (!URL.createObjectURL) {
    (URL as unknown as { createObjectURL: (b: Blob) => string }).createObjectURL = () => `blob:mock/${Math.random().toString(36).slice(2)}`;
    (URL as unknown as { revokeObjectURL: (u: string) => void }).revokeObjectURL = () => {};
  }
  const zip = buildMiniZip();
  meta = {
    id: 'se-2018-2022', filiere: 'se', years: [2018, 2022], filename: 'se-2018-2022.zip',
    titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)', sizeBytes: zip.length, figureCount: 1,
    subjects: ['2021-s1'], sha256: await sha256Hex(zip), version: '1',
  };
});

afterAll(() => { vi.unstubAllGlobals(); });

/* ── Tests ────────────────────────────────────────────────────────────────── */
describe('bacPackStorage: install → resolve offline → remove', () => {
  it('installs a mini zip, resolves blob URL, then removes cleanly', async () => {
    const zip = buildMiniZip();
    const progress: number[] = [];
    const installed = await installPack(meta, { fetchImpl: fetchFor(zip), baseUrl: 'https://pack.test', onProgress: (p) => progress.push(p) });
    expect(installed.figureCount).toBe(1);
    expect(progress.length).toBeGreaterThan(0);

    const src = await resolvePackFigureSrc(entry.path);
    expect(src).toMatch(/^blob:/);

    const packs = await getInstalledPack('se-2018-2022');
    expect(packs?.packId).toBe('se-2018-2022');

    await removePack('se-2018-2022');
    expect(await getInstalledPack('se-2018-2022')).toBeNull();
    expect(await resolvePackFigureSrc(entry.path)).toBeNull();
  });

  it('rejects an invalid SHA-256 without storing corrupted data', async () => {
    const zip = buildMiniZip();
    await expect(
      installPack({ ...meta, sha256: 'deadbeef'.repeat(8) }, { fetchImpl: fetchFor(zip), baseUrl: 'https://pack.test' }),
    ).rejects.toThrow('فشل التحقق من الملف');
    expect(await getInstalledPack('se-2018-2022')).toBeNull();
  });

  it('rejects cleanly when offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    try {
      expect(isOnline()).toBe(false);
      await expect(installPack(meta, { fetchImpl: fetchFor(buildMiniZip()), baseUrl: 'https://pack.test' })).rejects.toThrow('اتّصل بالإنترنت');
    } finally {
      vi.stubGlobal('navigator', { onLine: true });
    }
  });
});
