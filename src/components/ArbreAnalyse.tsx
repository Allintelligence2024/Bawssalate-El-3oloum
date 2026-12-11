// لوحة «رحلة المستكشف نحو 20/20» داخل شاشة «مستواي» — صفر SVG بالكامل.
// تضمّ 4 أقسام متدرّجة بصريًا:
//   1. بطاقة بطل المستكشف الحيّة (HeroProgression)
//   2. بطاقة الخطوة القادمة المتوهّجة + سجلّ الأخطاء والملاحظات المطوي بهدوء
//   3. 3 كبسولات مهارات زجاجية + زخم الأسبوع (PodsMaitrise)
//   4. 3 بطاقات مجالات مصوّرة بأكورديون سلس (CartesDomaines)

import { useEffect, useMemo, useState } from 'react';
import { ICONES_PROGRES } from '../data/progressAssets';
import { UNITE_PAR_ID } from '../data/programme';
import type { Etat, FauteCarnet, NoteCarnet } from '../types';
import { construireArbreAnalyse } from '../utils/arbreAnalyse';
import { formatCourteAr, nb } from '../utils/dates';
import {
  chargerErrorLog,
  COMPETENCES_ONEC_META,
  erreursActives,
  estimerNotesParUnite,
  EVENT_ERROR_LOG_MAJ,
  marquerReussiteErreur,
  type BarreRadarONEC,
  type ErrorLogEntry,
} from '../utils/errorLog';
import type { EvaluationsParSujet } from '../utils/profil';
import { useStats } from '../utils/stats';
import { BdiLtr } from './BdiLtr';
import CartesDomaines from './progress/CartesDomaines';
import HeroProgression from './progress/HeroProgression';
import PodsMaitrise from './progress/PodsMaitrise';

interface Props {
  etat: Etat;
  carnet: FauteCarnet[];
  evaluationsEntraineur?: EvaluationsParSujet;
  onOuvrirFiche?: () => void;
  onOuvrirReadiness?: () => void;
  onOuvrirEntraineur?: () => void;
  onLancerActionRadarONEC?: (actionCible: BarreRadarONEC['actionCible']) => void;
  onDemarrerRevision: (lessonIds: string[]) => void;
  onAllerExercices: (uniteId?: string) => void;
  onAllerUniteMasari?: (uniteId: string) => void;
  onOuvrirDiagnostic: () => void;
  onOuvrirLecon: (lessonId: string) => void;
  onBasculerFavori: (lessonId: string) => void;
  onSupprimerNote: (id: string) => void;
  onEffacerCarnet: () => void;
  onExporterCarnet: () => void;
  noteExportCarnet?: string | null;
}

