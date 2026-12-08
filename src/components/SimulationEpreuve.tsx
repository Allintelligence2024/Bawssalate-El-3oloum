// محاكاة إمتحان رسمي — 270 د (4 سا 30 د) في ظروف قاعة الامتحان الحقيقية:
//   • مسوّدات وتقييمات معزولة عن جلسات التدريب السابقة (ورقة بيضاء عند كل محاكاة)
//   • عرض السند والوثائق المرسومة للتمرين النشط داخل المحاكاة
//   • قفل عناصر الإجابة والسلّم طوال فترة الامتحان، ثم فتحها كاملة للمراجعة بعد إنهاء المحاكاة
//   • الساعة لا تتوقّف عند الصفر بل تمرّ إلى «تجاوز» لتقيس الوقت الفعلي بدقة

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock, Lock } from 'lucide-react';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import { figuresDe } from '../data/figuresSujets';
import type { NiveauMaitrise } from '../utils/entrainement';
import { construireGrille, cleConsigne } from '../utils/entrainement';
import { preparerBoussoleConsigne } from '../utils/boussoleSujet';
import {
  allouerTemps,
  alerte,
  conclureSimulation,
  formatDuree,
  syntheseAr,
  DUREE_BAC_MIN,
  MINUTES_CHOIX,
  MINUTES_REVISION_FINALE,
  MINUTES_RELECTURE,
} from '../utils/simulation';
import { nb } from '../utils/dates';
import FigureSujet from './FigureSujet';
import { ScientificText } from './BdiLtr';

interface Props {
  sujet: SujetOfficiel;
  evaluations: Record<string, NiveauMaitrise>;
  brouillons: Record<string, string>;
  onEvaluer: (cle: string, niveau: NiveauMaitrise) => void;
  onBrouillon: (cle: string, texte: string) => void;
  onFermer: () => void;
}

const LIBELLE_ALERTE = {
  calme: 'text-ink',
  attention: 'text-forest-deep font-bold',
  depasse: 'text-clay font-bold',
} as const;

const NOMS_EXERCICES = ['التمرين الأول', 'التمرين الثاني', 'التمرين الثالث'];

