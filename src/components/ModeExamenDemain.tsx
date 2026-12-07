// src/components/ModeExamenDemain.tsx
// وضع «عندي فرض / اختبار غدوة (45 دقيقة إنقاذ)» — للتحضير السريع المكثّف لوحدة أو وحدتين
// دون تقييد سقف «مهمّة واحدة يوميًّا»، مع فخاخ + وثائق SVG مرسومة + نص علمي محلي + ورقة نجاة.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Download, Flame, ShieldAlert, Sparkles, XCircle } from 'lucide-react';
import { UNITES } from '../data/programme';
import { FIGURES_SUJETS, type Figure } from '../data/figuresSujets';
import type { Etat } from '../types';
import { analyserTexteScientifique, type RapportAnalyseTexte } from '../utils/analyseTexteScientifique';
import { nb } from '../utils/dates';
import { composerPlanExamenDemain, type PlanExamenDemain } from '../utils/examenDemain';
import { exporterFeuilleSauvetageImage } from '../utils/exportCarteImage';
import { melangerDeterministe } from '../utils/youtubeCompanion';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import FigureSujet from './FigureSujet';
import { IcoRetour } from './Icones';
import SchemasUltimesSvg from './SchemasUltimesSvg';

const FIGURE_PAR_CLE: Record<string, Figure> = Object.fromEntries(
  Object.values(FIGURES_SUJETS)
    .flat()
    .map((f) => [f.cle, f]),
);

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onFermer: () => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onSessionTerminee?: (pourcent: number, titreAr: string) => void;
}

type EtapeCrunch = 'setup' | 'pieges' | 'documents' | 'texte' | 'bilan';

