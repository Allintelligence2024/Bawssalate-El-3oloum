// src/utils/moustakchifBridge.ts
// جسر أحداث خفيف يسمح لأي درس أو تمرين بطلب فتح شاشة «المستكشف»
// مع سؤال جاهز في حقل الإدخال (لا يُرسل تلقائيًّا ليحافظ التلميذ على قراره).

export interface DemandeMoustakchif {
  question: string;
  origine?: string;
  onglet?: 'chat' | 'methodo' | 'audio';
}

type Ecouteur = (demande: DemandeMoustakchif) => void;

const ecouteurs = new Set<Ecouteur>();

export function abonnerBridgeMoustakchif(fn: Ecouteur): () => void {
  ecouteurs.add(fn);
  return () => {
    ecouteurs.delete(fn);
  };
}

export function demanderAuMoustakchif(
  question: string,
  origine?: string,
  onglet: 'chat' | 'methodo' | 'audio' = 'chat',
): void {
  const payload: DemandeMoustakchif = { question: question.trim(), origine, onglet };
  for (const fn of ecouteurs) {
    fn(payload);
  }
}
