// مواضيع البكالوريا الرسمية (30 موضوعًا · 2013→2026) — مدمجة بالكامل مع «منهجية البوصلة»:
//   • ترويسة مضغوطة نظيفة (سطران فقط على الهاتف) لاختيار الدورة والموضوع وفلترة الوثائق المرسومة.
//   • وضعان منظّمان: «الحلّ بمنهجية البوصلة» (سؤال واحد مركّز بـ 4 خطوات) أو «ورقة الموضوع» (تبويبات للتمارين الثلاثة + بوصلة فورية لكل تعليمة).
//   • محاكاة كاملة 4 سا 30 د بوضع الورقة والقلم والتصحيح الذاتي.

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Eye,
  EyeOff,
  LineChart,
  Search,
} from 'lucide-react';
import { DUREE_BAC_MIN } from '../utils/simulation';
import {
  ANNEES_STRUCTUREES,
  LIBELLE_FIDELITE,
  SUJETS_OFFICIELS,
  fideliteDe,
  frequenceUnites,
  frequenceVerbes,
  type SujetOfficiel,
} from '../data/sujetsOfficiels';
import { situationDeUnite, type SituationSynthese } from '../data/syntheses';
import { corrigeDe, type PartieCorrigee } from '../data/sujetsCorriges';
import { aDesFigures, figuresDe, SUJETS_AVEC_FIGURES } from '../data/figuresSujets';
import FigureSujet from './FigureSujet';
import EntraineurSujet from './EntraineurSujet';
import GuideVerbesRapide from './GuideVerbesRapide';
import { estEntrainable, type NiveauMaitrise } from '../utils/entrainement';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import { UNITES } from '../data/programme';
import { nb } from '../utils/dates';
import { accesSujet } from '../utils/accesSujets';
import { SUJETS_AVEC_BRIQUES } from '../data/briques';
import type { Etat } from '../types';

interface Props {
  onOuvrirSynthese: (s: SituationSynthese) => void;
  onOuvrirRecherche: (q: string) => void;
  onFermer: () => void;
  /** يفتح التمرين نفسه في وضع خطوة بخطوة. */
  onOuvrirPasAPas?: (sujetId: string, exercice: number) => void;
  /** تقييمات ومسودّات التلميذ المحفوظة لكل موضوع. */
  maitriseSujets?: Record<string, Record<string, NiveauMaitrise>>;
  brouillonsSujets?: Record<string, Record<string, string>>;
  onEvaluerConsigne?: (sujetId: string, cle: string, niveau: NiveauMaitrise) => void;
  onBrouillonConsigne?: (sujetId: string, cle: string, texte: string) => void;
  /** حالة التلميذ لدعم الدرج المنهجي والوصول. */
  etat?: Etat;
  onPasseOutreSujet?: (sujetId: string) => void;
  onOuvrirBriques?: (sujetId: string) => void;
  /** يفتح المسار الموجّه للموضوع كاملًا. */
  onOuvrirGuide?: (sujetId: string) => void;
  travaillees?: Record<string, number>;
  /** فتح محاكاة 4 سا 30 د بوضع الورقة والقلم مباشرة عند الدخول من التبويب. */
  simulationDirecte?: boolean;
}

const NOMS_EXERCICES = ['التمرين الأول', 'التمرين الثاني', 'التمرين الثالث'];

function titreUnite(id: string): string {
  const u = UNITES.find((x) => x.id === id);
  return u ? `الوحدة ${nb(u.numero)} — ${u.titre}` : id;
}

