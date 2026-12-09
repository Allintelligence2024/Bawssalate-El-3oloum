// حلّ مواضيع البكالوريا بـ «منهجية البوصلة» — سؤال واحد مركّز في كل مرّة، مع الخطوات الأربع:
//   1) فكّ التعليمة (X-Ray: الفعل الأدائي الحقيقي + مهمة مركّبة/بسيطة + خطّة ورقة الإجابة)
//   2) استخرج الدليل والوثائق (السند والمنحنيات المرسومة + الصيغة المضمونة + الفخّ الممنوع)
//   3) ابنِ جوابك (قالب منهجية البوصلة الجاهز + فاحص منهجي يرفض القالب الفارغ، أو وضع الورقة والقلم)
//   4) صحّح كأستاذ (عناصر التصحيح الرسمي التفاعلية المرتبطة بالتقييم الذاتي 0/1/2)

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { ouvrirDialogue } from '../utils/dialogue';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import { figuresDe } from '../data/figuresSujets';
import { UNITES } from '../data/programme';
import {
  calculerResultat,
  cleConsigne,
  construireGrille,
  priorites,
  statutQualitatif,
  type GrilleConsigne,
  type NiveauMaitrise,
} from '../utils/entrainement';
import {
  evaluerBrouillonBoussole,
  preparerBoussoleConsigne,
} from '../utils/boussoleSujet';
import { nb } from '../utils/dates';
import { DUREE_BAC_MIN } from '../utils/simulation';
import type { AccesSujetCalcule } from '../utils/accesSujets';
import type { Etat } from '../types';
import {
  classerErreurEnBucket,
  enregistrerFuite,
  enregistrerReparationFuite,
} from '../utils/radarFuites';
import FigureSujet from './FigureSujet';
import SimulationEpreuve from './SimulationEpreuve';
import TiroirBoussole from './TiroirBoussole';
import { BdiLtr, ScientificText } from './BdiLtr';
import {
  ConsigneCliquableXRay,
  XRayConsigneSheet,
  useXRayConsigneSheet,
} from './methodologie/XRayConsigneSheet';

interface Props {
  sujet: SujetOfficiel;
  evaluations: Record<string, NiveauMaitrise>;
  brouillons: Record<string, string>;
  onEvaluer: (cle: string, niveau: NiveauMaitrise) => void;
  onBrouillon: (cle: string, texte: string) => void;
  onFermer: () => void;
  acces?: AccesSujetCalcule;
  onPasseOutre?: () => void;
  onOuvrirBriques?: () => void;
  etat?: Etat;
  simulationInitiale?: boolean;
  onQuitterSimulation?: () => void;
  /** يُخفي زر «ورقة الموضوع» الداخلي عند وجود شريط التبديل العلوي في SujetsOfficiels. */
  masquerBoutonFermer?: boolean;
  /** يُخفي زر «محاكاة» الداخلي عند وجوده ثابتًا في شريط SujetsOfficiels. */
  masquerBoutonSimu?: boolean;
}

const LIBELLE_NIVEAU: Record<NiveauMaitrise, string> = {
  0: 'لم أصل',
  1: 'جزئيّ',
  2: 'مطابق',
};

const LIBELLE_STATUT = {
  fragile: 'بداية المسار',
  en_cours: 'في تقدّم واضح',
  solide: 'تحكّم متين',
} as const;

const NOMS_EXERCICES = ['التمرين الأول', 'التمرين الثاني', 'التمرين الثالث'];

function titreUniteCourt(id: string): string {
  const u = UNITES.find((x) => x.id === id);
  return u ? `الوحدة ${nb(u.numero)} · ${u.titre}` : id;
}