export default function ArbreAnalyse({
  etat,
  carnet,
  evaluationsEntraineur,
  onOuvrirFiche,
  onOuvrirReadiness,
  onOuvrirEntraineur,
  onLancerActionRadarONEC,
  onDemarrerRevision,
  onAllerExercices,
  onAllerUniteMasari,
  onOuvrirDiagnostic,
  onOuvrirLecon,
  onSupprimerNote,
  onEffacerCarnet,
  onExporterCarnet,
  noteExportCarnet,
}: Props) {
  const stats = useStats();
  const arbre = useMemo(
    () => construireArbreAnalyse(etat, stats, evaluationsEntraineur),
    [etat, stats, evaluationsEntraineur],
  );

  const [errorLog, setErrorLog] = useState<ErrorLogEntry[]>(() => chargerErrorLog());
  const [erreurReessaiId, setErreurReessaiId] = useState<string | null>(null);
  const [choixReessaiIdx, setChoixReessaiIdx] = useState<number | null>(null);

  useEffect(() => {
    const maj = () => setErrorLog(chargerErrorLog());
    window.addEventListener(EVENT_ERROR_LOG_MAJ, maj);
    window.addEventListener('storage', maj);
    return () => {
      window.removeEventListener(EVENT_ERROR_LOG_MAJ, maj);
      window.removeEventListener('storage', maj);
    };
  }, []);

  const erreursBoucle = useMemo(() => erreursActives(errorLog), [errorLog]);
  const estimationUnites = useMemo(
    () => estimerNotesParUnite(etat, errorLog),
    [etat, errorLog],
  );

  const [detailCarnet, setDetailCarnet] = useState(() => erreursActives(chargerErrorLog()).length > 0);
  const [confirmeCarnet, setConfirmeCarnet] = useState(false);

  const fautes = useMemo(
    () => [...carnet].sort((a, b) => (a.ts < b.ts ? 1 : -1)),
    [carnet],
  );
  const notes = useMemo(
    () => [...etat.notes].sort((a, b) => (a.ts < b.ts ? 1 : -1)),
    [etat.notes],
  );

  function lancerActionRecommandee(): void {
    const act = arbre.priorites.actionRecommandee;
    if (act.type === 'revision' && act.lessonIds?.length) {
      onDemarrerRevision(act.lessonIds);
    } else if (act.type === 'exercices') {
      onAllerExercices(act.uniteId);
    } else {
      onOuvrirDiagnostic();
    }
  }

  function ouvrirUnite(uniteId: string): void {
    if (onAllerUniteMasari) {
      onAllerUniteMasari(uniteId);
      return;
    }
    const u = UNITE_PAR_ID[uniteId];
    if (!u) return;
    const ids = [...(u.prerequis ?? []), ...u.lessonIds];
    const cible =
      ids.find((id) => etat.progression[id]?.statut === 'en_cours') ??
      ids.find((id) => etat.progression[id]?.statut !== 'terminee') ??
      ids[0];
    if (cible) onOuvrirLecon(cible);
  }

  function validerReessaiErreur(err: ErrorLogEntry): void {
    const maj = marquerReussiteErreur(err.id, { immediat: true });
    setErrorLog(maj);
    setErreurReessaiId(null);
    setChoixReessaiIdx(null);
  }

  const totalErreursVisibles = erreursBoucle.length + fautes.length;

  return (
    <div className="space-y-5" data-testid="arbre-analyse-dashboard">
      {/* ═══ 1. بطاقة بطل المستكشف الحيّة ═══ */}
      <HeroProgression racine={arbre.racine} onOuvrirFiche={onOuvrirFiche} />

      {/* ═══ 2. بطاقة الخطوة القادمة + التقدير الواقعي /20 للوحدات + دفتر الأخطاء التفاعلي ═══ */}
      <section
        className="progress-spotlight-card progress-enter p-5"
        style={{ '--progress-stagger': 1 } as React.CSSProperties}
        aria-label="خطوتك القادمة وسجلّ الأخطاء"
        data-testid="progress-next-step-card"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <img
              src={ICONES_PROGRES.compass}
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              decoding="async"
              className="mt-0.5 h-10 w-10 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold text-forest">خطوتك الأعلى أثرًا الآن</p>
              <h3 className="font-naskh mt-0.5 text-base font-black text-ink sm:text-lg">
                {arbre.priorites.actionRecommandee.titre}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {arbre.priorites.actionRecommandee.detail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={lancerActionRecommandee}
            data-testid="btn-progress-next-step"
            className="progress-cta-emerald inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-5 text-sm font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 sm:w-auto"
          >
            <span className="progress-cta-shine" aria-hidden="true" />
            <span className="relative z-10">نفّذ الخطوة ←</span>
          </button>
        </div>

        {/* التقدير الواقعي /20 حسب الوحدة: وحدتك الأقوى + أولويتك قبل الفرض */}
        <div
          className="mt-4 grid gap-2.5 sm:grid-cols-2"
          data-testid="unit-estimate-20-strip"
        >
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-forest/20 bg-sage-soft/55 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-forest">وحدتك الأقوى</p>
              <p className="mt-0.5 truncate text-xs font-bold text-ink">
                الوحدة {nb(estimationUnites.plusForte.numero)} · {estimationUnites.plusForte.titre}
              </p>
            </div>
            <span className="tnum shrink-0 rounded-xl border border-forest/25 bg-paper px-2.5 py-1 text-xs font-black text-forest">
              <BdiLtr>{`${estimationUnites.plusForte.noteSur20.toFixed(1)} / 20`}</BdiLtr>
            </span>
          </div>

          <button
            type="button"
            data-testid="btn-priority-unit-jump"
            onClick={() => ouvrirUnite(estimationUnites.priorite.uniteId)}
            className="flex items-center justify-between gap-2 rounded-2xl border border-honey-line bg-honey-soft/55 px-3.5 py-2.5 text-right transition hover:border-amber-500/70 active:scale-[0.99]"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-honey-ink">
                أولويتك قبل الفرض · افتحها ←
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-ink">
                الوحدة {nb(estimationUnites.priorite.numero)} · {estimationUnites.priorite.titre}
              </p>
            </div>
            <span className="tnum shrink-0 rounded-xl border border-honey-line bg-paper px-2.5 py-1 text-xs font-black text-honey-ink">
              <BdiLtr>{`${estimationUnites.priorite.noteSur20.toFixed(1)} / 20`}</BdiLtr>
            </span>
          </button>
        </div>

        {/* شريط دفتر الأخطاء القابل لإعادة المحاولة + الملاحظات */}
        <div className="mt-4 border-t border-line/70 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="tnum text-xs font-bold text-ink-soft">
              سجلّ الأخطاء المنهجية ({nb(totalErreursVisibles)}) · ملاحظاتي ({nb(notes.length)})
            </p>
            <div className="flex items-center gap-2">
              {arbre.priorites.actionRecommandee.type !== 'diagnostic' && (
                <button
                  type="button"
                  onClick={onOuvrirDiagnostic}
                  className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-forest transition-colors hover:bg-sage-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  اختبار التموضع
                </button>
              )}
              <button
                type="button"
                data-testid="btn-toggle-error-notebook"
                onClick={() => setDetailCarnet((v) => !v)}
                aria-expanded={detailCarnet}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-ink-soft transition-colors hover:border-forest hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                <span>{detailCarnet ? 'إخفاء السجلّ' : 'سجلّ الأخطاء والملاحظات'}</span>
                <span
                  className="progress-chevron"
                  data-open={detailCarnet ? 'true' : 'false'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="progress-accordion-grid" data-open={detailCarnet ? 'true' : 'false'}>
            <div className="progress-accordion-inner">
              <div className="mt-3 space-y-3">
                {/* دفتر الأخطاء التفاعلي (errorLog المشترك) مع زر «أعد المحاولة الآن» */}
                <div
                  data-testid="actionable-error-notebook"
                  className="rounded-2xl border border-line bg-paper p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-ink">
                      سجلّ الأخطاء المنهجية (تُزال فور إتقانها)
                    </p>
                    {fautes.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onExporterCarnet}
                          className="btn-mini min-h-[36px] text-xs"
                        >
                          تصدير
                        </button>
                        {!confirmeCarnet ? (
                          <button
                            type="button"
                            onClick={() => setConfirmeCarnet(true)}
                            className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-clay hover:bg-clay-soft/40"
                          >
                            مسح
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmeCarnet(false);
                              onEffacerCarnet();
                            }}
                            className="min-h-[36px] rounded-xl bg-clay px-3 text-xs font-bold text-paper"
                          >
                            تأكيد المسح
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {noteExportCarnet && (
                    <p
                      role="status"
                      className="mt-2 rounded-xl border border-forest bg-sage px-3 py-2 text-xs font-bold text-forest-deep"
                    >
                      {noteExportCarnet}
                    </p>
                  )}

                  {erreursBoucle.length === 0 && fautes.length === 0 ? (
                    <p className="mt-2 text-xs text-mute">
                      لا أخطاء نشطة حاليًا — كل خطأ تقع فيه في الباك أو الوحدات أو المنهجية يُحفظ هنا لتصحيحه وإزالته.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2.5">
                      {erreursBoucle.map((err) => {
                        const ouvert = erreurReessaiId === err.id;
                        const aQuestion = Boolean(err.questionReessai && err.choixReessai);
                        return (
                          <li
                            key={err.id}
                            data-testid={`error-notebook-item-${err.id}`}
                            className="rounded-xl border border-rose-500/30 bg-cream/70 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="rounded-md bg-rose-500/12 px-2 py-0.5 text-[10.5px] font-black text-rose-700 dark:text-rose-300">
                                {COMPETENCES_ONEC_META[err.competence].titre}
                              </span>
                              {UNITE_PAR_ID[err.uniteId] && (
                                <span className="text-[10.5px] font-bold text-mute">
                                  الوحدة {nb(UNITE_PAR_ID[err.uniteId].numero)} · {UNITE_PAR_ID[err.uniteId].titre}
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-xs font-black text-ink">{err.titre}</p>
                            <p className="mt-1 text-xs leading-relaxed text-ink-soft">{err.detail}</p>

                            {ouvert ? (
                              <div
                                data-testid={`error-retry-box-${err.id}`}
                                className="mt-2.5 space-y-2 border-t border-line/70 pt-2.5"
                              >
                                {err.piege && (
                                  <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11.5px] font-bold leading-relaxed text-ink">
                                    قاعدة التصحيح: {err.piege}
                                  </p>
                                )}

                                {aQuestion && err.choixReessai ? (
                                  <div className="space-y-1.5">
                                    <p className="text-xs font-extrabold text-ink">
                                      {err.questionReessai}
                                    </p>
                                    {err.choixReessai.map((ch, idx) => {
                                      const estBon = idx === err.bonneReponseIndex;
                                      return (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={() => {
                                            setChoixReessaiIdx(idx);
                                            if (estBon) validerReessaiErreur(err);
                                          }}
                                          className={`w-full rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                                            choixReessaiIdx === idx && !estBon
                                              ? 'border-rose-500 bg-rose-500/12 text-rose-700'
                                              : 'border-line bg-paper text-ink hover:border-forest'
                                          }`}
                                        >
                                          {ch}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    data-testid={`btn-confirm-mastered-${err.id}`}
                                    onClick={() => validerReessaiErreur(err)}
                                    className="progress-cta-emerald min-h-[38px] w-full rounded-xl px-3 text-xs font-black"
                                  >
                                    فهمت التصحيح وأتقنت القاعدة — أزِل من السجلّ ✓
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="mt-2.5 flex justify-end">
                                <button
                                  type="button"
                                  data-testid={`btn-retry-error-${err.id}`}
                                  onClick={() => {
                                    setErreurReessaiId(err.id);
                                    setChoixReessaiIdx(null);
                                  }}
                                  className="min-h-[34px] rounded-xl border border-forest/35 bg-sage-soft px-3 text-xs font-black text-forest-deep transition hover:border-forest"
                                >
                                  أعد المحاولة الآن ←
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}

                      {fautes.slice(0, 6).map((f) => (
                        <li
                          key={f.id}
                          className="rounded-xl border border-line bg-cream/60 p-2.5"
                        >
                          <p className="text-[11px] font-bold text-clay">
                            {f.contexte} · اخترت: {f.donne}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink">{f.diagnostic}</p>
                          <p className="mt-1 text-[10px] text-mute">
                            {formatCourteAr(f.ts.slice(0, 10))}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* ملاحظاتي */}
                {notes.length > 0 && (
                  <div className="rounded-2xl border border-line bg-paper p-3.5">
                    <p className="text-xs font-extrabold text-ink">ملاحظاتي المحفوظة</p>
                    <ul className="mt-2 space-y-2">
                      {notes.map((n: NoteCarnet) => (
                        <li
                          key={n.id}
                          className="flex items-start justify-between gap-2 rounded-xl border border-line bg-cream/60 p-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink">
                              {n.texte}
                            </p>
                            {n.ts && (
                              <p className="mt-1 text-[10px] text-mute">
                                {formatCourteAr(n.ts.slice(0, 10))}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSupprimerNote(n.id)}
                            aria-label="حذف الملاحظة"
                            className="min-h-[36px] min-w-[36px] shrink-0 text-xs font-bold text-mute hover:text-clay"
                          >
                            ✕
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 3. كبسولات المهارات الثلاث + رادار ONEC + زخم الأسبوع ═══ */}
      <PodsMaitrise
        arbre={arbre}
        etat={etat}
        errorLog={errorLog}
        onOuvrirReadiness={onOuvrirReadiness}
        onOuvrirEntraineur={onOuvrirEntraineur}
        onLancerActionRadarONEC={onLancerActionRadarONEC}
      />

      {/* ═══ 4. بطاقات المجالات المصوّرة (3 مجالات ← 11 وحدة) ═══ */}
      <CartesDomaines
        domaines={arbre.domaines}
        onOuvrirUnite={ouvrirUnite}
        onAllerExercices={onAllerExercices}
        onDemarrerRevision={onDemarrerRevision}
      />
    </div>
  );
}
