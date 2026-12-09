// بطاقة «رادار تسرب النقاط» (Point-Leak Radar) — تظهر أعلى تبويب المنهجية
// تُحدّث حيًّا فور وقوع أي خطأ أو إصلاح في التمارين، وتقود التلميذ بزر واحد لإصلاح التسرب الأول في 3 دقائق.

import { useEffect, useState } from 'react';
import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  calculerRadarFuites,
  chargerRadarFuites,
  EVENT_RADAR_FUITES_MAJ,
  type BucketFuiteId,
  type DiagnosticRadarFuites,
  type MetaBucketFuite,
} from '../utils/radarFuites';
import { BdiLtr } from './BdiLtr';
import { nb } from '../utils/dates';

interface Props {
  onReparerFuite: (cible: MetaBucketFuite) => void;
  onLancerSession3Min?: () => void;
  compact?: boolean;
}

export default function CarteRadarFuites({
  onReparerFuite,
  onLancerSession3Min,
  compact = false,
}: Props) {
  const [diag, setDiag] = useState<DiagnosticRadarFuites>(() =>
    calculerRadarFuites(chargerRadarFuites()),
  );

  useEffect(() => {
    const rafraichir = () => {
      setDiag(calculerRadarFuites(chargerRadarFuites()));
    };
    window.addEventListener(EVENT_RADAR_FUITES_MAJ, rafraichir);
    window.addEventListener('storage', rafraichir);
    return () => {
      window.removeEventListener(EVENT_RADAR_FUITES_MAJ, rafraichir);
      window.removeEventListener('storage', rafraichir);
    };
  }, []);

  if (diag.estDebutant) {
    return (
      <section
        data-testid="carte-radar-fuites"
        data-radar-state="starter"
        aria-label="رادار تسرب النقاط"
        className="carte border-forest/30 bg-sage-soft/30 p-4 sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>رادار تسرب النقاط · 6 مؤشّرات وزارية</span>
            </p>
            <h2 className="font-naskh mt-1.5 text-lg font-black leading-snug text-ink">
              اكتشف أين تتسرّب نقاطك في ورقة الباك
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {diag.messageRadar}
            </p>
          </div>
          <div className="shrink-0 text-left">
            <span className="block text-[11px] font-bold text-mute">التسرب المسجّل</span>
            <span className="tnum font-naskh text-lg font-black text-forest">
              <BdiLtr>0.00</BdiLtr> ن
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="btn-radar-cta"
            onClick={() =>
              onLancerSession3Min ? onLancerSession3Min() : onReparerFuite(diag.ciblePrincipale)
            }
            className="btn btn-primary min-h-[44px] flex-1 gap-1.5 px-4 text-xs font-extrabold sm:text-sm"
          >
            <span>ابدأ فحص التسرب الآن — 3 دقائق</span>
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  const perteStr = diag.perteEstimeeSur20.toFixed(2);
  const top1 = diag.topFuites[0];
  const top2 = diag.topFuites[1];

  const handleCliquer = (bucketId?: BucketFuiteId) => {
    const cible =
      (bucketId
        ? diag.toutesLesFuites.find((f) => f.meta.id === bucketId)?.meta
        : undefined) ?? diag.ciblePrincipale;
    onReparerFuite(cible);
  };

  return (
    <section
      data-testid="carte-radar-fuites"
      data-radar-state="active"
      aria-label="رادار تسرب النقاط"
      className="carte border-honey-line bg-honey-soft/45 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-honey-ink">
            <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>رادار نقاطك · تحليل حيّ لأخطائك</span>
          </p>
          <h2 className="font-naskh mt-1.5 text-base font-black leading-snug text-ink sm:text-lg">
            أنت تخسر تقريبًا{' '}
            <span className="text-clay">
              <BdiLtr>{perteStr}</BdiLtr> ن
            </span>{' '}
            في كل موضوع بسبب «{top1.meta.titre}»
            {top2 ? ` و «${top2.meta.titre}»` : ''}.
          </h2>
        </div>

        <div className="shrink-0 rounded-2xl border border-honey-line bg-paper px-3 py-2 text-center">
          <span className="block text-[10.5px] font-bold text-mute">تسرب تقديري</span>
          <span className="tnum font-naskh text-lg font-black text-clay" data-testid="radar-perte-val">
            <BdiLtr>-{perteStr}</BdiLtr> ن
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-3 grid gap-2 border-t border-honey-line/60 pt-3 sm:grid-cols-2">
          {diag.topFuites.map((f, idx) => (
            <button
              key={f.meta.id}
              type="button"
              onClick={() => handleCliquer(f.meta.id)}
              className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-right transition-colors hover:border-forest"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-mute">
                  التسرب {nb(idx + 1)} ·{' '}
                  {f.occurrences === 1
                    ? 'مرة واحدة'
                    : f.occurrences === 2
                      ? 'مرّتين'
                      : `${nb(f.occurrences)} مرّات`}
                </p>
                <p className="truncate text-xs font-extrabold text-ink">{f.meta.titre}</p>
              </div>
              <span className="tnum shrink-0 text-xs font-black text-clay">
                <BdiLtr>-{f.perteEstimee.toFixed(2)}</BdiLtr> ن
              </span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        data-testid="btn-radar-cta"
        onClick={() => handleCliquer(top1.meta.id)}
        className="btn btn-primary mt-3.5 min-h-[46px] w-full gap-1.5 px-4 text-xs font-extrabold sm:text-sm"
      >
        <span>أصلح التسرب الأول الآن — 3 دقائق</span>
        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </section>
  );
}
