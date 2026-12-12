// شاشة حلّ موضوع البكالوريا الموحّدة — وضع واحد نظيف، ورقة وقلم افتراضيًّا، وبوصلة بنقرة واحدة عند الحاجة.
// تُستعمل نفسها دون تغيير أثناء «محاكاة 4 سا 30 د» مع قفل المساعدة والتصحيح حتى ينهي التلميذ الامتحان.

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Lock,
  Minus,
  PenLine,
  X,
} from 'lucide-react';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import { figuresPublieesDe as figuresDe } from '../data/figuresSujetsPublies';
import {
  cleConsigne,
  construireGrille,
  type GrilleConsigne,
  type NiveauMaitrise,
} from '../utils/entrainement';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import {
  calculerScoresSujet,
  cochesPourNiveauRapide,
  deriverNiveauMaitrise,
  formaterNoteQuart,
  genererCriteresBareme,
  piegeDeConsigne,
  type ScoresSujetComplet,
} from '../utils/baremeBac';
import { lireBaremeSujet, sauvegarderBaremeSujet } from '../utils/baremeBacStorage';
import { figuresPourExercice, figuresPourPartie } from '../utils/figuresFiltre';
import { nb } from '../utils/dates';
import { BdiLtr, ScientificText } from './BdiLtr';
import FigureSujet from './FigureSujet';
import BoussoleAideSheet from './BoussoleAideSheet';
import {
  ConsigneCliquableXRay,
  XRayConsigneSheet,
  useXRayConsigneSheet,
} from './methodologie/XRayConsigneSheet';

export interface EntraineurSujetProps {
  sujet: SujetOfficiel;
  evaluations: Record<string, NiveauMaitrise>;
  brouillons: Record<string, string>;
  onEvaluer: (cle: string, niveau: NiveauMaitrise) => void;
  onBrouillon: (cle: string, texte: string) => void;
  onFermer: () => void;
  /** رقم التمرين النشط (1، 2 أو 3) — يُتحكّم به من شريط التمارين العلوي في SujetsOfficiels */
  exoActif?: number;
  onChangerExo?: (numero: number) => void;
  /** معاينة كلّ أسئلة التمرين دفعة واحدة (تبديل خفيف دون تغيير وضع الحلّ) */
  voirToutesQuestions?: boolean;
  /** قفل المساعدة والتصحيح أثناء محاكاة الامتحان */
  simulationEnCours?: boolean;
  /** وضع التصحيح بعد الضغط على «أنهيت الامتحان» في المحاكاة */
  simulationTerminee?: boolean;
  tempsEcouleMin?: number;
  onTerminerSimulation?: () => void;
  onQuitterSimulation?: () => void;
  onOuvrirGuide?: (sujetId: string) => void;
  /** يُستدعى عند تحديث علامة الموضوع بسلم 0.25 ن لمزامنة شارات النقطة في الواجهة */
  onScoreChange?: (scores: ScoresSujetComplet) => void;
  /** يثبّت الشريط السفلي داخل غلاف التركيز الموحّد */
  dansShell?: boolean;
}

const NOMS_EXERCICES = ['التمرين 1', 'التمرين 2', 'التمرين 3'];

const BOUTONS_AUTO_EVAL: {
  niveau: NiveauMaitrise;
  label: string;
  icone: typeof Check;
  actifClass: string;
  idleClass: string;
}[] = [
  {
    niveau: 2,
    label: 'أجبت صحيح',
    icone: Check,
    actifClass: 'border-forest bg-forest text-paper',
    idleClass: 'border-forest/30 bg-sage-soft/45 text-forest-deep hover:bg-sage-soft',
  },
  {
    niveau: 1,
    label: 'قريب',
    icone: Minus,
    actifClass: 'border-honey bg-honey text-paper',
    idleClass: 'border-honey-line bg-honey-soft/50 text-honey-ink hover:bg-honey-soft',
  },
  {
    niveau: 0,
    label: 'غلطت',
    icone: X,
    actifClass: 'border-clay bg-clay text-paper',
    idleClass: 'border-clay/30 bg-clay-soft/45 text-clay hover:bg-clay-soft',
  },
];

