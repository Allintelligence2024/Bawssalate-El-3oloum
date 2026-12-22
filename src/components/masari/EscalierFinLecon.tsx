// src/components/masari/EscalierFinLecon.tsx
// سلّم نهاية الدرس الذكي:
//   الوقت 1: زرّ واحد واضح فقط «ثبّت هذا الدرس الآن (4 أسئلة · 90 ثا) ←»
//   الوقت 2 (بعد إتمام الاختبار): جسر سياقي إلى تحدّي منهجي من نفس الدرس (2 د)
//           + زرّ «الدرس الموالي ←» (أو بطاقة الباك الحقيقية إن كان آخر درس في الوحدة).

import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import { QCM_LECONS } from '../../data/qcmLecons';
import { ITEMS as DRILLS_D1 } from '../../data/drills/domaine1';
import { ITEMS as DRILLS_D2 } from '../../data/drills/domaine2';
import { ITEMS as DRILLS_D3 } from '../../data/drills/domaine3';
import { BANQUE_UNITES, marquerDefiBanqueReussi, type BanqueDefi } from '../../data/methodologie/banqueUnitesMethodo';
import { uniteDeLecon } from '../../data/programme';
import { getMethodoDefiIdForLesson, getRealBacExosForUnit } from '../../utils/unitMastery';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';
import Module3Poches from '../methodologie/Module3Poches';
import ModuleSquelette3Unites from '../methodologie/ModuleSquelette3Unites';
import ModuleStyloRouge from '../methodologie/ModuleStyloRouge';
import ModuleTexteEtSchema from '../methodologie/ModuleTexteEtSchema';

interface MiniQuestion {
  id: string;
  tagAr: string;
  question: string;
  options: string[];
  correctIndex: number;
  explication: string;
}

