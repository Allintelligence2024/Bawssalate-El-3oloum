// واجهة «المنهجية السريعة (90 ثانية)» — 3 كتل نظيفة، صفر عدّاد 0 / 140، صفر SVG:
// 1. بطاقة التحدّي الرئيسية (زرّ أخضر وحيد): صحّح ورقة زميلك (90 ثانية)
// 2. 5 قوالب إجابة جاهزة (تفتح بسلاسة في 30 ثا: 3 خطوات + سطر فخّ أحمر)
// 3. شريط سفلي هادئ: قاموس الأفعال (26 فعلًا) + ورشات إضافية (مطويّة للتعمّق)

import { useState } from 'react';
import { VERBES_ADAIYA_26 } from '../../data/methodologie/kitfiMethodo';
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
    titre: 'مهمة مغلقة أم مركّبة؟',
    detail: 'تفكيك خطوات التعليمة المفتوحة وتفادي نسيان نصف الإجابة.',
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
    detail: 'ضبط إيقاع 4 سا 30 د بين التمارين 5 ن · 7 ن · 8 ن.',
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

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      {/* 1. بطاقة الإجراء الرئيسية الوحيدة (1 زرّ أخضر): صحّح ورقة زميلك (90 ثانية) */}
      <section
        data-testid="methodo-express-hero"
        aria-label="تحدّي صحّح ورقة زميلك في 90 ثانية"
        className="studio-hero studio-enter p-5 sm:p-6"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-emerald-300/95">
                منعكس المصحّح · صفر كتابة
              </span>
              <span className="studio-brass-tag tnum px-2.5 py-0.5 text-[11px]">
                <BdiLtr>90</BdiLtr> ثانية · <BdiLtr>3</BdiLtr> أوراق
              </span>
            </div>

            <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-[#F3F6F4] sm:text-xl">
              صحّح ورقة زميلك (90 ثانية)
            </h2>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#9BB3A8] sm:text-sm">
              اقرأ إجابة تلميذ من 3 أسطر واكتشف بلمسة واحدة أين ضاعت{' '}
              <BdiLtr className="font-bold text-amber-200">0.50</BdiLtr> ن في تصحيح الباك.
            </p>
          </div>

          <div
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-emerald-200/12 bg-white/[0.04] p-2 sm:h-16 sm:w-16"
            aria-hidden="true"
          >
            <img
              src={ICONES_STUDIO.methodCompass}
              alt=""
              width={48}
              height={48}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <button
          type="button"
          data-testid="btn-start-defi-90s"
          onClick={() => {
            sonClic();
            onLancerDefi90s();
          }}
          className="studio-cta-primary relative z-10 mt-5 w-full px-5 text-sm"
        >
          <span>ابدأ تحدّي 90 ثانية</span>
          <span aria-hidden="true">←</span>
        </button>
      </section>

      {/* 1.ب التمرين السريع الثاني: تحليل أم تفسير؟ (60 ثانية · بلا كتابة) */}
      {onLancerAnalyse60s && (
        <button
          type="button"
          data-testid="btn-start-analyse-60s"
          onClick={() => {
            sonClic();
            onLancerAnalyse60s();
          }}
          className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3.5 border-[var(--studio-brass-border)] p-4 text-right"
          style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
        >
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-2"
            aria-hidden="true"
          >
            <img
              src={ICONES_STUDIO.timer}
              alt=""
              width={34}
              height={34}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-naskh text-[15px] font-black text-[var(--studio-ink)] sm:text-base">
                تحليل أم تفسير؟ (60 ثانية)
              </h3>
              <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                <BdiLtr>4</BdiLtr> وثائق · بلا كتابة
              </span>
            </div>
            <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              مقتطف منحنى أو جدول حقيقي + جملة واحدة: اختر بلمسة هل هي تحليل أم تفسير أم استنتاج.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      )}

      {/* 2. الكتلة الوسطى: 5 قوالب للإجابة في الباك (قراءة فورية في 30 ثانية + مثال قبل/بعد حقيقي) */}
      <section
        data-testid="methodo-5-moules"
        aria-label="5 قوالب للإجابة في الباك"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            5 قوالب للإجابة في الباك
          </h3>
          <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
            قراءة في 30 ثا · بأمثلة باك حقيقية
          </span>
        </div>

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
                    className="flex min-h-[62px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-[var(--studio-surface-muted)]/60 active:scale-[0.995]"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className={`tnum mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-black transition ${
                          ouvert
                            ? 'bg-[var(--studio-emerald)] text-white'
                            : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {nb(idx + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                            {moule.titre}
                          </span>
                          <span className="studio-brass-tag tnum px-1.5 py-0.5 text-[10px]">
                            {moule.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[var(--studio-ink-muted)]">
                          {moule.sousTitre}
                        </p>
                      </div>
                    </div>

                    <span
                      className="studio-chevron shrink-0 text-[var(--studio-ink-muted)]"
                      data-open={ouvert ? 'true' : 'false'}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    className="studio-accordion"
                    data-open={ouvert ? 'true' : 'false'}
                    aria-hidden={!ouvert}
                  >
                    <div className="studio-accordion-inner">
                      <div
                        data-testid={`moule-body-${moule.id}`}
                        className="space-y-2.5 border-t border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/45 px-4 py-3 text-xs"
                      >
                        <ul className="space-y-1.5 text-[var(--studio-ink)]">
                          {moule.etapes.map((etape, i) => (
                            <li key={i} className="flex items-start gap-2 leading-relaxed">
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--studio-emerald)]"
                                aria-hidden="true"
                              />
                              <span>{etape}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-2.5 py-1.5 text-[11.5px] font-bold leading-relaxed text-rose-500 dark:text-rose-300">
                          الفخّ: {moule.piegeRouge}
                        </p>

                        {/* مثال حقيقي من الباك: قبل (0.25/1) مقابل بعد (1/1) */}
                        <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
                          <p className="text-[10.5px] font-black text-[var(--studio-ink-muted)]">
                            مثال حقيقي ({moule.sourceBac}):
                          </p>
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-2">
                              <p className="tnum text-[10px] font-black text-rose-600 dark:text-rose-300">
                                قبل (<BdiLtr>0.25 / 1</BdiLtr>) ✕
                              </p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--studio-ink)]/90">
                                {moule.avant025}
                              </p>
                            </div>
                            <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/8 p-2">
                              <p className="tnum text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                                بعد (<BdiLtr>1 / 1</BdiLtr>) ✓
                              </p>
                              <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-[var(--studio-ink)]">
                                {moule.apres100}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. الشريط السفلي المضغوط (روابط ثانوية فقط — بلا عدّاد 0 / 140) */}
      <section
        aria-label="أدوات إضافية للمنهجية"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 3 } as React.CSSProperties}
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            data-testid="btn-carnet-poche-tadarobati"
            onClick={() => {
              sonClic();
              onOuvrirDictionnaire26();
            }}
            className="studio-btn-quiet min-h-[46px] justify-between px-4 text-xs"
          >
            <span className="font-extrabold text-[var(--studio-ink)]">
              قاموس الأفعال ({nb(VERBES_ADAIYA_26.length)} فعلًا)
            </span>
            <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="btn-toggle-extra-workshops"
            aria-expanded={extrasOuverts}
            onClick={() => {
              sonClic();
              setExtrasOuverts((v) => !v);
            }}
            className="studio-btn-quiet min-h-[46px] justify-between px-4 text-xs"
          >
            <span className="font-extrabold text-[var(--studio-ink-muted)]">
              ورشات إضافية (للتعمّق)
            </span>
            <span
              className="studio-chevron text-[var(--studio-ink-muted)]"
              data-open={extrasOuverts ? 'true' : 'false'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* الدرج المطوي للورشات التفصيلية السابقة (اختياري لعطلة نهاية الأسبوع) */}
        <div
          className="studio-accordion"
          data-open={extrasOuverts ? 'true' : 'false'}
          aria-hidden={!extrasOuverts}
        >
          <div className="studio-accordion-inner">
            <div
              data-testid="extra-workshops-drawer"
              className="studio-card mt-1 overflow-hidden"
              role="list"
            >
              <div className="divide-y divide-[var(--studio-border)]">
                {ATELIERS_OPTIONNELS_WEEKEND.map((atelier) => {
                  const verrouille = !peutOuvrirVueMethodo(atelier.id, passActif);
                  return (
                    <button
                      key={atelier.id}
                      type="button"
                      role="listitem"
                      data-testid={`extra-workshop-${atelier.id}`}
                      onClick={() =>
                        onOuvrirAtelierOptionnel({
                          piste: atelier.piste,
                          vue: atelier.id,
                        })
                      }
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
        </div>
      </section>
    </div>
  );
}
