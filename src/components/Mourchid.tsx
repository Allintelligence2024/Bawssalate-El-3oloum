// src/components/Mourchid.tsx
// «المستكشف» — المرافق الموحّد الكامل للبكالوريا (يعمل 100% دون إنترنت، فصحى كاملة):
//   1) المحادثة الذكية: محرّك سقراطي محلي، فهم الدارجة → إخراج فصيح، قراءة صوتية (TTS)،
//      إملاء صوتي بالعربية، سجلّ محفوظ (50 رسالة)، بحث، تثبيت الرسائل، تصدير .txt،
//      وسم جودة المطابقة الصادق، وروابط مباشرة للدروس والأقسام.
//   2) أسئلة المنهجية: شجرة الأسئلة الـ 25 المراجَعة كاملةً كما هي مع القراءة الصوتية.
//   3) الصوت والملخّصات: كبسولات المستكشف الصوتية الـ 10 + مكتبة ملخّصات الدروس الـ 55.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import {
  BRANCHES,
  QUESTIONS,
  questionParId,
  questionsDeBranche,
  type LienMourchid,
} from '../data/mourchid';
import { MOUSTAKCHIF_NOM_AR, MOUSTAKCHIF_SOUS_TITRE_AR } from '../data/moustakchifCoach';
import type { Etat } from '../types';
import { etiquetteCorrespondanceAr } from '../utils/arabeNormalisation';
import { prechaufferAudioLecons } from '../utils/audioLeconsChargeur';
import { prechaufferAudioMourchid } from '../utils/audioMourchidChargeur';
import { nb } from '../utils/dates';
import {
  basculerEpingleMessage,
  chargerHistoriqueChat,
  effacerHistoriqueChat,
  exporterHistoriqueTexte,
  filtrerHistoriqueChat,
  sauverHistoriqueChat,
  type MessageChat,
} from '../utils/historiqueChat';
import {
  MESSAGE_ACCUEIL_TUTEUR_AR,
  SUGGESTIONS_INITIALES_TUTEUR,
  repondreTuteurMoustakchif,
} from '../utils/moteurTuteurMoustakchif';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import AudioMourchidBloc from './AudioMourchidBloc';
import BibliothequeResumesLecons from './BibliothequeResumesLecons';
import BoussoleMark from './BoussoleMark';
import DictaphoneMoustakchif from './DictaphoneMoustakchif';
import MiniLecteurAudio from './MiniLecteurAudio';
import {
  IcoDiscussion,
  IcoDownload,
  IcoEnvoyer,
  IcoEpingle,
  IcoHautParleur,
  IcoPoubelle,
  IcoRecherche,
  IcoRetour,
} from './Icones';

export type OngletMourchid = 'chat' | 'methodo' | 'audio';

interface Props {
  etat: Etat;
  questionInitiale?: string;
  ongletInitial?: OngletMourchid;
  onAller: (vers: LienMourchid) => void;
  onOuvrirLecon?: (lessonId: string) => void;
  onFermer: () => void;
}

export interface ParsedAssistantMessage {
  mainText: string;
  evidenceText: string | null;
  trapText: string | null;
}

const EVIDENCE_MARKER = 'الدليل الوثائقي:';
const TRAP_MARKERS = ['خطأ يجب تجنّبه:', 'الفخّ:', 'يُمنع:'] as const;

export function parseAssistantMessage(text: string): ParsedAssistantMessage {
  const evIdx = text.indexOf(EVIDENCE_MARKER);
  let trapIdx = -1;
  let trapMarker = '';
  for (const m of TRAP_MARKERS) {
    const idx = text.indexOf(m);
    if (idx !== -1 && (trapIdx === -1 || idx < trapIdx)) {
      trapIdx = idx;
      trapMarker = m;
    }
  }

  if (evIdx === -1 && trapIdx === -1) {
    return { mainText: text, evidenceText: null, trapText: null };
  }

  const cuts: Array<{ kind: 'evidence' | 'trap'; start: number; marker: string }> = [];
  if (evIdx !== -1) cuts.push({ kind: 'evidence', start: evIdx, marker: EVIDENCE_MARKER });
  if (trapIdx !== -1) cuts.push({ kind: 'trap', start: trapIdx, marker: trapMarker });
  cuts.sort((a, b) => a.start - b.start);

  const mainText = text.slice(0, cuts[0].start).trim();
  let evidenceText: string | null = null;
  let trapText: string | null = null;

  for (let i = 0; i < cuts.length; i++) {
    const cur = cuts[i];
    const end = i + 1 < cuts.length ? cuts[i + 1].start : text.length;
    const body = text.slice(cur.start + cur.marker.length, end).trim();
    if (cur.kind === 'evidence') evidenceText = body || null;
    if (cur.kind === 'trap') trapText = body || null;
  }

  return { mainText: mainText || text, evidenceText, trapText };
}

