// مختبر الفضول التفاعلي — نسخة أصلية داخل التطبيق موحّدة التصميم والخطوط.
// 11 وحدة × تجربتان تفاعليتان (22 تجربة) يتحكّم التلميذ فيها بالشروط والمنزلق مباشرة
// مع مخطط SVG يتغيّر لحظيًّا، ومنهجية مبسّطة في 3 خطوات (جرّب ← لاحظ ← استنتج)، وقراءة صوتية بصوت المستكشف.

import { useEffect, useMemo, useState } from 'react';
import {
  EXPERIENCES_LABO,
  UNITES_LABO,
  experiencesDeUnite,
  type ExperienceLabo,
} from '../data/laboratoireCuriosite';
import {
  BOUSSOLE_EVENT_TYPE,
  BOUSSOLE_SCHEMA_VERSION,
  BOUSSOLE_SOURCE,
  type BoussoleAttemptEvent,
} from '../types/boussoleBridge';
import { nb } from '../utils/dates';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import { IcoBoussole, IcoRetour, IcoVerifie } from './Icones';
import SchemaLaboSvg from './SchemaLaboSvg';

interface Props {
  onFermer?: () => void;
  onAteliers: () => void;
  onUltimes?: () => void;
  onBoussoleEvent?: (evt: BoussoleAttemptEvent) => void;
}

const CLE_PROGRES_LABO = 'kunz_labo_curiosite_v1';

