// الورشة التفاعلية الرائدة (الخطوة 2): مختبر التحليل الحقيقي على المنحنى (اقرأ وحرّر كأستاذ)
// التلميذ ينقر النقاط الحرجة مباشرة على منحنى بكالوريا SVG، يستخرج القيم بالوحدات،
// ثم يحرّر التحليل الرباعي على ورقة مسطّرة مع مصحّح وزاري فوري (2.00 / 2.00) ورادار الكلمات الممنوعة.

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_ANALYSE_PROF,
  evaluerAnalyseProf,
  type BrouillonAnalyseProf,
  type PointCritiqueCourbe,
} from '../../data/methodologie/analyseProf';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_FLEX = { direction: 'ltr' } as const;

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onEtapeSuivante?: () => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif?: ModeMoustakchif;
  onChangerModeMoustakchif?: (m: ModeMoustakchif) => void;
}

const BROUILLON_VIDE: BrouillonAnalyseProf = {
  definition: '',
  deconstruction: '',
  relation: '',
  conclusion: '',
};

function RatioLtr({ a, b, className = '' }: { a: string | number; b: string | number; className?: string }) {
  return (
    <span
      dir="ltr"
      style={LTR_FLEX}
      className={`tnum inline-flex flex-row items-center gap-1 ${className}`}
    >
      <span>{typeof a === 'number' ? nb(a) : a}</span>
      <span>/</span>
      <span>{typeof b === 'number' ? nb(b) : b}</span>
    </span>
  );
}

