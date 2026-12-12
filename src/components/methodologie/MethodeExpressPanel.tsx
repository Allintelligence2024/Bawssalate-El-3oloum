// واجهة «المنهجية السريعة» — 3 عناصر نظيفة (< 75 كلمة على الشاشة الأولى):
// 1. بطاقة بطل مدمجة (زرّ أخضر وحيد): صحّح ورقة زميلك · 90 ثا
// 2. صفّ أفقي سريع: تحليل أم تفسير؟ · 60 ثا
// 3. 5 قوالب إجابة مغلقة افتراضيًّا (صفّ واحد لكلّ قالب، تفتح لـ 3 خطوات + فخّ + قبل/بعد)
// + شريط سفلي هادئ: قاموس الأفعال + ورشات التعمّق (اختياري) في نافذة منفصلة.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { EtapeParcoursMethodo } from '../../data/methodologie/kitfiPro';
import {
  MOULES_BAC_5,
  type MouleBacId,
} from '../../data/methodologie/methodeExpress';
import { ICONES_STUDIO } from '../../data/studioAssets';
import { nb } from '../../utils/dates';
import { peutOuvrirVueMethodo } from '../../utils/passBac';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GuideMethodo60sModal from './GuideMethodo60sModal';

export interface AtelierOptionnelItem {
  id: string;
  piste: EtapeParcoursMethodo;
  titre: string;
  detail: string;
}

export const ATELIERS_OPTIONNELS_WEEKEND: readonly AtelierOptionnelItem[] = [
  {
    id: 'surligneur',
    piste: 'etape1',
    titre: 'المسطّر الذكي والمشكل',
    detail: 'استخراج المعطيات المفتاحية وصياغة المشكل العلمي بدقّة.',
  },
  {
    id: 'taches',
    piste: 'etape1',
    titre: 'إجابة مباشرة أم تحليل وربط؟',
    detail: 'تفكيك خطوات السؤال وتفادي نسيان نصف الإجابة.',
  },
  {
    id: 'verbes',
    piste: 'etape1',
    titre: 'ضبط الأفعال الأدائية',
    detail: 'التمييز الدقيق بين حلّل، فسّر، قارن، واستنتج على ورقة الباك.',
  },
  {
    id: 'radarDoc',
    piste: 'etape2',
    titre: 'رادار الوثيقة السريع',
    detail: 'قراءة أيّ جدول أو منحنى أو شكل تجريبي في ثلاث خطوات ثابتة.',
  },
  {
    id: 'briques',
    piste: 'etape2',
    titre: 'لبنات الجواب النموذجي',
    detail: 'تركيب فقرة استدلال علمي كاملة باللمس دون إطناب.',
  },
  {
    id: 'analyseProf',
    piste: 'etape2',
    titre: 'التحليل على المنحنى',
    detail: 'تحديد النقاط الحرجة وصياغة التحليل المقترن بالاستنتاج.',
  },
  {
    id: 'studioTexte',
    piste: 'etape3',
    titre: 'أستوديو النصّ العلمي',
    detail: 'بناء مقدّمة ومشكل وعرض متسلسل وخاتمة للتمرين الأوّل (5 ن).',
  },
  {
    id: 'redactionZeroPiege',
    piste: 'etape3',
    titre: 'محرّر الجملة الوزارية',
    detail: 'تصحيح الصياغات المرفوضة وتجنّب العبارات الفضفاضة.',
  },
  {
    id: 'schemas3',
    piste: 'etape3',
    titre: 'المخطّط والرسوم التفسيرية',
    detail: 'الفرق العملي بين المخطّط الوظيفي والرسم التخطيطي التفسيري.',
  },
  {
    id: 'rayonsX',
    piste: 'etape4',
    titre: 'قلم الأستاذ المصحّح (0.25 ن)',
    detail: 'تتبع مؤشّرات شبكة التصحيح الرسمية ونقاط التجزئة.',
  },
  {
    id: 'traducteur',
    piste: 'etape4',
    titre: 'مترجم المصطلح الوزاري',
    detail: 'تحويل العبارات العامّية إلى مصطلحات دقيقة مقبولة في الباك.',
  },
  {
    id: 'gestionTemps',
    piste: 'etape4',
    titre: 'توزيع وقت قاعة الامتحان',
    detail: 'ضبط إيقاع التمارين 5 ن · 7 ن · 8 ن بثقة وهدوء.',
  },
];

interface Props {
  passActif: boolean;
  onLancerDefi90s: () => void;
  onLancerAnalyse60s?: () => void;
  onOuvrirDictionnaire26: () => void;
  onOuvrirAtelierOptionnel: (cible: { piste: EtapeParcoursMethodo; vue: string }) => void;
}

