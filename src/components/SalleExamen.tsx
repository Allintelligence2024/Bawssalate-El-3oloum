// قاعة الامتحان الموحّدة — تجمع أنماط الاختبار الثلاثة حسب الوقت المتاح لديك الآن فقط:
// 1) 10 د سريع (الامتحان التجريبي السريع)
// 2) 20 د اختبار الجاهزية (/20 على سلم 5·7·8 الرسمي)
// 3) 4 سا 30 د باك كامل (محاكاة ورقة البكالوريا الرسمية بالورقة والقلم)

import { useState } from 'react';
import { ArrowRight, Clock, FileCheck2, Timer } from 'lucide-react';
import type { BilanExamen, Etat, ExamenReadinessRecord } from '../types';
import type { Qualite } from '../utils/srs';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';
import ExamBlanc from './ExamBlanc';
import ExamenReadiness from './ExamenReadiness';

export type PresetExamen = 'menu' | 'rapide10' | 'readiness20';

interface Props {
  etat: Etat;
  presetInitial?: PresetExamen;
  onFermer: () => void;
  onTermineExamBlanc: (bilan: BilanExamen) => void;
  onItemReussi: (id: string, erreurs?: number) => void;
  onResultatKafaa: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
  ) => void;
  onCarnetFaute: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
  onEnregistrerReadiness: (record: ExamenReadinessRecord) => void;
  onOuvrirMethodologie: () => void;
  onOuvrirLaboRedaction: () => void;
  onOuvrirSimulation4h30: () => void;
}

export default function SalleExamen({
  etat,
  presetInitial = 'menu',
  onFermer,
  onTermineExamBlanc,
  onItemReussi,
  onResultatKafaa,
  onCarnetFaute,
  onEnregistrerReadiness,
  onOuvrirMethodologie,
  onOuvrirLaboRedaction,
  onOuvrirSimulation4h30,
}: Props) {
  const [preset, setPreset] = useState<PresetExamen>(presetInitial);

  if (preset === 'rapide10') {
    return (
      <ExamBlanc
        etat={etat}
        onFermer={() => setPreset('menu')}
        onTermine={onTermineExamBlanc}
        onItemReussi={onItemReussi}
        onResultatKafaa={onResultatKafaa}
        onCarnetFaute={onCarnetFaute}
      />
    );
  }

  if (preset === 'readiness20') {
    return (
      <ExamenReadiness
        etat={etat}
        uniteInitiale={etat.onboarding?.uniteDepart}
        onEnregistrerResultat={onEnregistrerReadiness}
        onOuvrirMethodologie={onOuvrirMethodologie}
        onOuvrirBaniTexte={onOuvrirLaboRedaction}
        onFermer={() => setPreset('menu')}
      />
    );
  }

  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const nbExamBlancs = etat.examens?.length ?? 0;

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-24 text-ink" data-testid="salle-examen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={onFermer}
            data-testid="btn-retour-salle-examen"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink-soft hover:border-forest hover:text-forest"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>رجوع</span>
          </button>
          <p className="font-naskh truncate text-base font-black text-ink">قاعة الامتحان</p>
          <span className="w-12" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-5">
        <div>
          <p className="oeil">اختر وقتك فقط — الباقي منظّم</p>
          <h1 className="titre-1 mt-0.5">كم دقيقة لديك الآن للاختبار؟</h1>
          <p className="petit doux mt-1">
            مكان واحد لاختبار مستواك الحقيقي قبل الباك — بلا توتّر وبسلّم التصحيح الرسمي.
          </p>
        </div>

        <div className="grid gap-3">
          {/* 1. 10 دقائق — سريع */}
          <button
            type="button"
            data-testid="preset-exam-10m"
            onClick={() => setPreset('rapide10')}
            className="carte group flex flex-col justify-between p-4 text-right transition hover:border-forest hover:bg-sage-soft/25 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest">
                  <Timer className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-forest">
                    <BdiLtr>10</BdiLtr> دقائق · بلا ضغط وقت
                  </p>
                  <h2 className="font-naskh text-lg font-black text-ink">الامتحان السريع</h2>
                </div>
              </div>
              <span className="tnum text-xs font-bold text-mute">
                {nbExamBlancs > 0 ? `${nb(nbExamBlancs)} منجز` : 'وظيفة خفيفة'}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
              6 أسئلة استرجاع من المجالات الثلاثة + استقصاء وثيقتين في 4 مراحل منظّمة. مثالي
              لمراجعة سريعة قبل النوم.
            </p>
            <span className="mt-3 text-xs font-extrabold text-forest">ابدأ اختبار 10 د ←</span>
          </button>

          {/* 2. 20 دقيقة — اختبار الجاهزية /20 */}
          <button
            type="button"
            data-testid="preset-exam-20m"
            onClick={() => setPreset('readiness20')}
            className="carte group flex flex-col justify-between border-forest/35 bg-sage-soft/25 p-4 text-right transition hover:border-forest sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-forest/30 bg-forest text-paper">
                  <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-forest">
                    <BdiLtr>20</BdiLtr> دقيقة · سلم <BdiLtr>5 · 7 · 8</BdiLtr> الرسمي
                  </p>
                  <h2 className="font-naskh text-lg font-black text-ink">
                    اختبار الجاهزية <BdiLtr>(/20)</BdiLtr>
                  </h2>
                </div>
              </div>
              <span className="tnum text-xs font-extrabold text-honey-ink">
                {dernierReadiness ? (
                  <>
                    آخر نقطة:{' '}
                    <BdiLtr>{dernierReadiness.noteSur20.toFixed(2)} / 20</BdiLtr>
                  </>
                ) : (
                  'تقييم صادق'
                )}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
              قياس حقيقي على 20 يكشف أكبر سببين لتسرّب نقاطك ويرسم منحنى تطوّرك «قبل ← بعد».
            </p>
            <span className="mt-3 text-xs font-extrabold text-forest">
              ابدأ اختبار الجاهزية (/20) ←
            </span>
          </button>

          {/* 3. 4 سا 30 د — باك كامل */}
          <button
            type="button"
            data-testid="preset-exam-4h30"
            onClick={onOuvrirSimulation4h30}
            className="carte group flex flex-col justify-between p-4 text-right transition hover:border-forest hover:bg-sage-soft/25 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-honey-soft text-honey-ink">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-honey-ink">
                    <BdiLtr>4</BdiLtr> سا <BdiLtr>30</BdiLtr> د · ورقة مزدوجة وقلم
                  </p>
                  <h2 className="font-naskh text-lg font-black text-ink">
                    محاكاة البكالوريا الكاملة
                  </h2>
                </div>
              </div>
              <span className="tnum text-xs font-bold text-mute">30 موضوعًا</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
              عِش أجواء القاعة الرسمية مع مواضيع 2013–2026، مؤقّت هادئ، وتصحيح سطرًا بسطر بعد
              الانتهاء على ورقتك.
            </p>
            <span className="mt-3 text-xs font-extrabold text-forest">
              افتح محاكاة 4 سا 30 د ←
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
