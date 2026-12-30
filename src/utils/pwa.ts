// تسجيل عامل الخدمة (PWA يدوية) وإدارة التحديثات المتحكَّم فيها
import { Capacitor } from '@capacitor/core';
import { CLE_DATA_SAVER } from './dataSaver';

let workerEnAttente: ServiceWorker | null = null;
let rechargementEnCours = false;
const observateursMaj = new Set<(disponible: boolean) => void>();

function publierMaj(): void {
  const dispo = Boolean(workerEnAttente);
  for (const fn of observateursMaj) fn(dispo);
}

export function miseAJourPwaDisponible(): boolean {
  return Boolean(workerEnAttente);
}

export function abonnerMiseAJourPwa(fn: (disponible: boolean) => void): () => void {
  observateursMaj.add(fn);
  fn(miseAJourPwaDisponible());
  return () => { observateursMaj.delete(fn); };
}

/** فعّل التحديث المنتظر بإذن التلميذ، ثم أعد تحميل الصفحة مرّة واحدة فقط. */
export function appliquerMiseAJourPwa(): boolean {
  if (!workerEnAttente) return false;
  try {
    workerEnAttente.postMessage({ type: 'SKIP_WAITING' });
    return true;
  } catch {
    return false;
  }
}

/** للاختبارات فقط. */
export function _reinitialiserEtatMajPwa(worker: ServiceWorker | null = null): void {
  workerEnAttente = worker;
  rechargementEnCours = false;
  publierMaj();
}

function suivreInscription(reg: ServiceWorkerRegistration): void {
  if (reg.waiting && navigator.serviceWorker?.controller) {
    workerEnAttente = reg.waiting;
    publierMaj();
  }
  reg.addEventListener('updatefound', () => {
    const nouveau = reg.installing;
    if (!nouveau) return;
    nouveau.addEventListener('statechange', () => {
      if (nouveau.state === 'installed' && navigator.serviceWorker?.controller) {
        workerEnAttente = reg.waiting ?? nouveau;
        publierMaj();
      }
    });
  });
}

function uniteActivePourPrechauffage(): string {
  try {
    const brut = window.localStorage.getItem('murajih_svt_v1');
    if (brut) {
      const parsed = JSON.parse(brut) as { onboarding?: { uniteDepart?: string } };
      const cand = parsed?.onboarding?.uniteDepart;
      if (typeof cand === 'string' && /^u(?:[1-9]|1[01])$/.test(cand)) return cand;
    }
  } catch {
    // تجاهل
  }
  return 'u1';
}

function economieDonneesActive(): boolean {
  try {
    if (window.localStorage.getItem(CLE_DATA_SAVER) === '1') return true;
  } catch {
    // تجاهل
  }
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

function estHorsLigne(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * تسخين خفيف في الخلفية لصور الوحدة النشطة (`lecons/img/*`, `lecons/schemas/*`)
 * بالإضافة إلى أيقونات الوحدات وبطاقات Flashcards 3D (`assets/units/*`, `assets/flashcards/*`)
 * بعد حدث `load` لتفادي الصور المكسورة عند فتح الدروس أو البطاقات في وضع PWA دون إنترنت،
 * دون إعاقة الإقلاع أو استهلاك باقة التلميذ عند تفعيل وضع توفير البيانات.
 */
export function prechaufferImagesUniteActive(uniteForcee?: string): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  if (estHorsLigne() || economieDonneesActive()) return;

  const uniteId = uniteForcee && /^u(?:[1-9]|1[01])$/.test(uniteForcee)
    ? uniteForcee
    : uniteActivePourPrechauffage();
  const motif = new RegExp(`^/lecons/(?:img|schemas)/(?:d\\d+-)?${uniteId}(?:[-_.]|$)`);
  const motifInterface = /^\/assets\/(?:units|flashcards)\/[a-zA-Z0-9_.-]+\.webp$/;

  const lancer = () => {
    void (async () => {
      try {
        if (estHorsLigne() || economieDonneesActive()) return;
        const res = await fetch('/precache-manifest.json', { credentials: 'same-origin' });
        if (!res.ok) return;
        const manifest = (await res.json()) as { images?: unknown };
        if (!Array.isArray(manifest.images)) return;
        const cibles = manifest.images.filter(
          (u): u is string => typeof u === 'string' && (motif.test(u) || motifInterface.test(u)),
        );
        for (const url of cibles) {
          if (estHorsLigne() || economieDonneesActive()) break;
          await fetch(url, { credentials: 'same-origin' }).catch(() => {});
        }
      } catch {
        // تسخين اختياري في الخلفية — لا يعطّل التطبيق أبدًا
      }
    })();
  };

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(lancer, { timeout: 4000 });
  } else {
    window.setTimeout(lancer, 1500);
  }
}