export default function ModeExamenDemain({
  etat,
  uniteInitiale,
  onFermer,
  onOuvrirReadiness,
  onSessionTerminee,
}: Props) {
  const defaut = uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u3';
  const [unitesChoisies, setUnitesChoisies] = useState<string[]>([defaut]);
  const [etape, setEtape] = useState<EtapeCrunch>('setup');
  const [plan, setPlan] = useState<PlanExamenDemain | null>(null);
  const [ordres, setOrdres] = useState<Record<string, number[]>>({});
  const [repPieges, setRepPieges] = useState<Record<string, number>>({});
  const [repDocs, setRepDocs] = useState<Record<string, number>>({});
  const [texte, setTexte] = useState<string>('');
  const [rapportTexte, setRapportTexte] = useState<RapportAnalyseTexte | null>(null);
  const [seed, setSeed] = useState<number>(1);
  const [statutExport, setStatutExport] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle');
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etape]);

  function basculerUnite(uid: string) {
    sonClic();
    setUnitesChoisies((prev) => {
      if (prev.includes(uid)) {
        return prev.length > 1 ? prev.filter((x) => x !== uid) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], uid];
      }
      return [...prev, uid];
    });
  }

  function demarrerPlan() {
    sonClic();
    const nextSeed = seed + 3;
    setSeed(nextSeed);
    const p = composerPlanExamenDemain(unitesChoisies, nextSeed);
    const mapOrdres: Record<string, number[]> = {};
    p.questionsPieges.forEach((q, i) => {
      mapOrdres[q.id] = melangerDeterministe(q.options.map((_, k) => k), nextSeed * 11 + i);
    });
    p.questionsDocuments.forEach((q, i) => {
      mapOrdres[q.id] = melangerDeterministe(q.options.map((_, k) => k), nextSeed * 17 + i);
    });
    setPlan(p);
    setOrdres(mapOrdres);
    setRepPieges({});
    setRepDocs({});
    setTexte('');
    setRapportTexte(null);
    setEtape('pieges');
  }

  const scoreGlobal = useMemo(() => {
    if (!plan) return { okPieges: 0, okDocs: 0, noteTexte: 0, pourcent: 0 };
    const okPieges = plan.questionsPieges.filter((q) => repPieges[q.id] === q.correctIndex).length;
    const okDocs = plan.questionsDocuments.filter((q) => repDocs[q.id] === q.correctIndex).length;
    const noteTexte = rapportTexte?.noteEstimeeSur5 ?? 0;
    const total = (okPieges / 5) * 40 + (okDocs / Math.max(1, plan.questionsDocuments.length)) * 35 + (noteTexte / 5) * 25;
    return { okPieges, okDocs, noteTexte, pourcent: Math.round(total) };
  }, [plan, repPieges, repDocs, rapportTexte]);

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      className="fixed inset-0 z-[90] overflow-y-auto bg-cream"
      data-testid="mode-examen-demain"
    >
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button type="button" onClick={onFermer} className="btn-mini min-h-[44px] px-3">
            <span className="block h-4 w-4">
              <IcoRetour />
            </span>
            <span>رجوع</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-honey-ink">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>وضع إنقاذ الفرض/الاختبار · 45 د</span>
          </span>
        </div>

        {/* 1) اختيار وحدة أو وحدتين للفرض */}
        {etape === 'setup' && (
          <section className="space-y-4">
            <header>
              <p className="oeil">تحضير سريع قبل الفرض أو الاختبار · بلا تضييع وقت</p>
              <h1 className="titre-1 mt-0.5">عندي فرض / اختبار غدوة!</h1>
              <p className="petit doux mt-1">
                اختر وحدة أو وحدتين فقط لفرض الغد — نجهّز لك سبرينت إنقاذ منظّم من 3 مراحل
                (صيد الفخاخ ← قراءة وثائق مرسومة ← هيكلة النص العلمي) + ورقة نجاة للصباح.
              </p>
            </header>

            <div className="carte p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-ink">اختر وحدة أو وحدتين (بحدّ أقصى 2):</p>
                <span className="tnum text-[11px] font-bold text-forest">
                  {nb(unitesChoisies.length)} / 2 مختارة
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {UNITES.map((u) => {
                  const actif = unitesChoisies.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      data-testid={`crunch-unit-${u.id}`}
                      aria-pressed={actif}
                      onClick={() => basculerUnite(u.id)}
                      className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-right text-xs font-bold transition-colors ${
                        actif
                          ? 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep'
                          : 'border-line bg-paper text-ink hover:border-forest/45'
                      }`}
                    >
                      الوحدة {nb(u.numero)} · {u.titre}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-2 border-t border-line pt-4 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-extrabold text-forest">1. الفخاخ القاتلة (10 د)</p>
                  <p className="mt-0.5 text-ink-soft">5 أسئلة سريعة لكشف ما يسرّب النقاط</p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-extrabold text-forest">2. وثائق مرسومة (15 د)</p>
                  <p className="mt-0.5 text-ink-soft">3 منحنيات وأعمدة حقيقية للاستدلال</p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-extrabold text-forest">3. نصّ علمي + نجاة (20 د)</p>
                  <p className="mt-0.5 text-ink-soft">تقييم محلي فوري + ملخّص صباح الغد</p>
                </div>
              </div>

              <button
                type="button"
                data-testid="crunch-start-btn"
                onClick={demarrerPlan}
                className="btn-gold mt-5 min-h-[48px] w-full text-sm font-extrabold"
              >
                ابدأ خطّة الإنقاذ (45 دقيقة) ←
              </button>
            </div>
          </section>
        )}

        {/* شريط التقدّم للمراحل */}
        {etape !== 'setup' && etape !== 'bilan' && plan && (
          <div className="mb-4 rounded-xl border border-forest/25 bg-sage-soft/25 p-3">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-forest">{plan.titreAr}</span>
              <span className="text-honey-ink">
                {etape === 'pieges' ? 'المرحلة 1/3 · الفخاخ' : etape === 'documents' ? 'المرحلة 2/3 · الوثائق' : 'المرحلة 3/3 · النص العلمي'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
              {(['pieges', 'documents', 'texte'] as const).map((k, idx) => {
                const cur = etape === 'pieges' ? 0 : etape === 'documents' ? 1 : 2;
                return (
                  <span
                    key={k}
                    className={`h-1.5 rounded-full ${idx < cur ? 'bg-forest' : idx === cur ? 'bg-gold' : 'bg-line'}`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* المرحلة 1: صيد الفخاخ القاتلة */}
        {etape === 'pieges' && plan && (
          <section className="space-y-3" data-testid="crunch-stage-pieges">
            <h2 className="font-naskh text-xl font-black text-ink">1. صيد الفخاخ القاتلة قبل الاختبار</h2>
            {plan.questionsPieges.map((q, idx) => {
              const ordre = ordres[q.id] ?? q.options.map((_, i) => i);
              const choisie = repPieges[q.id];
              const aRepondu = choisie !== undefined;
              return (
                <article key={q.id} className="carte p-4">
                  <p className="text-[11px] font-extrabold text-honey-ink">
                    {nb(idx + 1)}. {q.badgeAr}
                  </p>
                  <h3 className="font-naskh mt-1.5 text-base font-extrabold leading-snug text-ink">
                    {q.question}
                  </h3>
                  <div className="mt-3 space-y-2">
                    {ordre.map((origIdx) => {
                      const estChoisie = choisie === origIdx;
                      const estBonne = origIdx === q.correctIndex;
                      let style = 'border-line bg-paper text-ink hover:border-forest/50';
                      if (aRepondu) {
                        if (estBonne) style = 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep';
                        else if (estChoisie) style = 'border-clay bg-clay/10 font-bold text-clay';
                        else style = 'border-line bg-paper/60 text-mute';
                      }
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          disabled={aRepondu}
                          onClick={() => {
                            setRepPieges((prev) => ({ ...prev, [q.id]: origIdx }));
                            if (origIdx === q.correctIndex) sonJuste();
                            else sonFaux();
                          }}
                          className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-semibold leading-relaxed transition-colors ${style}`}
                        >
                          {q.options[origIdx]}
                        </button>
                      );
                    })}
                  </div>
                  {aRepondu && (
                    <p className="mt-2.5 rounded-lg bg-bg p-2.5 text-xs leading-relaxed text-ink-soft">
                      {q.explication}
                    </p>
                  )}
                </article>
              );
            })}
            <button
              type="button"
              data-testid="crunch-next-docs"
              onClick={() => {
                sonClic();
                setEtape('documents');
              }}
              className="btn btn-primary min-h-[48px] w-full text-sm"
            >
              التالي: المرحلة 2 (وثائق مرسومة للاستدلال) ←
            </button>
          </section>
        )}

        {/* المرحلة 2: قراءة وثائق مرسومة */}
        {etape === 'documents' && plan && (
          <section className="space-y-3" data-testid="crunch-stage-documents">
            <h2 className="font-naskh text-xl font-black text-ink">2. استغلال الوثائق المرسومة</h2>
            {plan.questionsDocuments.map((q, idx) => {
              const ordre = ordres[q.id] ?? q.options.map((_, i) => i);
              const choisie = repDocs[q.id];
              const aRepondu = choisie !== undefined;
              const fig = q.figureCle ? FIGURE_PAR_CLE[q.figureCle] : undefined;
              return (
                <article key={q.id} className="carte p-4">
                  <p className="text-[11px] font-extrabold text-forest">
                    {nb(idx + 1)}. {q.tagAr}
                  </p>
                  {q.schemaId && (
                    <div className="mt-2">
                      <SchemasUltimesSvg id={q.schemaId} />
                    </div>
                  )}
                  {!q.schemaId && fig && (
                    <div className="mt-2">
                      <FigureSujet figure={fig} masquerLegende={!aRepondu} />
                    </div>
                  )}
                  <h3 className="font-naskh mt-2 text-base font-extrabold leading-snug text-ink">
                    {q.question}
                  </h3>
                  <div className="mt-3 space-y-2">
                    {ordre.map((origIdx) => {
                      const estChoisie = choisie === origIdx;
                      const estBonne = origIdx === q.correctIndex;
                      let style = 'border-line bg-paper text-ink hover:border-forest/50';
                      if (aRepondu) {
                        if (estBonne) style = 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep';
                        else if (estChoisie) style = 'border-clay bg-clay/10 font-bold text-clay';
                        else style = 'border-line bg-paper/60 text-mute';
                      }
                      return (
                        <button
                          key={origIdx}
                          type="button"
                          disabled={aRepondu}
                          onClick={() => {
                            setRepDocs((prev) => ({ ...prev, [q.id]: origIdx }));
                            if (origIdx === q.correctIndex) sonJuste();
                            else sonFaux();
                          }}
                          className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-semibold leading-relaxed transition-colors ${style}`}
                        >
                          {q.options[origIdx]}
                        </button>
                      );
                    })}
                  </div>
                  {aRepondu && (
                    <p className="mt-2.5 rounded-lg bg-bg p-2.5 text-xs leading-relaxed text-ink-soft">
                      {q.explication}
                    </p>
                  )}
                </article>
              );
            })}
            <button
              type="button"
              data-testid="crunch-next-texte"
              onClick={() => {
                sonClic();
                setEtape('texte');
              }}
              className="btn btn-primary min-h-[48px] w-full text-sm"
            >
              التالي: المرحلة 3 (تدريب النص العلمي السريع) ←
            </button>
          </section>
        )}

        {/* المرحلة 3: النص العلمي السريع */}
        {etape === 'texte' && plan && (
          <section className="space-y-4" data-testid="crunch-stage-texte">
            <h2 className="font-naskh text-xl font-black text-ink">3. النص العلمي السريع (اضمن التمرين الأول)</h2>
            <article className="carte p-4 sm:p-5">
              <p className="oeil">الوحدة {nb(plan.sujetTexte.uniteNumero)} · 5 نقاط</p>
              <h3 className="font-naskh mt-1 text-lg font-black text-ink">{plan.sujetTexte.titre}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{plan.sujetTexte.consigne}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setTexte(
                      `${plan.sujetTexte.guidePlan.intro}\n${plan.sujetTexte.guidePlan.probleme}\n\nأوّلًا، …\n\nخلاصة: `,
                    );
                  }}
                  className="btn-mini text-xs font-bold text-forest"
                >
                  أدرج هيكل المقدّمة والمشكل ←
                </button>
              </div>
              <textarea
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                rows={7}
                dir="rtl"
                spellCheck={false}
                placeholder="اكتب نصًّا مختصرًا: مقدّمة + سؤال المشكل (؟) + الآلية بالكلمات المفتاحية + خلاصة…"
                className="mt-3 w-full rounded-xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
              />
              <button
                type="button"
                data-testid="crunch-finish-btn"
                onClick={() => {
                  sonClic();
                  const r = analyserTexteScientifique(texte, plan.sujetTexte.concepts, {
                    exigerStructureComplete: true,
                  });
                  setRapportTexte(r);
                  if (r.noteEstimeeSur5 >= 3) sonApplaudissement();
                  const okPieges = plan.questionsPieges.filter((q) => repPieges[q.id] === q.correctIndex).length;
                  const okDocs = plan.questionsDocuments.filter((q) => repDocs[q.id] === q.correctIndex).length;
                  const pctFinal = Math.round(
                    (okPieges / 5) * 40 +
                      (okDocs / Math.max(1, plan.questionsDocuments.length)) * 35 +
                      (r.noteEstimeeSur5 / 5) * 25,
                  );
                  onSessionTerminee?.(pctFinal, plan.titreAr);
                  setEtape('bilan');
                }}
                className="btn-gold mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 text-sm font-extrabold"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>أنهِ جلسة الإنقاذ واعرض ورقة النجاة ←</span>
              </button>
            </article>
          </section>
        )}

        {/* المرحلة 4: ورقة النجاة لصباح الاختبار */}
        {etape === 'bilan' && plan && (
          <section className="space-y-4" data-testid="crunch-bilan">
            <div className="carte border-forest/35 bg-paper p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="oeil">جاهزية فرض الغد · {plan.titreAr}</p>
                  <h2 className="font-naskh mt-1 text-2xl font-black text-ink">
                    {scoreGlobal.pourcent >= 70
                      ? 'أنت جاهز للورقة المزدوجة غدًا ✓'
                      : 'كشفت ثغراتك الآن بدل أن تضيع غدًا!'}
                  </h2>
                </div>
                <span className="tnum rounded-2xl border border-forest/30 bg-sage-soft/50 px-4 py-2 text-2xl font-black text-forest">
                  {nb(scoreGlobal.pourcent)}%
                </span>
              </div>

              <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">الفخاخ القاتلة</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    {nb(scoreGlobal.okPieges)} / {nb(plan.questionsPieges.length)}
                  </p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">الوثائق المرسومة</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    {nb(scoreGlobal.okDocs)} / {nb(plan.questionsDocuments.length)}
                  </p>
                </div>
                <div className="rounded-xl bg-bg p-3">
                  <p className="font-bold text-mute">النص العلمي</p>
                  <p className="tnum mt-1 text-base font-black text-ink">
                    {scoreGlobal.noteTexte.toFixed(2)} / 5
                  </p>
                </div>
              </div>

              {rapportTexte && rapportTexte.manquants.length > 0 && (
                <div className="mt-4 rounded-xl border border-clay/30 bg-clay/8 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-extrabold text-clay">
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>كلمات مفتاحية ناقصة في نصّك العلمي:</span>
                  </p>
                  <p className="mt-1 font-bold text-ink">
                    {rapportTexte.manquants.map((m) => m.labelAr).join(' · ')}
                  </p>
                </div>
              )}

              {/* ورقة النجاة لصباح الامتحان */}
              <div className="mt-4 rounded-xl border border-honey-line bg-honey-soft/50 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-extrabold text-honey-ink">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>ورقة النجاة (اقرأها في 60 ثانية صباح الاختبار):</span>
                </p>
                <ul className="mt-2 space-y-1.5 text-ink">
                  {plan.piegesARelireMatin.map((p, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                      <span>انتبه من هذا الفخّ: {p}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                    <span>في التحليل: تعريف بالوثيقة + مجالات بالأرقام والوحدات + مقارنة بالشاهد + استنتاج.</span>
                  </li>
                </ul>

                <button
                  type="button"
                  data-testid="btn-save-rescue-card"
                  disabled={statutExport === 'busy'}
                  onClick={async () => {
                    sonClic();
                    setStatutExport('busy');
                    const res = await exporterFeuilleSauvetageImage(
                      {
                        titreUnites: plan.titreAr,
                        pourcentPret: scoreGlobal.pourcent,
                        pieges: plan.piegesARelireMatin,
                        motsManquants: rapportTexte?.manquants.map((m) => m.labelAr),
                      },
                      `bousala-sauvetage-${plan.uniteIds.join('-')}.png`,
                    );
                    setStatutExport(res === 'error' ? 'err' : 'ok');
                    window.setTimeout(() => setStatutExport('idle'), 3500);
                  }}
                  className="btn btn-secondary mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 border-honey-line bg-paper text-xs font-extrabold text-forest-deep hover:bg-sage-soft/50"
                >
                  {statutExport === 'ok' ? (
                    <Check className="h-4 w-4 text-forest" aria-hidden="true" />
                  ) : (
                    <Download className="h-4 w-4 text-forest" aria-hidden="true" />
                  )}
                  <span>
                    {statutExport === 'busy'
                      ? 'جاري تجهيز صورة ورقة النجاة…'
                      : statutExport === 'ok'
                        ? 'تمّ حفظ ورقة النجاة كصورة في جهازك ✓'
                        : statutExport === 'err'
                          ? 'تعذّر حفظ الصورة — أعد المحاولة'
                          : 'احفظ ورقة النجاة كصورة (PNG لصباح الاختبار)'}
                  </span>
                </button>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {onOuvrirReadiness && (
                  <button
                    type="button"
                    onClick={() => {
                      onFermer();
                      onOuvrirReadiness(plan.uniteIds[0]);
                    }}
                    className="btn btn-primary min-h-[44px] text-xs"
                  >
                    اختبر نفسك الآن على 20 (/20) ←
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEtape('setup')}
                  className="btn btn-secondary min-h-[44px] text-xs"
                >
                  جلسة إنقاذ لوحدة أخرى ↻
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