export default function AtelierAnalyseProf({
  reussis,
  onReussi,
  onEtapeSuivante,
  onSauverIdee,
  modeMoustakchif = 'guided',
  onChangerModeMoustakchif,
}: Props) {
  const [index, setIndex] = useState(0);
  const [pointsParCas, setPointsParCas] = useState<Record<string, string[]>>({});
  const [brouillonsParCas, setBrouillonsParCas] = useState<Record<string, BrouillonAnalyseProf>>({});
  const [pointSelectionne, setPointSelectionne] = useState<PointCritiqueCourbe | null>(null);
  const [afficherModele, setAfficherModele] = useState(false);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const cas = CAS_ANALYSE_PROF[index];
  const pointsTrouves = pointsParCas[cas.id] ?? [];
  const brouillon = brouillonsParCas[cas.id] ?? BROUILLON_VIDE;
  const estDejaReussi = reussis.includes(cas.id);

  const evalRes = useMemo(() => evaluerAnalyseProf(cas, brouillon), [cas, brouillon]);
  const tousPointsExtraits = pointsTrouves.length >= cas.pointsCritiques.length;

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setPointSelectionne(null);
    setAfficherModele(false);
  }

  function cliquerPoint(pt: PointCritiqueCourbe) {
    setPointSelectionne(pt);
    if (!pointsTrouves.includes(pt.id)) {
      sonJuste();
      setPointsParCas((prev) => ({
        ...prev,
        [cas.id]: [...(prev[cas.id] ?? []), pt.id],
      }));
    } else {
      sonClic();
    }
  }

  function majChamp(champ: keyof BrouillonAnalyseProf, valeur: string) {
    const suivant: BrouillonAnalyseProf = { ...brouillon, [champ]: valeur };
    setBrouillonsParCas((prev) => ({
      ...prev,
      [cas.id]: suivant,
    }));
    const evalSuivante = evaluerAnalyseProf(cas, suivant);
    if (evalSuivante.motsInterdits.length > 0 && onSauverIdee) {
      const premier = evalSuivante.motsInterdits[0];
      onSauverIdee({
        id: `trap-analyse-${premier.motTrouve}`,
        categorie: 'pieges',
        source: 'رادار التحليل · أ. كتفي زينة',
        titre: `تجنّب «${premier.motTrouve}» في التحليل`,
        regle: `${premier.raison} البديل: ${premier.remplacement}`,
      });
    }
    if (evalSuivante.reussi && !reussis.includes(cas.id)) {
      sonJuste();
      onReussi(cas.id);
      onSauverIdee?.({
        id: `idea-analyse-${cas.id}`,
        categorie: 'documents',
        source: `مختبر التحليل · ${cas.sourceBac}`,
        titre: cas.titre,
        regle: cas.reglePapier,
      });
    }
  }

  function insererChip(champ: keyof BrouillonAnalyseProf, texteChip: string) {
    sonClic();
    const actuel = brouillon[champ].trim();
    const valeur = actuel && !actuel.includes(texteChip) ? `${actuel} ${texteChip}` : texteChip;
    majChamp(champ, valeur);
  }

  function appliquerCorrectionAutomatique() {
    sonJuste();
    const propre: BrouillonAnalyseProf = {
      definition: cas.modele20.definition,
      deconstruction: cas.modele20.deconstruction,
      relation: cas.modele20.relation,
      conclusion: cas.modele20.conclusion,
    };
    setBrouillonsParCas((prev) => ({ ...prev, [cas.id]: propre }));
    if (!reussis.includes(cas.id)) {
      onReussi(cas.id);
      onSauverIdee?.({
        id: `idea-analyse-${cas.id}`,
        categorie: 'documents',
        source: `مختبر التحليل · ${cas.sourceBac}`,
        titre: cas.titre,
        regle: cas.reglePapier,
      });
    }
  }

  function testerErreurTypique() {
    sonFaux();
    majChamp(
      'deconstruction',
      'نلاحظ أنّ المنحنى ينزل من 100% إلى 0% لأنّ الدواء يموت الإنزيم وهذا يدلّ على توقّفه.',
    );
  }

  const pctNote = Math.min(100, Math.round((evalRes.noteTotale / evalRes.noteMax) * 100));

  const guideAnalyse: { etat: EtatMoustakchif; message: string; source: string } =
    evalRes.motsInterdits.length > 0
      ? {
          etat: 'trap',
          message: `عبارة ممنوعة (${evalRes.motsInterdits[0].motTrouve}): ${evalRes.motsInterdits[0].remplacement}`,
          source: 'رادار المصحّح الحيّ',
        }
      : evalRes.reussi
        ? {
            etat: 'approved',
            message: `تحليل متقَن (${evalRes.noteTotale.toFixed(2)}/${evalRes.noteMax.toFixed(2)}) — أرقام ووحدات وعلاقة واستنتاج مستقل بلا فخاخ!`,
            source: cas.sourceBac,
          }
        : !tousPointsExtraits
          ? {
              etat: 'focus',
              message: 'ابدأ بالنقر على النقاط الحرجة فوق المنحنى (بدءًا من الشاهد) لتستخرج القيم بالوحدات.',
              source: 'أ. أيوب · قراءة المنحنى',
            }
          : {
              etat: 'focus',
              message: 'استخرجت القيم بنجاح — حرّر الآن الأقسام الأربعة أسفله وراقب تحوّل المؤشرات إلى أخضر.',
              source: 'أ. كتفي زينة · التحرير الرباعي',
            };

  return (
    <section
      className="space-y-4"
      aria-label="مختبر التحليل الحقيقي على المنحنى"
      data-testid="atelier-analyse-prof"
    >
      {/* الترويسة واختيار المنحنيات */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 2 · استغلال الوثائق كأستاذ</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_ANALYSE_PROF.length)} منحنيات بكالوريا تفاعلية</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              مختبر التحليل الحقيقي: اقرأ المنحنى وحرّر بتصحيح وزاري فوري
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              ① اضغط على النقاط الحرجة فوق المنحنى لاستخراج الأرقام والوحدات ← ② حرّر التحليل الرباعي
              على ورقة الإجابة ← ③ راقِب تنقيط الأستاذ الفوري (2.00ن) ورادار العبارات الممنوعة.
            </p>
          </div>
          <div className="shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: <RatioLtr a={reussis.length} b={CAS_ANALYSE_PROF.length} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="اختيار منحنى البكالوريا">
          {CAS_ANALYSE_PROF.map((c, i) => {
            const actif = i === index;
            const fait = reussis.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => changerCas(i)}
                aria-current={actif ? 'step' : undefined}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary shadow-sm'
                    : fait
                      ? 'border-forest/40 bg-sage-soft text-forest'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                }`}
              >
                {fait ? '✓ ' : ''}
                {nb(i + 1)}. <ScientificText text={c.sourceBac.split('·')[1]?.trim() ?? c.titre} />
              </button>
            );
          })}
        </div>
      </div>

      {/* مرافق المستكشف الصامت الحيّ */}
      <CompagnonMoustakchif
        etat={guideAnalyse.etat}
        message={guideAnalyse.message}
        source={guideAnalyse.source}
        indice={cas.reglePapier}
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-analyse"
      />

      {/* القسم 1: المنحنى التفاعلي SVG + جدول الاستخراج الحيّ */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {cas.uniteLabel} · {cas.sourceBac}
          </span>
          <span className="font-extrabold text-forest">
            النقاط المستخرجة:{' '}
            <RatioLtr a={pointsTrouves.length} b={cas.pointsCritiques.length} />
            {estDejaReussi ? ' · ✓ متقَن' : ''}
          </span>
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black text-ink sm:text-lg">
          <ScientificText text={cas.titre} />
        </h3>
        <p className="mt-1.5 rounded-xl border border-forest/20 bg-sage-soft/30 px-3.5 py-2 text-xs font-extrabold text-ink sm:text-sm">
          التعليمة: «<ScientificText text={cas.consigne} />»
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          {/* المنحنى البياني القابل للنقر */}
          <div className="rounded-2xl border border-line bg-bg/70 p-3 lg:col-span-3">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-extrabold text-mute">
              <span>المرحلة 1 · انقر النقاط الـ 3 المتوهّجة على المنحنى لقراءة القيم:</span>
              {!tousPointsExtraits && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setPointsParCas((prev) => ({
                      ...prev,
                      [cas.id]: cas.pointsCritiques.map((p) => p.id),
                    }));
                    setPointSelectionne(cas.pointsCritiques[0] ?? null);
                  }}
                  className="text-forest underline underline-offset-4 hover:text-ink"
                >
                  استخرج الكلّ
                </button>
              )}
            </div>

            <div className="relative overflow-hidden rounded-xl border border-line bg-paper p-2">
              <svg
                viewBox="0 0 420 236"
                style={LTR_FLEX}
                className="h-auto w-full select-none"
                role="img"
                aria-label={`منحنى تفاعلي: ${cas.titre}`}
                data-testid="courbe-svg-interactive"
              >
                {/* شبكة خلفية هادئة */}
                {cas.graduationsY.map((g) => (
                  <g key={`gy-${g.svgY}`}>
                    <line
                      x1="60"
                      y1={g.svgY}
                      x2="395"
                      y2={g.svgY}
                      stroke="currentColor"
                      className="text-line"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="52"
                      y={g.svgY + 4}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="700"
                      fill="currentColor"
                      className="text-mute"
                    >
                      {g.label}
                    </text>
                  </g>
                ))}
                {cas.graduationsX.map((g) => (
                  <g key={`gx-${g.svgX}`}>
                    <line
                      x1={g.svgX}
                      y1="30"
                      x2={g.svgX}
                      y2="190"
                      stroke="currentColor"
                      className="text-line"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={g.svgX}
                      y="206"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="currentColor"
                      className="text-mute"
                    >
                      {g.label}
                    </text>
                  </g>
                ))}

                {/* المحاور */}
                <line x1="60" y1="20" x2="60" y2="190" stroke="#225342" strokeWidth="2.2" />
                <line x1="60" y1="190" x2="398" y2="190" stroke="#225342" strokeWidth="2.2" />
                <polygon points="56,22 60,12 64,22" fill="#225342" />
                <polygon points="394,186 404,190 394,194" fill="#225342" />

                {/* تسميات المحاور */}
                <text x="242" y="15" textAnchor="middle" fontSize="11" fontWeight="800" fill="#225342">
                  ↑ {cas.axeYLabel}
                </text>
                <text x="230" y="226" textAnchor="middle" fontSize="11" fontWeight="800" fill="#225342">
                  {cas.axeXLabel}
                </text>

                {/* المنحنى البياني الحقيقي */}
                <path
                  d={cas.cheminSvg}
                  fill="none"
                  stroke="#225342"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* خطوط الإسقاط للنقطة المختارة */}
                {pointSelectionne && (
                  <g>
                    <line
                      x1={pointSelectionne.svgX}
                      y1={pointSelectionne.svgY}
                      x2={pointSelectionne.svgX}
                      y2="190"
                      stroke="#c85a32"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <line
                      x1="60"
                      y1={pointSelectionne.svgY}
                      x2={pointSelectionne.svgX}
                      y2={pointSelectionne.svgY}
                      stroke="#c85a32"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  </g>
                )}

                {/* النقاط الحرجة القابلة للنقر */}
                {cas.pointsCritiques.map((pt, idx) => {
                  const trouve = pointsTrouves.includes(pt.id);
                  const actif = pointSelectionne?.id === pt.id;
                  return (
                    <g
                      key={pt.id}
                      onClick={() => cliquerPoint(pt)}
                      className="cursor-pointer"
                    >
                      {!trouve && (
                        <circle
                          cx={pt.svgX}
                          cy={pt.svgY}
                          r="12"
                          fill="#e8b84b"
                          opacity="0.32"
                        />
                      )}
                      <circle
                        cx={pt.svgX}
                        cy={pt.svgY}
                        r={actif ? 9.5 : 8}
                        fill={trouve ? '#225342' : '#c85a32'}
                        stroke="#fff"
                        strokeWidth="2.5"
                      />
                      <text
                        x={pt.svgX}
                        y={pt.svgY + 3.5}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="900"
                        fill="#fff"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* أزرار لمسية قابلة للوصول بلوحة المفاتيح لكل نقطة حرجة */}
            <div className="mt-2.5 grid grid-cols-3 gap-1.5" role="group" aria-label="النقاط الحرجة على المنحنى">
              {cas.pointsCritiques.map((pt, idx) => {
                const trouve = pointsTrouves.includes(pt.id);
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => cliquerPoint(pt)}
                    aria-pressed={trouve}
                    className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-center text-[11px] font-extrabold transition ${
                      trouve
                        ? 'border-forest bg-sage-soft text-forest'
                        : 'border-clay/40 bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    {trouve ? (
                      <span className="inline-flex flex-wrap items-center justify-center gap-1">
                        <span>✓</span>
                        <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex items-center gap-1">
                          <span>{pt.valeurX}</span>
                          <span>→</span>
                          <span>{pt.valeurY}</span>
                        </span>
                      </span>
                    ) : (
                      `اقرأ النقطة ${nb(idx + 1)}`
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* جدول استخراج القيم بالوحدات (هامش المسوّدة) */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-4 lg:col-span-2">
            <div>
              <p className="text-xs font-black text-forest">
                جدول المسوّدة (القيم والوحدات المستخرجة)
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-mute">
                كلّ نقطة تنقرها على المنحنى تُسجَّل هنا جاهزة للتوظيف في التحليل:
              </p>

              <div className="mt-3 space-y-2">
                {cas.pointsCritiques.map((pt, idx) => {
                  const trouve = pointsTrouves.includes(pt.id);
                  return (
                    <div
                      key={pt.id}
                      className={`rounded-xl border p-2.5 text-xs transition ${
                        trouve
                          ? 'border-forest/35 bg-sage-soft/40'
                          : 'border-dashed border-line bg-bg/50'
                      }`}
                    >
                      {trouve ? (
                        <>
                          <div className="flex items-center justify-between gap-2 font-black text-forest">
                            <span>
                              {nb(idx + 1)}. {pt.etiquette}
                            </span>
                            <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex gap-1">
                              <span>{pt.valeurX}</span>
                              <span>→</span>
                              <span>{pt.valeurY}</span>
                            </span>
                          </div>
                          <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
                            {pt.signification}
                          </p>
                        </>
                      ) : (
                        <p className="font-bold text-mute">
                          {nb(idx + 1)}. انقر النقطة ({nb(idx + 1)}) على المنحنى لكشف إحداثياتها…
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {tousPointsExtraits && (
              <p className="mt-3 rounded-xl border border-forest/30 bg-sage-soft/50 px-3 py-2 text-[11.5px] font-black text-forest">
                ✓ استخرجتَ كلّ القيم بالوحدات! انتقل الآن لتحرير إجابتك في الورقة المسطّرة أسفله.
              </p>
            )}
          </div>
        </div>
      </article>

      {/* القسم 2: ورقة التحرير المسطّرة + مصحّح الأستاذ الآلي المباشر (2.00 / 2.00) */}
      <article className="carte p-5 sm:p-6">
        {/* شريط التنقيط الحيّ للمصحّح */}
        <div className="rounded-2xl border border-forest/30 bg-bg/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-mute">
                المرحلة 2 · تنقيط الأستاذ المصحّح المباشر على تحريرك:
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span
                  className="text-xl font-black text-forest"
                  data-testid="analyse-prof-score"
                >
                  <RatioLtr
                    a={evalRes.noteTotale.toFixed(2)}
                    b={evalRes.noteMax.toFixed(2)}
                  />
                </span>
                <span className="text-xs font-extrabold text-forest">نقطة</span>
                {evalRes.penaliteMotsInterdits > 0 && (
                  <span className="rounded-lg bg-clay/15 px-2 py-0.5 text-[11px] font-black text-clay">
                    خصم صياغة ممنوعة: -{evalRes.penaliteMotsInterdits.toFixed(2)}ن
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={testerErreurTypique}
                className="min-h-[38px] rounded-xl border border-clay/40 bg-clay/8 px-3 text-xs font-extrabold text-clay transition hover:bg-clay/15"
              >
                اختبر رادار الأخطاء الممنوعة
              </button>
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  setAfficherModele((v) => !v);
                }}
                className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-ink transition hover:border-forest"
              >
                {afficherModele ? (
                  <>
                    إخفاء نموذج <BdiLtr>20/20</BdiLtr>
                  </>
                ) : (
                  <>
                    قارن بنموذج <BdiLtr>20/20</BdiLtr>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                evalRes.motsInterdits.length > 0 ? 'bg-clay' : 'bg-forest'
              }`}
              style={{ width: `${pctNote}%` }}
            />
          </div>

          {/* شريط المعايير الأربعة (0.25 + 0.75 + 0.50 + 0.50) */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] font-extrabold sm:grid-cols-4">
            <div
              className={`rounded-lg border px-2.5 py-1.5 ${
                evalRes.details.definitionOk
                  ? 'border-forest/40 bg-sage-soft text-forest'
                  : 'border-line bg-paper text-mute'
              }`}
            >
              {evalRes.details.definitionOk ? '✓' : '○'} التعريف (+0.25ن)
            </div>
            <div
              className={`rounded-lg border px-2.5 py-1.5 ${
                evalRes.details.deconstructionOk
                  ? 'border-forest/40 bg-sage-soft text-forest'
                  : 'border-line bg-paper text-mute'
              }`}
            >
              {evalRes.details.deconstructionOk ? '✓' : '○'} الأرقام والوحدات (+0.75ن)
            </div>
            <div
              className={`rounded-lg border px-2.5 py-1.5 ${
                evalRes.details.relationOk
                  ? 'border-forest/40 bg-sage-soft text-forest'
                  : 'border-line bg-paper text-mute'
              }`}
            >
              {evalRes.details.relationOk ? '✓' : '○'} علاقة «كلّما» (+0.50ن)
            </div>
            <div
              className={`rounded-lg border px-2.5 py-1.5 ${
                evalRes.details.conclusionOk
                  ? 'border-forest/40 bg-sage-soft text-forest'
                  : 'border-line bg-paper text-mute'
              }`}
            >
              {evalRes.details.conclusionOk ? '✓' : '○'} الاستنتاج (+0.50ن)
            </div>
          </div>

          <p
            role="status"
            className={`mt-2.5 text-xs font-bold ${
              evalRes.motsInterdits.length > 0
                ? 'text-clay'
                : evalRes.reussi
                  ? 'text-forest'
                  : 'text-ink-soft'
            }`}
          >
            {evalRes.verdict}
          </p>
        </div>

        {/* رادار الكلمات الممنوعة (يشتعل بالأحمر فور كتابة خطأ قاتل!) */}
        {evalRes.motsInterdits.length > 0 && (
          <div
            role="alert"
            data-testid="radar-mots-interdits"
            className="mt-4 space-y-2 rounded-2xl border-2 border-clay/50 bg-clay/10 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-black text-clay sm:text-sm">
                ✕ رادار المصحّح: صياغة ممنوعة في ورقة البكالوريا!
              </p>
              <button
                type="button"
                onClick={appliquerCorrectionAutomatique}
                className="min-h-[34px] rounded-lg bg-forest px-3 text-xs font-extrabold text-on-primary transition hover:opacity-90"
              >
                طبّق الصياغة الوزارية السليمة ✓
              </button>
            </div>
            {evalRes.motsInterdits.map((al) => (
              <div key={al.motTrouve} className="rounded-xl border border-clay/25 bg-paper p-3 text-xs">
                <p className="font-black text-clay">المرفوض: «{al.motTrouve}»</p>
                <p className="mt-0.5 font-semibold text-ink-soft">{al.raison}</p>
                <p className="mt-1 font-extrabold text-forest">✓ البديل المضمون: {al.remplacement}</p>
              </div>
            ))}
          </div>
        )}

        {/* الحقول الأربعة لورقة التحرير المسطّرة */}
        <div className="mt-4 space-y-4">
          {/* 1. التعريف */}
          <div className="rounded-2xl border border-line bg-bg/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="champ-def" className="text-xs font-black text-ink">
                1. تعريف الوثيقة (+0.25ن) — يمثّل المنحنى تغيّرات (...) بدلالة (...)
              </label>
              <button
                type="button"
                onClick={() => insererChip('definition', cas.chipsDefinition[0])}
                className="min-h-[32px] rounded-lg border border-forest/35 bg-paper px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
              >
                + أدرج بداية وزارية
              </button>
            </div>
            <textarea
              id="champ-def"
              rows={2}
              value={brouillon.definition}
              onChange={(e) => majChamp('definition', e.target.value)}
              placeholder="اكتب هنا: يمثّل المنحنى تغيّرات ... بدلالة ... حيث نلاحظ:"
              className="mt-2 w-full rounded-xl border border-line bg-paper p-3 text-sm font-semibold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />
          </div>

          {/* 2. التفكيك بالأرقام والوحدات */}
          <div className="rounded-2xl border border-line bg-bg/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="champ-dec" className="text-xs font-black text-ink">
                2. تفكيك المعطيات بالأرقام والوحدات (+0.75ن) — دون تفسير ولا «المنحنى يصعد»
              </label>
              <div className="flex flex-wrap gap-1.5">
                {cas.chipsDeconstruction.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => insererChip('deconstruction', chip)}
                    className="min-h-[32px] rounded-lg border border-forest/35 bg-paper px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
                  >
                    + أدرج المجال {nb(idx + 1)}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="champ-dec"
              rows={3}
              value={brouillon.deconstruction}
              onChange={(e) => majChamp('deconstruction', e.target.value)}
              placeholder="وظّف القيم والوحدات التي استخرجتها من المنحنى أعلاه (مثلًا: عند 0... تتناقص من ... إلى ...)."
              className="mt-2 w-full rounded-xl border border-line bg-paper p-3 text-sm font-semibold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />
          </div>

          {/* 3. العلاقة كلّما */}
          <div className="rounded-2xl border border-line bg-bg/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="champ-rel" className="text-xs font-black text-ink">
                3. الربط بعلاقة منطقية «كلّما...» (+0.50ن)
              </label>
              <button
                type="button"
                onClick={() => insererChip('relation', cas.chipsRelation[0])}
                className="min-h-[32px] rounded-lg border border-forest/35 bg-paper px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
              >
                + أدرج صيغة العلاقة
              </button>
            </div>
            <textarea
              id="champ-rel"
              rows={2}
              value={brouillon.relation}
              onChange={(e) => majChamp('relation', e.target.value)}
              placeholder="اكتب هنا: كلّما زاد ... تناقصت / تزايدت ..."
              className="mt-2 w-full rounded-xl border border-line bg-paper p-3 text-sm font-semibold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />
          </div>

          {/* 4. الاستنتاج */}
          <div className="rounded-2xl border border-line bg-bg/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="champ-con" className="text-xs font-black text-ink">
                4. الاستنتاج العلمي الموجز (+0.50ن) — معلومة جديدة لا تُكرّر الأرقام
              </label>
              <button
                type="button"
                onClick={() => insererChip('conclusion', cas.chipsConclusion[0])}
                className="min-h-[32px] rounded-lg border border-forest/35 bg-paper px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
              >
                + أدرج الاستنتاج النموذجي
              </button>
            </div>
            <textarea
              id="champ-con"
              rows={2}
              value={brouillon.conclusion}
              onChange={(e) => majChamp('conclusion', e.target.value)}
              placeholder="اكتب هنا: ومنه نستنتج أنّ ..."
              className="mt-2 w-full rounded-xl border border-line bg-paper p-3 text-sm font-semibold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />
          </div>
        </div>

        {/* المقارنة مع النموذج الوزاري 20/20 */}
        {afficherModele && (
          <div className="mt-4 rounded-2xl border border-forest/35 bg-sage-soft/35 p-4 text-xs leading-relaxed sm:text-sm">
            <p className="font-black text-forest">✓ الإجابة النموذجية الوزارية (2.00 / 2.00):</p>
            <div className="font-naskh mt-2 space-y-1.5 text-ink">
              <p>{cas.modele20.definition}</p>
              <p>{cas.modele20.deconstruction}</p>
              <p>{cas.modele20.relation}</p>
              <p className="font-extrabold text-forest">{cas.modele20.conclusion}</p>
            </div>
          </div>
        )}

        {/* نصيحة الأستاذة بالدارجة ⇄ قاعدة الورقة */}
        <div className="mt-4 rounded-xl border border-line bg-bg/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-ink">سرّ الأستاذ المصحّح يوم الباك</span>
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
            {modeVoix === 'darja' ? cas.astuceDarja : cas.reglePapier}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {onEtapeSuivante && (
            <button
              type="button"
              onClick={onEtapeSuivante}
              className="btn btn-secondary min-h-[42px] px-4 text-xs"
            >
              الانتقال إلى الخطوة 3: حرّر وارسم
            </button>
          )}
          <button
            type="button"
            onClick={() => changerCas((index + 1) % CAS_ANALYSE_PROF.length)}
            className="btn btn-primary min-h-[42px] px-5 text-xs"
          >
            {index + 1 < CAS_ANALYSE_PROF.length ? 'المنحنى التالي ←' : 'إعادة من المنحنى 1'}
          </button>
        </div>
      </article>
    </section>
  );
}
