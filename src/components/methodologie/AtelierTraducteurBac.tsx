// الورشة 5 (الخطوة 4 على الورقة): مترجم المصطلح الوزاري — تحرير حرّ بمدقّق وزاري فوري + وضع الاختيار السريع
// يعالج أكثر الأخطاء اللغوية-العلمية التي تنبّه إليها أ. كتفي شريف زينة في تصحيح أوراق البكالوريا.

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import {
  DEFIS_TRADUCTEUR_BAC,
  type DefiTraducteurBac,
  type OptionTraducteur,
} from '../../data/methodologie/kitfiPro';
import { evaluerReecritureMinisterielle } from '../../data/methodologie/analyseProf';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

function enleverGuillemets(texte: string): string {
  return texte.trim().replace(/^«+\s*/, '').replace(/\s*»+$/, '');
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
}

type FiltreCategorie = 'الكل' | DefiTraducteurBac['categorie'];
type ModeTraducteur = 'redaction' | 'qcm';

const CATEGORIES: FiltreCategorie[] = [
  'الكل',
  'تحليل ومنحنيات',
  'تركيب وبنية',
  'إنزيمات ومناعة',
  'فرضية ومسعى',
];

const MOTS_VIDES = new Set([
  'على', 'إلى', 'عند', 'التي', 'الذي', 'بسبب', 'نتيجة', 'بين', 'خلال', 'نحو', 'من', 'في', 'عن', 'مع', 'بعد', 'قبل', 'حتى', 'دون', 'حيث', 'مما', 'فقط',
]);

/** استخراج أهم 4 مصطلحات وزارية من الصياغة النموذجية لتغذية الرقائق والمدقّق الفوري */
function extraireMotsClesMinisteriels(texteModele: string): string[] {
  const propres = texteModele
    .replace(/[«»().,،؛:!?؟]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !MOTS_VIDES.has(w));
  return Array.from(new Set(propres)).slice(0, 4);
}

