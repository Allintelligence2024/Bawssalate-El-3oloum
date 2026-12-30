// src/components/masari/UniteRoomPanel.tsx
// غرفة الوحدة الموحّدة (3 تبويبات داخلية نظيفة):
//   1) الدروس والبطاقات : قائمة الدروس + UnitCardsMiniList + VisualCardReader (1 بطاقة = 1 شاشة)
//   2) تثبيت وفخاخ      : صيّاد الفخاخ + اختبار سريع (5 أسئلة) + البطاقات الذكية (مصفّاة على الوحدة)
//   3) منهجية وباك      : تحدّيات الوحدة (بلا شاشة تقديم) + رتّب الآلية + تمرين باك حقيقي موثّق

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Award, BookOpen, Brain, CheckCircle2, Headphones, Lock, Play, ShieldAlert, Zap } from 'lucide-react';
import { UNITE_PAR_ID, titreLecon, type ItemChemin } from '../../data/programme';
import { infographiesMindmapParUnite, type InfographieMindmap } from '../../data/mindmapInfographies';
import {
  BANQUE_UNITES,
  lireProgressionBanque,
  marquerDefiBanqueReussi,
  type BanqueDefi,
} from '../../data/methodologie/banqueUnitesMethodo';
import type { Etat } from '../../types';
import { nb } from '../../utils/dates';
import { itemFait } from '../../utils/moteur';
import { computeUnitMastery, getRealBacExosForUnit } from '../../utils/unitMastery';
import {
  enregistrerStatutCarte,
  lireProgressionCartes,
  type ProgressionCartesVisuelles,
  type StatutCarteVisuelle,
} from '../../utils/visualCardsProgress';
import { sonClic } from '../../utils/son';
import {
  PRIX_PASS_BAC_DA,
  demanderPassBac,
  estPassBacActif,
  estUniteGratuite,
  type DemandePassBac,
  type RaisonPassBac,
} from '../../utils/passBac';
import { BdiLtr } from '../BdiLtr';
import UnitCardsMiniList from '../mindmap/UnitCardsMiniList';
import VisualCardReader from '../mindmap/VisualCardReader';
import AudioMourchidBloc from '../AudioMourchidBloc';
import { SayadElFikhakhPortal } from '../training/SayadElFikhakh';
import { SprintDrills5Portal } from '../training/SprintDrills5';
import DefiChaineMecanismes from '../methodologie/DefiChaineMecanismes';
import Module3Poches from '../methodologie/Module3Poches';
import ModuleSquelette3Unites from '../methodologie/ModuleSquelette3Unites';
import ModuleStyloRouge from '../methodologie/ModuleStyloRouge';
import ModuleTexteEtSchema from '../methodologie/ModuleTexteEtSchema';

type RoomTab = 'lessons' | 'memory' | 'methodo_bac';