export default function EntraineurSujet({
  sujet,
  evaluations,
  brouillons,
  onEvaluer,
  onBrouillon,
  exoActif: exoActifProp,
  onChangerExo,
  voirToutesQuestions = false,
  simulationEnCours = false,
  simulationTerminee = false,
  tempsEcouleMin,
  onTerminerSimulation,
  onQuitterSimulation,
  onOuvrirGuide,
  onScoreChange,
  dansShell = false,
}: EntraineurSujetProps) {
  const grille = useMemo(() => construireGrille(sujet), [sujet]);
  const figures = useMemo(() => figuresDe(sujet.id), [sujet.id]);

  const [exoInterne, setExoInterne] = useState<number>(
    exoActifProp ?? sujet.exercices[0]?.numero ?? 1,
  );
  const exoActif = exoActifProp ?? exoInterne;

  const changerExo = (num: number) => {
    setExoInterne(num);
    onChangerExo?.(num);
  };

  const exerciceCourant = useMemo(
    () => sujet.exercices.find((e) => e.numero === exoActif) ?? sujet.exercices[0],
    [sujet, exoActif],
  );

  const consignesExo = useMemo(
    () => grille.consignes.filter((c) => c.exercice === exerciceCourant?.numero),
    [grille, exerciceCourant?.numero],
  );

  const [indexQ, setIndexQ] = useState(0);
  const [corrigeOuvertParCle, setCorrigeOuvertParCle] = useState<Record<string, boolean>>({});
  const [ecritureOuverteParCle, setEcritureOuverteParCle] = useState<Record<string, boolean>>({});
  const [cochesParCle, setCochesParCle] = useState<Record<string, string[]>>(
    () => lireBaremeSujet(sujet.id)?.coches ?? {},
  );
  const [simCochesParCle, setSimCochesParCle] = useState<Record<string, string[]>>({});
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollTop = (behavior: ScrollBehavior = 'auto') => {
    const el = scrollRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior });
    }
  };

  // إعادة ضبط فهرس السؤال عند تغيير التمرين
  useEffect(() => {
    setIndexQ(0);
    scrollTop('auto');
  }, [exerciceCourant?.numero, sujet.id]);

  // مزامنة تأشيرات سلّم 0.25 ن عند تبديل الموضوع
  useEffect(() => {
    setCochesParCle(lireBaremeSujet(sujet.id)?.coches ?? {});
    setSimCochesParCle({});
  }, [sujet.id]);

  // عند تفعيل المحاكاة: إغلاق كلّ التصحيحات المفتوحة وتصفير تأشيرات المحاكاة
  useEffect(() => {
    if (simulationEnCours) {
      setCorrigeOuvertParCle({});
      setSimCochesParCle({});
    }
  }, [simulationEnCours]);

  const indexValide = Math.min(indexQ, Math.max(0, consignesExo.length - 1));
  const consigneActive: GrilleConsigne | undefined = consignesExo[indexValide];
  const cleActive = consigneActive ? cleConsigne(consigneActive) : '';
  const partieActive = consigneActive
    ? exerciceCourant?.parties[consigneActive.partie]
    : undefined;

  // عرض الوثائق المرتبطة بالجزء النشط فقط في وضع السؤال الواحد، وكلّ وثائق التمرين في معاينة «كل الأسئلة»
  const figsVisibles = useMemo(() => {
    if (!exerciceCourant) return [];
    if (voirToutesQuestions || !consigneActive) {
      return figuresPourExercice(figures, exerciceCourant.numero);
    }
    return figuresPourPartie(figures, exerciceCourant.numero, consigneActive.partie);
  }, [figures, exerciceCourant, voirToutesQuestions, consigneActive]);

  const guideActif = useMemo(
    () =>
      consigneActive
        ? preparerBoussoleConsigne(consigneActive.verbe, consigneActive.texte)
        : null,
    [consigneActive],
  );

  const enModeSimu = simulationEnCours || simulationTerminee;
  const cochesActifs = enModeSimu ? simCochesParCle : cochesParCle;

  const scoresSujet = useMemo(
    () => calculerScoresSujet(grille, cochesActifs, evaluations),
    [grille, cochesActifs, evaluations],
  );

  const criteresActifs = useMemo(
    () =>
      consigneActive
        ? genererCriteresBareme(cleActive, consigneActive.attendu, consigneActive.points)
        : [],
    [consigneActive, cleActive],
  );

  const piegeActif = useMemo(
    () => (consigneActive ? piegeDeConsigne(consigneActive.verbe, consigneActive.texte) : ''),
    [consigneActive],
  );

  const scoreQuestionActive = cleActive ? scoresSujet.parConsigne[cleActive] : undefined;
  const scoreExoActif = exerciceCourant
    ? scoresSujet.parExercice[exerciceCourant.numero]
    : undefined;

  // قائمة البنود المؤشّرة فعليًا للسؤال النشط (مع توافق رجعي مع تقييمات 0/1/2 القديمة)
  const cochesQuestionActive = useMemo(() => {
    if (!consigneActive || !cleActive) return new Set<string>();
    if (Object.prototype.hasOwnProperty.call(cochesActifs, cleActive)) {
      return new Set(cochesActifs[cleActive] ?? []);
    }
    const niveauAncien = evaluations[cleActive];
    if (niveauAncien !== undefined) {
      return new Set(cochesPourNiveauRapide(consigneActive, niveauAncien));
    }
    return new Set<string>();
  }, [consigneActive, cleActive, cochesActifs, evaluations]);

  const corrigeActiveOuvert = Boolean(
    !simulationEnCours &&
      cleActive &&
      (corrigeOuvertParCle[cleActive] ||
        evaluations[cleActive] !== undefined ||
        Object.prototype.hasOwnProperty.call(cochesActifs, cleActive)),
  );
  const ecritureActiveOuverte = Boolean(
    cleActive && (ecritureOuverteParCle[cleActive] || (brouillons[cleActive] ?? '').length > 0),
  );

  const aQuestionSuivante = indexValide < consignesExo.length - 1;
  const idxExoActuel = sujet.exercices.findIndex((e) => e.numero === exerciceCourant?.numero);
  const exoSuivant =
    idxExoActuel >= 0 && idxExoActuel < sujet.exercices.length - 1
      ? sujet.exercices[idxExoActuel + 1]
      : undefined;

  const allerSuivant = () => {
    if (aQuestionSuivante) {
      setIndexQ((i) => i + 1);
      scrollTop('smooth');
    } else if (exoSuivant) {
      changerExo(exoSuivant.numero);
    }
  };

  const allerPrecedent = () => {
    if (indexValide > 0) {
      setIndexQ((i) => i - 1);
      scrollTop('smooth');
    }
  };

  const revelerCorrigeActif = () => {
    if (simulationEnCours || !cleActive) return;
    setCorrigeOuvertParCle((prev) => ({ ...prev, [cleActive]: true }));
  };

  const appliquerCoches = (
    cle: string,
    nouvellesCoches: string[],
    niveauOverride?: NiveauMaitrise,
  ) => {
    const nextCoches: Record<string, string[]> = {
      ...cochesActifs,
      [cle]: nouvellesCoches,
    };
    if (enModeSimu) {
      setSimCochesParCle(nextCoches);
    } else {
      setCochesParCle(nextCoches);
    }

    const nextScores = calculerScoresSujet(grille, nextCoches, evaluations);
    const scoreQ = nextScores.parConsigne[cle];
    const niveau =
      niveauOverride !== undefined
        ? niveauOverride
        : scoreQ
          ? deriverNiveauMaitrise(scoreQ.obtenu, scoreQ.max)
          : 0;

    onEvaluer(cle, niveau);

    if (!enModeSimu) {
      sauvegarderBaremeSujet(sujet.id, {
        coches: nextCoches,
        noteSur20: nextScores.totalObtenu,
        maxSur20: nextScores.totalMax,
        questionsEvaluees: nextScores.questionsEvaluees,
        totalQuestions: nextScores.totalQuestions,
      });
      onScoreChange?.(nextScores);
    }
  };

  const basculerCritere = (critereId: string) => {
    if (!cleActive || simulationEnCours) return;
    const actuel = new Set(cochesQuestionActive);
    if (actuel.has(critereId)) {
      actuel.delete(critereId);
    } else {
      actuel.add(critereId);
    }
    appliquerCoches(cleActive, [...actuel]);
  };

  const evaluerConsigne = (cle: string, niveau: NiveauMaitrise) => {
    if (!consigneActive) {
      onEvaluer(cle, niveau);
      return;
    }
    const nouvellesCoches = cochesPourNiveauRapide(consigneActive, niveau);
    appliquerCoches(cle, nouvellesCoches, niveau);
  };

  const contenuPrincipal = (
    <div className="mx-auto max-w-3xl space-y-3">
      {/* شريط ملخّص هادئ بعد إنهاء محاكاة الامتحان (في نفس الشاشة دون أي تنقّل) */}
      {simulationTerminee && (
        <div
          data-testid="simu-correction-banner"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/30 bg-sage-soft/50 px-3.5 py-2.5 text-xs"
        >
          <p className="font-extrabold text-forest-deep">
            انتهت المحاكاة
            {tempsEcouleMin !== undefined ? (
              <>
                {' · '}
                <span className="tnum"><BdiLtr>{nb(tempsEcouleMin)}</BdiLtr> د</span>
              </>
            ) : null}
            {' — التصحيح الرسمي مفتوح الآن.'}
          </p>
          {onQuitterSimulation && (
            <button
              type="button"
              onClick={onQuitterSimulation}
              className="rounded-lg border border-forest/30 bg-paper px-2.5 py-1 text-[11px] font-extrabold text-forest-deep hover:bg-cream"
            >
              إنهاء المحاكاة
            </button>
          )}
        </div>
      )}

      {/* شريط التنقيط الحيّ (نقطة التمرين + العلامة الكاملة على 20) يظهر فور بدء التقييم بسلم 0.25 ن */}
      {!simulationEnCours && scoresSujet.aDesNotes && (
        <div
          data-testid="bac-live-score-bar"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/30 bg-sage-soft/45 px-3.5 py-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-forest-deep">
            {scoreExoActif && (
              <span data-testid="bac-exo-score" className="inline-flex items-center gap-1.5">
                <span>{NOMS_EXERCICES[scoreExoActif.numero - 1]}</span>
                <span className="rounded-md bg-paper px-2 py-0.5 font-black text-forest-deep tnum">
                  <BdiLtr>
                    {formaterNoteQuart(scoreExoActif.obtenu)} / {formaterNoteQuart(scoreExoActif.max)}
                  </BdiLtr>{' '}
                  ن
                </span>
              </span>
            )}
          </div>
          <span
            data-testid="bac-subject-score"
            className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-2.5 py-0.5 text-xs font-black text-paper tnum"
          >
            <span>الموضوع</span>
            <BdiLtr>
              {formaterNoteQuart(scoresSujet.totalObtenu)} / {formaterNoteQuart(scoresSujet.totalMax)}
            </BdiLtr>
          </span>
        </div>
      )}

      {/* شريط التمارين الذاتي إذا استُعمل المكوّن خارج SujetsOfficiels (مثل الاختبارات) */}
      {!dansShell && (
        <nav
          aria-label="تمارين الموضوع"
          className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-paper p-1"
        >
          {sujet.exercices.map((ex) => {
            const actif = exerciceCourant?.numero === ex.numero;
            return (
              <button
                key={ex.numero}
                type="button"
                onClick={() => changerExo(ex.numero)}
                aria-current={actif ? 'true' : undefined}
                className={`flex min-h-[36px] items-center justify-center gap-1 rounded-xl px-2 text-xs font-extrabold transition-colors ${
                  actif ? 'bg-forest text-paper' : 'text-ink-soft hover:bg-cream hover:text-forest'
                }`}
              >
                <span>{NOMS_EXERCICES[ex.numero - 1] ?? `ت${nb(ex.numero)}`}</span>
                <span className={`tnum text-[11px] ${actif ? 'text-paper/85' : 'text-mute'}`}>
                  (<BdiLtr>{nb(ex.bareme)}</BdiLtr> ن)
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* زر «الموضوع كاملًا» يظهر فقط إذا مُرّر معالج onOuvrirGuide صراحةً */}
      {onOuvrirGuide && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onOuvrirGuide(sujet.id)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-forest/30 bg-sage-soft/50 px-3 text-xs font-extrabold text-forest-deep hover:bg-sage-soft"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>الموضوع كاملًا</span>
          </button>
        </div>
      )}

      {/* 1. السند (موضوع التمرين + سياق الجزء النشط باختصار نظيف) */}
      {exerciceCourant && (
        <section
          aria-label="سند التمرين"
          className="rounded-2xl border border-line bg-paper p-3.5 sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-forest">
              السند · {NOMS_EXERCICES[exerciceCourant.numero - 1]} (
              <BdiLtr className="tnum">{nb(exerciceCourant.bareme)}</BdiLtr> ن)
            </span>
            {!voirToutesQuestions && consignesExo.length > 0 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={allerPrecedent}
                  disabled={indexValide === 0}
                  aria-label="السؤال السابق"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-cream text-ink-soft disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="bac-question-progress"
                  className="px-1.5 text-xs font-extrabold text-ink"
                >
                  السؤال{' '}
                  <span className="tnum text-forest">
                    <BdiLtr>{nb(indexValide + 1)}</BdiLtr> من <BdiLtr>{nb(consignesExo.length)}</BdiLtr>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={allerSuivant}
                  disabled={!aQuestionSuivante && !exoSuivant}
                  aria-label="السؤال التالي"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-cream text-ink-soft disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <h2 className="font-naskh mt-1.5 text-base font-black leading-snug text-ink">
            <ScientificText text={exerciceCourant.theme} />
          </h2>

          {!voirToutesQuestions && partieActive?.titre && (
            <p className="mt-2 text-xs font-extrabold text-forest-deep">{partieActive.titre}</p>
          )}
          {!voirToutesQuestions && partieActive?.contexte && (
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              <ScientificText text={partieActive.contexte} />
            </p>
          )}
        </section>
      )}

      {/* 2. الوثائق المرسومة والجداول للجزء النشط (تكبير بنقرة واحدة، بلا أي تلميح يحرق التحليل) */}
      {figsVisibles.length > 0 && (
        <div data-testid="bac-figures-section" className="space-y-2.5">
          {figsVisibles.map((fig) => (
            <FigureSujet key={fig.cle} figure={fig} />
          ))}
        </div>
      )}

      {/* 3أ. معاينة كلّ أسئلة التمرين دفعة واحدة (عند تفعيل زر 📄 كل الأسئلة) */}
      {voirToutesQuestions && exerciceCourant ? (
        <section
          aria-label="كل أسئلة التمرين"
          data-testid="bac-all-questions-peek"
          className="space-y-3"
        >
          {exerciceCourant.parties.map((p, ip) => (
            <div key={ip} className="rounded-2xl border border-line bg-paper p-3.5 sm:p-4">
              {p.titre && <p className="text-xs font-extrabold text-forest">{p.titre}</p>}
              {p.contexte && (
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  <ScientificText text={p.contexte} />
                </p>
              )}
              <ol className="mt-3 space-y-2.5">
                {p.consignes.map((c, ic) => {
                  const idxDansExo = consignesExo.findIndex(
                    (g) => g.partie === ip && g.consigne === ic,
                  );
                  const cle = cleConsigne({
                    exercice: exerciceCourant.numero,
                    partie: ip,
                    consigne: ic,
                  });
                  const scoreItem = scoresSujet.parConsigne[cle];
                  const evalItem = evaluations[cle];
                  return (
                    <li
                      key={ic}
                      className="rounded-xl border border-line bg-cream/40 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink">
                          <span className="me-1.5 font-extrabold text-forest tnum">
                            {nb(idxDansExo + 1)}.
                          </span>
                          <ScientificText text={c.texte} />
                        </p>
                        {scoreItem?.evaluee ? (
                          <span className="tnum shrink-0 rounded-md bg-sage-soft px-2 py-0.5 text-[11px] font-extrabold text-forest-deep">
                            <BdiLtr>
                              {formaterNoteQuart(scoreItem.obtenu)}/{formaterNoteQuart(scoreItem.max)}
                            </BdiLtr>
                          </span>
                        ) : evalItem !== undefined ? (
                          <span className="shrink-0 rounded-md bg-sage-soft px-2 py-0.5 text-[11px] font-extrabold text-forest-deep">
                            {evalItem === 2 ? '✓' : evalItem === 1 ? '~' : '✗'}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      ) : null}

      {/* 3ب. السؤال النشط (سؤال واحد في التركيز — التعليمة + شريحة البوصلة + ورقة وقلم افتراضيًّا) */}
      {!voirToutesQuestions && consigneActive && guideActif && (
        <section
          aria-label="التعليمة الحالية"
          data-testid="bac-active-question"
          className="rounded-2xl border border-line bg-paper p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-forest">
              التعليمة{' '}
              <span className="tnum">
                <BdiLtr>{nb(indexValide + 1)}</BdiLtr> من <BdiLtr>{nb(consignesExo.length)}</BdiLtr>
              </span>
            </span>
            {consigneActive.points !== null && consigneActive.points > 0 && (
              <span className="tnum rounded-lg bg-cream px-2 py-0.5 text-[11px] font-extrabold text-ink-soft">
                <BdiLtr>{formaterNoteQuart(consigneActive.points)}</BdiLtr> ن
              </span>
            )}
          </div>

          {/* نصّ السؤال الرسمي بخط عربي مريح وواضح */}
          <p className="mt-2.5 text-[15px] font-bold leading-relaxed text-ink">
            {simulationEnCours ? (
              <ScientificText text={consigneActive.texte} />
            ) : (
              <ConsigneCliquableXRay
                texte={consigneActive.texte}
                verbeFallback={guideActif.verbePrincipal}
                onOuvrirXRay={ouvrirXRay}
              />
            )}
          </p>

          {/* القانون 2: شريحة مساعدة واحدة مطوية افتراضيًّا — لا صندوق منهجية مفتوح أبدًا */}
          <div className="mt-3">
            <BoussoleAideSheet
              key={cleActive}
              verbe={consigneActive.verbe}
              texteConsigne={consigneActive.texte}
              verrouille={simulationEnCours}
              testId="bac-boussole-aide"
            />
          </div>

          {/* القانون 3: الورقة والقلم افتراضيًّا + زر خفيف لفتح الكتابة عند الرغبة فقط */}
          <div className="mt-4 border-t border-line/80 pt-3">
            {!ecritureActiveOuverte ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-mute">حلّ على ورقتك، أو:</p>
                <button
                  type="button"
                  data-testid="bac-toggle-write"
                  onClick={() =>
                    setEcritureOuverteParCle((prev) => ({ ...prev, [cleActive]: true }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line bg-cream px-3 text-xs font-extrabold text-ink-soft transition-colors hover:border-forest/40 hover:text-forest"
                >
                  <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اكتب إجابتك هنا</span>
                </button>
              </div>
            ) : (
              <label className="block">
                <span className="flex items-center justify-between gap-2 text-xs font-bold text-ink-soft">
                  <span>إجابتك على السؤال {nb(indexValide + 1)}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEcritureOuverteParCle((prev) => ({ ...prev, [cleActive]: false }))
                    }
                    className="text-[11px] font-bold text-mute hover:text-ink"
                  >
                    طيّ الحقل
                  </button>
                </span>
                <textarea
                  data-testid="bac-answer-textarea"
                  rows={4}
                  value={brouillons[cleActive] ?? ''}
                  onChange={(e) => onBrouillon(cleActive, e.target.value)}
                  placeholder="اكتب مسوّدة إجابتك العلمية هنا..."
                  className="mt-1.5 w-full rounded-xl border border-line bg-cream/50 p-3 text-sm leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:bg-paper focus:outline-none"
                />
              </label>
            )}
          </div>

          {/* التصحيح الرسمي الوزاري + سلّم التنقيط التفاعلي (0.25 ن) + فخّ المصحّح + أزرار التقييم السريع */}
          {corrigeActiveOuvert && (
            <div
              data-testid="bac-official-correction"
              className="mt-4 space-y-3 rounded-2xl border border-forest/30 bg-sage-soft/25 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-black text-forest-deep">
                    الإجابة النموذجية وسلّم التنقيط الرسمي
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">
                    أشّر على كلّ عنصر كتبته صحيحًا لحساب نقطتك الحقيقية:
                  </p>
                </div>
                {consigneActive.points !== null && (
                  <span
                    data-testid="bac-question-score"
                    className="tnum rounded-lg border border-forest/25 bg-paper px-2.5 py-1 text-xs font-black text-forest-deep"
                  >
                    {consigneActive.points === 0 ? (
                      'ملغى'
                    ) : scoreQuestionActive?.evaluee ? (
                      <>
                        <BdiLtr>
                          {formaterNoteQuart(scoreQuestionActive.obtenu)} /{' '}
                          {formaterNoteQuart(scoreQuestionActive.max)}
                        </BdiLtr>{' '}
                        ن
                      </>
                    ) : (
                      <>
                        <BdiLtr>{formaterNoteQuart(consigneActive.points)}</BdiLtr> ن
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* بنود سلّم التنقيط (0.25 ن) القابلة للتأشير التفاعلي */}
              {criteresActifs.length > 0 ? (
                <div
                  role="group"
                  aria-label="بنود سلّم التنقيط الرسمي"
                  className="space-y-1.5"
                >
                  {criteresActifs.map((crit) => {
                    const coche = cochesQuestionActive.has(crit.id);
                    return (
                      <button
                        key={crit.id}
                        type="button"
                        role="checkbox"
                        aria-checked={coche}
                        data-testid={`bac-critere-${crit.id}`}
                        onClick={() => basculerCritere(crit.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-start transition-colors ${
                          coche
                            ? 'border-forest bg-paper text-ink shadow-xs'
                            : 'border-line/80 bg-paper/75 text-ink hover:border-forest/45 hover:bg-paper'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            coche
                              ? 'border-forest bg-forest text-paper'
                              : 'border-ink-soft/40 bg-cream'
                          }`}
                        >
                          {coche && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <span className="min-w-0 flex-1 text-sm leading-relaxed">
                          <ScientificText text={crit.texte} />
                        </span>
                        {crit.points > 0 && (
                          <span
                            className={`tnum shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${
                              coche
                                ? 'bg-forest text-paper'
                                : 'bg-cream text-forest-deep'
                            }`}
                          >
                            <BdiLtr>+{formaterNoteQuart(crit.points)}</BdiLtr> ن
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-ink-soft">
                  قارن إجابتك بمفاهيم الدرس وبمعطيات الوثيقة، ثمّ قيّم نفسك أدناه.
                </p>
              )}

              {/* فخّ المصحّح (سطر واحد أحمر واضح) */}
              {piegeActif && (
                <div
                  data-testid="bac-examiner-trap"
                  className="flex items-start gap-2 rounded-xl border border-clay/30 bg-clay-soft/40 px-3 py-2 text-xs leading-relaxed text-clay"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <p className="min-w-0 flex-1">
                    <span className="font-black">فخّ المصحّح: </span>
                    <span className="font-semibold">
                      <ScientificText text={piegeActif} />
                    </span>
                  </p>
                </div>
              )}

              {/* 3 أزرار تقييم سريع متزامنة مع بنود 0.25 ن في صفّ واحد نظيف */}
              <div className="border-t border-forest/15 pt-3">
                <p className="mb-2 text-[11px] font-bold text-mute">أو اختر تقييمًا سريعًا:</p>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="تقييم إجابتك">
                  {BOUTONS_AUTO_EVAL.map((btn) => {
                    const Icone = btn.icone;
                    const actif = evaluations[cleActive] === btn.niveau;
                    return (
                      <button
                        key={btn.niveau}
                        type="button"
                        data-testid={`bac-self-eval-${btn.niveau}`}
                        aria-pressed={actif}
                        onClick={() => evaluerConsigne(cleActive, btn.niveau)}
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border px-2 text-xs font-extrabold transition-colors ${
                          actif ? btn.actifClass : btn.idleClass
                        }`}
                      >
                        <Icone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      <XRayConsigneSheet selection={selectionXRay} onFermer={fermerXRay} />
    </div>
  );

  // زرّ الإجراء السفلي المثبّت (واحد فقط!)
  const footerCta =
    !voirToutesQuestions && consigneActive ? (
      <div className="mx-auto max-w-3xl">
        {simulationEnCours ? (
          <div className="flex items-center gap-2">
            <div className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-cream px-3 text-xs font-bold text-mute">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>التصحيح مغلق حتى تنهي الامتحان</span>
            </div>
            {aQuestionSuivante || exoSuivant ? (
              <button
                type="button"
                data-testid="bac-next-btn"
                onClick={allerSuivant}
                className="btn btn-primary min-h-[46px] shrink-0 gap-1.5 px-4 text-xs font-extrabold"
              >
                <span>{aQuestionSuivante ? 'السؤال التالي' : 'التمرين التالي'}</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : onTerminerSimulation ? (
              <button
                type="button"
                data-testid="bac-finish-simu-cta"
                onClick={onTerminerSimulation}
                className="btn btn-primary min-h-[46px] shrink-0 px-4 text-xs font-extrabold"
              >
                أنهيت الامتحان
              </button>
            ) : null}
          </div>
        ) : !corrigeActiveOuvert ? (
          <button
            type="button"
            data-testid="bac-reveal-correction"
            onClick={revelerCorrigeActif}
            className="btn btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-extrabold"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>اعرض التصحيح الرسمي</span>
          </button>
        ) : aQuestionSuivante || exoSuivant ? (
          <button
            type="button"
            data-testid="bac-next-btn"
            onClick={allerSuivant}
            className="btn btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-extrabold"
          >
            <span>{aQuestionSuivante ? 'السؤال التالي' : 'التمرين التالي'}</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex min-h-[48px] items-center justify-center rounded-xl bg-sage-soft/60 px-4 text-xs font-extrabold text-forest-deep">
            أكملت أسئلة هذا الموضوع
          </div>
        )}
      </div>
    ) : null;

  if (dansShell) {
    return (
      <>
        <main
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-3 sm:px-4"
        >
          {contenuPrincipal}
        </main>
        {footerCta && (
          <footer
            data-testid="bac-sticky-footer"
            className="shrink-0 border-t border-line bg-paper/95 px-3 py-2.5 backdrop-blur-md"
          >
            {footerCta}
          </footer>
        )}
      </>
    );
  }

  return (
    <div className="space-y-4">
      {contenuPrincipal}
      {footerCta && <div className="pt-1">{footerCta}</div>}
    </div>
  );
}
