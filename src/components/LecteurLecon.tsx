// قارئ الدرس — طبقة قراءة هادئة بـ 3 تبويبات (الفهم والمحاكي / المخطّطات / الخلاصة والصوت).
// Lot E2 — تقسيم «الفهم والمحاكي» و«الخلاصة والصوت» إلى خطوات صغيرة مريحة (2 إلى 4 خطوات)
// مع زرّ «عرض الكل» وبقاء المشغّل الصوتي واحدًا وظاهرًا أعلى «الخلاصة والصوت».

import { useEffect, useMemo, useRef, useState } from 'react';
import { getLessonGoldSummary } from '../data/lessonGoldSummaries';
import { termeGlossaire } from '../data/glossaire';
import { titreLecon, uniteDeLecon } from '../data/programme';
import { aContenuLecon, urlLecon } from '../data/leconsPassives';
import { nb } from '../utils/dates';
import { IcoRetour } from './Icones';
import IllustrationsLecon from './IllustrationsLecon';
import LecteurAudioResume from './LecteurAudioResume';
import LeconStepperBar, { type LeconStepMeta } from './LeconStepperBar';
import {
  chargerIllustrationsLegacy,
  chargerSchemasSvt,
  lireIllustrationsLegacyCache,
  lireSchemasSvtCache,
  prechaufferSchemasSvt,
} from '../utils/schemasSvtChargeur';
import { prechaufferAudioLecons } from '../utils/audioLeconsChargeur';
import { attacherAutoHauteurIframe, synchroniserThemeIframe } from '../utils/themeIframe';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import BoutonMoustakchif from './BoutonMoustakchif';
import EscalierFinLecon from './masari/EscalierFinLecon';

type OngletLecon = 'cours' | 'schemas' | 'resume';