function Sujet({
  sujet,
  onOuvrirSynthese,
  onOuvrirRecherche,
  onOuvrirPasAPas,
  maitriseSujets,
  brouillonsSujets,
  onEvaluerConsigne,
  onBrouillonConsigne,
  etat,
  onPasseOutreSujet,
  onOuvrirBriques,
  onOuvrirGuide,
  travaillees,
  simulationDirecte,
}: { sujet: SujetOfficiel } & Omit<Props, 'onFermer'>) {
  const peutEntrainer = Boolean(
    estEntrainable(sujet.id) && onEvaluerConsigne && onBrouillonConsigne,
  );
  const [mode, setMode] = useState<'boussole' | 'lecture'>(() =>
    peutEntrainer ? 'boussole' : 'lecture',
  );
  const [lancerSimu, setLancerSimu] = useState(Boolean(simulationDirecte));
  const [exoActif, setExoActif] = useState<number>(sujet.exercices[0]?.numero ?? 1);
  const [consigneBoussoleOuverte, setConsigneBoussoleOuverte] = useState<string | null>(null);
  const [montrerReponses, setMontrerReponses] = useState(false);

  const corrige = corrigeDe(sujet.id);
  const figures = figuresDe(sujet.id);
  const exerciceCorrige = (numero: number) =>
    corrige?.exercices.find((x) => x.numero === numero);
  const partieCorrigee = (numero: number, i: number): PartieCorrigee | undefined =>
    exerciceCorrige(numero)?.parties[i];

  const exerciceCourant =
    sujet.exercices.find((e) => e.numero === exoActif) ?? sujet.exercices[0];
  const figsExerciceCourant = exerciceCourant
    ? figures.filter((f) => f.cle.includes(`-e${exerciceCourant.numero}-`))
    : [];

  return (
    <div className="space-y-3.5">
      {/* شريط وضع العمل الموحّد — نظيف وبلا تكرار */}
      {(peutEntrainer || onOuvrirGuide) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-paper p-2">
          {peutEntrainer ? (
            <div
              className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-cream p-1 sm:max-w-md"
              role="tablist"
              aria-label="طريقة عرض الموضوع"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'boussole'}
                onClick={() => {
                  setLancerSimu(false);
                  setMode('boussole');
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-extrabold transition-colors ${
                  mode === 'boussole'
                    ? 'bg-forest text-paper'
                    : 'text-ink-soft hover:text-forest'
                }`}
              >
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>الحلّ بمنهجية البوصلة</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'lecture'}
                onClick={() => {
                  setLancerSimu(false);
                  setMode('lecture');
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-extrabold transition-colors ${
                  mode === 'lecture'
                    ? 'bg-forest text-paper'
                    : 'text-ink-soft hover:text-forest'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>ورقة الموضوع</span>
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 text-xs font-extrabold text-forest">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ورقة الموضوع كاملة
            </span>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {peutEntrainer && mode === 'lecture' && (
              <button
                type="button"
                onClick={() => {
                  setLancerSimu(true);
                  setMode('boussole');
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-forest/30 bg-sage-soft/50 px-3 text-xs font-extrabold text-forest-deep transition-colors hover:bg-sage-soft"
              >
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>محاكاة 4 سا 30 د</span>
              </button>
            )}
            {onOuvrirGuide && (
              <button
                type="button"
                onClick={() => onOuvrirGuide(sujet.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line bg-cream px-3 text-xs font-extrabold text-forest transition-colors hover:border-forest/50 hover:bg-sage-soft/40"
              >
                <span>الموضوع كاملًا</span>
                {travaillees?.[sujet.id] !== undefined && (
                  <span className="tnum text-[11px] font-bold text-mute">
                    ({nb(travaillees[sujet.id])})
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* الوضع 1: الحلّ التفاعلي بمنهجية البوصلة (سؤال واحد مركّز بـ 4 خطوات) */}
      {mode === 'boussole' && peutEntrainer && onEvaluerConsigne && onBrouillonConsigne ? (
        <EntraineurSujet
          sujet={sujet}
          evaluations={maitriseSujets?.[sujet.id] ?? {}}
          brouillons={brouillonsSujets?.[sujet.id] ?? {}}
          onEvaluer={(cle, niveau) => onEvaluerConsigne(sujet.id, cle, niveau)}
          onBrouillon={(cle, texte) => onBrouillonConsigne(sujet.id, cle, texte)}
          onFermer={() => {
            setMode('lecture');
            setLancerSimu(false);
          }}
          simulationInitiale={lancerSimu}
          acces={etat ? accesSujet(etat, sujet.id) : undefined}
          onPasseOutre={onPasseOutreSujet ? () => onPasseOutreSujet(sujet.id) : undefined}
          onOuvrirBriques={
            onOuvrirBriques && SUJETS_AVEC_BRIQUES.includes(sujet.id)
              ? () => onOuvrirBriques(sujet.id)
              : undefined
          }
          etat={etat}
          masquerBoutonFermer
        />
      ) : (
        /* الوضع 2: ورقة الموضوع المنظّمة (تبويبات التمارين الثلاثة + بوصلة فورية لكل تعليمة) */
        <div className="space-y-3.5">
          {/* سطر تعريفي هادئ + زر عناصر الإجابة */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={figures.length > 0 ? 'font-bold text-forest-deep' : ''}>
                {figures.length > 0
                  ? `${nb(figures.length)} وثائق مرسومة للقراءة المباشرة`
                  : 'هيكل نصّي للتدريب'}
              </span>
              <span aria-hidden="true">·</span>
              <span title={`أمانة النقل: ${LIBELLE_FIDELITE[fideliteDe(sujet)]}`}>
                نقْل:{' '}
                {fideliteDe(sujet) === 'a'
                  ? 'من نصّ الورقة'
                  : fideliteDe(sujet) === 'b'
                    ? 'قراءة بالعين'
                    : 'بالمعنى'}
              </span>
              {sujet.notes && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{sujet.notes}</span>
                </>
              )}
            </p>

            {corrige && (
              <button
                type="button"
                onClick={() => setMontrerReponses((v) => !v)}
                aria-pressed={montrerReponses}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition-colors ${
                  montrerReponses
                    ? 'border-forest bg-sage-soft/70 text-forest-deep'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                }`}
              >
                {montrerReponses ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{montrerReponses ? 'إخفاء عناصر الإجابة' : 'إظهار عناصر الإجابة'}</span>
              </button>
            )}
          </div>

          {/* تبويبات التمارين الثلاثة (بدل سرد 3 تمارين في صفحة لا تنتهي) */}
          <nav
            aria-label="تمارين الموضوع"
            className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-paper p-1.5"
          >
            {sujet.exercices.map((ex) => {
              const actif = exerciceCourant?.numero === ex.numero;
              return (
                <button
                  key={ex.numero}
                  type="button"
                  onClick={() => {
                    setExoActif(ex.numero);
                    setConsigneBoussoleOuverte(null);
                  }}
                  aria-current={actif ? 'true' : undefined}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-center transition-colors ${
                    actif
                      ? 'bg-forest text-paper'
                      : 'text-ink-soft hover:bg-cream hover:text-forest'
                  }`}
                >
                  <span className="text-xs font-extrabold">
                    {NOMS_EXERCICES[ex.numero - 1] ?? `التمرين ${nb(ex.numero)}`}
                  </span>
                  <span
                    className={`tnum text-[11px] font-bold ${
                      actif ? 'text-paper/85' : 'text-mute'
                    }`}
                  >
                    {nb(ex.bareme)} نقاط
                  </span>
                </button>
              );
            })}
          </nav>

          {/* بطاقة التمرين النشط */}
          {exerciceCourant && (
            <section className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-forest">
                    {NOMS_EXERCICES[exerciceCourant.numero - 1]} · {nb(exerciceCourant.bareme)}{' '}
                    نقاط
                  </p>
                  <h2 className="font-naskh mt-1 text-lg font-black leading-snug text-ink">
                    {exerciceCourant.theme}
                  </h2>
                  <p className="mt-0.5 text-xs text-mute">
                    {exerciceCourant.unites.map(titreUnite).join(' · ')}
                  </p>
                </div>
                {onOuvrirPasAPas && (
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onOuvrirPasAPas(sujet.id, exerciceCourant.numero)}
                  >
                    تدريب خطوة بخطوة
                  </button>
                )}
              </div>

              {montrerReponses &&
                exerciceCorrige(exerciceCourant.numero)?.baremeCorrige !== undefined &&
                exerciceCorrige(exerciceCourant.numero)!.baremeCorrige !==
                  exerciceCourant.bareme && (
                  <p className="mt-2 rounded-xl bg-gold-soft/40 px-3 py-1.5 text-xs font-bold text-forest-deep">
                    عدّل التصحيح الرسمي سلّم هذا التمرين إلى{' '}
                    {nb(exerciceCorrige(exerciceCourant.numero)!.baremeCorrige!)} نقاط.
                  </p>
                )}

              {figsExerciceCourant.length > 0 && (
                <div className="mt-4 space-y-2.5 rounded-2xl border border-forest/20 bg-sage-soft/20 p-3">
                  <p className="text-xs font-extrabold text-forest-deep">
                    وثائق التمرين المرسومة ({nb(figsExerciceCourant.length)})
                  </p>
                  {figsExerciceCourant.map((f) => (
                    <FigureSujet key={f.cle} figure={f} masquerLegende={!montrerReponses} />
                  ))}
                </div>
              )}

              <div className="mt-4 space-y-3">
                {exerciceCourant.parties.map((p, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-line bg-paper p-3.5 sm:p-4"
                  >
                    {p.titre && (
                      <p className="text-xs font-extrabold text-forest">{p.titre}</p>
                    )}
                    {p.contexte && (
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                        {p.contexte}
                      </p>
                    )}

                    <ol className="mt-3 space-y-3">
                      {p.consignes.map((c, j) => {
                        const cle = `${exerciceCourant.numero}-${i}-${j}`;
                        const estOuverte = consigneBoussoleOuverte === cle;
                        const guide = estOuverte
                          ? preparerBoussoleConsigne(c.verbe, c.texte)
                          : null;
                        const rep = montrerReponses
                          ? partieCorrigee(exerciceCourant.numero, i)?.reponses.find(
                              (x) => x.consigne === j,
                            )
                          : undefined;

                        return (
                          <li
                            key={j}
                            className="rounded-xl border border-line/80 bg-cream/40 p-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink">
                                <span className="me-2 font-extrabold text-forest">
                                  {nb(j + 1)}. [{c.verbe}]
                                </span>
                                {c.texte}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setConsigneBoussoleOuverte(estOuverte ? null : cle)
                                }
                                aria-expanded={estOuverte}
                                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
                                  estOuverte
                                    ? 'border-forest bg-forest text-paper'
                                    : 'border-forest/30 bg-sage-soft/50 text-forest-deep hover:bg-sage-soft'
                                }`}
                              >
                                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>بوصلة التعليمة</span>
                              </button>
                            </div>

                            {/* بطاقة منهجية البوصلة الفورية للتعليمة */}
                            {guide && (
                              <div className="mt-3 space-y-2.5 rounded-xl border border-forest/30 bg-paper p-3 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-extrabold text-forest-deep">
                                    منهجية البوصلة · {guide.libelleTypeTache}
                                  </span>
                                  <span className="text-[11px] font-bold text-mute">
                                    الفعل: {guide.verbePrincipal}
                                  </span>
                                </div>
                                <p className="leading-relaxed text-ink-soft">
                                  {guide.raisonTypeTache}
                                </p>

                                {guide.alerteCameleon && (
                                  <div className="flex items-start gap-2 rounded-lg border border-honey-line bg-honey-soft/60 p-2.5 text-honey-ink">
                                    <AlertTriangle
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <p className="leading-relaxed font-bold">
                                      {guide.alerteCameleon}
                                    </p>
                                  </div>
                                )}

                                <div>
                                  <p className="font-extrabold text-forest">
                                    خطّتك على ورقة الإجابة:
                                  </p>
                                  <ol className="mt-1 space-y-1 text-ink">
                                    {guide.planFeuilleExamen.map((etapePlan, idxPlan) => (
                                      <li key={idxPlan} className="flex items-start gap-1.5">
                                        <span className="tnum font-black text-forest">
                                          {nb(idxPlan + 1)}.
                                        </span>
                                        <span className="leading-relaxed">{etapePlan}</span>
                                      </li>
                                    ))}
                                  </ol>
                                </div>

                                <div className="grid gap-2 border-t border-line pt-2 sm:grid-cols-2">
                                  {guide.formulesGaranties[0] && (
                                    <p className="leading-relaxed text-forest-deep">
                                      <strong className="font-extrabold">صيغة مضمونة: </strong>
                                      {guide.formulesGaranties[0]}
                                    </p>
                                  )}
                                  {guide.piegesAEviter[0] && (
                                    <p className="leading-relaxed text-clay">
                                      <strong className="font-extrabold">فخّ ممنوع: </strong>
                                      {guide.piegesAEviter[0]}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* عناصر الإجابة عند تفعيلها */}
                            {rep && (
                              <div className="mt-2.5 rounded-xl border border-gold/40 bg-gold-soft/30 px-3 py-2 text-xs leading-relaxed text-forest-deep">
                                <p className="font-extrabold">
                                  عناصر الإجابة
                                  {rep.points === 0
                                    ? ' · ملغى'
                                    : rep.points !== undefined
                                      ? ` · ${nb(rep.points)} ن`
                                      : ''}
                                </p>
                                <ul className="mt-1 list-disc space-y-1 ps-4">
                                  {rep.attendu.map((a, k) => (
                                    <li key={k}>{a}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>

                    {montrerReponses &&
                      partieCorrigee(exerciceCourant.numero, i)?.documents && (
                        <div className="mt-3 rounded-xl bg-cream px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
                          <p className="font-extrabold text-forest-deep">
                            وصف الوثائق (مرجع نصّي)
                          </p>
                          <ul className="mt-1 list-disc space-y-1 ps-4">
                            {partieCorrigee(exerciceCourant.numero, i)!.documents!.map(
                              (d, k) => (
                                <li key={k}>{d}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                  </div>
                ))}
              </div>

              {/* إجراءات مساندة في أسفل التمرين */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                {peutEntrainer && (
                  <button
                    type="button"
                    onClick={() => {
                      setLancerSimu(false);
                      setMode('boussole');
                    }}
                    className="btn btn-primary min-h-[40px] gap-1.5 px-3.5 text-xs font-extrabold"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>حلّ هذا الموضوع بمنهجية البوصلة</span>
                  </button>
                )}
                {situationDeUnite(exerciceCourant.unites[0]) && (
                  <button
                    type="button"
                    onClick={() =>
                      onOuvrirSynthese(situationDeUnite(exerciceCourant.unites[0])!)
                    }
                    className="btn btn-secondary min-h-[40px] px-3 text-xs font-extrabold"
                  >
                    التركيب الحرّ لهذه الوحدة
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onOuvrirRecherche(exerciceCourant.theme.split(/[:—(،]/)[0].trim())
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-bold text-ink-soft hover:border-forest/40 hover:text-forest"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>راجع الدرس</span>
                </button>
              </div>
            </section>
          )}

          {montrerReponses && corrige && (
            <p className="text-[11px] leading-relaxed text-mute">
              ملاحظة: عناصر الإجابة مختصرة ومعاد صياغتها للتدريب الذاتي ({corrige.source}) —
              حاول التحرير أولًا بمنهجية البوصلة ثمّ قارن.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function SujetsOfficiels({
  onOuvrirSynthese,
  onOuvrirRecherche,
  onFermer,
  onOuvrirPasAPas,
  maitriseSujets,
  brouillonsSujets,
  onEvaluerConsigne,
  onBrouillonConsigne,
  etat,
  onPasseOutreSujet,
  onOuvrirBriques,
  onOuvrirGuide,
  travaillees,
  simulationDirecte,
}: Props) {
  const [annee, setAnnee] = useState<number>(ANNEES_STRUCTUREES[0]);
  const [sujetId, setSujetId] = useState<string | null>(null);
  const [filtreFigures, setFiltreFigures] = useState<boolean>(false);

  const anneesAffichees = filtreFigures
    ? ANNEES_STRUCTUREES.filter((a) =>
        SUJETS_OFFICIELS.some((s) => s.annee === a && aDesFigures(s.id)),
      )
    : ANNEES_STRUCTUREES;
  const anneeActive = anneesAffichees.includes(annee) ? annee : anneesAffichees[0];
  const deAnnee = SUJETS_OFFICIELS.filter(
    (s) => s.annee === anneeActive && (!filtreFigures || aDesFigures(s.id)),
  );
  const sujet = deAnnee.find((s) => s.id === sujetId) ?? deAnnee[0];
  const plusieursSessions = new Set(deAnnee.map((s) => s.session)).size > 1;
  const verbes = frequenceVerbes().slice(0, 8);
  const unites = Object.entries(frequenceUnites()).sort((a, b) => b[1] - a[1]);

  return (
    <div dir="rtl" className="flex min-h-dvh flex-col bg-cream">
      {/* ترويسة مضغوطة من سطرين فقط (<= 15% من شاشة الهاتف) */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-3.5 py-2.5 sm:px-4">
        <div className="mx-auto max-w-3xl space-y-2">
          {/* السطر 1: رجوع + العنوان + فلتر الوثائق المرسومة */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onFermer}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink-soft transition-colors hover:bg-sage-soft hover:text-forest"
              aria-label="رجوع"
            >
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="font-naskh truncate text-base font-black leading-tight text-ink sm:text-lg">
                مواضيع البكالوريا
              </h1>
              <p className="truncate text-[11px] font-bold text-mute">
                بمنهجية البوصلة · {nb(Math.floor(DUREE_BAC_MIN / 60))} سا{' '}
                {nb(DUREE_BAC_MIN % 60)} د · {nb(SUJETS_OFFICIELS.length)} موضوعًا
              </p>
            </div>
            <GuideVerbesRapide compact />
            <button
              type="button"
              onClick={() => {
                setFiltreFigures((v) => !v);
                setSujetId(null);
              }}
              aria-pressed={filtreFigures}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
                filtreFigures
                  ? 'border-forest bg-forest text-paper'
                  : 'border-forest/30 bg-sage-soft/50 text-forest-deep hover:bg-sage-soft'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بوثائق ({nb(SUJETS_AVEC_FIGURES.length)})</span>
            </button>
          </div>

          {/* السطر 2: اختيار السنة بقائمة نظيفة + الموضوع 1 / الموضوع 2 */}
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="select-annee-bac">
              اختر دورة البكالوريا
            </label>
            <select
              id="select-annee-bac"
              aria-label="اختر دورة البكالوريا"
              value={anneeActive}
              onChange={(e) => {
                setAnnee(Number(e.target.value));
                setSujetId(null);
              }}
              className="tnum h-9 shrink-0 rounded-xl border border-line bg-cream px-2.5 text-xs font-extrabold text-ink focus:border-forest focus:outline-none"
            >
              {anneesAffichees.map((a) => {
                const aFig = SUJETS_OFFICIELS.some(
                  (s) => s.annee === a && aDesFigures(s.id),
                );
                return (
                  <option key={a} value={a}>
                    دورة {nb(a)}
                    {aFig ? ' · وثائق' : ''}
                  </option>
                );
              })}
            </select>

            <div
              className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-xl border border-line bg-cream p-0.5"
              role="group"
              aria-label="اختيار الموضوع"
            >
              {deAnnee.map((s) => {
                const estActif = sujet?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSujetId(s.id)}
                    aria-pressed={estActif}
                    className={`min-h-[32px] truncate rounded-lg px-2 text-xs font-extrabold transition-colors ${
                      estActif
                        ? 'bg-paper text-forest shadow-xs'
                        : 'text-ink-soft hover:text-forest'
                    }`}
                  >
                    الموضوع {s.numero === 1 ? '1' : '2'}
                    {plusieursSessions ? ` · ${s.session}` : ''}
                    {aDesFigures(s.id) && (
                      <span className="hidden sm:inline"> · وثائق</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-3.5 pb-16 pt-3.5 sm:px-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {sujet ? (
            <Sujet
              key={sujet.id}
              sujet={sujet}
              onOuvrirSynthese={onOuvrirSynthese}
              onOuvrirRecherche={onOuvrirRecherche}
              onOuvrirPasAPas={onOuvrirPasAPas}
              maitriseSujets={maitriseSujets}
              brouillonsSujets={brouillonsSujets}
              onEvaluerConsigne={onEvaluerConsigne}
              onBrouillonConsigne={onBrouillonConsigne}
              etat={etat}
              onPasseOutreSujet={onPasseOutreSujet}
              onOuvrirBriques={onOuvrirBriques}
              onOuvrirGuide={onOuvrirGuide}
              travaillees={travaillees}
              simulationDirecte={simulationDirecte}
            />
          ) : (
            <p className="text-sm text-mute">لا موضوع مطابق لهذا الفلتر.</p>
          )}

          {/* إحصائيات ما يتكرّر في الباك — مطوية بهدوء في الأسفل بلا تشتيت */}
          <details className="card group p-4">
            <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 text-xs font-extrabold text-ink-soft">
              <span>
                إحصائيات ما يتكرّر في {nb(SUJETS_OFFICIELS.length)} موضوع بكالوريا ({nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–{nb(ANNEES_STRUCTUREES[0])})
              </span>
              <ChevronDown
                className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="mt-3 space-y-3 border-t border-line pt-3">
              <div>
                <p className="text-xs font-extrabold text-ink">الأفعال الإجرائية الأكثر طلبًا</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft tnum">
                  {verbes.map((v) => `${v.verbe} (×${nb(v.n)})`).join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold text-ink">الوحدات الأكثر حضورًا</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft tnum">
                  {unites
                    .map(([u, n]) => `${titreUnite(u).split(' — ')[0]} (×${nb(n)})`)
                    .join(' · ')}
                </p>
              </div>
              <p className="text-[11px] leading-relaxed text-mute">
                للتوجيه لا للتنبّؤ — البرنامج والسلّم تطوّرا عبر الدورات (سلّم 5 · 7 · 8 مُعتمد منذ 2017).
              </p>
            </div>
          </details>
        </div>
      </main>
    </div>
  );
}
