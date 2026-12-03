// الفكرة C (المرحلة 2): محاكي خريطة التمرين الحقيقي 5–7–8 + لوح الأدلة الحيّ + فحص الطبيعي/الخلل
// يدمج قواعد: أ. شاوش (توقيت وبنية 5ن/7ن/8ن)، أ. سارة (خيط المصادقة على الفرضيات)،
// أ. أيوب (الشرط←النتيجة←الاستنتاج في لوح الأدلة)، وأ. كتفي شريف زينة (فحص الحالة الطبيعية قبل الخلل).

import { useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  calculerPointsFeuille,
  calculerStatutHypotheses,
  calculerTableauPreuves,
  evaluerPhaseSimulateur,
  EXERCICES_SIMULATEUR_BAC,
} from '../../data/methodologie/simulateurBacComplet';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onRetourHub: () => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif?: ModeMoustakchif;
  onChangerModeMoustakchif?: (m: ModeMoustakchif) => void;
}

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

export default function SimulateurExerciceComplet({
  reussis,
  onReussi,
  onRetourHub,
  onSauverIdee,
  modeMoustakchif = 'guided',
  onChangerModeMoustakchif,
}: Props) {
  const [idxExo, setIdxExo] = useState(0);
  const [idxPhase, setIdxPhase] = useState(0);
  const [phasesValidees, setPhasesValidees] = useState<string[]>([]);
  const [choixOption, setChoixOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; texte: string } | null>(null);
  const [verifNormalValidee, setVerifNormalValidee] = useState(false);

  const exercice = EXERCICES_SIMULATEUR_BAC[idxExo];
  const phase = exercice.phases[idxPhase];
  const pointsFeuille = calculerPointsFeuille(exercice, phasesValidees);
  const toutesPhasesOk = phasesValidees.length === exercice.phases.length;
  const toutFini = toutesPhasesOk && (!exercice.exigeEquilibreNormalAnormal || verifNormalValidee);
  const phaseEstValidee = phasesValidees.includes(phase.id);

  const preuves = calculerTableauPreuves(exercice, phasesValidees);
  const statutsHypotheses = calculerStatutHypotheses(exercice, phasesValidees);

  function changerExercice(i: number) {
    sonClic();
    setIdxExo(i);
    setIdxPhase(0);
    setPhasesValidees([]);
    setChoixOption(null);
    setFeedback(null);
    setVerifNormalValidee(false);
  }

  function selectionnerPhase(i: number) {
    sonClic();
    setIdxPhase(i);
    setChoixOption(null);
    setFeedback(null);
  }

  function repondre(optId: string) {
    if (phaseEstValidee) return;
    setChoixOption(optId);
    const res = evaluerPhaseSimulateur(phase, optId);
    setFeedback({ ok: res.ok, texte: res.feedback });
    if (res.ok) {
      sonJuste();
      const suivantes = phasesValidees.includes(phase.id)
        ? phasesValidees
        : [...phasesValidees, phase.id];
      setPhasesValidees(suivantes);
      if (
        suivantes.length === exercice.phases.length &&
        !exercice.exigeEquilibreNormalAnormal
      ) {
        onReussi(exercice.id);
        onSauverIdee?.({
          id: exercice.ideeVault.id,
          categorie: 'demarche578',
          source: exercice.ideeVault.source,
          titre: exercice.ideeVault.titre,
          regle: exercice.ideeVault.regle,
        });
      }
    } else {
      sonFaux();
    }
  }

  function confirmerEquilibreNormalAnormal() {
    sonJuste();
    setVerifNormalValidee(true);
    onReussi(exercice.id);
    onSauverIdee?.({
      id: exercice.ideeVault.id,
      categorie: 'demarche578',
      source: exercice.ideeVault.source,
      titre: exercice.ideeVault.titre,
      regle: exercice.ideeVault.regle,
    });
  }

  function reessayerPhase() {
    sonClic();
    setChoixOption(null);
    setFeedback(null);
  }

  // حساب حالة ورسالة المستكشف الهادئة حسب المرحلة
  const guideState: { etat: EtatMoustakchif; message: string; source: string } = toutFini
    ? {
        etat: 'approved',
        message: `أتممت ${exercice.formatBacLabel} بعلامة كاملة وحُفظت الفكرة المكرّرة في بنك أفكارك.`,
        source: exercice.dureeChaouch,
      }
    : toutesPhasesOk && exercice.exigeEquilibreNormalAnormal && !verifNormalValidee
      ? {
          etat: 'check',
          message:
            'فحص أ. كتفي زينة قبل التسليم: هل تضمّنت ورقتك شرح الحالة الطبيعية المرجعية قبل حالة الخلل/الدواء؟',
          source: 'أ. كتفي شريف زينة',
        }
      : feedback && !feedback.ok
        ? {
            etat: 'trap',
            message: feedback.texte,
            source: 'إنذار فخّ بكالوريا',
          }
        : {
            etat: 'focus',
            message: `${exercice.formatBacLabel} (${exercice.dureeChaouch}): ${phase.consigneCourte}`,
            source: exercice.uniteLabel,
          };

  return (
    <section
      className="space-y-4"
      aria-label="محاكي خريطة التمرين الحقيقي 5-7-8 مع لوح الأدلة الحي"
      data-testid="simulateur-exercice-complet"
    >
      {/* الترويسة ومبدّل أنواع التمارين 5ن · 7ن · 8ن */}
      <div className="carte border-forest/25 bg-sage-soft/25 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>خريطة التمرين الحقيقي (5ن · 7ن · 8ن) · توقيت أ. شاوش + لوح الأدلة</span>
          <span className="font-extrabold text-forest">
            <span
              dir="ltr"
              style={{ direction: 'ltr' }}
              className="tnum inline-flex flex-row items-center gap-1"
            >
              <span>{nb(reussis.length)}</span>
              <span>/</span>
              <span>{nb(EXERCICES_SIMULATEUR_BAC.length)}</span>
            </span>{' '}
            مكتمل
          </span>
        </div>

        <h2 className="font-naskh mt-1 text-lg font-black text-ink sm:text-xl">
          تدرّب على بنية كلّ تمرين في البكالوريا بإيقاعه الحقيقي
        </h2>

        <div
          className="mt-3 grid gap-2 sm:grid-cols-3"
          role="tablist"
          aria-label="اختيار نوع تمرين البكالوريا (5 أو 7 أو 8 نقاط)"
        >
          {EXERCICES_SIMULATEUR_BAC.map((ex, i) => {
            const actif = i === idxExo;
            const fait = reussis.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`sim-tab-${ex.typeBac}`}
                onClick={() => changerExercice(i)}
                className={`min-h-[56px] rounded-xl border px-3.5 py-2 text-right text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary shadow-sm'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
                }`}
              >
                <span className="block">
                  {fait ? '✓ ' : ''}
                  {ex.formatBacLabel}
                </span>
                <span
                  className={`mt-0.5 block text-[11px] font-bold ${
                    actif ? 'text-on-primary/85' : 'text-mute'
                  }`}
                >
                  {ex.dureeChaouch} · {ex.uniteLabel.split('·')[1]?.trim() ?? ex.uniteLabel}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs font-semibold text-ink-soft">
          <span className="font-extrabold text-forest">هدف هذا النوع: </span>
          {exercice.objectifFormat}
        </p>
      </div>

      {/* مرافق المستكشف الصامت */}
      <CompagnonMoustakchif
        etat={guideState.etat}
        message={guideState.message}
        source={guideState.source}
        indice={phase.regleSalle}
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-simulateur"
      />

      {/* لوح الأدلة الحيّ + متابعة الفرضيات (للمسعى العلمي 8ن) */}
      {(preuves.length > 0 || (exercice.hypothesesInitiales && exercice.hypothesesInitiales.length > 0)) && (
        <section
          aria-label="لوح الأدلة الحيّ ومتابعة الفرضيات"
          data-testid="tableau-preuves-live"
          className="rounded-2xl border border-line bg-paper p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <h3 className="font-naskh text-sm font-black text-ink">
              لوح الأدلة الحيّ (مسوّدتك المنظّمة: الشرط ← النتيجة ← الاستنتاج)
            </h3>
            <span className="tnum font-extrabold text-forest">
              {nb(preuves.length)} / {nb(exercice.phases.length)} دليل مثبّت
            </span>
          </div>

          {/* شريط الفرضيات للمسعى العلمي 8ن */}
          {exercice.hypothesesInitiales && exercice.hypothesesInitiales.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2" data-testid="hypotheses-tracker">
              {exercice.hypothesesInitiales.map((h) => {
                const st = statutsHypotheses[h.id] ?? 'attente';
                return (
                  <div
                    key={h.id}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                      st === 'confirmee'
                        ? 'border-forest/40 bg-sage-soft/50 text-forest'
                        : st === 'refutee'
                          ? 'border-clay/35 bg-clay/10 text-clay line-through'
                          : 'border-dashed border-line bg-bg/60 text-ink-soft'
                    }`}
                  >
                    <span className="font-black">
                      {st === 'confirmee' ? '✓ مؤكّدة · ' : st === 'refutee' ? '✕ منفية · ' : '؟ قيد الاختبار · '}
                    </span>
                    <span>{h.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* بطاقات الشرط ← النتيجة ← الاستنتاج المصغّر */}
          {preuves.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {preuves.map(({ numero, preuve }) => (
                <div
                  key={numero}
                  className="rounded-xl border border-forest/25 bg-bg/60 p-2.5 text-[11.5px] leading-relaxed"
                >
                  <p className="font-black text-forest">
                    دليل {nb(numero)}: {preuve.condition}
                  </p>
                  <p className="text-ink-soft">← {preuve.resultat}</p>
                  <p className="font-extrabold text-ink">⇐ {preuve.miniConclusion}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* الشبكة الرئيسية: التحدّي التفاعلي + ورقة الإجابة الحيّة جنبًا إلى جنب */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* العمود الأيمن: خطوات التمرين التفاعلية */}
        <article className="carte space-y-4 p-5 lg:col-span-7">
          {/* شريط المراحل الـ 4 */}
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="مراحل التمرين الأربع">
            {exercice.phases.map((p, i) => {
              const valide = phasesValidees.includes(p.id);
              const actif = i === idxPhase;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectionnerPhase(i)}
                  className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-center text-[11px] font-extrabold transition ${
                    actif
                      ? 'border-forest bg-forest text-on-primary shadow-sm'
                      : valide
                        ? 'border-forest/40 bg-sage-soft text-forest'
                        : 'border-line bg-bg/70 text-mute hover:border-forest/40 hover:text-ink'
                  }`}
                >
                  {valide ? '✓ ' : ''}
                  خطوة {nb(p.numero)}
                </button>
              );
            })}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="font-extrabold text-forest">{phase.titreEtape}</span>
              <span className="font-black text-forest">
                <span dir="ltr" style={LTR_ISOLATE} className="tnum inline-block">
                  +{phase.points.toFixed(2)}
                </span>{' '}
                ن
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-ink-soft">{phase.consigneCourte}</p>
          </div>

          <div className="rounded-2xl border border-line bg-bg/75 p-3.5 text-xs font-bold leading-relaxed text-ink">
            {phase.extraitDocument}
          </div>

          <p className="font-naskh text-sm font-black text-ink sm:text-base">
            {phase.questionAction}
          </p>

          <div className="space-y-2.5">
            {phase.options.map((opt) => {
              const estChoisi = choixOption === opt.id;
              const estBon = phaseEstValidee && opt.estCorrect;
              const estFaux = estChoisi && feedback && !feedback.ok;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={phaseEstValidee}
                  onClick={() => repondre(opt.id)}
                  className={`flex min-h-[54px] w-full items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                    estBon
                      ? 'border-forest bg-sage-soft/60 text-ink'
                      : estFaux
                        ? 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                  }`}
                >
                  <span aria-hidden="true" className="font-black">
                    {estBon ? '✓' : estFaux ? '✕' : '•'}
                  </span>
                  <span className="flex-1">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                feedback.ok
                  ? 'border-forest/35 bg-sage-soft/50 text-ink'
                  : 'border-clay/35 bg-clay/10 text-ink'
              }`}
            >
              <p className={`font-black ${feedback.ok ? 'text-forest' : 'text-clay'}`}>
                {feedback.ok ? '✓ أُضيفت مباشرة إلى ورقة إجابتك ولوح الأدلة!' : '✕ انتبه لهذا الفخّ وأعد المحاولة:'}
              </p>
              <p className="mt-1 font-semibold text-ink-soft">{feedback.texte}</p>
              {feedback.ok && (
                <p className="mt-2 font-bold text-forest">قاعدة القاعة: {phase.regleSalle}</p>
              )}
              {!feedback.ok && (
                <button
                  type="button"
                  onClick={reessayerPhase}
                  className="btn btn-secondary mt-3 min-h-[38px] px-4 text-xs font-extrabold"
                >
                  أعد المحاولة ↻
                </button>
              )}
            </div>
          )}

          {/* فحص أ. كتفي زينة قبل التسليم النهائي (الحالة الطبيعية قبل الخلل) */}
          {toutesPhasesOk && exercice.exigeEquilibreNormalAnormal && !verifNormalValidee && (
            <div
              data-testid="check-normal-anormal-sim"
              className="rounded-2xl border border-honey-line bg-honey-soft/45 p-4 space-y-2.5 text-xs"
            >
              <p className="font-black text-honey-ink">
                ؟ فحص أ. كتفي شريف زينة الأخير قبل تسليم الورقة:
              </p>
              <p className="font-semibold leading-relaxed text-ink">
                انظر إلى ورقة إجابتك على اليسار: هل ثبّتنا «الحالة الطبيعية المرجعية» قبل شرح «الخلل أو الدواء»؟
              </p>
              <button
                type="button"
                onClick={confirmerEquilibreNormalAnormal}
                className="btn btn-primary min-h-[40px] px-4 text-xs font-extrabold"
              >
                نعم، الحالة الطبيعية والخلل موضّحان ← اعتمد الورقة ✓
              </button>
            </div>
          )}

          {/* زر الانتقال للخطوة التالية أو الخريطة */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                sonClic();
                onRetourHub();
              }}
              className="btn btn-secondary min-h-[42px] px-4 text-xs font-extrabold"
            >
              العودة للخريطة
            </button>
            {phaseEstValidee && idxPhase + 1 < exercice.phases.length && (
              <button
                type="button"
                onClick={() => selectionnerPhase(idxPhase + 1)}
                className="btn btn-primary min-h-[42px] px-5 text-xs font-extrabold"
              >
                انتقل للخطوة {nb(idxPhase + 2)} ←
              </button>
            )}
          </div>
        </article>

        {/* العمود الأيسر: ورقة إجابتك يوم الباك تُبنى حيًّا */}
        <aside
          className="carte flex flex-col justify-between border-forest/30 bg-paper p-5 lg:col-span-5"
          aria-label="ورقة إجابتك يوم الباك"
          data-testid="feuille-reponse-live"
        >
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <p className="text-[11px] font-black text-forest">معاينة حيّة · {exercice.formatBacLabel}</p>
                <h3 className="font-naskh text-base font-black text-ink">
                  ورقة إجابتك يوم الباك
                </h3>
              </div>
              <bdi
                dir="ltr"
                style={LTR_ISOLATE}
                className="tnum text-xs font-black text-forest"
              >
                {pointsFeuille.toFixed(2)} / {exercice.noteTotale.toFixed(2)}
              </bdi>
            </div>

            <div className="mt-3.5 space-y-3">
              {exercice.phases.map((p) => {
                const debloquee = phasesValidees.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-3 text-xs leading-relaxed transition ${
                      debloquee
                        ? 'border-forest/30 bg-sage-soft/25 text-ink'
                        : 'border-dashed border-line bg-bg/40 text-mute'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-black">
                      <span className={debloquee ? 'text-forest' : 'text-mute'}>
                        {debloquee ? '✓ ' : '○ '}
                        {p.titreSectionFeuille}
                      </span>
                      <bdi dir="ltr" style={LTR_ISOLATE} className="tnum text-[11px]">
                        +{p.points.toFixed(2)}
                      </bdi>
                    </div>
                    {debloquee ? (
                      <div className="mt-1.5 space-y-1 font-semibold text-ink">
                        {p.lignesFeuilleDebloquees.map((ligne, idxLigne) => (
                          <p key={idxLigne}>{ligne}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] font-semibold">
                        أكمل الخطوة {nb(p.numero)} لتظهر هذه الفقرة الجاهزة في ورقتك.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {toutFini && (
            <div className="mt-4 rounded-2xl border border-forest/35 bg-sage-soft/60 p-3.5 text-xs leading-relaxed">
              <p className="font-black text-forest">
                ✓ ورقة بكالوريا كاملة جاهزة (
                <bdi dir="ltr" style={LTR_ISOLATE} className="tnum">
                  {exercice.noteTotale.toFixed(2)} / {exercice.noteTotale.toFixed(2)}
                </bdi>
                )!
              </p>
              <p className="mt-1 font-semibold text-ink">{exercice.astuceFinaleDarja}</p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
