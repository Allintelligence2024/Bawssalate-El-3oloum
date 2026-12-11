// الباك والمنهجية — أستوديو الامتحان الرسمي والمنهجية (Official Exam & ONEC Studio):
//   • شريط تبويب منزلق نظيف بتبويبين فقط: «المنهجية» | «مواضيع الباك» (بلا سطر وصفي زائد)
//   • التبويب أ — المنهجية: شريط أدوات مضغوط (كراس الجيب 26 فعلًا + محلّل X-Ray)،
//     بطاقة تشخيص وحيدة (icon-method-compass.png + وسم نحاسي للخلل + زرّ أخضر وحيد)،
//     ومراحل ورقة الامتحان الأربع المرقّمة (01–04) بصفوف ورشات أحادية العمود.
//   • التبويب ب — مواضيع الباك: بطاقة البطل للمواضيع الرسمية (2023–2026) مع قفز سريع للدورات،
//     وبطاقتان جادّتان أسفلها: «مختبر التحرير العلمي» و«قاعة الامتحان».
// صفر SVG في الواجهة، صفر عبارات تحفيزية، صفر أقفال مزدوجة.

import { useEffect, useMemo, useState } from 'react';
import type { EtapeParcoursMethodo } from '../data/methodologie/kitfiPro';
import {
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  SUJETS_TOUS,
  calculerBilanEpisodesSujet,
} from '../data/bac';
import { ICONES_STUDIO } from '../data/studioAssets';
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
import MethodeExpressPanel from './methodologie/MethodeExpressPanel';

