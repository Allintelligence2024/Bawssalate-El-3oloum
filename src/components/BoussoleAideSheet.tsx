// مساعدة «البوصلة» بنقرة واحدة — شريحة مطوية افتراضيًّا تفتح ورقة سفلية نظيفة بـ 3 عناصر مختصرة فقط:
//   1) نوع المهمة (بسيطة أو مركّبة)
//   2) خطوات الإجابة المرتّبة (3 نقاط قصيرة كحدّ أقصى)
//   3) الفخّ الأوّل الواجب تجنّبه (سطر أحمر قصير)

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Compass, Lock, X } from 'lucide-react';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import { ScientificText } from './BdiLtr';
import { nb } from '../utils/dates';

export interface BoussoleAideData {
  verbeLabel?: string;
  typeTache: 'simple' | 'complexe';
  libelleTache: string;
  etapes: string[];
  piege: string;
}

export interface BoussoleAideSheetProps {
  /** نصّ التعليمة لاستخراج خطّة البوصلة تلقائيًّا */
  verbe?: string;
  texteConsigne?: string;
  /** أو تمرير بيانات مخصّصة جاهزة (مثل التمارين القصوى أو النصّ العلمي) */
  dataPersonnalisee?: BoussoleAideData;
  /** تسمية مخصّصة للشريحة (افتراضيًّا: كيفاش نجاوب على «الفعل»؟) */
  labelChip?: string;
  /** قفل المساعدة أثناء محاكاة الامتحان حتى ينهي التلميذ الامتحان */
  verrouille?: boolean;
  /** معرّف للاختبار الآلي */
  testId?: string;
}

export function construireDonneesBoussole(
  verbe: string,
  texteConsigne: string,
): BoussoleAideData {
  const guide = preparerBoussoleConsigne(verbe, texteConsigne);
  const verbeCourt = guide.verbesBadges[0] || verbe || '';
  return {
    verbeLabel: verbeCourt,
    typeTache: guide.typeTache,
    libelleTache: guide.typeTache === 'complexe' ? 'مهمة مركّبة' : 'مهمة بسيطة',
    etapes: guide.planFeuilleExamen.slice(0, 3),
    piege:
      guide.alerteCameleon ??
      guide.piegesAEviter[0] ??
      'تجنّب السرد الإنشائي العام دون دليل من الوثيقة.',
  };
}

export default function BoussoleAideSheet({
  verbe = '',
  texteConsigne = '',
  dataPersonnalisee,
  labelChip,
  verrouille = false,
  testId = 'boussole-aide',
}: BoussoleAideSheetProps) {
  const [ouvert, setOuvert] = useState(false);

  const data = useMemo<BoussoleAideData>(() => {
    if (dataPersonnalisee) {
      return {
        ...dataPersonnalisee,
        etapes: dataPersonnalisee.etapes.slice(0, 3),
      };
    }
    return construireDonneesBoussole(verbe, texteConsigne);
  }, [dataPersonnalisee, verbe, texteConsigne]);

  useEffect(() => {
    if (verrouille && ouvert) setOuvert(false);
  }, [verrouille, ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert]);

  const texteBouton =
    labelChip ??
    (data.verbeLabel ? `كيفاش نجاوب على «${data.verbeLabel}»؟` : 'كيفاش نجاوب؟');

  const sheet =
    ouvert && !verrouille ? (
      <div
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-label="كيفاش نجاوب؟"
        data-testid={`${testId}-sheet`}
        className="fixed inset-0 z-[var(--z-challenge)] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setOuvert(false);
        }}
      >
        <div className="w-full max-w-md rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex min-w-0 items-center gap-2">
              <Compass className="h-4.5 w-4.5 shrink-0 text-forest" aria-hidden="true" />
              <h2 className="font-naskh truncate text-base font-black text-ink">
                {data.verbeLabel ? `كيفاش نجاوب على «${data.verbeLabel}»؟` : 'كيفاش نجاوب؟'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOuvert(false)}
              data-testid={`${testId}-close`}
              aria-label="إغلاق المساعدة"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink-soft hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3.5 space-y-3.5">
            {/* 1. نوع المهمة */}
            <div className="flex items-center justify-between rounded-xl border border-line bg-cream/70 px-3 py-2">
              <span className="text-xs font-bold text-mute">نوع المهمة</span>
              <span
                className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                  data.typeTache === 'complexe'
                    ? 'bg-honey-soft text-honey-ink'
                    : 'bg-sage-soft text-forest-deep'
                }`}
              >
                {data.libelleTache}
              </span>
            </div>

            {/* 2. الخطوات المرتّبة (3 نقاط كحد أقصى) */}
            <div>
              <p className="text-xs font-extrabold text-forest">الخطوات بالترتيب</p>
              <ol className="mt-1.5 space-y-1.5 text-sm leading-relaxed text-ink">
                {data.etapes.map((etape, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px] font-black text-forest-deep">
                      {nb(idx + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <ScientificText text={etape} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 3. الفخّ الأوّل الواجب تجنّبه */}
            <div className="flex items-start gap-2 rounded-xl border border-clay/30 bg-clay-soft/60 px-3 py-2.5 text-xs font-bold leading-relaxed text-clay">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="min-w-0 flex-1">
                <ScientificText text={data.piege} />
              </p>
            </div>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <>
      <button
        type="button"
        disabled={verrouille}
        data-testid={`${testId}-chip`}
        onClick={() => {
          if (!verrouille) setOuvert(true);
        }}
        aria-expanded={ouvert}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
          verrouille
            ? 'cursor-not-allowed border-line bg-cream/60 text-mute opacity-75'
            : 'border-forest/25 bg-sage-soft/50 text-forest-deep hover:bg-sage-soft'
        }`}
      >
        {verrouille ? (
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Compass className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
        )}
        <span>{verrouille ? 'البوصلة مغلقة أثناء المحاكاة' : texteBouton}</span>
      </button>

      {sheet && typeof document !== 'undefined' && document.body
        ? createPortal(sheet, document.body)
        : sheet}
    </>
  );
}
