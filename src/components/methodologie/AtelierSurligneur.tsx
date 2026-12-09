// الورشة 1 (الخطوة 1 على الورقة): طاولة قراءة الموضوع بقلم الأستاذ
// ① تسطير الكلمات المشفّرة وبناء «هامش المسوّدة» الحيّ ← ② تحديد نوع الهدف ← ③ صياغة المشكل العلمي بيدك مع مدقّق الأستاذ!

import { useMemo, useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_SURLIGNEUR,
  evaluerSurligneur,
  type SegmentSurligneur,
} from '../../data/methodologie/kitfiPro';
import { evaluerProblemeScientifique } from '../../data/methodologie/analyseProf';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { enregistrerFuite, enregistrerReparationFuite } from '../../utils/radarFuites';
import { BdiLtr } from '../BdiLtr';

type RoleMotCleSujet = {
  label: string;
  badgeClass: string;
};

function classifierRoleMotCle(texte: string, decodage = ''): RoleMotCleSujet {
  if (/لغرض|لمعرفة|لتحديد|لتوضيح|بهدف|بغرض|لدراسة/.test(texte)) {
    return {
      label: 'هدف التمرين',
      badgeClass: 'bg-honey-soft text-honey-ink border-honey-line/60',
    };
  }
  if (/مشع|إشعاع|وسم|موسوم|نظير|تقنية|تجربة|حقن|وسط|تركيز|معاملة|قياس|مجهري|نسبة/.test(texte)) {
    return {
      label: 'قرينة تجريبية',
      badgeClass: 'bg-paper text-ink border-line',
    };
  }
  const full = `${texte} ${decodage}`;
  if (/دواء|مضاد|مثبّط|مثبط|سمّ|سم |طفرة|خلل|مرض|سرطان|توقّف|توقف|تثبيط|انخفاض|شلل/.test(full)) {
    return {
      label: 'مادة / خلل',
      badgeClass: 'bg-clay/12 text-clay border-clay/30',
    };
  }
  if (/تقنية|إشعاع|وسم|تجربة|حقن|وسط|تركيز|معاملة|قياس|مجهري|نسبة/.test(decodage)) {
    return {
      label: 'قرينة تجريبية',
      badgeClass: 'bg-paper text-ink border-line',
    };
  }
  return {
    label: 'ظاهرة / آلية',
    badgeClass: 'bg-sage-soft text-forest border-forest/25',
  };
}

const LTR_FLEX = { direction: 'ltr' } as const;

function RatioLtr({ a, b }: { a: number; b: number }) {
  return (
    <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex flex-row items-center gap-1">
      <span>{nb(a)}</span>
      <span>/</span>
      <span>{nb(b)}</span>
    </span>
  );
}

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onEtapeSuivante?: () => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif?: ModeMoustakchif;
  onChangerModeMoustakchif?: (m: ModeMoustakchif) => void;
}

const OUVERTURES_PROBLEME = ['كيف يؤثّر', 'ما هو دور', 'ما هو مستوى تأثير', 'أين يتمّ', 'كيف يؤدّي'];

