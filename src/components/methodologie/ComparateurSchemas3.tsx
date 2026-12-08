// مقارن الرسوم الثلاثة التفاعلي (الرسم الوظيفي · الرسم التفسيري · المخطط التحصيلي)
// + باني المخطط المزدوج للجزء III بمعاينة حيّة فورية تتشكّل أمام التلميذ أثناء التوزيع!

import { useState } from 'react';
import {
  QUIZ_SCHEMAS_3,
  TYPES_SCHEMAS_3,
  type TypeSchemaMethodo,
} from '../../data/methodologie/kitfiMethodo';
import {
  CAS_PLAN_DOUBLE_P3,
  evaluerPlanDouble,
} from '../../data/methodologie/kitfiVague1';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_FLEX = { direction: 'ltr' } as const;

function RatioLtr({ a, b, className = '' }: { a: number; b: number; className?: string }) {
  return (
    <span
      dir="ltr"
      style={LTR_FLEX}
      className={`tnum inline-flex flex-row items-center gap-1 ${className}`}
    >
      <span>{nb(a)}</span>
      <span>/</span>
      <span>{nb(b)}</span>
    </span>
  );
}

interface Props {
  schemasQuizReussis: string[];
  onQuizReussi: (id: string) => void;
  plansDoublesReussis?: string[];
  onPlanDoubleReussi?: (id: string) => void;
}

type ModeAtelier = 'comparateur' | 'planDouble';
type ChoixColonne = 'normal' | 'anormal' | 'ecarte';

