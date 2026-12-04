// سبرينت الورقة السريع (5 فخاخ · 2 د) — تدريب إيقاعي سريع يغطّي الخطوات الأربع لورقة البكالوريا.

import { useEffect, useState } from 'react';
import {
  calculerBilanSprint,
  genererQuestionsSprint,
  type OutilCibleSprint,
  type QuestionSprintMethodo,
  type StatsSprintStockees,
} from '../../data/methodologie/sprintMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import BoutonPartagerCarte from '../BoutonPartagerCarte';

interface Props {
  statsStockees: StatsSprintStockees;
  onTerminerSprint: (score: number, pointsSauves: number) => void;
  onAllerOutil: (outil: OutilCibleSprint) => void;
  onRetourHub: () => void;
}

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

export default function SprintMethodoRapide({
  statsStockees,
  onTerminerSprint,
  onAllerOutil,
  onRetourHub,
}: Props) {
  const [seed, setSeed] = useState<number>(() => Date.now());
  const [questions, setQuestions] = useState<QuestionSprintMethodo[]>(() =>
    genererQuestionsSprint(seed),
  );
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [termine, setTermine] = useState(false);

  const qActuelle = questions[index];
  const choixActuel = qActuelle ? reponses[qActuelle.id] ?? null : null;
  const optChoisie = choixActuel
    ? qActuelle.options.find((o) => o.id === choixActuel) ?? null
    : null;

  const pointsEnCours = questions.reduce((acc, q) => {
    const c = reponses[q.id];
    const ok = c && q.options.find((o) => o.id === c)?.estCorrect;
    return ok ? acc + q.points : acc;
  }, 0);

  function repondre(optId: string) {
    if (!qActuelle || choixActuel) return;
    const opt = qActuelle.options.find((o) => o.id === optId);
    setReponses((prev) => ({ ...prev, [qActuelle.id]: optId }));
    if (opt?.estCorrect) {
      sonJuste();
    } else {
      sonFaux();
    }
  }

  function suivant() {
    if (!qActuelle || !choixActuel) return;
    sonClic();
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else {
      const bilan = calculerBilanSprint(questions, reponses);
      setTermine(true);
      onTerminerSprint(bilan.score, bilan.pointsSauves);
    }
  }

  function relancerSprint() {
    sonClic();
    const nouveauSeed = seed + 137;
    setSeed(nouveauSeed);
    setQuestions(genererQuestionsSprint(nouveauSeed));
    setIndex(0);
    setReponses({});
    setTermine(false);
  }

  // اختصارات لوحة المفاتيح للسرعة (1/2/3 للاختيار، Enter للتالي)
  useEffect(() => {
    if (termine) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!choixActuel && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const idx = Number(e.key) - 1;
        if (qActuelle?.options[idx]) {
          e.preventDefault();
          repondre(qActuelle.options[idx].id);
        }
      } else if (choixActuel && e.key === 'Enter') {
        e.preventDefault();
        suivant();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (termine) {
    const bilan = calculerBilanSprint(questions, reponses);
    return (
      <section
        className="space-y-4"
        aria-label="نتيجة سبرينت الورقة السريع"
        data-testid="sprint-methodo-bilan"
      >
        <div className="carte border-forest/30 bg-sage-soft/35 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>سبرينت الورقة السريع · التقرير الفوري</span>
            <span className="font-black text-forest">
              <span
                dir="ltr"
                style={{ direction: 'ltr' }}
                className="tnum inline-flex flex-row items-center gap-1"
              >
                <span>+{bilan.pointsSauves.toFixed(2)}</span>
                <span>/</span>
                <span>{bilan.pointsMax.toFixed(2)}</span>
              </span>{' '}
              ن
            </span>
          </div>

          <h2 className="font-naskh mt-2 text-xl font-black text-ink sm:text-2xl">
            أنقذتَ{' '}
            <span dir="ltr" style={LTR_ISOLATE} className="tnum inline-block text-forest">
              +{bilan.pointsSauves.toFixed(2)}
            </span>{' '}
            نقطة على ورقتك (
            <span
              dir="ltr"
              style={{ direction: 'ltr' }}
              className="tnum inline-flex flex-row items-center gap-1"
            >
              <span>{nb(bilan.score)}</span>
              <span>/</span>
              <span>{nb(bilan.total)}</span>
            </span>
            )
          </h2>
          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink-soft">
            {bilan.messageVerdict}
          </p>

          {/* ملخّص الأسئلة الـ 5 */}
          <div className="mt-4 space-y-2">
            {questions.map((q, i) => {
              const choix = reponses[q.id];
              const bonne = q.options.find((o) => o.estCorrect);
              const ok = Boolean(bonne && choix === bonne.id);
              return (
                <div
                  key={q.id}
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                    ok
                      ? 'border-forest/30 bg-paper text-ink'
                      : 'border-clay/35 bg-clay/8 text-ink'
                  }`}
                >
                  <span
                    className={`mt-0.5 shrink-0 font-black ${ok ? 'text-forest' : 'text-clay'}`}
                    aria-hidden="true"
                  >
                    {ok ? '✓' : '✕'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold">
                      {nb(i + 1)}. {q.badgeEtape}
                    </p>
                    <p className="mt-0.5 font-semibold leading-relaxed text-ink-soft">
                      {q.reglePapier}
                    </p>
                  </div>
                  <bdi
                    dir="ltr"
                    style={LTR_ISOLATE}
                    className={`tnum shrink-0 font-black ${ok ? 'text-forest' : 'text-clay'}`}
                  >
                    {ok ? '+0.25' : '0.00'}
                  </bdi>
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            <BoutonPartagerCarte
              donnees={{
                badgeAr: 'سبرينت الورقة السريع · دقيقتان',
                titreAr: 'أنقذتُ نقاط المنهجية قبل الامتحان',
                scorePrincipal: `+${bilan.pointsSauves.toFixed(2)} ن`,
                sousTitreAr: `${nb(bilan.score)} من ${nb(bilan.total)} فخاخ منهجية مكشوفة`,
                detailsAr: [bilan.messageVerdict.slice(0, 72)],
                accent: bilan.score >= 4 ? 'honey' : 'forest',
              }}
              nomFichier="bousala-sprint-methodo.png"
              label="شارك نتيجة السبرينت (PNG)"
            />
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={relancerSprint}
                className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
              >
                جولة جديدة (5 فخاخ أخرى) ↻
              </button>
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  onRetourHub();
                }}
                className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
              >
                العودة للخريطة
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                sonClic();
                onAllerOutil(bilan.outilRecommande);
              }}
              className="btn btn-primary min-h-[44px] w-full px-5 text-xs font-extrabold sm:w-auto"
            >
              تدرّب على: {bilan.titreOutilRecommande} ←
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="space-y-4"
      aria-label="سبرينت الورقة السريع"
      data-testid="sprint-methodo-rapide"
    >
      {/* شريط الإيقاع العلوي */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-mute">
            سبرينت الورقة السريع · 5 فخاخ في دقيقتين
            {statsStockees.sprintsTermines > 0
              ? ` · أفضل نتيجة ${nb(statsStockees.meilleurScore)}/5`
              : ''}
          </span>
          <div className="flex items-center gap-3">
            <span className="font-black text-forest">
              <span dir="ltr" style={LTR_ISOLATE} className="tnum inline-block">
                +{pointsEnCours.toFixed(2)}
              </span>{' '}
              ن محفوظة
            </span>
            <span
              dir="ltr"
              style={{ direction: 'ltr' }}
              className="tnum inline-flex flex-row items-center gap-1 font-extrabold text-mute"
            >
              <span>{nb(index + 1)}</span>
              <span>/</span>
              <span>{nb(questions.length)}</span>
            </span>
          </div>
        </div>

        {/* مؤشّر الخطوات الخمس */}
        <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden="true">
          {questions.map((q, i) => {
            const c = reponses[q.id];
            const ok = c ? q.options.find((o) => o.id === c)?.estCorrect : null;
            return (
              <div
                key={q.id}
                className={`h-2 rounded-full transition-colors ${
                  ok === true
                    ? 'bg-forest'
                    : ok === false
                      ? 'bg-clay'
                      : i === index
                        ? 'bg-forest/45'
                        : 'bg-paper'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* بطاقة السؤال السريع */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span className="font-extrabold text-forest">{qActuelle.badgeEtape}</span>
          <span className="font-extrabold text-forest">
            <span dir="ltr" style={LTR_ISOLATE} className="tnum inline-block">
              +0.25
            </span>{' '}
            ن
          </span>
        </div>

        <p className="mt-2.5 rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-ink-soft">
          {qActuelle.contexte}
        </p>

        <h3 className="font-naskh mt-3.5 text-base font-black leading-relaxed text-ink sm:text-lg">
          {qActuelle.enonce}
        </h3>

        <div className="mt-4 space-y-2.5">
          {qActuelle.options.map((opt, idx) => {
            const choisi = choixActuel === opt.id;
            const bon = choixActuel !== null && opt.estCorrect;
            const faux = choisi && !opt.estCorrect;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={choixActuel !== null}
                onClick={() => repondre(opt.id)}
                className={`flex min-h-[54px] w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                  bon
                    ? 'border-forest bg-sage-soft/65 text-ink'
                    : faux
                      ? 'border-clay bg-clay/10 text-ink'
                      : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                }`}
              >
                <span
                  className={`tnum mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-black ${
                    bon
                      ? 'bg-forest text-on-primary'
                      : faux
                        ? 'bg-clay text-on-primary'
                        : 'bg-bg text-mute'
                  }`}
                >
                  {bon ? '✓' : faux ? '✕' : nb(idx + 1)}
                </span>
                <span className="flex-1">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {optChoisie && (
          <div className="mt-4 space-y-3">
            <div
              role="status"
              className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                optChoisie.estCorrect
                  ? 'border-forest/35 bg-sage-soft/50 text-ink'
                  : 'border-clay/35 bg-clay/10 text-ink'
              }`}
            >
              <p className={`font-black ${optChoisie.estCorrect ? 'text-forest' : 'text-clay'}`}>
                {optChoisie.estCorrect
                  ? '✓ أنقذتَ +0.25 نقطة على ورقتك!'
                  : '✕ فخّ شائع! احفظ قاعدة الورقة:'}
              </p>
              <p className="mt-1 font-semibold text-ink">{qActuelle.reglePapier}</p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={suivant}
                className="btn btn-primary min-h-[44px] w-full px-6 text-xs font-extrabold sm:w-auto sm:text-sm"
              >
                {index + 1 < questions.length ? 'الفخّ التالي ←' : 'اعرض نتيجتي (+نقاطي) ←'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
