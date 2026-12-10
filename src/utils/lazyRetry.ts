// استعادة آمنة للتحميل الكسول (React.lazy) عند تحديث التطبيق أو انقطاع لحظي في الشبكة/الخادم.
// خفيف جدًّا (بدون أي تبعيات خارجية) للحفاظ على ميزانية الحزمة الأوّلية (Lite <= 2.25 Mio).

import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export const CLE_RECHARGEMENT_CHUNK = 'bousala_chunk_reload_ts';
export const DELAI_COOLDOWN_RECHARGEMENT_MS = 15_000;

const MOTIFS_ERREUR_IMPORT = [
  'failed to fetch dynamically imported module',
  'importing a module script failed',
  'error loading dynamically imported module',
  'loading chunk',
  'loading css chunk',
  'unable to preload css',
  'chunkloaderror',
  'outdated optimize dep',
];

/**
 * يتحقّق هل الخطأ ناتج عن فشل جلب وحدة ديناميكية (`import()` / chunk)
 * وليس خطأ منطقيًّا عاديًّا داخل مكوّن React.
 */
export function estErreurImportDynamique(err: unknown): boolean {
  if (!err) return false;
  if (typeof err === 'string') {
    const min = err.toLowerCase();
    return MOTIFS_ERREUR_IMPORT.some((m) => min.includes(m));
  }
  if (typeof err === 'object') {
    const rec = err as { name?: unknown; message?: unknown; cause?: unknown };
    if (typeof rec.name === 'string' && rec.name.toLowerCase().includes('chunkloaderror')) {
      return true;
    }
    if (typeof rec.message === 'string') {
      const min = rec.message.toLowerCase();
      if (MOTIFS_ERREUR_IMPORT.some((m) => min.includes(m))) return true;
    }
    if (rec.cause && estErreurImportDynamique(rec.cause)) return true;
  }
  return false;
}

/**
 * يستخرج عنوان الوحدة الديناميكية الفاشلة من رسالة المتصفّح ويُنشئ رابطًا جديدًا بنفس الأصل فقط
 * (`same-origin`) مع معامِل `_retry` لتجاوز ذاكرة أخطاء ES Module Map في Chromium/Firefox.
 */
