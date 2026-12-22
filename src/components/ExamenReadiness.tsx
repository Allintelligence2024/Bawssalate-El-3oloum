// src/components/ExamenReadiness.tsx
// اختبار جاهزية الباك الاختياري (/20) — يجمع بين التعلّم الهادئ اليومي والدليل الحقيقي على التحسّن.
// التمرين 1 (5 ن: 1.5 معارف + 3.5 نص علمي محلي) · التمرين 2 (7 ن منهجية) · التمرين 3 (8 ن استدلال).

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { UNITES } from '../data/programme';
import { FIGURES_SUJETS, type Figure } from '../data/figuresSujets';
import type { Etat, ExamenReadinessRecord } from '../types';
import {
  calculerResultatReadiness,
  composerExamenReadiness,
  type QuestionReadinessQcm,
  type ResultatExamenReadiness,
  type SujetReadiness,
} from '../utils/readinessEngine';
import { formatChrono, nb } from '../utils/dates';
import { melange } from '../utils/melange';
import { sonApplaudissement, sonClic, sonJuste } from '../utils/son';
import { noterReponse } from '../utils/stats';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import { creerDonneesCarteFierteReadiness } from '../utils/cartePartage';
import FigureSujet from './FigureSujet';
import FocusShell from './FocusShell';
import SchemasUltimesSvg from './SchemasUltimesSvg';
import { BdiLtr, ScientificText } from './BdiLtr';

const FIGURE_PAR_CLE: Record<string, Figure> = Object.fromEntries(
  Object.values(FIGURES_SUJETS)
    .flat()
    .map((f) => [f.cle, f]),
);

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onEnregistrerResultat: (record: ExamenReadinessRecord) => void;
  onOuvrirMethodologie: () => void;
  onOuvrirBaniTexte: (uniteId?: string) => void;
  onAllerExercices?: (uniteId?: string) => void;
  onFermer: () => void;
}

type Phase = 'setup' | 'ex1' | 'ex2' | 'ex3' | 'bilan';
type PorteeReadiness = 'unite' | 'trimestre' | 'global';

function composerInitial(
  portee: PorteeReadiness,
  uniteId: string,
  seed: number,
  dejaVus: string[],
): { sujet: SujetReadiness; ordres: Record<string, number[]> } {
  const s = composerExamenReadiness(
    portee,
    portee === 'unite' ? uniteId : undefined,
    { seed, dejaVus },
  );
  const toutes: QuestionReadinessQcm[] = [
    ...s.questionsConnaissance,
    ...s.questionsMethodologie,
    ...s.questionsRaisonnement,
  ];
  const ordres: Record<string, number[]> = {};
  for (const q of toutes) {
    ordres[q.id] = melange(q.options.map((_, i) => i));
  }
  return { sujet: s, ordres };
}

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

