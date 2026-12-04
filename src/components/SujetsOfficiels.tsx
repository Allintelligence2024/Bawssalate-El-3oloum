// بنية مواضيع البكالوريا (P1.1) — تعرض هيكل كلّ موضوع (2013→2026): التمارين، السلّم، الأجزاء، التعليمات بأفعالها
// الإجرائية، الوحدة المستهدفة. لا وثائق مرسومة ولا PDF. المرحلة 2 (2023 فقط حاليًّا): وصف نصّي للوثائق وعناصر إجابة
// مختصرة بتصرّف من التصحيح الرسمي، مخفيّة افتراضيًّا خلف زرّ «أظهر عناصر الإجابة» (A-009).
import { useState } from 'react';
import { DUREE_BAC_MIN } from '../utils/simulation';
import { ANNEES_STRUCTUREES, LIBELLE_FIDELITE, SUJETS_OFFICIELS, fideliteDe, frequenceUnites, frequenceVerbes, type SujetOfficiel, type VerbeConsigne } from '../data/sujetsOfficiels';
import { situationDeUnite, type SituationSynthese } from '../data/syntheses';
import { corrigeDe, type PartieCorrigee } from '../data/sujetsCorriges';
import { aDesFigures, figuresDe, SUJETS_AVEC_FIGURES } from '../data/figuresSujets';
import FigureSujet from './FigureSujet';
import EntraineurSujet from './EntraineurSujet';
import { estEntrainable, type NiveauMaitrise } from '../utils/entrainement';
import { UNITES } from '../data/programme';
import { nb } from '../utils/dates';
import { IcoRetour } from './Icones';
// v0.11 — accès jamais verrouillé + atelier 1-2-3 par consigne.
import { accesSujet } from '../utils/accesSujets';
import { SUJETS_AVEC_BRIQUES } from '../data/briques';
import type { Etat } from '../types';

interface Props {
  onOuvrirSynthese: (s: SituationSynthese) => void;
  onOuvrirRecherche: (q: string) => void;
  onFermer: () => void;
  /** Ouvre le même exercice en mode « une consigne = une étape ». */
  onOuvrirPasAPas?: (sujetId: string, exercice: number) => void;
  /** §10.3 — évaluations et brouillons du mode entraîneur, persistés par l'appelant. */
  maitriseSujets?: Record<string, Record<string, NiveauMaitrise>>;
  brouillonsSujets?: Record<string, Record<string, string>>;
  onEvaluerConsigne?: (sujetId: string, cle: string, niveau: NiveauMaitrise) => void;
  onBrouillonConsigne?: (sujetId: string, cle: string, texte: string) => void;
  /** v0.11 — état de l'élève (couverture, cartes de leçons) pour l'accès et le tiroir. */
  etat?: Etat;
  /** « متابعة رغم ذلك » : l'appelant trace le choix. */
  onPasseOutreSujet?: (sujetId: string) => void;
  /** Ouvre l'atelier de briques du sujet (gabarit pilote). */
  onOuvrirBriques?: (sujetId: string) => void;
  /** Ouvre le parcours guidé du sujet complet (tous exercices, méthode 1-2-3). */
  onOuvrirGuide?: (sujetId: string) => void;
  /** Nombre de consignes déjà travaillées dans ce sujet (pour l'afficher sans mentir). */
  travaillees?: Record<string, number>;
  /** فتح محاكاة 4 سا و30 د بوضع الورقة والقلم مباشرة عند الدخول من التبويب */
  simulationDirecte?: boolean;
}

