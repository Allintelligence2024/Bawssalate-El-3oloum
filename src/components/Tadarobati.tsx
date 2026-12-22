// الباك والمنهجية - أستوديو الامتحان الرسمي والمنهجية (Official Exam & ONEC Studio):
//   • شريط تبويب منزلق نظيف بتبويبين فقط: «المنهجية» | «مواضيع الباك» (بلا سطر وصفي زائد)
//   • التبويب أ - المنهجية: شريط أدوات مضغوط (كراس الجيب 26 فعلًا + محلّل X-Ray)،
//     بطاقة تشخيص وحيدة (icon-method-compass.png + وسم نحاسي للخلل + زرّ أخضر وحيد)،
//     ومراحل ورقة الامتحان الأربع المرقّمة (01-04) بصفوف ورشات أحادية العمود.
//   • التبويب ب - مواضيع الباك: بطاقة البطل للمواضيع الرسمية (2023-2026) مع قفز سريع للدورات،
//     وبطاقتان جادّتان أسفلها: «مختبر التحرير العلمي» و«قاعة الامتحان».
// صفر SVG في الواجهة، صفر عبارات تحفيزية، صفر أقفال مزدوجة.

import { useEffect, useMemo, useState } from 'react';
import { FileText, LineChart, Timer } from 'lucide-react';
import {
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  calculerBilanEpisodesSujet,
} from '../data/bac/publies';
import type { Etat } from '../types';
import {
  EVENT_BAC_EPISODES_MAJ,
  chargerScoresEpisodesBac,
} from '../utils/bacEpisodes';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import {
  abonnerPassBac,
  estPassBacActif,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { sonClic } from '../utils/son';
import type { Qualite } from '../utils/srs';
import { BdiLtr } from './BdiLtr';
import RappelTroisQuestions from './RappelTroisQuestions';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import MethodeExpressPanel, { type ModuleAcademieActif } from './methodologie/MethodeExpressPanel';
import type { MouleSqueletteId } from '../data/methodologie/academie8Min';

interface Props {
  etat: Etat;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onDemarrerRevueCroisee?: () => void;
  onChoisirDefi?: (type: TypeDefi) => void;
  onAllerExercices?: () => void;
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirDefi90s?: (uniteId?: string) => void;
  onOuvrirAnalyse60s?: (uniteId?: string) => void;
  onOuvrirLaboRedaction?: () => void;
  onOuvrirSalleExamen?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: (cible?: { piste?: string; vue?: string }) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
  passActif?: boolean;
  stationMethodoInitiale?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onStationMethodoConsommee?: () => void;
  onStationActiveChange?: (active: boolean) => void;
}

type OngletStudioBac = 'methodologie' | 'sujets';

export default function Tadarobati({
  etat,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirDefiDocumentBac,
  onOuvrirSalleExamen,
  onOuvrirReadiness,
  onLancerAudioEtFakh,
  onOuvrirSujetBacCible,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
  passActif: passProp,
  stationMethodoInitiale = null,
  mouleSqueletteInitial,
  onStationMethodoConsommee,
  onStationActiveChange,
}: Props) {
  const [ongletActif, setOngletActif] = useState<OngletStudioBac>('methodologie');
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [passActif, setPassActif] = useState<boolean>(() => passProp ?? estPassBacActif());
  const [episodesVersion, setEpisodesVersion] = useState(0);

  useEffect(() => {
    if (stationMethodoInitiale) {
      setOngletActif('methodologie');
    }
  }, [stationMethodoInitiale]);

  useEffect(() => {
    if (passProp !== undefined) setPassActif(passProp);
  }, [passProp]);

  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  useEffect(() => {
    const majEp = () => setEpisodesVersion((v) => v + 1);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    return () => {
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    };
  }, []);

  function ouvrirBacCible(sujetId: string, exoNum: 1 | 2 | 3) {
    if (onOuvrirSujetBacCible) {
      onOuvrirSujetBacCible(sujetId, exoNum);
      return;
    }
    const annee = Number(sujetId.slice(0, 4)) || 2026;
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // تجاهل
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  function ouvrirSujetRapide(sujetId: string, annee: number) {
    sonClic();
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoActif: 1, mode: 'lecture', filtreFigures: false }),
      );
    } catch {
      // تجاهل
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const uniteActive = etat.onboarding?.uniteDepart;
  const sujetsAccesRapide = SUJETS_PUBLIES.slice(0, 4);
  const scoresEpisodes = useMemo(() => {
    void episodesVersion;
    return chargerScoresEpisodesBac();
  }, [episodesVersion]);

  return (
    <div
      dir="rtl"
      data-testid="bac-studio-page"
      className="studio-page mx-auto max-w-3xl space-y-5 px-4 pt-5 sm:px-5 sm:pt-6"
    >
      {/* ترويسة نظيفة + شريط التبويب المزدوج المنزلق (بلا سطر وصفي متعدد الأسطر) */}
      <header className="studio-enter space-y-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
          الباك والمنهجية
        </h1>

        <div
          role="tablist"
          aria-label="أقسام الباك والمنهجية"
          data-testid="bac-studio-tabs"
          className="studio-tabs-bar"
        >
          <span
            className="studio-tabs-slider"
            data-index={ongletActif === 'methodologie' ? 0 : 1}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            data-testid="tab-bac-methodologie"
            aria-selected={ongletActif === 'methodologie'}
            onClick={() => {
              sonClic();
              setOngletActif('methodologie');
            }}
            className="studio-tab-btn"
          >
            المنهجية
          </button>
          <button
            type="button"
            role="tab"
            data-testid="tab-bac-sujets"
            aria-selected={ongletActif === 'sujets'}
            onClick={() => {
              sonClic();
              setOngletActif('sujets');
            }}
            className="studio-tab-btn"
          >
            مواضيع الباك
          </button>
        </div>
      </header>

      {/* إحماء الأسئلة الثلاثة عند طلبه صراحةً */}
      {ouvertRappel3q && (
        <RappelTroisQuestions
          etat={etat}
          ouvertInitial={ouvertRappel3q}
          onTravailEffectue={onTravailEffectue}
          onOuvrirLecon={onOuvrirLecon}
        />
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          التبويب أ - أكاديمية المنهجية في 8 دقائق + بوصلة التمرين (GPS)
         â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {ongletActif === 'methodologie' && (
        <div
          role="tabpanel"
          aria-label="أستوديو المنهجية"
          data-testid="panel-bac-methodologie"
        >
          <MethodeExpressPanel
            onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
            onOuvrirSujetBacCible={ouvrirBacCible}
            onTravailEffectue={onTravailEffectue}
            moduleInitial={stationMethodoInitiale}
            mouleSqueletteInitial={mouleSqueletteInitial}
            onModuleInitialConsomme={onStationMethodoConsommee}
            onStationActiveChange={onStationActiveChange}
          />
        </div>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          التبويب ب - مواضيع الباك (3 كتل صافية فقط: المواضيع الرسمية + تحدّي 5 د + قاعة الامتحان)
         â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {ongletActif === 'sujets' && (
        <div
          role="tabpanel"
          aria-label="أرشيف مواضيع البكالوريا"
          data-testid="panel-bac-sujets"
          className="space-y-3.5"
        >
          {/* 1. بطاقة البطل - 6 مواضيع باك رسمية (2024-2026) + موضوعان تدريبيان بنمط الباك مع شبكة 2×2 متناظرة */}
          <section
            data-testid="card-sujets-bac-hero"
            aria-label="مواضيع البكالوريا"
            className="studio-hero studio-enter p-4 sm:p-6"
            style={{ '--studio-stagger': 1 } as React.CSSProperties}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                    5 ن · 7 ن · 8 ن
                  </span>
                  <span className="tnum text-[11px] font-bold text-emerald-300/90">
                    {nb(Math.max(0, NOMBRE_SUJETS_PUBLIES - 2))} مواضيع باك رسمية (<BdiLtr>2024–2026</BdiLtr>) + موضوعان تدريبيان بنمط الباك
                  </span>
                </div>

                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  مواضيع الباك (<BdiLtr>2023-2026</BdiLtr>)
                </h2>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#9BB3A8]">
                  بنظام الحلقات (<BdiLtr>ت1 · ت2 · ت3</BdiLtr>) وتصحيح <BdiLtr>0.25</BdiLtr> ن يُجمع تلقائيًا على <BdiLtr>20</BdiLtr>.
                </p>
              </div>

              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-emerald-200/18 bg-emerald-400/12 text-emerald-200 sm:h-14 sm:w-14"
                aria-hidden="true"
              >
                <FileText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
              </div>
            </div>

            {/* شرائح قفز سريع لأحدث 4 مواضيع في شبكة 2×2 متناظرة */}
            <div
              className="relative z-10 mt-3.5 grid grid-cols-2 gap-1.5"
              aria-label="وصول سريع لأحدث الدورات"
            >
              {sujetsAccesRapide.map((s) => {
                const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                const bilan = calculerBilanEpisodesSujet(s, scoresEpisodes);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => ouvrirSujetRapide(s.id, s.annee)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-emerald-200/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#E6F1EC] transition hover:bg-white/[0.12] active:scale-[0.97]"
                  >
                    <span className="tnum whitespace-nowrap">
                      باك {nb(s.annee)} · م{nb(s.numero)}
                    </span>
                    {bilan.episodesFaits > 0 && (
                      <span className="tnum rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-black text-emerald-200">
                        <BdiLtr>{`${bilan.totalNote}/20`}</BdiLtr>
                      </span>
                    )}
                    {verrouille && (
                      <span
                        className="studio-lock-glyph scale-75 text-[#E8CB73]"
                        aria-label="Pass Bac"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="btn-open-sujets-bac"
              onClick={() => {
                sonClic();
                if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
                else onOuvrirUltimes();
              }}
              className="studio-cta-primary relative z-10 mt-3.5 w-full px-5 text-sm"
            >
              <span>ابدأ حلّ موضوع</span>
              <span aria-hidden="true">â†</span>
            </button>
          </section>

          {/* 2. تحدّي وثيقة باك (5 د) - بدون ذكر 4 سا 30 د */}
          {onOuvrirDefiDocumentBac && (
            <button
              type="button"
              data-testid="btn-open-defi-document-bac"
              onClick={() => {
                sonClic();
                onOuvrirDefiDocumentBac(uniteActive);
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
            >
              <div
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                    تحدّي وثيقة باك (5 د)
                  </h3>
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    وثيقة رسمية · 0.25 ن
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  منحنى أو جدول من دورات <BdiLtr>2023-2026</BdiLtr> بـ 3 أسئلة باللمس.
                </p>
              </div>
              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          )}

          {/* صندوق الأدوات - 3 outils complémentaires uniquement */}
          <p data-testid="tadarobati-boite-outils-titre" className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
            صندوق الأدوات · تدريبات إضافية
          </p>

          <div className="space-y-2.5" data-testid="tadarobati-boite-outils">
            <button
              type="button"
              data-testid="btn-open-simulation-papier"
              onClick={() => { sonClic(); onOuvrirSalleExamen?.(); }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2 } as React.CSSProperties}
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]" aria-hidden="true">
                <Timer className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">قاعة الامتحان</h3>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">محاكاة امتحان حقيقي وتوقيت منظّم</p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="btn-open-readiness"
              onClick={() => { sonClic(); if (onOuvrirReadiness) onOuvrirReadiness(uniteActive); else onOuvrirSalleExamen?.(); }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2.2 } as React.CSSProperties}
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]" aria-hidden="true">
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">اختبار الجاهزية (<BdiLtr>/20</BdiLtr>)</h3>
                  {dernierReadiness && <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[10px]"><BdiLtr>{`${dernierReadiness.noteSur20.toFixed(1)}/20`}</BdiLtr></span>}
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">قيّس مستواك الحالي واكتشف نقاط الضعف</p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            {onLancerAudioEtFakh && (
              <button
                type="button"
                data-testid="btn-open-fakh-session23h"
                onClick={() => { sonClic(); onLancerAudioEtFakh(uniteActive ?? 'u1'); }}
                className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
                style={{ '--studio-stagger': 2.4 } as React.CSSProperties}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]" aria-hidden="true">
                  <span className="text-base font-black">!</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">صيّاد الفخاخ · جلسة سريعة</h3>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">اكتشف فخاخ الباك الشائعة في بضع دقائق</p>
                </div>
                <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* كراس الجيب الفوري لـ 26 فعلًا أدائيًا */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}

