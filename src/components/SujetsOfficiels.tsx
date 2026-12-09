// مواضيع البكالوريا الرسمية (30 موضوعًا · 2013→2026) — مدمجة بالكامل مع «منهجية البوصلة»:
//   • ترويسة واحدة مضغوطة (سطر واحد فقط على الهاتف) + نافذة اختيار نظيفة للدورة والموضوع
//   • وضعان واضحان بلا تشتيت: «تدريب البوصلة» و«ورقة الموضوع»، مع زر «محاكاة 4 سا 30 د» في موضع ثابت دائمًا
//   • حفظ تلقائي للدورة والموضوع والوضع داخل sessionStorage عند التنقّل والعودة

import { useEffect, useState } from 'react';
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
  Lock,
  Search,
  X,
} from 'lucide-react';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutLancerSimulation4h30,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { DUREE_BAC_MIN } from '../utils/simulation';
import {
  ANNEES_STRUCTUREES,
  SUJETS_OFFICIELS,
  frequenceUnites,
  frequenceVerbes,
  type SujetOfficiel,
} from '../data/sujetsOfficiels';
import { situationDeUnite, type SituationSynthese } from '../data/syntheses';
import { corrigeDe, type PartieCorrigee } from '../data/sujetsCorriges';
import { aDesFigures, figuresDe, SUJETS_AVEC_FIGURES } from '../data/figuresSujets';
import FigureSujet from './FigureSujet';
import EntraineurSujet from './EntraineurSujet';
import { ScientificText } from './BdiLtr';
import { estEntrainable, type NiveauMaitrise } from '../utils/entrainement';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import { UNITES } from '../data/programme';
import { nb } from '../utils/dates';
import { accesSujet } from '../utils/accesSujets';
import { SUJETS_AVEC_BRIQUES } from '../data/briques';
import type { Etat } from '../types';
import {
  ConsigneCliquableXRay,
  XRayConsigneSheet,
  useXRayConsigneSheet,
} from './methodologie/XRayConsigneSheet';

const CLE_NAV_SESSION = 'kunz_sujets_nav_v1';

interface EtatNavSujets {
  annee: number;
  sujetId: string | null;
  filtreFigures: boolean;
  mode: 'boussole' | 'lecture';
  exoActif: number;
}

