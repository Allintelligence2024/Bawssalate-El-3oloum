import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, RotateCcw } from 'lucide-react';
import type { Etat } from '../types';
import { titreLecon, UNITE_PAR_ID } from '../data/programme';
import FocusShell from './FocusShell';
import { ajouterJours, aujourdhui, nb } from '../utils/dates';
import { trackTelemetryEvent } from '../utils/telemetry';
import { chargerErrorLog, sauverErrorLog } from '../utils/errorLog';
import { construireSessionSrs, appliquerRevueSrs, appliquerClotureErreurSrs, type EtatCarteSrs } from '../utils/srsBridge';
import { estCarteErreur, errorIdDepuisCarte } from '../utils/errorToSrs';
import type { CarteBanque } from '../utils/flashcardsBank';

interface Props {
  etat: Etat;
  onReponse: (carteId: string, etatCarte: EtatCarteSrs) => void;
  onOuvrirLecon: (lessonId: string) => void;
  onFermer: () => void;
}

type Qualite = 1 | 3 | 4 | 5;
const CHOIX: Array<{ q: Qualite; label: string; tone: string }> = [
  { q: 1, label: 'نسيتها', tone: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200' },
  { q: 3, label: 'بصعوبة', tone: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100' },
  { q: 4, label: 'تذكّرتها', tone: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-100' },
  { q: 5, label: 'متقَنة', tone: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100' },
];

function labelInterval(days: number): string {
  if (days <= 1) return 'غدًا';
  return `${nb(days)} أيام`;
}

function previewInterval(carte: CarteBanque, etat: Etat, q: Qualite, jour: string): string {
  const prev = etat.flashcards?.[carte.id] as EtatCarteSrs | undefined;
  const next = appliquerRevueSrs(prev, q, jour);
  const d = Math.max(1, next.interval ?? 1);
  return labelInterval(d);
}

function BdiLtr({ children }: { children: React.ReactNode }) {
  return <bdi dir="ltr" className="tabular-nums">{children}</bdi>;
}

export default function Flashcards({ etat, onReponse, onOuvrirLecon: _onOuvrirLecon, onFermer }: Props) {
  const jour = aujourdhui();
  const uniteActuelle = etat.onboarding?.uniteDepart ?? 'u1';
  const [sessionKey, setSessionKey] = useState(0);
  const [idx, setIdx] = useState(0);
  const [retourne, setRetourne] = useState(false);
  const [repondues, setRepondues] = useState(0);
  const [bonnes, setBonnes] = useState(0);
  const [reQueueFailed, setReQueueFailed] = useState<string | null>(null);
  const [log, setLog] = useState(() => chargerErrorLog());

  useEffect(() => { setLog(chargerErrorLog()); }, [sessionKey]);

  const { session } = useMemo(
    () => construireSessionSrs({ etat, errorLog: log, uniteActuelle, jour, limite: 15 }),
    [etat, log, uniteActuelle, jour, sessionKey],
  );
  const [queue, setQueue] = useState<CarteBanque[]>(session);
  useEffect(() => {
    setQueue(session);
    setIdx(0);
    setRetourne(false);
    setRepondues(0);
    setBonnes(0);
    setReQueueFailed(null);
  }, [sessionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const carte = queue[idx];
  const fini = !carte;
  const total = queue.length;
  const progression = total === 0 ? 0 : Math.round((Math.min(idx, total) / total) * 100);

  const onRate = useCallback((q: Qualite) => {
    if (!carte) return;
    const prev = etat.flashcards?.[carte.id] as EtatCarteSrs | undefined;
    const next = appliquerRevueSrs(prev, q, jour);
    onReponse(carte.id, next);
    trackTelemetryEvent('srs_review', { uniteId: carte.uniteId, quality: q, fromErrorLog: estCarteErreur(carte.id), cardId: carte.id });

    // Anti-cheat: never close error on a single tap. Close only via 2 spaced good recalls (>=24h apart, q>=4).
    if (estCarteErreur(carte.id)) {
      const errId = errorIdDepuisCarte(carte.id);
      if (errId) {
        const maj = appliquerClotureErreurSrs(log, carte.id, next, q, Date.parse(`${jour}T00:00:00Z`));
        if (maj !== log) { sauverErrorLog(maj); setLog(maj); }
      }
    }

    setRepondues((n) => n + 1);
    if (q >= 3) setBonnes((n) => n + 1);

    // Failure: allow at most 1 re-appearance at end of current session.
    setQueue((prevQ) => {
      if (q < 3 && reQueueFailed !== carte.id) {
        setReQueueFailed(carte.id);
        return [...prevQ, carte];
      }
      return prevQ;
    });

    setIdx((i) => i + 1);
    setRetourne(false);
  }, [carte, etat.flashcards, jour, log, onReponse, reQueueFailed]);

  const erreurSource = carte && estCarteErreur(carte.id) ? log.find((e) => e.id === errorIdDepuisCarte(carte.id)) : undefined;
  const unite = carte ? UNITE_PAR_ID[carte.uniteId] : undefined;

  return (
    <FocusShell
      onQuitter={onFermer}
      titre="مراجعة سريعة بالبطاقات"
      progression={{ actuel: Math.min(idx + (fini ? 0 : 1), Math.max(total, 1)), total: Math.max(total, 1), pct: progression }}
      testId="flashcards-shell"
      maxWidthClass="max-w-3xl"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col px-1 pb-8 pt-2">

        <div className="mb-4 h-2 overflow-hidden rounded-full bg-[var(--studio-surface-muted)]" aria-hidden="true">
          <div className="h-full rounded-full bg-[var(--studio-accent)] transition-all" style={{ width: `${progression}%` }} />
        </div>

        {fini ? (
          <div className="studio-card-elevated p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-7 w-7" /></div>
            <h2 className="text-xl font-black text-[var(--studio-ink)]">أحسنت — انتهت جلسة اليوم</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--studio-ink-muted)]">
              أجبت عن <BdiLtr>{nb(repondues)}</BdiLtr> بطاقة، منها <BdiLtr>{nb(bonnes)}</BdiLtr> صحيحة. البطاقات الصعبة ستعود تلقائيًا في موعدها.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => setSessionKey((k) => k + 1)} className="studio-cta-primary min-h-[44px] px-5 text-sm">جلسة جديدة</button>
              <button type="button" onClick={onFermer} className="studio-cta-secondary min-h-[44px] px-5 text-sm">العودة</button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="studio-card-elevated overflow-hidden p-5">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="studio-pill px-2.5 py-1 text-[11px] font-bold text-[var(--studio-ink-muted)]">{unite ? `و ${nb(unite.numero)} · ${unite.titre}` : carte.uniteId}</span>
                <span className="studio-pill px-2.5 py-1 text-[11px] font-bold text-[var(--studio-ink-muted)]">{carte.type === 'preuve' ? 'دليل' : carte.type === 'piege' ? 'فخّ' : 'استرجاع'}</span>
                {estCarteErreur(carte.id) && <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-300">من أخطائي</span>}
              </div>

              <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">السؤال</p>
              <h2 className="mt-2 text-[20px] font-black leading-9 text-[var(--studio-ink)]">{carte.recto}</h2>

              {!retourne ? (
                <button type="button" onClick={() => setRetourne(true)} className="studio-cta-primary mt-6 min-h-[48px] w-full justify-center px-4 text-sm">
                  أظهر الإجابة
                </button>
              ) : (
                <div className="mt-5 border-t border-[var(--studio-border)] pt-4">
                  <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">التصحيح</p>
                  <div className="mt-2 space-y-2">
                    {carte.verso.map((line, i) => (
                      <p key={i} className="text-sm leading-7 text-[var(--studio-ink)]">{line}</p>
                    ))}
                  </div>

                  {erreurSource?.sujetId && erreurSource.exoNum ? (
                    <p className="mt-3 text-xs text-[var(--studio-ink-muted)]">لإغلاق هذا الخطأ نهائيًا: انجح في التمرين الأصلي أو راجعه مرتين متباعدتين.</p>
                  ) : null}

                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CHOIX.map((c) => (
                      <button key={c.q} type="button" onClick={() => onRate(c.q)} className={`min-h-[56px] rounded-2xl border px-2 py-2 text-sm font-extrabold transition-colors ${c.tone}`}>
                        <span className="block">{c.label}</span>
                        <span className="mt-1 block text-[11px] font-bold opacity-80"><BdiLtr>{previewInterval(carte, etat, c.q, jour)}</BdiLtr></span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] leading-6 text-[var(--studio-ink-muted)]">
                    {estCarteErreur(carte.id)
                      ? 'ملاحظة: الضغط على «متقَنة» مرة واحدة لا يُغلق الخطأ من السجل. يُغلق بعد تذكّرين متباعدين (≥ 24 ساعة) أو بعد نجاحك في التمرين الأصلي.'
                      : 'التقييم يحدّد موعد المراجعة القادمة تلقائيًا (SM-2).'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-[var(--studio-ink-muted)]">
              <div className="flex items-center gap-2"><Brain className="h-4 w-4" /><span>جلسة قصيرة: <BdiLtr>{nb(total)}</BdiLtr> بطاقات كحد أقصى</span></div>
              <button type="button" onClick={() => { setIdx(0); setRetourne(false); setSessionKey((k) => k + 1); }} className="studio-btn-quiet min-h-[44px] px-3 text-xs">
                <RotateCcw className="ml-1 inline h-3.5 w-3.5" />إعادة بناء الجلسة
              </button>
            </div>
          </div>
        )}
      </div>
    </FocusShell>
  );
}
