// الفكرة D (المرحلة 3): «بوصلة وقت قاعة الامتحان وقرار الورقة» (4سا 30د / 3سا 30د)
// يجمع: (1) مخطّط توقيت أ. شاوش التفاعلي مع محاكي «إنقاذ التأخّر»،
// (2) 5 مواقف حقيقية داخل قاعة البكالوريا (أ. شاوش، أ. سارة، أ. كتفي، أ. أيوب) بقيادة المستكشف الصامت.

import { useMemo, useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  calculerRepartitionTempsBac,
  evaluerDecisionTemps,
  SCENARIOS_TEMPS_BAC,
} from '../../data/methodologie/gestionTempsBac';
import type { FiliereBac } from '../../data/methodologie/kitfiVague1';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  filiere: FiliereBac;
  reussis: string[];
  onReussi: (id: string) => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif: ModeMoustakchif;
  onChangerModeMoustakchif: (m: ModeMoustakchif) => void;
  onRetourHub?: () => void;
}

const LTR_FLEX = { direction: 'ltr' } as const;

function formaterDureeAr(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${nb(m)} د`;
  if (m === 0) return `${nb(h)} سا`;
  return `${nb(h)} سا ${nb(m)} د`;
}

export default function AtelierGestionTempsBac({
  filiere,
  reussis,
  onReussi,
  onSauverIdee,
  modeMoustakchif,
  onChangerModeMoustakchif,
  onRetourHub,
}: Props) {
  const [onglet, setOnglet] = useState<'horloge' | 'scenarios'>('horloge');
  const [retardMin, setRetardMin] = useState(0);
  const [idxScenario, setIdxScenario] = useState(0);
  const [choixOption, setChoixOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; texte: string } | null>(null);

  const planTemps = useMemo(
    () => calculerRepartitionTempsBac(filiere, retardMin),
    [filiere, retardMin],
  );
  const scenario = SCENARIOS_TEMPS_BAC[idxScenario];
  const scenarioReussi = reussis.includes(scenario.id);

  function changerScenario(i: number) {
    sonClic();
    setIdxScenario(i);
    setChoixOption(null);
    setFeedback(null);
  }

  function validerDecision(optId: string) {
    setChoixOption(optId);
    const res = evaluerDecisionTemps(scenario, optId);
    setFeedback({ ok: res.ok, texte: res.feedback });
    if (res.ok) {
      sonJuste();
      onReussi(scenario.id);
      onSauverIdee?.(scenario.ideeVault);
    } else {
      sonFaux();
    }
  }

  // حالة المستكشف حسب التبويب الحالي
  const guide: { etat: EtatMoustakchif; message: string; source: string; indice: string } =
    onglet === 'horloge'
      ? {
          etat:
            planTemps.niveauAlerte === 'sauvetage'
              ? 'check'
              : planTemps.niveauAlerte === 'vigilance'
                ? 'focus'
                : 'approved',
          message: planTemps.conseilMoustakchif,
          source: 'توقيت أ. شاوش',
          indice: 'حرّك شريط «تأخّرتُ عن الخطة» لترى كيف نُعيد توزيع الدقائق دون التضحية بآخر 10د للمراجعة.',
        }
      : feedback
        ? {
            etat: feedback.ok ? 'approved' : 'trap',
            message: feedback.texte,
            source: scenario.sourceProf,
            indice: scenario.regleOr,
          }
        : {
            etat: 'focus',
            message: `${scenario.momentHorloge}: ${scenario.titre} — اختر قرار القاعة الأذكى لحماية نقطتك.`,
            source: scenario.sourceProf,
            indice: 'فكّر دائمًا في الوزن النقطي: التمرين 3 (8ن) + التمرين 2 (7ن) = 15 نقطة من 20.',
          };

  return (
    <section
      className="space-y-4"
      aria-label="بوصلة وقت قاعة الامتحان وقرار الورقة"
      data-testid="atelier-gestion-temps"
    >
      {/* ترويسة ومبدّل القسمين */}
      <div className="carte border-forest/25 bg-sage-soft/25 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-mute">
              <span>الخطوة 4 · إستراتيجية القاعة</span>
              <span aria-hidden="true"> · </span>
              <span>
                {filiere === 'se' ? 'علوم تجريبية (4سا 30د)' : 'رياضيات (3سا 30د)'}
              </span>
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink sm:text-lg">
              بوصلة وقت قاعة البكالوريا + 5 قرارات مصيرية يوم الامتحان
            </h2>
          </div>

          <div className="shrink-0 text-xs font-extrabold text-forest">
            المواقف:{' '}
            <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex items-center gap-1">
              <span>{nb(reussis.length)}</span>
              <span>/</span>
              <span>{nb(SCENARIOS_TEMPS_BAC.length)}</span>
            </span>
          </div>
        </div>

        <div
          className="mt-3 grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="أقسام إدارة وقت البكالوريا"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'horloge'}
            data-testid="tab-temps-horloge"
            onClick={() => {
              sonClic();
              setOnglet('horloge');
            }}
            className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              onglet === 'horloge'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
            }`}
          >
            مخطّط 4سا 30د + إنقاذ التأخّر
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'scenarios'}
            data-testid="tab-temps-scenarios"
            onClick={() => {
              sonClic();
              setOnglet('scenarios');
            }}
            className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              onglet === 'scenarios'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
            }`}
          >
            5 مواقف حقيقية في القاعة ({nb(reussis.length)}/{nb(SCENARIOS_TEMPS_BAC.length)})
          </button>
        </div>
      </div>

      {/* مرافق المستكشف الصامت */}
      <CompagnonMoustakchif
        etat={guide.etat}
        message={guide.message}
        source={guide.source}
        indice={guide.indice}
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-temps"
      />

      {/* التبويب 1: مخطّط الوقت التفاعلي + إنقاذ التأخّر */}
      {onglet === 'horloge' && (
        <article className="carte space-y-4 p-4 sm:p-5" data-testid="panneau-horloge-bac">
          <div className="rounded-2xl border border-line bg-bg/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="slider-retard-bac" className="text-xs font-extrabold text-ink">
                محاكي الطوارئ: ماذا لو تأخّرتُ عن خطتي بـ{' '}
                <span className="tnum text-forest" data-testid="valeur-retard-min">
                  {nb(retardMin)} دقيقة
                </span>
                ؟
              </label>
              {retardMin > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setRetardMin(0);
                  }}
                  className="min-h-[30px] rounded-lg border border-line bg-paper px-2.5 text-[11px] font-bold text-ink-soft hover:border-forest hover:text-ink"
                >
                  إعادة الضبط (0 د)
                </button>
              )}
            </div>

            <input
              id="slider-retard-bac"
              data-testid="slider-retard-bac"
              type="range"
              min={0}
              max={45}
              step={5}
              value={retardMin}
              onChange={(e) => setRetardMin(Number(e.target.value))}
              className="mt-3 w-full accent-forest cursor-pointer"
            />

            <div className="mt-1 flex justify-between text-[11px] font-bold text-mute tnum">
              <span>0 د (مريح)</span>
              <span>15 د</span>
              <span>30 د</span>
              <span>45 د (إنقاذ سريع)</span>
            </div>
          </div>

          {/* الشرائح الزمنية التفاعلية */}
          <div className="space-y-2.5" data-testid="liste-tranches-temps">
            {planTemps.tranches.map((t) => {
              const pct = Math.round((t.minutesAjustees / planTemps.dureeTotaleMin) * 100);
              const diff = t.minutesBase - t.minutesAjustees;
              return (
                <div
                  key={t.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    t.estUrgence
                      ? 'border-honey-line bg-honey-soft/35'
                      : 'border-line bg-paper'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-black text-ink sm:text-sm">{t.label}</p>
                    <p className="tnum text-xs font-extrabold text-forest">
                      {formaterDureeAr(t.minutesAjustees)}
                      {diff > 0 && (
                        <span className="mr-1.5 text-[11px] font-bold text-honey-ink">
                          (−{nb(diff)}د)
                        </span>
                      )}
                    </p>
                  </div>
                  <div
                    className="mt-2 h-2 w-full overflow-hidden rounded-full bg-bg"
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        t.estUrgence ? 'bg-honey-ink' : 'bg-forest'
                      }`}
                      style={{ width: `${Math.max(6, pct)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-ink-soft">
                    {t.objectif}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            {onRetourHub && (
              <button
                type="button"
                onClick={onRetourHub}
                className="btn btn-secondary min-h-[40px] px-4 text-xs font-extrabold"
              >
                ← خريطة المنهجية
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sonClic();
                setOnglet('scenarios');
              }}
              className="btn btn-primary min-h-[40px] px-5 text-xs font-extrabold"
            >
              اختبر قراراتك في 5 مواقف حقيقية ←
            </button>
          </div>
        </article>
      )}

      {/* التبويب 2: 5 مواقف حقيقية داخل القاعة */}
      {onglet === 'scenarios' && (
        <article className="carte space-y-4 p-4 sm:p-5" data-testid="panneau-scenarios-temps">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="اختيار موقف القاعة">
            {SCENARIOS_TEMPS_BAC.map((s, i) => {
              const actif = i === idxScenario;
              const fait = reussis.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => changerScenario(i)}
                  className={`min-h-[36px] rounded-xl border px-3 text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-forest text-on-primary'
                      : fait
                        ? 'border-forest/40 bg-sage-soft text-forest'
                        : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                  }`}
                >
                  {fait ? '✓ ' : ''}
                  موقف {nb(i + 1)}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <p className="tnum text-[11px] font-extrabold text-forest">
              {scenario.momentHorloge} · {scenario.sourceProf}
            </p>
            <h3 className="font-naskh text-base font-black text-ink sm:text-lg">
              {scenario.titre}
            </h3>
            <div className="rounded-xl border border-line bg-bg/75 p-3.5 text-xs font-bold leading-relaxed text-ink">
              {scenario.situation}
            </div>
          </div>

          <p className="text-sm font-black text-ink">{scenario.question}</p>

          <div className="space-y-2.5">
            {scenario.options.map((opt) => {
              const selectionnee = choixOption === opt.id;
              const styleBtn = selectionnee
                ? opt.estCorrect
                  ? 'border-forest bg-sage-soft/75 text-ink'
                  : 'border-clay bg-clay/5 text-ink'
                : 'border-line bg-paper text-ink hover:border-forest/50 hover:bg-sage-soft/20';

              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`decision-opt-${opt.id}`}
                  onClick={() => validerDecision(opt.id)}
                  className={`flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border p-3.5 text-right text-xs font-bold leading-relaxed transition ${styleBtn}`}
                >
                  <span className="mt-0.5 shrink-0 font-black text-forest" aria-hidden="true">
                    {selectionnee ? (opt.estCorrect ? '✓' : '✕') : '•'}
                  </span>
                  <span className="flex-1">{opt.texte}</span>
                </button>
              );
            })}
          </div>

          {(feedback?.ok || scenarioReussi) && (
            <div className="rounded-2xl border border-forest/30 bg-sage-soft/35 p-3.5 text-xs leading-relaxed">
              <p className="font-black text-forest">قاعدة القاعة الذهبية (حُفظت في بنك أفكارك):</p>
              <p className="mt-1 font-bold text-ink">{scenario.regleOr}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                sonClic();
                setOnglet('horloge');
              }}
              className="btn btn-secondary min-h-[40px] px-4 text-xs font-extrabold"
            >
              ← العودة لمخطّط الساعة
            </button>

            {idxScenario < SCENARIOS_TEMPS_BAC.length - 1 && (
              <button
                type="button"
                onClick={() => changerScenario(idxScenario + 1)}
                className="btn btn-primary min-h-[40px] px-4 text-xs font-extrabold"
              >
                الموقف التالي ←
              </button>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
