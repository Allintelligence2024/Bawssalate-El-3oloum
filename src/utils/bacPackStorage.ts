import { unzipSync } from 'fflate';
import type { BacFigureEntry } from './bacFigures';
import type { BacPackMeta } from '../config/bacPacks';
import { BAC_PACKS_BASE_URL } from '../config/bacPacks';

const DB_NAME = 'bac_offline_packs_v1';
const DB_VERSION = 1;
const STORE_PACKS = 'packs';
const STORE_FILES = 'files';

export interface InstalledPack {
  packId: string;
  version: string;
  sha256: string;
  installedAt: string;
  sizeBytes: number;
  figureCount: number;
  entries: BacFigureEntry[];
}

interface FileRecord { path: string; packId: string; blob: Blob; }

const blobUrlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PACKS)) db.createObjectStore(STORE_PACKS, { keyPath: 'packId' });
      if (!db.objectStoreNames.contains(STORE_FILES)) db.createObjectStore(STORE_FILES, { keyPath: 'path' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error ?? new Error('IDB request failed')); });
}
function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error ?? new Error('IDB tx failed')); tx.onabort = () => reject(tx.error ?? new Error('IDB tx aborted')); });
}

export async function listInstalledPacks(): Promise<InstalledPack[]> {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE_PACKS, 'readonly');
    const all = await reqToPromise(tx.objectStore(STORE_PACKS).getAll() as IDBRequest<InstalledPack[]>);
    await txDone(tx);
    return all ?? [];
  } finally { db.close(); }
}

export async function getInstalledPack(packId: string): Promise<InstalledPack | null> {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE_PACKS, 'readonly');
    const got = await reqToPromise(tx.objectStore(STORE_PACKS).get(packId) as IDBRequest<InstalledPack | undefined>);
    await txDone(tx);
    return got ?? null;
  } finally { db.close(); }
}

async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

export async function installPack(
  packMeta: BacPackMeta,
  opts?: { onProgress?: (pct: number) => void; signal?: AbortSignal; fetchImpl?: typeof fetch; baseUrl?: string },
): Promise<InstalledPack> {
  if (!isOnline()) throw new Error('اتّصل بالإنترنت (Wi-Fi مفضّل) لتحميل الحزمة مرّة واحدة، ثمّ استعملها بدون إنترنت');
  if (!packMeta.sha256 || packMeta.figureCount === 0) throw new Error('هذه الحزمة غير متاحة للتحميل الآن.');
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const base = (opts?.baseUrl ?? BAC_PACKS_BASE_URL).replace(/\/$/, '');
  if (!base) throw new Error('رابط الحزم غير مضبوط (VITE_BAC_PACKS_BASE_URL).');

  const res = await fetchImpl(`${base}/${packMeta.filename}`, { signal: opts?.signal });
  if (!res.ok) throw new Error('تعذّر تحميل الحزمة. تأكّد من الإنترنت وأعد المحاولة.');
  const total = Number(res.headers.get('content-length') || 0);
  let bytes = new Uint8Array(total || 0);
  let offset = 0;
  if (res.body && total > 0) {
    const reader = res.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) { bytes.set(value, offset); offset += value.length; opts?.onProgress?.(Math.min(99, Math.round((offset / total) * 100))); }
    }
  } else {
    const buf = new Uint8Array(await res.arrayBuffer());
    bytes = buf;
    opts?.onProgress?.(60);
  }
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const gotSha = await sha256Hex(buffer);
  if (gotSha.toLowerCase() !== packMeta.sha256.toLowerCase()) {
    throw new Error('فشل التحقق من الملف — تأكّد من الإنترنت وأعد المحاولة');
  }

  const unzipped = unzipSync(new Uint8Array(buffer));
  const names = Object.keys(unzipped);
  let manifest: { entries?: BacFigureEntry[] } | null = null;
  for (const name of names) {
    if (name.includes('..') || name.startsWith('/') || name.startsWith('\\')) throw new Error('ملف الحزمة غير صالح.');
    if (name.endsWith('pack-manifest.json')) {
      manifest = JSON.parse(new TextDecoder().decode(unzipped[name])) as { entries?: BacFigureEntry[] };
    } else if (!name.endsWith('.webp') && !name.endsWith('/')) {
      throw new Error('ملف غير مدعوم داخل الحزمة.');
    }
  }
  const entries = Array.isArray(manifest?.entries) ? (manifest!.entries as BacFigureEntry[]) : [];
  if (entries.length === 0) throw new Error('حزمة فارغة أو غير صالحة.');

  const db = await openDb();
  try {
    const tx = db.transaction([STORE_PACKS, STORE_FILES], 'readwrite');
    const packs = tx.objectStore(STORE_PACKS);
    const files = tx.objectStore(STORE_FILES);
    for (const e of entries) {
      const key = e.path.replace(/^bac\//, '').replace(/^\/+/, '');
      const file = unzipped[key] ?? unzipped[`./${key}`] ?? unzipped[e.path] ?? unzipped[e.path.replace(/^bac\//, '')];
      if (!file) continue;
      const rec: FileRecord = { path: e.path, packId: packMeta.id, blob: new Blob([file], { type: 'image/webp' }) };
      files.put(rec);
    }
    const rec: InstalledPack = { packId: packMeta.id, version: packMeta.version, sha256: packMeta.sha256, installedAt: new Date().toISOString(), sizeBytes: packMeta.sizeBytes, figureCount: entries.length, entries };
    packs.put(rec);
    await txDone(tx);
    opts?.onProgress?.(100);
    return rec;
  } finally { db.close(); }
}

export async function removePack(packId: string): Promise<void> {
  const db = await openDb();
  try {
    const tx = db.transaction([STORE_PACKS, STORE_FILES], 'readwrite');
    const packs = tx.objectStore(STORE_PACKS);
    const files = tx.objectStore(STORE_FILES);
    const all = await reqToPromise(files.getAll() as IDBRequest<FileRecord[]>);
    for (const rec of all ?? []) {
      if (rec.packId === packId) {
        files.delete(rec.path);
        const url = blobUrlCache.get(rec.path);
        if (url) { URL.revokeObjectURL(url); blobUrlCache.delete(rec.path); }
      }
    }
    packs.delete(packId);
    await txDone(tx);
  } finally { db.close(); }
}

export async function getFigureBlob(path: string): Promise<Blob | null> {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE_FILES, 'readonly');
    const rec = await reqToPromise(tx.objectStore(STORE_FILES).get(path) as IDBRequest<FileRecord | undefined>);
    await txDone(tx);
    return rec?.blob ?? null;
  } finally { db.close(); }
}

export async function resolvePackFigureSrc(path: string): Promise<string | null> {
  const cached = blobUrlCache.get(path);
  if (cached) return cached;
  const blob = await getFigureBlob(path);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(path, url);
  return url;
}

export function revokeAllFigureBlobUrls() {
  for (const url of blobUrlCache.values()) URL.revokeObjectURL(url);
  blobUrlCache.clear();
}