export function enregistrerServiceWorker(): void {
  if (Capacitor.isNativePlatform()) {
    // في تطبيق Android/iOS الأصلي، الملفّات مدمجة محليًّا داخل APK ولا نحتاج عامل خدمة.
    // نُنظّف بهدوء أيّ تسجيل قديم لتفادي بقاء كاش عالق بعد تحديث التطبيق.
    try {
      if ('serviceWorker' in navigator && typeof navigator.serviceWorker?.getRegistrations === 'function') {
        void navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => {});
      }
    } catch {
      // تجاهل
    }
    return;
  }
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return; // في التطوير لا يسجّل (Hot Module Replacement)

  // Première installation : le worker prend la main SANS recharge (un rechargement
  // à chaque première visite ferait clignoter l'écran et perdrait une saisie en
  // cours — « bannière de mise à jour, pas de rechargement brutal »). La recharge
  // reste réservée à une mise à jour acceptée (bandeau → SKIP_WAITING → activation).
  let premierePriseDeControle = !navigator.serviceWorker.controller;

  const prechaufferCoquille = () => {
    void etatHorsLigne(true, 'coquille')
      .catch(() => {})
      .finally(() => {
        prechaufferImagesUniteActive();
      });
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (premierePriseDeControle) {
      premierePriseDeControle = false;
      prechaufferCoquille();
      return;
    }
    if (rechargementEnCours) return;
    rechargementEnCours = true;
    workerEnAttente = null;
    publierMaj();
    window.location.reload();
  });

  const inscrire = () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        suivreInscription(reg);
        if (navigator.serviceWorker.controller) {
          prechaufferCoquille();
        }
      })
      .catch((erreur) => console.warn('تعذّر تسجيل عامل الخدمة:', erreur));
  };

  if (document.readyState === 'complete') {
    inscrire();
  } else {
    window.addEventListener('load', inscrire, { once: true });
  }
}

/** فحص استباقي لمساحة التخزين قبل التنزيل الكامل لتجنّب الفشل الصامت على الهواتف المحدودة. */
export async function verifierEspaceStockage(
  octetsRequis: number,
): Promise<{ suffisant: boolean; disponible?: number }> {
  if (octetsRequis <= 0) return { suffisant: true };
  try {
    const estimate = navigator.storage?.estimate;
    if (typeof estimate !== 'function') return { suffisant: true };
    const { quota, usage } = await estimate.call(navigator.storage);
    if (typeof quota !== 'number' || typeof usage !== 'number') return { suffisant: true };
    const disponible = Math.max(0, quota - usage);
    // هامش أمان بسيط (20%) لتفادي امتلاء التخزين بالضبط أثناء الكتابة
    return { suffisant: disponible >= octetsRequis * 1.2, disponible };
  } catch {
    return { suffisant: true };
  }
}

/** `coquille` = interface seule (toujours téléchargée) ; `complet` = coquille + contenu lourd. */
export interface EtatHorsLigne {
  version: string;
  total: number;
  manquants: number;
  octets: number;
  octetsCoquille: number;
  octetsContenu: number;
  quotaDepasse?: boolean;
}

export type Portee = 'coquille' | 'complet';

function typeMessage(portee: Portee, telecharger: boolean): string {
  if (!telecharger) return 'ETAT_HORS_LIGNE';
  return portee === 'complet' ? 'TELECHARGER_CONTENU' : 'TELECHARGER_HORS_LIGNE';
}

