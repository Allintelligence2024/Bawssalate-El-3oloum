// كراس الجيب المنهجي — موحّد بنظام التصميم `studio-*` (وضع نهاري + ليلي).
// يبرز الأفعال الـ 8 الأساسية التي تصنع 90% من نقطة الباك، والـ 18 الأخرى خلف البحث أو زرّ التوسيع.

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { VERBES_ADAIYA_26, filtrerVerbes26 } from '../../data/methodologie/kitfiMethodo';
import { MOULES_BAC_5 } from '../../data/methodologie/methodeExpress';
import { sonClic } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

type OngletCarnet = 'regles' | 'verbes' | 'exemples';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  ongletInitial?: OngletCarnet;
}

/** الأفعال الأدائية الثمانية الأساسية التي تمثّل 90% من نقطة الباك. */
export const IDS_VERBES_ESSENTIELS_8 = [
  'v06', // حلّل
  'v12', // فسّر
  'v07', // قارن
  'v14', // استنتج
  'v17', // بيّن / وضّح
  'v16', // اشرح
  'v19', // اقترح فرضية
  'v20', // صادق على / تحقّق من
] as const;

const REGLES_POCHE = [
  {
    titre: '1. خطوات التحليل (معيار الباك)',
    points: [
      'تعريف الوثيقة: نوعها + محور التراتيب بدلالة الفواصل + الشروط (+0.25 ن).',
      'تفكيك المعطيات: تقسيم المجالات بالأرقام والوحدات دون أي «لأنّ».',
      'العلاقة البيانية: «كلّما زاد X زاد/تناقص Y» — ممنوع «هذا يدلّ على» داخل التحليل!',
      'الاستنتاج: إجابة مباشرة عن هدف السياق دون تكرار أرقام المنحنى.',
    ],
  },
  {
    titre: '2. العين ≠ المخّ ≠ المحامي',
    points: [
      'العين (حلّل، قارن، استخرج): ما تراه بالأرقام والوحدات بلا تفسير.',
      'المخّ (فسّر، علّل، اشرح بلا وثيقة): آلية علمية مباشرة من مكتسباتك.',
      'المحامي (باستغلال الوثيقة، بيّن، صادق): استغلّ كلّ شكل ← استنتاجات ← ربط وحكم.',
    ],
  },
  {
    titre: '3. الرسوم الـ 3 والمخطط التحصيلي',
    points: [
      'رسم وظيفي: تسلسل زمني بأرقام (1 ← 2 ← 3) + أسهم + مفتاح + عنوان.',
      'رسم تفسيري: بنية جزيئية وروابط وتكامل بنيوي.',
      'مخطّط تحصيلي: إطارات نصّية + أسهم + عمودان (طبيعي | دواء/خلل) + عنوان مؤطّر.',
    ],
  },
  {
    titre: '4. عبارات ممنوعة ✕ ← صياغة وزارية ✓',
    points: [
      '✕ «المنحنى يصعد» ← ✓ «تتزايد قيمة [المتغيّر] من ... إلى ...».',
      '✕ «الإنزيم يموت» ← ✓ «تتكسّر الروابط فتتخرّب بنيته الفراغية».',
      '✕ «ربما سبب المرض...» ← ✓ جملة سببية جازمة قابلة للاختبار دون «ربما».',
      '✕ «الجسم المضاد يقتل الميكروب» ← ✓ «يشكّل معقّدًا مناعيًا يُبطل مفعوله ويُسهّل بلعمته».',
    ],
  },
];

