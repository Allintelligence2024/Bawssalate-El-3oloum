// تدريباتي — مركز التدريب الموحّد والمنظّم في 3 تبويبات واضحة بلا تكرار:
// 1) تدريب يومي (جلسة سريعة واحدة + راجع أخطاءك الذكية + شبكة 2×2 للتثبيت + هدف الأسبوع المدمج)
// 2) التمارين القصوى (التمارين القصوى بالوثائق + التركيب الحرّ + دليل الأفعال العلمية)
// 3) المختبر والمنهجية (مختبر الفضول 22 تجربة + ورشات المنهجية + ورشات الخرائط الذهنية)

import { useState, type ReactNode } from 'react';
import { titreLecon } from '../data/programme';
import type { Etat } from '../types';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import { etapesKouest, etapesReussies, leconDeLaQuete } from '../utils/kouest';
import { competenceDue, prochaineAction } from '../utils/moteur';
import { composerRevueCroisee, disponibiliteCroisee, nomDomaine } from '../utils/revueCroisee';
import type { Qualite } from '../utils/srs';
import { compteursTadarobati, resumeRevisionErreurs } from '../utils/tadarobatiResume';
import { calculerStatsLabo, chargerProgresLabo } from '../data/methodologie/laboReponseLogique';
import CarteDefi from './CarteDefi';
import {
  IcoBoussole,
  IcoCarnet,
  IcoCarte,
  IcoChrono,
  IcoCible,
  IcoDiplome,
  IcoMethodologieBoussole,
  IcoOutils,
  IcoTamrin,
} from './Icones';
import BandeauConseilRubrique from './BandeauConseilRubrique';
import RappelTroisQuestions from './RappelTroisQuestions';

interface Props {
  etat: Etat;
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

type OngletTadarobati = 'quotidien' | 'ultimes' | 'labo';
type ModeRapide = 'kouest' | 'sprint' | 'defi60';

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
}: {
  icone: ReactNode;
  duree: string;
  titre: string;
  description: string;
  progres?: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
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
          <span className="rounded-lg bg-bg px-2 py-0.5 text-[11px] font-bold text-mute whitespace-nowrap">
            {duree}
          </span>
        </div>
        <h3 className="font-naskh mt-3 text-base font-extrabold leading-snug text-ink">{titre}</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
        <span className="tnum text-[11px] font-bold text-mute">{progres ?? ''}</span>
        <span className="text-xs font-extrabold text-forest">{action} ←</span>
      </div>
    </button>
  );
}