export function construireUrlReessaiMemeOrigine(
  err: unknown,
  origineCourante: string | undefined = typeof window !== 'undefined' ? window.location.origin : undefined,
  cleEssai = '1',
): string | null {
  if (!origineCourante || !err || typeof err !== 'object') return null;
  const message = (err as { message?: unknown }).message;
  if (typeof message !== 'string') return null;
  const match = message.match(/https?:\/\/[^\s"'<>]+/i);
  if (!match) return null;
  try {
    const url = new URL(match[0].replace(/[.,;)]+$/, ''));
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (url.origin !== origineCourante) return null;
    url.searchParams.set('_retry', cleEssai);
    return url.toString();
  } catch {
    return null;
  }
}

export interface StockageSimple {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface OptionsRechargement {
  stockage?: StockageSimple | null;
  maintenant?: () => number;
  delaiCooldownMs?: number;
  recharger?: () => void;
}

function stockageSessionParDefaut(): StockageSimple | null {
  try {
    return typeof window !== 'undefined' && window.sessionStorage ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/**
 * يُنفّذ إعادة تحميل واحدة محميّة بمهلة تهدئة (cooldown) في `sessionStorage`
 * لتفادي أي حلقة إعادة تحميل لا نهائية (مثلاً عند انقطاع الإنترنت بالكامل).
 */
export function tenterRechargementUnique(options: OptionsRechargement = {}): boolean {
  const stockage = options.stockage !== undefined ? options.stockage : stockageSessionParDefaut();
  const maintenant = options.maintenant ?? Date.now;
  const cooldown = options.delaiCooldownMs ?? DELAI_COOLDOWN_RECHARGEMENT_MS;
  const recharger =
    options.recharger ??
    (() => {
      if (typeof window !== 'undefined' && window.location) {
        window.location.reload();
      }
    });

  const t = maintenant();
  try {
    const dernier = stockage?.getItem(CLE_RECHARGEMENT_CHUNK);
    if (dernier) {
      const prec = Number(dernier);
      if (Number.isFinite(prec) && t - prec >= 0 && t - prec < cooldown) {
        return false;
      }
    }
    stockage?.setItem(CLE_RECHARGEMENT_CHUNK, String(t));
  } catch {
    // في وضع التصفّح الخاص أو عند حظر التخزين، نُكمل دون تعطيل الاستعادة.
  }

  recharger();
  return true;
}

export interface OptionsReessaiImport<T = unknown> extends OptionsRechargement {
  maxEssais?: number;
  delaisMs?: number[];
  attendre?: (ms: number) => Promise<void>;
  delaiSecoursApresRechargementMs?: number;
  origineCourante?: string;
  importerParUrl?: (url: string) => Promise<T>;
}

function attendreParDefaut(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function importerParUrlParDefaut<T>(url: string): Promise<T> {
  return import(/* @vite-ignore */ url) as Promise<T>;
}

/**
 * يعيد محاولة `import()` الديناميكي عند الأخطاء الشبكية العابرة أو إعادة تشغيل خادم التطوير
 * (مع تجاوز ذاكرة ES Module Map عبر `_retry` لنفس الأصل فقط)، ثم يُجري إعادة تحميل واحدة
 * محميّة إذا بقي الملف القديم غير متاح (تحديث إصدار جديد).
 */
export async function importerAvecReessai<T>(
  fabrique: () => Promise<T>,
  options: OptionsReessaiImport<T> = {},
): Promise<T> {
  const maxEssais = Math.max(1, options.maxEssais ?? 3);
  const delaisMs = options.delaisMs ?? [250, 650];
  const attendre = options.attendre ?? attendreParDefaut;
  const maintenant = options.maintenant ?? Date.now;
  const importerParUrl = options.importerParUrl ?? importerParUrlParDefaut<T>;

  let derniereErreur: unknown;
  let urlReessai: string | null = null;

  for (let essai = 0; essai < maxEssais; essai++) {
    try {
      if (essai === 0 || !urlReessai) {
        return await fabrique();
      }
      return await importerParUrl(urlReessai);
    } catch (err) {
      derniereErreur = err;
      if (!estErreurImportDynamique(err)) {
        throw err;
      }
      if (essai < maxEssais - 1) {
        urlReessai = construireUrlReessaiMemeOrigine(
          err,
          options.origineCourante,
          `${maintenant()}-${essai + 1}`,
        );
        const pause = delaisMs[Math.min(essai, delaisMs.length - 1)] ?? 300;
        await attendre(pause);
      }
    }
  }

  // جميع المحاولات فشلت بخطأ تحميل وحدة ديناميكية: نجرّب تحديث الصفحة مرّة واحدة فقط.
  const rechargeDeclenche = tenterRechargementUnique(options);
  if (rechargeDeclenche) {
    const delaiSecours = options.delaiSecoursApresRechargementMs ?? 4_000;
    if (delaiSecours > 0) {
      await attendre(delaiSecours);
    }
  }

  throw derniereErreur;
}

/**
 * بديل مباشر لـ `React.lazy` مع إعادة محاولة تلقائية وحماية ضد أخطاء تحميل الوحدات الديناميكية.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyAvecReessai<T extends ComponentType<any>>(
  fabrique: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(() => importerAvecReessai(fabrique));
}

/**
 * يلتقط حدث `vite:preloadError` الذي يطلقه Vite عند تعذّر تحميل حزمة قديمة بعد نشر تحديث جديد.
 */
export function installerGardePrechargementVite(
  cible: Pick<Window, 'addEventListener'> | undefined = typeof window !== 'undefined' ? window : undefined,
  options: OptionsRechargement = {},
): void {
  if (!cible) return;
  cible.addEventListener('vite:preloadError', (event: Event) => {
    const recharge = tenterRechargementUnique(options);
    if (recharge) {
      event.preventDefault();
    }
  });
}
