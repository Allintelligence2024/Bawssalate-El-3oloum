// الباك والمنهجية (V5/V6) — قاعدة 80/20 بـ 0 تبويبات داخلية و0 أرقام ضخمة مرعبة:
//   • 3 أبواب رئيسية واضحة فقط:
//       1) مسار المنهجية (فهم السؤال، استغلال الوثائق، التحرير، التصحيح)
//       2) مواضيع الباك (30) (2013–2026 + X-Ray + وضع الورقة المزدوجة)
//       3) اختبار الجاهزية (/20 مباشر من السؤال 1)
//   • درج «أدوات إضافية» بتصميم عصري ومنظّم يجمع كلّ الأدوات المساندة بلا تشتيت.

import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  FileText,
  Flame,
  Gauge,
  Layers,
  PenLine,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import type { Qualite } from '../utils/srs';
import type { EtapeParcoursMethodo } from '../data/methodologie/kitfiPro';
import type { MetaBucketFuite } from '../utils/radarFuites';
import { VERBES_ADAIYA_26 } from '../data/methodologie/kitfiMethodo';
import { BdiLtr } from './BdiLtr';
import CarteRadarFuites from './CarteRadarFuites';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import RappelTroisQuestions from './RappelTroisQuestions';

interface Props {
  etat: Etat;
  // الجلسة السريعة الموحّدة وأدوات التثبيت
  onOuvrirSession3Min?: () => void;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onDemarrerRevueCroisee?: () => void;
  onChoisirDefi?: (type: TypeDefi) => void;
  onDemarrerKouest?: (lessonId: string) => void;
  onDefi60?: () => void;
  onSprint3Min?: () => void;
  onAllerExercices?: () => void;
  // الباك والمنهجية الموحّدة
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirLaboRedaction?: () => void;
  onOuvrirSalleExamen?: () => void;
  onOuvrirExamBlanc?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: (cible?: { piste?: EtapeParcoursMethodo; vue?: string }) => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  onOuvrirFakh: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
  passActif?: boolean;
}

