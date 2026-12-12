// كراس الجيب المنهجي (القاعدة في 10 ثوانٍ)
// يُفتح بنقرة واحدة — يبرز الأفعال الـ 8 الأساسية التي تصنع 90% من نقطة الباك، والبقية خلف البحث أو زرّ التوسيع.

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { VERBES_ADAIYA_26, filtrerVerbes26 } from '../../data/methodologie/kitfiMethodo';
import { sonClic } from '../../utils/son';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  ongletInitial?: 'regles' | 'verbes';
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
    titre: '1. 4 خطوات التحليل (معيار الباك)',
    points: [
      'تعريف الوثيقة: نوعها + محور التراتيب بدلالة الفواصل + الشروط (+0.25ن).',
      'تفكيك المعطيات: تقسيم المجالات بالأرقام والوحدات دون أي «لأنّ».',
      'العلاقة البيانية: «كلّما زاد X زاد/تناقص Y» — ممنوع عبارة «هذا يدلّ على» داخل التحليل!',
      'الاستنتاج: إجابة مباشرة عن هدف السياق دون تكرار أرقام المنحنى.',
    ],
  },
  {
    titre: '2. مغلقة ≠ مفتوحة + أفعال تتغيّر حسب السياق',
    points: [
      'مغلقة (سمّ، استخرج، حدّد): إجراء أو إجراءات صريحة ومحدّدة مباشرة (بلا خطوات مخفية).',
      'مفتوحة (اشرح، بيّن، صادق، أثبت باستغلال وثيقة): استغلّ كلّ شكل ← استنتاجات ← تركيب.',
      'فخّ التكرار: إذا استُغلّت الوثيقة في التعليمة 1، فـ«اشرح/اقترح فرضية» بعدها مباشرة دون إعادة التحليل.',
    ],
  },
  {
    titre: '3. جدول الرسوم الـ 3 والمخطط المزدوج (الجزء III)',
    points: [
      'رسم وظيفي: تسلسل زمني بأرقام (1 ← 2 ← 3) + أسهم + مفتاح + عنوان.',
      'رسم تفسيري: بنية جزيئية وروابط وتكامل بنيوي (بلا ترقيم زمني إلزامي).',
      'مخطّط تحصيلي (الجزء III): إطارات نصّية + أسهم + عمودان (طبيعي | دواء/خلل) + إطار عام وعنوان مؤطّر.',
    ],
  },
  {
    titre: '4. عبارات ممنوعة ✕ ← صياغة وزارية ✓',
    points: [
      '✕ «المنحنى يصعد» ← ✓ «تتزايد قيمة [المتغيّر] من ... إلى ...».',
      '✕ «الإنزيم يموت» ← ✓ «تتكسّر الروابط الضعيفة فيفقد بنيته الفراغية بشكل غير عكوس».',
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
  const [onglet, setOnglet] = useState<'regles' | 'verbes'>(ongletInitial);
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
      className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="قاموس الأفعال المنهجي"
      data-testid="carnet-poche-methodo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-paper shadow-xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-line bg-sage-soft/40 px-5 py-3.5">
          <div>
            <p className="text-[11px] font-black text-forest">مرجع فوري دون مغادرة تمرينك</p>
            <h2 className="font-naskh text-base font-black text-ink sm:text-lg">
              قاموس الأفعال الأدائية
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق قاموس الأفعال"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-line bg-paper px-3 text-xs font-black text-ink transition hover:border-forest"
          >
            ✕ إغلاق
          </button>
        </header>

        <div className="grid grid-cols-2 gap-2 border-b border-line bg-bg/60 px-5 py-2.5">
          <button
            type="button"
            onClick={() => {
              sonClic();
              setOnglet('verbes');
            }}
            className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
              onglet === 'verbes'
                ? 'bg-forest text-on-primary shadow-sm'
                : 'bg-paper text-ink-soft hover:text-ink'
            }`}
          >
            الأفعال الـ 8 الأساسية
          </button>
          <button
            type="button"
            onClick={() => {
              sonClic();
              setOnglet('regles');
            }}
            className={`min-h-[40px] rounded-xl text-xs font-extrabold transition ${
              onglet === 'regles'
                ? 'bg-forest text-on-primary shadow-sm'
                : 'bg-paper text-ink-soft hover:text-ink'
            }`}
          >
            4 قواعد ذهبية
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {onglet === 'regles' ? (
            <div className="space-y-3.5">
              {REGLES_POCHE.map((bloc) => (
                <section
                  key={bloc.titre}
                  className="rounded-2xl border border-line bg-bg/55 p-4"
                >
                  <h3 className="font-naskh text-sm font-black text-forest">{bloc.titre}</h3>
                  <ul className="mt-2 space-y-1.5 text-xs font-semibold leading-relaxed text-ink">
                    {bloc.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-forest" aria-hidden="true">
                          •
                        </span>
                        <span>{pt}</span>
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
                className="min-h-[42px] w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm font-semibold text-ink placeholder:text-mute focus:border-forest focus:outline-none"
              />

              {!recherche.trim() && (
                <p className="text-[11px] font-bold text-mute">
                  الأفعال الـ 8 الأكثر ورودًا (تمثّل 90% من نقطة الباك):
                </p>
              )}

              <div className="space-y-2.5" data-testid="carnet-verbes-list">
                {verbesAffiches.map((v) => (
                  <div
                    key={v.id}
                    data-testid={`carnet-verbe-${v.id}`}
                    className="rounded-xl border border-line bg-bg/50 p-3 text-xs leading-relaxed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-naskh text-sm font-black text-forest">{v.verbe}</span>
                      <span className="text-[11px] font-bold text-mute">
                        {v.typeTache === 'complexe' ? 'مهمة مركّبة' : 'مهمة بسيطة'}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-ink">{v.roleExact}</p>
                    <p className="mt-1.5 rounded-lg bg-sage-soft/45 px-2.5 py-1.5 font-bold text-forest">
                      ✓ {v.formuleGarantie}
                    </p>
                  </div>
                ))}
                {verbesAffiches.length === 0 && (
                  <p className="py-6 text-center text-xs font-bold text-mute">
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
                  className="w-full rounded-xl border border-line bg-bg/60 px-3 py-2.5 text-xs font-extrabold text-ink transition hover:border-forest"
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
