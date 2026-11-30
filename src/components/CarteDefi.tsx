// هدف الأسبوع (P3.2): مدمج وقابل للطيّ قبل الاختيار، يُقاس محلّيًا بلا مقارنة بأحد.

import type { Etat } from '../types';
import { avancementDefi, DEFIS, type TypeDefi } from '../utils/defis';
import { nb } from '../utils/dates';
import { IcoChevron } from './Icones';

interface Props {
  etat: Etat;
  onChoisir: (type: TypeDefi) => void;
}

export default function CarteDefi({ etat, onChoisir }: Props) {
  const av = avancementDefi(etat);
  if (!av) {
    return (
      <details className="carte group p-4">
        <summary className="flex min-h-[42px] cursor-pointer list-none items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="oeil">هدف الأسبوع · أنت تختار</p>
            <p className="mt-0.5 text-sm font-extrabold text-ink">
              اختر تحدّيًا واحدًا للانتظام هذا الأسبوع
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-forest">
            <span>اختر</span>
            <span className="block h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true">
              <IcoChevron />
            </span>
          </span>
        </summary>
        <p className="mt-2 border-t border-line pt-3 text-xs leading-relaxed text-mute">
          يكافئ الانتظام لا العلامة. لا يُبدَّل بعد الاختيار، ولا يُحتسب ضدّك إن لم يكتمل.
        </p>
        <div className="mt-3 grid gap-2">
          {DEFIS.map((d) => (
            <button
              key={d.type}
              type="button"
              onClick={() => onChoisir(d.type)}
              className="rounded-xl border border-line bg-bg/60 p-3 text-start transition-colors hover:border-forest hover:bg-sage-soft/50"
            >
              <p className="text-sm font-extrabold text-ink">{d.titre}</p>
              <p className="mt-0.5 text-xs text-mute">{d.detail}</p>
            </button>
          ))}
        </div>
      </details>
    );
  }

  const def = DEFIS.find((d) => d.type === av.defi.type)!;
  const pct = av.cible > 0 ? Math.min(100, Math.round((av.fait / av.cible) * 100)) : 0;

  return (
    <section className={`carte p-4 ${av.accompli ? 'border-forest/40 bg-sage-soft/40' : ''}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="oeil">هدف الأسبوع</p>
        {av.cible > 1 && (
          <span className="tnum text-xs font-extrabold text-forest">
            {nb(av.fait)} / {nb(av.cible)}
          </span>
        )}
      </div>
      <p className="font-naskh mt-1 text-base font-extrabold leading-snug text-ink">{def.titre}</p>
      {av.accompli ? (
        <p className="mt-1.5 text-xs font-extrabold text-forest">أُنجز هذا الأسبوع — الشارة محفوظة في «أنا».</p>
      ) : av.cible > 1 ? (
        <>
          <div className="jauge mt-2.5 h-2" aria-hidden="true">
            <div className="jauge__r" style={{ width: `${Math.max(av.fait > 0 ? 6 : 0, pct)}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-mute">
            {av.fait === 0 ? 'لم تبدأ بعد، والأسبوع طويل.' : 'الباقي يُنجز بجولة أو جولتين.'}
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-xs text-mute">{def.detail}</p>
      )}
    </section>
  );
}