function SparklineReadiness({ records }: { records: ExamenReadinessRecord[] }) {
  if (records.length < 2) return null;
  const w = 280;
  const h = 76;
  const padX = 16;
  const padY = 12;
  const pts = records.slice(-8);
  const stepX = pts.length > 1 ? (w - padX * 2) / (pts.length - 1) : 0;
  const coords = pts.map((r, i) => {
    const x = padX + i * stepX;
    const y = h - padY - (Math.max(0, Math.min(20, r.noteSur20)) / 20) * (h - padY * 2);
    return { x, y, note: r.noteSur20 };
  });
  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="mt-2 h-20 w-full max-w-[300px]"
      role="img"
      aria-label="منحنى تطوّر نقاط جاهزية الباك على 20"
    >
      <line
        x1={padX}
        y1={h - padY - (10 / 20) * (h - padY * 2)}
        x2={w - padX}
        y2={h - padY - (10 / 20) * (h - padY * 2)}
        stroke="var(--color-line)"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      <path
        d={d}
        fill="none"
        stroke="var(--color-forest)"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map((p, idx) => (
        <g key={idx}>
          <circle
            cx={p.x}
            cy={p.y}
            r={idx === coords.length - 1 ? 4.5 : 3.2}
            fill={idx === coords.length - 1 ? 'var(--color-honey)' : 'var(--color-forest)'}
            stroke="var(--color-paper)"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </svg>
  );
}

export default function ExamenReadiness({
  etat,
  uniteInitiale,
  onEnregistrerResultat,
  onOuvrirMethodologie,
  onOuvrirBaniTexte,
  onAllerExercices,
  onFermer,
}: Props) {
  const uniteParDefaut = uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u1';
  const historique = useMemo(() => etat.examensReadiness ?? [], [etat.examensReadiness]);

  const [portee, setPortee] = useState<PorteeReadiness>('unite');
  const [uniteChoisie, setUniteChoisie] = useState<string>(uniteParDefaut);
  const [chronoActif, setChronoActif] = useState<boolean>(true);
  const [secondes, setSecondes] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>('setup');
  const [initialisation] = useState(() =>
    composerInitial('unite', uniteParDefaut, historique.length * 7 + 2, []),
  );
  const [sujet, setSujet] = useState<SujetReadiness>(initialisation.sujet);
  const [ordresOptions, setOrdresOptions] = useState<Record<string, number[]>>(initialisation.ordres);
  const [reponsesQcm, setReponsesQcm] = useState<Record<string, number>>({});
  const [texteRedige, setTexteRedige] = useState<string>('');
  const [resultat, setResultat] = useState<ResultatExamenReadiness | null>(null);
  const [afficherCorrection, setAfficherCorrection] = useState<boolean>(false);
  const [alerteSoumission, setAlerteSoumission] = useState<string | null>(null);
  const [dejaVus, setDejaVus] = useState<string[]>([]);
  const [tentative, setTentative] = useState<number>(2);

  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [phase]);

  useEffect(() => {
    if (!chronoActif || phase === 'setup' || phase === 'bilan') return;
    const id = window.setInterval(() => setSecondes((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [chronoActif, phase]);

  function demarrer(nextPortee: PorteeReadiness = portee, nextUnite: string = uniteChoisie) {
    sonClic();
    const nextSeed = tentative + historique.length * 7 + 1;
    setTentative((t) => t + 1);
    const { sujet: s, ordres } = composerInitial(nextPortee, nextUnite, nextSeed, dejaVus);
    setPortee(nextPortee);
    setUniteChoisie(nextUnite);
    setSujet(s);
    setOrdresOptions(ordres);
    setReponsesQcm({});
    setTexteRedige('');
    setSecondes(0);
    setResultat(null);
    setAfficherCorrection(false);
    setPhase('ex1');
  }

  function choisirReponse(questionId: string, originalIdx: number) {
    sonClic();
    setReponsesQcm((prev) => ({ ...prev, [questionId]: originalIdx }));
  }

  function soumettreExamen() {
    if (!sujet) return;
    const toutesQcm = [
      ...sujet.questionsConnaissance,
      ...sujet.questionsMethodologie,
      ...sujet.questionsRaisonnement,
    ];
    const nbReponsesQcm = toutesQcm.filter((q) => reponsesQcm[q.id] !== undefined).length;
    const texteRempli = texteRedige.trim().length >= 20;
    if (nbReponsesQcm === 0 && !texteRempli) {
      setAlerteSoumission('أجب عن سؤال واحد على الأقل أو اكتب مسودة قصيرة قبل التسليم.');
      return;
    }
    setAlerteSoumission(null);
    const res = calculerResultatReadiness(
      sujet,
      reponsesQcm,
      texteRedige,
      new Date().toISOString(),
    );
    setResultat(res);
    setDejaVus((prev) =>
      Array.from(
        new Set([
          ...prev,
          ...sujet.questionsConnaissance.map((q) => q.id),
          ...sujet.questionsMethodologie.map((q) => q.id),
          ...sujet.questionsRaisonnement.map((q) => q.id),
        ]),
      ),
    );
    for (const q of toutesQcm) {
      if (reponsesQcm[q.id] !== undefined) {
        noterReponse('exercice', reponsesQcm[q.id] === q.correctIndex);
      }
    }
    onEnregistrerResultat(res.record);
    if (res.record.noteSur20 >= 12) sonApplaudissement();
    else sonJuste();
    setPhase('bilan');
  }

  function renderBlocQcm(liste: QuestionReadinessQcm[]) {
    return (
      <div className="space-y-3">
        {liste.map((q, idx) => {
          const ordre = ordresOptions[q.id] ?? q.options.map((_, i) => i);
          const choisie = reponsesQcm[q.id];
          const fig = q.figureCle ? FIGURE_PAR_CLE[q.figureCle] : undefined;
          return (
            <article key={q.id} className="carte p-4">
              <p className="text-xs font-extrabold text-forest">
                {nb(idx + 1)}. {q.tagAr}
              </p>
              {q.schemaId && (
                <div className="mt-2.5" data-testid="readiness-visual-doc">
                  <SchemasUltimesSvg id={q.schemaId} />
                </div>
              )}
              {!q.schemaId && fig && (
                <div className="mt-2.5" data-testid="readiness-visual-doc">
                  <FigureSujet figure={fig} />
                </div>
              )}
              <h3 className="font-naskh mt-2.5 text-base font-extrabold leading-snug text-ink">
                <ScientificText text={q.question} />
              </h3>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label={q.question}>
                {ordre.map((origIdx) => {
                  const actif = choisie === origIdx;
                  return (
                    <button
                      key={origIdx}
                      type="button"
                      role="radio"
                      aria-checked={actif}
                      onClick={() => choisirReponse(q.id, origIdx)}
                      className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-semibold leading-relaxed transition-all duration-150 active:scale-[0.99] ${
                        actif
                          ? 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep'
                          : 'border-line bg-paper text-ink hover:border-forest/40 hover:bg-sage-soft/15'
                      }`}
                    >
                      <ScientificText text={q.options[origIdx]} />
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  const etapeActuelle = phase === 'ex1' ? 1 : phase === 'ex2' ? 2 : 3;
  const enExamen = phase === 'ex1' || phase === 'ex2' || phase === 'ex3';
  const titreShell =
    phase === 'setup'
      ? 'اختبار الجاهزية على 20'
      : phase === 'bilan'
        ? 'نتيجة اختبار الجاهزية'
        : phase === 'ex1'
          ? 'التمرين 1 · 5 ن'
          : phase === 'ex2'
            ? 'التمرين 2 · 7 ن'
            : 'التمرين 3 · 8 ن';

  return (
    <FocusShell
      testId="examen-readiness"
      titre={titreShell}
      progression={enExamen ? { actuel: etapeActuelle, total: 3 } : undefined}
      onQuitter={onFermer}
      maxWidthClass="max-w-3xl"
      actionGauche={
        enExamen && chronoActif ? (
          <span className="tnum inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink-soft">
            <Clock className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <BdiLtr>{formatChrono(secondes)}</BdiLtr>
          </span>
        ) : undefined
      }
    >
      <div ref={conteneurRef} className="space-y-3 pb-6">
        {/* ═══════════════ بطاقة البداية المدمجة (فوق خط الطيّ 100% على 390x844) ═══════════════ */}
        {phase === 'setup' && (
          <section
            data-testid="readiness-start-card"
            className="carte space-y-4 p-4 sm:p-5"
          >
            <div>
              <h1 className="font-naskh text-xl font-black text-ink">
                اختبار الجاهزية على <BdiLtr>20</BdiLtr>
              </h1>
              <p className="mt-1 text-xs font-semibold text-mute">
                اختر النطاق وابدأ مباشرة على سلّم الباك الرسمي (<BdiLtr>5 · 7 · 8</BdiLtr>).
              </p>
            </div>

            {/* 3 شرائح نطاق مضغوطة */}
            <div
              className="grid grid-cols-3 gap-1.5"
              role="radiogroup"
              aria-label="نطاق اختبار الجاهزية"
            >
              {(
                [
                  ['unite', 'وحدتي الحالية'],
                  ['trimestre', 'الفصل الأول'],
                  ['global', 'شامل'],
                ] as const
              ).map(([id, label]) => {
                const actif = portee === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={actif}
                    data-testid={`readiness-scope-${id}`}
                    onClick={() => {
                      sonClic();
                      setPortee(id);
                    }}
                    className={`min-h-[42px] rounded-xl border px-2 text-xs font-extrabold transition-colors ${
                      actif
                        ? 'border-forest bg-forest text-paper'
                        : 'border-line bg-bg text-ink-soft hover:border-forest/40'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {portee === 'unite' && (
              <label className="block">
                <span className="sr-only">اختر الوحدة</span>
                <select
                  data-testid="readiness-unit-select"
                  aria-label="تغيير الوحدة"
                  value={uniteChoisie}
                  onChange={(e) => setUniteChoisie(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-line bg-bg px-3 text-xs font-extrabold text-ink focus:border-forest focus:outline-none"
                >
                  {UNITES.map((u) => (
                    <option key={u.id} value={u.id}>
                      الوحدة {nb(u.numero)} · {u.titre}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* مفتاح مؤقّت هادئ */}
            <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs font-extrabold text-ink">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-forest" aria-hidden="true" />
                <span>مؤقّت هادئ</span>
              </span>
              <input
                type="checkbox"
                checked={chronoActif}
                onChange={(e) => setChronoActif(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
            </label>

            <button
              type="button"
              data-testid="readiness-start-btn"
              onClick={() => demarrer(portee, uniteChoisie)}
              className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold"
            >
              ابدأ الاختبار ←
            </button>
          </section>
        )}

        {/* ═══════════════ التمرين 1 (5 نقاط) ═══════════════ */}
        {phase === 'ex1' && sujet && (
          <section key="ex1" className="question-enter space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="oeil">التمرين 1 من 3 · استرجاع المعارف والنص العلمي</p>
                <h2 className="font-naskh text-xl font-black text-ink">{sujet.labelPortee}</h2>
              </div>
              <span className="tnum text-xs font-extrabold text-honey-ink">5 نقاط</span>
            </div>

            {renderBlocQcm(sujet.questionsConnaissance)}

            {/* الفقرة العلمية المصغّرة (3.5 نقاط بتحليل محلي) */}
            <article className="carte border-forest/30 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-forest">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>النص العلمي المختصر (تحليل محلي 100%)</span>
                </span>
                <span className="tnum text-honey-ink">
                  <BdiLtr>3.5</BdiLtr> ن
                </span>
              </div>
              <h3 className="font-naskh mt-2 text-base font-extrabold text-ink">
                {sujet.miniTexte.titre}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {sujet.miniTexte.consigne}
              </p>
              <textarea
                data-testid="readiness-essay-input"
                value={texteRedige}
                onChange={(e) => setTexteRedige(e.target.value)}
                rows={6}
                dir="rtl"
                spellCheck={false}
                placeholder="اكتب مقدّمة قصيرة تنتهي بسؤال المشكل (؟)، ثمّ عرضًا يذكر الآلية بالكلمات المفتاحية والروابط السببية، واختم بـ «خلاصة: …»"
                className="mt-3 w-full rounded-xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-mute">
                نصيحة: لا تترك النص العلمي فارغًا — حتى 5 أسطر منظّمة بـ «طرح مشكل + كلمات مفتاحية + خلاصة» تمنحك +2.5 ن مضمونة.
              </p>
            </article>

            <button
              type="button"
              data-testid="readiness-next-ex2"
              onClick={() => {
                sonClic();
                setPhase('ex2');
              }}
              className="btn btn-primary min-h-[48px] w-full text-sm"
            >
              التالي: التمرين 2 (المنهجية والوثائق · 7 ن) ←
            </button>
          </section>
        )}

        {/* ═══════════════ التمرين 2 (7 نقاط) ═══════════════ */}
        {phase === 'ex2' && sujet && (
          <section key="ex2" className="question-enter space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="oeil">التمرين 2 من 3 · المنهجية واستغلال الوثائق</p>
                <h2 className="font-naskh text-xl font-black text-ink">
                  فكّ التعليمة وحماية النقاط على الورقة
                </h2>
              </div>
              <span className="tnum text-xs font-extrabold text-honey-ink">7 نقاط</span>
            </div>

            {renderBlocQcm(sujet.questionsMethodologie)}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPhase('ex1')}
                className="btn btn-secondary min-h-[48px] px-4 text-xs"
              >
                رجوع للتمرين 1
              </button>
              <button
                type="button"
                data-testid="readiness-next-ex3"
                onClick={() => {
                  sonClic();
                  setPhase('ex3');
                }}
                className="btn btn-primary min-h-[48px] flex-1 text-sm"
              >
                التالي: التمرين 3 (الاستدلال العلمي · 8 ن) ←
              </button>
            </div>
          </section>
        )}

        {/* ═══════════════ التمرين 3 (8 نقاط) ═══════════════ */}
        {phase === 'ex3' && sujet && (
          <section key="ex3" className="question-enter space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="oeil">التمرين 3 من 3 · الاستدلال العلمي وصيد الفخاخ</p>
                <h2 className="font-naskh text-xl font-black text-ink">
                  مسعى علمي وتفسير نتائج تجريبية
                </h2>
              </div>
              <span className="tnum text-xs font-extrabold text-honey-ink">8 نقاط</span>
            </div>

            {renderBlocQcm(sujet.questionsRaisonnement)}

            {alerteSoumission && (
              <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
                {alerteSoumission}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPhase('ex2')}
                className="btn btn-secondary min-h-[48px] px-4 text-xs"
              >
                رجوع للتمرين 2
              </button>
              <button
                type="button"
                data-testid="readiness-submit-btn"
                onClick={soumettreExamen}
                className="btn btn-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>احسب نقطتي التقديرية على 20 ←</span>
              </button>
            </div>
          </section>
        )}

        {/* ═══════════════ بطاقة النتيجة /20 ═══════════════ */}
        {phase === 'bilan' && resultat && sujet && (
          <section key="bilan" className="feedback-reveal space-y-4" data-testid="readiness-bilan">
            <div className="carte border-forest/35 bg-paper p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="oeil">نتيجة اختبار جاهزية الباك · {resultat.record.labelPortee}</p>
                  <h2 className="font-naskh mt-1 text-2xl font-black text-ink">
                    {resultat.record.noteSur20 >= 15
                      ? 'مستوى ممتاز — جاهز بقوّة للبكالوريا!'
                      : resultat.record.noteSur20 >= 11
                        ? 'تقدّم واضح — كسرت حاجز الضعف!'
                        : 'اكتشفت الآن بالضبط أين تضيع نقاطك!'}
                  </h2>
                  {chronoActif && (
                    <p className="mt-1 text-xs text-mute tnum">
                      الوقت المستغرق: {formatChrono(secondes)}
                    </p>
                  )}
                </div>
                <div className="rounded-2xl border border-forest/30 bg-sage-soft/50 px-5 py-3 text-center">
                  <span
                    dir="ltr"
                    style={LTR_ISOLATE}
                    className="font-naskh tnum block text-3xl font-black text-forest"
                  >
                    {resultat.record.noteSur20.toFixed(2)} / 20
                  </span>
                  <span className="text-[11px] font-bold text-mute">سلّم 5 · 7 · 8</span>
                </div>
              </div>

              {/* تفصيل الأجزاء الثلاثة */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-bg p-3">
                  <p className="text-[11px] font-bold text-mute">التمرين 1 · المعارف والنص</p>
                  <p dir="ltr" style={LTR_ISOLATE} className="tnum mt-1 text-lg font-black text-ink">
                    {resultat.record.details.connaissance.toFixed(2)} / 5
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    النص العلمي: {nb(resultat.rapportTexte.presents)}/{nb(resultat.rapportTexte.totalConcepts)} مفاهيم
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-3">
                  <p className="text-[11px] font-bold text-mute">التمرين 2 · المنهجية</p>
                  <p dir="ltr" style={LTR_ISOLATE} className="tnum mt-1 text-lg font-black text-ink">
                    {resultat.record.details.methodologie.toFixed(2)} / 7
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    {nb(resultat.bonnesMethodologie)} من {nb(sujet.questionsMethodologie.length)} صواب
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-3">
                  <p className="text-[11px] font-bold text-mute">التمرين 3 · الاستدلال</p>
                  <p dir="ltr" style={LTR_ISOLATE} className="tnum mt-1 text-lg font-black text-ink">
                    {resultat.record.details.redaction.toFixed(2)} / 8
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    {nb(resultat.bonnesRaisonnement)} من {nb(sujet.questionsRaisonnement.length)} صواب
                  </p>
                </div>
              </div>

              {/* أكبر سببين لتسرب النقاط + إصلاح بنقرة */}
              {resultat.record.faiblesses.length > 0 && (
                <div className="mt-4 rounded-xl border border-honey-line bg-honey-soft/50 p-4">
                  <p className="text-xs font-extrabold text-honey-ink">
                    أكبر سببين لتسرّب نقاطك في هذا الاختبار
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 ps-5 text-xs font-bold text-ink">
                    {resultat.record.faiblesses.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {resultat.record.faiblesses[0]?.includes('ضبط المعارف') && onAllerExercices ? (
                      <button
                        type="button"
                        onClick={() => {
                          onFermer();
                          onAllerExercices(sujet.uniteId);
                        }}
                        className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"
                      >
                        راجع معارف وتمارين الوحدة ←
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onFermer();
                          onOuvrirMethodologie();
                        }}
                        className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"
                      >
                        أصلح المنهجية في دقيقتين ←
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onFermer();
                        onOuvrirBaniTexte(sujet.uniteId);
                      }}
                      className="btn-mini min-h-[40px] text-xs font-extrabold text-forest"
                    >
                      تدرّب في باني النص العلمي ←
                    </button>
                  </div>
                </div>
              )}

              {/* منحنى قبل ← بعد */}
              {historique.length >= 2 && (
                <div className="mt-4 rounded-xl border border-line bg-bg p-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1.5 text-forest">
                      <Award className="h-4 w-4" aria-hidden="true" />
                      <span>مسارك الحقيقي (قبل ← بعد)</span>
                    </span>
                    <span className="tnum text-ink-soft">
                      أول محاولة {historique[0].noteSur20.toFixed(2)} ← اليوم {resultat.record.noteSur20.toFixed(2)}
                    </span>
                  </div>
                  <SparklineReadiness records={historique} />
                </div>
              )}

              <div className="mt-4">
                <BoutonPartagerCarte
                  donnees={creerDonneesCarteFierteReadiness({
                    noteSur20: resultat.record.noteSur20,
                    labelPortee: resultat.record.labelPortee,
                    connaissance: resultat.record.details.connaissance,
                    methodologie: resultat.record.details.methodologie,
                    redaction: resultat.record.details.redaction,
                    premiereNote: historique.length >= 2 ? historique[0].noteSur20 : null,
                  })}
                  nomFichier="bousala-readiness-20.png"
                />
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setAfficherCorrection((v) => !v)}
                  className="btn btn-secondary min-h-[44px] flex-1 text-xs"
                >
                  {afficherCorrection ? 'أخفِ التصحيح التفصيلي' : 'راجع أخطائي مع الشرح'}
                </button>
                <button
                  type="button"
                  onClick={() => demarrer(portee, uniteChoisie)}
                  className="btn btn-secondary min-h-[44px] flex-1 text-xs"
                >
                  اختبار جديد ↻
                </button>
                <button
                  type="button"
                  onClick={onFermer}
                  className="btn btn-primary min-h-[44px] flex-1 text-xs"
                >
                  إنهاء
                </button>
              </div>
            </div>

            {afficherCorrection && (
              <div className="carte feedback-reveal space-y-2.5 p-4">
                <h3 className="text-sm font-extrabold text-ink">مراجعة الأسئلة والشرح المنهجي</h3>
                {[
                  ...sujet.questionsConnaissance,
                  ...sujet.questionsMethodologie,
                  ...sujet.questionsRaisonnement,
                ].map((q, idx) => {
                  const ok = reponsesQcm[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-3 text-xs ${
                        ok ? 'border-forest/30 bg-sage-soft/25' : 'border-clay/35 bg-clay/8'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {ok ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-extrabold text-ink">
                            {nb(idx + 1)}. <ScientificText text={q.question} />
                          </p>
                          <p className="mt-1 font-bold text-forest">
                            الصواب: <ScientificText text={q.options[q.correctIndex]} />
                          </p>
                          <p className="mt-0.5 text-ink-soft">
                            <ScientificText text={q.explication} />
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </FocusShell>
  );
}