function MiniSchemaSvg({ type }: { type: TypeSchemaMethodo['id'] }) {
  if (type === 'fonctionnel') {
    return (
      <svg viewBox="0 0 320 132" className="h-32 w-full rounded-xl border border-line bg-bg/70 p-2" role="img" aria-label="نموذج رسم تخطيطي وظيفي مرقّم">
        <path d="M22 20 Q92 20 92 66 Q92 112 22 112" fill="none" stroke="#225342" strokeWidth="3" />
        <path d="M138 18 L138 114" stroke="#225342" strokeWidth="3" strokeDasharray="6 4" />
        <circle cx="52" cy="54" r="11" fill="#e8b84b" opacity="0.9" />
        <circle cx="52" cy="80" r="11" fill="#e8b84b" opacity="0.9" />
        <path d="M68 66 L124 66" stroke="#c85a32" strokeWidth="2.5" />
        <rect x="130" y="54" width="16" height="24" rx="4" fill="#225342" />
        <path d="M154 66 L210 66" stroke="#225342" strokeWidth="2.5" />
        <circle cx="40" cy="28" r="10" fill="#225342" />
        <text x="40" y="32" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">1</text>
        <circle cx="104" cy="46" r="10" fill="#225342" />
        <text x="104" y="50" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">2</text>
        <circle cx="182" cy="46" r="10" fill="#225342" />
        <text x="182" y="50" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">3</text>
        <rect x="212" y="18" width="98" height="96" rx="8" fill="#fffef8" stroke="#dfe5d7" />
        <text x="261" y="36" textAnchor="middle" fill="#183d31" fontSize="9.5" fontWeight="bold">المفتاح (إلزامي)</text>
        <circle cx="295" cy="55" r="5" fill="#e8b84b" />
        <text x="284" y="59" textAnchor="start" fill="#5c7367" fontSize="9">حويصل مشبكي</text>
        <rect x="290" y="70" width="10" height="10" rx="2" fill="#225342" />
        <text x="284" y="79" textAnchor="start" fill="#5c7367" fontSize="9">قناة Na⁺</text>
        <text x="261" y="102" textAnchor="middle" fill="#225342" fontSize="9" fontWeight="bold">خطوات 1 ← 2 ← 3</text>
      </svg>
    );
  }
  if (type === 'interpretatif') {
    return (
      <svg viewBox="0 0 320 132" className="h-32 w-full rounded-xl border border-line bg-bg/70 p-2" role="img" aria-label="نموذج رسم تخطيطي تفسيري جزيئي">
        <path d="M35 30 H125 V52 L98 66 L125 80 V106 H35 Z" fill="#eaf3e5" stroke="#225342" strokeWidth="2.5" />
        <polygon points="108,66 142,48 142,84" fill="#e8b84b" stroke="#79531f" strokeWidth="2" />
        <text x="84" y="50" fill="#225342" fontSize="10" fontWeight="bold">COO⁻</text>
        <text x="82" y="92" fill="#c85a32" fontSize="10" fontWeight="bold">NH₃⁺</text>
        <line x1="104" y1="54" x2="118" y2="60" stroke="#225342" strokeWidth="2" strokeDasharray="3 2" />
        <line x1="104" y1="80" x2="118" y2="73" stroke="#c85a32" strokeWidth="2" strokeDasharray="3 2" />
        <text x="80" y="122" textAnchor="middle" fill="#183d31" fontSize="9.5" fontWeight="bold">تكامل بنيوي + روابط</text>
        <path d="M185 30 H275 V52 L248 66 L275 80 V106 H185 Z" fill="#f9f2e3" stroke="#b07d22" strokeWidth="2.5" />
        <rect x="244" y="54" width="38" height="24" rx="5" fill="#c85a32" opacity="0.88" />
        <text x="263" y="70" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">مثبّط</text>
        <text x="235" y="122" textAnchor="middle" fill="#79531f" fontSize="9.5" fontWeight="bold">شغل الموقع الفعّال</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 132" className="h-32 w-full rounded-xl border border-line bg-bg/70 p-2" role="img" aria-label="نموذج مخطط تحصيلي بإطارات وأسهم">
      <rect x="218" y="42" width="88" height="44" rx="10" fill="#eaf3e5" stroke="#225342" strokeWidth="2" />
      <text x="262" y="61" textAnchor="middle" fill="#183d31" fontSize="10" fontWeight="bold">دواء / مثبّط</text>
      <text x="262" y="75" textAnchor="middle" fill="#5c7367" fontSize="9">(عامل مسبّب)</text>

      <line x1="216" y1="64" x2="188" y2="64" stroke="#c85a32" strokeWidth="2.5" />
      <text x="202" y="56" textAnchor="middle" fill="#c85a32" fontSize="11" fontWeight="bold">⊥</text>

      <rect x="108" y="42" width="78" height="44" rx="10" fill="#fffef8" stroke="#b07d22" strokeWidth="2" />
      <text x="147" y="61" textAnchor="middle" fill="#183d31" fontSize="10" fontWeight="bold">ARN بوليميراز</text>
      <text x="147" y="75" textAnchor="middle" fill="#79531f" fontSize="9">توقف الاستنساخ</text>

      <line x1="106" y1="64" x2="82" y2="64" stroke="#225342" strokeWidth="2.5" />
      <polygon points="82,60 74,64 82,68" fill="#225342" />

      <rect x="12" y="42" width="62" height="44" rx="10" fill="#225342" />
      <text x="43" y="61" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="bold">توقف النمو</text>
      <text x="43" y="75" textAnchor="middle" fill="#d9f0c7" fontSize="8.5">(النتيجة)</text>

      <text x="160" y="114" textAnchor="middle" fill="#5c7367" fontSize="9.5" fontWeight="bold">
        إطارات نصّية + أسهم منطقية (دون رسوم تشريحية)
      </text>
    </svg>
  );
}

export default function ComparateurSchemas3({
  schemasQuizReussis,
  onQuizReussi,
  plansDoublesReussis = [],
  onPlanDoubleReussi,
}: Props) {
  const [mode, setMode] = useState<ModeAtelier>('planDouble');

  // حالة الوضع 1: مقارن الـ 3 رسوم
  const [actifId, setActifId] = useState<TypeSchemaMethodo['id']>('fonctionnel');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoix, setQuizChoix] = useState<TypeSchemaMethodo['id'] | null>(null);

  // حالة الوضع 2: باني المخطط المزدوج للجزء III (بمعاينة حيّة!)
  const [idxPlan, setIdxPlan] = useState(0);
  const [affectationsParCas, setAffectationsParCas] = useState<
    Record<string, Record<string, ChoixColonne>>
  >({});
  const [evalPlan, setEvalPlan] = useState<{ ok: boolean; message: string } | null>(null);
  const [modeLanguePlan, setModeLanguePlan] = useState<'papier' | 'darja'>('papier');

  const schemaActif =
    TYPES_SCHEMAS_3.find((s) => s.id === actifId) ?? TYPES_SCHEMAS_3[0];
  const quizItem = QUIZ_SCHEMAS_3[quizIndex];
  const quizJuste = quizChoix === quizItem.bonneReponse;

  const casPlan = CAS_PLAN_DOUBLE_P3[idxPlan];
  const affectations = affectationsParCas[casPlan.id] ?? {};

  // البطاقات المصنّفة حيًّا في كلّ عمود للمعاينة الفورية أثناء البناء
  const liveNormales = casPlan.boites
    .filter((b) => affectations[b.id] === 'normal')
    .sort((a, b) => (a.ordreDansColonne ?? 99) - (b.ordreDansColonne ?? 99));
  const liveAnormales = casPlan.boites
    .filter((b) => affectations[b.id] === 'anormal')
    .sort((a, b) => (a.ordreDansColonne ?? 99) - (b.ordreDansColonne ?? 99));
  const liveEcartees = casPlan.boites.filter((b) => affectations[b.id] === 'ecarte');

  function repondreQuiz(rep: TypeSchemaMethodo['id']) {
    if (quizChoix) return;
    setQuizChoix(rep);
    if (rep === quizItem.bonneReponse) {
      sonJuste();
      onQuizReussi(quizItem.id);
    } else {
      sonFaux();
    }
  }

  function changerCasPlan(i: number) {
    sonClic();
    setIdxPlan(i);
    setEvalPlan(null);
  }

  function affecterBoite(boiteId: string, col: ChoixColonne) {
    sonClic();
    setEvalPlan(null);
    setAffectationsParCas((prev) => ({
      ...prev,
      [casPlan.id]: {
        ...(prev[casPlan.id] ?? {}),
        [boiteId]: col,
      },
    }));
  }

  function verifierPlanDouble() {
    const res = evaluerPlanDouble(casPlan, affectations);
    setEvalPlan(res);
    if (res.ok) {
      sonJuste();
      onPlanDoubleReussi?.(casPlan.id);
    } else {
      sonFaux();
    }
  }

  return (
    <section
      className="space-y-5"
      aria-label="مقارن الرسوم الثلاثة وباني المخطط المزدوج للجزء الثالث"
      data-testid="comparateur-schemas-3"
    >
      {/* الترويسة ومبدّل الوضعين */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>منهجية التمثيل التخطيطي والجزء III</span>
          <RatioLtr
            a={schemasQuizReussis.length + plansDoublesReussis.length}
            b={QUIZ_SCHEMAS_3.length + CAS_PLAN_DOUBLE_P3.length}
            className="font-extrabold text-forest"
          />
        </div>

        <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
          باني المخطط المزدوج الحيّ (الجزء III) + مقارنة الـ 3 رسوم
        </h2>

        <div
          className="mt-3 grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="أوضاع ورشة الرسوم والمخططات"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'planDouble'}
            onClick={() => {
              sonClic();
              setMode('planDouble');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              mode === 'planDouble'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">1. باني المخطط المزدوج الحيّ</span>
            <span className="mt-0.5 flex justify-center">
              <RatioLtr
                a={plansDoublesReussis.length}
                b={CAS_PLAN_DOUBLE_P3.length}
                className={`text-[10.5px] font-bold ${
                  mode === 'planDouble' ? 'text-on-primary/85' : 'text-mute'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'comparateur'}
            onClick={() => {
              sonClic();
              setMode('comparateur');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              mode === 'comparateur'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">2. مقارنة الـ 3 رسوم + اختبار</span>
            <span className="mt-0.5 flex justify-center">
              <RatioLtr
                a={schemasQuizReussis.length}
                b={QUIZ_SCHEMAS_3.length}
                className={`text-[10.5px] font-bold ${
                  mode === 'comparateur' ? 'text-on-primary/85' : 'text-mute'
                }`}
              />
            </span>
          </button>
        </div>

        {/* تبويبات أنواع الرسوم في الوضع 2 */}
        {mode === 'comparateur' && (
          <div className="mt-3 grid grid-cols-3 gap-2" role="tablist" aria-label="أنواع الرسوم الثلاثة">
            {TYPES_SCHEMAS_3.map((s) => {
              const actif = s.id === actifId;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => {
                    sonClic();
                    setActifId(s.id);
                  }}
                  className={`min-h-[42px] rounded-xl border px-2 py-2 text-center text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-paper text-forest shadow-sm'
                      : 'border-line bg-paper/70 text-ink-soft hover:border-forest/40'
                  }`}
                >
                  {s.titre.replace('الرسم التخطيطي ', 'الرسم ')}
                </button>
              );
            })}
          </div>
        )}

        {/* اختيار حالات المخطط المزدوج في الوضع 1 */}
        {mode === 'planDouble' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="حالات المخطط المزدوج">
            {CAS_PLAN_DOUBLE_P3.map((c, i) => {
              const actif = i === idxPlan;
              const fait = plansDoublesReussis.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => changerCasPlan(i)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-paper text-forest shadow-sm'
                      : fait
                        ? 'border-forest/40 bg-sage-soft text-forest'
                        : 'border-line bg-paper/75 text-ink-soft hover:border-forest/40 hover:text-ink'
                  }`}
                >
                  {fait ? '✓ ' : ''}
                  {nb(i + 1)}. {c.uniteLabel.split('·')[1]?.trim() ?? c.titre}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* الوضع 1: باني المخطط التحصيلي المزدوج للجزء III + معاينة حيّة فورية */}
      {mode === 'planDouble' && (
        <article className="carte space-y-4 p-5 sm:p-6" data-testid="builder-plan-double-p3">
          <div>
            <p className="text-xs font-bold text-mute">
              {casPlan.uniteLabel} · {casPlan.sourceLivre.replace(/\s*\(?ص\s*[\d–—\-،و\s]+\)?/g, '').trim()}
            </p>
            <h3 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
              {casPlan.titre}
            </h3>
            <p className="mt-2 rounded-2xl border border-forest/25 bg-sage-soft/30 p-3 text-xs font-bold leading-relaxed text-ink sm:text-sm">
              التعليمة: «{casPlan.consigne}»
            </p>
          </div>

          {/* معاينة حيّة مدمجة وثابتة أثناء الفرز حتى يرى التلميذ بطاقاته تسقط فورًا دون تمرير صعودًا ونزولًا */}
          <div
            className="sticky top-[106px] z-10 max-h-[34vh] overflow-y-auto rounded-2xl border-2 border-ink/75 bg-paper/98 p-3 shadow-md backdrop-blur sm:p-4"
            data-testid="plan-double-live-canvas"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold text-mute">
              <span>لوح الرسم الحيّ للجزء III:</span>
              <span className="text-forest">
                تمّ التوزيع:{' '}
                <RatioLtr
                  a={Object.keys(affectations).length}
                  b={casPlan.boites.length}
                />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {/* عمود الحالة الطبيعية الحيّ */}
              <div className="rounded-xl border border-forest/35 bg-sage-soft/25 p-3">
                <h4 className="mb-2.5 rounded-lg bg-forest px-2.5 py-1.5 text-center text-xs font-black text-on-primary">
                  {casPlan.titreNormal}
                </h4>
                {liveNormales.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-forest/30 bg-paper/70 px-3 py-4 text-center text-[11px] font-bold text-mute">
                    اضغط «الحالة الطبيعية» على البطاقات أسفله لإسقاطها هنا ↓
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {liveNormales.map((b, idx) => (
                      <div key={b.id}>
                        <div className="rounded-xl border border-forest/35 bg-paper px-3 py-2 text-center text-xs font-bold leading-relaxed text-ink">
                          {b.texte}
                        </div>
                        {idx < liveNormales.length - 1 && (
                          <div className="my-1 flex flex-col items-center text-[11px] font-extrabold text-forest">
                            <span>↓ {b.lienFleche ?? ''}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* عمود حالة الخلل / الدواء الحيّ */}
              <div className="rounded-xl border border-clay/35 bg-clay/5 p-3">
                <h4 className="mb-2.5 rounded-lg bg-clay px-2.5 py-1.5 text-center text-xs font-black text-white">
                  {casPlan.titreAnormal}
                </h4>
                {liveAnormales.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-clay/30 bg-paper/70 px-3 py-4 text-center text-[11px] font-bold text-mute">
                    اضغط «حالة الخلل / الدواء» على البطاقات أسفله لإسقاطها هنا ↓
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {liveAnormales.map((b, idx) => (
                      <div key={b.id}>
                        <div
                          className={`rounded-xl border px-3 py-2 text-center text-xs font-bold leading-relaxed text-ink ${
                            b.estInhibition
                              ? 'border-clay bg-clay/10'
                              : 'border-line bg-paper'
                          }`}
                        >
                          {b.texte}
                        </div>
                        {idx < liveAnormales.length - 1 && (
                          <div className="my-1 flex flex-col items-center text-[11px] font-extrabold text-clay">
                            <span>
                              {b.estInhibition ? '⊥ ' : '↓ '}
                              {b.lienFleche ?? ''}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {liveEcartees.length > 0 && (
              <p className="mt-2.5 text-center text-[11px] font-bold text-mute">
                البطاقات المستبعدة خارج المخطّط ({nb(liveEcartees.length)}):{' '}
                {liveEcartees.map((e) => `«${e.texte.slice(0, 36)}…»`).join(' · ')}
              </p>
            )}

            {/* العنوان المؤطّر أسفل المخطط (+0.25ن) */}
            <div className="mt-3 rounded-xl border-2 border-forest/60 bg-bg/80 px-3.5 py-2 text-center text-xs font-black text-ink">
              {casPlan.titreCadreFinal}
            </div>
          </div>

          {/* بطاقات الفرز على العمودين أو الاستبعاد */}
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold text-forest">
              وزّع كلّ بطاقة على عمودها المناسب وشاهد مخطّطك يتشكّل في اللوح أعلاه:
            </p>

            {casPlan.boites.map((boite) => {
              const col = affectations[boite.id];
              return (
                <div
                  key={boite.id}
                  className="rounded-2xl border border-line bg-bg/60 p-3.5"
                >
                  <p className="text-xs font-bold leading-relaxed text-ink sm:text-sm">
                    {boite.texte}
                  </p>
                  <div
                    className="mt-2.5 grid grid-cols-3 gap-2"
                    role="group"
                    aria-label={`تصنيف البطاقة: ${boite.texte}`}
                  >
                    <button
                      type="button"
                      aria-pressed={col === 'normal'}
                      onClick={() => affecterBoite(boite.id, 'normal')}
                      className={`min-h-[40px] rounded-xl border px-2 text-xs font-extrabold transition ${
                        col === 'normal'
                          ? 'border-forest bg-forest text-on-primary'
                          : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                      }`}
                    >
                      الحالة الطبيعية
                    </button>
                    <button
                      type="button"
                      aria-pressed={col === 'anormal'}
                      onClick={() => affecterBoite(boite.id, 'anormal')}
                      className={`min-h-[40px] rounded-xl border px-2 text-xs font-extrabold transition ${
                        col === 'anormal'
                          ? 'border-honey-line bg-honey-soft text-honey-ink'
                          : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                      }`}
                    >
                      حالة الخلل / الدواء
                    </button>
                    <button
                      type="button"
                      aria-pressed={col === 'ecarte'}
                      onClick={() => affecterBoite(boite.id, 'ecarte')}
                      className={`min-h-[40px] rounded-xl border px-2 text-xs font-extrabold transition ${
                        col === 'ecarte'
                          ? 'border-clay bg-clay text-white'
                          : 'border-line bg-paper text-ink-soft hover:border-clay/50 hover:text-ink'
                      }`}
                    >
                      استبعاد دخيل ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={verifierPlanDouble}
              className="btn btn-primary min-h-[44px] w-full px-6 text-xs sm:w-auto sm:text-sm"
            >
              تحقّق من المخطّط المزدوج
            </button>
          </div>

          {evalPlan && !evalPlan.ok && (
            <div
              role="alert"
              className="rounded-2xl border border-clay/40 bg-clay/10 px-4 py-3 text-xs font-bold leading-relaxed text-clay"
            >
              ✕ {evalPlan.message}
            </div>
          )}

          {evalPlan?.ok && (
            <div className="space-y-4" data-testid="plan-double-paper-preview">
              <div
                role="status"
                className="rounded-2xl border border-forest/35 bg-sage-soft/50 px-4 py-3 text-xs font-black text-forest sm:text-sm"
              >
                ✓ {evalPlan.message}
              </div>

              {/* قاعدة الورقة ⇄ الدارجة */}
              <div className="rounded-2xl border border-line bg-bg/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-black text-forest">
                    {modeLanguePlan === 'papier'
                      ? 'طبّقها هكذا في ورقتك يوم الباك'
                      : 'السرّ بالدارجة السريعة'}
                  </p>
                  <div className="inline-flex rounded-xl border border-line bg-paper p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setModeLanguePlan('papier')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLanguePlan === 'papier'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      صيغة الورقة
                    </button>
                    <button
                      type="button"
                      onClick={() => setModeLanguePlan('darja')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLanguePlan === 'darja'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      بالدارجة
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                  {modeLanguePlan === 'papier' ? casPlan.reglePapier : casPlan.astuceDarja}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => changerCasPlan((idxPlan + 1) % CAS_PLAN_DOUBLE_P3.length)}
                  className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
                >
                  {idxPlan + 1 < CAS_PLAN_DOUBLE_P3.length
                    ? 'المخطّط المزدوج التالي ←'
                    : 'إعادة من المخطّط 1'}
                </button>
              </div>
            </div>
          )}
        </article>
      )}

      {/* الوضع 2: مقارن الـ 3 رسوم + الاختبار السريع */}
      {mode === 'comparateur' && (
        <>
          <article className="carte p-5">
            <div className="grid gap-5 md:grid-cols-2 md:items-center">
              <div>
                <h3 className="font-naskh text-lg font-black text-forest">{schemaActif.titre}</h3>
                <p className="mt-1 text-xs font-bold text-mute">{schemaActif.sousTitre}</p>

                <div className="mt-3 space-y-2 text-xs leading-relaxed">
                  <p>
                    <strong className="text-ink">متى يُستعمل؟ </strong>
                    <span className="font-semibold text-ink-soft">{schemaActif.quandUtiliser}</span>
                  </p>
                  <p>
                    <strong className="text-ink">ترقيم المراحل: </strong>
                    <span className="font-extrabold text-forest">{schemaActif.numerotation}</span>
                  </p>
                </div>
              </div>

              <MiniSchemaSvg type={schemaActif.id} />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-forest/25 bg-sage-soft/45 p-3.5">
                <h4 className="text-xs font-black text-forest">✓ شروط العلامة الكاملة:</h4>
                <ul className="mt-2 space-y-1.5 text-xs font-semibold leading-relaxed text-ink">
                  {schemaActif.reglesOr.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" aria-hidden="true" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div className="rounded-2xl border border-clay/30 bg-clay/8 p-3.5 text-xs leading-relaxed">
                  <h4 className="font-black text-clay">✕ الخطأ القاتل:</h4>
                  <p className="mt-1 font-semibold text-ink">{schemaActif.erreurFatale}</p>
                </div>
                <div className="rounded-2xl border border-line bg-bg/70 p-3.5 text-xs leading-relaxed">
                  <h4 className="font-black text-mute">مثال تعليمة بكالوريا:</h4>
                  <p className="mt-1 font-bold text-ink">«{schemaActif.exempleConsigne}»</p>
                </div>
              </div>
            </div>
          </article>

          <section className="carte border-honey-line bg-honey-soft/25 p-5" aria-label="اختبار اختيار نوع الرسم">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-naskh text-base font-extrabold text-ink">
                اختبار سريع: أيّ نوع رسم تطلبه هذه التعليمة؟
              </h3>
              <RatioLtr
                a={schemasQuizReussis.length}
                b={QUIZ_SCHEMAS_3.length}
                className="text-xs font-extrabold text-honey-ink"
              />
            </div>

            <p className="mt-3 rounded-xl border border-line bg-paper p-3.5 text-sm font-extrabold leading-relaxed text-ink">
              {quizItem.consigne}
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {TYPES_SCHEMAS_3.map((opt) => {
                const choisi = quizChoix === opt.id;
                const estBon = quizChoix && opt.id === quizItem.bonneReponse;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(quizChoix)}
                    onClick={() => repondreQuiz(opt.id)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      estBon
                        ? 'border-forest bg-forest text-on-primary'
                        : choisi && !quizJuste
                          ? 'border-clay bg-clay/15 text-clay'
                          : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    {opt.titre}
                  </button>
                );
              })}
            </div>

            {quizChoix && (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-line bg-paper p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <p className="min-w-0 flex-1 font-semibold leading-relaxed text-ink">
                  <strong className={quizJuste ? 'text-forest' : 'text-clay'}>
                    {quizJuste ? '✓ أحسنت! ' : '✕ راجع القاعدة: '}
                  </strong>
                  {quizItem.justification}
                </p>
                <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                  {!quizJuste && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setQuizChoix(null);
                      }}
                      className="btn btn-secondary min-h-[40px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      setQuizChoix(null);
                      setQuizIndex((i) => (i + 1) % QUIZ_SCHEMAS_3.length);
                    }}
                    className="btn btn-primary min-h-[40px] w-full px-4 text-xs sm:w-auto"
                  >
                    التعليمة التالية ←
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}