interface Props {
  uniteId: string;
  etat: Etat;
  passActif?: boolean;
  onOuvrirPassBac?: (demande?: DemandePassBac) => void;
  onRetour: () => void;
  onOuvrirItem: (item: ItemChemin) => void;
  onOuvrirFlashcards?: (uniteId?: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

const ENGINE_LABEL: Record<BanqueDefi['engine'], string> = {
  poches: 'اقرأ التعليمة',
  squelette: 'حلّل الوثيقة',
  stylo: 'اربط واستدلّ',
  texte_schema: 'عيّن المصحّح',
};

export default function UniteRoomPanel({
  uniteId,
  etat,
  passActif,
  onOuvrirPassBac,
  onRetour,
  onOuvrirItem,
  onOuvrirFlashcards,
  onOuvrirSujetBacCible,
}: Props) {
  const passActifEffectif = passActif ?? estPassBacActif();
  const estVerrouillee = !passActifEffectif && !estUniteGratuite(uniteId);
  const ouvrirPass = onOuvrirPassBac ?? ((demande: DemandePassBac = 'programme') => demanderPassBac(demande));
  const unite = UNITE_PAR_ID[uniteId];
  const contexteUnite: DemandePassBac = {
    raison: 'programme',
    uniteId,
    uniteTitre: unite ? `و${unite.numero} - ${unite.titre}` : uniteId,
  };
  const [tab, setTab] = useState<RoomTab>('lessons');
  const [cardProg, setCardProg] = useState<ProgressionCartesVisuelles>(() => lireProgressionCartes());
  const [banqueProg, setBanqueProg] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [readerIdx, setReaderIdx] = useState<number | null>(null);
  const [sayadOpen, setSayadOpen] = useState(false);
  const [drillsOpen, setDrillsOpen] = useState(false);
  const [chaineOpen, setChaineOpen] = useState(false);
  const [activeDefi, setActiveDefi] = useState<BanqueDefi | null>(null);

  const unitCards = useMemo(() => infographiesMindmapParUnite(uniteId), [uniteId]);
  const unitDefis = useMemo(
    () => BANQUE_UNITES.find((u) => u.id === uniteId)?.defis ?? [],
    [uniteId],
  );
  const bacExos = useMemo(() => getRealBacExosForUnit(uniteId), [uniteId]);
  const mastery = useMemo(() => computeUnitMastery(uniteId, etat), [uniteId, etat, banqueProg, cardProg]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!unite) return null;

  function openCard(card: InfographieMindmap) {
    if (estVerrouillee) {
      ouvrirPass(contexteUnite);
      return;
    }
    const idx = Math.max(0, unitCards.findIndex((c) => c.id === card.id));
    setReaderIdx(idx);
  }

  function evaluerCarte(cardId: string, status: StatutCarteVisuelle) {
    setCardProg(enregistrerStatutCarte(cardId, status));
  }

  function terminerDefi(defiId: string) {
    setBanqueProg(marquerDefiBanqueReussi(defiId));
    setActiveDefi(null);
  }

  if (activeDefi) {
    const close = () => setActiveDefi(null);
    if (activeDefi.engine === 'poches') {
      return <Module3Poches onQuitter={close} customDefis={[activeDefi.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={terminerDefi} />;
    }
    if (activeDefi.engine === 'squelette') {
      return <ModuleSquelette3Unites onQuitter={close} customDefis={[activeDefi.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={terminerDefi} />;
    }
    if (activeDefi.engine === 'stylo') {
      return <ModuleStyloRouge onQuitter={close} customDefis={[activeDefi.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={terminerDefi} />;
    }
    return <ModuleTexteEtSchema onQuitter={close} customDefis={[activeDefi.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={terminerDefi} />;
  }

  if (chaineOpen) {
    const node = (
      <div className="fixed inset-0 z-[110] overflow-y-auto bg-[var(--studio-canvas)]" dir="rtl">
        <DefiChaineMecanismes
          uniteInitiale={uniteId}
          learnedUnitIds={[uniteId]}
          onFermer={() => setChaineOpen(false)}
        />
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
  }

  if (readerIdx !== null && unitCards.length > 0) {
    const node = (
      <div
        data-testid="unite-room-visual-reader-overlay"
        className="fixed inset-0 z-[110] overflow-y-auto bg-[var(--studio-canvas)] px-4 py-4"
        dir="rtl"
      >
        <div className="mx-auto max-w-2xl">
          <VisualCardReader
            cartes={unitCards}
            indexActif={readerIdx}
            titreContexte={`و${nb(unite.numero)} · ${unite.titre}`}
            progression={cardProg}
            onChangerIndex={setReaderIdx}
            onRetour={() => setReaderIdx(null)}
            onEvaluer={evaluerCarte}
            onOuvrirLecon={(lid) => {
              setReaderIdx(null);
              onOuvrirItem({ type: 'lecon', id: lid });
            }}
          />
        </div>
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
  }

  const tabs: ReadonlyArray<{ id: RoomTab; testId: string; label: string; locked?: boolean }> = [
    { id: 'lessons', testId: 'room-tab-lessons', label: 'الدروس' },
    { id: 'memory', testId: 'room-tab-memory', label: 'تثبيت وفخاخ', locked: estVerrouillee },
    { id: 'methodo_bac', testId: 'room-tab-methodo-bac', label: 'الباك والمنهجية', locked: estVerrouillee },
  ];

  const toneDot = (t: string) =>
    t === 'emerald'
      ? 'bg-emerald-500'
      : t === 'amber'
        ? 'bg-amber-500'
        : t === 'na'
          ? 'bg-slate-400/50'
          : 'bg-[var(--studio-border-strong)]';

  return (
    <div data-testid="unite-room-panel" dir="rtl" className="space-y-4 pb-6">
      {/* رأس مضغوط للوحدة مع زر الرجوع والمؤشّرات الأربعة */}
      <header className="studio-card space-y-3 p-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            data-testid="unite-room-back"
            onClick={() => {
              sonClic();
              onRetour();
            }}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]"
            aria-label="رجوع إلى قائمة الوحدات"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
              غرفة الوحدة · و{nb(unite.numero)}
            </p>
            <h1 className="font-naskh text-lg font-black leading-snug text-[var(--studio-ink)] sm:text-xl">
              {unite.titre}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5">
          {[mastery.lessons, mastery.memory, mastery.methodo, mastery.bac].map((ind) => (
            <span
              key={ind.key}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--studio-ink-muted)]"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${toneDot(ind.tone)}`} aria-hidden="true" />
              <span>{ind.labelAr}</span>
            </span>
          ))}
        </div>

        {/* 3 تبويبات داخلية نظيفة */}
        <div
          role="tablist"
          aria-label="أقسام غرفة الوحدة"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
        >
          {tabs.map((t) => {
            const actif = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                data-testid={t.testId}
                aria-selected={actif}
                onClick={() => {
                  sonClic();
                  setTab(t.id);
                }}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-xl px-1.5 text-[11px] font-black leading-tight transition sm:text-xs ${
                  actif
                    ? 'bg-[var(--studio-surface)] text-[var(--studio-emerald)] shadow-xs'
                    : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
                }`}
              >
                {t.locked && (
                  <Lock
                    data-testid={`room-tab-lock-${t.id}`}
                    className="h-3 w-3 shrink-0 text-amber-500 dark:text-amber-300"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                )}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* التبويب 1: الدروس والبطاقات البصرية */}
      {tab === 'lessons' && (
        <div role="tabpanel" data-testid="room-panel-lessons" className="space-y-4">
          <div className="space-y-1.5">
            <p className="px-1 text-xs font-black text-[var(--studio-ink-muted)]">
              استمع لملخّص الوحدة كاملًا
            </p>
            {estVerrouillee ? (
              <button
                type="button"
                data-testid="room-audio-locked"
                onClick={() => {
                  sonClic();
                  ouvrirPass({ ...contexteUnite, raison: 'audios_hors_ligne' });
                }}
                className="studio-card studio-card-interactive flex w-full items-center gap-3 border-amber-400/40 bg-amber-400/5 p-3 text-right"
              >
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-amber-400/40 bg-amber-400/15 text-amber-600 dark:text-amber-300"
                >
                  <Play className="h-4 w-4 fill-current" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-black text-[var(--studio-ink)]">
                    <Headphones className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                    <span className="truncate">ملخّص الوحدة الصوتي · و{nb(unite.numero)}</span>
                  </span>
                  <span className="mt-0.5 block text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    التسجيل والنصّ الكامل مع <span className="whitespace-nowrap"><BdiLtr>Pass Bac</BdiLtr></span>
                  </span>
                </span>
                <span
                  data-testid="room-audio-lock-badge"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-1 text-[10px] font-extrabold text-amber-700 dark:text-amber-300"
                >
                  <Lock className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                  <BdiLtr>Pass Bac</BdiLtr>
                </span>
              </button>
            ) : (
              <AudioMourchidBloc uniteId={uniteId} compact />
            )}
          </div>

          <section className="space-y-2">
            <h2 className="px-1 text-xs font-black text-[var(--studio-ink-muted)]">
              دروس الوحدة ({nb(unite.lessonIds.length)})
            </h2>
            <ul className="divide-y divide-[var(--studio-border)] overflow-hidden rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)]">
              {unite.lessonIds.map((lid, idx) => {
                const done = itemFait(etat, { type: 'lecon', id: lid });
                return (
                  <li key={lid}>
                    <button
                      type="button"
                      data-testid={`room-lesson-${lid}`}
                      onClick={() => {
                        sonClic();
                        if (estVerrouillee) {
                          ouvrirPass(contexteUnite);
                          return;
                        }
                        onOuvrirItem({ type: 'lecon', id: lid });
                      }}
                      className="flex min-h-[54px] w-full items-center gap-3 px-3.5 py-2.5 text-right transition hover:bg-[var(--studio-surface-muted)]"
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-black ${
                          done
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-[var(--studio-ink)]">
                        {titreLecon(lid)}
                      </span>
                      {estVerrouillee ? (
                        <span
                          data-testid={`room-lesson-lock-${lid}`}
                          className="inline-flex shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/10 p-1.5 text-amber-600 dark:text-amber-300"
                          aria-label="يتطلّب Pass Bac"
                        >
                          <Lock className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                        </span>
                      ) : (
                        <BookOpen className="h-4 w-4 shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="px-1 text-xs font-black text-[var(--studio-ink-muted)]">
              البطاقات البصرية للوحدة ({nb(unitCards.length)})
            </h2>
            {unitCards.length > 0 ? (
              <UnitCardsMiniList
                cartes={unitCards}
                progression={cardProg}
                verrouille={estVerrouillee}
                onSelectionnerCarte={openCard}
              />
            ) : (
              <p className="studio-card p-4 text-xs font-bold text-[var(--studio-ink-muted)]">
                لا توجد بطاقات بصرية مضافة لهذه الوحدة بعد.
              </p>
            )}
          </section>
        </div>
      )}

      {/* التبويب 2: تثبيت وفخاخ (مصفّاة على هذه الوحدة فقط) */}
      {tab === 'memory' && (
        <div role="tabpanel" data-testid="room-panel-memory" className="space-y-3">
          {estVerrouillee ? (
            <section
              data-testid="room-locked-memory"
              className="studio-card flex flex-col items-center gap-3 border-amber-400/40 bg-amber-400/5 px-5 py-7 text-center"
            >
              <span
                aria-hidden="true"
                className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-400/40 bg-amber-400/15 text-amber-600 dark:text-amber-300"
              >
                <Lock className="h-6 w-6" strokeWidth={2.2} />
              </span>
              <div className="space-y-1">
                <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  تمارين «تثبيت وفخاخ» لوحدة {nb(unite.numero)} مقفلة
                </h2>
                <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                  فعّل <BdiLtr>Pass Bac</BdiLtr> لفتح صيّاد الفخاخ والاختبارات السريعة والبطاقات الذكية للوحدات{' '}
                  <BdiLtr>3–11</BdiLtr>.
                </p>
              </div>
              <button
                type="button"
                data-testid="room-unlock-memory-btn"
                onClick={() => {
                  sonClic();
                  ouvrirPass(contexteUnite);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] px-5 text-xs font-black text-[var(--studio-brass)] shadow-sm transition hover:brightness-95 active:scale-[0.98]"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                <span>تفعيل <BdiLtr>Pass Bac</BdiLtr> ({nb(PRIX_PASS_BAC_DA)} دج)</span>
              </button>
            </section>
          ) : (
            <>
          <button
            type="button"
            data-testid="room-btn-sayad"
            onClick={() => {
              sonClic();
              setSayadOpen(true);
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                صيّاد الفخاخ · و{nb(unite.numero)}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                6 فخاخ مركّزة من {unite.titre} فقط.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="room-btn-drills"
            onClick={() => {
              sonClic();
              setDrillsOpen(true);
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300">
              <Zap className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                اختبار سريع (5 أسئلة) · و{nb(unite.numero)}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                تثبيت سريع وتصحيح فوري لأسئلة هذه الوحدة.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="room-btn-flashcards"
            onClick={() => {
              sonClic();
              onOuvrirFlashcards?.(uniteId);
            }}
            className="studio-card studio-card-interactive flex w-full items-center gap-3.5 p-4 text-right"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]">
              <Brain className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                البطاقات الذكية · و{nb(unite.numero)}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                استرجاع نشط بالقلب والتقييم الذاتي للوحدة.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>
            </>
          )}
        </div>
      )}

      {/* التبويب 3: منهجية وباك الوحدة */}
      {tab === 'methodo_bac' && (
        <div role="tabpanel" data-testid="room-panel-methodo-bac" className="space-y-4">
          {estVerrouillee ? (
            <section
              data-testid="room-locked-methodo-bac"
              className="studio-card flex flex-col items-center gap-3 border-amber-400/40 bg-amber-400/5 px-5 py-7 text-center"
            >
              <span
                aria-hidden="true"
                className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-400/40 bg-amber-400/15 text-amber-600 dark:text-amber-300"
              >
                <Lock className="h-6 w-6" strokeWidth={2.2} />
              </span>
              <div className="space-y-1">
                <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  منهجية وباك الوحدة {nb(unite.numero)} مقفلة
                </h2>
                <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                  فعّل <BdiLtr>Pass Bac</BdiLtr> لفتح تحدّيات المنهجية وترتيب الآلية وتمارين الباك الرسمية للوحدات{' '}
                  <BdiLtr>3–11</BdiLtr>.
                </p>
              </div>
              <button
                type="button"
                data-testid="room-unlock-methodo-bac-btn"
                onClick={() => {
                  sonClic();
                  ouvrirPass({ ...contexteUnite, raison: 'methodologie' });
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] px-5 text-xs font-black text-[var(--studio-brass)] shadow-sm transition hover:brightness-95 active:scale-[0.98]"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                <span>تفعيل <BdiLtr>Pass Bac</BdiLtr> ({nb(PRIX_PASS_BAC_DA)} دج)</span>
              </button>
            </section>
          ) : (
            <>
          {/* بطاقة Boss: تمرين باك حقيقي أو بديل صادق */}
          {bacExos.length > 0 ? (
            <section className="studio-card space-y-2.5 border-[var(--studio-brass-border)] p-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[var(--studio-brass)]" aria-hidden="true" />
                <h2 className="font-naskh text-[15px] font-black text-[var(--studio-ink)]">
                  تمرين باك حقيقي على و{nb(unite.numero)}
                </h2>
              </div>
              <div className="grid gap-2">
                {bacExos.map((ref) => (
                  <button
                    key={`${ref.sujetId}:${ref.exoNum}`}
                    type="button"
                    data-testid={`room-bac-${ref.sujetId}-${ref.exoNum}`}
                    onClick={() => {
                      sonClic();
                      onOuvrirSujetBacCible?.(ref.sujetId, ref.exoNum);
                    }}
                    className="flex min-h-[46px] items-center justify-between gap-2 rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-3.5 py-2.5 text-right text-xs font-black text-[var(--studio-ink)]"
                  >
                    <span className="truncate">{ref.titreAr}</span>
                    <span aria-hidden="true">←</span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="studio-card p-4">
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                لا يوجد بعد تمرين باك رسمي مفهرس (2023–2026) لهذه الوحدة — تدرّب مباشرةً على تحدّياتها المنهجية أدناه.
              </p>
            </section>
          )}

          {/* رتّب الآلية */}
          <button
            type="button"
            data-testid="room-btn-chaine"
            onClick={() => {
              sonClic();
              setChaineOpen(true);
            }}
            className="studio-card studio-card-interactive flex w-full items-center justify-between gap-3 p-3.5 text-right"
          >
            <div>
              <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                رتّب الآلية · و{nb(unite.numero)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                سلسلة من 4 خطوات + عنصر دخيل في هذه الوحدة.
              </p>
            </div>
            <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          {/* تحدّيات المنهجية الـ 10 لهذه الوحدة */}
          <section className="space-y-2">
            <h2 className="px-1 text-xs font-black text-[var(--studio-ink-muted)]">
              تحدّيات المنهجية لهذه الوحدة ({nb(unitDefis.length)})
            </h2>
            <div className="grid gap-2">
              {unitDefis.map((d) => {
                const done = Boolean(banqueProg[d.id]);
                return (
                  <button
                    key={d.id}
                    type="button"
                    data-testid={`room-defi-${d.id}`}
                    onClick={() => {
                      sonClic();
                      setActiveDefi(d);
                    }}
                    className="studio-card studio-card-interactive w-full p-3.5 text-right"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="rounded-full bg-[var(--studio-surface-muted)] px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink-muted)]">
                          {ENGINE_LABEL[d.engine]} · {d.duree}
                        </span>
                        <p className="text-sm font-black text-[var(--studio-ink)]">{d.titre}</p>
                      </div>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-xs font-black ${
                          done
                            ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                            : 'border-[var(--studio-border)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {done ? '✓' : '←'}
                      </span>
                    </div>
                    {done && (
                      <p className="mt-2 rounded-lg bg-[var(--studio-emerald-soft)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--studio-emerald)]">
                        فكرة الباك: {d.ideeBac}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
            </>
          )}
        </div>
      )}

      {sayadOpen && (
        <SayadElFikhakhPortal
          learnedUnitIds={[uniteId]}
          uniteInitiale={uniteId}
          onFermer={() => setSayadOpen(false)}
        />
      )}

      {drillsOpen && (
        <SprintDrills5Portal
          learnedUnitIds={[uniteId]}
          uniteInitiale={uniteId}
          tailleInitiale={5}
          onFermer={() => setDrillsOpen(false)}
        />
      )}
    </div>
  );
}