interface Props {
  etat: Etat;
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
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirDefi90s?: (uniteId?: string) => void;
  onOuvrirAnalyse60s?: (uniteId?: string) => void;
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

type OngletStudioBac = 'methodologie' | 'sujets';

export default function Tadarobati({
  etat,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirDefiDocumentBac,
  onOuvrirDefi90s,
  onOuvrirAnalyse60s,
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
  passActif: passProp,
}: Props) {
  const [ongletActif, setOngletActif] = useState<OngletStudioBac>('methodologie');
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [passActif, setPassActif] = useState<boolean>(() => passProp ?? estPassBacActif());
  const [episodesVersion, setEpisodesVersion] = useState(0);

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

  const ouvrirAteliers = (cible?: { piste?: EtapeParcoursMethodo; vue?: string }) => {
    sonClic();
    if (onOuvrirAteliersMethodo) {
      onOuvrirAteliersMethodo(cible);
    } else {
      onOuvrirMethodo();
    }
  };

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

      {/* ═══════════════════════════════════════════════════════════════════
          التبويب أ — المنهجية السريعة (90 ثانية · 5 قوالب · صفر 0/140)
         ═══════════════════════════════════════════════════════════════════ */}
      {ongletActif === 'methodologie' && (
        <div
          role="tabpanel"
          aria-label="أستوديو المنهجية"
          data-testid="panel-bac-methodologie"
        >
          <MethodeExpressPanel
            passActif={passActif}
            onLancerDefi90s={() => {
              if (onOuvrirDefi90s) {
                onOuvrirDefi90s(uniteActive);
              } else {
                ouvrirAteliers({ vue: 'corrige90s' });
              }
            }}
            onLancerAnalyse60s={() => {
              if (onOuvrirAnalyse60s) {
                onOuvrirAnalyse60s(uniteActive);
              } else {
                ouvrirAteliers({ vue: 'analyse60s' });
              }
            }}
            onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
            onOuvrirAtelierOptionnel={(cible) => ouvrirAteliers(cible)}
          />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          التبويب ب — مواضيع الباك (Editorial Exam Archive)
         ═══════════════════════════════════════════════════════════════════ */}
      {ongletActif === 'sujets' && (
        <div
          role="tabpanel"
          aria-label="أرشيف مواضيع البكالوريا"
          data-testid="panel-bac-sujets"
          className="space-y-4"
        >
          {/* بطاقة البطل — المواضيع الرسمية المنشورة (2023–2026 + الأرشيف الكامل) */}
          <section
            data-testid="card-sujets-bac-hero"
            aria-label="المواضيع الرسمية للبكالوريا"
            className="studio-hero studio-enter p-5 sm:p-6"
            style={{ '--studio-stagger': 1 } as React.CSSProperties}
          >
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-brass-tag tnum px-2.5 py-0.5 text-[11px]">
                    5 ن · 7 ن · 8 ن
                  </span>
                  <span className="tnum text-[11px] font-bold text-emerald-300/90">
                    {nb(NOMBRE_SUJETS_PUBLIES)} مواضيع منشورة · {nb(SUJETS_TOUS.length)} في الأرشيف
                  </span>
                </div>

                <h2 className="font-naskh mt-2.5 text-xl font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  مواضيع الباك الرسمية (<BdiLtr>2023–2026</BdiLtr>)
                </h2>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#9BB3A8] sm:text-sm">
                  <strong className="tnum font-extrabold text-[#F3F6F4]">
                    {nb(NOMBRE_SUJETS_PUBLIES)} مواضيع رسمية كاملة
                  </strong>{' '}
                  بنظام الحلقات (<BdiLtr>ت1 / ت2 / ت3</BdiLtr>) وتصحيح 0.25 ن يُجمع تلقائيًا على <BdiLtr>/20</BdiLtr>.
                </p>
              </div>

              <div
                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-emerald-200/12 bg-white/[0.04] p-2 sm:h-16 sm:w-16"
                aria-hidden="true"
              >
                <img
                  src={ICONES_STUDIO.examPaper}
                  alt=""
                  width={48}
                  height={48}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {/* شرائح قفز سريع لأحدث المواضيع الرسمية مع نتيجة الحلقات التراكمية */}
            <div
              className="relative z-10 mt-4 flex flex-wrap gap-1.5"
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
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-200/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#E6F1EC] transition hover:bg-white/[0.12] active:scale-[0.97]"
                  >
                    <span className="tnum">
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
              className="studio-cta-primary relative z-10 mt-4 w-full px-5 text-sm"
            >
              <span>ابدأ حلّ موضوع</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>

          {/* تحدّي وثيقة باك (5 د) — تدريب سريع على منحنى/جدول رسمي دون إرهاق 4سا30 */}
          {onOuvrirDefiDocumentBac && (
            <button
              type="button"
              data-testid="btn-open-defi-document-bac"
              onClick={() => {
                sonClic();
                onOuvrirDefiDocumentBac(uniteActive);
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3.5 p-4 text-right"
              style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
            >
              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-2"
                aria-hidden="true"
              >
                <img
                  src={ICONES_STUDIO.labFlask}
                  alt=""
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                    تحدّي وثيقة باك (5 د)
                  </h3>
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    وثيقة رسمية · 0.25 ن
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
                  منحنى أو أعمدة حقيقية من دورات 2023–2026 مع 3 أسئلة منهجية باللمس دون إرهاق 4 سا 30 د.
                </p>
              </div>
              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          )}

          {/* بطاقتان أكاديميتان مرافقتان: مختبر التحرير العلمي + قاعة الامتحان */}
          <section
            aria-label="مختبرات التحضير للامتحان"
            className="studio-enter grid grid-cols-1 gap-3 sm:grid-cols-2"
            style={{ '--studio-stagger': 2 } as React.CSSProperties}
          >
            {/* البطاقة 1: مختبر التحرير العلمي */}
            <button
              type="button"
              data-testid="btn-open-labo-redaction"
              onClick={() => {
                sonClic();
                if (onOuvrirLaboRedaction) onOuvrirLaboRedaction();
                else if (onOuvrirBaniTexte) onOuvrirBaniTexte(uniteActive);
                else ouvrirAteliers({ piste: 'etape3', vue: 'studioTexte' });
              }}
              className="studio-card studio-card-interactive flex flex-col justify-between gap-3 p-4 text-right"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-2">
                  <img
                    src={ICONES_STUDIO.deskStudy}
                    alt=""
                    aria-hidden="true"
                    width={32}
                    height={32}
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                  ت1 · 5 ن
                </span>
              </div>
              <div>
                <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  مختبر التحرير العلمي
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
                  بناء نصوص التمرين الأوّل واستغلال الوثائق خطوة بخطوة.
                </p>
              </div>
            </button>

            {/* البطاقة 2: قاعة الامتحان (جاهزية /20 + محاكاة 4 سا 30 د) */}
            <div className="studio-card flex flex-col justify-between gap-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-2">
                  <img
                    src={ICONES_STUDIO.timer}
                    alt=""
                    aria-hidden="true"
                    width={32}
                    height={32}
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
                {dernierReadiness ? (
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[11px]">
                    <BdiLtr>{dernierReadiness.noteSur20.toFixed(1)} / 20</BdiLtr>
                  </span>
                ) : (
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    4 سا 30 د
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-naskh text-base font-black text-[var(--studio-ink)]">
                  قاعة الامتحان
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
                  قياس الجاهزية على <BdiLtr>/20</BdiLtr> ومحاكاة التوقيت الرسمي للبكالوريا.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  data-testid="btn-open-salle-examen"
                  onClick={() => {
                    sonClic();
                    if (onOuvrirReadiness) onOuvrirReadiness(uniteActive);
                    else onOuvrirSalleExamen?.();
                  }}
                  className="studio-btn-quiet flex-1 px-3 py-1.5 text-xs font-extrabold"
                >
                  اختبار <BdiLtr>/20</BdiLtr>
                </button>
                {onOuvrirSalleExamen && (
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      onOuvrirSalleExamen();
                    }}
                    className="studio-btn-quiet px-3 py-1.5 text-xs"
                  >
                    محاكاة 4 سا 30
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* شريط أدوات تثبيت مساندة مضغوطة (بلا بطاقات ضخمة) */}
          <div
            className="studio-enter flex flex-wrap items-center gap-2 pt-1"
            style={{ '--studio-stagger': 3 } as React.CSSProperties}
          >
            <button
              type="button"
              onClick={onOuvrirFakh}
              className="studio-btn-quiet px-3 py-1.5 text-xs"
            >
              صيّاد الفخاخ
            </button>
            <button
              type="button"
              onClick={onOuvrirUltimes}
              className="studio-btn-quiet px-3 py-1.5 text-xs"
            >
              تمارين مسعى علمي
            </button>
            <button
              type="button"
              onClick={onOuvrirSchemas}
              className="studio-btn-quiet px-3 py-1.5 text-xs"
            >
              الرسوم التخطيطية
            </button>
            {onOuvrirFlashcards && (
              <button
                type="button"
                onClick={onOuvrirFlashcards}
                className="studio-btn-quiet px-3 py-1.5 text-xs"
              >
                بطاقات المصطلحات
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