function chargerFaits(): Record<string, boolean> {
  try {
    const brut = localStorage.getItem(CLE_PROGRES_LABO);
    if (!brut) return {};
    const parsed = JSON.parse(brut) as Record<string, boolean>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sauvegarderFaits(faits: Record<string, boolean>): void {
  try {
    localStorage.setItem(CLE_PROGRES_LABO, JSON.stringify(faits));
  } catch {
    // وضع خاص أو تخزين ممتلئ — نتجاهل بهدوء
  }
}

const ETAPES_SIMPLES = [
  { num: '1', titre: 'جرّب وبدّل الشرط', desc: 'غيّر الوسط وحرّك المنزلق لترى أثر الشرط على المخطط فورًا.' },
  { num: '2', titre: 'لاحظ التغيّر بالأرقام', desc: 'اقرأ الملاحظة المتغيّرة واربطها بما يتحرّك في الرسم.' },
  { num: '3', titre: 'استنتج وتحقّق', desc: 'أجب عن سؤال التحقّق السريع لتثبيت القاعدة العلمية.' },
];

export default function LaboratoireCuriosite({
  onFermer,
  onAteliers,
  onUltimes,
  onBoussoleEvent,
}: Props) {
  const [uniteActive, setUniteActive] = useState<string>(UNITES_LABO[0]?.id ?? 'u1');
  const [expId, setExpId] = useState<string>(EXPERIENCES_LABO[0]?.id ?? 'u1-transcription');
  const [faits, setFaits] = useState<Record<string, boolean>>(() => chargerFaits());

  const experiencesUnite = useMemo(() => experiencesDeUnite(uniteActive), [uniteActive]);
  const experience: ExperienceLabo = useMemo(() => {
    return (
      experiencesUnite.find((e) => e.id === expId) ??
      experiencesUnite[0] ??
      EXPERIENCES_LABO[0]
    );
  }, [experiencesUnite, expId]);

  const [conditionId, setConditionId] = useState<string>(experience.conditions[0]?.id ?? '');
  const [valeurSlider, setValeurSlider] = useState<number>(experience.sliderDefaut);
  const [choixQuiz, setChoixQuiz] = useState<number | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);

  // إعادة ضبط الشرط والمنزلق وسؤال التحقّق عند الانتقال إلى تجربة جديدة
  useEffect(() => {
    setConditionId(experience.conditions[0]?.id ?? '');
    setValeurSlider(experience.sliderDefaut);
    setChoixQuiz(null);
    arreterVoixArabe();
    setEnLectureVoix(false);
  }, [experience]);

  useEffect(() => {
    return () => {
      arreterVoixArabe();
    };
  }, []);

  const resultat = useMemo(
    () => experience.simuler(conditionId, valeurSlider),
    [experience, conditionId, valeurSlider],
  );

  const totalFaits = useMemo(
    () => EXPERIENCES_LABO.filter((e) => Boolean(faits[e.id])).length,
    [faits],
  );

  function choisirUnite(uid: string): void {
    sonClic();
    setUniteActive(uid);
    const liste = experiencesDeUnite(uid);
    if (liste[0]) setExpId(liste[0].id);
  }

  function choisirExperience(id: string): void {
    sonClic();
    setExpId(id);
  }

  function choisirCondition(cid: string): void {
    sonClic();
    setConditionId(cid);
  }

  function repondreQuiz(idx: number): void {
    setChoixQuiz(idx);
    const juste = idx === experience.quizBonneIndex;
    if (juste) {
      if (!faits[experience.id]) {
        const next = { ...faits, [experience.id]: true };
        setFaits(next);
        sauvegarderFaits(next);
        sonApplaudissement();
      } else {
        sonJuste();
      }
    } else {
      sonFaux();
    }

    onBoussoleEvent?.({
      type: BOUSSOLE_EVENT_TYPE,
      schemaVersion: BOUSSOLE_SCHEMA_VERSION,
      source: BOUSSOLE_SOURCE,
      attemptId: `labo-${experience.id}-${Date.now()}`,
      exerciseId: experience.id,
      unitId: experience.uniteId as BoussoleAttemptEvent['unitId'],
      verbe: 'استنتج',
      titre: experience.titre,
      reussi: juste,
      timestamp: new Date().toISOString(),
      origine: 'boussole',
      mode: 'atelier',
    });
  }

  function basculerLectureVoix(): void {
    if (enLectureVoix) {
      arreterVoixArabe();
      setEnLectureVoix(false);
      return;
    }
    const texteComplet = `${experience.titre}. ${experience.questionCuriosite} الملاحظة: ${resultat.observation} الاستنتاج: ${resultat.conclusion}`;
    const ok = lireVoixArabe(texteComplet, {
      onDebut: () => setEnLectureVoix(true),
      onFin: () => setEnLectureVoix(false),
    });
    if (!ok) setEnLectureVoix(false);
  }

  function allerSuivante(): void {
    sonClic();
    const idx = EXPERIENCES_LABO.findIndex((e) => e.id === experience.id);
    const next = EXPERIENCES_LABO[(idx + 1) % EXPERIENCES_LABO.length];
    if (next) {
      setUniteActive(next.uniteId);
      setExpId(next.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const quizReussi = choixQuiz === experience.quizBonneIndex;
  const voixOk = paroleDisponible();

  return (
    <section
      dir="rtl"
      aria-label="مختبر الفضول التفاعلي"
      data-module="boussole"
      className="fixed inset-0 z-50 flex flex-col bg-bg text-ink"
    >
      {/* ترويسة واحدة موحّدة ونظيفة (لا ترويسة مزدوجة ولا إطار خارجي) */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2 sm:flex-nowrap sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {onFermer && (
            <button
              type="button"
              onClick={onFermer}
              aria-label="رجوع إلى الباك والمنهجية"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-ink-soft transition-colors hover:border-forest hover:text-forest"
            >
              <span className="block h-4 w-4" aria-hidden="true">
                <IcoRetour />
              </span>
              <span>رجوع</span>
            </button>
          )}
          <span
            className="hidden h-8 w-8 shrink-0 place-items-center rounded-xl bg-forest text-paper sm:grid"
            aria-hidden="true"
          >
            <span className="block h-4 w-4">
              <IcoBoussole />
            </span>
          </span>
          <div className="min-w-0">
            <h1 className="font-naskh truncate text-sm font-black text-ink sm:text-base">
              مختبر الفضول التفاعلي
            </h1>
            <p className="hidden text-[11px] font-bold text-mute sm:block tnum">
              {nb(UNITES_LABO.length)} وحدة · {nb(EXPERIENCES_LABO.length)} تجربة بيدك ({nb(totalFaits)} مُنجزة)
            </p>
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto">
          {onUltimes && (
            <button
              type="button"
              onClick={onUltimes}
              className="min-h-[38px] flex-1 rounded-xl bg-forest px-3 text-xs font-extrabold text-paper transition-opacity hover:opacity-90 sm:min-h-[40px] sm:flex-none"
            >
              التمارين القصوى
            </button>
          )}
          <button
            type="button"
            onClick={onAteliers}
            className="min-h-[38px] flex-1 rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-forest transition-colors hover:border-forest sm:min-h-[40px] sm:flex-none"
          >
            مختبر الإجابة
          </button>
        </div>
      </header>

      {/* جسم المختبر القابل للتمرير */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-12 pt-5">
        <div className="mx-auto max-w-4xl space-y-4">
          {/* شريط المنهجية المبسّطة (3 خطوات واضحة) */}
          <div className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="eyebrow">منهجية المختبر المبسّطة</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">
                  تحكّم في الشروط بيدك لترى الفكرة العلمية تتشكّل أمامك
                </p>
              </div>
              <span className="tnum rounded-xl border border-forest/25 bg-sage-soft px-3 py-1 text-xs font-extrabold text-forest-deep">
                أنجزت {nb(totalFaits)} / {nb(EXPERIENCES_LABO.length)}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {ETAPES_SIMPLES.map((etape) => (
                <div
                  key={etape.num}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-cream/70 p-2.5"
                >
                  <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-forest text-xs font-black text-paper">
                    {etape.num}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-ink">{etape.titre}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-mute">{etape.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* شريط اختيار الوحدة (11 وحدة كاملة) */}
          <nav aria-label="وحدات مختبر الفضول" className="card p-3">
            <p className="mb-2 text-xs font-extrabold text-mute">اختر الوحدة (تجربتان لكلّ وحدة):</p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {UNITES_LABO.map((u) => {
                const exosU = experiencesDeUnite(u.id);
                const nbFaitsU = exosU.filter((e) => Boolean(faits[e.id])).length;
                const active = u.id === uniteActive;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => choisirUnite(u.id)}
                    aria-pressed={active}
                    className={`flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition-colors ${
                      active
                        ? 'border-forest bg-forest text-paper'
                        : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
                    }`}
                  >
                    <span className="tnum">و{nb(u.num)}</span>
                    <span>{u.titre}</span>
                    {nbFaitsU > 0 && (
                      <span
                        className={`tnum rounded-md px-1.5 py-0.5 text-[10px] ${
                          active ? 'bg-paper/20 text-paper' : 'bg-sage-soft text-forest-deep'
                        }`}
                      >
                        {nb(nbFaitsU)}/{nb(exosU.length)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* اختيار إحدى التجربتين داخل الوحدة */}
          <div className="grid gap-2.5 sm:grid-cols-2" role="tablist" aria-label="تجربتا الوحدة">
            {experiencesUnite.map((exp, index) => {
              const active = exp.id === experience.id;
              const fait = Boolean(faits[exp.id]);
              return (
                <button
                  key={exp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => choisirExperience(exp.id)}
                  className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                    active
                      ? 'border-forest bg-sage-soft/50 text-forest-deep shadow-sm'
                      : 'border-line bg-paper text-ink hover:border-forest/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-forest">
                      تجربة {nb(index + 1)} · الوحدة {nb(exp.uniteNum)}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-black">{exp.titre}</p>
                  </div>
                  {fait && (
                    <span
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-paper"
                      aria-label="تجربة منجزة"
                    >
                      <span className="block h-4 w-4">
                        <IcoVerifie />
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* بطاقة التجربة التفاعلية النشطة */}
          <article className="card space-y-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="eyebrow">
                  الوحدة {nb(experience.uniteNum)} · {experience.uniteTitre}
                </p>
                <h2 className="font-naskh mt-1 text-xl font-black text-ink sm:text-2xl">
                  {experience.titre}
                </h2>
                <p className="mt-1.5 text-sm font-bold leading-relaxed text-forest-deep">
                  سؤال الفضول: {experience.questionCuriosite}
                </p>
              </div>
              {voixOk && (
                <button
                  type="button"
                  onClick={basculerLectureVoix}
                  aria-label={enLectureVoix ? 'إيقاف صوت المستكشف' : 'المستكشف يقرأ الملاحظة والاستنتاج'}
                  className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold transition-colors ${
                    enLectureVoix
                      ? 'border-forest bg-forest text-paper'
                      : 'border-line bg-cream text-forest hover:border-forest'
                  }`}
                >
                  <span aria-hidden="true">{enLectureVoix ? '■' : '▶'}</span>
                  <span>{enLectureVoix ? 'إيقاف الصوت' : 'اسمع المستكشف'}</span>
                </button>
              )}
            </div>

            {/* أدوات التحكّم بيد التلميذ (الشروط + المنزلق) */}
            <div className="rounded-2xl border border-line bg-cream/65 p-4 space-y-4">
              <div>
                <p className="mb-2 text-xs font-extrabold text-ink">
                  1) اختر الشرط التجريبي:
                </p>
                <div className="flex flex-wrap gap-2">
                  {experience.conditions.map((c) => {
                    const actif = c.id === conditionId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => choisirCondition(c.id)}
                        aria-pressed={actif}
                        className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                          actif
                            ? 'border-forest bg-forest text-paper shadow-sm'
                            : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="labo-slider" className="text-xs font-extrabold text-ink">
                    2) حرّك المتغيّر ({experience.sliderLabel}):
                  </label>
                  <span className="tnum rounded-lg bg-forest px-2.5 py-1 text-xs font-black text-paper">
                    {`${valeurSlider} ${experience.sliderUnite}`}
                  </span>
                </div>
                <input
                  id="labo-slider"
                  type="range"
                  min={experience.sliderMin}
                  max={experience.sliderMax}
                  step={experience.sliderStep}
                  value={valeurSlider}
                  onChange={(e) => setValeurSlider(Number(e.target.value))}
                  className="h-2.5 w-full cursor-pointer accent-[#1f6f54]"
                />
                <div className="mt-1 flex justify-between text-[11px] font-bold text-mute tnum">
                  <span>{`${experience.sliderMin} ${experience.sliderUnite}`}</span>
                  <span>{`${experience.sliderMax} ${experience.sliderUnite}`}</span>
                </div>
              </div>
            </div>

            {/* المخطط التفاعلي الحديث (SVG) */}
            <SchemaLaboSvg
              experience={experience}
              conditionId={conditionId}
              valeurSlider={valeurSlider}
              resultat={resultat}
            />

            {/* الملاحظة والاستنتاج اللحظيّان */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-xs font-black text-forest">ماذا نلاحظ الآن؟</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{resultat.observation}</p>
              </div>
              <div className="rounded-2xl border border-forest/30 bg-sage-soft/40 p-4">
                <p className="text-xs font-black text-forest-deep">الاستنتاج العلمي المختصر</p>
                <p className="mt-1.5 text-sm font-bold leading-relaxed text-forest-deep">
                  {resultat.conclusion}
                </p>
              </div>
            </div>

            {/* خطوة 3: سؤال التحقّق السريع بلمسة واحدة */}
            <div className="rounded-2xl border border-line bg-cream/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-black text-forest">
                  3) تحقّق سريع من فهمك لهذه التجربة
                </p>
                {quizReussi && (
                  <span className="rounded-lg bg-forest px-2.5 py-0.5 text-[11px] font-extrabold text-paper">
                    أحسنت — فكرة مثبّتة
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm font-extrabold text-ink">{experience.quizQuestion}</p>

              <div className="mt-3 grid gap-2">
                {experience.quizOptions.map((opt, idx) => {
                  const estChoisi = choixQuiz === idx;
                  const estBon = idx === experience.quizBonneIndex;
                  let cls = 'border-line bg-paper text-ink hover:border-forest';
                  if (estChoisi && estBon) {
                    cls = 'border-forest bg-sage-soft text-forest-deep';
                  } else if (estChoisi && !estBon) {
                    cls = 'border-clay bg-clay-soft text-clay';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => repondreQuiz(idx)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-right text-sm font-bold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {choixQuiz !== null && (
                <div
                  role="status"
                  className={`mt-3 rounded-xl border p-3 text-xs font-bold leading-relaxed ${
                    quizReussi
                      ? 'border-forest/35 bg-sage-soft/60 text-forest-deep'
                      : 'border-clay/35 bg-clay-soft/60 text-clay'
                  }`}
                >
                  {quizReussi
                    ? `تفسير المستكشف: ${experience.quizExplication}`
                    : 'ليست هذه الفكرة الأدقّ — عدّل الشرط أو المنزلق فوق ولاحظ التغيّر ثم جرّب خيارًا آخر.'}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setConditionId(experience.conditions[0]?.id ?? '');
                    setValeurSlider(experience.sliderDefaut);
                  }}
                  className="btn-mini min-h-[40px]"
                >
                  إعادة ضبط التجربة
                </button>
                <button
                  type="button"
                  onClick={allerSuivante}
                  className="btn btn-primary min-h-[42px] px-4 text-xs"
                >
                  التجربة التالية ←
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