export default function AtelierTraducteurBac({ reussis, onReussi }: Props) {
  const [categorie, setCategorie] = useState<FiltreCategorie>('الكل');
  const [indexDansListe, setIndexDansListe] = useState(0);
  const [mode, setMode] = useState<ModeTraducteur>('redaction');
  const [choixId, setChoixId] = useState<string | null>(null);
  const [brouillon, setBrouillon] = useState('');
  const [afficherModele, setAfficherModele] = useState(false);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const liste =
    categorie === 'الكل'
      ? DEFIS_TRADUCTEUR_BAC
      : DEFIS_TRADUCTEUR_BAC.filter((d) => d.categorie === categorie);

  const indexValide = Math.min(indexDansListe, Math.max(0, liste.length - 1));
  const defi = liste[indexValide] ?? DEFIS_TRADUCTEUR_BAC[0];
  const optionChoisie = defi.options.find((o) => o.id === choixId) ?? null;
  const optionModele = defi.options.find((o) => o.estCorrect) ?? defi.options[0];
  const estDejaReussi = reussis.includes(defi.id);

  const motsClesRequis = useMemo(
    () => extraireMotsClesMinisteriels(optionModele.texte),
    [optionModele.texte],
  );

  const evalReecriture = useMemo(
    () => evaluerReecritureMinisterielle(brouillon, motsClesRequis),
    [brouillon, motsClesRequis],
  );

  const estValideMaintenant =
    (mode === 'qcm' && Boolean(optionChoisie?.estCorrect)) ||
    (mode === 'redaction' && evalReecriture.ok);

  function changerCategorie(cat: FiltreCategorie) {
    sonClic();
    setCategorie(cat);
    setIndexDansListe(0);
    setChoixId(null);
    setBrouillon('');
    setAfficherModele(false);
  }

  function allerA(nouvelIndex: number) {
    sonClic();
    setIndexDansListe(nouvelIndex);
    setChoixId(null);
    setBrouillon('');
    setAfficherModele(false);
  }

  function choisirOption(opt: OptionTraducteur) {
    setChoixId(opt.id);
    if (opt.estCorrect) {
      sonJuste();
      onReussi(defi.id);
    } else {
      sonFaux();
    }
  }

  function majBrouillon(val: string) {
    setBrouillon(val);
    const res = evaluerReecritureMinisterielle(val, motsClesRequis);
    if (res.ok && !reussis.includes(defi.id)) {
      sonJuste();
      onReussi(defi.id);
    }
  }

  function insererMotCle(mot: string) {
    sonClic();
    const actuel = brouillon.trim();
    const suivant = actuel ? `${actuel} ${mot}` : mot;
    majBrouillon(suivant);
  }

  return (
    <section
      className="space-y-4"
      aria-label="مترجم المصطلح الوزاري للبكالوريا"
      data-testid="atelier-traducteur-bac"
    >
      {/* الترويسة وتصفية المحاور */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 4 · ترقية الصياغة العلمية كأستاذ</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(DEFIS_TRADUCTEUR_BAC.length)} فخّ لغوي شائع</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              مترجم المصطلح الوزاري: أعد صياغة الجملة بيدك نحو 20/20
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              اقرأ العبارة المرفوضة وزاريًا، ثم أعد تحريرها بنفسك باستخدام المصطلحات العلمية الدقيقة
              بإشراف المدقّق الوزاري الفوري (أو بدّل للاختيار السريع).
            </p>
          </div>
          <div className="shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: <RatioLtr a={reussis.length} b={DEFIS_TRADUCTEUR_BAC.length} />
          </div>
        </div>

        {/* مبدّل وضع التحرير الحرّ ⇄ الاختيار السريع */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="تصفية حسب المحور">
            {CATEGORIES.map((cat) => {
              const actif = categorie === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => changerCategorie(cat)}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-forest text-on-primary'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex rounded-xl border border-line bg-paper p-0.5 text-[11px] font-extrabold"
            role="tablist"
            aria-label="طريقة التدريب"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'redaction'}
              onClick={() => {
                sonClic();
                setMode('redaction');
              }}
              className={`min-h-[34px] rounded-lg px-3 transition ${
                mode === 'redaction'
                  ? 'bg-forest text-on-primary'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              حرّر بيدك (تفاعلي)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'qcm'}
              onClick={() => {
                sonClic();
                setMode('qcm');
              }}
              className={`min-h-[34px] rounded-lg px-3 transition ${
                mode === 'qcm'
                  ? 'bg-forest text-on-primary'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              اختيار سريع
            </button>
          </div>
        </div>

        {/* أرقام التحدّيات */}
        <div
          className="mt-2.5 grid grid-cols-6 gap-1.5 sm:flex sm:flex-wrap"
          role="group"
          aria-label="اختيار التحدّي"
        >
          {liste.map((item, i) => {
            const fait = reussis.includes(item.id);
            const actif = i === indexValide;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => allerA(i)}
                aria-current={actif ? 'step' : undefined}
                className={`tnum flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border px-2 text-xs font-extrabold transition ${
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

      {/* بطاقة الترجمة الوزارية */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {defi.uniteLabel} · {defi.categorie}
          </span>
          <span className="font-extrabold text-forest">
            التحدّي <RatioLtr a={indexValide + 1} b={liste.length} />
            {estDejaReussi ? ' · ✓ متقَن' : ''}
          </span>
        </div>

        {/* العبارة الضعيفة التي تضيع النقطة */}
        <div className="mt-4 rounded-2xl border border-clay/35 bg-clay/10 p-4">
          <p className="text-[11px] font-black text-clay">✕ عبارة شائعة تضيع بها العلامة (مشطوبة):</p>
          <p className="font-naskh mt-1.5 text-base font-black leading-relaxed text-ink line-through decoration-clay/80 sm:text-lg">
            «<ScientificText text={enleverGuillemets(defi.phraseEleve)} />»
          </p>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-ink-soft">
            <strong className="text-clay">لماذا يرفضها المصحّح؟ </strong>
            <ScientificText text={defi.pourquoiZero} />
          </p>
        </div>

        {/* الوضع 1: التحرير الحرّ بمساعدة رقائق المصطلحات الوزارية + المدقّق الفوري */}
        {mode === 'redaction' ? (
          <div className="mt-4 space-y-3" data-testid="traducteur-redaction-libre">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="traducteur-textarea" className="text-xs font-black text-ink">
                أعد صياغة الجملة علميًا (اضغط على المصطلحات الوزارية لإدراجها أو اكتب مباشرة):
              </label>
              <span className="tnum text-xs font-black text-forest">
                المطابقة الوزارية: {nb(evalReecriture.score)}%
              </span>
            </div>

            {/* رقائق المصطلحات الوزارية المطلوبة */}
            <div className="flex flex-wrap gap-1.5">
              {motsClesRequis.map((mc) => {
                const utilise = evalReecriture.motsClesTrouves.includes(mc);
                return (
                  <button
                    key={mc}
                    type="button"
                    onClick={() => insererMotCle(mc)}
                    className={`min-h-[34px] rounded-xl border px-3 text-xs font-extrabold transition ${
                      utilise
                        ? 'border-forest bg-sage-soft text-forest'
                        : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    {utilise ? '✓ ' : '+ '}
                    {mc}
                  </button>
                );
              })}
            </div>

            <textarea
              id="traducteur-textarea"
              rows={3}
              value={brouillon}
              onChange={(e) => majBrouillon(e.target.value)}
              placeholder="اكتب هنا الصياغة العلمية الدقيقة الخالية من التعابير العامّية..."
              className="w-full rounded-2xl border border-forest/35 bg-bg/60 p-3.5 text-sm font-bold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />

            {/* شريط التقدّم الفوري */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-bg" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  evalReecriture.motsInterditsDetectes.length > 0 ? 'bg-clay' : 'bg-forest'
                }`}
                style={{ width: `${evalReecriture.score}%` }}
              />
            </div>

            <div
              role="status"
              className={`rounded-2xl border p-3.5 text-xs font-bold leading-relaxed sm:text-sm ${
                evalReecriture.ok
                  ? 'border-forest/35 bg-sage-soft/50 text-forest'
                  : evalReecriture.motsInterditsDetectes.length > 0
                    ? 'border-clay/40 bg-clay/10 text-clay'
                    : 'border-line bg-bg/70 text-ink-soft'
              }`}
            >
              {evalReecriture.feedback}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  setAfficherModele((v) => !v);
                }}
                className="text-xs font-extrabold text-forest underline underline-offset-4 hover:text-ink"
              >
                {afficherModele ? 'إخفاء الصياغة النموذجية' : 'اعرض الصياغة الوزارية النموذجية'}
              </button>
              <button
                type="button"
                onClick={() => majBrouillon(optionModele.texte)}
                className="min-h-[34px] rounded-lg border border-forest/35 bg-paper px-3 text-xs font-extrabold text-forest hover:bg-sage-soft"
              >
                املأ بالصياغة الوزارية <BdiLtr>20/20</BdiLtr>
              </button>
            </div>

            {(afficherModele || evalReecriture.ok) && (
              <div className="rounded-xl border border-forest/30 bg-sage-soft/40 p-3.5 text-xs leading-relaxed sm:text-sm">
                <p className="font-black text-forest">
                  ✓ الصياغة الوزارية المعتمدة (<BdiLtr>20/20</BdiLtr>):
                </p>
                <p className="font-naskh mt-1 font-bold text-ink">
                  «{enleverGuillemets(optionModele.texte)}»
                </p>
              </div>
            )}
          </div>
        ) : (
          /* الوضع 2: الاختيار السريع */
          <div className="mt-4 space-y-2.5">
            <p className="text-xs font-black text-ink">اختر الصياغة العلمية الدقيقة (20/20):</p>
            {defi.options.map((opt) => {
              const selectionne = choixId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => choisirOption(opt)}
                  aria-pressed={selectionne}
                  className={`block min-h-[54px] w-full rounded-xl border p-3.5 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                    selectionne
                      ? opt.estCorrect
                        ? 'border-forest bg-sage-soft/65 text-ink'
                        : 'border-clay bg-clay/10 text-ink'
                      : 'border-line bg-paper text-ink hover:border-forest'
                  }`}
                >
                  {opt.texte}
                </button>
              );
            })}

            {optionChoisie && (
              <div
                role="status"
                className={`rounded-2xl border p-4 text-xs font-semibold leading-relaxed sm:text-sm ${
                  optionChoisie.estCorrect
                    ? 'border-forest/35 bg-sage-soft/50 text-ink'
                    : 'border-clay/40 bg-clay/10 text-ink'
                }`}
              >
                <p className={`font-black ${optionChoisie.estCorrect ? 'text-forest' : 'text-clay'}`}>
                  {optionChoisie.estCorrect ? '✓ صياغة وزارية 20/20!' : '✕ لا تزال غير دقيقة علميًا'}
                </p>
                <p className="mt-1 text-ink-soft">{optionChoisie.feedback}</p>
              </div>
            )}
          </div>
        )}

        {/* قاعدة الورقة وزرّ التحدّي التالي عند الإتقان */}
        {estValideMaintenant && (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-line bg-bg/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-ink">
                  طبّقها هكذا في ورقتك يوم الباك
                </span>
                <div
                  className="inline-flex rounded-lg border border-line bg-paper p-0.5 text-[11px] font-extrabold"
                  role="tablist"
                  aria-label="أسلوب النصيحة"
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
                {modeVoix === 'darja' ? defi.astuceDarja : defi.reglePapier}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => allerA((indexValide + 1) % liste.length)}
                className="btn btn-primary min-h-[42px] px-5 text-xs"
              >
                {indexValide + 1 < liste.length ? 'التحدّي التالي ←' : 'إعادة من التحدّي 1'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