export default function Tadarobati({
  etat,
  onOuvrirSession3Min,
  onSprint3Min,
  onAllerExercices,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirLaboRedaction,
  onOuvrirSalleExamen,
  onOuvrirBaniTexte,
  onOuvrirReadiness,
  onOuvrirMethodo,
  onOuvrirAteliersMethodo,
  onOuvrirFlashcards,
  onOuvrirSchemas,
  onOuvrirFakh,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
}: Props) {
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);

  const ouvrirAteliers = (cible?: { piste?: EtapeParcoursMethodo; vue?: string }) => {
    if (onOuvrirAteliersMethodo) {
      onOuvrirAteliersMethodo(cible);
    } else {
      onOuvrirMethodo();
    }
  };

  const handleReparerFuite = (cible: MetaBucketFuite) => {
    ouvrirAteliers({ piste: cible.pisteCible, vue: cible.vueCible });
  };

  const lancerSession3Min = onOuvrirSession3Min ?? onSprint3Min ?? onOuvrirFakh;
  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const uniteActive = etat.onboarding?.uniteDepart;

  return (
    <div dir="rtl" className="mx-auto max-w-4xl overflow-x-clip px-4 pb-24 pt-4 lg:px-6 lg:pb-12">
      {/* ترويسة واضحة ومباشرة */}
      <header className="stagger-item stagger-1 mb-4">
        <p className="oeil">طريقك نحو علامة كاملة في الباك</p>
        <h1 className="titre-1 mt-0.5">الباك والمنهجية</h1>
      </header>

      {/* إحماء الأسئلة الثلاثة عند فتحه صراحةً */}
      {ouvertRappel3q && (
        <div className="mb-4">
          <RappelTroisQuestions
            etat={etat}
            ouvertInitial={ouvertRappel3q}
            onTravailEffectue={onTravailEffectue}
            onOuvrirLecon={onOuvrirLecon}
          />
        </div>
      )}

      {/* رادار تسرب النقاط الحيّ (يظهر بذكاء حين تتوفر قراءة مفيدة) */}
      <div className="stagger-item stagger-2 mb-4">
        <CarteRadarFuites
          onReparerFuite={handleReparerFuite}
          onLancerSession3Min={lancerSession3Min}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          الأبواب الثلاثة الرئيسية (قاعدة 80/20 — بلا تبويبات داخلية)
            1) مسار المنهجية
            2) مواضيع الباك (30)
            3) اختبار الجاهزية (/20)
         ══════════════════════════════════════════════════════════════════ */}
      <section aria-label="الأبواب الرئيسية" className="space-y-3.5" data-testid="bac-3-flagships">
        {/* الباب 1: مسار المنهجية */}
        <article
          data-testid="card-parcours-methodo"
          className="carte carte-interactive stagger-item stagger-3 relative overflow-hidden border-forest/35 bg-gradient-to-bl from-sage-soft/50 via-paper to-paper p-5"
        >
          <div className="flex items-center gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest text-paper shadow-sm"
              aria-hidden="true"
            >
              <Compass className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-forest">
                4 خطوات · اقرأ · استغلّ · حرّر · صحّح
              </p>
              <h2 className="font-naskh mt-0.5 text-lg font-black text-ink sm:text-xl">
                مسار المنهجية
              </h2>
            </div>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
            أتقن الأفعال الأدائية، استغلال الوثائق، وبناء النص العلمي خطوة بخطوة بتمارين قصيرة.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="btn-open-methodologie-hero"
              onClick={() => ouvrirAteliers()}
              className="btn btn-secondary min-h-[46px] flex-1 border-forest/40 text-sm font-extrabold text-forest"
            >
              <span>ابدأ مسار المنهجية</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="btn-carnet-poche-tadarobati"
              onClick={() => setCarnetPocheOuvert(true)}
              className="btn btn-secondary min-h-[46px] shrink-0 gap-1.5 px-3.5 text-xs font-extrabold"
            >
              <BookOpen className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>كراس الجيب ({nb(VERBES_ADAIYA_26.length)})</span>
            </button>
          </div>
        </article>

        {/* الباب 2: مواضيع الباك (30) */}
        <article
          data-testid="card-sujets-bac-30"
          className="carte carte-interactive stagger-item stagger-4 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-honey-soft text-honey-ink"
                aria-hidden="true"
              >
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold text-honey-ink">
                  <BdiLtr>2013–2026</BdiLtr> · حلول رسمية + كاشف <BdiLtr>X-Ray</BdiLtr>
                </p>
                <h2 className="font-naskh mt-0.5 text-lg font-black text-ink sm:text-xl">
                  مواضيع الباك (30)
                </h2>
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
            تدرّب على المواضيع الرسمية مع لمس أيّ فعل أدائي لكشف خطّته، أو جرّب وضع الورقة المزدوجة.
          </p>

          <button
            type="button"
            data-testid="btn-open-sujets-bac"
            onClick={() => (onOuvrirSujetsBac ? onOuvrirSujetsBac(false) : onOuvrirUltimes())}
            className="btn btn-secondary mt-4 min-h-[46px] w-full text-sm font-extrabold"
          >
            <span>افتح مواضيع الباك</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>

        {/* الباب 3: اختبار الجاهزية (/20) */}
        <article
          data-testid="card-salle-examen"
          className="carte carte-interactive stagger-item stagger-5 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-leaf-soft text-forest"
                aria-hidden="true"
              >
                <Gauge className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold text-forest">
                  قياس واقعي في 20 دقيقة · دخول مباشر للسؤال 1
                </p>
                <h2 className="font-naskh mt-0.5 text-lg font-black text-ink sm:text-xl">
                  اختبار الجاهزية
                </h2>
              </div>
            </div>
            {dernierReadiness && (
              <span className="tnum shrink-0 rounded-xl border border-forest/25 bg-sage-soft/50 px-2.5 py-1 text-xs font-black text-forest">
                <BdiLtr>{dernierReadiness.noteSur20.toFixed(2)} / 20</BdiLtr>
              </span>
            )}
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
            اعرف مستواك الحقيقي على 20 في وحدتك الحالية مع كشف نقاط الضعف التي تحتاج إصلاحًا.
          </p>

          <button
            type="button"
            data-testid="btn-open-salle-examen"
            onClick={() =>
              onOuvrirReadiness
                ? onOuvrirReadiness(uniteActive)
                : onOuvrirSalleExamen?.()
            }
            className="btn btn-secondary mt-4 min-h-[46px] w-full text-sm font-extrabold"
          >
            <span>ابدأ اختبار الجاهزية</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          درج «أدوات إضافية» بتصميم منظّم وعصري (بطاقات أيقونات مريحة للّمس)
         ══════════════════════════════════════════════════════════════════ */}
      <details
        data-testid="bac-extra-tools-drawer"
        className="carte group mt-5 overflow-hidden border-line/90 p-0"
      >
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-sage-soft/25">
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest"
              aria-hidden="true"
            >
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-naskh text-sm font-black text-ink">أدوات إضافية</p>
              <p className="text-[11px] font-semibold text-mute">
                مختبر التحرير · قاعة 4 سا 30 د · الفخاخ · البطاقات · الرسوم
              </p>
            </div>
          </div>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bg text-ink-soft transition-transform duration-200 group-open:rotate-180">
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </span>
        </summary>

        <div className="grid grid-cols-1 gap-2.5 border-t border-line bg-bg/50 p-4 sm:grid-cols-2">
          {/* جلسة 3 د يومية */}
          <button
            type="button"
            data-testid="btn-session-3min-strip"
            onClick={lancerSession3Min}
            className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-honey-soft text-honey-ink">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-naskh text-sm font-black text-ink">جلسة 3 د سريعة</p>
              <p className="truncate text-[11px] font-semibold text-mute">
                إحماء فوري بلا كتابة
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
          </button>

          {/* مختبر التحرير والوثائق */}
          {(onOuvrirLaboRedaction || onOuvrirBaniTexte) && (
            <button
              type="button"
              data-testid="btn-open-labo-redaction"
              onClick={() =>
                onOuvrirLaboRedaction
                  ? onOuvrirLaboRedaction()
                  : onOuvrirBaniTexte?.(uniteActive)
              }
              className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
                <PenLine className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-naskh text-sm font-black text-ink">مختبر التحرير</p>
                <p className="truncate text-[11px] font-semibold text-mute">
                  النصّ العلمي والوثائق خطوة بخطوة
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
            </button>
          )}

          {/* قاعة الامتحان الكاملة 4 سا 30 د */}
          {onOuvrirSalleExamen && (
            <button
              type="button"
              onClick={onOuvrirSalleExamen}
              className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-honey-soft text-honey-ink">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-naskh text-sm font-black text-ink">
                  محاكاة <BdiLtr>4 سا 30 د</BdiLtr>
                </p>
                <p className="truncate text-[11px] font-semibold text-mute">
                  تنظيم الوقت في قاعة الامتحان
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
            </button>
          )}

          {/* محلّل التعليمة X-Ray */}
          <button
            type="button"
            data-testid="btn-xray-quick-tadarobati"
            onClick={() => ouvrirAteliers({ vue: 'dictionnaire' })}
            className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-naskh text-sm font-black text-ink">
                محلّل التعليمة <BdiLtr>X-Ray</BdiLtr>
              </p>
              <p className="truncate text-[11px] font-semibold text-mute">
                الصق أيّ سؤال لتكشف خطّته
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
          </button>

          {/* صيّاد الفخاخ */}
          <button
            type="button"
            onClick={onOuvrirFakh}
            className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-naskh text-sm font-black text-ink">صيّاد الفخاخ</p>
              <p className="truncate text-[11px] font-semibold text-mute">
                جولات قصيرة من 5 فخاخ شائعة
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
          </button>

          {/* التمارين القصوى */}
          <button
            type="button"
            onClick={onOuvrirUltimes}
            className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-leaf-soft text-forest">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-naskh text-sm font-black text-ink">تمارين مسعى علمي</p>
              <p className="truncate text-[11px] font-semibold text-mute">
                وثائق ومنحنيات مختارة للتدريب
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
          </button>

          {/* البطاقات الذكية */}
          {onOuvrirFlashcards && (
            <button
              type="button"
              onClick={onOuvrirFlashcards}
              className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-naskh text-sm font-black text-ink">البطاقات الذكية</p>
                <p className="truncate text-[11px] font-semibold text-mute">
                  تثبيت المصطلحات بالتكرار المتباعد
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
            </button>
          )}

          {/* الرسوم والمخطّطات */}
          <button
            type="button"
            onClick={onOuvrirSchemas}
            className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-honey-soft text-honey-ink">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-naskh text-sm font-black text-ink">الرسوم والمخطّطات</p>
              <p className="truncate text-[11px] font-semibold text-mute">
                سمّ البيانات التخطيطية باللمس
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
          </button>

          {/* بنك الأسئلة */}
          {onAllerExercices && (
            <button
              type="button"
              onClick={onAllerExercices}
              className="carte carte-interactive group/card flex min-h-[68px] items-center gap-3 p-3.5 text-right hover:border-forest sm:col-span-2"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-leaf-soft text-forest">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-naskh text-sm font-black text-ink">بنك الأسئلة السريع</p>
                <p className="truncate text-[11px] font-semibold text-mute">
                  اختيار من متعدّد وتعريفات حسب الوحدة
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 shrink-0 text-mute transition-transform group-hover/card:-translate-x-0.5 group-hover/card:text-forest" />
            </button>
          )}
        </div>
      </details>

      {/* كراس الجيب الفوري */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}