export default function EntraineurSujet({
  sujet,
  evaluations,
  brouillons,
  onEvaluer,
  onBrouillon,
  onFermer,
  onOuvrirBriques,
  etat,
  simulationInitiale = false,
  onQuitterSimulation,
  masquerBoutonFermer = false,
  masquerBoutonSimu = false,
}: Props) {
  const grille = useMemo(() => construireGrille(sujet), [sujet]);
  const resultat = useMemo(() => calculerResultat(grille, evaluations), [grille, evaluations]);
  const figures = useMemo(() => figuresDe(sujet.id), [sujet.id]);
  const reprises = useMemo(() => priorites(grille, evaluations), [grille, evaluations]);

  const [exoActif, setExoActif] = useState<number>(sujet.exercices[0]?.numero ?? 1);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [etapeBoussole, setEtapeBoussole] = useState<1 | 2 | 3 | 4>(1);
  const [modePapier, setModePapier] = useState<boolean>(false);
  const [avisModePapier, setAvisModePapier] = useState<string | null>(null);
  const [simulation, setSimulation] = useState<boolean>(simulationInitiale);
  const [corrigeOuvert, setCorrigeOuvert] = useState<Record<string, boolean>>({});
  const [pointsCoches, setPointsCoches] = useState<Record<string, boolean>>({});
  const [docsPlies, setDocsPlies] = useState<boolean>(false);
  const [tiroir, setTiroir] = useState<{ texte: string; verbe: string } | null>(null);
  const [zoomFigure, setZoomFigure] = useState<1 | 1.25 | 1.5>(1);
  const [chronoActif, setChronoActif] = useState<boolean>(false);
  const [chronoSecondes, setChronoSecondes] = useState<number>(0);
  const [indiceDeskOuvert, setIndiceDeskOuvert] = useState<boolean>(false);
  const { selectionXRay, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const dialogue = useRef<HTMLDialogElement>(null);
  const zoneReponseRef = useRef<HTMLDivElement>(null);
  const zoneCorrigeRef = useRef<HTMLDivElement>(null);
  const timerAvisRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSimulation(simulationInitiale);
  }, [simulationInitiale]);

  useEffect(() => {
    const el = dialogue.current;
    if (tiroir) ouvrirDialogue(el);
  }, [tiroir]);

  useEffect(() => {
    setExoActif(sujet.exercices[0]?.numero ?? 1);
    setQuestionIdx(0);
    setEtapeBoussole(1);
  }, [sujet.id, sujet.exercices]);

  useEffect(() => {
    setChronoSecondes(0);
    setIndiceDeskOuvert(false);
    setChronoActif(modePapier);
  }, [exoActif, questionIdx, modePapier]);

  useEffect(() => {
    if (!modePapier || !chronoActif) return;
    const id = setInterval(() => {
      setChronoSecondes((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [modePapier, chronoActif]);

  useEffect(() => {
    return () => {
      if (timerAvisRef.current) clearTimeout(timerAvisRef.current);
    };
  }, []);

  const consignesDeExo = useMemo(
    () => grille.consignes.filter((c) => c.exercice === exoActif),
    [grille.consignes, exoActif],
  );

  const safeIdx = Math.min(questionIdx, Math.max(0, consignesDeExo.length - 1));
  const consigne: GrilleConsigne | undefined = consignesDeExo[safeIdx];
  const exerciceObj = sujet.exercices.find((e) => e.numero === exoActif);
  const partieObj = consigne ? exerciceObj?.parties[consigne.partie] : undefined;
  const figsExercice = useMemo(
    () => figures.filter((f) => f.cle.includes(`-e${exoActif}-`)),
    [figures, exoActif],
  );

  const cle = consigne ? cleConsigne(consigne) : '';
  const niveau = cle ? evaluations[cle] : undefined;
  const brouillon = cle ? (brouillons[cle] ?? '') : '';

  const guide = useMemo(
    () => (consigne ? preparerBoussoleConsigne(consigne.verbe, consigne.texte) : null),
    [consigne],
  );

  const diagnostic = useMemo(
    () => (guide ? evaluerBrouillonBoussole(brouillon, guide) : null),
    [brouillon, guide],
  );

  const totalEvaluees = useMemo(
    () => grille.consignes.filter((c) => evaluations[cleConsigne(c)] !== undefined).length,
    [evaluations, grille.consignes],
  );

  if (simulation) {
    return (
      <SimulationEpreuve
        sujet={sujet}
        evaluations={evaluations}
        brouillons={brouillons}
        onEvaluer={onEvaluer}
        onBrouillon={onBrouillon}
        onFermer={() => {
          setSimulation(false);
          onQuitterSimulation?.();
        }}
      />
    );
  }

  function evaluerAvecRadar(niveauChoisi: NiveauMaitrise) {
    if (!cle) return;
    onEvaluer(cle, niveauChoisi);
    if (consigne && guide) {
      const bucket = classerErreurEnBucket(guide.verbePrincipal, consigne.texte);
      if (niveauChoisi === 2) {
        enregistrerReparationFuite(bucket);
      } else {
        enregistrerFuite(bucket, 'bac', `${guide.verbePrincipal}: ${consigne.texte.slice(0, 65)}`);
      }
    }
  }

  function basculerModePapier() {
    const prochain = !modePapier;
    setModePapier(prochain);
    setZoomFigure(1);
    setAvisModePapier(
      prochain
        ? 'تم تفعيل وضع المكتب (ورقة وقلم) — ضع الهاتف جانبك، حرّر على الورقة المزدوجة، ثم صحّح بـ 0.25 ن.'
        : 'تمت العودة للكتابة المباشرة على الهاتف.',
    );
    if (timerAvisRef.current) clearTimeout(timerAvisRef.current);
    timerAvisRef.current = setTimeout(() => setAvisModePapier(null), 3500);
    setTimeout(() => {
      zoneReponseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  function formaterChronoDesk(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function basculerPointAttendu(ptKey: string) {
    if (!consigne) return;
    setPointsCoches((prev) => {
      const next = { ...prev, [ptKey]: !prev[ptKey] };
      const total = consigne.attendu.length;
      if (total > 0) {
        let coches = 0;
        for (let k = 0; k < total; k++) {
          if (next[`${cle}#${k}`]) coches += 1;
        }
        const niveauAuto: NiveauMaitrise = coches === 0 ? 0 : coches === total ? 2 : 1;
        evaluerAvecRadar(niveauAuto);
      }
      return next;
    });
  }

  function allerQuestion(nextExo: number, nextIdx: number) {
    setExoActif(nextExo);
    setQuestionIdx(nextIdx);
    setEtapeBoussole(1);
  }

  function allerSuivante() {
    if (safeIdx < consignesDeExo.length - 1) {
      allerQuestion(exoActif, safeIdx + 1);
      return;
    }
    const posExo = sujet.exercices.findIndex((e) => e.numero === exoActif);
    if (posExo >= 0 && posExo < sujet.exercices.length - 1) {
      allerQuestion(sujet.exercices[posExo + 1].numero, 0);
    }
  }

  function allerPrecedente() {
    if (safeIdx > 0) {
      allerQuestion(exoActif, safeIdx - 1);
      return;
    }
    const posExo = sujet.exercices.findIndex((e) => e.numero === exoActif);
    if (posExo > 0) {
      const prevExo = sujet.exercices[posExo - 1].numero;
      const prevList = grille.consignes.filter((c) => c.exercice === prevExo);
      allerQuestion(prevExo, Math.max(0, prevList.length - 1));
    }
  }

  const estPremiereGlobale =
    exoActif === sujet.exercices[0]?.numero && safeIdx === 0;
  const estDerniereGlobale =
    exoActif === sujet.exercices[sujet.exercices.length - 1]?.numero &&
    safeIdx >= consignesDeExo.length - 1;

  const estCorrigeVisible = Boolean(corrigeOuvert[cle]);

  return (
    <div className="space-y-4">
      {/* 1. شريط التقدّم الهادئ + أدوات الوضع */}
      <section className="carte p-3.5 sm:p-4" aria-label="تقدّمك في الموضوع">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5 text-xs">
            <p className="font-extrabold text-forest">
              منهجية البوصلة · {LIBELLE_STATUT[statutQualitatif(resultat.maitrise)]}
            </p>
            <p className="tnum font-bold text-mute">
              {nb(totalEvaluees)} / {nb(grille.consignes.length)} تعليمة · التقييم الذاتي{' '}
              {nb(resultat.pointsObtenus)} / {nb(grille.baremeTotal)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="btn-toggle-mode-papier"
              onClick={basculerModePapier}
              aria-pressed={modePapier}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-extrabold whitespace-nowrap transition-colors ${
                modePapier
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-forest'
              }`}
            >
              <PenLine size={14} strokeWidth={2.3} aria-hidden="true" />
              <span>{modePapier ? 'وضع الورقة مُفعّل ✓' : 'ورقة وقلم'}</span>
            </button>

            {!masquerBoutonSimu && (
              <button
                type="button"
                onClick={() => setSimulation(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 text-xs font-extrabold whitespace-nowrap text-ink-soft transition-colors hover:border-forest/50 hover:text-forest"
              >
                <Clock size={14} strokeWidth={2.3} aria-hidden="true" />
                <span>
                  محاكاة {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د
                </span>
              </button>
            )}

            {!masquerBoutonFermer && (
              <button
                type="button"
                onClick={onFermer}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 text-xs font-extrabold whitespace-nowrap text-ink-soft transition-colors hover:border-forest/50 hover:text-forest"
              >
                <FileText size={14} strokeWidth={2.3} aria-hidden="true" />
                <span>ورقة الموضوع</span>
              </button>
            )}
          </div>
        </div>

        {avisModePapier && (
          <p
            role="status"
            className="mt-2.5 rounded-xl border border-forest/25 bg-sage-soft/50 px-3 py-2 text-xs font-bold text-forest-deep"
          >
            {avisModePapier}
          </p>
        )}

        {/* تبويبات التمارين الثلاثة */}
        <div
          className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-cream p-1"
          role="tablist"
          aria-label="اختيار التمرين"
        >
          {sujet.exercices.map((ex) => {
            const list = grille.consignes.filter((c) => c.exercice === ex.numero);
            const faits = list.filter((c) => evaluations[cleConsigne(c)] !== undefined).length;
            const active = ex.numero === exoActif;
            return (
              <button
                key={ex.numero}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => allerQuestion(ex.numero, 0)}
                className={`min-h-[42px] rounded-lg px-2 py-1.5 text-center transition-colors ${
                  active
                    ? 'bg-forest text-paper'
                    : 'text-ink-soft hover:bg-paper hover:text-forest'
                }`}
              >
                <span className="block text-xs font-extrabold whitespace-nowrap">
                  {NOMS_EXERCICES[ex.numero - 1] ?? `التمرين ${nb(ex.numero)}`}
                </span>
                <span
                  className={`block text-[10.5px] font-bold tnum ${
                    active ? 'text-paper/85' : 'text-mute'
                  }`}
                >
                  {nb(ex.bareme)} ن · {nb(faits)}/{nb(list.length)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. سياق التمرين والوثائق المرسومة */}
      {exerciceObj && (
        <section className="carte p-4" aria-label="موضوع التمرين والوثائق">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-mute">
              {exerciceObj.unites.map(titreUniteCourt).join(' · ')}
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-extrabold text-ink">
              <ScientificText text={exerciceObj.theme} />
            </h2>
          </div>

          {(figsExercice.length > 0 || partieObj?.contexte) && (
            <div className="mt-3 border-t border-line/70 pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-forest">
                  السند والوثائق{figsExercice.length > 0 ? ` (${nb(figsExercice.length)})` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setDocsPlies((v) => !v)}
                  aria-expanded={!docsPlies}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-line bg-cream px-2.5 text-[11px] font-extrabold text-ink-soft hover:border-forest/40 hover:text-forest"
                >
                  {docsPlies ? (
                    <Eye size={13} aria-hidden="true" />
                  ) : (
                    <EyeOff size={13} aria-hidden="true" />
                  )}
                  <span>{docsPlies ? 'أظهر السند والوثائق' : 'طيّ السند والوثائق'}</span>
                </button>
              </div>

              {!docsPlies && (
                <div className="mt-2.5 space-y-3">
                  {partieObj?.titre && (
                    <p className="text-xs font-extrabold text-forest">{partieObj.titre}</p>
                  )}
                  {partieObj?.contexte && (
                    <p className="rounded-xl border border-line bg-cream/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                      <span className="font-extrabold text-forest">السند: </span>
                      <ScientificText text={partieObj.contexte} />
                    </p>
                  )}
                  {figsExercice.length > 0 && (
                    <div className="space-y-2.5 rounded-xl border border-forest/20 bg-sage-soft/20 p-3">
                      {modePapier && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/15 pb-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-forest-deep">
                            <ZoomIn size={13} aria-hidden="true" />
                            تكبير الوثيقة للمكتب:
                          </span>
                          <div className="inline-flex items-center gap-1" role="group" aria-label="مستوى تكبير الوثيقة">
                            {([1, 1.25, 1.5] as const).map((z) => (
                              <button
                                key={z}
                                type="button"
                                onClick={() => setZoomFigure(z)}
                                aria-pressed={zoomFigure === z}
                                className={`tnum min-h-[30px] rounded-lg border px-2 text-[11px] font-extrabold transition-colors ${
                                  zoomFigure === z
                                    ? 'border-forest bg-forest text-paper'
                                    : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                                }`}
                              >
                                <BdiLtr>{z}×</BdiLtr>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <div
                          className="space-y-2.5 transition-all"
                          style={
                            modePapier && zoomFigure > 1
                              ? { width: `${Math.round(zoomFigure * 100)}%` }
                              : undefined
                          }
                        >
                          {figsExercice.map((f) => (
                            <FigureSujet key={f.cle} figure={f} />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. بطاقة التعليمة الحالية + خطوات منهجية البوصلة الأربع */}
      {consigne && guide && diagnostic && (
        <section className="carte p-4 sm:p-5" aria-label="مساحة الحلّ بمنهجية البوصلة">
          {/* شريط التنقّل بين أسئلة التمرين */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="التنقّل بين تعليمات التمرين"
            >
              {consignesDeExo.map((c, idx) => {
                const cCle = cleConsigne(c);
                const cNiv = evaluations[cCle];
                const estActive = idx === safeIdx;
                return (
                  <button
                    key={cCle}
                    type="button"
                    onClick={() => allerQuestion(exoActif, idx)}
                    aria-current={estActive ? 'step' : undefined}
                    className={`flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-extrabold tnum transition-colors ${
                      estActive
                        ? 'border-forest bg-forest text-paper'
                        : cNiv === 2
                          ? 'border-forest/40 bg-sage-soft text-forest-deep'
                          : cNiv === 1
                            ? 'border-honey-line bg-honey-soft text-honey-ink'
                            : 'border-line bg-cream text-ink-soft hover:border-forest/40'
                    }`}
                  >
                    <span>{nb(idx + 1)}</span>
                    {cNiv === 2 && !estActive && (
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="tnum text-xs font-extrabold text-honey-ink">
              {consigne.points !== null ? `${nb(consigne.points)} نقطة` : 'تعليمة موجّهة'}
            </span>
          </div>

          {/* نصّ التعليمة مع شارات الأفعال الأدائية الدقيقة */}
          <div className="mt-3.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-extrabold text-forest">
                التعليمة {nb(safeIdx + 1)} من {nb(consignesDeExo.length)} · الفعل الأدائي:
              </span>
              {guide.verbesBadges.map((v) => (
                <span
                  key={v}
                  className="rounded-md bg-sage-soft px-2 py-0.5 text-[11px] font-extrabold text-forest-deep"
                >
                  {v}
                </span>
              ))}
            </div>
            <h3
              className={`font-naskh mt-1.5 font-extrabold leading-relaxed text-ink ${
                modePapier ? 'text-xl sm:text-2xl' : 'text-lg'
              }`}
            >
              <ConsigneCliquableXRay
                texte={consigne.texte}
                verbeFallback={guide.verbePrincipal}
                onOuvrirXRay={ouvrirXRay}
              />
            </h3>
            <p className="mt-1 text-[11px] font-bold text-mute">
              اضغط على أيّ فعل مسطّر لكشف خطّته الفورية والفخّ رقم 1 دون مغادرة السؤال.
            </p>
          </div>

          {/* شريط خطوات «منهجية البوصلة» الأربع */}
          <div
            className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-cream p-1 sm:grid-cols-4"
            role="tablist"
            aria-label="خطوات منهجية البوصلة لحلّ التعليمة"
          >
            {(
              [
                [1, '1. فكّ التعليمة'],
                [2, '2. الدليل والصيغ'],
                [3, '3. ابنِ جوابك'],
                [4, '4. صحّح كأستاذ'],
              ] as const
            ).map(([num, label]) => {
              const active = etapeBoussole === num;
              return (
                <button
                  key={num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEtapeBoussole(num)}
                  className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-forest text-paper'
                      : 'text-ink-soft hover:bg-paper hover:text-forest'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* ── الخطوة 1: فكّ التعليمة ── */}
          {etapeBoussole === 1 && (
            <div className="mt-4 space-y-3 rounded-2xl border border-line bg-cream/65 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                  <Compass size={15} strokeWidth={2.4} aria-hidden="true" />
                  تشريح البوصلة للتعليمة
                </span>
                <span
                  className={`font-extrabold ${
                    guide.typeTache === 'complexe' ? 'text-honey-ink' : 'text-forest'
                  }`}
                >
                  {guide.libelleTypeTache}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-ink-soft">{guide.raisonTypeTache}</p>

              {guide.alerteCameleon && (
                <div className="flex items-start gap-2 rounded-xl border border-honey-line bg-honey-soft/75 p-3 text-xs font-bold leading-relaxed text-honey-ink">
                  <AlertTriangle
                    size={16}
                    strokeWidth={2.4}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{guide.alerteCameleon}</span>
                </div>
              )}

              <div className="border-t border-line pt-3">
                <p className="text-xs font-extrabold text-ink">خطّة ورقة الإجابة الرسمية:</p>
                <ol className="mt-2 space-y-2 text-xs leading-relaxed text-ink-soft">
                  {guide.planFeuilleExamen.map((etape, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sage-soft text-[11px] font-black text-forest tnum">
                        {nb(i + 1)}
                      </span>
                      <span>{etape.replace(/^\d+\.\s*/, '')}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setTiroir({ texte: consigne.texte, verbe: guide.verbePrincipal })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-extrabold text-forest hover:underline"
                >
                  <BookOpen size={14} strokeWidth={2.3} aria-hidden="true" />
                  <span>بطاقات الدرس المرتبطة</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEtapeBoussole(2)}
                  className="btn btn-primary min-h-[40px] px-4 text-xs"
                >
                  التالي: الصيغ المضمونة والفخاخ ←
                </button>
              </div>
            </div>
          )}

          {/* ── الخطوة 2: استخرج الدليل والصيغ المضمونة ── */}
          {etapeBoussole === 2 && (
            <div className="mt-4 space-y-3 rounded-2xl border border-line bg-cream/65 p-4">
              <div>
                <p className="text-xs font-extrabold text-forest">
                  صيغ منهجية البوصلة التي تضمن لك النقطة:
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink">
                  {guide.formulesGaranties.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2
                        size={15}
                        strokeWidth={2.3}
                        className="mt-0.5 shrink-0 text-forest"
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-line pt-3">
                <p className="text-xs font-extrabold text-honey-ink">
                  فخاخ تُضيّع النقطة في التصحيح الرسمي:
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-soft">
                  {guide.piegesAEviter.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle
                        size={14}
                        strokeWidth={2.3}
                        className="mt-0.5 shrink-0 text-honey-ink"
                        aria-hidden="true"
                      />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {onOuvrirBriques ? (
                  <button
                    type="button"
                    onClick={onOuvrirBriques}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-extrabold text-forest hover:underline"
                  >
                    <Sparkles size={14} strokeWidth={2.3} aria-hidden="true" />
                    <span>ورشة بناء الجواب باللبنات</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEtapeBoussole(1)}
                    className="text-xs font-bold text-mute hover:text-ink"
                  >
                    → رجوع لتفكيك التعليمة
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setEtapeBoussole(3)}
                  className="btn btn-primary min-h-[40px] px-4 text-xs"
                >
                  التالي: ابنِ جوابك ←
                </button>
              </div>
            </div>
          )}

          {/* ── الخطوة 3: ابنِ جوابك ── */}
          <div
            ref={zoneReponseRef}
            className="mt-4 space-y-3 rounded-2xl border border-line bg-paper p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-ink">
                3. بناء الجواب بمنهجية البوصلة
              </p>
              {!modePapier && (
                <button
                  type="button"
                  onClick={() => {
                    const nextText = brouillon.trim()
                      ? `${brouillon.trim()}\n\n${guide.modeleRedaction}`
                      : guide.modeleRedaction;
                    onBrouillon(cle, nextText);
                    setEtapeBoussole(3);
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-forest/35 bg-sage-soft/60 px-2.5 text-[11px] font-extrabold text-forest transition-colors hover:bg-forest hover:text-paper"
                >
                  <Sparkles size={13} strokeWidth={2.3} aria-hidden="true" />
                  <span>أدرج قالب البوصلة</span>
                </button>
              )}
            </div>

            {modePapier ? (
              <div
                data-testid="desk-copilot-card"
                className="space-y-3 rounded-2xl border-2 border-forest/35 bg-sage-soft/25 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black text-forest-deep">
                      مرافق الورقة المزدوجة (وضع المكتب الهادئ)
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">
                      ضع الهاتف أمامك وحرّر على ورقتك الحقيقية — بلا كتابة متعبة على الشاشة.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-line bg-paper px-2.5 py-1.5">
                    <Clock size={14} className="text-forest" aria-hidden="true" />
                    <span className="tnum text-sm font-black text-ink" data-testid="desk-stopwatch">
                      <BdiLtr>{formaterChronoDesk(chronoSecondes)}</BdiLtr>
                    </span>
                    <button
                      type="button"
                      onClick={() => setChronoActif((a) => !a)}
                      aria-label={chronoActif ? 'إيقاف المؤقّت مؤقّتًا' : 'تشغيل المؤقّت'}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-cream text-ink-soft hover:border-forest hover:text-forest"
                    >
                      {chronoActif ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChronoSecondes(0)}
                      aria-label="إعادة ضبط المؤقّت"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-cream text-ink-soft hover:border-forest hover:text-forest"
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* تلميح المرشد السريع بلمسة واحدة */}
                <div>
                  <button
                    type="button"
                    data-testid="btn-desk-hint"
                    onClick={() => setIndiceDeskOuvert((o) => !o)}
                    aria-expanded={indiceDeskOuvert}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-honey-line bg-honey-soft/65 px-3 text-xs font-extrabold text-honey-ink transition-colors hover:bg-honey-soft"
                  >
                    <Lightbulb size={14} strokeWidth={2.3} aria-hidden="true" />
                    <span>{indiceDeskOuvert ? 'أخفِ تلميح المرشد' : 'تلميح المرشد السريع (خطّة + فخّ)'}</span>
                  </button>

                  {indiceDeskOuvert && (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-honey-line/60 bg-paper p-3 text-xs leading-relaxed">
                      <p className="font-extrabold text-forest">
                        خطّتك على الورقة ({guide.libelleTypeTache}):
                      </p>
                      <ol className="space-y-1 text-ink">
                        {guide.planFeuilleExamen.slice(0, 3).map((e, i) => (
                          <li key={i}>
                            <span className="tnum font-black text-forest">{nb(i + 1)}. </span>
                            {e.replace(/^\d+\.\s*/, '')}
                          </li>
                        ))}
                      </ol>
                      {guide.piegesAEviter[0] && (
                        <p className="rounded-lg bg-clay/10 px-2.5 py-1.5 font-bold text-clay">
                          ✕ الفخّ الممنوع: {guide.piegesAEviter[0]}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* زر التحويل المباشر للتصحيح الرسمي بـ 0.25 ن */}
                <button
                  type="button"
                  data-testid="btn-desk-finish-paper"
                  onClick={() => {
                    setChronoActif(false);
                    setCorrigeOuvert((prev) => ({ ...prev, [cle]: true }));
                    setEtapeBoussole(4);
                    setTimeout(() => {
                      zoneCorrigeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 50);
                  }}
                  className="btn btn-primary min-h-[48px] w-full text-sm font-black"
                >
                  أنهيت الكتابة على ورقتي ← صحّح بـ 0.25 ن
                </button>
              </div>
            ) : (
              <>
                <label className="block">
                  <span className="text-[11px] font-bold text-mute">
                    مسوّدتك للتعليمة {nb(safeIdx + 1)} (تُحفظ محليًّا على جهازك)
                  </span>
                  <textarea
                    value={brouillon}
                    onChange={(e) => onBrouillon(cle, e.target.value)}
                    rows={guide.estTexteScientifique ? 6 : 4}
                    placeholder="طبّق خطوات البوصلة: استغلال الوثيقة ← استنتاج جزئي ← ربط سببي..."
                    className="mt-1.5 w-full rounded-xl border border-line bg-cream/40 px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-forest focus:bg-paper focus:outline-none"
                  />
                </label>

                {/* فاحص منهجية البوصلة الفوري */}
                <div className="rounded-xl border border-line bg-cream/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-ink">فاحص هيكلة البوصلة</span>
                    <span className="tnum font-extrabold text-forest">
                      {nb(diagnostic.scoreCriteres)} / {nb(diagnostic.totalCriteres)} مؤشّرات منهجية
                    </span>
                  </div>

                  {diagnostic.estGabaritVide && (
                    <p
                      role="status"
                      className="mt-2 rounded-lg border border-honey-line bg-honey-soft/75 px-2.5 py-1.5 text-[11px] font-extrabold text-honey-ink"
                    >
                      قالب مُدرج — أكمل محتواه من السند والوثائق ليبدأ التقييم المنهجي.
                    </p>
                  )}

                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-3">
                    {diagnostic.criteres.map((cr) => (
                      <li
                        key={cr.id}
                        className={`flex items-center gap-1.5 text-[11px] font-bold ${
                          cr.ok ? 'text-forest' : 'text-mute'
                        }`}
                      >
                        <CheckCircle2
                          size={14}
                          strokeWidth={2.4}
                          className={cr.ok ? 'shrink-0 text-forest' : 'shrink-0 opacity-40'}
                          aria-hidden="true"
                        />
                        <span>{cr.label}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] font-semibold text-ink-soft">
                    {diagnostic.conseilCourt}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* ── الخطوة 4: صحّح كأستاذ ── */}
          <div
            ref={zoneCorrigeRef}
            className="mt-4 space-y-3 rounded-2xl border border-line bg-cream/55 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-ink">
                4. صحّح كأستاذ — قارن بعناصر الإجابة الرسمية
              </p>
              <button
                type="button"
                onClick={() => {
                  setCorrigeOuvert((prev) => ({ ...prev, [cle]: !prev[cle] }));
                  setEtapeBoussole(4);
                }}
                aria-expanded={estCorrigeVisible}
                className="btn btn-secondary min-h-[38px] px-3.5 text-xs"
              >
                {estCorrigeVisible ? 'أخفِ عناصر الإجابة' : 'اكشف عناصر الإجابة الرسمية'}
              </button>
            </div>

            {estCorrigeVisible && (
              <div className="rounded-xl border border-honey-line bg-paper p-3.5">
                {consigne.attendu.length > 0 ? (
                  <>
                    <p className="text-[11px] font-extrabold text-honey-ink">
                      اضغط على كل عنصر توفّر في إجابتك ليُحدَّث تقييمك الذاتي تلقائيًّا:
                    </p>
                    <ul className="mt-2 space-y-2">
                      {consigne.attendu.map((item, k) => {
                        const ptKey = `${cle}#${k}`;
                        const coche = Boolean(pointsCoches[ptKey]);
                        return (
                          <li key={ptKey}>
                            <button
                              type="button"
                              onClick={() => basculerPointAttendu(ptKey)}
                              aria-pressed={coche}
                              className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-right text-xs leading-relaxed transition-colors ${
                                coche
                                  ? 'border-forest/45 bg-sage-soft/50 font-bold text-forest-deep'
                                  : 'border-line bg-cream/50 text-ink hover:border-forest/35'
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                                  coche
                                    ? 'border-forest bg-forest text-paper'
                                    : 'border-line bg-paper text-transparent'
                                }`}
                                aria-hidden="true"
                              >
                                <Check size={12} strokeWidth={3} />
                              </span>
                              <span className="flex-1">
                                <ScientificText text={item} />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <p className="text-xs text-mute">
                    لا توجد عناصر إجابة نصّية منشورة لهذه التعليمة بعد — اعتمد على خطّة البوصلة في
                    الخطوة 1 لتقييم هيكلة إجابتك.
                  </p>
                )}
              </div>
            )}

            {/* أزرار التقييم الذاتي 0 / 1 / 2 في شبكة متوازنة من 3 أعمدة */}
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-bold text-mute">تقييمك الذاتي:</p>
              <div
                className="grid grid-cols-3 gap-1.5"
                role="group"
                aria-label="قيّم إجابتك"
              >
                {([0, 1, 2] as NiveauMaitrise[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => evaluerAvecRadar(n)}
                    aria-pressed={niveau === n}
                    className={`min-h-[40px] rounded-xl border px-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                      niveau === n
                        ? 'border-forest bg-forest text-paper'
                        : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-forest'
                    }`}
                  >
                    {nb(n)} · {LIBELLE_NIVEAU[n]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* شريط السابق / التالي بين التعليمات */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5">
            <button
              type="button"
              onClick={allerPrecedente}
              disabled={estPremiereGlobale}
              className="btn btn-ghost min-h-[42px] gap-1 px-3 text-xs disabled:opacity-40"
            >
              <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
              <span>السابقة</span>
            </button>

            <span className="tnum text-xs font-bold text-mute">
              {NOMS_EXERCICES[exoActif - 1]} · {nb(safeIdx + 1)} / {nb(consignesDeExo.length)}
            </span>

            <button
              type="button"
              onClick={allerSuivante}
              disabled={estDerniereGlobale}
              className="btn btn-primary min-h-[42px] gap-1 px-3.5 text-xs disabled:opacity-40"
            >
              <span>التالية</span>
              <ChevronLeft size={16} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* 4. أولويات استرجاع النقاط */}
      {reprises.length > 0 && totalEvaluees > 0 && (
        <section className="carte p-4" aria-label="أقرب النقاط للاسترجاع">
          <p className="text-xs font-extrabold text-forest">
            أقرب التعليمات التي ترفع نقطتك فورًا
          </p>
          <ul className="mt-2 divide-y divide-line text-xs">
            {reprises.slice(0, 4).map((c) => {
              const exList = grille.consignes.filter((x) => x.exercice === c.exercice);
              const qIdx = exList.findIndex((x) => cleConsigne(x) === cleConsigne(c));
              const cGuide = preparerBoussoleConsigne(c.verbe, c.texte);
              return (
                <li key={cleConsigne(c)} className="flex items-center justify-between gap-2 py-2">
                  <span className="min-w-0 truncate font-bold text-ink">
                    التمرين {nb(c.exercice)} · «{cGuide.verbePrincipal}»{' '}
                    {c.points !== null ? `(${nb(c.points)} ن)` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => allerQuestion(c.exercice, Math.max(0, qIdx))}
                    className="shrink-0 text-xs font-extrabold text-forest hover:underline"
                  >
                    أعدها بالبوصلة ←
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* درج «البوصلة · مصدر حيّ» */}
      <dialog
        ref={dialogue}
        aria-label="البوصلة · مصدر حيّ"
        dir="rtl"
        onCancel={(e) => {
          e.preventDefault();
          setTiroir(null);
        }}
        onClose={() => setTiroir(null)}
        className="fixed inset-0 m-auto max-h-none w-[min(100%,44rem)] max-w-none border-0 bg-paper p-0 backdrop:bg-black/60"
      >
        <div className="flex h-[88dvh] flex-col">
          {tiroir && (
            <TiroirBoussole
              document={`${sujet.id} · ${tiroir.texte}`}
              verbe={tiroir.verbe}
              etat={etat}
              onFermer={() => {
                dialogue.current?.close();
                setTiroir(null);
              }}
            />
          )}
        </div>
      </dialog>
      <XRayConsigneSheet selection={selectionXRay} onFermer={fermerXRay} />
    </div>
  );
}
