// قارئ الدرس — طبقة قراءة هادئة بـ 3 تبويبات (الفهم والمحاكي / المخطّطات / الخلاصة والصوت).
// ارتفاع تلقائي كامل للـ iframe دون شريط تمرير مزدوج، ومشغّل صوتي واحد فقط لكل درس.

import { useEffect, useRef, useState } from 'react';
import { getLessonGoldSummary } from '../data/lessonGoldSummaries';
import { termeGlossaire } from '../data/glossaire';
import { titreLecon, uniteDeLecon } from '../data/programme';
import { aContenuLecon, urlLecon } from '../data/leconsPassives';
import { nb } from '../utils/dates';
import { IcoRetour } from './Icones';
import IllustrationsLecon from './IllustrationsLecon';
import LecteurAudioResume from './LecteurAudioResume';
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
  const [aDesSchemas, setADesSchemas] = useState<boolean>(() => {
    const legacy = lireIllustrationsLegacyCache() ?? [];
    const schemas = lireSchemasSvtCache() ?? [];
    if (legacy.length === 0 && schemas.length === 0) return aContenu;
    return [...legacy, ...schemas].some((i) => i.lessonId === lessonId);
  });

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const cleanupAutoHauteur = useRef<(() => void) | null>(null);

  useEffect(() => {
    setOnglet(aContenu ? 'cours' : 'resume');
    setContenuIndisponible(false);
    setMotOuvert(null);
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
  }, [onglet, lessonId]);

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
  }, [onglet, lessonId]);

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
    <div dir="rtl" className="flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={onFermer}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft"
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
                favori ? 'bg-gold-soft text-forest-deep' : 'bg-cream text-mute hover:bg-sage-soft'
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
            className={`mx-auto mt-3 grid max-w-3xl gap-1 rounded-2xl border border-line bg-cream p-1 ${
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
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className={`min-h-[38px] rounded-xl px-2 text-xs font-extrabold transition-colors ${
                    actif
                      ? 'bg-paper text-forest shadow-xs'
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
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
        >
          <div
            className="h-full bg-forest transition-[width] duration-150"
            style={{ width: `${progression}%` }}
          />
        </div>
      </header>

      <main className="flex-1 px-3 pb-12 pt-3">
        <div className="mx-auto max-w-3xl space-y-4">
          {onglet === 'cours' && aContenu && !contenuIndisponible && (
            <div role="tabpanel" data-testid="lesson-panel-cours" className="space-y-4">
              {lecon?.missionAr && (
                <div className="card p-3.5">
                  <p className="eyebrow">الإشكالية</p>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-ink">{lecon.missionAr}</p>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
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

              <button
                type="button"
                data-testid="lesson-next-from-cours"
                onClick={() => {
                  setOnglet('schemas');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="flex w-full items-center justify-center rounded-xl border border-line bg-paper px-4 py-3 text-xs font-extrabold text-forest transition-colors hover:border-forest hover:bg-sage-soft"
              >
                الانتقال إلى المخطّطات أو الخلاصة ←
              </button>
            </div>
          )}

          {onglet === 'schemas' && (
            <div role="tabpanel" data-testid="lesson-panel-schemas" className="space-y-4">
              <IllustrationsLecon lessonId={lessonId} />
              <button
                type="button"
                onClick={() => {
                  setOnglet('resume');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="flex w-full items-center justify-center rounded-xl border border-line bg-paper px-4 py-3 text-xs font-extrabold text-forest transition-colors hover:border-forest hover:bg-sage-soft"
              >
                الانتقال إلى الخلاصة والصوت ←
              </button>
            </div>
          )}

          {onglet === 'resume' && (
            <div role="tabpanel" data-testid="lesson-panel-resume" className="space-y-4">
              {lecon && (
                <div className="card p-4">
                  <p className="eyebrow">الملخّص الذهبي</p>
                  <h2 className="font-naskh mt-1 text-lg font-bold text-ink">{titreLecon(lessonId)}</h2>

                  {/* مشغّل صوتي واحد فقط للدرس */}
                  <div className="mt-3">
                    <LecteurAudioResume lessonId={lessonId} />
                  </div>

                  <p className="mt-4 text-[11px] font-bold text-forest">الخطوات السببية</p>
                  <div className="mt-2 space-y-2">
                    {lecon.mechanismAr.map((etape, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-xl border border-line bg-cream/50 px-3 py-2.5"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-paper">
                          {i + 1}
                        </span>
                        <span className="text-sm leading-relaxed text-ink">{etape}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-4 text-[11px] font-bold text-forest">الكلمات المفتاحية</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {lecon.vocabulary.map((v) => {
                      const t = termeGlossaire(v);
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setMotOuvert(motOuvert === v ? null : v)}
                          className={`chip text-xs font-bold ${t ? 'cursor-pointer hover:border-forest' : 'cursor-default'} ${
                            motOuvert === v ? 'border-forest bg-sage-soft/60' : ''
                          }`}
                          aria-expanded={motOuvert === v}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>
                  {motOuvert && termeGlossaire(motOuvert) && (
                    <p className="mt-2 rounded-xl bg-paper px-3 py-2 text-xs text-ink">
                      <span className="font-bold">{motOuvert}</span>
                      <span className="text-mute"> ← بالفرنسية: </span>
                      <span dir="ltr" className="font-bold text-forest-deep">
                        {termeGlossaire(motOuvert)!.fr}
                      </span>
                    </p>
                  )}

                  {lecon.evidenceAr && (
                    <>
                      <p className="mt-4 text-[11px] font-bold text-forest">الدليل الوثائقي</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{lecon.evidenceAr}</p>
                    </>
                  )}

                  {lecon.commonErrorAr && (
                    <div className="mt-4 rounded-2xl border border-clay-soft bg-clay-soft/50 p-3.5">
                      <p className="text-[11px] font-bold text-clay">الخطأ النووي الشائع</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">{lecon.commonErrorAr}</p>
                    </div>
                  )}

                  <div className="mt-4 border-t border-line pt-3">
                    <BoutonMoustakchif
                      question={`اشرح لي درس ${titreLecon(lessonId)}`}
                      origine={lessonId}
                      libelle="هل لديك سؤال حول هذا الدرس؟"
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              <EscalierFinLecon
                lessonId={lessonId}
                onLeconSuivante={onLeconSuivante}
                onOuvrirSujetBacCible={onOuvrirSujetBacCible}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
