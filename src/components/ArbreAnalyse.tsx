// لوحة «رحلة المستكشف نحو 20/20» داخل شاشة «مستواي» — صفر SVG بالكامل.
// تضمّ 4 أقسام متدرّجة بصريًا:
//   1. بطاقة بطل المستكشف الحيّة (HeroProgression)
//   2. بطاقة الخطوة القادمة المتوهّجة + سجلّ الأخطاء والملاحظات المطوي بهدوء
//   3. 3 كبسولات مهارات زجاجية + زخم الأسبوع (PodsMaitrise)
//   4. 3 بطاقات مجالات مصوّرة بأكورديون سلس (CartesDomaines)

import { useEffect, useMemo, useState } from 'react';
import { Target } from 'lucide-react';
import { UNITE_PAR_ID } from '../data/programme';
import type { Etat, FauteCarnet, NoteCarnet } from '../types';
import { construireArbreAnalyse } from '../utils/arbreAnalyse';
import { EVENT_BAC_EPISODES_MAJ } from '../utils/bacEpisodes';
import { formatCourteAr, nb } from '../utils/dates';
import {
  chargerErrorLog,
  COMPETENCES_ONEC_META,
  erreursActives,
  EVENT_ERROR_LOG_MAJ,
  marquerReussiteErreur,
  type BarreRadarONEC,
  type ErrorLogEntry,
} from '../utils/errorLog';
import { assemblerEtatEleve, type EtatEleve } from '../utils/etatEleve';
import {
  ciblerReparationErreur,
  recommandationPrioritaireDirecte,
  type CibleBoussole,
  type RecommandationBoussole,
} from '../utils/invitationMoustakchif';
import { EVENT_METHODO_V3_MAJ } from '../utils/methodoStore';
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
  etatEleve?: EtatEleve;
  prioriteDirecte?: RecommandationBoussole;
  onLancerCibleBoussole?: (cible: CibleBoussole) => void;
}