function BulleTexteProgressif({ texte }: { texte: string }) {
  const parsed = useMemo(() => parseAssistantMessage(texte), [texte]);
  const [evOuvert, setEvOuvert] = useState(false);
  const [trapOuvert, setTrapOuvert] = useState(false);

  if (!parsed.evidenceText && !parsed.trapText) {
    return <div className="whitespace-pre-line">{texte}</div>;
  }

  return (
    <div className="space-y-2.5">
      <div className="whitespace-pre-line">{parsed.mainText}</div>

      <div className="flex flex-wrap gap-1.5">
        {parsed.evidenceText && (
          <button
            type="button"
            data-testid="chat-toggle-evidence"
            aria-expanded={evOuvert}
            onClick={() => setEvOuvert((v) => !v)}
            className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              evOuvert
                ? 'border-emerald-600/45 bg-emerald-700/12 text-forest-deep dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-line bg-bg text-ink-soft hover:border-emerald-500/50 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-[#D1E3DB]'
            }`}
          >
            <span>📄 الدليل الوثائقي</span>
          </button>
        )}
        {parsed.trapText && (
          <button
            type="button"
            data-testid="chat-toggle-trap"
            aria-expanded={trapOuvert}
            onClick={() => setTrapOuvert((v) => !v)}
            className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              trapOuvert
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-900 dark:border-amber-400/45 dark:bg-amber-400/15 dark:text-amber-200'
                : 'border-line bg-bg text-ink-soft hover:border-amber-500/50 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-[#D1E3DB]'
            }`}
          >
            <span>⚠️ خطأ يطيّح في الباك</span>
          </button>
        )}
      </div>

      {evOuvert && parsed.evidenceText && (
        <div
          data-testid="chat-evidence-panel"
          className="rounded-xl border border-emerald-500/30 bg-sage-soft/40 p-2.5 text-xs leading-relaxed text-ink dark:border-emerald-500/30 dark:bg-[var(--studio-surface-muted)]"
        >
          <p className="mb-1 font-extrabold text-emerald-700 dark:text-emerald-300">الدليل الوثائقي</p>
          <p className="whitespace-pre-line">{parsed.evidenceText}</p>
        </div>
      )}

      {trapOuvert && parsed.trapText && (
        <div
          data-testid="chat-trap-panel"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs leading-relaxed text-ink dark:border-amber-400/35 dark:bg-amber-400/10"
        >
          <p className="mb-1 font-extrabold text-amber-800 dark:text-amber-200">خطأ يجب تجنّبه</p>
          <p className="whitespace-pre-line">{parsed.trapText}</p>
        </div>
      )}
    </div>
  );
}

function IcoStop() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}

