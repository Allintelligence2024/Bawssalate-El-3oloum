// src/utils/historiqueChat.ts
// سجلّ محادثة «المستكشف» المحفوظ محليًّا (boussole_chat_historique_v1):
// حدّ أقصى 50 رسالة، حماية الرسائل المثبّتة من الحذف التلقائي، البحث النصي، والتصدير بصيغة .txt.

import type { QualiteCorrespondance } from './arabeNormalisation';
import { normalizeAr } from './arabeNormalisation';
import type { StorageLike } from './profilErreurs';

export const CLE_HISTORIQUE_CHAT = 'boussole_chat_historique_v1';
export const MAX_MESSAGES_CHAT = 50;

export interface ActionMessageChat {
  labelAr: string;
  cible:
    | { type: 'lecon'; lessonId: string }
    | { type: 'ecran'; vers: 'methodo' | 'examen' | 'exercices' | 'aujourdhui' | 'recherche' };
}

export interface MessageChat {
  id: string;
  auteur: 'eleve' | 'moustakchif';
  texte: string;
  horodatage: number;
  epingle?: boolean;
  qualite?: QualiteCorrespondance;
  estSondeSocratique?: boolean;
  /** معرّف الموضوع المنتظر للشرح المباشر عند النقر على «اشرح لي» */
  sujetEnAttente?: string;
  suggestions?: string[];
  actions?: ActionMessageChat[];
}

function getStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

export function chargerHistoriqueChat(storage?: StorageLike): MessageChat[] {
  const s = getStorage(storage);
  if (!s) return [];
  try {
    const brut = s.getItem(CLE_HISTORIQUE_CHAT);
    if (!brut) return [];
    const parsed = JSON.parse(brut);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is MessageChat =>
        Boolean(m && typeof m.id === 'string' && typeof m.texte === 'string' && (m.auteur === 'eleve' || m.auteur === 'moustakchif')),
    );
  } catch {
    return [];
  }
}

/** حفظ السجلّ مع حماية الرسائل المثبّتة عند بلوغ الحدّ الأقصى (50 رسالة) */
export function tronquerAvecEpingles(messages: MessageChat[], max = MAX_MESSAGES_CHAT): MessageChat[] {
  if (messages.length <= max) return messages;
  const epingles = messages.filter((m) => m.epingle);
  const autres = messages.filter((m) => !m.epingle);
  const placeRestante = Math.max(0, max - epingles.length);
  const gardesAutres = placeRestante > 0 ? autres.slice(-placeRestante) : [];
  const idsGardes = new Set([...epingles.map((m) => m.id), ...gardesAutres.map((m) => m.id)]);
  return messages.filter((m) => idsGardes.has(m.id));
}

export function sauverHistoriqueChat(messages: MessageChat[], storage?: StorageLike): MessageChat[] {
  const nettoye = tronquerAvecEpingles(messages);
  const s = getStorage(storage);
  if (s) {
    try {
      s.setItem(CLE_HISTORIQUE_CHAT, JSON.stringify(nettoye));
    } catch {
      // تجاهل
    }
  }
  return nettoye;
}

export function basculerEpingleMessage(
  messages: MessageChat[],
  id: string,
  storage?: StorageLike,
): MessageChat[] {
  const suivant = messages.map((m) => (m.id === id ? { ...m, epingle: !m.epingle } : m));
  return sauverHistoriqueChat(suivant, storage);
}

export function effacerHistoriqueChat(garderEpingles = false, storage?: StorageLike): MessageChat[] {
  const courant = garderEpingles ? chargerHistoriqueChat(storage).filter((m) => m.epingle) : [];
  return sauverHistoriqueChat(courant, storage);
}

export function filtrerHistoriqueChat(
  messages: MessageChat[],
  requete: string,
  seulementEpingles = false,
): MessageChat[] {
  const q = normalizeAr(requete);
  return messages.filter((m) => {
    if (seulementEpingles && !m.epingle) return false;
    if (!q) return true;
    return normalizeAr(m.texte).includes(q);
  });
}

export function exporterHistoriqueTexte(messages: MessageChat[]): string {
  const entete = [
    '═══════════════════════════════════════════════',
    'سجلّ محادثتي مع «المستكشف» — بوصلة العلوم للبكالوريا',
    `تاريخ التصدير: ${new Date().toISOString().slice(0, 10)}`,
    '═══════════════════════════════════════════════',
    '',
  ];
  const corps = messages.map((m) => {
    const qui = m.auteur === 'eleve' ? 'التلميذ' : 'المستكشف';
    const marque = m.epingle ? ' [مثبّت]' : '';
    return `[${qui}${marque}]\n${m.texte}\n`;
  });
  return [...entete, ...corps].join('\n');
}
