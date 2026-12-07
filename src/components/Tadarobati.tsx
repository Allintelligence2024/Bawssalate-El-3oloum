// الباك والمنهجية — مركز التدريب المبسّط في 3 تبويبات صافية (≤ 3 بطاقات رئيسية لكل تبويب بلا تكرار):
// 1) الباك والورقة (مواضيع الباك الرسمية 30 · باني النص العلمي والتحرير 18 · اختبار جاهزية الباك /20)
// 2) المنهجية والمختبر (منهجية البوصلة · مختبر الفضول 22 تجربة · الوثائق والرسوم الوظيفية + دليل الأفعال)
// 3) تثبيت 3 د (أولوية الأخطاء · جلسة 3 دقائق ذكية موحّدة · صيّاد الفخاخ + البطاقات وبنك الأسئلة)

import { useState, type ReactNode } from 'react';
import { titreLecon } from '../data/programme';
import { SUJETS_TEXTE_SCIENTIFIQUE } from '../data/textesScientifiques';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import { etapesKouest, etapesReussies, leconDeLaQuete } from '../utils/kouest';
import { competenceDue, prochaineAction } from '../utils/moteur';
import { composerRevueCroisee, disponibiliteCroisee, nomDomaine } from '../utils/revueCroisee';
import type { Qualite } from '../utils/srs';
import { calculerStatsMethodologieUnifiees } from '../utils/statsMethodologieUnifiees';
import { compteursTadarobati, resumeRevisionErreurs } from '../utils/tadarobatiResume';
import CarteDefi from './CarteDefi';
import {
  IcoBoussole,
  IcoCarnet,
  IcoChrono,
  IcoCible,
  IcoDiplome,
  IcoMethodologieBoussole,
} from './Icones';
import RappelTroisQuestions from './RappelTroisQuestions';

export type OngletTadarobati = 'quotidien' | 'ultimes' | 'labo';
type ModeRapide = 'kouest' | 'sprint' | 'defi60';

interface Props {
  etat: Etat;
  ongletInitial?: OngletTadarobati;
  onChangerOnglet?: (onglet: OngletTadarobati) => void;
  // تمارين يومية وكويست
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
  // التمارين القصوى، مواضيع الباك، المختبر، المنهجية، والأدوات المباشرة
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirExamBlanc?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: () => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  onOuvrirFakh: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
}

const ETAPES_METHODE = [
  'اقرأ التعليمات وحدّد الفعل (حلِّل، فسِّر، استنتج…) قبل أن تبدأ الإجابة.',
  'أجب من ذاكرتك أوّلًا — حتّى لو كانت ناقصة، فالمحاولة هي ما يثبّت الفهم.',
  'قارن بعناصر الإجابة النموذجية، وسجّل الفخّ الذي وقعت فيه لتفاديه لاحقًا.',
];

const VERBES_CLES = [
  { verbe: 'حلّل / قارن', role: 'استخراج معطيات الوثيقة بالأرقام والاتجاهات' },
  { verbe: 'فسّر', role: 'ربط النتيجة بالسبب والآلية العلمية' },
  { verbe: 'استنتج', role: 'القاعدة المختصرة المستخلصة من الدليل مباشرة' },
  { verbe: 'وضّح / اشرح', role: 'تسلسل سببي كامل يربط معطيات الوثائق' },
];

function CarteOutil({
  icone,
  duree,
  titre,
  description,
  progres,
  action,
  onClick,
  testId,
}: {
  icone: ReactNode;
  duree: string;
  titre: string;
  description: string;
  progres?: string;
  action: string;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className="carte group flex flex-col justify-between p-4 text-right transition-colors hover:border-forest/50 hover:bg-sage-soft/35"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest transition-colors group-hover:border-forest/30 group-hover:bg-forest group-hover:text-paper"
            aria-hidden="true"
          >
            <span className="block h-4.5 w-4.5">{icone}</span>
          </span>
          <span className="whitespace-nowrap text-[11px] font-bold text-mute">{duree}</span>
        </div>
        <h3 className="font-naskh mt-3 text-base font-extrabold leading-snug text-ink">{titre}</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
        <span className="tnum text-[11px] font-bold text-mute">{progres ?? ''}</span>
        <span className="whitespace-nowrap text-xs font-extrabold text-forest">{action} ←</span>
      </div>
    </button>
  );
}

