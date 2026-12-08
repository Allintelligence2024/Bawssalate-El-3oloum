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
import { calculerStatsMethodoUnifiees } from '../data/methodologie/statsMethodoUnifiees';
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
import { SUJETS_TEXTE_SCIENTIFIQUE } from '../data/textesScientifiques';
import { SITUATIONS_SYNTHESE } from '../data/syntheses';
import { BdiLtr } from './BdiLtr';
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

const CLE_ONGLET_TADAROBATI = 'kunz_tadarobati_tab_v1';

const VERBES_CLES = [
  { verbe: 'حلّل / قارن', role: 'تعريف الوثيقة ← تفكيك بالأرقام ← علاقة واستنتاج (بلا «يدلّ على» أو «لأنّ»)' },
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
  titre: ReactNode;
  description: string;
  progres?: ReactNode;
  action: ReactNode;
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
          <span className="text-[11px] font-bold text-mute whitespace-nowrap">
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
  const [onglet, setOngletState] = useState<OngletTadarobati>(() => {
    if (ouvertRappel3q) return 'quotidien';
    try {
      const saved = sessionStorage.getItem(CLE_ONGLET_TADAROBATI);
      if (saved === 'quotidien' || saved === 'ultimes' || saved === 'labo') return saved;
    } catch {
      // تجاهل
    }
    return 'ultimes';
  });
  const setOnglet = (next: OngletTadarobati) => {
    setOngletState(next);
    try {
      sessionStorage.setItem(CLE_ONGLET_TADAROBATI, next);
    } catch {
      // تجاهل
    }
  };
  const [modeRapide, setModeRapide] = useState<ModeRapide>(() =>
    onDemarrerKouest ? 'kouest' : onSprint3Min ? 'sprint' : 'defi60',
  );

  const action = prochaineAction(etat);
  const competence = onResultatKafaa ? competenceDue(etat) : null;
  const revisionErreurs = resumeRevisionErreurs(etat);
  const stats = compteursTadarobati(etat);
  const statsMethodo = calculerStatsMethodoUnifiees();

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
    <div dir="rtl" className="mx-auto max-w-4xl px-4 pb-24 pt-5 lg:px-6 lg:pb-12">
      {/* الترويسة النظيفة */}
      <header className="mb-4">
        <p className="oeil">من الفهم إلى النقطة العالية</p>
        <h1 className="titre-1 mt-0.5">الباك والمنهجية</h1>
        <p className="petit doux mt-1">
          مواضيع الباك والنصوص العلمية، منهجية الإجابة والتجارب التفاعلية، وأدوات التثبيت السريع مرتّبة من الأهمّ إلى المساند.
        </p>
      </header>

      {/* شريط التبويبات الثلاثة النظيف */}
      <div
        className="mb-5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-paper p-1"
        role="tablist"
        aria-label="أقسام الباك والمنهجية"
      >
        {(
          [
            ['ultimes', 'الورقة والباك'],
            ['labo', 'المنهجية والمختبر'],
            ['quotidien', 'تثبيت سريع'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={onglet === id}
            onClick={() => setOnglet(id)}
            className={`min-h-[44px] rounded-xl px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
              onglet === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 3: تثبيت سريع (الأخطاء أولًا ← جلستك السريعة ← أدوات 2×2 ← هدف الأسبوع)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'quotidien' && (
        <section aria-label="تثبيت سريع" className="space-y-4">
          {/* 1. الأولوية القصوى عند وجود أخطاء أو كفاءات للتثبيت */}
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

          {/* 2. بطاقة الجلسة السريعة (زر أساسي واحد فقط) */}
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
                        className={`min-h-[36px] rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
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

          {/* إحماء الأسئلة الثلاثة فقط عند فتحه صراحةً من الدعوة */}
          {ouvertRappel3q && (
            <RappelTroisQuestions
              etat={etat}
              ouvertInitial={ouvertRappel3q}
              onTravailEffectue={onTravailEffectue}
              onOuvrirLecon={onOuvrirLecon}
            />
          )}

          {/* 3. شبكة 2×2 لأدوات التثبيت (مرتّبة من الأكثر حمايةً للنقاط) */}
          <div>
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <h2 className="font-naskh text-base font-extrabold text-ink">أدوات التثبيت اليومي</h2>
              <span className="text-xs font-bold text-mute">وصول مباشر بنقرة واحدة</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <CarteOutil
                icone={<IcoCible />}
                duree="3 د · تجنّب الفخاخ"
                titre="صيّاد الفخاخ"
                description="جملة واحدة في كلّ مرّة: فخّ أم صواب؟ لحماية النقاط السهلة في الباك."
                progres={stats.fakhFaits > 0 ? `${nb(stats.fakhFaits)} مصيدة` : 'جاهز للبدء'}
                action="اصطد الفخاخ"
                onClick={onOuvrirFakh}
              />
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
          {croisee === 'faite' && (
            <p className="text-center text-xs text-mute">
              المراجعة المتقاطعة لهذا الأسبوع أُنجزت — تعود الأحد القادم.
            </p>
          )}

          {/* 5. هدف الأسبوع المدمج */}
          {onChoisirDefi && action.type !== 'rappel' && (
            <CarteDefi etat={etat} onChoisir={onChoisirDefi} />
          )}
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 1: الورقة والباك (بمنهجية البوصلة — من المواضيع الرسمية إلى قياس الجاهزية)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'ultimes' && (
        <section aria-label="الورقة والباك" className="space-y-5">
          {/* 1. بطاقة البطل — 30 موضوع بكالوريا رسمي محلول خطوة بخطوة بمنهجية البوصلة */}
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
                سؤال واحد مركّز في كلّ مرّة مع تطبيق «منهجية البوصلة» كاملة داخل كلّ تعليمة — أو
                محاكاة حقيقية لورقة الامتحان بـ 4 سا 30 د.
              </p>

              {/* خطوات منهجية البوصلة الأربع داخل كل سؤال باك */}
              <ol className="mt-3 grid grid-cols-2 gap-2 border-t border-line/70 pt-3 text-xs font-bold text-ink-soft sm:grid-cols-4">
                <li className="flex items-center gap-1.5">
                  <span className="tnum font-black text-forest">1.</span>
                  <span>فكّ التعليمة</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="tnum font-black text-forest">2.</span>
                  <span>استخرج الدليل</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="tnum font-black text-forest">3.</span>
                  <span>ابنِ الجواب</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="tnum font-black text-forest">4.</span>
                  <span>صحّح كأستاذ</span>
                </li>
              </ol>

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

          {/* 2. تدريب مركّز حسب بنية ورقة الباك (5 نقاط + 15 نقطة) */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-naskh text-base font-extrabold text-ink">
                تدرّب حسب نوع التمرين
              </h2>
              <span className="whitespace-nowrap text-xs font-bold text-mute">5 ن + 15 ن = 20 ن</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {onOuvrirBaniTexte && (
                <CarteOutil
                  icone={<IcoCarnet />}
                  duree="التمرين 1 · 5 نقاط"
                  titre="باني النص العلمي"
                  description="تدرّب على هيكلة النص العلمي (مقدّمة · مشكل · عرض · خاتمة) مع فحص فوري للكلمات المفتاحية."
                  progres={
                    Object.keys(etat.textesScientifiques ?? {}).length > 0
                      ? `${nb(Object.keys(etat.textesScientifiques!).length)} / ${nb(SUJETS_TEXTE_SCIENTIFIQUE.length)} نصوص مجرّبة`
                      : `${nb(SUJETS_TEXTE_SCIENTIFIQUE.length)} موضوعًا رسميًّا لكل الوحدات`
                  }
                  action="افتح باني النص"
                  onClick={() => onOuvrirBaniTexte(etat.onboarding?.uniteDepart)}
                />
              )}
              <CarteOutil
                icone={<IcoDiplome />}
                duree="التمرين 2 و 3 · 15 نقطة"
                titre="التمارين القصوى بالوثائق"
                description="ستّة تمارين تجريبية بمنحنيات أصلية واستدلال علمي موجّه ببوصلة التعليمة خطوة بخطوة."
                progres={`${nb(stats.ultimesFaits)} / ${nb(stats.ultimesTotal)} تمارين`}
                action="ابدأ التحدّي"
                onClick={onOuvrirUltimes}
              />
            </div>
          </div>

          {/* 3. قياس الجاهزية والتحرير الحرّ */}
          {(onOuvrirReadiness || onOuvrirSyntheses || onOuvrirExamBlanc) && (
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-naskh text-base font-extrabold text-ink">
                  اختبر جاهزيتك وتحريرك
                </h2>
                <span className="text-xs font-bold text-mute">تقييم صادق قبل الامتحان</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {onOuvrirReadiness && (
                  <CarteOutil
                    icone={<IcoCible />}
                    duree="سلّم 5 · 7 · 8 الرسمي"
                    titre={
                      <>
                        اختبار جاهزية الباك <BdiLtr>(/20)</BdiLtr>
                      </>
                    }
                    description="قياس على 20 يكشف أكبر سببين لتسرّب نقاطك ويرسم منحنى تطوّرك «قبل ← بعد»."
                    progres={
                      etat.examensReadiness?.length ? (
                        <>
                          آخر نقطة:{' '}
                          <BdiLtr>
                            {etat.examensReadiness[etat.examensReadiness.length - 1].noteSur20.toFixed(2)} / 20
                          </BdiLtr>
                        </>
                      ) : (
                        '18 د · تقييم ذاتي صادق'
                      )
                    }
                    action={
                      <>
                        ابدأ الاختبار <BdiLtr>(/20)</BdiLtr>
                      </>
                    }
                    onClick={() => onOuvrirReadiness(etat.onboarding?.uniteDepart)}
                  />
                )}
                {onOuvrirSyntheses && (
                  <CarteOutil
                    icone={<IcoOutils />}
                    duree="10 د · 11 وحدة"
                    titre="التركيب الحرّ"
                    description="سند وتعليمة لكل وحدة مع فحص فوري للكلمات المفتاحية والروابط السببية قبل المقارنة."
                    progres={`${nb(SITUATIONS_SYNTHESE.length)} وضعية تحرير`}
                    action="تدرّب على التحرير"
                    onClick={onOuvrirSyntheses}
                  />
                )}
              </div>

              {onOuvrirExamBlanc && (
                <div className="carte flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-mute">
                      وظيفة سريعة · جزآن ·{' '}
                      {(etat.examens?.length ?? 0) > 0
                        ? `${nb(etat.examens!.length)} امتحان منجز`
                        : 'بلا توتّر'}
                    </p>
                    <h3 className="font-naskh mt-1 text-base font-extrabold text-ink">
                      الامتحان التجريبي السريع
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                      6 أسئلة استرجاع من المجالات الثلاثة + استقصاء وثيقتين في 4 مراحل منظّمة.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOuvrirExamBlanc}
                    className="btn btn-secondary min-h-[42px] shrink-0 whitespace-nowrap px-4 text-xs font-extrabold"
                  >
                    ابدأ الامتحان ←
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          التبويب 2: المنهجية والمختبر
          الترتيب الهرمي:
            1) منهجية البوصلة — مختبر الإجابة (الأساس والأولوية الأولى)
            2) المختبر التفاعلي والخرائط الذهنية (أدوات الفهم البصري والتجريبي)
            3) دليل الأفعال العلمية السريع (مرجع فوري قبل التحرير)
         ══════════════════════════════════════════════════════════════════ */}
      {onglet === 'labo' && (
        <section aria-label="المنهجية والمختبر" className="space-y-5">
          {/* 1. البطاقة الرئيسية الأولى: منهجية البوصلة — مختبر الإجابة */}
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
              <span className="tnum font-extrabold text-honey-ink">
                <BdiLtr>
                  {nb(statsMethodo.faits)} / {nb(statsMethodo.total)}
                </BdiLtr>{' '}
                تحدّيًا · 11 وحدة
              </span>
            </div>
            <h2 className="font-naskh mt-2 text-xl font-extrabold text-ink">
              منهجية البوصلة — مختبر الإجابة
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              تعلّم كيف تجيب كما يطلب المصحّح الرسمي بالضبط: تفكيك التعليمة، استخراج الدليل من وثائق حقيقية، بناء الجواب بالربط السببي، ثمّ تصحيح إجابات نموذجية بعين الأستاذ.
            </p>
            <ol className="mt-3 grid gap-2 border-t border-line/70 pt-3 text-xs font-bold text-ink-soft sm:grid-cols-4">
              <li className="flex items-center gap-1.5">
                <span className="tnum text-forest font-black">1.</span>
                <span>فكّ التعليمة</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="tnum text-forest font-black">2.</span>
                <span>استخرج الدليل</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="tnum text-forest font-black">3.</span>
                <span>ابنِ الجواب</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="tnum text-forest font-black">4.</span>
                <span>صحّح كأستاذ</span>
              </li>
            </ol>
            <button
              type="button"
              data-testid="btn-open-methodologie-hero"
              onClick={ouvrirAteliersMethodo}
              className="btn btn-primary mt-4 min-h-[46px] w-full text-sm font-extrabold"
            >
              ابدأ منهجية البوصلة ←
            </button>
          </section>

          {/* 2. المختبر التفاعلي والخرائط البصرية (أدوات مساندة للفهم العميق) */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-naskh text-base font-extrabold text-ink">المختبر والتصوّر البصري</h2>
              <span className="text-xs font-bold text-mute">لتفهم الآلية قبل صياغتها</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <CarteOutil
                icone={<IcoBoussole />}
                duree="5 د · تجربة تفاعلية"
                titre="مختبر الفضول التفاعلي"
                description="تجربتان لكل وحدة: بدّل الشروط، حرّك المنزلق، وراقب تغيّر المنحنيات فورًا لتفهم الآلية بنفسك."
                progres={`${nb(stats.laboTotal)} تجربة · 11 وحدة`}
                action="افتح مختبر الفضول"
                onClick={onOuvrirMethodo}
              />
              {onOuvrirAteliersCartes && (
                <CarteOutil
                  icone={<IcoOutils />}
                  duree="3 د · 30 خريطة"
                  titre="ورشات الخرائط الذهنية"
                  description="30 خريطة بصرية تفاعلية تغطّي الوحدات الـ 11: آليات أساسية وحالات تطبيقية متدرّجة."
                  progres={
                    <>
                      <BdiLtr>
                        {nb(stats.ateliersFaits)} / {nb(stats.ateliersTotal)}
                      </BdiLtr>{' '}
                      خرائط
                    </>
                  }
                  action="افتح الخرائط"
                  onClick={onOuvrirAteliersCartes}
                />
              )}
            </div>
          </div>

          {/* 3. مرجع سريع للأفعال العلمية وخطوات التحرير — في مكانه الطبيعي داخل المنهجية */}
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
    </div>
  );
}