interface Props {
  lessonId: string;
  onLeconSuivante?: (nextLessonId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

const ALL_DRILLS = [...DRILLS_D1, ...DRILLS_D2, ...DRILLS_D3];

export function buildMiniTest90s(lessonId: string): MiniQuestion[] {
  const out: MiniQuestion[] = [];
  const qcm = QCM_LECONS[lessonId];

  if (qcm?.rappel?.question && qcm.rappel.options?.length >= 2) {
    out.push({
      id: `${lessonId}:rappel`,
      tagAr: 'تذكّر سريع',
      question: qcm.rappel.question,
      options: [...qcm.rappel.options],
      correctIndex: 0,
      explication: qcm.rappel.explication ?? qcm.rappel.options[0],
    });
  }
  if (qcm?.synthese?.question && qcm.synthese.options?.length >= 2) {
    out.push({
      id: `${lessonId}:synthese`,
      tagAr: 'فكرة أساسية',
      question: qcm.synthese.question,
      options: [...qcm.synthese.options],
      correctIndex: 0,
      explication: qcm.synthese.explication ?? qcm.synthese.options[0],
    });
  }

  const unite = uniteDeLecon(lessonId);
  const unitNum = unite?.numero ?? 1;
  const unitDrills = ALL_DRILLS.filter((d) => d.u === unitNum);
  for (const d of unitDrills) {
    if (out.length >= 3) break;
    out.push({
      id: `drill:${d.id}`,
      tagAr: 'سؤال سريع',
      question: d.q,
      options: [...d.o],
      correctIndex: 0,
      explication: d.e,
    });
  }

  // إضافة فخّ واحد من نفس الدرس (إن وُجد) ليصل المجموع إلى 4 أسئلة (3 أسئلة + 1 فخّ)
  const piege = qcm?.pieges?.[0];
  if (piege?.question && piege.options?.length >= 2) {
    out.push({
      id: `${lessonId}:piege`,
      tagAr: 'فخّ الباك',
      question: piege.question,
      options: [...piege.options],
      correctIndex: 0,
      explication: piege.explication ?? piege.options[0],
    });
  } else if (unitDrills[3]) {
    const d = unitDrills[3];
    out.push({
      id: `drill:${d.id}`,
      tagAr: 'فخّ الباك',
      question: d.q,
      options: [...d.o],
      correctIndex: 0,
      explication: d.e,
    });
  }

  return out.slice(0, 4);
}

export default function EscalierFinLecon({
  lessonId,
  onLeconSuivante,
  onOuvrirSujetBacCible,
}: Props) {
  const [stage, setStage] = useState<'idle' | 'quiz' | 'unlocked'>('idle');
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [defiActif, setDefiActif] = useState<BanqueDefi | null>(null);

  const questions = useMemo(() => buildMiniTest90s(lessonId), [lessonId]);
  const unite = uniteDeLecon(lessonId);
  const lessonIds = unite?.lessonIds ?? [];
  const pos = lessonIds.indexOf(lessonId);
  const estDerniereLecon = pos !== -1 && pos === lessonIds.length - 1;
  const nextLessonId = pos !== -1 && pos < lessonIds.length - 1 ? lessonIds[pos + 1] : null;

  const linkedDefi = useMemo(() => {
    const id = getMethodoDefiIdForLesson(lessonId);
    if (!id) return null;
    for (const u of BANQUE_UNITES) {
      const found = u.defis.find((d) => d.id === id);
      if (found) return found;
    }
    return null;
  }, [lessonId]);

  const bacBoss = useMemo(() => {
    if (!unite) return null;
    return getRealBacExosForUnit(unite.id)[0] ?? null;
  }, [unite]);

  if (defiActif) {
    const close = () => setDefiActif(null);
    const done = (id: string) => {
      marquerDefiBanqueReussi(id);
      setDefiActif(null);
    };
    if (defiActif.engine === 'poches') {
      return <Module3Poches onQuitter={close} customDefis={[defiActif.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={done} />;
    }
    if (defiActif.engine === 'squelette') {
      return <ModuleSquelette3Unites onQuitter={close} customDefis={[defiActif.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={done} />;
    }
    if (defiActif.engine === 'stylo') {
      return <ModuleStyloRouge onQuitter={close} customDefis={[defiActif.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={done} />;
    }
    return <ModuleTexteEtSchema onQuitter={close} customDefis={[defiActif.defi]} skipIntro onExitCustom={close} onCustomDefiComplete={done} />;
  }

  const q = questions[qIdx];
  const shuffledOpts = useMemo(() => {
    if (!q) return [];
    const list = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    for (let i = list.length - 1; i > 0; i--) {
      const j = (q.id.charCodeAt(q.id.length - 1) + i * 5) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [q]);

  function choose(idx: number) {
    if (!q || picked !== null) return;
    setPicked(idx);
    if (shuffledOpts[idx]?.isCorrect) {
      setScore((s) => s + 1);
      tapSuccess();
    } else {
      tapWarning();
    }
  }

  function nextQuestion() {
    tapLight();
    if (qIdx + 1 >= questions.length) {
      setStage('unlocked');
    } else {
      setQIdx((i) => i + 1);
      setPicked(null);
    }
  }

  return (
    <section
      data-testid="escalier-fin-lecon"
      dir="rtl"
      className="studio-card mt-5 p-4 sm:p-5"
    >
      {/* الوقت 1: زرّ واحد واضح فقط */}
      {stage === 'idle' && (
        <div className="space-y-3">
          <div>
            <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
              خطوة التثبيت الذكية
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)]">
              أنهيتَ قراءة الدرس — ثبّت أهمّ أفكاره الآن
            </h2>
          </div>
          <button
            type="button"
            data-testid="escalier-start-90s"
            onClick={() => {
              tapLight();
              setStage('quiz');
            }}
            className="studio-cta-primary min-h-[48px] w-full text-sm"
          >
            <span>ثبّت هذا الدرس الآن (4 أسئلة · 90 ثا)</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      )}

      {/* اختبار 90 ثا (3 أسئلة + 1 فخّ) */}
      {stage === 'quiz' && q && (
        <div data-testid="escalier-quiz-active" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                q.tagAr === 'فخّ الباك'
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
              }`}
            >
              {q.tagAr}
            </span>
            <span className="tnum text-xs font-extrabold text-[var(--studio-ink-muted)]">
              {qIdx + 1} / {questions.length}
            </span>
          </div>

          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{q.question}</p>

          <div className="grid gap-2">
            {shuffledOpts.map((opt, idx) => {
              const isPicked = picked === idx;
              let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
              if (picked !== null && opt.isCorrect) {
                cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
              }
              if (picked !== null && isPicked && !opt.isCorrect) {
                cls = 'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`escalier-opt-${idx}`}
                  disabled={picked !== null}
                  onClick={() => choose(idx)}
                  className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-[13px] font-bold leading-relaxed transition ${cls}`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="space-y-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">{q.explication}</p>
              <button
                type="button"
                data-testid="escalier-next-btn"
                onClick={nextQuestion}
                className="studio-cta-primary min-h-[44px] w-full text-xs sm:text-sm"
              >
                <span>{qIdx + 1 >= questions.length ? 'إظهار النتيجة والخطوة التالية' : 'السؤال التالي'}</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* الوقت 2: بعد إتمام اختبار 90 ثا — جسر منهجي واحد + الدرس الموالي / بطاقة الباك */}
      {stage === 'unlocked' && (
        <div data-testid="escalier-unlocked" className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-black text-[var(--studio-ink)]">
                أتممتَ التثبيت السريع ({score}/{questions.length}) ✓
              </p>
              <p className="text-xs font-medium text-[var(--studio-ink-muted)]">
                اختر خطوتك القادمة بهدوء:
              </p>
            </div>
          </div>

          {linkedDefi && (
            <button
              type="button"
              data-testid="escalier-methodo-bridge"
              onClick={() => {
                tapLight();
                setDefiActif(linkedDefi);
              }}
              className="studio-cta-primary flex min-h-[48px] w-full items-center justify-center gap-2 text-sm"
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>جرّب تطبيقًا منهجيًا على هذا الدرس (2 د) ←</span>
            </button>
          )}

          {estDerniereLecon && bacBoss && onOuvrirSujetBacCible ? (
            <button
              type="button"
              data-testid="escalier-boss-bac-btn"
              onClick={() => {
                tapLight();
                onOuvrirSujetBacCible(bacBoss.sujetId, bacBoss.exoNum);
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-4 py-3 text-sm font-black text-[var(--studio-ink)]"
            >
              <Award className="h-4 w-4 shrink-0 text-[var(--studio-brass)]" aria-hidden="true" />
              <span>جاهز لتمرين باك حقيقي على هذه الوحدة ←</span>
            </button>
          ) : nextLessonId && onLeconSuivante ? (
            <button
              type="button"
              data-testid="escalier-next-lesson-btn"
              onClick={() => {
                tapLight();
                onLeconSuivante(nextLessonId);
              }}
              className="studio-btn-quiet min-h-[46px] w-full text-sm font-extrabold"
            >
              الدرس الموالي ←
            </button>
          ) : null}
        </div>
      )}
    </section>
  );
}