export default function SimulationEpreuve({
  sujet,
  evaluations: _parentEvaluations,
  brouillons: _parentBrouillons,
  onEvaluer,
  onBrouillon,
  onFermer,
}: Props) {
  // نتجاهل مسوّدات وتقييمات التدريب السابقة عمدًا لضمان محاكاة بظروف امتحان حقيقية
  void _parentEvaluations;
  void _parentBrouillons;

  const grille = useMemo(() => construireGrille(sujet), [sujet]);
  const figures = useMemo(() => figuresDe(sujet.id), [sujet.id]);
  const [dureeChoisie, setDureeChoisie] = useState(DUREE_BAC_MIN);
  const allocations = useMemo(() => allouerTemps(sujet, dureeChoisie), [sujet, dureeChoisie]);

  const [lancee, setLancee] = useState(false);
  const [restant, setRestant] = useState(DUREE_BAC_MIN * 60);
  const [enPause, setEnPause] = useState(false);
  const echeance = useRef<number>(0);
  const restantAuLancement = useRef<number>(DUREE_BAC_MIN * 60);
  const [termine, setTermine] = useState(false);
  const [exerciceCourant, setExerciceCourant] = useState<number>(sujet.exercices[0]?.numero ?? 1);
  const [exoRevue, setExoRevue] = useState<number>(sujet.exercices[0]?.numero ?? 1);
  const [relectureFaite, setRelectureFaite] = useState(false);
  const [modePapier, setModePapier] = useState(false);

  // حالة معزولة للمحاكاة الحالية فقط (تبدأ فارغة تمامًا)
  const [simBrouillons, setSimBrouillons] = useState<Record<string, string>>({});
  const [simTermines, setSimTermines] = useState<Record<string, boolean>>({});
  const [simEvaluations, setSimEvaluations] = useState<Record<string, NiveauMaitrise>>({});
  const [corrigeOuvert, setCorrigeOuvert] = useState<Record<string, boolean>>({});

  const passages = useRef<Map<number, number>>(new Map());
  const entreeExercice = useRef<number>(Date.now());

  const al = alerte(restant);
  const allocationCourante = allocations.find((a) => a.numero === exerciceCourant);
  const exerciceObj = sujet.exercices.find((e) => e.numero === exerciceCourant);
  const figsExercice = useMemo(
    () => figures.filter((f) => f.cle.includes(`-e${exerciceCourant}-`)),
    [figures, exerciceCourant],
  );

  useEffect(() => {
    if (!lancee || enPause || termine) return;
    const recalculer = () => setRestant(Math.round((echeance.current - Date.now()) / 1000));
    recalculer();
    const id = setInterval(recalculer, 1000);
    document.addEventListener('visibilitychange', recalculer);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', recalculer);
    };
  }, [lancee, enPause, termine]);

  function quitterExercice() {
    const minutes = (Date.now() - entreeExercice.current) / 60_000;
    passages.current.set(exerciceCourant, (passages.current.get(exerciceCourant) ?? 0) + minutes);
    entreeExercice.current = Date.now();
  }

  function changerExercice(n: number) {
    if (n === exerciceCourant) return;
    quitterExercice();
    setExerciceCourant(n);
  }

  function demarrerSimulation() {
    setSimBrouillons({});
    setSimTermines({});
    setSimEvaluations({});
    setCorrigeOuvert({});
    passages.current.clear();
    setRelectureFaite(false);
    setEnPause(false);
    setTermine(false);
    setExerciceCourant(sujet.exercices[0]?.numero ?? 1);
    setExoRevue(sujet.exercices[0]?.numero ?? 1);
    restantAuLancement.current = dureeChoisie * 60;
    echeance.current = Date.now() + dureeChoisie * 60_000;
    setRestant(dureeChoisie * 60);
    entreeExercice.current = Date.now();
    setLancee(true);
  }

  function conclure() {
    quitterExercice();
    setTermine(true);
  }

  function marquerBrouillonSimu(cle: string, texte: string) {
    setSimBrouillons((prev) => ({ ...prev, [cle]: texte }));
  }

  function evaluerPostExamen(cle: string, niveau: NiveauMaitrise) {
    setSimEvaluations((prev) => ({ ...prev, [cle]: niveau }));
    onEvaluer(cle, niveau);
    const brouillonSim = simBrouillons[cle]?.trim();
    if (brouillonSim) {
      onBrouillon(cle, brouillonSim);
    }
  }

  const consignesCourantes = grille.consignes.filter((c) => c.exercice === exerciceCourant);
  const consignesRevue = grille.consignes.filter((c) => c.exercice === exoRevue);
  const estConsigneComplete = (cle: string) =>
    Boolean(simTermines[cle] || (simBrouillons[cle]?.trim().length ?? 0) >= 8);

  const constats = allocations.map((a) => ({
    numero: a.numero,
    minutesPassees: passages.current.get(a.numero) ?? 0,
    termine: grille.consignes
      .filter((c) => c.exercice === a.numero)
      .every((c) => estConsigneComplete(cleConsigne(c))),
  }));
  const resultat = conclureSimulation(
    allocations,
    constats,
    Math.max(0, (dureeChoisie * 60 - restant) / 60),
    relectureFaite,
  );

  // تجميع التعليمات حسب أجزاء التمرين لعرض السند في موضعه الصحيح
  const partiesAvecConsignes = useMemo(() => {
    if (!exerciceObj) return [];
    return exerciceObj.parties.map((partie, pIdx) => ({
      partie,
      pIdx,
      consignes: consignesCourantes.filter((c) => c.partie === pIdx),
    }));
  }, [exerciceObj, consignesCourantes]);

  // ── شاشة الإعداد قبل الانطلاق ──
  if (!lancee) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow">
            محاكاة اختبار رسمي — دورة {nb(sujet.annee)} · الموضوع {nb(sujet.numero)}
          </p>
          <button type="button" onClick={onFermer} className="chip text-xs font-bold">
            رجوع
          </button>
        </div>

        <p className="rounded-xl border border-gold/40 bg-gold-soft/30 px-3 py-2.5 text-xs leading-relaxed text-forest-deep">
          تبدأ المحاكاة <strong>بورقة بيضاء معزولة</strong> عن تدريباتك السابقة، مع السند والوثائق
          المرسومة. يُقفَل التصحيح والسلّم طوال الامتحان ويُفتحان فور الضغط على «أنهِ المحاكاة».
        </p>

        <div className="rounded-xl border border-line bg-paper p-3.5">
          <p className="text-xs font-extrabold text-ink">
            توزيع الوقت على التمارين (بحسب سلّم النقاط الرسمي)
          </p>
          <ul className="mt-2 space-y-1.5">
            {allocations.map((a) => (
              <li key={a.numero} className="flex justify-between text-xs text-mute">
                <span className="font-bold text-ink-soft">
                  {NOMS_EXERCICES[a.numero - 1] ?? `التمرين ${nb(a.numero)}`} · {nb(a.bareme)} ن
                </span>
                <span className="tnum">
                  {nb(a.minutes)} د (إلى الدقيقة {nb(a.finConseillee)})
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-mute">
            خارج التحرير تُحفظ {nb(MINUTES_CHOIX)} د لاختيار الموضوع و{nb(MINUTES_REVISION_FINALE)} د للمراجعة النهائية (المجموع {nb(MINUTES_RELECTURE)} د).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[DUREE_BAC_MIN, 180, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDureeChoisie(d);
                setRestant(d * 60);
              }}
              className={`chip min-h-[38px] text-xs font-extrabold ${
                dureeChoisie === d ? 'border-forest bg-sage-soft/60 text-forest-deep' : ''
              }`}
              aria-pressed={dureeChoisie === d}
            >
              {nb(d)} دقيقة
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-forest/30 bg-sage-soft/30 p-3.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs">
            <input
              type="checkbox"
              checked={modePapier}
              onChange={(e) => setModePapier(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line"
            />
            <span>
              <span className="block font-extrabold text-forest-deep">
                وضع الورقة والقلم (الورقة المزدوجة) — مُوصى به للبكالوريا
              </span>
              <span className="mt-0.5 block leading-relaxed text-ink-soft">
                تكتب بالقلم على ورقة مزدوجة مع المؤقّت والوثائق، ثم تراجع إجابتك بالسلّم الرسمي
                بعد إنهاء المحاكاة.
              </span>
            </span>
          </label>
        </div>

        <button
          type="button"
          onClick={demarrerSimulation}
          className="btn-gold min-h-[46px] w-full px-3 py-2 text-sm font-extrabold"
        >
          {modePapier ? 'ابدأ المحاكاة على الورقة المزدوجة ←' : 'ابدأ المحاكاة الآن ←'}
        </button>
      </div>
    );
  }

  // ── شاشة ما بعد المحاكاة: حصيلة الوقت + فتح التصحيح والسلّم للمراجعة الذاتية ──
  if (termine) {
    const nbEvalueesPost = Object.keys(simEvaluations).length;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow">حصيلة المحاكاة والتصحيح الرسمي</p>
          <button type="button" onClick={onFermer} className="chip text-xs font-bold">
            رجوع للموضوع
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-4">
          <p className="text-sm font-bold leading-relaxed text-ink">{syntheseAr(resultat)}</p>
          <ul className="mt-3 grid gap-1.5 text-xs text-mute sm:grid-cols-3">
            <li className="rounded-xl bg-cream px-3 py-2 tnum">
              الوقت المستغرق: <strong className="text-ink">{nb(resultat.minutesUtilisees)} د</strong>
            </li>
            <li className="rounded-xl bg-cream px-3 py-2 tnum">
              التمارين المنجزة:{' '}
              <strong className="text-ink">
                {nb(resultat.exercicesTermines)} / {nb(resultat.exercicesTotal)}
              </strong>
            </li>
            <li className="rounded-xl bg-cream px-3 py-2">
              المراجعة الأخيرة:{' '}
              <strong className="text-ink">{relectureFaite ? 'تمّت ✓' : 'لم تتمّ'}</strong>
            </li>
          </ul>
          {resultat.depassements.length > 0 && (
            <ul className="mt-2.5 space-y-1 text-xs font-bold text-clay">
              {resultat.depassements.map((d) => (
                <li key={d.numero}>
                  تجاوزت الوقت في {NOMS_EXERCICES[d.numero - 1] ?? `التمرين ${nb(d.numero)}`} بـ
                  {nb(d.minutesEnPlus)} دقيقة.
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* التصحيح الرسمي والسلّم — مفتوح الآن بعد نهاية الامتحان */}
        <section className="space-y-3 rounded-2xl border border-forest/25 bg-paper p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-forest-deep">
                عناصر التصحيح والسلّم الرسمي (مفتوح الآن)
              </h3>
              <p className="mt-0.5 text-[11px] text-mute">
                قارن ورقتك بكل عنصر وقيّم نفسك بصدق ({nb(nbEvalueesPost)} /{' '}
                {nb(grille.consignes.length)} تعليمة مقيّمة).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-cream p-1">
            {sujet.exercices.map((ex) => (
              <button
                key={ex.numero}
                type="button"
                onClick={() => setExoRevue(ex.numero)}
                className={`min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${
                  exoRevue === ex.numero
                    ? 'bg-forest text-paper'
                    : 'text-ink-soft hover:bg-paper hover:text-forest'
                }`}
              >
                {NOMS_EXERCICES[ex.numero - 1] ?? `التمرين ${nb(ex.numero)}`}
              </button>
            ))}
          </div>

          <ul className="space-y-3">
            {consignesRevue.map((c, idx) => {
              const cle = cleConsigne(c);
              const guide = preparerBoussoleConsigne(c.verbe, c.texte);
              const niveau = simEvaluations[cle];
              const ouvert = corrigeOuvert[cle] ?? true;
              const brouillon = simBrouillons[cle] ?? '';
              const ptsBareme = c.points ?? 0;

              return (
                <li key={cle} className="rounded-xl border border-line bg-cream/40 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-forest-deep">
                        {nb(idx + 1)}.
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
                    <span className="tnum text-xs font-extrabold text-honey-ink">
                      {ptsBareme > 0 ? `${nb(ptsBareme)} ن` : 'تعليمة موجّهة'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    <ScientificText text={c.texte} />
                  </p>

                  {brouillon.trim() && (
                    <div className="mt-2 rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink-soft">
                      <span className="font-extrabold text-forest">إجابتك في المحاكاة: </span>
                      <p className="mt-0.5 whitespace-pre-wrap leading-relaxed">{brouillon}</p>
                    </div>
                  )}

                  {c.attendu.length > 0 && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCorrigeOuvert((prev) => ({ ...prev, [cle]: !ouvert }))
                        }
                        className="text-xs font-extrabold text-forest hover:underline"
                      >
                        {ouvert ? 'أخفِ عناصر الإجابة ▴' : 'أظهر عناصر الإجابة الرسمية ▾'}
                      </button>
                      {ouvert && (
                        <div className="mt-2 rounded-lg border border-gold/40 bg-gold-soft/30 px-3 py-2 text-xs leading-relaxed text-forest-deep">
                          <ul className="list-disc space-y-1 ps-4">
                            {c.attendu.map((a, k) => (
                              <li key={k}>
                                <ScientificText text={a} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                    {([0, 1, 2] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => evaluerPostExamen(cle, n)}
                        className={`min-h-[38px] rounded-lg border px-2 text-[11px] font-extrabold transition-colors ${
                          niveau === n
                            ? 'border-forest bg-forest text-paper'
                            : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                        }`}
                        aria-pressed={niveau === n}
                      >
                        {n === 0 ? '0 · لم أصل' : n === 1 ? '1 · جزئيّ' : '2 · مطابق'}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={demarrerSimulation}
            className="btn btn-secondary flex-1 text-sm"
          >
            إعادة محاكاة جديدة
          </button>
          <button type="button" onClick={onFermer} className="btn btn-primary flex-1 text-sm">
            إنهاء والعودة للموضوع
          </button>
        </div>
      </div>
    );
  }

  // ── شاشة الامتحان الجارية (التصحيح مقفول، السند والوثائق ظاهرة، المسوّدة بيضاء ومعزولة) ──
  return (
    <div className="space-y-3.5">
      <div className="sticky top-14 z-10 rounded-2xl border border-line bg-paper/95 p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={`inline-flex items-center gap-1.5 text-sm tnum ${LIBELLE_ALERTE[al]}`} aria-live="off">
            <Clock className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>
              {al === 'depasse' ? 'تجاوز الوقت: +' : 'المتبقّي: '}
              {formatDuree(al === 'depasse' ? -restant : restant)}
            </span>
          </p>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!enPause) {
                  restantAuLancement.current = Math.round((echeance.current - Date.now()) / 1000);
                  setRestant(restantAuLancement.current);
                  setEnPause(true);
                } else {
                  echeance.current = Date.now() + restantAuLancement.current * 1000;
                  setEnPause(false);
                }
              }}
              className="chip min-h-[36px] text-xs font-extrabold"
            >
              {enPause ? 'استئناف' : 'إيقاف'}
            </button>
            <button
              type="button"
              onClick={conclure}
              className="inline-flex min-h-[36px] items-center rounded-xl bg-forest px-3 text-xs font-extrabold text-paper hover:bg-forest-deep"
            >
              أنهِ المحاكاة
            </button>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {allocations.map((a) => (
            <button
              key={a.numero}
              type="button"
              onClick={() => changerExercice(a.numero)}
              className={`min-h-[38px] rounded-xl border px-2 py-1 text-center text-[11px] font-extrabold tnum transition-colors ${
                exerciceCourant === a.numero
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-cream text-ink-soft hover:border-forest/40'
              }`}
              aria-pressed={exerciceCourant === a.numero}
            >
              تمرين {nb(a.numero)} · {nb(a.minutes)} د
            </button>
          ))}
        </div>

        {allocationCourante && (
          <p className="mt-1.5 text-[11px] text-mute tnum">
            الوقت المنصوح به: {nb(allocationCourante.minutes)} د (تنهي التمرين عند الدقيقة{' '}
            {nb(allocationCourante.finConseillee)}).
          </p>
        )}
      </div>

      {enPause && (
        <p className="rounded-xl border border-honey-line bg-honey-soft/60 px-3 py-2 text-xs font-bold text-honey-ink" role="status">
          المحاكاة متوقّفة مؤقّتًا. الوقت لا يُحسب أثناء التوقّف.
        </p>
      )}

      {/* شريط وضع الورقة والقلم + تذكير قفل التصحيح */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-ink-soft">
          <Lock className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
          <span>التصحيح والسلّم يُفتحان بعد إنهاء المحاكاة</span>
        </span>
        <button
          type="button"
          onClick={() => setModePapier((v) => !v)}
          className="chip min-h-[34px] text-[11px] font-extrabold"
        >
          {modePapier ? 'الكتابة على الهاتف' : 'وضع الورقة والقلم'}
        </button>
      </div>

      {/* موضوع التمرين والوثائق المرسومة حاضرة داخل المحاكاة */}
      {exerciceObj && (
        <section className="space-y-3 rounded-2xl border border-line bg-paper p-4">
          <div>
            <p className="text-xs font-extrabold text-forest">
              {NOMS_EXERCICES[exerciceObj.numero - 1] ?? `التمرين ${nb(exerciceObj.numero)}`} ·{' '}
              {nb(exerciceObj.bareme)} نقاط
            </p>
            <h2 className="font-naskh mt-0.5 text-base font-black text-ink">
              <ScientificText text={exerciceObj.theme} />
            </h2>
          </div>

          {figsExercice.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-forest/20 bg-sage-soft/20 p-3">
              <p className="text-[11px] font-extrabold text-forest">
                وثائق التمرين ({nb(figsExercice.length)})
              </p>
              {figsExercice.map((f) => (
                <FigureSujet key={f.cle} figure={f} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* الأجزاء مع السند والتعليمات */}
      <div className="space-y-3">
        {partiesAvecConsignes.map(({ partie, pIdx, consignes }) => (
          <div key={pIdx} className="space-y-2.5 rounded-2xl border border-line bg-paper p-3.5">
            {partie.titre && (
              <p className="text-xs font-extrabold text-forest">{partie.titre}</p>
            )}
            {partie.contexte && (
              <p className="rounded-xl border border-line bg-cream/70 px-3 py-2.5 text-xs leading-relaxed text-ink">
                <span className="font-extrabold text-forest">السند: </span>
                <ScientificText text={partie.contexte} />
              </p>
            )}

            <ul className="space-y-3">
              {consignes.map((c) => {
                const cle = cleConsigne(c);
                const guide = preparerBoussoleConsigne(c.verbe, c.texte);
                const ptsBareme = c.points ?? 0;
                const cocheFait = Boolean(simTermines[cle]);
                return (
                  <li key={cle} className="rounded-xl border border-line/80 bg-cream/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {guide.verbesBadges.map((v) => (
                          <span
                            key={v}
                            className="rounded-md bg-sage-soft px-2 py-0.5 text-[11px] font-extrabold text-forest-deep"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                      <span className="tnum text-xs font-extrabold text-honey-ink">
                        {ptsBareme > 0 ? `${nb(ptsBareme)} ن` : 'تعليمة موجّهة'}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-ink">
                      <ScientificText text={c.texte} />
                    </p>

                    {!modePapier ? (
                      <label className="mt-2.5 block text-[11px] font-bold text-mute">
                        مسوّدة الامتحان (معزولة لهذه الجلسة)
                        <textarea
                          value={simBrouillons[cle] ?? ''}
                          onChange={(e) => marquerBrouillonSimu(cle, e.target.value)}
                          rows={3}
                          placeholder="حرّر إجابتك كما في ورقة الامتحان..."
                          className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none"
                        />
                      </label>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setSimTermines((prev) => ({ ...prev, [cle]: !prev[cle] }))
                        }
                        aria-pressed={cocheFait}
                        className={`mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition-colors ${
                          cocheFait
                            ? 'border-forest bg-sage-soft/70 text-forest-deep'
                            : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                        }`}
                      >
                        {cocheFait ? (
                          <CheckCircle2 className="h-4 w-4 text-forest" aria-hidden="true" />
                        ) : (
                          <Check className="h-4 w-4 opacity-50" aria-hidden="true" />
                        )}
                        <span>
                          {cocheFait ? 'أُنجزت على الورقة المزدوجة ✓' : 'حدّد كمنجزة على الورقة'}
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-xs font-bold text-ink-soft">
        <input
          type="checkbox"
          checked={relectureFaite}
          onChange={(e) => setRelectureFaite(e.target.checked)}
          className="h-4 w-4 rounded border-line"
        />
        خصّصت وقتًا للمراجعة الأخيرة قبل التسليم
      </label>
    </div>
  );
}