export default function CarnetPocheMethodo({
  ouvert,
  onFermer,
  ongletInitial = 'verbes',
}: Props) {
  useOverlayBackGuard(ouvert, onFermer);
  const [onglet, setOnglet] = useState<OngletCarnet>(ongletInitial);
  const [recherche, setRecherche] = useState('');
  const [voirTousLesVerbes, setVoirTousLesVerbes] = useState(false);

  const verbesEssentiels = useMemo(() => {
    const parId = new Map(VERBES_ADAIYA_26.map((v) => [v.id, v]));
    return IDS_VERBES_ESSENTIELS_8.map((id) => parId.get(id)).filter(
      (v): v is (typeof VERBES_ADAIYA_26)[number] => Boolean(v),
    );
  }, []);

  const verbesAffiches = useMemo(() => {
    const q = recherche.trim();
    if (q) return filtrerVerbes26('tous', q);
    if (voirTousLesVerbes) {
      const idsTop = new Set<string>(IDS_VERBES_ESSENTIELS_8);
      return [...verbesEssentiels, ...VERBES_ADAIYA_26.filter((v) => !idsTop.has(v.id))];
    }
    return verbesEssentiels;
  }, [recherche, verbesEssentiels, voirTousLesVerbes]);

  useEffect(() => {
    if (!ouvert) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const autresCount = VERBES_ADAIYA_26.length - verbesEssentiels.length;

  const modal = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="قاموس الأفعال الأدائية"
      data-testid="carnet-poche-methodo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3.5 sm:px-5">
          <div>
            <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
              مرجع فوري دون مغادرة تمرينك
            </p>
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)] sm:text-lg">
              قاموس الأفعال الأدائية (<BdiLtr>26</BdiLtr>)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق قاموس الأفعال"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div
          role="tablist"
          aria-label="أقسام كراس الجيب المنهجي"
          className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 sm:gap-2 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'verbes'}
            data-testid="carnet-tab-verbes"
            onClick={() => {
              sonClic();
              setOnglet('verbes');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'verbes'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            الأفعال الـ 8 الأساسية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'regles'}
            data-testid="carnet-tab-regles"
            onClick={() => {
              sonClic();
              setOnglet('regles');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'regles'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            4 قواعد ذهبية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'exemples'}
            data-testid="carnet-tab-exemples"
            onClick={() => {
              sonClic();
              setOnglet('exemples');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'exemples'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            قبل <BdiLtr>0.25</BdiLtr> ← بعد <BdiLtr>1/1</BdiLtr>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {onglet === 'exemples' ? (
            <div className="space-y-3" data-testid="carnet-exemples-list">
              {MOULES_BAC_5.map((m) => (
                <article
                  key={m.id}
                  data-testid={`carnet-exemple-${m.id}`}
                  className="studio-card space-y-2.5 p-3.5 text-xs leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                      {m.titre}
                    </h3>
                    <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                      <ScientificText text={m.sourceBac} />
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 py-2 text-[var(--studio-danger-ink)]">
                    <p className="text-[11px] font-black">
                      ✕ قبل (<BdiLtr>0.25/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-semibold">
                      <ScientificText text={m.avant025} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-[var(--studio-success-ink)]">
                    <p className="text-[11px] font-black">
                      ✓ بعد (<BdiLtr>1/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-bold">
                      <ScientificText text={m.apres100} />
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : onglet === 'regles' ? (
            <div className="space-y-3">
              {REGLES_POCHE.map((bloc) => (
                <section
                  key={bloc.titre}
                  className="studio-card p-4"
                >
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                    {bloc.titre}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
                    {bloc.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-[var(--studio-emerald)]" aria-hidden="true">
                          •
                        </span>
                        <span>
                          <ScientificText text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <label htmlFor="poche-verbe-search" className="sr-only">
                ابحث عن فعل أدائي
              </label>
              <input
                id="poche-verbe-search"
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="ابحث في كلّ الأفعال (26 فعلًا: سمّ، أثبت، مخطّط...)"
                className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm font-semibold text-[var(--studio-ink)] placeholder:text-[var(--studio-ink-muted)] focus:border-[var(--studio-emerald)] focus:outline-none"
              />

              {!recherche.trim() && (
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  الأفعال الـ 8 الأكثر ورودًا (تمثّل <BdiLtr>90%</BdiLtr> من نقطة الباك):
                </p>
              )}

              <div className="space-y-2.5" data-testid="carnet-verbes-list">
                {verbesAffiches.map((v) => (
                  <div
                    key={v.id}
                    data-testid={`carnet-verbe-${v.id}`}
                    className="studio-card p-3.5 text-xs leading-relaxed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                        {v.verbe}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                        {v.typeTache === 'complexe' ? 'مهمة مركّبة' : 'مهمة بسيطة'}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-[var(--studio-ink)]">
                      <ScientificText text={v.roleExact} />
                    </p>
                    <p className="mt-2 rounded-lg bg-[var(--studio-emerald-soft)] px-2.5 py-1.5 font-bold text-[var(--studio-emerald)]">
                      ✓ <ScientificText text={v.formuleGarantie} />
                    </p>
                  </div>
                ))}
                {verbesAffiches.length === 0 && (
                  <p className="py-6 text-center text-xs font-bold text-[var(--studio-ink-muted)]">
                    لا توجد نتيجة لـ «{recherche}» — جرّب كلمة أقصر.
                  </p>
                )}
              </div>

              {!recherche.trim() && autresCount > 0 && (
                <button
                  type="button"
                  data-testid="btn-toggle-all-verbes"
                  onClick={() => {
                    sonClic();
                    setVoirTousLesVerbes((v) => !v);
                  }}
                  className="studio-btn-quiet w-full min-h-[44px] px-3 text-xs"
                >
                  {voirTousLesVerbes
                    ? 'إخفاء الأفعال الإضافية'
                    : `عرض الـ ${autresCount} فعلًا الأخرى`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}