interface Props {
  lessonId: string;
  onFermer: () => void;
  /** المفضّلة (P3.3) — اختياريّان كي يبقى القارئ صالحًا داخل الورشة */
  favori?: boolean;
  onBasculerFavori?: () => void;
  onLeconSuivante?: (nextLessonId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

export default function LecteurLecon({
  lessonId,
  onFermer,
  favori,
  onBasculerFavori,
  onLeconSuivante,
  onOuvrirSujetBacCible,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const lecon = getLessonGoldSummary(lessonId);
  const unite = uniteDeLecon(lessonId);
  const aContenu = aContenuLecon(lessonId);
  const [onglet, setOnglet] = useState<OngletLecon>(() => (aContenu ? 'cours' : 'resume'));
  const [contenuIndisponible, setContenuIndisponible] = useState(false);
  const [motOuvert, setMotOuvert] = useState<string | null>(null);
  const [progression, setProgression] = useState(0);
  const [stepComprendre, setStepComprendre] = useState(0);
  const [stepResume, setStepResume] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [aDesSchemas, setADesSchemas] = useState<boolean>(() => {
    const legacy = lireIllustrationsLegacyCache() ?? [];
    const schemas = lireSchemasSvtCache() ?? [];
    if (legacy.length === 0 && schemas.length === 0) return aContenu;
    return [...legacy, ...schemas].some((i) => i.lessonId === lessonId);
  });

  const conteneurRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const cleanupAutoHauteur = useRef<(() => void) | null>(null);

  useEffect(() => {
    setOnglet(aContenu ? 'cours' : 'resume');
    setContenuIndisponible(false);
    setMotOuvert(null);
    setStepComprendre(0);
    setStepResume(0);
    setShowAll(false);
  }, [lessonId, aContenu]);

  useEffect(() => {
    prechaufferSchemasSvt();
    prechaufferAudioLecons();
    let actif = true;
    Promise.all([
      chargerIllustrationsLegacy().catch(() => []),
      chargerSchemasSvt().catch(() => []),
    ]).then(([legacy, schemas]) => {
      if (!actif) return;
      const existe = [...legacy, ...schemas].some((i) => i.lessonId === lessonId);
      setADesSchemas(existe);
    });
    return () => {
      actif = false;
    };
  }, [lessonId]);

  useEffect(() => {
    const resynchroniser = () => {
      synchroniserThemeIframe(iframeRef.current?.contentDocument);
    };
    const obs = new MutationObserver(resynchroniser);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-taille', 'data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      cleanupAutoHauteur.current?.();
      cleanupAutoHauteur.current = null;
    };
  }, [onglet, lessonId, stepComprendre, showAll]);

  useEffect(() => {
    const calculer = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      setProgression(max <= 0 ? 0 : Math.min(100, Math.round((scrollTop / max) * 100)));
    };
    calculer();
    window.addEventListener('scroll', calculer, { passive: true });
    window.addEventListener('resize', calculer);
    return () => {
      window.removeEventListener('scroll', calculer);
      window.removeEventListener('resize', calculer);
    };
  }, [onglet, lessonId, stepComprendre, stepResume, showAll]);

  function remonterEnHaut() {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    const overlay = conteneurRef.current?.closest('.overflow-y-auto');
    if (overlay) overlay.scrollTop = 0;
  }

  // بناء الخطوات الديناميكية غير الفارغة لتبويب «الفهم والمحاكي»
  const coursSteps = useMemo<LeconStepMeta[]>(() => {
    const list: LeconStepMeta[] = [];
    if (lecon?.missionAr) {
      list.push({ id: 'mission', titleAr: 'الفكرة والمشكل' });
    }
    list.push({ id: 'simulateur', titleAr: 'المحاكي والشرح التفاعلي' });
    if (lecon?.commonErrorAr || (lecon?.vocabulary && lecon.vocabulary.length > 0)) {
      list.push({ id: 'piege', titleAr: 'فخّ الباك والقاعدة' });
    }
    return list;
  }, [lecon]);

  // بناء الخطوات الديناميكية غير الفارغة لتبويب «الخلاصة والصوت»
  const resumeSteps = useMemo<LeconStepMeta[]>(() => {
    const list: LeconStepMeta[] = [];
    if (lecon && lecon.mechanismAr.length > 0) {
      list.push({ id: 'synthese', titleAr: 'الخلاصة المركّزة' });
    }
    if (lecon && (lecon.vocabulary.length > 0 || lecon.commonErrorAr)) {
      list.push({ id: 'regles', titleAr: 'مصطلحات وقواعد الباك' });
    }
    list.push({ id: 'quiz', titleAr: 'اختبار التذكّر السريع' });
    return list;
  }, [lecon]);

  const activeCoursId = coursSteps[Math.min(stepComprendre, Math.max(0, coursSteps.length - 1))]?.id;
  const activeResumeId = resumeSteps[Math.min(stepResume, Math.max(0, resumeSteps.length - 1))]?.id;

  const ongletsDisponibles: ReadonlyArray<{ id: OngletLecon; libelle: string; testId: string }> =
    aContenu && !contenuIndisponible
      ? [
          { id: 'cours', libelle: 'الفهم والمحاكي', testId: 'lesson-tab-cours' },
          { id: 'schemas', libelle: 'المخطّطات', testId: 'lesson-tab-schemas' },
          { id: 'resume', libelle: 'الخلاصة والصوت', testId: 'lesson-tab-resume' },
        ]
      : aDesSchemas
        ? [
            { id: 'resume', libelle: 'الخلاصة والصوت', testId: 'lesson-tab-resume' },
            { id: 'schemas', libelle: 'المخطّطات', testId: 'lesson-tab-schemas' },
          ]
        : [];

  return (
    <div ref={conteneurRef} dir="rtl" className="flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={onFermer}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft dark:bg-[var(--studio-surface-muted)] dark:text-[#D1E3DB]"
            aria-label="رجوع"
          >
            <span className="block h-5 w-5">
              <IcoRetour />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-bold text-mute">
              {unite ? `الوحدة ${nb(unite.numero)}: ${unite.titre}` : 'درس'}
            </p>
            <h1 className="truncate text-base font-bold text-ink">{titreLecon(lessonId)}</h1>
          </div>
          {onBasculerFavori && (
            <button
              type="button"
              onClick={onBasculerFavori}
              aria-pressed={favori}
              aria-label={favori ? 'إزالة من المفضّلة' : 'إضافة إلى المفضّلة'}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg transition-colors ${
                favori
                  ? 'bg-gold-soft text-forest-deep'
                  : 'bg-cream text-mute hover:bg-sage-soft dark:bg-[var(--studio-surface-muted)]'
              }`}
            >
              {favori ? '★' : '☆'}
            </button>
          )}
        </div>

        {ongletsDisponibles.length > 0 && (
          <nav
            role="tablist"
            aria-label="أقسام الدرس"
            className={`mx-auto mt-3 grid max-w-3xl gap-1 rounded-2xl border border-line bg-cream p-1 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-canvas)] ${
              ongletsDisponibles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {ongletsDisponibles.map((t) => {
              const actif = onglet === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  data-testid={t.testId}
                  aria-selected={actif}
                  onClick={() => {
                    setOnglet(t.id);
                    setShowAll(false);
                    remonterEnHaut();
                  }}
                  className={`min-h-[38px] rounded-xl px-2 text-xs font-extrabold transition-colors ${
                    actif
                      ? 'bg-paper text-forest shadow-xs dark:bg-[var(--studio-surface-muted)] dark:text-emerald-300'
                      : 'text-mute hover:text-ink'
                  }`}
                >
                  {t.libelle}
                </button>
              );
            })}
          </nav>
        )}

