// ورشة «المصادقة التدريجية على الفرضيات» (ص 68–73، 105–110، 120–124 من كتاب أ. كتفي 2023)
// تحسم حالة كل فرضية شكلًا بعد شكل (تُؤكَّد ✓ / قيد الانتظار ؟ / تُنفى ✕) قبل كتابة فقرة «التركيب والمصادقة» على ورقة الباك.

import { useState } from 'react';
import {
  CAPSULES_SNV,
  CAS_VALIDATION_PROGRESSIVE,
  evaluerEtapeValidation,
  type StatutHypothese,
} from '../../data/methodologie/kitfiVague1';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onEtapeSuivante?: () => void;
}

const OPTIONS_STATUT: { id: StatutHypothese; label: string; badge: string }[] = [
  { id: 'confirmee', label: 'تُؤكَّد', badge: '✓' },
  { id: 'en_attente', label: 'قيد الانتظار', badge: '؟' },
  { id: 'infirmee', label: 'تُنفى', badge: '✕' },
];

export default function AtelierValidationProgressive({
  reussis,
  onReussi,
  onEtapeSuivante,
}: Props) {
  const [casIndex, setCasIndex] = useState(0);
  const [etapeIndex, setEtapeIndex] = useState(0);
  const [choixParEtape, setChoixParEtape] = useState<
    Record<string, Record<string, StatutHypothese>>
  >({});
  const [etapesValidees, setEtapesValidees] = useState<Record<string, boolean>>({});
  const [messageErreur, setMessageErreur] = useState<string | null>(null);
  const [modeLangue, setModeLangue] = useState<'papier' | 'darja'>('papier');

  const cas = CAS_VALIDATION_PROGRESSIVE[casIndex];
  const etape = cas.etapes[etapeIndex];
  const cleEtape = `${cas.id}:${etape.id}`;
  const choixActuels = choixParEtape[cleEtape] ?? {};
  const estValidee = Boolean(etapesValidees[cleEtape]);
  const toutesEtapesValidees = cas.etapes.every((e) => Boolean(etapesValidees[`${cas.id}:${e.id}`]));

  function changerCas(nouvelIndex: number) {
    sonClic();
    setCasIndex(nouvelIndex);
    setEtapeIndex(0);
    setMessageErreur(null);
  }

  function definirStatut(hypId: string, statut: StatutHypothese) {
    if (estValidee) return;
    sonClic();
    setMessageErreur(null);
    setChoixParEtape((prev) => ({
      ...prev,
      [cleEtape]: {
        ...(prev[cleEtape] ?? {}),
        [hypId]: statut,
      },
    }));
  }

  function verifierEtape() {
    const evalRes = evaluerEtapeValidation(etape, choixActuels);
    if (!evalRes.ok) {
      sonFaux();
      setMessageErreur(evalRes.message);
      return;
    }
    sonJuste();
    setMessageErreur(null);
    const maj = { ...etapesValidees, [cleEtape]: true };
    setEtapesValidees(maj);

    const casComplet = cas.etapes.every((e) => Boolean(maj[`${cas.id}:${e.id}`]));
    if (casComplet) {
      onReussi(cas.id);
    }
  }

  function etapeSuivante() {
    sonClic();
    setMessageErreur(null);
    if (etapeIndex + 1 < cas.etapes.length) {
      setEtapeIndex(etapeIndex + 1);
    }
  }

  const capsule = CAPSULES_SNV[(casIndex + 2) % CAPSULES_SNV.length];

  return (
    <section
      className="space-y-4"
      aria-label="ورشة المصادقة التدريجية على الفرضيات"
      data-testid="atelier-validation-progressive"
    >
      {/* الترويسة واختيار التحقيق العلمي */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>منهجية الجزء II من المسعى العلمي</span>
          <span dir="ltr" className="tnum inline-block font-extrabold text-forest">
            {nb(reussis.length)} / {nb(CAS_VALIDATION_PROGRESSIVE.length)}
          </span>
        </div>

        <h2 className="font-naskh mt-1 text-lg font-black text-ink sm:text-xl">
          المصادقة التدريجية على الفرضيات (شكلًا بعد شكل)
        </h2>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
          احسم مصير كلّ فرضية فور انتهاء الشكل الذي يخصّها، ولا تتسرّع في الحكم انطلاقًا من شكل شاهد
          مرجعي!
        </p>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="اختيار التحقيق">
          {CAS_VALIDATION_PROGRESSIVE.map((c, i) => {
            const actif = i === casIndex;
            const fait = reussis.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => changerCas(i)}
                className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary shadow-sm'
                    : fait
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
                }`}
              >
                {fait ? '✓ ' : ''}
                {nb(i + 1)}. {c.uniteLabel.split('·')[1]?.trim() ?? c.titre}
              </button>
            );
          })}
        </div>
      </div>

      {/* بطاقة التحقيق الحالي */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {cas.uniteLabel} · {cas.sourceLivre}
          </span>
          <span className="font-extrabold text-forest">
            المرحلة{' '}
            <span dir="ltr" className="tnum inline-block">
              {nb(etapeIndex + 1)} / {nb(cas.etapes.length)}
            </span>
          </span>
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black text-ink sm:text-lg">{cas.titre}</h3>

        {/* شريط مراحل الأشكال */}
        <div className="mt-3 flex flex-wrap gap-2">
          {cas.etapes.map((e, idx) => {
            const active = idx === etapeIndex;
            const done = Boolean(etapesValidees[`${cas.id}:${e.id}`]);
            const debloque = idx === 0 || Boolean(etapesValidees[`${cas.id}:${cas.etapes[idx - 1].id}`]);
            return (
              <button
                key={e.id}
                type="button"
                disabled={!debloque}
                onClick={() => {
                  sonClic();
                  setEtapeIndex(idx);
                  setMessageErreur(null);
                }}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-extrabold transition ${
                  active
                    ? 'border-forest bg-forest text-on-primary'
                    : done
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : debloque
                        ? 'border-line bg-paper text-ink hover:border-forest'
                        : 'cursor-not-allowed border-line bg-bg/60 text-mute opacity-60'
                }`}
              >
                {done ? '✓ ' : ''}
                {e.titreFigure.split('·')[0].trim()}
              </button>
            );
          })}
        </div>

        {/* معطيات الشكل النشط */}
        <div className="mt-4 rounded-2xl border border-line bg-bg/75 p-4">
          <p className="text-xs font-black text-forest">{etape.titreFigure}</p>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
            {etape.resumeResultats}
          </p>
          {etape.tableauResultats && (
            <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-paper">
              <table className="w-full border-collapse text-right text-xs">
                <thead>
                  <tr className="border-b border-line bg-sage-soft/45 text-[11px] font-black text-forest">
                    <th className="px-2.5 py-2">{etape.tableauResultats.entetes[0]}</th>
                    <th className="px-2.5 py-2">{etape.tableauResultats.entetes[1]}</th>
                    <th className="px-2.5 py-2">{etape.tableauResultats.entetes[2]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {etape.tableauResultats.lignes.map((ligne, rIdx) => (
                    <tr key={rIdx}>
                      <td className="px-2.5 py-2 font-black text-ink whitespace-nowrap">{ligne.col1}</td>
                      <td className="px-2.5 py-2 font-semibold text-ink-soft">{ligne.col2}</td>
                      <td className="px-2.5 py-2 font-bold text-ink">
                        <span className="block">{ligne.col3}</span>
                        {ligne.niveau !== undefined && (
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-bg" aria-hidden="true">
                            <div
                              className={`h-full rounded-full ${
                                ligne.niveau >= 50 ? 'bg-forest' : 'bg-clay'
                              }`}
                              style={{ width: `${ligne.niveau}%` }}
                            />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* لوحة الفرضيات + أضواء الحكم الثلاثة */}
        <div className="mt-4 space-y-3">
          <p className="text-xs font-extrabold text-ink">
            حدّد وضعية كلّ فرضية انطلاقًا من معطيات هذا الشكل فقط:
          </p>

          {cas.hypotheses.map((hyp) => {
            const statutChoisi = choixActuels[hyp.id];
            return (
              <div
                key={hyp.id}
                className="rounded-2xl border border-line bg-paper p-3.5 sm:p-4"
              >
                <div className="flex items-start gap-2.5">
                  <span className="tnum mt-0.5 flex h-6 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-xs font-black text-forest">
                    {hyp.code}
                  </span>
                  <p className="flex-1 text-xs font-bold leading-relaxed text-ink sm:text-sm">
                    {hyp.texte}
                  </p>
                </div>

                <div
                  className="mt-3 grid grid-cols-3 gap-2"
                  role="group"
                  aria-label={`حالة ${hyp.code}`}
                >
                  {OPTIONS_STATUT.map((opt) => {
                    const selected = statutChoisi === opt.id;
                    const colorClass = selected
                      ? opt.id === 'confirmee'
                        ? 'border-forest bg-forest text-on-primary'
                        : opt.id === 'infirmee'
                          ? 'border-clay bg-clay text-white'
                          : 'border-honey-line bg-honey-soft text-honey-ink'
                      : 'border-line bg-bg/60 text-ink-soft hover:border-forest/50 hover:text-ink';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={estValidee}
                        aria-pressed={selected}
                        onClick={() => definirStatut(hyp.id, opt.id)}
                        className={`min-h-[42px] rounded-xl border px-2 py-1.5 text-xs font-extrabold transition ${colorClass}`}
                      >
                        <span aria-hidden="true">{opt.badge} </span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* رسالة الخطأ المنهجي إن وُجدت */}
        {messageErreur && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-clay/40 bg-clay/10 px-4 py-3 text-xs font-bold leading-relaxed text-clay"
          >
            ✕ {messageErreur}
          </div>
        )}

        {/* زر التحقّق قبل المصادقة */}
        {!estValidee && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={verifierEtape}
              className="btn btn-primary min-h-[44px] w-full px-6 text-xs sm:w-auto sm:text-sm"
            >
              تحقّق من حكمي على هذا الشكل
            </button>
          </div>
        )}

        {/* نتيجة الشكل بعد النجاح */}
        {estValidee && (
          <div className="mt-4 space-y-3">
            <div
              role="status"
              className="rounded-2xl border border-forest/35 bg-sage-soft/50 p-4 text-xs leading-relaxed sm:text-sm"
            >
              <p className="font-black text-forest">✓ حكم منهجي سليم على {etape.titreFigure.split('·')[0]}!</p>
              <p className="mt-1 font-semibold text-ink">{etape.explicationFigure}</p>
              <p className="mt-2 rounded-xl border border-forest/25 bg-paper px-3 py-2 font-bold text-ink">
                صياغة الورقة: {etape.phrasePapier}
              </p>
            </div>

            {etapeIndex + 1 < cas.etapes.length && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={etapeSuivante}
                  className="btn btn-primary min-h-[44px] w-full px-6 text-xs sm:w-auto sm:text-sm"
                >
                  افتح الشكل التالي ←
                </button>
              </div>
            )}
          </div>
        )}

        {/* ورقة الإجابة النهائية (التركيب والمصادقة) بعد إتمام كل أشكال التحقيق */}
        {toutesEtapesValidees && (
          <div
            className="mt-5 space-y-3 rounded-2xl border border-forest/35 bg-paper p-4 sm:p-5"
            data-testid="validation-synthese-papier"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-naskh text-sm font-black text-forest sm:text-base">
                ورقة الإجابة النهائية (التركيب والمصادقة · 20/20)
              </h4>
              <div className="inline-flex rounded-xl border border-line bg-bg p-0.5 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => setModeLangue('papier')}
                  className={`min-h-[32px] rounded-lg px-2.5 transition ${
                    modeLangue === 'papier'
                      ? 'bg-forest text-on-primary'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  صيغة الورقة
                </button>
                <button
                  type="button"
                  onClick={() => setModeLangue('darja')}
                  className={`min-h-[32px] rounded-lg px-2.5 transition ${
                    modeLangue === 'darja'
                      ? 'bg-forest text-on-primary'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  بالدارجة
                </button>
              </div>
            </div>

            {modeLangue === 'papier' ? (
              <div className="space-y-2 text-xs leading-relaxed sm:text-sm">
                <p className="rounded-xl border border-line bg-bg/70 p-3.5 font-bold text-ink">
                  {cas.synthesePapier}
                </p>
                <p className="font-semibold text-ink-soft">
                  <strong className="text-forest">قاعدة الورقة: </strong>
                  {cas.reglePapier}
                </p>
              </div>
            ) : (
              <p className="text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                {cas.astuceDarja}
              </p>
            )}

            <aside className="rounded-xl border border-honey-line bg-honey-soft/45 px-3.5 py-2.5 text-xs leading-relaxed">
              <strong className="text-honey-ink">
                علّمتني العلوم الطبيعية ({capsule.concept}):{' '}
              </strong>
              <span className="font-semibold text-ink">{capsule.citation}</span>
            </aside>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
              {onEtapeSuivante && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    onEtapeSuivante();
                  }}
                  className="btn btn-secondary min-h-[44px] w-full px-4 text-xs sm:w-auto"
                >
                  الخطوة 3: النص العلمي والمخطّط المزدوج ←
                </button>
              )}
              <button
                type="button"
                onClick={() => changerCas((casIndex + 1) % CAS_VALIDATION_PROGRESSIVE.length)}
                className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
              >
                {casIndex + 1 < CAS_VALIDATION_PROGRESSIVE.length
                  ? 'التحقيق العلمي التالي ←'
                  : 'إعادة من التحقيق 1'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
