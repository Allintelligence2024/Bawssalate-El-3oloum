// تشخيص المنهجية السريع في 3 دقائق (8 أسئلة ← 2 لكل خطوة من خطوات ورقة البكالوريا الأربع)
// يحدّد أضعف خطوة لدى التلميذ ويوجهه مباشرة للورشة الأنسب + بطاقة الـ 60 ثانية ليلة الباك.

import { useState } from 'react';
import {
  CAPSULES_SNV,
  QUESTIONS_DIAGNOSTIC_METHODO,
  calculerResultatDiagnostic,
  type ResultatDiagnosticMethodo,
} from '../../data/methodologie/kitfiVague1';
import type { EtapeParcoursMethodo } from '../../data/methodologie/kitfiPro';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

interface Props {
  resultatExistant: ResultatDiagnosticMethodo | null;
  onTerminer: (resultat: ResultatDiagnosticMethodo) => void;
  onAllerOutil: (outil: ResultatDiagnosticMethodo['outilPrioritaire']) => void;
  onRetourHub: () => void;
}

const LABELS_ETAPES: Record<EtapeParcoursMethodo, { numero: string; nom: string }> = {
  etape1: { numero: '01', nom: 'اقرأ الموضوع وفكّ التعليمة' },
  etape2: { numero: '02', nom: 'استغلّ واستنتج وصادق' },
  etape3: { numero: '03', nom: 'حرّر النص وارسم المخطّط' },
  etape4: { numero: '04', nom: 'صحّح واضمن أرباع النقاط' },
};

const CARTE_60S_NUIT_BAC = [
  {
    step: '01',
    titre: 'لا تقفز للتحرير قبل 10 دقائق قراءة',
    detail: 'اقرأ التمرين كاملًا (الجزء I وII) بقلم ملوّن، وحدّد هل التعليمة مغلقة أم مفتوحة.',
  },
  {
    step: '02',
    titre: 'الرباعي المقدّس في استغلال كلّ شكل',
    detail: 'تعريف الوثيقة + تفكيك بالأرقام والوحدات + علاقة «كلّما...» (بلا يدلّ على!) + استنتاج جديد.',
  },
  {
    step: '03',
    titre: 'في الجزء III: مساران + إطار + عنوان',
    detail: 'ارسم عمود الحالة الطبيعية مقابل حالة الخلل/الدواء داخل إطار عام مع عنوان مؤطّر في الأسفل.',
  },
  {
    step: '04',
    titre: 'اصطد كلّ 0.25ن مجانية قبل التسليم',
    detail: 'جملة «تأكيد الصحيحة ونفي الخاطئة» صراحة، وصف المتغيّر لا المنحنى، والالتزام بالمصطلح الوزاري.',
  },
];