function lireNavSession(): Partial<EtatNavSujets> {
  try {
    const brut = sessionStorage.getItem(CLE_NAV_SESSION);
    if (!brut) return {};
    const parsed = JSON.parse(brut) as Partial<EtatNavSujets>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sauverNavSession(nav: EtatNavSujets) {
  try {
    sessionStorage.setItem(CLE_NAV_SESSION, JSON.stringify(nav));
  } catch {
    // التخزين المؤقت غير متاح
  }
}

interface Props {
  onOuvrirSynthese: (s: SituationSynthese) => void;
  onOuvrirRecherche: (q: string) => void;
  onFermer: () => void;
  onOuvrirPasAPas?: (sujetId: string, exercice: number) => void;
  maitriseSujets?: Record<string, Record<string, NiveauMaitrise>>;
  brouillonsSujets?: Record<string, Record<string, string>>;
  onEvaluerConsigne?: (sujetId: string, cle: string, niveau: NiveauMaitrise) => void;
  onBrouillonConsigne?: (sujetId: string, cle: string, texte: string) => void;
  etat?: Etat;
  onPasseOutreSujet?: (sujetId: string) => void;
  onOuvrirBriques?: (sujetId: string) => void;
  onOuvrirGuide?: (sujetId: string) => void;
  travaillees?: Record<string, number>;
  simulationDirecte?: boolean;
}

const NOMS_EXERCICES = ['التمرين الأول', 'التمرين الثاني', 'التمرين الثالث'];

function titreUnite(id: string): string {
  const u = UNITES.find((x) => x.id === id);
  return u ? `الوحدة ${nb(u.numero)} — ${u.titre}` : id;
}

function Sujet({
  sujet,
  mode,
  onChangerMode,
  exoActif,
  onChangerExo,
  onOuvrirSynthese,
  onOuvrirRecherche,
  maitriseSujets,
  brouillonsSujets,
  onEvaluerConsigne,
  onBrouillonConsigne,
  etat,
  onPasseOutreSujet,
  onOuvrirBriques,
  onOuvrirGuide,
  simulationDirecte,
}: {
  sujet: SujetOfficiel;
  mode: 'boussole' | 'lecture';
  onChangerMode: (m: 'boussole' | 'lecture') => void;
  exoActif: number;
  onChangerExo: (n: number) => void;
} & Omit<Props, 'onFermer' | 'onOuvrirPasAPas' | 'travaillees'>) {
  const peutEntrainer = Boolean(
    estEntrainable(sujet.id) && onEvaluerConsigne && onBrouillonConsigne,
  );
  const modeEffectif = peutEntrainer ? mode : 'lecture';
  const [lancerSimu, setLancerSimu] = useState(Boolean(simulationDirecte));
  const [consigneBoussoleOuverte, setConsigneBoussoleOuverte] = useState<string | null>(null);
  const [montrerReponses, setMontrerReponses] = useState(false);
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();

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
      {/* شريط وضع العمل الموحّد — وضعان واضحان + زر المحاكاة في موضع ثابت دائمًا */}
      {peutEntrainer && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-paper p-2">
          <div
            className="grid min-w-[14rem] flex-1 grid-cols-2 gap-1 rounded-xl bg-cream p-1"
            role="tablist"
            aria-label="طريقة عرض الموضوع"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modeEffectif === 'boussole' && !lancerSimu}
              onClick={() => {
                setLancerSimu(false);
                onChangerMode('boussole');
              }}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                modeEffectif === 'boussole' && !lancerSimu
                  ? 'bg-forest text-paper'
                  : 'text-ink-soft hover:text-forest'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>تدريب البوصلة</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modeEffectif === 'lecture' && !lancerSimu}
              onClick={() => {
                setLancerSimu(false);
                onChangerMode('lecture');
              }}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                modeEffectif === 'lecture' && !lancerSimu
                  ? 'bg-forest text-paper'
                  : 'text-ink-soft hover:text-forest'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ورقة الموضوع</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!peutLancerSimulation4h30(estPassBacActif())) {
                demanderPassBac('simulation');
                return;
              }
              setLancerSimu(true);
              onChangerMode('boussole');
            }}
            aria-pressed={lancerSimu}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold whitespace-nowrap transition-colors ${
              lancerSimu
                ? 'border-forest bg-forest text-paper'
                : 'border-forest/30 bg-sage-soft/50 text-forest-deep hover:bg-sage-soft'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              محاكاة {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د
            </span>
          </button>
        </div>
      )}

      {/* الوضع 1: الحلّ التفاعلي بمنهجية البوصلة */}
      {modeEffectif === 'boussole' && peutEntrainer && onEvaluerConsigne && onBrouillonConsigne ? (
        <EntraineurSujet
          sujet={sujet}
          evaluations={maitriseSujets?.[sujet.id] ?? {}}
          brouillons={brouillonsSujets?.[sujet.id] ?? {}}
          onEvaluer={(cle, niveau) => onEvaluerConsigne(sujet.id, cle, niveau)}
          onBrouillon={(cle, texte) => onBrouillonConsigne(sujet.id, cle, texte)}
          onFermer={() => {
            onChangerMode('lecture');
            setLancerSimu(false);
          }}
          simulationInitiale={lancerSimu}
          onQuitterSimulation={() => setLancerSimu(false)}
          acces={etat ? accesSujet(etat, sujet.id) : undefined}
          onPasseOutre={onPasseOutreSujet ? () => onPasseOutreSujet(sujet.id) : undefined}
          onOuvrirBriques={
            onOuvrirBriques && SUJETS_AVEC_BRIQUES.includes(sujet.id)
              ? () => onOuvrirBriques(sujet.id)
              : undefined
          }
          etat={etat}
          masquerBoutonFermer
          masquerBoutonSimu
        />
      ) : (
        /* الوضع 2: ورقة الموضوع المنظّمة (تبويبات التمارين الثلاثة + بوصلة فورية لكل تعليمة) */
        <div className="space-y-3.5">
          {/* سطر تعريفي نظيف + مدّة الامتحان الرسمية + زر الموضوع كاملًا / عناصر الإجابة */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
            <span className={figures.length > 0 ? 'font-bold text-forest-deep' : ''}>
              {figures.length > 0
                ? `${nb(figures.length)} وثائق مرسومة للقراءة المباشرة`
                : 'موضوع نصّي منظّم للتدريب'}{' '}
              · <span className="tnum">المدّة: {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د</span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {onOuvrirGuide && (
                <button
                  type="button"
                  onClick={() => onOuvrirGuide(sujet.id)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-forest/30 bg-sage-soft/50 px-3 text-xs font-extrabold text-forest-deep transition-colors hover:bg-sage-soft"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الموضوع كاملًا</span>
                </button>
              )}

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
          </div>

          {/* تبويبات التمارين الثلاثة */}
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
                    onChangerExo(ex.numero);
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
              <div>
                <p className="text-xs font-extrabold text-forest">
                  {NOMS_EXERCICES[exerciceCourant.numero - 1]} · {nb(exerciceCourant.bareme)} نقاط
                </p>
                <h2 className="font-naskh mt-1 text-lg font-black leading-snug text-ink">
                  <ScientificText text={exerciceCourant.theme} />
                </h2>
                <p className="mt-0.5 text-xs text-mute">
                  {exerciceCourant.unites.map(titreUnite).join(' · ')}
                </p>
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
                    <FigureSujet key={f.cle} figure={f} />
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
                        <ScientificText text={p.contexte} />
                      </p>
                    )}

                    <ol className="mt-3 space-y-3">
                      {p.consignes.map((c, j) => {
                        const cle = `${exerciceCourant.numero}-${i}-${j}`;
                        const estOuverte = consigneBoussoleOuverte === cle;
                        const guide = preparerBoussoleConsigne(c.verbe, c.texte);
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
                                  {nb(j + 1)}. [{guide.verbesBadges.join(' + ')}]
                                </span>
                                <ConsigneCliquableXRay
                                  texte={c.texte}
                                  verbeFallback={guide.verbePrincipal}
                                  onOuvrirXRay={ouvrirXRay}
                                />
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

                            {estOuverte && (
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
                                    <p className="font-bold leading-relaxed">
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
                                    <li key={k}>
                                      <ScientificText text={a} />
                                    </li>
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
                                <li key={k}>
                                  <ScientificText text={d} />
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                {peutEntrainer && (
                  <button
                    type="button"
                    onClick={() => {
                      setLancerSimu(false);
                      onChangerMode('boussole');
                    }}
                    className="btn btn-primary min-h-[40px] gap-1.5 px-3.5 text-xs font-extrabold"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تدرّب بمنهجية البوصلة</span>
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
        </div>
      )}
      <XRayConsigneSheet selection={selectionXRay} onFermer={fermerXRay} />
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
  // الإبقاء على خصائص الواجهة متوافقة
  void onOuvrirPasAPas;
  void travaillees;

  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const initialNav = lireNavSession();
  const [annee, setAnnee] = useState<number>(() => {
    const cand =
      typeof initialNav.annee === 'number' && ANNEES_STRUCTUREES.includes(initialNav.annee)
        ? initialNav.annee
        : ANNEES_STRUCTUREES[0];
    if (!estPassBacActif() && cand !== 2026) return 2026;
    return cand;
  });
  const [sujetId, setSujetId] = useState<string | null>(() => {
    if (!estPassBacActif() && initialNav.sujetId && !peutOuvrirSujetBac(initialNav.sujetId, false)) {
      return '2026-1';
    }
    return initialNav.sujetId ?? null;
  });
  const [filtreFigures, setFiltreFigures] = useState<boolean>(
    Boolean(initialNav.filtreFigures),
  );
  const [mode, setMode] = useState<'boussole' | 'lecture'>(
    initialNav.mode === 'lecture' ? 'lecture' : 'boussole',
  );
  const [exoActif, setExoActif] = useState<number>(
    typeof initialNav.exoActif === 'number' ? initialNav.exoActif : 1,
  );
  const [selecteurOuvert, setSelecteurOuvert] = useState<boolean>(false);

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

  useEffect(() => {
    sauverNavSession({
      annee: anneeActive,
      sujetId: sujet?.id ?? null,
      filtreFigures,
      mode,
      exoActif,
    });
  }, [anneeActive, sujet?.id, filtreFigures, mode, exoActif]);

  return (
    <div dir="rtl" className="flex min-h-dvh flex-col bg-cream">
      {/* ترويسة واحدة مضغوطة (سطر واحد فقط على الهاتف) */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-3 py-2 sm:px-4">
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <button
            type="button"
            onClick={onFermer}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-ink-soft transition-colors hover:bg-sage-soft hover:text-forest"
            aria-label="رجوع"
          >
            <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          {/* زر اختيار الدورة والموضوع (يفتح نافذة اختيار نظيفة) */}
          <button
            type="button"
            onClick={() => setSelecteurOuvert(true)}
            aria-expanded={selecteurOuvert}
            aria-label="تغيير دورة البكالوريا والموضوع"
            className="flex h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-line bg-cream px-3 text-xs font-extrabold text-ink transition-colors hover:border-forest/50"
          >
            <span className="truncate tnum">
              دورة {nb(anneeActive)} · الموضوع {sujet ? nb(sujet.numero) : '1'}
              {sujet && plusieursSessions ? ` (${sujet.session})` : ''}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          </button>

          {/* فلتر سريع للمواضيع المزوّدة بوثائق مرسومة */}
          <button
            type="button"
            onClick={() => {
              setFiltreFigures((v) => !v);
              setSujetId(null);
            }}
            aria-pressed={filtreFigures}
            className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-extrabold whitespace-nowrap transition-colors ${
              filtreFigures
                ? 'border-forest bg-forest text-paper'
                : 'border-forest/30 bg-sage-soft/50 text-forest-deep hover:bg-sage-soft'
            }`}
          >
            <LineChart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>بوثائق ({nb(SUJETS_AVEC_FIGURES.length)})</span>
          </button>
        </div>
      </header>

      {/* نافذة اختيار الدورة والموضوع */}
      {selecteurOuvert && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="اختر دورة البكالوريا والموضوع"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
        >
          <div className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-naskh text-base font-black text-ink">
                  اختر الدورة والموضوع
                </h2>
                <p className="text-[11px] font-bold text-mute">
                  {nb(SUJETS_OFFICIELS.length)} موضوع بكالوريا ({nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–
                  {nb(ANNEES_STRUCTUREES[0])})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-ink-soft hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 space-y-4">
              {/* التبديل إلى المواضيع ذات الوثائق */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-cream/60 px-3 py-2">
                <span className="text-xs font-extrabold text-ink">
                  إظهار المواضيع بوثائق مرسومة فقط
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFiltreFigures((v) => !v);
                    setSujetId(null);
                  }}
                  aria-pressed={filtreFigures}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold ${
                    filtreFigures
                      ? 'border-forest bg-forest text-paper'
                      : 'border-line bg-paper text-ink-soft'
                  }`}
                >
                  {filtreFigures ? 'مُفعّل ✓' : 'الكل'}
                </button>
              </div>

              {/* شبكة السنوات */}
              <div>
                <p className="text-xs font-extrabold text-forest">الدورة</p>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {anneesAffichees.map((a) => {
                    const aFig = SUJETS_OFFICIELS.some(
                      (s) => s.annee === a && aDesFigures(s.id),
                    );
                    const anneeContientGratuit = SUJETS_OFFICIELS.some(
                      (s) => s.annee === a && peutOuvrirSujetBac(s.id, passActif),
                    );
                    const verrouillee = !anneeContientGratuit;
                    const actif = a === anneeActive;
                    return (
                      <button
                        key={a}
                        type="button"
                        data-testid={`sujets-annee-${a}`}
                        onClick={() => {
                          if (verrouillee) {
                            setSelecteurOuvert(false);
                            demanderPassBac('sujets_bac');
                            return;
                          }
                          setAnnee(a);
                          setSujetId(null);
                          setExoActif(1);
                        }}
                        aria-pressed={actif}
                        className={`flex min-h-[40px] flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-xs font-extrabold tnum transition-colors ${
                          actif
                            ? 'border-forest bg-forest text-paper'
                            : verrouillee
                              ? 'border-line bg-bg/70 text-mute hover:border-honey-line'
                              : 'border-line bg-cream text-ink-soft hover:border-forest/50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {verrouillee && (
                            <Lock className="h-3 w-3 text-honey-ink" aria-hidden="true" />
                          )}
                          <span>{nb(a)}</span>
                        </span>
                        {aFig && !verrouillee && (
                          <span
                            className={`text-[9.5px] font-bold ${
                              actif ? 'text-paper/80' : 'text-forest'
                            }`}
                          >
                            وثائق
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* الموضوع 1 / الموضوع 2 للدورة المختارة */}
              <div>
                <p className="text-xs font-extrabold text-forest">
                  المواضيع المتاحة في دورة {nb(anneeActive)}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {deAnnee.map((s) => {
                    const estActif = sujet?.id === s.id;
                    const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (verrouille) {
                            setSelecteurOuvert(false);
                            demanderPassBac('sujets_bac');
                            return;
                          }
                          setSujetId(s.id);
                          setExoActif(s.exercices[0]?.numero ?? 1);
                          setSelecteurOuvert(false);
                        }}
                        aria-pressed={estActif}
                        className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
                          estActif
                            ? 'border-forest bg-sage-soft/70 text-forest-deep'
                            : verrouille
                              ? 'border-line bg-bg/70 text-mute hover:border-honey-line'
                              : 'border-line bg-cream text-ink-soft hover:border-forest/50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {verrouille && (
                            <Lock className="h-3 w-3 text-honey-ink" aria-hidden="true" />
                          )}
                          <span>
                            الموضوع {nb(s.numero)}
                            {plusieursSessions ? ` · ${s.session}` : ''}
                          </span>
                        </span>
                        {aDesFigures(s.id) && !verrouille && (
                          <span className="mt-0.5 text-[10px] font-bold text-forest">
                            مزوّد بوثائق مرسومة
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 px-3.5 pb-16 pt-3 sm:px-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {sujet ? (
            <Sujet
              key={sujet.id}
              sujet={sujet}
              mode={mode}
              onChangerMode={setMode}
              exoActif={exoActif}
              onChangerExo={setExoActif}
              onOuvrirSynthese={onOuvrirSynthese}
              onOuvrirRecherche={onOuvrirRecherche}
              maitriseSujets={maitriseSujets}
              brouillonsSujets={brouillonsSujets}
              onEvaluerConsigne={onEvaluerConsigne}
              onBrouillonConsigne={onBrouillonConsigne}
              etat={etat}
              onPasseOutreSujet={onPasseOutreSujet}
              onOuvrirBriques={onOuvrirBriques}
              onOuvrirGuide={onOuvrirGuide}
              simulationDirecte={simulationDirecte}
            />
          ) : (
            <p className="text-sm text-mute">لا موضوع مطابق لهذا الفلتر.</p>
          )}

          {/* إحصائيات ما يتكرّر في الباك — مطوية بهدوء في الأسفل */}
          <details className="card group p-4">
            <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 text-xs font-extrabold text-ink-soft">
              <span>
                إحصائيات ما يتكرّر في {nb(SUJETS_OFFICIELS.length)} موضوع بكالوريا (
                {nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–
                {nb(ANNEES_STRUCTUREES[0])})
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
                للتوجيه لا للتنبّؤ — البرنامج والسلّم تطوّرا عبر الدورات (سلّم 5 · 7 · 8 مُعتمد منذ
                2017).
              </p>
            </div>
          </details>
        </div>
      </main>
    </div>
  );
}
