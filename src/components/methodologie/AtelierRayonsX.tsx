// الورشة 4 (الخطوة 4 على الورقة): طاولة الأستاذ المصحّح بقلم أحمر (أشعّة المؤشّرات 0.25ن)
// التلميذ يقدّر العلامة بنفسه على كل سطر (0.25 / 0.50 / 0.75 / 1.00ن) قبل مقارنة تصحيحه بسلم التنقيط الوزاري!

import { useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_RAYONS_X,
  calculerNoteRayonX,
  type SegmentRayonX,
} from '../../data/methodologie/kitfiPro';
import type {
  EtatMoustakchif,
  IdeeBacSauvee,
  ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { BdiLtr } from '../BdiLtr';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_FLEX = { direction: 'ltr' } as const;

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

const CHOIX_BAREME = [0.25, 0.5, 0.75, 1.0];

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onOutilSuivant?: () => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif?: ModeMoustakchif;
  onChangerModeMoustakchif?: (m: ModeMoustakchif) => void;
}

function formaterNote(val: number): string {
  return val.toFixed(2);
}

export default function AtelierRayonsX({
  reussis,
  onReussi,
  onOutilSuivant,
  onSauverIdee,
  modeMoustakchif = 'guided',
  onChangerModeMoustakchif,
}: Props) {
  const [index, setIndex] = useState(0);
  const [modeNotation, setModeNotation] = useState<'prof' | 'rapide'>('prof');
  const [estimations, setEstimations] = useState<Record<string, number>>({});
  const [baremeRevele, setBaremeRevele] = useState(false);

  const [idsInspectes, setIdsInspectes] = useState<string[]>([]);
  const [segmentActif, setSegmentActif] = useState<SegmentRayonX | null>(null);
  const [choixPiege, setChoixPiege] = useState<string | null>(null);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const cas = CAS_RAYONS_X[index];
  const note = calculerNoteRayonX(cas, idsInspectes);
  const estDejaReussi = reussis.includes(cas.id);
  const piegeJuste = choixPiege === cas.idSegmentCritique;

  const totalEstime = Object.values(estimations).reduce((acc, v) => acc + v, 0);
  const nbEstimes = cas.segments.filter((s) => estimations[s.id] !== undefined).length;
  const tousEstimes = nbEstimes === cas.segments.length;
  const pretPourDefiPiege = modeNotation === 'prof' ? baremeRevele : note.toutInspecte;

  const nbCorrespondancesExactes = cas.segments.filter(
    (s) => estimations[s.id] !== undefined && Math.abs(estimations[s.id] - s.points) < 0.01,
  ).length;
  const pctPrecisionProf =
    cas.segments.length > 0 ? Math.round((nbCorrespondancesExactes / cas.segments.length) * 100) : 0;

  const pctProgression =
    modeNotation === 'prof'
      ? Math.round((nbEstimes / Math.max(1, cas.segments.length)) * 100)
      : cas.noteTotale > 0
        ? Math.min(100, Math.round((note.noteDecouverte / cas.noteTotale) * 100))
        : 0;

  const [avertissementVide, setAvertissementVide] = useState(false);

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setEstimations({});
    setBaremeRevele(false);
    setAvertissementVide(false);
    setIdsInspectes([]);
    setSegmentActif(null);
    setChoixPiege(null);
  }

  function attribuerNoteProf(segId: string, valeur: number) {
    if (baremeRevele) return;
    sonClic();
    setAvertissementVide(false);
    setEstimations((prev) => ({ ...prev, [segId]: valeur }));
  }

  function comparerAvecBaremeMinisteriel() {
    if (nbEstimes === 0) {
      sonFaux();
      setAvertissementVide(true);
      return;
    }
    setAvertissementVide(false);
    sonJuste();
    setBaremeRevele(true);
    setIdsInspectes(cas.segments.map((s) => s.id));
  }

  function inspecterSegment(seg: SegmentRayonX) {
    setSegmentActif(seg);
    if (!idsInspectes.includes(seg.id)) {
      sonJuste();
      setIdsInspectes((prev) => [...prev, seg.id]);
    } else {
      sonClic();
    }
  }

  function toutScanner() {
    sonClic();
    setIdsInspectes(cas.segments.map((s) => s.id));
    setSegmentActif(cas.segments[0] ?? null);
  }

  function repondrePiege(segId: string) {
    setChoixPiege(segId);
    if (segId === cas.idSegmentCritique) {
      sonJuste();
      onReussi(cas.id);
      const segCrit = cas.segments.find((s) => s.id === cas.idSegmentCritique);
      if (segCrit) {
        onSauverIdee?.({
          id: `idee-rayonx-${cas.id}`,
          categorie: 'pieges',
          source: 'سلم التنقيط الوزاري 0.25ن',
          titre: `مؤشّر لا يُنسى في «${cas.titre}» (+${segCrit.points.toFixed(2)}ن)`,
          regle: segCrit.pourquoiPoints,
        });
      }
    } else {
      sonFaux();
    }
  }

  return (
    <section
      className="space-y-4"
      aria-label="طاولة الأستاذ المصحّح وأشعّة المؤشّرات 0.25 نقطة"
      data-testid="atelier-rayons-x"
    >
      {/* الترويسة والتنقّل */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 4 · طاولة الأستاذ المصحّح بقلم أحمر</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_RAYONS_X.length)} نماذج تصحيح وزاري</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              أشعّة المؤشّرات: نقّط الورقة بقلم الأستاذ ثمّ قارن بسلم الوزارة
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              امنح كلّ جملة علامتها المقدّرة (من <BdiLtr>0.25</BdiLtr> إلى <BdiLtr>1.00</BdiLtr> ن) بقلم
              المصحّح، ثم قارن دقّة تنقيطك بالسلم الوزاري الرسمي واكتشف المؤشّر الأكثر ضياعًا يوم الباك.
            </p>
          </div>
          <div className="shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: <RatioLtr a={reussis.length} b={CAS_RAYONS_X.length} />
          </div>
        </div>

        {/* مبدّل الوضع: وضع الأستاذ المصحّح (التفاعلي) ⇄ الكشف السريع */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="اختيار نموذج التنقيط">
            {CAS_RAYONS_X.map((c, i) => {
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

          <div
            className="inline-flex rounded-xl border border-line bg-paper p-0.5 text-[11px] font-extrabold"
            role="tablist"
            aria-label="وضع استخدام الورشة"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modeNotation === 'prof'}
              onClick={() => {
                sonClic();
                setModeNotation('prof');
              }}
              className={`min-h-[34px] rounded-lg px-3 transition ${
                modeNotation === 'prof'
                  ? 'bg-clay text-white'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              قلم الأستاذ المصحّح
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modeNotation === 'rapide'}
              onClick={() => {
                sonClic();
                setModeNotation('rapide');
              }}
              className={`min-h-[34px] rounded-lg px-3 transition ${
                modeNotation === 'rapide'
                  ? 'bg-forest text-on-primary'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              كشف سريع
            </button>
          </div>
        </div>
      </div>

      {/* مرافق المستكشف الصامت (الخطوة 4: عين المصحّح 0.25ن) */}
      {(() => {
        let etatGuide: EtatMoustakchif = 'focus';
        let messageGuide =
          'اجلس مكان الأستاذ المصحّح: امنح كلّ جملة علامتها المقدّرة لترى كيف تُوزّع كلّ 0.25 نقطة.';
        if (choixPiege && !piegeJuste) {
          etatGuide = 'trap';
          messageGuide =
            'ليس هذا هو المؤشّر الأكثر ضياعًا — ابحث عن الجملة التي يغفلها التلاميذ وتكلّفهم النقطة الحاسمة.';
        } else if (piegeJuste) {
          etatGuide = 'approved';
          messageGuide =
            '✓ عين مصحّح 20/20! عرفت بدقّة أين يضيع 0.25ن وحُفظت القاعدة في بنك أفكارك.';
        } else if (baremeRevele) {
          etatGuide = 'check';
          messageGuide =
            'قارن تقديرك بسلم الوزارة الرسمي ثم اصطد الجملة الحرجة التي يغفلها أغلب التلاميذ.';
        }
        return (
          <CompagnonMoustakchif
            etat={etatGuide}
            message={messageGuide}
            source="عين المصحّح · سلم 0.25ن"
            indice="المصحّح لا ينقّط طول الفقرة بل وجود المؤشّر الدقيق (الوحدة، الرابط السببي، أو الاستنتاج المستقل)."
            mode={modeMoustakchif}
            onChangerMode={onChangerModeMoustakchif}
            compact
            testId="moustakchif-rayonsx"
          />
        );
      })()}

      {/* ورقة التصحيح بالأشعّة */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>{cas.uniteLabel}</span>
          {estDejaReussi && <span className="font-extrabold text-forest">✓ متقَن</span>}
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black text-ink sm:text-lg">{cas.titre}</h3>

        <p className="mt-2 text-xs font-bold text-ink-soft sm:text-sm">
          <span className="text-forest">التعليمة: </span>«{cas.consigne}»
        </p>

        {/* عدّاد العلامة المباشر */}
        <div className="mt-4 rounded-2xl border border-line bg-bg/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold text-mute">
                {modeNotation === 'prof'
                  ? baremeRevele
                    ? 'دقّة تصحيحك مقارنة بسلم الوزارة:'
                    : 'مجموع العلامات التي منحتَها بقلمك الأحمر:'
                  : 'العلامة المكتشفة من ورقة التصحيح:'}
              </p>
              <p className="mt-0.5 text-lg font-black text-forest" data-testid="rayonsx-score">
                {modeNotation === 'prof' ? (
                  baremeRevele ? (
                    <>
                      <span className="tnum">{nb(pctPrecisionProf)}% دقّة</span>{' '}
                      <span className="text-xs font-bold text-mute">
                        (<RatioLtr a={nbCorrespondancesExactes} b={cas.segments.length} /> سطور مطابقة)
                      </span>
                    </>
                  ) : (
                    <>
                      <RatioLtr a={formaterNote(totalEstime)} b={formaterNote(cas.noteTotale)} />{' '}
                      <span className="text-xs font-extrabold">نقطة</span>
                    </>
                  )
                ) : (
                  <>
                    <RatioLtr a={formaterNote(note.noteDecouverte)} b={formaterNote(cas.noteTotale)} />{' '}
                    <span className="text-xs font-extrabold">نقطة</span>
                  </>
                )}
              </p>
            </div>

            {modeNotation === 'prof' && !baremeRevele && (
              <button
                type="button"
                onClick={comparerAvecBaremeMinisteriel}
                className={`btn min-h-[40px] px-4 text-xs ${
                  tousEstimes ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {tousEstimes ? 'قارن بتصحيح الوزارة ✓' : 'اكشف التصحيح الوزاري الآن'}
              </button>
            )}

            {modeNotation === 'rapide' && !note.toutInspecte && (
              <button
                type="button"
                onClick={toutScanner}
                className="btn btn-secondary min-h-[38px] px-3.5 text-xs"
              >
                اكشف كلّ المؤشّرات
              </button>
            )}
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                modeNotation === 'prof' && !baremeRevele ? 'bg-clay' : 'bg-forest'
              }`}
              style={{ width: `${pctProgression}%` }}
            />
          </div>
          {avertissementVide && modeNotation === 'prof' && !baremeRevele && (
            <p role="alert" className="mt-2 text-xs font-bold text-clay">
              قدّر علامة سطر واحد على الأقل بقلمك الأحمر أسفله أولًا لتقيس دقّتك مقارنة بسلم الوزارة!
            </p>
          )}
        </div>

        {/* الجمل — وضع قلم الأستاذ المصحّح أو وضع الكشف السريع */}
        <div className="mt-4 space-y-2.5">
          <p className="text-xs font-black text-ink">
            {modeNotation === 'prof'
              ? 'اختر بقلمك الأحمر العلامة التي يستحقّها كلّ سطر من الإجابة النموذجية:'
              : 'اضغط على كلّ سطر في الإجابة النموذجية لكشف علامته ومعياره:'}
          </p>

          {cas.segments.map((seg, idx) => {
            if (modeNotation === 'prof') {
              const est = estimations[seg.id];
              const exact = baremeRevele && est !== undefined && Math.abs(est - seg.points) < 0.01;
              return (
                <div
                  key={seg.id}
                  className={`rounded-xl border p-3.5 transition ${
                    baremeRevele
                      ? exact
                        ? 'border-forest bg-sage-soft/45'
                        : 'border-honey-line bg-honey-soft/25'
                      : est !== undefined
                        ? 'border-clay/45 bg-paper'
                        : 'border-line bg-paper'
                  }`}
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                    <p className="font-naskh text-sm font-bold leading-relaxed text-ink sm:text-base">
                      <span className="tnum font-sans text-xs font-black text-mute">
                        {nb(idx + 1)}.{' '}
                      </span>
                      {seg.texte}
                    </p>

                    {/* أزرار قلم الأستاذ المصحّح */}
                    <div
                      className="flex shrink-0 flex-wrap items-center gap-1"
                      role="group"
                      aria-label={`تقدير علامة السطر ${nb(idx + 1)}`}
                    >
                      {CHOIX_BAREME.map((val) => {
                        const choisi = est === val;
                        const estOfficiel = baremeRevele && Math.abs(seg.points - val) < 0.01;
                        return (
                          <button
                            key={val}
                            type="button"
                            dir="ltr"
                            disabled={baremeRevele}
                            onClick={() => attribuerNoteProf(seg.id, val)}
                            aria-pressed={choisi}
                            className={`tnum min-h-[34px] rounded-lg border px-2 text-[11px] font-black transition ${
                              estOfficiel
                                ? 'border-forest bg-forest text-on-primary'
                                : choisi
                                  ? 'border-clay bg-clay text-white'
                                  : 'border-line bg-bg text-ink-soft hover:border-clay/60'
                            }`}
                          >
                            +{formaterNote(val)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {baremeRevele && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-2 text-xs leading-relaxed">
                      <div>
                        <span className="font-black text-forest">{seg.critere}: </span>
                        <span className="font-semibold text-ink-soft">{seg.pourquoiPoints}</span>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-black ${
                          exact ? 'bg-sage-soft text-forest' : 'bg-clay/10 text-clay'
                        }`}
                      >
                        {exact
                          ? `✓ مطابق (+${formaterNote(seg.points)}ن)`
                          : `السلم الرسمي: +${formaterNote(seg.points)}ن`}
                      </span>
                    </div>
                  )}
                </div>
              );
            }

            // الوضع السريع
            const inspecte = idsInspectes.includes(seg.id);
            const actif = segmentActif?.id === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => inspecterSegment(seg)}
                aria-pressed={inspecte}
                className={`block w-full rounded-xl border p-3.5 text-right transition ${
                  actif
                    ? 'border-forest bg-sage-soft/55'
                    : inspecte
                      ? 'border-forest/35 bg-paper'
                      : 'border-line bg-paper hover:border-forest/45'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-naskh text-sm font-bold leading-relaxed text-ink sm:text-base">
                    <span className="tnum font-sans text-xs font-black text-mute">
                      {nb(idx + 1)}.{' '}
                    </span>
                    {seg.texte}
                  </span>
                  <span
                    className={`tnum shrink-0 rounded-lg px-2 py-1 text-xs font-black ${
                      inspecte
                        ? 'border border-forest/30 bg-sage-soft text-forest'
                        : 'border border-line bg-bg text-mute'
                    }`}
                  >
                    {inspecte ? `+${formaterNote(seg.points)} ن` : '؟ ن'}
                  </span>
                </div>

                {inspecte && (
                  <div className="mt-2 border-t border-line/80 pt-2 text-xs leading-relaxed">
                    <span className="font-black text-forest">{seg.critere}: </span>
                    <span className="font-semibold text-ink-soft">{seg.pourquoiPoints}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* تحدّي الأستاذة المصحّحة: ما المؤشّر الأكثر نسيانًا؟ */}
        {pretPourDefiPiege && (
          <div className="mt-5 rounded-2xl border border-honey-line bg-honey-soft/35 p-4 sm:p-5">
            <p className="text-xs font-black text-honey-ink sm:text-sm">
              تحدّي عين المصحّح · {cas.questionPiege}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {cas.segments.map((seg, idx) => {
                const selectionne = choixPiege === seg.id;
                const estBon = seg.id === cas.idSegmentCritique;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => repondrePiege(seg.id)}
                    aria-pressed={selectionne}
                    className={`min-h-[46px] rounded-xl border p-3 text-right text-xs font-bold transition ${
                      selectionne
                        ? estBon
                          ? 'border-forest bg-sage-soft text-ink'
                          : 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    <span className="tnum font-black text-forest">{nb(idx + 1)}. </span>
                    {seg.critere} ({`+${formaterNote(seg.points)}ن`})
                  </button>
                );
              })}
            </div>

            {choixPiege && !piegeJuste && (
              <p className="mt-3 text-xs font-bold text-clay" role="status">
                ✕ ليس هذا هو المؤشّر الأكثر ضياعًا — فكّر في الخطوة التي يقفز عليها التلاميذ عادةً
                رغم أنّ عليها علامة مضمونة، وجرّب مرة أخرى.
              </p>
            )}

            {piegeJuste && (
              <div className="mt-4 space-y-3" role="status">
                <div className="rounded-xl border border-forest/35 bg-paper p-3.5 text-xs leading-relaxed sm:text-sm">
                  <p className="font-black text-forest">✓ أصبتَ كأنّك مصحّح رسمي!</p>
                  <p className="mt-1 font-semibold text-ink-soft">{cas.explicationPiege}</p>
                </div>

                {/* بالدارجة السريعة ⇄ قاعدة الورقة */}
                <div className="rounded-xl border border-line bg-paper p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-ink">
                      طبّقها هكذا في ورقتك يوم الباك
                    </span>
                    <div
                      className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-[11px] font-extrabold"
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

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {onOutilSuivant && (
                    <button
                      type="button"
                      onClick={onOutilSuivant}
                      className="btn btn-secondary min-h-[42px] px-4 text-xs"
                    >
                      جرّب مترجم المصطلح الوزاري
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => changerCas((index + 1) % CAS_RAYONS_X.length)}
                    className="btn btn-primary min-h-[42px] px-5 text-xs"
                  >
                    {index + 1 < CAS_RAYONS_X.length
                      ? 'النموذج التالي ←'
                      : 'إعادة من النموذج 1'}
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