        {/* شريط تقدّم القراءة الدقيق (2px) */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-transparent">
          <div
            className="h-full bg-forest transition-[width] duration-150 dark:bg-emerald-500"
            style={{ width: `${progression}%` }}
          />
        </div>
      </header>

      <main className="flex-1 px-3 pb-12 pt-3">
        <div className="mx-auto max-w-3xl space-y-4">
          {onglet === 'cours' && aContenu && !contenuIndisponible && (
            <div role="tabpanel" data-testid="lesson-panel-cours" className="space-y-4">
              <LeconStepperBar
                steps={coursSteps}
                currentStep={stepComprendre}
                showAll={showAll}
                onSelectStep={(idx) => {
                  setStepComprendre(idx);
                  remonterEnHaut();
                }}
                onToggleShowAll={() => setShowAll((v) => !v)}
                microGuideAr="خطوة بخطوة بلا تعب · كمّلت الفهم؟ جرب المخطّطات."
                finishLabel="الانتقال إلى المخطّطات ←"
                onFinish={() => {
                  setOnglet('schemas');
                  setShowAll(false);
                  remonterEnHaut();
                }}
              >
                {/* الخطوة 1: الفكرة والمشكل */}
                {(showAll || activeCoursId === 'mission') && lecon?.missionAr && (
                  <div
                    data-testid="lecon-block-mission"
                    className="card space-y-2 p-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]"
                  >
                    <p className="eyebrow">الإشكالية العلمية</p>
                    <p className="text-sm font-bold leading-relaxed text-ink">{lecon.missionAr}</p>
                    {lecon.mechanismAr.length > 0 && (
                      <p className="rounded-xl border border-line/70 bg-bg/70 px-3 py-2 text-xs leading-relaxed text-ink-soft dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] dark:text-[#D1E3DB]">
                        ستكتشف في هذا الدرس {nb(lecon.mechanismAr.length)} خطوات سببية مترابطة داخل المحاكي التفاعلي في الخطوة التالية.
                      </p>
                    )}
                  </div>
                )}

                {/* الخطوة 2: المحاكي والشرح التفاعلي (ملء شاشة الهاتف — يبقى مثبّتًا لتحميل فوري وحفظ الحالة) */}
                <div
                  data-testid="lecon-block-simulateur"
                  hidden={!showAll && activeCoursId !== 'simulateur'}
                  className={
                    showAll || activeCoursId === 'simulateur'
                      ? 'overflow-hidden rounded-2xl border border-line bg-paper shadow-sm dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]'
                      : 'hidden'
                  }
                >
                  <iframe
                    ref={iframeRef}
                    src={urlLecon(lessonId)}
                    title={titreLecon(lessonId)}
                    sandbox="allow-scripts allow-same-origin"
                    scrolling="no"
                    className="block w-full border-0 bg-bg"
                    style={{ minHeight: '320px' }}
                    loading="eager"
                    onError={() => setContenuIndisponible(true)}
                    onLoad={(e) => {
                      const iframe = e.currentTarget;
                      synchroniserThemeIframe(iframe.contentDocument);
                      cleanupAutoHauteur.current?.();
                      cleanupAutoHauteur.current = attacherAutoHauteurIframe(iframe);
                    }}
                  />
                </div>

                {/* الخطوة 3: فخّ الباك والقاعدة */}
                {(showAll || activeCoursId === 'piege') &&
                  (lecon?.commonErrorAr || (lecon?.vocabulary && lecon.vocabulary.length > 0)) && (
                    <div
                      data-testid="lecon-block-piege"
                      className="card space-y-3 p-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]"
                    >
                      {lecon?.commonErrorAr && (
                        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 dark:border-amber-400/35 dark:bg-amber-400/10">
                          <p className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                            فخّ الباك يجب تجنّبه
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink">
                            {lecon.commonErrorAr}
                          </p>
                        </div>
                      )}

                      {lecon?.vocabulary && lecon.vocabulary.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold text-forest dark:text-emerald-300">
                            مفاتيح الإجابة النموذجية
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {lecon.vocabulary.map((v) => (
                              <span
                                key={v}
                                className="chip text-xs font-bold dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)]"
                              >
                                {v}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
              </LeconStepperBar>
            </div>
          )}

          {onglet === 'schemas' && (
            <div role="tabpanel" data-testid="lesson-panel-schemas" className="space-y-4">
              <IllustrationsLecon lessonId={lessonId} unitId={unite?.id} />
              <button
                type="button"
                onClick={() => {
                  setOnglet('resume');
                  setShowAll(false);
                  remonterEnHaut();
                }}
                className="flex w-full items-center justify-center rounded-xl border border-line bg-paper px-4 py-3 text-xs font-extrabold text-forest transition-colors hover:border-forest hover:bg-sage-soft dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)] dark:text-emerald-300"
              >
                الانتقال إلى الخلاصة والصوت ←
              </button>
            </div>
          )}

          {onglet === 'resume' && (
            <div role="tabpanel" data-testid="lesson-panel-resume" className="space-y-4">
              {/* مشغّل الصوت الواحد دائمًا ظاهر في أعلى تبويب الخلاصة والصوت */}
              <div className="card p-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]">
                <p className="eyebrow">الملخّص الذهبي والصوت</p>
                <h2 className="font-naskh mt-1 text-lg font-bold text-ink">
                  {titreLecon(lessonId)}
                </h2>
                <div className="mt-3">
                  <LecteurAudioResume lessonId={lessonId} />
                </div>
              </div>

              <LeconStepperBar
                steps={resumeSteps}
                currentStep={stepResume}
                showAll={showAll}
                onSelectStep={(idx) => {
                  setStepResume(idx);
                  remonterEnHaut();
                }}
                onToggleShowAll={() => setShowAll((v) => !v)}
                microGuideAr="اسمع الملخّص في دقيقة، بعدها ثبّت الأفكار خطوة بخطوة."
              >
                {/* الخطوة 1: الخلاصة المركّزة */}
                {(showAll || activeResumeId === 'synthese') && lecon && lecon.mechanismAr.length > 0 && (
                  <div
                    data-testid="lecon-block-synthese"
                    className="card space-y-3 p-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]"
                  >
                    <p className="text-[11px] font-bold text-forest dark:text-emerald-300">
                      الخطوات السببية
                    </p>
                    <div className="space-y-2">
                      {lecon.mechanismAr.map((etape, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 rounded-xl border border-line bg-cream/50 px-3 py-2.5 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-paper dark:bg-emerald-600">
                            {i + 1}
                          </span>
                          <span className="text-sm leading-relaxed text-ink">{etape}</span>
                        </div>
                      ))}
                    </div>

                    {lecon.evidenceAr && (
                      <div className="rounded-xl border border-line/70 bg-bg/60 p-3 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)]">
                        <p className="text-[11px] font-bold text-forest dark:text-emerald-300">
                          الدليل الوثائقي
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink-soft dark:text-[#D1E3DB]">
                          {lecon.evidenceAr}
                        </p>
                      </div>
                    )}

                    <div className="border-t border-line pt-3 dark:border-[var(--studio-border-strong)]">
                      <BoutonMoustakchif
                        question={`اشرح لي درس ${titreLecon(lessonId)}`}
                        origine={lessonId}
                        libelle="هل لديك سؤال حول هذا الدرس؟"
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {/* الخطوة 2: مصطلحات وقواعد الباك */}
                {(showAll || activeResumeId === 'regles') &&
                  lecon &&
                  (lecon.vocabulary.length > 0 || lecon.commonErrorAr) && (
                    <div
                      data-testid="lecon-block-regles"
                      className="card space-y-4 p-4 dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface)]"
                    >
                      {lecon.vocabulary.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold text-forest dark:text-emerald-300">
                            الكلمات المفتاحية
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {lecon.vocabulary.map((v) => {
                              const t = termeGlossaire(v);
                              return (
                                <button
                                  key={v}
                                  type="button"
                                  onClick={() => setMotOuvert(motOuvert === v ? null : v)}
                                  className={`chip text-xs font-bold dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)] ${
                                    t ? 'cursor-pointer hover:border-forest' : 'cursor-default'
                                  } ${motOuvert === v ? 'border-forest bg-sage-soft/60 dark:bg-[#18382F]' : ''}`}
                                  aria-expanded={motOuvert === v}
                                >
                                  {v}
                                </button>
                              );
                            })}
                          </div>
                          {motOuvert && termeGlossaire(motOuvert) && (
                            <p className="mt-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink dark:border-[var(--studio-border-strong)] dark:bg-[var(--studio-surface-muted)]">
                              <span className="font-bold">{motOuvert}</span>
                              <span className="text-mute"> ← بالفرنسية: </span>
                              <span dir="ltr" className="font-bold text-forest-deep dark:text-emerald-300">
                                {termeGlossaire(motOuvert)!.fr}
                              </span>
                            </p>
                          )}
                        </div>
                      )}

                      {lecon.commonErrorAr && (
                        <div className="rounded-2xl border border-clay-soft bg-clay-soft/50 p-3.5 dark:border-amber-400/35 dark:bg-amber-400/10">
                          <p className="text-[11px] font-bold text-clay dark:text-amber-300">
                            الخطأ النووي الشائع
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink">
                            {lecon.commonErrorAr}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                {/* الخطوة 3: اختبار التذكّر السريع وإنهاء الدرس */}
                {(showAll || activeResumeId === 'quiz') && (
                  <div data-testid="lecon-block-quiz">
                    <EscalierFinLecon
                      lessonId={lessonId}
                      onLeconSuivante={onLeconSuivante}
                      onOuvrirSujetBacCible={onOuvrirSujetBacCible}
                    />
                  </div>
                )}
              </LeconStepperBar>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