export default function Tadarobati({
  etat,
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
  onOuvrirYoutubeCheck,
  onOuvrirMethodo,
  onOuvrirAteliersMethodo,
  onOuvrirFlashcards,
  onOuvrirSyntheses,
  onOuvrirAteliersCartes,
  onOuvrirSchemas,
  onOuvrirFakh,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
}: Props) {
  const [onglet, setOnglet] = useState<OngletTadarobati>('quotidien');
  const [modeRapide, setModeRapide] = useState<ModeRapide>(() =>
    onDemarrerKouest ? 'kouest' : onSprint3Min ? 'sprint' : 'defi60',
  );

  const action = prochaineAction(etat);
  const competence = onResultatKafaa ? competenceDue(etat) : null;
  const revisionErreurs = resumeRevisionErreurs(etat);
  const stats = compteursTadarobati(etat);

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
    ...(leconQuete && onDemarrerKouest ? [{ id: 'kouest' as const, label: 'كويست اليوم · 3 د' }] : []),
    ...(onSprint3Min ? [{ id: 'sprint' as const, label: 'سبرينت · 3 د' }] : []),
    ...(onDefi60 ? [{ id: 'defi60' as const, label: 'تنشيط · 1 د' }] : []),
  ];

  const modeActif: ModeRapide = modesDisponibles.some((m) => m.id === modeRapide)
    ? modeRapide
    : (modesDisponibles[0]?.id ?? 'kouest');

  const ouvrirAteliersMethodo = onOuvrirAteliersMethodo ?? onOuvrirMethodo;

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-5 lg:pb-12">
      {/* الترويسة النظيفة */}
      <header className="mb-4">
        <p className="oeil">تدريب منظّم · خطوة بخطوة</p>
        <h1 className="titre-1 mt-0.5">تدريباتي</h1>
        <p className="petit doux mt-1">
          اختر مسارك حسب وقتك: تنشيط يومي سريع، تمارين قصوى بالوثائق، أو المختبر التفاعلي والمنهجية.
        </p>
      </header>

      {/* شريط التبويبات الثلاثة النظيف (بلا تبويب «الكل» المزدحم) */}
      <div
        className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-paper p-1"
        role="tablist"
        aria-label="أقسام تدريباتي"
      >
        {(
          [
            ['quotidien', 'تدريب يومي'],
            ['ultimes', 'الباك والنصوص'],
            ['labo', 'المختبر والمنهجية'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={onglet === id}
            onClick={() => setOnglet(id)}
            className={`min-h-[42px] rounded-xl px-2 text-xs font-extrabold transition-colors ${
              onglet === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* توجيه المستكشف المتناوب للقسم (صوت واحد نظيف بلا تكرار) */}
      <div className="mb-4">
        <BandeauConseilRubrique rubrique="tadarobati" />
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 1: تدريب يومي (شاشة قصيرة، زر أساسي واحد، شبكة 2×2 نظيفة)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'quotidien' && (
        <section aria-label="تدريب يومي" className="space-y-4">
          {/* 1. بطاقة البطل الموحّدة — جلستك السريعة الآن (زر أساسي واحد فقط) */}
          {modesDisponibles.length > 0 && (
            <section className="carte border-forest/35 bg-sage-soft/30 p-4 sm:p-5" aria-label="جلستك السريعة الآن">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="oeil">جلستك السريعة الآن</p>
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
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-paper px-2 py-0.5 text-[11px] font-bold text-forest">
                      كويست اليوم · 3 د · ذاكرة الدرس
                    </span>
                    <span className="tnum text-xs font-extrabold text-honey-ink">
                      {nb(faitesQuete)} من {nb(etapesQuete.length)}
                    </span>
                  </div>
                  <h2 className="font-naskh mt-2 text-lg font-extrabold leading-snug text-ink">
                    {titreLecon(leconQuete)}
                  </h2>
                  <p className="petit doux mt-1">
                    {nb(etapesQuete.length)} أسئلة اختيار من ذاكرتك لتثبيت درسك الحالي — بلا كتابة وبلا ضغط وقت.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary mt-4 min-h-[44px] w-full text-sm"
                    onClick={() => onDemarrerKouest(leconQuete)}
                  >
                    {faitesQuete === 0
                      ? 'افتح الكويست'
                      : faitesQuete >= etapesQuete.length
                        ? 'أعد الكويست'
                        : 'كمّل الكويست'}
                  </button>
                </div>
              )}

              {modeActif === 'sprint' && onSprint3Min && (
                <div className="mt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-2 py-0.5 text-[11px] font-bold text-forest">
                      <span className="block h-3.5 w-3.5" aria-hidden="true">
                        <IcoChrono />
                      </span>
                      سبرينت 3 د · 6 أسئلة · تركيز سريع
                    </span>
                    {(etat.sprints3Min?.length ?? 0) > 0 && (
                      <span className="tnum text-xs font-bold text-forest">
                        {nb(etat.sprints3Min!.length)} جولات منجزة
                      </span>
                    )}
                  </div>
                  <h2 className="font-naskh mt-2 text-lg font-extrabold leading-snug text-ink">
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-2 py-0.5 text-[11px] font-bold text-forest">
                      <span className="block h-3.5 w-3.5" aria-hidden="true">
                        <IcoChrono />
                      </span>
                      تنشيط سريع · 60 ثانية · سرعة الاسترجاع
                    </span>
                  </div>
                  <h2 className="font-naskh mt-2 text-lg font-extrabold leading-snug text-ink">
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

          {/* 1.2 مرافق اليوتيوب — 5 دقائق ضدّ وهم الفهم */}
          {onOuvrirYoutubeCheck && (
            <section className="carte border-forest/30 bg-paper p-4" aria-label="اختبار بعد اليوتيوب">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-forest">
                    مرافق اليوتيوب · 5 أسئلة · 5 دقائق
                  </p>
                  <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink">
                    كملت فيديو شرح؟ اختبر فهمك قبل ما تفوت للدرس الجاي
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    3 أسئلة استرجاع + فخّ رسمي للوحدة + فعل أدائي — حكم صادق: فهم حقيقي أم وهم فيديو؟
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="tadarobati-btn-youtube"
                  onClick={() => onOuvrirYoutubeCheck(etat.onboarding?.uniteDepart)}
                  className="btn btn-secondary min-h-[44px] shrink-0 whitespace-nowrap px-4 text-xs font-extrabold"
                >
                  ابدأ فحص 5 د ←
                </button>
              </div>
            </section>
          )}

          {/* 1.5 إحماء الأسئلة الثلاثة الاختياري من المستكشف (مع تصريح سبب الخطأ) */}
          <RappelTroisQuestions
            etat={etat}
            ouvertInitial={ouvertRappel3q}
            onTravailEffectue={onTravailEffectue}
            onOuvrirLecon={onOuvrirLecon}
          />

          {/* 2. بطاقة ذكية «راجع أخطاءك» — تظهر فقط حين توجد أخطاء أو كفاءات تحتاج تثبيتًا */}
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
                    راجع أخطاءك · كفاءة منهجية للتثبيت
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
                    راجع أخطاءك · تدريب موجّه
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

          {/* 3. شبكة 2×2 مدمجة لأدوات التثبيت اليومي (كل بطاقة = نقرة مباشرة للهدف بلا قوائم وسيطة) */}
          <div>
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <h2 className="font-naskh text-base font-extrabold text-ink">أدوات التثبيت اليومي</h2>
              <span className="text-xs font-bold text-mute">وصول مباشر بنقرة واحدة</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {onAllerExercices && (
                <CarteOutil
                  icone={<IcoTamrin />}
                  duree="5 د · تثبيت"
                  titre="بنك الأسئلة"
                  description={`${nb(stats.drillsTotal)} سؤالًا وتعريفًا مفتوحة لكل الوحدات حسب المحور.`}
                  progres={`${nb(stats.drillsFaits)} / ${nb(stats.drillsTotal)}`}
                  action="تصفّح الأسئلة"
                  onClick={onAllerExercices}
                />
              )}
              <CarteOutil
                icone={<IcoCible />}
                duree="3 د · تجنّب الفخاخ"
                titre="صيّاد الفخاخ"
                description="جملة واحدة في كلّ مرّة: فخّ أم صواب؟ لحماية النقاط السهلة."
                progres={stats.fakhFaits > 0 ? `${nb(stats.fakhFaits)} مصيدة` : 'جاهز للبدء'}
                action="اصطد الفخاخ"
                onClick={onOuvrirFakh}
              />
              {onOuvrirFlashcards && (
                <CarteOutil
                  icone={<IcoCarnet />}
                  duree="4 د · ذاكرة متباعدة"
                  titre="البطاقات الذكية"
                  description="استرجاع، دليل، وفخّ — 3 بطاقات لكل درس أنهيته بجدول متباعد."
                  progres={stats.flashcardsVues > 0 ? `${nb(stats.flashcardsVues)} بطاقة` : 'تثبيت ذكي'}
                  action="افتح البطاقات"
                  onClick={onOuvrirFlashcards}
                />
              )}
              <CarteOutil
                icone={<IcoCarte />}
                duree="4 د · رسوم وظيفية"
                titre="الرسوم والمخطّطات"
                description="ستّة رسوم أساسية للتسمية — المشبك، الصانعة، الترجمة، وأغلفة الأرض."
                progres={`${nb(stats.schemasFaits)} / ${nb(stats.schemasTotal)}`}
                action="تدرّب الآن"
                onClick={onOuvrirSchemas}
              />
            </div>
          </div>

          {/* 4. المراجعة المتقاطعة الأسبوعية (تظهر فقط عند الجاهزية) */}
          {onDemarrerRevueCroisee && croisee === 'prete' && action.type !== 'rappel' && (
            <section className="carte border-forest/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="oeil">مراجعة متقاطعة · مرّة في الأسبوع</p>
                <span className="rounded-lg bg-bg px-2 py-0.5 text-[11px] font-bold text-mute">
                  6 د · ربط المجالات
                </span>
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
          {croisee === 'faite' && (
            <p className="text-center text-xs text-mute">
              المراجعة المتقاطعة لهذا الأسبوع أُنجزت — تعود الأحد القادم.
            </p>
          )}

          {/* 5. هدف الأسبوع المدمج (مطوي قبل الاختيار) */}
          {onChoisirDefi && action.type !== 'rappel' && (
            <CarteDefi etat={etat} onChoisir={onChoisirDefi} />
          )}
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 2: الباك والنصوص (30 موضوعًا رسميًا + جاهزية /20 + باني النص العلمي + القصوى)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'ultimes' && (
        <section aria-label="مواضيع البكالوريا والنصوص العلمية" className="space-y-4">
          {/* 1. بطاقة البطل — 30 موضوع بكالوريا رسمي (2013–2026) + جسر الورقة والقلم */}
          {onOuvrirSujetsBac && (
            <section className="carte border-forest/35 bg-sage-soft/30 p-5" data-testid="card-sujets-bac-30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-2.5 py-1 text-[11px] font-extrabold text-forest">
                  <span className="block h-3.5 w-3.5" aria-hidden="true">
                    <IcoDiplome />
                  </span>
                  2013–2026 · علوم تجريبية · 4 سا 30 د
                </span>
                <span className="tnum text-xs font-extrabold text-honey-ink">
                  30 موضوعًا مهيكلًا
                </span>
              </div>
              <h2 className="font-naskh mt-2.5 text-xl font-extrabold text-ink">
                مواضيع البكالوريا الرسمية + وضع الورقة والقلم
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                تصفّح 30 موضوع بكالوريا رسمي بتعليماتها وأفعالها الإجرائية، أو فعّل «وضع الورقة
                المزدوجة» بمؤقّت 4 سا 30 د مع التصحيح الذاتي سطرًا بسطر حسب السلّم.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="btn-open-sujets-bac"
                  onClick={() => onOuvrirSujetsBac(false)}
                  className="btn btn-primary min-h-[46px] w-full text-xs font-extrabold"
                >
                  تصفّح مواضيع الباك (30) ←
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

          {/* 2. باني النص العلمي (5 نقاط) + اختبار جاهزية الباك (/20) */}
          <div className="grid gap-3 sm:grid-cols-2">
            {onOuvrirBaniTexte && (
              <CarteOutil
                icone={<IcoCarnet />}
                duree="التمرين 1 · 5 نقاط"
                titre="باني النص العلمي"
                description="اكتب نصّك العلمي بحرّية — تحليل محلي فوري يكشف الكلمات المفتاحية والهيكلة (مقدّمة · مشكل · خاتمة) دون إنترنت."
                progres={
                  Object.keys(etat.textesScientifiques ?? {}).length > 0
                    ? `${nb(Object.keys(etat.textesScientifiques!).length)} / 6 نصوص مجرّبة`
                    : '6 نصوص رسمية (u1–u6)'
                }
                action="افتح باني النص"
                onClick={() => onOuvrirBaniTexte(etat.onboarding?.uniteDepart)}
              />
            )}
            {onOuvrirReadiness && (
              <CarteOutil
                icone={<IcoCible />}
                duree="سلّم 5 · 7 · 8 الرسمي"
                titre="اختبار جاهزية الباك (/20)"
                description="قياس اختياري على 20 يكشف أكبر سببين لتسرّب نقاطك ويرسم منحنى تقدّمك الخاص «قبل ← بعد»."
                progres={
                  etat.examensReadiness?.length
                    ? `آخر نقطة: ${etat.examensReadiness[etat.examensReadiness.length - 1].noteSur20.toFixed(2)} / 20`
                    : '18 د · تقييم ذاتي صادق'
                }
                action="ابدأ الاختبار (/20)"
                onClick={() => onOuvrirReadiness(etat.onboarding?.uniteDepart)}
              />
            )}
          </div>

          {/* 3. الامتحان التجريبي الشامل + التمارين القصوى + التركيب الحرّ */}
          <div className="grid gap-3 sm:grid-cols-2">
            <CarteOutil
              icone={<IcoDiplome />}
              duree="8 د · وثائق ومنحنيات"
              titre="التمارين القصوى بالوثائق"
              description="ستّة تمارين تجريبية أصلية بوثائق ومنحنيات تفاعلية دقيقة: تحليل، استدلال، وتركيب."
              progres={`${nb(stats.ultimesFaits)} / ${nb(stats.ultimesTotal)} تمارين`}
              action="ابدأ التحدّي"
              onClick={onOuvrirUltimes}
            />
            {onOuvrirExamBlanc && (
              <CarteOutil
                icone={<IcoChrono />}
                duree="وظيفة شاملة · جزآن"
                titre="الامتحان التجريبي السريع"
                description="6 أسئلة استرجاع من المجالات الثلاثة + استقصاء وثيقتين في 4 مراحل (سند · تحليل · ربط · استنتاج)."
                progres={
                  (etat.examens?.length ?? 0) > 0
                    ? `${nb(etat.examens!.length)} امتحان منجز`
                    : 'بلا توتّر · مؤقّت اختياري'
                }
                action="ابدأ الامتحان"
                onClick={onOuvrirExamBlanc}
              />
            )}
          </div>

          {/* بطاقة التركيب الحرّ لجميع الوحدات الـ 11 مع محلّل الكلمات المفتاحية المحلي */}
          {onOuvrirSyntheses && (
            <div className="carte flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-bg px-2 py-0.5 text-[11px] font-bold text-mute">
                    10 د · تحرير علمي + كشف كلمات مفتاحية
                  </span>
                  <span className="tnum text-xs font-extrabold text-honey-ink">11 وضعية</span>
                </div>
                <h3 className="font-naskh mt-2 text-base font-extrabold text-ink">التركيب الحرّ</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  سند وتعليمة لكل وحدة من الوحدات الإحدى عشرة مع رصد محلّي فوري للكلمات المفتاحية
                  والروابط السببية قبل المقارنة بالنموذج.
                </p>
              </div>
              <button
                type="button"
                onClick={onOuvrirSyntheses}
                className="btn btn-secondary min-h-[44px] shrink-0 whitespace-nowrap px-4 text-xs"
              >
                تدرّب على التحرير
              </button>
            </div>
          )}

          {/* دليل الأفعال العلمية السريع — في مكانه الطبيعي بجانب التمارين بالوثائق */}
          <section className="carte p-4 sm:p-5" aria-label="دليل الأفعال العلمية السريع">
            <p className="oeil">دليل سريع قبل التحرير</p>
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
          التبويب 3: المختبر والمنهجية (مختبر الفضول + ورشات المنهجية + الخرائط)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'labo' && (
        <section aria-label="المختبر والمنهجية" className="space-y-4">
          {/* البطاقة الرئيسية لمختبر الفضول (22 تجربة تفاعلية) */}
          <section className="carte border-forest/35 bg-sage-soft/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-2.5 py-1 text-[11px] font-extrabold text-forest">
                <span className="block h-3.5 w-3.5" aria-hidden="true">
                  <IcoBoussole />
                </span>
                5 د · تجربة تفاعلية
              </span>
              <span className="tnum text-xs font-extrabold text-honey-ink">
                {nb(stats.laboTotal)} تجربة · 11 وحدة
              </span>
            </div>
            <h2 className="font-naskh mt-2.5 text-xl font-extrabold text-ink">مختبر الفضول التفاعلي</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              تجربتان تفاعليتان لكل وحدة من البرنامج: بدّل الشروط، حرّك المنزلق، وراقب تغيّر
              التسجيلات والمنحنيات فورًا لتفهم الآلية العلمية بنفسك.
            </p>
            <button
              type="button"
              onClick={onOuvrirMethodo}
              className="btn btn-primary mt-4 min-h-[44px] w-full text-sm"
            >
              افتح مختبر الفضول
            </button>
          </section>

          {/* بطاقتان واضحتان: مختبر الإجابة (3 ورشات) + ورشات الخرائط الذهنية */}
          <div className="grid gap-3 sm:grid-cols-2">
            {(() => {
              const statsLabo = calculerStatsLabo(chargerProgresLabo());
              return (
                <CarteOutil
                  icone={<IcoMethodologieBoussole />}
                  duree="منهجية البوصلة · 11 وحدة"
                  titre="مختبر الإجابة"
                  description="فكّ التعليمة، استخرج الدليل من وثائق حقيقية وابنِ الجواب بالفراغات، ثم اختبر عينك كمصحّح."
                  progres={`${nb(statsLabo.totalFaits)} / ${nb(statsLabo.totalGlobal)} تحدّيًا`}
                  action="افتح منهجية البوصلة"
                  onClick={ouvrirAteliersMethodo}
                />
              );
            })()}
            {onOuvrirAteliersCartes && (
              <CarteOutil
                icone={<IcoOutils />}
                duree="3 د · 30 خريطة"
                titre="ورشات الخرائط الذهنية"
                description="30 خريطة بصرية تفاعلية تغطّي الوحدات الـ 11: آليات أساسية وحالات تطبيقية متدرّجة."
                progres={`${nb(stats.ateliersFaits)} / ${nb(stats.ateliersTotal)} خرائط`}
                action="افتح الخرائط"
                onClick={onOuvrirAteliersCartes}
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
