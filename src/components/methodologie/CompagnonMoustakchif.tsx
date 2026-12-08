// شريط «مرافق المستكشف الصامت» — هادئ، جادّ، ومباشر في سطر واحد دون إزعاج أو نوافذ منبثقة.
// يحترم مبدأين: (1) صامت عندما تصيب ولا يتدخّل إلا عند فخّ حقيقي أو قرار مفصلي،
// (2) التلميح عند الطلب عبر زر «اسأل المستكشف» مع مبدّل «توجيه / صامت».

import { useEffect, useState } from 'react';
import ExplorerMascotSvg from '../masari/ExplorerMascotSvg';
import {
  LIBELLES_ETAT_MOUSTAKCHIF,
  type EtatMoustakchif,
  type ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { sonClic } from '../../utils/son';

interface Props {
  etat: EtatMoustakchif;
  message: string;
  /** تلميح اختياري يظهر فقط إذا نقر التلميذ «اسأل المستكشف» */
  indice?: string;
  /** مصدر القاعدة أو اسم الأستاذ (نص هادئ بلا كبسولات) */
  source?: string;
  /** زر إجراء اختياري (مثلاً في مدخل المنهجية) */
  actionLabel?: string;
  onAction?: () => void;
  /** وضع الهدوء المشترك على مستوى منهجية البوصلة */
  mode?: ModeMoustakchif;
  onChangerMode?: (mode: ModeMoustakchif) => void;
  /** تصغير الشريط داخل الورشات المزدحمة */
  compact?: boolean;
  testId?: string;
}

const STYLES_ETAT: Record<
  EtatMoustakchif,
  { cadre: string; etiquette: string; icone: string }
> = {
  focus: {
    cadre: 'border-forest/25 bg-paper',
    etiquette: 'text-forest',
    icone: '◎',
  },
  trap: {
    cadre: 'border-clay/45 bg-clay/5',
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
  source,
  actionLabel,
  onAction,
  mode = 'guided',
  onChangerMode,
  compact = false,
  testId = 'compagnon-moustakchif',
}: Props) {
  const [indiceOuvert, setIndiceOuvert] = useState(false);

  const [alerteOuverteEnSilencieux, setAlerteOuverteEnSilencieux] = useState(false);

  // إغلاق التلميح وأي تنبيه مفتوح تلقائيًا عند تغيّر الخطوة أو الحالة
  useEffect(() => {
    setIndiceOuvert(false);
    setAlerteOuverteEnSilencieux(false);
  }, [message, etat]);

  const style = STYLES_ETAT[etat];
  // في الوضع الصامت: يُطوى الشريط دائمًا في سطر واحد مضغوط (وحتى تنبيه الفخّ يبقى شارة قابلة للنقر)
  const estReduit = mode === 'quiet' && !alerteOuverteEnSilencieux;

  if (estReduit) {
    const estAlerte = etat === 'trap' || etat === 'check';
    return (
      <aside
        dir="rtl"
        data-testid={testId}
        data-state={etat}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-xs ${
          estAlerte ? 'border-clay/40 bg-clay/8' : 'border-line bg-paper'
        }`}
        aria-label="المستكشف في الوضع الصامت"
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="h-7 w-7 shrink-0" aria-hidden="true">
            <ExplorerMascotSvg className="h-full w-full" />
          </div>
          {estAlerte ? (
            <button
              type="button"
              onClick={() => {
                sonClic();
                setAlerteOuverteEnSilencieux(true);
              }}
              className="truncate text-right font-extrabold text-clay underline-offset-2 hover:underline"
            >
              ! تنبيه فخّ ({LIBELLES_ETAT_MOUSTAKCHIF[etat]}) — انقر للعرض
            </button>
          ) : (
            <p className="truncate font-bold text-ink-soft">
              <span className="font-extrabold text-forest">المستكشف (صامت)</span>
              <span aria-hidden="true"> · </span>
              <span>التنبيهات مطويّة لتركيزك</span>
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {indice && (
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIndiceOuvert((v) => !v);
              }}
              aria-expanded={indiceOuvert}
              className="min-h-[32px] rounded-xl border border-line bg-bg px-2.5 text-[11px] font-extrabold text-forest transition hover:border-forest whitespace-nowrap"
            >
              {indiceOuvert ? 'إخفاء التلميح' : 'تلميح'}
            </button>
          )}
          {onChangerMode && (
            <button
              type="button"
              onClick={() => {
                sonClic();
                onChangerMode('guided');
              }}
              className="min-h-[32px] rounded-xl border border-line bg-paper px-2.5 text-[11px] font-bold text-ink-soft transition hover:border-forest hover:text-ink whitespace-nowrap"
            >
              تفعيل التوجيه
            </button>
          )}
        </div>

        {indiceOuvert && indice && (
          <p
            role="status"
            className="w-full border-t border-line pt-2 text-xs font-semibold leading-relaxed text-ink"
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
      className={`rounded-2xl border transition-colors duration-150 ${style.cadre} ${
        compact ? 'p-3 sm:p-3.5' : 'p-4 sm:p-4'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* شخصية المستكشف SVG الحيّة */}
        <div
          className={`shrink-0 ${compact ? 'h-11 w-11' : 'h-13 w-13 sm:h-14 sm:w-14'} ${
            etat === 'trap' ? 'scale-105' : ''
          } transition-transform duration-150`}
          aria-hidden="true"
        >
          <ExplorerMascotSvg className="h-full w-full drop-shadow-sm" />
        </div>

        <div className="min-w-0 flex-1">
          {/* سطر التعريف النظيف (بلا كبسولات مزدحمة) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold leading-tight">
              <span className={style.etiquette}>
                {style.icone} المستكشف · {LIBELLES_ETAT_MOUSTAKCHIF[etat]}
              </span>
              {source && (
                <>
                  <span aria-hidden="true" className="text-mute">
                    {' '}
                    ·{' '}
                  </span>
                  <span className="font-bold text-mute">{source}</span>
                </>
              )}
            </p>

            {/* أزرار هادئة في سطر واحد: اسأل المستكشف + مبدّل الهدوء */}
            <div className="flex shrink-0 items-center gap-1.5">
              {indice && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setIndiceOuvert((v) => !v);
                  }}
                  aria-expanded={indiceOuvert}
                  className="min-h-[32px] rounded-lg border border-line bg-bg/80 px-2.5 text-[11px] font-extrabold text-forest transition hover:border-forest whitespace-nowrap"
                >
                  {indiceOuvert ? 'إغلاق التلميح' : 'اسأل المستكشف'}
                </button>
              )}
              {onChangerMode && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    onChangerMode('quiet');
                  }}
                  aria-label="تفعيل وضع المستكشف الصامت"
                  className="min-h-[32px] rounded-lg border border-transparent px-2 text-[11px] font-bold text-mute transition hover:border-line hover:text-ink whitespace-nowrap"
                >
                  وضع صامت
                </button>
              )}
            </div>
          </div>

          {/* جملة واحدة حاسمة ومباشرة */}
          <p
            className={`mt-1 font-bold leading-relaxed text-ink ${
              compact ? 'text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            {message}
          </p>

          {/* التلميح الاختياري عند الطلب فقط */}
          {indiceOuvert && indice && (
            <div className="mt-2.5 border-t border-line pt-2 text-xs font-semibold leading-relaxed text-ink-soft">
              <span className="font-extrabold text-forest">تلميح خطوة واحدة: </span>
              {indice}
            </div>
          )}

          {/* إجراء رئيسي هادئ لا ينافس الزر الرئيسي للشاشة */}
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
        </div>
      </div>
    </aside>
  );
}