export default function AtelierSurligneur({
  reussis,
  onReussi,
  onEtapeSuivante,
  onSauverIdee,
  modeMoustakchif = 'guided',
  onChangerModeMoustakchif,
}: Props) {
  const [index, setIndex] = useState(0);
  const [trouves, setTrouves] = useState<string[]>([]);
  const [erreursClics, setErreursClics] = useState(0);
  const [dernierSeg, setDernierSeg] = useState<SegmentSurligneur | null>(null);
  const [choixObjectif, setChoixObjectif] = useState<'explicite' | 'implicite' | null>(null);
  const [brouillonProbleme, setBrouillonProbleme] = useState('');
  const [afficherModeleProb, setAfficherModeleProb] = useState(false);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const cas = CAS_SURLIGNEUR[index];
  const etat = evaluerSurligneur(cas, trouves);
  const estDejaReussi = reussis.includes(cas.id);
  const objectifJuste = choixObjectif === cas.typeObjectif;

  const motsClesDecodes = cas.segments.filter((s) => s.estMotCle && trouves.includes(s.id));
  const totalEssais = motsClesDecodes.length + erreursClics;
  const precisionPct =
    totalEssais > 0 ? Math.round((motsClesDecodes.length / totalEssais) * 100) : 100;

  // استخراج الكلمات المفتاحية القصيرة المتوقعة من المشكل النموذجي لتقييم صياغة التلميذ
  const motsAttendusProbleme = useMemo(() => {
    const mots = cas.problemeScientifique
      .replace(/[؟?،.:«»()]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !['كيف', 'على', 'إلى', 'الذي', 'التي', 'بعض', 'تلك', 'هذه'].includes(w));
    return Array.from(new Set(mots)).slice(0, 4);
  }, [cas.problemeScientifique]);

  const evalProb = useMemo(
    () => evaluerProblemeScientifique(brouillonProbleme, motsAttendusProbleme),
    [brouillonProbleme, motsAttendusProbleme],
  );

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setTrouves([]);
    setErreursClics(0);
    setDernierSeg(null);
    setChoixObjectif(null);
    setBrouillonProbleme('');
    setAfficherModeleProb(false);
  }

  function cliquerSegment(seg: SegmentSurligneur) {
    if (!seg.texte.trim()) return;
    setDernierSeg(seg);

    if (seg.estMotCle) {
      if (!trouves.includes(seg.id)) {
        sonJuste();
        setTrouves((prev) => [...prev, seg.id]);
      } else {
        sonClic();
      }
    } else {
      sonFaux();
      setErreursClics((n) => n + 1);
    }
  }

  function revelerTousMotsCles() {
    sonClic();
    const tous = cas.segments.filter((s) => s.estMotCle).map((s) => s.id);
    setTrouves(tous);
    const premier = cas.segments.find((s) => s.estMotCle) ?? null;
    setDernierSeg(premier);
  }

  function choisirObjectif(type: 'explicite' | 'implicite') {
    setChoixObjectif(type);
    if (type === cas.typeObjectif) {
      sonJuste();
      onReussi(cas.id);
      enregistrerReparationFuite('verbes_action');
      onSauverIdee?.({
        id: `idee-surligneur-${cas.id}`,
        categorie: 'demarche578',
        source: 'فكّ السياق · أ. كتفي زينة',
        titre: `فكّ شفرة السياق: ${cas.titre}`,
        regle: `المشكل العلمي النموذجي: ${cas.problemeScientifique}`,
      });
    } else {
      sonFaux();
      enregistrerFuite('verbes_action', 'surligneur-objectif', cas.titre);
    }
  }

  function ajouterBoutProbleme(morceau: string) {
    sonClic();
    setBrouillonProbleme((prev) => {
      const propre = prev.trim();
      if (!propre) return morceau;
      if (morceau === '؟') return propre.endsWith('؟') ? propre : `${propre}؟`;
      return `${propre} ${morceau}`;
    });
  }

  return (
    <section
      className="space-y-4"
      aria-label="المسطّر الذكي لفكّ شفرة السياق وبناء المشكل العلمي"
      data-testid="atelier-surligneur"
    >
      {/* الترويسة والتنقّل السريع بين الوضعيات */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 1 · طاولة قراءة الموضوع بقلم الأستاذ</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_SURLIGNEUR.length)} وضعيات بكالوريا</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              المسطّر الذكي + هامش المسوّدة + صياغة المشكل العلمي
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              ① سطّر الكلمات المشفّرة في السياق ليمتلئ هامش مسوّدتك آليًا ← ② صنّف الهدف (صريح/ضمني) ←
              ③ صُغ المشكل العلمي بيدك وتحقّق منه بمدقّق الأستاذ.
            </p>
          </div>
          <div className="shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: <RatioLtr a={reussis.length} b={CAS_SURLIGNEUR.length} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="اختيار وضعية السياق">
          {CAS_SURLIGNEUR.map((c, i) => {
            const fait = reussis.includes(c.id);
            const actif = i === index;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => changerCas(i)}
                aria-current={actif ? 'step' : undefined}
                className={`tnum flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2.5 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary'
                    : fait
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : 'border-line bg-paper text-mute hover:border-forest/40 hover:text-ink'
                }`}
              >
                {nb(i + 1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* مرافق المستكشف الصامت (الخطوة 1: فكّ السياق وصياغة المشكل) */}
      {(() => {
        const commenceParHal = /^هل\b/.test(brouillonProbleme.trim());
        let etatGuide: EtatMoustakchif = 'focus';
        let messageGuide =
          'اقرأ السياق بقلم الأستاذ: سطّر الكلمات المشفّرة أولًا ليمتلئ هامش مسوّدتك تلقائيًا.';
        if (commenceParHal) {
          etatGuide = 'trap';
          messageGuide =
            'فخّ صياغة المشكل: لا تبدأ بـ «هل…؟» (إجابتها نعم/لا)؛ ابدأ بـ «كيف…؟» أو «ما هو دور…؟».';
        } else if (dernierSeg && !dernierSeg.estMotCle) {
          etatGuide = 'trap';
          messageGuide =
            'هذه عبارة تمهيدية عادية؛ ابحث عن الكلمات التي تحدّد الظاهرة، المادة الفعّالة، أو الخلل.';
        } else if (objectifJuste && evalProb.ok) {
          etatGuide = 'approved';
          messageGuide =
            '✓ إتقان كامل للخطوة 1! فككت شيفرة السياق وصغت المشكل العلمي بدقّة 20/20.';
        } else if (etat.complet) {
          etatGuide = 'check';
          messageGuide =
            'اكتمل هامش المسوّدة! احسم الآن نوع الهدف (صريح أم ضمني) ثم صُغ المشكل العلمي.';
        }
        return (
          <CompagnonMoustakchif
            etat={etatGuide}
            message={messageGuide}
            source="قراءة الموضوع · أ. كتفي زينة"
            indice="الكلمة المشفّرة هي التي تحيل مباشرة إلى درس من البرنامج أو إلى تأثير دواء/طفرة."
            mode={modeMoustakchif}
            onChangerMode={onChangerModeMoustakchif}
            compact
            testId="moustakchif-surligneur"
          />
        );
      })()}

      {/* بطاقة ورقة الموضوع التفاعلية + هامش المسوّدة الحيّ جنبًا إلى جنب */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {cas.uniteLabel} · {cas.sourceBac}
          </span>
          <span className="font-extrabold text-forest">
            المسطّر: <RatioLtr a={etat.trouves} b={etat.total} />
            {estDejaReussi ? ' · ✓ متقَنة' : ''}
          </span>
        </div>

        <h3 className="font-naskh mt-2 text-base font-black text-ink sm:text-lg">{cas.titre}</h3>

        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          {/* ورقة الموضوع القابلة للتسطير */}
          <div className="rounded-2xl border border-line bg-bg/75 p-4 sm:p-5 lg:col-span-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-mute">
                اضغط على الكلمات المشفّرة ({nb(etat.total)} كلمات مفتاحية مخفيّة):
              </span>
              {!etat.complet && (
                <button
                  type="button"
                  onClick={revelerTousMotsCles}
                  className="text-[11px] font-extrabold text-forest underline decoration-forest/40 underline-offset-4 hover:text-ink"
                >
                  أظهر التسطير النموذجي
                </button>
              )}
            </div>

            <p className="font-naskh text-base leading-[2.15] text-ink sm:text-lg">
              {cas.segments.map((seg) => {
                if (!seg.texte.trim()) {
                  return <span key={seg.id}>{seg.texte}</span>;
                }
                const estTrouve = seg.estMotCle && trouves.includes(seg.id);
                const estSelectionne = dernierSeg?.id === seg.id;

                return (
                  <span
                    key={seg.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => cliquerSegment(seg)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        cliquerSegment(seg);
                      }
                    }}
                    aria-pressed={estTrouve}
                    className={`inline cursor-pointer rounded transition-colors ${
                      estTrouve
                        ? 'bg-honey-soft px-0.5 font-extrabold text-honey-ink ring-1 ring-honey-line'
                        : estSelectionne && !seg.estMotCle
                          ? 'bg-clay/15 text-ink underline decoration-clay/60 decoration-wavy'
                          : 'hover:bg-sage-soft/55'
                    }`}
                  >
                    {seg.texte}
                  </span>
                );
              })}
            </p>

            {/* التغذية الراجعة الفورية لآخر نقرة */}
            {dernierSeg && (
              <div
                role="status"
                className={`mt-3 rounded-xl border p-3 text-xs font-semibold leading-relaxed ${
                  dernierSeg.estMotCle
                    ? 'border-forest/35 bg-sage-soft/50 text-ink'
                    : 'border-clay/35 bg-clay/10 text-ink'
                }`}
              >
                {dernierSeg.estMotCle ? (
                  <>
                    <p className="font-black text-forest">✓ فكّ شفرة «{dernierSeg.texte}»:</p>
                    <p className="mt-1 text-ink-soft">{dernierSeg.decodage}</p>
                  </>
                ) : (
                  <>
                    <p className="font-black text-clay">✕ هذه عبارة رابطة أو تمهيدية عادية</p>
                    <p className="mt-1 text-ink-soft">
                      {dernierSeg.indiceDistracteur ??
                        'ركّز على المصطلحات العلمية الدقيقة، التقنيات التجريبية، أو عبارة «لغرض معرفة…».'}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* هامش المسوّدة الحيّ (يمتلئ خطوة بخطوة كدفتر الأستاذ) */}
          <aside
            aria-label="هامش المسوّدة الحيّ"
            className="rounded-2xl border border-honey-line/80 bg-honey-soft/20 p-4 lg:col-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-honey-line/50 pb-2">
              <p className="text-xs font-black text-honey-ink">هامش مسوّدتك الحيّ</p>
              <div className="flex items-center gap-2 text-[11px] font-extrabold">
                {totalEssais > 0 && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 ${
                      erreursClics === 0
                        ? 'bg-sage-soft text-forest'
                        : 'bg-paper text-honey-ink'
                    }`}
                    data-testid="surligneur-precision-badge"
                  >
                    دقّة <BdiLtr>{precisionPct}%</BdiLtr>
                  </span>
                )}
                <span className="text-forest">
                  <RatioLtr a={motsClesDecodes.length} b={etat.total} />
                </span>
              </div>
            </div>

            {motsClesDecodes.length === 0 ? (
              <p className="mt-3 text-xs font-semibold leading-relaxed text-mute">
                كلّ كلمة مفتاحية تسطّرها في ورقة الموضوع ستُفكّ شفرتها العلمية هنا وتُصنّف حسب دورها
                (ظاهرة · مادة/خلل · قرينة تجريبية · هدف).
              </p>
            ) : (
              <ol className="mt-3 space-y-2">
                {motsClesDecodes.map((seg, idx) => {
                  const role = classifierRoleMotCle(seg.texte, seg.decodage);
                  return (
                    <li
                      key={seg.id}
                      className="rounded-xl border border-line bg-paper p-2.5 text-xs leading-relaxed"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <p className="font-black text-forest">
                          <span className="tnum">{nb(idx + 1)}. </span>
                          {seg.texte}
                        </p>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-black ${role.badgeClass}`}
                        >
                          {role.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] font-medium text-ink-soft">
                        {seg.decodage}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </aside>
        </div>

        {/* المرحلة 2: تصنيف الهدف + المرحلة 3: صياغة المشكل العلمي بيدك */}
        {etat.complet && (
          <div className="mt-5 space-y-4 rounded-2xl border border-forest/30 bg-bg/70 p-4 sm:p-5">
            <div>
              <p className="text-xs font-black text-forest">
                المرحلة 2 · حدّد نوع هدف التمرين من هذا السياق:
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-soft">
                هل صرّح الموضوع بعبارة «لغرض معرفة / لتوضيح…» أم ترك الهدف مخفيًا تستنتجه من الربط؟
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => choisirObjectif('explicite')}
                  className={`min-h-[54px] rounded-xl border p-3.5 text-right transition ${
                    choixObjectif === 'explicite'
                      ? cas.typeObjectif === 'explicite'
                        ? 'border-forest bg-sage-soft text-ink'
                        : 'border-clay bg-clay/10 text-ink'
                      : 'border-line bg-paper hover:border-forest'
                  }`}
                >
                  <span className="block text-sm font-black text-ink">هدف صريح في السياق</span>
                  <span className="mt-0.5 block text-xs font-semibold text-mute">
                    يظهر مباشرة بعبارات مثل: «لغرض معرفة / لتحديد / للتعرّف على…»
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => choisirObjectif('implicite')}
                  className={`min-h-[54px] rounded-xl border p-3.5 text-right transition ${
                    choixObjectif === 'implicite'
                      ? cas.typeObjectif === 'implicite'
                        ? 'border-forest bg-sage-soft text-ink'
                        : 'border-clay bg-clay/10 text-ink'
                      : 'border-line bg-paper hover:border-forest'
                  }`}
                >
                  <span className="block text-sm font-black text-ink">هدف ضمني يُستنتج بالربط</span>
                  <span className="mt-0.5 block text-xs font-semibold text-mute">
                    لا توجد عبارة هدف مباشرة، بل خلل + بنية + أعراض تُرشدك للمحور
                  </span>
                </button>
              </div>

              {choixObjectif && !objectifJuste && (
                <p className="mt-3 text-xs font-bold text-clay" role="status">
                  ✕ أعد قراءة السياق: في هذا التمرين الهدف{' '}
                  {cas.typeObjectif === 'explicite'
                    ? 'صريح ومذكور حرفيًا في الجملة الأخيرة.'
                    : 'ضمني يُستخرج بربط المعطيات العلمية دون عبارة «لغرض معرفة».'}{' '}
                  جرّب الخيار الصحيح لفتح ورشة صياغة المشكل العلمي.
                </p>
              )}
            </div>

            {objectifJuste && (
              <div className="space-y-4 border-t border-line pt-4" role="status">
                <div className="rounded-xl border border-forest/30 bg-sage-soft/50 p-3.5">
                  <p className="text-xs font-black text-forest">✓ ممتاز! الهدف الدقيق للتمرين:</p>
                  <p className="mt-1 text-xs font-bold text-ink sm:text-sm">{cas.objectifExact}</p>
                </div>

                {/* المرحلة 3 (الجديدة!): صُغ المشكل العلمي بيدك + مدقّق الأستاذ الحيّ */}
                <div
                  className="rounded-2xl border border-forest/30 bg-paper p-4"
                  data-testid="constructeur-probleme-scientifique"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="probleme-input" className="text-xs font-black text-forest sm:text-sm">
                      المرحلة 3 · صُغ المشكل العلمي بيدك (+0.25ن مضمونة):
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setAfficherModeleProb((v) => !v);
                      }}
                      className="text-xs font-extrabold text-forest underline underline-offset-4 hover:text-ink"
                    >
                      {afficherModeleProb ? 'إخفاء الصياغة النموذجية' : 'قارن بالصياغة النموذجية'}
                    </button>
                  </div>

                  {/* رقائق بناء سريعة (أدوات الاستفهام + الكلمات المفتاحية المسطّرة) */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {OUVERTURES_PROBLEME.map((ouv) => (
                      <button
                        key={ouv}
                        type="button"
                        onClick={() => ajouterBoutProbleme(ouv)}
                        className="min-h-[32px] rounded-lg border border-forest/30 bg-sage-soft/50 px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
                      >
                        + {ouv}
                      </button>
                    ))}
                    {motsAttendusProbleme.map((mc) => (
                      <button
                        key={mc}
                        type="button"
                        onClick={() => ajouterBoutProbleme(mc)}
                        className="min-h-[32px] rounded-lg border border-line bg-bg px-2.5 text-[11px] font-bold text-ink hover:border-forest"
                      >
                        + {mc}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => ajouterBoutProbleme('؟')}
                      className="min-h-[32px] rounded-lg border border-honey-line bg-honey-soft px-2.5 text-xs font-black text-honey-ink"
                    >
                      + ؟
                    </button>
                  </div>

                  <textarea
                    id="probleme-input"
                    rows={2}
                    value={brouillonProbleme}
                    onChange={(e) => setBrouillonProbleme(e.target.value)}
                    placeholder="ركّب أو اكتب هنا المشكل العلمي (ابدأ بـ كيف / ما هو... واختم بـ ؟)..."
                    className="mt-2.5 w-full rounded-xl border border-line bg-bg/60 p-3 text-sm font-bold text-ink placeholder:text-mute focus:border-forest focus:outline-none"
                  />

                  <div
                    className={`mt-2.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                      evalProb.ok
                        ? 'border-forest/35 bg-sage-soft/50 text-forest'
                        : brouillonProbleme.trim().length >= 10
                          ? 'border-clay/35 bg-clay/10 text-clay'
                          : 'border-line bg-bg text-mute'
                    }`}
                  >
                    {evalProb.feedback}
                  </div>

                  {(afficherModeleProb || evalProb.ok) && (
                    <p className="mt-2.5 rounded-xl border border-forest/20 bg-sage-soft/30 px-3 py-2 text-xs font-bold text-ink">
                      <span className="text-forest">المشكل النموذجي: </span>«{cas.problemeScientifique}»
                    </p>
                  )}
                </div>

                {/* مبدّل الصوت المزدوج: بالدارجة السريعة ⇄ بالفصحى للورقة */}
                <div className="rounded-xl border border-line bg-paper p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-ink">
                      طبّقها هكذا في ورقتك يوم الباك
                    </span>
                    <div
                      className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-[11px] font-extrabold"
                      role="tablist"
                      aria-label="أسلوب الشرح"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={modeVoix === 'darja'}
                        onClick={() => setModeVoix('darja')}
                        className={`rounded-md px-2.5 py-1 transition ${
                          modeVoix === 'darja'
                            ? 'bg-forest text-on-primary'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        بالدارجة السريعة
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={modeVoix === 'papier'}
                        onClick={() => setModeVoix('papier')}
                        className={`rounded-md px-2.5 py-1 transition ${
                          modeVoix === 'papier'
                            ? 'bg-forest text-on-primary'
                            : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        قاعدة الورقة
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
                    {modeVoix === 'darja' ? cas.explicationDarja : cas.reglePapier}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {onEtapeSuivante && (
                    <button
                      type="button"
                      onClick={onEtapeSuivante}
                      className="btn btn-secondary min-h-[42px] px-4 text-xs"
                    >
                      الانتقال إلى الخطوة 2: خطّط واستغلّ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => changerCas((index + 1) % CAS_SURLIGNEUR.length)}
                    className="btn btn-primary min-h-[42px] px-5 text-xs"
                  >
                    {index + 1 < CAS_SURLIGNEUR.length
                      ? 'الوضعية التالية ←'
                      : 'إعادة من الوضعية 1'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </article>
    </section>
  );
}