/** Un état n'est fiable que pour le worker contrôlant cette page et sa version exacte. */
export function etatHorsLigne(telecharger = false, portee: Portee = 'complet'): Promise<EtatHorsLigne> {
  return new Promise((resolve, reject) => {
    const worker = navigator.serviceWorker?.controller;
    const version = document.querySelector<HTMLMetaElement>('meta[name="kunz-build-id"]')?.content;
    if (!worker || !version || version === '__KUNZ_BUILD_ID__' || typeof MessageChannel === 'undefined') {
      reject(new Error('Service worker ou version indisponible'));
      return;
    }
    const canal = new MessageChannel();
    // Le téléchargement peut prendre plusieurs minutes en réseau mobile.
    const delai = window.setTimeout(() => { canal.port1.close(); reject(new Error('délai dépassé')); }, telecharger ? 600_000 : 15_000);
    canal.port1.onmessage = (event: MessageEvent) => {
      window.clearTimeout(delai);
      canal.port1.close();
      const r = event.data as Partial<EtatHorsLigne> & { ok?: boolean };
      const bornes = [r.octets, r.octetsCoquille, r.octetsContenu];
      if (!r.ok || r.version !== version || !Number.isSafeInteger(r.total) || !Number.isSafeInteger(r.manquants) ||
          bornes.some((v) => typeof v !== 'number' || !Number.isFinite(v) || v < 0) ||
          r.total! < 1 || r.manquants! < 0 || r.manquants! > r.total!) {
        reject(new Error('État hors ligne non vérifiable pour cette version'));
      } else resolve(r as EtatHorsLigne);
    };
    try { worker.postMessage({ type: typeMessage(portee, telecharger) }, [canal.port2]); }
    catch (e) { window.clearTimeout(delai); canal.port1.close(); reject(e); }
  });
}

export interface EtatMedias {
  version: string;
  imagesTotal: number;
  imagesPresents: number;
  octetsImages: number;
  audiosTotal: number;
  audiosPresents: number;
  octetsAudio: number;
  quotaDepasse?: boolean;
}

export type TypeMessageMedia = 'ETAT_MEDIAS' | 'TELECHARGER_IMAGES' | 'TELECHARGER_AUDIO' | 'SUPPRIMER_MEDIAS';

function envoyerMessageMedia(type: TypeMessageMedia, delaiMs = 15_000): Promise<EtatMedias> {
  return new Promise((resolve, reject) => {
    const worker = navigator.serviceWorker?.controller;
    const version = document.querySelector<HTMLMetaElement>('meta[name="kunz-build-id"]')?.content;
    if (!worker || !version || version === '__KUNZ_BUILD_ID__' || typeof MessageChannel === 'undefined') {
      reject(new Error('Service worker ou version indisponible'));
      return;
    }
    const canal = new MessageChannel();
    const delai = window.setTimeout(() => { canal.port1.close(); reject(new Error('délai dépassé')); }, delaiMs);
    canal.port1.onmessage = (event: MessageEvent) => {
      window.clearTimeout(delai);
      canal.port1.close();
      const r = event.data as Partial<EtatMedias> & { ok?: boolean };
      const bornes = [r.imagesTotal, r.imagesPresents, r.octetsImages, r.audiosTotal, r.audiosPresents, r.octetsAudio];
      if (!r.ok || r.version !== version || bornes.some((v) => typeof v !== 'number' || !Number.isFinite(v) || v < 0) ||
          r.imagesPresents! > r.imagesTotal! || r.audiosPresents! > r.audiosTotal!) {
        reject(new Error('État des médias non vérifiable pour cette version'));
      } else {
        resolve(r as EtatMedias);
      }
    };
    try { worker.postMessage({ type }, [canal.port2]); }
    catch (e) { window.clearTimeout(delai); canal.port1.close(); reject(e); }
  });
}

export function etatMedias(): Promise<EtatMedias> {
  return envoyerMessageMedia('ETAT_MEDIAS', 15_000);
}

export function telechargerPackMedias(pack: 'images' | 'audios'): Promise<EtatMedias> {
  return envoyerMessageMedia(pack === 'images' ? 'TELECHARGER_IMAGES' : 'TELECHARGER_AUDIO', 900_000);
}

export function viderPackMedias(): Promise<EtatMedias> {
  return envoyerMessageMedia('SUPPRIMER_MEDIAS', 30_000);
}