export default function DiagnosticMethodo3Min({
  resultatExistant,
  onTerminer,
  onAllerOutil,
  onRetourHub,
}: Props) {
  const [enCours, setEnCours] = useState<boolean>(!resultatExistant);
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [choixCourant, setChoixCourant] = useState<string | null>(null);
  const [resultatLocal, setResultatLocal] = useState<ResultatDiagnosticMethodo | null>(
    resultatExistant,
  );
  const [voirCarte60s, setVoirCarte60s] = useState(false);

  const question = QUESTIONS_DIAGNOSTIC_METHODO[index];
  const total = QUESTIONS_DIAGNOSTIC_METHODO.length;

  function demarrerNouveau() {
    sonClic();
    setEnCours(true);
    setIndex(0);
    setReponses({});
    setChoixCourant(null);
  }

  function choisirOption(optId: string) {
    if (choixCourant) return;
    setChoixCourant(optId);
    const bonne = question.options.find((o) => o.estCorrect);
    if (bonne && optId === bonne.id) {
      sonJuste();
    } else {
      sonFaux();
    }
  }

  function questionSuivante() {
    if (!choixCourant) return;
    sonClic();
    const majReponses = { ...reponses, [question.id]: choixCourant };
    setReponses(majReponses);

    if (index + 1 < total) {
      setIndex(index + 1);
      setChoixCourant(null);
    } else {
      const res = calculerResultatDiagnostic(majReponses);
      setResultatLocal(res);
      setEnCours(false);
      onTerminer(res);
    }
  }

  const resultatActif = resultatLocal ?? resultatExistant;

  // شاشة النتيجة النهائية + خطّة التدخّل
  if (!enCours && resultatActif) {
    const ordreEtapes: EtapeParcoursMethodo[] = ['etape1', 'etape2', 'etape3', 'etape4'];
    const capsule = CAPSULES_SNV[resultatActif.scoreTotal % CAPSULES_SNV.length];

    return (
      <section
        className="space-y-5"
        aria-label="نتيجة تشخيص المنهجية السريع"
        data-testid="diagnostic-resultats"
      >
        {/* ملخّص النتيجة ونقطة الضعف الأولى */}
        <div className="carte border-forest/30 bg-sage-soft/35 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>نتيجة تشخيص المنهجية · 4 خطوات لورقة البكالوريا</span>
            <span dir="ltr" className="tnum inline-block font-extrabold text-forest">
              {nb(resultatActif.scoreTotal)} / {nb(resultatActif.totalQuestions)}
            </span>
          </div>

          <h2 className="font-naskh mt-2 text-lg font-black text-ink sm:text-xl">
            {resultatActif.titreConseil}
          </h2>
          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink-soft">
            {resultatActif.conseilAction}
          </p>

          {/* أشرطة التقييم حسب الخطوات الأربع */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {ordreEtapes.map((et) => {
              const score = resultatActif.scoresParEtape[et];
              const pct = score.total > 0 ? Math.round((score.juste / score.total) * 100) : 0;
              const estFaible =
                resultatActif.scoreTotal < resultatActif.totalQuestions &&
                resultatActif.etapeFaible === et;
              return (
                <div
                  key={et}
                  className={`rounded-2xl border p-3.5 ${
                    estFaible
                      ? 'border-clay/45 bg-paper'
                      : 'border-line bg-paper/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-ink">
                      {LABELS_ETAPES[et].numero} · {LABELS_ETAPES[et].nom}
                    </span>
                    <span
                      dir="ltr"
                      className={`tnum inline-block font-black ${
                        estFaible ? 'text-clay' : 'text-forest'
                      }`}
                    >
                      {nb(score.juste)} / {nb(score.total)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-bg">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        estFaible ? 'bg-clay' : 'bg-forest'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {estFaible && (
                    <p className="mt-1.5 text-[11px] font-extrabold text-clay">
                      أولوية الإصلاح السريع (+2ن)
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* أزرار القرار: إجراء رئيسي واحد واضح */}
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                sonClic();
                onAllerOutil(resultatActif.outilPrioritaire);
              }}
              className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto sm:text-sm"
            >
              ابدأ الورشة الموصى بها فورًا ←
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={demarrerNouveau}
                className="btn btn-secondary min-h-[44px] px-4 text-xs"
              >
                إعادة التشخيص
              </button>
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  onRetourHub();
                }}
                className="min-h-[44px] rounded-xl border border-line bg-paper px-4 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-ink"
              >
                العودة لخريطة الخطوات
              </button>
            </div>
          </div>
        </div>

        {/* بطاقة الـ 60 ثانية ليلة الباك (قابلة للفتح والإغلاق) */}
        <div className="carte p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-mute">ملخّص عملي سريع · قابل للتطبيق الحرفي</p>
              <h3 className="font-naskh mt-0.5 text-base font-black text-ink">
                بطاقة الـ 60 ثانية ليلة البكالوريا
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setVoirCarte60s((v) => !v);
              }}
              aria-expanded={voirCarte60s}
              className="btn btn-secondary min-h-[40px] px-4 text-xs"
            >
              {voirCarte60s ? 'إخفاء البطاقة ▲' : 'عرض البطاقة ▼'}
            </button>
          </div>

          {voirCarte60s && (
            <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              {CARTE_60S_NUIT_BAC.map((item) => (
                <div key={item.step} className="rounded-xl border border-line bg-bg/70 p-3.5">
                  <p className="text-xs font-black text-forest">
                    {item.step} · {item.titre}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* كبسولة تحفيزية «علّمتني SNV أن…» */}
        <aside className="rounded-2xl border border-honey-line bg-honey-soft/45 px-4 py-3.5 text-xs leading-relaxed">
          <p className="font-black text-honey-ink">
            علّمتني العلوم الطبيعية ({capsule.concept}) · {capsule.pageLivre}
          </p>
          <p className="mt-1 font-semibold text-ink">{capsule.citation}</p>
        </aside>
      </section>
    );
  }

  // شاشة الأسئلة الثمانية التفاعلية
  const bonneOption = question.options.find((o) => o.estCorrect);
  const estJuste = choixCourant !== null && bonneOption?.id === choixCourant;
  const pctProgression = Math.round(((index + (choixCourant ? 1 : 0)) / total) * 100);

  return (
    <section
      className="space-y-4"
      aria-label="تشخيص المنهجية السريع في 3 دقائق"
      data-testid="diagnostic-methodo-3min"
    >
      {/* الترويسة وشريط التقدّم */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>تشخيص المنهجية في 3 دقائق · 8 فخاخ حقيقية من البكالوريا</span>
          <span dir="ltr" className="tnum inline-block font-extrabold text-forest">
            {nb(index + 1)} / {nb(total)}
          </span>
        </div>

        <h2 className="font-naskh mt-1.5 text-lg font-black text-ink sm:text-xl">
          اكتشف الخطوة التي تضيّع لك أكبر عدد من النقاط
        </h2>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
          <div
            className="h-full rounded-full bg-forest transition-all duration-300"
            style={{ width: `${pctProgression}%` }}
          />
        </div>
      </div>

      {/* بطاقة السؤال الحالي */}
      <article className="carte p-5 sm:p-6">
        <p className="text-xs font-extrabold text-forest">{question.titreEtape}</p>
        <h3 className="font-naskh mt-2 text-base font-black leading-relaxed text-ink sm:text-lg">
          {question.question}
        </h3>

        <div className="mt-4 space-y-2.5">
          {question.options.map((opt) => {
            const estChoisi = choixCourant === opt.id;
            const revelerJuste = choixCourant !== null && opt.estCorrect;
            const revelerFaux = estChoisi && !opt.estCorrect;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={choixCourant !== null}
                onClick={() => choisirOption(opt.id)}
                className={`flex min-h-[52px] w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                  revelerJuste
                    ? 'border-forest bg-sage-soft/60 text-ink'
                    : revelerFaux
                      ? 'border-clay bg-clay/10 text-ink'
                      : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                    revelerJuste
                      ? 'bg-forest text-on-primary'
                      : revelerFaux
                        ? 'bg-clay text-white'
                        : 'bg-bg text-mute'
                  }`}
                >
                  {revelerJuste ? '✓' : revelerFaux ? '✕' : opt.id === 'a' ? 'أ' : 'ب'}
                </span>
                <span className="flex-1">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* التغذية الراجعة الفورية */}
        {choixCourant && (
          <div className="mt-4 space-y-3">
            <div
              role="status"
              className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                estJuste
                  ? 'border-forest/35 bg-sage-soft/50 text-ink'
                  : 'border-clay/35 bg-clay/10 text-ink'
              }`}
            >
              <p className={`font-black ${estJuste ? 'text-forest' : 'text-clay'}`}>
                {estJuste ? '✓ اختيار سليم ومنهجي!' : '✕ انتبه لهذا الفخّ المنهجي:'}
              </p>
              <p className="mt-1 font-semibold text-ink-soft">{question.explicationRapide}</p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  onRetourHub();
                }}
                className="min-h-[44px] rounded-xl border border-line bg-paper px-4 text-xs font-bold text-ink-soft hover:border-forest hover:text-ink"
              >
                إلغاء والعودة للخريطة
              </button>
              <button
                type="button"
                onClick={questionSuivante}
                className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto sm:text-sm"
              >
                {index + 1 < total ? 'السؤال التالي ←' : 'عرض نتيجة التشخيص ←'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