export default function ArbreAnalyse({
  etat,
  carnet,
  evaluationsEntraineur,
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
  etatEleve: etatEleveProp,
  prioriteDirecte: prioriteDirecteProp,
  onLancerCibleBoussole,
}: Props) {
  const stats = useStats();
  const [errorLog, setErrorLog] = useState<ErrorLogEntry[]>(() => chargerErrorLog());
  const [revStores, setRevStores] = useState(0);
  const [erreurReessaiId, setErreurReessaiId] = useState<string | null>(null);
  const [choixReessaiIdx, setChoixReessaiIdx] = useState<number | null>(null);

  useEffect(() => {
    const majErreurs = () => {
      setErrorLog(chargerErrorLog());
      setRevStores((v) => v + 1);
    };
    const majStores = () => setRevStores((v) => v + 1);
    window.addEventListener(EVENT_ERROR_LOG_MAJ, majErreurs);
    window.addEventListener(EVENT_METHODO_V3_MAJ, majStores);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, majStores);
    window.addEventListener('storage', majErreurs);
    return () => {
      window.removeEventListener(EVENT_ERROR_LOG_MAJ, majErreurs);
      window.removeEventListener(EVENT_METHODO_V3_MAJ, majStores);
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, majStores);
      window.removeEventListener('storage', majErreurs);
    };
  }, []);

  const erreursBoucle = useMemo(() => erreursActives(errorLog), [errorLog]);
  const etatEleve = useMemo(() => {
    void errorLog;
    void revStores;
    return etatEleveProp ?? assemblerEtatEleve(etat);
  }, [etatEleveProp, etat, errorLog, revStores]);
  const arbre = useMemo(() => {
    void revStores;
    return construireArbreAnalyse(etat, stats, evaluationsEntraineur, undefined, etatEleve);
  }, [etat, stats, evaluationsEntraineur, etatEleve, revStores]);
  const prioriteDirecte = useMemo(
    () => prioriteDirecteProp ?? recommandationPrioritaireDirecte(etatEleve, etat),
    [prioriteDirecteProp, etatEleve, etat],
  );
  const unitePlusForteMesuree = useMemo(() => {
    const mesurees = etatEleve.diagnosticUnites.filter((u) => u.mesureReelle && u.scoreReelPct !== null);
    if (mesurees.length === 0) return null;
    return [...mesurees].sort(
      (a, b) => (b.scoreReelPct ?? 0) - (a.scoreReelPct ?? 0) || b.leconsTerminees - a.leconsTerminees,
    )[0];
  }, [etatEleve.diagnosticUnites]);
  const unitePrioritaireDiag = etatEleve.unitePrioritaire;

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
    if (onLancerCibleBoussole) {
      onLancerCibleBoussole(prioriteDirecte.cible);
      return;
    }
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
      <HeroProgression
        racine={arbre.racine}
        etatEleve={etatEleve}
      />

      {/* ═══ 2. بطاقة الخطوة القادمة + التقدير الواقعي /20 للوحدات + دفتر الأخطاء التفاعلي ═══ */}
      <section
        className="progress-spotlight-card progress-enter p-5"
        style={{ '--progress-stagger': 1 } as React.CSSProperties}
        aria-label="خطوتك القادمة وسجلّ الأخطاء"
        data-testid="progress-next-step-card"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
              aria-hidden="true"
            >
              <Target className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-[var(--studio-emerald)]">أولوية بوصلة التوجيه الآن</p>
              <h3 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)] sm:text-lg">
                {prioriteDirecte.titre}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                {prioriteDirecte.corps}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={lancerActionRecommandee}
            data-testid="btn-fix-weakness-now"
            className="progress-cta-emerald inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-5 text-sm font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 sm:w-auto"
          >
            <span className="progress-cta-shine" aria-hidden="true" />
            <span className="relative z-10">أصلح نقطة الضعف الآن ←</span>
          </button>
        </div>

        {/* التشخيص الصادق لكلّ وحدة (دون نسب مخترعة: «لم يبدأ» عند غياب القياس الحقيقي) */}
        <div
          className="mt-4 grid gap-2.5 sm:grid-cols-2"
          data-testid="unit-estimate-20-strip"
        >
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[var(--studio-emerald)]">وحدتك الأقوى</p>
              <p className="mt-0.5 truncate text-xs font-bold text-[var(--studio-ink)]">
                {unitePlusForteMesuree
                  ? `الوحدة ${nb(unitePlusForteMesuree.numero)} · ${unitePlusForteMesuree.titre}`
                  : 'لا قياس حقيقي بعد'}
              </p>
            </div>
            <span
              data-testid="unit-strongest-status"
              className="tnum shrink-0 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2.5 py-1 text-xs font-black text-[var(--studio-emerald)]"
            >
              {unitePlusForteMesuree && unitePlusForteMesuree.noteReelleSur20 !== null ? (
                <BdiLtr>{`${unitePlusForteMesuree.noteReelleSur20.toFixed(1)} / 20`}</BdiLtr>
              ) : (
                'لم يبدأ'
              )}
            </span>
          </div>

          <button
            type="button"
            data-testid="btn-priority-unit-jump"
            onClick={() => ouvrirUnite(unitePrioritaireDiag.uniteId)}
            className="flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3.5 py-2.5 text-right transition hover:border-[var(--studio-emerald)] active:scale-[0.99]"
          >
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
                أولويتك الآن · افتحها ←
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-[var(--studio-ink)]">
                الوحدة {nb(unitePrioritaireDiag.numero)} · {unitePrioritaireDiag.titre}
              </p>
            </div>
            <span
              data-testid="unit-priority-status"
              className="tnum shrink-0 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-surface)] px-2.5 py-1 text-xs font-black text-[var(--studio-emerald)]"
            >
              {unitePrioritaireDiag.mesureReelle && unitePrioritaireDiag.noteReelleSur20 !== null ? (
                <span>
                  {unitePrioritaireDiag.libelleStatut} ·{' '}
                  <BdiLtr>{`${unitePrioritaireDiag.noteReelleSur20.toFixed(1)}/20`}</BdiLtr>
                </span>
              ) : (
                unitePrioritaireDiag.libelleStatut
              )}
            </span>
          </button>
        </div>

        {/* شريط دفتر الأخطاء القابل لإعادة المحاولة + الملاحظات */}
        <div className="mt-4 border-t border-[var(--studio-border)] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="tnum text-xs font-bold text-[var(--studio-ink-muted)]">
              سجلّ الأخطاء المنهجية ({nb(totalErreursVisibles)}) · ملاحظاتي ({nb(notes.length)})
            </p>
            <div className="flex items-center gap-2">
              {arbre.priorites.actionRecommandee.type !== 'diagnostic' && (
                <button
                  type="button"
                  onClick={onOuvrirDiagnostic}
                  className="min-h-[44px] rounded-xl px-2.5 text-xs font-bold text-[var(--studio-emerald)] transition-colors hover:bg-[var(--studio-emerald-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  اختبار التموضع
                </button>
              )}
              <button
                type="button"
                data-testid="btn-toggle-error-notebook"
                onClick={() => setDetailCarnet((v) => !v)}
                aria-expanded={detailCarnet}
                className="studio-btn-quiet min-h-[44px] px-3 text-xs font-extrabold text-[var(--studio-ink-muted)] hover:text-[var(--studio-emerald)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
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
                  className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-[var(--studio-ink)]">
                      سجلّ الأخطاء المنهجية (تُزال فور إتقانها)
                    </p>
                    {fautes.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onExporterCarnet}
                          className="studio-btn-quiet min-h-[44px] px-2.5 text-xs"
                        >
                          تصدير
                        </button>
                        {!confirmeCarnet ? (
                          <button
                            type="button"
                            onClick={() => setConfirmeCarnet(true)}
                            className="min-h-[44px] rounded-xl px-2.5 text-xs font-bold text-[var(--studio-danger-ink)] hover:bg-[var(--studio-danger-bg)]"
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
                            className="min-h-[44px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"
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
                      className="mt-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-xs font-bold text-[var(--studio-success-ink)]"
                    >
                      {noteExportCarnet}
                    </p>
                  )}

                  {erreursBoucle.length === 0 && fautes.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--studio-ink-muted)]">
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
                            className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-surface-muted)] p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="rounded-md bg-[var(--studio-danger-bg)] px-2 py-0.5 text-xs font-black text-[var(--studio-danger-ink)]">
                                {COMPETENCES_ONEC_META[err.competence].titre}
                              </span>
                              {UNITE_PAR_ID[err.uniteId] && (
                                <span className="text-xs font-bold text-[var(--studio-ink-muted)]">
                                  الوحدة {nb(UNITE_PAR_ID[err.uniteId].numero)} · {UNITE_PAR_ID[err.uniteId].titre}
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-xs font-black text-[var(--studio-ink)]">{err.titre}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink-muted)]">{err.detail}</p>

                            {ouvert ? (
                              <div
                                data-testid={`error-retry-box-${err.id}`}
                                className="mt-2.5 space-y-2 border-t border-[var(--studio-border)] pt-2.5"
                              >
                                {err.piege && (
                                  <p className="rounded-lg border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] px-2.5 py-2 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                                    قاعدة التصحيح: {err.piege}
                                  </p>
                                )}

                                {aQuestion && err.choixReessai ? (
                                  <div className="space-y-1.5">
                                    <p className="text-xs font-extrabold text-[var(--studio-ink)]">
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
                                          className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                                            choixReessaiIdx === idx && !estBon
                                              ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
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
                                    data-testid={`btn-remediate-error-${err.id}`}
                                    onClick={() => {
                                      const rep = ciblerReparationErreur(err, etat);
                                      if (onLancerCibleBoussole) {
                                        onLancerCibleBoussole(rep.cible);
                                      } else if (rep.cible.kind === 'lecon') {
                                        onOuvrirLecon(rep.cible.lessonId);
                                      } else if (rep.cible.kind === 'unite') {
                                        onAllerUniteMasari?.(rep.cible.uniteId);
                                      }
                                    }}
                                    className="progress-cta-emerald min-h-[44px] w-full rounded-xl px-3 text-xs font-black"
                                  >
                                    أصلح هذا الخطأ الآن ←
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
                                  className="min-h-[44px] rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] px-3 text-xs font-black text-[var(--studio-success-ink)] transition hover:border-[var(--studio-emerald)]"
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
                          className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5"
                        >
                          <p className="text-xs font-bold text-[var(--studio-danger-ink)]">
                            {f.contexte} · اخترت: {f.donne}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink)]">{f.diagnostic}</p>
                          <p className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                            {formatCourteAr(f.ts.slice(0, 10))}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* ملاحظاتي */}
                {notes.length > 0 && (
                  <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5">
                    <p className="text-xs font-extrabold text-[var(--studio-ink)]">ملاحظاتي المحفوظة</p>
                    <ul className="mt-2 space-y-2">
                      {notes.map((n: NoteCarnet) => (
                        <li
                          key={n.id}
                          className="flex items-start justify-between gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--studio-ink)]">
                              {n.texte}
                            </p>
                            {n.ts && (
                              <p className="mt-1 text-xs text-[var(--studio-ink-muted)]">
                                {formatCourteAr(n.ts.slice(0, 10))}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSupprimerNote(n.id)}
                            aria-label="حذف الملاحظة"
                            className="min-h-[44px] min-w-[44px] shrink-0 text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-danger-ink)]"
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

      {/* ═══ 3. كبسولات الجاهزية ودقّة المنهجية + رادار ONEC + آخر 7 أيام ═══ */}
      <PodsMaitrise
        arbre={arbre}
        etat={etat}
        etatEleve={etatEleve}
        errorLog={errorLog}
        onOuvrirReadiness={onOuvrirReadiness}
        onOuvrirEntraineur={onOuvrirEntraineur}
        onLancerActionRadarONEC={onLancerActionRadarONEC}
      />

      {/* ═══ 4. بطاقات المجالات المصوّرة (3 مجالات ← 11 وحدة) ═══ */}
      <CartesDomaines
        domaines={arbre.domaines}
        diagnosticParUnite={etatEleve.diagnosticParUnite}
        onOuvrirUnite={ouvrirUnite}
        onAllerExercices={onAllerExercices}
        onDemarrerRevision={onDemarrerRevision}
      />
    </div>
  );
}
