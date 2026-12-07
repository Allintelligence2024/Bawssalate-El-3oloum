// src/components/GuideVerbesRapide.tsx
// درج/نافذة مرجعية سريعة بنقرة واحدة للأفعال الإجرائية الأساسية في بكالوريا علوم تجريبية (ONEC)
// تُفتح داخل «باني النص العلمي» و«مواضيع البكالوريا» دون مغادرة شاشة الكتابة أو ضياع المسوّدة.

import { useEffect, useState } from 'react';
import { BookMarked, X } from 'lucide-react';
import { sonClic } from '../utils/son';

interface VerbeGuide {
  verbe: string;
  but: string;
  structure: string;
  piege: string;
}

const VERBES_ONEC: VerbeGuide[] = [
  {
    verbe: 'حلّل',
    but: 'قراءة منظّمة لمعطيات الوثيقة فقط (بلا تفسير).',
    structure: 'التعريف بالوثيقة + تقسيم إلى مجالات بالقيم والوحدات + مقارنة بالشاهد + استنتاج مختصر.',
    piege: 'تجنّب كتابة «لأنّ» أو شرح الآلية الداخلية داخل التحليل نفسه.',
  },
  {
    verbe: 'قارن',
    but: 'إبراز أوجه التشابه وأوجه الاختلاف بين شرطين أو منحنيين.',
    structure: 'أوجه التشابه أوّلًا + أوجه الاختلاف بقيم دقيقة (بينما / عكس) + استنتاج حول أثر العامل.',
    piege: 'لا تصف كل منحنى وحده دون الربط بينهما بعبارات مقارنة.',
  },
  {
    verbe: 'فسّر',
    but: 'الإجابة عن «لماذا؟» و«كيف؟» بربط النتيجة بالآلية العلمية الدقيقة.',
    structure: 'الظاهرة الملاحَظة + رابط سببي (لأنّ / يرجع ذلك إلى / بفضل) + الآلية الجزيئية أو الخلوية.',
    piege: 'لا تكتفِ بإعادة صياغة الملاحظة؛ اذكر السبب العلمي الحقيقي.',
  },
  {
    verbe: 'استنتج',
    but: 'استخراج معلومة علمية جديدة ومباشرة من نتائج الوثيقة.',
    structure: 'جملة دقيقة وقصيرة ومباشرة («ومنه نستنتج أنّ…») تجيب عن هدف التجربة.',
    piege: 'لا تعد سرد الأرقام ولا تخرج عن حدود ما أثبتته الوثيقة.',
  },
  {
    verbe: 'استدلّ / بيّن / وضّح',
    but: 'بناء برهان منطقي يربط عدة وثائق لإثبات فكرة أو حلّ مشكل.',
    structure: 'استغلال الوثيقة 1 ← استنتاج 1 + استغلال الوثيقة 2 ← استنتاج 2 ← ربط تركيبي يُثبت المطلوب.',
    piege: 'تجنّب القفز للنتيجة مباشرة قبل استخراج الأدلة من كل وثيقة.',
  },
  {
    verbe: 'اقترح فرضية',
    but: 'تقديم تفسير مؤقّت واحتمالي قابل للاختبار التجريبي.',
    structure: 'صيغة احتمالية واضحة («ربّما… / قد يعود ذلك إلى…») منسجمة مع معطيات السند.',
    piege: 'لا تكتبها بصيغة الجزم القطعي، ولا تقترح فرضية تناقض معطيات الوثيقة.',
  },
];

interface Props {
  compact?: boolean;
}

export default function GuideVerbesRapide({ compact = false }: Props) {
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    if (!ouvert) return;
    const auClavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
    };
    window.addEventListener('keydown', auClavier);
    return () => window.removeEventListener('keydown', auClavier);
  }, [ouvert]);

  return (
    <>
      <button
        type="button"
        data-testid="btn-guide-verbes"
        onClick={() => {
          sonClic();
          setOuvert(true);
        }}
        className={
          compact
            ? 'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-honey-line bg-honey-soft/55 px-2.5 text-[11px] font-extrabold text-honey-ink transition-colors hover:bg-honey-soft'
            : 'btn-mini min-h-[44px] border-honey-line bg-honey-soft/45 px-3 text-xs font-extrabold text-honey-ink hover:bg-honey-soft'
        }
      >
        <BookMarked className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>دليل الأفعال</span>
      </button>

      {ouvert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="دليل الأفعال الإجرائية في بكالوريا العلوم"
          data-testid="drawer-guide-verbes"
          dir="rtl"
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOuvert(false);
          }}
        >
          <div className="max-h-[86dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-line bg-paper p-5 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
              <div>
                <p className="text-[11px] font-extrabold text-forest">مرجع سريع أثناء التحرير · ONEC</p>
                <h2 className="font-naskh mt-0.5 text-lg font-black text-ink">
                  دليل الأفعال الإجرائية الستّة
                </h2>
              </div>
              <button
                type="button"
                data-testid="btn-close-guide-verbes"
                onClick={() => setOuvert(false)}
                aria-label="إغلاق دليل الأفعال"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-cream text-ink-soft transition-colors hover:border-forest hover:text-forest"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {VERBES_ONEC.map((item) => (
                <article
                  key={item.verbe}
                  className="rounded-2xl border border-line bg-cream/60 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-naskh text-base font-black text-forest-deep">
                      {item.verbe}
                    </h3>
                    <span className="font-bold text-ink-soft">{item.but}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-ink">
                    <span className="font-extrabold text-forest">الهيكل المطلوب: </span>
                    {item.structure}
                  </p>
                  <p className="mt-1 leading-relaxed text-clay">
                    <span className="font-extrabold">فخّ شائع: </span>
                    {item.piege}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