/** ما يتوقّعه المصحّح من كلّ فعل — صياغة قصيرة، لا نسبة ولا سلّم */
const ATTENDU: Partial<Record<VerbeConsigne, string>> = {
  'حلِّل': 'صف التغيّر (من… إلى…، بالأرقام) ثمّ استنتج جملة واحدة.',
  'قارن': 'نقاط التشابه ثمّ الاختلاف، في الشروط نفسها، ثمّ ما يدلّ عليه الفرق.',
  'فسِّر': 'اربط الملاحظة بآلية من الدرس: «لأنّ… فإنّ…».',
  'برِّر': 'حجّة من الوثيقة + حجّة من المعرفة تدعمان الرأي.',
  'اقترح فرضية': 'جملة قابلة للاختبار تبدأ بـ«ربّما/قد»، لا نتيجة مؤكّدة.',
  'ناقش': 'اختبر كلّ فرضية بنتيجة من الوثائق: تُقبل أو تُرفض ولماذا.',
  'نصّ علمي': 'مقدّمة (إشكال) · عرض مرتّب بالآليات · خاتمة تجيب عن الإشكال.',
  'مخطّط': 'أسهم مرقّمة بين عناصر مسمّاة، عنوان، وبيانات على كلّ سهم.',
  'رسم تخطيطي': 'رسم وظيفي بالبيانات كاملة والاتجاهات، لا رسم فنّي.',
  'استخلص': 'جملة تعميم من مجموع النتائج، لا إعادة سرد.',
  'استخرج': 'المعلومات الأساسية فقط، كلّ واحدة مقرونة بالوثيقة التي تدعمها.',
  'استدلّ': 'سلسلة: معطى → تفسير → نتيجة، خطوة خطوة.',
  'حدِّد': 'إجابة دقيقة مباشرة (اسم، قيمة، هدف) بلا شرح زائد.',
  'سمِّ': 'الاسم الدقيق كما في الدرس.',
  'تعرَّف': 'الاسم + العلامة التي تعرّفت بها عليه.',
  'بيِّن': 'أظهر العلاقة بمعطيات الوثيقة ومعرفتك، بترتيب منطقي.',
  'اشرح': 'الآلية خطوة بخطوة بمفردات الدرس.',
  'وضِّح': 'اجعل الفكرة واضحة بمثال أو بترتيب المراحل.',
  'نصيحة': 'نصيحة مبرّرة بالنتائج العلمية التي سبقت.',
  'استنتج': 'ما يلزم منطقيًّا من المعطيات، بجملة واحدة.',
};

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
  const [ouvert, setOuvert] = useState<VerbeConsigne | null>(null);
  const [montrerReponses, setMontrerReponses] = useState(false);
  const [enModeEntrainement, setEnModeEntrainement] = useState(Boolean(simulationDirecte));
  const [lancerSimu, setLancerSimu] = useState(Boolean(simulationDirecte));
  const corrige = corrigeDe(sujet.id);
  const figures = figuresDe(sujet.id);
  const exerciceCorrige = (numero: number) => corrige?.exercices.find((x) => x.numero === numero);
  const partieCorrigee = (numero: number, i: number): PartieCorrigee | undefined => exerciceCorrige(numero)?.parties[i];
  return (
    <div className="space-y-3">
      {enModeEntrainement && onEvaluerConsigne && onBrouillonConsigne ? (
        <EntraineurSujet
          sujet={sujet}
          evaluations={maitriseSujets?.[sujet.id] ?? {}}
          brouillons={brouillonsSujets?.[sujet.id] ?? {}}
          onEvaluer={(cle, niveau) => onEvaluerConsigne(sujet.id, cle, niveau)}
          onBrouillon={(cle, texte) => onBrouillonConsigne(sujet.id, cle, texte)}
          onFermer={() => {
            setEnModeEntrainement(false);
            setLancerSimu(false);
          }}
          simulationInitiale={lancerSimu}
          acces={etat ? accesSujet(etat, sujet.id) : undefined}
          onPasseOutre={onPasseOutreSujet ? () => onPasseOutreSujet(sujet.id) : undefined}
          // On n'affiche le bouton « briques » que si le sujet a réellement un gabarit :
          // un bouton qui mène à un état vide est un bouton mort. Le statut éditorial est
          // filtré plus loin, dans EcranBriques : un gabarit `a_valider_enseignant` ouvre une
          // porte d'aperçu explicite (« قيد مراجعة الأستاذ »), jamais un corrigé validé.
          onOuvrirBriques={
            onOuvrirBriques && SUJETS_AVEC_BRIQUES.includes(sujet.id)
              ? () => onOuvrirBriques(sujet.id)
              : undefined
          }
          etat={etat}
        />
      ) : (
      <>
      {onOuvrirGuide && (
        <button
          type="button"
          onClick={() => onOuvrirGuide(sujet.id)}
          className="btn--primaire w-full px-3 py-2.5 text-sm"
        >
          الموضوع كاملًا · خطوة بخطوة (1-2-3) ←
          {travaillees?.[sujet.id] !== undefined && (
            <span className="ms-2 text-[11px] font-normal opacity-80 tnum">
              ({nb(travaillees[sujet.id])} تعليمة عُملت)
            </span>
          )}
        </button>
      )}
      {estEntrainable(sujet.id) && onEvaluerConsigne && (
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setLancerSimu(false);
              setEnModeEntrainement(true);
            }}
            className="btn-gold min-h-[44px] w-full px-3 py-2 text-xs font-extrabold"
          >
            تدرّب على هذا الموضوع (خطوة بخطوة) ←
          </button>
          <button
            type="button"
            onClick={() => {
              setLancerSimu(true);
              setEnModeEntrainement(true);
            }}
            className="btn btn-secondary min-h-[44px] w-full px-3 py-2 text-xs font-extrabold"
          >
            محاكاة 4 سا 30 د (وضع الورقة والقلم)
          </button>
        </div>
      )}
      <p className="flex flex-wrap items-center gap-2 text-[11px] leading-relaxed text-mute">
        <span
          className={`chip text-[11px] font-bold ${figures.length > 0 ? 'border-forest/40 bg-sage-soft/70 text-forest-deep' : ''}`}
        >
          {figures.length > 0
            ? `وثائق مرسومة متاحة (${nb(figures.length)} أشكال) ✓`
            : 'هيكل نصّي فقط — بدون منحنيات مرسومة'}
        </span>
        <span
          className="chip text-[11px]"
          title={`أمانة النقل: ${LIBELLE_FIDELITE[fideliteDe(sujet)]}`}
        >
          نقْل: {fideliteDe(sujet) === 'a' ? 'من نصّ الورقة' : fideliteDe(sujet) === 'b' ? 'قراءة بالعين' : 'بالمعنى'}
        </span>
        {sujet.notes && <span>{sujet.notes}</span>}
      </p>
      {corrige && (
        <div className="rounded-xl border border-line bg-paper px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold">عناصر الإجابة متوفّرة لهذا الموضوع</p>
            <button type="button" onClick={() => setMontrerReponses((v) => !v)} className={`chip text-xs font-bold ${montrerReponses ? 'border-forest bg-sage-soft/60' : ''}`} aria-pressed={montrerReponses}>
              {montrerReponses ? 'أخفِ عناصر الإجابة' : 'أظهر عناصر الإجابة'}
            </button>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-mute">
            حاول الإجابة كتابةً أوّلًا، ثمّ قارن. العناصر مختصرة ومعاد صياغتها من مصادر منسوبة إلى {corrige.source} لم تُؤكَّد حقوق استخدامها أو مطابقتها كاملة؛ تحقّق من المصادر الرسمية ولا تعتبرها سلّمًا رسميًّا معتمدًا.
          </p>
        </div>
      )}
      {sujet.exercices.map((e) => {
        const figsExercice = figures.filter((f) => f.cle.includes(`-e${e.numero}-`));
        return (
        <section key={e.numero} className="card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-naskh text-lg font-bold">التمرين {['الأول', 'الثاني', 'الثالث'][e.numero - 1]}</h2>
            <span className="tnum shrink-0 rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-bold text-forest-deep">{nb(e.bareme)} نقاط</span>
          </div>
          {montrerReponses && exerciceCorrige(e.numero)?.baremeCorrige !== undefined && exerciceCorrige(e.numero)!.baremeCorrige !== e.bareme && (
            <p className="mt-1 rounded-lg bg-gold-soft/40 px-2.5 py-1 text-[11px] leading-relaxed text-forest-deep">
              عدّل التصحيح الرسمي سلّم هذا التمرين إلى {nb(exerciceCorrige(e.numero)!.baremeCorrige!)} نقاط بعد إلغاء بعض الأسئلة.
            </p>
          )}
          <p className="mt-1 text-sm font-bold text-forest">{e.theme}</p>
          <p className="mt-0.5 text-xs text-mute">{e.unites.map(titreUnite).join(' · ')}</p>
          {figsExercice.length > 0 && (
            <div className="mt-3 space-y-2.5 rounded-xl border border-forest/20 bg-sage-soft/20 p-2.5">
              <p className="eyebrow">وثائق هذا التمرين (رسوم أصلية للقراءة والتحليل)</p>
              {figsExercice.map((f) => <FigureSujet key={f.cle} figure={f} />)}
            </div>
          )}
          {onOuvrirPasAPas && (
            <button
              type="button"
              className="btn-mini mt-2"
              onClick={() => onOuvrirPasAPas(sujet.id, e.numero)}
            >
              خطوة بخطوة · {nb(e.parties.reduce((s2, p) => s2 + p.consignes.length, 0))} خطوات
            </button>
          )}
          <div className="mt-3 space-y-3">
            {e.parties.map((p, i) => (
              <div key={i} className="rounded-xl border border-line bg-paper p-3">
                {p.titre && <p className="eyebrow">{p.titre}</p>}
                {p.contexte && (
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {figsExercice.length > 0 ? 'السند (الوثيقة مرسومة أعلاه): ' : 'السند النصّي: '}{p.contexte}
                  </p>
                )}
                <ol className="mt-2 space-y-2">
                  {p.consignes.map((c, j) => (
                    <li key={j} className="text-sm leading-relaxed">
                      <button
                        type="button"
                        onClick={() => setOuvert(ouvert === c.verbe ? null : c.verbe)}
                        className={`chip me-2 align-middle text-[11px] font-bold ${ouvert === c.verbe ? 'border-forest bg-sage-soft/60' : ''}`}
                        title="ما المطلوب؟"
                      >
                        {c.verbe}
                      </button>
                      {c.texte}
                      {ouvert === c.verbe && ATTENDU[c.verbe] && (
                        <p className="mt-1 rounded-lg bg-sage-soft/50 px-2.5 py-1.5 text-xs text-forest-deep">ما يُنتظر: {ATTENDU[c.verbe]}</p>
                      )}
                      {montrerReponses && (() => {
                        const r = partieCorrigee(e.numero, i)?.reponses.find((x) => x.consigne === j);
                        return r ? (
                          <div className="mt-1.5 rounded-lg border border-gold/40 bg-gold-soft/30 px-2.5 py-2 text-xs leading-relaxed text-forest-deep">
                            <p className="font-bold">عناصر الإجابة{r.points === 0 ? ' · ملغى' : r.points !== undefined ? ` · ${nb(r.points)} ن` : ''}</p>
                            <ul className="mt-1 list-disc space-y-1 ps-4">
                              {r.attendu.map((a, k) => <li key={k}>{a}</li>)}
                            </ul>
                          </div>
                        ) : null;
                      })()}
                    </li>
                  ))}
                </ol>
                {montrerReponses && partieCorrigee(e.numero, i)?.documents && (
                  <div className="mt-2 rounded-lg bg-cream px-2.5 py-2 text-[11px] leading-relaxed text-ink-soft">
                    <p className="font-bold text-forest-deep">وصف الوثائق (بلا رسم)</p>
                    <ul className="mt-1 list-disc space-y-1 ps-4">
                      {partieCorrigee(e.numero, i)!.documents!.map((d, k) => <li key={k}>{d}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {situationDeUnite(e.unites[0]) && (
              <button type="button" onClick={() => onOuvrirSynthese(situationDeUnite(e.unites[0])!)} className="btn-gold px-3 py-1.5 text-xs">
                تدرّب: التركيب الحرّ لهذه الوحدة ←
              </button>
            )}
            <button type="button" onClick={() => onOuvrirRecherche(e.theme.split(/[:—(،]/)[0].trim())} className="chip text-xs font-bold hover:border-forest">
              ابحث في الدروس
            </button>
          </div>
        </section>
        );
      })}
      </>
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
    ? ANNEES_STRUCTUREES.filter((a) => SUJETS_OFFICIELS.some((s) => s.annee === a && aDesFigures(s.id)))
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
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button onClick={onFermer} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft" aria-label="رجوع">
            <span className="block h-5 w-5"><IcoRetour /></span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{/* La durée affichée vient de la constante : impossible qu'elle diverge encore. */}
            مواضيع بكالوريا سابقة · علوم تجريبية · {nb(Math.floor(DUREE_BAC_MIN / 60))} سا {nb(DUREE_BAC_MIN % 60)} د</p>
            <h1 className="font-naskh truncate text-xl font-black">مواضيع البكالوريا · حِلّها كاملة</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setFiltreFigures((v) => !v);
              setSujetId(null);
            }}
            aria-pressed={filtreFigures}
            className={`chip shrink-0 text-[11px] font-bold ${filtreFigures ? 'border-forest bg-forest text-paper' : 'border-forest/35 bg-sage-soft/50 text-forest-deep'}`}
          >
            بوثائق مرسومة ({nb(SUJETS_AVEC_FIGURES.length)})
          </button>
        </div>
        <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center gap-1.5">
          {anneesAffichees.map((a) => {
            const aFig = SUJETS_OFFICIELS.some((s) => s.annee === a && aDesFigures(s.id));
            return (
              <button key={a} type="button" onClick={() => { setAnnee(a); setSujetId(null); }} className={`chip tnum text-xs font-bold ${anneeActive === a ? 'border-forest bg-sage-soft/60' : ''}`}>
                {nb(a)}{aFig ? ' · 📊' : ''}
              </button>
            );
          })}
        </div>
        <div className="mx-auto mt-2 flex max-w-3xl flex-wrap items-center gap-2">
          {deAnnee.map((s) => (
            <button key={s.id} type="button" onClick={() => setSujetId(s.id)} className={`chip text-xs font-bold ${sujet?.id === s.id ? 'border-forest bg-sage-soft/60' : ''}`}>
              الموضوع {s.numero === 1 ? 'الأول' : 'الثاني'}{plusieursSessions ? ` · ${s.session}` : ''}
              {aDesFigures(s.id) && <span className="ms-1 text-[10px] text-forest">· وثائق ✓</span>}
            </button>
          ))}
        </div>
      </header>
      <main className="flex-1 px-4 pb-16 pt-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {/* v0.13 (priorité 4 du rapport) : la promesse en trois gestes, avant les années. */}
          <ol className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-forest-deep">
            <li className="rounded-xl border border-line bg-paper px-2 py-2">اختار موضوعًا</li>
            <li className="rounded-xl border border-line bg-paper px-2 py-2">حُلّه كاملًا · خطوة بخطوة</li>
            <li className="rounded-xl border border-line bg-paper px-2 py-2">قارن بعناصر الإجابة</li>
          </ol>
          <p className="text-xs leading-relaxed text-mute">
            المواضيع الحديثة ({nb(SUJETS_AVEC_FIGURES.length)} مواضيع: 2024–2026 و2023-1) تتضمّن منحنيات وأعمدة أصلية أُعيد رسمها للقراءة والتحليل المباشر داخل كلّ تمرين، أمّا الدورات الأقدم فمتاحة بهيكلها النصّي.
          </p>
          {sujet ? (
            <Sujet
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
          ) : <p className="text-sm text-mute">لا موضوع.</p>}

          <section className="card p-4">
            <p className="eyebrow">ما يتكرّر في {nb(SUJETS_OFFICIELS.length)} مواضيع مهيكلة</p>
            <p className="mt-2 text-xs font-bold">الأفعال الإجرائية الأكثر طلبًا</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {verbes.map((v) => (
                <li key={v.verbe} className="chip tnum text-xs">{v.verbe} <span className="text-mute">×{nb(v.n)}</span></li>
              ))}
            </ul>
            <p className="mt-3 text-xs font-bold">الوحدات المستهدفة (تمرين كامل)</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {unites.map(([u, n]) => (
                <li key={u} className="chip tnum text-xs">{titreUnite(u).split(' — ')[0]} <span className="text-mute">×{nb(n)}</span></li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-mute">{nb(ANNEES_STRUCTUREES.length)} دورة ({nb(ANNEES_STRUCTUREES[ANNEES_STRUCTUREES.length - 1])}–{nb(ANNEES_STRUCTUREES[0])}): للتوجيه لا للتنبّؤ؛ البرنامج والسلّم تغيّرا عبر السنوات (قبل 2017 لم يكن السلّم 5/7/8).</p>
          </section>
        </div>
      </main>
    </div>
  );
}