export default function MethodeExpressPanel({
  passActif,
  onLancerDefi90s,
  onLancerAnalyse60s,
  onOuvrirDictionnaire26,
  onOuvrirAtelierOptionnel,
}: Props) {
  const [mouleOuvert, setMouleOuvert] = useState<MouleBacId | null>(null);
  const [extrasOuverts, setExtrasOuverts] = useState(false);
  const [guide60sOuvert, setGuide60sOuvert] = useState(false);

  useEffect(() => {
    if (!extrasOuverts) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExtrasOuverts(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [extrasOuverts]);

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      {/* 1. شوف مثال محلول — بطاقة الدخول للمبتدئين بوسم «ابدأ من هنا» */}
      <section
        data-testid="methodo-step1-walkthrough"
        aria-label="1. مثال محلول"
        className="studio-enter space-y-2"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <p className="font-naskh px-1 text-xs font-black text-[var(--studio-emerald)]">
          <BdiLtr>1.</BdiLtr> مثال محلول
        </p>

        <div
          data-testid="card-methodo-start-here"
          className="studio-hero p-4 sm:p-5"
        >
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <span className="studio-brass-tag inline-block px-2 py-0.5 text-[10.5px]">
                ابدأ من هنا
              </span>
              <h2 className="font-naskh text-base font-black leading-snug text-[#F3F6F4] sm:text-lg">
                افهم المنهجية في <BdiLtr>60</BdiLtr> ثانية (مثال محلول)
              </h2>
              <p className="text-xs font-medium leading-snug text-[#9BB3A8]">
                <BdiLtr>3</BdiLtr> شرائح بلا أسئلة · من <BdiLtr>0.50</BdiLtr> ن إلى العلامة الكاملة.
              </p>
            </div>

            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-emerald-200/12 bg-white/[0.04] p-2"
              aria-hidden="true"
            >
              <img
                src={ICONES_STUDIO.methodCompass}
                alt=""
                width={40}
                height={40}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="btn-open-guide-60s"
            onClick={() => {
              sonClic();
              setGuide60sOuvert(true);
            }}
            className="studio-cta-primary relative z-10 mt-3.5 w-full px-5 text-sm"
          >
            <span>شاهد المثال الآن</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      </section>

      {/* 2. جرّب باللمس — تحدّيان قصيران بدون كتابة */}
      <section
        data-testid="methodo-step2-practice"
        aria-label="2. جرّب باللمس"
        className="studio-enter space-y-2"
        style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
      >
        <p className="font-naskh px-1 text-xs font-black text-[var(--studio-emerald)]">
          <BdiLtr>2.</BdiLtr> جرّب باللمس
        </p>

        <div className="space-y-2">
          <button
            type="button"
            data-testid="btn-start-defi-90s"
            onClick={() => {
              sonClic();
              onLancerDefi90s();
            }}
            className="studio-card studio-card-interactive flex min-h-[54px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-right"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-1.5"
                aria-hidden="true"
              >
                <img
                  src={ICONES_STUDIO.examPaper}
                  alt=""
                  width={26}
                  height={26}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-naskh truncate text-sm font-black text-[var(--studio-ink)]">
                  صحّح ورقة زميلك · <BdiLtr>90</BdiLtr> ثا
                </p>
                <p className="truncate text-[11px] font-medium text-[var(--studio-ink-muted)]">
                  اكتشف بلمسة أين ضاعت <BdiLtr>0.50</BdiLtr> ن.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                <BdiLtr>3</BdiLtr> أوراق
              </span>
              <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </div>
          </button>

          {onLancerAnalyse60s && (
            <button
              type="button"
              data-testid="btn-start-analyse-60s"
              onClick={() => {
                sonClic();
                onLancerAnalyse60s();
              }}
              className="studio-card studio-card-interactive flex min-h-[54px] w-full items-center justify-between gap-3 border-[var(--studio-brass-border)] px-3.5 py-2.5 text-right"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-1.5"
                  aria-hidden="true"
                >
                  <img
                    src={ICONES_STUDIO.timer}
                    alt=""
                    width={26}
                    height={26}
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="font-naskh truncate text-sm font-black text-[var(--studio-ink)]">
                  تحليل أم تفسير؟ · <BdiLtr>60</BdiLtr> ثا
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                  <BdiLtr>4</BdiLtr> وثائق
                </span>
                <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
              </div>
            </button>
          )}
        </div>
      </section>

      {/* 3. القوالب السريعة — 5 قوالب إجابة مغلقة افتراضيًّا (<= سطرين عند الفتح) */}
      <section
        data-testid="methodo-5-moules"
        aria-label="3. القوالب السريعة"
        className="studio-enter space-y-2"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <h3 className="font-naskh px-1 text-xs font-black text-[var(--studio-emerald)]">
          <BdiLtr>3.</BdiLtr> القوالب السريعة · قوالب الإجابة (<BdiLtr>5</BdiLtr>)
        </h3>

        <div className="studio-card overflow-hidden" role="list">
          <div className="divide-y divide-[var(--studio-border)]">
            {MOULES_BAC_5.map((moule, idx) => {
              const ouvert = mouleOuvert === moule.id;
              return (
                <div key={moule.id} role="listitem">
                  <button
                    type="button"
                    data-testid={`moule-toggle-${moule.id}`}
                    aria-expanded={ouvert}
                    onClick={() => {
                      sonClic();
                      setMouleOuvert(ouvert ? null : moule.id);
                    }}
                    className="flex min-h-[50px] w-full items-center justify-between gap-2.5 px-3.5 py-2.5 text-right transition hover:bg-[var(--studio-surface-muted)]/60 active:scale-[0.995]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span
                        className={`tnum grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-black transition ${
                          ouvert
                            ? 'bg-[var(--studio-emerald)] text-white'
                            : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {nb(idx + 1)}
                      </span>
                      <span className="font-naskh min-w-0 truncate text-sm font-black text-[var(--studio-ink)]">
                        {moule.titre}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="studio-brass-tag tnum px-1.5 py-0.5 text-[10px]">
                        {moule.badge}
                      </span>
                      <span
                        className="studio-chevron text-[var(--studio-ink-muted)]"
                        data-open={ouvert ? 'true' : 'false'}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  {ouvert && (
                    <div
                      data-testid={`moule-body-${moule.id}`}
                      className="space-y-2 border-t border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/45 px-4 py-3 text-xs"
                    >
                      <p className="font-bold leading-relaxed text-[var(--studio-ink)]">
                        <span className="text-[var(--studio-emerald)]">✓ المطلوب: </span>
                        {moule.requisCourt}
                      </p>

                      <p className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-2.5 py-1.5 text-[11.5px] font-bold leading-snug text-rose-500 dark:text-rose-300">
                        ⚠️ تجنّب: {moule.piegeRouge}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* الشريط السفلي الهادئ: قاموس الأفعال + ورشات التعمّق (اختياري) في نافذة مستقلة */}
      <div
        className="studio-enter grid grid-cols-2 gap-2"
        style={{ '--studio-stagger': 3 } as React.CSSProperties}
      >
        <button
          type="button"
          data-testid="btn-carnet-poche-tadarobati"
          onClick={() => {
            sonClic();
            onOuvrirDictionnaire26();
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-xs"
        >
          <span className="truncate font-extrabold text-[var(--studio-ink)]">
            قاموس الأفعال
          </span>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>

        <button
          type="button"
          data-testid="btn-toggle-extra-workshops"
          aria-expanded={extrasOuverts}
          onClick={() => {
            sonClic();
            setExtrasOuverts(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-xs"
        >
          <span className="truncate font-extrabold text-[var(--studio-ink-muted)]">
            ورشات التعمّق (اختياري)
          </span>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </div>

      {/* ورقة «ورشات التعمّق (اختياري)» المنفصلة — خارج الشاشة الرئيسية بالكامل */}
      {extrasOuverts && (() => {
        const sheet = (
          <div
            className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ورشات التعمّق الاختيارية"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExtrasOuverts(false);
          }}
        >
          <div
            dir="rtl"
            data-testid="extra-workshops-drawer"
            className="studio-card flex max-h-[84dvh] w-full max-w-lg flex-col overflow-hidden rounded-b-none rounded-t-3xl sm:rounded-3xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[var(--studio-border)] px-4 py-3.5">
              <div>
                <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  ورشات التعمّق (اختياري)
                </h3>
                <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
                  <BdiLtr>{ATELIERS_OPTIONNELS_WEEKEND.length}</BdiLtr> ورشة إضافية لمن يريد تدريبًا مفصّلًا.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  setExtrasOuverts(false);
                }}
                aria-label="إغلاق ورشات التعمّق"
                className="studio-btn-quiet min-h-[36px] px-3 text-xs"
              >
                ✕
              </button>
            </header>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--studio-border)]" role="list">
              {ATELIERS_OPTIONNELS_WEEKEND.map((atelier) => {
                const verrouille = !peutOuvrirVueMethodo(atelier.id, passActif);
                return (
                  <button
                    key={atelier.id}
                    type="button"
                    role="listitem"
                    data-testid={`extra-workshop-${atelier.id}`}
                    onClick={() => {
                      setExtrasOuverts(false);
                      onOuvrirAtelierOptionnel({
                        piste: atelier.piste,
                        vue: atelier.id,
                      });
                    }}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-2.5 text-right transition hover:bg-[var(--studio-surface-muted)]/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-naskh truncate text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                        {atelier.titre}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--studio-ink-muted)]">
                        {atelier.detail}
                      </p>
                    </div>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--studio-surface-muted)]">
                      {verrouille ? (
                        <span className="studio-lock-glyph text-[var(--studio-brass)]" aria-label="Pass Bac" />
                      ) : (
                        <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        );
        return typeof document !== 'undefined' ? createPortal(sheet, document.body) : sheet;
      })()}

      {/* دليل المبتدئ السريع في 60 ثانية (3 شرائح بدون اختبار) */}
      <GuideMethodo60sModal
        ouvert={guide60sOuvert}
        onFermer={() => setGuide60sOuvert(false)}
        onLancerPratique={() => {
          if (onLancerAnalyse60s) onLancerAnalyse60s();
          else onLancerDefi90s();
        }}
      />
    </div>
  );
}