export default function Mourchid({
  etat,
  questionInitiale = '',
  ongletInitial = 'chat',
  onAller,
  onOuvrirLecon,
  onFermer,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const [onglet, setOnglet] = useState<OngletMourchid>(ongletInitial);

  // ── حالة المحادثة الذكية ──
  const [messages, setMessages] = useState<MessageChat[]>(() => {
    const existants = chargerHistoriqueChat();
    if (existants.length > 0) return existants;
    return [
      {
        id: 'accueil_moustakchif',
        auteur: 'moustakchif',
        texte: MESSAGE_ACCUEIL_TUTEUR_AR,
        horodatage: Date.now(),
      },
    ];
  });
  // لا نُرسل `questionInitiale` تلقائيًّا — نضعها جاهزة في حقل الإدخال ليضغط التلميذ بنفسه
  const [saisie, setSaisie] = useState(questionInitiale);
  const [rechercheChat, setRechercheChat] = useState('');
  const [filtreEpingles, setFiltreEpingles] = useState(false);
  const [outilsChatOuverts, setOutilsChatOuverts] = useState(false);
  const [idLectureTts, setIdLectureTts] = useState<string | null>(null);
  const finChatRef = useRef<HTMLDivElement>(null);

  // ── حالة شجرة أسئلة المنهجية الـ 25 ──
  const [branche, setBranche] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [enLectureMethodo, setEnLectureMethodo] = useState(false);
  const question = questionId ? questionParId(questionId) : undefined;
  const brancheCourante = BRANCHES.find((b) => b.id === (question?.branche ?? branche));

  useEffect(() => {
    prechaufferAudioMourchid();
    prechaufferAudioLecons();
  }, []);

  useEffect(() => {
    if (questionInitiale) {
      setSaisie(questionInitiale);
      setOnglet('chat');
    }
  }, [questionInitiale]);

  useEffect(() => {
    arreterVoixArabe();
    setEnLectureMethodo(false);
    setIdLectureTts(null);
    return () => {
      arreterVoixArabe();
    };
  }, [onglet, questionId, branche]);

  useEffect(() => {
    if (onglet === 'chat' && !rechercheChat && !filtreEpingles) {
      finChatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, onglet, rechercheChat, filtreEpingles]);

  const dernierSujetEnAttente = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].auteur === 'moustakchif') {
        return messages[i].sujetEnAttente;
      }
    }
    return undefined;
  }, [messages]);

  const messagesFiltres = useMemo(
    () => filtrerHistoriqueChat(messages, rechercheChat, filtreEpingles),
    [messages, rechercheChat, filtreEpingles],
  );

  function envoyerMessage(texteBrut: string, forcerExplication = false) {
    const propre = texteBrut.trim();
    if (!propre) return;
    arreterVoixArabe();
    setIdLectureTts(null);

    const maintenant = Date.now();
    const msgEleve: MessageChat = {
      id: `u_${maintenant}`,
      auteur: 'eleve',
      texte: propre,
      horodatage: maintenant,
    };

    const reponse = repondreTuteurMoustakchif(propre, {
      etat,
      sujetEnAttente: dernierSujetEnAttente,
      forcerExplication,
    });

    const msgCoach: MessageChat = {
      id: `m_${maintenant + 1}`,
      auteur: 'moustakchif',
      texte: reponse.texteAr,
      horodatage: maintenant + 1,
      qualite: reponse.qualite,
      estSondeSocratique: reponse.estSondeSocratique,
      sujetEnAttente: reponse.sujetEnAttente,
      suggestions: reponse.suggestionsAr,
      actions: reponse.actions,
    };

    const suivant = sauverHistoriqueChat([...messages, msgEleve, msgCoach]);
    setMessages(suivant);
    setSaisie('');
    setRechercheChat('');
    setFiltreEpingles(false);
  }

  function basculerTtsMessage(msg: MessageChat) {
    if (idLectureTts === msg.id) {
      arreterVoixArabe();
      setIdLectureTts(null);
      return;
    }
    const ok = lireVoixArabe(msg.texte, {
      onDebut: () => setIdLectureTts(msg.id),
      onFin: () => setIdLectureTts(null),
    });
    if (!ok) setIdLectureTts(null);
  }

  function basculerLectureMethodo(texte: string) {
    if (enLectureMethodo) {
      arreterVoixArabe();
      setEnLectureMethodo(false);
      return;
    }
    const ok = lireVoixArabe(texte, {
      onDebut: () => setEnLectureMethodo(true),
      onFin: () => setEnLectureMethodo(false),
    });
    if (!ok) setEnLectureMethodo(false);
  }

  function exporterTxt() {
    const contenu = exporterHistoriqueTexte(messages);
    const blob = new Blob([contenu], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moustakchif-chat-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function effacerConversation() {
    arreterVoixArabe();
    setIdLectureTts(null);
    const restants = effacerHistoriqueChat(true);
    if (restants.length > 0) {
      setMessages(restants);
    } else {
      setMessages([
        {
          id: `accueil_${Date.now()}`,
          auteur: 'moustakchif',
          texte: MESSAGE_ACCUEIL_TUTEUR_AR,
          horodatage: Date.now(),
        },
      ]);
    }
  }

  function retour() {
    arreterVoixArabe();
    setEnLectureMethodo(false);
    setIdLectureTts(null);
    if (onglet === 'methodo' && question) setQuestionId(null);
    else if (onglet === 'methodo' && branche) setBranche(null);
    else onFermer();
  }

  const nbEpingles = messages.filter((m) => m.epingle).length;

  return (
    <div
      dir="rtl"
      className={`flex w-full flex-col bg-bg ${onglet === 'chat' ? 'h-dvh overflow-hidden' : 'min-h-dvh'}`}
    >
      {/* الترويسة الثابتة مع 3 تبويبات واضحة */}
      <header className="sticky top-0 z-20 shrink-0 border-b border-line bg-paper px-4 pb-3 pt-[max(0.875rem,env(safe-area-inset-top))] dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]">
        <div className="mx-auto w-full max-w-3xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={retour}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft transition-colors hover:border-emerald-500/50 hover:bg-sage-soft dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)]"
              aria-label="رجوع"
            >
              <span className="block h-5 w-5">
                <IcoRetour />
              </span>
            </button>
            <BoussoleMark size={40} withRingBg ariaLabel="بوصلة العلوم" />
            <div className="min-w-0 flex-1 py-0.5">
              <p className="truncate text-[10.5px] font-bold leading-snug text-mute">
                {MOUSTAKCHIF_SOUS_TITRE_AR}
              </p>
              <h1 className="font-naskh truncate text-lg font-black leading-tight text-ink sm:text-xl">
                {onglet === 'methodo' && brancheCourante
                  ? brancheCourante.titre
                  : `اسأل ${MOUSTAKCHIF_NOM_AR}`}
              </h1>
            </div>
            {onglet === 'chat' && (
              <button
                type="button"
                onClick={() => setOutilsChatOuverts((v) => !v)}
                aria-expanded={outilsChatOuverts}
                aria-label="أدوات البحث والتثبيت والتصدير"
                className={`btn-mini min-h-[38px] px-3 text-xs ${
                  outilsChatOuverts ? 'border-forest bg-sage-soft text-forest' : ''
                }`}
              >
                <span className="block h-4 w-4">
                  <IcoRecherche />
                </span>
                <span className="hidden sm:inline">أدوات السجلّ</span>
              </button>
            )}
          </div>

          {/* شريط التبويبات الثلاثة */}
          <div
            className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-bg p-1 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-canvas)]"
            role="tablist"
            aria-label="أقسام بوصلة العلوم"
          >
            {(
              [
                ['chat', 'المحادثة الذكية'],
                ['methodo', `أسئلة المنهجية (${nb(QUESTIONS.length)})`],
                ['audio', 'الصوت والملخّصات'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={onglet === id}
                onClick={() => setOnglet(id)}
                className={`min-h-[38px] rounded-xl px-2 text-xs font-extrabold transition-colors ${
                  onglet === id
                    ? 'border border-emerald-600/35 bg-emerald-700/10 text-forest-deep dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border border-transparent text-ink-soft hover:text-ink dark:text-[#9BB5AA] dark:hover:text-emerald-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* شريط أدوات السجلّ القابل للطي (بحث + تصفية المثبّت + تصدير + مسح) */}
          {onglet === 'chat' && outilsChatOuverts && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-bg p-2.5">
              <input
                type="search"
                value={rechercheChat}
                onChange={(e) => setRechercheChat(e.target.value)}
                placeholder="ابحث داخل سجلّ المحادثة…"
                className="field min-w-[160px] flex-1 bg-paper py-1.5 text-xs"
                aria-label="بحث داخل المحادثة"
              />
              <button
                type="button"
                onClick={() => setFiltreEpingles((v) => !v)}
                aria-pressed={filtreEpingles}
                className={`btn-mini min-h-[34px] px-2.5 text-[11px] ${
                  filtreEpingles ? 'border-forest bg-primary-soft text-forest' : ''
                }`}
              >
                <span className="block h-3.5 w-3.5">
                  <IcoEpingle />
                </span>
                <span>المثبّتة ({nb(nbEpingles)})</span>
              </button>
              <button
                type="button"
                onClick={exporterTxt}
                className="btn-mini min-h-[34px] px-2.5 text-[11px]"
              >
                <span className="block h-3.5 w-3.5">
                  <IcoDownload />
                </span>
                <span>تصدير .txt</span>
              </button>
              <button
                type="button"
                onClick={effacerConversation}
                className="btn-mini min-h-[34px] px-2.5 text-[11px] text-clay hover:border-clay hover:text-clay"
                title="يمسح الرسائل غير المثبّتة"
              >
                <span className="block h-3.5 w-3.5">
                  <IcoPoubelle />
                </span>
                <span>تنظيف السجلّ</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 1: المحادثة الذكية السقراطية (تعمل دون إنترنت، فصحى 100%)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'chat' && (
        <>
          <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
            <div className="mx-auto w-full max-w-3xl space-y-3">
              {/* شريط الوصول السريع */}
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS_INITIALES_TUTEUR.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => envoyerMessage(cmd)}
                    className="chip px-3 py-1.5 text-xs"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              {messagesFiltres.length === 0 && (
                <div className="carte p-5 text-center text-xs font-bold text-mute">
                  لا توجد رسائل مطابقة لخيار البحث أو التصفية الحالي.
                </div>
              )}

              {messagesFiltres.map((msg) => {
                const estCoach = msg.auteur === 'moustakchif';
                const enLecture = idLectureTts === msg.id;
                return (
                  <article
                    key={msg.id}
                    className={`flex gap-2.5 ${estCoach ? 'items-start' : 'justify-end'}`}
                  >
                    {estCoach && (
                      <div
                        className={`mt-1 shrink-0 rounded-full ${
                          enLecture ? 'pulse-soft ring-2 ring-emerald-500/60' : ''
                        }`}
                      >
                        <BoussoleMark size={36} withRingBg ariaLabel="بوصلة العلوم" />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] rounded-2xl border p-3.5 text-sm leading-relaxed sm:max-w-[80%] ${
                        estCoach
                          ? 'border-line bg-paper text-ink shadow-xs dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]'
                          : 'border-emerald-700/40 bg-[var(--studio-cta-bg)] text-white'
                      }`}
                    >
                      {estCoach && (
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                              بوصلة العلوم
                            </span>
                            {msg.qualite && (
                              <span className="rounded-md bg-bg px-2 py-0.5 text-[10px] font-bold text-mute">
                                {etiquetteCorrespondanceAr(msg.qualite)}
                              </span>
                            )}
                            {msg.estSondeSocratique && (
                              <span className="mention mention--or px-2 py-0.5 text-[10px]">
                                سؤال قبل الشرح
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {paroleDisponible() && (
                              <button
                                type="button"
                                onClick={() => basculerTtsMessage(msg)}
                                aria-label={enLecture ? 'إيقاف القراءة الصوتية' : 'استمع إلى الإجابة'}
                                className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[10.5px] font-extrabold transition-colors ${
                                  enLecture
                                    ? 'border-clay bg-clay-soft text-clay'
                                    : 'border-line bg-bg text-ink-soft hover:border-forest hover:text-forest'
                                }`}
                              >
                                <span className="block h-3.5 w-3.5">
                                  {enLecture ? <IcoStop /> : <IcoHautParleur />}
                                </span>
                                <span>{enLecture ? 'إيقاف' : 'استمع'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setMessages((prev) => basculerEpingleMessage(prev, msg.id))}
                              aria-pressed={Boolean(msg.epingle)}
                              aria-label={msg.epingle ? 'إلغاء تثبيت الرسالة' : 'تثبيت الرسالة'}
                              title={msg.epingle ? 'مثبّتة في السجلّ' : 'تثبيت هذه الفائدة'}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                                msg.epingle
                                  ? 'border-honey-line bg-honey-soft text-honey-ink'
                                  : 'border-line bg-bg text-mute hover:border-forest hover:text-forest'
                              }`}
                            >
                              <span className="block h-3.5 w-3.5">
                                <IcoEpingle />
                              </span>
                            </button>
                          </div>
                        </div>
                      )}

                      {estCoach ? (
                        <BulleTexteProgressif texte={msg.texte} />
                      ) : (
                        <div className="whitespace-pre-line">{msg.texte}</div>
                      )}

                      {/* أزرار إجراءات عميقة نحو الدروس أو الأقسام */}
                      {estCoach && msg.actions && msg.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {msg.actions.map((act, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                arreterVoixArabe();
                                if (act.cible.type === 'lecon') {
                                  if (onOuvrirLecon) onOuvrirLecon(act.cible.lessonId);
                                  else onAller('recherche');
                                } else {
                                  onAller(act.cible.vers);
                                }
                              }}
                              className="btn btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
                            >
                              {act.labelAr} ←
                            </button>
                          ))}
                        </div>
                      )}

                      {/* شرائح متابعة سريعة بعد آخر رسالة من المستكشف */}
                      {estCoach && msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line/70 pt-2">
                          {msg.suggestions.map((sug) => (
                            <button
                              key={sug}
                              type="button"
                              onClick={() => envoyerMessage(sug, sug === 'اشرح لي')}
                              className="rounded-lg border border-line bg-bg px-2.5 py-1 text-[11px] font-bold text-ink-soft transition-colors hover:border-forest hover:bg-sage-soft hover:text-forest"
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              <div ref={finChatRef} />
            </div>
          </main>

          {/* مشغّل الصوت المدمج فوق شريط الإدخال (صفر تداخل مع زر الإرسال) */}
          <div className="shrink-0 border-t border-line bg-paper dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]">
            <MiniLecteurAudio docked />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                envoyerMessage(saisie);
              }}
              className="px-4 py-3"
            >
              <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
                <DictaphoneMoustakchif
                  onTexte={(t) => setSaisie((prev) => (prev ? `${prev} ${t}` : t))}
                />
                <input
                  type="text"
                  value={saisie}
                  onChange={(e) => setSaisie(e.target.value)}
                  placeholder={
                    dernierSujetEnAttente
                      ? 'اكتب محاولتك هنا أو اضغط «اشرح لي»…'
                      : 'اسأل عن درس، مصطلح (عربي أو فرنسي)، أو فعل علمي…'
                  }
                  className="field min-w-0 flex-1 py-2.5 text-sm"
                  aria-label="اكتب سؤالك لبوصلة العلوم"
                />
                <button
                  type="submit"
                  disabled={!saisie.trim()}
                  aria-label="إرسال السؤال"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-600/40 bg-[var(--studio-cta-bg)] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[var(--studio-cta-hover)] disabled:opacity-45"
                >
                  <span className="block h-4 w-4">
                    <IcoEnvoyer />
                  </span>
                  <span className="hidden sm:inline">إرسال</span>
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 2: شجرة أسئلة المنهجية الـ 25 المراجَعة (محفوظة 100%)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'methodo' && (
        <main className="flex-1 px-4 pb-16 pt-4">
          <div className="mx-auto max-w-3xl">
            {!branche && !question && (
              <>
                <div className="card flex items-center gap-4 p-5">
                  <BoussoleMark size={52} withRingBg ariaLabel="بوصلة العلوم" />
                  <div>
                    <p className="font-naskh text-lg font-bold leading-snug">
                      اختر ما يشغلك، وسأجيبك بصوت ونصّ واضحين في كلّ خطوة.
                    </p>
                    <p className="mt-1 text-xs text-mute">
                      {nb(QUESTIONS.length)} سؤالًا منهجيًّا مراجَعًا مع قراءة صوتية مدمجة — تعمل بلا إنترنت.
                    </p>
                  </div>
                </div>
                <ul className="mt-4 grid gap-2">
                  {BRANCHES.map((b) => (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => setBranche(b.id)}
                        className="card w-full p-4 text-start transition-colors hover:border-forest"
                      >
                        <p className="text-sm font-bold">{b.titre}</p>
                        <p className="mt-0.5 text-xs text-mute">
                          {b.accroche} · {nb(questionsDeBranche(b.id).length)} أسئلة
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {branche && !question && (
              <div className="space-y-4">
                <AudioMourchidBloc brancheMourchid={branche} compact />
                <ul className="grid gap-2">
                  {questionsDeBranche(branche).map((q) => (
                    <li key={q.id}>
                      <button
                        type="button"
                        onClick={() => setQuestionId(q.id)}
                        className="card w-full p-4 text-start text-sm font-bold transition-colors hover:border-forest"
                      >
                        {q.question}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {question && (
              <article className="card p-5">
                <div className="flex items-start gap-3">
                  <div
                    className={`shrink-0 rounded-full transition-shadow ${
                      enLectureMethodo
                        ? 'animate-pulse ring-2 ring-emerald-500/60 motion-reduce:animate-none'
                        : ''
                    }`}
                  >
                    <BoussoleMark size={44} withRingBg ariaLabel="بوصلة العلوم" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">إجابة البوصلة</p>
                    <h2 className="font-naskh mt-0.5 text-lg font-bold leading-snug">
                      {question.question}
                    </h2>
                  </div>
                </div>

                {paroleDisponible() && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-xl border border-sage bg-sage-soft/45 px-3 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        basculerLectureMethodo(`${question.question}. ${question.reponse.join('. ')}`)
                      }
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                        enLectureMethodo
                          ? 'bg-clay text-paper hover:opacity-90'
                          : 'bg-forest text-paper hover:bg-forest-deep'
                      }`}
                    >
                      <span className="block h-4 w-4">
                        {enLectureMethodo ? <IcoStop /> : <IcoHautParleur />}
                      </span>
                      <span>{enLectureMethodo ? 'إيقاف القراءة' : 'استمع إلى الإجابة'}</span>
                    </button>
                    <span className="text-[11px] font-bold text-ink-soft">
                      {enLectureMethodo
                        ? 'جارٍ قراءة الجواب الآن…'
                        : 'قراءة صوتية فورية لهذا الجواب'}
                    </span>
                  </div>
                )}

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
                  {question.reponse.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {question.lien && (
                    <button
                      type="button"
                      onClick={() => onAller(question.lien!.vers)}
                      className="btn btn-primary min-h-[44px] flex-1 text-sm"
                    >
                      {question.lien.libelle} ←
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSaisie(question.question);
                      setOnglet('chat');
                    }}
                    className="btn btn-secondary min-h-[44px] px-4 text-xs"
                  >
                    <span className="block h-4 w-4">
                      <IcoDiscussion />
                    </span>
                    <span>ناقشها في المحادثة</span>
                  </button>
                </div>

                {question.voirAussi && question.voirAussi.length > 0 && (
                  <div className="mt-5 border-t border-line pt-3">
                    <p className="eyebrow">انظر أيضًا</p>
                    <ul className="mt-2 space-y-1.5">
                      {question.voirAussi.map((id) => {
                        const q = questionParId(id);
                        return q ? (
                          <li key={id}>
                            <button
                              type="button"
                              onClick={() => {
                                setBranche(q.branche);
                                setQuestionId(q.id);
                              }}
                              className="text-sm font-bold text-forest hover:underline"
                            >
                              {q.question}
                            </button>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </div>
                )}
              </article>
            )}
          </div>
        </main>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 3: كبسولات المستكشف الصوتية (10 MP3) وملخّصات الدروس (55)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'audio' && (
        <main className="flex-1 px-4 pb-16 pt-4">
          <div className="mx-auto w-full max-w-3xl space-y-6">
            <div>
              <p className="eyebrow mb-2">كبسولات البوصلة الصوتية في المنهجية</p>
              <AudioMourchidBloc modeMethodo />
            </div>
            <div>
              <p className="eyebrow mb-2">ملخّصات الدروس الصوتية والمكتوبة</p>
              <BibliothequeResumesLecons />
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
