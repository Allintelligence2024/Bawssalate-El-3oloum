// حارس زرّ الرجوع في المتصفّح (`history.back()`) وزرّ الرجوع المادّي في Android (Capacitor App)
// للواجهات العائمة (`FocusShell`, `GpsCopieSheet`).
// يضيف إدخالًا صوريًّا خفيفًا في سجلّ المتصفّح عند الفتح، ويغلق الواجهة العليا بترتيب LIFO عند `popstate`
// أو حدث `backButton` في Capacitor بدل الخروج من التطبيق، ثمّ ينظّف الإدخال الصوري عند الإغلاق اليدوي.

import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';

const CLE_ETAT_OVERLAY = '__kunzOverlayId';

interface PoigneeListenerCapacitor {
  remove: () => Promise<void> | void;
}

interface PluginAppCapacitor {
  addListener?: (
    eventName: 'backButton',
    listenerFunc: () => void,
  ) => Promise<PoigneeListenerCapacitor> | PoigneeListenerCapacitor;
}

interface EntreeOverlay {
  token: number;
  fermerParHardware: () => void;
}

let compteurToken = 0;
const pileOverlays: EntreeOverlay[] = [];
let nettoyageEnAttente: { token: number; annule: boolean } | null = null;

let ecouteurCapacitorActif = false;
let poigneeCapacitor: PoigneeListenerCapacitor | null = null;
let detachementDemande = false;

function obtenirPluginAppCapacitor(): PluginAppCapacitor | null {
  // Prefer the real Capacitor App plugin (works on Android/iOS). Fallback to legacy global for safety.
  const app = App as unknown as PluginAppCapacitor | undefined;
  if (app && typeof app.addListener === 'function') return app;
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: { Plugins?: { App?: PluginAppCapacitor } } }).Capacitor;
  const plugin = cap?.Plugins?.App;
  return plugin && typeof plugin.addListener === 'function' ? plugin : null;
}

function attacherEcouteurCapacitorSiDisponible(): void {
  if (ecouteurCapacitorActif) return;
  const plugin = obtenirPluginAppCapacitor();
  if (!plugin?.addListener) return;

  ecouteurCapacitorActif = true;
  detachementDemande = false;

  const gererRetourMateriel = () => {
    const sommet = pileOverlays[pileOverlays.length - 1];
    if (!sommet) return;
    sommet.fermerParHardware();
  };

  try {
    const resultat = plugin.addListener('backButton', gererRetourMateriel);
    if (resultat && typeof (resultat as Promise<PoigneeListenerCapacitor>).then === 'function') {
      void (resultat as Promise<PoigneeListenerCapacitor>)
        .then((handle) => {
          if (detachementDemande || pileOverlays.length === 0) {
            void handle?.remove?.();
            return;
          }
          poigneeCapacitor = handle;
        })
        .catch(() => {
          ecouteurCapacitorActif = false;
        });
    } else if (resultat && typeof (resultat as PoigneeListenerCapacitor).remove === 'function') {
      poigneeCapacitor = resultat as PoigneeListenerCapacitor;
    }
  } catch {
    ecouteurCapacitorActif = false;
  }
}

function detacherEcouteurCapacitorSiVide(): void {
  if (pileOverlays.length > 0) return;
  detachementDemande = true;
  ecouteurCapacitorActif = false;
  const handle = poigneeCapacitor;
  poigneeCapacitor = null;
  if (handle && typeof handle.remove === 'function') {
    try {
      void handle.remove();
    } catch {
      // تجاهل
    }
  }
}

function lireTokenCourant(): number | null {
  try {
    const etat = window.history.state as Record<string, unknown> | null;
    if (etat && typeof etat === 'object' && typeof etat[CLE_ETAT_OVERLAY] === 'number') {
      return etat[CLE_ETAT_OVERLAY] as number;
    }
  } catch {
    // بيئة بلا سجلّ متصفّح
  }
  return null;
}

function retirerDeLaPile(token: number): void {
  const idx = pileOverlays.findIndex((e) => e.token === token);
  if (idx >= 0) pileOverlays.splice(idx, 1);
  detacherEcouteurCapacitorSiVide();
}

/** هل توجد واجهة عائمة/فرعية نشطة في المكدّس الحالي؟ يُستخدم لحارس زرّ الرجوع الجذري في App.tsx. */
export function hasActiveOverlays(): boolean {
  return pileOverlays.length > 0;
}

/** للاختبارات فقط: إعادة تصفير المكدّس والمستمع بين الاختبارات المعزولة. */
export function _reinitialiserPileOverlays(): void {
  pileOverlays.length = 0;
  if (nettoyageEnAttente) {
    nettoyageEnAttente.annule = true;
    nettoyageEnAttente = null;
  }
  detacherEcouteurCapacitorSiVide();
}

export function useOverlayBackGuard(isOpen: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || !window.history) return;

    const token = ++compteurToken;
    let entreePoussee = false;
    let fermeParNavigation = false;

    const fermerParHardware = () => {
      if (fermeParNavigation) return;
      fermeParNavigation = true;
      retirerDeLaPile(token);
      if (entreePoussee && lireTokenCourant() === token) {
        entreePoussee = false;
        try {
          window.history.back();
        } catch {
          // تجاهل في بيئات الاختبار المقيّدة
        }
      }
      onCloseRef.current();
    };

    pileOverlays.push({ token, fermerParHardware });
    attacherEcouteurCapacitorSiDisponible();

    try {
      const etatPrecedent =
        window.history.state && typeof window.history.state === 'object'
          ? (window.history.state as Record<string, unknown>)
          : {};
      if (
        nettoyageEnAttente &&
        !nettoyageEnAttente.annule &&
        lireTokenCourant() === nettoyageEnAttente.token
      ) {
        nettoyageEnAttente.annule = true;
        nettoyageEnAttente = null;
        window.history.replaceState({ ...etatPrecedent, [CLE_ETAT_OVERLAY]: token }, '');
      } else {
        window.history.pushState({ ...etatPrecedent, [CLE_ETAT_OVERLAY]: token }, '');
      }
      entreePoussee = true;
    } catch {
      retirerDeLaPile(token);
      return;
    }

    const onPopState = () => {
      if (fermeParNavigation) return;
      const sommet = pileOverlays[pileOverlays.length - 1];
      if (!sommet || sommet.token !== token) return;
      if (lireTokenCourant() === token) return;
      fermeParNavigation = true;
      entreePoussee = false;
      retirerDeLaPile(token);
      onCloseRef.current();
    };

    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      retirerDeLaPile(token);
      if (entreePoussee && !fermeParNavigation && lireTokenCourant() === token) {
        entreePoussee = false;
        const tache = { token, annule: false };
        nettoyageEnAttente = tache;
        queueMicrotask(() => {
          if (nettoyageEnAttente === tache) {
            nettoyageEnAttente = null;
          }
          if (tache.annule || lireTokenCourant() !== token) return;
          try {
            window.history.back();
          } catch {
            // تجاهل في بيئات الاختبار المقيّدة
          }
        });
      }
    };
  }, [isOpen]);
}
