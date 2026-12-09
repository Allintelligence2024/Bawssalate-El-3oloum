// الورشة 1: فكّ التعليمة — تدريب سريع للتمييز بين الأفعال العلمية المتقاربة
import { useMemo, useState } from 'react';
import { CONTRASTES_RAPIDES, DEFIS_VERBES } from '../../data/methodologie/laboReponse';
import { melangerOptionsDeterministe } from '../../data/methodologie/laboReponseLogique';
import { VERBES_ADAIYA_26 } from '../../data/methodologie/kitfiMethodo';
import { normaliserArabe } from '../../data/methodologie/analyseProf';
import { nb } from '../../utils/dates';
import { sonFaux, sonJuste } from '../../utils/son';
import {
  classerErreurEnBucket,
  enregistrerFuite,
  enregistrerReparationFuite,
} from '../../utils/radarFuites';
import { BdiLtr } from '../BdiLtr';

interface Props {
  verbesReussis: readonly string[];
  onVerbeReussi: (id: string, sansErreur: boolean) => void;
  onRetourHub: () => void;
  onAllerDocuments: () => void;
}

export default function AtelierVerbes({
  verbesReussis,
  onVerbeReussi,
  onRetourHub,
  onAllerDocuments,
}: Props) {
  const [index, setIndex] = useState(0);
  const [afficheGuide, setAfficheGuide] = useState(false);
  const [erreurTexte, setErreurTexte] = useState<string | null>(null);
  const [fautesActuelles, setFautesActuelles] = useState(0);
  const [valide, setValide] = useState(false);
  const [serieFauteZero, setSerieFauteZero] = useState(0);
  const [termine, setTermine] = useState(false);

  const defi = DEFIS_VERBES[index] ?? DEFIS_VERBES[0];

  const ficheVerbeGagnant = useMemo(() => {
    const cible = normaliserArabe(defi.options[0] ?? '');
    return (
      VERBES_ADAIYA_26.find((v) => normaliserArabe(v.verbe).includes(cible) || cible.includes(normaliserArabe(v.verbe.split('/')[0]))) ??
      null
    );
  }, [defi.options]);

  const { options, bonneIndex } = useMemo(
    () => melangerOptionsDeterministe(defi.options, index * 2 + 1),
    [defi, index],
  );

  function choisir(i: number) {
    if (valide) return;
    const choix = options[i];
    if (i === bonneIndex) {
      sonJuste();
      setValide(true);
      setErreurTexte(null);
      if (fautesActuelles === 0) {
        setSerieFauteZero((s) => s + 1);
        enregistrerReparationFuite('verbes_action');
      }
      onVerbeReussi(defi.id, fautesActuelles === 0);
    } else {
      sonFaux();
      setFautesActuelles((n) => n + 1);
      setErreurTexte(defi.diagnostics[choix] ?? 'هذا الفعل يطلب عملية مختلفة؛ أعد قراءة المطلوب في التعليمة.');
      enregistrerFuite(classerErreurEnBucket(defi.question, choix), 'atelier-verbes', `${choix} ≠ ${defi.options[0]}`);
    }
  }

  function suivant() {
    if (index + 1 >= DEFIS_VERBES.length) {
      setTermine(true);
      return;
    }
    setIndex((n) => n + 1);
    setValide(false);
    setErreurTexte(null);
    setFautesActuelles(0);
  }

  function recommencer() {
    setIndex(0);
    setValide(false);
    setErreurTexte(null);
    setFautesActuelles(0);
    setSerieFauteZero(0);
    setTermine(false);
  }

  if (termine) {
    return (
      <section className="carte p-6 sm:p-7">
        <p className="oeil">فكّ التعليمة · ختام الجولة</p>
        <h2 className="titre-1 mt-1">أتممت {nb(DEFIS_VERBES.length)} تحديًا للأفعال العلمية</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          أجبت من المحاولة الأولى في <strong className="tnum text-ink">{nb(serieFauteZero)}</strong> من{' '}
          <strong className="tnum text-ink">{nb(DEFIS_VERBES.length)}</strong> تعليمة. الآن طبّق هذا
          التمييز مباشرة على وثائق حقيقية في مختبر الوثائق.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={onAllerDocuments} className="btn btn-primary min-h-[44px] flex-1">
            انتقل إلى مختبر الوثائق وبناء الجواب
          </button>
          <button type="button" onClick={recommencer} className="btn btn-ghost min-h-[44px]">
            إعادة الجولة
          </button>
          <button type="button" onClick={onRetourHub} className="btn btn-ghost min-h-[44px]">
            العودة للمختبر
          </button>
        </div>
      </section>
    );
  }

  const pct = Math.round(((index + (valide ? 1 : 0)) / DEFIS_VERBES.length) * 100);

  return (
    <div className="space-y-4">
      {/* شريط أعلى نظيف مع زر الدليل السريع */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-mute">
          <span>فكّ التعليمة</span>
          <span aria-hidden="true"> · </span>
          <span className="tnum text-ink">
            السؤال <BdiLtr>{nb(index + 1)} / {nb(DEFIS_VERBES.length)}</BdiLtr>
          </span>
          <span aria-hidden="true"> · </span>
          <span className="tnum text-forest">متقَن: {nb(verbesReussis.length)}</span>
        </div>
        <button
          type="button"
          onClick={() => setAfficheGuide((v) => !v)}
          aria-expanded={afficheGuide}
          className="min-h-[38px] rounded-xl border border-line bg-paper px-3.5 text-xs font-bold text-forest transition hover:border-forest"
        >
          {afficheGuide ? 'إخفاء الفوارق السريعة' : 'مقارنة سريعة للأفعال'}
        </button>
      </div>

      {/* شريط التقدم */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-line/70" aria-hidden="true">
        <div
          className="h-full rounded-full bg-forest transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* بطاقة الفوارق السريعة (قابلة للطي) */}
      {afficheGuide && (
        <section className="carte bg-sage-soft/40 p-4 sm:p-5">
          <p className="oeil">الفارق في سطر واحد</p>
          <div className="mt-3 divide-y divide-line">
            {CONTRASTES_RAPIDES.map(([a, defA, b, defB]) => (
              <div key={`${a}-${b}`} className="grid gap-2 py-2.5 text-xs sm:grid-cols-2 sm:gap-4">
                <p className="leading-relaxed text-ink">
                  <strong className="text-forest">{a}:</strong> {defA}
                </p>
                <p className="leading-relaxed text-ink">
                  <strong className="text-honey-ink">{b}:</strong> {defB}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* بطاقة السؤال الرئيسية */}
      <section className="carte p-5 sm:p-6">
        <p className="text-xs font-bold text-mute">{defi.unite}</p>
        <p className="mt-2 rounded-xl border border-line bg-cream/70 px-4 py-3 text-sm leading-relaxed text-ink-soft">
          {defi.situation}
        </p>
        <h2 className="font-naskh mt-4 text-lg font-extrabold leading-snug text-ink sm:text-xl">
          {defi.question}
        </h2>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
          {options.map((opt, i) => {
            const estBonne = valide && i === bonneIndex;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => choisir(i)}
                disabled={valide}
                className={`min-h-[52px] rounded-xl border px-4 py-3 text-center text-sm font-extrabold transition ${
                  estBonne
                    ? 'border-forest bg-sage text-forest-deep'
                    : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/40 disabled:opacity-60'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {erreurTexte && !valide && (
          <div role="alert" className="mt-4 rounded-xl border border-clay/40 bg-clay-soft p-4">
            <p className="text-xs font-extrabold text-clay">انتبه للفارق المنهجي</p>
            <p className="mt-1 text-sm leading-relaxed text-ink">{erreurTexte}</p>
          </div>
        )}

        {valide && (
          <div className="mt-4 space-y-2.5 rounded-xl border border-forest/30 bg-sage-soft p-4">
            <p className="text-xs font-extrabold text-forest">اختيار دقيق · {defi.options[0]}</p>
            <p className="text-sm leading-relaxed text-ink">{defi.regle}</p>
            {ficheVerbeGagnant && (
              <div className="grid gap-2 pt-1 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-forest/25 bg-paper px-3 py-2">
                  <p className="font-black text-forest">✓ صيغة مضمونة 20/20:</p>
                  <p className="mt-0.5 font-semibold text-ink-soft">
                    {ficheVerbeGagnant.formuleGarantie}
                  </p>
                </div>
                <div className="rounded-lg border border-clay/30 bg-clay/8 px-3 py-2">
                  <p className="font-black text-clay">✕ فخّ ممنوع:</p>
                  <p className="mt-0.5 font-semibold text-ink-soft">
                    {ficheVerbeGagnant.formuleInterdite}
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={suivant}
              className="btn btn-primary mt-2 min-h-[44px] w-full text-sm"
            >
              {index + 1 < DEFIS_VERBES.length ? 'التعليمة التالية' : 'عرض خلاصة الجولة'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