export default function Tadarobati({
  etat,
  ongletInitial,
  onChangerOnglet,
  onResultatKafaa,
  onDemarrerRevueCroisee,
  onChoisirDefi,
  onDemarrerKouest,
  onDefi60,
  onSprint3Min,
  onAllerExercices,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirExamBlanc,
  onOuvrirBaniTexte,
  onOuvrirReadiness,
  onOuvrirMethodo,
  onOuvrirAteliersMethodo,
  onOuvrirFlashcards,
  onOuvrirAteliersCartes,
  onOuvrirSchemas,
  onOuvrirFakh,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
}: Props) {
  const [ongletLocal, setOngletLocal] = useState<OngletTadarobati>(
    () => (ouvertRappel3q ? 'quotidien' : (ongletInitial ?? 'ultimes')),
  );
  const onglet: OngletTadarobati = ouvertRappel3q ? 'quotidien' : (ongletInitial ?? ongletLocal);

  function changerOnglet(cible: OngletTadarobati) {
    setOngletLocal(cible);
    onChangerOnglet?.(cible);
  }

  const [modeRapide, setModeRapide] = useState<ModeRapide>(() =>
    onDemarrerKouest ? 'kouest' : onSprint3Min ? 'sprint' : 'defi60',
  );

  const action = prochaineAction(etat);
  const competence = onResultatKafaa ? competenceDue(etat) : null;
  const revisionErreurs = resumeRevisionErreurs(etat);
  const stats = compteursTadarobati(etat);
  const statsMethodo = calculerStatsMethodologieUnifiees();
  const totalTextes = SUJETS_TEXTE_SCIENTIFIQUE.length;
  const textesFaits = Object.keys(etat.textesScientifiques ?? {}).length;

  const croisee = disponibiliteCroisee(etat);
  const leconsCroisees =
    croisee === 'prete'
      ? etat.revueCroisee && !etat.revueCroisee.faiteLe && etat.revueCroisee.lessonIds.length >= 2
        ? etat.revueCroisee.lessonIds
        : composerRevueCroisee(etat)
      : [];

  const leconQuete = onDemarrerKouest ? leconDeLaQuete(etat) : null;
  const etapesQuete = leconQuete ? etapesKouest(leconQuete) : [];
  const faitesQuete = leconQuete ? etapesReussies(etat, leconQuete) : 0;

  const modesDisponibles: { id: ModeRapide; label: string }[] = [
    ...(leconQuete && onDemarrerKouest ? [{ id: 'kouest' as const, label: 'كويست · 3 د' }] : []),
    ...(onSprint3Min ? [{ id: 'sprint' as const, label: 'سبرينت · 3 د' }] : []),
    ...(onDefi60 ? [{ id: 'defi60' as const, label: 'تنشيط · 1 د' }] : []),
  ];

  const modeActif: ModeRapide = modesDisponibles.some((m) => m.id === modeRapide)
    ? modeRapide
    : (modesDisponibles[0]?.id ?? 'kouest');

  const ouvrirAteliersMethodo = onOuvrirAteliersMethodo ?? onOuvrirMethodo;

  return (
    <div dir="rtl" className="mx-auto max-w-4xl px-4 pb-24 pt-5 lg:px-6 lg:pb-12">
      {/* الترويسة النظيفة */}
      <header className="mb-4">
        <p className="oeil">من الفهم إلى النقطة العالية</p>
        <h1 className="titre-1 mt-0.5">الباك والمنهجية</h1>
        <p className="petit doux mt-1">
          ثلاثة أقسام واضحة بلا تشتيت: ورقة الباك الرسمية، المنهجية والمختبر، وتثبيت سريع في 3 دقائق.
        </p>
      </header>

      {/* شريط التبويبات الثلاثة */}
      <div
        className="mb-5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-paper p-1"
        role="tablist"
        aria-label="أقسام الباك والمنهجية"
      >
        {(
          [
            ['ultimes', 'الباك والورقة'],
            ['labo', 'المنهجية والمختبر'],
            ['quotidien', 'تثبيت 3 د'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            data-testid={`tadarobati-tab-${id}`}
            aria-selected={onglet === id}
            onClick={() => changerOnglet(id)}
            className={`min-h-[44px] rounded-xl px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
              onglet === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 1: الباك والورقة (3 بطاقات صافية — صفر تكرار)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'ultimes' && (
        <section aria-label="الباك والورقة" className="space-y-4">
          {/* 1. بطاقة البطل — 30 موضوع بكالوريا رسمي */}
          {onOuvrirSujetsBac && (
            <section
              className="carte border-forest/35 bg-sage-soft/30 p-5"
              data-testid="card-sujets-bac-30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                  <span className="block h-4 w-4" aria-hidden="true">
                    <IcoDiplome />
                  </span>
                  2013–2026 · علوم تجريبية · 4 سا 30 د
                </span>
                <span className="tnum font-extrabold text-honey-ink">
                  30 موضوعًا رسميًّا
                </span>
              </div>

              <h2 className="font-naskh mt-2 text-xl font-extrabold text-ink">
                مواضيع البكالوريا الرسمية بمنهجية البوصلة
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                سؤال واحد مركّز في كلّ مرّة (فكّ التعليمة ← الدليل ← بناء الجواب ← صحّح كأستاذ) — أو
                محاكاة حقيقية لورقة الامتحان بـ 4 سا 30 د.
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="btn-open-sujets-bac"
                  onClick={() => onOuvrirSujetsBac(false)}
                  className="btn btn-primary min-h-[46px] w-full text-xs font-extrabold"
                >
                  ابدأ حلّ موضوع بمنهجية البوصلة ←
                </button>
                <button
                  type="button"
                  data-testid="btn-open-paper-sim"
                  onClick={() => onOuvrirSujetsBac(true)}
                  className="btn btn-secondary min-h-[46px] w-full text-xs font-extrabold"
                >
                  محاكاة 4 سا 30 د (الورقة والقلم)
                </button>
              </div>
            </section>
          )}

          {/* 2 & 3. البطاقتان المكملتان: باني النص العلمي والتحرير (5 ن) + اختبار الجاهزية (/20) */}
          <div className="grid gap-3 sm:grid-cols-2">
            {onOuvrirBaniTexte && (
              <CarteOutil
                testId="card-bani-texte"
                icone={<IcoCarnet />}
                duree="التمرين 1 · 5 نقاط"
                titre="باني النص العلمي والتحرير"
                description="هيكلة النص العلمي وتحليل الوثائق والتركيب الحرّ مع فحص محلي فوري للكلمات المفتاحية."
                progres={
                  textesFaits > 0
                    ? `${nb(textesFaits)} / ${nb(totalTextes)} موضوعًا مجرّبًا`
                    : `${nb(totalTextes)} موضوعًا رسميًّا · 11 وحدة`
                }
                action="افتح باني النص"
                onClick={() => onOuvrirBaniTexte(etat.onboarding?.uniteDepart)}
              />
            )}
            {onOuvrirReadiness && (
              <CarteOutil
                testId="card-readiness-bac"
                icone={<IcoCible />}
                duree="سلّم 5 · 7 · 8 الرسمي"
                titre="اختبار جاهزية الباك (/20)"
                description="قياس صادق على 20 مفلتر حسب وحدتك يكشف أكبر سببين لتسرّب نقاطك ويرسم تطوّرك."
                progres={
                  etat.examensReadiness?.length
                    ? `آخر نقطة: ${etat.examensReadiness[etat.examensReadiness.length - 1].noteSur20.toFixed(2)} / 20`
                    : '18 د · مفلتر حسب وحدتك'
                }
                action="ابدأ الاختبار (/20)"
                onClick={() => onOuvrirReadiness(etat.onboarding?.uniteDepart)}
              />
            )}
          </div>

          {onOuvrirExamBlanc && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-mute">
              <span>تريد وظيفة قصيرة بجزأين للتمرّن الهادئ؟</span>
              <button
                type="button"
                onClick={onOuvrirExamBlanc}
                className="min-h-[40px] font-extrabold text-forest underline-offset-4 hover:underline whitespace-nowrap"
              >
                افتح الامتحان التجريبي السريع ←
              </button>
            </div>
          )}
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 2: المنهجية والمختبر (3 بطاقات + دليل الأفعال السريع)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'labo' && (
        <section aria-label="المنهجية والمختبر" className="space-y-4">
          {/* 1. منهجية البوصلة — مختبر الإجابة */}
          <section
            data-testid="card-methodologie-hero"
            className="carte border-forest/35 bg-sage-soft/30 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                <span className="block h-4 w-4" aria-hidden="true">
                  <IcoMethodologieBoussole />
                </span>
                الركيزة الأولى · منهجية الإجابة في البكالوريا
              </span>
              <span className="tnum font-extrabold text-honey-ink" data-testid="methodo-unified-count">
                {nb(statsMethodo.totalFaits)} / {nb(statsMethodo.totalGlobal)} تحدّيًا · 11 وحدة
              </span>
            </div>
            <h2 className="font-naskh mt-2 text-xl font-extrabold text-ink">
              منهجية البوصلة — مختبر الإجابة
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              تعلّم كيف تجيب كما يطلب المصحّح الرسمي بالضبط: تفكيك التعليمة، استخراج الدليل من وثائق حقيقية، بناء الجواب بالربط السببي، ثمّ تصحيح إجابات نموذجية.
            </p>
            <button
              type="button"
              data-testid="btn-open-methodologie-hero"
              onClick={ouvrirAteliersMethodo}
              className="btn btn-primary mt-4 min-h-[46px] w-full text-sm font-extrabold"
            >
              ابدأ منهجية البوصلة ←
            </button>
          </section>

          {/* 2 & 3. مختبر الفضول التفاعلي + الوثائق والرسوم الوظيفية */}
          <div className="grid gap-3 sm:grid-cols-2">
            <CarteOutil
              testId="card-labo-curiosite"
              icone={<IcoBoussole />}
              duree="5 د · 22 تجربة"
              titre="مختبر الفضول التفاعلي"
              description="بدّل الشروط وحرّك المنزلق وراقب تغيّر المنحنيات فورًا لتفهم الآلية قبل صياغتها."
              progres={`${nb(stats.laboTotal)} تجربة · 11 وحدة`}
              action="افتح المختبر"
              onClick={onOuvrirMethodo}
            />

            <div className="carte flex flex-col justify-between p-4 text-right">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest"
                    aria-hidden="true"
                  >
                    <span className="block h-4.5 w-4.5">
                      <IcoDiplome />
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-bold text-mute">
                    التمرين 2 و 3 · 15 ن
                  </span>
                </div>
                <h3 className="font-naskh mt-3 text-base font-extrabold leading-snug text-ink">
                  الوثائق والرسوم الوظيفية
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  تمارين تجريبية بمنحنيات أصلية مع رسوم التسمية والخرائط البصرية التفاعلية.
                </p>
              </div>
              <div className="mt-3 space-y-2 border-t border-line/70 pt-2.5">
                <button
                  type="button"
                  data-testid="btn-open-ultimes"
                  onClick={onOuvrirUltimes}
                  className="btn btn-secondary min-h-[42px] w-full text-xs font-extrabold"
                >
                  التمارين القصوى ({nb(stats.ultimesFaits)}/{nb(stats.ultimesTotal)}) ←
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={onOuvrirSchemas}
                    className="min-h-[36px] font-bold text-forest hover:underline whitespace-nowrap"
                  >
                    الرسوم والمخطّطات ({nb(stats.schemasFaits)}/{nb(stats.schemasTotal)})
                  </button>
                  {onOuvrirAteliersCartes && (
                    <button
                      type="button"
                      onClick={onOuvrirAteliersCartes}
                      className="min-h-[36px] font-bold text-ink-soft hover:text-forest hover:underline whitespace-nowrap"
                    >
                      الخرائط ({nb(stats.ateliersTotal)})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4. دليل الأفعال العلمية السريع */}
          <section className="carte p-4 sm:p-5" aria-label="دليل الأفعال العلمية السريع">
            <p className="oeil">مرجع سريع قبل التحرير</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="carte__titre">كيفاش تخدم تمرين بالوثائق</h3>
                  <span className="text-xs font-bold text-mute">3 خطوات</span>
                </div>
                <ol className="flex flex-col gap-2">
                  {ETAPES_METHODE.map((e, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span
                        className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px] font-extrabold text-forest"
                        aria-hidden="true"
                      >
                        {nb(i + 1)}
                      </span>
                      <span className="petit">{e}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-line pt-3 sm:border-t-0 sm:border-s sm:ps-4 sm:pt-0">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="carte__titre">الأفعال العلمية المتكرّرة</h3>
                  <span className="text-xs font-bold text-mute">المطلوب بدقّة</span>
                </div>
                <ul className="flex flex-col gap-2">
                  {VERBES_CLES.map((v) => (
                    <li key={v.verbe} className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="shrink-0 font-extrabold text-forest">{v.verbe}</span>
                      <span className="text-ink-soft">{v.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 3: تثبيت 3 د (الأولوية + جلسة موحّدة + أداتان مكمّلتان)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'quotidien' && (
        <section aria-label="تثبيت 3 د" className="space-y-4">
          {/* 1. الأولوية عند وجود أخطاء أو كفاءات للتثبيت */}
          {competence && onResultatKafaa ? (
            <section
              aria-label="راجع أخطاءك وكفاءاتك"
              className="carte border-honey-line bg-honey-soft/60 p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-honey-line bg-paper text-honey-ink"
                  aria-hidden="true"
                >
                  <span className="block h-5 w-5">
                    <IcoCible />
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-honey-ink">
                    أولوية الآن · راجع أخطاءك
                  </p>
                  <p className="font-naskh mt-0.5 text-base font-extrabold leading-snug text-ink">
                    «{competence.carte.verbe}» — {competence.carte.exercice}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    فخّ يجب تجنّبه: {competence.carte.erreur}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onResultatKafaa(competence.key, 5, competence.carte, true)}
                  className="btn btn-secondary min-h-[42px] text-xs"
                >
                  أتقنتها — لاحقًا
                </button>
                <button
                  type="button"
                  onClick={() => onResultatKafaa(competence.key, 3, competence.carte, true)}
                  className="btn btn-ghost min-h-[42px] text-xs"
                >
                  أحتاج إعادة غدًا
                </button>
              </div>
            </section>
          ) : revisionErreurs.visible ? (
            <section
              aria-label="راجع أخطاءك"
              className="carte border-honey-line bg-honey-soft/60 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-honey-ink">
                    أولوية الآن · راجع أخطاءك
                  </p>
                  <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink">
                    {revisionErreurs.titre}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {revisionErreurs.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={
                    revisionErreurs.cible === 'fakh' ? onOuvrirFakh : ouvrirAteliersMethodo
                  }
                  className="btn btn-gold min-h-[42px] shrink-0 whitespace-nowrap px-4 text-xs"
                >
                  {revisionErreurs.action}
                </button>
              </div>
            </section>
          ) : null}

          {/* 2. جلسة 3 دقائق ذكية (مُطلق واحد موحّد) */}
          {modesDisponibles.length > 0 && (
            <section
              className="carte border-forest/35 bg-sage-soft/30 p-4 sm:p-5"
              aria-label="جلسة 3 دقائق ذكية"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="oeil">جلسة 3 دقائق ذكية</p>
                {modesDisponibles.length > 1 && (
                  <div
                    className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-paper p-0.5"
                    role="group"
                    aria-label="اختيار نمط الجلسة السريعة"
                  >
                    {modesDisponibles.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={modeActif === m.id}
                        onClick={() => setModeRapide(m.id)}
                        className={`min-h-[36px] rounded-lg px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                          modeActif === m.id
                            ? 'bg-forest text-paper'
                            : 'text-ink-soft hover:text-forest'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {modeActif === 'kouest' && leconQuete && onDemarrerKouest && (
                <div className="mt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-forest">
                      كويست اليوم · 3 د · تثبيت الدرس
                    </span>
                    <span className="tnum font-extrabold text-honey-ink">
                      {nb(faitesQuete)} من {nb(etapesQuete.length)}
                    </span>
                  </div>
                  <h2 className="font-naskh mt-1.5 text-lg font-extrabold leading-snug text-ink">
                    {titreLecon(leconQuete)}
                  </h2>
                  <p className="petit doux mt-1">
                    {nb(etapesQuete.length)} أسئلة اختيار من ذاكرتك لتثبيت درسك الحالي بلا ضغط وقت.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary mt-4 min-h-[44px] w-full text-sm"
                    onClick={() => onDemarrerKouest(leconQuete)}
                  >
                    {faitesQuete === 0
                      ? 'ابدأ الجلسة (3 د)'
                      : faitesQuete >= etapesQuete.length
                        ? 'أعد الكويست'
                        : 'كمّل الكويست'}
                  </button>
                </div>
              )}

              {modeActif === 'sprint' && onSprint3Min && (
                <div className="mt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                      <span className="block h-3.5 w-3.5" aria-hidden="true">
                        <IcoChrono />
                      </span>
                      سبرينت 3 د · 6 أسئلة · تركيز سريع
                    </span>
                    {(etat.sprints3Min?.length ?? 0) > 0 && (
                      <span className="tnum font-bold text-forest">
                        {nb(etat.sprints3Min!.length)} جولات منجزة
                      </span>
                    )}
                  </div>
                  <h2 className="font-naskh mt-1.5 text-lg font-extrabold leading-snug text-ink">
                    تنشيط شامل للذاكرة وفخاخ التصحيح
                  </h2>
                  <p className="petit doux mt-1">
                    مزيج سريع بين التذكّر وفخاخ التصحيح والمنهجية — بمؤقّت خفيف أو بوضع «بلا ضغط».
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary mt-4 min-h-[44px] w-full text-sm"
                    onClick={onSprint3Min}
                  >
                    ابدأ السبرينت
                  </button>
                </div>
              )}

              {modeActif === 'defi60' && onDefi60 && (
                <div className="mt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
                    <span className="block h-3.5 w-3.5" aria-hidden="true">
                      <IcoChrono />
                    </span>
                    تنشيط سريع · 60 ثانية · سرعة الاسترجاع
                  </span>
                  <h2 className="font-naskh mt-1.5 text-lg font-extrabold leading-snug text-ink">
                    دقيقة تركيز من أسئلة وحدتك الحالية
                  </h2>
                  <p className="petit doux mt-1">
                    أسئلة خاطفة لاختبار جاهزيتك الفورية بلا خسارة وبلا علامة مقلقة.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary mt-4 min-h-[44px] w-full text-sm"
                    onClick={onDefi60}
                  >
                    ابدأ التنشيط
                  </button>
                </div>
              )}
            </section>
          )}

          {ouvertRappel3q && (
            <RappelTroisQuestions
              etat={etat}
              ouvertInitial={ouvertRappel3q}
              onTravailEffectue={onTravailEffectue}
              onOuvrirLecon={onOuvrirLecon}
            />
          )}

          {/* 3. أداتان مكمّلتان فقط (صيّاد الفخاخ + البطاقات الذكية وبنك الأسئلة) */}
          <div className="grid gap-3 sm:grid-cols-2">
            <CarteOutil
              icone={<IcoCible />}
              duree="3 د · صح أم فخّ؟"
              titre="صيّاد الفخاخ"
              description="جملة واحدة في كلّ مرّة: فخّ أم صواب؟ لحماية النقاط السهلة في الباك."
              progres={stats.fakhFaits > 0 ? `${nb(stats.fakhFaits)} مصيدة` : 'جاهز للبدء'}
              action="اصطد الفخاخ"
              onClick={onOuvrirFakh}
            />

            <div className="carte flex flex-col justify-between p-4 text-right">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest"
                    aria-hidden="true"
                  >
                    <span className="block h-4.5 w-4.5">
                      <IcoCarnet />
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-bold text-mute">
                    4 د · ذاكرة متباعدة
                  </span>
                </div>
                <h3 className="font-naskh mt-3 text-base font-extrabold leading-snug text-ink">
                  البطاقات الذكية وبنك الأسئلة
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  بطاقات التثبيت المتباعد + {nb(stats.drillsTotal)} سؤالًا وتعريفًا مصنّفة حسب المحور.
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-2.5">
                {onOuvrirFlashcards && (
                  <button
                    type="button"
                    onClick={onOuvrirFlashcards}
                    className="btn btn-secondary min-h-[40px] flex-1 whitespace-nowrap px-3 text-xs font-extrabold"
                  >
                    البطاقات الذكية
                  </button>
                )}
                {onAllerExercices && (
                  <button
                    type="button"
                    onClick={onAllerExercices}
                    className="btn btn-ghost min-h-[40px] flex-1 whitespace-nowrap px-3 text-xs font-extrabold text-forest"
                  >
                    بنك الأسئلة ({nb(stats.drillsFaits)}/{nb(stats.drillsTotal)})
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* المراجعة المتقاطعة الأسبوعية (تظهر فقط عند الجاهزية) */}
          {onDemarrerRevueCroisee && croisee === 'prete' && action.type !== 'rappel' && (
            <section className="carte border-forest/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <p className="oeil">مراجعة متقاطعة · مرّة في الأسبوع</p>
                <span className="font-bold text-mute">6 د · ربط المجالات</span>
              </div>
              <p className="font-naskh mt-1.5 text-base font-extrabold leading-snug text-ink">
                {nb(leconsCroisees.length)} دروس من مجالات مختلفة في جلسة واحدة
              </p>
              <ul className="mt-2.5 space-y-1 text-xs">
                {leconsCroisees.map((id) => (
                  <li key={id} className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-ink">{titreLecon(id)}</span>
                    <span className="shrink-0 text-[11px] text-mute">{nomDomaine(id)}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onDemarrerRevueCroisee}
                className="btn btn-secondary mt-3 min-h-[42px] w-full text-xs"
              >
                ابدأ المراجعة المتقاطعة
              </button>
            </section>
          )}

          {onChoisirDefi && action.type !== 'rappel' && (
            <CarteDefi etat={etat} onChoisir={onChoisirDefi} />
          )}
        </section>
      )}
    </div>
  );
}
