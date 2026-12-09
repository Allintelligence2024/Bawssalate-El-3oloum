// الباك والمنهجية (V2) — واجهة مبسّطة بـ 0 تشتيت لـ 11 ليلًا:
//   • شريط علوي مضغوط: ⚡ جلسة 3 د يومية (فخاخ + أفعال أدائية + تذكّر وحدتك)
//   • تبويبان فقط:
//       1) «المنهجية» (ابنِ ردّة الفعل): رادار تسرب النقاط + 4 مسارات أساسية خطّية (L1→L2→L3) + كراس الجيب (26 فعلًا)
//       2) «الباك» (سجّل في مواضيع حقيقية): 3 بطاقات رئيسية فقط (مواضيع البكالوريا 30 · مختبر التحرير والوثائق · قاعة الامتحان)
//   • نُقل «مختبر الفضول (22 تجربة)» و«الخرائط الذهنية (30 خريطة)» إلى تبويب «الوحدات» بجانب الدروس.

import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  FileText,
  Flame,
  Lock,
  PenLine,
} from 'lucide-react';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import type { Qualite } from '../utils/srs';
import type { EtapeParcoursMethodo } from '../data/methodologie/kitfiPro';
import type { MetaBucketFuite } from '../utils/radarFuites';
import { compteursTadarobati } from '../utils/tadarobatiResume';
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

type OngletV2 = 'manhajia' | 'bac';

const CLE_ONGLET_V2 = 'kunz_tadarobati_v2_tab';

interface PisteReflexe {
  id: EtapeParcoursMethodo;
  numero: string;
  titre: string;
  sousTitre: string;
  ladder: string;
  vueParDefaut?: string;
}

