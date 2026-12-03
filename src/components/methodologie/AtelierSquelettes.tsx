// الورشة 2 (الخطوة 2 على الورقة): مهندس الهياكل الفارغة — بناء خطة الحلّ قبل القراءة التفصيلية
// مستوحى من ص 70–75 في كتاب أ. كتفي شريف زينة: هيكلة الإجابة على المسوّدة في 30 ثانية.

import { useState } from 'react';
import {
  CAS_SQUELETTES,
  evaluerSquelette,
  type EtapePlanSquelette,
} from '../../data/methodologie/kitfiPro';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onEtapeSuivante?: () => void;
}

export default function AtelierSquelettes({ reussis, onReussi, onEtapeSuivante }: Props) {
  const [index, setIndex] = useState(0);
  const [planChoisis, setPlanChoisis] = useState<string[]>([]);
  const [verifie, setVerifie] = useState(false);
  const [modeVoix, setModeVoix] = useState<'darja' | 'ketfi'>('darja');

  const cas = CAS_SQUELETTES[index];
  const estDejaReussi = reussis.includes(cas.id);
  const evaluation = verifie ? evaluerSquelette(cas, planChoisis) : null;

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setPlanChoisis([]);
    setVerifie(false);
  }

  function basculerEtape(etape: EtapePlanSquelette) {
    sonClic();
    setVerifie(false);
    setPlanChoisis((prev) =>
      prev.includes(etape.id) ? prev.filter((id) => id !== etape.id) : [...prev, etape.id],
    );
  }

  function deplacerEtape(idx: number, direction: -1 | 1) {
    const cible = idx + direction;
    if (cible < 0 || cible >= planChoisis.length) return;
    sonClic();
    setVerifie(false);
    setPlanChoisis((prev) => {
      const copie = [...prev];
      const temp = copie[idx];
      copie[idx] = copie[cible];
      copie[cible] = temp;
      return copie;
    });
  }

  function verifierPlan() {
    setVerifie(true);
    const res = evaluerSquelette(cas, planChoisis);
    if (res.ok) {
      sonJuste();
      onReussi(cas.id);
    } else {
      sonFaux();
    }
  }

  function afficherPlanModele() {
    sonClic();
    setPlanChoisis([...cas.ordreCorrect]);
    setVerifie(true);
  }

  const etapesParId = new Map(cas.etapesDisponibles.map((e) => [e.id, e]));

  return (
    <section
      className="space-y-4"
      aria-label="مهندس الهياكل الفارغة لبناء خطة الحل"
      data-testid="atelier-squelettes"
    >
      {/* ترويسة الورشة والتنقّل */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 2 · التخطيط على المسوّدة</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_SQUELETTES.length)} نماذج بكالوريا</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              مهندس الهياكل الفارغة: ارسم خطّة الحلّ في 30 ثانية
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              انظر إلى هيكل الوثائق والتعليمة فقط، ثم رتّب خطوات الحلّ الصحيحة واستبعد الخطوة الدخيلة
              قبل أن تكتب كلمة واحدة.
            </p>
          </div>
          <div className="tnum shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: {nb(reussis.length)} / {nb(CAS_SQUELETTES.length)}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="اختيار النموذج الهيكلي">
          {CAS_SQUELETTES.map((c, i) => {
            const fait = reussis.includes(c.id);
            const actif = i === index;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => changerCas(i)}
                aria-current={actif ? 'step' : undefined}
                className={`tnum flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2.5 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary'
                    : fait
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : 'border-line bg-paper text-mute hover:border-forest/40 hover:text-ink'
                }`}
              >
                {nb(i + 1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* بطاقة الهيكل الفارغ للتمرين */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {cas.uniteLabel} · {cas.typeExercice}
          </span>
          {estDejaReussi && <span className="font-extrabold text-forest">✓ متقَن</span>}
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black text-ink sm:text-lg">{cas.titre}</h3>

        {/* معاينة هيكلية للوثائق (Wireframe Docs) */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {cas.documents.map((doc) => (
            <div
              key={doc.code}
              className="rounded-xl border border-dashed border-forest/35 bg-bg/80 p-3.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                <span className="text-forest">{doc.code}</span>
                <span className="text-mute">{doc.typeDoc}</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink-soft">
                {doc.resume}
              </p>
            </div>
          ))}
        </div>

        {/* نص التعليمة */}
        <div className="mt-4 rounded-2xl border border-forest/25 bg-sage-soft/35 p-4">
          <p className="text-[11px] font-extrabold text-forest">التعليمة المطلوبة:</p>
          <p className="font-naskh mt-1 text-sm font-black leading-relaxed text-ink sm:text-base">
            «{cas.consigne}»
          </p>
        </div>

        {/* منطقتا البناء: اللبنات المتاحة + مسوّدة خطتك المرتّبة */}
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {/* العمود 1: لبنات الخطوات للاختيار */}
          <div className="space-y-2">
            <p className="text-xs font-black text-ink">
              1. اضغط على الخطوات الصحيحة بالترتيب (وتجاهل الخطوة الدخيلة):
            </p>
            <div className="space-y-2">
              {cas.etapesDisponibles.map((etape) => {
                const pos = planChoisis.indexOf(etape.id);
                const estSelectionnee = pos !== -1;
                const estIntrusVisible = verifie && estSelectionnee && etape.estIntrus;

                return (
                  <button
                    key={etape.id}
                    type="button"
                    onClick={() => basculerEtape(etape)}
                    aria-pressed={estSelectionnee}
                    className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-3 text-right transition ${
                      estIntrusVisible
                        ? 'border-clay bg-clay/10 text-ink'
                        : estSelectionnee
                          ? 'border-forest bg-sage-soft/55 text-ink'
                          : 'border-line bg-paper text-ink hover:border-forest/50'
                    }`}
                  >
                    <span
                      className={`tnum mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                        estIntrusVisible
                          ? 'bg-clay text-on-primary'
                          : estSelectionnee
                            ? 'bg-forest text-on-primary'
                            : 'border border-line bg-bg text-mute'
                      }`}
                    >
                      {estSelectionnee ? nb(pos + 1) : '+'}
                    </span>
                    <span className="text-xs font-bold leading-relaxed sm:text-sm">
                      {etape.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* العمود 2: مسوّدة التلميذ على ورقة الامتحان */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-bg/70 p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black text-forest">
                  2. مسوّدة خطّتك ({nb(planChoisis.length)} / {nb(cas.ordreCorrect.length)} خطوات)
                </p>
                {planChoisis.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      setPlanChoisis([]);
                      setVerifie(false);
                    }}
                    className="text-[11px] font-bold text-mute hover:text-clay"
                  >
                    تفريغ المسوّدة
                  </button>
                )}
              </div>

              {planChoisis.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-line bg-paper/70 p-4 text-center text-xs font-semibold text-mute">
                  اختر الخطوات من اليمين لتظهر هنا بترتيبها المنطقي على ورقة المسوّدة.
                </p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {planChoisis.map((id, idx) => {
                    const etape = etapesParId.get(id);
                    if (!etape) return null;
                    const estIntrus = Boolean(etape.estIntrus);
                    return (
                      <li
                        key={id}
                        className={`rounded-xl border p-2.5 text-xs ${
                          verifie && estIntrus
                            ? 'border-clay bg-clay/10'
                            : 'border-line bg-paper'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-on-primary">
                              {nb(idx + 1)}
                            </span>
                            <span className="font-bold leading-relaxed text-ink">{etape.label}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => deplacerEtape(idx, -1)}
                              disabled={idx === 0}
                              aria-label={`رفع الخطوة ${idx + 1}`}
                              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-bg text-xs font-black text-ink disabled:opacity-35"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => deplacerEtape(idx, 1)}
                              disabled={idx === planChoisis.length - 1}
                              aria-label={`خفض الخطوة ${idx + 1}`}
                              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-bg text-xs font-black text-ink disabled:opacity-35"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => basculerEtape(etape)}
                              aria-label={`حذف الخطوة ${idx + 1}`}
                              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-bg text-xs font-black text-clay"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                        {verifie && estIntrus && etape.raisonIntrus && (
                          <p className="mt-1.5 text-[11px] font-bold text-clay">
                            ✕ خطوة دخيلة: {etape.raisonIntrus}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={verifierPlan}
                disabled={planChoisis.length === 0}
                className="btn btn-primary min-h-[44px] flex-1 text-xs disabled:opacity-45"
              >
                تحقّق من خطّتي
              </button>
              <button
                type="button"
                onClick={afficherPlanModele}
                className="btn btn-secondary min-h-[44px] px-3.5 text-xs"
              >
                اعرض الهيكل النموذجي
              </button>
            </div>
          </div>
        </div>

        {/* نتيجة التحقّق والقاعدة التطبيقية للورقة */}
        {evaluation && (
          <div className="mt-5 space-y-3" role="status">
            <div
              className={`rounded-2xl border p-4 ${
                evaluation.ok
                  ? 'border-forest/35 bg-sage-soft/50 text-ink'
                  : 'border-clay/40 bg-clay/10 text-ink'
              }`}
            >
              <p className="text-sm font-black">
                {evaluation.ok ? '✓ ' : '✕ '}
                {evaluation.message}
              </p>

              {evaluation.ok && (
                <ol className="mt-3 space-y-2 border-t border-forest/20 pt-3 text-xs leading-relaxed">
                  {cas.ordreCorrect.map((id, idx) => {
                    const etape = etapesParId.get(id);
                    if (!etape) return null;
                    return (
                      <li key={id} className="flex items-start gap-2">
                        <span className="tnum font-black text-forest">{nb(idx + 1)}.</span>
                        <span className="font-semibold text-ink-soft">
                          <strong className="text-ink">{etape.label}:</strong> {etape.detailPapier}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {evaluation.ok && (
              <>
                <div className="rounded-xl border border-line bg-paper p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-ink">
                      طبّقها هكذا في ورقتك يوم الباك
                    </span>
                    <div
                      className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-[11px] font-extrabold"
                      role="tablist"
                      aria-label="أسلوب النصيحة"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={modeVoix === 'darja'}
                        onClick={() => setModeVoix('darja')}
                        className={`rounded-md px-2.5 py-1 transition ${
                          modeVoix === 'darja'
                            ? 'bg-forest text-on-primary'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        بالدارجة السريعة
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={modeVoix === 'ketfi'}
                        onClick={() => setModeVoix('ketfi')}
                        className={`rounded-md px-2.5 py-1 transition ${
                          modeVoix === 'ketfi'
                            ? 'bg-forest text-on-primary'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        ملاحظة المنهجية
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
                    {modeVoix === 'darja' ? cas.astuceDarja : cas.astuceKetfi}
                  </p>
                  <p className="mt-2 rounded-lg border border-honey-line bg-honey-soft/45 px-3 py-2 text-xs font-bold text-honey-ink">
                    <strong>على مسوّدة الباك:</strong> {cas.reglePapier}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {onEtapeSuivante && (
                    <button
                      type="button"
                      onClick={onEtapeSuivante}
                      className="btn btn-secondary min-h-[42px] px-4 text-xs"
                    >
                      الانتقال إلى الخطوة 3: حرّر النص والرسوم
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => changerCas((index + 1) % CAS_SQUELETTES.length)}
                    className="btn btn-primary min-h-[42px] px-5 text-xs"
                  >
                    {index + 1 < CAS_SQUELETTES.length
                      ? 'النموذج التالي ←'
                      : 'إعادة من النموذج 1'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </article>
    </section>
  );
}
