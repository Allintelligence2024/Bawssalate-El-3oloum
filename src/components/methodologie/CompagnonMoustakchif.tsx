// شريط التوجيه الفوري داخل الورشات — مبدأ «صفر محاضرات قبل السؤال»:
// في حالة التركيز (focus): سطر واحد موجز جدًّا مع زر «؟ تلميح» عند الطلب فقط حتى يبدأ السؤال فوق الطيّ مباشرة.
// في حالات الخطأ أو النجاح (trap / check / approved): تنبيه واضح ومركز يظهر فورًا.

import { useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import {
  LIBELLES_ETAT_MOUSTAKCHIF,
  type EtatMoustakchif,
  type ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { sonClic } from '../../utils/son';

interface Props {
  etat: EtatMoustakchif;
  message: string;
  /** تلميح اختياري يظهر فقط إذا نقر التلميذ «؟ تلميح» */
  indice?: string;
  source?: string;
  actionLabel?: string;
  onAction?: () => void;
  mode?: ModeMoustakchif;
  onChangerMode?: (mode: ModeMoustakchif) => void;
  compact?: boolean;
  testId?: string;
}

const STYLES_ETAT: Record<
  EtatMoustakchif,
  { cadre: string; etiquette: string; icone: string }
> = {
  focus: {
    cadre: 'border-line bg-bg/60',
    etiquette: 'text-forest',
    icone: '◎',
  },
  trap: {
    cadre: 'border-clay/45 bg-clay/8',
    etiquette: 'text-clay',
    icone: '!',
  },
  check: {
    cadre: 'border-honey-line bg-honey-soft/45',
    etiquette: 'text-honey-ink',
    icone: '؟',
  },
  approved: {
    cadre: 'border-forest/40 bg-sage-soft/50',
    etiquette: 'text-forest',
    icone: '✓',
  },
};

export default function CompagnonMoustakchif({
  etat,
  message,
  indice,
  actionLabel,
  onAction,
  mode = 'guided',
  testId = 'compagnon-moustakchif',
}: Props) {
  const [indiceOuvert, setIndiceOuvert] = useState(false);

  useEffect(() => {
    setIndiceOuvert(false);
  }, [message, etat]);

  const style = STYLES_ETAT[etat];

  // في حالة التركيز العادية أو الوضع الصامت: سطر واحد مضغوط جدًّا بلا صندوق تعليمات ضخم
  if (etat === 'focus' || (mode === 'quiet' && etat !== 'trap')) {
    return (
      <aside
        dir="rtl"
        data-testid={testId}
        data-state={etat}
        className="rounded-xl border border-line/80 bg-paper px-3 py-2 text-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 flex-1 truncate font-bold text-ink-soft">
            <span className="ml-1 font-black text-forest" aria-hidden="true">
              •
            </span>
            {message}
          </p>
          {indice && (
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIndiceOuvert((v) => !v);
              }}
              aria-expanded={indiceOuvert}
              className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg border border-line bg-bg px-2 text-[11px] font-extrabold text-forest transition hover:border-forest whitespace-nowrap"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{indiceOuvert ? 'إخفاء' : 'تلميح'}</span>
            </button>
          )}
        </div>
        {indiceOuvert && indice && (
          <p
            role="status"
            className="mt-2 border-t border-line pt-2 text-xs font-semibold leading-relaxed text-ink"
          >
            {indice}
          </p>
        )}
      </aside>
    );
  }

  return (
    <aside
      dir="rtl"
      data-testid={testId}
      data-state={etat}
      role={etat === 'trap' ? 'alert' : 'status'}
      className={`rounded-2xl border p-3 transition-colors duration-150 ${style.cadre}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className={`text-[11px] font-black ${style.etiquette}`}>
            {style.icone} {LIBELLES_ETAT_MOUSTAKCHIF[etat]}
          </p>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink">{message}</p>
        </div>
        {indice && (
          <button
            type="button"
            onClick={() => {
              sonClic();
              setIndiceOuvert((v) => !v);
            }}
            aria-expanded={indiceOuvert}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-line bg-paper px-2 text-[11px] font-extrabold text-forest"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{indiceOuvert ? 'إخفاء' : 'تلميح'}</span>
          </button>
        )}
      </div>

      {indiceOuvert && indice && (
        <p className="mt-2 border-t border-line pt-2 text-xs font-semibold leading-relaxed text-ink-soft">
          {indice}
        </p>
      )}

      {actionLabel && onAction && (
        <div className="mt-2.5 flex justify-start">
          <button
            type="button"
            onClick={() => {
              sonClic();
              onAction();
            }}
            className="min-h-[36px] rounded-xl border border-forest/35 bg-sage-soft/75 px-3.5 text-xs font-extrabold text-forest transition hover:bg-sage-soft whitespace-nowrap"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </aside>
  );
}