const PISTES_REFLEXE_4: PisteReflexe[] = [
  {
    id: 'etape1',
    numero: '01',
    titre: 'اقرأ وفكّك التعليمة',
    sousTitre: 'تحديد الفعل الأدائي (بسيطة ≠ مركّبة) وفكّ شفرة السياق',
    ladder: 'المسطّر الذكي · الحِربائية · فكّ التعليمة',
  },
  {
    id: 'etape2',
    numero: '02',
    titre: 'حلّل واستغلّ الوثائق',
    sousTitre: 'رادار الشاهد والأرقام + تركيب فقرة «حلّل/فسّر/صادق» باللمس',
    ladder: 'رادار الوثيقة · لبنات باللمس · المنحنى',
    vueParDefaut: 'briques',
  },
  {
    id: 'etape3',
    numero: '03',
    titre: 'حرّر وارسم بـ 20/20',
    sousTitre: 'إصلاح الجمل الوزارية، هيكلة النصّ العلمي، والمخطّط المزدوج',
    ladder: 'إصلاح الجملة · النص العلمي · المخطّط',
  },
  {
    id: 'etape4',
    numero: '04',
    titre: 'صحّح واضمن العلامة',
    sousTitre: 'صحّح ورقة تلميذ (11/20 ← 18.5/20) بقلم الأستاذ الأحمر و0.25ن',
    ladder: 'ورقة 11/20 · سلم 0.25ن · إدارة الوقت',
    vueParDefaut: 'rayonsX',
  },
];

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
  passActif = false,
}: Props) {
  const [onglet, setOngletState] = useState<OngletV2>(() => {
    try {
      const saved = sessionStorage.getItem(CLE_ONGLET_V2);
      if (saved === 'manhajia' || saved === 'bac') return saved;
    } catch {
      // تجاهل
    }
    return 'manhajia';
  });
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);

  const setOnglet = (next: OngletV2) => {
    setOngletState(next);
    try {
      sessionStorage.setItem(CLE_ONGLET_V2, next);
    } catch {
      // تجاهل
    }
  };

  const stats = compteursTadarobati(etat);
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

  return (
    <div dir="rtl" className="mx-auto max-w-4xl overflow-x-clip px-4 pb-24 pt-4 lg:px-6 lg:pb-12">
      {/* ترويسة مدمجة وواضحة */}
      <header className="mb-3">
        <p className="oeil">ابنِ ردّة الفعل · سجّل في مواضيع الباك</p>
        <h1 className="titre-1 mt-0.5">الباك والمنهجية</h1>
      </header>

      {/* شريط العادة اليومية المضغوط: ⚡ جلسة 3 د يومية */}
      <button
        type="button"
        data-testid="btn-session-3min-strip"
        onClick={lancerSession3Min}
        className="carte-interactive group mb-4 flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-honey-line bg-honey-soft/50 px-4 py-2.5 text-right hover:border-forest/45 hover:bg-honey-soft/75"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest text-paper"
            aria-hidden="true"
          >
            <Flame className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <p className="font-naskh truncate text-sm font-black text-ink">
              جلسة 3 د يومية
            </p>
            <p className="truncate text-[11px] font-bold text-ink-soft">
              فخاخ · أفعال أدائية · تذكّر نشط (بلا كتابة)
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-forest transition-transform group-hover:-translate-x-0.5">
          <span>ابدأ</span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>

      {/* إحماء الأسئلة الثلاثة فقط عند فتحه صراحةً من الدعوة */}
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

      {/* تبويبان نظيفان فقط: المنهجية | الباك */}
      <div
        className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-line bg-paper p-1"
        role="tablist"
        aria-label="أقسام الباك والمنهجية"
      >
        {(
          [
            ['manhajia', 'المنهجية'],
            ['bac', 'الباك'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-testid={`tab-v2-${id}`}
            aria-selected={onglet === id}
            onClick={() => setOnglet(id)}
            className={`min-h-[44px] rounded-xl px-3 text-sm font-extrabold whitespace-nowrap transition-colors ${
              onglet === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 1: المنهجية (ابنِ ردّة الفعل)
          1) رادار تسرب النقاط
          2) 4 مسارات أساسية خطّية (L1 → L2 → L3)
          3) كراس الجيب السريع (26 فعلًا)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'manhajia' && (
        <section aria-label="المنهجية" className="space-y-4" data-testid="panel-v2-manhajia">
          {/* 1. بطاقة رادار تسرب النقاط الحيّة */}
          <CarteRadarFuites
            onReparerFuite={handleReparerFuite}
            onLancerSession3Min={lancerSession3Min}
          />

          {/* 2. المسارات الأربعة الأساسية لردّة الفعل (تستبدل 16 بطاقة مكدّسة بـ 4 مسارات خطّية) */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-naskh text-base font-black text-ink">
                مسارات ردّة الفعل الأربع
              </h2>
              <button
                type="button"
                data-testid="btn-open-methodologie-hero"
                onClick={() => ouvrirAteliers()}
                className="text-xs font-extrabold text-forest hover:underline"
              >
                افتح المسار الكامل ←
              </button>
            </div>

            <div className="grid min-w-0 gap-3 sm:grid-cols-2" data-testid="pistes-reflexes-4">
              {PISTES_REFLEXE_4.map((piste) => {
                const estPisteDecouverte = piste.id === 'etape1';
                const verrouillee = !passActif && !estPisteDecouverte;
                return (
                  <button
                    key={piste.id}
                    type="button"
                    data-testid={`piste-reflexe-${piste.id}`}
                    onClick={() =>
                      ouvrirAteliers({
                        piste: piste.id,
                        ...(piste.vueParDefaut ? { vue: piste.vueParDefaut } : {}),
                      })
                    }
                    className="carte carte-interactive group flex w-full min-w-0 max-w-full flex-col justify-between overflow-hidden p-4 text-right hover:border-forest hover:bg-sage-soft/25"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="tnum font-naskh text-sm font-black text-forest">
                          المسار {piste.numero}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-mute">
                          {verrouillee ? (
                            <>
                              <Lock className="h-3 w-3 text-honey-ink" aria-hidden="true" />
                              <span className="text-honey-ink">Pass Bac</span>
                            </>
                          ) : passActif ? (
                            <span className="text-forest">مفتوح · Pass Bac</span>
                          ) : (
                            'مجاني · ورشة اكتشاف'
                          )}
                        </span>
                      </div>
                      <h3 className="font-naskh mt-1 text-base font-black text-ink">
                        {piste.titre}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {piste.sousTitre}
                      </p>
                    </div>
                    <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                      <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-mute">
                        {piste.ladder}
                      </span>
                      <span className="shrink-0 text-xs font-extrabold text-forest transition-transform group-hover:-translate-x-0.5">
                        {verrouillee ? 'استكشف ←' : 'تدرّب ←'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. زرّ مرجع فوري بنقرة واحدة: كراس الجيب (26 فعلًا) + محلّل X-Ray */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              data-testid="btn-carnet-poche-tadarobati"
              onClick={() => setCarnetPocheOuvert(true)}
              className="carte flex min-h-[54px] items-center justify-between gap-3 px-4 py-3 text-right transition hover:border-forest hover:bg-sage-soft/25"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
                  <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-naskh text-sm font-black text-ink">
                    كراس الجيب ({nb(VERBES_ADAIYA_26.length)} فعلًا)
                  </p>
                  <p className="text-[11px] font-bold text-mute">
                    مرجع سريع قبل التحرير — بلمسة واحدة
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-forest">افتح ←</span>
            </button>

            <button
              type="button"
              data-testid="btn-xray-quick-tadarobati"
              onClick={() => ouvrirAteliers({ vue: 'dictionnaire' })}
              className="carte flex min-h-[54px] items-center justify-between gap-3 px-4 py-3 text-right transition hover:border-forest hover:bg-sage-soft/25"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
                  <Compass className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-naskh text-sm font-black text-ink">
                    محلّل التعليمة <BdiLtr>X-Ray</BdiLtr>
                  </p>
                  <p className="text-[11px] font-bold text-mute">
                    الصق أيّ سؤال باك لتكشف خطّته فورًا
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-forest">فكّك ←</span>
            </button>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 2: الباك (سجّل في مواضيع حقيقية)
          3 بطاقات رئيسية فقط — بلا تشتيت ولا أدوات مكرّرة:
            1) مواضيع البكالوريا (30 موضوعًا)
            2) مختبر التحرير والوثائق (3 مستويات: جملة ← موجّه ← حرّ)
            3) قاعة الامتحان (10 د · 20 د /20 · 4 سا 30 د)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'bac' && (
        <section aria-label="الباك" className="space-y-4" data-testid="panel-v2-bac">
          <div className="grid gap-3.5" data-testid="bac-3-flagships">
            {/* البطاقة 1: مواضيع البكالوريا (30 موضوعًا) */}
            {onOuvrirSujetsBac && (
              <section
                data-testid="card-sujets-bac-30"
                className="carte border-forest/35 bg-sage-soft/30 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                    <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <BdiLtr>2013–2026</BdiLtr> · علوم تجريبية · أشعّة <BdiLtr>X-Ray</BdiLtr> + جسر
                      الورقة
                    </span>
                  </span>
                  <span className="tnum font-extrabold text-honey-ink">30 موضوعًا رسميًّا</span>
                </div>

                <h2 className="font-naskh mt-2 text-xl font-black text-ink">
                  مواضيع البكالوريا (30 موضوعًا)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
                  تدرّب على المواضيع الرسمية مع لمس أيّ فعل أدائي لكشف خطّته فوريًا، أو فعّل «وضع
                  الورقة المزدوجة» للحلّ بالقلم ثم التصحيح بـ 0.25ن.
                </p>

                <button
                  type="button"
                  data-testid="btn-open-sujets-bac"
                  onClick={() => onOuvrirSujetsBac(false)}
                  className="btn btn-primary mt-4 min-h-[46px] w-full text-sm font-extrabold"
                >
                  افتح مواضيع البكالوريا ←
                </button>
              </section>
            )}

            {/* البطاقة 2: مختبر التحرير والوثائق (يجمع أدوات الكتابة الأربع في سلّم واحد) */}
            <section
              data-testid="card-labo-redaction"
              className="carte p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                  <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>سلّم التحرير: الجملة ← النصّ الموجّه ← التركيب الحرّ</span>
                </span>
                <span className="tnum font-bold text-mute">
                  5 ن + 15 ن
                </span>
              </div>

              <h2 className="font-naskh mt-2 text-lg font-black text-ink sm:text-xl">
                مختبر التحرير والوثائق
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
                مكان واحد لإتقان الصياغة العلمية والنصّ العلمي (5ن) والتمارين بالوثائق — باللمس أو
                التحرير المتدرّج.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="btn-open-labo-redaction"
                  onClick={() =>
                    onOuvrirLaboRedaction
                      ? onOuvrirLaboRedaction()
                      : onOuvrirBaniTexte?.(etat.onboarding?.uniteDepart)
                  }
                  className="btn btn-primary min-h-[44px] flex-1 text-xs font-extrabold sm:text-sm"
                >
                  افتح مختبر التحرير ←
                </button>
                <button
                  type="button"
                  onClick={onOuvrirUltimes}
                  className="btn btn-secondary min-h-[44px] px-3.5 text-xs font-extrabold"
                >
                  التمارين القصوى ({nb(stats.ultimesTotal)})
                </button>
              </div>
            </section>

            {/* البطاقة 3: قاعة الامتحان (تجمع 10 د · 20 د /20 · 4 سا 30 د) */}
            <section
              data-testid="card-salle-examen"
              className="carte p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-honey-ink">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <BdiLtr>10 د</BdiLtr> سريع · <BdiLtr>20 د</BdiLtr> جاهزية (/20) ·{' '}
                    <BdiLtr>4 سا 30 د</BdiLtr> كامل
                  </span>
                </span>
                {dernierReadiness && (
                  <span className="tnum font-extrabold text-forest">
                    آخر نقطة:{' '}
                    <BdiLtr>{dernierReadiness.noteSur20.toFixed(2)} / 20</BdiLtr>
                  </span>
                )}
              </div>

              <h2 className="font-naskh mt-2 text-lg font-black text-ink sm:text-xl">
                قاعة الامتحان
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
                اختر الوقت المتاح لديك فقط — من وظيفة سريعة في 10 دقائق إلى اختبار الجاهزية على 20
                أو محاكاة 4 سا 30 د كاملة.
              </p>

              <button
                type="button"
                data-testid="btn-open-salle-examen"
                onClick={() =>
                  onOuvrirSalleExamen
                    ? onOuvrirSalleExamen()
                    : onOuvrirReadiness?.(etat.onboarding?.uniteDepart)
                }
                className="btn btn-secondary mt-4 min-h-[44px] w-full text-xs font-extrabold sm:text-sm"
              >
                ادخل قاعة الامتحان ←
              </button>
            </section>
          </div>

          {/* أدوات تثبيت مساندة مطوية بهدوء حتى لا يضيع أي محتوى دون تشتيت */}
          <details className="carte group p-4">
            <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 text-xs font-extrabold text-ink-soft">
              <span>أدوات مراجعة وتثبيت إضافية (بنك الأسئلة · الرسوم · البطاقات · الفخاخ)</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              {onAllerExercices && (
                <button
                  type="button"
                  onClick={onAllerExercices}
                  className="min-h-[42px] rounded-xl border border-line bg-bg px-3 py-2 text-right text-xs font-bold text-ink transition hover:border-forest hover:text-forest"
                >
                  بنك الأسئلة ({nb(stats.drillsTotal)})
                </button>
              )}
              <button
                type="button"
                onClick={onOuvrirSchemas}
                className="min-h-[42px] rounded-xl border border-line bg-bg px-3 py-2 text-right text-xs font-bold text-ink transition hover:border-forest hover:text-forest"
              >
                الرسوم والمخطّطات ({nb(stats.schemasTotal)})
              </button>
              {onOuvrirFlashcards && (
                <button
                  type="button"
                  onClick={onOuvrirFlashcards}
                  className="min-h-[42px] rounded-xl border border-line bg-bg px-3 py-2 text-right text-xs font-bold text-ink transition hover:border-forest hover:text-forest"
                >
                  البطاقات الذكية
                </button>
              )}
              <button
                type="button"
                onClick={onOuvrirFakh}
                className="min-h-[42px] rounded-xl border border-line bg-bg px-3 py-2 text-right text-xs font-bold text-ink transition hover:border-forest hover:text-forest"
              >
                صيّاد الفخاخ الكامل
              </button>
            </div>
          </details>
        </section>
      )}

      {/* كراس الجيب الفوري متاح مباشرةً من شاشة المنهجية */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}
